// Arranque y bucle principal.
import { suave, ambientar } from './world/suave.js';
import { horizonte } from './world/horizonte.js';
import { poblar } from './world/vida.js';
import * as THREE from '../lib/three.module.js';
import { GAME, DEFAULT_LOOKS } from './config.js';
import { load, save, profileName, playerColor } from './save.js';
import { createTouchControls } from './controls/touch.js';
import { createKeyboardControls } from './controls/keyboard.js';
import { build as buildSanAntonio } from './world/sanantonio.js';
import { build as buildSantiago } from './world/santiago.js';
import { createMissions as createSantiagoMissions } from './santiagoMissions.js';
import { build as buildGuayana } from './world/guayana.js';
import { createMissions as createGuayanaMissions } from './guayanaMissions.js';
import { build as buildItalia } from './world/italia.js';
import { createMissions as createItaliaMissions } from './italiaMissions.js';
import { SAY_IT } from './content/italia.js';
import { build as buildDenver } from './world/denver.js';
import { createMissions as createDenverMissions } from './denverMissions.js';
import { SAY_DEN } from './content/denver.js';
import { SEATS } from './seats.js';
import { SPECS } from './worlds/index.js';
import { buildWorld } from './worlds/engine.js';
import { createSpecMissions } from './worlds/missions.js';
import { Player } from './player.js';
import { FollowCamera } from './camera.js';
import { Dog } from './characters/dog.js';
import { Npc, NPC_LOOKS } from './characters/npc.js';
import { block } from './characters/voxel.js';
import { showMsg, openDialog, isDialogOpen, advanceDialog, createMinimap, openCustomizer } from './ui.js';
import { sfx, unlockAudio, startMusic, toggleMusic, isMusicPlaying, setMuted, isMuted } from './audio.js';
import { createMissions } from './missions.js';
import { showStart, openNames, openPause, openShop, openPlayers } from './menus.js';
import { openSheet } from './modal.js';
import { addPhotoSpots } from './fotos.js';
import { applyDecor } from './decor.js';
import { showDiploma } from './diploma.js';
import { setRewardHook, giveSticker } from './play.js';

const MUNDO_Q = new URLSearchParams(location.search).get('mundo');
const SPEC = SPECS[MUNDO_Q] || null;
const MUNDO = SPEC ? SPEC.id : MUNDO_Q === 'santiago' ? 'santiago' : MUNDO_Q === 'guayana' ? 'guayana' : MUNDO_Q === 'italia' ? 'italia' : MUNDO_Q === 'denver' ? 'denver' : 'sanantonio';
const SANTIAGO = MUNDO === 'santiago', GUAYANA = MUNDO === 'guayana', ITALIA = MUNDO === 'italia', DENVER = MUNDO === 'denver';
const MUSIC = { santiago: 'cueca', guayana: 'joropo', italia: 'tarantella', denver: 'bluegrass', sanantonio: 'polka' }[MUNDO] || SPEC.music;
const data = load();
const input = {
  moveX: 0, moveY: 0, keyX: 0, keyY: 0, keyLook: 0, touchMag: 0,
  lookDX: 0, lookDY: 0,
  jump: false, jumpPressed: false, action: false, actionPressed: false, pet: false, petPressed: false,
};
const $ = (id) => document.getElementById(id);
const activeP = () => data.profiles[data.active];
// En Denver la perrita blanca se llama Lulu (si no le pusieron otro nombre en Ajustes).
const N = () => (DENVER && (data.settings.names.dog || 'Perrito') === 'Perrito' ? Object.assign({}, data.settings.names, { dog: 'Lulu' }) : data.settings.names);
const SHIRTS = [0xff4fa3, 0x00c2b0, 0x7c4dff, 0xff7a00, 0x2d9cff, 0x2ecc71, 0xe63946, 0xffc300];
const ensureLook = (p, i) => { if (!p.look || !p.look.skin) { const base = DEFAULT_LOOKS[p.id] || Object.assign({}, DEFAULT_LOOKS[i % 2 ? 'p2' : 'p1'], { shirt: SHIRTS[i % SHIRTS.length] }); p.look = Object.assign({}, base, p.look); } };
data.profiles.forEach(ensureLook);

const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, GAME.maxDpr));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

suave.activo = !/[?&]suave=0/.test(location.search); // antes de crear cualquier pieza
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 1, 0.4, 1400);

const world = SPEC ? buildWorld(scene, SPEC) : DENVER ? buildDenver(scene) : ITALIA ? buildItalia(scene) : GUAYANA ? buildGuayana(scene) : SANTIAGO ? buildSantiago(scene) : buildSanAntonio(scene);
const player = new Player(scene, world, activeP().look);
player.pos.set(world.spawn.x, 0, world.spawn.z);
const ambiente = ambientar(scene, world.heightAt ? (x, z) => world.heightAt(x, z) : undefined);
const paisaje = suave.activo ? horizonte(scene, MUNDO) : null;
const cam = new FollowCamera(camera, world.colliders);
cam.yaw = 0.5;

// ---- Personajes del mundo
const npcs = (SPEC ? ['mom', 'dad', 'sister'] : DENVER ? ['mom', 'dad', 'sister'] : ITALIA ? ['mom', 'dad', 'sister', 'nonna'] : GUAYANA ? ['mom', 'dad', 'sister', 'guarda'] : SANTIAGO ? ['mom', 'dad', 'sister', 'abuela', 'abuelo', 'tia', 'tia2'] : ['mom', 'dad', 'sister']).map((k) => new Npc(scene, k, N()[k], 0, -8, 0));
npcs.forEach((n) => { n.col = { minX: 0, maxX: 0, minZ: 0, maxZ: 0, h: 99 }; world.colliders.push(n.col); });
const SAY_SA = {
  mom: (me) => [`¡Hola, ${me}! Hoy hace un día precioso en San Antonio.`, `¿Ya le diste de comer a ${N().dog}?`],
  dad: (me) => [`¡Hola, ${me}! Recuerda cruzar los puentes con cuidado.`, 'Las raspas del puesto están riquísimas.'],
  sister: (me) => [`¡Hola, ${me}! Me encanta tu look.`, 'Pásate por el parque, ¡hay un tobogán genial!'],
};
const SAY_SCL = {
  mom: (me) => [`¡Hola, ${me}! Santiago es enorme: mira la cordillera nevada al fondo.`, 'Prende la radio para escuchar cueca.'],
  dad: (me) => [`¡Hola, ${me}! Fíjate en las dos torres altas: la Entel y la Costanera.`, 'Cruza los puentes con cuidado.'],
  sister: (me) => [`¡Hola, ${me}! En el Parque Bustamante hay toboganes y columpios.`, 'Sube a los cubos de colores, ¡hay que saltar!'],
  abuela: (me) => [`¡Hola, ${me}! Las flores de Barrio Italia son las más lindas.`],
  abuelo: (me) => [`¡Hola, ${me}! La bandera de La Moneda se ve desde lejos.`],
  tia: (me) => [`¡Hola, ${me}! Lastarria es mi barrio favorito.`],
  tia2: (me) => [`¡Hola, ${me}! Desde el tobogán se ve todo Santiago.`],
};
const SAY_GY = {
  mom: (me) => [`¡Hola, ${me}! Puerto Ordaz está en el estado Bolívar, en Venezuela.`, 'Prende la radio para escuchar joropo.'],
  dad: (me) => [`¡Hola, ${me}! El Orinoco es dorado y el Caroní es oscuro: ¡mira cómo se juntan!`, 'Cruza los puentes con cuidado.'],
  sister: (me) => [`¡Hola, ${me}! Al fondo se ven los tepuyes y el Salto Ángel, la cascada más alta del mundo.`, 'Busca chigüires y guacamayas por los parques.'],
  guarda: (me) => [`¡Hola, ${me}! La represa de Macagua da luz a muchas casas de Venezuela.`, 'En el estado Bolívar hay selva, ríos y montañas con la cima plana.'],
};
const SAY = SPEC ? Object.fromEntries(Object.entries(SPEC.say).map(([k, lines]) => [k, (me) => lines.map((t) => t.replace('{me}', me))])) : DENVER ? SAY_DEN : ITALIA ? SAY_IT : GUAYANA ? SAY_GY : SANTIAGO ? SAY_SCL : SAY_SA;

// ---- Animales sueltos, gente paseando, pájaros y detalles del suelo
const vida = suave.activo ? poblar(scene, world, MUNDO, { player, profile: activeP }) : null;

// ---- El perrito
const dog = new Dog(scene, world, activeP().dogItem || 'none', DENVER ? 'blanca' : 'schnauzer');
dog.place(world.spawn.x + 1.5, world.spawn.z + 1.5);
const dogState = { item: activeP().dogItem || 'none' };
const arrow = new THREE.Group();
arrow.add(block(0.22, 0.22, 0.9, 0xffd23f, 0, 0, 0.1)); arrow.add(block(0.6, 0.22, 0.3, 0xffd23f, 0, 0, 0.7)); arrow.add(block(0.3, 0.22, 0.3, 0xffd23f, 0, 0, 0.95));
arrow.visible = false; scene.add(arrow);

// ---- Estado de pantalla
let modalN = 0, started = false, wantShot = null;
const decorStore = {};
const lock = async (fn) => { modalN++; try { return await fn(); } finally { modalN--; } };
const isFrozen = () => modalN > 0 || isDialogOpen() || !started;

unlockAudio();
const hintEl = $('hint');
const muteBtn = $('btnMute');
const syncMute = () => { muteBtn.textContent = isMuted() ? '🔇' : '🔊'; };
syncMute();
const tap = (el, fn) => el.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); fn(); });
tap(muteBtn, () => { setMuted(!isMuted()); syncMute(); });
createTouchControls(input);
createKeyboardControls(input);
const drawMinimap = createMinimap(world);

function refreshHud() {
  const p = activeP();
  $('hudCoins').textContent = '🪙 ' + (p.coins || 0); $('hudStars').textContent = '⭐ ' + (p.stars || 0);
  $('swName').textContent = profileName(data.active);
  $('btnSwitch').style.background = playerColor(data.active);
}
setRewardHook(refreshHud);
function applyNames() {
  npcs.forEach((n) => n.setName(N()[n.kind]));
  refreshHud();
}

// ---- Misiones
const makeMissions = SPEC ? (env) => createSpecMissions(env, SPEC) : DENVER ? createDenverMissions : ITALIA ? createItaliaMissions : GUAYANA ? createGuayanaMissions : SANTIAGO ? createSantiagoMissions : createMissions;
const missions = makeMissions({
  scene, world, player, dog, npcs, cam,
  profile: activeP, names: N, playerName: () => profileName(data.active),
  lock, isBusy: isFrozen, refreshHud: () => refreshHud(),
  say: (kind, lines) => openDialog(N()[kind], lines, { autoRead: activeP().level === 'A', color: NPC_LOOKS[kind].label }),
  onLine: (t) => { const l = $('mline'); l.textContent = t; l.style.display = t && started ? 'block' : 'none'; },
  hideUi: (b) => document.body.classList.toggle('nohud', b),
  capture: () => new Promise((res) => { wantShot = res; }),
  diploma: () => showDiploma(profileName(data.active), activeP(), MUNDO),
  photoScreen: (img) => new Promise((res) => {
    const s = openSheet('📸 ¡Foto de familia!', `<div style="text-align:center"><img class="photo" src="${img}" alt="Foto de familia">
      <div class="row" style="justify-content:center;margin-top:10px"><button class="mbtn b" id="sh">📤 Compartir / Guardar</button><button class="mbtn g" id="ok">✔ Seguir</button></div></div>`, { closable: false });
    s.el.style.zIndex = 90;
    s.body.querySelector('#sh').onclick = () => sharePhoto(img);
    s.body.querySelector('#ok').onclick = () => { s.el.remove(); res(); };
  }),
});
async function sharePhoto(dataUrl) {
  try {
    const bin = atob(dataUrl.split(',')[1]), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    const file = new File([arr], 'foto-de-familia.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: data.settings.title });
    else { const a = document.createElement('a'); a.href = dataUrl; a.download = 'foto-de-familia.png'; document.body.appendChild(a); a.click(); a.remove(); }
  } catch (e) { /* cancelado */ }
}

function loadProfileWorld() {
  player.setLook(activeP().look);
  dogState.item = activeP().dogItem || 'none'; dog.setItem(dogState.item);
  applyDecor(scene, world, activeP(), decorStore);
  missions.refresh(); refreshHud();
}
loadProfileWorld();

function pickPlayer(i, announce = true) {
  if (i === data.active) return;
  data.active = i; ensureLook(data.profiles[i], i); save();
  loadProfileWorld(); if (announce) { sfx.fanfare(); showMsg('👋 ¡Ahora juega ' + profileName(data.active) + '!'); }
  missions.autoOffer();
}
tap($('btnSwitch'), async () => {
  if (isFrozen()) return;
  modalN++; $('buttons').style.display = 'none';
  const i = await openPlayers(data);
  modalN--; $('buttons').style.display = 'flex';
  if (i !== null) pickPlayer(i);
});
tap($('btnLook'), () => {
  if (isFrozen()) return;
  modalN++; $('buttons').style.display = 'none'; sfx.pop();
  openCustomizer(activeP(), dogState, {
    onChange: () => { player.setLook(activeP().look); dog.setItem(dogState.item); },
    onClose: () => { modalN--; $('buttons').style.display = 'flex'; },
  });
});
tap($('btnView'), () => {
  if (isFrozen()) return;
  sfx.pop(); showMsg(cam.nextView(), 1400);
});
tap($('btnPause'), () => {
  if (isFrozen()) return;
  modalN++; sfx.pop();
  openPause({
    data, profile: activeP, onClose: () => { modalN--; },
    onNames: applyNames, onMute: syncMute, onPlayer: (i) => pickPlayer(i),
    diploma: () => showDiploma(profileName(data.active), activeP(), MUNDO), world: MUNDO,
    onReset: () => { loadProfileWorld(); showMsg('🔄 Progreso reiniciado'); missions.autoOffer(); },
  });
});

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 200));
resize();

// ---- Carteles 📷 con fotos reales de los lugares de este mundo
const photoFloat = addPhotoSpots(scene, world, MUNDO, { profile: activeP, lock });

// ---- Cosas con las que se puede interactuar (✋)
// ---- Sentarse en bancas y pufs (✋); saltar o ✋ de nuevo para levantarse
const seatItems = SEATS.map((s, i) => ({ id: 'seat' + i, x: s.x, z: s.z, r: 1.6, label: 'Sentarse', run: () => { seat = s; player.vy = 0; player.pos.set(s.x, s.y, s.z); sfx.pop(); giveSticker(activeP(), 'sentada'); showMsg('🪑 ¡Qué cómodo! Toca ✋ o salta para levantarte', 2800); } }));
let seat = null;
const standItem = { id: 'stand', x: 0, z: 0, r: 999, label: 'Levantarse', run: () => standUp() };
function standUp() { if (!seat) return; player.pos.set(seat.ex, 0, seat.ez); player.facing = seat.facing; player.onGround = true; seat = null; sfx.pop(); }
function nearestInteractable() {
  const p = player.pos; let best = null, bd = 1e9;
  const consider = (it) => { const d = Math.hypot(p.x - it.x, p.z - it.z); if (d < it.r && d < bd) { bd = d; best = it; } };
  if (world.riding) return world.rideExit;
  if (seat) return standItem;
  const mi = missions.interactables();
  if (missions.boating) { mi.forEach(consider); return best; }
  for (const it of world.interact) consider(it);
  for (const it of seatItems) consider(it);
  npcs.forEach((n) => consider({ id: n.kind, x: n.pos.x, z: n.pos.z, r: 2.6, label: N()[n.kind] }));
  mi.forEach(consider);
  if (!best && vida) vida.items().forEach(consider); // las misiones y las personas van primero
  return best;
}
function labelOf(it) {
  if (it.label && it.run) return it.label;
  if (it.id === 'radio') return isMusicPlaying() ? 'Apagar la radio' : 'Encender la radio';
  if (it.id === 'shop') return 'Puesto de raspas';
  return 'Hablar con ' + it.label;
}
async function act(it) {
  if (!it) { sfx.pop(); return; }
  if (it.run) { if (it.modal) await lock(it.run); else await it.run(); return; }
  if (it.id === 'radio') { const on = toggleMusic(MUSIC); showMsg(on ? (SPEC ? SPEC.musicMsg : DENVER ? '🪕 ¡Bluegrass de Colorado!' : ITALIA ? '🪕 ¡Tarantela italiana!' : GUAYANA ? '🪗 ¡Joropo venezolano!' : SANTIAGO ? '🥁 ¡Cueca chilena!' : '🎶 ¡Música de la fiesta!') : '🔇 Radio apagada'); }
  else if (it.id === 'shop') {
    modalN++; sfx.ding();
    openShop({ profile: activeP, onClose: () => { modalN--; refreshHud(); }, onBought: () => { refreshHud(); applyDecor(scene, world, activeP(), decorStore); } });
  } else if (SAY[it.id]) {
    sfx.pop();
    const pending = missions.talk(it.id);
    if (pending) { await pending; return; }
    await lock(() => openDialog(N()[it.id], SAY[it.id](profileName(data.active)), { autoRead: activeP().level === 'A', color: NPC_LOOKS[it.id].label }));
  }
}

// ---- Avisos de zona y música de la plaza
const zoneOrder = world.zones;
let curZone = null, wasInPorch = false, lastParty = -1e9, zoneAt0 = 0;
function zoneAt(p) { return zoneOrder.find((z) => p.x > z.rect[0] && p.x < z.rect[2] && p.z > z.rect[1] && p.z < z.rect[3]) || null; }

// ---- Pantalla de inicio
async function begin() {
  unlockAudio();
  if (!data.settings.setupDone) { await openNames(data, { firstRun: true }); applyNames(); }
  started = true; zoneAt0 = performance.now();
  const l = $('mline'); l.style.display = l.textContent ? 'block' : 'none';
  missions.autoOffer();
}
showStart(data, { world: MUNDO, onPlay: begin, onPlayers: async () => { const i = await openPlayers(data); if (i !== null) { data.active = i; ensureLook(data.profiles[i], i); save(); loadProfileWorld(); } return i; }, onNames: async () => { await openNames(data); applyNames(); } });

let last = performance.now(), sniffMsgAt = 0;
function frame() {
  const now = performance.now();
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;

  if (isDialogOpen() && input.actionPressed) advanceDialog();
  const frozen = isFrozen();
  if (!started) cam.yaw += dt * 0.12;
  if (missions.boating) { if (!frozen) missions.drive(dt, input, cam.yaw); }
  else if (world.riding) {
    player.facing = world.riding.facing; player.model.position.copy(player.pos); player.model.rotation.y = player.facing;
    if (world.riding.pose) player.anim(dt, 0, false, world.riding.pose); else player.anim(dt, 0, true);
  } else if (seat) {
    if (Math.hypot(player.pos.x - seat.x, player.pos.z - seat.z) > 0.8) seat = null;      // algo la movió (misión, portal…): se levanta
    else if (input.jumpPressed && !frozen) standUp();
    if (seat) { player.pos.set(seat.x, seat.y, seat.z); player.facing = seat.facing; player.model.position.copy(player.pos); player.model.rotation.y = seat.facing; player.anim(dt, 0, false, 'sit'); }
  } else {
    const live = frozen ? Object.assign({}, input, { moveX: 0, moveY: 0, keyX: 0, keyY: 0, jumpPressed: false }) : input;
    player.update(dt, live, cam.yaw);
  }
  cam.update(dt, player.pos, input);
  world.update(dt, player.pos);
  ambiente(dt);
  if (paisaje) paisaje(dt, camera.position);
  if (vida) vida.update(dt);
  photoFloat(now / 1000);

  dog.update(dt, player, world.hidden);
  npcs.forEach((n) => { n.update(dt, player); n.label.position.y = (n.baseY || 0) + 3.2 * n.look.height * 0.95; n.label.visible = Math.hypot(player.pos.x - n.pos.x, player.pos.z - n.pos.z) < 9; });
  missions.update(dt, now);

  world.sun.position.set(player.pos.x + 14, 24, player.pos.z + 10);
  world.sun.target.position.copy(player.pos);

  // --- ✋ y 🐶
  const it = frozen ? null : nearestInteractable();
  hintEl.style.display = it ? 'block' : 'none';
  if (it) hintEl.textContent = '✋ ' + labelOf(it);
  if (!frozen && input.actionPressed) act(it);
  if (!frozen && input.petPressed && !missions.boating) {
    const d = Math.hypot(player.pos.x - dog.pos.x, player.pos.z - dog.pos.z);
    if (d < 3.6) { dog.pet(); sfx.bark(); showMsg('🐶 ' + N().dog + ' mueve la cola'); }
    else if (dog.follow) { sfx.bark(); showMsg('🐶 ¡Ven, ' + N().dog + '!'); }
    else { sfx.bark(); showMsg('🐶 ¡Se oye ladrar a lo lejos! Sigue las huellas.'); }
  }

  // --- flecha de olfato
  const tgt = dog.sniffTarget;
  arrow.visible = !!tgt && !frozen;
  if (tgt) {
    arrow.position.set(dog.pos.x, 2.3 + Math.sin(now / 200) * 0.12, dog.pos.z);
    arrow.rotation.y = Math.atan2(tgt.x - dog.pos.x, tgt.z - dog.pos.z);
    if (now - sniffMsgAt > 15000) { sniffMsgAt = now; showMsg('🐶 ¡' + N().dog + ' huele algo escondido!'); }
  }

  // --- zona actual y música
  if (started) {
    const z = zoneAt(player.pos);
    if (z !== curZone) {
      curZone = z;
      if (z && now - zoneAt0 > 1500) showMsg(z.icon + ' ' + z.name, 2200);
      if (z) giveSticker(activeP(), 'z_' + z.id);
      if (z && /plaza$/.test(z.id) && now - lastParty > 90000 && !isMusicPlaying()) { lastParty = now; startMusic(2, MUSIC); }
    }
    const p = world.porch, inPorch = player.pos.x > p.minX && player.pos.x < p.maxX && player.pos.z > p.minZ && player.pos.z < p.maxZ;
    if (inPorch && !wasInPorch && now - lastParty > 60000 && !isMusicPlaying()) { lastParty = now; startMusic(2); showMsg('🎶 ¡Llegó la fiesta!'); }
    wasInPorch = inPorch;
  }
  world.radioNote.visible = isMusicPlaying();
  world.radioNote.position.y = 1.8 + Math.sin(now / 200) * 0.25; world.radioNote.rotation.y += dt * 3;

  drawMinimap(dt, player, dog, missions.marks());
  input.jumpPressed = input.actionPressed = input.petPressed = false;
  renderer.render(scene, camera);
  if (wantShot) { const r = wantShot; wantShot = null; r(canvas.toDataURL('image/png')); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Para depurar desde la consola del navegador.
window.__game = { player, cam, input, scene, world, dog, npcs, data, renderer, missions, vida };

// App instalable y sin conexión (solo con http/https).
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
