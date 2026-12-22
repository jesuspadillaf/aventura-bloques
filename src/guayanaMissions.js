// Las 6 misiones de Puerto Ordaz (Ciudad Guayana, estado Bolívar). Cada una guarda su avance en profile.mis3 (por jugador).
import * as THREE from '../lib/three.module.js';
import { block } from './characters/voxel.js';
import { sfx, startMusic } from './audio.js';
import { speak } from './speech.js';
import { save } from './save.js';
import { showMsg } from './ui.js';
import { tell } from './modal.js';
import { confetti } from './learning/challenges.js';
import { playSkill, addCoins, addStar, giveSticker } from './play.js';
import { GAME } from './config.js';

export const TITLES = { 1: 'La guacamaya Paco', 2: 'Hallacas para la Navidad', 3: 'Las compuertas de Macagua', 4: 'Las toninas del Orinoco', 5: 'Compras en el Mall Orinoquia', 6: 'Joropo en la plaza' };
const GIVER = { 1: 'mom', 2: 'dad', 3: 'guarda', 4: 'sister', 5: 'mom', 6: 'mom' };
const HOME = { mom: [-9.6, 12.8], dad: [-3.8, 13.8], sister: [-7, 15.4], guarda: [13.5, 30.4] };
const ING = [[-31, -9.2, '🍃', 'las hojas de plátano'], [-54.5, -19.8, '🌽', 'la masa de maíz'], [-34, -31.6, '🍖', 'el guiso']];
const LEVERS = [[3, 36.6], [10, 37.2], [16.5, 36.6]];
const SHOPS = [[-46, 8.9, '🥖', 'la panadería'], [-38, 8.9, '🍦', 'la heladería'], [-30, 8.9, '📚', 'la librería']];
const PARTY = [-2, -12];
const COL = [0xffd23f, 0x1b4fd6, 0xe0242c, 0x00c853, 0xff4fa3, 0x19d3e8, 0xff8a1f];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function createMissions(env) {
  const { scene, world, player, dog, npcs, cam } = env;
  const P = () => env.profile();
  const N = () => env.names();
  const mis = () => P().mis3;
  const done = (n) => !!mis().done[n];
  const started = (n) => !!mis().started[n];
  const cur = () => { for (let n = 1; n <= 6; n++) if (!done(n)) return n; return 0; };
  const npcOf = (k) => npcs.find((n) => n.kind === k);
  const groundY = (x, z) => world.heightAt(x, z);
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

  // rayos de luz que marcan el objetivo
  const beams = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.35, 9, 0.35), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.55, depthWrite: false })); col.position.y = 4.5; g.add(col);
    const dia = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshBasicMaterial({ color: 0xffd23f })); dia.position.y = 9.6; dia.rotation.set(0.6, 0.6, 0); g.add(dia);
    g.visible = false; scene.add(g); beams.push(g);
  }
  let marks = [];
  function setBeams(pts) { marks = pts.slice(); beams.forEach((b, i) => { const p = pts[i]; b.visible = !!p; if (p) b.position.set(p[0], p[2] || groundY(p[0], p[1]), p[1]); }); }

  let lineText = '';
  const line = () => lineText;
  function setLine(t) { lineText = t; env.onLine(t); }

  const stepLine = (n) => {
    const pr = mis().prog['m' + n] || {};
    if (!started(n)) {
      if (n === 3) return `➜ Habla con ${N().guarda} en el mirador de Macagua ⚡`;
      return `➜ Habla con ${N()[GIVER[n]]} 🏠`;
    }
    switch (n) {
      case 1: return '🦜 Encuentra a Paco en la isla del Parque Cachamay: cruza la pasarela';
      case 2: return `🫓 Reúne lo de las hallacas en el Parque La Navidad: ${(pr.got || []).length} de 3`;
      case 3: return `⚡ Palancas de la represa de Macagua: ${(pr.got || []).length} de 3`;
      case 4: return '📸 Ve al mirador del malecón del Orinoco y saca la foto de las toninas';
      case 5: return `🛍️ Lista del Mall Orinoquia: ${(pr.got || []).length} de 3`;
      default: return '🪗 ¡Ve a la plaza de Guayana: empieza el joropo!';
    }
  };

  async function complete(n, coins, text) {
    const p = P(); mis().done[n] = true; save();
    giveSticker(p, 'g' + n); addCoins(p, coins); addStar(p); confetti(); sfx.fanfare();
    speak('¡Misión cumplida! ' + text, 'es');
    await env.lock(() => tell('🎉 ¡Misión cumplida!', `<p style="font-size:28px;margin:0"><b>${TITLES[n]}</b></p><p style="font-size:22px">${text}</p><p style="font-size:30px;margin:6px 0">+${coins} 🪙 &nbsp; +1 ⭐ &nbsp; + calcomanía</p>`, '¡Genial!'));
    refresh();
    if (!cur()) {
      showMsg('🌟 ¡Completaste Puerto Ordaz!', 4000);
      if (!mis().diploma && env.diploma) { mis().diploma = true; save(); sfx.fanfare(); await env.diploma(); }
    } else if (!started(cur())) showMsg(stepLine(cur()), 4500);
  }

  // ---------- diálogos ----------
  const offerLines = (n) => {
    const me = env.playerName();
    if (n === 1) return [`¡Bienvenido a Puerto Ordaz, ${me}! Estamos en Ciudad Guayana, en el estado Bolívar, donde el río Caroní se junta con el Orinoco.`, 'Se nos escapó Paco, la guacamaya. Seguro voló a la isla del Parque Cachamay.', 'Cruza la pasarela sobre los saltos y sigue el rayo amarillo.'];
    if (n === 2) return [`¡${me}! Ya es Navidad en Venezuela: hay aguinaldos, gaitas y hallacas.`, `${N().mom} quiere hacer hallacas. Faltan las hojas de plátano, la masa de maíz y el guiso.`, 'Búscalos en el Parque La Navidad, junto al árbol gigante.'];
    if (n === 3) return [`¡Hola, ${me}! Soy ${N().guarda}. Esta es la represa de Macagua: el agua del Caroní hace girar turbinas y da electricidad.`, 'Hoy las compuertas están cerradas. Hay que accionar tres palancas junto a la casa de máquinas.', 'Cada palanca tiene un reto. ¿Me ayudas?'];
    if (n === 4) return [`¡${me}! En el Orinoco viven las toninas, unos delfines de río de color rosado.`, 'Quiero una foto de ellas saltando. Ve al mirador del malecón y toma la foto.'];
    if (n === 5) return [`¡Qué tarde más bonita, ${me}! Vamos al Mall Orinoquia.`, 'Hay que comprar pan en la panadería, un helado en la heladería y un libro en la librería. En cada local hay un reto.'];
    return ['¡Todos estamos listos! Hay arpa, cuatro y maracas en la plaza de Guayana.', 'Hoy se baila joropo. ¡Ve a la plaza, junto a las banderas!'];
  };

  async function offer(n) {
    mis().started[n] = true; mis().prog['m' + n] = mis().prog['m' + n] || {}; save();
    await say(GIVER[n], offerLines(n)); refresh();
  }
  async function findPaco() {
    sfx.pop();
    await env.lock(async () => {
      showMsg('🦜 ¡Paco!', 1500);
      await env.say('mom', ['¡Gracias por encontrar a Paco! Las guacamayas son muy listas: ¡repiten lo que oyen!', 'Resuelve este reto y volvemos a casa.']);
      await playSkill(P(), null);
    });
    await complete(1, 12, 'Encontraste a Paco, la guacamaya, en la isla del Parque Cachamay.');
  }
  async function collect(n, i) {
    const pr = mis().prog['m' + n]; pr.got = pr.got || []; if (pr.got.includes(i)) return;
    sfx.pop();
    await env.lock(async () => { await playSkill(P(), null); });
    pr.got.push(i); save(); sfx.ding();
    refresh();
    const label = n === 2 ? ING[i][3] : n === 3 ? 'la palanca' : SHOPS[i][3];
    showMsg(n === 2 ? `🫓 ¡Tienes ${label}!` : n === 3 ? '⚡ ¡Palanca accionada!' : `🛍️ ¡Compraste en ${label}!`, 2800);
    if (pr.got.length === 3) await finishCollect(n);
  }
  let collectOn = false;
  async function finishCollect(n) {
    if (collectOn) return; collectOn = true;
    if (n === 2) await complete(2, 14, 'Reuniste hojas, masa y guiso para las hallacas.');
    if (n === 3) { world.gate.open = true; sfx.fanfare(); await sleep(900); await complete(3, 15, 'Abriste las compuertas de la represa de Macagua: ¡hay energía para todos!'); }
    if (n === 5) await complete(5, 15, 'Completaste la lista de compras en el Mall Orinoquia.');
    collectOn = false;
  }
  let photoOn = false;
  async function photo() {
    if (photoOn) return; photoOn = true; const pr = mis().prog.m4;
    await env.lock(async () => {
      const m = world.spots.mirador;
      await env.say('sister', ['¡Mira el río! Quédate quieto y espera a las toninas. ¡Van a saltar!']);
      player.pos.set(m.x, 0, m.z); player.facing = 0; player.vy = 0; player.model.position.copy(player.pos); player.model.rotation.y = 0;
      dog.place(m.x + 1.2, m.z + 0.8); dog.model.rotation.y = 0; dog.facing = 0; dog.follow = false;
      cam.yaw = 0; cam.pitch = 0.16; cam.dist = 11; cam.cur = 11;
      env.hideUi(true);
      for (const t of ['3', '2', '1']) { showMsg(t, 900); sfx.pop(); await sleep(950); }
      world.toninas.jumpAll(); await sleep(650);
      sfx.ding(); showMsg('📸 ¡Foto!', 800); await sleep(250);
      const img = await env.capture();
      cam.dist = GAME.camDistance; cam.pitch = GAME.camPitch; env.hideUi(false); dog.follow = true;
      pr.photo = true; save(); giveSticker(P(), 'foto_gy');
      await env.photoScreen(img);
      await playSkill(P(), null);
    });
    photoOn = false;
    await complete(4, 15, 'Fotografiaste a las toninas saltando en el río Orinoco.');
  }

  // ---------- estado visual ----------
  let objs = [];
  const addObj = (o) => { scene.add(o); objs.push(o); return o; };
  const marker = (x, z, col, icon) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(block(1.0, 0.12, 1.0, 0xffffff, 0, 0.9, 0)); g.add(block(0.8, 0.14, 0.8, col, 0, 0.97, 0)); g.add(block(0.14, 0.9, 0.14, 0x7a3f1a, 0, 0.45, 0)); g.add(block(0.4, 0.4, 0.2, 0xffd23f, 0, 1.3, 0));
    return addObj(g);
  };
  function refresh() {
    objs.forEach((o) => scene.remove(o)); objs = [];
    dog.follow = true; if (Math.hypot(dog.pos.x - player.pos.x, dog.pos.z - player.pos.z) > 25) dog.place(player.pos.x + 1.5, player.pos.z + 1.5);
    const atParty = started(6) || done(6);
    ['mom', 'dad', 'sister'].forEach((k) => { const q = atParty ? [PARTY[0] + { mom: -2, dad: 2, sister: -4 }[k], PARTY[1] + 3] : HOME[k]; const [x, z] = findFree(q[0], q[1], 0.8); moveNpc(npcOf(k), x, z); });
    { const q = atParty ? [PARTY[0] + 4, PARTY[1] + 3] : HOME.guarda; const [x, z] = findFree(q[0], q[1], 0.8); moveNpc(npcOf('guarda'), x, z); }
    world.gate.open = done(3);

    const n = cur(), pts = [], pr = n ? (mis().prog['m' + n] = mis().prog['m' + n] || {}) : {};
    if (!n) { setLine('⭐ ¡Misiones completas! Explora Puerto Ordaz, escucha el joropo y busca toninas y chigüires.'); setBeams([]); return; }
    setLine(stepLine(n));
    if (!started(n)) { const h = npcOf(GIVER[n]); setBeams([[h.pos.x, h.pos.z]]); return; }
    pr.got = pr.got || [];
    if (n === 1) {
      const sp = world.spots.paco, g = new THREE.Group(); g.position.set(sp.x, 0, sp.z);
      g.add(block(0.3, 2.6, 0.3, 0x7a3f1a, 0, 1.3, 0)); g.add(block(1.4, 0.2, 0.3, 0x7a3f1a, 0, 2.7, 0));
      g.add(block(0.45, 0.8, 0.4, 0xe0242c, 0, 3.2, 0)); g.add(block(0.4, 0.4, 0.4, 0xe0242c, 0, 3.75, 0.1)); g.add(block(0.2, 0.2, 0.25, 0xfff3c0, 0, 3.75, 0.38)); g.add(block(0.2, 0.9, 0.5, 0x1b4fd6, 0.3, 3.15, -0.1)); g.add(block(0.2, 0.9, 0.5, 0xffd23f, -0.3, 3.15, -0.1)); g.add(block(0.25, 0.9, 0.2, 0x1b4fd6, 0, 2.6, -0.35));
      addObj(g); pts.push([sp.x, sp.z]);
    }
    if (n === 2) ING.forEach(([x, z, , ], i) => { if (pr.got.includes(i)) return; const [px, pz] = findFree(x, z, 0.8); ING[i].spot = { x: px, z: pz }; marker(px, pz, [0x2ea85a, 0xffd23f, 0xff8a1f][i]); pts.push([px, pz]); });
    if (n === 3) LEVERS.forEach(([x, z], i) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.add(block(1.2, 0.5, 0.9, 0x7a8ca8, 0, 0.25, 0)); g.add(block(0.2, 1.3, 0.2, 0xe0242c, 0, 0.9, 0)); g.add(block(0.4, 0.4, 0.4, 0xffd23f, 0, 1.6, 0));
      if (pr.got.includes(i)) g.children[1].rotation.z = 0.9; else pts.push([x, z]);
      addObj(g);
    });
    if (n === 4) { const m = world.spots.mirador; pts.push([m.x, m.z + 0.6]); }
    if (n === 5) SHOPS.forEach(([x, z], i) => { if (!pr.got.includes(i)) pts.push([x, z]); });
    if (n === 6) pts.push(PARTY);
    setBeams(pts);
  }

  // ---------- final: joropo, bailarines y foto ----------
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
      await env.say('mom', [`¡Llegaste, ${me}! Que empiece el joropo.`]);
      startMusic(4, 'joropo'); fw.on = true; fw.dance = true; fw.t = 0; fw.next = 0;
      showMsg('🪗 ¡Joropo con arpa, cuatro y maracas!', 5000);
      await env.say('dad', ['¡Ese es el ritmo de los llanos! A zapatear.']);
      await sleep(6500); fw.on = false; fw.dance = false;
      ['mom', 'dad', 'sister', 'guarda'].forEach((k) => { const n = npcOf(k); n.baseY = 0; });
      await env.say('sister', ['¡Qué linda fiesta! Hagamos una foto de toda la familia bajo las banderas.']);
      const [bx, bz] = PARTY, row = { sister: [-3.2, 0], mom: [-1.1, 0], dad: [1.1, 0], guarda: [3.2, 0] };
      for (const k of Object.keys(row)) { const q = row[k], n = npcOf(k); moveNpc(n, bx + q[0], bz + q[1]); n.facing = 0; }
      player.pos.set(bx, 0, bz + 1.6); player.facing = 0; player.vy = 0; player.model.position.copy(player.pos); player.model.rotation.y = 0;
      dog.place(bx + 0.9, bz + 2.6); dog.model.rotation.y = 0; dog.facing = 0; dog.follow = false;
      cam.yaw = 0; cam.pitch = 0.16; cam.dist = 11; cam.cur = 11;
      env.hideUi(true);
      for (const t of ['3', '2', '1']) { showMsg(t, 900); sfx.pop(); await sleep(950); }
      sfx.ding(); showMsg('📸 ¡Foto!', 800); await sleep(250);
      const img = await env.capture();
      cam.dist = GAME.camDistance; cam.pitch = GAME.camPitch; env.hideUi(false); dog.follow = true;
      pr.photo = true; save(); giveSticker(P(), 'foto_fam_gy');
      await env.photoScreen(img);
    });
    finaleOn = false;
    await complete(6, 25, '¡Qué fiesta! Joropo, banderas y toda la familia reunida en Puerto Ordaz.');
  }

  // ---------- ✋ ----------
  function interactables() {
    const n = cur(); if (!n || !started(n)) return [];
    const L = [], pr = mis().prog['m' + n] || {}, got = pr.got || [];
    if (n === 1) { const s = world.spots.paco; L.push({ id: 'paco', x: s.x, z: s.z, r: 2.6, label: 'Llamar a Paco', run: findPaco }); }
    if (n === 2) ING.forEach((q, i) => { if (q.spot && !got.includes(i)) L.push({ id: 'ing' + i, x: q.spot.x, z: q.spot.z, r: 2.4, label: 'Recoger ' + q[3], run: () => collect(2, i) }); });
    if (n === 3) LEVERS.forEach(([x, z], i) => { if (!got.includes(i)) L.push({ id: 'palanca' + i, x, z, r: 2.4, label: 'Accionar la palanca', run: () => collect(3, i) }); });
    if (n === 4) { const m = world.spots.mirador; L.push({ id: 'fototon', x: m.x, z: m.z + 0.4, r: 3.0, label: 'Sacar la foto de las toninas', run: photo }); }
    if (n === 5) SHOPS.forEach(([x, z, , name], i) => { if (!got.includes(i)) L.push({ id: 'tienda' + i, x, z, r: 2.6, label: 'Comprar en ' + name, run: () => collect(5, i) }); });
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
    if (fw.on) { fw.t += dt; if (fw.t > fw.next) { fw.next = fw.t + 0.55 + Math.random() * 0.5; burst(PARTY[0] + (Math.random() - 0.5) * 24, 14 + Math.random() * 7, PARTY[1] - 14 + (Math.random() - 0.5) * 6); } }
    if (fw.dance) ['mom', 'dad', 'sister', 'guarda'].forEach((k, i) => { const n = npcOf(k); if (n) n.baseY = Math.abs(Math.sin(tt * 6 + i)) * 0.3; });
    if (env.isBusy()) return;
    const c = cur();
    if ([2, 3, 5].includes(c) && started(c) && ((mis().prog['m' + c] || {}).got || []).length >= 3) { finishCollect(c); return; }
    if (cur() === 6 && started(6) && Math.hypot(player.pos.x - PARTY[0], player.pos.z - PARTY[1]) < 5) finale();
  }

  return { refresh, update, interactables, talk, autoOffer, drive: () => false, line, marks: () => marks, boating: false, current: cur };
}
