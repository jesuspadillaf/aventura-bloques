// París con formas reales (torre de celosía, arco con bóveda, pirámide de cristal, catedral, edificios con buhardillas).
// Todo lo fijo se funde en UNA sola malla: muchas piezas, un solo dibujo para el iPad.
// Las sombras de contacto van pintadas en los colores, así que no cuestan nada al jugar.
import * as THREE from '../../lib/three.module.js';

const BOX = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
const BALL = new THREE.IcosahedronGeometry(1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10).toNonIndexed();
const CONE4 = new THREE.CylinderGeometry(0, 1, 1, 4).toNonIndexed(); CONE4.rotateY(Math.PI / 4);
const CONE8 = new THREE.ConeGeometry(1, 1, 8).toNonIndexed();
const HIP = new THREE.CylinderGeometry(0.55, 1, 1, 4).toNonIndexed(); HIP.rotateY(Math.PI / 4); // tejado de buhardilla
const R2 = Math.SQRT1_2;

function mezclador() {
  const pos = [], nor = [], col = [];
  const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Color();
  function put(geo, color, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) {
    e.set(rx, ry, rz, 'YXZ'); q.setFromEuler(e);
    m.compose(v.set(x, y, z), q, n.set(sx, sy, sz)); nm.getNormalMatrix(m); c.set(color);
    const P = geo.attributes.position, N = geo.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      const sombra = 0.68 + 0.32 * Math.min(1, Math.max(0, v.y / 3.2)) - (n.y < -0.5 ? 0.14 : 0); // más oscuro abajo y por debajo
      pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(c.r * sombra, c.g * sombra, c.b * sombra);
    }
  }
  const api = {
    put,
    box: (w, h, d, color, x, y, z, ry, rx, rz) => put(BOX, color, x, y, z, w, h, d, ry, rx, rz),
    ball: (r, color, x, y, z, sy = 1) => put(BALL, color, x, y, z, r, r * sy, r),
    cyl: (r, h, color, x, y, z) => put(CYL, color, x, y, z, r, h, r),
    /** Barra recta entre dos puntos. */
    beam(a, b, t, color) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz);
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
      const eu = new THREE.Euler().setFromQuaternion(quat, 'YXZ');
      put(BOX, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, t, len, t, eu.y, eu.x, eu.z);
    },
    /** Forma plana con grosor (arcos, frontones). */
    extrude(shape, depth, color, x, y, z, ry = 0) {
      const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -depth / 2);
      const ng = g.index ? g.toNonIndexed() : g; put(ng, color, x, y, z, 1, 1, 1, ry);
    },
    build(scene) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
      mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh);
    },
  };
  return api;
}

const mixers = new WeakMap();
const M = (k) => { let m = mixers.get(k); if (!m) { m = mezclador(); mixers.set(k, m); } return m; };

const STONE = 0xe8dcc0, STONE2 = 0xd4c4a0, ROOF = 0x6b7d96, ROOF2 = 0x56667d, IRON = 0x8a6248, IRON2 = 0x6e4c38;

/** Ventana con marco (mira hacia +z o girada con ry). */
function ventana(m, x, y, z, ry = 0, w = 0.8, h = 1.2) {
  const s = Math.sin(ry), c = Math.cos(ry);
  m.box(w + 0.22, h + 0.22, 0.1, 0xfff8ea, x, y, z, ry);
  m.box(w, h, 0.1, 0x4a6c9c, x + s * 0.04, y, z + c * 0.04, ry);
  m.box(0.07, h, 0.06, 0xfff8ea, x + s * 0.1, y, z + c * 0.1, ry);
}

/** Edificio parisino: piedra crema, balcones de hierro, tejado azul con buhardillas y chimeneas. */
function edificio(m, x, z, w, d, pisos = 3, tono = STONE) {
  const h = 2.2 + pisos * 1.9;
  m.box(w, h, d, tono, x, h / 2, z);
  m.box(w + 0.3, 0.25, d + 0.3, STONE2, x, 2.3, z); m.box(w + 0.45, 0.3, d + 0.45, STONE2, x, h, z);
  for (const s of [1, -1]) {
    const zz = z + s * (d / 2 + 0.05), ry = s > 0 ? 0 : Math.PI, n = Math.max(2, Math.floor(w / 1.6));
    for (let i = 0; i < n; i++) {
      const px = x - w / 2 + (i + 0.5) * (w / n);
      for (let p = 0; p < pisos; p++) ventana(m, px, 3.4 + p * 1.9, zz, ry, 0.7, 1.15);
      m.box(0.8, 1.7, 0.1, i === (n >> 1) ? 0x2f5d4a : 0x35507a, px, 0.95, zz, ry);
      m.box(0.6, 0.7, 0.5, 0xfff8ea, px, h + 0.75, z + s * (d / 2 - 0.55)); m.box(0.4, 0.45, 0.1, 0x4a6c9c, px, h + 0.75, z + s * (d / 2 - 0.27));
    }
    m.box(w, 0.08, 0.4, 0x333844, x, 4.55, z + s * (d / 2 + 0.2)); m.box(w, 0.06, 0.06, 0x333844, x, 5, z + s * (d / 2 + 0.38));
    for (let px = -w / 2 + 0.1; px <= w / 2; px += 0.45) m.box(0.05, 0.45, 0.05, 0x333844, x + px, 4.8, z + s * (d / 2 + 0.38));
  }
  m.put(HIP, ROOF, x, h + 0.9, z, (w + 0.2) * R2, 1.5, (d + 0.2) * R2);
  m.box(w * 0.55, 0.2, d * 0.55, ROOF2, x, h + 1.72, z);
  for (const px of [-w / 4, w / 4]) { m.box(0.45, 1, 0.45, 0xb5654a, x + px, h + 2.2, z); m.box(0.55, 0.15, 0.55, 0x8a4a36, x + px, h + 2.75, z); }
}

/** Arbolito recortado de bulevar. */
function arbol(m, k, x, z, s = 1) {
  m.cyl(0.18 * s, 2.2 * s, 0x7a5236, x, 1.1 * s, z);
  m.ball(1.25 * s, 0x4f9e4a, x, 3.1 * s, z, 0.95); m.ball(0.85 * s, 0x63b556, x + 0.7 * s, 3.5 * s, z + 0.3 * s); m.ball(0.8 * s, 0x438a42, x - 0.7 * s, 3.3 * s, z - 0.3 * s);
  k.solid(x, z, 0.7, 0.7, 99);
}

// ---------- monumentos (mismo sitio y colisiones que la versión de bloques) ----------
export function eiffel(k, x, z) {
  const m = M(k);
  // perfil de cada pata: [distancia al centro, altura]
  const perfil = [[7, 0], [5.7, 3], [4.7, 6.2], [3.9, 9], [3.1, 11], [2.2, 14], [1.6, 17], [1.15, 20], [0.75, 23], [0.45, 25.5]];
  const esq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const P = (i, j) => [x + esq[j][0] * perfil[i][0], perfil[i][1], z + esq[j][1] * perfil[i][0]];
  for (let i = 0; i < perfil.length - 1; i++) {
    const t = Math.max(0.14, 0.75 - i * 0.075);
    for (let j = 0; j < 4; j++) {
      const n = (j + 1) % 4;
      m.beam(P(i, j), P(i + 1, j), t, IRON);
      m.beam(P(i + 1, j), P(i + 1, n), t * 0.45, IRON2);
      if (i >= 3) { m.beam(P(i, j), P(i + 1, n), t * 0.28, IRON2); m.beam(P(i, n), P(i + 1, j), t * 0.28, IRON2); }
    }
  }
  // arcos entre las patas
  for (const [ry, dx, dz] of [[0, 0, 5.2], [0, 0, -5.2], [Math.PI / 2, 5.2, 0], [Math.PI / 2, -5.2, 0]]) {
    const pts = []; for (let a = 0; a <= 10; a++) { const u = a / 10 * Math.PI; pts.push([Math.cos(u) * 4.6, 2.2 + Math.sin(u) * 4.2]); }
    const W = (p) => (ry ? [x + dx, p[1], z + p[0]] : [x + p[0], p[1], z + dz]);
    for (let a = 0; a < 10; a++) m.beam(W(pts[a]), W(pts[a + 1]), 0.3, IRON);
  }
  for (const [y, w] of [[6.4, 11], [11.2, 7.4], [20, 3]]) {
    m.box(w, 0.45, w, IRON, x, y, z); m.box(w + 0.5, 0.15, w + 0.5, 0xc9a06a, x, y + 0.3, z);
    for (let u = -w / 2; u <= w / 2 + 0.01; u += w / 8) for (const s of [-1, 1]) { m.box(0.08, 0.6, 0.08, IRON2, x + u, y + 0.65, z + s * w / 2); m.box(0.08, 0.6, 0.08, IRON2, x + s * w / 2, y + 0.65, z + u); }
    for (const s of [-1, 1]) { m.box(w, 0.08, 0.08, IRON2, x, y + 0.95, z + s * w / 2); m.box(0.08, 0.08, w, IRON2, x + s * w / 2, y + 0.95, z); }
  }
  m.box(1.3, 1, 1.3, IRON, x, 25.9, z); m.cyl(0.12, 4.5, IRON2, x, 28.6, z); m.ball(0.32, 0xffe27a, x, 31, z);
  for (const [sx, sz] of esq) { k.solid(x + sx * 7, z + sz * 7, 1.6, 1.6, 99); m.box(2, 0.7, 2, STONE2, x + sx * 7, 0.35, z + sz * 7); }
  for (let i = 0; i < 26; i++) { const j = i % 4, a = 1 + (i % 8), p = P(a, j); k.glow(0.22, 0.22, 0.22, 0xfff2a0, p[0] * 1, p[1] + (i % 3) * 0.4, p[2]); }
}

export function arco(k, x, z) {
  const m = M(k), s = new THREE.Shape();
  s.moveTo(-7, 0); s.lineTo(-3, 0); s.lineTo(-3, 6); s.absarc(0, 6, 3, Math.PI, 0, true); s.lineTo(3, 0); s.lineTo(7, 0); s.lineTo(7, 10.5); s.lineTo(-7, 10.5); s.closePath();
  m.extrude(s, 5, STONE, x, 0, z);
  m.box(14.8, 0.6, 5.8, STONE2, x, 10.7, z); m.box(13.6, 2, 4.6, STONE, x, 12, z); m.box(14.4, 0.45, 5.4, STONE2, x, 13.2, z);
  for (const f of [1, -1]) {
    for (let i = 0; i < 9; i++) { m.box(0.7, 1, 0.2, STONE2, x - 5.6 + i * 1.4, 12, z + f * 2.4); m.ball(0.24, 0xc9b482, x - 5.6 + i * 1.4, 12.1, z + f * 2.5); }
    for (const dx of [-5, 5]) { m.box(2.6, 3.4, 0.25, STONE2, x + dx, 3.4, z + f * 2.55); m.cyl(0.35, 1.8, 0xc9b482, x + dx, 3, z + f * 2.85); m.ball(0.38, 0xc9b482, x + dx, 4.3, z + f * 2.85); m.box(3, 0.4, 0.5, STONE2, x + dx, 8.4, z + f * 2.55); }
  }
  for (const dx of [-5, 5]) k.solid(x + dx, z, 4, 5, 99);
  m.box(1.2, 0.3, 1.2, 0x8a8478, x, 0.2, z); k.glow(0.4, 0.6, 0.4, 0xffa23a, x, 0.65, z);
}

export function creperia(k, x, z) {
  const m = M(k);
  edificio(m, x - 6, z, 5, 5, 2, 0xf6d9b8); k.solid(x - 6, z, 5, 5, 99);
  for (let i = 0; i < 9; i++) { const c = i % 2 ? 0xe2342f : 0xffffff, zz = z - 4.8 + i * 1.2; m.box(3.4, 0.14, 1.2, c, x - 1.6, 3.35, zz, 0, 0, -0.22); m.box(0.12, 0.35, 1.2, c, x + 0.05, 2.82, zz); }
  for (const dz of [-5.2, 5.2]) m.cyl(0.1, 3.1, 0x333844, x + 0.1, 1.55, z + dz);
  m.box(3, 1.1, 6, 0xa86b36, x, 0.55, z); m.box(3.3, 0.14, 6.3, 0xe8cfa8, x, 1.14, z); k.solid(x, z, 3, 6, 1.1);
  for (const dz of [-1.8, 0]) { m.cyl(0.75, 0.14, 0x26262c, x, 1.28, z + dz); m.cyl(0.62, 0.06, 0xf0bd55, x, 1.37, z + dz); }
  for (let i = 0; i < 4; i++) { m.cyl(0.14, 1.3, 0xd9953b, x - 0.4 + i * 0.28, 1.8, z + 2); m.ball(0.16, 0xe8a84a, x - 0.4 + i * 0.28, 2.45, z + 2); }
  m.box(1.5, 0.5, 1, 0x8a5a2b, x, 1.45, z + 2);
  k.person(x - 2.2, z, Math.PI / 2, { shirt: 0xffffff, bottom: 0x222222, hairStyle: 'corto', accessory: 'gorra', accColor: 0x0055a4 });
  k.table(x + 4, z + 8, 0xef4135);
}

export function louvre(k, x, z) {
  const m = M(k), px = x - 1.5;
  edificio(m, x + 8, z, 5, 18, 2); k.solid(x + 8, z, 5, 18, 99);
  for (let i = 0; i < 7; i++) { const zz = z - 7.5 + i * 2.5; m.cyl(0.25, 3.2, 0xfff1d8, x + 5.2, 1.8, zz); m.box(0.7, 0.2, 0.7, STONE2, x + 5.2, 3.5, zz); }
  const glass = new THREE.Mesh(new THREE.ConeGeometry(6.2, 6, 4, 1), new THREE.MeshPhongMaterial({ color: 0x9fdcff, specular: 0xffffff, shininess: 90, transparent: true, opacity: 0.55, depthWrite: false }));
  glass.rotation.y = Math.PI / 4; glass.position.set(px, 3, z); k.scene.add(glass);
  const h = 6.2 * R2, apex = [px, 6, z], base = [[px - h, 0, z - h], [px + h, 0, z - h], [px + h, 0, z + h], [px - h, 0, z + h]];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  for (let j = 0; j < 4; j++) {
    const a = base[j], b = base[(j + 1) % 4];
    m.beam(a, apex, 0.16, 0xdfe8ee); m.beam(a, b, 0.2, 0xdfe8ee);
    for (let i = 1; i < 5; i++) { const t = i / 5; m.beam(mix(a, apex, t), mix(b, apex, t), 0.07, 0xdfe8ee); m.beam(mix(a, b, t), apex, 0.07, 0xdfe8ee); }
  }
  k.solid(px, z, 8, 8, 99);
  for (const dz of [-7, 7]) { m.box(5, 0.5, 3, STONE2, px, 0.25, z + dz); m.box(4.4, 0.12, 2.4, 0x5fc4ee, px, 0.55, z + dz); }
  k.paint((g, w, hh) => { g.fillStyle = '#c8952f'; g.fillRect(0, 0, w, hh); g.fillStyle = '#5d7a55'; g.fillRect(16, 16, w - 32, hh - 32); g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(w / 2, 92, 52, 66, 0, 0, 7); g.fill(); g.fillRect(w / 2 - 66, 140, 132, 40); g.fillStyle = '#e8c39a'; g.beginPath(); g.ellipse(w / 2, 88, 32, 42, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a10'; g.fillRect(w / 2 - 18, 76, 10, 6); g.fillRect(w / 2 + 8, 76, 10, 6); g.strokeStyle = '#8a3b2a'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, 96, 16, 0.5, 2.6); g.stroke(); }, 3, 2.25, x + 4.7, 3, z + 10.5, -Math.PI / 2);
}

export function notreDame(k, x, z) {
  const m = M(k), c = 0xddd2bc, d = 0xc4b79c;
  k.water(x - 17, z - 8, x + 17, z - 6);
  m.box(10, 8, 8, c, x, 4, z + 4); k.solid(x, z + 4, 10, 8, 99); k.solid(x, z + 9, 6, 2.4, 99);
  const tri = new THREE.Shape(); tri.moveTo(-4, 0); tri.lineTo(4, 0); tri.lineTo(0, 4); tri.closePath();
  m.extrude(tri, 8.4, ROOF2, x, 8, z + 4);
  const ojiva = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.quadraticCurveTo(w / 2, h + w * 0.6, 0, h + w * 0.9); s.quadraticCurveTo(-w / 2, h + w * 0.6, -w / 2, h); s.closePath(); return s; };
  for (const dx of [-5, 5]) {
    m.box(4, 13, 4, c, x + dx, 6.5, z + 1); k.solid(x + dx, z + 1, 4, 4, 99);
    for (const y of [5, 9, 13]) m.box(4.4, 0.35, 4.4, d, x + dx, y, z + 1);
    for (const ux of [-0.8, 0.8]) { m.extrude(ojiva(0.9, 2), 0.15, 0x3a4a6a, x + dx + ux, 9.5, z - 1.05); m.extrude(ojiva(1, 1.4), 0.15, 0x3a4a6a, x + dx + ux, 5.6, z - 1.05); }
    for (const [sx, sz] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) { m.box(0.45, 1.2, 0.45, d, x + dx + sx, 13.7, z + 1 + sz); m.put(CONE4, d, x + dx + sx, 14.8, z + 1 + sz, 0.4, 1.1, 0.4); }
    m.extrude(ojiva(1.6, 1.8), 0.3, d, x + dx, 0, z - 1.1); m.extrude(ojiva(1.2, 1.5), 0.3, 0x6b3a1f, x + dx, 0, z - 1.18);
  }
  m.extrude(ojiva(2.8, 2.2), 0.3, d, x, 0, z - 0.1); m.extrude(ojiva(2.2, 1.9), 0.3, 0x6b3a1f, x, 0, z - 0.2);
  // cara de atrás (la que se ve desde la plaza) y ventanales de colores a los lados
  m.put(CYL, c, x, 3, z + 8, 3.2, 6, 2.2); m.put(CONE8, ROOF2, x, 7.2, z + 8, 3.5, 2.6, 2.5);
  for (const a of [-0.9, -0.3, 0.3, 0.9]) m.extrude(ojiva(0.75, 2.3), 0.15, [0x1b4fd1, 0xd7263d, 0x7b2ff7, 0x1fae74][Math.round((a + 0.9) / 0.6)], x + Math.sin(a) * 3.2, 1.6, z + 8 + Math.cos(a) * 2.2, a);
  for (const sx of [-5.05, 5.05]) for (const dz of [3.2, 5.8]) m.extrude(ojiva(0.9, 2.6), 0.15, sx < 0 ? 0x1b4fd1 : 0xd7263d, x + sx, 2.4, z + dz, Math.PI / 2);
  for (const dz of [2, 4.5, 7]) for (const s of [-1, 1]) { m.box(0.6, 6, 0.6, d, x + s * 6.4, 3, z + dz); m.beam([x + s * 6.4, 5.8, z + dz], [x + s * 5, 7.6, z + dz], 0.3, d); m.put(CONE4, d, x + s * 6.4, 6.6, z + dz, 0.45, 1.2, 0.45); }
  m.box(1.3, 2, 1.3, ROOF, x, 11.5, z + 5); m.put(CONE8, ROOF2, x, 16, z + 5, 0.75, 7, 0.75); m.ball(0.18, 0xffc928, x, 19.6, z + 5);
  k.paint((g, w, h) => {
    g.clearRect(0, 0, w, h); const cx = w / 2, cy = h / 2, cols = ['#d7263d', '#1b4fd1', '#ffc928', '#7b2ff7', '#1fae74', '#ff6fae'];
    g.fillStyle = '#c4b79c'; g.beginPath(); g.arc(cx, cy, 126, 0, 7); g.fill();
    for (let i = 0; i < 12; i++) { g.fillStyle = cols[i % 6]; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 110, i * Math.PI / 6 + 0.03, (i + 1) * Math.PI / 6 - 0.03); g.fill(); g.fillStyle = cols[(i + 3) % 6]; g.beginPath(); g.arc(cx + Math.cos(i * Math.PI / 6 + 0.26) * 78, cy + Math.sin(i * Math.PI / 6 + 0.26) * 78, 17, 0, 7); g.fill(); }
    g.fillStyle = '#fff4c2'; g.beginPath(); g.arc(cx, cy, 24, 0, 7); g.fill();
  }, 3.4, 3.4, x, 6.3, z - 0.06, Math.PI, 256, 256).material.transparent = true;
}

export const MONUMENTOS = [eiffel, arco, creperia, louvre, notreDame];

// ---------- la ciudad alrededor ----------
function empedrado(k, x0, z0, x1, z1, y, tono) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = tono; g.fillRect(0, 0, 128, 128);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 8; i++) { const l = Math.random() * 30 - 15; g.fillStyle = `rgba(${l > 0 ? '255,255,255' : '60,40,20'},${Math.abs(l) / 90})`; g.fillRect(i * 16 + (j % 2) * 8 + 1, j * 16 + 1, 14, 14); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.repeat.set((x1 - x0) / 4, (z1 - z0) / 4);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({ map: t }));
  p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); p.receiveShadow = true; k.scene.add(p);
}

export function ciudad(k) {
  const m = M(k);
  empedrado(k, -8, 24, 8, 36, 0.1, '#e4d8bd');
  for (const [z0, z1] of [[-13.6, -12], [-7, -5.4], [17.4, 19], [24, 25.6]]) for (const [x0, x1] of [[-52, -3], [3, 52]]) empedrado(k, x0, z0, x1, z1, 0.09, '#d8cfbb');
  for (let x = -50; x <= 50; x += 5) for (const z of [-9.5, 21.5]) if (Math.abs(x) > 4) m.box(2.2, 0.04, 0.22, 0xf4efe0, x, 0.1, z);
  // orillas de piedra del Sena, con baranda (los puentes quedan libres)
  for (const z of [3.7, 13.3]) for (let x = -58; x <= 58; x += 2) { if ([-30, 0, 30].some((b) => Math.abs(x - b) < 4)) continue; m.box(2, 0.45, 0.5, STONE2, x, 0.22, z); m.box(0.14, 0.7, 0.14, 0x333844, x, 0.8, z); m.box(2, 0.09, 0.09, 0x333844, x, 1.15, z); }
  // manzanas de edificios: junto al río y cerrando la ciudad por los lados
  const tonos = [STONE, 0xf3e3c8, 0xeed3bc, 0xe4e0d4];
  [-46, -20, 20, 46].forEach((x, i) => { edificio(m, x, -2, 7, 5, 2, tonos[i % 4]); k.solid(x, -2, 7, 5, 99); });
  for (let i = 0; i < 9; i++) { const z = -52 + i * 13; for (const x of [-55, 55]) { if (z > 2 && z < 16) continue; edificio(m, x, z, 5, 9, 3, tonos[(i + (x > 0)) % 4]); k.solid(x, z, 5, 9, 99); } }
  for (let i = 0; i < 8; i++) { const x = -44 + i * 12.6; if (Math.abs(x) < 8) continue; edificio(m, x, 55, 9, 5, 3, tonos[i % 4]); k.solid(x, 55, 9, 5, 99); }
  // bulevares
  for (const x of [-46, -38, -22, -14, 14, 22, 38, 46]) { arbol(m, k, x, -14.8, 0.9); arbol(m, k, x, 27, 0.9); }
  for (const [x, z] of [[-14, 36], [-14, 44], [14, 36], [14, 44], [-18, -24], [-18, -32], [18, -24], [18, -32], [-48, 14.8], [48, 14.8]]) arbol(m, k, x, z, 1.05);
  // jardines con flores
  for (const [x, z] of [[-18, 34], [16, 30], [-16, -44], [17, -44], [-46, 44], [46, 46]]) {
    m.box(5, 0.35, 3, STONE2, x, 0.18, z); m.box(4.6, 0.12, 2.6, 0x4f8f3f, x, 0.4, z);
    for (let i = 0; i < 18; i++) m.ball(0.2, [0xff4fa3, 0xffd23f, 0xd7263d, 0xffffff][i % 4], x - 2 + (i % 6) * 0.8, 0.62, z - 0.8 + Math.floor(i / 6) * 0.8);
    k.solid(x, z, 5, 3, 0.5);
  }
  // columna de carteles, entrada del metro y café
  m.cyl(0.8, 3, 0x2f5d4a, 12, 1.5, 28); m.cyl(0.84, 1.8, 0xf2c14e, 12, 1.7, 28); m.put(CONE8, 0x2f5d4a, 12, 3.6, 28, 1.05, 1.2, 1.05); k.solid(12, 28, 1.6, 1.6, 99);
  for (const dx of [-1.2, 1.2]) m.cyl(0.1, 2.6, 0x2f5d4a, -12 + dx, 1.3, 27); k.sign('MÉTRO', '', -12, 2.9, 27, 0, 3, '#f4e3b0', '#2f5d4a'); k.solid(-13.2, 27, 0.3, 0.3, 99); k.solid(-10.8, 27, 0.3, 0.3, 99);
  for (const [x, z] of [[-22, 40], [-26, 44], [22, 40]]) k.table(x, z, 0x0055a4);
  // globo aerostático y palomas
  const globo = new THREE.Group(), bola = new THREE.IcosahedronGeometry(3, 2);
  const cols = []; const P = bola.attributes.position, c = new THREE.Color();
  for (let i = 0; i < P.count; i += 3) { const a = Math.atan2(P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2), P.getX(i) + P.getX(i + 1) + P.getX(i + 2)); c.set([0x0055a4, 0xffffff, 0xef4135][Math.floor((a + Math.PI) / (Math.PI / 6)) % 3]); for (let j = 0; j < 3; j++) cols.push(c.r, c.g, c.b); }
  bola.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const tela = new THREE.Mesh(bola, new THREE.MeshLambertMaterial({ vertexColors: true })); tela.scale.y = 1.15; globo.add(tela);
  const cesta = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.2), new THREE.MeshLambertMaterial({ color: 0x8a5a2b })); cesta.position.y = -5; globo.add(cesta); k.scene.add(globo);
  k.anim((dt, t) => { globo.position.set(Math.sin(t * 0.05) * 34, 26 + Math.sin(t * 0.6), -22 + Math.cos(t * 0.05) * 12); });
  for (let i = 0; i < 7; i++) {
    const hx = -5 + (i % 4) * 3, hz = 31 + Math.floor(i / 4) * 3, p = new THREE.Group();
    p.add(k.mesh(0.3, 0.26, 0.5, 0x9aa3b5, 0, 0.3, 0, false), k.mesh(0.2, 0.22, 0.2, 0x7b8499, 0, 0.55, 0.22, false), k.mesh(0.08, 0.06, 0.12, 0xe0a030, 0, 0.53, 0.38, false));
    k.scene.add(p); p.position.set(hx, 0, hz); p.scale.setScalar(0.75);
    k.anim((dt, t) => { p.position.x = hx + Math.sin(t * 0.5 + i * 2) * 0.8; p.position.z = hz + Math.cos(t * 0.4 + i) * 0.8; p.rotation.y = t * 0.5 + i * 2; p.rotation.x = Math.max(0, Math.sin(t * 4 + i * 3)) * 0.35; });
  }
}

/** Funde todo lo acumulado. Va al final de la construcción. */
export function terminar(k) { M(k).build(k.scene); }
