// Cielo con sol y nubes, y el paisaje lejano propio de cada país (montañas, mesetas, dunas, mar…)
// que se va perdiendo en el horizonte. Es solo decorado: está fuera del área de juego.
import * as THREE from '../../lib/three.module.js';
import { mezclador } from './mezcla.js';

// ---------- ruido suave ----------
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const liso = (t) => t * t * (3 - 2 * t);
function ruido(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), u = liso(x - xi), v = liso(z - zi);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, z) => ruido(x, z) * 0.6 + ruido(x * 2.3 + 7, z * 2.3 + 3) * 0.28 + ruido(x * 5.1 + 1, z * 5.1 + 9) * 0.12;
const paso = (a, b, x) => liso(Math.max(0, Math.min(1, (x - a) / (b - a))));

// ---------- formas de relieve: devuelven la altura (0 a 1) en un punto; t va de 0 (borde cercano) a 1 (lejano) ----------
const loma = (t) => Math.pow(Math.sin(Math.PI * t), 0.9);
const muro = (t) => paso(0.05, 0.22, t) * (1 - paso(0.78, 0.95, t));
const FORMAS = {
  lomas: (x, z, t) => loma(t) * (0.25 + 0.75 * fbm(x / 55, z / 55)),
  picos: (x, z, t) => loma(t) * (0.2 + Math.pow(1 - Math.abs(2 * fbm(x / 46, z / 46) - 1), 2.6) * 0.9),
  tepuy: (x, z, t) => muro(t) * (paso(0.53, 0.57, fbm(x / 70, z / 70)) * (0.92 + 0.08 * ruido(x / 9, z / 9)) + 0.1 * fbm(x / 20, z / 20)),
  karst: (x, z, t) => muro(t) * Math.sqrt(paso(0.55, 0.78, fbm(x / 30, z / 30))) + 0.06 * loma(t),
  domos: (x, z, t) => muro(t) * Math.sqrt(paso(0.6, 0.76, fbm(x / 48, z / 48))) + 0.1 * loma(t) * fbm(x / 30, z / 30),
  dunas: (x, z, t) => loma(t) * (0.15 + 0.85 * Math.pow(Math.abs(Math.sin((x + z * 0.4) / 26 + fbm(x / 60, z / 60) * 5)), 1.6)) * (0.4 + 0.6 * fbm(x / 90, z / 90)),
};

/** dir en grados: 0 norte (-z), 90 este, 180 sur, -90 oeste. */
const sector = (ang, c, w) => { let d = Math.abs(((ang - c + 540) % 360) - 180); return 1 - paso(w / 2 - 18, w / 2 + 18, d); };
const enSector = (x, z, lista) => lista === 'todo' || !!lista && lista.some(([c, w]) => sector(Math.atan2(x, -z) * 180 / Math.PI, c, w) > 0.5);

// r0/r1: distancia · h: altura · f: cuánto se funde con la bruma · dir: [centro, ancho] · nieve: altura desde la que blanquea
const lomas = (r0, r1, h, c, c2, f, o = {}) => Object.assign({ tipo: 'lomas', r0, r1, h, c, c2, f }, o);
const R = (tipo, r0, r1, h, c, c2, f, o = {}) => Object.assign({ tipo, r0, r1, h, c, c2, f }, o);

export const PAISAJES = {
  sanantonio: { zen: 0x2f7fd0, hor: 0xd3e9f7, nubes: 0.35, suelo: 0x9aab5c, anillos: [lomas(200, 330, 14, 0x6f8a44, 0x9aa55a, 0.2), lomas(300, 480, 24, 0x5f7f48, 0x8c9c62, 0.42), lomas(450, 700, 34, 0x56745a, 0x7d9472, 0.62)] },
  denver: { zen: 0x2468c4, hor: 0xd6e8fa, nubes: 0.3, suelo: 0xa8a466, anillos: [R('picos', 250, 420, 100, 0x40603f, 0x7d7468, 0.25, { dir: [-90, 190], nieve: 62 }), R('picos', 380, 640, 170, 0x45607a, 0x8a8f9c, 0.45, { dir: [-90, 210], nieve: 95 }), lomas(280, 600, 10, 0xb5a86a, 0xc7b878, 0.5, { dir: [90, 200] })] },
  santiago: { zen: 0x2d6fc2, hor: 0xe0e7f2, nubes: 0.2, suelo: 0x8f9a63, anillos: [R('picos', 270, 430, 110, 0x6d6450, 0x93826c, 0.25, { dir: [0, 150], nieve: 70 }), R('picos', 400, 680, 200, 0x66708a, 0x8d8fa3, 0.45, { dir: [20, 200], nieve: 110 }), lomas(260, 450, 34, 0x6f7a4a, 0x948b5e, 0.35, { dir: [180, 180] })] },
  guayana: { zen: 0x1f78c8, hor: 0xd8eef4, nubes: 0.55, suelo: 0x2f9a52, anillos: [lomas(215, 330, 13, 0x1c6e3c, 0x35a355, 0.18), R('tepuy', 290, 470, 80, 0xb8704a, 0x2f7d46, 0.38), R('tepuy', 440, 690, 120, 0x9a6a55, 0x3f7a58, 0.6)] },
  caracas: { zen: 0x2c77cc, hor: 0xd9ecf8, nubes: 0.45, suelo: 0x3a9a50, mid: { arbol: 'redondo', n: 260, casas: 130 }, anillos: [R('picos', 190, 340, 78, 0x2c6e3f, 0x4c8c50, 0.24, { dir: [0, 170] }), lomas(200, 370, 30, 0x35784a, 0x5a9a58, 0.3, { dir: [180, 210] }), R('picos', 360, 600, 100, 0x3a6a62, 0x567f74, 0.55)] },
  rio: { zen: 0x1a74cf, hor: 0xd2eef8, nubes: 0.35, suelo: 0x1d9fc9, mar: 'todo', mid: { barcos: 26 }, anillos: [R('domos', 190, 330, 80, 0x5d6a5c, 0x2f8f50, 0.2, { dir: [-70, 150] }), R('domos', 250, 430, 60, 0x6b6a66, 0x388a58, 0.35, { dir: [40, 80] }), R('picos', 390, 620, 90, 0x35705a, 0x4f8a72, 0.55, { dir: [-60, 190] })] },
  madrid: { zen: 0x2b72c8, hor: 0xe2eaf4, nubes: 0.3, suelo: 0xc2ab6a, mid: { arbol: 'redondo', n: 130, casas: 150 }, anillos: [lomas(200, 330, 11, 0xb29a58, 0xc8b272, 0.2), R('picos', 320, 520, 74, 0x4c6a6a, 0x73849a, 0.45, { dir: [-20, 160], nieve: 54 }), lomas(420, 660, 22, 0x93805c, 0xab9a74, 0.6)] },
  paris: { zen: 0x4f8ccc, hor: 0xdfe7ef, nubes: 0.62, suelo: 0x7fa968, mid: { arbol: 'redondo', n: 200, casas: 240 }, anillos: [lomas(215, 340, 10, 0x5c8a5a, 0x7da372, 0.3), lomas(330, 520, 20, 0x5a7f70, 0x789486, 0.55)] },
  italia: { zen: 0x1f72cc, hor: 0xd6ebf8, nubes: 0.25, suelo: 0x8fa85a, mar: [[180, 140]], anillos: [lomas(215, 330, 20, 0x6e8a3e, 0xb3a35e, 0.2, { dir: [-60, 220] }), R('picos', 330, 560, 90, 0x56708a, 0x808ea0, 0.48, { dir: [-10, 130], nieve: 58 }), lomas(380, 600, 34, 0x667f52, 0x97986a, 0.55, { dir: [-90, 140] })] },
  egipto: { zen: 0x3b84c8, hor: 0xf4e3c4, nubes: 0.08, suelo: 0xe3c27c, mid: { arbol: 'palma', n: 50 }, anillos: [R('dunas', 190, 320, 15, 0xd9b36a, 0xf0d295, 0.14), R('dunas', 300, 480, 26, 0xcfa466, 0xe8c78c, 0.36), lomas(450, 690, 30, 0xb98f68, 0xcfa880, 0.6)], piramides: [[-210, -150, 70], [-290, -110, 54], [-160, -230, 38]] },
  india: { zen: 0x3f86c4, hor: 0xf3e4d2, nubes: 0.35, suelo: 0x86b04e, mid: { arbol: 'redondo', n: 280, casas: 50 }, anillos: [lomas(200, 330, 10, 0x5d8a3c, 0x86a850, 0.2), R('picos', 380, 640, 170, 0x66758c, 0x9096a8, 0.55, { dir: [0, 150], nieve: 85 })] },
  china: { zen: 0x5a92c4, hor: 0xdfe9ea, nubes: 0.45, suelo: 0x62a866, mid: { arbol: 'bambu', n: 300 }, anillos: [R('karst', 180, 300, 64, 0x6f7d6a, 0x2f7d46, 0.22), R('karst', 280, 450, 95, 0x6f8080, 0x45805c, 0.45), R('picos', 430, 660, 110, 0x6a8490, 0x86a0a6, 0.66)] },
  australia: { zen: 0x1878d0, hor: 0xe6eef2, nubes: 0.2, suelo: 0xc9713f, mar: [[90, 190]], mid: { barcos: 12 }, anillos: [lomas(225, 340, 8, 0xb0582e, 0xd98a4a, 0.14, { dir: [-90, 170] }), lomas(350, 620, 20, 0x9a6a5a, 0xb98a72, 0.5, { dir: [-90, 180] })], uluru: [-250, -70] },
};

// ---------- cielo ----------
function cielo(p, solDir) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { zen: { value: new THREE.Color(p.zen) }, hor: { value: new THREE.Color(p.hor) }, sol: { value: solDir }, t: { value: 0 }, nubes: { value: p.nubes } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 d; uniform vec3 zen, hor, sol; uniform float t, nubes;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int k = 0; k < 5; k++) { v += a*n(p); p = p*2.03 + 11.3; a *= 0.5; } return v; }
      void main(){
        vec3 v = normalize(d); float y = max(v.y, 0.0);
        vec3 c = mix(hor, zen, pow(min(1.0, y * 1.35), 0.62));
        float s = max(dot(v, sol), 0.0);
        c += vec3(1.0, 0.78, 0.45) * (pow(s, 8.0) * 0.16 + pow(s, 120.0) * 0.45);
        c = mix(c, vec3(1.0, 0.97, 0.86), smoothstep(0.9990, 0.9995, s));
        vec2 uv = v.xz / (y + 0.14) * 1.25 + vec2(t * 0.006, t * 0.002);
        float q = fbm(uv + fbm(uv * 1.7) * 0.6);
        float m = smoothstep(0.72 - nubes * 0.34, 0.95 - nubes * 0.25, q) * smoothstep(0.02, 0.2, v.y);
        vec3 nube = mix(vec3(0.62, 0.68, 0.78), vec3(1.0, 0.98, 0.94), smoothstep(0.35, 0.8, fbm(uv * 2.4 + 3.0) + s * 0.3));
        c = mix(c, nube, m * 0.92);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), mat);
  m.frustumCulled = false; m.renderOrder = -10;
  return m;
}

// ---------- relieve ----------
const LUZ = new THREE.Vector3(0.45, 0.75, 0.45).normalize();
function anillo(a, hor, seed) {
  const NA = 260, NR = 18, pos = [], col = [], idx = [];
  const forma = FORMAS[a.tipo], c1 = new THREE.Color(a.c), c2 = new THREE.Color(a.c2), nieve = new THREE.Color(0xf4f7ff), c = new THREE.Color();
  for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) {
    const t = j / NR, th = (i % NA) / NA * Math.PI * 2, r = a.r0 + (a.r1 - a.r0) * t, x = Math.sin(th) * r, z = -Math.cos(th) * r;
    const w = a.dir ? sector(th * 180 / Math.PI, a.dir[0], a.dir[1]) : 1;
    pos.push(x, -1.4 + a.h * w * forma(x + seed, z - seed, t), z);
  }
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const k = j * (NA + 1) + i; idx.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const flat = g.toNonIndexed(); g.dispose(); flat.computeVertexNormals();
  const P = flat.attributes.position, N = flat.attributes.normal, bruma = new THREE.Color(hor);
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i), x = P.getX(i), z = P.getZ(i), ny = Math.abs(N.getY(i));
    const u = Math.max(0, Math.min(1, y / (a.h * 0.8)));
    // en los acantilados (tepuyes, karst) se ve la roca; arriba, la vegetación
    if (a.tipo === 'tepuy' || a.tipo === 'karst' || a.tipo === 'domos') c.copy(ny > 0.62 ? c2 : c1); else c.copy(c1).lerp(c2, u);
    if (a.nieve && y + ruido(x / 14, z / 14) * 22 - 11 > a.nieve) c.copy(nieve);
    const luz = 0.62 + 0.5 * Math.max(0, N.getX(i) * LUZ.x + ny * LUZ.y + N.getZ(i) * LUZ.z) + (ruido(x / 6, z / 6) - 0.5) * 0.12;
    c.multiplyScalar(luz).lerp(bruma, Math.min(0.9, a.f + (1 - u) * 0.16)); // abajo hay más bruma que en las cumbres
    col.push(c.r, c.g, c.b);
  }
  flat.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); flat.deleteAttribute('normal');
  const m = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
  m.matrixAutoUpdate = false;
  return m;
}

/** Llanura (o mar) que llega hasta el horizonte, por debajo de todo lo demás. */
function llanura(p) {
  const radios = [0, 90, 170, 240, 320, 420, 560, 760], NA = 120, pos = [], col = [], idx = [];
  const tierra = new THREE.Color(p.suelo), agua = new THREE.Color(0x1d8fc0), hor = new THREE.Color(p.hor), c = new THREE.Color();
  radios.forEach((r) => {
    for (let i = 0; i <= NA; i++) {
      const th = (i % NA) / NA * Math.PI * 2, x = Math.sin(th) * r, z = -Math.cos(th) * r;
      pos.push(x, -1.5, z);
      c.copy(p.mar && p.mar !== 'todo' && r > 0 && enSector(x, z, p.mar) ? agua : tierra);
      c.multiplyScalar(0.9 + ruido(x / 40, z / 40) * 0.2).lerp(hor, paso(150, 720, r) * 0.95);
      col.push(c.r, c.g, c.b);
    }
  });
  for (let j = 0; j < radios.length - 1; j++) for (let i = 0; i < NA; i++) { const k = j * (NA + 1) + i; idx.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
}

// ---------- cosas a media distancia: arboledas, caseríos, veleros ----------
function modelo(tipo) {
  const m = mezclador();
  const bola = (rx, ry, rz, c, x, y, z, giro = 0, inc = 0) => m.put(m.ico, c, x, y, z, rx, ry, rz, giro, 0, inc);
  if (tipo === 'redondo') { m.cyl(0.35, 2.4, 0x6b4a2a, 0, 1.2, 0); bola(2.2, 2, 2.2, 0x3f9a48, 0, 3.6, 0); bola(1.5, 1.4, 1.5, 0x55b155, 0.9, 4.7, 0.4); }
  else if (tipo === 'palma') { m.cyl(0.3, 6, 0x8a6a3a, 0, 3, 0); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; bola(1.8, 0.2, 0.5, 0x3f9a48, Math.cos(a) * 1.5, 5.8, Math.sin(a) * 1.5, -a, -0.35); } }
  else if (tipo === 'bambu') { for (let i = 0; i < 4; i++) { const x = (hash(i, 1) - 0.5) * 2, z = (hash(i, 2) - 0.5) * 2, h = 4 + hash(i, 3) * 2; m.cyl(0.16, h, 0x6fae4a, x, h / 2, z); bola(0.8, 0.5, 0.8, 0x8ecb5a, x, h, z); } }
  else if (tipo === 'casa') { m.box(5, 3.4, 4, 0xffffff, 0, 1.7, 0); m.put(m.cono4, 0xc8684a, 0, 4.4, 0, 3.6, 2, 3.2); for (const x of [-1.4, 1.4]) m.box(0.9, 1.1, 0.1, 0x41566e, x, 1.9, 2.02); }
  else if (tipo === 'barco') { m.box(4, 0.8, 1.6, 0xffffff, 0, 0.3, 0); m.box(0.12, 5, 0.12, 0x6b4a2a, 0, 3, 0); m.put(m.cono4, 0xfff4e0, 0.8, 3, 0, 1.6, 4, 0.15); }
  return m;
}
function sembrar(scene, tipo, puntos, tintes) {
  if (!puntos.length) return;
  const tmp = new THREE.Group(); modelo(tipo).build(tmp);
  const geo = tmp.children[0] && tmp.children[0].geometry; if (!geo) return;
  const inst = new THREE.InstancedMesh(geo, tmp.children[0].material, puntos.length), o = new THREE.Object3D(), c = new THREE.Color();
  puntos.forEach(([x, y, z, s, ry], i) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); if (tintes) inst.setColorAt(i, c.setHex(tintes[i % tintes.length])); });
  scene.add(inst);
}

/** Pone el cielo y el horizonte del mundo. Devuelve update(dt, posicionDeLaCamara). */
export function horizonte(scene, mundo) {
  const p = PAISAJES[mundo] || PAISAJES.sanantonio;
  let sol = new THREE.Vector3(14, 24, 10);
  sol = new THREE.Vector3(sol.x, 11, sol.z - 22).normalize(); // sol bajo hacia el fondo, para que se vea
  const dome = cielo(p, sol); scene.add(dome);
  scene.background = new THREE.Color(p.hor);
  scene.fog = new THREE.Fog(new THREE.Color(p.hor), 110, 520);
  scene.add(llanura(p));
  p.anillos.forEach((a, i) => scene.add(anillo(a, p.hor, mundo.length * 37 + i * 101)));

  const M = p.mid || {};
  const puntos = (n, r0, r1, semilla, sMin, sMax, y, agua = false) => {
    const out = [];
    for (let i = 0; out.length < n && i < n * 8; i++) {
      const th = hash(i, semilla) * Math.PI * 2, r = r0 + Math.sqrt(hash(i, semilla + 1)) * (r1 - r0), x = Math.sin(th) * r, z = -Math.cos(th) * r;
      if (Math.abs(x) < 68 && Math.abs(z) < 68) continue;
      if (p.mar && p.mar !== 'todo' && enSector(x, z, p.mar) !== agua) continue;
      if (M.casas && semilla === 5 && ruido(x / 28, z / 28) < 0.5) continue; // las casas van en barrios
      out.push([x, y, z, sMin + hash(i, semilla + 2) * (sMax - sMin), hash(i, semilla + 3) * 6.28]);
    }
    return out;
  };
  if (M.arbol) sembrar(scene, M.arbol, puntos(M.n, 70, 200, 3, 0.8, 1.7, -0.3));
  if (M.casas) sembrar(scene, 'casa', puntos(M.casas, 76, 195, 5, 0.8, 1.5, -0.3), [0xffffff, 0xffe2b8, 0xf4c9b0, 0xd8e4f0, 0xfff0a8]);
  if (M.barcos) sembrar(scene, 'barco', puntos(M.barcos, 90, 200, 7, 0.9, 1.6, -0.2, true));

  const piedra = (color, f) => new THREE.MeshLambertMaterial({ color: new THREE.Color(color).lerp(new THREE.Color(p.hor), f), fog: false, flatShading: true });
  for (const [x, z, h] of p.piramides || []) { const m = new THREE.Mesh(new THREE.ConeGeometry(h * 0.95, h, 4), piedra(0xd2a863, 0.25)); m.position.set(x, h / 2 - 1.5, z); m.rotation.y = Math.PI / 4 + 0.3; scene.add(m); }
  if (p.uluru) {
    const g = new THREE.CylinderGeometry(44, 58, 34, 40, 3), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), a = Math.atan2(z, x), k = 0.86 + ruido(a * 7 + 9, 1) * 0.24; P.setX(i, x * k * 1.7); P.setZ(i, z * k * 0.8); if (P.getY(i) > 0) P.setY(i, P.getY(i) * (0.82 + ruido(x / 14, z / 14) * 0.3)); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, piedra(0xb4481f, 0.2)); m.position.set(p.uluru[0], 14, p.uluru[1]); m.rotation.y = 1.2; scene.add(m);
  }

  return (dt, camPos) => { dome.position.copy(camPos); dome.material.uniforms.t.value += dt; };
}
