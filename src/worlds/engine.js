// Motor común de los mundos "de ficha": suelo, cielo, calles, letreros, árboles, animales y monumentos de bloques.
// Cada país es un archivo en src/worlds/ con datos y una función build(k) que usa estas herramientas.
import * as THREE from '../../lib/three.module.js';
import { COLORS } from '../config.js';
import { block, buildPerson } from '../characters/voxel.js';
import { createBatch } from '../world/batch.js';
import { suave, ambientar } from '../world/suave.js';
import * as Z from '../world/zones.js';
import { sfx } from '../audio.js';
import { showMsg } from '../ui.js';
import { activeProfile } from '../save.js';
import { giveSticker } from '../play.js';

function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function canvasTex(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function signTex(text, sub, bg, fg) {
  return canvasTex(512, 160, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 512, 160); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, 496, 144);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const fit = (s, fs, weight, max) => { g.font = `${weight} ${fs}px system-ui, sans-serif`; while (g.measureText(s).width > max && fs > 16) { fs -= 2; g.font = `${weight} ${fs}px system-ui, sans-serif`; } };
    fit(text, 64, 800, 460); g.fillText(text, 256, sub ? 62 : 82);
    if (sub) { fit(sub, 32, 600, 460); g.fillText(sub, 256, 120); }
  });
}

export function buildWorld(scene, spec) {
  const api = { hooks: {}, riding: null, rideExit: null };
  suave.activo = !!spec.suave && !/[?&]suave=0/.test(location.search); // hay que fijarlo antes de crear cualquier pieza
  const waters = [];
  const colliders = [], anims = [], interact = [], reserved = [];
  const S = createBatch(), G = createBatch({ basic: true });
  const solid = (cx, cz, w, d, h) => colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, h });
  const rand = rng(spec.seed || 5);
  const ctx = { scene, S, G, solid, rand, anims, interact, hidden: [], bridges: [], colliders, reserved };
  const F = { cast: false };
  const roads = [], paved = [];
  const heightAt = spec.heightAt || (() => 0);

  const plane = (w, h, map, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m;
  };

  const k = {
    scene, solid, rand, interact, colliders, heightAt,
    box: (w, h, d, c, x, y, z, o) => S.add(w, h, d, c, x, y, z, o),
    glow: (w, h, d, c, x, y, z, o) => G.add(w, h, d, c, x, y, z, o),
    /** Edificio macizo apoyado en el suelo, con colisión. */
    house(x, z, w, h, d, c, roof) { S.add(w, h, d, c, x, h / 2, z); if (roof != null) S.add(w + 0.4, 0.5, d + 0.4, roof, x, h + 0.25, z); solid(x, z, w, d, 99); },
    /** Ventanas pintadas en la cara sur (+z) de un edificio. */
    windows(x, z, w, h, c = 0x3a5a8c, step = 2.2) { for (let px = -w / 2 + 1.2; px <= w / 2 - 1; px += step) for (let y = 1.6; y < h - 0.8; y += 2.2) G.add(0.9, 1.1, 0.08, c, x + px, y, z + 0.05); },
    /** Cúpula escalonada. */
    dome(x, y, z, r, c, tip) { for (let i = 0; i < 6; i++) { const w = 2 * r * Math.cos((i / 6) * 1.45); S.add(w, r / 4.2, w, c, x, y + i * (r / 4.2) + r / 8.4, z); S.add(w * 0.72, r / 4.2, w * 1.08, c, x, y + i * (r / 4.2) + r / 8.4, z); } if (tip != null) { S.add(0.25, r * 0.7, 0.25, tip, x, y + r * 1.6, z); S.add(0.6, 0.6, 0.6, tip, x, y + r * 2.0, z); } },
    /** Cilindro aproximado con dos cajas cruzadas. */
    drum(x, y, z, r, h, c) { S.add(r * 2, h, r * 1.2, c, x, y + h / 2, z); S.add(r * 1.2, h, r * 2, c, x, y + h / 2, z); S.add(r * 1.65, h - 0.02, r * 1.65, c, x, y + h / 2, z); },
    pyramid(x, z, base, h, c, c2 = c, n = 10) { for (let i = 0; i < n; i++) { const w = base * (1 - i / n); S.add(w, h / n + 0.02, w, i % 2 ? c2 : c, x, (i + 0.5) * h / n, z); } solid(x, z, base * 0.92, base * 0.92, 99); },
    /** Montaña de fondo (fuera del área de juego). */
    mountain(x, z, base, h, c, snow) { const n = 7; for (let i = 0; i < n; i++) { const w = base * (1 - (i / n) * 0.82); (snow && i >= n - 2 ? G : S).add(w, h / n + 0.05, w * 0.8, snow && i >= n - 2 ? snow : c, x + (rand() - 0.5) * 2, (i + 0.5) * h / n, z + (rand() - 0.5) * 2, F); } },
    water(x0, z0, x1, z1, c = 0x2bb8e8) { S.add(x1 - x0, 0.06, z1 - z0, c, (x0 + x1) / 2, 0.035, (z0 + z1) / 2, F); for (let i = 0; i < (x1 - x0) * (z1 - z0) / 22; i++) G.add(1.1, 0.02, 0.16, 0xdff6ff, x0 + 1 + rand() * (x1 - x0 - 2), 0.08, z0 + 0.5 + rand() * (z1 - z0 - 1)); reserved.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1 }); waters.push([x0, z0, x1, z1]); },
    paving(x0, z0, x1, z1, c, y = 0.03) { paved.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1 }); S.add(x1 - x0, 0.06, z1 - z0, c, (x0 + x1) / 2, y, (z0 + z1) / 2, F); },
    road(x0, z0, x1, z1, c = 0x55585e) { S.add(x1 - x0, 0.06, z1 - z0, c, (x0 + x1) / 2, 0.045, (z0 + z1) / 2, F); roads.push([x0, z0, x1, z1]); reserved.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1 }); },
    reserve(x0, z0, x1, z1) { reserved.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1 }); },
    sign(text, sub, x, y, z, ry = 0, w = 6, bg = '#162447', fg = '#ffffff') { return plane(w, w * 160 / 512, signTex(text, sub, bg, fg), x, y, z, ry); },
    /** Letrero con dos postes. */
    board(text, sub, x, z, ry = 0, bg, fg) { const c = Math.cos(ry), s = Math.sin(ry); for (const d of [-2.4, 2.4]) { S.add(0.2, 2.6, 0.2, 0x6b4a2a, x + c * d, 1.3, z - s * d); solid(x + c * d, z - s * d, 0.4, 0.4, 99); } k.sign(text, sub, x, 3.2, z, ry, 5.6, bg, fg); },
    paint: (paint, w, h, x, y, z, ry = 0, tw = 256, th = 192) => plane(w, h, canvasTex(tw, th, paint), x, y, z, ry),
    flag(paint, x, z, h = 8, w = 3.2) {
      S.add(0.2, h, 0.2, 0xcfd6e0, x, h / 2, z); S.add(0.34, 0.34, 0.34, 0xffc928, x, h + 0.1, z); solid(x, z, 0.5, 0.5, 99);
      const f = plane(w, w * 2 / 3, canvasTex(300, 200, paint), x + w / 2 + 0.1, h - w / 3 - 0.2, z);
      anims.push((dt, t) => { f.rotation.y = Math.sin(t * 3 + x) * 0.12; });
    },
    person(x, z, ry, opts, y = 0) { const p = buildPerson(opts); p.group.position.set(x, y, z); p.group.rotation.y = ry; scene.add(p.group); anims.push((dt) => p.animate(dt, 0, false)); solid(x, z, 0.8, 0.8, 99); return p; },
    mesh: (w, h, d, c, x, y, z, cast = true) => { const m = block(w, h, d, c, x, y, z, cast); scene.add(m); return m; },
    anim: (fn) => anims.push(fn),
    /** Cosa que se puede tocar con ✋: muestra un dato y da calcomanía. */
    info(id, x, z, label, msg, sticker, r = 3.2) { interact.push({ id, x, z, r, label, run: () => { sfx.pop(); if (sticker) giveSticker(activeProfile(), sticker); showMsg(msg, 4200); } }); },
    bench: (x, z, rot = 0, c = 0xffb300) => Z.bench(ctx, x, z, rot, c),
    table: (x, z, c = 0xff4fa3) => Z.umbrellaTable(ctx, x, z, c),
    lamp: (x, z) => Z.lamp(ctx, x, z),
    flower: (x, z) => Z.flower(ctx, x, z),
    palm: (x, z, h = 6) => Z.palm(ctx, x, z, h),
    oak: (x, z, s = 1) => Z.oak(ctx, x, z, s),
    cactus: (x, z) => Z.nopal(ctx, x, z),
    pine(x, z, s = 1) { S.add(0.6 * s, 2 * s, 0.6 * s, 0x6b4a2a, x, s, z); [3.8, 3, 2.2, 1.2].forEach((w, i) => S.add(w * s, 1.5 * s, w * s, i % 2 ? 0x246b43 : 0x1f5a3a, x, (2.6 + i * 1.35) * s, z)); solid(x, z, 0.9 * s, 0.9 * s, 99); },
    /** Árbol con copa de color (cerezo, araguaney, jacarandá…). */
    tree(x, z, leaf, s = 1) { S.add(0.6 * s, 3 * s, 0.6 * s, 0x7a4a2a, x, 1.5 * s, z); S.add(3.6 * s, 1.6 * s, 3.6 * s, leaf, x, 3.6 * s, z); S.add(2.6 * s, 1.4 * s, 2.6 * s, leaf, x + 0.3 * s, 4.9 * s, z - 0.2 * s); solid(x, z, 0.9 * s, 0.9 * s, 99); },
    bamboo(x, z) { for (let i = 0; i < 6; i++) { const px = x + (rand() - 0.5) * 2, pz = z + (rand() - 0.5) * 2, h = 3.5 + rand() * 2.5; S.add(0.18, h, 0.18, 0x6fbf4a, px, h / 2, pz); S.add(0.7, 0.12, 0.3, 0x8ee05a, px + 0.3, h - 0.3, pz, F); S.add(0.3, 0.12, 0.7, 0x8ee05a, px, h - 1.2, pz + 0.3, F); } solid(x, z, 2, 2, 99); },
    animal(type, x, z, ry = 0) { const m = makeAnimal(type); m.g.position.set(x, 0, z); m.g.rotation.y = ry; scene.add(m.g); const ph = rand() * 6; anims.push((dt, t) => m.tick(t + ph)); solid(x, z, m.w, m.w, m.solidH || 99); return m.g; },
  };

  // ---- Cielo, luces y suelo
  scene.background = new THREE.Color(spec.sky || 0x8fd0ff);
  scene.fog = new THREE.Fog(spec.fog || 0xe4f2ff, 150, 360);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9d8a0, 1.25));
  const sun = new THREE.DirectionalLight(0xfff1cf, 2.0);
  sun.position.set(14, 24, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 90; sun.shadow.bias = -0.0006;
  scene.add(sun, sun.target);
  const [g1, g2] = spec.ground;
  for (let x = -62; x < 62; x += 8) for (let z = -62; z < 62; z += 8) S.add(8, 0.2, 8, ((x + z) / 8) & 1 ? g1 : g2, x + 4, -0.1, z + 4, F);
  S.add(420, 0.2, 420, spec.outside || g2, 0, -0.35, 0, F);

  // Plaza central y calles comunes (los mundos "propios" dibujan su propio mapa)
  if (!spec.own) {
  k.road(-4, -28, 4, 36, spec.street || 0x6d6a70); k.road(-30, 8, 30, 16, spec.street || 0x6d6a70);
  k.paving(-11, 2, 11, 23, spec.plaza || 0xf2e3c2, 0.065); reserved.push({ minX: -12, maxX: 12, minZ: 2, maxZ: 23 });
  }
  if (!spec.own) for (const q of spec.zones) reserved.push({ minX: q.rect[0], maxX: q.rect[2], minZ: q.rect[1], maxZ: q.rect[3] });

  spec.build(k);

  // Cartel de bienvenida, bancas, faroles y banderas de la plaza
  if (!spec.own) {
  for (const x of [-5, 5]) { S.add(0.6, 6, 0.6, 0x40506a, x, 3, 25); solid(x, 25, 0.8, 0.8, 99); }
  S.add(11, 2.6, 0.3, 0x162447, 0, 6.2, 25);
  k.sign(spec.welcome, spec.welcomeSub, 0, 6.2, 24.8, Math.PI, 10.4);
  k.sign('¡VUELVE PRONTO!', 'Come back soon!', 0, 6.2, 25.2, 0, 8);
  [[-7.5, 10, 0], [7.5, 10, 0], [-7.5, 15, Math.PI], [7.5, 15, Math.PI]].forEach(([x, z, r]) => k.bench(x, z, r, spec.accent || 0xff7a1a));
  [[-10, 4], [10, 4], [-10, 21], [10, 21], [-6, -12], [6, -12], [-20, 6], [20, 6]].forEach(([x, z]) => k.lamp(x, z));
  if (spec.flagPaint) { k.flag(spec.flagPaint, -10, 18); k.flag(spec.flagPaint, 7, 18); }
  }

  // Vegetación repartida
  const free = (x, z, m) => !reserved.some((r) => x > r.minX - m && x < r.maxX + m && z > r.minZ - m && z < r.maxZ + m);
  for (let i = 0, n = 0; i < 1500 && n < (spec.trees ?? 30); i++) { const x = (rand() - 0.5) * 114, z = (rand() - 0.5) * 114; if (!free(x, z, 2.5)) continue; n++; spec.tree(k, x, z, n); }
  if (spec.flowers !== false) for (let i = 0, n = 0; i < 900 && n < 55; i++) { const x = (rand() - 0.5) * 114, z = (rand() - 0.5) * 114; if (free(x, z, 0.5)) { k.flower(x, z); n++; } }

  // Radio
  const radio = spec.radio || { x: 8.5, z: 6 };
  const rg = new THREE.Group(); rg.position.set(radio.x, 0, radio.z); scene.add(rg);
  rg.add(block(1.5, 1.0, 0.8, spec.accent || 0xff7a1a, 0, 0.8, 0)); rg.add(block(1.7, 0.3, 1.0, 0x162447, 0, 0.15, 0));
  rg.add(block(0.5, 0.5, 0.1, 0xffffff, -0.4, 0.8, 0.42, false)); rg.add(block(0.5, 0.5, 0.1, 0xffffff, 0.4, 0.8, 0.42, false));
  const note = block(0.3, 0.3, 0.1, 0xff4fa3, 0, 2.0, 0, false); rg.add(note); solid(radio.x, radio.z, 1.8, 1.1, 1.3);
  interact.push({ id: 'radio', x: radio.x, z: radio.z, r: 2.2, label: 'la radio' });

  if (suave.activo) {
    const open = (x, z, m) => free(x, z, m) && !paved.some((r) => x > r.minX - m && x < r.maxX + m && z > r.minZ - m && z < r.maxZ + m) && !heightAt(x, z);
    ambientar(scene, { sky: spec.sky || 0x8fd0ff, anims, rand, free: open, waters });
    // luz más cálida y con más contraste
    scene.children.filter((o) => o.isHemisphereLight).forEach((h) => { h.color.set(0xdcecff); h.groundColor.set(0xd8b98a); h.intensity = 1.15; });
    sun.color.set(0xffe3b0); sun.intensity = 2.3; sun.shadow.radius = 3;
  }
  S.build(scene); G.build(scene);

  const paintMinimap = (b, W, kk, off) => { for (const [x0, z0, x1, z1] of roads) { b.fillStyle = '#6d6a70'; b.fillRect((x0 + off) * kk, (z0 + off) * kk, (x1 - x0) * kk, (z1 - z0) * kk); } };
  let t = 0;
  function update(dt) { t += dt; for (const a of anims) a(dt, t); return false; }

  Object.assign(api, {
    colliders, spawn: spec.spawn || { x: 0, z: 12 }, sun, radio, porch: { minX: 1e6, maxX: 1e6 + 1, minZ: 1e6, maxZ: 1e6 + 1 }, radioNote: note, update,
    decorSlots: [], dogBed: { x: 0, z: 0 }, heightAt, interact, hidden: [], zones: spec.zones, boat: null, houseBounds: null,
    paintMinimap: spec.paintMinimap || paintMinimap, chins: [], spots: spec.spots,
  });
  return api;
}

/** Animales de bloques. Devuelve { g, w (ancho de colisión), tick(t) }. */
function makeAnimal(type) {
  const g = new THREE.Group(), head = new THREE.Group();
  const add = (w, h, d, c, x, y, z, to = g) => to.add(block(w, h, d, c, x, y, z, false));
  const legs = (w, h, c, dx, dz) => [[-dx, dz], [dx, dz], [-dx, -dz], [dx, -dz]].forEach(([x, z]) => add(w, h, w, c, x, h / 2, z));
  const eyes = (y, z, dx) => { add(0.1, 0.1, 0.05, 0x111111, -dx, y, z, head); add(0.1, 0.1, 0.05, 0x111111, dx, y, z, head); };
  let w = 1.4, hy = 0, sway = 0.25, hop = false;
  g.add(head);
  if (type === 'panda') {
    add(1.3, 1.2, 1.1, 0xffffff, 0, 0.85, 0); legs(0.42, 0.45, 0x1d1d22, 0.45, 0.35); add(1.34, 0.45, 0.5, 0x1d1d22, 0, 1.1, 0.25);
    hy = 1.75; add(0.9, 0.8, 0.8, 0xffffff, 0, 0, 0, head); [-0.32, 0.32].forEach((x) => { add(0.28, 0.28, 0.2, 0x1d1d22, x, 0.48, 0, head); add(0.24, 0.3, 0.06, 0x1d1d22, x * 0.7, 0.05, 0.41, head); }); add(0.18, 0.12, 0.08, 0x1d1d22, 0, -0.16, 0.43, head);
    add(0.12, 0.9, 0.12, 0x6fbf4a, 0.45, 1.2, 0.7); head.position.z = 0.3;
  } else if (type === 'camel') {
    add(1.1, 1.0, 2.4, 0xd2a260, 0, 1.9, 0); add(0.8, 0.7, 0.8, 0xc08f4e, 0, 2.7, -0.2); legs(0.3, 1.5, 0xb98748, 0.35, 0.9); add(0.5, 1.4, 0.5, 0xd2a260, 0, 2.6, 1.4);
    hy = 3.45; add(0.6, 0.55, 1.0, 0xd2a260, 0, 0, 0.2, head); eyes(0.1, 0.72, 0.2); head.position.z = 1.45; add(1.15, 0.2, 0.9, 0xc0392b, 0, 2.45, -0.2); w = 2.2; sway = 0.12;
  } else if (type === 'elephant') {
    add(2.2, 1.9, 2.8, 0x9aa3ad, 0, 2.1, 0); legs(0.65, 1.2, 0x8a939d, 0.7, 0.95); add(2.25, 0.2, 1.4, 0xd6246e, 0, 3.12, -0.1); add(2.3, 0.5, 0.1, 0xffc928, 0, 2.8, -0.1);
    hy = 2.6; add(1.4, 1.4, 1.0, 0x9aa3ad, 0, 0, 0.2, head); [-1, 1].forEach((s) => { add(0.18, 1.3, 0.9, 0x8a939d, s * 0.85, 0.05, 0, head); add(0.14, 0.14, 0.7, 0xf6efe0, s * 0.45, -0.55, 0.95, head); }); add(0.42, 1.0, 0.42, 0x9aa3ad, 0, -0.75, 0.85, head); add(0.34, 0.8, 0.34, 0x8a939d, 0, -1.55, 0.95, head); eyes(0.2, 0.72, 0.42); head.position.z = 1.5; w = 2.8; sway = 0.1;
  } else if (type === 'kangaroo') {
    const b = block(0.8, 1.4, 0.8, 0xc47f4a, 0, 1.25, 0, false); b.rotation.x = 0.25; g.add(b); add(0.5, 0.8, 0.1, 0xe8c39a, 0, 1.2, 0.5); [-0.32, 0.32].forEach((x) => { add(0.3, 0.6, 0.5, 0xb06f3c, x, 0.55, -0.1); add(0.26, 0.16, 0.8, 0xb06f3c, x, 0.1, 0.2); add(0.14, 0.5, 0.14, 0xc47f4a, x, 1.5, 0.55); });
    add(0.3, 0.3, 1.4, 0xb06f3c, 0, 0.35, -0.85); hy = 2.25; add(0.55, 0.5, 0.7, 0xc47f4a, 0, 0, 0.1, head); [-0.18, 0.18].forEach((x) => add(0.14, 0.45, 0.1, 0xb06f3c, x, 0.45, -0.05, head)); eyes(0.08, 0.47, 0.18); head.position.z = 0.35; hop = true;
  } else if (type === 'koala') {
    add(0.5, 3, 0.5, 0xe8e0d0, 0, 1.5, 0); add(2.6, 1.2, 2.6, 0x7fae6a, 0, 3.6, 0); add(0.7, 0.8, 0.6, 0x9ba3ad, 0, 1.6, 0.45);
    hy = 2.25; add(0.65, 0.55, 0.5, 0x9ba3ad, 0, 0, 0, head); [-0.42, 0.42].forEach((x) => add(0.3, 0.3, 0.2, 0xc9ced6, x, 0.2, 0, head)); add(0.18, 0.26, 0.1, 0x222222, 0, -0.06, 0.3, head); eyes(0.08, 0.27, 0.18); head.position.z = 0.55; w = 0.8;
  } else if (type === 'monkey') {
    add(0.6, 0.7, 0.5, 0x8a5a36, 0, 0.75, 0); legs(0.2, 0.45, 0x6b4426, 0.22, 0.18); add(0.12, 0.9, 0.12, 0x6b4426, 0, 0.9, -0.45);
    hy = 1.35; add(0.55, 0.5, 0.45, 0x8a5a36, 0, 0, 0, head); add(0.38, 0.32, 0.08, 0xf0c9a0, 0, -0.04, 0.24, head); eyes(0.04, 0.3, 0.1); [-0.32, 0.32].forEach((x) => add(0.14, 0.2, 0.1, 0xf0c9a0, x, 0.04, 0, head)); w = 0.8; hop = true;
  } else if (type === 'peacock' || type === 'macaw' || type === 'toucan') {
    const body = type === 'peacock' ? 0x1565c0 : type === 'macaw' ? 0x1e88e5 : 0x1b1b1f;
    add(0.45, 0.55, 0.7, body, 0, 0.75, 0); [-0.12, 0.12].forEach((x) => add(0.08, 0.5, 0.08, 0xe0a030, x, 0.25, 0));
    if (type === 'peacock') { for (let i = -4; i <= 4; i++) { const f = block(0.28, 1.5, 0.08, 0x00a86b, i * 0.24, 1.55 - Math.abs(i) * 0.07, -0.45, false); f.rotation.z = -i * 0.17; g.add(f); add(0.16, 0.16, 0.1, 0x2d9cff, i * 0.36, 2.15 - Math.abs(i) * 0.13, -0.4); } }
    else { add(0.2, 0.14, 0.9, type === 'macaw' ? 0xffc928 : 0x1b1b1f, 0, 0.55, -0.7); if (type === 'macaw') add(0.46, 0.3, 0.5, 0xffc928, 0, 0.6, 0.12); else add(0.46, 0.25, 0.1, 0xffffff, 0, 0.85, 0.36); }
    hy = 1.25; add(0.35, 0.38, 0.35, body, 0, 0, 0, head); if (type === 'toucan') add(0.16, 0.18, 0.6, 0xff8a1f, 0, -0.02, 0.45, head); else add(0.14, 0.16, 0.22, type === 'macaw' ? 0x222222 : 0xe0a030, 0, -0.04, 0.26, head); eyes(0.07, 0.19, 0.1); head.position.z = 0.3; w = 0.8; sway = 0.5;
  }
  head.position.y = hy;
  return { g, w, tick(t) { head.rotation.y = Math.sin(t * 0.8) * sway; head.rotation.x = Math.sin(t * 0.55) * sway * 0.4; if (hop) g.position.y = Math.max(0, Math.sin(t * 2.6)) * (Math.sin(t * 0.35) > 0.5 ? 0.5 : 0); } };
}
export { COLORS };
