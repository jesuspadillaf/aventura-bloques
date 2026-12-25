// Vida para los mundos: animales sueltos con los que se puede jugar, gente paseando, pájaros,
// mariposas y detalles del suelo (matas, piedras, flores). Nada de esto estorba las misiones.
import * as THREE from '../../lib/three.module.js';
import { suave, sueloEn } from './suave.js';
import { mezclador } from './mezcla.js';
import { openSheet } from '../modal.js';
import { sfx } from '../audio.js';
import { showMsg } from '../ui.js';
import { giveSticker } from '../play.js';

const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------- especies ----------
// b: cuerpo [ancho, alto, largo] · leg: alto de patas · h: radio de cabeza · cuello · orejas · cola · cuernos · manchas
const E = {
  gato: { n: 'Gato', en: 'Cat', i: '🐱', b: [0.42, 0.42, 0.7], leg: 0.28, h: 0.3, c: 0xf0a04b, c2: 0xfff3e0, orejas: 'punta', cola: 'larga', come: '🐟', dato: 'Los gatos duermen muchísimo: hasta 16 horas al día.' },
  conejo: { n: 'Conejo', en: 'Rabbit', i: '🐰', b: [0.4, 0.4, 0.55], leg: 0.18, h: 0.27, c: 0xd9cbb8, c2: 0xffffff, orejas: 'largas', cola: 'pompon', salta: true, come: '🥕', dato: 'Las orejas largas del conejo le ayudan a oír muy bien y a no pasar calor.' },
  venado: { n: 'Venado', en: 'Deer', i: '🦌', b: [0.55, 0.6, 1.05], leg: 0.8, h: 0.29, c: 0xb9804c, c2: 0xf1dcc0, cuello: 0.5, orejas: 'punta', cola: 'pompon', cuernos: 'ramas', come: '🍎', dato: 'A los venados se les caen las astas cada año y les vuelven a crecer.' },
  vaca: { n: 'Vaca', en: 'Cow', i: '🐮', b: [0.9, 0.85, 1.5], leg: 0.6, h: 0.4, c: 0xf6f2ea, c2: 0xf2b8b0, manchas: 0x3a302c, cuello: 0.2, orejas: 'lado', cola: 'larga', cuernos: 'cortos', come: '🌾', dato: 'Una vaca tiene un estómago con cuatro partes para digerir el pasto.' },
  cebu: { n: 'Cebú', en: 'Zebu cow', i: '🐄', b: [0.85, 0.85, 1.45], leg: 0.65, h: 0.38, c: 0xeee4d2, c2: 0xcbb59a, cuello: 0.25, orejas: 'caidas', cola: 'larga', cuernos: 'cortos', joroba: true, come: '🌾', dato: 'En la India las vacas se respetan mucho y pasean por las calles.' },
  bisonte: { n: 'Bisonte', en: 'Bison', i: '🦬', b: [1, 1.05, 1.55], leg: 0.55, h: 0.48, c: 0x6b4a30, c2: 0x3f2b1c, orejas: 'lado', cola: 'larga', cuernos: 'cortos', joroba: true, come: '🌾', dato: 'El bisonte es el animal terrestre más grande de América del Norte.' },
  oveja: { n: 'Oveja', en: 'Sheep', i: '🐑', b: [0.75, 0.7, 1], leg: 0.38, h: 0.28, c: 0xf7f4ec, c2: 0x4a3f38, lana: true, orejas: 'lado', cola: 'pompon', come: '🌾', dato: 'Con la lana de las ovejas se hacen suéteres y cobijas.' },
  cabra: { n: 'Cabra', en: 'Goat', i: '🐐', b: [0.55, 0.6, 0.95], leg: 0.55, h: 0.29, c: 0xd8c4a0, c2: 0x8a6a48, cuello: 0.25, orejas: 'lado', cola: 'corta', cuernos: 'cortos', come: '🌿', dato: 'Las cabras son grandes escaladoras: suben por rocas muy empinadas.' },
  burro: { n: 'Burro', en: 'Donkey', i: '🫏', b: [0.65, 0.7, 1.15], leg: 0.65, h: 0.33, c: 0x9a938c, c2: 0xe8e0d4, cuello: 0.4, orejas: 'largas', cola: 'larga', come: '🥕', dato: 'Los burros tienen muy buena memoria: recuerdan caminos y amigos.' },
  llama: { n: 'Llama', en: 'Llama', i: '🦙', b: [0.6, 0.65, 1], leg: 0.7, h: 0.28, c: 0xf1e3c6, c2: 0xb98a5a, lana: true, cuello: 0.85, orejas: 'punta', cola: 'corta', come: '🌿', dato: 'Las llamas viven en los Andes y ayudan a cargar cosas por la montaña.' },
  chiguire: { n: 'Chigüire', en: 'Capybara', i: '🦫', b: [0.66, 0.62, 1.18], leg: 0.27, h: 0.31, c: 0xb07c43, c2: 0x5e3f26, chiguire: true, patasC: 0x7a5230, come: '🍉', dato: 'El chigüire es el roedor más grande del mundo y nada muy bien.' },
  tortuga: { n: 'Tortuga', en: 'Turtle', i: '🐢', b: [0.7, 0.42, 0.85], leg: 0.16, h: 0.2, c: 0x6f8a3a, c2: 0xb8c46a, caparazon: true, cuello: 0.1, lento: true, come: '🥬', dato: 'Algunas tortugas viven más de cien años.' },
  pato: { n: 'Pato', en: 'Duck', i: '🦆', b: [0.38, 0.36, 0.6], leg: 0.18, h: 0.21, c: 0xfff7d8, c2: 0xff9a1f, cuello: 0.22, pico: true, patas: 2, come: '🍞', dato: 'Las plumas del pato no se mojan: el agua les resbala.' },
  panda: { n: 'Panda bebé', en: 'Baby panda', i: '🐼', b: [0.6, 0.55, 0.7], leg: 0.24, h: 0.37, c: 0xffffff, c2: 0x222228, patasC: 0x222228, orejas: 'redondas', ojeras: true, come: '🎋', dato: 'Los pandas comen casi solamente bambú, ¡durante muchas horas!' },
  canguro: { n: 'Canguro', en: 'Kangaroo', i: '🦘', b: [0.5, 0.75, 0.65], leg: 0.35, h: 0.27, c: 0xc47f4a, c2: 0xe8c39a, cuello: 0.3, orejas: 'punta', cola: 'gruesa', salta: true, patas: 2, come: '🌿', dato: 'El bebé canguro crece dentro de la bolsa de su mamá.' },
  wombat: { n: 'Wombat', en: 'Wombat', i: '🐻', b: [0.6, 0.5, 0.85], leg: 0.2, h: 0.32, c: 0x8a7a68, c2: 0x5a4c40, orejas: 'redondas', come: '🌿', dato: 'El wombat es de Australia y excava túneles muy largos.' },
};
// animales que ya están quietos en algunas fichas
const FIJOS = {
  panda: { n: 'Panda', en: 'Panda', i: '🐼', come: '🎋', dato: E.panda.dato },
  camel: { n: 'Camello', en: 'Camel', i: '🐫', come: '🌿', dato: 'El camello guarda grasa en su joroba para aguantar días en el desierto.' },
  elephant: { n: 'Elefante', en: 'Elephant', i: '🐘', come: '🍌', dato: 'El elefante usa la trompa para oler, beber, saludar y agarrar cosas.' },
  kangaroo: { n: 'Canguro', en: 'Kangaroo', i: '🦘', come: '🌿', dato: E.canguro.dato },
  koala: { n: 'Koala', en: 'Koala', i: '🐨', come: '🌿', dato: 'El koala come hojas de eucalipto y duerme casi todo el día.' },
  monkey: { n: 'Mono', en: 'Monkey', i: '🐒', come: '🍌', dato: 'Muchos monos usan la cola para sujetarse de las ramas.' },
  peacock: { n: 'Pavo real', en: 'Peacock', i: '🦚', come: '🌽', dato: 'El pavo real macho abre su cola de colores como un abanico.' },
  macaw: { n: 'Guacamaya', en: 'Macaw', i: '🦜', come: '🥜', dato: 'Las guacamayas suelen tener la misma pareja toda la vida.' },
  toucan: { n: 'Tucán', en: 'Toucan', i: '🐦', come: '🍓', dato: 'El pico del tucán es grande pero muy liviano.' },
};

// qué vive en cada país · gente: cuántas personas pasean · piso: colores de matas y flores
const MUNDOS = {
  sanantonio: { fauna: ['venado', 'conejo', 'vaca', 'pato'], gente: 7, mata: 0x5f9440 },
  denver: { fauna: ['bisonte', 'venado', 'conejo'], gente: 7, mata: 0x4f8a48 },
  santiago: { fauna: ['llama', 'gato', 'pato'], gente: 8, mata: 0x55933f },
  guayana: { fauna: ['chiguire', 'tortuga', 'pato'], gente: 7, mata: 0x1f9447 },
  italia: { fauna: ['gato', 'oveja', 'pato'], gente: 8, mata: 0x6f9a3a },
  caracas: { fauna: ['gato', 'tortuga', 'conejo'], gente: 8, mata: 0x2a9a4a },
  madrid: { fauna: ['gato', 'oveja', 'burro'], gente: 9, mata: 0x739a3c },
  paris: { fauna: ['gato', 'conejo', 'pato'], gente: 9, mata: 0x4f9a50 },
  rio: { fauna: ['chiguire', 'tortuga', 'gato'], gente: 8, mata: 0x1fa050 },
  egipto: { fauna: ['gato', 'cabra', 'burro'], gente: 6, mata: 0xa8a85a, piedra: 0xc9a86a, flores: false },
  india: { fauna: ['cebu', 'cabra', 'pato'], gente: 10, mata: 0x3f9a40 },
  china: { fauna: ['panda', 'conejo', 'pato'], gente: 8, mata: 0x3f9a52 },
  australia: { fauna: ['canguro', 'wombat', 'conejo'], gente: 6, mata: 0x8a9a4a, piedra: 0xb8603a },
};

// ---------- modelos redondeados ----------
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
function pieza(fn) { // junta las formas en UNA sola malla (rápido en el iPad)
  const m = mezclador(), tmp = new THREE.Group();
  const bola = (rx, ry, rz, c, x, y, z, giroX = 0, giroZ = 0) => m.put(m.ico, c, x, y + 3.2, z, rx, ry, rz, 0, giroX, giroZ); // +3.2: sin sombra pintada de contacto
  const bloque = (rx, ry, rz, c, x, y, z) => m.put(BLOQUE, c, x, y + 3.2, z, rx, ry, rz);
  const palo = (r, h, c, x, y, z, giroX = 0, giroZ = 0) => m.put(m.cilindro, c, x, y + 3.2, z, r, h, r, 0, giroX, giroZ);
  fn(bola, palo, bloque); m.build(tmp);
  const mesh = tmp.children[0]; mesh.geometry.translate(0, -3.2, 0); mesh.material = MAT;
  return mesh;
}
// bola "cuadrada con esquinas redondas": para cuerpos de barril y hocicos chatos
const BLOQUE = (() => { const g = new THREE.IcosahedronGeometry(1, 3), P = g.attributes.position, f = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.55); for (let i = 0; i < P.count; i++) P.setXYZ(i, f(P.getX(i)), f(P.getY(i)), f(P.getZ(i))); g.computeVertexNormals(); return g; })();

/** Cabeza del chigüire: larga y plana, hocico cuadrado, orejas chiquitas atrás y ojos arriba. */
function cabezaChiguire(e, bloque, bola) {
  const r = e.h;
  bloque(r * 0.78, r * 0.72, r * 0.95, e.c, 0, 0, 0);
  bloque(r * 0.62, r * 0.6, r * 0.7, e.c, 0, -r * 0.1, r * 1.05);
  bloque(r * 0.54, r * 0.44, r * 0.22, e.c2, 0, -r * 0.18, r * 1.66);
  for (const s of [-1, 1]) {
    bola(r * 0.1, r * 0.07, r * 0.05, 0x241610, s * r * 0.26, r * 0.06, r * 1.88);
    bola(r * 0.09, r * 0.11, r * 0.11, 0x171312, s * r * 0.76, r * 0.34, r * 0.32);
    bola(r * 0.03, r * 0.035, r * 0.03, 0xffffff, s * r * 0.83, r * 0.38, r * 0.35);
    bola(r * 0.17, r * 0.22, r * 0.11, e.c2, s * r * 0.52, r * 0.76, -r * 0.55, 0, -s * 0.25);
  }
  bola(r * 0.24, r * 0.04, r * 0.05, 0x3a2416, 0, -r * 0.46, r * 1.84);
}

export function animalModelo(e) {
  if (typeof e === 'string') e = E[e];
  const [w, h, l] = e.b, g = new THREE.Group(), cy = e.leg + h / 2;
  const hy = cy + h * 0.35 + (e.cuello || 0) * 0.7 + e.h * 0.35, hz = l / 2 + (e.cuello || 0) * 0.3 + e.h * 0.35;
  const cuerpo = pieza((bola, palo, bloque) => {
    if (e.chiguire) bloque(w / 2, h / 2, l / 2, e.c, 0, cy, 0);
    else if (e.caparazon) { bola(w / 2, h * 0.75, l / 2, e.c, 0, cy + 0.04, 0); bola(w * 0.54, h * 0.28, l * 0.54, e.c2, 0, cy - h * 0.2, 0); for (const [x, z] of [[0, 0], [-0.17, 0.18], [0.17, 0.18], [-0.17, -0.18], [0.17, -0.18]]) bola(0.11, 0.06, 0.12, 0x58702c, x, cy + h * 0.68 - Math.abs(x) * 0.6 - Math.abs(z) * 0.3, z); }
    else { bola(w / 2, h / 2, l / 2, e.c, 0, cy, 0); bola(w * 0.36, h * 0.3, l * 0.4, e.c2, 0, cy - h * 0.22, l * 0.06); }
    if (e.lana) for (let i = 0; i < 16; i++) { const a = i * 2.4, f = -0.5 + (i % 4) / 3; bola(w * 0.22, h * 0.22, l * 0.16, e.c, Math.cos(a) * w * 0.36, cy + Math.abs(Math.sin(a)) * h * 0.36, f * l * 0.7); }
    if (e.manchas) for (const [x, y, z, r] of [[0.42, 0.16, 0.2, 0.3], [-0.4, 0.2, -0.3, 0.34], [0.1, 0.44, -0.18, 0.26], [-0.38, -0.05, 0.34, 0.2]]) bola(w * r * 0.5, h * r, l * r * 0.6, e.manchas, x * w, cy + y * h, z * l);
    if (e.joroba) bola(w * 0.34, h * 0.36, l * 0.24, e.c2, 0, cy + h * 0.4, l * 0.2);
    if (e.cuello) palo(e.h * 0.55, e.cuello + 0.2, e.c, 0, cy + h * 0.25 + e.cuello * 0.3, l * 0.36 + e.cuello * 0.1, 0.5);
    const patas = e.patas === 2 ? [[-1, 0.1], [1, 0.1]] : [[-1, 0.62], [1, 0.62], [-1, -0.62], [1, -0.62]];
    const pr = e.pico ? 0.035 : Math.max(0.06, w * 0.13), pc = e.patasC || (e.pico ? e.c2 : e.c);
    for (const [s, f] of patas) { palo(pr, e.leg + 0.1, pc, s * w * 0.3, (e.leg + 0.1) / 2, f * l * 0.4); bola(pr * 1.3, 0.05, pr * (e.patas === 2 && !e.pico ? 3 : 1.7), e.pico ? e.c2 : 0x4a3a30, s * w * 0.3, 0.04, f * l * 0.4 + pr * 0.6); }
    if (e.cola === 'larga') { palo(0.045, l * 0.5, e.c, 0, cy + h * 0.2, -l / 2 - l * 0.14, -1.0); bola(0.08, 0.08, 0.08, e.manchas || e.c2, 0, cy + h * 0.2 + l * 0.14, -l / 2 - l * 0.35); }
    if (e.cola === 'pompon') bola(0.11, 0.11, 0.11, 0xffffff, 0, cy + h * 0.15, -l / 2);
    if (e.cola === 'corta') bola(0.07, 0.12, 0.07, e.c2, 0, cy + h * 0.35, -l / 2);
    if (e.cola === 'gruesa') { bola(0.13, 0.13, 0.5, e.c, 0, cy - h * 0.32, -l * 0.8); bola(0.08, 0.08, 0.3, e.c, 0, 0.12, -l * 1.35); }
    if (e.pico) for (const s of [-1, 1]) bola(0.06, h * 0.3, l * 0.3, 0xf2e6b8, s * w * 0.46, cy + 0.03, -0.05);
  });
  const cabeza = pieza((bola, palo, bloque) => {
    if (e.chiguire) { cabezaChiguire(e, bloque, bola); return; }
    const r = e.h, ojo = e.ojeras ? 0x222228 : null;
    bola(r, r * 0.92, r * 0.95, e.c, 0, 0, 0);
    if (e.pico) bola(r * 0.45, r * 0.18, r * 0.7, e.c2, 0, -r * 0.12, r * 1.15);
    else { bola(r * 0.55, r * 0.42, r * 0.5, e.lana || e.patasC ? e.c : e.c2, 0, -r * 0.25, r * 0.72); bola(r * 0.16, r * 0.11, r * 0.1, 0x2a1e1e, 0, -r * 0.1, r * 1.18); }
    for (const s of [-1, 1]) {
      if (ojo) bola(r * 0.26, r * 0.32, r * 0.12, ojo, s * r * 0.4, r * 0.1, r * 0.82);
      bola(r * 0.13, r * 0.16, r * 0.1, ojo ? 0xffffff : 0x171312, s * r * 0.4, r * 0.14, r * 0.92);
      bola(r * 0.045, r * 0.05, r * 0.04, ojo ? 0x111111 : 0xffffff, s * r * 0.36, r * 0.2, r * 1.0);
      const or = e.patasC ? e.patasC : e.c;
      if (e.orejas === 'punta') { bola(r * 0.24, r * 0.55, r * 0.14, or, s * r * 0.62, r * 0.9, 0, 0, -s * 0.35); bola(r * 0.12, r * 0.32, r * 0.08, 0xf2b0a8, s * r * 0.6, r * 0.88, r * 0.12, 0, -s * 0.35); }
      else if (e.orejas === 'largas') { bola(r * 0.24, r * 1.05, r * 0.14, or, s * r * 0.42, r * 1.55, -r * 0.1, 0, -s * 0.18); bola(r * 0.11, r * 0.75, r * 0.07, 0xf2b0a8, s * r * 0.42, r * 1.55, r * 0.03, 0, -s * 0.18); }
      else if (e.orejas === 'redondas') bola(r * 0.32, r * 0.32, r * 0.16, or, s * r * 0.68, r * 0.76, 0);
      else if (e.orejas === 'lado') bola(r * 0.52, r * 0.2, r * 0.14, or, s * r * 1.15, r * 0.3, 0, 0, -s * 0.3);
      else if (e.orejas === 'caidas') bola(r * 0.24, r * 0.66, r * 0.14, e.c2, s * r * 1.05, -r * 0.1, 0, 0, s * 0.45);
      if (e.cuernos === 'cortos') bola(r * 0.12, r * 0.45, r * 0.12, 0xe9dfc4, s * r * 0.5, r * 1.0, -r * 0.1, 0, -s * 0.7);
      if (e.cuernos === 'ramas') { bola(r * 0.08, r * 0.8, r * 0.08, 0x8a6a48, s * r * 0.42, r * 1.45, -r * 0.1, 0, -s * 0.35); bola(r * 0.07, r * 0.4, r * 0.07, 0x8a6a48, s * r * 0.82, r * 1.6, -r * 0.1, 0, -s * 1.15); }
    }
  });
  cabeza.position.set(0, hy, hz); g.add(cuerpo, cabeza);
  return { g, cabeza, hy, hz, alto: hy + e.h * 1.5 };
}

const PIEL = [0xffe0c4, 0xf2b38a, 0xd99a6c, 0xb9774a, 0x8d5a36, 0x6b4226];
const ROPA = [0xff4fa3, 0x00c2b0, 0x7c4dff, 0xff7a00, 0x2d9cff, 0x2ecc71, 0xe63946, 0xffc300, 0xf4f1ea];
const PELO = [0x3b2417, 0x1c1410, 0xd9a441, 0x8a4a22, 0xb8b8c0];
function persona(rand) {
  const de = (a) => a[Math.floor(rand() * a.length)], piel = de(PIEL), camisa = de(ROPA), pantalon = de([0x2b4a8a, 0x44444c, 0x8a5a36, 0x2d9cff, 0x7a2d5a]), pelo = de(PELO), largo = rand() < 0.5;
  const g = new THREE.Group();
  g.add(pieza((bola, palo) => {
    bola(0.27, 0.42, 0.2, camisa, 0, 1.0, 0); bola(0.25, 0.18, 0.2, pantalon, 0, 0.68, 0);
    for (const s of [-1, 1]) { palo(0.065, 0.5, camisa, s * 0.33, 0.99, 0, 0, s * 0.22); bola(0.08, 0.08, 0.08, piel, s * 0.39, 0.72, 0); }
    bola(0.25, 0.26, 0.24, piel, 0, 1.6, 0); bola(0.27, 0.19, 0.26, pelo, 0, 1.74, -0.04);
    if (largo) bola(0.24, 0.3, 0.12, pelo, 0, 1.5, -0.18);
    for (const s of [-1, 1]) bola(0.032, 0.042, 0.02, 0x171312, s * 0.09, 1.62, 0.235);
    bola(0.07, 0.02, 0.02, 0xa84a44, 0, 1.49, 0.235);
  }));
  const piernas = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * 0.12, 0.68, 0);
    p.add(pieza((bola, palo) => { palo(0.085, 0.6, pantalon, 0, -0.3, 0); bola(0.1, 0.07, 0.16, 0x3a2f28, 0, -0.62, 0.05); }));
    g.add(p); return p;
  });
  const alto = 0.85 + rand() * 0.25; g.scale.setScalar(alto);
  return { g, piernas };
}

// ---------- dónde se puede pisar ----------
const rgb = (c) => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
const esAgua = (c) => { const [r, g, b] = rgb(c); return b > 0.6 && g > r * 1.3 && b > r * 1.6; };
const esCalle = (c) => { const [r, g, b] = rgb(c); return Math.max(r, g, b) < 0.52 && Math.max(r, g, b) - Math.min(r, g, b) < 0.1; };
const esVerde = (c) => { const [r, g, b] = rgb(c); return g > r * 1.15 && g > b * 1.15; };

export function poblar(scene, world, mundo, { player, profile }) {
  const M = MUNDOS[mundo] || MUNDOS.sanantonio, rand = rng(mundo.length * 97 + mundo.charCodeAt(0));
  const anims = [], cosas = [], alturaEn = (x, z) => (world.heightAt ? world.heightAt(x, z) : 0);
  const suelo = (x, z) => { const f = sueloEn(x, z); return f ? f.y : 0; };
  /** ¿Se puede estar aquí? Sin paredes, sin agua, sin desnivel. */
  function libre(x, z, r = 0.6) {
    if (Math.abs(x) > 52 || Math.abs(z) > 52 || Math.abs(alturaEn(x, z)) > 0.06) return false;
    for (const c of world.colliders) if (c.maxX > c.minX && x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r) return false;
    const f = sueloEn(x, z); return !f || (!esAgua(f.c) && f.y < 0.4);
  }
  const caminoLibre = (a, b) => { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.8); for (let i = 1; i <= n; i++) if (!libre(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, 0.45)) return false; return true; };
  const sitio = (cx, cz, radio, ok = () => true, r = 0.8) => { for (let i = 0; i < 80; i++) { const x = cx + (rand() - 0.5) * radio * 2, z = cz + (rand() - 0.5) * radio * 2; if (libre(x, z, r) && ok(sueloEn(x, z))) return { x, z }; } return null; };

  // ---------- efectos: corazones y comida ----------
  const texturas = new Map();
  const emoji = (t) => {
    let tx = texturas.get(t);
    if (!tx) { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.font = '72px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 48, 54); tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; texturas.set(t, tx); }
    return tx;
  };
  const efectos = [];
  function flotar(t, x, y, z, dur = 1.6, sube = 0.9, tam = 0.55, espera = 0) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoji(t), transparent: true, depthWrite: false, fog: false }));
    s.scale.setScalar(tam); s.position.set(x, y, z); s.visible = false; scene.add(s);
    efectos.push({ s, t: -espera, dur, sube });
  }
  const corazones = (a) => { for (let i = 0; i < 5; i++) flotar('❤️', a.g.position.x + (rand() - 0.5) * 0.9, a.alto + rand() * 0.3, a.g.position.z + (rand() - 0.5) * 0.9, 1.4, 1, 0.42, i * 0.18); };

  function carino(a) { a.contento = 2.2; corazones(a); sfx.pop(); showMsg(`${a.esp.i} ¡A ${a.esp.n.toLowerCase()} le encantan las caricias!`, 2400); giveSticker(profile(), 'amigo_animal'); }
  function comer(a) {
    a.comiendo = 2.8; a.contento = 0;
    const d = a.frente || 0.9, ry = a.g.rotation.y;
    flotar(a.esp.come, a.g.position.x + Math.sin(ry) * d, a.g.position.y + 0.45, a.g.position.z + Math.cos(ry) * d, 2.6, 0, 0.6);
    sfx.ding(); showMsg(`${a.esp.come} ¡Ñam ñam! ${a.esp.n} dice gracias.`, 2600);
    setTimeout(() => corazones(a), 2200);
  }
  function menu(a) {
    return new Promise((res) => {
      const s = openSheet(`${a.esp.i} ${a.esp.n} · ${a.esp.en}`, `<div class="sgrid">
        <button class="mbtn p" data-a="carino">🤚 Acariciar</button>
        <button class="mbtn g" data-a="comer">${a.esp.come} Darle comida</button>
        ${a.suelto ? `<button class="mbtn y" data-a="seguir">${a.sigue ? '✋ Quédate aquí' : '👣 Ven conmigo'}</button>` : ''}
        <button class="mbtn b" data-a="dato">💡 ¿Sabías que…?</button></div>
        <div id="dato" style="font-size:24px;margin-top:12px;text-align:center"></div>`, { onClose: () => res() });
      s.body.querySelectorAll('[data-a]').forEach((b) => {
        b.onclick = () => {
          const que = b.dataset.a;
          if (que === 'dato') { sfx.pop(); s.body.querySelector('#dato').textContent = a.esp.dato; return; }
          s.close();
          if (que === 'carino') carino(a);
          else if (que === 'comer') comer(a);
          else { a.sigue = !a.sigue; a.destino = null; sfx.pop(); showMsg(a.sigue ? `👣 ¡${a.esp.n} te sigue!` : `${a.esp.i} ${a.esp.n} se queda jugando por aquí.`, 2400); }
        };
      });
    });
  }
  const tocable = (a, r) => { a.item = { id: 'animal', get x() { return a.g.position.x; }, get z() { return a.g.position.z; }, r, label: 'Jugar con ' + a.esp.n, modal: true, run: () => menu(a) }; cosas.push(a); };

  // ---------- animales sueltos ----------
  const VERDE = (f) => !f || esVerde(f.c);
  const ZONAS = [[-14, 14], [15, -6], [-20, -18], [22, 26], [-30, 8], [6, -30], [30, -20], [-24, 34], [34, 6], [-6, 40], [0, -16], [-40, -30]];
  let z0 = 0;
  M.fauna.forEach((tipo, k) => {
    const esp = E[tipo], cuantos = k === 0 ? 4 : 3;
    let casa = null;
    for (let i = 0; i < cuantos; i++) {
      if (i === 0 || (i === 2)) { casa = null; while (!casa && z0 < ZONAS.length * 2) { const [cx, cz] = ZONAS[(z0 * 5 + 2) % ZONAS.length]; z0++; casa = sitio(cx, cz, 9, z0 <= ZONAS.length ? VERDE : (f) => !f || !esCalle(f.c), 1.4); } }
      if (!casa) continue;
      let p = casa; for (let n = 0; n < 12; n++) { const q = sitio(casa.x, casa.z, 4); if (q && !cosas.some((o) => Math.hypot(o.g.position.x - q.x, o.g.position.z - q.z) < 1.8)) { p = q; break; } }
      const m = animalModelo(esp);
      const a = { esp, g: m.g, cabeza: m.cabeza, hy: m.hy, alto: m.alto, casa: { x: casa.x, z: casa.z }, suelto: true, frente: m.hz + esp.h + 0.2, quieto: rand() * 3, contento: 0, comiendo: 0, fase: rand() * 6, destino: null, sigue: false };
      if (i === 1 && !esp.lento) a.g.scale.setScalar(0.62); // una cría
      a.alto *= a.g.scale.x;
      a.g.position.set(p.x, suelo(p.x, p.z), p.z); a.g.rotation.y = rand() * 6.28; scene.add(a.g);
      tocable(a, 2.3);
      anims.push((dt, t) => moverAnimal(a, dt, t));
    }
  });
  function moverAnimal(a, dt, t) {
    const P = a.g.position, dj = Math.hypot(player.pos.x - P.x, player.pos.z - P.z);
    let tx = null, tz = null, vel = a.esp.lento ? 0.45 : 1.1;
    if (a.sigue) {
      if (dj > 16) { const q = sitio(player.pos.x, player.pos.z, 3, undefined, 0.5); if (q) P.set(q.x, suelo(q.x, q.z), q.z); }
      else if (dj > 2.4) { tx = player.pos.x; tz = player.pos.z; vel = a.esp.lento ? 2.6 : Math.min(7, 2 + dj); }
    } else if (a.comiendo <= 0 && a.contento <= 0 && dj > 3.2) {
      if (a.destino) { tx = a.destino.x; tz = a.destino.z; if (Math.hypot(tx - P.x, tz - P.z) < 0.4) { a.destino = null; a.quieto = 1.5 + rand() * 4; tx = null; } }
      else if ((a.quieto -= dt) <= 0) { const q = sitio(a.casa.x, a.casa.z, 6); if (q && caminoLibre(P, q)) a.destino = q; else a.quieto = 0.6; }
    }
    let anda = false;
    if (tx !== null) {
      const dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz) || 1, paso = Math.min(d, vel * dt), nx = P.x + dx / d * paso, nz = P.z + dz / d * paso;
      if (libre(nx, nz, 0.35)) { P.x = nx; P.z = nz; anda = true; }
      else if (libre(nx, P.z, 0.35)) { P.x = nx; anda = true; } else if (libre(P.x, nz, 0.35)) { P.z = nz; anda = true; }
      else a.destino = null;
      girar(a.g, Math.atan2(dx, dz), dt);
    } else if (dj < 3.2 && a.comiendo <= 0) girar(a.g, Math.atan2(player.pos.x - P.x, player.pos.z - P.z), dt); // mira a quien se acerca
    a.contento = Math.max(0, a.contento - dt); a.comiendo = Math.max(0, a.comiendo - dt);
    const brinco = a.contento > 0 ? Math.abs(Math.sin(a.contento * 7)) * 0.35 : anda && a.esp.salta ? Math.abs(Math.sin(t * 9 + a.fase)) * 0.28 : anda ? Math.abs(Math.sin(t * 11 + a.fase)) * 0.05 : 0;
    P.y = suelo(P.x, P.z) + brinco;
    a.g.rotation.z = anda && !a.esp.salta ? Math.sin(t * 8 + a.fase) * 0.04 : 0;
    a.cabeza.position.y = a.comiendo > 0 ? a.hy * 0.55 + Math.sin(t * 12) * 0.04 : a.hy + Math.sin(t * 1.7 + a.fase) * 0.015;
    a.cabeza.rotation.x = a.comiendo > 0 ? 0.6 : 0;
    a.cabeza.rotation.y = anda || a.comiendo > 0 ? 0 : Math.sin(t * 0.7 + a.fase) * 0.45;
  }
  function girar(g, meta, dt) { let d = meta - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * 6); }

  // ---------- los animales de las fichas (elefantes, camellos…) también responden ----------
  for (const f of world.animales || []) {
    const esp = FIJOS[f.type]; if (!esp) continue;
    const s = f.g.scale.x, a = { esp, g: f.g, alto: (f.type === 'elephant' || f.type === 'camel' ? 3.9 : 2.4) * s, frente: f.w * 0.5 + 0.7, contento: 0, comiendo: 0 };
    tocable(a, f.w / 2 + 2);
    const y0 = f.g.position.y; let salto = false;
    anims.push((dt) => { if (a.contento > 0) { a.contento = Math.max(0, a.contento - dt); a.g.position.y = y0 + Math.abs(Math.sin(a.contento * 7)) * 0.3; salto = true; } else if (salto) { a.g.position.y = y0; salto = false; } });
  }

  // ---------- gente paseando ----------
  const PISABLE = (f) => !f || !esCalle(f.c);
  for (let i = 0; i < M.gente; i++) {
    const [cx, cz] = ZONAS[(i * 7 + 1) % ZONAS.length], p = sitio(cx, cz, 10, PISABLE); if (!p) continue;
    const q = persona(rand), s = { destino: null, espera: rand() * 2, vel: 1.1 + rand() * 0.7, fase: rand() * 6 };
    q.g.position.set(p.x, suelo(p.x, p.z), p.z); scene.add(q.g);
    anims.push((dt, t) => {
      const P = q.g.position; let anda = false;
      if (Math.hypot(player.pos.x - P.x, player.pos.z - P.z) < 1.8) girar(q.g, Math.atan2(player.pos.x - P.x, player.pos.z - P.z), dt); // se detiene a saludar
      else if (s.destino) {
        const dx = s.destino.x - P.x, dz = s.destino.z - P.z, d = Math.hypot(dx, dz);
        if (d < 0.3) { s.destino = null; s.espera = 0.5 + rand() * 3; }
        else { P.x += dx / d * Math.min(d, s.vel * dt); P.z += dz / d * Math.min(d, s.vel * dt); P.y = suelo(P.x, P.z); girar(q.g, Math.atan2(dx, dz), dt); anda = true; }
      } else if ((s.espera -= dt) <= 0) { const n = sitio(P.x, P.z, 14, PISABLE); if (n && caminoLibre(P, n)) s.destino = n; else s.espera = 0.3; }
      q.piernas.forEach((pi, k) => { pi.rotation.x = anda ? Math.sin(t * s.vel * 6 + s.fase + k * Math.PI) * 0.6 : 0; });
    });
  }

  // ---------- pájaros en el cielo y mariposas ----------
  const ala = new THREE.BufferGeometry(); ala.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.25, 0.9, 0, -0.1, 0, 0, -0.2], 3)); ala.computeVertexNormals();
  function volador(color, escala) {
    const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const alas = [1, -1].map((s) => { const a = new THREE.Mesh(ala, m); a.scale.x = s; g.add(a); return a; });
    g.scale.setScalar(escala); scene.add(g); return { g, alas };
  }
  for (let i = 0; i < 12; i++) {
    const b = volador(i % 4 ? 0x3a4252 : 0xffffff, 0.7), banda = i < 6 ? 0 : 1, cx = banda ? -22 : 18, cz = banda ? -40 : -20, r = 16 + banda * 8 + (i % 3) * 2.2, h = 13 + banda * 6 + (i % 3);
    anims.push((dt, t) => { const u = t * (banda ? -0.17 : 0.22) + (i % 6) * 0.16; b.g.position.set(cx + Math.cos(u) * r, h + Math.sin(t + i) * 0.6, cz + Math.sin(u) * r); b.g.rotation.y = -u + (banda ? Math.PI : 0); b.alas.forEach((a, k) => { a.rotation.z = (k ? -1 : 1) * Math.sin(t * 7 + i) * 0.6; }); });
  }
  if (M.flores !== false) for (let i = 0; i < 10; i++) {
    const p = sitio(0, 6, 34, VERDE) || sitio(0, 6, 34); if (!p) continue;
    const b = volador([0xff4fa3, 0xffc928, 0x2d9cff, 0xa855f7, 0xffffff][i % 5], 0.24);
    anims.push((dt, t) => { const u = t * 0.8 + i * 2; b.g.position.set(p.x + Math.cos(u) * 1.4, 0.9 + Math.sin(t * 2.3 + i) * 0.4, p.z + Math.sin(u * 1.3) * 1.4); b.g.rotation.y = -u; b.alas.forEach((a, k) => { a.rotation.z = (k ? -1 : 1) * Math.sin(t * 15 + i) * 0.9; }); });
  }

  // ---------- detalles del suelo: matas, piedras y flores (bajitas, se pasa por encima) ----------
  function regar(n, geoDe, colores, donde, escala) {
    const inst = new THREE.InstancedMesh(geoDe, new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), n), o = new THREE.Object3D(), c = new THREE.Color(); let k = 0;
    for (let i = 0; i < n * 14 && k < n; i++) {
      const x = (rand() - 0.5) * 104, z = (rand() - 0.5) * 104; if (!libre(x, z, 0.35) || !donde(sueloEn(x, z))) continue;
      const s = escala[0] + rand() * (escala[1] - escala[0]);
      o.position.set(x, suelo(x, z), z); o.rotation.y = rand() * 6.28; o.scale.setScalar(s); o.updateMatrix();
      inst.setMatrixAt(k, o.matrix); inst.setColorAt(k, c.setHex(colores[Math.floor(rand() * colores.length)])); k++;
    }
    inst.count = k; inst.receiveShadow = true; if (k) scene.add(inst);
  }
  const unir = (partes) => { const g = pieza((bola) => partes.forEach((p) => bola(...p))).geometry; g.deleteAttribute('color'); return g; };
  const mata = unir([[0.3, 0.24, 0.3, 0xffffff, 0, 0.16, 0], [0.2, 0.18, 0.2, 0xffffff, 0.26, 0.12, 0.08], [0.2, 0.17, 0.2, 0xffffff, -0.24, 0.11, -0.06]]);
  const flores = unir([[0.08, 0.08, 0.08, 0xffffff, 0, 0.2, 0], [0.07, 0.07, 0.07, 0xffffff, 0.22, 0.16, 0.1], [0.07, 0.07, 0.07, 0xffffff, -0.18, 0.18, 0.14], [0.065, 0.065, 0.065, 0xffffff, 0.06, 0.14, -0.22]]);
  const piedra = new THREE.DodecahedronGeometry(0.26); piedra.scale(1, 0.6, 1.15); piedra.translate(0, 0.08, 0);
  const tono = new THREE.Color(M.mata);
  const matices = [-0.05, 0, 0.07].map((d) => tono.clone().offsetHSL(d * 0.15, 0, d).getHex());
  regar(220, mata, matices, VERDE, [0.7, 1.7]);
  if (M.flores !== false) regar(130, flores, [0xff4fa3, 0xffd23f, 0xffffff, 0xff7a1a, 0xa855f7, 0xff3b3b], VERDE, [0.8, 1.4]);
  regar(130, piedra, [M.piedra || 0xa8a49c, 0x8f8a82, 0xbcb7ac], (f) => VERDE(f) || (!!f && !esCalle(f.c) && f.y < 0.1), [0.5, 1.6]);

  let t = 0;
  return {
    items: () => cosas.map((a) => a.item),
    update(dt) {
      t += dt;
      for (const a of anims) a(dt, t);
      for (let i = efectos.length - 1; i >= 0; i--) {
        const e = efectos[i]; e.t += dt; if (e.t < 0) continue;
        e.s.visible = true; e.s.position.y += e.sube * dt; e.s.material.opacity = Math.min(1, (e.dur - e.t) * 2);
        if (e.t >= e.dur) { scene.remove(e.s); e.s.material.dispose(); efectos.splice(i, 1); }
      }
    },
    cuantos: () => cosas.length,
  };
}
