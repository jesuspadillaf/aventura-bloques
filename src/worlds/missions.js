// Las 6 misiones de los mundos "de ficha". Avance en profile.worlds[id] (por jugador).
// Orden: 1 y 2 visitar un lugar · 3 minijuego · 4 buscar 3 cosas · 5 visitar un lugar · 6 último lugar y fiesta final.
import * as THREE from '../../lib/three.module.js';
import { block } from '../characters/voxel.js';
import { sfx, startMusic } from '../audio.js';
import { speak, stopSpeech } from '../speech.js';
import { save, worldState } from '../save.js';
import { showMsg } from '../ui.js';
import { tell, openSheet } from '../modal.js';
import { confetti } from '../learning/challenges.js';
import { playSkill, addCoins, addStar, giveSticker } from '../play.js';
import { GAME } from '../config.js';
import { createKitMissions } from './kit.js';

const GIVER = { 1: 'mom', 2: 'dad', 3: 'sister', 4: 'mom', 5: 'dad', 6: 'sister' };
const HOME = { mom: [-3.4, 9.2], dad: [3.4, 9.4], sister: [0.6, 15.6] };
const COL = [0xffd23f, 0xff7a1a, 0x2d9cff, 0xffffff, 0xff4fa3, 0x6be36b, 0xa855f7];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export function createSpecMissions(env, spec) {
  if (spec.own) return createKitMissions(env, spec);
  const { scene, world, player, dog, npcs, cam } = env;
  const P = () => env.profile();
  const N = () => env.names();
  const mis = () => worldState(P(), spec.id);
  const M = spec.missions;                       // [1..5] + finale en M[5]
  const done = (n) => !!mis().done[n];
  const started = (n) => !!mis().started[n];
  const cur = () => { for (let n = 1; n <= 6; n++) if (!done(n)) return n; return 0; };
  const prog = (n) => (mis().prog['m' + n] = mis().prog['m' + n] || {});
  const npcOf = (k) => npcs.find((n) => n.kind === k);
  const free = (x, z, r) => !world.colliders.some((c) => c.h > 0.3 && x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r);
  function findFree(x, z, r = 0.7) {
    if (free(x, z, r)) return [x, z];
    for (let rad = 0.6; rad < 9; rad += 0.6) for (let a = 0; a < 6.28; a += 0.5) { const px = x + Math.cos(a) * rad, pz = z + Math.sin(a) * rad; if (free(px, pz, r)) return [px, pz]; }
    return [x, z];
  }
  function moveNpc(n, x, z, y = 0) {
    n.pos.set(x, y, z); n.baseY = y; n.model.position.set(x, y, z); n.label.position.x = x; n.label.position.z = z;
    if (n.col) { n.col.minX = x - 0.4; n.col.maxX = x + 0.4; n.col.minZ = z - 0.4; n.col.maxZ = z + 0.4; n.col.h = 99; }
  }
  const sub = (t) => String(t).replace(/\{me\}/g, env.playerName()).replace(/\{dog\}/g, N().dog);
  const say = (kind, lines) => env.lock(async () => { await env.say(kind, lines.map(sub)); });
  // los lugares donde hay que pararse se ajustan a un sitio libre
  const SP = {};
  for (const [key, q] of Object.entries(spec.spots)) { const [x, z] = findFree(q.x, q.z, 0.6); SP[key] = { x, z }; }

  // ---------- rayos que marcan el objetivo ----------
  const beams = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.35, 9, 0.35), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.55, depthWrite: false })); col.position.y = 4.5; g.add(col);
    const dia = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshBasicMaterial({ color: 0xffd23f })); dia.position.y = 9.6; dia.rotation.set(0.6, 0.6, 0); g.add(dia);
    g.visible = false; scene.add(g); beams.push(g);
  }
  let marks = [], lineText = '';
  function setBeams(pts) { marks = pts.slice(); beams.forEach((b, i) => { const p = pts[i]; b.visible = !!p; if (p) b.position.set(p[0], 0, p[1]); }); }
  function setLine(t) { lineText = t; env.onLine(t); }

  // ---------- cosas que hay que buscar ----------
  const C = M[3], spots3 = [[-14, 33], [17, 39], [15, -13]];
  const things = spots3.map(([x, z]) => {
    const [fx, fz] = findFree(x, z, 0.6);
    const g = new THREE.Group(); g.position.set(fx, 0, fz);
    g.add(block(0.7, 0.7, 0.7, C.color, 0, 1.0, 0)); g.add(block(0.3, 0.3, 0.3, C.color2 || 0xffffff, 0, 1.55, 0));
    g.visible = false; scene.add(g); return { g, x: fx, z: fz };
  });

  // ---------- preguntas ----------
  const langs = () => ((P().lang || 'es') === 'bi' ? ['es', 'en'] : [P().lang || 'es']);
  async function askOne(item) {
    const L = langs(), autoRead = P().level !== 'B';
    const order = [0, 1, 2].sort(() => Math.random() - 0.5);
    const q = { es: item[0], en: item[1] }, o = item.slice(2, 5).map((a) => ({ es: a[0], en: a[1] })), f = { es: item[5], en: item[6] };
    return new Promise((res) => {
      const s = openSheet('🧠 ¡Un reto!', '', { closable: false, onClose: stopSpeech });
      s.el.style.zIndex = 90;
      const sayIt = () => { stopSpeech(); L.forEach((l) => speak(q[l], l)); };
      s.body.innerHTML = `<div style="text-align:center"><p style="font-size:${P().level === 'B' ? 23 : 27}px;margin:4px 0 12px;line-height:1.3">${L.map((l) => esc(q[l])).join('<br><small style="color:#567">')}${L.length > 1 ? '</small>' : ''}</p>
        <div class="sgrid">${order.map((i, pos) => `<button class="mbtn ${['g', 'b', 'y'][pos]}" data-o="${i}" style="min-height:74px;flex-direction:column;font-size:21px">${L.map((l, n) => (n ? `<small>${esc(o[i][l])}</small>` : esc(o[i][l]))).join('')}</button>`).join('')}</div>
        <div id="fb" style="font-size:21px;margin:12px 0 4px;min-height:30px"></div>
        <div class="row"><button class="mbtn b" id="spk">🔊 Escuchar</button></div></div>`;
      s.body.querySelector('#spk').onclick = () => { sfx.pop(); sayIt(); };
      if (autoRead) setTimeout(sayIt, 350);
      s.body.querySelectorAll('[data-o]').forEach((b) => {
        b.onclick = () => {
          if (+b.dataset.o === 0) {
            sfx.ding(); confetti();
            s.body.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; if (x.dataset.o !== '0') x.style.opacity = 0.35; });
            s.body.querySelector('#fb').innerHTML = `✅ <b>${esc(f[L[0]])}</b>${L.length > 1 ? `<br><small style="color:#567">${esc(f[L[1]])}</small>` : ''}`;
            stopSpeech(); L.forEach((l) => speak(f[l], l));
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
  async function quiz(topic) { await askOne(spec.quiz[topic][P().level === 'B' ? 1 : 0]); }

  // ---------- minijuego: toca el botón cuando la barra pase por lo verde ----------
  async function meter(need) {
    const K = M[2].game, B = P().level === 'B';
    need = need || K.need || 3;
    return new Promise((res) => {
      const s = openSheet(K.title, '', { closable: false });
      s.el.style.zIndex = 90;
      let hits = 0, misses = 0, busy = false, raf = 0, zc = 0.5, zcur = 0;
      const zw = B ? 0.22 : 0.36, speed = B ? 3.6 : 2.3;
      s.body.innerHTML = `<div style="text-align:center">
        <p style="font-size:22px;margin:0 0 8px">${esc(K.say)}</p>
        <div style="font-size:54px;line-height:1.1" id="stage">${K.actor} ${K.icon}</div>
        <div style="position:relative;height:54px;margin:12px 6px;border-radius:27px;background:linear-gradient(90deg,#ffd0d0,#fff3c4 40%,#fff3c4 60%,#ffd0d0);border:4px solid ${K.col};overflow:hidden">
          <div id="zone" style="position:absolute;top:0;bottom:0;background:#5fe36b;border-left:3px solid #1d9b3a;border-right:3px solid #1d9b3a"></div>
          <div id="mk" style="position:absolute;top:2px;bottom:2px;width:12px;border-radius:6px;background:${K.col};box-shadow:0 0 0 3px #fff"></div></div>
        <div id="fb" style="font-size:26px;font-weight:800;min-height:36px;margin-bottom:6px"></div>
        <div class="row"><button class="mbtn g" id="go" style="min-height:84px;font-size:30px">${K.btn}</button></div>
        <p id="cnt" style="font-size:30px;margin:8px 0 0"></p></div>`;
      const $ = (q) => s.body.querySelector(q), zone = $('#zone'), mk = $('#mk'), fb = $('#fb'), cnt = $('#cnt'), stage = $('#stage');
      const setZone = () => { zc = 0.28 + Math.random() * 0.44; const w = Math.min(0.55, zw + misses * 0.05); zone.style.left = ((zc - w / 2) * 100) + '%'; zone.style.width = (w * 100) + '%'; zcur = w; };
      setZone();
      let pos = 0; const t0 = performance.now();
      const draw = () => { cnt.textContent = Array.from({ length: need }, (_, i) => (i < hits ? K.icon : '⚪')).join(' '); };
      draw();
      const loop = () => { pos = 0.5 + 0.5 * Math.sin((performance.now() - t0) / 1000 * speed - Math.PI / 2); mk.style.left = `calc(${pos * 100}% - ${pos * 12}px)`; raf = requestAnimationFrame(loop); };
      loop();
      $('#go').onclick = async () => {
        if (busy) return; busy = true;
        const ok = Math.abs(pos - zc) <= zcur / 2;
        await sleep(220);
        if (ok) { hits++; sfx.ding(); fb.style.color = '#1d9b3a'; fb.textContent = K.hit; confetti(); stage.textContent = `${K.icon} ✨`; }
        else { misses++; sfx.pop(); fb.style.color = '#d6602a'; fb.textContent = K.miss; stage.textContent = `${K.actor} ${K.icon}`; }
        draw();
        if (hits >= need) { cancelAnimationFrame(raf); sfx.fanfare(); await sleep(1100); s.close(); res(); return; }
        await sleep(500); setZone(); busy = false;
      };
    });
  }

  // ---------- textos ----------
  const stepLine = (n) => {
    if (!started(n)) return `➜ Habla con ${N()[GIVER[n]]} 🏠`;
    const m = M[n - 1], pr = prog(n);
    if (n === 4) return `${m.line}: ${(pr.got || []).length} de ${things.length}`;
    if (n === 6 && pr.seen) return sub(m.partyLine);
    return sub(m.line);
  };

  async function complete(n) {
    const m = M[n - 1], p = P(), coins = n === 6 ? 25 : 14;
    mis().done[n] = true; save();
    giveSticker(p, `${spec.id}_m${n}`); addCoins(p, coins); addStar(p); confetti(); sfx.fanfare();
    speak('¡Misión cumplida! ' + sub(m.text), 'es');
    await env.lock(() => tell('🎉 ¡Misión cumplida!', `<p style="font-size:28px;margin:0"><b>${m.title}</b></p><p style="font-size:22px">${esc(sub(m.text))}</p><p style="font-size:30px;margin:6px 0">+${coins} 🪙 &nbsp; +1 ⭐ &nbsp; + calcomanía</p>`, '¡Genial!'));
    refresh();
    if (!cur()) {
      showMsg(`🌟 ¡Completaste ${spec.name}!`, 4000);
      if (!mis().diploma && env.diploma) { mis().diploma = true; save(); sfx.fanfare(); await env.diploma(); }
    } else if (!started(cur())) showMsg(stepLine(cur()), 4500);
  }

  async function offer(n) {
    mis().started[n] = true; prog(n); save();
    await say(GIVER[n], M[n - 1].offer); refresh();
  }

  // ---------- misiones ----------
  let working = false;
  async function guard(fn) { if (working) return; working = true; try { await fn(); } finally { working = false; } }

  const visit = (n) => guard(async () => {
    const m = M[n - 1]; sfx.pop();
    if (!(cur() === n && started(n))) { showMsg(sub(m.info), 4200); return; }
    await env.lock(async () => { await env.say(GIVER[n], m.arrive.map(sub)); await quiz({ 1: 'a', 2: 'b', 5: 'd' }[n]); await playSkill(P(), null); });
    await complete(n);
  });
  const play = () => guard(async () => {
    const m = M[2]; sfx.pop();
    const mission = cur() === 3 && started(3);
    await env.lock(async () => {
      if (mission) await env.say(GIVER[3], m.arrive.map(sub));
      await meter(mission ? undefined : 2);
      giveSticker(P(), spec.id + '_juego');
      if (mission) { await quiz('c'); await playSkill(P(), null); }
    });
    if (mission) await complete(3); else showMsg('⭐ ¡Muy bien! Puedes practicar cuando quieras.', 2800);
  });
  const pick = (i) => guard(async () => {
    const pr = prog(4); pr.got = pr.got || []; if (pr.got.includes(i)) return;
    pr.got.push(i); save(); sfx.ding(); confetti(); showMsg(`${C.icon} ¡${pr.got.length} de ${things.length}!`, 2400); refresh();
    if (pr.got.length >= things.length) await finishThings();
  });
  async function finishThings() {
    await env.lock(async () => { await env.say(GIVER[4], C.arrive.map(sub)); await quiz('x'); await playSkill(P(), null); });
    await complete(4);
  }
  const lastPlace = () => guard(async () => {
    const m = M[5]; sfx.pop();
    if (!(cur() === 6 && started(6)) || prog(6).seen) { showMsg(sub(m.info), 4200); return; }
    await env.lock(async () => { await env.say(GIVER[6], m.arrive.map(sub)); await quiz('e'); });
    prog(6).seen = true; save(); refresh(); showMsg(sub(m.partyLine), 4000);
  });

  // ---------- visual ----------
  function refresh() {
    dog.follow = true; if (Math.hypot(dog.pos.x - player.pos.x, dog.pos.z - player.pos.z) > 25) dog.place(player.pos.x + 1.5, player.pos.z + 1.5);
    const n = cur();
    const atParty = done(6) || (n === 6 && started(6) && prog(6).seen);
    ['mom', 'dad', 'sister'].forEach((k, i) => {
      const q = atParty ? [SP.party.x - 2 + i * 2, SP.party.z - 2] : HOME[k];
      const [x, z] = findFree(q[0], q[1], 0.8); moveNpc(npcOf(k), x, z);
    });
    const got = (n === 4 && started(4)) ? (prog(4).got || []) : null;
    things.forEach((t, i) => { t.g.visible = !!got && !got.includes(i); });
    if (!n) { setLine(`⭐ ¡Misiones completas! Sigue explorando ${spec.name}.`); setBeams([]); return; }
    setLine(stepLine(n));
    if (!started(n)) { const h = npcOf(GIVER[n]); setBeams([[h.pos.x, h.pos.z]]); return; }
    let pts = [];
    if (n === 4) pts = things.filter((t, i) => !got.includes(i)).map((t) => [t.x, t.z]);
    else if (n === 6 && prog(6).seen) pts = [[SP.party.x, SP.party.z]];
    else { const s = SP[M[n - 1].spot]; pts = [[s.x, s.z]]; }
    setBeams(pts);
  }

  // ---------- fiesta final ----------
  const sparks = []; const fw = { on: false, t: 0, next: 0 };
  for (let i = 0; i < 90; i++) { const m = block(0.28, 0.28, 0.28, COL[i % COL.length], 0, -50, 0, false); m.visible = false; scene.add(m); sparks.push({ m, v: new THREE.Vector3(), life: 0 }); }
  let spi = 0;
  function burst(x, y, z) {
    for (let k = 0; k < 18; k++) { const s = sparks[spi++ % sparks.length], a = Math.random() * 6.283, el = (Math.random() - 0.3) * 2.2, v = 5 + Math.random() * 3;
      s.m.position.set(x, y, z); s.v.set(Math.cos(a) * Math.cos(el) * v, Math.sin(el) * v + 2, Math.sin(a) * Math.cos(el) * v); s.life = 1.5 + Math.random() * 0.5; s.m.visible = true; }
    sfx.pop(); setTimeout(() => sfx.ding(), 120);
  }
  const finale = () => guard(async () => {
    const m = M[5], PT = SP.party;
    await env.lock(async () => {
      setBeams([]);
      await env.say('sister', [sub(`¡Llegaste, {me}! ${m.party}`)]);
      startMusic(4, spec.music); fw.on = true; fw.t = 0; fw.next = 0;
      await sleep(5200); fw.on = false;
      ['mom', 'dad', 'sister'].forEach((k) => { npcOf(k).baseY = 0; });
      await env.say('mom', [sub(`¡Qué fiesta tan linda! Hagamos una foto de familia con {dog}.`)]);
      const [cx, cz] = findFree(PT.x, PT.z, 2.6);
      const row = { sister: -2.4, mom: -0.8, dad: 0.8 };
      for (const k of Object.keys(row)) { const n = npcOf(k); moveNpc(n, cx + row[k], cz); n.facing = 0; }
      player.pos.set(cx + 2.4, 0, cz); player.facing = 0; player.vy = 0; player.model.position.copy(player.pos); player.model.rotation.y = 0;
      dog.place(cx, cz + 1.4); dog.facing = 0; dog.model.rotation.y = 0; dog.follow = false;
      cam.yaw = 0; cam.pitch = 0.18; cam.dist = 11; cam.cur = 11;
      env.hideUi(true);
      for (const t of ['3', '2', '1']) { showMsg(t, 900); sfx.pop(); await sleep(950); }
      sfx.ding(); showMsg('📸 ¡Foto!', 800); await sleep(250);
      const img = await env.capture();
      cam.dist = GAME.camDistance; cam.pitch = GAME.camPitch; env.hideUi(false); dog.follow = true;
      prog(6).photo = true; save(); giveSticker(P(), spec.id + '_foto');
      await env.photoScreen(img);
    });
    await complete(6);
  });

  // ---------- ✋ ----------
  function interactables() {
    const L = [], n = cur();
    [1, 2, 5].forEach((i) => { const m = M[i - 1], s = SP[m.spot]; L.push({ id: 'm' + i, x: s.x, z: s.z, r: 3.4, label: m.label, run: () => visit(i) }); });
    L.push({ id: 'juego', x: SP[M[2].spot].x, z: SP[M[2].spot].z, r: 3.4, label: M[2].label, run: play });
    L.push({ id: 'ultimo', x: SP[M[5].spot].x, z: SP[M[5].spot].z, r: 3.4, label: M[5].label, run: lastPlace });
    if (n === 4 && started(4)) things.forEach((t, i) => { if (t.g.visible) L.push({ id: 'cosa' + i, x: t.x, z: t.z, r: 2.6, label: `Recoger ${C.thing} ${C.icon}`, run: () => pick(i) }); });
    return L;
  }
  function talk(id) { const n = cur(); if (!n) return null; if (!started(n) && GIVER[n] === id) return offer(n); return null; }
  function autoOffer() { refresh(); const n = cur(); if (n && !started(n)) showMsg(stepLine(n), 4500); }

  let tt = 0;
  function update(dt) {
    tt += dt;
    beams.forEach((b) => { if (b.visible) { b.children[1].rotation.y += dt * 2.5; b.children[1].position.y = 9.6 + Math.sin(tt * 3) * 0.3; } });
    things.forEach((t, i) => { if (t.g.visible) { t.g.rotation.y += dt * 2; t.g.position.y = Math.sin(tt * 3 + i) * 0.18; } });
    sparks.forEach((s) => { if (!s.m.visible) return; s.life -= dt; s.v.y -= 6 * dt; s.m.position.addScaledVector(s.v, dt); s.m.scale.setScalar(Math.max(0.01, Math.min(1, s.life))); if (s.life <= 0) s.m.visible = false; });
    if (fw.on) {
      fw.t += dt; if (fw.t > fw.next) { fw.next = fw.t + 0.55 + Math.random() * 0.5; burst(SP.party.x + (Math.random() - 0.5) * 16, 11 + Math.random() * 7, SP.party.z - 6 + (Math.random() - 0.5) * 6); }
      ['mom', 'dad', 'sister'].forEach((k, i) => { npcOf(k).baseY = Math.abs(Math.sin(tt * 6 + i)) * 0.3; });
    }
    if (env.isBusy() || working) return;
    if (cur() === 4 && started(4) && (prog(4).got || []).length >= things.length) { guard(finishThings); return; }
    if (cur() === 6 && started(6) && prog(6).seen && Math.hypot(player.pos.x - SP.party.x, player.pos.z - SP.party.z) < 4) finale();
  }

  return { refresh, update, interactables, talk, autoOffer, drive: () => false, line: () => lineText, marks: () => marks, boating: false, current: cur };
}
