// Fotos de referencia: carteles 📷 en el mundo; al tocarlos se ve una foto real del lugar, con su autoría.
import * as THREE from '../lib/three.module.js';
import { block } from './characters/voxel.js';
import { FOTOS as FOTOS_BASE } from './content/fotos.js';
import { FOTOS_IT } from './content/fotos_it.js';
import { FOTOS_DEN } from './content/fotos_den.js';
import { FOTOS_W } from './content/fotos_w.js';
const FOTOS = FOTOS_BASE.concat(FOTOS_IT, FOTOS_DEN, FOTOS_W);
import { openSheet } from './modal.js';
import { speak, stopSpeech } from './speech.js';
import { sfx } from './audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Pantalla con la foto, el texto (según nivel e idioma del jugador) y el crédito. */
export function openPhoto(f, profile, onClose) {
  const lang = profile.lang || 'es', lvl = profile.level === 'B' ? 'B' : 'A';
  const langs = lang === 'bi' ? ['es', 'en'] : [lang];
  const title = langs.map((l) => f[l].title).join(' · ');
  const texts = langs.map((l) => ({ l, t: f[l][lvl] }));
  const s = openSheet(`📷 ${esc(title)}`, `
    <div style="text-align:center"><img class="photo" src="${esc(f.file)}" alt="${esc(f.es.title)}" style="width:auto;max-height:46vh">
    ${texts.map((x) => `<p style="font-size:${lvl === 'A' ? 23 : 20}px;margin:10px 4px 4px;line-height:1.35">${esc(x.t)}</p>`).join('')}
    <p style="font-size:13px;color:#567;margin:8px 0 0">📷 ${esc(f.credit.by)} · ${esc(f.credit.lic)} · Wikimedia Commons</p></div>
    <div class="row" style="margin-top:10px"><button class="mbtn b" id="spk">🔊 Escuchar</button><button class="mbtn g" id="ok">✔ Listo</button></div>`,
  { onClose: () => { stopSpeech(); if (onClose) onClose(); } });
  s.el.style.zIndex = 80;
  const say = () => { stopSpeech(); texts.forEach((x, i) => { if (i === 0) speak(x.t, x.l); else setTimeout(() => speak(x.t, x.l), 0); }); };
  s.el.querySelector('#spk').onclick = () => { sfx.pop(); say(); };
  s.el.querySelector('#ok').onclick = () => { sfx.pop(); s.close(); };
  return s;
}

/** Busca un sitio libre (sin construcciones, árboles ni agua) cerca del punto (x,z). */
function freeSpot(world, x, z, taken) {
  const ok = (px, pz) => Math.abs(px) < 54 && Math.abs(pz) < 54
    && !world.colliders.some((c) => px > c.minX - 1.3 && px < c.maxX + 1.3 && pz > c.minZ - 1.3 && pz < c.maxZ + 1.3)
    && !world.interact.some((it) => Math.hypot(px - it.x, pz - it.z) < 3.2)
    && !taken.some((t) => Math.hypot(px - t.x, pz - t.z) < 4)
    && Math.abs(world.heightAt(px, pz)) < 0.05;
  for (let r = 0; r < 24; r += 1) {
    for (let k = 0; k < Math.max(1, r * 8); k++) {
      const a = (k / Math.max(1, r * 8)) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (ok(px, pz)) return { x: px, z: pz };
    }
  }
  return null;
}

let camTex = null;
function cameraTexture() {
  if (camTex) return camTex;
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#ff4fa3'; g.stroke();
  g.font = '72px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('📷', 64, 72);
  camTex = new THREE.CanvasTexture(c); camTex.colorSpace = THREE.SRGBColorSpace; return camTex;
}

/**
 * Pone en el mundo los carteles 📷 de este mundo y los registra como cosas con las que se puede interactuar.
 * Devuelve la función update(t) para que floten.
 */
export function addPhotoSpots(scene, world, mundo, { profile, lock }) {
  const sprites = [], taken = [];
  for (const f of FOTOS.filter((p) => p.w === mundo)) {
    let ax = f.x, az = f.z;
    if (f.id === 'scl_chin') { const c = world.interact.find((it) => /^chin/.test(it.id)); if (c) { ax = c.x + 2.2; az = c.z + 2.2; } }
    const sp = freeSpot(world, ax, az, taken); if (!sp) continue;
    taken.push(sp);
    const y = world.heightAt(sp.x, sp.z);
    scene.add(block(0.18, 1.6, 0.18, 0x8a5a2b, sp.x, y + 0.8, sp.z));
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: cameraTexture(), depthWrite: false }));
    spr.scale.set(1.5, 1.5, 1); spr.position.set(sp.x, y + 2.3, sp.z); scene.add(spr); sprites.push({ spr, y: y + 2.3, ph: sprites.length * 1.3 });
    world.interact.push({ id: 'foto_' + f.id, x: sp.x, z: sp.z, r: 2.6, label: '📷 Ver foto real: ' + f.es.title, run: async () => { sfx.ding(); await lock(() => new Promise((res) => { openPhoto(f, profile(), res); })); } });
  }
  return (t) => { for (const s of sprites) s.spr.position.y = s.y + Math.sin(t * 2 + s.ph) * 0.18; };
}
