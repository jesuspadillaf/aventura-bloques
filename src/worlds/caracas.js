// Caracas, Venezuela: el Ávila, el Panteón, arepas, la Ciudad Universitaria y la Plaza Altamira.
import { define, stripes, star } from './define.js';
import { propio, spot, gather, climb, fiesta, hill, hillBoxes } from './comun.js';
import { recipeGame, paintGame, jigsawGame } from './juegos.js';

const flag = (g, w, h) => { stripes('h', [['#ffcc00'], ['#00247d'], ['#cf142b']])(g, w, h); for (let i = 0; i < 8; i++) { const a = Math.PI * (1.12 + i * 0.109); star(g, w / 2 + Math.cos(a) * 62, h * 0.66 + Math.sin(a) * 62, 9, '#fff'); } };

const base = {
  id: 'caracas', name: 'Caracas', icon: '🦜', country: 'Venezuela', continent: 'América del Sur', lat: 10.5, lon: -66.9,
  music: 'joropo', musicMsg: '🪗 ¡Joropo venezolano!', sky: 0x7fd0ff, ground: [0x3fd45f, 0x35c653], accent: 0xffcc00, flagPaint: flag,
  welcome: 'BIENVENIDOS A CARACAS', welcomeSub: 'Venezuela · la ciudad del Ávila',
  tree: (k, x, z, n) => (n % 3 === 0 ? k.palm(x, z, 6) : n % 3 === 1 ? k.tree(x, z, 0xffd21f, 1) : k.oak(x, z, 0.8)),
  places: [
    { name: 'Panteón Nacional', sub: 'Donde se honra a Bolívar', icon: '🏛️', color: '#e8a0a0', build(k, x, z) {
      k.house(x, z, 15, 6, 8, 0xf7e9e4); for (const dx of [-5, 0, 5]) { k.box(3, 9, 3, 0xf7e9e4, x + dx, 4.5, z + 3); k.pyramid(x + dx, z + 3, 0, 0, 0xc0562f); k.box(3.4, 0.5, 3.4, 0xc0562f, x + dx, 9.2, z + 3); k.dome(x + dx, 9.4, z + 3, 1.2, 0xc0562f, 0xffc928); }
      k.box(2.4, 3.4, 0.2, 0x6b3a1f, x, 1.7, z + 4.6); k.person(x - 6, z + 8, 0, { shirt: 0xcf142b, bottom: 0x00247d, hairStyle: 'corto', accessory: 'gorra', accColor: 0x00247d });
    } },
    { name: 'El Ávila', sub: 'Teleférico hasta la cima', icon: '⛰️', color: '#2e8b57', build(k, x, z) {
      k.mountain(-24, -88, 56, 30, 0x2f7d46); k.mountain(14, -96, 70, 40, 0x276b3d); k.mountain(52, -86, 50, 28, 0x2f7d46);
      k.house(x + 6, z, 7, 4, 6, 0xffffff, 0xcf142b); for (let i = 0; i < 9; i++) { k.box(0.4, 3 + i * 2.4, 0.4, 0x8a93a3, x - 2 + i * 1.3, (3 + i * 2.4) / 2, z - 8 - i * 4.4); }
      const cab = [0, 1, 2].map((i) => k.mesh(2, 1.8, 1.6, [0xcf142b, 0xffcc00, 0x2d9cff][i], x, 3, z - 8));
      k.anim((dt, t) => cab.forEach((c, i) => { const u = ((t * 0.05 + i / 3) % 1); c.position.set(x - 2 + u * 10.4, 2.4 + u * 19, z - 8 - u * 35); }));
      for (const dx of [-8, -5]) k.animal('macaw', x + dx, z + 6, 0.4);
    } },
    { name: 'La Arepera', sub: 'Arepas calientitas', icon: '🫓', color: '#ffb347', build(k, x, z) {
      k.house(x - 6, z, 5, 4, 10, 0xffd23f, 0xcf142b); k.box(4, 1.1, 8, 0xb86a2e, x, 0.55, z); k.solid(x, z, 4, 8, 1.1); k.box(6, 0.3, 10, 0x00247d, x - 1, 4.6, z); k.box(0.2, 4.6, 0.2, 0xffffff, x + 1.8, 2.3, z - 4.8); k.box(0.2, 4.6, 0.2, 0xffffff, x + 1.8, 2.3, z + 4.8);
      for (let i = 0; i < 5; i++) k.box(1, 0.2, 1, 0xfff1c9, x, 1.22, z - 3 + i * 1.5); k.person(x - 2.8, z, Math.PI / 2, { shirt: 0xffffff, bottom: 0x00247d, hairStyle: 'mono', dress: true });
    } },
    { name: 'Ciudad Universitaria', sub: 'Las nubes de Calder', icon: '🎓', color: '#6fb7ff', build(k, x, z) {
      k.house(x + 6, z, 5, 7, 14, 0xf0ede6); for (let i = 0; i < 6; i++) k.box(0.2, 1.2, 1.2, 0x2d9cff, x + 3.4, 4.2, z - 5 + i * 2);
      for (const dz of [-6, 6]) for (const dx of [-5, 0]) k.box(0.6, 5, 0.6, 0xd8d5cc, x + dx, 2.5, z + dz); k.box(9, 0.4, 14, 0xe9e6de, x - 2.5, 5.2, z);
      const n = [[0xffffff, -3, 6.6, -4], [0xffcc00, -1, 7.4, 0], [0x2d9cff, -4, 6.9, 3], [0xcf142b, 0, 6.5, 5]].map(([c, dx, y, dz]) => k.mesh(3.4, 0.35, 2.2, c, x + dx, y, z + dz));
      k.anim((dt, t) => n.forEach((m, i) => { m.position.y = 6.6 + i * 0.3 + Math.sin(t * 0.8 + i) * 0.35; m.rotation.y = Math.sin(t * 0.3 + i) * 0.5; }));
    } },
    { name: 'Plaza Altamira', sub: 'El obelisco y la fuente', icon: '⛲', color: '#19d3e8', build(k, x, z) {
      k.water(x - 11, z + 2, x + 11, z + 9); for (let i = 0; i < 12; i++) k.box(1.6 - i * 0.08, 1.4, 1.6 - i * 0.08, 0xf2e8d8, x, 0.7 + i * 1.4, z); k.box(0.8, 1.4, 0.8, 0xffc928, x, 17.4, z); k.solid(x, z, 2, 2, 99);
      for (const dx of [-12, -7, 7, 12]) k.palm(x + dx, z, 7);
    } },
  ],
  say: { mom: ['¡Hola, {me}! Caracas está en un valle, al pie del Ávila, una montaña verde enorme.'], dad: ['¡Hola, {me}! Al otro lado del Ávila está el mar Caribe.'], sister: ['¡Hola, {me}! Mira las guacamayas: en Caracas vuelan libres.'] },
  missions: [
    { title: 'El Libertador', offer: ['¡Hola, {me}! Te damos la bienvenida a Caracas, la capital de Venezuela.', 'Aquí nació Simón Bolívar. Ve al Panteón Nacional, el edificio con tres cúpulas.'], line: '🏛️ Ve al Panteón Nacional', label: 'Visitar el Panteón Nacional 🏛️', arrive: ['En el Panteón se honra a Simón Bolívar, el Libertador.'], text: 'Visitaste el Panteón Nacional y conociste a Simón Bolívar.', info: '🏛️ Aquí descansan los restos de Simón Bolívar.' },
    { title: 'La montaña Ávila', offer: ['¡{me}! Vamos a subir al Ávila en teleférico. ¡Desde arriba se ve toda Caracas!'], line: '⛰️ Ve a la estación del teleférico del Ávila', label: 'Mirar el teleférico ⛰️', arrive: ['Los carritos de colores suben la montaña. ¡Arriba hace fresquito!'], text: 'Subiste con la mirada en el teleférico del Ávila.', info: '⛰️ El Ávila también se llama Waraira Repano.' },
    { title: 'Arepas para todos', offer: ['¡{me}, qué hambre! Vamos a amasar arepas en la arepera.'], line: '🫓 Ve a La Arepera y haz arepas', label: 'Amasar arepas 🫓', arrive: ['Harina de maíz, agua y sal: ¡a amasar cuando la barra pase por lo verde!'], text: 'Hiciste arepas redonditas.', game: { title: '¡A hacer arepas!', icon: '🫓', actor: '👐', btn: '¡Amasa!', hit: '🫓 ¡Arepa perfecta!', miss: 'Salió torcida... ¡otra!', col: '#cf142b', say: 'Toca cuando la barra pase por lo verde.' } },
    { title: 'Plumas de guacamaya', thing: 'la pluma', icon: '🪶', color: 0x1e88e5, color2: 0xffc928, offer: ['¡{me}! Las guacamayas dejaron 3 plumas por la ciudad. ¿Las buscas?'], line: '🪶 Busca las plumas de guacamaya', arrive: ['¡Las tres plumas! Las guacamayas azules y amarillas son un símbolo de Caracas.'], text: 'Encontraste las 3 plumas de guacamaya.' },
    { title: 'Nubes que flotan', offer: ['¡{me}! En la universidad hay unas nubes de colores colgadas. ¡Ve a verlas!'], line: '🎓 Ve a la Ciudad Universitaria', label: 'Mirar las nubes de Calder 🎨', arrive: ['Estas «nubes» son obra del artista Calder y ayudan a que la música suene mejor en el Aula Magna.'], text: 'Viste las nubes de Calder en la universidad.', info: '🎨 La Ciudad Universitaria es Patrimonio de la Humanidad.' },
    { title: 'Fiesta en Altamira', offer: ['¡{me}! Para terminar, vamos a la Plaza Altamira y después, ¡fiesta!'], line: '⛲ Ve a la Plaza Altamira', label: 'Mirar el obelisco ⛲', arrive: ['¡Qué alto el obelisco! Al fondo se ve el Ávila.'], text: 'Celebraste en Caracas con toda la familia y con {dog}.', info: '⛲ La Plaza Altamira tiene un obelisco y una gran fuente.', partyLine: '🎉 ¡Ve a la fiesta de la plaza!', party: 'Vamos a bailar joropo.' },
  ],
  quiz: {
    a: [['¿Quién es el Libertador de Venezuela?', 'Who is the Liberator of Venezuela?', ['Simón Bolívar', 'Simón Bolívar'], ['Cristóbal Colón', 'Christopher Columbus'], ['Un pirata', 'A pirate'], '¡Simón Bolívar! Nació en Caracas.', 'Simón Bolívar! He was born in Caracas.'],
      ['¿En qué año nació Simón Bolívar en Caracas?', 'In what year was Simón Bolívar born in Caracas?', ['1783', '1783'], ['1492', '1492'], ['1950', '1950'], 'Nació en 1783 y ayudó a liberar Venezuela, Colombia, Ecuador, Perú y Bolivia.', 'He was born in 1783 and helped free five countries.']],
    b: [['¿Qué es el Ávila?', 'What is the Ávila?', ['Una montaña', 'A mountain'], ['Un río', 'A river'], ['Un dulce', 'A candy'], '¡Una montaña verde junto a Caracas!', 'A green mountain next to Caracas!'],
      ['¿Qué separa el Ávila de la ciudad de Caracas?', 'What does the Ávila separate Caracas from?', ['El mar Caribe', 'The Caribbean Sea'], ['El desierto', 'The desert'], ['La nieve', 'The snow'], 'El Ávila está entre el valle de Caracas y el mar Caribe.', 'It stands between the Caracas valley and the Caribbean Sea.']],
    c: [['¿De qué se hace la arepa?', 'What is an arepa made of?', ['De maíz', 'Corn'], ['De chocolate', 'Chocolate'], ['De manzana', 'Apple'], 'La arepa se hace con harina de maíz.', 'Arepas are made of corn flour.'],
      ['Si cada persona come 2 arepas y son 6 personas, ¿cuántas hacen falta?', 'Each person eats 2 arepas and there are 6 people. How many are needed?', ['12', '12'], ['8', '8'], ['10', '10'], '6 × 2 = 12 arepas.', '6 × 2 = 12 arepas.']],
    x: [['¿Qué animal de colores vuela por Caracas?', 'Which colorful animal flies around Caracas?', ['La guacamaya', 'The macaw'], ['El pingüino', 'The penguin'], ['El tiburón', 'The shark'], 'Las guacamayas vuelan libres por la ciudad.', 'Macaws fly free around the city.'],
      ['¿Cuál es el árbol nacional de Venezuela, de flores amarillas?', 'Which tree with yellow flowers is the national tree of Venezuela?', ['El araguaney', 'The araguaney'], ['El pino', 'The pine'], ['El cerezo', 'The cherry tree'], 'El araguaney se llena de flores amarillas.', 'The araguaney fills up with yellow flowers.']],
    d: [['¿Qué cuelga en el Aula Magna?', 'What hangs in the Aula Magna?', ['Nubes de colores', 'Colorful clouds'], ['Columpios', 'Swings'], ['Piñatas', 'Piñatas'], 'Son las «nubes» del artista Calder.', 'They are artist Calder’s "clouds".'],
      ['¿Para qué sirven las nubes de Calder, además de decorar?', 'Besides decorating, what are Calder’s clouds for?', ['Para mejorar el sonido', 'To improve the sound'], ['Para dar sombra', 'To give shade'], ['Para hacer llover', 'To make rain'], 'Mejoran la acústica: el arte ayuda a la ingeniería.', 'They improve acoustics: art helping engineering.']],
    e: [['¿De qué país es la capital Caracas?', 'Caracas is the capital of which country?', ['Venezuela', 'Venezuela'], ['España', 'Spain'], ['China', 'China'], 'Caracas es la capital de Venezuela, en América del Sur.', 'Caracas is the capital of Venezuela, in South America.'],
      ['¿En qué continente está Venezuela?', 'Which continent is Venezuela on?', ['América del Sur', 'South America'], ['Europa', 'Europe'], ['África', 'Africa'], 'Venezuela está en el norte de América del Sur.', 'Venezuela is in the north of South America.']],
  },
};

// Caracas: el Ávila se sube a pie y se baja en teleférico; las guacamayas te siguen; arepas, nubes de Calder y mosaico.
const MANGO = (add) => { add(0.55, 0.7, 0.5, 0xffa51f, 0, 0.5, 0); add(0.3, 0.2, 0.3, 0xff6a2a, 0, 0.9, 0); add(0.4, 0.1, 0.2, 0x2e9d5b, 0.25, 1.05, 0); };
const PARTY = [0, 30];
const mosaico = (g, s) => { g.fillStyle = '#7fd0ff'; g.fillRect(0, 0, s, s); g.fillStyle = '#2f7d46'; g.beginPath(); g.moveTo(0, s * 0.75); g.lineTo(s * 0.3, s * 0.35); g.lineTo(s * 0.55, s * 0.6); g.lineTo(s * 0.75, s * 0.3); g.lineTo(s, s * 0.75); g.fill(); g.fillStyle = '#ffcc00'; g.fillRect(0, s * 0.75, s, s * 0.09); g.fillStyle = '#00247d'; g.fillRect(0, s * 0.84, s, s * 0.08); g.fillStyle = '#cf142b'; g.fillRect(0, s * 0.92, s, s * 0.08); g.font = `${s * 0.18}px serif`; g.textAlign = 'center'; g.fillText('🦜', s * 0.2, s * 0.25); g.fillText('☀️', s * 0.82, s * 0.18); g.fillText('🌴', s * 0.82, s * 0.72); g.fillText('🚡', s * 0.5, s * 0.45); g.fillText('🫓', s * 0.2, s * 0.72); };

export default propio(base, {
  spawn: { x: 0, z: 12 }, radio: { x: -7, z: 11 }, home: { mom: [-3, 7], dad: [3, 7], sister: [6, 11] }, party: PARTY, trees: 30, flowers: true,
  tree: (k, x, z, n) => { if (!k.heightAt(x, z) && (Math.abs(x) > 24 || z > -14)) base.tree(k, x, z, n); },
  at: [[-38, -26, -28, -8], [0, -38, 12, -14, 0, true], [-34, 22, -28, 38, Math.PI / 2], [36, -24, 27, -8], [32, 24, 20, 40, -Math.PI / 2]],
  heightAt: hill(0, -38, 20, 7),
  terrain(k) {
    hillBoxes(k, 0, -38, 20, 7, 0x2f8a4e, 0x276b3d);
    k.road(-52, -3, 52, 3); k.road(-3, -18, 3, 40);
  },
  extra(k) {
    k.mountain(-34, -92, 56, 30, 0x2f7d46); k.mountain(8, -100, 70, 40, 0x276b3d); k.mountain(48, -90, 50, 28, 0x2f7d46);
    k.box(0.4, 9, 0.4, 0x8a93a3, -3, 11.5, -40); k.box(0.4, 7, 0.4, 0x8a93a3, 17, 3.5, -16);
    k.board('Bienvenidos a Caracas', 'Venezuela', -13, 13, 0);
  },
  ride: { mission: 0, at: [2.5, -39], exit: [16, -13], secs: 10, label: 'Bajar en teleférico 🚡', msg: '🚡 ¡Mira Caracas desde arriba!',
    path: [[0, 7, -38], [6, 10, -32], [11, 8, -24], [16, 0, -13]],
    cabin(add) { add(2.2, 0.2, 2, 0xcf142b, 0, -0.1, 0); add(2.2, 0.2, 2, 0xcf142b, 0, 2.6, 0); for (const [x, z] of [[-1, -0.9], [1, -0.9], [-1, 0.9], [1, 0.9]]) add(0.12, 2.6, 0.12, 0xffcc00, x, 1.3, z); add(0.1, 1.6, 0.1, 0x555555, 0, 3.4, 0); } },
  follow: { mission: 3, y: 4.5, homes: [[-12, 24], [14, 34], [22, 8], [-20, -8]],
    model(add) { add(0.45, 0.45, 0.8, 0x1e88e5, 0, 0, 0); add(0.46, 0.25, 0.5, 0xffc928, 0, -0.18, 0.1); add(0.35, 0.35, 0.35, 0x1e88e5, 0, 0.3, 0.45); add(0.14, 0.16, 0.22, 0x222222, 0, 0.24, 0.72); add(1.6, 0.08, 0.4, 0x1565c0, 0, 0.12, 0); add(0.2, 0.12, 1, 0xffc928, 0, -0.05, -0.85); } },
  missions: [
    climb({ title: 'La cima del Ávila', icon: '⛰️', how: 'Sube la montaña a pie', giver: 'mom', at: [0, -38], height: 7,
      offer: ['¡Hola, {me}! Te damos la bienvenida a Caracas.', 'La montaña verde se llama el Ávila. ¡Sube hasta la cima! Arriba puedes bajar en teleférico.'], line: '⛰️ Sube el Ávila hasta la cima',
      arrive: ['¡Qué vista! Al otro lado está el mar Caribe.'], quiz: 'b', text: 'Subiste el Ávila.' }),
    spot({ title: 'La arepera', icon: '🫓', how: 'Rellena las arepas', giver: 'sister',
      offer: ['¡{me}! La arepera está llena de gente.', 'Rellena cada arepa en el orden del pedido.'], line: '🫓 Ve a La Arepera', at: [-29.5, 22], label: 'Rellenar arepas 🫓', quiz: 'c',
      play: (p) => recipeGame(p, { title: '🫓 La arepera', help: 'Toca los rellenos en el orden del pedido.', items: ['🧀', '🥑', '🍗', '🥚', '🫘', '🍌'], pedido: 'Arepa', win: '¡Buen provecho!' }), text: 'Preparaste arepas venezolanas.' }),
    gather({ title: 'Las guacamayas', icon: '🥭', how: 'Junta mangos para las guacamayas', giver: 'dad', what: 'Mangos',
      offer: ['¡{me}! Las guacamayas de Caracas tienen hambre.', 'Junta 4 mangos y verás cómo te siguen.'],
      points: [[-18, 10], [18, 14], [44, 4], [-44, 4]], drop: MANGO, quiz: 'x', text: 'Las guacamayas te acompañaron por Caracas.' }),
    spot({ title: 'Las nubes de colores', icon: '☁️', how: 'Pinta las nubes de Calder', giver: 'mom',
      offer: ['¡{me}! En la Universidad Central hay unas «nubes» que hizo el artista Calder.', 'Pinta tu propio diseño siguiendo el modelo.'], line: '🎓 Ve a la Ciudad Universitaria', at: [33.5, -24], label: 'Pintar las nubes ☁️', quiz: 'd',
      play: (p) => paintGame(p, { title: '☁️ Las nubes', help: 'Elige un color y copia la mitad izquierda, como en un espejo.', colors: ['#ffcc00', '#2d9cff', '#cf142b'], win: '¡Qué arte!' }), text: 'Pintaste como en la Ciudad Universitaria.' }),
    spot({ title: 'El mosaico', icon: '🧩', how: 'Arma el mosaico de Venezuela', giver: 'dad',
      offer: ['¡{me}! Junto al Panteón hay un mosaico desordenado.', '¿Lo armas?'], line: '🏛️ Ve al Panteón Nacional', at: [-38, -18], label: 'Armar el mosaico 🧩', quiz: 'a',
      play: (p) => jigsawGame(p, { title: '🧩 El mosaico', help: 'Toca dos piezas para cambiarlas de lugar.', paint: mosaico, win: '¡Mosaico completo!' }), text: 'Armaste el mosaico junto al Panteón.' }),
    fiesta({ title: 'Parranda caraqueña', icon: '🪗', how: 'Celebra con joropo', giver: 'sister', offer: ['¡{me}! Lo lograste todo. ¡Armemos la parranda!'], line: '🎉 Ve a la parranda', party: '¡Que suene el joropo!', text: 'Celebraste en Caracas con la familia y {dog}.' }, PARTY),
  ],
});
