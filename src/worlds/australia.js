// Australia: Ópera de Sídney, Puente de la Bahía, bumerán, canguros y koalas, y Uluru.
import { define, star } from './define.js';
import { propio, spot, gather, fiesta } from './comun.js';
import { findGame, throwGame, recipeGame } from './juegos.js';

const base = {
  id: 'australia', name: 'Australia', icon: '🦘', country: 'Australia', continent: 'Oceanía', lat: -33.9, lon: 151.2,
  music: 'outback', musicMsg: '🦘 ¡Ritmo australiano!', sky: 0x86d0ff, ground: [0x8fce5a, 0x85c352], outside: 0x2aa9d8, accent: 0x00843d, plaza: 0xf2e0c0,
  flagPaint: (g, w, h) => { g.fillStyle = '#012169'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 20; g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 100); g.moveTo(150, 0); g.lineTo(0, 100); g.moveTo(75, 0); g.lineTo(75, 100); g.moveTo(0, 50); g.lineTo(150, 50); g.stroke(); g.strokeStyle = '#c8102e'; g.lineWidth = 10; g.beginPath(); g.moveTo(75, 0); g.lineTo(75, 100); g.moveTo(0, 50); g.lineTo(150, 50); g.stroke(); star(g, 75, 152, 24, '#fff', 7); [[228, 34, 13], [198, 90, 13], [262, 78, 13], [228, 164, 16], [246, 110, 8]].forEach(([x, y, r]) => star(g, x, y, r, '#fff', 7)); },
  welcome: "G'DAY · BIENVENIDOS", welcomeSub: 'Australia: un país que es casi un continente',
  tree: (k, x, z, n) => (n % 3 === 0 ? k.palm(x, z, 6) : k.tree(x, z, n % 3 === 1 ? 0x7fae6a : 0x9fc07a, 0.9)),
  places: [
    { name: 'Ópera de Sídney', sub: 'Techos como velas', icon: '🎭', color: '#f4f4f4', build(k, x, z) {
      k.water(x - 16, z - 16, x + 16, z - 9); k.house(x, z - 2, 24, 1.4, 12, 0xd9b99a);
      for (const [dx, s] of [[-7, 1], [-2, 1.35], [4, 1.1], [8.5, 0.75]]) for (let i = 0; i < 6; i++) { const w = 6 * s * (1 - i / 7); k.box(w, 1.1 * s, 5 * s * (1 - i / 8), i % 2 ? 0xffffff : 0xf1f3f6, x + dx - i * 0.35 * s, 1.4 + i * 1.1 * s + 0.55 * s, z - 2 - i * 0.3); }
      for (let i = 0; i < 9; i++) k.box(1.6, 0.9, 0.1, 0x3a5a8c, x - 9 + i * 2.25, 0.8, z + 4.05);
    } },
    { name: 'Puente de la Bahía', sub: 'Harbour Bridge', icon: '🌉', color: '#5a6470', build(k, x, z) {
      k.water(x - 17, z - 10, x + 17, z - 1); const c = 0x6a7482; for (const dx of [-13, 13]) { k.house(x + dx, z - 5.5, 3, 9, 5, 0xc9b79a); }
      k.box(30, 0.6, 3, 0x55585e, x, 5, z - 5.5); for (let i = 0; i <= 20; i++) { const u = i / 20, px = x - 12 + u * 24, y = 2 + Math.sin(u * Math.PI) * 11; k.box(1.5, 0.8, 0.8, c, px, y, z - 5.5); if (i % 2 === 0) k.box(0.2, Math.max(0.2, Math.abs(y - 5)), 0.2, c, px, (y + 5) / 2, z - 5.5); }
      k.paving(x - 17, z - 1, x + 17, z + 6, 0xffe3a3, 0.07); for (const dx of [-12, -4, 9]) { k.box(0.15, 2.4, 0.15, 0xffffff, x + dx, 1.2, z + 3); k.box(2.6, 0.2, 2.6, 0xffc928, x + dx, 2.5, z + 3); }
    } },
    { name: 'Campo de Bumerán', sub: '¡Vuelve a tu mano!', icon: '🪃', color: '#d98a4a', build(k, x, z) {
      k.paving(x - 12, z - 12, x + 8, z + 12, 0xd9925a, 0.066); k.house(x - 9, z, 3, 3, 6, 0xc47a44, 0x8a4a2a); for (const [dx, dz] of [[-10, -10], [-10, 10], [6, -10]]) k.tree(x + dx, z + dz, 0x9fc07a, 0.8);
      const b = [k.mesh(2, 0.18, 0.45, 0x8a4a2a, x, 3, z), k.mesh(0.45, 0.18, 2, 0x8a4a2a, x, 3, z)];
      k.anim((dt, t) => { const px = x - 2 + Math.cos(t * 1.2) * 6, pz = z + Math.sin(t * 1.2) * 8; b.forEach((m, i) => { m.position.set(px + (i ? -0.8 : 0), 3.6 + Math.sin(t * 2) * 0.6, pz + (i ? 0.8 : 0)); m.rotation.y = 0; }); });
      k.person(x - 4, z, Math.PI / 2, { shirt: 0x00843d, bottom: 0xffcd00, hairStyle: 'corto', accessory: 'sombrero', accColor: 0x8a5a2b });
    } },
    { name: 'Canguros y Koalas', sub: 'Marsupiales con bolsa', icon: '🐨', color: '#7fae6a', build(k, x, z) {
      k.animal('kangaroo', x + 1, z - 6, -1.6); k.animal('kangaroo', x + 6, z, -2); k.animal('kangaroo', x - 1, z + 5, -1.2); for (const [dx, dz] of [[9, -7], [9, 6], [4, 10]]) k.animal('koala', x + dx, z + dz, -1.57);
      k.water(x + 3, z - 12, x + 11, z - 9);
    } },
    { name: 'Uluru', sub: 'La gran roca roja', icon: '🪨', color: '#c0562f', build(k, x, z) {
      k.paving(x - 16, z - 6, x + 16, z + 10, 0xd9824a, 0.066);
      for (const [w, d, y, h] of [[24, 10, 0, 2.6], [21, 9, 2.6, 1.8], [17, 7.6, 4.4, 1.4], [12, 6, 5.8, 1]]) k.box(w, h, d, y % 2 ? 0xb8502a : 0xc25a30, x, y + h / 2, z + 4); k.solid(x, z + 4, 24, 10, 99);
      for (let i = 0; i < 9; i++) k.box(0.4, 3, 0.2, 0xa8431f, x - 10 + i * 2.5, 1.6, z - 1.1);
    } },
  ],
  say: { mom: ['¡Hola, {me}! En Australia se habla inglés. «G’day» es un saludo.'], dad: ['¡Hola, {me}! Cuando aquí es verano, en Texas es invierno.'], sister: ['¡Hola, {me}! La capital de Australia es Canberra, no Sídney.'] },
  missions: [
    { title: 'Velas en el puerto', offer: ['¡G’day, {me}! Te damos la bienvenida a Australia.', 'Mira esos techos blancos: es la Ópera de Sídney.'], line: '🎭 Ve a la Ópera de Sídney', label: 'Mirar la Ópera 🎭', arrive: ['Sus techos parecen velas de barco.'], text: 'Conociste la Ópera de Sídney.', info: '🎭 Se inauguró en 1973.' },
    { title: 'El gran puente', offer: ['¡{me}! Ahora al puente con forma de arco.'], line: '🌉 Ve al Puente de la Bahía', label: 'Mirar el puente 🌉', arrive: ['¡Qué arco! Cruza toda la bahía de Sídney.'], text: 'Viste el Puente de la Bahía.', info: '🌉 Se abrió en 1932.' },
    { title: 'El bumerán', offer: ['¡{me}! Vamos a lanzar un bumerán. ¡Si lo haces bien, regresa!'], line: '🪃 Ve al campo de bumerán', label: 'Lanzar el bumerán 🪃', arrive: ['Lanza cuando la barra pase por lo verde.'], text: 'Lanzaste el bumerán y volvió.', game: { title: '¡Bumerán!', icon: '🪃', actor: '🤾', btn: '¡Lanza!', hit: '🪃 ¡Volvió!', miss: '¡Cayó al suelo! Otra', col: '#c0562f', say: 'Toca cuando la barra pase por lo verde.' } },
    { title: 'Ópalos brillantes', thing: 'el ópalo', icon: '💎', color: 0x4fe0d0, color2: 0xff9ad5, offer: ['¡{me}! ¿Buscas 3 ópalos, piedras de muchos colores?'], line: '💎 Busca los ópalos', arrive: ['¡Brillan! Australia tiene muchísimos ópalos.'], text: 'Encontraste los 3 ópalos.' },
    { title: 'Amigos con bolsa', offer: ['¡{me}! Vamos a ver canguros y koalas.'], line: '🐨 Ve a ver a los canguros y koalas', label: 'Saludar a los animales 🦘', arrive: ['Las mamás canguro llevan a su bebé en una bolsa.'], text: 'Conociste canguros y koalas.', info: '🐨 Los koalas duermen muchas horas al día.' },
    { title: 'La roca roja', offer: ['¡{me}! Terminamos en Uluru, una roca gigante.'], line: '🪨 Ve a Uluru', label: 'Mirar Uluru 🪨', arrive: ['Es un lugar sagrado para el pueblo Anangu y se cuida con respeto.'], text: 'Celebraste en Australia con la familia y {dog}.', info: '🪨 Uluru cambia de color con el sol.', partyLine: '🎉 ¡Ve a la fiesta!', party: '¡Fiesta en el hemisferio sur!' },
  ],
  quiz: {
    a: [['¿A qué se parecen los techos de la Ópera?', 'What do the Opera House roofs look like?', ['A velas de barco', 'Ship sails'], ['A zapatos', 'Shoes'], ['A pizzas', 'Pizzas'], 'Parecen velas blancas.', 'They look like white sails.'],
      ['¿Cuál es la capital de Australia?', 'What is the capital of Australia?', ['Canberra', 'Canberra'], ['Sídney', 'Sydney'], ['Melbourne', 'Melbourne'], 'Canberra es la capital.', 'Canberra is the capital.']],
    b: [['¿Qué forma tiene el puente?', 'What shape is the bridge?', ['De arco', 'An arch'], ['De cuadrado', 'A square'], ['De corazón', 'A heart'], 'Tiene un gran arco de acero.', 'It has a big steel arch.'],
      ['Se abrió en 1932. ¿Cuántos años cumplirá en 2032?', 'It opened in 1932. How old will it be in 2032?', ['100', '100'], ['50', '50'], ['200', '200'], '2032 − 1932 = 100.', '2032 − 1932 = 100.']],
    c: [['¿Qué hace un bumerán bien lanzado?', 'What does a well-thrown boomerang do?', ['Regresa', 'Comes back'], ['Explota', 'Explodes'], ['Canta', 'Sings'], '¡Vuelve a quien lo lanzó!', 'It comes back to the thrower!'],
      ['¿Quiénes inventaron el bumerán en Australia?', 'Who invented the boomerang in Australia?', ['Los pueblos aborígenes', 'Aboriginal peoples'], ['Los romanos', 'The Romans'], ['Los vikingos', 'The Vikings'], 'Los pueblos originarios, hace miles de años.', 'The first peoples, thousands of years ago.']],
    x: [['¿Dónde lleva la mamá canguro a su bebé?', 'Where does a mother kangaroo carry her baby?', ['En su bolsa', 'In her pouch'], ['En la cabeza', 'On her head'], ['En una mochila', 'In a backpack'], 'En una bolsa de su barriga.', 'In a pouch on her belly.'],
      ['¿Cómo se llama el enorme arrecife de coral de Australia?', 'What is Australia’s huge coral reef called?', ['Gran Barrera de Coral', 'Great Barrier Reef'], ['Gran Muralla', 'Great Wall'], ['Gran Cañón', 'Grand Canyon'], 'Es el arrecife más grande del mundo.', 'It is the largest reef in the world.']],
    d: [['¿Qué hojas come el koala?', 'Which leaves do koalas eat?', ['De eucalipto', 'Eucalyptus'], ['De lechuga', 'Lettuce'], ['De cactus', 'Cactus'], 'Hojas de eucalipto.', 'Eucalyptus leaves.'],
      ['¿Qué mamífero australiano pone huevos?', 'Which Australian mammal lays eggs?', ['El ornitorrinco', 'The platypus'], ['El canguro', 'The kangaroo'], ['El koala', 'The koala'], '¡El ornitorrinco, con pico de pato!', 'The platypus, with a duck bill!']],
    e: [['¿De qué color es Uluru?', 'What color is Uluru?', ['Rojo', 'Red'], ['Azul', 'Blue'], ['Morado claro', 'Light purple'], 'Es una roca rojiza.', 'It is a reddish rock.'],
      ['¿En qué continente está Australia?', 'Which continent is Australia on?', ['Oceanía', 'Oceania'], ['África', 'Africa'], ['Europa', 'Europe'], 'Australia es la parte más grande de Oceanía.', 'Australia is the biggest part of Oceania.']],
  },
};

// Australia: mar al este, desierto rojo al norte; se salta en canguro, se lanza el bumerán y se explora el arrecife.
const STAR = (add) => { add(0.9, 0.3, 0.3, 0xffd23f, 0, 2.4, 0); add(0.3, 0.9, 0.3, 0xffd23f, 0, 2.4, 0); add(0.15, 2, 0.15, 0x8a5a2b, 0, 1, 0); };
const KOALA = (add) => { add(0.8, 0.9, 0.7, 0x9ba3ad, 0, 0.55, 0); add(0.7, 0.6, 0.55, 0x9ba3ad, 0, 1.3, 0.1); for (const x of [-0.45, 0.45]) add(0.32, 0.32, 0.2, 0xc9ced6, x, 1.55, 0.05); add(0.18, 0.28, 0.1, 0x222222, 0, 1.22, 0.42); };
const PARTY = [-4, -6];

export default propio(base, {
  spawn: { x: -6, z: 24 }, radio: { x: -12, z: 22 }, home: { mom: [-9, 20], dad: [-3, 20], sister: [0, 22] }, party: PARTY, trees: 30, flowers: false,
  tree: (k, x, z, n) => { if (x < 28 && z > -24) base.tree(k, x, z, n); else if (x < 28) k.cactus(x, z); },
  at: [[36, 24, 24, 38, Math.PI], [36, -8, 22, -2, -Math.PI / 2], [-38, 24, -24, 36, Math.PI / 2], [-36, -12, -22, -14, Math.PI / 2], [-6, -44, 12, -32]],
  terrain(k) {
    k.water(48, -60, 60, 60, 0x1fa6d0);
    k.paving(40, -60, 48, 60, 0xffe3a3, 0.07);
    k.paving(-60, -60, 40, -24, 0xd9824a, 0.055);
    for (const [x, z] of [[-48, -50], [30, -46], [20, -54], [-30, -54]]) k.pyramid(x, z, 5, 2.5, 0xb8502a, 0xc25a30, 5);
    k.road(-22, 8, 40, 13, 0x8a5a3a);
  },
  extra(k) {
    for (let i = 0; i < 3; i++) { const s = [k.mesh(1.4, 0.15, 3.2, [0xff4fa3, 0xffd23f, 0x2ee6d6][i], 53, 0.3, 0), k.mesh(0.7, 1.4, 0.7, 0x2d9cff, 53, 1.1, 0)];
      k.anim((dt, t) => { const z = ((t * 3 + i * 30) % 90) - 45; s.forEach((m) => { m.position.z = z; m.position.x = 53 + Math.sin(t + i) * 1.5; }); }); }
    k.board("G'day", 'Bienvenidos a Australia', -18, 23, 0);
  },
  mount: { home: [2, 22], ry: -0.6, speed: 1.6, lift: 1.5, jump: 1.6, bob: 0.45, on: 'Montar al canguro 🦘', off: 'Bajar del canguro 🦘', msg: '🦘 ¡Boing! Con ⬆️ saltas altísimo',
    model(add) { add(0.9, 1.1, 1, 0xc47f4a, 0, 1.15, 0); add(0.6, 0.7, 0.1, 0xe8c39a, 0, 1.1, 0.55); for (const x of [-0.35, 0.35]) { add(0.32, 0.7, 0.6, 0xb06f3c, x, 0.5, -0.15); add(0.28, 0.16, 0.9, 0xb06f3c, x, 0.1, 0.2); } add(0.3, 0.3, 1.5, 0xb06f3c, 0, 0.4, -1); add(0.55, 0.55, 0.7, 0xc47f4a, 0, 2, 0.6); for (const x of [-0.18, 0.18]) add(0.14, 0.5, 0.1, 0xb06f3c, x, 2.5, 0.45); add(0.1, 0.1, 0.05, 0x111111, -0.18, 2.1, 0.97); add(0.1, 0.1, 0.05, 0x111111, 0.18, 2.1, 0.97); } },
  missions: [
    gather({ title: 'Saltos de canguro', icon: '⭐', how: 'Salta en canguro por las estrellas', giver: 'mom', what: 'Estrellas',
      offer: ['¡Hola, {me}! Te damos la bienvenida a Australia.', 'Esta canguro quiere jugar. ¡Móntate y recoge las 5 estrellas!'],
      points: [[14, 24], [14, -2], [-18, 2], [-22, -34], [16, -22]], drop: STAR, needMount: '🦘 Las estrellas se recogen montada en el canguro', quiz: 'x', text: 'Recorriste Australia saltando en canguro.' }),
    gather({ title: 'Koalas escondidos', icon: '🐨', how: 'Encuentra a los 4 koalas', giver: 'sister', what: 'Koalas encontrados', radius: 2.6,
      offer: ['¡{me}! Cuatro koalas se fueron a jugar a las escondidas.', 'Búscalos por todo el mapa. Mira el minimapa y sigue las luces.'],
      points: [[-50, 6], [-18, 46], [20, -40], [26, 2]], drop: KOALA, quiz: 'd', text: 'Encontraste a los 4 koalas.' }),
    spot({ title: 'El bumerán', icon: '🪃', how: 'Lanza el bumerán', giver: 'dad',
      offer: ['¡{me}! El bumerán lo inventaron los primeros habitantes de Australia.', 'Ve al campo y practica tu puntería.'], line: '🪃 Ve al Campo de Bumerán', at: [-36, 24], label: 'Lanzar el bumerán 🪃', quiz: 'c',
      play: (p) => throwGame(p, { title: '🪃 El bumerán', help: 'Toca hacia donde quieres lanzar el bumerán.', ball: '🪃', target: '🎯', bg: ['#86d0ff', '#d9925a'], win: '¡Qué puntería!' }), text: 'Lanzaste el bumerán.' }),
    spot({ title: 'El arrecife de coral', icon: '🐠', how: 'Bucea en el arrecife', giver: 'mom',
      offer: ['¡{me}! En el mar de Australia está la Gran Barrera de Coral, el arrecife más grande del mundo.', 'Ve a la playa y ponte las gafas de bucear.'], line: '🤿 Ve a la playa del este', at: [44, 10], label: 'Bucear 🤿', quiz: 'b',
      play: (p) => findGame(p, { title: '🐠 El arrecife', help: 'Toca todas las tortugas.', target: '🐢', others: ['🐠', '🐟', '🐡', '🦀', '🐙', '🪸', '🌿'], bg: ['#2bb8e8', '#0b3d6b'], win: '¡Las viste todas!' }), text: 'Buceaste en la Gran Barrera de Coral.' }),
    spot({ title: 'Concierto en la Ópera', icon: '🎭', how: 'Dirige la orquesta', giver: 'dad',
      offer: ['¡{me}! La Ópera de Sídney necesita directora de orquesta.', 'Toca los instrumentos en el orden que pida cada canción.'], line: '🎭 Ve a la Ópera de Sídney', at: [36, 31], label: 'Dirigir la orquesta 🎼', quiz: 'a',
      play: (p) => recipeGame(p, { title: '🎭 La orquesta', help: 'Toca los instrumentos en el orden de la partitura.', items: ['🎻', '🎺', '🥁', '🎹', '🎸', '🪈'], pedido: 'Canción', win: '¡Bravo! El público aplaude.' }), text: 'Dirigiste un concierto en la Ópera.' }),
    fiesta({ title: 'Fiesta en el desierto', icon: '🎆', how: 'Celebra cerca de Uluru', giver: 'sister', offer: ['¡{me}! Lo lograste todo. ¡Fiesta frente a la gran roca roja!'], line: '🎉 Ve a la fiesta', party: '¡A saltar como canguros!', text: 'Celebraste en Australia con la familia y {dog}.' }, PARTY),
  ],
});
