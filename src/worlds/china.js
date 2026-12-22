// China (Pekín): Gran Muralla, Ciudad Prohibida, dumplings, pandas y el Templo del Cielo.
import { define, star } from './define.js';

const roof = (k, x, y, z, w, d, c = 0xf2b632) => { k.box(w + 2, 0.5, d + 2, c, x, y, z); k.box(w, 0.6, d, c, x, y + 0.5, z); k.box(w * 0.7, 0.5, d * 0.6, c, x, y + 1.05, z); };

export default define({
  id: 'china', name: 'China', icon: '🐼', country: 'China (Pekín)', continent: 'Asia', lat: 39.9, lon: 116.4,
  music: 'pentatonica', musicMsg: '🎍 ¡Música china!', sky: 0xbfe0ff, ground: [0x5fc46a, 0x55b860], accent: 0xde2910, plaza: 0xd8c9b0,
  flagPaint: (g, w, h) => { g.fillStyle = '#de2910'; g.fillRect(0, 0, w, h); star(g, 52, 56, 36, '#ffde00'); [[104, 22], [124, 46], [124, 78], [104, 102]].forEach(([x, y]) => star(g, x, y, 12, '#ffde00')); },
  welcome: '欢迎 · BIENVENIDOS', welcomeSub: 'Pekín, China · «ni hao» es hola',
  tree: (k, x, z, n) => (n % 3 === 0 ? k.bamboo(x, z) : n % 3 === 1 ? k.tree(x, z, 0xffa8c5, 1) : k.pine(x, z, 0.9)),
  places: [
    { name: 'La Gran Muralla', sub: 'Miles de kilómetros', icon: '🧱', color: '#a89880', build(k, x, z) {
      for (let i = 0; i < 15; i++) { const px = x - 17 + i * 2.4, h = 3 + Math.sin(i * 0.45) * 1.8 + (i < 6 ? 0 : 0.5), pz = z + Math.sin(i * 0.6) * 3 - 3; k.box(2.5, h, 3, i % 2 ? 0xb8a78c : 0xae9d83, px, h / 2, pz); k.box(1, 0.9, 0.4, 0x97876f, px, h + 0.45, pz + 1.3); k.box(1, 0.9, 0.4, 0x97876f, px, h + 0.45, pz - 1.3); k.solid(px, pz, 2.5, 3, 99); }
      for (const dx of [-12, 8]) { k.house(x + dx, z - 3, 5, 8, 5, 0xb8a78c); roof(k, x + dx, 8.4, z - 3, 4, 4, 0x8a3b2a); }
      k.mountain(-44, -86, 60, 26, 0x5a8a5a); k.mountain(-6, -92, 56, 34, 0x4d7d50);
    } },
    { name: 'Ciudad Prohibida', sub: 'El palacio de los emperadores', icon: '🏯', color: '#de2910', build(k, x, z) {
      k.house(x, z + 6, 22, 1, 4, 0xf2efe8); k.house(x, z - 1, 20, 6, 8, 0xb5261d); roof(k, x, 6.4, z - 1, 20, 8); k.house(x, z - 1, 12, 9.5, 6, 0xb5261d); roof(k, x, 9.9, z - 1, 12, 6);
      for (let i = 0; i < 8; i++) k.box(0.6, 6, 0.6, 0xde2910, x - 8.4 + i * 2.4, 3, z + 3.4); k.box(2.6, 3.8, 0.2, 0x5a1a12, x, 1.9, z + 3.1);
      for (const dx of [-12.5, 12.5]) { k.box(1.6, 2, 2.4, 0xe0b04a, x + dx, 1, z + 7); k.box(1.4, 1.3, 1.4, 0xe0b04a, x + dx, 2.6, z + 7.8); k.solid(x + dx, z + 7, 2, 3, 99); }
    } },
    { name: 'Casa de Dumplings', sub: 'Ravioles al vapor', icon: '🥟', color: '#ff8a1f', build(k, x, z) {
      k.house(x - 6, z, 5, 4.4, 10, 0xb5261d, 0x2e7d5b); for (const dz of [-4, 0, 4]) { k.box(1, 1.2, 1, 0xde2910, x - 2.6, 3.4, z + dz); k.box(0.6, 0.2, 0.6, 0xffc928, x - 2.6, 4.1, z + dz); }
      k.box(3, 1.1, 8, 0x8a5a2b, x, 0.55, z); k.solid(x, z, 3, 8, 1.1); for (let i = 0; i < 4; i++) { k.drum(x, 1.1, z - 3 + i * 2, 0.6, 0.45, 0xd9b27c); k.box(0.8, 0.25, 0.8, 0xfff6e0, x, 1.66, z - 3 + i * 2); }
      k.person(x - 2.3, z, Math.PI / 2, { shirt: 0xde2910, bottom: 0x222222, hair: 0x111111, hairStyle: 'mono' }); k.table(x + 4, z + 8, 0xde2910);
    } },
    { name: 'Reserva de Pandas', sub: 'Comen mucho bambú', icon: '🐼', color: '#3a9d5d', build(k, x, z) {
      for (const [dx, dz] of [[8, -7], [8, -3], [8, 2], [8, 7], [3, -8], [-2, -8], [-6, -8]]) k.bamboo(x + dx, z + dz);
      k.box(5, 0.5, 5, 0x8a5a2b, x + 3, 0.25, z - 2); k.animal('panda', x + 3, z - 2, -1.4); k.animal('panda', x - 2, z + 4, -1); k.animal('panda', x + 3, z + 6, -2);
    } },
    { name: 'Templo del Cielo', sub: 'Tres techos azules', icon: '🛕', color: '#2d6bd6', build(k, x, z) {
      k.drum(x, 0, z + 1, 8, 0.8, 0xf2efe8); k.drum(x, 0.8, z + 1, 6.6, 0.8, 0xf2efe8); k.solid(x, z + 1, 15, 15, 99);
      let y = 1.6; for (const [r, h] of [[4.6, 3], [3.6, 2], [2.6, 1.8]]) { k.drum(x, y, z + 1, r, h, 0xb5261d); y += h; k.drum(x, y, z + 1, r + 1, 0.5, 0x1f4fa8); y += 0.5; k.drum(x, y, z + 1, r, 0.4, 0x2d6bd6); y += 0.4; } k.box(0.8, 1.6, 0.8, 0xffc928, x, y + 0.8, z + 1);
      const dr = [...Array(8)].map((_, i) => k.mesh(1.2, 1, 1.2, i ? (i % 2 ? 0xde2910 : 0xffc928) : 0x2e9d5b, x, 1, z - 9));
      k.anim((dt, t) => dr.forEach((m, i) => { m.position.set(x - 11 + ((t * 2.2) % 22) - i * 1.1, 2.2 + Math.sin(t * 3 - i * 0.8) * 0.6, z - 9); m.visible = Math.abs(m.position.x - x) < 13; }));
    } },
  ],
  say: { mom: ['¡Hola, {me}! En chino «ni hao» significa hola.'], dad: ['¡Hola, {me}! En China se inventaron el papel, la brújula y los fuegos artificiales.'], sister: ['¡Hola, {me}! «Xie xie» significa gracias.'] },
  missions: [
    { title: 'La Gran Muralla', offer: ['¡Ni hao, {me}! Te damos la bienvenida a China.', '¿Ves esa pared larguísima? ¡Vamos a la Gran Muralla!'], line: '🧱 Ve a la Gran Muralla', label: 'Mirar la Gran Muralla 🧱', arrive: ['¡Sube y baja por las montañas! Servía para protegerse.'], text: 'Conociste la Gran Muralla China.', info: '🧱 Tiene miles de kilómetros de largo.' },
    { title: 'El palacio prohibido', offer: ['¡{me}! Los emperadores vivían en un palacio rojo y dorado.'], line: '🏯 Ve a la Ciudad Prohibida', label: 'Entrar a la Ciudad Prohibida 🏯', arrive: ['Antes no cualquiera podía entrar. ¡Por eso se llama así!'], text: 'Visitaste la Ciudad Prohibida.', info: '🏯 Tiene más de 600 años.' },
    { title: 'Dumplings', offer: ['¡{me}! Vamos a preparar dumplings, los ravioles chinos.'], line: '🥟 Ve a la Casa de Dumplings', label: 'Cerrar dumplings 🥟', arrive: ['Cierra cada dumpling cuando la barra pase por lo verde.'], text: 'Preparaste dumplings.', game: { title: '¡Dumplings!', icon: '🥟', actor: '🥢', btn: '¡Cierra!', hit: '🥟 ¡Perfecto!', miss: '¡Se abrió! Otro', col: '#de2910', say: 'Toca cuando la barra pase por lo verde.' } },
    { title: 'Farolillos rojos', thing: 'el farolillo', icon: '🏮', color: 0xde2910, color2: 0xffc928, offer: ['¡{me}! El viento se llevó 3 farolillos. ¿Los buscas?'], line: '🏮 Busca los farolillos', arrive: ['¡Muy bien! En China el rojo trae buena suerte.'], text: 'Encontraste los 3 farolillos.' },
    { title: 'Los pandas', offer: ['¡{me}! ¡Hay pandas! Vamos a saludarlos.'], line: '🐼 Ve a la reserva de pandas', label: 'Saludar a los pandas 🐼', arrive: ['¡Qué tiernos! Pasan muchas horas comiendo bambú.'], text: 'Conociste a los pandas.', info: '🐼 Los pandas gigantes solo viven de forma natural en China.' },
    { title: 'Fiesta del dragón', offer: ['¡{me}! Terminamos en el Templo del Cielo, ¡y llega el dragón!'], line: '🛕 Ve al Templo del Cielo', label: 'Mirar el Templo del Cielo 🛕', arrive: ['Aquí los emperadores pedían buenas cosechas.'], text: 'Celebraste en China con la familia y {dog}.', info: '🛕 El templo tiene tres techos redondos y azules.', partyLine: '🎉 ¡Ve a la fiesta del dragón!', party: '¡Feliz Año Nuevo chino!' },
  ],
  quiz: {
    a: [['¿Qué es la Gran Muralla?', 'What is the Great Wall?', ['Una pared larguísima', 'A very long wall'], ['Un tren', 'A train'], ['Un río', 'A river'], 'Una muralla que cruza montañas.', 'A wall that crosses mountains.'],
      ['¿Para qué se construyó la Gran Muralla?', 'Why was the Great Wall built?', ['Para defenderse', 'For defense'], ['Para correr carreras', 'For races'], ['Para regar', 'For watering'], 'Para proteger la frontera norte.', 'To protect the northern border.']],
    b: [['¿Quién vivía en la Ciudad Prohibida?', 'Who lived in the Forbidden City?', ['Los emperadores', 'Emperors'], ['Los pandas', 'Pandas'], ['Los piratas', 'Pirates'], 'Era el palacio del emperador.', 'It was the emperor’s palace.'],
      ['¿Cuál es la capital de China?', 'What is the capital of China?', ['Pekín', 'Beijing'], ['Tokio', 'Tokyo'], ['Nueva Delhi', 'New Delhi'], 'Pekín (Beijing).', 'Beijing.']],
    c: [['¿Con qué se come en China?', 'What do people eat with in China?', ['Con palillos', 'Chopsticks'], ['Con una pala', 'A shovel'], ['Con un peine', 'A comb'], '¡Con palillos!', 'Chopsticks!'],
      ['Hay 40 dumplings en 5 canastas iguales. ¿Cuántos por canasta?', 'There are 40 dumplings in 5 equal baskets. How many in each?', ['8', '8'], ['9', '9'], ['6', '6'], '40 ÷ 5 = 8.', '40 ÷ 5 = 8.']],
    x: [['¿Qué color trae buena suerte en China?', 'Which color brings good luck in China?', ['El rojo', 'Red'], ['El gris', 'Gray'], ['El café', 'Brown'], 'El rojo es alegría y suerte.', 'Red means joy and luck.'],
      ['¿Qué invento es de China?', 'Which invention comes from China?', ['El papel', 'Paper'], ['El teléfono celular', 'The cell phone'], ['El avión', 'The airplane'], 'El papel se inventó en China hace casi 2.000 años.', 'Paper was invented in China almost 2,000 years ago.']],
    d: [['¿Qué comen los pandas?', 'What do pandas eat?', ['Bambú', 'Bamboo'], ['Pizza', 'Pizza'], ['Rocas', 'Rocks'], '¡Bambú, y mucho!', 'Lots of bamboo!'],
      ['¿Qué clase de animal es el panda gigante?', 'What kind of animal is the giant panda?', ['Un oso', 'A bear'], ['Un felino', 'A cat'], ['Un reptil', 'A reptile'], 'Es un oso, y es un mamífero.', 'It is a bear, and a mammal.']],
    e: [['¿En qué continente está China?', 'Which continent is China on?', ['Asia', 'Asia'], ['Europa', 'Europe'], ['Oceanía', 'Oceania'], 'China está en Asia.', 'China is in Asia.'],
      ['¿Cuál es el continente más grande del mundo?', 'What is the biggest continent in the world?', ['Asia', 'Asia'], ['Europa', 'Europe'], ['Oceanía', 'Oceania'], 'Asia es el más grande y el más poblado.', 'Asia is the biggest and most populated.']],
  },
});
