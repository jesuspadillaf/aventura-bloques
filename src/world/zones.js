// Zonas del mundo San Antonio (versión de juguete): río, misión, plaza de la Fiesta, parque, torre y vegetación.
// Cada función recibe ctx = { scene, S (bloques con sombra), G (luces brillantes), solid, rand, anims, interact, hidden, bridges, reserved }.
import * as THREE from '../../lib/three.module.js';
import { COLORS } from '../config.js';
import { block } from '../characters/voxel.js';
import { suave } from './suave.js';
import { palmera, frondoso } from '../worlds/formas.js';
import { addSeat } from '../seats.js';
import { sfx } from '../audio.js';
import { showMsg } from '../ui.js';
import { activeProfile } from '../save.js';
import { giveSticker } from '../play.js';

const PAL = [0xff4fa3, 0xffd23f, 0x2ee6d6, 0xff8a1f, 0xa855f7, 0x6be36b, 0xff3b3b, 0x2d9cff];
const cyc = (i) => PAL[i % PAL.length];

// ---------- plantas ----------
export function palm(ctx, x, z, h = 6) {
  const { S, solid } = ctx;
  if (suave.activo) { palmera(S.mix, x, z, h); solid(x, z, 0.8, 0.8, 99); return; }
  for (let i = 0; i < h; i++) S.add(0.55 - i * 0.02, 1, 0.55 - i * 0.02, COLORS.trunk, x + Math.sin(i * 0.5) * 0.25, i + 0.5, z);
  const tx = x + Math.sin(h * 0.5) * 0.25, ty = h + 0.1;
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * Math.PI * 2, sx = Math.sin(a), cz = Math.cos(a);
    S.add(0.7, 0.14, 2.4, k % 2 ? COLORS.leaf : COLORS.leafDark, tx + sx * 1.13, ty - 0.41, z + cz * 1.13, { ry: a, rx: 0.35, cast: false });
    S.add(0.55, 0.12, 1.6, k % 2 ? COLORS.leafDark : COLORS.leaf, tx + sx * 2.82, ty - 1.39, z + cz * 2.82, { ry: a, rx: 0.8, cast: false });
  }
  S.add(0.3, 0.3, 0.3, COLORS.orange, tx + 0.25, h - 0.2, z + 0.2); S.add(0.3, 0.3, 0.3, COLORS.yellow, tx - 0.25, h - 0.25, z - 0.15);
  solid(x, z, 0.8, 0.8, 99);
}

export function oak(ctx, x, z, s = 1) {
  const { S, solid } = ctx;
  if (suave.activo) { frondoso(S.mix, x, z, s, COLORS.leaf); solid(x, z, 1.0 * s, 1.0 * s, 99); return; }
  S.add(0.9 * s, 3.2 * s, 0.9 * s, 0x9a5a2a, x, 1.6 * s, z);
  S.add(4.6 * s, 1.8 * s, 4.6 * s, COLORS.leafDark, x, 3.8 * s, z, { cast: true });
  S.add(3.8 * s, 1.6 * s, 3.8 * s, COLORS.leaf, x, 5.3 * s, z);
  S.add(2.4 * s, 1.2 * s, 2.4 * s, 0x4ee27a, x, 6.6 * s, z);
  solid(x, z, 1.0 * s, 1.0 * s, 99);
}

export function nopal(ctx, x, z) {
  const { S, solid } = ctx;
  S.add(1.3, 1.5, 0.35, 0x2fbf5a, x, 0.75, z); S.add(1.1, 1.3, 0.35, 0x39d066, x + 0.5, 1.9, z, { rz: -0.35 });
  S.add(1.0, 1.2, 0.35, 0x2fbf5a, x - 0.55, 2.0, z, { rz: 0.4 });
  [[0.5, 2.6], [-0.55, 2.7], [0.1, 1.5]].forEach(([dx, y], i) => S.add(0.22, 0.22, 0.22, i % 2 ? 0xff4fa3 : 0xffd23f, x + dx, y, z + 0.2, { cast: false }));
  solid(x, z, 1.4, 0.6, 2.4);
}

export function flower(ctx, x, z) {
  const { S, rand } = ctx;
  const col = [COLORS.pink, COLORS.red, COLORS.orange, COLORS.yellow, COLORS.purple, COLORS.magenta][Math.floor(rand() * 6)];
  S.add(0.06, 0.45, 0.06, COLORS.leafDark, x, 0.22, z, { cast: false });
  S.add(0.3, 0.12, 0.3, col, x, 0.5, z, { cast: false }); S.add(0.12, 0.14, 0.12, COLORS.yellow, x, 0.56, z, { cast: false });
}

export function lamp(ctx, x, z) {
  const { S, G, solid } = ctx;
  S.add(0.2, 3.2, 0.2, 0x40506a, x, 1.6, z); S.add(0.7, 0.15, 0.7, 0x40506a, x, 3.25, z);
  G.add(0.5, 0.5, 0.5, 0xfff2a0, x, 3.6, z); solid(x, z, 0.4, 0.4, 99);
}

export function bench(ctx, x, z, rot = 0, col = 0xffb300) {
  const { S, solid } = ctx;
  const c = Math.cos(rot), s = Math.sin(rot);
  S.add(2.2, 0.16, 0.7, col, x, 0.55, z, { ry: rot }); S.add(2.2, 0.6, 0.14, col, x - s * 0.3, 0.95, z - c * 0.3, { ry: rot });
  S.add(0.16, 0.5, 0.6, 0x40506a, x + c * 0.9, 0.25, z - s * 0.9, { ry: rot }); S.add(0.16, 0.5, 0.6, 0x40506a, x - c * 0.9, 0.25, z + s * 0.9, { ry: rot });
  const along = Math.abs(c) > 0.5; solid(x, z, along ? 2.2 : 0.8, along ? 0.8 : 2.2, 0.6);
  // dos lugares para sentarse (miran hacia el frente de la banca)
  for (const k of [-0.55, 0.55]) addSeat(x + c * k + s * 0.1, z - s * k + c * 0.1, 0.12, rot, x + c * k + s * 1.5, z - s * k + c * 1.5);
}

export function umbrellaTable(ctx, x, z, col) {
  const { S, solid } = ctx;
  S.add(1.5, 0.12, 1.5, 0xffffff, x, 1.0, z); S.add(0.2, 1.0, 0.2, 0x40506a, x, 0.5, z);
  S.add(0.12, 3.0, 0.12, 0xffffff, x, 1.5, z);
  S.add(3.6, 0.2, 3.6, col, x, 3.1, z); S.add(2.2, 0.2, 2.2, PAL[(PAL.indexOf(col) + 3) % PAL.length], x, 3.35, z); S.add(0.8, 0.2, 0.8, 0xffffff, x, 3.55, z);
  [[-1.2, 0], [1.2, 0], [0, -1.2], [0, 1.2]].forEach(([dx, dz]) => {
    S.add(0.6, 0.45, 0.6, 0xff4fa3, x + dx, 0.23, z + dz);
    addSeat(x + dx, z + dz, -0.02, Math.atan2(-dx, -dz), x + dx * 1.9, z + dz * 1.9);   // puf: mira hacia la mesa
  });
  solid(x, z, 1.5, 1.5, 1.1);
}

// ---------- 2. PASEO DEL RÍO ----------
export const CANAL = { z0: 30, z1: 38, x0: -62, x1: 62 };
export const BRIDGES_X = [-30, 0, 30];
const bridgeH = (z) => 1.5 * Math.max(0, 1 - Math.pow((z - 34) / 6, 2));

export function river(ctx) {
  const { S, G, solid, anims, hidden, scene } = ctx;
  // piedras de colores en los andadores
  for (let x = -61; x < 62; x += 2) for (const z of [27, 29, 39, 41]) S.add(1.94, 0.08, 1.94, COLORS.stone[((x + 61) / 2 + (z > 34 ? 1 : 0) + (z % 4 === 1 ? 1 : 0)) & 3], x, 0.04, z, { cast: false });
  // muros bajos del canal
  S.add(124, 0.5, 0.3, 0xffffff, 0, 0.0, 30.15, { cast: false }); S.add(124, 0.5, 0.3, 0xffffff, 0, 0.0, 37.85, { cast: false });
  // colisión del agua con huecos en los puentes
  const xs = [CANAL.x0, ...BRIDGES_X.flatMap((b) => [b - 2.1, b + 2.1]), CANAL.x1];
  for (let i = 0; i < xs.length; i += 2) solid((xs[i] + xs[i + 1]) / 2, 34, xs[i + 1] - xs[i], 8, 99);

  // puentes de arco
  BRIDGES_X.forEach((bx) => {
    ctx.bridges.push({ x: bx, half: 2.0, z0: 28, z1: 40, h: bridgeH });
    for (let z = 28.5; z < 40; z += 1) {
      const hh = bridgeH(z);
      S.add(4.4, 0.3, 1.02, z % 2 ? 0xff9ecb : 0xffd23f, bx, hh - 0.15, z);
      S.add(4.4, 0.18, 1.02, 0xff4fa3, bx, hh - 0.39, z);                                                       // canto rosa del arco
      [-2.1, 2.1].forEach((dx, k) => { S.add(0.2, 0.9, 0.2, cyc(Math.floor(z) + k), bx + dx, hh + 0.45, z); S.add(0.14, 0.14, 1.02, 0xffffff, bx + dx, hh + 0.95, z); });
    }
    solid(bx - 2.1, 34, 0.4, 12, 99); solid(bx + 2.1, 34, 0.4, 12, 99);
  });

  // muelles y barca
  [[-44, 'Muelle de la casa'], [40, 'Muelle de la plaza']].forEach(([x]) => {
    for (let i = 0; i < 5; i++) S.add(0.9, 0.16, 2.6, i % 2 ? 0xb86a2e : 0xd9822b, x - 2 + i, 0.14, 29.2);
    [[-2.2, 28], [2.2, 28], [-2.2, 30.4], [2.2, 30.4]].forEach(([dx, dz]) => S.add(0.3, 1.2, 0.3, 0x7a3f1a, x + dx, 0.6, dz));
  });
  const boat = new THREE.Group(); boat.position.set(-44, -0.1, 33.6);
  const bb = (w, h, d, c, x, y, z) => { const m = block(w, h, d, c, x, y, z); boat.add(m); return m; };
  bb(4.6, 0.4, 1.9, 0xff5a36, 0, 0.1, 0); bb(5.0, 0.5, 0.22, 0xffd23f, 0, 0.5, 0.85); bb(5.0, 0.5, 0.22, 0xffd23f, 0, 0.5, -0.85);
  bb(0.8, 0.6, 1.5, 0xff5a36, 2.65, 0.5, 0); bb(0.5, 0.5, 1.0, 0xff5a36, 3.0, 0.65, 0);               // proa
  bb(0.22, 0.5, 1.9, 0xffd23f, -2.3, 0.5, 0);
  bb(0.7, 0.18, 1.4, 0x2ee6d6, 0.6, 0.55, 0); bb(0.7, 0.18, 1.4, 0xa855f7, -0.8, 0.55, 0);              // bancos
  bb(0.12, 2.4, 0.12, 0xffffff, 0.2, 1.6, 0); bb(1.2, 0.8, 0.06, 0xff4fa3, 0.8, 2.4, 0);                // mástil y banderín
  boat.userData.t = 0; scene.add(boat); ctx.boat = boat;
  anims.push((dt) => { boat.userData.t += dt; if (!boat.userData.driven) { boat.position.y = -0.1 + Math.sin(boat.userData.t * 1.6) * 0.04; boat.rotation.z = Math.sin(boat.userData.t * 1.2) * 0.02; } });

  // mesas con sombrillas de colores y farolitos
  [[-20, 40], [-10, 40.4], [10, 40], [20, 40.4], [-38, 40], [38, 40.4]].forEach(([x, z], i) => umbrellaTable(ctx, x, z, PAL[i * 2 % 8]));
  for (let x = -54; x <= 54; x += 12) { if (BRIDGES_X.some((b) => Math.abs(b - x) < 4)) continue; lamp(ctx, x, 26.3); lamp(ctx, x + 6, 41.7); }
  for (let x = -57; x <= 57; x += 9) { if (BRIDGES_X.some((b) => Math.abs(b - x) < 5)) continue; palm(ctx, x, 25, 5 + (Math.abs(x) % 3)); if (x % 2) oak(ctx, x + 4.5, 44.2, 0.8); }

}

// ---------- 3. LA MISIÓN ANTIGUA ----------
export function mission(ctx) {
  const { S, G, solid } = ctx;
  const cx = -36, cz = -26, W = 22, D = 8, WH = 8, front = cz + D / 2;
  const cream = 0xffdca0, terra = 0xff6b3d, pink = 0xff9ecb, blue = 0x2d6bd6;
  // (el edificio de la misión es ahora el museo: ver museo.js)

  // plaza de piedra delante
  for (let x = -51; x < -21; x += 2) for (let z = -17; z < 3; z += 2) S.add(1.94, 0.08, 1.94, ((x + z) / 2) & 1 ? 0xffe1c4 : 0xffc9b0, x, 0.04, z, { cast: false });
  // fuente de la plaza
  S.add(3.2, 0.6, 3.2, pink, cx, 0.3, -6); S.add(2.6, 0.4, 2.6, 0x19d3e8, cx, 0.5, -6); S.add(0.6, 1.8, 0.6, cream, cx, 1.2, -6); S.add(1.6, 0.3, 1.6, pink, cx, 2.2, -6); S.add(1.1, 0.2, 1.1, 0x19d3e8, cx, 2.4, -6);
  solid(cx, -6, 3.4, 3.4, 99);
  [[-50, -14], [-22, -14], [-50, 1], [-22, 1]].forEach(([x, z]) => oak(ctx, x, z, 0.9));
  [[-43, -12, 0], [-29, -12, 0], [-43, -0.5, Math.PI], [-29, -0.5, Math.PI]].forEach(([x, z, r]) => bench(ctx, x, z, r, 0xff4fa3));
  [[-46, -4], [-26, -4], [-46, -9], [-26, -9]].forEach(([x, z]) => lamp(ctx, x, z));
  [[-40, 2.8], [-32, 2.8]].forEach(([x, z], i) => { S.add(1.2, 0.8, 1.2, COLORS.orange, x, 0.4, z); S.add(0.9, 0.6, 0.9, cyc(i + 4), x, 1.0, z); solid(x, z, 1.2, 1.2, 1); });
  // papel picado de bienvenida sobre la fachada
  for (let i = 0; i < 18; i++) G.add(0.35, 0.35, 0.35, cyc(i), cx - 8.5 + i, 7.2, front + 0.3);
}

// ---------- 4. PLAZA DE LA FIESTA ----------
export function plaza(ctx) {
  const { S, G, solid, anims, scene, interact } = ctx;
  const x0 = 24, x1 = 48, z0 = -2, z1 = 22;
  for (let x = x0 + 1; x < x1; x += 2) for (let z = z0 + 1; z < z1; z += 2) S.add(1.94, 0.08, 1.94, ((x + z) / 2) & 1 ? 0xffe066 : 0xff9ecb, x, 0.04, z, { cast: false });
  // postes y cuerdas con papel picado y luces
  const poles = [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [x0, 10], [x1, 10], [30, z0], [42, z0], [30, z1], [42, z1], [x0, 4], [x1, 4], [x0, 16], [x1, 16]];
  poles.forEach(([x, z]) => { S.add(0.25, 5.4, 0.25, 0xffffff, x, 2.7, z); solid(x, z, 0.3, 0.3, 99); });
  const sag = (t) => -1.1 * (1 - Math.pow(2 * t - 1, 2)); // la cuerda se descuelga al centro
  [[z0], [10], [z1]].forEach(([z]) => {
    for (let i = 0; i < 24; i++) { const t = (i + 0.5) / 24, y = 5.2 + sag(t) * 0.9; S.add(0.8, 0.7, 0.04, cyc(i + z), x0 + 0.5 + i, y - 0.4, z, { cast: false, rz: Math.sin(i) * 0.1 }); }
    S.add(24, 0.04, 0.04, 0xffffff, 36, 4.9, z, { cast: false });
  });
  [30, 42].forEach((x) => { for (let i = 0; i < 24; i++) { const t = (i + 0.5) / 24, y = 5.0 + sag(t) * 0.9; S.add(0.04, 0.7, 0.8, cyc(i + x), x, y - 0.4, z0 + 0.5 + i, { cast: false }); } });
  [[4], [16]].forEach(([z]) => { for (let i = 0; i < 25; i++) { const t = i / 24, y = 4.7 + sag(t) * 0.8; G.add(0.28, 0.28, 0.28, [0xfff2a0, 0xff9ecb, 0x9ff0ff, 0xffd23f][i % 4], x0 + i, y, z); } });

  // puesto de raspas (tienda)
  const sx = 36, sz = 5.5;
  S.add(5, 3.4, 0.4, 0x2ee6d6, sx, 1.7, sz - 1.2); S.add(5, 1.1, 1.6, 0xff4fa3, sx, 0.55, sz); S.add(5.2, 0.14, 1.9, 0xffffff, sx, 1.15, sz);
  S.add(0.3, 3.6, 0.3, 0xffffff, sx - 2.4, 1.8, sz + 0.7); S.add(0.3, 3.6, 0.3, 0xffffff, sx + 2.4, 1.8, sz + 0.7);
  for (let i = 0; i < 10; i++) S.add(0.5, 0.14, 2.6, i % 2 ? 0xffffff : 0xff3b3b, sx - 2.25 + i * 0.5, 3.45, sz - 0.1, { rx: -0.25, cast: true });
  for (let i = 0; i < 6; i++) S.add(0.24, 0.7, 0.24, cyc(i + 1), sx - 1.7 + i * 0.7, 1.55, sz - 0.2);            // botellas de sirope
  // cono gigante (letrero)
  S.add(1.4, 0.4, 1.4, 0xffe7b8, sx, 4.9, sz - 1.2); S.add(1.0, 0.4, 1.0, 0xffe7b8, sx, 4.5, sz - 1.2); S.add(0.6, 0.4, 0.6, 0xffe7b8, sx, 4.1, sz - 1.2);
  S.add(1.8, 0.7, 1.8, 0xff4fa3, sx, 5.4, sz - 1.2); S.add(1.4, 0.5, 1.4, 0x2d9cff, sx, 5.95, sz - 1.2); S.add(0.9, 0.4, 0.9, 0xffd23f, sx, 6.4, sz - 1.2);
  solid(sx, sz, 5.2, 1.8, 99);
  interact.push({ id: 'shop', x: sx, z: sz + 2.2, r: 2.8, label: 'Puesto de raspas' });

  // mesas de fiesta con banquitos
  [[28, 13], [44, 13], [28, 18.5], [44, 18.5]].forEach(([x, z], i) => {
    S.add(2.4, 0.14, 1.6, cyc(i * 2), x, 1.0, z); S.add(0.3, 1.0, 0.3, 0x7a3f1a, x, 0.5, z); S.add(0.5, 0.3, 0.5, 0xff8a1f, x, 1.2, z);
    [-1.5, 1.5].forEach((dx) => S.add(0.6, 0.5, 0.6, cyc(i * 2 + 3), x + dx, 0.25, z)); solid(x, z, 2.4, 1.6, 1.1);
  });
  // maceteros de cempasúchil y nopales en las esquinas
  [[25.5, 0.5], [46.5, 0.5], [25.5, 20.5], [46.5, 20.5]].forEach(([x, z]) => { nopal(ctx, x, z); });
  [[31, 1], [41, 1], [31, 21], [41, 21]].forEach(([x, z], i) => { S.add(1.0, 0.7, 1.0, COLORS.orange, x, 0.35, z); for (let k = 0; k < 5; k++) S.add(0.3, 0.3, 0.3, k % 2 ? 0xffb300 : 0xff8a1f, x - 0.3 + (k % 3) * 0.3, 0.9, z - 0.2 + (k % 2) * 0.3); solid(x, z, 1.0, 1.0, 1); });

  // piñata que se balancea
  const pin = new THREE.Group(); pin.position.set(36, 5.0, 11);
  pin.add(block(0.04, 1.4, 0.04, 0xffffff, 0, 0.7, 0));
  const pc = [0xff4fa3, 0xffd23f, 0x2ee6d6, 0xff8a1f, 0xa855f7];
  const body = block(1.2, 1.2, 1.2, 0xff4fa3, 0, -0.2, 0); pin.add(body);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const sp = block(0.5, 0.5, 0.3, pc[i], Math.cos(a) * 0.9, -0.2 + Math.sin(a) * 0.9, 0); sp.rotation.z = a; pin.add(sp); }
  pin.add(block(0.9, 0.9, 0.9, 0xffd23f, 0, -0.2, 0.62, false));
  scene.add(pin); anims.push((dt, t) => { pin.rotation.z = Math.sin(t * 1.5) * 0.18; pin.rotation.x = Math.sin(t * 1.1) * 0.08; });
}

// ---------- 5. PARQUE y TORRE ----------
export function park(ctx) {
  const { S, G, solid, anims, scene, interact } = ctx;
  const x0 = -34, x1 = 8, z0 = 43.5, z1 = 60;
  for (let z = z0 + 1; z < z1; z += 2) for (let x = x0 + 1; x < x1; x += 2) S.add(1.94, 0.02, 1.94, ((x + z) / 2) & 1 ? 0x3fe468 : 0x35e05a, x, 0.02, z, { cast: false });
  // reja baja con entrada
  for (let x = x0; x <= x1; x += 1) { if (x > -3 && x < 3) continue; S.add(0.25, 0.8, 0.25, cyc(Math.abs(x)), x, 0.4, z0); }
  for (let z = z0; z <= z1; z += 1) { S.add(0.25, 0.8, 0.25, cyc(z), x0, 0.4, z); S.add(0.25, 0.8, 0.25, cyc(z + 2), x1, 0.4, z); }
  solid(x0, (z0 + z1) / 2, 0.4, z1 - z0, 0.8); solid(x1, (z0 + z1) / 2, 0.4, z1 - z0, 0.8);
  solid((x0 - 3) / 2 + 0, z0, (-3 - x0), 0.4, 0.8); solid((3 + x1) / 2, z0, x1 - 3, 0.4, 0.8);
  // senderos
  for (let z = 44; z < 58; z += 2) S.add(2, 0.05, 1.9, COLORS.stone[(z / 2) & 3], 0, 0.06, z, { cast: false });

  // fuente
  const fx = -8, fz = 52;
  S.add(6.4, 0.7, 6.4, 0xff9ecb, fx, 0.35, fz); S.add(5.4, 0.5, 5.4, 0x19d3e8, fx, 0.55, fz); S.add(1.2, 1.8, 1.2, 0xffe7b8, fx, 1.3, fz);
  S.add(2.6, 0.3, 2.6, 0xff9ecb, fx, 2.35, fz); S.add(2.0, 0.25, 2.0, 0x19d3e8, fx, 2.55, fz); solid(fx, fz, 6.6, 6.6, 99);
  const jets = []; for (let i = 0; i < 6; i++) { const m = block(0.22, 0.22, 0.22, i % 2 ? 0xc9f6ff : 0x7be0ff, fx, 3, fz, false); scene.add(m); jets.push(m); }
  anims.push((dt, t) => jets.forEach((m, i) => { const a = i / 6 * Math.PI * 2, p = ((t * 0.9 + i * 0.17) % 1); m.position.set(fx + Math.cos(a) * p * 1.6, 2.7 + Math.sin(p * Math.PI) * 1.6, fz + Math.sin(a) * p * 1.6); }));

  // columpios
  const wx = -26, wz = 50;
  [[-3.4], [3.4]].forEach(([dx]) => { S.add(0.3, 3.8, 0.3, 0xff3b3b, wx + dx, 1.9, wz - 0.9, { rx: 0.2 }); S.add(0.3, 3.8, 0.3, 0xff3b3b, wx + dx, 1.9, wz + 0.9, { rx: -0.2 }); solid(wx + dx, wz, 0.9, 2.2, 99); });
  S.add(7.4, 0.3, 0.3, 0xffb300, wx, 3.7, wz);
  const api = ctx.api, swings = [];
  let swingT = 0, ridingSw = null, slideRide = null;
  [-2, 0, 2].forEach((dx, i) => {
    const sw = new THREE.Group(); sw.position.set(wx + dx, 3.6, wz);
    sw.add(block(0.06, 2.4, 0.06, 0xffffff, -0.35, -1.2, 0)); sw.add(block(0.06, 2.4, 0.06, 0xffffff, 0.35, -1.2, 0)); sw.add(block(0.95, 0.14, 0.45, cyc(i * 3 + 1), 0, -2.4, 0));
    scene.add(sw); swings.push({ g: sw, x: wx + dx, amp: 0.35, a: 0, i });
    interact.push({ id: 'swing' + i, x: wx + dx, z: wz - 0.2, r: 2.0, label: 'Columpiarse', run: () => { ridingSw = { i, facing: 0, pose: 'swing' }; api.riding = ridingSw; api.rideExit = swingExit; sfx.boing(); giveSticker(activeProfile(), 'sa_columpio'); showMsg('🎠 ¡Columpiándote! Toca ✋ para bajar', 3000); } });
  });
  anims.push((dt, t) => {
    swingT = t;
    swings.forEach((s, i) => { const ridden = ridingSw && ridingSw.i === i; s.amp += ((ridden ? 0.85 : 0.35) - s.amp) * Math.min(1, dt * 1.5); s.a = s.amp * Math.sin(t * 1.7 * (ridden ? 1.35 : 1) + i); s.g.rotation.x = s.a; });
  });
  const swingExit = { id: 'unswing', x: 0, z: 0, r: 999, label: 'Bajarse', run: () => { if (!ridingSw) return; const s = swings[ridingSw.i]; ridingSw = null; api.riding = null; api.exitTo = { x: s.x, z: wz + 2.8 }; sfx.pop(); } };

  // el tobogán: sube por la escalera y baja deslizándote
  const tx = -16, tz = 49;
  interact.push({ id: 'slide', x: tx, z: tz - 3.4, r: 1.9, label: 'Subir y deslizarse', run: () => { slideRide = { t: 0, facing: 0, pose: 'climb' }; api.riding = slideRide; api.rideExit = null; sfx.pop(); } });
  api.rideTick = (dt, pp) => {
    if (api.exitTo) { pp.set(api.exitTo.x, 0, api.exitTo.z); api.exitTo = null; }
    if (ridingSw) { const s = swings[ridingSw.i]; pp.set(s.x, 3.6 - 2.4 * Math.cos(s.a) - 0.4, wz - 2.4 * Math.sin(s.a)); ridingSw.facing = Math.cos(swingT * 1.7 * 1.35 + s.i) > 0 ? Math.PI : 0; }
    if (slideRide) {
      slideRide.t += dt; const T = slideRide.t;
      if (T < 1.7) { const u = T / 1.7; slideRide.pose = 'climb'; pp.set(tx, u * 2.75, tz - 3.2 + u * 2.1); }
      else if (T < 2.1) { slideRide.pose = 'sit'; const u = (T - 1.7) / 0.4; pp.set(tx, 2.75, tz - 1.1 + u * 1.3); }
      else if (T < 3.0) { slideRide.pose = 'sit'; const u = (T - 2.1) / 0.9; pp.set(tx, Math.max(0.05, 2.75 - 2.7 * (0.35 * u + 0.65 * u * u)), tz + 0.2 + 3.3 * u); }
      else { pp.set(tx, 0, tz + 4.6); slideRide = null; api.riding = null; sfx.land(); giveSticker(activeProfile(), 'sa_tobogan'); }
    }
  };

  // tobogán (con espacio debajo para esconder cosas)
  [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].forEach(([dx, dz]) => S.add(0.25, 2.6, 0.25, 0x2d9cff, tx + dx, 1.3, tz - 1 + dz));
  S.add(2.0, 0.25, 2.0, 0xffb300, tx, 2.6, tz - 1);
  for (let i = 0; i < 6; i++) S.add(1.0, 0.14, 0.5, 0xff4fa3, tx, 0.3 + i * 0.4, tz - 2.45 - 0.0 * i);           // peldaños (escalera)
  S.add(0.2, 2.8, 0.2, 0xffffff, tx - 0.55, 1.6, tz - 2.45); S.add(0.2, 2.8, 0.2, 0xffffff, tx + 0.55, 1.6, tz - 2.45);
  S.add(1.3, 0.14, 4.0, 0xff3b3b, tx, 1.3, tz + 1.8, { rx: 0.62 }); S.add(0.12, 0.3, 4.0, 0xffffff, tx - 0.7, 1.45, tz + 1.8, { rx: 0.62 }); S.add(0.12, 0.3, 4.0, 0xffffff, tx + 0.7, 1.45, tz + 1.8, { rx: 0.62 });
  solid(tx - 0.8, tz - 1.8, 0.3, 1.5, 99); solid(tx + 0.8, tz - 1.8, 0.3, 1.5, 99); solid(tx - 0.8, tz - 0.2, 0.3, 0.3, 99); solid(tx + 0.8, tz - 0.2, 0.3, 0.3, 99);
  ctx.spots = Object.assign(ctx.spots || {}, { slideUnder: { x: tx, z: tz - 1 } });

  // arenero, bancas y flores
  S.add(5, 0.4, 5, 0xffe066, -2, 0.2, 55); [[-4.6, 55, 0.3, 5], [0.6, 55, 0.3, 5], [-2, 52.4, 5.3, 0.3], [-2, 57.6, 5.3, 0.3]].forEach(([x, z, w, d]) => S.add(w, 0.5, d, 0xa855f7, x, 0.25, z));
  S.add(0.5, 0.4, 0.5, 0xff3b3b, -3, 0.6, 55.5); S.add(0.2, 0.3, 0.2, 0xff3b3b, -3, 0.9, 55.5);
  bench(ctx, -14, 58, Math.PI, 0xffb300); bench(ctx, -20, 45, 0, 0x2ee6d6); bench(ctx, 4, 50, Math.PI / 2, 0xff4fa3);
  [[-30, 46], [4, 46], [-30, 58], [4, 58]].forEach(([x, z]) => palm(ctx, x, z, 6));
  [[-12, 46.5], [-4, 46.5], [-22, 55.5]].forEach(([x, z], i) => { S.add(2.4, 0.5, 1.2, 0xb86a2e, x, 0.25, z); for (let k = 0; k < 8; k++) S.add(0.3, 0.3, 0.3, cyc(k + i), x - 1 + (k % 4) * 0.6, 0.65 + (k > 3 ? 0.2 : 0), z - 0.25 + (k > 3 ? 0.5 : 0)); solid(x, z, 2.4, 1.2, 0.6); });
}

export function tower(ctx) {
  const { S, G, solid } = ctx;
  const x = 24, z = 52;
  S.add(9, 0.5, 9, 0xffe7b8, x, 0.25, z); S.add(7, 0.5, 7, 0xff9ecb, x, 0.75, z);
  for (let y = 1; y < 30; y += 2) { const t = Math.floor(y / 2), w = 2.8 - y * 0.02; S.add(w, 2, w, [0xff4fa3, 0x2ee6d6, 0xffd23f][t % 3], x, y + 0.5, z); }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dz]) => S.add(0.6, 7, 0.6, 0xffffff, x + dx * 2.2, 3.8, z + dz * 2.2, { rx: -dz * 0.0 }));
  S.add(11, 0.8, 11, 0xff5a36, x, 31, z); S.add(9, 2.4, 9, 0x2ee6d6, x, 32.6, z);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; S.add(1.1, 1.1, 0.3, 0x2d6bd6, x + Math.cos(a) * 4.6, 32.6, z + Math.sin(a) * 4.6, { ry: -a + Math.PI / 2 }); G.add(0.4, 0.4, 0.4, 0xfff2a0, x + Math.cos(a) * 5.6, 31.3, z + Math.sin(a) * 5.6); }
  S.add(11, 0.7, 11, 0xa855f7, x, 34.2, z); S.add(5.5, 1.8, 5.5, 0xffd23f, x, 35.4, z); S.add(0.5, 7, 0.5, 0xffffff, x, 40, z); G.add(1.1, 1.1, 1.1, 0xff3b3b, x, 43.8, z);
  solid(x, z, 9, 9, 99);
}

// ---------- vegetación repartida por el pasto ----------
export function scatter(ctx) {
  const { rand, reserved, S } = ctx;
  const free = (x, z, m = 2) => !reserved.some((r) => x > r.minX - m && x < r.maxX + m && z > r.minZ - m && z < r.maxZ + m);
  const place = (n, fn, tries = 400) => { let k = 0; for (let i = 0; i < tries && k < n; i++) { const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116; if (!free(x, z)) continue; fn(x, z); k++; } };
  place(26, (x, z) => palm(ctx, x, z, 5 + Math.floor(rand() * 4)));
  place(16, (x, z) => oak(ctx, x, z, 0.8 + rand() * 0.5));
  place(12, (x, z) => nopal(ctx, x, z));
  place(260, (x, z) => flower(ctx, x, z), 1200);
  // matas de pasto oscuro
  for (let i = 0; i < 40; i++) { const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116; if (free(x, z, 0) && (z < 24 || z > 44)) { const s = 1.5 + rand() * 3; S.add(s, 0.02, s, COLORS.grassDark, x, 0.016, z, { cast: false }); } }
}
