// Diploma de final: se dibuja en un canvas (sin servidor, sin imagenes externas).
import { openSheet } from './modal.js';
import { SPECS } from './worlds/index.js';

const TXT = {
  es: { top: 'DIPLOMA DE EXPLORADORA', cert: 'Se le entrega este diploma a', why: 'por completar las 6 misiones de San Antonio en Bloques', whyScl: 'por completar las 6 misiones de Santiago de Chile', whyGy: 'por completar las 6 misiones de Puerto Ordaz, Venezuela', whyIt: 'por completar las 6 misiones de Italia: Roma y Sicilia', whyDen: 'por completar las 6 misiones de Denver, Colorado: deportes y Montañas Rocosas', st: 'Estrellas', co: 'Monedas', sk: 'Calcomanías', fin: '¡Una gran exploradora!' },
  en: { top: 'EXPLORER DIPLOMA', cert: 'This diploma is proudly given to', why: 'for completing all 6 missions of Blocky San Antonio', whyScl: 'for completing all 6 missions of Santiago, Chile', whyGy: 'for completing all 6 missions of Puerto Ordaz, Venezuela', whyIt: 'for completing all 6 missions of Italy: Rome and Sicily', whyDen: 'for completing all 6 missions of Denver, Colorado: sports and the Rocky Mountains', st: 'Stars', co: 'Coins', sk: 'Stickers', fin: 'A great explorer!' },
};

export function allMissionsDone(p, world = 'sanantonio') {
  const m = p && (SPECS[world] ? (p.worlds || {})[world] : world === 'denver' ? p.mis5 : world === 'italia' ? p.mis4 : world === 'guayana' ? p.mis3 : world === 'santiago' ? p.mis2 : p.mis);
  const d = (m && m.done) || {};
  return [1, 2, 3, 4, 5, 6].every((n) => d[n]);
}

function countOf(x) { return Array.isArray(x) ? x.length : Object.keys(x || {}).length; }

export function diplomaImage(name, p, world = 'sanantonio') {
  const t = p.lang === 'en' ? TXT.en : TXT.es;
  const W = 1100, H = 780, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#fff6d6'); sky.addColorStop(1, '#ffd9ec');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // marco de cubitos de colores
  const cols = ['#ff4f9a', '#ffb800', '#19c3ff', '#3ddc84', '#a35bff'];
  const s = 36;
  for (let x = 0, i = 0; x < W; x += s, i++) { g.fillStyle = cols[i % 5]; g.fillRect(x, 0, s, s); g.fillStyle = cols[(i + 2) % 5]; g.fillRect(x, H - s, s, s); }
  for (let y = s, i = 1; y < H - s; y += s, i++) { g.fillStyle = cols[(i + 1) % 5]; g.fillRect(0, y, s, s); g.fillStyle = cols[(i + 3) % 5]; g.fillRect(W - s, y, s, s); }
  g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(s + 14, s + 14, W - 2 * s - 28, H - 2 * s - 28);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#d6246e'; g.font = '800 64px system-ui, sans-serif'; g.fillText(t.top, W / 2, 140);
  g.font = '80px serif'; g.fillText('🏆', W / 2, 235);
  g.fillStyle = '#334'; g.font = '600 34px system-ui, sans-serif'; g.fillText(t.cert, W / 2, 330);
  let fs = 96; g.font = `800 ${fs}px system-ui, sans-serif`;
  while (g.measureText(name).width > W - 260 && fs > 40) { fs -= 4; g.font = `800 ${fs}px system-ui, sans-serif`; }
  g.fillStyle = '#19a3d6'; g.fillText(name, W / 2, 430);
  g.fillStyle = '#ffb800'; g.fillRect(W / 2 - 300, 490, 600, 6);
  g.fillStyle = '#334'; g.font = '600 30px system-ui, sans-serif'; g.font = '600 28px system-ui, sans-serif';
  g.fillText(SPECS[world] ? (p.lang === 'en' ? `for completing all 6 missions in ${SPECS[world].name}` : `por completar las 6 misiones de ${SPECS[world].name}`) : world === 'denver' ? t.whyDen : world === 'italia' ? t.whyIt : world === 'guayana' ? t.whyGy : world === 'santiago' ? t.whyScl : t.why, W / 2, 545);
  g.font = '700 36px system-ui, sans-serif';
  g.fillText(`⭐ ${t.st}: ${p.stars || 0}     🪙 ${t.co}: ${p.coins || 0}     🎟 ${t.sk}: ${countOf(p.stickers)}`, W / 2, 625);
  g.fillStyle = '#d6246e'; g.font = '800 38px system-ui, sans-serif'; g.fillText(t.fin, W / 2, 685);
  g.fillStyle = '#667'; g.font = '24px system-ui, sans-serif';
  g.fillText(new Date().toLocaleDateString(p.lang === 'en' ? 'en-US' : 'es-US', { year: 'numeric', month: 'long', day: 'numeric' }), W / 2, 740);
  return c.toDataURL('image/png');
}

async function share(img, title) {
  try {
    const bin = atob(img.split(',')[1]), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    const file = new File([arr], 'diploma.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title });
    else { const a = document.createElement('a'); a.href = img; a.download = 'diploma.png'; document.body.appendChild(a); a.click(); a.remove(); }
  } catch (e) { /* cancelado */ }
}

// Muestra el diploma; resuelve al cerrar.
export function showDiploma(name, p, world = 'sanantonio') {
  return new Promise((res) => {
    const img = diplomaImage(name, p, world);
    const s = openSheet('🎓 ¡Diploma!', `<div style="text-align:center"><img class="photo" src="${img}" alt="Diploma">
      <div class="row" style="justify-content:center;margin-top:10px"><button class="mbtn b" id="sh">📤 Compartir / Guardar</button><button class="mbtn g" id="ok">✔ Seguir jugando</button></div></div>`, { closable: false });
    s.el.style.zIndex = 90;
    s.body.querySelector('#sh').onclick = () => share(img, 'Diploma');
    s.body.querySelector('#ok').onclick = () => { s.el.remove(); res(); };
  });
}
