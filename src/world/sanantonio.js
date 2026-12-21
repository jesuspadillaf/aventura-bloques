// Mundo 1: San Antonio de juguete (mapa de 124 x 124). Cada mundo exporta build(scene) y meta,
// así agregar Santiago o Venezuela es crear un archivo nuevo en src/world/ con la misma forma.
import * as THREE from '../../lib/three.module.js';
import { COLORS } from '../config.js';
import { block, mat } from '../characters/voxel.js';
import { createBatch } from './batch.js';
import * as Z from './zones.js';
import { buildMuseum } from './museo.js';

function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const meta = { id: 'sanantonio', nombre: 'San Antonio', spawn: { x: 0, z: 8 } };

// Zonas (para avisos en pantalla y minimapa)
export const ZONES = [
  { id: 'casa', name: 'La casa', icon: '🏠', color: '#ff4fa3', rect: [-14, -12, 14, 15] },
  { id: 'mision', name: 'La misión antigua', icon: '⛪', color: '#ff9a5c', rect: [-54, -36, -18, 6] },
  { id: 'plaza', name: 'La plaza de la Fiesta', icon: '🎉', color: '#ffd23f', rect: [20, -6, 52, 24] },
  { id: 'rio', name: 'El paseo del río', icon: '🌊', color: '#19c3ff', rect: [-60, 24, 60, 44] },
  { id: 'parque', name: 'El parque', icon: '🛝', color: '#00c853', rect: [-36, 43, 8, 60] },
  { id: 'torre', name: 'La torre', icon: '🗼', color: '#a855f7', rect: [16, 42, 32, 58] },
];

export function build(scene) {
  const colliders = [], anims = [], interact = [], hidden = [], bridges = [];
  const S = createBatch(), G = createBatch({ basic: true });
  const solid = (cx, cz, w, d, h) => colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, h });
  const rand = rng(7);
  const api = { riding: null, rideExit: null, exitTo: null, rideTick: null };
  const ctx = { scene, S, G, solid, rand, anims, interact, hidden, bridges, colliders, reserved: [], api };

  // ---- Cielo, niebla y luces
  scene.background = new THREE.Color(COLORS.sky);
  scene.fog = new THREE.Fog(COLORS.fog, 80, 190);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x7fe0a0, 1.25));
  const sun = new THREE.DirectionalLight(0xfff2cc, 2.0);
  sun.position.set(14, 24, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 90;
  sun.shadow.bias = -0.0006;
  scene.add(sun, sun.target);

  // ---- Mar, arena, pasto y canal
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat(COLORS.water));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.2; scene.add(sea);
  const F = { cast: false };
  S.add(160, 0.5, 105, COLORS.sand, 0, -0.25, -22.5, F);               // arena norte (z -75..30)
  S.add(160, 0.5, 37, COLORS.sand, 0, -0.25, 56.5, F);                  // arena sur (z 38..75)
  S.add(160, 0.4, 8, COLORS.sand, 0, -0.8, 34, F);                      // fondo del canal
  S.add(160, 0.45, 8, COLORS.water, 0, -0.375, 34, F);                  // agua del canal
  S.add(124, 0.5, 88, COLORS.grass, 0, -0.24, -18, F);                  // pasto norte (z -62..26)
  S.add(124, 0.5, 20, COLORS.grass, 0, -0.24, 52, F);                   // pasto sur (z 42..62)


  // ---- La casa de la familia (frente hacia +Z)
  const HZ = -8, HW = 10, HD = 7, WH = 4, T = 0.4;
  const fz = HZ + HD / 2;                                                           // cara frontal (z = -4.5)
  const iMinX = -HW / 2 + T, iMaxX = HW / 2 - T, iMinZ = HZ - HD / 2 + T, iMaxZ = fz - T; // medidas interiores
  const house = new THREE.Group(); scene.add(house);
  const shell = new THREE.Group(); house.add(shell);   // muros: bajan ("casa de muñecas") cuando ella está adentro
  const roof = new THREE.Group(); house.add(roof);     // techo: se esconde cuando ella está adentro
  const wallColliders = [];
  function wallSolid(minX, maxX, minZ, maxZ) { const c = { minX, maxX, minZ, maxZ, h: 99, ch: 10 }; colliders.push(c); wallColliders.push(c); }

  // Muros (el frente tiene un hueco de 2,2 para la puerta)
  const doorW = 2.2, sideW = (HW - doorW) / 2;
  shell.add(block(HW, WH, T, COLORS.wall, 0, WH / 2, HZ - HD / 2 + T / 2));               // fondo
  shell.add(block(T, WH, HD, COLORS.wall, -HW / 2 + T / 2, WH / 2, HZ));                   // izquierda
  shell.add(block(T, WH, HD, COLORS.wall, HW / 2 - T / 2, WH / 2, HZ));                    // derecha
  shell.add(block(sideW, WH, T, COLORS.wall, -(doorW / 2 + sideW / 2), WH / 2, fz - T / 2)); // frente izq.
  shell.add(block(sideW, WH, T, COLORS.wall, (doorW / 2 + sideW / 2), WH / 2, fz - T / 2));  // frente der.
  shell.add(block(doorW, WH - 2.8, T, COLORS.wall, 0, 2.8 + (WH - 2.8) / 2, fz - T / 2));    // dintel
  wallSolid(-HW / 2, HW / 2, HZ - HD / 2, HZ - HD / 2 + T);
  wallSolid(-HW / 2, -HW / 2 + T, HZ - HD / 2, fz);
  wallSolid(HW / 2 - T, HW / 2, HZ - HD / 2, fz);
  wallSolid(-HW / 2, -doorW / 2, fz - T, fz);
  wallSolid(doorW / 2, HW / 2, fz - T, fz);
  // Cornisa y zócalo por fuera
  shell.add(block(HW + 0.3, 0.3, T + 0.3, COLORS.wallTrim, 0, WH, HZ - HD / 2 + T / 2 - 0.15));
  shell.add(block(T + 0.3, 0.3, HD + 0.3, COLORS.wallTrim, -HW / 2 + T / 2 - 0.15, WH, HZ));
  shell.add(block(T + 0.3, 0.3, HD + 0.3, COLORS.wallTrim, HW / 2 - T / 2 + 0.15, WH, HZ));
  shell.add(block(HW + 0.3, 0.3, T + 0.3, COLORS.wallTrim, 0, WH, fz - T / 2 + 0.15));
  shell.add(block(HW + 0.3, 0.35, 0.3, COLORS.wallTrim, 0, 0.17, HZ - HD / 2 - 0.15));
  shell.add(block(0.3, 0.35, HD + 0.3, COLORS.wallTrim, -HW / 2 - 0.15, 0.17, HZ));
  shell.add(block(0.3, 0.35, HD + 0.3, COLORS.wallTrim, HW / 2 + 0.15, 0.17, HZ));
  shell.add(block(sideW + 0.15, 0.35, 0.3, COLORS.wallTrim, -(doorW / 2 + sideW / 2), 0.17, fz + 0.15));
  shell.add(block(sideW + 0.15, 0.35, 0.3, COLORS.wallTrim, (doorW / 2 + sideW / 2), 0.17, fz + 0.15));
  // Paneles de color por dentro
  const innerBack = 0xffc0e0, innerSide = 0xfff2a8, innerSide2 = 0x9ff0ff;
  shell.add(block(iMaxX - iMinX, WH - 0.1, 0.05, innerBack, 0, WH / 2 - 0.05, iMinZ + 0.025, false));
  shell.add(block(0.05, WH - 0.1, iMaxZ - iMinZ, innerSide, iMinX + 0.025, WH / 2 - 0.05, (iMinZ + iMaxZ) / 2, false));
  shell.add(block(0.05, WH - 0.1, iMaxZ - iMinZ, innerSide2, iMaxX - 0.025, WH / 2 - 0.05, (iMinZ + iMaxZ) / 2, false));
  [-1, 1].forEach((s) => shell.add(block(sideW - T, WH - 0.1, 0.05, innerBack, s * (doorW / 2 + sideW / 2 - T / 2 + 0.0) , WH / 2 - 0.05, iMaxZ - 0.025, false)));
  // Marco de la puerta y hoja abierta (pegada a la pared, para no estorbar el paso)
  shell.add(block(0.15, 2.9, 0.55, COLORS.wallTrim, -doorW / 2 - 0.07, 1.45, fz - T / 2));
  shell.add(block(0.15, 2.9, 0.55, COLORS.wallTrim, doorW / 2 + 0.07, 1.45, fz - T / 2));
  shell.add(block(doorW + 0.3, 0.15, 0.55, COLORS.wallTrim, 0, 2.87, fz - T / 2));
  shell.add(block(1.0, 2.7, 0.12, COLORS.door, -doorW / 2 - 0.65, 1.35, fz + 0.08));
  shell.add(block(0.18, 0.18, 0.1, COLORS.red, -doorW / 2 - 0.25, 1.35, fz + 0.17));
  // Ventanas al frente
  [-3.3, 3.3].forEach((x) => {
    shell.add(block(1.9, 1.7, 0.12, COLORS.wallTrim, x, 2.2, fz + 0.02));
    shell.add(block(1.5, 1.3, 0.16, COLORS.window, x, 2.2, fz + 0.06));
    shell.add(block(0.12, 1.3, 0.2, COLORS.wallTrim, x, 2.2, fz + 0.08));
    shell.add(block(2.2, 0.28, 0.5, COLORS.orange, x, 1.25, fz + 0.3));
    for (let k = 0; k < 4; k++) shell.add(block(0.28, 0.28, 0.28, [COLORS.pink, COLORS.red, COLORS.yellow, COLORS.purple][k], x - 0.75 + k * 0.5, 1.55, fz + 0.3));
  });
  // Cuadros sobre el sofá
  shell.add(block(1.1, 0.9, 0.06, COLORS.wallTrim, 2.2, 2.5, iMinZ + 0.07));
  shell.add(block(0.9, 0.7, 0.07, COLORS.orange, 2.2, 2.5, iMinZ + 0.09));
  shell.add(block(1.1, 0.9, 0.06, COLORS.wallTrim, 3.7, 2.5, iMinZ + 0.07));
  shell.add(block(0.9, 0.7, 0.07, COLORS.blue, 3.7, 2.5, iMinZ + 0.09));

  // Techo escalonado y chimenea
  for (let i = 0; i < 5; i++) {
    const w = HW + 1.6 - i * 2.0, d = HD + 1.6 - i * 1.4;
    roof.add(block(w, 0.55, d, i % 2 ? COLORS.roofDark : COLORS.roof, 0, WH + 0.45 + i * 0.55, HZ));
  }
  roof.add(block(1.1, 2, 1.1, COLORS.pink, 3, WH + 1.8, HZ - 1.2));
  roof.add(block(1.4, 0.25, 1.4, COLORS.wallTrim, 3, WH + 2.9, HZ - 1.2));
  house.add(block(3.4, 0.3, 1.6, COLORS.yellow, 0, 0.15, fz + 1.0));                 // porche
  house.add(block(2.8, 0.3, 0.9, COLORS.pink, 0, 0.05, fz + 1.9));

  // ---- Interior: un cuarto grande (cocina, comedor, sala, rincón del perrito y repisa de adornos)
  const inside = new THREE.Group(); scene.add(inside);
  const add = (b) => { inside.add(b); return b; };
  add(block(HW - 0.2, 0.04, HD - 0.2, 0xffc872, 0, 0.02, HZ, false));                       // piso de madera
  for (let i = 0; i < 7; i++) add(block(HW - 0.6, 0.045, 0.06, 0xf2a43a, 0, 0.023, iMinZ + 0.5 + i * 0.95, false));
  add(block(4.2, 0.03, 3.2, COLORS.magenta, 2.9, 0.055, -8.3, false));                       // alfombra
  add(block(3.6, 0.035, 2.6, COLORS.yellow, 2.9, 0.06, -8.3, false));
  add(block(2.8, 0.04, 2.0, COLORS.pink, 2.9, 0.065, -8.3, false));

  // Cocina (pared del fondo, a la izquierda)
  add(block(1.3, 2.6, 1.0, 0xe8fff6, -3.9, 1.3, -10.5));                                       // refri
  add(block(0.08, 0.9, 0.08, COLORS.blue, -3.35, 1.5, -9.98, false));
  add(block(2.8, 1.0, 1.0, COLORS.blue, -1.9, 0.5, -10.6));                                    // mesón
  add(block(2.9, 0.1, 1.1, COLORS.wallTrim, -1.9, 1.05, -10.6));
  [-2.6, -1.9, -1.2].forEach((x) => add(block(0.16, 0.16, 0.06, COLORS.yellow, x, 0.6, -10.08, false)));
  add(block(1.2, 1.0, 1.0, COLORS.orange, 0.1, 0.5, -10.6));                                   // estufa
  add(block(1.2, 0.08, 1.0, 0x2a2a2a, 0.1, 1.04, -10.6));
  [-0.2, 0.4].forEach((x) => add(block(0.18, 0.18, 0.06, COLORS.red, x, 0.8, -10.08, false)));
  add(block(0.5, 0.3, 0.5, COLORS.magenta, 0.1, 1.23, -10.6));                                 // olla
  solid(-3.9, -10.5, 1.3, 1.0, 2.6); solid(-1.9, -10.6, 2.9, 1.1, 1.1); solid(0.1, -10.6, 1.2, 1.0, 1.1);

  // Comedor (mesa con 4 bancos y fruta)
  add(block(2.4, 0.12, 1.5, COLORS.yellow, -2.4, 1.0, -7.8));
  [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]].forEach(([dx, dz]) => add(block(0.16, 1.0, 0.16, COLORS.trunk, -2.4 + dx, 0.5, -7.8 + dz)));
  add(block(0.5, 0.18, 0.5, COLORS.orange, -2.4, 1.15, -7.8));
  add(block(0.2, 0.2, 0.2, COLORS.red, -2.5, 1.33, -7.8)); add(block(0.2, 0.2, 0.2, COLORS.yellow, -2.3, 1.33, -7.75));
  solid(-2.4, -7.8, 2.4, 1.5, 1.1);
  [[-3.9, -7.8, COLORS.pink], [-0.9, -7.8, COLORS.blue], [-2.4, -9.0, COLORS.purple], [-2.4, -6.6, COLORS.orange]].forEach(([x, z, c]) => {
    add(block(0.6, 0.55, 0.6, c, x, 0.28, z)); solid(x, z, 0.6, 0.6, 0.55);
  });

  // Sala (sofá contra el fondo, mesita sobre la alfombra)
  add(block(3.2, 0.7, 1.2, COLORS.roof, 3.0, 0.35, -10.4));
  add(block(3.2, 0.9, 0.3, COLORS.roofDark, 3.0, 0.95, -10.85));
  add(block(0.3, 0.55, 1.2, COLORS.roofDark, 1.55, 0.95, -10.4)); add(block(0.3, 0.55, 1.2, COLORS.roofDark, 4.45, 0.95, -10.4));
  [[2.2, COLORS.pink], [3.0, COLORS.yellow], [3.8, 0x7be0ff]].forEach(([x, c]) => add(block(0.7, 0.22, 0.8, c, x, 0.8, -10.3)));
  add(block(0.5, 0.5, 0.15, COLORS.purple, 1.9, 1.15, -10.6)); add(block(0.5, 0.5, 0.15, COLORS.green || 0x6be36b, 4.1, 1.15, -10.6));
  solid(3.0, -10.4, 3.2, 1.3, 1.0);
  add(block(1.6, 0.1, 0.9, 0x7be0ff, 2.9, 0.5, -8.3));
  [[-0.65, -0.3], [0.65, -0.3], [-0.65, 0.3], [0.65, 0.3]].forEach(([dx, dz]) => add(block(0.12, 0.5, 0.12, COLORS.wallTrim, 2.9 + dx, 0.25, -8.3 + dz)));
  add(block(0.25, 0.35, 0.25, COLORS.magenta, 2.9, 0.72, -8.3)); add(block(0.3, 0.2, 0.3, COLORS.orange, 2.9, 0.98, -8.3));
  solid(2.9, -8.3, 1.6, 0.9, 0.6);

  // Repisa para los adornos que se compran (pared derecha)
  const shelfX = 4.3, shelfZ = -6.8, decorSlots = [];
  add(block(0.1, 2.6, 2.7, COLORS.trunk, 4.5, 1.3, shelfZ));
  [-1.3, 1.3].forEach((dz) => add(block(0.6, 2.6, 0.12, COLORS.trunk, shelfX, 1.3, shelfZ + dz)));
  [0.35, 1.05, 1.75, 2.5].forEach((y, i) => {
    add(block(0.6, 0.1, 2.7, [COLORS.yellow, COLORS.pink, 0x7be0ff, COLORS.orange][i], shelfX, y, shelfZ));
    if (i < 3) for (let k = 0; k < 3; k++) decorSlots.push({ x: shelfX, y: y + 0.05, z: shelfZ - 0.85 + k * 0.85 });
  });
  // algunos adornos de ejemplo
  add(block(0.3, 0.45, 0.3, COLORS.leaf, shelfX, 0.6, shelfZ - 0.85));  add(block(0.14, 0.14, 0.14, COLORS.pink, shelfX, 0.9, shelfZ - 0.85)); // cacto
  add(block(0.35, 0.35, 0.35, COLORS.red, shelfX, 1.28, shelfZ));                                                                            // pelota
  add(block(0.3, 0.3, 0.1, COLORS.yellow, shelfX, 1.98, shelfZ + 0.85));                                                                    // estrella
  solid(shelfX, shelfZ, 0.7, 2.7, 2.6);

  // Rincón del perrito (cama y hueso) y plantas
  const dogBed = { x: -3.7, z: -5.9 };
  add(block(1.5, 0.25, 1.2, COLORS.magenta, dogBed.x, 0.13, dogBed.z));
  add(block(1.2, 0.18, 0.9, COLORS.yellow, dogBed.x, 0.3, dogBed.z));
  add(block(0.5, 0.12, 0.14, COLORS.wallTrim, dogBed.x + 0.1, 0.45, dogBed.z + 0.1, false));
  solid(dogBed.x, dogBed.z, 1.5, 1.2, 0.3);
  [[-4.1, -10.2 + 0.0 - 0.0 + 0.0], [4.15, -5.4]].forEach(([x, z], i) => {
    if (i === 0) return;
    add(block(0.6, 0.5, 0.6, COLORS.orange, x, 0.25, z)); solid(x, z, 0.6, 0.6, 0.5);
    for (let k = 0; k < 4; k++) add(block(0.18, 0.7 + k * 0.15, 0.18, k % 2 ? COLORS.leaf : COLORS.leafDark, x + Math.sin(k * 1.6) * 0.18, 0.7 + (0.7 + k * 0.15) / 2, z + Math.cos(k * 1.6) * 0.18));
  });
  [[-4.1, -5.4]].forEach(([x, z]) => {
    add(block(0.6, 0.5, 0.6, COLORS.pink, x, 0.25, z)); solid(x, z, 0.6, 0.6, 0.5);
    for (let k = 0; k < 4; k++) add(block(0.18, 0.7 + k * 0.15, 0.18, k % 2 ? COLORS.leafDark : COLORS.leaf, x + Math.sin(k * 1.6) * 0.18, 0.7 + (0.7 + k * 0.15) / 2, z + Math.cos(k * 1.6) * 0.18));
  });

  // Corte de "casa de muñecas": al entrar bajan los muros y se oculta el techo.
  let cut = 0;
  function updateHouse(dt, p) {
    const isIn = p.x > -HW / 2 - 0.3 && p.x < HW / 2 + 0.3 && p.z > HZ - HD / 2 - 0.3 && p.z < fz - 0.1;
    roof.visible = !isIn;
    cut += ((isIn ? 1 : 0) - cut) * Math.min(1, dt * 8);
    shell.scale.y = 1 - 0.68 * cut;
    const camH = isIn ? WH * shell.scale.y : 10;
    for (const c of wallColliders) c.ch = camH;
    return isIn;
  }

  // Radio de la fiesta junto a la puerta: con ✋ cerca se enciende la música tex-mex.
  const radio = { x: 3.4, z: fz + 1.4 };
  const rg = new THREE.Group(); rg.position.set(radio.x, 0, radio.z); scene.add(rg);
  rg.add(block(1.3, 0.8, 0.7, COLORS.red, 0, 0.7 + 0.0, 0));
  rg.add(block(1.5, 0.35, 0.9, COLORS.yellow, 0, 0.17, 0));
  rg.add(block(0.7, 0.5, 0.05, COLORS.orange, -0.25, 0.7, 0.37, false));
  rg.add(block(0.22, 0.22, 0.08, COLORS.wallTrim, 0.4, 0.82, 0.37, false));
  rg.add(block(0.22, 0.22, 0.08, 0x7be0ff, 0.4, 0.55, 0.37, false));
  rg.add(block(0.06, 0.9, 0.06, COLORS.wallTrim, 0.5, 1.5, -0.1));
  rg.add(block(0.2, 0.2, 0.2, COLORS.magenta, 0.5, 2.0, -0.1));
  rg.userData.note = block(0.3, 0.3, 0.1, COLORS.pink, 0, 1.8, 0, false); rg.add(rg.userData.note);
  solid(radio.x, radio.z, 1.5, 0.9, 1.2);

  // ---- Camino de piedras de colores desde la reja hasta el puente
  for (let i = 0; i < 6; i++) S.add(2.2, 0.08, 1.5, COLORS.stone[i % 4], (i % 2 ? 0.25 : -0.25), 0.04, fz + 3.0 + i * 1.8, { cast: false });
  for (let z = 15.5; z < 26; z += 1.8) S.add(2.2, 0.08, 1.5, COLORS.stone[(z * 3 | 0) % 4], ((z * 3 | 0) % 2 ? 0.25 : -0.25), 0.04, z, { cast: false });

  // ---- Reja del jardín con portón abierto en el centro (picos de colores)
  const gx0 = -13, gx1 = 13, gz0 = -11.2, gz1 = 14;
  const picket = [COLORS.pink, COLORS.yellow, 0x7be0ff, COLORS.wallTrim, COLORS.orange];
  function fence(x0, z0, x1, z1) {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(len / 0.9);
    const horiz = Math.abs(z1 - z0) < 0.01;
    for (let i = 0; i <= n; i++) { const t = i / n; S.add(0.3, 1.1, 0.3, picket[i % picket.length], x0 + (x1 - x0) * t, 0.55, z0 + (z1 - z0) * t); }
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    S.add(horiz ? len : 0.16, 0.14, horiz ? 0.16 : len, COLORS.wallTrim, mx, 0.8, mz);
    solid(mx, mz, horiz ? len : 0.4, horiz ? 0.4 : len, 1.1);
  }
  fence(gx0, gz0, gx1, gz0); fence(gx0, gz0, gx0, gz1); fence(gx1, gz0, gx1, gz1);
  fence(gx0, gz1, -2.5, gz1); fence(2.5, gz1, gx1, gz1);
  [-2.5, 2.5].forEach((x) => { S.add(0.6, 1.9, 0.6, COLORS.red, x, 0.95, gz1); solid(x, gz1, 0.6, 0.6, 1.9); });
  [[-9, -4, 7], [9.5, -3, 6], [-10, 10, 6], [10.5, 11, 7]].forEach(([x, z, h]) => Z.palm(ctx, x, z, h));
  for (let i = 0; i < 40; i++) { const x = (rand() - 0.5) * 24, z = -10 + rand() * 24; if (Math.abs(x) < 2.4 && z > -4) continue; if (x > -6 && x < 6 && z > -12 && z < -4) continue; Z.flower(ctx, x, z); }

  // ---- Zonas
  Z.river(ctx); Z.mission(ctx); const museum = buildMuseum(ctx); Z.plaza(ctx); Z.park(ctx); Z.tower(ctx);
  interact.push({ id: 'radio', x: radio.x, z: radio.z, r: 1.9, label: 'la radio' });
  ctx.reserved.push({ minX: -15, maxX: 15, minZ: -13, maxZ: 28 }, { minX: -56, maxX: -17, minZ: -38, maxZ: 8 }, { minX: 19, maxX: 53, minZ: -8, maxZ: 26 },
    { minX: -62, maxX: 62, minZ: 23, maxZ: 46 }, { minX: -37, maxX: 33, minZ: 43, maxZ: 62 });
  Z.scatter(ctx);

  S.build(scene); G.build(scene);

  // ---- Altura del suelo (puentes de arco)
  const heightAt = (x, z) => {
    for (const b of bridges) if (Math.abs(x - b.x) < b.half && z > b.z0 && z < b.z1) return b.h(z);
    return 0;
  };

  // Zona del porche: al pisarla suena una mini fiesta.
  const porch = { minX: -1.8, maxX: 1.8, minZ: fz - 0.3, maxZ: fz + 1.9 };

  let t = 0;
  function update(dt, playerPos) {
    t += dt;
    for (const a of anims) a(dt, t);
    museum.update(dt, playerPos);
    if (api.rideTick) api.rideTick(dt, playerPos);
    return updateHouse(dt, playerPos);
  }
  return Object.assign(api, { colliders, spawn: meta.spawn, sun, radio, porch, radioNote: rg.userData.note, update, decorSlots, dogBed,
    heightAt, interact, hidden, zones: ZONES, boat: ctx.boat, spots: ctx.spots || {}, houseBounds: { minX: -HW / 2, maxX: HW / 2, minZ: HZ - HD / 2, maxZ: fz } });
}
