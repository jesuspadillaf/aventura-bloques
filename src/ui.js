// Interfaz del juego: avisos, diálogos con personajes, minimapa y panel de personalización.
import { speak, stopSpeech } from './speech.js';
import { sfx } from './audio.js';
import { save } from './save.js';
import { BOY_STYLES, SKIN_TONES, HAIR_COLORS, HAIR_STYLES, SHIRT_COLORS, BOTTOM_COLORS, ACCESSORIES, DOG_ITEMS } from './config.js';

const $ = (id) => document.getElementById(id);
const hex = (n) => '#' + n.toString(16).padStart(6, '0');

// ---------- aviso corto en pantalla ----------
let msgTimer = null;
export function showMsg(text, ms = 2500) {
  const el = $('msg'); el.textContent = text; el.style.display = 'block';
  clearTimeout(msgTimer); msgTimer = setTimeout(() => { el.style.display = 'none'; }, Math.max(ms, text.length * 70));
}

// ---------- diálogo con un personaje ----------
let dialogOpen = false;
export const isDialogOpen = () => dialogOpen;
let advanceFn = null;
export function advanceDialog() { if (advanceFn) advanceFn(); }

/** Muestra las líneas una por una. Devuelve una promesa al terminar. */
export function openDialog(name, lines, { autoRead = false, color = '#ff4fa3' } = {}) {
  return new Promise((resolve) => {
    const box = $('dialog'); let i = 0;
    dialogOpen = true; box.style.display = 'block';
    const show = () => {
      const last = i === lines.length - 1;
      box.innerHTML = `<div class="dname" style="background:${color}">${name}</div><div class="dtext">${lines[i]}</div>
        <div class="drow"><button class="dspk" aria-label="Escuchar">🔊</button><button class="dnext">${last ? '¡Listo!' : 'Siguiente ➜'}</button></div>`;
      box.querySelector('.dspk').onclick = () => speak(lines[i].replace(/<[^>]+>/g, ''), 'es');
      box.querySelector('.dnext').onclick = advance;
      if (autoRead) speak(lines[i].replace(/<[^>]+>/g, ''), 'es');
      sfx.pop();
    };
    function advance() {
      i++;
      if (i >= lines.length) { stopSpeech(); box.style.display = 'none'; dialogOpen = false; advanceFn = null; resolve(); }
      else show();
    }
    advanceFn = advance; show();
  });
}

// ---------- minimapa ----------
export function createMinimap(world, size = 124) {
  const cv = $('minimap'); const x = cv.getContext('2d');
  const W = cv.width, k = W / size, off = size / 2;
  const base = document.createElement('canvas'); base.width = base.height = W; const b = base.getContext('2d');
  b.fillStyle = '#19c3ff'; b.fillRect(0, 0, W, W);
  b.fillStyle = '#35e05a'; b.fillRect(2 * k, 2 * k, W - 4 * k, W - 4 * k);
  if (world.paintMinimap) world.paintMinimap(b, W, k, off);
  else {
    b.fillStyle = '#19c3ff'; b.fillRect(0, (34 - 4 + off) * k, W, 8 * k);                    // canal
    b.fillStyle = '#ffe8a8'; b.fillRect(0, (26 + off) * k, W, 4 * k); b.fillRect(0, (38 + off) * k, W, 4 * k);
  }
  for (const z of world.zones) {
    const [x0, z0, x1, z1] = z.rect; b.globalAlpha = 0.85; b.fillStyle = z.color;
    b.fillRect((x0 + off) * k, (z0 + off) * k, (x1 - x0) * k, (z1 - z0) * k); b.globalAlpha = 1;
    b.font = `${Math.round(W * 0.11)}px sans-serif`; b.textAlign = 'center'; b.textBaseline = 'middle';
    b.fillText(z.icon, ((x0 + x1) / 2 + off) * k, ((z0 + z1) / 2 + off) * k);
  }
  b.lineWidth = 3; b.strokeStyle = '#fff'; b.strokeRect(1.5, 1.5, W - 3, W - 3);
  let acc = 0;
  return function draw(dt, player, dog, marks) {
    acc += dt; if (acc < 0.1) return; acc = 0;
    x.drawImage(base, 0, 0);
    const dot = (p, col, r) => { x.beginPath(); x.arc((p.x + off) * k, (p.z + off) * k, r, 0, 7); x.fillStyle = col; x.fill(); x.lineWidth = 2; x.strokeStyle = '#fff'; x.stroke(); };
    for (const m of marks || []) { x.beginPath(); x.arc((m[0] + off) * k, (m[1] + off) * k, 6, 0, 7); x.fillStyle = '#ffe14a'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#ff8a00'; x.stroke(); }
    if (dog) dot(dog.pos, '#9aa0a8', 3.5);
    dot(player.pos, '#ff2e8a', 5);
  };
}

// ---------- personalización ----------
const TABS = [['body', '🧒', 'Personaje'], ['hair', '💇', 'Pelo'], ['clothes', '👚', 'Ropa'], ['acc', '🎀', 'Accesorio'], ['skin', '🧑', 'Piel'], ['dog', '🐶', 'Perrito']];
const UNLOCK_ALL = new URLSearchParams(location.search).has('todo'); // ?todo=1 para probar todo

export function openCustomizer(profile, dogState, { onChange, onClose }) {
  const panel = $('panel'); panel.style.display = 'flex';
  profile.owned = profile.owned || [];
  let tab = 'body';
  const owned = (key, price) => UNLOCK_ALL || price === 0 || profile.owned.includes(key);
  const look = () => profile.look;
  const set = (patch) => { Object.assign(profile.look, patch); save(); onChange(); render(); };

  function swatch(color, key, price, selected, apply) {
    const ok = owned(key, price);
    return `<button class="sw ${selected ? 'sel' : ''} ${ok ? '' : 'lock'}" data-k="${key}" style="background:${hex(color)}">${ok ? '' : '🔒<small>' + price + '</small>'}</button>`;
  }
  function chip(label, key, price, selected) {
    const ok = owned(key, price);
    return `<button class="chp ${selected ? 'sel' : ''} ${ok ? '' : 'lock'}" data-k="${key}">${label}${ok ? '' : ' 🔒<small>' + price + '</small>'}</button>`;
  }

  function render() {
    const L = look();
    let body = '';
    const boy = L.sex === 'boy';
    if (tab === 'body') {
      body += '<h4>¿Quién eres?</h4><div class="grid2">' + chip('👧 Niña', 'sex:girl', 0, !boy) + chip('👦 Niño', 'sex:boy', 0, boy) + '</div>';
    } else if (tab === 'hair') {
      body += '<h4>Color</h4><div class="grid2">' + HAIR_COLORS.map((h) => swatch(h.c, 'hair:' + h.c, h.price, L.hair === h.c)).join('') + '</div>';
      body += '<h4>Peinado</h4><div class="grid2">' + HAIR_STYLES.filter((s) => boy ? BOY_STYLES.includes(s.id) : !['puas', 'flequillo'].includes(s.id)).map((s) => chip(s.name, 'style:' + s.id, s.price, L.hairStyle === s.id)).join('') + '</div>';
    } else if (tab === 'clothes') {
      body += '<h4>Camiseta</h4><div class="grid2">' + SHIRT_COLORS.map((h) => swatch(h.c, 'shirt:' + h.c, h.price, L.shirt === h.c)).join('') + '</div>';
      body += '<h4>Camisetas de fútbol ⚽ (gratis)</h4><div class="grid2">' + chip('Sin camiseta', 'jersey:none', 0, !L.jersey) + chip('⚽ Messi · Inter Miami', 'jersey:miami', 0, L.jersey === 'miami') + chip('⚽ Barça', 'jersey:barca', 0, L.jersey === 'barca') + '</div>';
      body += '<h4>Short</h4><div class="grid2">' + BOTTOM_COLORS.map((h) => swatch(h.c, 'bottom:' + h.c, h.price, L.bottom === h.c)).join('') + '</div>';
    } else if (tab === 'acc') {
      body += '<div class="grid2">' + ACCESSORIES.filter((a) => !(boy && (a.id === 'lazo' || a.id === 'corona'))).map((a) => chip(a.icon + ' ' + a.name, 'acc:' + a.id, a.price, (L.accessory || 'none') === a.id)).join('') + '</div>';
    } else if (tab === 'skin') {
      body += '<div class="grid2">' + SKIN_TONES.map((c) => swatch(c, 'skin:' + c, 0, L.skin === c)).join('') + '</div>';
    } else {
      body += '<h4>Para el perrito</h4><div class="grid2">' + DOG_ITEMS.map((a) => chip(a.icon + ' ' + a.name, 'dog:' + a.id, a.price, (dogState.item || 'none') === a.id)).join('') + '</div>';
    }
    panel.innerHTML = `<div class="ptop"><b>✨ Personalizar</b><button class="pclose">Listo ✔</button></div>
      <div class="ptabs">${TABS.map(([id, ic, nm]) => `<button class="ptab ${id === tab ? 'on' : ''}" data-t="${id}">${ic}<small>${nm}</small></button>`).join('')}</div>
      <div class="pbody">${body}<p class="phint">🔒 se compra con monedas en el puesto de raspas</p></div>`;
    panel.querySelector('.pclose').onclick = close;
    panel.querySelectorAll('.ptab').forEach((b) => { b.onclick = () => { tab = b.dataset.t; sfx.pop(); render(); }; });
    panel.querySelectorAll('[data-k]').forEach((b) => {
      b.onclick = () => {
        if (b.classList.contains('lock')) { sfx.oops(); showMsg('🔒 Aún no lo tienes. ¡Gana monedas con los retos!'); return; }
        sfx.pop();
        const [kind, val] = b.dataset.k.split(':');
        if (kind === 'sex') set(val === 'boy' ? { sex: 'boy', hairStyle: BOY_STYLES.includes(L.hairStyle) ? L.hairStyle : 'corto', accessory: ['lazo', 'corona'].includes(L.accessory) ? 'none' : L.accessory } : { sex: 'girl', hairStyle: BOY_STYLES.slice(1).includes(L.hairStyle) ? 'coletas' : L.hairStyle });
        else if (kind === 'jersey') set({ jersey: val === 'none' ? null : val });
        else if (kind === 'hair') set({ hair: +val }); else if (kind === 'style') set({ hairStyle: val });
        else if (kind === 'shirt') set({ shirt: +val }); else if (kind === 'bottom') set({ bottom: +val });
        else if (kind === 'skin') set({ skin: +val }); else if (kind === 'acc') set({ accessory: val });
        else if (kind === 'dog') { dogState.item = val; profile.dogItem = val; save(); onChange(); render(); }
      };
    });
  }
  function close() { panel.style.display = 'none'; onClose(); }
  render();
}
