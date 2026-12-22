// Madrid, España: Puerta de Alcalá, Plaza Mayor, churros, el Oso y el Madroño y el Palacio Real.
import { define, stripes, disc } from './define.js';
import { propio, spot, gather, fiesta } from './comun.js';
import { recipeGame, catchGame, pairsGame, jigsawGame } from './juegos.js';

const flag = (g, w, h) => { stripes('h', [['#c60b1e'], ['#ffc400', 2], ['#c60b1e']])(g, w, h); disc(g, w * 0.34, h / 2, 26, '#b3401f'); };

const base = {
  id: 'madrid', name: 'Madrid', icon: '🐻', country: 'España', continent: 'Europa', lat: 40.4, lon: -3.7,
  music: 'pasodoble', musicMsg: '💃 ¡Pasodoble!', sky: 0x8ccfff, ground: [0x6bd05a, 0x60c350], accent: 0xc60b1e, flagPaint: flag, plaza: 0xe6c9a0,
  welcome: 'BIENVENIDOS A MADRID', welcomeSub: 'España · Kilómetro cero',
  tree: (k, x, z, n) => (n % 2 ? k.oak(x, z, 0.8) : k.pine(x, z, 0.9)),
  places: [
    { name: 'Puerta de Alcalá', sub: 'Cinco puertas de piedra', icon: '⛩️', color: '#d9b98a', build(k, x, z) {
      const c = 0xe8d6b0; for (const [dx, w] of [[-9, 2], [-5.4, 1.6], [-2, 1.8], [2, 1.8], [5.4, 1.6], [9, 2]]) { k.box(w, 7, 2.4, c, x + dx, 3.5, z); k.solid(x + dx, z, w, 2.4, 99); }
      k.box(20.4, 1.6, 2.8, c, x, 7.8, z); k.box(20.8, 0.3, 3, 0xcdb98f, x, 8.75, z); k.box(7, 2, 2.6, c, x, 9.8, z); k.box(4, 0.8, 2.4, c, x, 11.2, z); for (const dx of [-8, -4, 4, 8]) k.box(0.7, 1.4, 0.7, 0xf4ecd8, x + dx, 9.5, z);
    } },
    { name: 'Plaza Mayor', sub: 'Soportales y balcones rojos', icon: '🏘️', color: '#c0392b', build(k, x, z) {
      for (const [bx, bz, w, d] of [[x, z - 9, 20, 4], [x - 9, z, 4, 14], [x + 9, z, 4, 14]]) { k.house(bx, bz, w, 8, d, 0xb6432f, 0x3c4a5c); }
      for (let i = 0; i < 9; i++) { k.box(1, 1.2, 0.1, 0xfff3d0, x - 8 + i * 2, 3.6, z - 6.95); k.box(1, 1.2, 0.1, 0xfff3d0, x - 8 + i * 2, 6, z - 6.95); k.box(0.3, 2.4, 0.3, 0xe8d6b0, x - 8 + i * 2, 1.2, z - 6.8); }
      k.box(3, 1.6, 3, 0xcfc7b4, x, 0.8, z); k.box(0.8, 1.6, 2.2, 0x3a4a3a, x, 2.4, z); k.box(0.6, 1.2, 0.6, 0x3a4a3a, x, 3.6, z); k.solid(x, z, 3, 3, 99);
    } },
    { name: 'La Churrería', sub: 'Churros con chocolate', icon: '🥨', color: '#a0522d', build(k, x, z) {
      k.house(x - 6, z, 5, 4.4, 10, 0xfff1d6, 0xc60b1e); k.box(3.6, 1.1, 8, 0x8a5a2b, x, 0.55, z); k.solid(x, z, 3.6, 8, 1.1); for (let i = 0; i < 4; i++) { k.box(0.7, 0.5, 0.7, 0xffffff, x, 1.35, z - 3 + i * 2); k.box(0.5, 0.1, 0.5, 0x4a2a1a, x, 1.62, z - 3 + i * 2); k.box(1.2, 0.18, 0.18, 0xe0a030, x + 0.8, 1.22, z - 3 + i * 2); }
      k.person(x - 2.6, z, Math.PI / 2, { shirt: 0xffffff, bottom: 0x222222, hairStyle: 'corto', beard: true }); k.table(x + 4, z + 8, 0xffd23f);
    } },
    { name: 'El Oso y el Madroño', sub: 'Puerta del Sol', icon: '🐻', color: '#2e8b57', build(k, x, z) {
      k.box(5, 0.6, 5, 0xb9b2a6, x - 1, 0.3, z); k.box(0.6, 6, 0.6, 0x6b4a2a, x + 0.6, 3.6, z); k.box(3.6, 3, 3.6, 0x2e7d32, x + 0.6, 7.6, z); for (let i = 0; i < 9; i++) k.box(0.35, 0.35, 0.35, 0xff4a2a, x - 0.8 + (i % 3) * 1.4, 6.6 + Math.floor(i / 3) * 0.9, z + 1.9);
      k.box(1.6, 2.4, 1.4, 0x3d2b1f, x - 1.4, 2.4, z); k.box(1.2, 1.1, 1.1, 0x3d2b1f, x - 1.2, 4.1, z); k.box(1.4, 0.5, 0.5, 0x3d2b1f, x - 0.3, 3.2, z); k.solid(x - 1, z, 5, 5, 99);
      k.house(x + 8, z, 4, 9, 14, 0xf2dcb0, 0xc0562f); k.box(2, 2, 2, 0xf2dcb0, x + 8, 10.4, z); k.sign('🕛', '', x + 5.9, 10.4, z, -Math.PI / 2, 1.8, '#ffffff', '#222222');
    } },
    { name: 'Palacio Real', sub: 'La casa de gala de los reyes', icon: '👑', color: '#8e7cc3', build(k, x, z) {
      k.house(x, z + 3, 24, 7, 7, 0xf4efe2, 0x8a93a3); k.house(x, z + 3, 8, 9.5, 8, 0xf4efe2, 0x8a93a3); for (let i = 0; i < 10; i++) { k.box(0.9, 1.4, 0.1, 0x3a5a8c, x - 10.5 + i * 2.33, 2.2, z - 0.55); k.box(0.9, 1.4, 0.1, 0x3a5a8c, x - 10.5 + i * 2.33, 5, z - 0.55); }
      for (const dx of [-13.6, 13.6]) k.person(x + dx, z - 2, Math.PI, { shirt: 0x0b2a5c, bottom: 0xc60b1e, hairStyle: 'corto', accessory: 'sombrero', accColor: 0x222222, height: 1.15 });
    } },
  ],
  say: { mom: ['¡Hola, {me}! En Madrid se habla español, como en casa.'], dad: ['¡Hola, {me}! La Puerta del Sol marca el kilómetro cero de las carreteras de España.'], sister: ['¡Hola, {me}! En Nochevieja, los madrileños comen 12 uvas con las campanadas.'] },
  missions: [
    { title: 'La Puerta de Alcalá', offer: ['¡Hola, {me}! Te damos la bienvenida a Madrid, la capital de España.', 'Ve a la Puerta de Alcalá, la de los cinco arcos.'], line: '⛩️ Ve a la Puerta de Alcalá', label: 'Mirar la Puerta de Alcalá ⛩️', arrive: ['Hace más de 200 años, por aquí se entraba a la ciudad.'], text: 'Conociste la Puerta de Alcalá.', info: '⛩️ La Puerta de Alcalá se terminó en 1778.' },
    { title: 'La Plaza Mayor', offer: ['¡{me}! Ahora vamos a la Plaza Mayor, llena de balcones.'], line: '🏘️ Ve a la Plaza Mayor', label: 'Pasear por la Plaza Mayor 🏘️', arrive: ['¡Cuántos balcones! En el centro hay un rey a caballo.'], text: 'Paseaste por la Plaza Mayor.', info: '🏘️ La Plaza Mayor tiene más de 400 años.' },
    { title: 'Churros con chocolate', offer: ['¡{me}, hora de merendar! Vamos a freír churros.'], line: '🥨 Ve a La Churrería', label: 'Hacer churros 🥨', arrive: ['Saca los churros cuando estén doraditos: ¡cuando la barra pase por lo verde!'], text: 'Hiciste churros crujientes.', game: { title: '¡Churros!', icon: '🥨', actor: '🍳', btn: '¡Sácalo!', hit: '🥨 ¡Doradito!', miss: '¡Se pasó! Otro', col: '#8a5a2b', say: 'Toca cuando la barra pase por lo verde.' } },
    { title: 'Claveles perdidos', thing: 'el clavel', icon: '🌺', color: 0xff1f4f, color2: 0x2e8b57, offer: ['¡{me}! Una florista perdió 3 claveles. ¿La ayudas?'], line: '🌺 Busca los claveles', arrive: ['¡Gracias! El clavel es la flor de las fiestas de Madrid.'], text: 'Encontraste los 3 claveles.' },
    { title: 'El oso y el madroño', offer: ['¡{me}! El símbolo de Madrid es un oso y un árbol. ¡Búscalos!'], line: '🐻 Ve a ver al Oso y el Madroño', label: 'Saludar al oso 🐻', arrive: ['El oso quiere comer los frutos rojos del madroño.'], text: 'Conociste el símbolo de Madrid.', info: '🐻 El oso y el madroño están en el escudo de Madrid.' },
    { title: 'Fiesta flamenca', offer: ['¡{me}! Terminamos en el Palacio Real y después, ¡flamenco!'], line: '👑 Ve al Palacio Real', label: 'Mirar el Palacio Real 👑', arrive: ['¡Qué grande! Tiene más de 3.000 habitaciones.'], text: 'Celebraste en Madrid con la familia y {dog}.', info: '👑 El Palacio Real se usa para ceremonias de Estado.', partyLine: '🎉 ¡Ve a la fiesta flamenca!', party: '¡Olé! Que empiecen las palmas.' },
  ],
  quiz: {
    a: [['¿De qué país es la capital Madrid?', 'Madrid is the capital of which country?', ['España', 'Spain'], ['Francia', 'France'], ['Brasil', 'Brazil'], 'Madrid es la capital de España.', 'Madrid is the capital of Spain.'],
      ['La Puerta de Alcalá se terminó en 1778. ¿Hace cuántos siglos, más o menos?', 'The Puerta de Alcalá was finished in 1778. About how many centuries ago?', ['Unos dos siglos y medio', 'About two and a half centuries'], ['Diez siglos', 'Ten centuries'], ['Medio siglo', 'Half a century'], 'De 1778 a hoy han pasado unos 250 años.', 'About 250 years have passed since 1778.']],
    b: [['¿Qué hay alrededor de la Plaza Mayor?', 'What is around the Plaza Mayor?', ['Casas con balcones', 'Houses with balconies'], ['Una playa', 'A beach'], ['Un volcán', 'A volcano'], 'La rodean casas con muchísimos balcones.', 'It is surrounded by houses with many balconies.'],
      ['¿En qué continente está España?', 'Which continent is Spain on?', ['Europa', 'Europe'], ['Asia', 'Asia'], ['Oceanía', 'Oceania'], 'España está en el suroeste de Europa.', 'Spain is in southwestern Europe.']],
    c: [['¿Con qué se toman los churros en Madrid?', 'What do people dip churros in in Madrid?', ['Chocolate caliente', 'Hot chocolate'], ['Sopa', 'Soup'], ['Kétchup', 'Ketchup'], '¡Churros con chocolate!', 'Churros with chocolate!'],
      ['Un churro cuesta 50 céntimos. ¿Cuánto cuestan 6?', 'A churro costs 50 cents. How much do 6 cost?', ['3 euros', '3 euros'], ['6 euros', '6 euros'], ['30 céntimos', '30 cents'], '6 × 0,50 = 3 euros. En España se usa el euro.', '6 × 0.50 = 3 euros. Spain uses the euro.']],
    x: [['¿De qué color es la bandera de España?', 'What colors is the flag of Spain?', ['Roja y amarilla', 'Red and yellow'], ['Verde y azul', 'Green and blue'], ['Blanca y negra', 'White and black'], 'Roja, amarilla y roja.', 'Red, yellow and red.'],
      ['¿Cómo se llama el río que pasa por Madrid?', 'What is the river that runs through Madrid?', ['Manzanares', 'Manzanares'], ['Amazonas', 'Amazon'], ['Nilo', 'Nile'], 'El Manzanares cruza Madrid.', 'The Manzanares crosses Madrid.']],
    d: [['¿Qué animal es el símbolo de Madrid?', 'Which animal is the symbol of Madrid?', ['Un oso', 'A bear'], ['Un canguro', 'A kangaroo'], ['Un panda', 'A panda'], 'El oso y el madroño.', 'The bear and the strawberry tree.'],
      ['¿Qué árbol acompaña al oso en el símbolo de Madrid?', 'Which tree goes with the bear in Madrid’s symbol?', ['El madroño', 'The strawberry tree'], ['El araguaney', 'The araguaney'], ['El baobab', 'The baobab'], 'El madroño da frutos rojos.', 'The strawberry tree has red fruit.']],
    e: [['¿Quiénes usan el Palacio Real en las ceremonias?', 'Who uses the Royal Palace for ceremonies?', ['Los reyes', 'The king and queen'], ['Los piratas', 'Pirates'], ['Los astronautas', 'Astronauts'], 'España tiene rey y reina.', 'Spain has a king and a queen.'],
      ['¿Qué baile con palmas y guitarra es famoso en España?', 'Which dance with clapping and guitar is famous in Spain?', ['El flamenco', 'Flamenco'], ['La samba', 'Samba'], ['El ballet ruso', 'Russian ballet'], 'El flamenco nació en el sur de España.', 'Flamenco was born in southern Spain.']],
  },
};

// Madrid: barcas en el estanque, churros, las 12 uvas, abanicos en la Plaza Mayor y un cuadro en el Palacio.
const BUOY = (add) => { add(0.9, 0.4, 0.9, 0xc60b1e, 0, 0.3, 0); add(0.12, 1.3, 0.12, 0xffffff, 0, 1, 0); add(0.7, 0.45, 0.08, 0xffc400, 0.35, 1.45, 0); };
const PARTY = [0, 36];
const cuadro = (g, s) => { g.fillStyle = '#8ccfff'; g.fillRect(0, 0, s, s); g.fillStyle = '#6bd05a'; g.fillRect(0, s * 0.68, s, s * 0.32); g.fillStyle = '#f4efe2'; g.fillRect(s * 0.14, s * 0.36, s * 0.72, s * 0.34); g.fillStyle = '#8a93a3'; g.fillRect(s * 0.1, s * 0.3, s * 0.8, s * 0.07); g.fillStyle = '#3a5a8c'; for (let i = 0; i < 6; i++) g.fillRect(s * (0.18 + i * 0.115), s * 0.45, s * 0.05, s * 0.14); g.font = `${s * 0.17}px serif`; g.textAlign = 'center'; g.fillText('👑', s * 0.5, s * 0.22); g.fillText('🐻', s * 0.2, s * 0.9); g.fillText('🌳', s * 0.8, s * 0.88); g.fillText('☀️', s * 0.86, s * 0.18); g.fillText('🐕', s * 0.5, s * 0.92); };

export default propio(base, {
  spawn: { x: 0, z: 18 }, radio: { x: -8, z: 17 }, home: { mom: [-4, 13], dad: [4, 13], sister: [7, 17] }, party: PARTY, trees: 30, flowers: true,
  at: [[0, -40, 17, -30], [-38, -26, -30, -10], [-34, 24, -28, 40, Math.PI / 2], [30, 24, 20, 40, -Math.PI / 2], [36, -28, 28, -12]],
  terrain(k) {
    k.paving(-17, -21, 17, 3, 0xd9cfb8, 0.03); k.water(-14, -18, 14, 0, 0x2a9fd0);
    for (const x of [-14.6, 14.6]) k.box(0.7, 0.4, 19, 0xcfc7b4, x, 0.2, -9);
    k.box(30, 0.4, 0.7, 0xcfc7b4, 0, 0.2, -18.6);
    for (const x of [-8.5, 8.5]) k.box(12, 0.4, 0.7, 0xcfc7b4, x, 0.2, 0.6);
    k.paving(-2, 0, 2, 4, 0x9a6a3a, 0.12);
    // bordes: al agua solo se entra en barca
    for (const x of [-14.6, 14.6]) k.solid(x, -9, 0.7, 19, 1);
    k.solid(0, -18.6, 30, 0.7, 1); for (const x of [-8.5, 8.5]) k.solid(x, 0.6, 12, 0.7, 1); k.solid(0, -0.6, 5, 0.5, 1);
    k.road(-48, 6, 48, 10); k.paving(-6, 10, 6, 32, 0xe6c9a0, 0.066);
    for (const x of [-20, 20]) for (let z = -18; z <= 0; z += 6) k.oak(x, z, 0.8);
  },
  extra(k) {
    for (const [dx, c] of [[-7, 0xc60b1e], [8, 0xffc400]]) { const d = k.mesh(0.6, 0.45, 0.9, 0xffffff, dx, 0.35, -12), h = k.mesh(0.3, 0.5, 0.3, c, dx, 0.8, -11.6); k.anim((dt, t) => { const x = dx + Math.sin(t * 0.3 + dx) * 4; d.position.x = x; h.position.x = x; }); }
    k.board('Estanque del Retiro', 'Barcas de remo', 9, 3.5, 0);
    k.board('Bienvenidos a Madrid', 'Kilómetro cero', -15, 16, 0);
  },
  mount: { home: [0, -3], exit: [0, 3], bounds: [-12.5, -16.5, 12.5, -2], floatY: 0.05, ry: Math.PI, speed: 0.9, lift: 0.1, r: 6, bob: 0.03, on: 'Subir a la barca 🚣', off: 'Volver al muelle ⚓', msg: '🚣 ¡A remar! Mueve el círculo',
    model(add) { add(1.7, 0.35, 3.2, 0x9a6a3a, 0, 0.3, 0); for (const x of [-0.85, 0.85]) { add(0.18, 0.5, 3.2, 0xc60b1e, x, 0.6, 0); add(1.9, 0.08, 0.2, 0xd9b98a, x * 1.7, 0.75, 0); add(0.4, 0.08, 0.7, 0xd9b98a, x * 2.9, 0.6, 0); } add(1.5, 0.5, 0.18, 0xc60b1e, 0, 0.6, 1.6); add(1.5, 0.5, 0.18, 0xc60b1e, 0, 0.6, -1.6); } },
  missions: [
    gather({ title: 'Las barcas del Retiro', icon: '🚣', how: 'Rema entre las boyas', giver: 'mom', what: 'Boyas',
      offer: ['¡Hola, {me}! Te damos la bienvenida a Madrid, la capital de España.', 'En el parque del Retiro se rema en barca. ¡Súbete en el muelle y toca las 4 boyas!'],
      points: [[-10, -14], [10, -14], [11, -4], [-11, -4]], drop: BUOY, needMount: '🚣 Las boyas se tocan desde la barca', quiz: 'x', text: 'Remaste en el estanque del Retiro.' }),
    spot({ title: 'Churros con chocolate', icon: '🥨', how: 'Atiende la churrería', giver: 'sister',
      offer: ['¡{me}! Hay cola en la churrería.', 'Prepara cada pedido en su orden.'], line: '🥨 Ve a La Churrería', at: [-30.5, 24], label: 'Servir churros 🥨', quiz: 'c',
      play: (p) => recipeGame(p, { title: '🥨 La churrería', help: 'Toca las cosas en el orden del pedido.', items: ['🥨', '☕', '🍫', '🥛', '🍊', '🍩'], pedido: 'Pedido', win: '¡Qué ricos quedaron!' }), text: 'Serviste churros con chocolate.' }),
    spot({ title: 'Las doce uvas', icon: '🍇', how: 'Atrapa las uvas de la suerte', giver: 'dad',
      offer: ['¡{me}! En España, al acabar el año se comen 12 uvas con las campanadas.', 'Ve junto al Oso y el Madroño y atrápalas.'], line: '🍇 Ve al Oso y el Madroño', at: [31, 28], label: 'Atrapar uvas 🍇', quiz: 'd',
      play: (p) => catchGame(p, { title: '🍇 Las uvas', help: 'Mueve el plato con tu dedo y atrapa las uvas.', falls: ['🍇'], basket: '🍽️', bg: ['#23305e', '#8a6a4a'], win: '¡Feliz año nuevo!' }), text: 'Juntaste las uvas de la suerte.' }),
    spot({ title: 'Los abanicos', icon: '🪭', how: 'Encuentra las parejas en la Plaza Mayor', giver: 'mom',
      offer: ['¡{me}! En la Plaza Mayor un señor vende abanicos y se le desordenaron.', '¿Encuentras las parejas?'], line: '🏘️ Ve a la Plaza Mayor', at: [-38, -21], label: 'Ordenar el puesto 🪭', quiz: 'b',
      play: (p) => pairsGame(p, { title: '🪭 El puesto', help: 'Voltea dos cartas y busca las que son iguales.', pairs: [['🪭', '🪭'], ['💃', '💃'], ['🎸', '🎸'], ['🌹', '🌹'], ['🐂', '🐂'], ['🥘', '🥘']], win: '¡Puesto ordenado!' }), text: 'Ordenaste el puesto de la Plaza Mayor.' }),
    spot({ title: 'El cuadro del palacio', icon: '🖼️', how: 'Arma un cuadro en el Palacio Real', giver: 'dad',
      offer: ['¡{me}! Un cuadro del Palacio Real se hizo un rompecabezas.', '¿Lo armas?'], line: '👑 Ve al Palacio Real', at: [36, -33], label: 'Armar el cuadro 🖼️', quiz: 'a',
      play: (p) => jigsawGame(p, { title: '🖼️ El cuadro', help: 'Toca dos piezas para cambiarlas de lugar.', paint: cuadro, win: '¡Cuadro terminado!' }), text: 'Armaste el cuadro del Palacio Real.' }),
    fiesta({ title: 'Verbena en Madrid', icon: '💃', how: 'Celebra con un pasodoble', giver: 'sister', offer: ['¡{me}! Lo lograste todo. ¡Vamos a la verbena!'], line: '🎉 Ve a la verbena', party: '¡Que suene el pasodoble!', text: 'Celebraste en Madrid con la familia y {dog}.' }, PARTY),
  ],
});
