// Mundo 2: Santiago de Chile de juguete (mapa de 124 x 124, mismas reglas que San Antonio).
// Palacio de La Moneda, Torre Entel, Torre Costanera, barrio Lastarria, Barrio Italia, Parque Bustamante y el río Mapocho,
// con la cordillera de los Andes al fondo, chinchineros, una radio de cueca y juegos infantiles que se pueden escalar.
import * as THREE from '../../lib/three.module.js';
import { COLORS } from '../config.js';
import { block, buildPerson } from '../characters/voxel.js';
import { createBatch } from './batch.js';
import * as Z from './zones.js';
import { sfx } from '../audio.js';
import { showMsg } from '../ui.js';
import { activeProfile } from '../save.js';
import { giveSticker } from '../play.js';
import { makeLabel } from '../characters/npc.js';

function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const meta = { id: 'santiago', nombre: 'Santiago de Chile', spawn: { x: -2, z: 8 } };

export const ZONES = [
  { id: 'moneda', name: 'Palacio de La Moneda', icon: '🏛️', color: '#ffd23f', rect: [-56, -54, -10, -4] },
  { id: 'lastarria', name: 'Barrio Lastarria', icon: '🎨', color: '#ff4fa3', rect: [0, -48, 30, -4] },
  { id: 'entel', name: 'Torre Entel', icon: '📡', color: '#a855f7', rect: [34, -44, 58, -8] },
  { id: 'mapocho', name: 'Río Mapocho', icon: '🌊', color: '#19c3ff', rect: [-62, 12, 62, 22] },
  { id: 'italia', name: 'Barrio Italia', icon: '🪑', color: '#ff9a5c', rect: [-56, 26, -12, 58] },
  { id: 'bustamante', name: 'Parque Bustamante', icon: '🌳', color: '#00c853', rect: [-8, 26, 30, 58] },
  { id: 'costanera', name: 'Torre Costanera', icon: '🏙️', color: '#2d9cff', rect: [32, 26, 58, 58] },
];

const BRIDGES_X = [-34, -6, 24];
const bridgeH = (z) => 1.0 * Math.max(0, 1 - Math.pow((z - 17) / 7, 2));
const FACE = { E: [1, 0], W: [-1, 0], S: [0, 1], N: [0, -1] };
const FACADE = [0xff8fb8, 0xffd23f, 0x7be0ff, 0xb69bff, 0x8ff08f, 0xff9a5c, 0xff6f6f, 0x5fe0c0];

export function build(scene) {
  const colliders = [], anims = [], interact = [], hidden = [], bridges = [], ramps = [];
  const S = createBatch(), G = createBatch({ basic: true });
  const solid = (cx, cz, w, d, h) => colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, h });
  const rand = rng(11);
  const ctx = { scene, S, G, solid, rand, anims, interact, hidden, bridges, colliders, reserved: [] };
  const F = { cast: false };

  // ---- Cielo, luces
  scene.background = new THREE.Color(COLORS.sky);
  scene.fog = new THREE.Fog(COLORS.fog, 90, 230);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9fe0a0, 1.25));
  const sun = new THREE.DirectionalLight(0xfff2cc, 2.0);
  sun.position.set(14, 24, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 90; sun.shadow.bias = -0.0006;
  scene.add(sun, sun.target);

  // ---- Suelo, río y calles
  S.add(500, 0.5, 262, COLORS.grass, 0, -0.24, -119, F);
  S.add(500, 0.5, 228, COLORS.grass, 0, -0.24, 136, F);
  S.add(500, 0.4, 10, 0xd9c28a, 0, -0.8, 17, F);
  S.add(500, 0.45, 10, 0x2fd0c0, 0, -0.375, 17, F);
  const pave = (w, d, x, z, col = 0xffe8c9, y = 0.03) => S.add(w, 0.06, d, col, x, y, z, F);
  pave(124, 6, 0, 8.5); pave(124, 6, 0, 25.5);                                   // paseos junto al río
  pave(46, 50, -33, -29); pave(20, 46, 12, -25, 0xffe0c0, 0.025); pave(8, 46, 12, -25, 0xcfc7e6, 0.04);
  pave(26, 36, 46, -26); pave(46, 12, -34, 41.5, 0xffe0c0, 0.025); pave(46, 9, -34, 41.5, 0xcfc7e6, 0.04);
  pave(26, 34, 44, 42, 0xe3e9ff); pave(3, 32, 11, 42); pave(38, 3, 11, 48);

  // ---- Río Mapocho: muros, puentes y colisión
  S.add(124, 0.5, 0.3, 0xffffff, 0, 0.0, 11.85, F); S.add(124, 0.5, 0.3, 0xffffff, 0, 0.0, 22.15, F);
  const xs = [-62, ...BRIDGES_X.flatMap((b) => [b - 2.1, b + 2.1]), 62];
  for (let i = 0; i < xs.length; i += 2) solid((xs[i] + xs[i + 1]) / 2, 17, xs[i + 1] - xs[i], 10, 99);
  BRIDGES_X.forEach((bx, bi) => {
    bridges.push({ x: bx, half: 2.0, z0: 10, z1: 24, h: bridgeH });
    for (let z = 10.5; z < 24; z += 1) {
      const hh = bridgeH(z);
      S.add(4.4, 0.3, 1.02, z % 2 ? 0xff9ecb : 0xffd23f, bx, hh - 0.15, z);
      S.add(4.4, 0.18, 1.02, 0xff4fa3, bx, hh - 0.39, z);
      [-2.1, 2.1].forEach((dx, k) => { S.add(0.2, 0.9, 0.2, [0x2ee6d6, 0xa855f7, 0xff8a1f][(Math.floor(z) + k + bi) % 3], bx + dx, hh + 0.45, z); S.add(0.14, 0.14, 1.02, 0xffffff, bx + dx, hh + 0.95, z); });
    }
    solid(bx - 2.1, 17, 0.4, 14, 99); solid(bx + 2.1, 17, 0.4, 14, 99);
  });
  for (let x = -57; x <= 57; x += 9) { if (BRIDGES_X.some((b) => Math.abs(b - x) < 5)) continue; Z.lamp(ctx, x, 6.2); Z.lamp(ctx, x + 4, 27.8); if (x % 2) Z.palm(ctx, x + 2, 28.6, 5); }

  // ---- Utilidades de edificios (la fachada mira hacia face = E|W|S|N)
  function townhouse(cx, cz, w, d, h, col, face, { roof = true, trim = 0xffffff, steps = 0 } = {}) {
    const f = FACE[face], r = [-f[1], f[0]], ew = f[0] !== 0;
    const lb = (lw, lh, ld, color, lx, y, lf) => S.add(ew ? ld : lw, lh, ew ? lw : ld, color, cx + r[0] * lx + f[0] * lf, y, cz + r[1] * lx + f[1] * lf);
    lb(w, h, d, col, 0, h / 2, 0);
    solid(cx, cz, ew ? d : w, ew ? w : d, 99);
    lb(w + 0.4, 0.4, d + 0.4, trim, 0, h + 0.2, 0);
    if (steps) for (let k = 0; k < steps; k++) lb(w * (0.9 - k * 0.28), 0.5, d + 0.3, 0xe0583a, 0, h + 0.65 + k * 0.5, 0);
    const floors = Math.max(1, Math.floor(h / 3)), nwin = Math.max(1, Math.floor(w / 2.2));
    for (let i = 0; i < floors; i++) {
      const y = 1.9 + i * 3;
      for (let k = 0; k < nwin; k++) {
        const lx = (k - (nwin - 1) / 2) * 2.2;
        if (i === 0 && Math.abs(lx) < 0.9) continue;
        lb(1.3, 1.8, 0.1, trim, lx, y, d / 2 + 0.03); lb(1.0, 1.5, 0.12, 0x8fe3ff, lx, y, d / 2 + 0.06);
        if (i >= 1) { lb(1.7, 0.18, 0.8, 0x40506a, lx, y - 0.95, d / 2 + 0.4); lb(1.7, 0.45, 0.08, 0x40506a, lx, y - 0.65, d / 2 + 0.78); }
      }
    }
    lb(1.1, 2.2, 0.12, 0x7a3f1a, 0, 1.1, d / 2 + 0.04);
    lb(Math.min(w * 0.7, 4.4), 0.2, 1.1, [0xff3b3b, 0x2d9cff, 0xffd23f][Math.floor(rand() * 3)], 0, 2.7, d / 2 + 0.6);
  }
  const pot = (x, z, c) => { S.add(0.7, 0.55, 0.7, c, x, 0.28, z); for (let k = 0; k < 3; k++) S.add(0.22, 0.5 + k * 0.1, 0.22, k % 2 ? COLORS.leaf : COLORS.leafDark, x + (k - 1) * 0.2, 0.8 + k * 0.05, z); solid(x, z, 0.7, 0.7, 0.55); };

  // ---- 1. Palacio de La Moneda y plaza
  const mx = -33, mz = -46;
  S.add(32, 7, 9, 0xfff3dc, mx, 3.5, mz); S.add(32.6, 0.7, 9.6, 0x9aa3c0, mx, 7.3, mz); S.add(33, 0.5, 9.8, 0xffffff, mx, 0.25, mz);
  S.add(10, 8.4, 2.4, 0xfff3dc, mx, 4.2, mz + 5); S.add(11, 1, 2.8, 0xffffff, mx, 8.9, mz + 5); S.add(7.5, 1, 2.8, 0xffffff, mx, 9.9, mz + 5); S.add(4, 1, 2.8, 0xffffff, mx, 10.9, mz + 5); S.add(1.6, 0.8, 2.8, 0xffd23f, mx, 11.8, mz + 5);
  for (let i = 0; i < 6; i++) S.add(0.7, 6.2, 0.7, 0xffffff, mx - 3.75 + i * 1.5, 3.2, mz + 6.5);
  S.add(10, 0.4, 2, 0xffffff, mx, 6.5, mz + 6.5);
  S.add(2.6, 3.4, 0.3, 0x2d6bd6, mx, 1.7, mz + 6.3); S.add(2.2, 0.6, 0.3, 0xffd23f, mx, 3.6, mz + 6.3);
  for (let x = -47.5; x <= -18.5; x += 2.4) { if (Math.abs(x - mx) < 6.5) continue; S.add(1.0, 1.7, 0.15, 0x2d6bd6, x, 2.3, mz + 4.55); S.add(1.0, 1.7, 0.15, 0x2d6bd6, x, 5.0, mz + 4.55); S.add(1.3, 0.2, 0.3, 0xffffff, x, 3.25, mz + 4.6); }
  solid(mx, mz, 33, 9.6, 99); solid(mx, mz + 5.5, 11, 3.2, 99);
  const pole = new THREE.Group(); pole.position.set(mx, 0, -26); scene.add(pole);
  pole.add(block(0.3, 17, 0.3, 0xffffff, 0, 8.5, 0)); pole.add(block(0.5, 0.5, 0.5, 0xffd23f, 0, 17.2, 0));
  const flag = new THREE.Group(); flag.position.set(0.15, 0, 0); pole.add(flag);
  flag.add(block(5, 1.2, 0.1, 0xffffff, 2.5, 15.9, 0)); flag.add(block(5, 1.2, 0.1, 0xe0242c, 2.5, 14.7, 0)); flag.add(block(1.8, 1.2, 0.12, 0x1b4fd6, 0.9, 15.9, 0)); flag.add(block(0.5, 0.5, 0.14, 0xffffff, 0.9, 15.9, 0));
  anims.push((dt, t) => { flag.rotation.y = Math.sin(t * 2.4) * 0.12; });
  solid(mx, -26, 0.8, 0.8, 99);
  [[-45, -20], [-21, -20]].forEach(([x, z]) => { S.add(5, 0.6, 5, 0xff9ecb, x, 0.3, z); S.add(4.2, 0.4, 4.2, 0x19d3e8, x, 0.55, z); S.add(0.8, 1.8, 0.8, 0xffe7b8, x, 1.3, z); S.add(1.8, 0.3, 1.8, 0xff9ecb, x, 2.3, z); solid(x, z, 5, 5, 99); });
  [[-52, -10], [-14, -10], [-52, -34], [-14, -34], [-52, -24], [-14, -24]].forEach(([x, z]) => Z.oak(ctx, x, z, 0.9));
  [[-40, -8, 0], [-26, -8, 0], [-40, -32, Math.PI], [-26, -32, Math.PI]].forEach(([x, z, r]) => Z.bench(ctx, x, z, r, 0xff4fa3));
  [[-39, -16], [-27, -16], [-39, -30], [-27, -30]].forEach(([x, z]) => Z.lamp(ctx, x, z));
  const guards = [];
  [-36, -30].forEach((x, i) => {
    const g = buildPerson({ shirt: 0x1b4fd6, bottom: 0xffffff, hairStyle: 'corto', accessory: 'gorra', accColor: 0x1b4fd6, hair: 0x1c1410, height: 1.1 });
    g.group.position.set(x, 0, mz + 8.6 + 0.0); g.group.rotation.y = 0; scene.add(g.group); guards.push(g);
    solid(x, mz + 8.6, 0.8, 0.8, 99);
  });

  // ---- 2. Torre Entel
  const ex = 46, ez = -28;
  S.add(11, 2, 11, 0xffe0c0, ex, 1, ez); S.add(12, 0.4, 12, 0xff4fa3, ex, 0.2, ez); solid(ex, ez, 11, 11, 99);
  for (let y = 2; y < 31; y += 3) S.add(3.4, 3, 3.4, (y / 3 | 0) % 2 ? 0xdfe6f5 : 0xc3cde6, ex, y + 1.5, ez);
  S.add(8, 1.4, 8, 0x2d6bd6, ex, 32.2, ez); S.add(7, 1.6, 7, 0xdfe6f5, ex, 33.7, ez); S.add(5, 1.4, 5, 0xff3b3b, ex, 35.2, ez); S.add(3, 1.6, 3, 0xdfe6f5, ex, 36.7, ez);
  for (let i = 0; i < 10; i++) S.add(0.7 - i * 0.04, 2.2, 0.7 - i * 0.04, i % 2 ? 0xffffff : 0xff3b3b, ex, 38.5 + i * 2.2, ez);
  G.add(1.1, 1.1, 1.1, 0xff3b3b, ex, 61.2, ez);
  [[-9, -16], [9, -16], [-9, -40], [9, -40]].forEach(([dx, dz]) => Z.oak(ctx, ex + dx, ez + dz + 8, 0.8));
  [[-7, 7, 0], [7, 7, 0]].forEach(([dx, dz, r]) => Z.bench(ctx, ex + dx, ez + dz + 3, r, 0x2ee6d6));

  // ---- 3. Torre Costanera y su centro comercial
  const cx = 48, cz = 40;
  S.add(22, 6, 16, 0x6fd3ff, 44, 3, 50); S.add(22.4, 0.6, 16.4, 0xffffff, 44, 2.2, 50); S.add(22.4, 0.6, 16.4, 0xffffff, 44, 4.2, 50); S.add(22.4, 0.8, 16.4, 0xff4fa3, 44, 6.3, 50);
  for (let i = 0; i < 5; i++) S.add(2.4, 3.4, 0.2, 0x2d6bd6, 37 + i * 3.6, 1.7, 41.9);
  solid(44, 50, 22.4, 16.4, 99);
  for (let k = 0; k < 18; k++) { S.add(8, 4.6, 8, k % 2 ? 0x2d9cff : 0x6fc8ff, cx, 8.3 + k * 5, cz); S.add(8.4, 0.4, 8.4, 0xffffff, cx, 5.9 + k * 5 + 5, cz); }
  S.add(6, 3, 6, 0x19d3e8, cx, 99, cz); S.add(0.5, 9, 0.5, 0xffffff, cx, 105, cz); G.add(1.1, 1.1, 1.1, 0xff3b3b, cx, 110.2, cz);
  solid(cx, cz, 8, 8, 99);
  [[36, 34], [52, 34], [56, 46]].forEach(([x, z]) => Z.palm(ctx, x, z, 6));

  // ---- 4. Barrio Lastarria (calle peatonal con casas de colores)
  const LH = [8, 10, 7, 9, 6, 10, 8];
  [-43, -37, -31, -25, -19, -13, -7].forEach((z, i) => {
    townhouse(4, z, 5.6, 6, LH[i], FACADE[i % 8], 'E');
    if (i !== 3) townhouse(20, z, 5.6, 6, LH[(i + 3) % 7], FACADE[(i + 4) % 8], 'W');
  });
  Z.umbrellaTable(ctx, 12 - 3.2, -35, 0xff4fa3); Z.umbrellaTable(ctx, 12 + 3.2, -33, 0x2ee6d6); Z.umbrellaTable(ctx, 12 - 3.2, -15, 0xffd23f); Z.umbrellaTable(ctx, 12 + 3.2, -11, 0xa855f7);
  [-40, -30, -20, -10].forEach((z) => Z.lamp(ctx, 12, z));
  pot(17.6, -22, COLORS.orange); pot(22.0, -25, COLORS.pink); pot(19.5, -28, COLORS.yellow);
  S.add(5, 0.6, 5, 0xff9ecb, 20.5, 0.3, -25); S.add(4.2, 0.4, 4.2, 0x19d3e8, 20.5, 0.55, -25); S.add(0.8, 1.6, 0.8, 0xffe7b8, 20.5, 1.2, -25); solid(20.5, -25, 5, 5, 99);
  [[3, -49], [9, -50], [15, -50], [21, -49]].forEach(([x, z], i) => { S.add(6, 3 + i, 6, [0x8fe08f, 0x6fd36f, 0x8fe08f, 0x6fd36f][i], x, 1.5 + i / 2, z); });
  S.add(4, 3, 4, 0xff9ecb, 12, 8, -50); S.add(5, 0.6, 5, 0xffffff, 12, 9.6, -50); S.add(2, 3, 2, 0xff4fa3, 12, 11.4, -50); S.add(0.6, 2, 0.6, 0xffd23f, 12, 13.8, -50); solid(12, -50, 6, 6, 99);

  // ---- 5. Barrio Italia (casitas bajas, plantas y antigüedades)
  const IH = [4.5, 6, 5, 7, 5.5, 6.5];
  [-52.5, -45.5, -38.5, -31.5, -24.5, -17.5].forEach((x, i) => {
    townhouse(x, 31.5, 6.4, 6, IH[i], FACADE[(i * 3 + 1) % 8], 'S', { steps: 3, trim: 0xfff3dc });
    townhouse(x, 52.5, 6.4, 6, IH[(i + 2) % 6], FACADE[(i * 3 + 5) % 8], 'N', { steps: 3, trim: 0xfff3dc });
    pot(x - 2, 35.6, FACADE[(i + 2) % 8]); pot(x + 2, 48.4, FACADE[(i + 6) % 8]);
    S.add(0.7, 0.7, 0.7, 0xb86a2e, x + 1.8, 0.35, 36.2); S.add(1.0, 0.1, 1.0, 0xb86a2e, x + 1.8, 0.75, 36.2); // banquito de anticuario
  });
  [-48, -40, -32, -24, -16].forEach((x) => { Z.lamp(ctx, x, 37.3); Z.lamp(ctx, x + 4, 45.7); });
  S.add(7, 0.5, 7, 0xff9ecb, -34, 0.25, 41.5); S.add(5.8, 0.4, 5.8, 0x19d3e8, -34, 0.45, 41.5); S.add(1, 2.2, 1, 0xffe7b8, -34, 1.3, 41.5); S.add(2.4, 0.3, 2.4, 0xff9ecb, -34, 2.5, 41.5); solid(-34, 41.5, 7, 7, 99);
  Z.palm(ctx, -55, 40, 6); Z.palm(ctx, -12, 42, 6);

  // ---- 6. Parque Bustamante
  for (let x = -7; x < 30; x += 2) for (let z = 28; z < 58; z += 2) S.add(1.94, 0.02, 1.94, ((x + z) / 2) & 1 ? 0x3fe468 : 0x35e05a, x, 0.02, z, F);
  S.add(10, 0.16, 6.5, 0x7be0ff, -1.5, 0.08, 36); S.add(10.6, 0.3, 0.5, 0xff9ecb, -1.5, 0.15, 32.6); S.add(10.6, 0.3, 0.5, 0xff9ecb, -1.5, 0.15, 39.4); S.add(0.5, 0.3, 7.2, 0xff9ecb, -6.8, 0.15, 36); S.add(0.5, 0.3, 7.2, 0xff9ecb, 3.8, 0.15, 36);
  solid(-1.5, 32.6, 10.6, 0.6, 0.4); solid(-1.5, 39.4, 10.6, 0.6, 0.4); solid(-6.8, 36, 0.6, 7.2, 0.4); solid(3.8, 36, 0.6, 7.2, 0.4);
  [[-6, 45], [2, 50], [-4, 55], [8, 30], [9, 55], [-6, 28], [26, 31], [29, 56]].forEach(([x, z]) => Z.oak(ctx, x, z, 0.9));
  [[10, 52], [-7, 50], [6, 44]].forEach(([x, z]) => Z.palm(ctx, x, z, 6));
  Z.bench(ctx, 8, 50, 0, 0xffb300); Z.bench(ctx, -3, 46, Math.PI / 2, 0x2ee6d6); Z.bench(ctx, 11, 36, Math.PI / 2, 0xff4fa3); Z.bench(ctx, 20, 33, 0, 0xffb300);
  [[-2, 44], [4, 33], [14, 31]].forEach(([x, z], i) => { S.add(2.4, 0.5, 1.2, 0xb86a2e, x, 0.25, z); for (let k = 0; k < 8; k++) S.add(0.3, 0.3, 0.3, [0xff4fa3, 0xffd23f, 0xa855f7, 0xff8a1f][(k + i) % 4], x - 1 + (k % 4) * 0.6, 0.65 + (k > 3 ? 0.2 : 0), z - 0.25 + (k > 3 ? 0.5 : 0)); solid(x, z, 2.4, 1.2, 0.6); });
  [[-3.4], [3.4]].forEach(([dx]) => { S.add(0.5, 3.4, 0.5, 0xff4fa3, 11 + dx, 1.7, 27.3); S.add(0.5, 3.4, 0.5, 0xff4fa3, 11 + dx, 1.7, 27.3); solid(11 + dx, 27.3, 0.6, 0.6, 99); });
  S.add(7.6, 0.8, 0.6, 0xffd23f, 11, 3.6, 27.3);

  // Zona de juegos
  S.add(17, 0.06, 22, 0xffb36b, 22, 0.03, 48, F);
  function makeSlide(x, z0, hTop, stairLen, platLen, slideLen, colA, colB) {
    const w = 1.6, nSteps = Math.round(stairLen / 0.5), zp0 = z0 + stairLen, zp1 = zp0 + platLen, zEnd = zp1 + slideLen;
    for (let i = 0; i < nSteps; i++) { const top = hTop * (i + 1) / nSteps; S.add(w, top, 0.5, colA, x, top / 2, z0 + 0.25 + i * 0.5); }
    S.add(2.4, 0.2, platLen + 0.4, 0xffb300, x, hTop - 0.1, (zp0 + zp1) / 2);
    [[-1.1, zp0 - 0.1], [1.1, zp0 - 0.1], [-1.1, zp1 + 0.1], [1.1, zp1 + 0.1]].forEach(([dx, zz]) => S.add(0.25, hTop + 2.2, 0.25, 0x2d9cff, x + dx, (hTop + 2.2) / 2, zz));
    S.add(2.8, 0.2, platLen + 0.8, 0xff3b3b, x, hTop + 2.3, (zp0 + zp1) / 2);
    [-1, 1].forEach((s) => { S.add(0.1, 0.8, platLen + 0.2, 0xffffff, x + s * 1.15, hTop + 0.4, (zp0 + zp1) / 2); S.add(0.1, 0.5, stairLen, 0xffffff, x + s * 0.9, hTop / 2 + 0.6, z0 + stairLen / 2, { rx: -Math.atan2(hTop, stairLen) }); });
    const L = Math.hypot(slideLen, hTop), ang = Math.atan2(hTop, slideLen);
    S.add(w, 0.15, L, colB, x, hTop / 2, zp1 + slideLen / 2, { rx: ang });
    [-1, 1].forEach((s) => S.add(0.12, 0.4, L, 0xffffff, x + s * 0.85, hTop / 2 + 0.2, zp1 + slideLen / 2, { rx: ang }));
    ramps.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z0, maxZ: zp0, h: (px, pz) => hTop * (pz - z0) / stairLen });
    ramps.push({ minX: x - 1.2, maxX: x + 1.2, minZ: zp0, maxZ: zp1, h: () => hTop });
    const slide = { minX: x - w / 2, maxX: x + w / 2, minZ: zp1, maxZ: zEnd, h: (px, pz) => hTop * (1 - (pz - zp1) / slideLen) };
    ramps.push(slide);
    return { slide, top: { x, z: (zp0 + zp1) / 2, y: hTop } };
  }
  const bigSlide = makeSlide(18, 38, 3.0, 5, 2, 6, 0xff4fa3, 0xff3b3b);
  const smallSlide = makeSlide(22.5, 41, 1.6, 3, 1.5, 4, 0x2ee6d6, 0xffd23f);
  const slides = [bigSlide.slide, smallSlide.slide];

  // Trepadores: cubos de colores de distinta altura (hay que saltar de uno al siguiente)
  [[14.2, 55.5, 1.6, 0.9, 0xff8a1f], [16.0, 55.5, 1.6, 1.7, 0xa855f7], [17.8, 55.5, 1.6, 2.5, 0x2ee6d6], [14.2, 53.7, 1.6, 0.9, 0xffd23f]].forEach(([x, z, s, h, c]) => {
    S.add(s, h, s, c, x, h / 2, z); S.add(s + 0.1, 0.12, s + 0.1, 0xffffff, x, h, z);
    ramps.push({ minX: x - s / 2, maxX: x + s / 2, minZ: z - s / 2, maxZ: z + s / 2, h: () => h });
  });
  // Carrusel decorativo
  const carousel = new THREE.Group(); carousel.position.set(27, 0, 40); scene.add(carousel);
  carousel.add(block(3.2, 0.25, 3.2, 0x2d9cff, 0, 0.35, 0)); carousel.add(block(0.2, 1.5, 0.2, 0xffffff, 0, 1.0, 0));
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; carousel.add(block(0.2, 1.0, 0.2, 0xff4fa3, Math.cos(a) * 1.3, 0.9, Math.sin(a) * 1.3)); carousel.add(block(0.5, 0.4, 0.8, [0xffd23f, 0xff3b3b, 0x6be36b, 0xa855f7][k], Math.cos(a) * 1.3, 0.65, Math.sin(a) * 1.3)); }
  anims.push((dt) => { carousel.rotation.y += dt * 0.8; }); solid(27, 40, 3.4, 3.4, 0.6);

  // Columpios (se suben con ✋)
  const swX = 27, swZ = 51, PIV = 3.6, ROPE = 2.4;
  [-3.4, 3.4].forEach((dx) => { S.add(0.3, 3.8, 0.3, 0xff3b3b, swX + dx, 1.9, swZ - 0.9, { rx: 0.2 }); S.add(0.3, 3.8, 0.3, 0xff3b3b, swX + dx, 1.9, swZ + 0.9, { rx: -0.2 }); solid(swX + dx, swZ, 0.9, 2.2, 99); });
  S.add(7.4, 0.3, 0.3, 0xffb300, swX, 3.7, swZ);
  const swings = [-2, 0, 2].map((dx, i) => {
    const g = new THREE.Group(); g.position.set(swX + dx, PIV, swZ);
    g.add(block(0.06, ROPE, 0.06, 0xffffff, -0.35, -ROPE / 2, 0)); g.add(block(0.06, ROPE, 0.06, 0xffffff, 0.35, -ROPE / 2, 0)); g.add(block(0.95, 0.14, 0.45, [0xff4fa3, 0x2ee6d6, 0xffd23f][i], 0, -ROPE, 0));
    scene.add(g); return { g, x: swX + dx, amp: 0.3, phase: i * 1.3 };
  });
  let swingT = 0, riding = null;
  const api = { riding: null };
  swings.forEach((s, i) => interact.push({ id: 'swing' + i, x: s.x, z: swZ - 0.2, r: 2.0, label: 'Columpiarse', run: () => { riding = { i, facing: 0, pose: 'swing' }; api.riding = riding; sfx.boing(); giveSticker(activeProfile(), 'columpio'); showMsg('🎠 ¡Columpiándote! Toca ✋ para bajar', 3000); } }));
  api.rideExit = { id: 'unswing', x: 0, z: 0, r: 999, label: 'Bajarse del columpio', run: () => { const s = swings[riding.i]; riding = null; api.riding = null; api.exitTo = { x: s.x, z: swZ + 2.2 }; sfx.pop(); } };

  // ---- Radio de cueca junto al punto de partida
  const radio = { x: 6, z: 8.5 };
  const rg = new THREE.Group(); rg.position.set(radio.x, 0, radio.z); scene.add(rg);
  rg.add(block(1.5, 1.0, 0.8, 0xe0242c, 0, 0.8, 0)); rg.add(block(1.7, 0.3, 1.0, 0xffd23f, 0, 0.15, 0)); rg.add(block(0.5, 0.5, 0.1, 0x1b4fd6, -0.4, 0.8, 0.42, false)); rg.add(block(0.5, 0.5, 0.1, 0x1b4fd6, 0.4, 0.8, 0.42, false)); rg.add(block(0.3, 0.3, 0.1, 0xffffff, 0, 1.15, 0.42, false));
  rg.userData.note = block(0.3, 0.3, 0.1, 0xff4fa3, 0, 2.0, 0, false); rg.add(rg.userData.note); solid(radio.x, radio.z, 1.8, 1.1, 1.3);
  interact.push({ id: 'radio', x: radio.x, z: radio.z, r: 2.2, label: 'la radio' });

  // ---- Chinchineros (bombo, sombrero de copa y mucho baile)
  const chins = [];
  [[-18, -12], [-46, -12], [12, -30], [8, 46], [-20, 41.5]].forEach(([x, z], i) => {
    const p = buildPerson({ shirt: [0x222244, 0x442244, 0x224444, 0x442222, 0x333355][i], bottom: 0x1c1c2a, hair: 0x1c1410, hairStyle: 'corto', skin: [0xf2b38a, 0xd99a6c, 0xe0a47a, 0xf2b38a, 0xb9774a][i], accessory: 'none', height: 1.08 });
    const g = p.group; g.position.set(x, 0, z); scene.add(g);
    p.head.add(block(0.9, 0.08, 0.9, 0x1c1c2a, 0, 0.35, 0)); p.head.add(block(0.56, 0.62, 0.56, 0x1c1c2a, 0, 0.7, 0)); p.head.add(block(0.58, 0.14, 0.58, 0xff3b3b, 0, 0.45, 0)); p.head.add(block(0.14, 0.4, 0.04, 0xffd23f, 0.2, 1.1, 0.0));
    const drum = new THREE.Group(); drum.position.set(0, 1.0, -0.5); g.add(drum);
    drum.add(block(1.0, 1.0, 0.5, 0xe0242c, 0, 0, 0)); drum.add(block(1.1, 1.1, 0.12, 0xffd23f, 0, 0, 0.28)); drum.add(block(0.6, 0.6, 0.06, 0xffffff, 0, 0, 0.35, false));
    for (let k = 0; k < 6; k++) g.add(block(0.08, 0.5, 0.06, [0xff4fa3, 0xffd23f, 0x2ee6d6][k % 3], -0.55 + (k % 2) * 1.1, 1.05, 0.1 + k * 0.03, false));
    const label = makeLabel('Chinchinero', '#e0242c'); label.position.set(x, 3.3, z); scene.add(label);
    const c = { g, anim: p.animate, x, z, play: 0, beat: 0, t: Math.random() * 6, label, col: { minX: x - 0.6, maxX: x + 0.6, minZ: z - 0.6, maxZ: z + 0.6, h: 99 } };
    colliders.push(c.col);
    c.place = (nx, nz) => { c.x = nx; c.z = nz; g.position.x = nx; g.position.z = nz; label.position.x = nx; label.position.z = nz; c.col.minX = nx - 0.6; c.col.maxX = nx + 0.6; c.col.minZ = nz - 0.6; c.col.maxZ = nz + 0.6; it.x = nx; it.z = nz; };
    c.start = (sec = 6) => { c.play = sec; c.beat = 0; sfx.redoble(); };
    const it = { id: 'chin' + i, x, z, r: 2.8, label: 'Escuchar al chinchinero', run: () => { c.start(6); giveSticker(activeProfile(), 'chin'); showMsg('🥁 ¡Un redoble de chinchinero!', 2500); } };
    interact.push(it); chins.push(c);
  });

  // ---- Telón de fondo: ciudad y cordillera de los Andes
  for (let i = 0; i < 90; i++) {
    const a = rand() * Math.PI * 2, rad = 78 + rand() * 40, w = 5 + rand() * 7, h = 8 + rand() * 40;
    S.add(w, h, w, [0x9fb4d6, 0xc3cde6, 0xe3c8e8, 0xb8e0d6, 0xffd9b0][i % 5], Math.cos(a) * rad, h / 2, Math.sin(a) * rad, F);
  }
  const peak = (x, z, h, w) => { const n = 9; for (let i = 0; i < n; i++) S.add(w * (1 - i / n), h / n + 0.1, w * (1 - i / n), i >= n - 3 ? 0xffffff : i >= n - 5 ? 0xc9c2e0 : 0x8a7fb0, x, (i + 0.5) * h / n, z, F); };
  for (let i = 0; i < 12; i++) peak(-190 + i * 36, -150 - (i % 3) * 14, 70 + ((i * 37) % 40), 56 + (i % 4) * 8);
  for (let i = 0; i < 5; i++) { peak(160, -90 + i * 50, 60 + (i * 23) % 30, 50); peak(-160, -80 + i * 50, 55 + (i * 31) % 30, 50); }

  // ---- Vegetación
  ctx.reserved.push({ minX: -58, maxX: -8, minZ: -56, maxZ: -2 }, { minX: -2, maxX: 32, minZ: -52, maxZ: -2 }, { minX: 32, maxX: 60, minZ: -46, maxZ: -6 },
    { minX: -62, maxX: 62, minZ: 4, maxZ: 31 }, { minX: -58, maxX: 32, minZ: 26, maxZ: 60 }, { minX: 32, maxX: 60, minZ: 28, maxZ: 60 });
  const free = (x, z, m = 2) => !ctx.reserved.some((r) => x > r.minX - m && x < r.maxX + m && z > r.minZ - m && z < r.maxZ + m);
  for (let i = 0, k = 0; i < 700 && k < 70; i++) { const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116; if (!free(x, z)) continue; k++; (k % 5 === 0 ? Z.palm : Z.oak)(ctx, x, z, k % 5 === 0 ? 6 : 0.8 + rand() * 0.4); }
  for (let i = 0, k = 0; i < 700 && k < 100; i++) { const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116; if (free(x, z)) { Z.flower(ctx, x, z); k++; } }
  for (let x = -26; x <= 26; x += 4) if (Math.abs(x) > 2 || true) Z.flower(ctx, x + rand(), 29.2 + rand()); // jardineras en el paseo sur

  S.build(scene); G.build(scene);

  // ---- Altura del suelo: puentes, escaleras, toboganes y cubos
  const heightAt = (x, z) => {
    let h = 0;
    for (const b of bridges) if (Math.abs(x - b.x) < b.half && z > b.z0 && z < b.z1) h = Math.max(h, b.h(z));
    for (const r of ramps) if (x > r.minX && x < r.maxX && z > r.minZ && z < r.maxZ) h = Math.max(h, r.h(x, z));
    return h;
  };

  const paintMinimap = (b, W, k, off) => {
    b.fillStyle = '#19c3ff'; b.fillRect(0, (12 + off) * k, W, 10 * k);
    b.fillStyle = '#ffe8c9'; b.fillRect(0, (5.5 + off) * k, W, 6 * k); b.fillRect(0, (22.5 + off) * k, W, 6 * k);
    b.fillStyle = '#cfc7e6'; b.fillRect((8 + off) * k, (-48 + off) * k, 8 * k, 44 * k); b.fillRect((-56 + off) * k, (37 + off) * k, 46 * k, 9 * k);
    b.fillStyle = '#ff9a5c'; BRIDGES_X.forEach((x) => b.fillRect((x - 2 + off) * k, (10 + off) * k, 4 * k, 14 * k));
  };

  const porch = { minX: 1e6, maxX: 1e6 + 1, minZ: 1e6, maxZ: 1e6 + 1 };
  let t = 0;
  function update(dt, pp) {
    t += dt; swingT += dt;
    for (const a of anims) a(dt, t);
    guards.forEach((g) => g.animate(dt, 0, false));
    chins.forEach((c) => {
      c.t += dt;
      if (c.play > 0) {
        c.play -= dt; c.beat -= dt;
        if (c.beat <= 0) { sfx.bombo(); c.beat = 0.42; }
        c.g.position.y = Math.abs(Math.sin(c.t * 7.5)) * 0.28; c.g.rotation.y = Math.sin(c.t * 3.5) * 0.9; c.anim(dt, 0.9, false);
      } else {
        c.g.position.y = Math.abs(Math.sin(c.t * 2)) * 0.03; c.g.rotation.y += (Math.atan2(pp.x - c.x, pp.z - c.z) - c.g.rotation.y) * Math.min(1, dt * 2) * (Math.hypot(pp.x - c.x, pp.z - c.z) < 9 ? 1 : 0); c.anim(dt, 0, false);
      }
      c.label.visible = Math.hypot(pp.x - c.x, pp.z - c.z) < 12;
    });
    swings.forEach((s, i) => {
      const ridden = riding && riding.i === i;
      s.amp += ((ridden ? 0.85 : 0.28) - s.amp) * Math.min(1, dt * 1.5);
      const a = s.amp * Math.sin(swingT * 2.3 + s.phase); s.g.rotation.x = a;
      if (ridden) { pp.set(s.x, PIV - ROPE * Math.cos(a) - 0.4, swZ - ROPE * Math.sin(a)); riding.facing = Math.cos(swingT * 2.3 + s.phase) > 0 ? Math.PI : 0; }
    });
    if (api.exitTo) { pp.set(api.exitTo.x, 0, api.exitTo.z); api.exitTo = null; }
    // tobogán: si estás sobre la parte inclinada, resbalas
    if (!riding) for (const sl of slides) if (pp.x > sl.minX && pp.x < sl.maxX && pp.z > sl.minZ && pp.z < sl.maxZ && pp.y > 0.15) pp.z += 7 * dt;
    return false;
  }

  Object.assign(api, { colliders, spawn: meta.spawn, sun, radio, porch, radioNote: rg.userData.note, update, decorSlots: [], dogBed: { x: 0, z: 0 },
    heightAt, interact, hidden, zones: ZONES, boat: null, spots: { slideTop: bigSlide.top, slideTop2: smallSlide.top }, houseBounds: null, chins, paintMinimap });
  return api;
}
