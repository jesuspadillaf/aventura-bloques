// Mundo 5: Denver, Colorado, ciudad de deportes frente a las Montañas Rocosas.
// Centro: plaza, Capitolio dorado (escalón de la milla), Gran Oso Azul y Estación Union.
// Este: estadio de los Broncos (fútbol americano) y Ball Arena (Avalanche en el hielo, Nuggets en la cancha).
// Oeste: Coors Field (béisbol, Rockies), Red Rocks (rocas rojas), mirador de las Rocosas con alces.
// Todo hecho de bloques, sin logotipos reales: solo colores y nombres. Mismas reglas que los otros mundos (límite ±58).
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

export const meta = { id: 'denver', nombre: 'Denver', spawn: { x: 0, z: 12 } };

export const ZONES = [
  { id: 'rink', name: 'Pista de hielo', icon: '🧊', color: '#7fdcff', rect: [19, 2, 49, 13.5] },
  { id: 'cancha', name: 'Cancha de baloncesto', icon: '🏀', color: '#ffb347', rect: [19, 14, 49, 27] },
  { id: 'arena', name: 'Ball Arena', icon: '🏟️', color: '#8c2f56', rect: [16, -1, 52, 30] },
  { id: 'empower', name: 'Estadio de los Broncos', icon: '🏈', color: '#ff7a1a', rect: [16, -46, 52, -14] },
  { id: 'coors', name: 'Coors Field', icon: '⚾', color: '#6b3fa0', rect: [-52, -46, -16, -10] },
  { id: 'capitolio', name: 'Capitolio de Colorado', icon: '🏛️', color: '#ffc928', rect: [-16, -56, 16, -28] },
  { id: 'oso', name: 'Gran oso azul', icon: '🐻', color: '#2d6bd6', rect: [-10, 19, 10, 31] },
  { id: 'union', name: 'Estación Union', icon: '🚂', color: '#b84a3a', rect: [-46, 28, -14, 52] },
  { id: 'redrocks', name: 'Red Rocks', icon: '🪨', color: '#c0562f', rect: [-58, -4, -34, 32] },
  { id: 'mirador', name: 'Mirador de las Rocosas', icon: '🏔️', color: '#5fa8d3', rect: [-58, 36, -28, 58] },
  { id: 'plaza', name: 'Plaza de Denver', icon: '🌆', color: '#ff4fa3', rect: [-9, 4, 9, 22] },
];

const COL = { brick: 0xa8442f, brickDk: 0x7e3322, purple: 0x59309a, purpleLt: 0x7a4fc4, navy: 0x0b2a5c, orange: 0xff6a1a, burg: 0x7a1f3d, gold: 0xffc928, stone: 0xece6d8, road: 0x55585e, walk: 0xd2d2da, red: 0xc0562f };

function signTexture(text, bg, fg, sub = '') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 160); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, 496, 144);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 64; g.font = '800 ' + fs + 'px system-ui, sans-serif';
  while (g.measureText(text).width > 450 && fs > 22) { fs -= 2; g.font = '800 ' + fs + 'px system-ui, sans-serif'; } g.fillText(text, 256, sub ? 62 : 82);
  if (sub) { let f2 = 32; g.font = '600 ' + f2 + 'px system-ui, sans-serif'; while (g.measureText(sub).width > 460 && f2 > 16) { f2 -= 1; g.font = '600 ' + f2 + 'px system-ui, sans-serif'; } g.fillText(sub, 256, 120); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function scoreTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 200; const g = c.getContext('2d');
  g.fillStyle = '#17102b'; g.fillRect(0, 0, 512, 200); g.strokeStyle = '#7a4fc4'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 190);
  g.fillStyle = '#c9c4d6'; g.font = '800 54px system-ui'; g.textAlign = 'center'; g.fillText('COORS FIELD', 256, 62);
  g.fillStyle = '#ffd23f'; g.font = '700 30px system-ui'; g.fillText('ROCKIES  ·  VISITANTES', 256, 104);
  g.fillStyle = '#ff5a3c'; g.font = '800 64px monospace'; g.fillText('3   –   2', 256, 170);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function usFlagTexture() {
  const c = document.createElement('canvas'); c.width = 300; c.height = 200; const g = c.getContext('2d');
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#b22234'; g.fillRect(0, (i * 200) / 13, 300, 200 / 13 + 1); }
  g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, 130, 108); g.fillStyle = '#fff';
  for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) g.fillRect(10 + k * 20 + (r % 2) * 10, 10 + r * 19, 6, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function coloradoFlagTexture() {
  const c = document.createElement('canvas'); c.width = 300; c.height = 200; const g = c.getContext('2d');
  g.fillStyle = '#002868'; g.fillRect(0, 0, 300, 200); g.fillStyle = '#ffffff'; g.fillRect(0, 67, 300, 66);
  g.fillStyle = '#bf0a30'; g.beginPath(); g.arc(112, 100, 48, 0.55, Math.PI * 2 - 0.55); g.lineTo(150, 100); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(125, 100, 34, 0, 7); g.fill();
  g.fillStyle = '#ffc72c'; g.beginPath(); g.arc(112, 100, 24, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** Alce de bloques (cuerpo marrón, anca crema y cuernos grandes). */
function makeElk() {
  const g = new THREE.Group();
  g.add(block(1.5, 1.3, 3.0, 0x8a5a36, 0, 2.0, 0)); g.add(block(1.2, 0.5, 2.6, 0xc9a27a, 0, 1.4, 0, false)); g.add(block(1.3, 1.0, 0.3, 0xf2e2c0, 0, 2.2, -1.55, false));
  [[-0.5, 1.2], [0.5, 1.2], [-0.5, -1.2], [0.5, -1.2]].forEach(([x, z]) => g.add(block(0.32, 1.5, 0.32, 0x6b4426, x, 0.75, z)));
  const neck = block(0.7, 1.7, 0.7, 0x6f4a2b, 0, 3.0, 1.2); neck.rotation.x = -0.45; g.add(neck);
  const head = new THREE.Group(); head.position.set(0, 3.7, 1.9);
  head.add(block(0.8, 0.8, 1.3, 0x7a5232, 0, 0, 0.2)); head.add(block(0.5, 0.4, 0.4, 0x2a1c14, 0, -0.1, 0.95, false));
  head.add(block(0.14, 0.14, 0.1, 0x111111, -0.35, 0.2, 0.5, false)); head.add(block(0.14, 0.14, 0.1, 0x111111, 0.35, 0.2, 0.5, false));
  [-1, 1].forEach((s) => {
    head.add(block(0.14, 0.14, 0.14, 0xe8d8b0, s * 0.25, 0.55, -0.1)); head.add(block(0.12, 1.6, 0.12, 0xe8d8b0, s * 0.45, 1.1, -0.1)); head.add(block(0.12, 0.12, 1.0, 0xe8d8b0, s * 0.45, 1.8, 0.35));
    [0.4, 0.9, 1.4].forEach((y, i) => head.add(block(0.1, 0.8, 0.1, 0xe8d8b0, s * (0.7 + i * 0.12), 1.2 + y * 0.6, -0.1 + i * 0.15)));
  });
  g.add(head);
  return { g, head };
}
/** Caballo de bloques naranja (estatua del Bronco). */
function makeHorse() {
  const g = new THREE.Group();
  g.add(block(1.5, 1.5, 3.4, COL.orange, 0, 2.6, 0));
  [[-0.5, 1.3], [0.5, 1.3], [-0.5, -1.3], [0.5, -1.3]].forEach(([x, z]) => g.add(block(0.4, 1.9, 0.4, COL.orange, x, 0.95 + 0.9, z)));
  const neck = block(0.8, 2.0, 0.9, COL.orange, 0, 3.8, 1.6); neck.rotation.x = -0.35; g.add(neck);
  g.add(block(0.9, 0.9, 1.5, COL.orange, 0, 4.9, 2.4)); g.add(block(0.25, 0.9, 1.6, COL.navy, 0, 4.4, 1.6)); g.add(block(0.5, 0.2, 0.5, 0x111111, 0, 4.8, 3.2, false));
  g.add(block(0.4, 1.8, 0.5, COL.navy, 0, 2.4, -2.0));
  return g;
}

export function build(scene) {
  const api = { hooks: {} };
  const colliders = [], anims = [], interact = [], hidden = [], bridges = [];
  const S = createBatch(), G = createBatch({ basic: true });
  const solid = (cx, cz, w, d, h, extra) => colliders.push(Object.assign({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, h }, extra || {}));
  const rand = rng(77);
  const ctx = { scene, S, G, solid, rand, anims, interact, hidden, bridges, colliders, reserved: [] };
  const F = { cast: false };
  const plane = (w, h, map, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const usTex = usFlagTexture(), coTex = coloradoFlagTexture();
  const flags = [];
  const flagPole = (x, z, h = 8, w = 3.0, tex = usTex) => {
    S.add(0.2, h, 0.2, 0xcfd6e0, x, h / 2, z); S.add(0.34, 0.34, 0.34, COL.gold, x, h + 0.1, z); solid(x, z, 0.5, 0.5, 99);
    flags.push(plane(w, w * 2 / 3, tex, x + w / 2 + 0.1, h - w / 3 - 0.2, z));
  };

  // ---- Cielo y luces (aire seco de montaña)
  scene.background = new THREE.Color(0x7fc4ff);
  scene.fog = new THREE.Fog(0xdcecf9, 170, 380);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9d49a, 1.25));
  const sun = new THREE.DirectionalLight(0xfff3d2, 2.0);
  sun.position.set(14, 24, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 90; sun.shadow.bias = -0.0006;
  scene.add(sun, sun.target);

  // ---- Suelo y calles
  S.add(560, 0.5, 560, 0x7fcf6a, 0, -0.24, 0, F);
  const pave = (w, d, x, z, col = COL.walk, y = 0.03) => S.add(w, 0.06, d, col, x, y, z, F);
  pave(8, 124, 0, 0, COL.road, 0.03); pave(124, 8, 0, 12, COL.road, 0.03);                         // avenida y calle cruzada
  for (let z = -58; z < 58; z += 4) S.add(0.25, 0.02, 2, 0xfff2a0, 0, 0.07, z, F);
  for (let x = -58; x < 58; x += 4) S.add(2, 0.02, 0.25, 0xfff2a0, x, 0.07, 12, F);
  pave(1.6, 124, -4.8, 0, COL.walk, 0.04); pave(1.6, 124, 4.8, 0, COL.walk, 0.04); pave(124, 1.6, 0, 7.2, COL.walk, 0.04); pave(124, 1.6, 0, 16.8, COL.walk, 0.04);
  pave(30, 22, 0, -41, 0xe8e2d2, 0.025);                                                           // frente al Capitolio
  pave(36, 8, -34, -8, 0xd8c9b8, 0.025); pave(40, 8, 34, -12, 0xd8c9b8, 0.025);                      // frentes de estadios
  pave(34, 8, 34, 33, 0xd8d8e0, 0.025);                                                            // frente de Ball Arena
  pave(32, 14, -30, 38, 0xe6d5b8, 0.025);                                                          // Union Station
  pave(14, 18, -52, 14, 0xd9b08a, 0.025);

  // ---- MONTAÑAS ROCOSAS (al oeste, con nieve) y colinas
  const peak = (cx, cz, base, h, seed) => {
    const r = rng(seed), n = 13;
    for (let k = 0; k < n; k++) {
      const f = k / n, w = base * (1 - f * 0.93), hh = h / n + 0.8;
      const col = f < 0.28 ? 0x2f6b4a : f < 0.5 ? 0x6c6f6a : f < 0.62 ? 0x8d8f96 : 0xf4f8fc;
      (f >= 0.62 ? G : S).add(w, hh, w * 0.85, col, cx + (r() - 0.5) * base * 0.05, f * h + hh / 2, cz + (r() - 0.5) * base * 0.05, F);
    }
  };
  [[-190, -150, 130, 92], [-170, -85, 150, 118], [-185, -10, 140, 104], [-165, 60, 160, 124], [-190, 130, 130, 96], [-150, -130, 110, 70], [-145, 15, 110, 78], [-150, 100, 120, 74],
   [-90, -170, 120, 60], [-40, -190, 130, 50], [30, -185, 150, 62], [-95, 175, 120, 58], [-20, 190, 130, 50], [70, 185, 150, 58], [150, -140, 130, 52], [175, 10, 150, 60], [150, 130, 130, 54]]
    .forEach(([x, z, b, h], i) => peak(x, z, b, h, 100 + i));
  for (let i = 0; i < 26; i++) { const a = -2.4 + rand() * 4.8, rad = 105 + rand() * 30, w = 22 + rand() * 24, h = 5 + rand() * 11; S.add(w, h, w * 0.8, rand() < 0.5 ? 0x6e9a4c : 0xb09a5a, -Math.cos(a) * rad, h / 2, Math.sin(a) * rad, F); }      // colinas
  [[-86, -30, 12, 20], [-90, 10, 14, 26], [-88, 46, 10, 18]].forEach(([x, z, w, h], i) => { S.add(w, h, w * 2.2, 0xb5532f, x, h / 2, z, { ry: 0.08, cast: false }); S.add(w * 0.7, h * 0.8, w * 1.6, 0xc9683f, x + 3, h * 0.45, z + 2, { rz: 0.05, cast: false }); });   // rocas rojas lejanas
  // rascacielos de Denver al fondo (noreste)
  for (let i = 0; i < 16; i++) { const x = 8 + rand() * 52, z = -92 - rand() * 18, w = 5 + rand() * 6, h = 18 + rand() * 40; const cl = [0x6aa3c8, 0x8fb6d0, 0x9aa7b5, 0x4f7da3][i % 4]; S.add(w, h, w, cl, x, h / 2, z, F); S.add(w * 0.6, 3, w * 0.6, 0x3f6180, x, h + 1.5, z, F); }

  // ---- PLAZA DE DENVER (inicio): cartel de bienvenida y banderas
  const arch = (z) => { S.add(1.0, 9, 1.0, COL.navy, -7.4, 4.5, z); S.add(1.0, 9, 1.0, COL.navy, 7.4, 4.5, z); solid(-7.4, z, 1.2, 1.2, 99); solid(7.4, z, 1.2, 1.2, 99); S.add(16.4, 0.6, 1.0, COL.orange, 0, 9.3, z); plane(14, 4.3, signTexture('BIENVENIDOS A DENVER', '#0b2a5c', '#ffd23f', 'Mile High City · Colorado'), 0, 7.2, z - 0.55, Math.PI); plane(14, 4.3, signTexture('¡VUELVE PRONTO!', '#0b2a5c', '#ffd23f', 'Come back soon'), 0, 7.2, z + 0.55, 0); };
  arch(20);
  flagPole(-9, 9, 8, 3.2, usTex); flagPole(9, 9, 8, 3.2, coTex);

  // ---- EL CAPITOLIO DE COLORADO (domo dorado) y el escalón de la milla
  const CP = { x: 0, z: -46 };
  S.add(28, 10, 12, COL.stone, CP.x, 5, CP.z); S.add(29, 0.8, 13, 0xcfc6b0, CP.x, 10.4, CP.z); solid(CP.x, CP.z, 28, 12, 99);
  for (let i = 0; i < 8; i++) { S.add(1.1, 8.5, 1.1, 0xf6f1e4, CP.x - 7.7 + i * 2.2, 4.8, CP.z + 6.6); solid(CP.x - 7.7 + i * 2.2, CP.z + 6.6, 1.3, 1.3, 99); }
  S.add(19, 0.8, 1.8, 0xf6f1e4, CP.x, 9.4, CP.z + 6.6); S.add(10, 1.0, 1.4, 0xece6d8, CP.x, 10.3, CP.z + 6.8);
  for (let k = 0; k < 6; k++) S.add(21 - k * 0.6, (k + 1) * 0.5, 1.5, 0xf4efe3, CP.x, (k + 1) * 0.25, CP.z + 13 - k * 1.1); solid(CP.x, CP.z + 10.2, 21, 6.4, 99);
  S.add(9, 0.4, 9, 0xf0e9d8, CP.x, 11.2, CP.z); S.add(7.6, 4, 7.6, 0xf6f1e4, CP.x, 13.2, CP.z);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; S.add(0.55, 3.6, 0.55, 0xffffff, CP.x + Math.cos(a) * 3.3, 13.2, CP.z + Math.sin(a) * 3.3); }
  [[7.2, 1.1, 0xffc928], [6.2, 1.1, 0xffd23f], [5.0, 1.1, 0xffc928], [3.8, 1.1, 0xffd23f], [2.6, 1.1, 0xffc928]].forEach(([w, h, c], k) => S.add(w, h, w, c, CP.x, 15.7 + k * 1.1, CP.z));    // domo dorado
  S.add(1.2, 2.2, 1.2, 0xffd23f, CP.x, 21.4, CP.z); S.add(0.25, 2.2, 0.25, 0xffc928, CP.x, 23.5, CP.z);
  [-1, 1].forEach((s) => { S.add(3.4, 3.4, 3.4, COL.stone, CP.x + s * 15.6, 1.7, CP.z); S.add(3.4, 3.0, 3.4, 0xcfc6b0, CP.x + s * 15.6, 4.9, CP.z + 0.001); solid(CP.x + s * 15.6, CP.z, 3.4, 3.4, 99); });
  plane(13, 2.6, signTexture('Capitolio de Colorado', '#f6f1e4', '#7a5a14', 'Denver · Mile High City'), CP.x, 8.2, CP.z + 7.4, 0);
  flagPole(CP.x - 12, CP.z + 8, 10, 3.6, usTex); flagPole(CP.x + 10, CP.z + 8, 10, 3.6, coTex);
  // el escalón 13: «5.280 pies, una milla de altura»
  const MS = { x: 0, z: CP.z + 15.2 };
  S.add(7, 0.16, 3.2, COL.gold, MS.x, 0.1, MS.z, F); S.add(6.2, 0.18, 2.4, 0xfff2b0, MS.x, 0.12, MS.z, F);
  plane(5.6, 1.9, signTexture('1 MILLA · 5.280 pies', '#0b2a5c', '#ffd23f', 'Mile High City'), MS.x, 1.2, MS.z - 1.7, 0);
  S.add(0.2, 1.0, 0.2, 0x5a4636, MS.x - 2.7, 0.55, MS.z - 1.7); S.add(0.2, 1.0, 0.2, 0x5a4636, MS.x + 2.7, 0.55, MS.z - 1.7);

  // ---- COORS FIELD (béisbol) · Rockies, morado y ladrillo
  const CF = { x: -34, z: -28 }, HOME = { x: -34, z: -17.5 };
  S.add(31.6, 0.05, 25, 0x3fae4a, CF.x, 0.04, -25, F);
  for (let k = 0; k < 7; k++) S.add(31.6 / 7, 0.05, 25, k % 2 ? 0x4cc058 : 0x3fae4a, CF.x - 15.8 + (k + 0.5) * (31.6 / 7), 0.05, -25, F);
  S.add(11.6, 0.05, 11.6, 0xc98a52, -34, 0.07, -24.4, { ry: Math.PI / 4, cast: false }); S.add(8.2, 0.05, 8.2, 0x4cc058, -34, 0.08, -24.4, { ry: Math.PI / 4, cast: false });
  S.add(3.6, 0.05, 3.6, 0xc98a52, HOME.x, 0.09, HOME.z, F); S.add(3, 0.05, 3, 0xc98a52, -34, 0.09, -24.4, F);
  [[-27.1, -24.4], [-40.9, -24.4], [-34, -31.3]].forEach(([x, z]) => S.add(0.9, 0.12, 0.9, 0xffffff, x, 0.14, z, { ry: Math.PI / 4, cast: false }));
  S.add(0.8, 0.1, 0.8, 0xffffff, HOME.x, 0.14, HOME.z, F); S.add(0.6, 0.12, 0.2, 0xffffff, -34, 0.15, -24.4, F);
  S.add(0.2, 0.05, 24, 0xffffff, -34 + 8.2, 0.09, -17.5 - 8.2, { ry: 3 * Math.PI / 4, cast: false }); S.add(0.2, 0.05, 24, 0xffffff, -34 - 8.2, 0.09, -17.5 - 8.2, { ry: -3 * Math.PI / 4, cast: false });
  // muros de ladrillo, con puerta al sur
  const wallBlock = (cx, cz, w, d, h, col, band) => { S.add(w, h, d, col, cx, h / 2, cz); S.add(w + 0.2, 0.6, d + 0.2, band, cx, h + 0.1, cz); solid(cx, cz, w, d, 99); };
  wallBlock(CF.x, -44, 32.8, 1.2, 8, COL.brick, COL.purple); wallBlock(-50, -28, 1.2, 33, 8, COL.brick, COL.purple); wallBlock(-18, -28, 1.2, 33, 8, COL.brick, COL.purple);
  wallBlock(-44.2, -12, 11.6, 1.2, 8, COL.brick, COL.purple); wallBlock(-23.8, -12, 11.6, 1.2, 8, COL.brick, COL.purple);
  for (let i = 0; i < 5; i++) { S.add(1.6, 3.2, 0.2, COL.brickDk, -48 + i * 2.3, 3.4, -11.3 + 0.0); S.add(1.6, 3.2, 0.2, COL.brickDk, -28.6 + i * 2.3, 3.4, -11.3); }
  S.add(8.8, 1.4, 1.2, COL.purple, -34, 8.7, -12); plane(8.4, 1.4, signTexture('COORS FIELD', '#59309a', '#ffffff', 'Colorado Rockies'), -34, 8.7, -11.3, 0);
  // gradas moradas (norte, oeste y este) y muro verde del jardín
  for (let k = 0; k < 4; k++) { S.add(30, 0.8 + k * 0.9, 1.3, k % 2 ? COL.purpleLt : COL.purple, CF.x, (0.8 + k * 0.9) / 2, -38.4 - k * 1.3); }
  solid(CF.x, -40.5, 30, 5.2, 99); S.add(30, 2.4, 0.5, 0x1f5a3a, CF.x, 1.2, -37.4);
  [-1, 1].forEach((s) => { for (let k = 0; k < 3; k++) S.add(1.3, 0.8 + k * 0.9, 24, k % 2 ? COL.purpleLt : COL.purple, CF.x + s * (14.2 + k * 1.3 - 0.2), (0.8 + k * 0.9) / 2, -26); solid(CF.x + s * 16.4, -26, 4.2, 24, 99); });
  plane(10, 3.9, scoreTexture(), CF.x, 10.6, -43.3, 0);
  [[-49, -43], [-19, -43], [-49, -13], [-19, -13]].forEach(([x, z]) => { S.add(0.5, 15, 0.5, 0x888d99, x, 7.5, z); S.add(3.2, 1.6, 0.8, 0xfff2a0, x, 15.4, z, F); solid(x, z, 0.8, 0.8, 99); });
  [-1, 1].forEach((s) => { S.add(4.4, 0.2, 1.8, COL.purple, CF.x + s * 8, 1.7, -16.4); S.add(0.2, 1.7, 1.8, 0x333, CF.x + s * 6, 0.85, -16.4); S.add(0.2, 1.7, 1.8, 0x333, CF.x + s * 10, 0.85, -16.4); S.add(4, 0.5, 1.2, 0xd8c9b8, CF.x + s * 8, 0.4, -16.4); });
  flagPole(-52, -9, 9, 3, usTex);
  const batter = buildPerson({ hair: 0x2a1c14, hairStyle: 'corto', shirt: 0xffffff, bottom: 0xcfcfd8, skin: 0xe0a47a, accessory: 'gorra', accColor: COL.purple });
  batter.group.position.set(-38.5, 0, -19); batter.group.rotation.y = -0.6; scene.add(batter.group); solid(-38.5, -19, 0.8, 0.8, 99);
  const bat = block(0.14, 1.6, 0.14, 0xd9a066, -37.6, 1.2, -18.2, false); bat.rotation.z = -0.5; scene.add(bat);
  const pitcher = buildPerson({ hair: 0x5a3320, hairStyle: 'corto', shirt: 0xffffff, bottom: 0xcfcfd8, skin: 0xd99a6c, accessory: 'gorra', accColor: COL.purple });
  pitcher.group.position.set(-34, 0.28, -24.4); pitcher.group.rotation.y = 0; scene.add(pitcher.group); solid(-34, -24.4, 0.8, 0.8, 99);
  const bspot = { x: HOME.x, z: HOME.z + 1.2 };

  // ---- ESTADIO DE LOS BRONCOS (fútbol americano) · naranja y azul marino
  const EF = { x: 34, z: -30 }, EA = 16, EB = 13, EN = 44;
  const gapS = (th) => Math.abs(Math.atan2(Math.sin(th - Math.PI / 2), Math.cos(th - Math.PI / 2))) < 0.2;   // puerta al sur
  for (let i = 0; i < EN; i++) {
    const th = (i / EN) * Math.PI * 2, tx = -EA * Math.sin(th), tz = EB * Math.cos(th), ry = -Math.atan2(tz, tx), gap = gapS(th);
    const x = EF.x + EA * Math.cos(th), z = EF.z + EB * Math.sin(th);
    if (!gap) { S.add(2.5, 8, 1.4, COL.navy, x, 4, z, { ry }); S.add(2.6, 0.9, 1.5, COL.orange, x, 7.9, z, { ry }); S.add(2.6, 0.5, 1.5, COL.orange, x, 1.4, z, { ry }); solid(x, z, 2.6, 2.6, 99); }
    const x1 = EF.x + (EA - 1.5) * Math.cos(th), z1 = EF.z + (EB - 1.5) * Math.sin(th);
    if (!gap) { S.add(2.4, 3.4, 1.3, i % 2 ? COL.orange : 0xe85a10, x1, 1.7, z1, { ry }); solid(x1, z1, 2.4, 2.4, 3.4, { ch: 0 }); }
    const x2 = EF.x + (EA - 2.9) * Math.cos(th), z2 = EF.z + (EB - 2.9) * Math.sin(th);
    if (!gap) { S.add(2.3, 1.8, 1.2, i % 2 ? 0x1a4a94 : COL.navy, x2, 0.9, z2, { ry }); solid(x2, z2, 2.3, 2.3, 1.8, { ch: 0 }); }
  }
  S.add(22, 0.05, 9.4, 0x2fa84a, EF.x, 0.05, EF.z, F);
  for (let k = 0; k < 10; k++) S.add(2, 0.05, 9.4, k % 2 ? 0x37b852 : 0x2fa84a, 25 + k * 2 + 0, 0.06, EF.z, F);
  S.add(2.5, 0.06, 9.4, COL.orange, 25.2, 0.08, EF.z, F); S.add(2.5, 0.06, 9.4, COL.navy, 42.8, 0.08, EF.z, F);
  for (let k = 0; k < 11; k++) S.add(0.12, 0.07, 9.4, 0xffffff, 26.5 + k * 1.5, 0.09, EF.z, F);
  [-4.6, 4.6].forEach((dz) => S.add(20, 0.07, 0.12, 0xffffff, EF.x, 0.09, EF.z + dz, F));
  const post = (x) => { S.add(0.2, 3, 0.2, 0xffd23f, x, 1.5, EF.z); S.add(0.2, 0.2, 3.4, 0xffd23f, x, 3.0, EF.z); [-1.7, 1.7].forEach((dz) => S.add(0.15, 3.6, 0.15, 0xffd23f, x, 4.9, EF.z + dz)); solid(x, EF.z, 0.5, 0.5, 99); };
  post(24); post(44);
  plane(12, 2.4, signTexture('EMPOWER FIELD', '#0b2a5c', '#ff7a1a', 'at Mile High · Denver Broncos'), EF.x, 5.2, EF.z + EB + 0.9, 0);
  S.add(5, 0.5, 4, COL.navy, 24, 0.25, -13); S.add(3, 0.5, 2.6, 0x1a4a94, 24, 0.75, -13); const horse = makeHorse(); horse.position.set(24, 1.0, -13); horse.rotation.y = 0.5; horse.scale.setScalar(0.8); scene.add(horse); solid(24, -13, 5, 4, 99);
  [[17, -46], [51, -46], [17, -15], [51, -15]].forEach(([x, z]) => { S.add(0.5, 14, 0.5, 0x888d99, x, 7, z); S.add(3.2, 1.6, 0.8, 0xfff2a0, x, 14.4, z, F); solid(x, z, 0.8, 0.8, 99); });
  flagPole(48, -12, 9, 3.2, coTex);
  const pspot = { x: 34, z: EF.z };

  // ---- BALL ARENA (hockey de los Avalanche y baloncesto de los Nuggets)
  const BA = { x0: 18, x1: 50, z0: 0, z1: 28 };
  const wallB = (cx, cz, w, d) => { S.add(w, 12, d, 0x8a96ab, cx, 6, cz); S.add(w + 0.1, 1.2, d + 0.1, COL.burg, cx, 10.2, cz); S.add(w + 0.1, 0.5, d + 0.1, COL.gold, cx, 9.4, cz); S.add(w + 0.1, 1.0, d + 0.1, COL.navy, cx, 11.4, cz); solid(cx, cz, w, d, 99); };
  wallB(34, 0, 32.6, 1.2); wallB(18, 14, 1.2, 28); wallB(50, 14, 1.2, 28); wallB(24, 28, 12.4, 1.2); wallB(44, 28, 12.4, 1.2);
  S.add(32, 0.04, 27, 0xb9bfcc, 34, 0.04, 14, F);
  plane(12, 2.4, signTexture('BALL ARENA', '#0b2a5c', '#ffffff', 'Avalanche · Nuggets'), 34, 9, 28.7, 0);
  // pista de hielo
  S.add(26, 0.05, 9, 0xe3f6ff, 34, 0.06, 7.5, F); S.add(0.2, 0.06, 9, 0xd62839, 34, 0.09, 7.5, F); [-6, 6].forEach((dx) => S.add(0.2, 0.06, 9, 0x1b64d6, 34 + dx, 0.09, 7.5, F));
  S.add(3.2, 0.06, 3.2, 0x1b64d6, 34, 0.09, 7.5, { ry: Math.PI / 4, cast: false });
  [[34, 3], [21, 7.5], [47, 7.5]].forEach(([x, z], i) => { const vert = i > 0; S.add(vert ? 0.3 : 26, 1.1, vert ? 9.2 : 0.3, 0xffffff, x, 0.55, z); S.add(vert ? 0.34 : 26, 0.18, vert ? 9.4 : 0.34, COL.burg, x, 1.15, z); solid(x, z, vert ? 0.4 : 26, vert ? 9.2 : 0.4, 1.2, { ch: 0 }); });
  [[22.6, 1], [45.4, -1]].forEach(([x, s]) => { S.add(0.2, 1.4, 2.0, 0xd62839, x, 0.7, 7.5); S.add(0.6, 1.2, 1.8, 0xf2f2f2, x - s * 0.3, 0.6, 7.5, F); });
  for (let k = 0; k < 3; k++) S.add(32, 0.8 + k * 0.7, 0.9, k % 2 ? COL.navy : COL.burg, 34, (0.8 + k * 0.7) / 2, 1.9 - k * 0.0 - 0.1 + k * 0.0);
  S.add(31, 2.6, 1.6, 0x2c3350, 34, 1.3, 1.2); solid(34, 1.2, 31, 1.6, 99);
  // cancha de baloncesto
  S.add(20, 0.05, 10, 0xd9a05b, 34, 0.06, 20.5, F); for (let k = 0; k < 10; k++) S.add(2, 0.055, 10, k % 2 ? 0xdfab68 : 0xd49955, 25 + k * 2, 0.065, 20.5, F);
  S.add(0.15, 0.07, 10, 0xffffff, 34, 0.09, 20.5, F); S.add(20, 0.07, 0.15, 0xffffff, 34, 0.09, 15.6, F); S.add(20, 0.07, 0.15, 0xffffff, 34, 0.09, 25.4, F);
  [[26.6, 1], [41.4, -1]].forEach(([x]) => S.add(5, 0.075, 3.6, 0x12326b, x, 0.08, 20.5, F));
  S.add(2.4, 0.075, 2.4, COL.gold, 34, 0.085, 20.5, { ry: Math.PI / 4, cast: false });
  const rimTorus = (x) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 6, 14), new THREE.MeshLambertMaterial({ color: 0xff7a1a })); m.rotation.x = Math.PI / 2; m.position.set(x, 3.05, 20.5); scene.add(m); };
  [[24.2, 1], [43.8, -1]].forEach(([x, s]) => { S.add(0.3, 4.2, 0.3, 0x333, x - s * 1.6, 2.1, 20.5); S.add(1.6, 0.3, 0.3, 0x333, x - s * 0.9, 4.2, 20.5); S.add(0.12, 1.8, 2.6, 0xe7f6ff, x - s * 0.1, 3.7, 20.5); rimTorus(x + s * 0.55); solid(x - s * 1.6, 20.5, 0.5, 0.5, 99); });
  // pancartas de campeones y de cada equipo
  plane(7, 2.6, signTexture('NUGGETS', '#0b2a5c', '#ffc72c', 'Campeones de la NBA 2023'), 40, 7.3, 0.72, 0);
  plane(7, 2.6, signTexture('AVALANCHE', '#6f1d3a', '#a9c9ff', 'Copa Stanley 1996·2001·2022'), 28, 7.3, 0.72, 0);
  plane(7, 2.6, signTexture('NUGGETS', '#0b2a5c', '#ffc72c', 'Pepitas de oro de Colorado'), 18.7, 7.3, 18, Math.PI / 2);
  plane(7, 2.6, signTexture('AVALANCHE', '#6f1d3a', '#a9c9ff', 'Su mascota: Bernie, un San Bernardo'), 49.3, 7.3, 18, -Math.PI / 2);
  [[20, 22, COL.navy], [48, 25, COL.burg], [22, 26, COL.gold], [46, 16.5, 0x2d9cff]].forEach(([x, z, c], i) => { const f = buildPerson({ hair: [0x2a1c14, 0x5a3320, 0xd9a441, 0x1c1410][i], hairStyle: ['corto', 'suelto', 'cola', 'corto'][i], shirt: c, bottom: 0x333a4a, skin: [0xf2b38a, 0xd99a6c, 0xffe0c4, 0xb9774a][i] }); f.group.position.set(x, 0, z); f.group.rotation.y = i * 1.3; scene.add(f.group); solid(x, z, 0.8, 0.8, 99); });
  const puckSpot = { x: 34, z: 10.4 }, shotSpot = { x: 34, z: 20.5 };

  // ---- GRAN OSO AZUL y centro de convenciones
  S.add(30, 16, 12, 0x7fa4c4, 0, 8, 40); [3, 7, 11, 15].forEach((y) => S.add(30.2, 0.5, 12.2, 0x5d82a3, 0, y, 40)); for (let i = 0; i < 6; i++) S.add(0.4, 16, 12.2, 0x5d82a3, -12.5 + i * 5, 8, 40.01); solid(0, 40, 30, 12, 99);
  const BB = { x: 0, z: 31.4 }, BLUE = 0x1f5fd0;
  [-1, 1].forEach((s) => { S.add(2.3, 3.2, 2.6, BLUE, s * 1.5, 1.6, BB.z); solid(s * 1.5, BB.z, 2.3, 2.6, 99); S.add(1.5, 1.6, 3.6, BLUE, s * 3.3, 8.2, BB.z + 1.6); S.add(1.2, 1.2, 1.2, 0x6aa3ff, s * 3.3, 8.2, BB.z + 3.6); });
  S.add(5.6, 7.4, 4.2, BLUE, 0, 6.6, BB.z); S.add(3.8, 3.4, 3.4, BLUE, 0, 11.6, BB.z + 0.4); S.add(1.3, 1.2, 1.0, 0x6aa3ff, 0, 11.2, BB.z + 2.3); [-1, 1].forEach((s) => S.add(1.2, 1.2, 0.8, BLUE, s * 1.7, 13.7, BB.z + 0.2));
  plane(8, 2.2, signTexture('I SEE WHAT YOU MEAN', '#1f5fd0', '#ffffff', 'El Gran Oso Azul de Denver'), 0, 1.4, 27.5, Math.PI);
  const bear = { x: 0, z: 25.4 };

  // ---- ESTACIÓN UNION y tren
  const US = { x: -30, z: 38 };
  S.add(26, 9, 8, 0xe6d5b8, US.x, 4.5, US.z); S.add(26.4, 0.8, 8.4, 0xb84a3a, US.x, 9.4, US.z); solid(US.x, US.z, 26, 8, 99);
  S.add(5, 6, 5, 0xe6d5b8, US.x, 12, US.z); S.add(5.4, 0.8, 5.4, 0xb84a3a, US.x, 15.4, US.z); S.add(3, 3, 3, 0xe6d5b8, US.x, 17.4, US.z); S.add(3.4, 0.7, 3.4, 0xb84a3a, US.x, 19.2, US.z);
  for (let i = 0; i < 8; i++) { S.add(1.6, 4.6, 0.3, 0x3d5a80, US.x - 10.5 + i * 3, 3.4, US.z - 4.1); }
  plane(11, 2.2, signTexture('UNION STATION', '#162447', '#f08a3c', 'Estación de trenes · Denver'), US.x, 11, US.z - 4.2, Math.PI); plane(6, 1.6, signTexture('TRAVEL BY TRAIN', '#162447', '#ffd23f'), US.x, 6.6, US.z - 4.2, Math.PI);
  S.add(32, 0.3, 4, 0x9a9a9a, US.x, 0.15, 48, F); [-1, 1].forEach((s) => S.add(32, 0.12, 0.18, 0x555a66, US.x, 0.36, 48 + s * 0.8, F));
  const train = new THREE.Group();
  train.add(block(2.6, 2.4, 5, COL.burg, 0, 1.7, 0)); train.add(block(2.0, 1.0, 1.6, 0x222a35, 0, 3.2, -0.6)); train.add(block(0.8, 0.8, 0.2, 0xfff2a0, 0, 1.9, 2.55, false));
  for (let k = 1; k <= 3; k++) { train.add(block(2.5, 2.2, 5.4, 0xd5dbe4, 0, 1.6, -k * 6)); train.add(block(2.6, 0.5, 5.4, COL.burg, 0, 2.1, -k * 6, false)); for (let w = 0; w < 4; w++) train.add(block(0.1, 0.7, 0.9, 0x6aa3c8, 1.28, 2.0, -k * 6 - 2 + w * 1.3, false)); }
  train.position.set(US.x - 30, 0, 48); train.rotation.y = Math.PI / 2; scene.add(train);

  // ---- RED ROCKS (anfiteatro entre rocas rojas)
  const reds = [0xb85c38, 0xc97043, 0xa8482a, 0xd9855a];
  const rock = (cx, cz, w, d, h, seed) => { const r = rng(seed); for (let k = 0; k < 6; k++) { const f = k / 6, ww = w * (1 - f * 0.42), dd = d * (1 - f * 0.35), hh = h / 6 + 0.4; S.add(ww, hh, dd, reds[k % 4], cx + (r() - 0.5) * 1.4, f * h + hh / 2, cz + (r() - 0.5) * 1.4, { rz: (r() - 0.5) * 0.06 }); } solid(cx, cz, w * 0.9, d * 0.9, 99); };
  rock(-51, 2, 12, 9, 17, 301); rock(-51, 26, 12, 9, 22, 302);
  for (let k = 0; k < 9; k++) { S.add(1.1, 0.7 * (k + 1), 16, k % 2 ? 0xb85c38 : 0xc97043, -46.8 - k * 1.1, (0.7 * (k + 1)) / 2, 14); }
  solid(-51.5, 14, 11, 16, 99);
  S.add(7, 0.12, 9, 0x5a4636, -41.5, 0.09, 14, F); S.add(0.4, 3.6, 9.4, 0x2a2430, -45.2, 1.8, 14); S.add(7.4, 0.4, 0.4, 0x2a2430, -41.5, 3.8, 9.5); S.add(7.4, 0.4, 0.4, 0x2a2430, -41.5, 3.8, 18.5);
  S.add(1.0, 1.0, 1.0, 0xd62839, -43.8, 0.55, 14); S.add(0.8, 0.5, 0.8, 0xf4f1e8, -43.6, 1.4, 13.2); S.add(0.8, 0.5, 0.8, 0xf4f1e8, -43.6, 1.4, 14.8); [-1, 1].forEach((s) => { S.add(1.8, 0.1, 0.1, COL.gold, -43.3, 2.0, 14 + s * 1.6, { cast: false }); });
  [[-44.4, 10.6], [-44.4, 17.4]].forEach(([x, z]) => S.add(1.2, 1.5, 1.0, 0x222222, x, 0.8, z)); [[-39.5, 9.2], [-39.5, 18.8]].forEach(([x, z]) => S.add(1.0, 3.2, 1.0, 0x222222, x, 1.6, z));
  for (let i = 0; i < 9; i++) G.add(0.35, 0.35, 0.35, [0xff4fa3, 0xffd23f, 0x2d9cff, 0xff7a1a][i % 4], -45.2, 7.5 - Math.abs(i - 4) * 0.35, 5.6 + i * 1.8);
  plane(7.4, 2.3, signTexture('RED ROCKS', '#7a2b16', '#ffe9c8', 'Anfiteatro · Colorado'), -38.4, 4.7, 26, Math.PI / 2);
  S.add(0.25, 4.4, 0.25, 0x5a4636, -38.4, 2.2, 22.6); S.add(0.25, 4.4, 0.25, 0x5a4636, -38.4, 2.2, 29.4);
  const band = [];
  [[-41, 11.6, 0xe0242c, 'banjo'], [-41.6, 14, 0x2d9cff, 'guitar'], [-41, 16.4, 0x00a86b, 'bass']].forEach(([x, z, c, k], i) => {
    const m = buildPerson({ hair: [0x2a1c14, 0xb5451b, 0x5a3320][i], hairStyle: ['corto', 'largo', 'cola'][i], shirt: c, bottom: 0x333a4a, skin: [0xe0a47a, 0xf2b38a, 0xb9774a][i], accessory: i === 0 ? 'sombrero' : i === 2 ? 'gorra' : 'none', accColor: 0xd9b27c });
    m.group.position.set(x, 0.1, z); m.group.rotation.y = Math.PI / 2; scene.add(m.group); band.push(m); solid(x, z, 0.8, 0.8, 99);
    const body = k === 'bass' ? block(0.3, 1.9, 0.4, 0x7a4a2a, x + 0.55, 1.0, z, false) : block(0.4, 0.9, 0.9, k === 'banjo' ? 0xe8d8b0 : 0xb07a2a, x + 0.55, 1.2, z, false); scene.add(body);
  });
  const rrSpot = { x: -37.5, z: 14 };

  // ---- MIRADOR DE LAS ROCOSAS con alces y árboles de otoño
  const LK = { x: -48, z: 44 };
  S.add(10, 0.5, 6, 0xb08a5a, LK.x, 0.25, LK.z); [-1, 1].forEach((s) => { S.add(10, 0.15, 0.15, 0x7a3f1a, LK.x, 1.2, LK.z + s * 2.9); for (let i = 0; i < 6; i++) S.add(0.15, 1.0, 0.15, 0x7a3f1a, LK.x - 4.5 + i * 1.8, 0.9, LK.z + s * 2.9); });
  S.add(0.3, 1.5, 0.3, 0x333333, LK.x - 2, 1.2, LK.z); S.add(0.45, 0.45, 1.4, 0x2d9cff, LK.x - 2, 2.1, LK.z - 0.4, { ry: Math.PI / 2 + 0.2 }); solid(LK.x, LK.z + 3, 10, 0.4, 99);
  plane(6.4, 2.0, signTexture('Montañas Rocosas', '#2e5d44', '#ffffff', 'Rocky Mountains'), LK.x + 3, 2.8, LK.z + 3.4, 0);
  const mirador = { x: LK.x + 1, z: LK.z - 0.6 };
  const elks = [];
  [[-40, 49, 0.3], [-34, 54, -0.5], [-45, 55, 0.9]].forEach(([x, z, ry], i) => { const e = makeElk(); e.g.position.set(x, 0, z); e.g.rotation.y = ry; scene.add(e.g); elks.push({ ...e, ph: i * 1.9 }); solid(x, z, 1.8, 3.4, 99); });
  const elkSpot = { x: -37, z: 51 };
  const aspen = (x, z, s = 1) => { S.add(0.45 * s, 5 * s, 0.45 * s, 0xf3efe2, x, 2.5 * s, z); S.add(0.47 * s, 0.4 * s, 0.47 * s, 0x2a2a2a, x, 1.6 * s, z, F); S.add(3.2 * s, 2.4 * s, 3.2 * s, 0xf0c23a, x, 5.8 * s, z); S.add(2.2 * s, 1.6 * s, 2.2 * s, 0xffd95a, x, 7.4 * s, z); solid(x, z, 0.8 * s, 0.8 * s, 99); };
  const pine = (x, z, s = 1) => { S.add(0.6 * s, 2 * s, 0.6 * s, 0x6b4a2a, x, s, z); S.add(3.8 * s, 1.5 * s, 3.8 * s, 0x1f5a3a, x, 2.6 * s, z); S.add(3.0 * s, 1.5 * s, 3.0 * s, 0x246b43, x, 4 * s, z); S.add(2.0 * s, 1.5 * s, 2.0 * s, 0x2b7a4d, x, 5.4 * s, z); S.add(1.0 * s, 1.2 * s, 1.0 * s, 0x2b7a4d, x, 6.6 * s, z); solid(x, z, 0.9 * s, 0.9 * s, 99); };
  [[-56, 40], [-54, 52], [-50, 56], [-42, 40], [-36, 38], [-30, 44], [-30, 56], [-54, 46], [-52, 38]].forEach(([x, z], i) => (i % 2 ? pine(x, z, 1.1 + (i % 3) * 0.15) : aspen(x, z, 1 + (i % 3) * 0.15)));

  // ---- Vegetación y detalles por la ciudad
  ctx.reserved.push({ minX: -16, maxX: 16, minZ: -56, maxZ: -28 }, { minX: -52, maxX: -16, minZ: -46, maxZ: -10 }, { minX: 16, maxX: 52, minZ: -46, maxZ: -14 }, { minX: 16, maxX: 52, minZ: -2, maxZ: 32 }, { minX: -16, maxX: 16, minZ: 18, maxZ: 48 },
    { minX: -46, maxX: -14, minZ: 28, maxZ: 52 }, { minX: -58, maxX: -34, minZ: -4, maxZ: 32 }, { minX: -58, maxX: -28, minZ: 36, maxZ: 58 }, { minX: -6, maxX: 6, minZ: -58, maxZ: 58 }, { minX: -58, maxX: 58, minZ: 6, maxZ: 18 });
  const free = (x, z, m = 2) => !ctx.reserved.some((r) => x > r.minX - m && x < r.maxX + m && z > r.minZ - m && z < r.maxZ + m);
  for (let i = 0, k = 0; i < 1200 && k < 34; i++) { const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116; if (!free(x, z)) continue; k++; if (k % 2) pine(x, z, 0.9 + rand() * 0.5); else aspen(x, z, 0.9 + rand() * 0.4); }
  for (let i = 0, k = 0; i < 900 && k < 60; i++) { const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116; if (free(x, z, 0.5)) { Z.flower(ctx, x, z); k++; } }
  [[-8, 3], [8, 3], [-8, -22], [8, -22], [-8, 24], [8, 24], [-20, 20], [20, 20], [-24, 6], [24, 6]].forEach(([x, z]) => Z.lamp(ctx, x, z));
  [[-7.5, 10, 0], [7.5, 10, 0], [-7.5, 14, Math.PI], [7.5, 14, Math.PI], [-12, -6, 0], [12, -6, 0]].forEach(([x, z, r]) => Z.bench(ctx, x, z, r, 0xff7a1a));

  // ---- Banda de bluegrass y letreros de los equipos en la plaza
  interact.push({ id: 'banda', x: -39.5, z: 14, r: 4.6, label: 'Escuchar a la banda de bluegrass', run: () => { sfx.redoble(); giveSticker(activeProfile(), 'banda'); showMsg('🪕 ¡Banjo, guitarra y bajo: así suena el bluegrass de Colorado!', 3400); } });
  interact.push({ id: 'oso', x: bear.x, z: bear.z, r: 4.2, label: 'Leer el cartel del oso azul', run: () => { sfx.pop(); giveSticker(activeProfile(), 'oso_azul'); showMsg('🐻 «I see what you mean»: el oso azul de 12 metros espía por la ventana del centro de convenciones.', 4200); } });
  interact.push({ id: 'tren', x: -30, z: 44.6, r: 5.2, label: 'Mirar pasar el tren', run: () => { sfx.boing(); giveSticker(activeProfile(), 'tren'); showMsg('🚂 ¡Chu-chu! Union Station es la estación de trenes de Denver.', 3400); } });
  interact.push({ id: 'alces', x: elkSpot.x, z: elkSpot.z, r: 5.4, label: 'Mirar a los alces 🦌', run: async () => { sfx.pop(); giveSticker(activeProfile(), 'alce'); showMsg('🦌 ¡Alces! Los machos tienen cuernos enormes que se les caen cada año.', 3800); if (api.hooks.alces) await api.hooks.alces(); } });
  interact.push({ id: 'mirar_rocosas', x: mirador.x, z: mirador.z, r: 3.2, label: 'Mirar las Rocosas con el telescopio', run: async () => { sfx.pop(); giveSticker(activeProfile(), 'vista_rocosas'); showMsg('🏔️ Las Montañas Rocosas llegan desde Canadá hasta Nuevo México.', 3800); if (api.hooks.rocosas) await api.hooks.rocosas(); } });

  // ---- Radio de bluegrass junto a la plaza
  const radio = { x: 7.5, z: 7.8 };
  const rg = new THREE.Group(); rg.position.set(radio.x, 0, radio.z); scene.add(rg);
  rg.add(block(1.5, 1.0, 0.8, COL.orange, 0, 0.8, 0)); rg.add(block(1.7, 0.3, 1.0, COL.navy, 0, 0.15, 0)); rg.add(block(0.5, 0.5, 0.1, 0xffffff, -0.4, 0.8, 0.42, false)); rg.add(block(0.5, 0.5, 0.1, 0xffffff, 0.4, 0.8, 0.42, false)); rg.add(block(0.3, 0.3, 0.1, COL.gold, 0, 1.15, 0.42, false));
  rg.userData.note = block(0.3, 0.3, 0.1, 0xff4fa3, 0, 2.0, 0, false); rg.add(rg.userData.note); solid(radio.x, radio.z, 1.8, 1.1, 1.3);
  interact.push({ id: 'radio', x: radio.x, z: radio.z, r: 2.2, label: 'la radio' });

  S.build(scene); G.build(scene);

  const heightAt = () => 0;
  const paintMinimap = (b, W, k, off) => {
    const R = (x0, z0, x1, z1, c) => { b.fillStyle = c; b.fillRect((x0 + off) * k, (z0 + off) * k, (x1 - x0) * k, (z1 - z0) * k); };
    R(-4, -58, 4, 58, '#55585e'); R(-58, 8, 58, 16, '#55585e'); R(-50, -44, -18, -12, '#8fd07a'); R(18, -43, 50, -17, '#2fa84a'); R(18, 0, 50, 28, '#b9bfcc'); R(-57, 6, -45, 22, '#c0562f'); R(-44, 9, -38, 19, '#5a4636'); R(-14, -52, 14, -40, '#ece6d8'); R(-15, 34, 15, 46, '#7fa4c4');
  };

  const porch = { minX: 1e6, maxX: 1e6 + 1, minZ: 1e6, maxZ: 1e6 + 1 };
  let t = 0, trainDir = 1;
  function update(dt) {
    t += dt;
    for (const a of anims) a(dt, t);
    flags.forEach((f, i) => { f.rotation.y = Math.sin(t * 3 + i) * 0.12; });
    elks.forEach((e) => { e.head.rotation.x = Math.max(0, Math.sin(t * 0.7 + e.ph)) * 0.5; });
    band.forEach((m) => m.animate(dt, 0, false));
    batter.animate(dt, 0, false); pitcher.animate(dt, 0, false);
    train.position.x += trainDir * dt * 6; if (train.position.x > US.x + 40) { trainDir = -1; train.rotation.y = -Math.PI / 2; } if (train.position.x < US.x - 40) { trainDir = 1; train.rotation.y = Math.PI / 2; }
    return false;
  }

  Object.assign(api, { colliders, spawn: meta.spawn, sun, radio, porch, radioNote: rg.userData.note, update, decorSlots: [], dogBed: { x: 0, z: 0 },
    heightAt, interact, hidden, zones: ZONES, boat: null, houseBounds: null, paintMinimap, chins: [],
    spots: { capitolio: { x: MS.x, z: MS.z + 1.6 }, bate: bspot, patada: pspot, puck: puckSpot, tiro: shotSpot, party: rrSpot, mirador, alces: elkSpot, oso: { x: bear.x, z: bear.z }, plaza: { x: 0, z: 12 }, union: { x: -30, z: 44 }, banda: { x: -39.5, z: 14 } } });
  return api;
}
