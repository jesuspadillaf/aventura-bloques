// China, mundo propio: se camina sobre la Gran Muralla, desfile del dragón, pandita perdido, pincel y cometa.
import * as THREE from '../../lib/three.module.js';
import { block } from '../characters/voxel.js';
import { star } from './define.js';
import { traceGame, kiteGame } from './juegos.js';

// ---- La muralla: un camino alto que serpentea de oeste a este, con dos escaleras para subir
const SEG = 1.5, RAMPS = [-30, 24];
const cell = (x) => Math.floor(x / SEG) * SEG + SEG / 2;
const wallZ = (x) => -16 + Math.sin(x * 0.07) * 4;
const wallH = (x) => Math.round((3 + Math.sin(x * 0.09) * 0.9) * 5) / 5;
function heightAt(x, z) {
  const cx = cell(x); if (Math.abs(cx) > 50) return 0;
  if (Math.abs(z - wallZ(cx)) <= 2.2) return wallH(cx);
  for (const rx of RAMPS) {
    if (Math.abs(x - rx) > 2.25) continue;
    const step = Math.floor(z - (wallZ(cell(rx)) + 2.2)) + (Math.abs(z - wallZ(cx)) <= 2.2 ? 1 : 0);
    if (step >= -3 && step < 10) return Math.round(wallH(cell(rx)) * (1 - Math.max(0, step) / 10) * 5) / 5;
  }
  return 0;
}

const TOWERS = [-45, -15, 9, 45].map((x) => [cell(x), wallZ(cell(x))]);
const LANTERNS = [[-10, 20], [16, 4], [-26, 40], [20, 44], [-44, 24], [38, 6]];
const GATE = [0, 34], PANDA = [-46, 42], RESERVE = [34, 30], BAMBOO = [[-32, 48], [-34, 20], [-48, 30]], BRUSH = [16, 18], HILL = [42, 0];

const ZONES = [
  ['a', 'La Gran Muralla', '🧱', '#a89880', [-50, -23, 50, -9]], ['b', 'Ciudad Prohibida', '🏯', '#de2910', [-46, -6, -18, 12]],
  ['c', 'El mercado', '🏮', '#ff8a1f', [-24, 26, -8, 38]], ['d', 'Reserva de Pandas', '🐼', '#3a9d5d', [26, 20, 46, 40]],
  ['e', 'Templo del Cielo', '🛕', '#2d6bd6', [-12, 38, 12, 57]], ['plaza', 'Plaza de China', '🐲', '#ff4fa3', [-10, 4, 10, 22]],
].map(([id, name, icon, color, rect]) => ({ id: 'china_' + id, name, icon, color, rect }));

const roof = (k, x, y, z, w, d, c = 0xf2b632) => { k.box(w + 2, 0.5, d + 2, c, x, y, z); k.box(w, 0.6, d, c, x, y + 0.5, z); k.box(w * 0.7, 0.5, d * 0.6, c, x, y + 1.05, z); };

function build(k) {
  k.reserve(-52, -24, 52, -6); for (const rx of RAMPS) k.reserve(rx - 3, -16, rx + 3, 2);
  for (const [x, z] of LANTERNS.concat(BAMBOO, [PANDA, BRUSH, HILL, GATE])) k.reserve(x - 3, z - 3, x + 3, z + 3);
  // muralla con almenas (las almenas evitan caerse)
  for (let x = -50 + SEG / 2; x < 50; x += SEG) {
    const cx = cell(x), z = wallZ(cx), h = wallH(cx);
    k.box(SEG, h, 4.4, Math.floor(x / SEG) % 2 ? 0xb8a78c : 0xae9d83, cx, h / 2, z);
    k.colliders.push({ minX: cx - SEG / 2, maxX: cx + SEG / 2, minZ: z - 2.2, maxZ: z + 2.2, h: -1, ch: h });   // solo para la cámara
    for (const side of [-1, 1]) {
      if (side === 1 && RAMPS.some((rx) => Math.abs(cx - rx) < 3)) continue;
      k.box(SEG * 0.6, 0.8, 0.35, 0x97876f, cx, h + 0.4, z + side * 2.35);
      k.colliders.push({ minX: cx - SEG / 2, maxX: cx + SEG / 2, minZ: z + side * 2.35 - 0.2, maxZ: z + side * 2.35 + 0.2, h: h + 0.9, ch: -1 });
    }
  }
  // escaleras
  for (const rx of RAMPS) { const top = wallH(cell(rx)), z0 = wallZ(cell(rx)) + 2.2; for (let i = 0; i < 10; i++) { const h = Math.round(top * (1 - i / 10) * 5) / 5; k.box(4.5, h, 1, i % 2 ? 0xc9b9a0 : 0xbba98d, rx, h / 2, z0 + i + 0.5); } k.board('Subida a la Muralla', 'Escaleras', rx + 6, z0 + 10, 0); }
  // torres: cuatro postes, techo y brasero
  for (const [x, z] of TOWERS) { const h = wallH(x); for (const dx of [-1.8, 1.8]) for (const dz of [-1.9, 1.9]) k.box(0.3, 3.4, 0.3, 0x8a3b2a, x + dx, h + 1.7, z + dz); roof(k, x, h + 3.6, z, 3.6, 3.8, 0x8a3b2a); k.box(0.9, 0.7, 0.9, 0x3d2b1f, x, h + 0.35, z - 1.2); }
  k.mountain(-44, -86, 60, 26, 0x5a8a5a); k.mountain(-6, -92, 56, 34, 0x4d7d50); k.mountain(34, -84, 58, 24, 0x5a8a5a);
  // Ciudad Prohibida
  { const x = -33, z = 1; k.house(x, z - 1, 20, 6, 8, 0xb5261d); roof(k, x, 6.4, z - 1, 20, 6); k.house(x, z - 1, 12, 9.5, 6, 0xb5261d); roof(k, x, 9.9, z - 1, 12, 6);
    for (let i = 0; i < 8; i++) k.box(0.6, 6, 0.6, 0xde2910, x - 8.4 + i * 2.4, 3, z + 2.4); k.box(2.6, 3.8, 0.2, 0x5a1a12, x, 1.9, z + 2.1);
    k.info('china_palacio', x, z + 5, 'Mirar el palacio 🏯', '🏯 En la Ciudad Prohibida vivían los emperadores.', null); }
  // mercado
  for (const [x, c] of [[-20, 0xde2910], [-13, 0x2e7d5b]]) { k.box(5, 1.1, 2, 0x8a5a2b, x, 0.55, 32); k.solid(x, 32, 5, 2, 1.1); k.box(5.6, 0.35, 3, c, x, 3.2, 32); for (const dx of [-2.4, 2.4]) k.box(0.25, 3.2, 0.25, 0x6b4a2a, x + dx, 1.6, 30.8); for (let i = 0; i < 3; i++) k.drum(x - 1.5 + i * 1.5, 1.1, 32, 0.55, 0.45, 0xd9b27c); }
  k.person(-20, 30.4, 0, { shirt: 0xde2910, bottom: 0x222222, hair: 0x111111, hairStyle: 'mono' });
  // reserva de pandas
  for (const [dx, dz] of [[9, -7], [9, -2], [9, 4], [9, 9], [3, 10], [-3, 10]]) k.bamboo(RESERVE[0] + dx, RESERVE[1] + dz);
  k.box(6, 0.3, 6, 0x8a5a2b, RESERVE[0] + 2, 0.15, RESERVE[1] + 2); k.animal('panda', RESERVE[0] + 4, RESERVE[1] + 3, -2); k.animal('panda', RESERVE[0] + 5, RESERVE[1] - 4, -1.4);
  k.board('Reserva de Pandas', 'Comen mucho bambú', 30, 19, 0);
  // bosque de bambú del oeste
  for (const [x, z] of [[-52, 46], [-50, 50], [-44, 50], [-53, 38], [-40, 46], [-52, 22], [-38, 34]]) k.bamboo(x, z);
  // pabellón del pincel
  { const [x, z] = BRUSH; for (const dx of [-2.6, 2.6]) for (const dz of [-3.4, 0]) k.box(0.3, 3.6, 0.3, 0xde2910, x + dx, 1.8, z + dz); roof(k, x, 3.8, z - 1.7, 5, 3.4, 0x2e7d5b); k.box(3, 1, 1.2, 0x8a5a2b, x, 0.5, z - 1.8); k.solid(x, z - 1.8, 3, 1.2, 1); k.box(1.8, 0.06, 0.9, 0xfff8ea, x, 1.04, z - 1.8); }
  // colina de las cometas (decorada con banderines)
  for (const dx of [-3, 3]) { k.box(0.2, 3, 0.2, 0x6b4a2a, HILL[0] + dx, 1.5, HILL[1] - 3); k.box(1, 0.6, 0.08, 0xffc928, HILL[0] + dx + 0.5, 2.7, HILL[1] - 3); }
  k.board('Las cometas', 'Se inventaron en China', HILL[0], HILL[1] - 5, 0);
  // Templo del Cielo
  { const x = 0, z = 47; k.drum(x, 0, z, 8, 0.8, 0xf2efe8); k.drum(x, 0.8, z, 6.6, 0.8, 0xf2efe8); k.solid(x, z, 15, 15, 99);
    let y = 1.6; for (const [r, h] of [[4.6, 3], [3.6, 2], [2.6, 1.8]]) { k.drum(x, y, z, r, h, 0xb5261d); y += h; k.drum(x, y, z, r + 1, 0.5, 0x1f4fa8); y += 0.5; k.drum(x, y, z, r, 0.4, 0x2d6bd6); y += 0.4; } k.box(0.8, 1.6, 0.8, 0xffc928, x, y + 0.8, z); }
  // puerta roja de la plaza
  for (const x of [-6, 6]) { k.box(0.8, 6, 0.8, 0xde2910, x, 3, 2); k.solid(x, 2, 0.8, 0.8, 99); } roof(k, 0, 6.2, 2, 12, 1);
  k.sign('欢迎 · BIENVENIDOS', 'Pekín, China · «ni hao» es hola', 0, 5, 2.6, 0, 9);
  for (const [x, z] of [[-9, 9], [9, 9], [-9, 24], [9, 24], [-4, 30], [4, 30]]) { k.lamp(x, z); }
}

/** Cosas vivas: fuegos de las torres, faroles, el dragón, el pandita y el bambú. */
function objects(api) {
  const { scene, player } = api;
  const group = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.visible = false; scene.add(g); return g; };
  const flames = TOWERS.map(([x, z], i) => {
    const g = group(x, wallH(x) + 0.7, z - 1.2);
    g.add(block(0.6, 0.6, 0.6, 0xff7a1a, 0, 0.3, 0, false)); g.add(block(0.35, 0.5, 0.35, 0xffd23f, 0, 0.8, 0, false)); return g;
  });
  const lanterns = LANTERNS.map(([x, z]) => { const g = group(x, 0, z); g.add(block(0.8, 0.9, 0.8, 0xde2910, 0, 1.2, 0, false)); g.add(block(0.5, 0.15, 0.5, 0xffc928, 0, 1.75, 0, false)); g.add(block(0.5, 0.15, 0.5, 0xffc928, 0, 0.66, 0, false)); return g; });
  const shoots = BAMBOO.map(([x, z]) => { const g = group(x, 0, z); [-0.25, 0.05, 0.3].forEach((dx, i) => g.add(block(0.18, 1 + i * 0.3, 0.18, 0x6fbf4a, dx, 0.6 + i * 0.15, 0))); return g; });
  // dragón: cabeza + un tramo por cada farolillo
  const seg = (i) => { const g = group(0, 0, 0); if (i === 0) { g.add(block(1.2, 1, 1.3, 0xde2910, 0, 1.2, 0)); g.add(block(0.9, 0.3, 0.6, 0xffc928, 0, 0.85, 0.8, false)); [-0.4, 0.4].forEach((x) => { g.add(block(0.18, 0.7, 0.18, 0xffc928, x, 2, -0.2, false)); g.add(block(0.22, 0.22, 0.1, 0xffffff, x * 0.8, 1.45, 0.68, false)); }); } else { g.add(block(0.9, 0.8, 0.9, i % 2 ? 0xffc928 : 0x2e9d5b, 0, 1.1, 0)); g.add(block(0.2, 0.35, 0.6, 0xde2910, 0, 1.65, 0, false)); } return g; };
  const dragon = [0, 1, 2, 3, 4, 5, 6].map(seg);
  const trail = [];
  // pandita
  const cub = group(PANDA[0], 0, PANDA[1]); cub.visible = true;
  const c = (w, h, d, col, x, y, z) => cub.add(block(w, h, d, col, x, y, z, false));
  [[-0.25, 0.2], [0.25, 0.2], [-0.25, -0.2], [0.25, -0.2]].forEach(([x, z]) => c(0.26, 0.3, 0.26, 0x1d1d22, x, 0.15, z)); c(0.8, 0.65, 0.75, 0xffffff, 0, 0.6, 0); c(0.65, 0.55, 0.55, 0xffffff, 0, 1.15, 0.2); [-0.24, 0.24].forEach((x) => { c(0.2, 0.2, 0.14, 0x1d1d22, x, 1.48, 0.2); c(0.17, 0.2, 0.05, 0x1d1d22, x * 0.65, 1.18, 0.49); }); c(0.12, 0.08, 0.06, 0x1d1d22, 0, 1.02, 0.5);
  let partyOn = false;
  const resetCub = () => cub.position.set(PANDA[0], 0, PANDA[1]);
  return {
    refresh(n) { if (n !== 3) resetCub(); trail.length = 0; partyOn = false; },
    items() { return []; },
    party(on) { partyOn = on; },
    update(dt, t, n, pr) {
      flames.forEach((f, i) => { f.visible = n > 1 || (n === 1 && i < (pr.n || 0)) || !n; f.scale.y = 1 + Math.sin(t * 9 + i) * 0.2; });
      lanterns.forEach((l, i) => { l.visible = n === 2 && !(pr.got || []).includes(i); l.rotation.y = t; });
      shoots.forEach((s, i) => { s.visible = n === 3 && !(pr.got || []).includes(i); });
      // el pandita sigue a la jugadora cuando ya tiene sus 3 bambúes
      if (n === 3 && (pr.got || []).length >= 3) {
        const dx = player.pos.x - cub.position.x, dz = player.pos.z - cub.position.z, d = Math.hypot(dx, dz);
        if (d > 2) { const s = Math.min(d - 2, 5.8 * dt); cub.position.x += dx / d * s; cub.position.z += dz / d * s; cub.rotation.y = Math.atan2(dx, dz); }
        cub.position.y = heightAt(cub.position.x, cub.position.z) + (d > 2 ? Math.abs(Math.sin(t * 10)) * 0.15 : 0);
      }
      // el dragón: sigue los pasos (misión) o baila en círculo (fiesta)
      const len = partyOn ? 7 : n === 2 ? 1 + (pr.got || []).length : 0;
      if (partyOn) dragon.forEach((g, i) => { const a = t * 0.9 - i * 0.2; g.visible = true; g.position.set(Math.cos(a) * 9, 0.4 + Math.sin(t * 3 - i) * 0.3, 22 + Math.sin(a) * 4); g.rotation.y = -a; });
      else {
        const last = trail[0];
        if (!last || Math.hypot(player.pos.x - last.x, player.pos.z - last.z) > 0.2) { trail.unshift({ x: player.pos.x, y: player.pos.y, z: player.pos.z }); trail.length = Math.min(trail.length, 90); }
        dragon.forEach((g, i) => {
          const q = trail[Math.min(trail.length - 1, 12 + i * 6)], prev = trail[Math.min(trail.length - 1, 8 + i * 6)];
          g.visible = i < len && !!q && trail.length > 12 + i * 6; if (!g.visible) return;
          g.position.set(q.x, q.y + Math.sin(t * 5 - i) * 0.15, q.z); g.rotation.y = Math.atan2(prev.x - q.x, prev.z - q.z);
        });
      }
    },
  };
}

const missions = [
  { title: 'Las torres de señales', icon: '🔥', how: 'Enciende las torres de la Muralla', giver: 'mom',
    offer: ['¡Ni hao, {me}! Te damos la bienvenida a China.', 'Hace mucho, los guardias se avisaban con fuego en las torres de la Gran Muralla.', 'Sube por las escaleras y enciende las 4 torres en orden, caminando por arriba.'],
    line: (pr, api) => ((pr.n || 0) >= 4 ? '🔥 ¡Torres encendidas!' : `🔥 Enciende la torre ${api.B ? ((pr.n || 0) + 1) * 5 : (pr.n || 0) + 1} (${pr.n || 0} de 4)`),
    targets: (pr) => [TOWERS[Math.min(pr.n || 0, 3)]],
    items: (pr, api) => TOWERS.map(([x, z], i) => ({ id: 'torre' + i, x, z, r: 2.4, label: `Encender la torre ${api.B ? (i + 1) * 5 : i + 1} 🔥`, run: () => {
      if (Math.abs(api.player.pos.y - wallH(x)) > 1) { api.showMsg('🧱 Sube a la Muralla por las escaleras', 2600); return; }
      if (i !== (pr.n || 0)) { api.sfx.pop(); api.showMsg(i < (pr.n || 0) ? '🔥 Esa torre ya está encendida' : `Primero la torre ${api.B ? ((pr.n || 0) + 1) * 5 : (pr.n || 0) + 1}`, 2600); return; }
      pr.n = i + 1; api.save(); api.sfx.fanfare(); api.showMsg(`🔥 ¡Torre encendida! ${pr.n} de 4`, 2200);
    } })),
    ready: (pr) => (pr.n || 0) >= 4, arrive: ['¡Todas encendidas! La Gran Muralla mide miles de kilómetros.'], quiz: 'a', text: 'Encendiste las torres de la Gran Muralla.' },
  { title: 'El desfile del dragón', icon: '🐲', how: 'Junta farolillos y arma el dragón', giver: 'dad',
    offer: ['¡{me}! Para la fiesta falta el dragón.', 'Cada farolillo rojo que juntes le da un pedazo más. ¡Junta los 6 y llévalo a la puerta del templo!'],
    line: (pr) => ((pr.got || []).length < 6 ? `🏮 Farolillos para el dragón: ${(pr.got || []).length} de 6` : '🐲 ¡Lleva tu dragón al Templo del Cielo!'),
    targets: (pr) => ((pr.got || []).length < 6 ? LANTERNS.filter((l, i) => !(pr.got || []).includes(i)) : [GATE]),
    watch(pr, api) {
      const got = pr.got || [], p = api.player.pos;
      const i = LANTERNS.findIndex(([x, z], k) => !got.includes(k) && Math.hypot(p.x - x, p.z - z) < 1.8 && p.y < 1.5);
      if (i >= 0) { pr.got = got.concat(i); api.save(); api.sfx.ding(); api.showMsg(`🏮 ¡${pr.got.length} de 6! El dragón crece`, 2200); api.changed(); }
      else if (got.length >= 6 && !pr.arrived && Math.hypot(p.x - GATE[0], p.z - GATE[1]) < 3.5) { pr.arrived = true; api.save(); }
    },
    ready: (pr) => (pr.got || []).length >= 6 && !!pr.arrived, arrive: ['¡Qué dragón tan largo! En China el dragón trae buena suerte.'], quiz: 'x', text: 'Guiaste el desfile del dragón.' },
  { title: 'El pandita perdido', icon: '🐼', how: 'Lleva al pandita a la reserva', giver: 'sister',
    offer: ['¡{me}! Un pandita se perdió en el bosque del oeste y tiene hambre.', 'Junta 3 ramas de bambú y él te seguirá hasta la reserva.'],
    line: (pr) => ((pr.got || []).length < 3 ? `🎍 Bambú para el pandita: ${(pr.got || []).length} de 3` : '🐼 Camina hasta la reserva: el pandita te sigue'),
    targets: (pr) => ((pr.got || []).length < 3 ? BAMBOO.filter((b, i) => !(pr.got || []).includes(i)) : [RESERVE]),
    items: (pr, api) => BAMBOO.map(([x, z], i) => ({ id: 'bambu' + i, x, z, r: 2.4, label: 'Cortar bambú 🎍', skip: (pr.got || []).includes(i), run: () => { pr.got = (pr.got || []).concat(i); api.save(); api.sfx.ding(); api.showMsg(pr.got.length >= 3 ? '🐼 ¡Al pandita le encanta! Ahora te sigue' : `🎍 ${pr.got.length} de 3`, 2600); } })).filter((it) => !it.skip),
    watch(pr, api) {
      if ((pr.got || []).length < 3 || pr.home) return;
      if (Math.hypot(api.player.pos.x - RESERVE[0], api.player.pos.z - RESERVE[1]) < 4) { pr.home = true; api.save(); }
    },
    ready: (pr) => !!pr.home, arrive: ['¡El pandita volvió a casa! Los pandas comen bambú casi todo el día.'], quiz: 'd', text: 'Llevaste al pandita a la reserva.' },
  { title: 'El pincel', icon: '🖌️', how: 'Escribe letras chinas', giver: 'mom',
    offer: ['¡{me}! El chino se escribe con dibujos llamados caracteres.', 'Ve al pabellón del pincel y escríbelos tú.'],
    line: '🖌️ Ve al pabellón del pincel', targets: () => [BRUSH],
    items: (pr, api) => [{ id: 'pincel', x: BRUSH[0], z: BRUSH[1], label: 'Usar el pincel 🖌️', run: async () => { let ok = false; await api.lock(async () => { ok = await traceGame(api.p); }); if (ok) { pr.ok = true; api.save(); } } }],
    ready: (pr) => !!pr.ok, quiz: 'c', text: 'Escribiste tus primeros caracteres chinos.' },
  { title: 'La cometa', icon: '🪁', how: 'Vuela la cometa y atrapa estrellas', giver: 'dad',
    offer: ['¡{me}! Las cometas se inventaron en China.', '¡Vamos a volar una junto a los banderines amarillos!'],
    line: '🪁 Ve a volar la cometa', targets: () => [HILL],
    items: (pr, api) => [{ id: 'cometa', x: HILL[0], z: HILL[1], r: 3.4, label: 'Volar la cometa 🪁', run: async () => { let ok = false; await api.lock(async () => { ok = await kiteGame(api.p); }); if (ok) { pr.ok = true; api.save(); } } }],
    ready: (pr) => !!pr.ok, quiz: 'b', text: 'Volaste la cometa muy alto.' },
  { title: 'Fiesta del dragón', icon: '🎆', how: 'Celebra frente al templo', giver: 'sister',
    offer: ['¡{me}! Ya está todo listo. ¡Vamos a la fiesta frente al templo!'],
    line: '🎉 Ve a la fiesta del dragón', targets: () => [[0, 30]], ready: () => false, party: '¡Feliz Año Nuevo chino!', text: 'Celebraste en China con la familia y {dog}.' },
];

export default {
  id: 'china', own: true, name: 'China', icon: '🐼', country: 'China (Pekín)', continent: 'Asia', lat: 39.9, lon: 116.4,
  music: 'pentatonica', musicMsg: '🎍 ¡Música china!', sky: 0xbfe0ff, ground: [0x5fc46a, 0x55b860], accent: 0xde2910,
  flagPaint: (g, w, h) => { g.fillStyle = '#de2910'; g.fillRect(0, 0, w, h); star(g, 52, 56, 36, '#ffde00'); [[104, 22], [124, 46], [124, 78], [104, 102]].forEach(([x, y]) => star(g, x, y, 12, '#ffde00')); },
  tree: (k, x, z, n) => (n % 3 === 0 ? k.bamboo(x, z) : n % 3 === 1 ? k.tree(x, z, 0xffa8c5, 1) : k.pine(x, z, 0.9)),
  zones: ZONES, spots: {}, spawn: { x: 0, z: 13 }, radio: { x: 9, z: 6 }, home: { mom: [-3, 10], dad: [3, 10], sister: [1, 18] }, party: [0, 31],
  heightAt, build, objects, missions,
  say: { mom: ['¡Hola, {me}! En chino «ni hao» significa hola.'], dad: ['¡Hola, {me}! En China se inventaron el papel, la brújula y los fuegos artificiales.'], sister: ['¡Hola, {me}! «Xie xie» significa gracias.'] },
  quiz: {
    a: [['¿Qué es la Gran Muralla?', 'What is the Great Wall?', ['Una pared larguísima', 'A very long wall'], ['Un tren', 'A train'], ['Un río', 'A river'], 'Una muralla que cruza montañas.', 'A wall that crosses mountains.'],
      ['¿Para qué se construyó la Gran Muralla?', 'Why was the Great Wall built?', ['Para defenderse', 'For defense'], ['Para correr carreras', 'For races'], ['Para regar', 'For watering'], 'Para proteger la frontera norte.', 'To protect the northern border.']],
    b: [['¿Quién vivía en la Ciudad Prohibida?', 'Who lived in the Forbidden City?', ['Los emperadores', 'Emperors'], ['Los pandas', 'Pandas'], ['Los piratas', 'Pirates'], 'Era el palacio del emperador.', 'It was the emperor’s palace.'],
      ['¿Cuál es la capital de China?', 'What is the capital of China?', ['Pekín', 'Beijing'], ['Tokio', 'Tokyo'], ['Nueva Delhi', 'New Delhi'], 'Pekín (Beijing).', 'Beijing.']],
    c: [['¿Con qué se come en China?', 'What do people eat with in China?', ['Con palillos', 'Chopsticks'], ['Con una pala', 'A shovel'], ['Con un peine', 'A comb'], '¡Con palillos!', 'Chopsticks!'],
      ['Hay 40 dumplings en 5 canastas iguales. ¿Cuántos por canasta?', 'There are 40 dumplings in 5 equal baskets. How many in each?', ['8', '8'], ['9', '9'], ['6', '6'], '40 ÷ 5 = 8.', '40 ÷ 5 = 8.']],
    x: [['¿Qué color trae buena suerte en China?', 'Which color brings good luck in China?', ['El rojo', 'Red'], ['El gris', 'Gray'], ['El café', 'Brown'], 'El rojo es alegría y suerte.', 'Red means joy and luck.'],
      ['¿Qué invento es de China?', 'Which invention comes from China?', ['El papel', 'Paper'], ['El teléfono celular', 'The cell phone'], ['El avión', 'The airplane'], 'El papel se inventó en China hace casi 2.000 años.', 'Paper was invented in China almost 2,000 years ago.']],
    d: [['¿Qué comen los pandas?', 'What do pandas eat?', ['Bambú', 'Bamboo'], ['Pizza', 'Pizza'], ['Rocas', 'Rocks'], '¡Bambú, y mucho!', 'Lots of bamboo!'],
      ['¿Qué clase de animal es el panda gigante?', 'What kind of animal is the giant panda?', ['Un oso', 'A bear'], ['Un felino', 'A cat'], ['Un reptil', 'A reptile'], 'Es un oso, y es un mamífero.', 'It is a bear, and a mammal.']],
    e: [['¿En qué continente está China?', 'Which continent is China on?', ['Asia', 'Asia'], ['Europa', 'Europe'], ['Oceanía', 'Oceania'], 'China está en Asia.', 'China is in Asia.'],
      ['¿Cuál es el continente más grande del mundo?', 'What is the biggest continent in the world?', ['Asia', 'Asia'], ['Europa', 'Europe'], ['Oceanía', 'Oceania'], 'Asia es el más grande y el más poblado.', 'Asia is the biggest and most populated.']],
  },
};
