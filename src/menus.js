// Menús: pantalla de inicio, nombres, pausa, álbum, panel de padres y tienda.
import { openSheet, ask, tell, injectModalCss } from './modal.js';
import { openMap } from './worldmap.js';
import { SPECS } from './worlds/index.js';
import { save, profileName, resetProfile, addPlayer, removePlayer, MAX_PLAYERS, playerColor } from './save.js';
import { allMissionsDone } from './diploma.js';
import { STICKERS, ALBUMS } from './content/stickers.js';
import { SKILLS, skillsFor, skillState, accuracy } from './learning/engine.js';
import { T, numOptions, eq } from './learning/generators.js';
import { HAIR_COLORS, SHIRT_COLORS, BOTTOM_COLORS, ACCESSORIES, DOG_ITEMS } from './config.js';
import { DECOR } from './decor.js';
import { playCustom, addCoins, giveSticker } from './play.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { showMsg } from './ui.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hex = (n) => '#' + n.toString(16).padStart(6, '0');

// ---------- inicio ----------
export function showStart(data, { onPlay, onNames, onPlayers, world = 'sanantonio' }) {
  injectModalCss();
  const el = document.createElement('div'); el.className = 'sheet'; el.style.background = 'linear-gradient(180deg,rgba(60,190,255,.55),rgba(255,230,160,.45))';
  el.innerHTML = `<div style="text-align:center"><h1 class="titlebig">${esc(data.settings.title)}</h1>
    <div class="row" style="justify-content:center"><button class="mbtn g" id="play" style="font-size:36px;min-width:260px;min-height:92px">▶ Jugar</button>
    <button class="mbtn b" id="cfg" style="min-height:92px">⚙️ Ajustes</button>
    <button class="mbtn y" id="wld" style="min-height:92px">🌎 Mundos</button></div>
    <div class="row" style="justify-content:center;margin-top:10px"><button class="mbtn p" id="who" style="min-height:64px"></button></div></div>`;
  const who = el.querySelector('#who'), showWho = () => { who.textContent = '🧑 Juega: ' + profileName(data.active) + ' · Cambiar'; };
  showWho();
  document.body.appendChild(el);
  el.querySelector('#play').onclick = async () => { if (data.profiles.length > 1 || data.profiles[0].clave) { const i = await onPlayers(); if (i === null) { showWho(); return; } } el.remove(); onPlay(); };
  who.onclick = async () => { await onPlayers(); showWho(); };
  el.querySelector('#wld').onclick = () => openWorlds(data, world);
  el.querySelector('#cfg').onclick = async () => { await onNames(); el.querySelector('.titlebig').textContent = data.settings.title; showWho(); };
  return el;
}

// ---------- mundos ----------
import { TITLES as TITLES_SA } from './missions.js';
import { TITLES as TITLES_SCL } from './santiagoMissions.js';
import { TITLES as TITLES_GY } from './guayanaMissions.js';
import { TITLES as TITLES_IT } from './italiaMissions.js';
import { TITLES as TITLES_DEN } from './denverMissions.js';
const WORLDS = {
  sanantonio: { name: '🌵 San Antonio', titles: TITLES_SA, key: 'mis' },
  santiago: { name: '🏔️ Santiago de Chile', titles: TITLES_SCL, key: 'mis2' },
  guayana: { name: '🌴 Puerto Ordaz', titles: TITLES_GY, key: 'mis3' },
  italia: { name: '🇮🇹 Italia', titles: TITLES_IT, key: 'mis4' },
  denver: { name: '🏔️ Denver', titles: TITLES_DEN, key: 'mis5' },
};
for (const [id, s] of Object.entries(SPECS)) WORLDS[id] = { name: `${s.icon} ${s.name}`, titles: Object.fromEntries(s.missions.map((m, i) => [i + 1, m.title])), key: null };
const stateOf = (p, w) => (WORLDS[w].key ? p[WORLDS[w].key] : (p.worlds || {})[w]) || {};
const missionCount = (p, w) => Object.keys(stateOf(p, w).done || {}).length;
/** Lista de misiones de un mundo: cuáles ya están hechas y cuál sigue. */
export function openMissionList(profile, world) {
  const W = WORLDS[world], st = Object.assign({ done: {}, started: {} }, stateOf(profile, world));
  const next = [1, 2, 3, 4, 5, 6].find((n) => !st.done[n]);
  const rows = [1, 2, 3, 4, 5, 6].map((n) => {
    const done = !!st.done[n], isNext = n === next;
    return `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;margin:6px 0;border-radius:14px;font-size:22px;background:${done ? '#d8f8df' : isNext ? '#fff2c2' : '#eef3f8'};border:3px solid ${isNext ? '#ffb300' : 'transparent'}">
      <span style="font-size:28px">${done ? '✅' : isNext ? '👉' : '⭕'}</span><span style="flex:1"><b>${esc(W.titles[n])}</b>${isNext ? '<br><small>¡Esta es la que sigue!</small>' : ''}</span></div>`;
  }).join('');
  const all = next === undefined;
  openSheet(`📋 Misiones de ${W.name.replace(/^\S+\s/, '')}`, `${rows}<p style="font-size:19px;margin:10px 0 0;text-align:center">${all ? '🎓 ¡Terminaste todas! Ya tienes tu diploma.' : 'Habla con Mamá y sigue la flecha para encontrar la misión que falta.'}</p>`);
}
export function openWorlds(data, current) {
  const p = data.profiles[data.active];
  openMap(data, current, {
    count: (id) => missionCount(p, id),
    onTravel: (id) => { location.href = location.pathname + (id === 'sanantonio' ? '' : '?mundo=' + id); },
    onMissions: (id) => openMissionList(p, id),
  });
}

// ---------- clave de dibujos ----------
// Para que nadie juegue por error con el usuario de otra persona. Es una protección entre niños, no seguridad fuerte.
const DIBUJOS = ['🐶', '🍕', '⭐', '🌈', '🦋', '🍓', '⚽', '🚀', '🐱'];
const DESBLOQUEADO = 'jf-quien'; // jugador que ya puso su clave (dura mientras el juego esté abierto; sirve al cambiar de mundo)
const desbloqueado = () => { try { return sessionStorage.getItem(DESBLOQUEADO); } catch (e) { return null; } };
const desbloquear = (id) => { try { sessionStorage.setItem(DESBLOQUEADO, id); } catch (e) { /* modo privado */ } };

/** Pide 3 dibujos. Devuelve la lista elegida, 'saltar', 'adulto' o null si se cierra. */
function teclado(title, text, extra) {
  return new Promise((res) => {
    let v = [], done = false;
    const finish = (x) => { if (done) return; done = true; s.el.remove(); res(x); };
    const s = openSheet(title, `<p style="font-size:24px;margin:0;text-align:center">${text}</p>
      <div class="big" id="val" style="text-align:center;min-height:60px;letter-spacing:8px"></div>
      <div class="keys">${DIBUJOS.map((d) => `<button class="mbtn b" style="font-size:38px" data-d="${d}">${d}</button>`).join('')}</div>
      <div class="row" style="justify-content:center;margin-top:10px"><button class="mbtn gray" id="del">⌫ Borrar</button>${extra ? `<button class="mbtn y" id="ex">${extra[0]}</button>` : ''}</div>`, { onClose: () => { if (!done) { done = true; res(null); } } });
    s.el.style.zIndex = 85;
    const pinta = () => { s.body.querySelector('#val').textContent = v.join('') + '⚪'.repeat(3 - v.length); };
    s.body.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { if (v.length >= 3) return; v.push(b.dataset.d); sfx.pop(); pinta(); if (v.length === 3) setTimeout(() => finish(v), 250); }; });
    s.body.querySelector('#del').onclick = () => { v.pop(); pinta(); };
    if (extra) s.body.querySelector('#ex').onclick = () => finish(extra[1]);
    pinta();
  });
}

/** Deja pasar solo a la persona dueña del usuario. Si aún no tiene clave, la invita a crearla. */
async function entrar(data, i) {
  const p = data.profiles[i], nm = esc(profileName(i));
  if (desbloqueado() === p.id) return true;
  if (p.clave) {
    let text = `Hola, <b>${nm}</b>. Toca tus 3 dibujos.`;
    for (;;) {
      const v = await teclado('🔒 Tu clave secreta', text, ['👪 La olvidé', 'adulto']);
      if (v === null) return false;
      if (v === 'adulto') { if (await adultGate()) { delete p.clave; save(); break; } continue; }
      if (v.join() === p.clave.join()) { sfx.fanfare(); desbloquear(p.id); return true; }
      sfx.oops(); text = `Esos no son. ¡Prueba otra vez! ¿Eres <b>${nm}</b>?`;
    }
  }
  let text = `<b>${nm}</b>, elige 3 dibujos secretos. ¡No se los digas a nadie!`;
  for (;;) {
    const a = await teclado('🔑 Crea tu clave', text, ['Ahora no', 'saltar']);
    if (a === null) return false;
    if (a === 'saltar') break;
    const b = await teclado('🔑 Otra vez', 'Toca los mismos 3 dibujos para recordarlos.', ['Ahora no', 'saltar']);
    if (b === null) return false;
    if (b === 'saltar') break;
    if (a.join() === b.join()) { p.clave = a; save(); sfx.fanfare(); break; }
    sfx.oops(); text = 'No salieron iguales. Elige tus 3 dibujos de nuevo.';
  }
  desbloquear(p.id); return true;
}

// ---------- jugadores ----------
const levelTxt = (l) => (l === 'B' ? 'B · 8 años o más' : 'A · 0 a 7 años');
const langTxt = (l) => ({ es: 'Español', en: 'English', bi: 'Bilingüe' }[l] || 'Español');
/** Pantalla «¿Quién juega?». Devuelve el número del jugador elegido, o null si se cierra sin elegir. */
export function openPlayers(data, { title = '👥 ¿Quién juega?' } = {}) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => { if (done) return; done = true; resolve(v); };
    const s = openSheet(title, '', { onClose: () => finish(null) });
    const list = () => {
      s.body.innerHTML = `<div class="sgrid">${data.profiles.map((p, i) => `<button class="mbtn" data-i="${i}" style="min-height:96px;flex-direction:column;background:${playerColor(i)}"><span style="font-size:30px">${p.clave ? '🔒' : '🧑'} ${esc(profileName(i))}</span><small>${levelTxt(p.level)} · 🪙 ${p.coins || 0} · ⭐ ${p.stars || 0}</small></button>`).join('')}</div>
        <div class="row" style="margin-top:12px">${data.profiles.length < MAX_PLAYERS ? '<button class="mbtn y" id="new">➕ Nuevo jugador</button>' : '<small>Ya hay muchos jugadores.</small>'}</div>`;
      s.body.querySelectorAll('[data-i]').forEach((b) => { b.onclick = async () => { sfx.pop(); const i = +b.dataset.i; if (!(await entrar(data, i))) return; finish(i); s.el.remove(); }; });
      const nw = s.body.querySelector('#new'); if (nw) nw.onclick = form;
    };
    const form = () => {
      let level = 'A', lang = 'es';
      s.body.innerHTML = `<label class="lab">¿Cómo te llamas?</label><input class="sin" id="nm" maxlength="20" placeholder="Tu nombre" autocomplete="off">
        <label class="lab">Nivel de los retos</label><div class="row"><button class="mbtn b" data-lv="A">A · 0 a 7 años</button><button class="mbtn b" data-lv="B">B · 8 años o más</button></div>
        <label class="lab">Idioma</label><div class="row"><button class="mbtn p" data-lg="es">Español</button><button class="mbtn p" data-lg="en">English</button><button class="mbtn p" data-lg="bi">Bilingüe</button></div>
        <div class="row" style="margin-top:14px"><button class="mbtn gray" id="no">← Volver</button><button class="mbtn g" id="ok">✔ Crear</button></div>`;
      const sync = () => { s.body.querySelectorAll('[data-lv]').forEach((b) => b.classList.toggle('sel', b.dataset.lv === level)); s.body.querySelectorAll('[data-lg]').forEach((b) => b.classList.toggle('sel', b.dataset.lg === lang)); };
      s.body.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => { level = b.dataset.lv; sfx.pop(); sync(); }; });
      s.body.querySelectorAll('[data-lg]').forEach((b) => { b.onclick = () => { lang = b.dataset.lg; sfx.pop(); sync(); }; });
      sync();
      s.body.querySelector('#no').onclick = list;
      s.body.querySelector('#ok').onclick = async () => {
        const name = s.body.querySelector('#nm').value.trim();
        if (!name) { sfx.oops(); s.body.querySelector('#nm').focus(); return; }
        const i = addPlayer(name, level, lang); if (i < 0) { sfx.oops(); return; }
        sfx.fanfare(); await entrar(data, i); finish(i); s.el.remove();
      };
    };
    list();
  });
}

// ---------- nombres y ajustes ----------
export function openNames(data, { firstRun = false } = {}) {
  return new Promise((resolve) => {
    const S = data.settings, N = S.names;
    const F = [['title', 'Título del juego', S], ['sister', 'Hermana mayor', N], ['guarda', 'Guardaparque', N], ['nonna', 'Nonna (Italia)', N], ['mom', 'Mamá', N], ['dad', 'Papá', N], ['abuela', 'Abuela', N], ['abuelo', 'Abuelo', N], ['tia', 'Tía', N], ['tia2', 'Tía menor', N], ['dog', 'Perrito', N]];
    const s = openSheet(firstRun ? '¡Bienvenidos! Cuéntanos quiénes juegan' : '⚙️ Ajustes', '', { closable: !firstRun, onClose: () => resolve() });
    const commit = () => {
      s.body.querySelectorAll('.sin[data-k]').forEach((i) => { const [, , o] = F.find((f) => f[0] === i.dataset.k); const v = i.value.trim().slice(0, 20); if (v) o[i.dataset.k] = v; });
      s.body.querySelectorAll('.sin[data-pn]').forEach((i) => { const v = i.value.trim().slice(0, 20); if (v) data.profiles[+i.dataset.pn].name = v; });
    };
    const draw = () => {
      const row = (p, i) => `<div class="prow" data-p="${i}" style="border:2px solid #cfe3ff;border-radius:14px;padding:8px;margin:6px 0"><div class="row" style="align-items:center"><input class="sin" data-pn="${i}" maxlength="20" value="${esc(p.name || '')}" style="flex:1">${data.profiles.length > 1 ? `<button class="mbtn r" data-del="${i}" aria-label="Quitar jugador">🗑</button>` : ''}</div>
        <div class="row"><button class="mbtn b" data-lv="A">A · 0 a 7 años</button><button class="mbtn b" data-lv="B">B · 8 años o más</button><button class="mbtn p" data-lg="es">Español</button><button class="mbtn p" data-lg="en">English</button><button class="mbtn p" data-lg="bi">Bilingüe</button></div></div>`;
      s.body.innerHTML = `<p style="margin:0 0 6px;font-size:16px;color:#567">Los nombres solo se guardan en este dispositivo.</p>
        <h3>👥 Jugadores</h3>${data.profiles.map(row).join('')}
        ${data.profiles.length < MAX_PLAYERS ? '<div class="row"><button class="mbtn y" id="add">➕ Agregar jugador</button></div>' : ''}
        <h3>👨‍👩‍👧 Familia y juego</h3>
        ${F.map(([k, label, o]) => `<label class="lab">${label}</label><input class="sin" data-k="${k}" maxlength="20" value="${esc(o[k] || '')}">`).join('')}
        <div class="row" style="margin-top:14px"><button class="mbtn g" id="ok">✔ Guardar</button></div>`;
      s.body.querySelectorAll('[data-p]').forEach((r) => {
        const p = data.profiles[+r.dataset.p];
        const sync = () => { r.querySelectorAll('[data-lv]').forEach((b) => b.classList.toggle('sel', b.dataset.lv === p.level)); r.querySelectorAll('[data-lg]').forEach((b) => b.classList.toggle('sel', b.dataset.lg === p.lang)); };
        r.querySelectorAll('[data-lv],[data-lg]').forEach((b) => { b.onclick = () => { if (b.dataset.lv) p.level = b.dataset.lv; else p.lang = b.dataset.lg; sfx.pop(); sync(); }; });
        sync();
      });
      s.body.querySelectorAll('[data-del]').forEach((b) => {
        b.onclick = async () => {
          commit(); const i = +b.dataset.del;
          if (!(await adultGate())) return;
          if (!(await ask(`¿Quitar a ${esc(profileName(i))} y borrar todo su avance? No se puede deshacer.`, 'Sí, quitar', 'No'))) return;
          removePlayer(i); draw();
        };
      });
      const add = s.body.querySelector('#add');
      if (add) add.onclick = () => { commit(); if (addPlayer('') >= 0) { sfx.pop(); draw(); const ins = s.body.querySelectorAll('[data-pn]'); const last = ins[ins.length - 1]; if (last) { last.value = ''; last.placeholder = 'Nombre'; last.focus(); } } };
      s.body.querySelector('#ok').onclick = () => {
        commit(); data.profiles.forEach((p, i) => { if (!p.name) p.name = 'Jugador ' + (i + 1); });
        S.setupDone = true; save(); sfx.fanfare(); s.el.remove(); resolve(true);
      };
    };
    draw();
  });
}

// ---------- álbum ----------
export function openAlbum(profile, world = 'sanantonio') {
  let cur = ALBUMS.some((a) => a.id === world) ? world : 'sanantonio';
  const s = openSheet('📒 Álbum de calcomanías', '');
  const draw = () => {
    const list = STICKERS.filter((k) => k.w === cur), got = list.filter((k) => profile.stickers.includes(k.id)).length;
    s.body.innerHTML = `<div class="row" style="justify-content:center">${ALBUMS.map((a) => {
      const t = STICKERS.filter((k) => k.w === a.id), g = t.filter((k) => profile.stickers.includes(k.id)).length;
      return `<button class="mbtn ${a.id === cur ? 'g' : 'gray'}" data-a="${a.id}" style="min-height:58px;flex-direction:column">${a.icon} ${a.name}<small>${g}/${t.length}</small></button>`;
    }).join('')}</div>
      <h3 style="text-align:center">${ALBUMS.find((a) => a.id === cur).icon} ${ALBUMS.find((a) => a.id === cur).name}: ${got}/${list.length}</h3>
      <div class="sgrid" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr))">${list.map((k) => {
      const has = profile.stickers.includes(k.id);
      return `<div class="stk ${has ? '' : 'lock'}"><div class="i">${has ? k.icon : '❔'}</div><b>${has ? k.name : '???'}</b><small>${k.how}</small></div>`;
    }).join('')}</div>`;
    s.body.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { cur = b.dataset.a; sfx.pop(); draw(); }; });
  };
  draw();
  return s;
}

// ---------- panel de padres ----------
function adultGate() {
  return new Promise((res) => {
    const a = 30 + Math.floor(Math.random() * 60), b = 4 + Math.floor(Math.random() * 6), c = 10 + Math.floor(Math.random() * 80), ans = a * b + c;
    let v = '';
    const s = openSheet('👪 Solo para adultos', `<p style="font-size:24px;margin:0">Para entrar, resuelve:<br><b>${a} × ${b} + ${c} = ?</b></p>
      <div class="big" id="val" style="text-align:center;min-height:56px;color:#2d6bd6"></div>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✔'].map((k) => `<button class="mbtn ${k === '✔' ? 'g' : 'b'}" data-k="${k}">${k}</button>`).join('')}</div>`, { onClose: () => res(false) });
    s.body.querySelectorAll('[data-k]').forEach((bt) => {
      bt.onclick = () => {
        const k = bt.dataset.k;
        if (k === '⌫') v = v.slice(0, -1); else if (k === '✔') { if (+v === ans) { s.el.remove(); res(true); } else { sfx.oops(); v = ''; } } else if (v.length < 5) v += k;
        s.body.querySelector('#val').textContent = v;
      };
    });
  });
}
export async function openParent(data, onChange) {
  if (!(await adultGate())) return;
  let pi = data.active;
  const s = openSheet('👪 Panel de padres', '', {});
  const draw = () => {
    const p = data.profiles[pi];
    const rows = skillsFor(p.level).map((id) => {
      const st = skillState(p, id), acc = accuracy(st), weak = st.n >= 3 && acc < 0.6;
      return `<tr><td>${SKILLS[id].icon} ${SKILLS[id].name.es}${weak ? ' ⚠️' : ''}</td><td>${st.grade}/3</td><td>${st.n}</td>
        <td style="width:34%"><div class="bar"><i style="width:${acc === null ? 0 : Math.round(acc * 100)}%;background:${weak ? '#ff8a00' : '#00c853'}"></i></div>${acc === null ? '—' : Math.round(acc * 100) + '%'}</td></tr>`;
    }).join('');
    const weakNames = skillsFor(p.level).filter((id) => { const st = skillState(p, id); return st.n >= 3 && accuracy(st) < 0.6; }).map((id) => SKILLS[id].name.es);
    const done = Object.keys(p.mis.done).length;
    s.body.innerHTML = `<div class="row">${data.profiles.map((q, i) => `<button class="mbtn ${i === pi ? 'g' : 'gray'}" data-pi="${i}">${esc(profileName(i))}</button>`).join('')}</div>
      <h3>Clave de dibujos</h3><div class="row">${p.clave ? `<span>🔒 ${esc(profileName(pi))} tiene clave.</span><button class="mbtn r" id="noclave">Borrar la clave</button>` : `<span>${esc(profileName(pi))} no tiene clave; la creará al elegir su nombre.</span>`}</div>
      <h3>Nivel e idioma de los retos</h3>
      <div class="row"><button class="mbtn b ${p.level === 'A' ? 'sel' : ''}" data-lv="A">A · 0 a 7 años</button><button class="mbtn b ${p.level === 'B' ? 'sel' : ''}" data-lv="B">B · 8 años o más</button>
      ${['es', 'en', 'bi'].map((l) => `<button class="mbtn p ${p.lang === l ? 'sel' : ''}" data-lg="${l}">${{ es: 'Español', en: 'English', bi: 'Bilingüe' }[l]}</button>`).join('')}</div>
      <h3>Resumen</h3><div>🪙 ${p.coins} · ⭐ ${p.stars} · Misiones: ${done}/6 (San Antonio) · ${Object.keys(p.mis2 ? p.mis2.done : {}).length}/6 (Santiago) · ${Object.keys(p.mis3 ? p.mis3.done : {}).length}/6 (Puerto Ordaz) · ${Object.keys(p.mis4 ? p.mis4.done : {}).length}/6 (Italia) · ${Object.keys(p.mis5 ? p.mis5.done : {}).length}/6 (Denver)${Object.entries(SPECS).map(([id, w]) => ` · ${Object.keys(((p.worlds || {})[id] || {}).done || {}).length}/6 (${w.name})`).join('')} · Calcomanías: ${p.stickers.length}/${STICKERS.length}</div>
      <h3>Práctica por habilidad (nivel ${p.level})</h3>
      <table class="tbl"><tr><th>Habilidad</th><th>Grado</th><th>Retos</th><th>Aciertos al 1.er intento</th></tr>${rows}</table>
      <h3>Para repasar</h3><div>${weakNames.length ? '⚠️ ' + weakNames.join(', ') : 'Aún no hay habilidades con dificultad marcada (se muestran tras 3 retos).'}</div>
      <p style="font-size:14px;color:#567">Todo se guarda solo en este dispositivo.</p>`;
    const nc = s.body.querySelector('#noclave'); if (nc) nc.onclick = () => { delete p.clave; save(); draw(); };
    s.body.querySelectorAll('[data-pi]').forEach((b) => { b.onclick = () => { pi = +b.dataset.pi; draw(); }; });
    s.body.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => { p.level = b.dataset.lv; save(); onChange(); draw(); }; });
    s.body.querySelectorAll('[data-lg]').forEach((b) => { b.onclick = () => { p.lang = b.dataset.lg; save(); onChange(); draw(); }; });
  };
  draw();
}

// ---------- pausa ----------
export function openPause(api) {
  const s = openSheet('⏸ Pausa', `<div class="sgrid">
    <button class="mbtn g" id="back">▶ Seguir jugando</button>
    <button class="mbtn b" id="cfg">⚙️ Ajustes</button>
    <button class="mbtn p" id="ply">👥 Jugadores</button>
    <button class="mbtn y" id="alb">📒 Álbum</button>
    <button class="mbtn y" id="mis">📋 Mis misiones</button>
    <button class="mbtn b" id="wld">🌎 Mundos</button>
    ${allMissionsDone(api.profile(), api.world || 'sanantonio') ? '<button class="mbtn y" id="dip">🎓 Mi diploma</button>' : ''}
    <button class="mbtn p" id="snd">${isMuted() ? '🔇 Sonido apagado' : '🔊 Sonido encendido'}</button>
    <button class="mbtn b" id="par">👪 Padres</button>
    <button class="mbtn r" id="rst">🔄 Reiniciar mi progreso</button></div>`, { onClose: api.onClose });
  const q = (id) => s.body.querySelector('#' + id);
  q('back').onclick = () => s.close();
  q('cfg').onclick = async () => { await openNames(api.data); api.onNames(); };
  q('ply').onclick = async () => { const i = await openPlayers(api.data); if (i !== null) { s.close(); api.onPlayer(i); } };
  q('alb').onclick = () => openAlbum(api.profile(), api.world || 'sanantonio');
  q('mis').onclick = () => openMissionList(api.profile(), api.world || 'sanantonio');
  q('wld').onclick = () => openWorlds(api.data, api.world || 'sanantonio');
  if (q('dip')) q('dip').onclick = () => api.diploma();
  q('snd').onclick = () => { setMuted(!isMuted()); q('snd').textContent = isMuted() ? '🔇 Sonido apagado' : '🔊 Sonido encendido'; api.onMute(); };
  q('par').onclick = () => openParent(api.data, api.onNames);
  q('rst').onclick = async () => {
    const nm = profileName(api.data.active);
    if (!(await ask(`¿Borrar TODO el avance de ${esc(nm)}? (misiones, monedas y calcomanías)`, 'Sí, borrar', 'No'))) return;
    if (!(await ask('¿Seguro? Esto no se puede deshacer.', 'Sí, seguro', 'No, cancelar'))) return;
    resetProfile(api.data.active); s.close(); api.onReset();
  };
}

// ---------- tienda de raspas ----------
const RASPAS = ['🍓 Fresa', '🥭 Mango', '🍇 Uva', '🍋 Limón'];
function catalog(p) {
  const L = [{ key: 'raspa', icon: '🍧', name: 'Raspa', price: 4, repeat: true }];
  HAIR_COLORS.filter((h) => h.price).forEach((h) => L.push({ key: 'hair:' + h.c, sw: h.c, name: 'Pelo', price: h.price }));
  SHIRT_COLORS.filter((h) => h.price).forEach((h) => L.push({ key: 'shirt:' + h.c, sw: h.c, name: 'Camiseta', price: h.price }));
  BOTTOM_COLORS.filter((h) => h.price).forEach((h) => L.push({ key: 'bottom:' + h.c, sw: h.c, name: 'Short', price: h.price }));
  ACCESSORIES.filter((a) => a.price).forEach((a) => L.push({ key: 'acc:' + a.id, icon: a.icon, name: a.name, price: a.price }));
  DOG_ITEMS.filter((a) => a.price).forEach((a) => L.push({ key: 'dog:' + a.id, icon: a.icon, name: a.name + ' (perrito)', price: a.price }));
  DECOR.forEach((d) => L.push({ key: 'decor:' + d.id, icon: d.icon, name: d.name + ' (casa)', price: d.price }));
  return L;
}
/** Paga calculando: en nivel B hay 20 % de descuento; en nivel A se compara o se resta con bloques. */
function payChallenge(p, item) {
  const disc = p.level === 'B';
  // 20 % solo si da un número entero; si no, rebaja de monedas enteras
  const exact = item.price % 5 === 0, off = disc ? Math.max(1, Math.round(item.price * 0.2)) : 0;
  const cost = item.price - off;
  const left = p.coins - cost;
  let ch;
  if (disc) {
    ch = {
      type: 'choice', prompt: exact ? T('Hoy hay 20 % de descuento. ¿Cuántas monedas pagas?', "It's 20% off today. How many coins do you pay?")
        : T(`Hoy rebajan ${off} 🪙. ¿Cuántas monedas pagas?`, `Today it is ${off} coins off. How many coins do you pay?`),
      visual: eq(`${item.icon || '🛍️'} 🪙${item.price} · −${exact ? '20%' : off}`), read: exact ? T(`${item.price} monedas con veinte por ciento de descuento`, `${item.price} coins with twenty percent off`) : T(`${item.price} monedas menos ${off}`, `${item.price} coins minus ${off}`),
      options: numOptions(cost, [off, 2, 4, 1], 1), answer: cost,
      help: exact ? { html: eq(`20% de ${item.price} = ${off}`), text: T(`El 20 % de ${item.price} es ${off}. Réstalo del precio.`, `20% of ${item.price} is ${off}. Take it away from the price.`) }
        : { html: eq(`${item.price} − ${off} = ?`), text: T(`Quita ${off} al precio.`, `Take ${off} away from the price.`) },
      explain: T(`${item.price} − ${off} = ${cost}.`, `${item.price} − ${off} = ${cost}.`),
    };
  } else if (left <= 20) {
    ch = {
      type: 'choice', prompt: T('Pagas con tus monedas. ¿Cuántas te quedan?', 'You pay with your coins. How many are left?'),
      visual: eq(`🪙${p.coins} − ${cost} = ?`), read: T(`${p.coins} menos ${cost}`, `${p.coins} minus ${cost}`),
      options: numOptions(left, [1, 2, 3, 10], 0, 99), answer: left,
      help: { html: `<div class="blocks"><span class="grp">${Array.from({ length: Math.min(left, 20) }, () => '<span class="blk c1"></span>').join('')}</span><span class="grp">${Array.from({ length: cost }, () => '<span class="blk gone"></span>').join('')}</span></div>`, text: T('Quita las monedas que gastas y cuenta las que sobran.', 'Take away the coins you spend and count the rest.') },
      explain: T(`${p.coins} − ${cost} = ${left}.`, `${p.coins} − ${cost} = ${left}.`),
    };
  } else {
    ch = {
      type: 'choice', prompt: T('¿Cuál número es MAYOR?', 'Which number is BIGGER?'),
      visual: eq(`🪙${p.coins} <span class="arrow">o</span> 🏷️${cost}`), read: T(`${p.coins} o ${cost}`, `${p.coins} or ${cost}`),
      options: [{ value: p.coins, html: String(p.coins) }, { value: cost, html: String(cost) }], answer: p.coins,
      help: { html: eq(`${cost} … ${p.coins}`), text: T('El número que se dice más tarde al contar es el mayor.', 'The number you say later when counting is bigger.') },
      explain: T(`${p.coins} es mayor que ${cost}: ¡te alcanza!`, `${p.coins} is bigger than ${cost}: you can afford it!`),
    };
  }
  return { ch, cost, skill: disc ? 'dinero' : (left <= 20 ? 'sumresta' : 'comparar') };
}

export function openShop(api) {
  const p = api.profile();
  const s = openSheet('🍧 Puesto de raspas', '', { onClose: api.onClose });
  const draw = () => {
    const L = catalog(p);
    s.body.innerHTML = `<div class="row" style="margin-bottom:8px"><b style="font-size:26px">🪙 ${p.coins}</b>
      <span style="font-size:15px;color:#567">${p.level === 'B' ? '¡Hoy 20 % de descuento: calcula cuánto pagas!' : 'Paga calculando. ¡Los retos dan monedas!'}</span></div>
      <div class="sgrid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${L.map((it) => {
        const owned = !it.repeat && p.owned.includes(it.key);
        const face = it.sw ? `<span style="display:inline-block;width:46px;height:46px;border-radius:12px;border:3px solid #fff;box-shadow:0 0 0 2px #ccd;background:${hex(it.sw)}"></span>` : `<span style="font-size:42px">${it.icon}</span>`;
        return `<button class="mbtn ${owned ? 'gray' : 'y'}" data-k="${it.key}" style="flex-direction:column;min-height:104px" ${owned ? 'disabled' : ''}>${face}<small>${it.name}</small><b>${owned ? '✔ Tuyo' : '🪙 ' + it.price}</b></button>`;
      }).join('')}</div>`;
    s.body.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => buy(L.find((x) => x.key === b.dataset.k)); });
  };
  async function buy(it) {
    const { ch, cost, skill } = payChallenge(p, it);
    if (p.coins < cost) { sfx.oops(); showMsg(`Te faltan ${Math.ceil(cost - p.coins)} 🪙: ¡gana más con retos y misiones!`, 3000); return; }
    s.el.style.display = 'none';
    await playCustom(p, skill, ch);
    s.el.style.display = '';
    p.coins -= cost; save();
    if (it.key === 'raspa') { const f = RASPAS[Math.floor(Math.random() * RASPAS.length)]; sfx.coin(); await tell('🍧 ¡Qué rica!', `<p style="font-size:26px">Te tomaste una raspa de <b>${f}</b>. ¡Qué fresquita!</p>`, '¡Gracias!'); }
    else {
      p.owned.push(it.key);
      if (it.key.startsWith('decor:')) p.decor.push(it.key.slice(6)); else giveSticker(p, 'estilo');
      sfx.fanfare(); showMsg('🛍️ ¡Compraste ' + it.name + '!', 2600);
    }
    p.bought = (p.bought || 0) + 1; giveSticker(p, 'raspa'); save();
    api.onBought(); draw();
  }
  draw();
}
