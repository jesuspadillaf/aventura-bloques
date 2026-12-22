// Las 6 misiones de Italia (Roma y Delia, en Sicilia). Cada una guarda su avance en profile.mis4 (por jugador).
// Mezclan juego con historia, geografía y cultura: preguntas de nivel A (0 a 7 años) o B (8 años o más), sin castigo si te equivocas.
import * as THREE from '../lib/three.module.js';
import { block } from './characters/voxel.js';
import { sfx, startMusic } from './audio.js';
import { speak, stopSpeech } from './speech.js';
import { save } from './save.js';
import { showMsg } from './ui.js';
import { tell, openSheet } from './modal.js';
import { confetti } from './learning/challenges.js';
import { playSkill, addCoins, addStar, giveSticker } from './play.js';
import { GAME } from './config.js';
import { QUIZ } from './content/italia.js';
import { makeVespa } from './world/italia.js';

export const TITLES = { 1: 'El Coliseo de Roma', 2: 'La pizza Margherita', 3: 'El Altar de la Patria', 4: 'Paseo en Vespa por Roma', 5: 'El portal a Sicilia', 6: 'Fiesta en Delia' };
const GIVER = { 1: 'mom', 2: 'dad', 3: 'sister', 4: 'mom', 5: 'dad', 6: 'nonna' };
const HOME = { mom: [-25.5, 11.5], dad: [-20.5, 10.2], sister: [-19.2, 15.8] };
const PARTY = [42, 18];
const COL = [0xffd23f, 0x009246, 0xce2b37, 0xffffff, 0xff4fa3, 0x19d3e8, 0xff8a1f];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export function createMissions(env) {
  const { scene, world, player, dog, npcs, cam } = env;
  const P = () => env.profile();
  const N = () => env.names();
  const mis = () => P().mis4;
  const done = (n) => !!mis().done[n];
  const started = (n) => !!mis().started[n];
  const cur = () => { for (let n = 1; n <= 6; n++) if (!done(n)) return n; return 0; };
  const npcOf = (k) => npcs.find((n) => n.kind === k);
  const free = (x, z, r = 0.6) => !world.colliders.some((c) => c.h > 0.3 && x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r);
  function findFree(x, z, r = 0.7) {
    if (free(x, z, r)) return [x, z];
    for (let rad = 0.6; rad < 7; rad += 0.6) for (let a = 0; a < 6.28; a += 0.5) { const px = x + Math.cos(a) * rad, pz = z + Math.sin(a) * rad; if (free(px, pz, r)) return [px, pz]; }
    return [x, z];
  }
  function moveNpc(n, x, z, y = 0) {
    n.pos.set(x, y, z); n.baseY = y; n.model.position.set(x, y, z); n.label.position.x = x; n.label.position.z = z;
    if (n.col) { n.col.minX = x - 0.4; n.col.maxX = x + 0.4; n.col.minZ = z - 0.4; n.col.maxZ = z + 0.4; n.col.h = 99; }
  }
  const say = (kind, lines) => env.lock(async () => { await env.say(kind, lines); });
  const inDelia = () => player.pos.x > 24;

  // ---------- rayos de luz que marcan el objetivo ----------
  const beams = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.35, 9, 0.35), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.55, depthWrite: false })); col.position.y = 4.5; g.add(col);
    const dia = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshBasicMaterial({ color: 0xffd23f })); dia.position.y = 9.6; dia.rotation.set(0.6, 0.6, 0); g.add(dia);
    g.visible = false; scene.add(g); beams.push(g);
  }
  let marks = [];
  function setBeams(pts) { marks = pts.slice(); beams.forEach((b, i) => { const p = pts[i]; b.visible = !!p; if (p) b.position.set(p[0], 0, p[1]); }); }
  let lineText = '';
  const line = () => lineText;
  function setLine(t) { lineText = t; env.onLine(t); }

  // ---------- retos de historia y geografía (preguntas con 3 opciones) ----------
  const langs = () => ((P().lang || 'es') === 'bi' ? ['es', 'en'] : [P().lang || 'es']);
  async function askOne(item) {
    const L = langs(), autoRead = P().level !== 'B';
    const order = [0, 1, 2].sort(() => Math.random() - 0.5);
    return new Promise((res) => {
      const s = openSheet('🧠 ¡Un reto!', '', { closable: false, onClose: stopSpeech });
      s.el.style.zIndex = 90;
      const say = () => { stopSpeech(); L.forEach((l) => speak(item.q[l], l)); };
      s.body.innerHTML = `<div style="text-align:center"><p style="font-size:${P().level === 'B' ? 23 : 27}px;margin:4px 0 12px;line-height:1.3">${L.map((l) => esc(item.q[l])).join('<br><small style="color:#567">')}${L.length > 1 ? '</small>' : ''}</p>
        <div class="sgrid">${order.map((i, pos) => `<button class="mbtn ${['g', 'b', 'y'][pos]}" data-o="${i}" style="min-height:74px;flex-direction:column;font-size:21px">${L.map((l, k) => (k ? `<small>${esc(item.o[i][l])}</small>` : esc(item.o[i][l]))).join('')}</button>`).join('')}</div>
        <div id="fb" style="font-size:21px;margin:12px 0 4px;min-height:30px"></div>
        <div class="row"><button class="mbtn b" id="spk">🔊 Escuchar</button></div></div>`;
      s.body.querySelector('#spk').onclick = () => { sfx.pop(); say(); };
      if (autoRead) setTimeout(say, 350);
      s.body.querySelectorAll('[data-o]').forEach((b) => {
        b.onclick = () => {
          const i = +b.dataset.o;
          if (i === item.ok) {
            sfx.ding(); confetti();
            s.body.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; if (+x.dataset.o !== item.ok) x.style.opacity = 0.35; });
            s.body.querySelector('#fb').innerHTML = `✅ <b>${esc(item.f[L[0]])}</b>${L.length > 1 ? `<br><small style="color:#567">${esc(item.f[L[1]])}</small>` : ''}`;
            stopSpeech(); L.forEach((l) => speak(item.f[l], l));
            const row = s.body.querySelector('.row'); row.innerHTML = '<button class="mbtn g" id="nx">➡ Seguir</button>';
            row.querySelector('#nx').onclick = () => { sfx.pop(); s.close(); res(); };
          } else {
            sfx.pop(); b.disabled = true; b.style.opacity = 0.35;
            s.body.querySelector('#fb').textContent = '🤔 ¡Casi! Inténtalo otra vez, tú puedes.';
          }
        };
      });
    });
  }
  async function quiz(topic, idxs) {
    const lvl = P().level === 'B' ? 'B' : 'A', list = QUIZ[topic][lvl];
    let items = (idxs ? idxs.map((i) => list[i]).filter(Boolean) : list);
    if (!items.length) items = [list[0]];
    for (const it of items) await askOne(it);
  }

  // ---------- pizza: hacerla (masa, tomate, mozzarella, albahaca, horno) o comprarla ----------
  async function pizzaMaker() {
    return new Promise((res) => {
      const s = openSheet('🍕 La pizzería', '', { closable: false });
      s.el.style.zIndex = 90;
      const coins = P().coins || 0;
      const STEPS = [['🫓', 'Estira la masa', 'Stretch the dough'], ['🍅', 'Pon la salsa de tomate', 'Add the tomato sauce'], ['🧀', 'Pon la mozzarella', 'Add the mozzarella'], ['🌿', 'Pon la albahaca', 'Add the basil'], ['🔥', 'Hornea la pizza', 'Bake the pizza']];
      let step = 0;
      const pizzaHtml = () => `<div style="position:relative;width:190px;height:190px;margin:6px auto;border-radius:50%;background:${step >= 1 ? (step >= 5 ? '#d89a45' : '#f1c27d') : '#eee'};border:${step >= 1 ? '8px solid #e0a95a' : '6px dashed #ccc'};box-shadow:0 5px 0 rgba(0,0,0,.2)">
        ${step >= 2 ? '<div style="position:absolute;inset:14px;border-radius:50%;background:#e0242c"></div>' : ''}
        ${step >= 3 ? [[40, 50], [95, 40], [60, 100], [110, 105], [75, 70], [40, 115]].map(([x, y]) => `<div style="position:absolute;left:${x}px;top:${y}px;width:34px;height:30px;border-radius:50%;background:#fff"></div>`).join('') : ''}
        ${step >= 4 ? [[62, 60], [108, 78], [52, 108]].map(([x, y]) => `<div style="position:absolute;left:${x}px;top:${y}px;font-size:28px">🌿</div>`).join('') : ''}
        ${step >= 5 ? '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:44px;opacity:.9">✨</div>' : ''}</div>`;
      const draw = () => {
        if (step === 0 && !s.mode) {
          s.body.innerHTML = `<p style="font-size:22px;margin:0 0 10px;text-align:center">¡Buon giorno! Aquí hacemos la <b>pizza Margherita</b>: verde, blanca y roja, como la bandera. 🇮🇹</p>
            <div class="row"><button class="mbtn g" id="mk" style="min-height:80px">👩‍🍳 Hacerla yo</button><button class="mbtn y" id="by" style="min-height:80px" ${coins < 5 ? 'disabled' : ''}>🪙 Comprarla (5)</button></div>${coins < 5 ? '<p style="text-align:center;font-size:16px;color:#567">Para comprarla necesitas 5 monedas. ¡Mejor hazla tú!</p>' : ''}`;
          s.body.querySelector('#mk').onclick = () => { sfx.pop(); s.mode = 'make'; draw(); };
          s.body.querySelector('#by').onclick = () => { if (coins < 5) return; P().coins = coins - 5; save(); env.refreshHud(); sfx.ding(); s.close(); res('bought'); };
          return;
        }
        if (step >= 5) {
          s.body.innerHTML = `${pizzaHtml()}<p style="font-size:24px;text-align:center;margin:6px 0"><b>¡Pizza Margherita lista!</b> 🍕</p><p style="text-align:center;font-size:18px;margin:0">Albahaca verde 🌿 · mozzarella blanca 🧀 · tomate rojo 🍅</p><div class="row" style="margin-top:12px"><button class="mbtn g" id="ok">✔ ¡Qué rica!</button></div>`;
          s.body.querySelector('#ok').onclick = () => { sfx.fanfare(); s.close(); res('made'); }; return;
        }
        const [e, es, en] = STEPS[step], L = langs();
        s.body.innerHTML = `${pizzaHtml()}<div class="row"><button class="mbtn g" id="nx" style="min-height:82px;font-size:25px;flex-direction:column">${e} ${L.includes('es') ? es : en}${L.length > 1 ? `<small>${en}</small>` : ''}</button></div><p style="text-align:center;font-size:15px;color:#567;margin:6px 0 0">Paso ${step + 1} de 5</p>`;
        s.body.querySelector('#nx').onclick = () => { sfx.pop(); step++; draw(); };
      };
      draw();
    });
  }

  // ---------- viaje por el portal ----------
  async function fadeTo(fn) {
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:200;background:radial-gradient(circle,#fff,#c9a7ff);opacity:0;transition:opacity .55s;pointer-events:none';
    document.body.appendChild(ov); void ov.offsetWidth; ov.style.opacity = 1; await sleep(650);
    fn(); await sleep(300); ov.style.opacity = 0; await sleep(650); ov.remove();
  }
  async function travel(toDelia) {
    const to = toDelia ? world.spots.portalDelia : world.spots.portalRome;
    const dest = toDelia ? [to.x + 3.2, to.z - 1.2] : [to.x - 3.2, to.z - 1.2];
    await env.lock(async () => {
      sfx.fanfare(); showMsg(toDelia ? '🌀 ¡Cruzando el portal hacia Sicilia!' : '🌀 ¡Volviendo a Roma!', 2200);
      await fadeTo(() => {
        const [x, z] = findFree(dest[0], dest[1], 0.9);
        player.pos.set(x, 0, z); player.vy = 0; player.facing = toDelia ? Math.PI / 2 : -Math.PI / 2; player.model.position.copy(player.pos); player.model.rotation.y = player.facing;
        dog.place(x + 1.4, z + 1.0); cam.yaw = 0;
        if (vespa.on) { vespa.group.position.set(x, 0, z); }
      });
      if (toDelia) { giveSticker(P(), 'portal'); if (started(5)) { mis().prog.m5.crossed = true; save(); refresh(); } showMsg('🍋 ¡Bienvenida a Delia, en Sicilia!', 3400); }
    });
  }

  // ---------- Vespa ----------
  const vespa = { on: false, group: makeVespa(0x7fe0c0) };
  vespa.group.visible = false; scene.add(vespa.group);
  const BASE_SPEED = GAME.walkSpeed;
  function mount() {
    vespa.on = true; vespa.group.visible = true; world.parked[0].visible = false; GAME.walkSpeed = BASE_SPEED * 2.1;
    vespa.group.position.copy(player.pos); giveSticker(P(), 'vespa'); sfx.boing(); showMsg('🛵 ¡Brrr! Estás en la Vespa. Toca ✋ para bajarte.', 3200);
  }
  function dismount() {
    vespa.on = false; GAME.walkSpeed = BASE_SPEED; world.parked[0].visible = true; vespa.group.visible = false;
    player.model.position.y = player.pos.y; sfx.pop();
    const [x, z] = findFree(player.pos.x + 1.6, player.pos.z + 1.0, 0.8); player.pos.set(x, 0, z); player.model.position.copy(player.pos);
  }

  const stepLine = (n) => {
    const pr = mis().prog['m' + n] || {};
    if (!started(n)) return n === 6 ? `➜ Habla con ${N().nonna} en la plaza de Delia 🍋` : `➜ Habla con ${N()[GIVER[n]]} 🏠`;
    switch (n) {
      case 1: return '🏟️ Entra al Coliseo por la puerta sur y pisa la arena';
      case 2: return '🍕 Ve a la pizzería: ¡haz o compra una pizza Margherita!';
      case 3: return '🇮🇹 Ve al Altar de la Patria, el monumento blanco con banderas';
      case 4: return vespa.on ? `🛵 Pasa en Vespa por Plaza Navona, Fontana de Trevi y Foro Romano: ${(pr.got || []).length} de 3` : '🛵 Sube a una Vespa (la de color menta, junto a la calle)';
      case 5: return pr.crossed ? '🌋 Ve al mirador del Etna, en el norte de Delia, y mira el volcán' : '🌀 Cruza el portal morado, junto al mar, hacia Sicilia';
      default: return (pr.got || []).length >= 2 ? '🎉 ¡Todos a la plaza de Delia: empieza la fiesta!' : `⛪ En Delia: toca la campana de la Chiesa Madre y mira las pinturas de Totò Montebello: ${(pr.got || []).length} de 2`;
    }
  };

  async function complete(n, coins, text) {
    const p = P(); mis().done[n] = true; save();
    giveSticker(p, 'i' + n); addCoins(p, coins); addStar(p); confetti(); sfx.fanfare();
    speak('¡Misión cumplida! ' + text, 'es');
    await env.lock(() => tell('🎉 ¡Misión cumplida!', `<p style="font-size:28px;margin:0"><b>${TITLES[n]}</b></p><p style="font-size:22px">${text}</p><p style="font-size:30px;margin:6px 0">+${coins} 🪙 &nbsp; +1 ⭐ &nbsp; + calcomanía</p>`, '¡Genial!'));
    refresh();
    if (!cur()) {
      showMsg('🌟 ¡Completaste Italia!', 4000);
      if (!mis().diploma && env.diploma) { mis().diploma = true; save(); sfx.fanfare(); await env.diploma(); }
    } else if (!started(cur())) showMsg(stepLine(cur()), 4500);
  }

  // ---------- diálogos ----------
  const offerLines = (n) => {
    const me = env.playerName();
    if (n === 1) return [`¡Ciao, ${me}! Bienvenida a Roma, la capital de Italia. Esta es la bandera italiana: verde, blanca y roja.`, 'Hace casi 2.000 años los romanos construyeron el Coliseo, un estadio enorme.', 'Entra por la puerta sur y pisa la arena. ¡Sigue el rayo amarillo!'];
    if (n === 2) return [`¡${me}! Roma huele a pizza. La más famosa es la Margherita, con los colores de la bandera.`, 'Ve a la pizzería: puedes hacerla tú o comprarla.'];
    if (n === 3) return [`¡Mira, ${me}! Ese monumento blanco gigante es el Altar de la Patria.`, 'Está dedicado a la unión de Italia en un solo país. Ve hasta allá, ¡hay banderas por todos lados!'];
    if (n === 4) return [`¡${me}, vamos a pasear como los romanos: en Vespa!`, 'La Vespa es una moto muy italiana. Sube a la de color menta y pasa por la Plaza Navona, la Fontana de Trevi y el Foro Romano.'];
    if (n === 5) return [`¡${me}! Hoy viajamos por un portal mágico hasta Sicilia, una isla grande de Italia.`, 'Entra al portal morado, junto al mar. Al otro lado está Delia, un pueblito de Sicilia, y allí se ve el volcán Etna.'];
    return [`¡Ciao, ${me}! Soy ${N().nonna}. Bienvenida a Delia, mi pueblo, en Sicilia. ¡Qué contenta estoy!`, 'Toca la campana de la Chiesa Madre, la iglesia principal de la Plaza Matrice, y mira las pinturas de Totò Montebello.', 'Después ven a la plaza: ¡hacemos una fiesta con tarantela!'];
  };
  async function offer(n) {
    mis().started[n] = true; mis().prog['m' + n] = mis().prog['m' + n] || {}; save();
    if (n === 5 && inDelia()) mis().prog.m5.crossed = true;
    await say(GIVER[n], offerLines(n)); refresh();
  }

  async function coliseo() {
    sfx.pop();
    await env.lock(async () => {
      showMsg('🏟️ ¡Estás en la arena del Coliseo!', 2400);
      await env.say('mom', ['Aquí se hacían espectáculos para miles de personas. ¡Escucha mi pregunta!']);
      await quiz('coliseo', P().level === 'B' ? [0, 1, 2] : [0, 1]);
      await playSkill(P(), null);
    });
    await complete(1, 12, 'Visitaste el Coliseo de Roma, un estadio de hace casi 2.000 años.');
  }
  async function pizzeria() {
    sfx.pop();
    let how;
    await env.lock(async () => {
      how = await pizzaMaker(); giveSticker(P(), 'pizza');
      await quiz('pizza');
      await playSkill(P(), null);
    });
    await complete(2, 14, how === 'bought' ? 'Compraste una pizza Margherita: verde, blanca y roja como la bandera de Italia.' : 'Hiciste una pizza Margherita: ¡verde, blanca y roja como la bandera de Italia!');
  }
  async function altare() {
    sfx.pop();
    await env.lock(async () => {
      showMsg('🇮🇹 ¡El Altar de la Patria!', 2400);
      await env.say('sister', ['Este monumento se hizo para recordar que Italia se unió en un solo país. Hay una llama que siempre está encendida.']);
      await quiz('altare', P().level === 'B' ? [0, 2] : [0]);
      await playSkill(P(), null);
    });
    await complete(3, 14, 'Conociste el Altar de la Patria, el monumento blanco de Roma.');
  }
  async function checkpoint(key, topic, idxs) {
    const pr = mis().prog.m4; pr.got = pr.got || []; if (pr.got.includes(key)) return;
    await env.lock(async () => { sfx.ding(); showMsg({ navona: '🏛️ ¡Plaza Navona!', trevi: '⛲ ¡Fontana de Trevi!', foro: '🏺 ¡Foro Romano!' }[key], 2200); await quiz(topic, idxs); });
    pr.got.push(key); save(); refresh();
    if (key === 'trevi') { giveSticker(P(), 'moneda_trevi'); showMsg('🪙 Lanzas una moneda a la fuente: ¡así vuelves a Roma!', 3200); }
    if (pr.got.length === 3) { if (vespa.on) dismount(); await complete(4, 16, 'Recorriste Roma en Vespa y pasaste por Plaza Navona, la Fontana de Trevi y el Foro Romano.'); }
  }
  async function etnaQuiz() {
    sfx.pop();
    await env.lock(async () => {
      showMsg('🌋 ¡Mira el Etna!', 2400);
      await env.say('dad', ['¡Allá está el Etna! Es un volcán muy grande, y echa humo. Está en la isla de Sicilia.']);
      await quiz('sicilia'); await quiz('etna'); await playSkill(P(), null);
    });
    await complete(5, 15, 'Cruzaste el portal hasta Sicilia y viste el volcán Etna.');
  }
  async function church() {
    const pr = mis().prog.m6; pr.got = pr.got || []; if (pr.got.includes('iglesia')) return;
    await env.lock(async () => { await env.say('nonna', ['Esta es la Chiesa Madre de Delia, la iglesia principal de la Plaza Matrice. ¡Escucha cómo suena su campana!']); await quiz('iglesia'); });
    pr.got.push('iglesia'); save(); refresh(); showMsg('⛪ ¡Visitaste la Chiesa Madre!', 3000);
  }
  async function murals() {
    const pr = mis().prog.m6; pr.got = pr.got || []; if (pr.got.includes('murales')) return;
    await env.lock(async () => { await env.say('nonna', ['Mira cuántos colores: el sol, el mar, los limones y el volcán. Aquí se muestran las pinturas de Totò Montebello. ¡Qué orgullo para Sicilia!']); });
    pr.got.push('murales'); save(); refresh(); showMsg('🎨 ¡Admiraste las pinturas!', 3000);
  }
  world.hooks.iglesia = () => (cur() === 6 && started(6) ? church() : null);
  world.hooks.murales = () => (cur() === 6 && started(6) ? murals() : null);
  world.hooks.etna = () => (cur() === 5 && started(5) && mis().prog.m5.crossed ? etnaQuiz() : null);

  // ---------- estado visual ----------
  let objs = [];
  const addObj = (o) => { scene.add(o); objs.push(o); return o; };
  function refresh() {
    objs.forEach((o) => scene.remove(o)); objs = [];
    dog.follow = true; if (Math.hypot(dog.pos.x - player.pos.x, dog.pos.z - player.pos.z) > 25) dog.place(player.pos.x + 1.5, player.pos.z + 1.5);
    const crossed = done(5) || !!(mis().prog.m5 && mis().prog.m5.crossed), atParty = started(6) && (mis().prog.m6.got || []).length >= 2 || done(6);
    ['mom', 'dad', 'sister'].forEach((k) => {
      const q = atParty ? [PARTY[0] + { mom: -2, dad: 2, sister: -4 }[k], PARTY[1] + 2.5] : crossed ? [world.spots.nonna.x + { mom: 3, dad: 5, sister: 1 }[k], world.spots.nonna.z + 2.6] : HOME[k];
      const [x, z] = findFree(q[0], q[1], 0.8); moveNpc(npcOf(k), x, z);
    });
    { const q = atParty ? [PARTY[0] + 4, PARTY[1] + 2.5] : [world.spots.nonna.x, world.spots.nonna.z]; const [x, z] = findFree(q[0], q[1], 0.8); moveNpc(npcOf('nonna'), x, z); }

    const n = cur(), pts = [], pr = n ? (mis().prog['m' + n] = mis().prog['m' + n] || {}) : {};
    if (!n) { setLine('⭐ ¡Misiones completas! Pasea en Vespa, cruza el portal, mira el Etna y escucha la tarantela.'); setBeams([]); return; }
    setLine(stepLine(n));
    if (!started(n)) { const h = npcOf(GIVER[n]); setBeams([[h.pos.x, h.pos.z]]); return; }
    pr.got = pr.got || [];
    const S = world.spots;
    if (n === 1) pts.push([S.coliseo.x, S.coliseo.z - 1]);
    if (n === 2) pts.push([S.pizzeria.x, S.pizzeria.z]);
    if (n === 3) pts.push([S.altare.x, S.altare.z]);
    if (n === 4) { if (!vespa.on) pts.push([S.vespa.x, S.vespa.z]); else ['navona', 'trevi', 'foro'].forEach((k) => { if (!pr.got.includes(k)) pts.push([S[k].x, S[k].z]); }); }
    if (n === 5) pts.push(pr.crossed ? [S.mirador.x - 1, S.mirador.z] : [S.portalRome.x, S.portalRome.z]);
    if (n === 6) { if (pr.got.length >= 2) pts.push(PARTY); else { if (!pr.got.includes('iglesia')) pts.push([S.iglesia.x, S.iglesia.z]); if (!pr.got.includes('murales')) pts.push([S.murales.x, S.murales.z]); } }
    setBeams(pts);
  }

  // ---------- final: tarantela, fuegos artificiales, foto de familia y diploma ----------
  const sparks = []; const fw = { on: false, t: 0, next: 0, dance: false };
  for (let i = 0; i < 120; i++) { const m = block(0.28, 0.28, 0.28, COL[i % COL.length], 0, -50, 0, false); m.visible = false; scene.add(m); sparks.push({ m, v: new THREE.Vector3(), life: 0 }); }
  let spi = 0;
  function burst(x, y, z) {
    const col = COL[Math.floor(Math.random() * COL.length)];
    for (let k = 0; k < 22; k++) { const s = sparks[spi++ % sparks.length], a = Math.random() * 6.283, el = (Math.random() - 0.3) * 2.2, v = 5 + Math.random() * 3;
      s.m.position.set(x, y, z); s.v.set(Math.cos(a) * Math.cos(el) * v, Math.sin(el) * v + 2, Math.sin(a) * Math.cos(el) * v); s.life = 1.5 + Math.random() * 0.5;
      s.m.material = s.m.material.clone(); s.m.material.color.setHex(Math.random() < 0.6 ? col : 0xffffff); s.m.visible = true; }
    sfx.pop(); setTimeout(() => sfx.ding(), 120);
  }
  let finaleOn = false; // solo en memoria: si se cierra el juego, la fiesta vuelve a empezar
  async function finale() {
    if (finaleOn) return; finaleOn = true; const pr = mis().prog.m6;
    await env.lock(async () => {
      setBeams([]); const me = env.playerName();
      if (vespa.on) dismount();
      await env.say('nonna', [`¡Llegaste, ${me}! Que empiece la tarantela.`]);
      startMusic(4, 'tarantella'); fw.on = true; fw.dance = true; fw.t = 0; fw.next = 0;
      showMsg('🪕 ¡Tarantela con mandolina, pandero y acordeón!', 5000);
      await env.say('dad', ['¡Qué ritmo! En Sicilia se baila así en las fiestas del pueblo.']);
      await sleep(6500); fw.on = false; fw.dance = false;
      ['mom', 'dad', 'sister', 'nonna'].forEach((k) => { const n = npcOf(k); n.baseY = 0; });
      await env.say('sister', ['¡Qué linda fiesta! Hagamos una foto de familia en la plaza, con la Chiesa Madre y el obelisco detrás.']);
      const [bx, bz] = PARTY, row = { sister: [-3.2, 0], mom: [-1.1, 0], dad: [1.1, 0], nonna: [3.2, 0] };
      for (const k of Object.keys(row)) { const q = row[k], n = npcOf(k); moveNpc(n, bx + q[0], bz + q[1]); n.facing = 0; }
      player.pos.set(bx, 0, bz + 1.6); player.facing = 0; player.vy = 0; player.model.position.copy(player.pos); player.model.rotation.y = 0;
      dog.place(bx + 0.9, bz + 2.6); dog.model.rotation.y = 0; dog.facing = 0; dog.follow = false;
      cam.yaw = 0; cam.pitch = 0.16; cam.dist = 11; cam.cur = 11;
      env.hideUi(true);
      for (const t of ['3', '2', '1']) { showMsg(t, 900); sfx.pop(); await sleep(950); }
      sfx.ding(); showMsg('📸 ¡Foto!', 800); await sleep(250);
      const img = await env.capture();
      cam.dist = GAME.camDistance; cam.pitch = GAME.camPitch; env.hideUi(false); dog.follow = true;
      pr.photo = true; save(); giveSticker(P(), 'foto_fam_it');
      await env.photoScreen(img);
    });
    finaleOn = false;
    await complete(6, 25, '¡Qué fiesta! Tarantela, la Chiesa Madre, el Etna y toda la familia reunida en Delia, Sicilia.');
  }

  // ---------- ✋ ----------
  function interactables() {
    const L = [];
    if (vespa.on) { L.push({ id: 'bajar', x: player.pos.x, z: player.pos.z, r: 999, label: 'Bajarte de la Vespa', run: async () => dismount() }); return L; }
    const S = world.spots;
    L.push({ id: 'vespa', x: S.vespa.x, z: S.vespa.z + 0.4, r: 3.0, label: 'Subir a la Vespa 🛵', run: async () => { mount(); refresh(); } });
    L.push({ id: 'portal_a', x: S.portalRome.x, z: S.portalRome.z, r: 3.2, label: 'Cruzar el portal a Sicilia 🌀', run: () => travel(true) });
    L.push({ id: 'portal_b', x: S.portalDelia.x, z: S.portalDelia.z, r: 3.2, label: 'Volver a Roma por el portal 🌀', run: () => travel(false) });
    const n = cur(); if (!n || !started(n)) return L;
    if (n === 1) L.push({ id: 'arena', x: S.coliseo.x, z: S.coliseo.z - 1, r: 3.6, label: 'Pisar la arena del Coliseo', run: coliseo });
    if (n === 2) L.push({ id: 'pizzeria', x: S.pizzeria.x, z: S.pizzeria.z, r: 3.2, label: 'Entrar a la pizzería', run: pizzeria });
    if (n === 3) L.push({ id: 'altar', x: S.altare.x, z: S.altare.z, r: 4.0, label: 'Leer sobre el Altar de la Patria', run: altare });
    return L;
  }
  function talk(id) {
    const n = cur(); if (!n) return null;
    if (!started(n) && GIVER[n] === id) return offer(n);
    return null;
  }
  function autoOffer() { refresh(); const n = cur(); if (n && !started(n)) showMsg(stepLine(n), 4500); }

  let tt = 0;
  function update(dt) {
    tt += dt;
    beams.forEach((b) => { if (b.visible) { b.children[1].rotation.y += dt * 2.5; b.children[1].position.y = 9.6 + Math.sin(tt * 3) * 0.3; } });
    sparks.forEach((s) => { if (!s.m.visible) return; s.life -= dt; s.v.y -= 6 * dt; s.m.position.addScaledVector(s.v, dt); s.m.scale.setScalar(Math.max(0.01, Math.min(0.28, s.life * 0.3))); if (s.life <= 0) s.m.visible = false; });
    if (fw.on) { fw.t += dt; if (fw.t > fw.next) { fw.next = fw.t + 0.55 + Math.random() * 0.5; burst(PARTY[0] + (Math.random() - 0.5) * 24, 14 + Math.random() * 7, PARTY[1] - 20 + (Math.random() - 0.5) * 6); } }
    if (fw.dance) ['mom', 'dad', 'sister', 'nonna'].forEach((k, i) => { const n = npcOf(k); if (n) n.baseY = Math.abs(Math.sin(tt * 6 + i)) * 0.3; });
    if (vespa.on) {
      vespa.group.position.set(player.pos.x, player.pos.y, player.pos.z); vespa.group.rotation.y = player.facing;
      player.model.position.y = player.pos.y + 0.5;
    }
    if (env.isBusy()) return;
    const n = cur(), S = world.spots;
    if (n === 5 && started(5) && !mis().prog.m5.crossed && inDelia()) { mis().prog.m5.crossed = true; save(); refresh(); }
    if (n === 4 && started(4) && vespa.on) {
      const pr = mis().prog.m4; pr.got = pr.got || [];
      for (const [k, topic, idxs] of [['navona', 'vespa'], ['trevi', 'trevi'], ['foro', 'altare', [1]]]) if (!pr.got.includes(k) && Math.hypot(player.pos.x - S[k].x, player.pos.z - S[k].z) < 3.4) { checkpoint(k, topic, idxs); break; }
    }
    if (n === 6 && started(6) && (mis().prog.m6.got || []).length >= 2 && Math.hypot(player.pos.x - PARTY[0], player.pos.z - PARTY[1]) < 5) finale();
  }

  return { refresh, update, interactables, talk, autoOffer, drive: () => false, line, marks: () => marks, boating: false, current: cur };
}
