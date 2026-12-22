// Mundo 3: Puerto Ordaz (Ciudad Guayana, estado Bolívar, Venezuela) de juguete. Mismas reglas que los otros mundos (límite ±58).
// Río Orinoco (aguas doradas) y río Caroní (aguas oscuras) que se juntan, Parque Cachamay con sus saltos, Parque La Navidad,
// represa de Macagua, Mall Orinoquia, plaza con las banderas, tepuyes y Salto Ángel al fondo, toninas, chigüires y guacamayas.
import * as THREE from '../../lib/three.module.js';
import { COLORS } from '../config.js';
import { block, buildPerson } from '../characters/voxel.js';
import { createBatch } from './batch.js';
import * as Z from './zones.js';
import { sfx } from '../audio.js';
import { showMsg } from '../ui.js';
import { activeProfile } from '../save.js';
import { giveSticker } from '../play.js';

function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const meta = { id: 'guayana', nombre: 'Puerto Ordaz', spawn: { x: -6, z: 11 } };

export const ZONES = [
  { id: 'orinoco', name: 'Río Orinoco', icon: '🌊', color: '#d1a85a', rect: [-62, -62, 62, -44] },
  { id: 'navidad', name: 'Parque La Navidad', icon: '🎄', color: '#e0242c', rect: [-58, -42, -22, -4] },
  { id: 'plazag', name: 'Plaza de Guayana', icon: '🇻🇪', color: '#ffd23f', rect: [-20, -32, 14, 0] },
  { id: 'orinoquia', name: 'Mall Orinoquia', icon: '🏬', color: '#19d3e8', rect: [-58, 8, -16, 40] },
  { id: 'macagua', name: 'Represa de Macagua', icon: '⚡', color: '#7a8ca8', rect: [0, 36, 62, 62] },
  { id: 'cachamay', name: 'Parque Cachamay', icon: '💦', color: '#00c853', rect: [0, 0, 62, 36] },
  { id: 'caroni', name: 'Río Caroní', icon: '🖤', color: '#6b3b1a', rect: [22, -44, 38, 62] },
];

const OR_T = 0xd8ac5c, CA_T = 0x4a2c1c;            // agua del Orinoco (dorada) y del Caroní (oscura, "té")
const CX0 = 24, CX1 = 36;                           // el Caroní corre entre x=24 y x=36
const PUENTE_Z = -32, PASARELA_Z = 19;              // Puente Caroní y pasarela de Cachamay
const bridgeH = (b, x) => b.h * Math.max(0, 1 - Math.pow((x - (CX0 + CX1) / 2) / ((CX1 - CX0) / 2 + 2), 2));

function flagTexture(kind) {
  const c = document.createElement('canvas'); c.width = 300; c.height = 200; const g = c.getContext('2d');
  if (kind === 've') {
    g.fillStyle = '#ffcc00'; g.fillRect(0, 0, 300, 67); g.fillStyle = '#0033a0'; g.fillRect(0, 67, 300, 66); g.fillStyle = '#cf142b'; g.fillRect(0, 133, 300, 67);
    g.fillStyle = '#fff'; g.font = '700 30px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 8; i++) { const a = Math.PI * (1.1 + i * 0.1143), x = 150 + Math.cos(a) * 88, y = 148 + Math.sin(a) * 88; g.fillText('★', x, y); }
  } else {
    g.fillStyle = '#ffd400'; g.fillRect(0, 0, 300, 200);
    g.fillStyle = '#0a3fb4'; [34, 90, 146].forEach((y) => g.fillRect(0, y, 300, 20));
    g.fillStyle = '#1b9a3b'; g.beginPath(); g.arc(150, 100, 52, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '700 54px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 150, 102);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function signTexture(text, bg, fg, sub = '') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 160); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, 496, 144);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 70px system-ui, sans-serif'; g.fillText(text, 256, sub ? 66 : 82);
  if (sub) { g.font = '600 34px system-ui, sans-serif'; g.fillText(sub, 256, 123); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function emojiTexture(e) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#fff6e0'; g.fillRect(0, 0, 128, 128); g.font = '84px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function build(scene) {
  const colliders = [], anims = [], interact = [], hidden = [], bridges = [], ramps = [];
  const S = createBatch(), G = createBatch({ basic: true });
  const solid = (cx, cz, w, d, h) => colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, h });
  const rand = rng(23);
  const ctx = { scene, S, G, solid, rand, anims, interact, hidden, bridges, colliders, reserved: [] };
  const F = { cast: false };
  const plane = (w, h, map, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };

  // ---- Cielo, luces
  scene.background = new THREE.Color(0x7fd6ff);
  scene.fog = new THREE.Fog(0xcdeeff, 100, 260);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9fe0a0, 1.25));
  const sun = new THREE.DirectionalLight(0xfff2cc, 2.0);
  sun.position.set(14, 24, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 90; sun.shadow.bias = -0.0006;
  scene.add(sun, sun.target);

  // ---- Suelo, ríos y calles
  S.add(500, 0.5, 500, COLORS.grass, 0, -0.24, 0, F);
  const water = (w, d, x, z, col, top = 0.05) => S.add(w, 0.2, d, col, x, top - 0.1, z, F);
  water(500, 26, 0, -59, OR_T);                                                  // Orinoco (z -72..-46)
  water(CX1 - CX0, 140, (CX0 + CX1) / 2, 24, CA_T);                              // Caroní (hasta más allá de la represa)
  for (let k = 0; k < 12; k++) water(12 - k * 0.7, 1.25, 30 + k * 0.35, -46.6 - k * 1.2, CA_T, 0.06);                      // el Caroní entra oscuro al Orinoco...
  for (let k = 0; k < 12; k++) { water(1.6, 0.9, 30 + 6.6 - k * 0.4 + (k % 2) * 0.6, -47 - k * 1.25, 0x7a5a3a, 0.065); water(1.6, 0.9, 30 - 6.6 + k * 0.4 - (k % 2) * 0.6, -47 - k * 1.25, 0x8a6a3a, 0.065); } // ...y se va mezclando
  const pave = (w, d, x, z, col = 0xffe8c9, y = 0.03) => S.add(w, 0.06, d, col, x, y, z, F);
  pave(124, 7, -2, 4.5, 0x4a5568, 0.055);                                          // avenida Guayana
  for (let x = -58; x < 24; x += 4) S.add(2, 0.02, 0.25, 0xffe14a, x, 0.095, 4.5, F);
  pave(36, 30, -2, -14, 0xffe0b0); pave(30, 26, -2, -14, 0xffd0a0, 0.04);        // plaza de Guayana
  pave(124, 5, -2, -43.5, 0xffe8c9);                                              // malecón del Orinoco
  pave(44, 8, -37, 12, 0xffe0c0); pave(6, 80, 18, 5, 0xffe8c9, 0.02);                   // plaza del mall y paseo
  pave(40, 40, -40, -23, 0xffd9d9, 0.025);                                        // parque La Navidad
  pave(39, 36, 4.5, 20, 0xe8d9b0, 0.008);                                      // arena del parque: termina en la orilla del Caroní

  // ---- Colisión de los ríos (con huecos para los puentes)
  S.add(500, 0.1, 0.3, 0xffffff, 0, 0.06, -46.1, F);
  solid(0, -59, 124, 26, 99);
  const gaps = [[PUENTE_Z - 3.6, PUENTE_Z + 3.6], [PASARELA_Z - 1.9, PASARELA_Z + 1.9]];
  let zc = -46;
  gaps.forEach(([g0, g1]) => { solid((CX0 + CX1) / 2, (zc + g0) / 2, CX1 - CX0, g0 - zc, 99); zc = g1; });
  solid((CX0 + CX1) / 2, (zc + 76) / 2, CX1 - CX0, 76 - zc, 99);
  const puente = { z: PUENTE_Z, half: 3.2, x0: CX0 - 2, x1: CX1 + 2, h: 1.5 };
  const pasarela = { z: PASARELA_Z, half: 1.5, x0: CX0 - 2, x1: CX1 + 2, h: 1.0 };
  [puente, pasarela].forEach((b, bi) => {
    bridges.push(b);
    for (let x = b.x0 + 0.5; x < b.x1; x += 1) {
      const hh = bridgeH(b, x);
      S.add(1.02, 0.3, b.half * 2 + 0.4, bi ? (x % 2 ? 0xc98a4a : 0xb67a3d) : 0xd9d4c7, x, hh - 0.15, b.z);
      [-1, 1].forEach((s) => { S.add(1.02, 0.14, 0.14, 0xffffff, x, hh + 0.95, b.z + s * (b.half + 0.1)); S.add(0.16, 0.9, 0.16, bi ? 0x7a3f1a : 0xff3b3b, x, hh + 0.45, b.z + s * (b.half + 0.1)); });
    }
    solid((CX0 + CX1) / 2, b.z - b.half - 0.1, CX1 - CX0 + 4, 0.3, 99); solid((CX0 + CX1) / 2, b.z + b.half + 0.1, CX1 - CX0 + 4, 0.3, 99);
  });
  // arco blanco del Puente Caroní (parábola de cubos) y cables
  for (let i = -8; i <= 8; i++) { const x = 30 + i * 1.3, y = 1.5 + 7.5 * (1 - (i / 8.2) ** 2); S.add(1.5, 0.9, 0.9, 0xffffff, x, y, PUENTE_Z - 3.2); S.add(1.5, 0.9, 0.9, 0xffffff, x, y, PUENTE_Z + 3.2); if (i % 2 === 0 && Math.abs(i) < 8) { S.add(0.14, y - 1.6, 0.14, 0xe0242c, x, (y + 1.6) / 2, PUENTE_Z - 3.2); S.add(0.14, y - 1.6, 0.14, 0xe0242c, x, (y + 1.6) / 2, PUENTE_Z + 3.2); } }
  [-1, 1].forEach((s) => S.add(0.6, 3.2, 0.6, 0xffffff, 30 + s * 11.2, 1.6, PUENTE_Z - 3.2));

  // ---- Saltos de Cachamay (rápidos del Caroní, z 2..13)
  const foam = [];
  for (let i = 0; i < 26; i++) {
    const x = CX0 + 0.8 + rand() * (CX1 - CX0 - 1.6), z = 2.5 + rand() * 10, h = 0.25 + rand() * 0.75;
    S.add(1.3 + rand() * 1.4, h, 1.3 + rand() * 1.5, [0x55504a, 0x6b645c, 0x4a463f][i % 3], x, h / 2, z);
    if (rand() < 0.6) S.add(1.1, 0.12, 1.1, 0xffffff, x + (rand() - 0.5), h + 0.06, z + (rand() - 0.5));
  }
  for (let k = 0; k < 8; k++) { const x = CX0 + 1.2 + k * 1.5, m = block(1.1, 2.0 + (k % 3) * 0.5, 0.35, 0xffffff, x, 1.2, 8.2 + (k % 2) * 3, false); m.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }); scene.add(m); foam.push({ m, ph: k }); }
  const mist = [];
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false })); scene.add(m); mist.push({ m, t: rand() * 3, x: CX0 + 2 + rand() * 8, z: 4 + rand() * 9 }); }
  anims.push((dt, t) => {
    foam.forEach((f) => { f.m.scale.y = 0.85 + Math.sin(t * 5 + f.ph) * 0.18; f.m.material.opacity = 0.65 + Math.sin(t * 7 + f.ph * 2) * 0.15; });
    mist.forEach((s) => { s.t += dt * 0.6; if (s.t > 2.4) { s.t = 0; s.x = CX0 + 2 + rand() * 8; s.z = 4 + rand() * 9; } s.m.position.set(s.x, 1.0 + s.t * 1.5, s.z); s.m.scale.setScalar(Math.max(0.1, 1.1 - s.t * 0.4)); s.m.material.opacity = Math.max(0, 0.55 - s.t * 0.22); });
  });

  // ---- Represa de Macagua: muro, compuertas, casa de máquinas, torres eléctricas y el lago detrás
  const dz = 48.5;
  S.add(CX1 - CX0 + 12, 9, 5, 0xc9ced8, 30, 4.5, dz); S.add(CX1 - CX0 + 12.4, 0.8, 5.4, 0xe9edf5, 30, 9.4, dz); solid(30, dz, 28, 5.4, 99);
  for (let i = 0; i < 7; i++) { S.add(0.9, 10.2, 5.2, 0xa9b0c0, 18.5 + i * 2.8 + 0.5, 5.1, dz); }
  for (let i = 0; i < 6; i++) { S.add(1.7, 5.4, 0.5, 0x2f3b52, 20.4 + i * 2.8 + 0.5, 4.5, dz - 2.6); S.add(1.7, 0.4, 0.6, 0xffd23f, 20.4 + i * 2.8 + 0.5, 7.4, dz - 2.7); }
  S.add(CX1 - CX0 + 12, 7.6, 26, 0x5f9fd8, 30, 3.8, 64, F); S.add(CX1 - CX0 + 12, 0.1, 26, 0x7fbfee, 30, 7.62, 64, F);   // lago (embalse)
  // cortinas de agua: la textura corre hacia abajo (sin parpadeos) y crecen al abrir las compuertas
  const chorro = document.createElement('canvas'); chorro.width = 64; chorro.height = 256;
  const g2 = chorro.getContext('2d'); g2.fillStyle = 'rgba(150,215,255,.85)'; g2.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 70; i++) { const x = rand() * 60, y = rand() * 256, h = 30 + rand() * 60; g2.fillStyle = `rgba(255,255,255,${0.35 + rand() * 0.5})`; g2.fillRect(x, y, 2 + rand() * 4, h); g2.fillRect(x, y - 256, 2 + rand() * 4, h); }
  const flujo = new THREE.CanvasTexture(chorro); flujo.colorSpace = THREE.SRGBColorSpace; flujo.wrapS = flujo.wrapT = THREE.RepeatWrapping;
  const agua = new THREE.MeshBasicMaterial({ map: flujo, transparent: true, depthWrite: false });
  const ALTO = 7, falls = [], espumas = [];
  const cortina = new THREE.PlaneGeometry(1.5, ALTO); cortina.translate(0, -ALTO / 2, 0); // cuelga desde arriba
  const gota = new THREE.IcosahedronGeometry(0.45, 1), blanco = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6f95b5 });
  for (let i = 0; i < 6; i++) {
    const x = 20.4 + i * 2.8 + 0.5;
    const m = new THREE.Mesh(cortina, agua); m.position.set(x, ALTO + 0.1, dz - 3.05); m.rotation.y = Math.PI; scene.add(m); falls.push(m);
    for (const [dx, r] of [[-0.45, 1], [0.1, 1.3], [0.55, 0.85]]) { const e = new THREE.Mesh(gota, blanco); e.position.set(x + dx, 0.15, dz - 3.3); scene.add(e); espumas.push([e, r]); }
  }
  const gate = { open: false, k: 0 };
  anims.push((dt, t) => {
    gate.k += ((gate.open ? 1 : 0) - gate.k) * Math.min(1, dt * 1.5);
    flujo.offset.y = (flujo.offset.y + dt * 0.9) % 1;
    falls.forEach((m) => { m.visible = gate.k > 0.02; m.scale.y = Math.max(0.02, gate.k); });
    espumas.forEach(([e, r], i) => { const v = gate.k * r * (1 + Math.sin(t * 2.5 + i) * 0.12); e.visible = v > 0.02; e.scale.set(v, v * 0.6, v); });
  });
  // casa de máquinas (con letrero) y tuberías
  S.add(18, 11, 14, 0x7a8ca8, 8, 5.5, 46); S.add(18.6, 0.8, 14.6, 0xe9edf5, 8, 11.4, 46); solid(8, 46, 18, 14, 99);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) S.add(2.2, 2.0, 0.2, 0x9fe3ff, 2 + i * 4.2, 4 + k * 2.8, 38.9);
  for (let i = 0; i < 3; i++) S.add(2.6, 8, 2.6, 0xe0e6f0, 18.6, 4.2, 40.2 + i * 3.6, { rx: 0 });
  plane(10, 3.1, signTexture('MACAGUA', '#1b4fd6', '#ffd23f', 'Central hidroeléctrica'), 8, 7.5, 38.85, Math.PI);
  [-6, -18, -30, -42].forEach((x, i) => {
    for (let k = 0; k < 6; k++) { S.add(0.35, 1.5, 0.35, 0xc83a3a, x - 0.9 + (k % 2) * 1.8, 0.75 + (k >> 1) * 1.5, 55.2); S.add(0.35, 1.5, 0.35, 0xc83a3a, x - 0.7 + (k % 2) * 1.4, 0.75 + (k >> 1) * 1.5, 56.8); }
    S.add(4.6, 0.3, 0.3, 0xc83a3a, x, 6.2, 56); S.add(3.6, 0.3, 0.3, 0xc83a3a, x, 7.2, 56); solid(x, 56, 2.4, 2.6, 99);
    if (i < 3) { S.add(12, 0.08, 0.08, 0x333333, x - 6, 6.2, 56); S.add(12, 0.08, 0.08, 0x333333, x - 6, 7.2, 56); }
  });
  S.add(5, 0.3, 0.3, 0x333333, 1, 7.2, 54); S.add(14, 0.08, 0.08, 0x333333, -1, 7.2, 55);

  // ---- Mall Orinoquia (frente al norte)
  const mx = -38, mz = 27;
  S.add(38, 11, 22, 0xfff0d6, mx, 5.5, mz); S.add(38.6, 0.9, 22.6, 0xff6b3d, mx, 11.4, mz); S.add(38.2, 1.6, 22.2, 0x19d3e8, mx, 1.0, mz);
  S.add(14, 14.5, 3, 0x19d3e8, mx, 7.25, 16.6); S.add(14.6, 0.8, 3.4, 0xff6b3d, mx, 14.9, 16.6); S.add(10, 8.2, 0.3, 0x9fe8ff, mx, 4.1, 15.0);
  for (let i = 0; i < 4; i++) S.add(0.35, 8.2, 0.4, 0xffffff, mx - 3.75 + i * 2.5, 4.1, 14.9);
  [-14, 14].forEach((dx) => { for (let k = 0; k < 3; k++) S.add(3.6, 2.4, 0.2, 0x9fe8ff, mx + dx - 2.4 + k * 2.4 + (dx < 0 ? 0 : 0), 6, 15.9); });
  plane(13.4, 4.2, signTexture('ORINOQUIA', '#ff6b3d', '#ffffff', 'M A L L'), mx, 13.0, 14.9, Math.PI);
  solid(mx, mz, 38.2, 22.2, 99); solid(mx, 16.6, 14.6, 3.4, 99);
  for (let x = -56; x <= -20; x += 4) { Z.lamp(ctx, x, 14.2); }
  // carros de colores en el estacionamiento (sur) y fuente
  const carCols = [0xe0242c, 0x2d6bd6, 0xffd23f, 0x2ee6d6, 0xffffff, 0xff8a1f];
  for (let i = 0; i < 12; i++) { const x = -55 + i * 3, z = 44 + (i % 2) * 6; S.add(2.2, 0.7, 1.2, carCols[i % 6], x, 0.55, z); S.add(1.2, 0.55, 1.1, 0x9fe8ff, x - 0.1, 1.15, z); S.add(0.5, 0.5, 0.2, 0x222, x - 0.7, 0.25, z + 0.55); S.add(0.5, 0.5, 0.2, 0x222, x + 0.7, 0.25, z + 0.55); solid(x, z, 2.2, 1.3, 1.0); }
  S.add(6, 0.5, 6, 0xff6b3d, -26, 0.25, 12.5); S.add(5, 0.4, 5, 0x19d3e8, -26, 0.5, 12.5); S.add(0.9, 1.8, 0.9, 0xffe7b8, -26, 1.3, 12.5); S.add(2.2, 0.3, 2.2, 0xff6b3d, -26, 2.4, 12.5); solid(-26, 12.5, 6, 6, 99);

  // ---- Plaza de Guayana: banderas, escenario del joropo, arepera
  const flagPole = (x, z, kind, h = 14) => {
    const pole = new THREE.Group(); pole.position.set(x, 0, z); scene.add(pole);
    pole.add(block(0.28, h, 0.28, 0xffffff, 0, h / 2, 0)); pole.add(block(0.5, 0.5, 0.5, 0xffd23f, 0, h + 0.3, 0));
    const f = new THREE.Group(); f.position.set(0.15, h - 2, 0); pole.add(f);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.6), new THREE.MeshBasicMaterial({ map: flagTexture(kind), side: THREE.DoubleSide })); m.position.x = 2.7; f.add(m);
    anims.push((dt, t) => { f.rotation.y = Math.sin(t * 2.2 + x) * 0.14; });
    solid(x, z, 0.8, 0.8, 99); S.add(2.6, 0.5, 2.6, 0xe9edf5, x, 0.25, z); S.add(1.8, 0.4, 1.8, 0xc9ced8, x, 0.65, z);
  };
  flagPole(-8, -17, 've'); flagPole(4, -17, 'bo', 13);
  S.add(12, 0.6, 4, 0x8a5a2b, -2, 0.3, -27.5); S.add(12.6, 0.3, 4.4, 0xffd23f, -2, 0.7, -27.5); solid(-2, -27.5, 12, 4, 0.8);   // tarima
  [-7.4, 3.4].forEach((x) => S.add(0.4, 6, 0.4, 0x8a5a2b, x, 3.7, -29)); S.add(12, 1.2, 0.5, 0xe0242c, -2, 6.8, -29); S.add(12, 0.6, 0.5, 0xffd23f, -2, 7.7, -29); S.add(12, 0.5, 0.4, 0x1b4fd6, -2, 6.0, -29);
  const kiosk = (x, z, awn, icon, col) => { S.add(3.6, 2.4, 2.2, col, x, 1.2, z); S.add(4.2, 0.35, 3.0, awn, x, 2.7, z - 0.4); S.add(4.0, 0.15, 0.5, 0xffffff, x, 1.35, z - 1.25); solid(x, z, 3.6, 2.2, 99); plane(1.5, 1.5, emojiTexture(icon), x, 2.0, z - 1.12, Math.PI); };
  kiosk(-46, 11, 0xe0242c, '🥖', 0xffe7b8); kiosk(-38, 11, 0x19d3e8, '🍦', 0xffffff); kiosk(-30, 11, 0xffb300, '📚', 0xffe7b8);
  kiosk(10, -8, 0xffd23f, '🫓', 0xffe7b8); // arepera
  for (const [x, z] of [[-13, -4], [9, -4], [-13, -24], [9, -24]]) Z.palm(ctx, x, z, 7);
  [[-12, -10, Math.PI / 2], [8, -10, -Math.PI / 2], [-2, -3, 0]].forEach(([x, z, r], i) => Z.bench(ctx, x, z, r, [0xffb300, 0x2ee6d6, 0xff4fa3][i]));
  [[-14, -20], [10, -20], [-14, -6], [10, -4]].forEach(([x, z]) => Z.lamp(ctx, x, z));
  // músicos (decoración): arpista, cuatrista y maraquero
  const musicians = [];
  [[-5.5, 0xe0242c, 'arpa'], [-2, 0x1b4fd6, 'cuatro'], [1.5, 0x1b9a3b, 'maracas']].forEach(([dx, col, ins], i) => {
    const p = buildPerson({ shirt: col, bottom: 0xf2f2f2, hair: 0x2a1c14, hairStyle: 'corto', skin: [0xe0a47a, 0xf2b38a, 0xc98b5e][i], accessory: 'sombrero', accColor: 0xf5deb3, height: 1.1 });
    p.group.position.set(dx, 0.7, -27.8); p.group.rotation.y = 0; scene.add(p.group); musicians.push(p);
    if (ins === 'arpa') { p.group.add(block(0.2, 1.7, 0.7, 0x8a4a1a, 0.8, 0.9, 0.2)); p.group.add(block(0.9, 0.2, 0.2, 0x8a4a1a, 0.5, 1.7, 0.2)); }
    if (ins === 'cuatro') { p.group.add(block(0.5, 0.65, 0.18, 0xc98b3a, 0.25, 0.85, 0.35)); p.group.add(block(0.12, 0.6, 0.1, 0x7a3f1a, 0.25, 1.3, 0.35)); }
    if (ins === 'maracas') { p.group.add(block(0.2, 0.2, 0.2, 0xe0242c, 0.45, 1.1, 0.3)); p.group.add(block(0.2, 0.2, 0.2, 0xffd23f, -0.45, 1.1, 0.3)); }
  });
  interact.push({ id: 'musicos', x: -2, z: -25, r: 3.2, label: 'Escuchar a los músicos', run: () => { sfx.redoble(); giveSticker(activeProfile(), 'cuatro'); showMsg('🎶 ¡Arpa, cuatro y maracas: así suena el joropo!', 3200); } });

  // ---- Parque La Navidad: árbol gigante, pesebre, regalos, bastones, palmas con luces
  const tx = -40, tz = -22, bulbs = [0xff3b3b, 0xffd23f, 0x19d3e8, 0xff4fa3, 0xffffff];
  S.add(2.4, 3, 2.4, 0x7a3f1a, tx, 1.5, tz); solid(tx, tz, 2.4, 2.4, 99);
  for (let k = 0; k < 6; k++) { const w = 12 - k * 1.9; S.add(w, 2.4, w, k % 2 ? 0x1f9d55 : 0x28b463, tx, 4.0 + k * 2.2, tz); S.add(w + 0.2, 0.25, w + 0.2, 0xffffff, tx, 5.2 + k * 2.2, tz); }
  G.add(1.6, 1.6, 1.6, 0xffd23f, tx, 17.5, tz); G.add(0.5, 3, 0.5, 0xffd23f, tx, 17.5, tz);
  for (let i = 0; i < 70; i++) { const k = i % 6, w = (12 - k * 1.9) / 2 + 0.2, a = i * 2.4; G.add(0.4, 0.4, 0.4, bulbs[i % 5], tx + Math.cos(a) * w, 4.0 + k * 2.2 + ((i * 7) % 5) * 0.3 - 0.3, tz + Math.sin(a) * w); }
  solid(tx, tz, 11, 11, 3.5);
  for (let i = 0; i < 10; i++) { const a = i * 0.628, r = 8.6, x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r, c = bulbs[i % 4]; S.add(1.4, 1.2, 1.4, c, x, 0.6, z); S.add(1.5, 0.2, 0.3, 0xffffff, x, 1.15, z); S.add(0.3, 0.2, 1.5, 0xffffff, x, 1.2, z); solid(x, z, 1.4, 1.4, 1.2); }
  // pesebre
  const px = -52, pz = -36;
  S.add(7, 0.4, 5, 0xd9b27c, px, 0.2, pz); [-3, 3].forEach((dx) => S.add(0.4, 3.6, 0.4, 0x7a3f1a, px + dx, 2.2, pz - 1.6)); S.add(7.6, 0.5, 4.6, 0xc19a62, px, 4.2, pz - 0.2, { rx: 0.15 }); S.add(7, 2.8, 0.3, 0xd9b27c, px, 2.0, pz - 2.3);
  G.add(1, 1, 1, 0xffd23f, px, 6.0, pz - 0.5);
  [[-1.6, 0xff4fa3], [0, 0x2d6bd6], [1.6, 0x00a86b]].forEach(([dx, c]) => { S.add(0.8, 1.1, 0.6, c, px + dx, 1.0, pz + 0.2); S.add(0.55, 0.55, 0.55, 0xf2b38a, px + dx, 1.9, pz + 0.2); });
  S.add(1.2, 0.5, 0.8, 0xfff3c0, px + 0.2, 0.65, pz + 1.4); S.add(0.5, 0.4, 0.5, 0xf2b38a, px + 0.2, 1.05, pz + 1.4);
  solid(px, pz, 7, 5, 99);
  // bastones de caramelo y luces entre farolas
  for (let i = 0; i < 12; i++) { const x = -56 + (i % 6) * 5.6, z = i < 6 ? -8 : -41; for (let k = 0; k < 5; k++) S.add(0.35, 0.5, 0.35, k % 2 ? 0xffffff : 0xe0242c, x, 0.25 + k * 0.5, z); S.add(0.9, 0.35, 0.35, 0xe0242c, x + 0.3, 2.7, z); S.add(0.35, 0.35, 0.35, 0xffffff, x + 0.65, 2.5, z); }
  [[-54, -26], [-26, -26], [-54, -14], [-26, -14], [-48, -8], [-30, -8]].forEach(([x, z]) => { Z.palm(ctx, x, z, 6); for (let k = 0; k < 7; k++) G.add(0.3, 0.3, 0.3, bulbs[k % 5], x + Math.cos(k) * 0.7, 1 + k * 0.7, z + Math.sin(k) * 0.7); });
  for (let x = -56; x <= -24; x += 2) G.add(0.25, 0.25, 0.25, bulbs[(x / 2 + 40) % 5 | 0], x, 3.2 + Math.sin(x) * 0.4, -43);
  // ingredientes de hallacas: plátano (hojas), maíz y olla del guiso
  for (let i = 0; i < 6; i++) { const x = -32 + (i % 3) * 1.6, z = -12 + (i >> 1) * 1.2; S.add(0.35, 2.4, 0.35, 0x5a3c1a, x, 1.2, z); S.add(2.6, 0.18, 0.8, 0x2ea85a, x, 2.6, z, { rz: 0.4 }); S.add(2.6, 0.18, 0.8, 0x1f8f4a, x, 2.5, z, { rz: -0.4 }); }
  for (let i = 0; i < 12; i++) { const x = -56 + (i % 4) * 1.2, z = -22 + (i >> 2) * 1.4; S.add(0.2, 1.6, 0.2, 0x2e9f3e, x, 0.8, z); S.add(0.35, 0.7, 0.35, 0xffd23f, x, 1.1, z + 0.2); }
  S.add(2.2, 1.6, 2.2, 0x333844, -34, 0.8, -34); S.add(1.6, 0.35, 1.6, 0x7a2a14, -34, 1.7, -34); S.add(2.6, 0.3, 2.6, 0xff8a1f, -34, 0.15, -34); solid(-34, -34, 2.6, 2.6, 1.8);

  // ---- Parque Cachamay (orilla oeste, árboles de mango y palmas) e isla
  for (let x = 1; x < 22; x += 2) for (let z = 2; z < 36; z += 2) S.add(1.94, 0.02, 1.94, ((x + z) / 2) & 1 ? 0x3fe468 : 0x35e05a, x, 0.02, z, F);
  for (let x = 39; x < 59; x += 2) for (let z = 4; z < 40; z += 2) S.add(1.94, 0.02, 1.94, ((x + z) / 2) & 1 ? 0x3fe468 : 0x35e05a, x, 0.02, z, F);
  [[4, 12], [10, 8], [16, 14], [6, 26], [14, 28], [19, 30], [3, 33]].forEach(([x, z], i) => (i % 2 ? Z.palm(ctx, x, z, 6) : Z.oak(ctx, x, z, 1.0)));
  [[42, 10], [48, 8], [54, 14], [44, 24], [52, 28], [56, 36], [40, 34]].forEach(([x, z], i) => (i % 2 ? Z.oak(ctx, x, z, 1.1) : Z.palm(ctx, x, z, 7)));
  // glorieta (kiosco) y bancas junto a los saltos
  S.add(5, 0.3, 5, 0xe8d9b0, 12, 0.15, 22); [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([dx, dz]) => S.add(0.3, 3.2, 0.3, 0xffffff, 12 + dx, 1.8, 22 + dz)); S.add(5.8, 0.5, 5.8, 0xe0583a, 12, 3.6, 22); S.add(3.4, 0.5, 3.4, 0xe0583a, 12, 4.1, 22); S.add(1.4, 0.5, 1.4, 0xffd23f, 12, 4.6, 22); solid(12, 22, 5, 5, 0.4);
  Z.bench(ctx, 21, 8, Math.PI / 2, 0xffb300); Z.bench(ctx, 21, 14, Math.PI / 2, 0x2ee6d6); Z.bench(ctx, 41, 12, -Math.PI / 2, 0xff4fa3);
  [22.4].forEach((x) => { for (let z = 2; z < 14; z += 1.2) S.add(0.12, 1.0, 0.12, 0xffffff, x, 0.5, z); S.add(0.12, 0.12, 12, 0xffffff, x, 1.0, 8); });
  interact.push({ id: 'mirador_saltos', x: 20.6, z: 8, r: 2.6, label: 'Mirar los saltos', run: () => { sfx.pop(); showMsg('💦 ¡Los saltos de Cachamay! Aquí el río Caroní baja en cascadas.', 3600); } });
  // mirador de Macagua con telescopio
  S.add(6, 0.3, 4, 0xe8d9b0, 10, 0.15, 32); [-2.6, 2.6].forEach((dx) => S.add(0.12, 1.0, 4, 0xffffff, 10 + dx, 0.6, 32)); S.add(0.2, 1.4, 0.2, 0x333844, 10, 0.9, 33); S.add(1.4, 0.4, 0.4, 0x333844, 10.5, 1.7, 33, { rz: 0.4 }); solid(10, 33, 0.8, 0.8, 99);
  interact.push({ id: 'telescopio', x: 10, z: 31, r: 2.4, label: 'Mirar por el telescopio', run: () => { sfx.pop(); showMsg('⚡ Al fondo está la represa de Macagua: ¡da luz a muchas casas!', 3600); } });
  // mirador del Orinoco (malecón)
  S.add(8, 0.3, 4, 0xe8d9b0, 16, 0.15, -43.5); S.add(8.2, 0.14, 0.14, 0xffffff, 16, 1.0, -45.6); [-4, 0, 4].forEach((dx) => S.add(0.16, 1.0, 0.16, 0xe0242c, 16 + dx, 0.5, -45.6)); solid(16, -45.7, 8.4, 0.4, 99);
  const mirador = { x: 16, z: -43.5 };

  // ---- Fauna: toninas (delfines del Orinoco), chigüires y guacamayas
  const toninas = [];
  [[10, -52], [18, -50], [26, -53]].forEach(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, -2, z); scene.add(g);
    g.add(block(0.8, 0.8, 2.0, 0xc9a8c8, 0, 0, 0)); g.add(block(0.5, 0.45, 0.8, 0xe9b8d0, 0, -0.05, 1.3)); g.add(block(0.15, 0.7, 0.8, 0xa890b0, 0, 0.55, -0.1)); g.add(block(1.5, 0.12, 0.5, 0xa890b0, 0, 0, -1.2)); g.add(block(0.14, 0.14, 0.14, 0x222, 0.28, 0.2, 1.1, false)); g.add(block(0.14, 0.14, 0.14, 0x222, -0.28, 0.2, 1.1, false));
    toninas.push({ g, x, z, t: -i * 1.7 - 1, dur: 1.5, wait: 4 + i * 1.3, active: false, ang: i * 0.6 });
  });
  const jump = (n, forced = false) => { n.active = true; n.t = 0; n.dur = forced ? 1.7 : 1.4; if (!forced) sfx.pop(); };
  const toninaApi = { list: toninas, jump: (i) => jump(toninas[i], true), jumpAll: () => toninas.forEach((n, i) => setTimeout(() => jump(n, true), i * 350)) };
  const chiguires = [];
  [[-24, -42], [-12, -42.5], [50, 30], [46, 33]].forEach(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = i * 1.2; scene.add(g);
    g.add(block(1.0, 0.7, 1.7, 0x8a5a2b, 0, 0.6, 0)); g.add(block(0.75, 0.62, 0.7, 0x9c6a35, 0, 0.7, 1.05)); g.add(block(0.2, 0.2, 0.15, 0x5a3c1a, 0.3, 1.1, 1.0)); g.add(block(0.2, 0.2, 0.15, 0x5a3c1a, -0.3, 1.1, 1.0)); g.add(block(0.14, 0.14, 0.14, 0x111, 0.25, 0.85, 1.42, false)); g.add(block(0.14, 0.14, 0.14, 0x111, -0.25, 0.85, 1.42, false));
    [[-0.35, -0.6], [0.35, -0.6], [-0.35, 0.6], [0.35, 0.6]].forEach(([dx, dz]) => g.add(block(0.2, 0.3, 0.2, 0x6b4421, dx, 0.15, dz)));
    solid(x, z, 1.2, 1.8, 0.8);
    interact.push({ id: 'chiguire' + i, x, z, r: 2.4, label: 'Saludar al chigüire', run: () => { sfx.pop(); giveSticker(activeProfile(), 'chiguire'); showMsg('🦫 ¡Un chigüire! Es el roedor más grande del mundo y vive junto a los ríos.', 3800); } });
    chiguires.push({ g, ph: i });
  });
  const macaws = [];
  const macaw = (x, y, z, body, wing, ry = 0) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
    g.add(block(0.45, 0.8, 0.4, body, 0, 0.4, 0)); g.add(block(0.4, 0.4, 0.4, body, 0, 0.95, 0.1)); g.add(block(0.2, 0.2, 0.25, 0xfff3c0, 0, 0.95, 0.38)); g.add(block(0.14, 0.14, 0.14, 0x111, 0.2, 1.02, 0.32, false)); g.add(block(0.14, 0.14, 0.14, 0x111, -0.2, 1.02, 0.32, false));
    g.add(block(0.2, 0.9, 0.5, wing, 0.3, 0.35, -0.1)); g.add(block(0.2, 0.9, 0.5, wing, -0.3, 0.35, -0.1)); g.add(block(0.25, 0.9, 0.2, wing, 0, -0.2, -0.35));
    return g;
  };
  [[-20, -37, 0xe0242c, 0x1b4fd6], [-31, -9, 0xffd23f, 0x1b4fd6], [14, 14, 0xe0242c, 0xffd23f], [52, 18, 0x1b4fd6, 0xffd23f]].forEach(([x, z, b, w], i) => {
    S.add(0.3, 3.0, 0.3, 0x7a3f1a, x, 1.5, z); S.add(1.4, 0.2, 0.3, 0x7a3f1a, x, 3.1, z); solid(x, z, 0.5, 0.5, 99);
    const g = macaw(x, 3.2, z, b, w, i); macaws.push({ g, ph: i });
  });

  // ---- Paisaje al fondo: selva al otro lado del Orinoco, tepuyes y el Salto Ángel
  for (let i = 0; i < 70; i++) { const x = -150 + i * 4.4 + rand() * 3, z = -76 - rand() * 16, h = 6 + rand() * 6; S.add(5, 2, 5, 0x1f9d55, x, h, z, F); S.add(1, h, 1, 0x5a3c1a, x, h / 2, z, F); S.add(6.5, 1.4, 6.5, 0x28b463, x, h + 1.2, z, F); }
  const tepui = (x, z, w, h, col) => { S.add(w, h, w * 0.8, col, x, h / 2, z, F); S.add(w + 3, 6, w * 0.8 + 3, 0x2f8f4a, x, h + 3, z, F); S.add(w * 0.5, 4, w * 0.4, 0x3fae5a, x + w * 0.1, h + 8, z, F); for (let k = 0; k < 4; k++) S.add(w + 4, h * 0.12, w * 0.8 + 4, 0xb06a3c, x, h * (0.22 + k * 0.2), z, F); };
  tepui(110, 150, 60, 70, 0xc77a45); tepui(60, 176, 70, 90, 0xb86a3a); tepui(-40, 190, 56, 60, 0xd08650); tepui(-120, 170, 64, 76, 0xbd703f); tepui(170, 80, 50, 62, 0xc2733f);
  S.add(4, 86, 2, 0xffffff, 60, 45, 146.8, F); S.add(12, 4, 5, 0xe9f6ff, 60, 2, 146.2, F);                       // Salto Ángel (la cascada más alta del mundo)
  for (let i = 0; i < 70; i++) { const a = rand() * Math.PI * 2, rad = 85 + rand() * 40, w = 5 + rand() * 6, h = 6 + rand() * 18; if (Math.sin(a) < -0.2) continue; S.add(w, h, w, [0x9fb4d6, 0xc3cde6, 0xffd9b0, 0xb8e0d6][i % 4], Math.cos(a) * rad, h / 2, Math.sin(a) * rad, F); }

  // ---- Vegetación general
  ctx.reserved.push({ minX: -62, maxX: 62, minZ: -62, maxZ: -40 }, { minX: -60, maxX: -20, minZ: -44, maxZ: -2 }, { minX: -20, maxX: 14, minZ: -34, maxZ: 12 },
    { minX: -60, maxX: -14, minZ: 6, maxZ: 50 }, { minX: -2, maxX: 62, minZ: 0, maxZ: 62 }, { minX: 18, maxX: 42, minZ: -50, maxZ: 62 });
  const free = (x, z, m = 2) => !ctx.reserved.some((r) => x > r.minX - m && x < r.maxX + m && z > r.minZ - m && z < r.maxZ + m);
  for (let i = 0, k = 0; i < 800 && k < 60; i++) { const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116; if (!free(x, z)) continue; k++; (k % 2 ? Z.palm : Z.oak)(ctx, x, z, k % 2 ? 6 : 0.8 + rand() * 0.4); }
  for (let i = 0, k = 0; i < 800 && k < 90; i++) { const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116; if (free(x, z)) { Z.flower(ctx, x, z); k++; } }
  [-14, 14, 21].forEach((x) => Z.palm(ctx, x, 9.6, 6));

  // ---- Radio de joropo junto al punto de partida
  const radio = { x: -1, z: 11 };
  const rg = new THREE.Group(); rg.position.set(radio.x, 0, radio.z); scene.add(rg);
  rg.add(block(1.5, 1.0, 0.8, 0x1b9a3b, 0, 0.8, 0)); rg.add(block(1.7, 0.3, 1.0, 0xffd23f, 0, 0.15, 0)); rg.add(block(0.5, 0.5, 0.1, 0xe0242c, -0.4, 0.8, 0.42, false)); rg.add(block(0.5, 0.5, 0.1, 0xe0242c, 0.4, 0.8, 0.42, false)); rg.add(block(0.3, 0.3, 0.1, 0xffffff, 0, 1.15, 0.42, false));
  rg.userData.note = block(0.3, 0.3, 0.1, 0xff4fa3, 0, 2.0, 0, false); rg.add(rg.userData.note); solid(radio.x, radio.z, 1.8, 1.1, 1.3);
  interact.push({ id: 'radio', x: radio.x, z: radio.z, r: 2.2, label: 'la radio' });

  S.build(scene); G.build(scene);

  // ---- Altura del suelo: solo los dos puentes
  const heightAt = (x, z) => {
    let h = 0;
    for (const b of bridges) if (Math.abs(z - b.z) < b.half && x > b.x0 && x < b.x1) h = Math.max(h, bridgeH(b, x));
    for (const r of ramps) if (x > r.minX && x < r.maxX && z > r.minZ && z < r.maxZ) h = Math.max(h, r.h(x, z));
    return h;
  };

  const paintMinimap = (b, W, k, off) => {
    b.fillStyle = '#d8ac5c'; b.fillRect(0, (-62 + off) * k, W, 18 * k);
    b.fillStyle = '#6b4a38'; b.fillRect((CX0 + off) * k, (-46 + off) * k, (CX1 - CX0) * k, 120 * k);
    b.fillStyle = '#6a7690'; b.fillRect(0, (1 + off) * k, W, 7 * k);
    b.fillStyle = '#ffe0b0'; b.fillRect((-20 + off) * k, (-32 + off) * k, 36 * k, 30 * k);
    b.fillStyle = '#ffd9d9'; b.fillRect((-60 + off) * k, (-43 + off) * k, 40 * k, 40 * k);
    b.fillStyle = '#ff9a5c'; [PUENTE_Z, PASARELA_Z].forEach((z) => b.fillRect((CX0 - 2 + off) * k, (z - 3 + off) * k, (CX1 - CX0 + 4) * k, 6 * k));
  };

  const porch = { minX: 1e6, maxX: 1e6 + 1, minZ: 1e6, maxZ: 1e6 + 1 };
  let t = 0;
  function update(dt, pp) {
    t += dt;
    for (const a of anims) a(dt, t);
    musicians.forEach((m, i) => m.animate(dt, 0, false));
    macaws.forEach((m) => { m.g.rotation.z = Math.sin(t * 2 + m.ph) * 0.04; });
    chiguires.forEach((c) => { c.g.position.y = Math.abs(Math.sin(t * 1.4 + c.ph)) * 0.02; });
    toninas.forEach((n) => {
      if (!n.active) { n.t += dt; if (n.t > n.wait) { jump(n); n.wait = 5 + rand() * 5; } else return; }
      n.t += dt; const u = n.t / n.dur;
      if (u >= 1) { n.active = false; n.t = 0; n.g.position.y = -2; return; }
      const arc = Math.sin(u * Math.PI);
      n.g.position.set(n.x + (u - 0.5) * 3.2, -1.2 + arc * 2.6, n.z); n.g.rotation.x = -Math.cos(u * Math.PI) * 0.9; n.g.rotation.y = Math.PI / 2 + 0.2 * n.ang;
      n.g.visible = true;
    });
    return false;
  }

  const api = { riding: null, rideExit: null };
  Object.assign(api, { colliders, spawn: meta.spawn, sun, radio, porch, radioNote: rg.userData.note, update, decorSlots: [], dogBed: { x: 0, z: 0 },
    heightAt, interact, hidden, zones: ZONES, boat: null, spots: { mirador, paco: { x: 47, z: 17 } }, houseBounds: null, toninas: toninaApi, gate, paintMinimap, chins: [] });
  return api;
}
