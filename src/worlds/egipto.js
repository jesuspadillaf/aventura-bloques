// Egipto, mundo propio: dunas, camello, excavación, jarrón roto, espejos en la pirámide y jeroglíficos.
import * as THREE from '../../lib/three.module.js';
import { block } from '../characters/voxel.js';
import { stripes, star } from './define.js';
import { brushGame, jigsawGame, mirrorGame, pairsGame } from './juegos.js';

// Dunas: [x, z, radio, altura]. El suelo sube en escalones bajitos que se pueden caminar.
const DUNES = [[-20, 16, 9, 1.8], [-36, -5, 11, 2.4], [10, -16, 9, 2], [-40, 38, 11, 2], [44, 30, 10, 2.2], [-12, 48, 8, 1.4]];
function heightAt(x, z) {
  const cx = Math.floor(x / 2) * 2 + 1, cz = Math.floor(z / 2) * 2 + 1;
  let h = 0;
  for (const [dx, dz, r, m] of DUNES) { const d = Math.hypot(cx - dx, cz - dz) / r; if (d < 1) h = Math.max(h, m * (1 - d * d)); }
  return Math.round(h * 5) / 5;
}

const FLAGS = [[-10, 24], [-20, 16], [-36, -5], [-42, 16]];
const DIG = [[6, 38, '🏺', 'una vasija'], [13, 44, '🐈', 'un gato de piedra'], [16, 36, '👑', 'una corona antigua']];
const POTTERY = [-2, -36], DOOR = [-30, -23.5], SCRIBE = [38, -24], CAMEL = [8, 25];

const ZONES = [
  ['a', 'Pirámides de Giza', '🔺', '#c8952f', [-42, -48, -10, -20]], ['b', 'La Esfinge', '🦁', '#b98a3c', [-9, -32, 5, -14]],
  ['c', 'El río Nilo', '⛵', '#2bb8e8', [20, -56, 34, 56]], ['d', 'El Templo', '🏛️', '#d9b05a', [36, -36, 54, -12]],
  ['e', 'Museo Egipcio', '👑', '#2d6bd6', [-6, -52, 14, -33]], ['plaza', 'Campamento', '🐫', '#ff4fa3', [-8, 22, 12, 36]],
].map(([id, name, icon, color, rect]) => ({ id: 'egipto_' + id, name, icon, color, rect }));

function build(k) {
  // dunas
  for (let x = -60; x < 60; x += 2) for (let z = -60; z < 60; z += 2) { const h = heightAt(x + 1, z + 1); if (h) k.box(2, h, 2, ((x + z) / 2) & 1 ? 0xf2d490 : 0xecca82, x + 1, h / 2, z + 1, { cast: false }); }
  // pirámides (la grande tiene puerta)
  k.pyramid(-30, -33, 18, 14, 0xd9b05a, 0xcfa44e, 14); k.pyramid(-15, -42, 11, 9, 0xd9b05a, 0xcfa44e, 9); k.pyramid(-41, -43, 9, 7, 0xd9b05a, 0xcfa44e, 7);
  k.box(3.2, 3.6, 0.6, 0x3d2b1f, -30, 1.8, -24.6); k.box(4.4, 0.6, 1, 0x8a5a2b, -30, 3.9, -24.6); for (const dx of [-2.6, 2.6]) { k.box(0.3, 2, 0.3, 0x6b4a2a, -30 + dx, 1, -23.6); k.glow(0.5, 0.6, 0.5, 0xffb300, -30 + dx, 2.3, -23.6); }
  // Esfinge
  { const x = -2, z = -24, c = 0xd2a654; k.box(6, 3, 11, c, x, 1.5, z - 1); k.solid(x, z - 1, 6, 11, 99); for (const dx of [-2, 2]) { k.box(1.6, 1.2, 5, c, x + dx, 0.6, z + 6); k.solid(x + dx, z + 6, 1.6, 5, 99); }
    k.box(3.4, 3.4, 3, c, x, 4.6, z + 3); k.box(4.6, 3.2, 2, 0xc8952f, x, 5, z + 2.4); k.box(5.2, 0.6, 2.2, 0x2d6bd6, x, 6.2, z + 2.4); for (const dx of [-0.8, 0.8]) k.box(0.6, 0.35, 0.1, 0x3d2b1f, x + dx, 5.1, z + 4.55); k.box(1.4, 0.3, 0.1, 0x9a6a3a, x, 3.8, z + 4.55); }
  // el Nilo, de norte a sur, con sus orillas verdes, un puente y una faluca
  k.water(22, -60, 32, 60);
  for (const x of [20.5, 33.5]) { k.paving(x - 1.5, -60, x + 1.5, 60, 0x6bbf4a, 0.08); for (let z = -52; z <= 52; z += 13) if (Math.abs(z) > 5) k.palm(x, z + (x > 30 ? 6 : 0), 6); }
  k.paving(19, -2, 35, 3, 0x9a6a3a, 0.12); for (let x = 22; x <= 32; x += 2.5) for (const z of [-2.3, 3.3]) k.box(0.25, 1.1, 0.25, 0x7a4a2a, x, 0.6, z);
  { const boat = [[2.2, 0.8, 5, 0x8a5a2b, 0.5], [0.2, 7, 0.2, 0x6b4a2a, 4.2], [0.08, 4, 2.8, 0xfff8ea, 4.6]].map(([w, h, d, c, y]) => k.mesh(w, h, d, c, 27, y, 0));
    k.anim((dt, t) => { const z = 26 + Math.sin(t * 0.2) * 20; boat[0].position.z = z; boat[1].position.z = z; boat[2].position.z = z + 1.3; }); }
  // oasis
  k.water(-52, 6, -46, 22); for (const [x, z] of [[-52, 4], [-47, 3], [-44, 24], [-50, 25], [-55, 15]]) k.palm(x, z, 6); k.animal('camel', -48, 28, 2.4);
  // templo al otro lado del río
  k.house(50, -24, 4, 16, 14, 0xe0bd72); for (let i = 0; i < 5; i++) { const z = -32 + i * 4; k.drum(45, 0, z, 0.8, 6, 0xe8cc8a); k.box(2.2, 0.8, 2.2, 0x2e9d8a, 45, 6.4, z); k.solid(45, z, 1.8, 1.8, 99); } k.box(3, 1, 20, 0xc8952f, 45, 7.3, -24);
  for (const z of [-35, -13]) { k.box(1.6, 12, 1.6, 0xdab35f, 39, 6, z); k.box(1.1, 0.8, 1.1, 0xffc928, 39, 12.4, z); k.box(0.6, 0.6, 0.6, 0xffc928, 39, 13.1, z); k.solid(39, z, 2, 2, 99); }
  // museo
  k.house(4, -47, 18, 6, 7, 0xd98a6a, 0xf2e2c0); for (const dx of [-6, -3, 3, 6]) k.box(1, 6, 1, 0xf2e2c0, 4 + dx, 3, -43.7); k.box(3, 4, 0.2, 0x3d2b1f, 4, 2, -43.9);
  k.box(1.8, 1, 1.2, 0x8a5a2b, POTTERY[0], 0.5, POTTERY[1] - 1.4); k.solid(POTTERY[0], POTTERY[1] - 1.4, 1.8, 1.2, 1); k.box(0.7, 0.9, 0.7, 0xd9772e, POTTERY[0], 1.45, POTTERY[1] - 1.4);
  // mesa del escriba
  k.box(2.4, 1, 1.2, 0x8a5a2b, SCRIBE[0], 0.5, SCRIBE[1] - 1.6); k.solid(SCRIBE[0], SCRIBE[1] - 1.6, 2.4, 1.2, 1); k.box(1.4, 0.08, 0.9, 0xf6e2b0, SCRIBE[0], 1.05, SCRIBE[1] - 1.6);
  k.person(SCRIBE[0] + 2.4, SCRIBE[1] - 1.6, 0, { shirt: 0xffffff, bottom: 0xffffff, hair: 0x111111, hairStyle: 'mono' });
  // zona de excavación: cuerdas y carpa
  for (const x of [3, 19]) for (const z of [33, 47]) k.box(0.3, 1.2, 0.3, 0x7a4a2a, x, 0.6, z);
  for (const z of [33, 47]) k.box(16, 0.08, 0.08, 0xde2910, 11, 1.1, z); for (const x of [3, 19]) k.box(0.08, 0.08, 14, 0xde2910, x, 1.1, 40);
  // campamento
  for (const x of [-7, 11]) { k.box(3.4, 0.3, 3.4, 0xc0392b, x, 2.8, 34); k.box(2.2, 0.6, 2.2, 0xfff0c8, x, 3.2, 34); for (const [dx, dz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) k.box(0.2, 2.8, 0.2, 0x7a4a2a, x + dx, 1.4, 34 + dz); }
  k.board('Campamento', 'Aquí empieza la aventura', -13, 28, 0);
  k.board('Pirámides de Giza', 'Unos 4.500 años', -19, -21, 0); k.board('El río Nilo', 'El más largo de África', 16, -8, -Math.PI / 2);
  k.info('egipto_esfinge', -2, -14.5, 'Saludar a la Esfinge 🦁', '🦁 Cuerpo de león y cara de persona. ¡Fue tallada en roca!', null);
  k.info('egipto_nilo', 19, 8, 'Mirar el Nilo ⛵', '⛵ El Nilo corre hacia el norte hasta el mar Mediterráneo.', null);
}

/** Cosas vivas del mundo: el camello que se monta, las banderas y los montones de arena. */
function objects(api) {
  const { scene, player, ground } = api;
  const camel = new THREE.Group(); scene.add(camel);
  const add = (w, h, d, c, x, y, z) => camel.add(block(w, h, d, c, x, y, z, false));
  [[-0.35, 0.8], [0.35, 0.8], [-0.35, -0.8], [0.35, -0.8]].forEach(([x, z]) => add(0.3, 1.3, 0.3, 0xb98748, x, 0.65, z));
  add(1.1, 0.9, 2.3, 0xd2a260, 0, 1.7, 0); add(1.15, 0.18, 1, 0xc0392b, 0, 2.2, 0); add(0.45, 1.3, 0.45, 0xd2a260, 0, 2.3, 1.35); add(0.6, 0.55, 1, 0xd2a260, 0, 3.05, 1.6); add(0.1, 0.1, 0.05, 0x111111, -0.18, 3.15, 2.12); add(0.1, 0.1, 0.05, 0x111111, 0.18, 3.15, 2.12);
  let riding = false, parked = CAMEL.slice();
  const place = () => { camel.position.set(parked[0], ground(parked[0], parked[1]), parked[1]); camel.rotation.y = -0.8; };
  place();
  function mount() { riding = true; player.speedMul = 1.8; player.lift = 1.55; player.pose = 'sit'; api.sfx.fanfare(); api.showMsg('🐫 ¡Arre! El camello corre más que tú', 2600); }
  function dismount() {
    if (!riding) return;
    riding = false; player.speedMul = 1; player.lift = 0; player.pose = undefined;
    parked = [player.pos.x + Math.cos(player.facing) * 1.6, player.pos.z - Math.sin(player.facing) * 1.6]; place();
  }
  const flags = FLAGS.map(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, ground(x, z), z);
    g.add(block(0.2, 3, 0.2, 0x7a4a2a, 0, 1.5, 0)); g.add(block(1.2, 0.8, 0.1, [0xde2910, 0x2d6bd6, 0x2e9d5b, 0xffc928][i], 0.65, 2.6, 0, false));
    g.visible = false; scene.add(g); return g;
  });
  const mounds = DIG.map(([x, z]) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(block(1.8, 0.35, 1.8, 0xd9b36a, 0, 0.18, 0)); g.add(block(1.1, 0.35, 1.1, 0xc9a45a, 0, 0.5, 0)); g.visible = false; scene.add(g); return g;
  });
  return {
    camel: { get riding() { return riding; } },
    refresh(n, pr) {
      dismount(); parked = CAMEL.slice(); place();
      flags.forEach((f, i) => { f.visible = n === 1 && !!pr && i >= (pr.n || 0); });
      mounds.forEach((m, i) => { m.visible = n === 2 && !!pr && !(pr.got || []).includes(i); });
    },
    items() {
      if (riding) return [{ id: 'bajar', x: player.pos.x, z: player.pos.z + 2.4, r: 99, label: 'Bajar del camello 🐫', run: () => dismount() }];
      return [{ id: 'camello', x: camel.position.x, z: camel.position.z, r: 3.2, label: 'Subir al camello 🐫', run: mount }];
    },
    update(dt, t, n, pr) {
      if (riding) { camel.position.set(player.pos.x, player.pos.y, player.pos.z); camel.rotation.y = player.facing; camel.position.y += player.speed01 > 0.15 ? Math.abs(Math.sin(t * 9)) * 0.12 : 0; }
      flags.forEach((f, i) => { f.visible = n === 1 && i >= (pr.n || 0); });
      mounds.forEach((m, i) => { m.visible = n === 2 && !(pr.got || []).includes(i); });
    },
    party(on) { if (on) dismount(); },
  };
}

let warned = 0;
const missions = [
  { title: 'La caravana', icon: '🐫', how: 'Cruza las dunas en camello', giver: 'mom',
    offer: ['¡Hola, {me}! Te damos la bienvenida a Egipto, en África.', 'Aquí se cruza el desierto en camello. ¡Súbete y pasa por las 4 banderas hasta el oasis!'],
    line: (pr, api) => `🐫 Banderas en camello: ${pr.n || 0} de 4`,
    targets: (pr) => [FLAGS[Math.min(pr.n || 0, 3)]],
    watch(pr, api) {
      const n = pr.n || 0, f = FLAGS[n]; if (!f || Math.hypot(api.player.pos.x - f[0], api.player.pos.z - f[1]) > 3.2) return;
      if (!api.player.lift) { if (Date.now() - warned > 4000) { warned = Date.now(); api.showMsg('🐫 Las banderas se pasan montada en el camello', 2800); } return; }
      pr.n = n + 1; api.save(); api.sfx.ding(); api.showMsg(`🚩 ¡Bandera ${pr.n} de 4!`, 2000); api.changed();
    },
    ready: (pr) => (pr.n || 0) >= 4, arrive: ['¡Llegaste al oasis! Es un lugar del desierto donde hay agua.'], quiz: 'x', text: 'Cruzaste el desierto en camello.' },
  { title: 'La excavación', icon: '🖌️', how: 'Desentierra 3 tesoros', giver: 'dad',
    offer: ['¡{me}! Los arqueólogos buscan cosas antiguas con mucho cuidado.', 'Ve a la zona de las cuerdas rojas y cepilla los 3 montones de arena.'],
    line: (pr) => `🖌️ Tesoros desenterrados: ${(pr.got || []).length} de 3`,
    targets: (pr) => DIG.filter((d, i) => !(pr.got || []).includes(i)).map((d) => [d[0], d[1]]),
    items: (pr, api) => DIG.map(([x, z, icon, name], i) => ({ id: 'dig' + i, x, z, label: 'Excavar 🖌️', skip: (pr.got || []).includes(i), run: async () => {
      let ok = false; await api.lock(async () => { ok = await brushGame(api.p, icon, name); });
      if (ok) { pr.got = (pr.got || []).concat(i); api.save(); }
    } })).filter((it) => !it.skip),
    ready: (pr) => (pr.got || []).length >= 3, arrive: ['¡Qué tesoros! Irán al museo para que todos los vean.'], quiz: 'a', text: 'Desenterraste 3 tesoros como una arqueóloga.' },
  { title: 'El jarrón roto', icon: '🏺', how: 'Arma el jarrón en el museo', giver: 'sister',
    offer: ['¡{me}! En el museo hay un jarrón antiguo roto en pedazos.', '¿Me ayudas a armarlo?'],
    line: '🏺 Ve a la mesa del Museo Egipcio', targets: () => [POTTERY],
    items: (pr, api) => [{ id: 'jarron', x: POTTERY[0], z: POTTERY[1], label: 'Armar el jarrón 🏺', run: async () => { let ok = false; await api.lock(async () => { ok = await jigsawGame(api.p); }); if (ok) { pr.ok = true; api.save(); } } }],
    ready: (pr) => !!pr.ok, quiz: 'b', text: 'Armaste el jarrón del museo.' },
  { title: 'El camino de la luz', icon: '💡', how: 'Ilumina el tesoro de la pirámide', giver: 'mom',
    offer: ['¡{me}! Dentro de la pirámide grande está oscuro.', 'Con espejos podemos llevar la luz del sol hasta el cofre. ¡Ve a la puerta!'],
    line: '💡 Ve a la puerta de la pirámide grande', targets: () => [DOOR],
    items: (pr, api) => [{ id: 'puerta', x: DOOR[0], z: DOOR[1], label: 'Entrar a la pirámide 🔺', run: async () => { let ok = false; await api.lock(async () => { ok = await mirrorGame(api.p); }); if (ok) { pr.ok = true; api.save(); } } }],
    ready: (pr) => !!pr.ok, arrive: ['¡Brilló el cofre! Las pirámides eran las tumbas de los faraones.'], quiz: 'd', text: 'Iluminaste la cámara secreta de la pirámide.' },
  { title: 'El escriba', icon: '📜', how: 'Lee jeroglíficos en el templo', giver: 'dad',
    offer: ['¡{me}! Los escribas escribían con dibujos llamados jeroglíficos.', 'Cruza el puente del Nilo y ve a la mesa del escriba, en el templo.'],
    line: '📜 Cruza el Nilo y ve al escriba del templo', targets: () => [SCRIBE],
    items: (pr, api) => [{ id: 'escriba', x: SCRIBE[0], z: SCRIBE[1], label: 'Jugar con el escriba 📜', run: async () => { let ok = false; await api.lock(async () => { ok = await pairsGame(api.p); }); if (ok) { pr.ok = true; api.save(); } } }],
    ready: (pr) => !!pr.ok, quiz: 'c', text: 'Aprendiste signos como los escribas.' },
  { title: 'La noche del desierto', icon: '🌙', how: 'Celebra junto al oasis', giver: 'sister',
    offer: ['¡{me}! Lo lograste todo. ¡Hagamos una fiesta junto al oasis!'],
    line: '🎉 Ve a la fiesta junto al oasis', targets: () => [[-38, 14]], ready: () => false, party: '¡Fiesta bajo las estrellas!', text: 'Celebraste en Egipto con la familia y {dog}.' },
];

export default {
  id: 'egipto', own: true, name: 'Egipto', icon: '🐫', country: 'Egipto', continent: 'África', lat: 30.0, lon: 31.2,
  music: 'oud', musicMsg: '🪘 ¡Música del Nilo!', sky: 0x9fd8ff, fog: 0xf7ead0, ground: [0xf0d28a, 0xe9c97e], outside: 0xe5c374, accent: 0xc8952f, flowers: false,
  flagPaint: (g, w, h) => { stripes('h', [['#ce1126'], ['#ffffff'], ['#000000']])(g, w, h); star(g, w / 2, h / 2, 28, '#c09300', 8); },
  trees: 12, tree: (k, x, z, n) => { if (!k.heightAt(x, z) && (x < 18 || x > 36) && z > -10 && z < 20) k.cactus(x, z); },
  zones: ZONES, spots: {}, spawn: { x: 0, z: 29 }, radio: { x: -6, z: 27 }, home: { mom: [-3, 25], dad: [3, 25], sister: [1, 33] }, party: [-38, 14],
  heightAt, build, objects, missions,
  say: { mom: ['¡Hola, {me}! Casi todo Egipto es desierto: la gente vive cerca del Nilo.'], dad: ['¡Hola, {me}! El camello aguanta muchos días de viaje.'], sister: ['¡Hola, {me}! Los gatos eran muy queridos en el antiguo Egipto.'] },
  quiz: {
    a: [['¿Qué forma tienen las pirámides?', 'What shape are the pyramids?', ['De triángulo', 'Triangle'], ['De círculo', 'Circle'], ['De estrella', 'Star'], 'Sus caras son triángulos.', 'Their faces are triangles.'],
      ['Una pirámide de base cuadrada, ¿cuántas caras triangulares tiene?', 'A square pyramid has how many triangular faces?', ['4', '4'], ['3', '3'], ['6', '6'], 'Cuatro triángulos y una base cuadrada.', 'Four triangles and a square base.']],
    b: [['¿Qué cuerpo tiene la Esfinge?', 'What body does the Sphinx have?', ['De león', 'A lion’s'], ['De pez', 'A fish’s'], ['De caballo', 'A horse’s'], 'Cuerpo de león y cara de persona.', 'A lion body and a human face.'],
      ['¿Quiénes gobernaban el antiguo Egipto?', 'Who ruled ancient Egypt?', ['Los faraones', 'Pharaohs'], ['Los vikingos', 'Vikings'], ['Los samuráis', 'Samurai'], 'Los faraones.', 'The pharaohs.']],
    c: [['¿Cómo se llama el gran río de Egipto?', 'What is Egypt’s great river called?', ['Nilo', 'Nile'], ['Sena', 'Seine'], ['Orinoco', 'Orinoco'], '¡El Nilo!', 'The Nile!'],
      ['¿Hacia qué mar corre el Nilo?', 'Which sea does the Nile flow into?', ['El Mediterráneo', 'The Mediterranean'], ['El Caribe', 'The Caribbean'], ['El Báltico', 'The Baltic'], 'Corre hacia el norte hasta el Mediterráneo.', 'It flows north to the Mediterranean.']],
    x: [['¿Qué animal del desierto tiene joroba?', 'Which desert animal has a hump?', ['El camello', 'The camel'], ['El delfín', 'The dolphin'], ['El oso polar', 'The polar bear'], '¡El camello!', 'The camel!'],
      ['¿Qué guarda el camello en su joroba?', 'What does a camel store in its hump?', ['Grasa', 'Fat'], ['Agua', 'Water'], ['Arena', 'Sand'], 'Grasa, que le da energía; no es un tanque de agua.', 'Fat for energy; it is not a water tank.']],
    d: [['¿Cómo se llama la escritura de dibujos egipcia?', 'What is Egyptian picture writing called?', ['Jeroglíficos', 'Hieroglyphs'], ['Grafiti', 'Graffiti'], ['Braille', 'Braille'], 'Jeroglíficos.', 'Hieroglyphs.'],
      ['¿Qué piedra ayudó a descifrar los jeroglíficos?', 'Which stone helped decode hieroglyphs?', ['La piedra de Rosetta', 'The Rosetta Stone'], ['La piedra lunar', 'The moonstone'], ['El diamante azul', 'The blue diamond'], 'Tenía el mismo texto en tres escrituras.', 'It had the same text in three scripts.']],
    e: [['¿En qué continente está Egipto?', 'Which continent is Egypt on?', ['África', 'Africa'], ['Europa', 'Europe'], ['América', 'America'], 'Egipto está en el noreste de África.', 'Egypt is in northeast Africa.'],
      ['¿Cuál es la capital de Egipto?', 'What is the capital of Egypt?', ['El Cairo', 'Cairo'], ['Roma', 'Rome'], ['Lima', 'Lima'], 'El Cairo, junto a las pirámides.', 'Cairo, next to the pyramids.']],
  },
};
