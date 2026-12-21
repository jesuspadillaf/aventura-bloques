// Las 6 misiones de Santiago de Chile. Cada una guarda su avance en profile.mis2 (por jugadora).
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

export const TITLES = { 1: 'Buscando a la abuela', 2: 'Buscando al abuelo', 3: 'Buscando a la tía', 4: 'La tía del tobogán', 5: 'Pasaporte de Santiago', 6: 'Fiesta de cueca' };
const GIVER = { 1: 'mom', 2: 'abuela', 3: 'abuelo', 4: 'tia', 5: 'mom', 6: 'mom' };
const TARGET = { 1: 'abuela', 2: 'abuelo', 3: 'tia', 4: 'tia2' };
const HOME = { mom: [-3.6, 6.2], dad: [0.4, 5.4], sister: [-1.6, 3.8] };
const REL = { abuela: [-30, 38.5], abuelo: [-28, -29], tia: [12, -17], tia2: null };
const STAMPS = [[-26, -36, 'el cambio de guardia de La Moneda'], [46, -19, 'la Torre Entel'], [44, 33, 'la Torre Costanera']];
const PARTY = [-33, -12];
const COL = [0xff4fa3, 0x2d9cff, 0xffb300, 0x00c853, 0xa855f7, 0xff3b3b, 0x19d3e8];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function createMissions(env) {
  const { scene, world, player, dog, npcs, cam } = env;
  const P = () => env.profile();
  const N = () => env.names();
  const mis = () => P().mis2;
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
    if (n.col) { n.col.minX = x - 0.4; n.col.maxX = x + 0.4; n.col.minZ = z - 0.4; n.col.maxZ = z + 0.4; n.col.h = y > 0.5 ? y + 1 : 99; }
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
    if (n === 1 && !started(1)) return '➜ Habla con ' + N().mom + ' 🏠';
    switch (n) {
      case 1: return `👵 Busca a ${N().abuela} en Barrio Italia`;
      case 2: return `👴 Busca a ${N().abuelo} frente a La Moneda`;
      case 3: return `💃 Busca a ${N().tia} en el barrio Lastarria`;
      case 4: return `🛝 ¡${N().tia2} está en lo alto del tobogán grande! Sube por la escalera`;
      case 5: return started(5) ? `🛂 Sellos del pasaporte: ${(pr.stamps || []).length} de 3` : '➜ Habla con ' + N().mom;
      default: return started(6) ? '🥁 ¡Ve a la plaza de La Moneda: empieza la fiesta de cueca!' : '➜ Habla con ' + N().mom;
    }
  };

  async function complete(n, coins, text) {
    const p = P(); mis().done[n] = true; save();
    giveSticker(p, 's' + n); addCoins(p, coins); addStar(p); confetti(); sfx.fanfare();
    speak('¡Misión cumplida! ' + text, 'es');
    await env.lock(() => tell('🎉 ¡Misión cumplida!', `<p style="font-size:28px;margin:0"><b>${TITLES[n]}</b></p><p style="font-size:22px">${text}</p><p style="font-size:30px;margin:6px 0">+${coins} 🪙 &nbsp; +1 ⭐ &nbsp; + calcomanía</p>`, '¡Genial!'));
    refresh();
    if (!cur()) {
      showMsg('🌟 ¡Completaste Santiago!', 4000);
      if (!mis().diploma && env.diploma) { mis().diploma = true; save(); sfx.fanfare(); await env.diploma(); }
    } else if (!started(cur()) && GIVER[cur()] === 'mom') showMsg('➜ Habla con ' + N().mom, 4000);
  }

  // ---------- diálogos ----------
  const offerLines = (n) => {
    const me = env.playerName();
    if (n === 1) return [`¡Bienvenida a Santiago, ${me}! Estamos en el paseo junto al río Mapocho.`, `Hoy nos reunimos con toda la familia, pero ${N().abuela} anda de paseo.`, 'Seguro está en Barrio Italia, comprando flores. Cruza el puente y sigue el rayo amarillo.'];
    if (n === 5) return [`¡Qué familia más grande! Ahora hay que sellar tu pasaporte de Santiago, ${me}.`, 'Busca tres lugares: el cambio de guardia de La Moneda, la Torre Entel y la Torre Costanera. En cada uno hay un reto.'];
    return ['¡Todos estamos listos para la gran fiesta! Habrá cueca, chinchineros y fotos.', 'Nos vemos en la plaza de La Moneda. ¡Ve a bailar!'];
  };
  const reunionLines = (n) => {
    const me = env.playerName();
    if (n === 1) return [`¡${me}, mi cielo! Qué alegría verte. Estaba eligiendo flores para la casa.`, 'Resuelve este reto y te cuento un secreto del barrio.'];
    if (n === 2) return [`¡Aquí estás, ${me}! Veía el cambio de guardia en La Moneda. ¡Qué bonita es la bandera!`, 'Antes de seguir, un reto para ti.'];
    if (n === 3) return [`¡${me}! Me encontraste en Lastarria, el barrio de las casitas de colores.`, 'Un reto rápido y seguimos buscando.'];
    return [`¡Jajaja, me encontraste, ${me}! Subí hasta arriba del tobogán para que no me vieran.`, '¡Subiste la escalera tú solita! Un último reto de búsqueda.'];
  };
  const nextLines = (n) => {
    if (n === 1) return [`Anda donde ${N().abuelo}: está frente al Palacio de La Moneda, mirando la bandera.`, 'Cruza el río por cualquier puente y sigue el rayo amarillo.'];
    if (n === 2) return [`${N().tia} está en el barrio Lastarria, tomando un helado en la calle de colores.`, 'Queda al norte, cerca de la calle peatonal.'];
    if (n === 3) return [`Falta ${N().tia2}, la del pelo rojo y corto. Me dijo que iba al Parque Bustamante.`, 'Dicen que se subió a lo más alto del tobogán grande. ¡Escala por la escalera!'];
    return [];
  };

  async function offer(n) {
    mis().started[n] = true; mis().prog['m' + n] = mis().prog['m' + n] || {}; save();
    await say('mom', offerLines(n)); refresh();
  }
  async function reunion(n) {
    const t = TARGET[n];
    if (n === 4 && player.pos.y < 2.3) { sfx.oops(); showMsg('🛝 ¡Sube por la escalera del tobogán grande!', 3000); return; }
    sfx.pop();
    await env.lock(async () => { await env.say(t, reunionLines(n)); await playSkill(P(), null); const nl = nextLines(n); if (nl.length) await env.say(t, nl); });
    if (n < 4) { mis().started[n + 1] = true; mis().prog['m' + (n + 1)] = {}; }
    const texts = { 1: `Encontraste a ${N().abuela}.`, 2: `Encontraste a ${N().abuelo}.`, 3: `Encontraste a ${N().tia}.`, 4: `Subiste al tobogán y encontraste a ${N().tia2}.` };
    await complete(n, 12, texts[n]);
  }
  async function stamp(i) {
    const pr = mis().prog.m5; sfx.pop();
    await env.lock(async () => { await playSkill(P(), null); });
    pr.stamps.push(i); save(); sfx.ding(); showMsg(`🛂 ¡Sello de ${STAMPS[i][2]}!`, 2800); refresh();
    if (pr.stamps.length === STAMPS.length) await complete(5, 15, 'Tu pasaporte de Santiago tiene los tres sellos.');
  }

  // ---------- estado visual ----------
  let objs = [];
  const addObj = (o) => { scene.add(o); objs.push(o); return o; };
  function refresh() {
    objs.forEach((o) => scene.remove(o)); objs = [];
    dog.follow = true; if (Math.hypot(dog.pos.x - player.pos.x, dog.pos.z - player.pos.z) > 25) dog.place(player.pos.x + 1.5, player.pos.z + 1.5);
    const atParty = started(6) || done(6);
    ['mom', 'dad', 'sister'].forEach((k) => { const q = atParty ? [PARTY[0] + { mom: -2, dad: 2, sister: -4 }[k], PARTY[1]] : HOME[k]; const [x, z] = findFree(q[0], q[1], 0.8); moveNpc(npcOf(k), x, z); });
    ['abuela', 'abuelo', 'tia'].forEach((k, i) => { const q = atParty ? [PARTY[0] + [-3, -1, 1.6][i], PARTY[1] - 1.8] : REL[k]; const [x, z] = atParty ? q : findFree(q[0], q[1], 0.8); moveNpc(npcOf(k), x, z); });
    const top = world.spots.slideTop;
    if (atParty) moveNpc(npcOf('tia2'), PARTY[0] + 4, PARTY[1]); else moveNpc(npcOf('tia2'), top.x, top.z, top.y);
    if (atParty) { world.chins[0].place(PARTY[0] - 5.2, PARTY[1] - 2.6); world.chins[1].place(PARTY[0] + 5.2, PARTY[1] - 2.6); }

    const n = cur(), pts = [], pr = n ? (mis().prog['m' + n] = mis().prog['m' + n] || {}) : {};
    if (!n) { setLine('⭐ ¡Misiones completas! Explora Santiago, columpiate y escucha a los chinchineros.'); setBeams([]); return; }
    setLine(stepLine(n));
    if (!started(n)) { const h = npcOf('mom'); setBeams([[h.pos.x, h.pos.z]]); return; }
    if (TARGET[n]) { const t = npcOf(TARGET[n]); pts.push([t.pos.x, t.pos.z, t.baseY || undefined]); }
    if (n === 5) {
      pr.stamps = pr.stamps || [];
      STAMPS.forEach(([x, z], i) => {
        const [px, pz] = findFree(x, z, 0.8), g = new THREE.Group(); g.position.set(px, 0, pz);
        g.add(block(1.0, 0.12, 1.0, 0xffffff, 0, 0.9, 0)); g.add(block(0.8, 0.14, 0.8, [0xff3b3b, 0x2d9cff, 0xa855f7][i], 0, 0.97, 0)); g.add(block(0.14, 0.9, 0.14, 0x7a3f1a, 0, 0.45, 0)); g.add(block(0.3, 0.3, 0.16, 0xffd23f, 0, 1.2, 0));
        g.visible = !pr.stamps.includes(i); addObj(g); STAMPS[i].spot = { x: px, z: pz };
        if (!pr.stamps.includes(i)) pts.push([px, pz]);
      });
    }
    if (n === 6) pts.push(PARTY);
    setBeams(pts);
  }

  // ---------- final: cueca, chinchineros y foto ----------
  const sparks = []; const fw = { on: false, t: 0, next: 0 };
  for (let i = 0; i < 120; i++) { const m = block(0.28, 0.28, 0.28, COL[i % COL.length], 0, -50, 0, false); m.visible = false; scene.add(m); sparks.push({ m, v: new THREE.Vector3(), life: 0 }); }
  let spi = 0;
  function burst(x, y, z) {
    const col = COL[Math.floor(Math.random() * COL.length)];
    for (let k = 0; k < 22; k++) { const s = sparks[spi++ % sparks.length], a = Math.random() * 6.283, el = (Math.random() - 0.3) * 2.2, v = 5 + Math.random() * 3;
      s.m.position.set(x, y, z); s.v.set(Math.cos(a) * Math.cos(el) * v, Math.sin(el) * v + 2, Math.sin(a) * Math.cos(el) * v); s.life = 1.5 + Math.random() * 0.5;
      s.m.material = s.m.material.clone(); s.m.material.color.setHex(Math.random() < 0.6 ? col : 0xffffff); s.m.visible = true; }
    sfx.pop(); setTimeout(() => sfx.ding(), 120);
  }
  async function finale() {
    const pr = mis().prog.m6; if (pr.running) return; pr.running = true;
    await env.lock(async () => {
      setBeams([]); const me = env.playerName();
      await env.say('mom', [`¡Llegaste, ${me}! Que empiece la fiesta de cueca.`]);
      startMusic(4, 'cueca'); world.chins.forEach((c) => c.start(18)); fw.on = true; fw.t = 0; fw.next = 0;
      showMsg('🥁 ¡Cueca con chinchineros!', 5000);
      await env.say('abuelo', ['¡Con el pañuelo en la mano, a bailar!']);
      await sleep(6500); fw.on = false;
      await env.say('tia2', ['¡Qué linda fiesta! Hagamos una foto de toda la familia.']);
      const [bx, bz] = PARTY, row = { sister: [-4.2, 0], mom: [-2.1, 0], dad: [2.1, 0], tia2: [4.2, 0], abuela: [-3.2, -1.7], abuelo: [-1.1, -1.7], tia: [1.1, -1.7] };
      for (const k of Object.keys(row)) { const q = row[k], n = npcOf(k); moveNpc(n, bx + q[0], bz + q[1]); n.facing = 0; }
      world.chins[0].place(bx - 5.2, bz - 2.6); world.chins[1].place(bx + 5.2, bz - 2.6);
      player.pos.set(bx, 0, bz); player.facing = 0; player.vy = 0; player.model.position.copy(player.pos); player.model.rotation.y = 0;
      dog.place(bx + 0.9, bz + 1.1); dog.model.rotation.y = 0; dog.facing = 0; dog.follow = false;
      cam.yaw = 0; cam.pitch = 0.16; cam.dist = 11; cam.cur = 11;
      env.hideUi(true);
      for (const t of ['3', '2', '1']) { showMsg(t, 900); sfx.pop(); await sleep(950); }
      sfx.ding(); showMsg('📸 ¡Foto!', 800); await sleep(250);
      const img = await env.capture();
      cam.dist = GAME.camDistance; cam.pitch = GAME.camPitch; env.hideUi(false); dog.follow = true;
      pr.photo = true; save(); giveSticker(P(), 'foto_scl');
      await env.photoScreen(img);
    });
    pr.running = false;
    await complete(6, 25, '¡Qué fiesta! Cueca, chinchineros y toda la familia reunida en Santiago.');
  }

  // ---------- ✋ ----------
  function interactables() {
    const n = cur(); if (!n || !started(n)) return [];
    const L = [], pr = mis().prog['m' + n];
    if (n === 5) STAMPS.forEach((s, i) => { if (s.spot && !(pr.stamps || []).includes(i)) L.push({ id: 'sello' + i, x: s.spot.x, z: s.spot.z, r: 2.4, label: 'Sellar el pasaporte', run: () => stamp(i) }); });
    return L;
  }
  function talk(id) {
    const n = cur(); if (!n) return null;
    if (!started(n) && GIVER[n] === 'mom' && id === 'mom') return offer(n);
    if (started(n) && TARGET[n] === id) return reunion(n);
    return null;
  }
  function autoOffer() { refresh(); const n = cur(); if (n && !started(n)) showMsg('➜ Habla con ' + N().mom, 4000); }

  let tt = 0;
  function update(dt) {
    tt += dt;
    beams.forEach((b) => { if (b.visible) { b.children[1].rotation.y += dt * 2.5; b.children[1].position.y = 9.6 + Math.sin(tt * 3) * 0.3; } });
    sparks.forEach((s) => { if (!s.m.visible) return; s.life -= dt; s.v.y -= 6 * dt; s.m.position.addScaledVector(s.v, dt); s.m.scale.setScalar(Math.max(0.01, Math.min(0.28, s.life * 0.3))); if (s.life <= 0) s.m.visible = false; });
    if (fw.on) { fw.t += dt; if (fw.t > fw.next) { fw.next = fw.t + 0.55 + Math.random() * 0.5; burst(PARTY[0] + (Math.random() - 0.5) * 22, 14 + Math.random() * 7, PARTY[1] - 14 + (Math.random() - 0.5) * 6); } }
    if (env.isBusy()) return;
    if (cur() === 6 && started(6) && Math.hypot(player.pos.x - PARTY[0], player.pos.z - PARTY[1]) < 5) finale();
  }

  return { refresh, update, interactables, talk, autoOffer, drive: () => false, line, marks: () => marks, boating: false, current: cur };
}
