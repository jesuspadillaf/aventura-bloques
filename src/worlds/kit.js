// Motor de misiones para los mundos "propios": cada ficha define sus 6 misiones y cómo se juegan.
// Cada misión dice cuándo está lista (ready), así que si el juego se cierra a mitad, al volver continúa sola.
// Avance en profile.worlds[id] con v:2 (las versiones antiguas del mundo quedan guardadas aparte).
import * as THREE from '../../lib/three.module.js';
import { block } from '../characters/voxel.js';
import { sfx, startMusic } from '../audio.js';
import { speak } from '../speech.js';
import { save, worldState } from '../save.js';
import { showMsg } from '../ui.js';
import { tell } from '../modal.js';
import { confetti } from '../learning/challenges.js';
import { playSkill, addCoins, addStar, giveSticker } from '../play.js';
import { GAME } from '../config.js';
import { askOne } from './juegos.js';

const COL = [0xffd23f, 0xff7a1a, 0x2d9cff, 0xffffff, 0xff4fa3, 0x6be36b, 0xa855f7];
const FAMILY = ['mom', 'dad', 'sister'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export function createKitMissions(env, spec) {
  const { scene, world, player, dog, npcs, cam } = env;
  const P = () => env.profile();
  const N = () => env.names();
  const M = spec.missions;
  const mis = () => {
    const st = worldState(P(), spec.id);
    if (st.v === 2) return st;
    if (Object.keys(st.done).length) P().worlds[spec.id + '_antes'] = st;
    return (P().worlds[spec.id] = { done: {}, started: {}, prog: {}, v: 2 });
  };
  const done = (n) => !!mis().done[n];
  const started = (n) => !!mis().started[n];
  const cur = () => { for (let n = 1; n <= 6; n++) if (!done(n)) return n; return 0; };
  const prog = (n) => (mis().prog['m' + n] = mis().prog['m' + n] || {});
  const sub = (t) => String(t).replace(/\{me\}/g, env.playerName()).replace(/\{dog\}/g, N().dog);
  const npcOf = (k) => npcs.find((n) => n.kind === k);
  const ground = (x, z) => world.heightAt(x, z);
  function moveNpc(n, x, z) {
    const y = ground(x, z);
    n.pos.set(x, y, z); n.baseY = y; n.model.position.set(x, y, z); n.label.position.x = x; n.label.position.z = z;
    if (n.col) { n.col.minX = x - 0.4; n.col.maxX = x + 0.4; n.col.minZ = z - 0.4; n.col.maxZ = z + 0.4; n.col.h = y + 3; }
  }

  // ---------- rayos que marcan el objetivo (se vuelven transparentes al acercarse) ----------
  const beams = [];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.3, 9, 0.3), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.5, depthWrite: false })); col.position.y = 4.5; g.add(col);
    const dia = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshBasicMaterial({ color: 0xffd23f })); dia.position.y = 9.6; dia.rotation.set(0.6, 0.6, 0); g.add(dia);
    g.visible = false; scene.add(g); beams.push(g);
  }
  let marks = [], lineText = '';
  function setBeams(pts) { marks = pts.slice(0, beams.length); beams.forEach((b, i) => { const p = pts[i]; b.visible = !!p; if (p) b.position.set(p[0], ground(p[0], p[1]), p[1]); }); }
  function setLine(t) { if (t === lineText) return; lineText = t; env.onLine(t); }

  // ---------- lo que cada ficha puede usar ----------
  const api = {
    env, world, scene, player, dog, npcs, cam, ground,
    get p() { return P(); },
    get B() { return P().level === 'B'; },
    save: () => { save(); },
    sfx, showMsg, sub,
    say: (kind, lines) => env.lock(async () => { await env.say(kind, lines.map(sub)); }),
    lock: (fn) => env.lock(fn),
    current: () => cur(),
    /** Refresca la línea de arriba y los rayos después de un avance. */
    changed() { show(); },
  };
  const world3d = spec.objects ? spec.objects(api) : null;

  const stepLine = (n) => {
    const m = M[n - 1];
    if (!started(n)) return `➜ Habla con ${N()[m.giver]}`;
    return sub(typeof m.line === 'function' ? m.line(prog(n), api) : m.line);
  };
  function show() {
    const n = cur();
    if (!n) { setLine(`⭐ ¡Misiones completas! Sigue explorando ${spec.name}.`); setBeams([]); return; }
    setLine(stepLine(n));
    if (!started(n)) { const h = npcOf(M[n - 1].giver); setBeams([[h.pos.x, h.pos.z]]); return; }
    setBeams(M[n - 1].targets(prog(n), api));
  }
  function refresh() {
    dog.follow = true; if (Math.hypot(dog.pos.x - player.pos.x, dog.pos.z - player.pos.z) > 25) dog.place(player.pos.x + 1.5, player.pos.z + 1.5);
    const n = cur(), atParty = done(6);
    FAMILY.forEach((k, i) => { const q = atParty ? [spec.party[0] - 2 + i * 2, spec.party[1] - 2] : spec.home[k]; moveNpc(npcOf(k), q[0], q[1]); });
    if (world3d && world3d.refresh) world3d.refresh(n, n && started(n) ? prog(n) : null);
    lineText = null; show();
  }

  let working = false;
  async function guard(fn) { if (working) return; working = true; try { await fn(); } finally { working = false; } }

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
  async function finish(n) {
    const m = M[n - 1];
    await env.lock(async () => {
      if (m.arrive) await env.say(m.giver, m.arrive.map(sub));
      if (m.quiz) await askOne(P(), spec.quiz[m.quiz][P().level === 'B' ? 1 : 0]);
      await playSkill(P(), null);
    });
    await complete(n);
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
  async function finale() {
    const m = M[5], [px, pz] = spec.party;
    await env.lock(async () => {
      setBeams([]);
      if (world3d && world3d.party) world3d.party(true);
      await env.say('sister', [sub(`¡Llegaste, {me}! ${m.party}`)]);
      startMusic(4, spec.music); fw.on = true; fw.t = 0; fw.next = 0;
      await sleep(6000); fw.on = false;
      await env.say('mom', [sub('¡Qué fiesta tan linda! Hagamos una foto de familia con {dog}.')]);
      FAMILY.forEach((k, i) => { const n = npcOf(k); moveNpc(n, px + [-2.4, -0.8, 0.8][i], pz); n.facing = 0; });
      player.pos.set(px + 2.4, ground(px + 2.4, pz), pz); player.facing = 0; player.vy = 0; player.model.position.copy(player.pos); player.model.rotation.y = 0;
      dog.place(px, pz + 1.4); dog.facing = 0; dog.model.rotation.y = 0; dog.follow = false;
      cam.yaw = 0; cam.pitch = 0.22; cam.dist = 11; cam.cur = 11;
      env.hideUi(true);
      for (const t of ['3', '2', '1']) { showMsg(t, 900); sfx.pop(); await sleep(950); }
      sfx.ding(); showMsg('📸 ¡Foto!', 800); await sleep(250);
      const img = await env.capture();
      cam.dist = GAME.camDistance; cam.pitch = GAME.camPitch; env.hideUi(false); dog.follow = true;
      giveSticker(P(), spec.id + '_foto');
      await env.photoScreen(img);
      if (spec.quiz.e) await askOne(P(), spec.quiz.e[P().level === 'B' ? 1 : 0]);
      if (world3d && world3d.party) world3d.party(false);
    });
    await complete(6);
  }

  // ---------- interfaz que usa main.js ----------
  function interactables() {
    const n = cur(), L = world3d && world3d.items ? world3d.items(n, n && started(n) ? prog(n) : null) : [];
    if (!n || !started(n) || n === 6) return L;
    return L.concat((M[n - 1].items ? M[n - 1].items(prog(n), api) : []).map((it) => Object.assign({ r: 2.8 }, it, { run: () => guard(async () => { await it.run(); show(); }) })));
  }
  function talk(id) {
    const n = cur(); if (!n || started(n) || M[n - 1].giver !== id) return null;
    return guard(async () => { mis().started[n] = true; prog(n); save(); await api.say(id, M[n - 1].offer); refresh(); });
  }
  function autoOffer() { refresh(); const n = cur(); if (n && !started(n)) showMsg(stepLine(n), 4500); }

  let tt = 0;
  function update(dt) {
    tt += dt;
    const n = cur(), on = n && started(n) ? n : 0;
    beams.forEach((b) => {
      if (!b.visible) return;
      b.children[1].rotation.y += dt * 2.5; b.children[1].position.y = 9.6 + Math.sin(tt * 3) * 0.3;
      b.children[0].visible = Math.hypot(player.pos.x - b.position.x, player.pos.z - b.position.z) > 9;
    });
    sparks.forEach((s) => { if (!s.m.visible) return; s.life -= dt; s.v.y -= 6 * dt; s.m.position.addScaledVector(s.v, dt); s.m.scale.setScalar(Math.max(0.01, Math.min(1, s.life))); if (s.life <= 0) s.m.visible = false; });
    if (fw.on) {
      fw.t += dt; if (fw.t > fw.next) { fw.next = fw.t + 0.55 + Math.random() * 0.5; burst(spec.party[0] + (Math.random() - 0.5) * 16, 11 + Math.random() * 7, spec.party[1] - 6 + (Math.random() - 0.5) * 6); }
      FAMILY.forEach((k, i) => { const q = npcOf(k); q.baseY = ground(q.pos.x, q.pos.z) + Math.abs(Math.sin(tt * 6 + i)) * 0.3; });
    }
    if (world3d && world3d.update) world3d.update(dt, tt, on, on ? prog(on) : null);
    if (env.isBusy() || working || !on) return;
    const m = M[n - 1];
    if (n === 6) { if (Math.hypot(player.pos.x - spec.party[0], player.pos.z - spec.party[1]) < 4) guard(finale); return; }
    if (m.watch) m.watch(prog(n), api);
    if (m.ready(prog(n), api)) guard(() => finish(n));
  }

  return { refresh, update, interactables, talk, autoOffer, drive: (dt) => world3d.drive(dt), line: () => lineText, marks: () => marks, get boating() { return !!(world3d && world3d.auto); }, current: cur };
}
