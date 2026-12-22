// Las 6 misiones de Denver, Colorado (deportes y Montañas Rocosas). Cada una guarda su avance en profile.mis5 (por jugador).
// Mezclan minijuegos de deporte (tocar «¡Ahora!» cuando la barra pase por la zona verde) con preguntas de nivel A (0 a 7 años) o B (8 años o más).
// Nunca se pierde: si fallas, la zona verde se hace más grande y puedes intentarlo otra vez.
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
import { QUIZ } from './content/denver.js';

export const TITLES = { 1: 'La milla de altura', 2: 'Béisbol en Coors Field', 3: 'Fútbol americano', 4: 'Hockey sobre hielo', 5: 'Baloncesto con los Nuggets', 6: 'Concierto en Red Rocks' };
const GIVER = { 1: 'mom', 2: 'dad', 3: 'sister', 4: 'mom', 5: 'dad', 6: 'sister' };
const HOME = { mom: [-3.4, 9.2], dad: [3.4, 9.4], sister: [0.6, 15.6] };
const COL = [0xffd23f, 0xff7a1a, 0x2d9cff, 0xffffff, 0xff4fa3, 0x6be36b, 0xa855f7];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// Minijuegos: icono, título, cuántos aciertos hacen falta y los mensajes de cada tiro
const KINDS = {
  bate: { icon: '⚾', actor: '🧢', title: '¡A batear!', need: 3, btn: '¡Batea!', hit: '⚾ ¡BATAZO!', miss: '¡Strike! Casi... ¡otra vez!', col: '#6b3fa0', say: 'Cuando la barra pase por lo verde, ¡batea la pelota!' },
  patada: { icon: '🏈', actor: '🦵', title: '¡Gol de campo!', need: 2, btn: '¡Patea!', hit: '🏈 ¡GOL DE CAMPO! +3', miss: '¡Por poquito! Otra vez', col: '#ff7a1a', say: 'Patea el balón cuando la barra pase por lo verde. ¡Que pase entre los postes!' },
  puck: { icon: '🏒', actor: '🧊', title: '¡A meter goles!', need: 3, btn: '¡Dispara!', hit: '🥅 ¡GOOOL!', miss: '¡Lo atajó el portero! Otra vez', col: '#8c2f56', say: 'Dispara el disco cuando la barra pase por lo verde.' },
  tiro: { icon: '🏀', actor: '👟', title: '¡A encestar!', need: 3, btn: '¡Lanza!', hit: '🏀 ¡CANASTA!', miss: '¡Rebotó en el aro! Otra vez', col: '#0b2a5c', say: 'Lanza el balón cuando la barra pase por lo verde.' },
};

export function createMissions(env) {
  const { scene, world, player, dog, npcs, cam } = env;
  const P = () => env.profile();
  const N = () => env.names();
  const mis = () => P().mis5;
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

  // ---------- retos (preguntas con 3 opciones) ----------
  const langs = () => ((P().lang || 'es') === 'bi' ? ['es', 'en'] : [P().lang || 'es']);
  async function askOne(item) {
    const L = langs(), autoRead = P().level !== 'B';
    const order = [0, 1, 2].sort(() => Math.random() - 0.5);
    return new Promise((res) => {
      const s = openSheet('🧠 ¡Un reto!', '', { closable: false, onClose: stopSpeech });
      s.el.style.zIndex = 90;
      const sayIt = () => { stopSpeech(); L.forEach((l) => speak(item.q[l], l)); };
      s.body.innerHTML = `<div style="text-align:center"><p style="font-size:${P().level === 'B' ? 23 : 27}px;margin:4px 0 12px;line-height:1.3">${L.map((l) => esc(item.q[l])).join('<br><small style="color:#567">')}${L.length > 1 ? '</small>' : ''}</p>
        <div class="sgrid">${order.map((i, pos) => `<button class="mbtn ${['g', 'b', 'y'][pos]}" data-o="${i}" style="min-height:74px;flex-direction:column;font-size:21px">${L.map((l, k) => (k ? `<small>${esc(item.o[i][l])}</small>` : esc(item.o[i][l]))).join('')}</button>`).join('')}</div>
        <div id="fb" style="font-size:21px;margin:12px 0 4px;min-height:30px"></div>
        <div class="row"><button class="mbtn b" id="spk">🔊 Escuchar</button></div></div>`;
      s.body.querySelector('#spk').onclick = () => { sfx.pop(); sayIt(); };
      if (autoRead) setTimeout(sayIt, 350);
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

  // ---------- minijuego de deporte: toca «¡Ahora!» cuando la barra pase por la zona verde ----------
  async function meter(kind, need) {
    const K = KINDS[kind], B = P().level === 'B';
    need = need || K.need;
    return new Promise((res) => {
      const s = openSheet(K.title, '', { closable: false });
      s.el.style.zIndex = 90;
      let hits = 0, misses = 0, busy = false, raf = 0, zc = 0.5, zw = B ? 0.22 : 0.34;
      const speed = B ? 3.6 : 2.5;
      s.body.innerHTML = `<div style="text-align:center">
        <p style="font-size:22px;margin:0 0 8px">${esc(K.say)}</p>
        <div style="font-size:54px;line-height:1.1" id="stage">${K.actor} ${K.icon}</div>
        <div style="position:relative;height:54px;margin:12px 6px;border-radius:27px;background:linear-gradient(90deg,#ffd0d0,#fff3c4 40%,#fff3c4 60%,#ffd0d0);border:4px solid ${K.col};overflow:hidden">
          <div id="zone" style="position:absolute;top:0;bottom:0;background:#5fe36b;opacity:.95;border-left:3px solid #1d9b3a;border-right:3px solid #1d9b3a"></div>
          <div id="mk" style="position:absolute;top:2px;bottom:2px;width:12px;border-radius:6px;background:${K.col};box-shadow:0 0 0 3px #fff"></div></div>
        <div id="fb" style="font-size:26px;font-weight:800;min-height:36px;margin-bottom:6px"></div>
        <div class="row"><button class="mbtn g" id="go" style="min-height:84px;font-size:30px">${K.btn}</button></div>
        <p id="cnt" style="font-size:30px;margin:8px 0 0"></p></div>`;
      const zone = s.body.querySelector('#zone'), mk = s.body.querySelector('#mk'), fb = s.body.querySelector('#fb'), cnt = s.body.querySelector('#cnt'), stage = s.body.querySelector('#stage');
      const setZone = () => { zc = 0.28 + Math.random() * 0.44; const w = Math.min(0.5, zw + misses * 0.05); zone.style.left = ((zc - w / 2) * 100) + '%'; zone.style.width = (w * 100) + '%'; return w; };
      let zcur = setZone(), pos = 0, t0 = performance.now();
      const draw = () => { cnt.textContent = Array.from({ length: need }, (_, i) => (i < hits ? K.icon : '⚪')).join(' '); };
      draw();
      const loop = () => { pos = 0.5 + 0.5 * Math.sin((performance.now() - t0) / 1000 * speed - Math.PI / 2); mk.style.left = `calc(${pos * 100}% - ${pos * 12}px)`; raf = requestAnimationFrame(loop); };
      loop();
      const shoot = async () => {
        if (busy) return; busy = true;
        const ok = Math.abs(pos - zc) <= zcur / 2;
        stage.textContent = `${K.actor} ➜ ${K.icon}`;
        await sleep(280);
        if (ok) { hits++; sfx.ding(); fb.style.color = '#1d9b3a'; fb.textContent = K.hit; confetti(); stage.textContent = `${K.icon} ✨`; }
        else { misses++; sfx.pop(); fb.style.color = '#d6602a'; fb.textContent = K.miss; stage.textContent = `${K.actor} ${K.icon}`; }
        draw();
        if (hits >= need) { cancelAnimationFrame(raf); sfx.fanfare(); await sleep(1100); s.close(); res(true); return; }
        await sleep(520); zcur = setZone(); busy = false;
      };
      s.body.querySelector('#go').onclick = shoot;
    });
  }

  // ---------- estado visual y textos ----------
  const stepLine = (n) => {
    const pr = mis().prog['m' + n] || {};
    if (!started(n)) return `➜ Habla con ${N()[GIVER[n]]} 🏠`;
    switch (n) {
      case 1: return '🏔️ Ve al Capitolio dorado y párate en el escalón de la milla';
      case 2: return '⚾ Ve a Coors Field (el estadio morado) y batea en el home';
      case 3: return '🏈 Ve al estadio de los Broncos (naranja y azul) y patea un gol de campo';
      case 4: return '🏒 Entra a Ball Arena: ¡a la pista de hielo a meter goles!';
      case 5: return '🏀 En Ball Arena, ve a la cancha de los Nuggets y encesta';
      default: return (pr.got || []).length >= 2 ? '🎸 ¡Todos a Red Rocks: empieza el concierto con ' + N().dog + '!' : `🏔️ Ve al mirador de las Rocosas y mira a los alces: ${(pr.got || []).length} de 2`;
    }
  };

  async function complete(n, coins, text) {
    const p = P(); mis().done[n] = true; save();
    giveSticker(p, 'd' + n); addCoins(p, coins); addStar(p); confetti(); sfx.fanfare();
    speak('¡Misión cumplida! ' + text, 'es');
    await env.lock(() => tell('🎉 ¡Misión cumplida!', `<p style="font-size:28px;margin:0"><b>${TITLES[n]}</b></p><p style="font-size:22px">${text}</p><p style="font-size:30px;margin:6px 0">+${coins} 🪙 &nbsp; +1 ⭐ &nbsp; + calcomanía</p>`, '¡Genial!'));
    refresh();
    if (!cur()) {
      showMsg('🌟 ¡Completaste Denver!', 4000);
      if (!mis().diploma && env.diploma) { mis().diploma = true; save(); sfx.fanfare(); await env.diploma(); }
    } else if (!started(cur())) showMsg(stepLine(cur()), 4500);
  }

  const offerLines = (n) => {
    const me = env.playerName(), lu = N().dog;
    if (n === 1) return [`¡Hola, ${me}! Bienvenida a Denver, la capital de Colorado. Detrás de la ciudad se ven las Montañas Rocosas con nieve.`, 'A Denver le dicen «Mile High City» porque está a una milla de altura sobre el nivel del mar.', `Ve al Capitolio, el edificio con el domo dorado, y párate en el escalón de la milla. ¡${lu} te acompaña!`];
    if (n === 2) return [`¡${me}! Denver es una ciudad de deportes. Empezamos con el béisbol: aquí juegan los Rockies.`, 'Ve a Coors Field, el estadio morado y de ladrillo, y batea en el home.'];
    if (n === 3) return [`¡Mira, ${me}! Ese estadio naranja y azul es el de los Broncos, el equipo de fútbol americano de Denver.`, 'Ve a la línea y patea un gol de campo entre los postes amarillos.'];
    if (n === 4) return [`¡${me}, ahora el hockey! Los Avalanche juegan sobre hielo en Ball Arena.`, 'Entra a Ball Arena, ve a la pista de hielo y mete goles con el disco.'];
    if (n === 5) return [`¡${me}! En el mismo estadio, Ball Arena, también juegan los Nuggets de baloncesto.`, 'Ve a la cancha de madera y encesta. ¡Un nugget es una pepita de oro!'];
    return [`¡${me}! ${lu} quiere ver las montañas y a los alces. ¡Es tan blanca como la nieve de las Rocosas!`, 'Ve al mirador de las Rocosas, mira por el telescopio y encuentra a los alces.', `Después, todos a Red Rocks: ¡habrá un concierto de bluegrass con ${lu}!`];
  };
  async function offer(n) {
    mis().started[n] = true; mis().prog['m' + n] = mis().prog['m' + n] || {}; save();
    await say(GIVER[n], offerLines(n)); refresh();
  }

  // ---------- misiones ----------
  async function milla() {
    sfx.pop(); giveSticker(P(), 'milla');
    if (!(cur() === 1 && started(1))) { showMsg('🏔️ Estás a 5.280 pies: ¡una milla sobre el nivel del mar!', 3600); return; }
    await env.lock(async () => {
      showMsg('📏 ¡Estás en el escalón de la milla!', 2600);
      await env.say('mom', ['En este escalón del Capitolio hay una placa: 5.280 pies sobre el nivel del mar. ¡Exactamente una milla!']);
      await quiz('denver'); await playSkill(P(), null);
    });
    await complete(1, 12, 'Te paraste en el escalón de la milla, en el Capitolio de Colorado: ¡Denver está a 5.280 pies de altura!');
  }
  async function sport(kind, n, topic, giver, intro, coins, text) {
    sfx.pop();
    const mission = cur() === n && started(n);
    await env.lock(async () => {
      if (mission) await env.say(giver, intro);
      await meter(kind, mission ? undefined : 2);
      giveSticker(P(), { bate: 'bateo', patada: 'patada', puck: 'gol_hielo', tiro: 'canasta' }[kind]);
      if (mission) { await quiz(topic, P().level === 'B' && topic !== 'denver' ? [0, 1] : undefined); await playSkill(P(), null); }
    });
    if (mission) await complete(n, coins, text);
    else showMsg('⭐ ¡Muy bien! Puedes practicar cuando quieras.', 2800);
  }
  const doBate = () => sport('bate', 2, 'beisbol', 'dad', ['¡Al bate! Cuando la barra pase por lo verde, ¡batea!'], 14, 'Bateaste en Coors Field, el estadio de los Rockies, y aprendiste por qué las pelotas vuelan lejos en Denver.');
  const doPatada = () => sport('patada', 3, 'futbol', 'sister', ['Un gol de campo vale 3 puntos. ¡Patea entre los postes!'], 14, 'Metiste un gol de campo en el estadio de los Broncos, el equipo de fútbol americano de Denver.');
  const doPuck = () => sport('puck', 4, 'hockey', 'mom', ['En el hielo juegan los Avalanche. ¡Dispara el disco al arco!'], 14, 'Metiste goles en la pista de los Avalanche, el equipo de hockey de Denver.');
  const doTiro = () => sport('tiro', 5, 'baloncesto', 'dad', ['Los Nuggets ganaron su primer título de la NBA en 2023. ¡Ahora te toca encestar a ti!'], 14, 'Encestaste en la cancha de los Nuggets, el equipo de baloncesto de Denver.');

  async function lookout() {
    const pr = mis().prog.m6; pr.got = pr.got || []; if (pr.got.includes('mirador')) return;
    await env.lock(async () => { await env.say('sister', ['Mira qué enormes son las Montañas Rocosas, con la punta blanca por la nieve.']); await quiz('rocosas', P().level === 'B' ? [0, 1] : [0]); });
    pr.got.push('mirador'); save(); refresh(); showMsg('🏔️ ¡Viste las Rocosas!', 3000);
  }
  async function elks() {
    const pr = mis().prog.m6; pr.got = pr.got || []; if (pr.got.includes('alces')) return;
    await env.lock(async () => { await env.say('sister', [`¡Alces! ${N().dog} los mira con mucho cuidado. Los alces viven en las Rocosas.`]); await quiz('rocosas', P().level === 'B' ? [2] : [1]); });
    pr.got.push('alces'); save(); refresh(); showMsg('🦌 ¡Viste a los alces!', 3000);
  }
  world.hooks.rocosas = () => (cur() === 6 && started(6) ? lookout() : null);
  world.hooks.alces = () => (cur() === 6 && started(6) ? elks() : null);

  // ---------- visual ----------
  let objs = [];
  function refresh() {
    objs.forEach((o) => scene.remove(o)); objs = [];
    dog.follow = true; if (Math.hypot(dog.pos.x - player.pos.x, dog.pos.z - player.pos.z) > 25) dog.place(player.pos.x + 1.5, player.pos.z + 1.5);
    const atParty = started(6) && (mis().prog.m6.got || []).length >= 2 || done(6);
    ['mom', 'dad', 'sister'].forEach((k) => {
      const q = atParty ? [world.spots.party.x + 4 + { mom: 0, dad: 2, sister: 4 }[k], world.spots.party.z + { mom: -2, dad: 0, sister: 2 }[k]] : HOME[k];
      const [x, z] = findFree(q[0], q[1], 0.8); moveNpc(npcOf(k), x, z);
    });
    const n = cur(), pts = [], pr = n ? (mis().prog['m' + n] = mis().prog['m' + n] || {}) : {};
    if (!n) { setLine('⭐ ¡Misiones completas! Juega en los estadios, mira a los alces y escucha el bluegrass.'); setBeams([]); return; }
    setLine(stepLine(n));
    if (!started(n)) { const h = npcOf(GIVER[n]); setBeams([[h.pos.x, h.pos.z]]); return; }
    pr.got = pr.got || [];
    const S = world.spots;
    if (n === 1) pts.push([S.capitolio.x, S.capitolio.z]);
    if (n === 2) pts.push([S.bate.x, S.bate.z]);
    if (n === 3) pts.push([S.patada.x, S.patada.z]);
    if (n === 4) pts.push([S.puck.x, S.puck.z]);
    if (n === 5) pts.push([S.tiro.x, S.tiro.z]);
    if (n === 6) { if (pr.got.length >= 2) pts.push([S.party.x, S.party.z]); else { if (!pr.got.includes('mirador')) pts.push([S.mirador.x, S.mirador.z]); if (!pr.got.includes('alces')) pts.push([S.alces.x, S.alces.z]); } }
    setBeams(pts);
  }

  // ---------- final: concierto de bluegrass, fuegos artificiales y foto de familia con Lulu ----------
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
  const PARTY = () => world.spots.party;
  let finaleOn = false; // solo en memoria: si se cierra el juego, la fiesta vuelve a empezar
  async function finale() {
    if (finaleOn) return; finaleOn = true; const pr = mis().prog.m6;
    await env.lock(async () => {
      setBeams([]); const me = env.playerName(), lu = N().dog;
      await env.say('sister', [`¡Llegaste, ${me}! Que empiece el concierto en Red Rocks.`]);
      startMusic(4, 'bluegrass'); fw.on = true; fw.dance = true; fw.t = 0; fw.next = 0;
      showMsg('🪕 ¡Banjo, guitarra y bajo en Red Rocks!', 5000);
      await env.say('dad', ['¡Qué sonido! Las rocas rojas rebotan la música como un teatro natural.']);
      await quiz('redrocks', P().level === 'B' ? undefined : undefined);
      await sleep(3000); fw.on = false; fw.dance = false;
      ['mom', 'dad', 'sister'].forEach((k) => { const n = npcOf(k); n.baseY = 0; });
      await env.say('mom', [`¡Qué linda noche! Hagamos una foto de familia con ${lu}, con las rocas rojas y las montañas atrás.`]);
      const bx = PARTY().x + 1.5, bz = PARTY().z, row = { sister: -3.2, mom: -1.1, dad: 1.1 };
      for (const k of Object.keys(row)) { const n = npcOf(k); moveNpc(n, bx + 0.6, bz + row[k]); n.facing = Math.PI / 2; }
      player.pos.set(bx + 0.6, 0, bz + 3.2); player.facing = Math.PI / 2; player.vy = 0; player.model.position.copy(player.pos); player.model.rotation.y = player.facing;
      dog.place(bx + 2.0, bz + 1.0); dog.facing = Math.PI / 2; dog.model.rotation.y = Math.PI / 2; dog.follow = false;
      cam.yaw = Math.PI / 2; cam.pitch = 0.16; cam.dist = 12; cam.cur = 12;
      env.hideUi(true);
      for (const t of ['3', '2', '1']) { showMsg(t, 900); sfx.pop(); await sleep(950); }
      sfx.ding(); showMsg('📸 ¡Foto!', 800); await sleep(250);
      const img = await env.capture();
      cam.dist = GAME.camDistance; cam.pitch = GAME.camPitch; env.hideUi(false); dog.follow = true;
      pr.photo = true; save(); giveSticker(P(), 'foto_fam_den'); giveSticker(P(), 'lulu');
      await env.photoScreen(img);
    });
    finaleOn = false;
    await complete(6, 25, `¡Qué concierto! Las Montañas Rocosas, los alces y toda la familia con ${N().dog} en Red Rocks, Colorado.`);
  }

  // ---------- ✋ ----------
  function interactables() {
    const L = [], S = world.spots;
    L.push({ id: 'escalon', x: S.capitolio.x, z: S.capitolio.z, r: 3.4, label: 'Pararte en el escalón de la milla 📏', run: milla });
    L.push({ id: 'bate', x: S.bate.x, z: S.bate.z, r: 3.2, label: 'Batear en Coors Field ⚾', run: doBate });
    L.push({ id: 'patada', x: S.patada.x, z: S.patada.z, r: 3.4, label: 'Patear un gol de campo 🏈', run: doPatada });
    L.push({ id: 'puck', x: S.puck.x, z: S.puck.z, r: 3.4, label: 'Disparar a gol en el hielo 🏒', run: doPuck });
    L.push({ id: 'tiro', x: S.tiro.x, z: S.tiro.z, r: 3.4, label: 'Lanzar a la canasta 🏀', run: doTiro });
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
    if (fw.on) { fw.t += dt; if (fw.t > fw.next) { fw.next = fw.t + 0.55 + Math.random() * 0.5; burst(PARTY().x - 6 + (Math.random() - 0.5) * 6, 14 + Math.random() * 8, PARTY().z + (Math.random() - 0.5) * 16); } }
    if (fw.dance) ['mom', 'dad', 'sister'].forEach((k, i) => { const n = npcOf(k); if (n) n.baseY = Math.abs(Math.sin(tt * 6 + i)) * 0.3; });
    if (env.isBusy()) return;
    const n = cur();
    if (n === 6 && started(6) && (mis().prog.m6.got || []).length >= 2 && Math.hypot(player.pos.x - PARTY().x, player.pos.z - PARTY().z) < 4.5) finale();
  }

  return { refresh, update, interactables, talk, autoOffer, drive: () => false, line, marks: () => marks, boating: false, current: cur };
}
