// Las 6 misiones de la versión 1. Cada una guarda su avance en profile.mis (por jugadora).
import * as THREE from '../lib/three.module.js';
import { block } from './characters/voxel.js';
import { makeLabel, NPC_LOOKS } from './characters/npc.js';
import { sfx, startMusic } from './audio.js';
import { speak } from './speech.js';
import { save } from './save.js';
import { showMsg } from './ui.js';
import { tell } from './modal.js';
import { confetti } from './learning/challenges.js';
import { playSkill, playCustom, addCoins, addStar, giveSticker } from './play.js';
import { CONTENT, T, shuffle, pick } from './learning/generators.js';
import { GAME } from './config.js';

export const TITLES = { 1: '¿Dónde está el perrito?', 2: 'Cascarones para la Fiesta', 3: 'Paseo en barca', 4: 'La mochila perdida', 5: 'Las campanas de la misión', 6: 'Fiesta en familia' };
const GIVER = { 1: 'mom', 2: 'mom', 3: 'dad', 4: 'sister', 5: 'dad', 6: 'mom' };
const HOME = { mom: [-1.9, -9.3], dad: [2.2, -9.2], sister: [-0.6, -6.4] };
const PLAZA_SPOT = { mom: [33, 15.5], dad: [39, 15.5], sister: [36, 17.8] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COL = [0xff4fa3, 0x2d9cff, 0xffb300, 0x00c853, 0xa855f7, 0xff3b3b, 0x19d3e8];

// Posiciones de la misión (se acercan al terreno libre más cercano al empezar).
const PRINTS = [[3, 13], [2, 19], [1, 25], [0, 34], [1, 45], [3, 49]];
const DOG_SPOT = [5, 53];
const EGG_SPOTS = [[12.5, 25], [-17, 43.2], [-5.5, 44], [30, 19]];
const NOTE_SPOTS = [[3, -1], [31, 12], [-13, 57]];
const BELL_SPOTS = [[-39.2, -19.2], [-36, -19.2], [-32.8, -19.2]];
const RINGS_X = [-26, -8, 10, 28];
const END_DOCK_X = 38.5;

export function createMissions(env) {
  const { scene, world, player, dog, npcs, cam } = env;
  const P = () => env.profile();
  const N = () => env.names();
  const mis = () => P().mis;
  const done = (n) => !!mis().done[n];
  const cur = () => { for (let n = 1; n <= 6; n++) if (!done(n)) return n; return 0; };

  // ---------- utilidades ----------
  const free = (x, z, r = 0.6) => !world.colliders.some((c) => c.h > 0.3 && x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r);
  function findFree(x, z, r = 0.7) {
    if (free(x, z, r)) return [x, z];
    for (let rad = 0.6; rad < 7; rad += 0.6) for (let a = 0; a < 6.28; a += 0.5) { const px = x + Math.cos(a) * rad, pz = z + Math.sin(a) * rad; if (free(px, pz, r)) return [px, pz]; }
    return [x, z];
  }
  const groundY = (x, z) => world.heightAt(x, z);

  // objetos 3D de la misión actual (se borran al refrescar)
  let objs = [];
  const addObj = (o) => { scene.add(o); objs.push(o); return o; };
  function clearObjs() { objs.forEach((o) => scene.remove(o)); objs = []; world.hidden.length = 0; }

  // rayos de luz que marcan el objetivo
  const beams = [];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.35, 9, 0.35), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.55, depthWrite: false }));
    col.position.y = 4.5; g.add(col);
    const dia = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshBasicMaterial({ color: 0xffd23f })); dia.position.y = 9.6; dia.rotation.set(0.6, 0.6, 0); g.add(dia);
    g.visible = false; scene.add(g); beams.push(g);
  }
  let marks = [];
  function setBeams(pts, onlyMap = false) {
    marks = pts.slice();
    beams.forEach((b, i) => { const p = onlyMap ? null : pts[i]; b.visible = !!p; if (p) b.position.set(p[0], groundY(p[0], p[1]), p[1]); });
  }

  function moveNpc(n, x, z) {
    n.pos.set(x, 0, z); n.model.position.x = x; n.model.position.z = z; n.label.position.x = x; n.label.position.z = z;
    if (n.col) { n.col.minX = x - 0.4; n.col.maxX = x + 0.4; n.col.minZ = z - 0.4; n.col.maxZ = z + 0.4; }
  }
  const npcOf = (k) => npcs.find((n) => n.kind === k);

  async function say(kind, lines) {
    await env.lock(async () => { await env.say(kind, lines); });
  }

  async function complete(n, coins, text) {
    const p = P(); mis().done[n] = true; save();
    giveSticker(p, 'm' + n); addCoins(p, coins); addStar(p); confetti(); sfx.fanfare();
    speak('¡Misión cumplida! ' + text, 'es');
    await env.lock(() => tell('🎉 ¡Misión cumplida!', `<p style="font-size:28px;margin:0"><b>${TITLES[n]}</b></p><p style="font-size:22px">${text}</p><p style="font-size:30px;margin:6px 0">+${coins} 🪙 &nbsp; +1 ⭐ &nbsp; + calcomanía</p>`, '¡Genial!'));
    refresh();
    const nx = cur();
    if (nx) showMsg('➜ Siguiente: habla con ' + N()[GIVER[nx]], 4000);
    else {
      showMsg('🌟 ¡Completaste todas las misiones!', 4000);
      if (!mis().diploma && env.diploma) { mis().diploma = true; save(); sfx.fanfare(); await env.diploma(); }
    }
  }

  // ---------- línea de misión en pantalla ----------
  let lineText = '';
  const line = () => lineText;
  function setLine(t) { lineText = t; env.onLine(t); }

  // ---------- ofertas de misión ----------
  function offerLines(n) {
    const me = env.playerName(), dg = N().dog, B = P().level === 'B';
    switch (n) {
      case 1: return [`¡Ay, ${me}! ${dg} salió corriendo por la puerta del jardín.`, B ? 'Dejó huellitas con la tabla del 3. ¡Síguelas en orden!' : 'Dejó huellitas numeradas. ¡Síguelas en orden: 1, 2, 3!', 'Debe estar del otro lado del río, cerca del parque.'];
      case 2: return ['Para la Fiesta necesito cascarones de colores.', 'Hay 4 escondidos por el paseo del río y la plaza.', B ? 'Cada uno trae una fracción. ¡Junta un entero completo!' : 'Cada uno trae una letra. ¡Forma una palabra!', `${dg} los huele: mira la flecha amarilla sobre su cabeza.`];
      case 3: return [`¡Hoy toca paseo en barca hasta la plaza, ${me}!`, 'Pasa por los 4 aros brillantes. En cada uno hay un reto.', 'La barca está en el muelle junto a la casa, al oeste.'];
      case 4: return ['¡Ay, perdí mi mochila!', 'Dejé pistas escritas por el camino. ¿Me ayudas a leerlas?', 'La primera está cerca del porche.'];
      case 5: return ['La misión antigua tiene tres campanas que hace mucho no suenan.', 'Toca cada una resolviendo su reto. ¡Están frente a la misión, al noroeste!'];
      default: return [`¡Lo lograron todo, ${me}! Ahora, la gran Fiesta en familia.`, 'Todos nos vamos a la plaza. ¡Nos vemos allá!'];
    }
  }
  const stepLine = (n) => {
    const pr = mis().prog['m' + n] || {}, B = P().level === 'B';
    if (!mis().started[n]) return '➜ Habla con ' + N()[GIVER[n]] + ' 🏠';
    switch (n) {
      case 1: return pr.n >= PRINTS.length ? '🐶 ¡Encuentra al perrito en el parque!' : `🐾 Sigue las huellas en orden: busca la ${B ? (pr.n + 1) * 3 : pr.n + 1}`;
      case 2: return `🥚 Cascarones: ${(pr.found || []).length} de ${EGG_SPOTS.length}. ¡Sigue la flecha del perrito!`;
      case 3: return boating ? (pr.ring >= RINGS_X.length ? '⛵ ¡Llega al muelle de la plaza! ➜' : `⭕ Pasa por los aros: ${pr.ring || 0} de ${RINGS_X.length}`) : '⛵ Sube a la barca, en el muelle de la casa';
      case 4: return pr.step >= 3 ? '🎒 ¡Busca la mochila bajo el tobogán!' : `📜 Encuentra la pista n.º ${(pr.step || 0) + 1}`;
      case 5: return `🔔 Toca las campanas: ${(pr.bells || []).length} de 3`;
      default: return pr.photo ? '' : '🎆 Ve a la plaza de la Fiesta';
    }
  };

  async function offer(n) {
    mis().started[n] = true; mis().prog['m' + n] = mis().prog['m' + n] || {}; save();
    await say(GIVER[n], offerLines(n));
    if (n === 6) { startFinaleSetup(); }
    refresh();
  }

  // ---------- estado por misión ----------
  let boating = false, prints = [], eggs = [], notes = [], bells = [], rings = [], backpack = null, bellT = [];
  let boatSpeed = 0, lastWrong = 0;

  function refresh() {
    clearObjs(); prints = []; eggs = []; notes = []; bells = []; rings = []; backpack = null;
    const n = cur(), pr = n ? (mis().prog['m' + n] = mis().prog['m' + n] || {}) : {};
    // el perrito: perdido hasta terminar la misión 1
    dog.follow = done(1);
    if (!done(1)) { const [dx, dz] = findFree(DOG_SPOT[0], DOG_SPOT[1], 0.7); dog.place(dx, dz); dog.model.rotation.y = 0; }
    else if (Math.hypot(dog.pos.x - player.pos.x, dog.pos.z - player.pos.z) > 25) dog.place(player.pos.x + 1.5, player.pos.z + 1.5);
    // familia: en casa, o en la plaza cuando empezó la fiesta
    const atParty = mis().started[6] || done(6);
    ['mom', 'dad', 'sister'].forEach((k) => { const q = atParty ? PLAZA_SPOT[k] : HOME[k]; const [x, z] = atParty ? findFree(q[0], q[1], 0.8) : q; moveNpc(npcOf(k), x, z); });

    const pts = [];
    if (!n) { setLine('⭐ ¡Misiones completas! Explora, compra y juega.'); setBeams([]); return; }
    if (!mis().started[n]) { const h = npcOf(GIVER[n]); setLine(stepLine(n)); setBeams([]); marks = [[h.pos.x, h.pos.z]]; return; }

    if (n === 1) {
      pr.n = pr.n || 0;
      PRINTS.forEach(([x, z], i) => {
        const [px, pz] = findFree(x, z, 0.5), lab = P().level === 'B' ? String((i + 1) * 3) : String(i + 1);
        const g = new THREE.Group(); g.position.set(px, groundY(px, pz) + 0.05, pz);
        g.add(block(0.5, 0.08, 0.6, 0xff8a1f, 0, 0, 0.1, false)); [-0.3, -0.1, 0.1, 0.3].forEach((dx, k) => g.add(block(0.14, 0.08, 0.16, 0xff8a1f, dx, 0, -0.35 - (k % 3 === 0 ? 0 : 0.1), false)));
        const l = makeLabel(lab, '#ff8a1f'); l.position.set(0, 1.2, 0); l.scale.set(1.2, 0.38, 1); g.add(l);
        g.visible = i >= pr.n; prints.push({ x: px, z: pz, mesh: g, i }); addObj(g);
      });
      pr.n < PRINTS.length ? pts.push([prints[pr.n].x, prints[pr.n].z]) : pts.push([dog.pos.x, dog.pos.z]);
    } else if (n === 2) {
      pr.found = pr.found || []; pr.lang = pr.lang || (P().lang === 'bi' ? pick(['es', 'en']) : P().lang);
      if (!pr.word) { const W = CONTENT[pr.lang].words, ks = Object.keys(W).filter((k) => W[k].w.length === 4); pr.word = pick(ks.length ? ks : Object.keys(W)); }
      const w = CONTENT[pr.lang].words[pr.word].w, frs = ['1/2', '1/4', '1/8', '1/8'], eighths = [4, 2, 1, 1];
      EGG_SPOTS.forEach(([x, z], i) => {
        const [px, pz] = findFree(x, z, 0.6), g = new THREE.Group(); g.position.set(px, 0, pz);
        const c = (k) => COL[(i * 2 + k) % COL.length];
        g.add(block(0.34, 0.2, 0.34, c(1), 0, 0.12, 0)); g.add(block(0.4, 0.28, 0.4, c(3), 0, 0.36, 0)); g.add(block(0.3, 0.14, 0.3, c(5), 0, 0.58, 0));
        g.scale.setScalar(1.4); g.visible = !pr.found.includes(i);
        const e = { id: 'egg' + i, x: px, z: pz, mesh: g, found: pr.found.includes(i), i, letter: w[i], fr: frs[i], eighths: eighths[i] };
        eggs.push(e); world.hidden.push(e); addObj(g);
      });
    } else if (n === 3) {
      pr.ring = pr.ring || 0;
      RINGS_X.forEach((x, i) => {
        const g = new THREE.Group(); g.position.set(x, 0, 34);
        for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; g.add(block(0.5, 0.5, 0.5, k % 2 ? 0xffd23f : 0xff4fa3, 0, 1.6 + Math.sin(a) * 1.5, Math.cos(a) * 1.5, false)); }
        g.visible = i >= pr.ring; rings.push({ x, mesh: g, i }); addObj(g);
      });
      boatReset(pr.ring === 0);
      pts.push(boating ? (pr.ring < RINGS_X.length ? [RINGS_X[pr.ring], 34] : [END_DOCK_X, 34]) : [world.boat.position.x, world.boat.position.z]);
    } else if (n === 4) {
      pr.step = pr.step || 0;
      NOTE_SPOTS.forEach(([x, z], i) => {
        const [px, pz] = findFree(x, z, 0.8), g = new THREE.Group(); g.position.set(px, 0, pz);
        g.add(block(0.7, 0.06, 0.9, 0xffffff, 0, 0.5, 0, false)); g.add(block(0.5, 0.07, 0.1, 0xff4fa3, 0, 0.52, -0.2, false)); g.add(block(0.5, 0.07, 0.1, 0x2d9cff, 0, 0.52, 0.05, false)); g.add(block(0.06, 0.5, 0.06, 0x7a3f1a, 0, 0.25, 0));
        g.visible = i === pr.step; notes.push({ x: px, z: pz, mesh: g, i }); addObj(g);
      });
      const s = world.spots.slideUnder, bp = new THREE.Group(); bp.position.set(s.x, 0, s.z);
      bp.add(block(0.7, 0.8, 0.4, 0xff4fa3, 0, 0.4, 0)); bp.add(block(0.5, 0.3, 0.1, 0xffd23f, 0, 0.3, 0.25, false)); bp.add(block(0.2, 0.08, 0.1, 0x2d9cff, 0, 0.85, 0, false));
      bp.visible = pr.step >= 3; backpack = { x: s.x, z: s.z, mesh: bp }; addObj(bp);
      pts.push(pr.step < 3 ? [notes[pr.step].x, notes[pr.step].z] : [s.x, s.z]);
    } else if (n === 5) {
      pr.bells = pr.bells || [];
      BELL_SPOTS.forEach(([x, z], i) => {
        const [px, pz] = findFree(x, z, 0.8), g = new THREE.Group(); g.position.set(px, 0, pz);
        g.add(block(0.2, 2.2, 0.2, 0x7a3f1a, -0.6, 1.1, 0)); g.add(block(0.2, 2.2, 0.2, 0x7a3f1a, 0.6, 1.1, 0)); g.add(block(1.5, 0.2, 0.2, 0x7a3f1a, 0, 2.2, 0));
        const bell = new THREE.Group(); bell.position.set(0, 2.1, 0);
        bell.add(block(0.7, 0.6, 0.7, 0xffd23f, 0, -0.5, 0)); bell.add(block(0.5, 0.3, 0.5, 0xffd23f, 0, -0.1, 0)); bell.add(block(0.2, 0.2, 0.2, 0x7a3f1a, 0, -0.9, 0)); g.add(bell);
        bells.push({ x: px, z: pz, mesh: g, bell, i, t: 0, ring: false }); addObj(g);
      });
      bells.filter((b) => !pr.bells.includes(b.i)).forEach((b) => pts.push([b.x, b.z]));
    } else if (n === 6) {
      pts.push([36, 12]);
    }
    setLine(stepLine(n)); setBeams(pts);
  }

  // ---------- la barca ----------
  const camAll = cam.colliders;
  const camNoCanal = world.colliders.filter((c) => !(c.minZ > 29.5 && c.maxZ < 38.5 && c.maxZ - c.minZ > 7 && c.maxX - c.minX > 3));
  function boatReset(atStart) {
    const b = world.boat; b.userData.driven = false;
    if (atStart && !boating) { b.position.set(-44, -0.1, 33.6); b.rotation.set(0, 0, 0); }
  }
  function boardBoat() {
    boating = true; world.boat.userData.driven = true; cam.colliders = camNoCanal; boatSpeed = 0;
    player.pos.set(world.boat.position.x, 0.3, world.boat.position.z); sfx.pop();
    refresh0(); showMsg('⛵ ¡Usa el joystick para navegar!', 3000);
  }
  function refresh0() { const n = 3; setLine(stepLine(n)); const pr = mis().prog.m3; setBeams([pr.ring < RINGS_X.length ? [RINGS_X[pr.ring], 34] : [END_DOCK_X, 34]]); }
  function leaveBoat(toX, toZ) {
    boating = false; world.boat.userData.driven = false; cam.colliders = camAll;
    const [x, z] = findFree(toX, toZ, 0.6); player.pos.set(x, groundY(x, z), z); player.vy = 0; sfx.pop();
  }
  /** Mueve la barca con el joystick. Devuelve true si se encargó del movimiento. */
  function drive(dt, input, camYaw) {
    if (!boating) return false;
    const b = world.boat;
    let ix = input.moveX + input.keyX, iy = input.moveY + input.keyY, mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; mag = 1; }
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    const dx = rx * ix + fx * -iy, dz = rz * ix + fz * -iy;
    boatSpeed += (mag * 6 - boatSpeed) * Math.min(1, dt * 3);
    b.position.x = Math.max(-56, Math.min(56, b.position.x + dx * 6 * dt));
    b.position.z = Math.max(31.6, Math.min(36.4, b.position.z + dz * 6 * dt));
    if (mag > 0.15) { const a = Math.atan2(-dz, dx); let d = a - b.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); b.rotation.y += d * Math.min(1, dt * 4); }
    b.userData.t += dt; b.position.y = -0.1 + Math.sin(b.userData.t * 3) * 0.05; b.rotation.z = Math.sin(b.userData.t * 2.2) * 0.04 + (mag > 0.15 ? 0.03 : 0);
    player.pos.set(b.position.x - Math.cos(b.rotation.y) * 0.4, 0.45, b.position.z + Math.sin(b.rotation.y) * 0.4);
    player.facing = b.rotation.y + Math.PI / 2; player.model.position.copy(player.pos); player.model.rotation.y = player.facing; player.anim(dt, 0, false);
    return true;
  }

  // ---------- fuegos artificiales ----------
  const sparks = []; const fireworks = { active: false, t: 0, next: 0 };
  for (let i = 0; i < 160; i++) { const m = block(0.28, 0.28, 0.28, COL[i % COL.length], 0, -50, 0, false); m.visible = false; scene.add(m); sparks.push({ m, v: new THREE.Vector3(), life: 0 }); }
  let sp = 0;
  function burst(x, y, z) {
    const col = COL[Math.floor(Math.random() * COL.length)];
    for (let k = 0; k < 24; k++) {
      const s = sparks[sp++ % sparks.length], a = Math.random() * 6.283, el = (Math.random() - 0.3) * 2.2, sp2 = 5 + Math.random() * 3;
      s.m.position.set(x, y, z); s.v.set(Math.cos(a) * Math.cos(el) * sp2, Math.sin(el) * sp2 + 2, Math.sin(a) * Math.cos(el) * sp2); s.life = 1.5 + Math.random() * 0.5;
      s.m.material = s.m.material.clone(); s.m.material.color.setHex(Math.random() < 0.6 ? col : 0xffffff); s.m.visible = true; s.m.scale.setScalar(0.28);
    }
    sfx.pop(); setTimeout(() => sfx.ding(), 120);
  }

  // ---------- el gran final ----------
  function startFinaleSetup() { refresh(); }
  let finaleOn = false; // solo en memoria: si se cierra el juego, la fiesta vuelve a empezar
  async function finale() {
    if (finaleOn) return; finaleOn = true; const pr = mis().prog.m6;
    await env.lock(async () => {
      setBeams([]); const me = env.playerName();
      await env.say('mom', [`¡Llegaste, ${me}! Ahora sí, ¡que empiece la Fiesta!`]);
      await env.say('dad', ['¡Miren al cielo!']);
      startMusic(4); fireworks.active = true; fireworks.t = 0; fireworks.next = 0;
      showMsg('🎆 ¡Fuegos artificiales!', 5000);
      await sleep(7500); fireworks.active = false;
      await env.say('sister', ['¡Qué bonito! Hagamos una foto de familia.', 'Todos juntos... ¡a posar!']);
      // posar para la foto
      const base = [36, 13];
      const spots = { sister: [-3.6, 0], mom: [-1.8, 0], dad: [1.8, 0] };
      for (const k of Object.keys(spots)) { const n = npcOf(k); moveNpc(n, base[0] + spots[k][0], base[1]); n.facing = 0; }
      player.pos.set(base[0], 0, base[1]); player.facing = 0; player.vy = 0; player.model.position.copy(player.pos); player.model.rotation.y = 0;
      dog.place(base[0] + 3.4, base[1] + 0.6); dog.model.rotation.y = 0; dog.facing = 0; dog.follow = false;
      cam.yaw = 0; cam.pitch = 0.16; cam.dist = 8.5; cam.cur = 8.5;
      env.hideUi(true);
      for (const t of ['3', '2', '1']) { showMsg(t, 900); sfx.pop(); await sleep(950); }
      sfx.ding(); showMsg('📸 ¡Foto!', 800); await sleep(250);
      const img = await env.capture();
      cam.dist = GAME.camDistance; cam.pitch = GAME.camPitch; env.hideUi(false); dog.follow = true;
      pr.photo = true; save(); giveSticker(P(), 'foto');
      await env.photoScreen(img);
    });
    finaleOn = false;
    await complete(6, 25, '¡Qué fiesta! Toda la familia junta, con fuegos artificiales y foto. ¡Eres una gran exploradora!');
  }

  // ---------- puntos para interactuar (✋) ----------
  function interactables() {
    const n = cur(); if (!n) return [];
    if (boating) return [{ id: 'unboat', x: player.pos.x, z: player.pos.z, r: 99, label: 'Bajar de la barca', run: () => { const b = world.boat; leaveBoat(Math.max(-54, Math.min(54, b.position.x)), 27.5); setLine(stepLine(3)); refresh(); } }];
    if (!mis().started[n]) return [];
    const L = [], pr = mis().prog['m' + n];
    if (n === 2) eggs.filter((e) => !e.found).forEach((e) => L.push({ id: 'egg', x: e.x, z: e.z, r: 2.2, label: 'Recoger el cascarón', run: () => pickEgg(e) }));
    if (n === 3 && !boating) L.push({ id: 'boat', x: world.boat.position.x, z: world.boat.position.z, r: 6.5, label: 'Subir a la barca', run: boardBoat });
    if (n === 4) {
      if (pr.step < 3) { const nt = notes[pr.step]; L.push({ id: 'note', x: nt.x, z: nt.z, r: 2.4, label: 'Leer la pista', run: () => readNote(pr.step) }); }
      else L.push({ id: 'pack', x: backpack.x, z: backpack.z, r: 2.6, label: 'Recoger la mochila', run: pickBackpack });
    }
    if (n === 5) bells.filter((b) => !pr.bells.includes(b.i)).forEach((b) => L.push({ id: 'bell', x: b.x, z: b.z, r: 2.4, label: 'Tocar la campana', run: () => ringBell(b) }));
    return L;
  }

  async function pickEgg(e) {
    const pr = mis().prog.m2; e.found = true; e.mesh.visible = false; pr.found.push(e.i); save(); sfx.coin();
    const B = P().level === 'B', got = pr.found.length;
    if (B) { const sum = eggs.filter((x) => x.found).reduce((s, x) => s + x.eighths, 0); showMsg(`🥚 Trae ${e.fr}. Llevas ${sum}/8${sum === 8 ? ' = 1 entero ✅' : ''}`, 3800); }
    else showMsg(`🥚 Trae la letra ${e.letter}. Llevas: ${eggs.filter((x) => x.found).map((x) => x.letter).join(' ')}`, 3800);
    setLine(stepLine(2)); setBeams([]);
    if (got >= EGG_SPOTS.length) await finishEggs();
  }
  // todos encontrados: reto final con lo que reunieron (también al volver a entrar)
  let eggsOn = false;
  async function finishEggs() {
    if (eggsOn) return; eggsOn = true;
    const pr = mis().prog.m2, B = P().level === 'B';
    await env.lock(async () => {
      if (B) {
        await env.say('mom', ['¡Reuniste ½ + ¼ + ⅛ + ⅛ = 1 entero! Ahora, un reto de fracciones para decorar.']);
        await playSkill(P(), 'fraccion');
      } else {
        const W = CONTENT[pr.lang].words[pr.word], word = W.w;
        await env.say('mom', [`¡Tienes todas las letras: ${word.split('').join(' ')}! Ahora ordénalas.`]);
        await playCustom(P(), 'palabras', {
          type: 'build', lang: pr.lang, prompt: T('Ordena las letras de los cascarones.', 'Put the egg letters in order.'),
          visual: `<div class="wordcard"><span class="big">${W.e}</span></div>`, read: word, target: word, letters: shuffle(word.split('')),
          help: { text: T('Te pongo la primera letra. ¡Sigue tú!', 'Here is the first letter. You go on!') }, explain: T(`Se escribe ${word}.`, `It is spelled ${word}.`),
        });
      }
    });
    await complete(2, 12, 'Reuniste todos los cascarones para decorar la Fiesta.');
    eggsOn = false;
  }

  async function readNote(i) {
    const p = P(), pr = mis().prog.m4;
    const next = [['Busca donde se vende algo fresquito 🍧', 'la plaza de la Fiesta'], ['¡Ya casi! Ve donde se juega y se columpia 🛝', 'el parque'], ['Mira bien debajo del tobogán 👀', 'el tobogán']][i];
    sfx.pop();
    await env.lock(async () => { await playSkill(p, p.level === 'A' ? 'lectura' : 'adivinanzas'); await env.say('sister', [`Pista ${i + 1}: «${next[0]}»`]); });
    pr.step = i + 1; save(); showMsg(`📜 Pista ${i + 1} leída: ${next[1]}`, 3500);
    refresh();
  }
  async function pickBackpack() {
    sfx.coin(); backpack.mesh.visible = false;
    await env.lock(async () => { await env.say('sister', ['¡Mi mochila! ¡La encontraste! Eres la mejor detective.']); });
    await complete(4, 12, '¡Encontraste la mochila perdida siguiendo las pistas!');
  }
  async function ringBell(b) {
    const pr = mis().prog.m5; sfx.pop();
    await env.lock(async () => { await playSkill(P(), null); });
    b.ring = true; b.t = 0; pr.bells.push(b.i); save(); sfx.ding(); setTimeout(() => sfx.ding(), 200); setTimeout(() => sfx.ding(), 420);
    showMsg(`🔔 ¡Ding dong! ${pr.bells.length} de 3`, 2500); setLine(stepLine(5)); refresh();
    if (pr.bells.length === 3) { setTimeout(() => { sfx.fanfare(); }, 500); await complete(5, 12, 'Las tres campanas de la misión volvieron a sonar.'); }
  }

  // ---------- actualización por cuadro ----------
  let tt = 0;
  function update(dt, now) {
    tt += dt;
    beams.forEach((b) => { if (b.visible) { b.children[1].rotation.y += dt * 2.5; b.children[1].position.y = 9.6 + Math.sin(tt * 3) * 0.3; } });
    bells.forEach((b) => { if (b.ring) { b.t += dt; b.bell.rotation.z = Math.sin(b.t * 14) * Math.max(0, 0.5 - b.t * 0.2); } });
    sparks.forEach((s) => {
      if (!s.m.visible) return;
      s.life -= dt; s.v.y -= 6 * dt; s.m.position.addScaledVector(s.v, dt); s.m.scale.setScalar(Math.max(0.01, Math.min(0.28, s.life * 0.3)));
      if (s.life <= 0) s.m.visible = false;
    });
    if (fireworks.active) { fireworks.t += dt; if (fireworks.t > fireworks.next) { fireworks.next = fireworks.t + 0.55 + Math.random() * 0.5; burst(36 + (Math.random() - 0.5) * 22, 14 + Math.random() * 7, 8 + (Math.random() - 0.5) * 8); } }
    if (env.isBusy()) return;
    const n = cur(); if (!n || !mis().started[n]) return;
    const pr = mis().prog['m' + n], px = player.pos.x, pz = player.pos.z;
    if (n === 1) {
      if (pr.n < PRINTS.length) {
        const t = prints[pr.n];
        if (t && Math.hypot(px - t.x, pz - t.z) < 1.5) { t.mesh.visible = false; pr.n++; save(); sfx.pop(); setLine(stepLine(1)); setBeams([pr.n < PRINTS.length ? [prints[pr.n].x, prints[pr.n].z] : [dog.pos.x, dog.pos.z]]); if (pr.n >= PRINTS.length) showMsg('🐶 ¡Las huellas terminan aquí! ¿Dónde está?', 3500); }
        else if (now - lastWrong > 3000) { const w = prints.find((q) => q.mesh.visible && q.i > pr.n && Math.hypot(px - q.x, pz - q.z) < 1.3); if (w) { lastWrong = now; sfx.oops(); showMsg(`Busca primero la huellita ${P().level === 'B' ? (pr.n + 1) * 3 : pr.n + 1} 🐾`, 2500); } }
      } else if (Math.hypot(px - dog.pos.x, pz - dog.pos.z) < 3) {
        pr.n = 99; sfx.bark(); dog.pet(); dog.follow = true;
        env.lock(async () => { await env.say('mom', [`¡${N().dog} está aquí! Qué alegría, lo encontraste. Ahora te seguirá siempre.`]); }).then(() => complete(1, 10, `Encontraste a ${N().dog}. ¡Ahora te acompaña a todas partes!`));
      }
    } else if (n === 3 && boating) {
      if (pr.ring < RINGS_X.length) {
        const r = rings[pr.ring];
        if (r && Math.abs(world.boat.position.x - r.x) < 1.6) {
          pr.ring++; r.mesh.visible = false; save(); sfx.coin();
          env.lock(async () => { await playSkill(P(), P().level === 'A' ? 'sumresta' : 'multdiv'); }).then(() => { setLine(stepLine(3)); refresh0(); });
        }
      } else if (world.boat.position.x > END_DOCK_X) {
        const bx = world.boat.position.x; leaveBoat(bx + 0.5, 27.5); world.boat.position.x = Math.min(bx, 41);
        complete(3, 12, '¡Navegaste hasta la plaza pasando por todos los aros!');
      }
    } else if (n === 2 && (pr.found || []).length >= EGG_SPOTS.length) finishEggs();
    else if (n === 6 && Math.hypot(px - 36, pz - 12) < 3.5) finale();
  }

  /** Habla con alguien. Devuelve una promesa si hay algo de misión que decir, o null. */
  function talk(kind) {
    const n = cur(); if (!n || GIVER[n] !== kind) return null;
    if (!mis().started[n]) return offer(n);
    const rem = { 1: 'Sigue las huellas en orden, ¡tú puedes!', 2: 'Busca los cascarones. ¡Mira la flecha del perrito!', 3: 'La barca te espera en el muelle de la casa.', 4: 'Lee las pistas en orden.', 5: 'Las campanas están frente a la misión.', 6: '¡Te espero en la plaza!' }[n];
    return say(kind, [rem]);
  }
  /** Al empezar a jugar, la primera misión se ofrece sola. */
  function autoOffer() { if (cur() === 1 && !mis().started[1]) return offer(1); return null; }

  return { refresh, update, interactables, talk, autoOffer, drive, line, marks: () => marks, get boating() { return boating; }, current: cur };
}
