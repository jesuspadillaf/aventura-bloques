// Mundo 4: Italia de juguete. A la izquierda, Roma (Coliseo, Foro, Altar de la Patria, Fontana de Trevi, pizzería y Vespas);
// al otro lado del mar, Delia en Sicilia (Chiesa Madre en la Plaza Matrice, murales de Totò Montebello) con el volcán Etna al fondo.
// Un portal une las dos orillas. Mismas reglas que los otros mundos (límite ±58).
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

export const meta = { id: 'italia', nombre: 'Italia', spawn: { x: -22, z: 13 } };

export const ZONES = [
  { id: 'trevi', name: 'Fontana de Trevi', icon: '⛲', color: '#4fc3f7', rect: [-40, -6, -20, 12] },
  { id: 'navona', name: 'Plaza Navona', icon: '🏛️', color: '#ff9a5c', rect: [-14, -6, 4, 10] },
  { id: 'foro', name: 'Foro Romano', icon: '🏺', color: '#c9b08a', rect: [-24, -42, -13, -24] },
  { id: 'coliseo', name: 'El Coliseo', icon: '🏟️', color: '#e2c79a', rect: [-58, -48, -24, -12] },
  { id: 'altare', name: 'Altar de la Patria', icon: '🇮🇹', color: '#ffffff', rect: [-13, -52, 12, -30] },
  { id: 'pizzeria', name: 'La pizzería', icon: '🍕', color: '#e0242c', rect: [-58, 8, -38, 30] },
  { id: 'portal', name: 'Portal a Sicilia', icon: '🌀', color: '#a855f7', rect: [2, 4, 12, 22] },
  { id: 'chiesa', name: 'Chiesa Madre, Plaza Matrice', icon: '⛪', color: '#e8cfa0', rect: [30, -24, 54, -6] },
  { id: 'murales', name: 'Pinturas de Totò Montebello', icon: '🎨', color: '#ff4fa3', rect: [32, 22, 52, 32] },
  { id: 'etna', name: 'Mirador del Etna', icon: '🌋', color: '#ff6a2f', rect: [44, -42, 58, -24] },
  { id: 'delia', name: 'Delia, Sicilia', icon: '🍋', color: '#ffd23f', rect: [24, -6, 58, 40] },
];

const SEA = { x0: 12, x1: 24 };
const COL = { stone: 0xe9dcc0, travertine: 0xe2c79a, dark: 0x5c4a36, terracotta: 0xd9693a, sand: 0xe8c98a, red: 0xe0242c, green: 0x009246, white: 0xffffff };

export function flagTexture() {
  const c = document.createElement('canvas'); c.width = 300; c.height = 200; const g = c.getContext('2d');
  g.fillStyle = '#009246'; g.fillRect(0, 0, 100, 200); g.fillStyle = '#ffffff'; g.fillRect(100, 0, 100, 200); g.fillStyle = '#ce2b37'; g.fillRect(200, 0, 100, 200);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function signTexture(text, bg, fg, sub = '') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 160); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, 496, 144);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 64; g.font = '800 ' + fs + 'px system-ui, sans-serif'; while (g.measureText(text).width > 450 && fs > 24) { fs -= 2; g.font = '800 ' + fs + 'px system-ui, sans-serif'; } g.fillText(text, 256, sub ? 62 : 82);
  if (sub) { let f2 = 32; g.font = '600 ' + f2 + 'px system-ui, sans-serif'; while (g.measureText(sub).width > 460 && f2 > 16) { f2 -= 1; g.font = '600 ' + f2 + 'px system-ui, sans-serif'; } g.fillText(sub, 256, 120); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Pinturas en bloques inspiradas en Sicilia (no son las obras reales de Totò Montebello)
function muralTexture(k) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 240; const g = c.getContext('2d');
  if (k === 0) { // Etna humeante al atardecer
    const gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#ff8a3c'); gr.addColorStop(1, '#ffe08a'); g.fillStyle = gr; g.fillRect(0, 0, 320, 240);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(250, 60, 28, 0, 7); g.fill();
    g.fillStyle = '#4a3f3a'; g.beginPath(); g.moveTo(20, 200); g.lineTo(150, 70); g.lineTo(300, 200); g.fill();
    g.fillStyle = '#e03a1a'; g.beginPath(); g.moveTo(144, 76); g.lineTo(156, 76); g.lineTo(170, 150); g.lineTo(150, 130); g.lineTo(138, 160); g.fill();
    g.fillStyle = 'rgba(210,210,210,0.85)'; [[150, 56, 20], [166, 40, 16], [150, 26, 12]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.fillStyle = '#2e8b57'; g.fillRect(0, 200, 320, 40);
  } else if (k === 1) { // carretto siciliano
    g.fillStyle = '#9be0ff'; g.fillRect(0, 0, 320, 240); g.fillStyle = '#e9c97a'; g.fillRect(0, 170, 320, 70);
    g.fillStyle = '#1b4fd6'; g.fillRect(70, 90, 150, 60); g.fillStyle = '#ffd23f'; g.fillRect(80, 100, 130, 40); g.fillStyle = '#e0242c'; g.fillRect(100, 108, 90, 24);
    g.strokeStyle = '#e0242c'; g.lineWidth = 8; g.beginPath(); g.arc(120, 160, 38, 0, 7); g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = 4;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(120, 160); g.lineTo(120 + Math.cos(a) * 36, 160 + Math.sin(a) * 36); g.stroke(); }
    g.fillStyle = '#7a3f1a'; g.fillRect(220, 110, 50, 8);
  } else if (k === 2) { // mar y barquito
    const gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#ffe9a8'); gr.addColorStop(0.5, '#9be0ff'); gr.addColorStop(0.5, '#2a9df4'); gr.addColorStop(1, '#1b6fd6'); g.fillStyle = gr; g.fillRect(0, 0, 320, 240);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(70, 70, 24, 0, 7); g.fill();
    g.fillStyle = '#e0242c'; g.fillRect(120, 150, 100, 20); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(170, 60); g.lineTo(170, 148); g.lineTo(216, 148); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(30 + i * 56, 200, 18, Math.PI, 0); g.stroke(); }
  } else { // limonero
    g.fillStyle = '#ffe9a8'; g.fillRect(0, 0, 320, 240); g.fillStyle = '#e9c97a'; g.fillRect(0, 190, 320, 50);
    g.fillStyle = '#7a3f1a'; g.fillRect(150, 110, 20, 90); g.fillStyle = '#2e8b57'; g.beginPath(); g.arc(160, 90, 62, 0, 7); g.fill();
    g.fillStyle = '#ffe14a'; [[130, 70], [175, 60], [150, 100], [190, 95], [120, 100]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 11, 8, 0.4, 0, 7); g.fill(); });
    g.fillStyle = '#d9693a'; g.fillRect(135, 196, 50, 30);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeVespa(color = 0x7fe0c0) {
  const g = new THREE.Group();
  g.add(block(0.5, 0.14, 1.5, color, 0, 0.42, 0));            // piso
  g.add(block(0.55, 0.62, 0.7, color, 0, 0.78, -0.55));        // cuerpo trasero
  g.add(block(0.35, 0.16, 0.5, 0x3a2a24, 0, 1.15, -0.5));      // asiento
  g.add(block(0.4, 0.95, 0.18, color, 0, 0.95, 0.5));          // columna de dirección
  g.add(block(0.85, 0.1, 0.1, 0x222222, 0, 1.45, 0.5));        // manubrio
  g.add(block(0.18, 0.18, 0.1, 0xfff2a0, 0, 1.28, 0.64, false)); // faro
  g.add(block(0.22, 0.45, 0.45, 0x1c1c1c, 0, 0.23, 0.7));      // rueda delantera
  g.add(block(0.26, 0.5, 0.5, 0x1c1c1c, 0, 0.25, -0.65));      // rueda trasera
  g.add(block(0.3, 0.1, 0.55, 0xf0f0f0, 0, 0.62, 0.7));        // guardabarros
  return g;
}

export function build(scene) {
  const api = { riding: null, rideExit: null, hooks: {} };
  const colliders = [], anims = [], interact = [], hidden = [], bridges = [], ramps = [];
  const S = createBatch(), G = createBatch({ basic: true });
  const solid = (cx, cz, w, d, h, extra) => colliders.push(Object.assign({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, h }, extra || {}));
  const rand = rng(41);
  const ctx = { scene, S, G, solid, rand, anims, interact, hidden, bridges, colliders, reserved: [] };
  const F = { cast: false };
  const plane = (w, h, map, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const flagTex = flagTexture();
  const flags = [];
  const flagPole = (x, z, h = 7, w = 3.0) => {
    S.add(0.2, h, 0.2, 0xcfd6e0, x, h / 2, z); S.add(0.34, 0.34, 0.34, 0xffd23f, x, h + 0.1, z); solid(x, z, 0.5, 0.5, 99);
    const f = plane(w, w * 2 / 3, flagTex, x + w / 2 + 0.1, h - w / 3 - 0.2, z); flags.push(f);
  };

  // ---- Cielo y luces
  scene.background = new THREE.Color(0x8fd3ff);
  scene.fog = new THREE.Fog(0xdff1ff, 110, 280);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8d890, 1.25));
  const sun = new THREE.DirectionalLight(0xfff0cc, 2.0);
  sun.position.set(14, 24, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 90; sun.shadow.bias = -0.0006;
  scene.add(sun, sun.target);

  // ---- Suelo, mar y calles
  S.add(500, 0.5, 500, COLORS.grass, 0, -0.24, 0, F);
  const water = (w, d, x, z, col, top = 0.05) => S.add(w, 0.2, d, col, x, top - 0.1, z, F);
  water(SEA.x1 - SEA.x0, 500, (SEA.x0 + SEA.x1) / 2, 0, 0x2a9df4);                        // mar entre Roma y Sicilia
  solid((SEA.x0 + SEA.x1) / 2, 0, SEA.x1 - SEA.x0, 140, 99);
  for (let i = 0; i < 40; i++) S.add(1.6, 0.06, 0.25, 0xffffff, SEA.x0 + 1 + rand() * 10, 0.07, -58 + rand() * 116, F);
  S.add(0.4, 0.1, 500, 0xf3e3b0, SEA.x0 - 0.2, 0.06, 0, F); S.add(0.4, 0.1, 500, 0xf3e3b0, SEA.x1 + 0.2, 0.06, 0, F);
  const pave = (w, d, x, z, col = COL.stone, y = 0.03) => S.add(w, 0.06, d, col, x, y, z, F);
  pave(72, 8, -23, 25, 0x6b6560, 0.03);                                                  // vía romana (calle)
  for (let x = -58; x < 12; x += 4) S.add(2, 0.02, 0.25, 0xfff2c0, x, 0.07, 25, F);
  pave(36, 24, -40, -30, 0xe9dcc0, 0.02);                                               // alrededor del Coliseo
  pave(24, 18, -18, -33, 0xd9c9a8, 0.025);                                               // Foro
  pave(34, 22, -1, -38, 0xf0e8d8, 0.025);                                                // frente al Altar
  pave(60, 3, -23, -17, 0xe9dcc0); pave(3, 36, -20, -2, 0xe9dcc0);
  pave(24, 20, -30, 4, 0xe9dcc0, 0.025); pave(20, 18, -5, 2, 0xf0e8d8, 0.025);          // Trevi y Navona
  pave(24, 14, -48, 17, 0xe0c9a0, 0.025);                                                // pizzería
  pave(40, 34, 42, 8, 0xe8d3a8, 0.025);                                                  // Plaza Matrice (Delia)
  pave(6, 70, 26, 0, 0xe0c9a0, 0.02);

  // ---- EL COLISEO (óvalo de arcos de 3 pisos, con la parte este en ruinas)
  const CX = -40, CZ = -30, A = 15, B = 12, N = 44;
  const gapAt = (th) => Math.abs(Math.atan2(Math.sin(th - Math.PI / 2), Math.cos(th - Math.PI / 2))) < 0.2;   // puerta al sur
  for (let i = 0; i < N; i++) {
    const th = (i / N) * Math.PI * 2, x = CX + A * Math.cos(th), z = CZ + B * Math.sin(th);
    const tx = -A * Math.sin(th), tz = B * Math.cos(th), ry = -Math.atan2(tz, tx);
    const nx = B * Math.cos(th), nz = A * Math.sin(th), nl = Math.hypot(nx, nz);
    const ruin = Math.cos(th) > 0.25 && Math.sin(th) < -0.1, gap = gapAt(th);
    const ox = (nx / nl) * 0.74, oz = (nz / nl) * 0.74;
    if (!gap) { S.add(2.15, 3.4, 1.4, COL.travertine, x, 1.7, z, { ry }); solid(x, z, 2.5, 2.5, 99); }
    S.add(2.15, 3.4, 1.4, COL.travertine, x, 5.1, z, { ry });
    if (!ruin) S.add(2.15, 3.4, 1.4, COL.travertine, x, 8.5, z, { ry });
    else if (i % 3 === 0) S.add(2.15, 1.6, 1.4, COL.travertine, x, 7.6, z, { ry });
    [1.5, 5.0, 8.4].forEach((y, k) => { if (k === 0 && gap) return; if (k === 2 && ruin) return; S.add(1.0, 2.0, 0.12, COL.dark, x + ox, y, z + oz, { ry }); });
    if (!gap) { S.add(1.9, 1.4, 1.2, 0xd8b585, CX + (A - 2.2) * Math.cos(th), 0.7, CZ + (B - 2.2) * Math.sin(th), { ry }); solid(CX + (A - 2.2) * Math.cos(th), CZ + (B - 2.2) * Math.sin(th), 1.9, 1.9, 1.4, { ch: 0 }); }
  }
  S.add(2 * A - 7, 0.1, 2 * B - 7, COL.sand, CX, 0.06, CZ, F);                                // arena
  S.add(2 * A - 9, 0.04, 2 * B - 9, 0xd9b36a, CX, 0.09, CZ, F);
  flagPole(CX - 22, CZ + 15, 8);

  // ---- FORO ROMANO (columnas rotas y arcos)
  [[-22, -38], [-18, -38], [-14, -38], [-22, -33], [-18, -33], [-22, -28], [-14, -28]].forEach(([x, z], i) => {
    const h = 3 + (i % 3) * 1.4; S.add(1.1, h, 1.1, 0xf0e0c0, x, h / 2 + 0.1, z); S.add(1.5, 0.3, 1.5, 0xe2d0a8, x, 0.15, z); if (i % 2 === 0) S.add(1.5, 0.35, 1.5, 0xe2d0a8, x, h + 0.25, z);
    solid(x, z, 1.3, 1.3, 99);
  });
  S.add(8, 0.5, 1.2, 0xe2d0a8, -18, 4.9, -38); S.add(1.4, 6, 1.4, 0xe9dcc0, -16, 3, -35);

  // ---- ALTAR DE LA PATRIA (Vittoriano): escalinata, columnata, estatua y cuadrigas doradas
  const AX = -1, AZ0 = -33, ABK = -49;
  for (let k = 0; k < 6; k++) { const d = (AZ0 - ABK) - k * 1.5, zc = AZ0 - k * 1.4 - d / 2; S.add(22 - k * 1.6, 1.0, d, k % 2 ? 0xf6f2ea : 0xffffff, AX, 0.5 + k, zc); }
  solid(AX, (AZ0 + ABK) / 2, 22, AZ0 - ABK, 99);
  for (let i = 0; i < 10; i++) { const x = AX - 8 + i * 1.78; S.add(0.9, 6.5, 0.9, 0xffffff, x, 9.25, -41.5); S.add(1.1, 0.4, 1.1, 0xf0ede4, x, 12.7, -41.5); }
  S.add(18, 1.0, 2.2, 0xffffff, AX, 13.3, -41.5); S.add(17, 0.8, 1.4, 0xf3efe6, AX, 14.2, -41.5);
  [-1, 1].forEach((s) => { const x = AX + s * 10.2; S.add(2.2, 9, 2.2, 0xffffff, x, 10.5, -43); S.add(2.6, 0.5, 2.6, 0xf3efe6, x, 15.2, -43);
    for (let h = 0; h < 4; h++) S.add(0.5, 1.0, 0.9, 0xffc928, x + (h - 1.5) * 0.55, 16.2, -43); S.add(1.5, 0.5, 1.5, 0xffc928, x, 15.7, -43); S.add(0.3, 1.4, 0.3, 0xffc928, x, 17.2, -43); });
  S.add(3.6, 3.0, 2.6, 0xffc928, AX, 7.5 + 1.6, -37.5); S.add(1.0, 1.6, 0.8, 0xffc928, AX, 11.5, -37.2); S.add(0.8, 0.8, 0.8, 0xffc928, AX, 12.7, -37.2); S.add(1.4, 1.0, 2.6, 0xffc928, AX + 0.4, 9.7, -36.5);   // estatua ecuestre dorada
  flagPole(AX - 11.5, -31, 9); flagPole(AX + 8.5, -31, 9);
  const flame = []; [-3.2, 3.2].forEach((x) => { S.add(1.0, 0.8, 1.0, 0x3a3a46, AX + x, 0.4, -31.6); const m = block(0.5, 0.7, 0.5, 0xff7a1a, AX + x, 1.1, -31.6, false); m.material = new THREE.MeshBasicMaterial({ color: 0xff7a1a }); scene.add(m); flame.push(m); });  // llama que nunca se apaga
  anims.push((dt, t) => flame.forEach((m, i) => { m.scale.y = 0.8 + Math.sin(t * 9 + i) * 0.25; m.material.color.setHex(Math.sin(t * 13 + i) > 0 ? 0xff7a1a : 0xffc928); }));

  // ---- FONTANA DE TREVI
  S.add(18, 9, 2.2, 0xe6d3a8, -30, 4.5, -1); S.add(18.6, 0.8, 2.6, 0xd9c395, -30, 9.4, -1);
  for (let i = 0; i < 5; i++) { S.add(0.9, 6.4, 1.0, 0xf5ecd4, -37 + i * 3.4 + (i > 2 ? 0 : 0), 4.0, 0.3); }
  S.add(5.4, 7.2, 1.0, 0x6e5a3e, -30, 3.8, 0.35); S.add(2.2, 3.6, 1.2, 0xffffff, -30, 4.6, 0.8); S.add(1.0, 1.0, 1.0, 0xffffff, -30, 6.8, 0.8);
  [-4, 4].forEach((x) => { S.add(1.6, 1.6, 1.6, 0xffffff, -30 + x, 1.6, 2.4); S.add(0.8, 0.8, 1.6, 0xffffff, -30 + x, 2.6, 3.0); });
  S.add(15, 0.7, 8, 0xdcd0b4, -30, 0.35, 5.2); const trevi = block(13.6, 0.3, 6.8, 0x4fc3f7, -30, 0.7, 5.2, false); trevi.material = new THREE.MeshBasicMaterial({ color: 0x4fc3f7, transparent: true, opacity: 0.9 }); scene.add(trevi);
  S.add(14, 0.7, 0.7, 0xdcd0b4, -30, 0.5, 9.5); solid(-30, -0.3, 19, 3, 99); solid(-30, 5.2, 15, 8, 0.8, { ch: 0 });
  anims.push((dt, t) => { trevi.material.color.setHex(Math.sin(t * 2) > 0 ? 0x4fc3f7 : 0x66d0ff); });

  // ---- Plaza Navona: fuente con obelisco
  const NV = { x: -5, z: 2 };
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; S.add(1.6, 0.7, 1.0, 0xdcd0b4, NV.x + Math.cos(a) * 4.6, 0.35, NV.z + Math.sin(a) * 4.6, { ry: -a + Math.PI / 2 }); }
  const navw = block(8.6, 0.25, 8.6, 0x4fc3f7, NV.x, 0.55, NV.z, false); navw.material = new THREE.MeshBasicMaterial({ color: 0x4fc3f7, transparent: true, opacity: 0.9 }); scene.add(navw);
  S.add(2.6, 1.6, 2.6, 0x8a8478, NV.x, 0.8, NV.z); S.add(1.4, 1.2, 1.4, 0x9a9488, NV.x, 2.2, NV.z); S.add(0.9, 5.4, 0.9, 0xc9b896, NV.x, 5.5, NV.z); S.add(0.6, 0.6, 0.6, 0xffc928, NV.x, 8.4, NV.z);
  [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dz]) => S.add(0.8, 1.2, 0.8, 0xf6f2ea, NV.x + dx * 2.2, 1.4, NV.z + dz * 2.2));
  solid(NV.x, NV.z, 9.6, 9.6, 0.8, { ch: 0 }); solid(NV.x, NV.z, 2.8, 2.8, 99);

  // ---- PIZZERÍA (horno de leña, mesas y toldo verde, blanco y rojo)
  const PZ = { x: -50, z: 12 };
  S.add(14, 7.5, 7, 0xf2d9a8, PZ.x, 3.75, PZ.z); S.add(14.6, 0.5, 7.6, 0x8a4b2a, PZ.x, 7.7, PZ.z); solid(PZ.x, PZ.z, 14, 7, 99);
  for (let i = 0; i < 14; i++) S.add(1, 0.3, 2.6, [0x009246, 0xffffff, 0xce2b37][i % 3], PZ.x - 6.5 + i, 4.1, PZ.z + 4.4, { rx: 0.28 });   // toldo tricolor
  S.add(3.0, 3.2, 0.2, 0x3a2418, PZ.x - 3.5, 1.6, PZ.z + 3.55); S.add(5.5, 2.2, 0.2, 0xcfeaff, PZ.x + 2.8, 2.5, PZ.z + 3.55);
  const signP = plane(9, 2.8, signTexture('PIZZERIA', '#ce2b37', '#ffffff', 'Margherita · Napoletana'), PZ.x, 6.0, PZ.z + 3.55, 0); signP.position.z += 0.02;
  S.add(3.6, 2.6, 3.0, 0xa0522d, PZ.x + 9.0, 1.3, PZ.z + 1.0); S.add(3.0, 1.4, 2.4, 0xb4603a, PZ.x + 9.0, 3.2, PZ.z + 1.0); S.add(1.0, 2.0, 1.0, 0x6b6560, PZ.x + 9.0, 5.0, PZ.z + 1.0); solid(PZ.x + 9.0, PZ.z + 1.0, 3.8, 3.2, 99);
  S.add(1.2, 0.9, 0.2, 0x2a1a10, PZ.x + 9.0, 1.5, PZ.z + 2.55);
  const fire = block(0.8, 0.5, 0.15, 0xff7a1a, PZ.x + 9.0, 1.5, PZ.z + 2.62, false); fire.material = new THREE.MeshBasicMaterial({ color: 0xff7a1a }); scene.add(fire);
  anims.push((dt, t) => { fire.scale.y = 0.8 + Math.sin(t * 10) * 0.3; });
  [[-52, 20.5, 0xce2b37], [-47, 21.5, 0x009246], [-42, 20.5, 0xce2b37]].forEach(([x, z, c]) => { Z.umbrellaTable(ctx, x, z, c); });
  const chef = buildPerson({ hair: 0x2a1c14, hairStyle: 'corto', shirt: 0xffffff, bottom: 0x3a3a46, skin: 0xe0a47a, accessory: 'gorra', accColor: 0xffffff, beard: true });
  chef.group.position.set(PZ.x + 5.6, 0, PZ.z + 4.6); chef.group.rotation.y = Math.PI; scene.add(chef.group);
  const pizzeria = { x: PZ.x - 1, z: PZ.z + 5.6 };

  // ---- Vespas aparcadas (la de menta se usa para pasear)
  const vespas = [];
  [[-30, 20.6, 0x7fe0c0], [-28.2, 20.6, 0xe0242c], [-26.4, 20.6, 0xffd23f]].forEach(([x, z, c], i) => { const v = makeVespa(c); v.position.set(x, 0, z); v.rotation.y = Math.PI * 0.1; scene.add(v); vespas.push(v); });
  solid(-28.2, 20.6, 5.6, 1.0, 1.0, { ch: 0 });
  const vespaSpot = { x: -28.2, z: 18.6 };

  // ---- Portales (Roma y Delia)
  const portals = [];
  const makePortal = (x, z, ry, col) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
    for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; g.add(block(0.7, 0.7, 0.7, i % 2 ? col : 0xffffff, Math.cos(a) * 2.4, 3.2 + Math.sin(a) * 2.4, 0, false)); }
    g.add(block(0.8, 1.0, 0.8, 0x6b6560, -2.4, 0.5, 0)); g.add(block(0.8, 1.0, 0.8, 0x6b6560, 2.4, 0.5, 0));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.1, 24), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55, side: THREE.DoubleSide })); disc.position.y = 3.2; g.add(disc);
    const spark = block(0.4, 0.4, 0.4, 0xffffff, 0, 3.2, 0, false); g.add(spark);
    scene.add(g); portals.push({ g, disc, spark });
    solid(x - 2.4 * Math.cos(ry), z + 2.4 * Math.sin(ry), 0.9, 0.9, 99); solid(x + 2.4 * Math.cos(ry), z - 2.4 * Math.sin(ry), 0.9, 0.9, 99);
  };
  makePortal(7.2, 14, Math.PI / 2, 0xa855f7);            // portal de Roma
  makePortal(28.5, 28, -Math.PI / 2, 0x19d3e8);          // portal de Delia
  const portalRome = { x: 5.0, z: 14 }, portalDelia = { x: 30.6, z: 28 };
  anims.push((dt, t) => portals.forEach((p, i) => { p.disc.rotation.z = t * 1.4; p.disc.material.opacity = 0.5 + Math.sin(t * 3 + i) * 0.12; p.spark.rotation.set(t, t * 1.3, 0); p.spark.position.y = 3.2 + Math.sin(t * 2) * 0.5; }));

  // ---- Barquitos en el mar
  const boats = [];
  [[16, -30], [20, -4], [15, 30], [21, 46]].forEach(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(block(1.2, 0.5, 2.4, 0xffffff, 0, 0.35, 0)); g.add(block(0.15, 3, 0.15, 0x7a3f1a, 0, 1.9, 0)); g.add(block(0.1, 2.2, 1.5, i % 2 ? 0xe0242c : 0xffffff, 0, 2.2, -0.4)); scene.add(g); boats.push({ g, ph: i * 1.7 });
  });

  // ---- DELIA (Sicilia): Chiesa Madre de Santa María de Loreto, casas, obelisco, carreto, templo y murales
  const sand = 0xe0c59a, sand2 = 0xcfae7c;
  const CH = { x: 42, z: -14 };                                                         // iglesia (frente hacia el sur, +z)
  S.add(16, 10, 13, sand, CH.x, 5, CH.z); S.add(16.4, 0.5, 13.4, 0xc9a572, CH.x, 10.2, CH.z); solid(CH.x, CH.z, 16, 13, 99);
  S.add(15.6, 7.4, 0.4, 0xe6cf9f, CH.x, 3.9, CH.z + 6.7);                                // fachada
  for (let i = 0; i < 4; i++) S.add(0.9, 9, 0.5, 0xeed9ae, CH.x - 7.6 + i * 5.07, 4.6, CH.z + 6.85);
  S.add(3.4, 5.0, 0.5, 0xeed9ae, CH.x, 2.9, CH.z + 7.0); S.add(2.4, 4.2, 0.5, 0x3a2418, CH.x, 2.2, CH.z + 7.2);                  // portal
  S.add(3.8, 0.5, 0.7, 0xeed9ae, CH.x, 5.6, CH.z + 7.1); S.add(2.6, 0.5, 0.6, 0xeed9ae, CH.x, 6.1, CH.z + 7.0); S.add(1.4, 0.5, 0.5, 0xeed9ae, CH.x, 6.55, CH.z + 7.0);
  S.add(2.0, 2.0, 0.3, 0x3d5a80, CH.x, 7.6, CH.z + 7.0); S.add(1.4, 1.4, 0.32, 0xcfe6ff, CH.x, 7.6, CH.z + 7.05);                    // ventana redonda
  [-5.4, 5.4].forEach((x) => { S.add(1.8, 3.2, 0.3, 0x6b4a2a, CH.x + x, 1.6, CH.z + 7.0); S.add(2.2, 0.4, 0.5, 0xeed9ae, CH.x + x, 3.4, CH.z + 7.05); });   // puertas laterales
  for (let k = 0; k < 4; k++) S.add(7.8 - k * 2.0, 0.6, 0.6, 0xe6cf9f, CH.x, 10.8 + k * 0.6, CH.z + 6.5);                                   // frontón
  const TW = { x: CH.x - 5.5, z: CH.z + 4.6 };                                          // campanario con reloj y cúpula de azulejos
  S.add(3.6, 11, 3.6, 0xe6cf9f, TW.x, 15.5 - 0.5, TW.z); S.add(4.2, 0.5, 4.2, 0xc9a572, TW.x, 21.2, TW.z); S.add(3.0, 3.4, 3.0, 0xeed9ae, TW.x, 23.2, TW.z);
  [[0, 1.55, 0], [0, -1.55, 0], [1.55, 0, 1], [-1.55, 0, 1]].forEach(([a, b, r]) => S.add(r ? 0.12 : 1.4, 2.4, r ? 1.4 : 0.12, 0x2a2a2a, TW.x + a, 22.8, TW.z + b));
  S.add(2.6, 1.6, 2.6, 0x7fb8e0, TW.x, 25.5, TW.z); S.add(1.6, 1.0, 1.6, 0xffffff, TW.x, 26.8, TW.z); S.add(0.2, 1.4, 0.2, 0x333333, TW.x, 28.0, TW.z);
  const clk = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = '#c0392b'; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#222'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.moveTo(64, 64); g.lineTo(92, 74); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  plane(2.4, 2.4, clk, TW.x, 17.6, TW.z + 1.85, 0);
  const plq = plane(4.2, 1.3, signTexture('Chiesa Madre', '#f6e9cc', '#7a3f1a', 'Piazza Matrice · S. Maria di Loreto'), CH.x + 3.4, 1.6, CH.z + 7.4, 0); plq.scale.setScalar(0.9);
  const bell = block(0.6, 0.7, 0.6, 0xffc928, TW.x, 22.6, TW.z, false); scene.add(bell);
  anims.push((dt, t) => { bell.rotation.z = Math.sin(t * 2) * 0.2; });
  // casas de colores en torno a la plaza
  const house = (cx, cz, w, d, h, col, face = 1) => {
    S.add(w, h, d, col, cx, h / 2, cz); S.add(w + 0.3, 0.4, d + 0.3, 0x8a4b2a, cx, h + 0.2, cz); solid(cx, cz, w, d, 99);
    for (let i = 0; i < Math.floor(w / 3); i++) { const wx = cx - w / 2 + 1.8 + i * 3; [h * 0.35, h * 0.72].forEach((wy) => { const fz = cz + face * (d / 2 + 0.06); S.add(1.0, 1.4, 0.15, 0xfdfdf0, wx, wy, fz); S.add(0.8, 1.2, 0.16, 0x7fb8e0, wx, wy, fz + 0.01 * face); S.add(1.4, 0.15, 0.7, 0x2a2a2a, wx, wy - 0.8, fz + 0.3 * face); }); }
  };
  house(29.5, -2, 4, 8, 8, 0xf6b26b, 1); house(29.5, 8, 4, 10, 6.5, 0xffe08a, 1); house(29.5, 18, 4, 7, 8.5, 0xf4a6a6, 1);
  house(55.5, 0, 4, 9, 7, 0xa8d8ea, -1); house(55.5, 9, 4, 8, 8.5, 0xf6d28a, -1); house(55.5, 17, 4, 8, 6, 0xd9a6ee, -1);
  house(36, 31, 8, 4, 7, 0xffd9a0, -1); house(48, 31, 8, 4, 8, 0xc8e6b0, -1);
  S.add(5.5, 7.5, 0.2, 0xd8c9a8, 31.7, 4.5, 2.5, F); const mun = plane(5, 1.2, signTexture('Municipio', '#f0e8d0', '#7a3f1a', 'Delia'), 31.65, 6.6, 2.6, Math.PI / 2);
  // obelisco de la plaza (como el de la plaza Matrice)
  const OB = { x: 42, z: 10 };
  S.add(4.4, 0.6, 4.4, 0xc9b896, OB.x, 0.3, OB.z); S.add(2.8, 1.8, 2.8, 0xd8c9a8, OB.x, 1.5, OB.z); S.add(1.6, 0.6, 1.6, 0xc9b896, OB.x, 2.7, OB.z); S.add(1.2, 6.2, 1.2, 0xe6d6b4, OB.x, 6.0, OB.z); S.add(0.8, 1.0, 0.8, 0xe6d6b4, OB.x, 9.6, OB.z);
  S.add(1.5, 2.2, 0.3, 0x4a4036, OB.x, 4.1, OB.z + 0.7); solid(OB.x, OB.z, 4.4, 4.4, 99);
  // el carretto siciliano pintado
  const CT = { x: 36, z: 20 };
  S.add(3.2, 0.9, 1.7, 0x1b4fd6, CT.x, 1.55, CT.z); S.add(2.8, 0.6, 0.12, 0xffd23f, CT.x, 1.55, CT.z + 0.88); S.add(2.8, 0.6, 0.12, 0xffd23f, CT.x, 1.55, CT.z - 0.88); S.add(1.4, 0.3, 0.14, 0xe0242c, CT.x, 1.55, CT.z + 0.95); S.add(3.4, 0.2, 1.9, 0xe0242c, CT.x, 1.05, CT.z); S.add(0.3, 0.3, 3.6, 0xffd23f, CT.x + 0.2, 0.95, CT.z, F);
  [-1, 1].forEach((s) => { const wz = CT.z + s * 1.1; for (let k = 0; k < 4; k++) S.add(2.0, 0.2, 0.2, k % 2 ? 0xffd23f : 0xe0242c, CT.x + 0.2, 1.0, wz, { rz: (k * Math.PI) / 4 }); S.add(0.5, 0.5, 0.4, 0xe0242c, CT.x + 0.2, 1.0, wz); });
  S.add(2.6, 0.2, 0.2, 0x7a3f1a, CT.x - 2.5, 1.2, CT.z); solid(CT.x, CT.z, 3.8, 2.2, 1.4, { ch: 0 });
  // templo griego (Valle de los Templos) con columnas de piedra dorada
  const TP = { x: 47, z: 44 };
  S.add(12, 0.8, 7, 0xd9b377, TP.x, 0.4, TP.z); S.add(11, 0.4, 6, 0xe6c48a, TP.x, 1.0, TP.z);
  for (let i = 0; i < 6; i++) [-1, 1].forEach((s) => { S.add(0.9, 4.2, 0.9, 0xe6c48a, TP.x - 4.5 + i * 1.8, 3.3, TP.z + s * 2.6); });
  for (let i = 0; i < 3; i++) { S.add(0.9, 4.2, 0.9, 0xe6c48a, TP.x - 4.5, 3.3, TP.z + (i - 1) * 2.6 * 0.0 + (i - 1) * 1.3); S.add(0.9, 4.2, 0.9, 0xe6c48a, TP.x + 4.5, 3.3, TP.z + (i - 1) * 1.3); }
  S.add(11.4, 0.6, 6.4, 0xd9b377, TP.x, 5.7, TP.z); for (let k = 0; k < 4; k++) S.add(10.6 - k * 2.6, 0.6, 5.6, 0xe6c48a, TP.x, 6.3 + k * 0.6, TP.z);
  solid(TP.x, TP.z, 12, 7, 99);
  // galería de pinturas (murales) de Totò Montebello
  const GW = { x: 42, z: 24 };
  S.add(19, 4.6, 0.6, 0xf3e6c8, GW.x, 2.3, GW.z + 0.6); S.add(19.6, 0.4, 0.9, 0x8a4b2a, GW.x, 4.8, GW.z + 0.6); solid(GW.x, GW.z + 0.6, 19, 0.8, 99);
  for (let k = 0; k < 4; k++) { const x = GW.x - 7.2 + k * 4.8; S.add(4.0, 3.1, 0.2, 0x7a3f1a, x, 2.4, GW.z + 0.16); plane(3.5, 2.6, muralTexture(k), x, 2.4, GW.z + 0.04, Math.PI); }
  plane(9.5, 1.6, signTexture('Pinturas de Totò Montebello', '#f3e6c8', '#7a3f1a'), GW.x, 5.9, GW.z + 0.5, Math.PI); S.add(0.3, 1.3, 0.3, 0x7a3f1a, GW.x - 5, 5.4, GW.z + 0.5); S.add(0.3, 1.3, 0.3, 0x7a3f1a, GW.x + 5, 5.4, GW.z + 0.5);
  const murales = { x: GW.x, z: GW.z - 2.4 };

  // ---- Mirador del Etna
  const ML = { x: 52, z: -31 };
  S.add(9, 0.5, 6, 0xb08a5a, ML.x, 0.25, ML.z); [-1, 1].forEach((s) => { S.add(9, 0.15, 0.15, 0x7a3f1a, ML.x, 1.2, ML.z + s * 2.9); for (let i = 0; i < 6; i++) S.add(0.15, 1.0, 0.15, 0x7a3f1a, ML.x - 4 + i * 1.6, 0.9, ML.z + s * 2.9); });
  S.add(0.3, 1.5, 0.3, 0x333333, ML.x + 2, 1.2, ML.z - 0.5); S.add(0.45, 0.45, 1.4, 0x2d9cff, ML.x + 2, 2.1, ML.z - 0.8, { rx: 0.2 });
  solid(ML.x, ML.z - 3, 9, 0.4, 99);
  const mirador = { x: ML.x, z: ML.z + 0.4 };

  // ---- EL ETNA y paisaje de fondo
  const etna = new THREE.Group();
  const cone = (w, h, y, col, x = 0, z = 0) => { S.add(w, h, w * 0.85, col, 62 + x, y + h / 2, -150 + z, F); };
  for (let k = 0; k < 15; k++) { const w = 150 - k * 9.6, y = k * 7.2, col = k < 3 ? 0x6b8e4e : k < 5 ? 0x7a7a4a : k < 9 ? 0x5a4a3c : k < 12 ? 0x4a3f3a : 0xf2f6fb; cone(w, 7.4, y, col); }
  S.add(14, 2, 12, 0x2a2420, 62, 108.4, -150, F);
  S.add(4, 34, 3, 0xe0521f, 62, 88, -144, F);                                             // río de lava
  const glow = block(7, 2, 6, 0xff5a1f, 62, 109.6, -150, false); glow.material = new THREE.MeshBasicMaterial({ color: 0xff5a1f }); scene.add(glow);
  const puffs = [];
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 6), new THREE.MeshBasicMaterial({ color: 0xcfcfcf, transparent: true, opacity: 0.7, depthWrite: false })); scene.add(m); puffs.push({ m, t: i * 0.7 }); }
  anims.push((dt, t) => {
    glow.material.color.setHex(Math.sin(t * 4) > 0 ? 0xff5a1f : 0xffa02f);
    puffs.forEach((p) => { p.t += dt * 0.35; if (p.t > 10) p.t = 0; const u = p.t / 10; p.m.position.set(62 + u * 22 + Math.sin(p.t * 2) * 2, 112 + u * 70, -150 + Math.cos(p.t) * 2); p.m.scale.setScalar(0.6 + u * 2.2); p.m.material.opacity = 0.7 * (1 - u); });
  });
  for (let i = 0; i < 44; i++) { const a = rand(), x = 20 + a * 200, z = -120 - rand() * 60, w = 24 + rand() * 30, h = 8 + rand() * 18; S.add(w, h, w * 0.8, rand() < 0.5 ? 0x7fa860 : 0xb8a070, x - 60, h / 2, z, F); }   // colinas de Sicilia
  for (let i = 0; i < 60; i++) { const a = rand() * Math.PI * 2, rad = 90 + rand() * 50, w = 6 + rand() * 8, h = 6 + rand() * 12; if (Math.sin(a) < -0.5 && Math.cos(a) > -0.3) continue; S.add(w, h, w, [0xd9b88a, 0xe8d3a8, 0xc9a572, 0xf0c98a][i % 4], Math.cos(a) * rad, h / 2, Math.sin(a) * rad, F); }                      // pueblos lejanos

  // ---- Vegetación (olivos, cipreses, limoneros, higos chumbos, viñedos)
  const cypress = (x, z, h = 7) => { S.add(1.8, h, 1.8, 0x1f6f3a, x, h / 2, z); S.add(1.2, 1.6, 1.2, 0x2a8a48, x, h + 0.7, z); S.add(0.3, 0.8, 0.3, 0x5a3c1a, x, 0.4, z); solid(x, z, 0.8, 0.8, 99); };
  const lemon = (x, z) => { S.add(0.4, 1.6, 0.4, 0x5a3c1a, x, 0.8, z); S.add(2.6, 2.0, 2.6, 0x2e9e4a, x, 2.3, z); [[-0.9, 0.4], [0.8, 0.9], [0.2, -1.0], [-0.5, -0.6]].forEach(([dx, dz]) => S.add(0.4, 0.4, 0.4, 0xffe14a, x + dx, 2.5 + dz * 0.3, z + dz)); solid(x, z, 0.7, 0.7, 99); };
  [[-56, 6], [-56, -8], [-8, 24], [-14, 8], [6, -14], [-44, 2], [-14, -16]].forEach(([x, z]) => cypress(x, z));
  [[-32, 28], [-18, 28], [-3, 28], [-8, 16]].forEach(([x, z]) => lemon(x, z));
  [[27, -12], [27, 24], [56, -12], [56, 24], [34, 24], [50, 24], [28, 34], [56, 34]].forEach(([x, z], i) => (i % 2 ? lemon(x, z) : cypress(x, z, 8)));
  for (let r = 0; r < 4; r++) { const z = 34 + r * 4.5; for (let k = 0; k < 14; k++) { const x = 28 + k * 1.2; if (z > 38 && x > 40 && x < 54) continue; S.add(0.7, 0.9, 0.7, 0x3f8f3a, x, 0.45, z); S.add(0.1, 1.4, 0.1, 0x6b4a2a, x, 0.7, z + 0.5); } }
  ctx.reserved.push({ minX: -58, maxX: 12, minZ: -52, maxZ: 31 }, { minX: 24, maxX: 58, minZ: -44, maxZ: 48 }, { minX: 10, maxX: 26, minZ: -62, maxZ: 62 });
  const free = (x, z, m = 2) => !ctx.reserved.some((r) => x > r.minX - m && x < r.maxX + m && z > r.minZ - m && z < r.maxZ + m);
  for (let i = 0, k = 0; i < 900 && k < 40; i++) { const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116; if (!free(x, z)) continue; k++; (k % 3 ? Z.oak : Z.nopal)(ctx, x, z, k % 3 ? 0.9 + rand() * 0.4 : undefined); }
  for (let i = 0, k = 0; i < 900 && k < 50; i++) { const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116; if (free(x, z)) { Z.flower(ctx, x, z); k++; } }
  [[-34, 22], [-14, 22], [34, 14], [50, 14], [-46, -14], [4, -26]].forEach(([x, z]) => Z.lamp(ctx, x, z));
  [[-36, 26.6, 0], [-12, 26.6, 0], [34, 14.4, Math.PI], [50, 14.4, Math.PI]].forEach(([x, z, r]) => Z.bench(ctx, x, z, r));
  [[-24, 15], [-12, 15], [18, 0]].forEach(([x, z]) => { if (x < 12) flagPole(x, z, 6.5, 2.6); });
  flagPole(38, 4, 8, 3); flagPole(46, 4, 8, 3);
  for (let x = 28; x <= 56; x += 2) { if (Math.abs(x - 42) < 2) continue; Z.nopal(ctx, x, 38.5); }

  // ---- Músicos de tarantela en la plaza de Delia (mandolina, pandero y acordeón)
  const musicians = [];
  [[37, 14.4, 0xe0242c], [42, 15.4, 0xffd23f], [47, 14.4, 0x009246]].forEach(([x, z, c], i) => {
    const m = buildPerson({ hair: 0x2a1c14, hairStyle: i === 1 ? 'largo' : 'corto', shirt: c, bottom: 0x2a2a3a, skin: 0xe0a47a, accessory: i === 1 ? 'lazo' : 'gorra', accColor: 0x222222, beard: i === 0 });
    m.group.position.set(x, 0, z); m.group.rotation.y = Math.PI * 0.0; scene.add(m.group); musicians.push(m);
    const inst = block(0.9, 0.5, 0.2, [0xb07a2a, 0xffffff, 0xce2b37][i], x, 1.4, z + 0.55, false); scene.add(inst);
    solid(x, z, 0.8, 0.8, 99);
  });
  interact.push({ id: 'musicos', x: 42, z: 14, r: 4.2, label: 'Escuchar a los músicos', run: () => { sfx.redoble(); giveSticker(activeProfile(), 'mandolino'); showMsg('🎶 ¡Mandolina, pandero y acordeón: así suena una tarantela!', 3400); } });
  interact.push({ id: 'murales', x: murales.x, z: murales.z, r: 3.6, label: 'Mirar las pinturas', run: async () => { sfx.pop(); giveSticker(activeProfile(), 'murales'); showMsg('🎨 Estas son las pinturas de Totò Montebello. ¡Mira cuántos colores de Sicilia!', 3800); if (api.hooks.murales) await api.hooks.murales(); } });
  interact.push({ id: 'mirar_etna', x: mirador.x - 1, z: mirador.z, r: 3.0, label: 'Mirar el Etna con el telescopio', run: async () => { sfx.pop(); giveSticker(activeProfile(), 'etna'); showMsg('🌋 ¡El Etna! Es el volcán activo más alto de Europa y echa humo.', 3800); if (api.hooks.etna) await api.hooks.etna(); } });
  interact.push({ id: 'campana', x: CH.x, z: CH.z + 9.6, r: 3.2, label: 'Tocar la campana de la Chiesa Madre', run: async () => { sfx.fanfare(); giveSticker(activeProfile(), 'campana'); showMsg('🔔 ¡Tolón, tolón! Suena la campana de la Chiesa Madre.', 3200); if (api.hooks.iglesia) await api.hooks.iglesia(); } });
  interact.push({ id: 'trevi_coin', x: -30, z: 10.6, r: 2.6, label: 'Lanzar una moneda a la fuente', run: () => { sfx.ding(); giveSticker(activeProfile(), 'moneda_trevi'); showMsg('🪙 ¡Plop! Dice la tradición que así vuelves a Roma.', 3400); } });

  // ---- Radio de tarantela junto al punto de partida
  const radio = { x: -17, z: 12 };
  const rg = new THREE.Group(); rg.position.set(radio.x, 0, radio.z); scene.add(rg);
  rg.add(block(1.5, 1.0, 0.8, 0x009246, 0, 0.8, 0)); rg.add(block(1.7, 0.3, 1.0, 0xffffff, 0, 0.15, 0)); rg.add(block(0.5, 0.5, 0.1, 0xce2b37, -0.4, 0.8, 0.42, false)); rg.add(block(0.5, 0.5, 0.1, 0xce2b37, 0.4, 0.8, 0.42, false)); rg.add(block(0.3, 0.3, 0.1, 0xffffff, 0, 1.15, 0.42, false));
  rg.userData.note = block(0.3, 0.3, 0.1, 0xff4fa3, 0, 2.0, 0, false); rg.add(rg.userData.note); solid(radio.x, radio.z, 1.8, 1.1, 1.3);
  interact.push({ id: 'radio', x: radio.x, z: radio.z, r: 2.2, label: 'la radio' });

  S.build(scene); G.build(scene);

  const heightAt = () => 0;
  const paintMinimap = (b, W, k, off) => {
    b.fillStyle = '#2a9df4'; b.fillRect((SEA.x0 + off) * k, 0, (SEA.x1 - SEA.x0) * k, W);
    b.fillStyle = '#e9dcc0'; b.fillRect((-58 + off) * k, (-48 + off) * k, 46 * k, 26 * k); b.fillRect((-13 + off) * k, (-50 + off) * k, 25 * k, 20 * k);
    b.fillStyle = '#6b6560'; b.fillRect((-58 + off) * k, (21 + off) * k, 70 * k, 8 * k);
    b.fillStyle = '#e8d3a8'; b.fillRect((24 + off) * k, (-8 + off) * k, 34 * k, 40 * k);
    b.fillStyle = '#a855f7'; b.fillRect((4 + off) * k, (11 + off) * k, 6 * k, 6 * k);
  };

  const porch = { minX: 1e6, maxX: 1e6 + 1, minZ: 1e6, maxZ: 1e6 + 1 };
  let t = 0;
  function update(dt) {
    t += dt;
    for (const a of anims) a(dt, t);
    flags.forEach((f, i) => { f.rotation.y = Math.sin(t * 3 + i) * 0.12; });
    boats.forEach((b) => { b.g.position.y = Math.sin(t * 1.6 + b.ph) * 0.12; b.g.rotation.z = Math.sin(t * 1.2 + b.ph) * 0.05; });
    musicians.forEach((m) => m.animate(dt, 0, false));
    return false;
  }

  Object.assign(api, { colliders, spawn: meta.spawn, sun, radio, porch, radioNote: rg.userData.note, update, decorSlots: [], dogBed: { x: 0, z: 0 },
    heightAt, interact, hidden, zones: ZONES, boat: null, houseBounds: null, paintMinimap, chins: [],
    spots: { vespa: vespaSpot, pizzeria, portalRome, portalDelia, mirador, murales, iglesia: { x: CH.x, z: CH.z + 9.6 }, coliseo: { x: CX, z: CZ + 2 }, altare: { x: AX, z: -30.4 }, trevi: { x: -30, z: 10.8 }, navona: { x: NV.x, z: NV.z + 7 }, foro: { x: -18, z: -23.6 }, party: { x: 42, z: 17 }, delia: { x: 42, z: 20 }, nonna: { x: 36, z: 4 } },
    parked: vespas, makeVespa });
  return api;
}
