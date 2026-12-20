// La misión antigua como museo: se puede entrar (corte de «casa de muñecas») y ver objetos y paneles del Álamo.
import * as THREE from '../../lib/three.module.js';
import { block, buildPerson } from '../characters/voxel.js';
import { EXHIBITS } from '../content/museo.js';
import { openSheet } from '../modal.js';
import { activeProfile, save } from '../save.js';
import { addCoins, giveSticker } from '../play.js';
import { speak } from '../speech.js';
import { showMsg } from '../ui.js';
import { sfx } from '../audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function panelTexture(ex) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320;
  const g = c.getContext('2d');
  g.fillStyle = '#fff3d6'; g.fillRect(0, 0, 512, 320);
  g.lineWidth = 14; g.strokeStyle = '#a35a2b'; g.strokeRect(7, 7, 498, 306);
  g.fillStyle = '#c2410c'; g.font = '800 120px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ex.big, 256, 112);
  g.fillStyle = '#3b2a1a'; g.font = '700 30px system-ui, sans-serif';
  const words = ex.title.split(' '); let line = '', y = 200;
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > 440) { g.fillText(line, 256, y); line = w; y += 36; } else line = t; }
  g.fillText(line, 256, y);
  g.font = '600 24px system-ui, sans-serif'; g.fillStyle = '#6b4a2b'; g.fillText(ex.line, 256, 290);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

export function buildMuseum(ctx) {
  const { scene, colliders, solid, interact } = ctx;
  const cx = -36, cz = -26, W = 22, D = 8, WH = 8, T = 0.6, front = cz + D / 2, back = cz - D / 2;
  const cream = 0xffdca0, terra = 0xff6b3d, pink = 0xff9ecb, blue = 0x2d6bd6, gold = 0xffd23f;
  const shell = new THREE.Group(), roof = new THREE.Group(), inside = new THREE.Group();
  scene.add(shell, roof, inside);
  const sh = (...a) => { const m = block(...a); shell.add(m); return m; };
  const rf = (...a) => { const m = block(...a); roof.add(m); return m; };
  const ins = (w, h, d, c, x, y, z, shadow = false) => { const m = block(w, h, d, c, x, y, z, shadow); inside.add(m); return m; };
  const wallCols = [];
  const wallSolid = (minX, maxX, minZ, maxZ) => { const c = { minX, maxX, minZ, maxZ, h: 99, ch: 10 }; colliders.push(c); wallCols.push(c); };

  // muros (la puerta del frente mide 2,6)
  const doorW = 2.6, sideW = (W - doorW) / 2;
  sh(W, WH, T, cream, cx, WH / 2, back + T / 2);
  sh(T, WH, D, cream, cx - W / 2 + T / 2, WH / 2, cz); sh(T, WH, D, cream, cx + W / 2 - T / 2, WH / 2, cz);
  sh(sideW, WH, T, cream, cx - (doorW / 2 + sideW / 2), WH / 2, front - T / 2); sh(sideW, WH, T, cream, cx + (doorW / 2 + sideW / 2), WH / 2, front - T / 2);
  sh(doorW, WH - 3.8, T, cream, cx, 3.8 + (WH - 3.8) / 2, front - T / 2);
  wallSolid(cx - W / 2, cx + W / 2, back, back + T); wallSolid(cx - W / 2, cx - W / 2 + T, back, front); wallSolid(cx + W / 2 - T, cx + W / 2, back, front);
  wallSolid(cx - W / 2, cx - doorW / 2, front - T, front); wallSolid(cx + doorW / 2, cx + W / 2, front - T, front);
  // zócalo, pilastras, ventanas y portada
  sh(sideW + 0.3, 0.6, 0.3, terra, cx - (doorW / 2 + sideW / 2), 0.3, front + 0.15); sh(sideW + 0.3, 0.6, 0.3, terra, cx + (doorW / 2 + sideW / 2), 0.3, front + 0.15);
  sh(W + 0.6, 0.6, 0.3, terra, cx, 0.3, back - 0.15); sh(0.3, 0.6, D, terra, cx - W / 2 - 0.15, 0.3, cz); sh(0.3, 0.6, D, terra, cx + W / 2 + 0.15, 0.3, cz);
  [-9.6, -6.4, 6.4, 9.6].forEach((dx) => sh(0.9, WH, 0.7, terra, cx + dx, WH / 2, front + 0.35));
  [-8, -4.7, 4.7, 8].forEach((dx) => { sh(1.4, 2.4, 0.3, blue, cx + dx, 4.2, front + 0.1); sh(1.0, 0.6, 0.3, blue, cx + dx, 5.6, front + 0.1); sh(1.8, 0.3, 0.5, terra, cx + dx, 2.95, front + 0.2); });
  sh(0.5, 4.6, 0.7, terra, cx - doorW / 2 - 0.25, 2.3, front + 0.1); sh(0.5, 4.6, 0.7, terra, cx + doorW / 2 + 0.25, 2.3, front + 0.1);
  sh(doorW + 1.0, 0.8, 0.7, terra, cx, 4.2, front + 0.1); sh(1.8, 0.7, 0.6, blue, cx, 4.9, front + 0.15); sh(0.2, 0.9, 0.7, gold, cx, 4.2, front + 0.2);
  [[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7], [0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]].forEach(([dx, dy], i) => sh(0.45, 0.45, 0.3, i % 2 ? 0xff4fa3 : 0x2ee6d6, cx + dx, 6.4 + dy, front + 0.2));
  // techo: losa, parapeto escalonado, frontón con campanario y cruz
  rf(W + 0.6, 0.5, D + 0.6, 0xe0583a, cx, WH + 0.25, cz);
  [[9, 0], [7.4, 1], [5.8, 2], [4.4, 3], [3, 4], [1.8, 5]].forEach(([w, i]) => rf(w, 1, D * 0.6, i % 2 ? pink : cream, cx, WH + 1 + i, front - D * 0.3));
  for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 4; i++) rf(3, 0.6, D, i % 2 ? pink : cream, cx + s * (4.2 + i * 1.9), WH + 0.8 + [0.55, 0.3, 0.12, 0][i], cz);
  rf(0.4, 1.8, 0.4, terra, cx, WH + 7.4, front - 2); rf(1.4, 0.4, 0.4, terra, cx, WH + 7.6, front - 2);
  [-1.6, 0, 1.6].forEach((dx) => { rf(1.1, 1.9, 0.4, 0x3a2a6a, cx + dx, WH + 2.8, front); rf(0.6, 0.6, 0.3, gold, cx + dx, WH + 2.3, front + 0.2); });

  // piso, alfombra de entrada y zona interior
  ins(W - 1.4, 0.05, D - 1.4, 0xd9b27c, cx, 0.025, cz);
  for (let i = 0; i < 9; i++) ins(0.06, 0.06, D - 1.6, 0xc19a62, cx - 9.6 + i * 2.4, 0.03, cz);
  ins(2.2, 0.07, 3.4, 0xc2410c, cx, 0.05, front - 2.1); ins(1.6, 0.08, 3.0, gold, cx, 0.055, front - 2.1);

  // paneles del fondo (a baja altura, para que se vean con el corte)
  const px = [-43, -37.5, -32];
  [EXHIBITS[0], EXHIBITS[1], EXHIBITS[2]].forEach((ex, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), new THREE.MeshBasicMaterial({ map: panelTexture(ex) }));
    m.position.set(px[i], 1.55, back + T + 0.12); inside.add(m); ins(3.5, 2.3, 0.08, 0xa35a2b, px[i], 1.55, back + T + 0.03);
    interact.push({ id: 'mus_' + ex.id, x: px[i], z: back + T + 1.6, r: 2.4, label: 'Leer el panel', modal: true, run: () => readExhibit(ex) });
  });
  // fraile (1718)
  const fr = buildPerson({ dress: true, shirt: 0x7a4a22, bottom: 0x7a4a22, hair: 0x2a1c14, hairStyle: 'corto', accessory: 'none', height: 1.1 });
  fr.group.position.set(-44.6, 0, -27.8); fr.group.rotation.y = 0.3; inside.add(fr.group); fr.animate(0, 0, false); ins(0.9, 0.3, 0.1, 0xffffff, -44.6, 1.0, -27.5);
  ins(1.6, 0.25, 1.6, 0x8a5a2b, -44.6, 0.12, -27.8); solid(-44.6, -27.8, 1.6, 1.6, 99);
  // maqueta de la misión sobre la mesa
  ins(5, 0.14, 1.9, 0x8a5a2b, -36, 0.95, -25.9, true); [[-2.2, -0.7], [2.2, -0.7], [-2.2, 0.7], [2.2, 0.7]].forEach(([dx, dz]) => ins(0.2, 0.95, 0.2, 0x6b4226, -36 + dx, 0.47, -25.9 + dz, true));
  ins(4.2, 0.08, 1.4, 0xe8d8b0, -36, 1.05, -25.9); ins(1.1, 0.5, 0.5, cream, -36, 1.34, -25.4); ins(0.5, 0.3, 0.5, terra, -36, 1.74, -25.4); ins(3.6, 0.22, 0.12, cream, -36, 1.2, -26.5); ins(0.12, 0.22, 1.1, cream, -34.2, 1.2, -25.9); ins(0.12, 0.22, 1.1, cream, -37.8, 1.2, -25.9);
  solid(-36, -25.9, 5, 1.9, 1.1);
  interact.push({ id: 'mus_misiones2', x: -36, z: -24.3, r: 2.2, label: 'Mirar la maqueta', modal: true, run: () => readExhibit(EXHIBITS[1]) });
  // cañón sobre su carro
  const cn = new THREE.Group(); cn.position.set(-29.8, 0, -25.4); inside.add(cn);
  cn.add(block(1.6, 0.18, 1.0, 0x6b4226, 0, 0.55, 0)); cn.add(block(0.2, 1.0, 1.1, 0x6b4226, -0.5, 0.5, 0)); cn.add(block(0.2, 1.0, 1.1, 0x6b4226, 0.5, 0.5, 0));
  cn.add(block(0.7, 0.7, 2.6, 0x2b2b3a, 0, 1.05, 0.2)); cn.add(block(0.85, 0.85, 0.5, 0x1d1d28, 0, 1.05, 1.5)); cn.add(block(0.5, 0.5, 0.4, 0x1d1d28, 0, 1.05, -1.2));
  [[-0.85, 0.35], [0.85, 0.35]].forEach(([x, z]) => cn.add(block(0.2, 0.9, 0.9, 0x4a2f18, x, 0.45, z)));
  [[-27.6, -28.2], [-27.6, -27.2]].forEach(([x, z], i) => { ins(0.8, 0.9, 0.8, 0x8a5a2b, x, 0.45, z, true); ins(0.85, 0.1, 0.85, 0x4a2f18, x, 0.65, z); solid(x, z, 0.8, 0.8, 0.9); });
  solid(-29.8, -25.4, 1.8, 2.8, 1.2);
  interact.push({ id: 'mus_canon', x: -29.8, z: -23.3, r: 2.3, label: 'Mirar el cañón', modal: true, run: () => readExhibit(EXHIBITS[3]) });
  // banderas (México 1824 y Estrella Solitaria de Texas)
  [-26.6, -24.2].forEach((z, i) => {
    ins(0.12, 4.0, 0.12, 0xf0f0f0, -45.8, 2.0, z, true); ins(0.3, 0.3, 0.3, gold, -45.8, 4.1, z);
    if (i === 0) { [[0x1f9d55, -0.8], [0xffffff, -0.0], [0xe0242c, 0.8]].forEach(([c, dx]) => ins(0.8, 1.3, 0.06, c, -45.4 + dx + 0.8, 3.3, z)); ins(0.3, 0.3, 0.08, 0x8a5a2b, -44.6, 3.3, z + 0.04); }
    else { ins(1.0, 1.3, 0.06, 0x1b4fd6, -45.3, 3.3, z); ins(1.7, 0.65, 0.06, 0xffffff, -44.1, 3.65, z); ins(1.7, 0.65, 0.06, 0xe0242c, -44.1, 2.98, z); ins(0.34, 0.34, 0.08, 0xffffff, -45.3, 3.3, z + 0.04); }
  });
  solid(-45.8, -25.4, 0.5, 3.0, 99);
  interact.push({ id: 'mus_banderas', x: -43.8, z: -25.4, r: 2.6, label: 'Mirar las banderas', modal: true, run: () => readExhibit(EXHIBITS[4]) });
  // soldado de 1836 en su vitrina
  const sd = buildPerson({ shirt: 0x1b3a8a, bottom: 0xf2f2f2, hair: 0x3a2418, hairStyle: 'corto', accessory: 'gorra', accColor: 0x1b3a8a, height: 1.1 });
  sd.group.position.set(-27.0, 0.3, -27.3); sd.group.rotation.y = -0.4; inside.add(sd.group); sd.animate(0, 0, false);
  ins(0.12, 1.6, 0.12, 0x6b4226, -26.4, 1.1, -27.0); ins(0.1, 0.1, 0.9, 0x2b2b3a, -26.4, 1.5, -27.3);
  ins(1.8, 0.3, 1.8, 0x8a5a2b, -27.0, 0.15, -27.3, true);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 1.8), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.18, depthWrite: false })); glass.position.set(-27.0, 1.5, -27.3); inside.add(glass);
  solid(-27.0, -27.3, 1.8, 1.8, 99);
  interact.push({ id: 'mus_soldado', x: -27.0, z: -25.4, r: 2.3, label: 'Ver al soldado', modal: true, run: () => readExhibit(EXHIBITS[5]) });

  async function readExhibit(ex) {
    const p = activeProfile(), txt = p.level === 'B' ? ex.B : ex.A;
    sfx.pop();
    await new Promise((res) => {
      const s = openSheet(`${ex.icon} ${ex.title}`, `<p style="font-size:${p.level === 'B' ? 21 : 25}px;line-height:1.35;margin:4px 0 12px">${esc(txt)}</p>
        <div class="row" style="justify-content:center"><button class="mbtn b" id="spk">🔊 Escuchar</button><button class="mbtn g" id="ok">✔ Listo</button></div>`, { closable: false });
      s.el.style.zIndex = 90;
      s.body.querySelector('#spk').onclick = () => speak(txt, 'es');
      s.body.querySelector('#ok').onclick = () => { s.el.remove(); res(); };
      if (p.level === 'A') speak(txt, 'es');
    });
    p.museo = p.museo || [];
    if (!p.museo.includes(ex.id)) {
      p.museo.push(ex.id); save();
      if (p.museo.length >= EXHIBITS.length) { giveSticker(p, 'museo'); addCoins(p, 10); showMsg('🏛️ ¡Visitaste todo el museo! +10 🪙', 4000); sfx.fanfare(); }
      else showMsg(`🏛️ ${p.museo.length} de ${EXHIBITS.length} cosas del museo`, 2500);
    }
  }

  // casa de muñecas: al entrar bajan los muros y se oculta el techo
  let cut = 0;
  function update(dt, p) {
    const isIn = p.x > cx - W / 2 - 0.1 && p.x < cx + W / 2 + 0.1 && p.z > back - 0.2 && p.z < front - 0.25;
    roof.visible = !isIn;
    cut += ((isIn ? 1 : 0) - cut) * Math.min(1, dt * 8);
    shell.scale.y = 1 - 0.68 * cut;
    const camH = isIn ? WH * shell.scale.y : 10;
    for (const c of wallCols) c.ch = camH;
    return isIn;
  }
  return { update };
}
