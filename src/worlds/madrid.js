// Madrid, España: Puerta de Alcalá, Plaza Mayor, churros, el Oso y el Madroño y el Palacio Real.
import { define, stripes, disc } from './define.js';

const flag = (g, w, h) => { stripes('h', [['#c60b1e'], ['#ffc400', 2], ['#c60b1e']])(g, w, h); disc(g, w * 0.34, h / 2, 26, '#b3401f'); };

export default define({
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
});
