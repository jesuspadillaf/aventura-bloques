// India: Taj Mahal, Fuerte Rojo, tambores tabla, santuario de elefantes y la fiesta Holi.
import { stripes } from './define.js';
import { propio, spot, gather, fiesta } from './comun.js';
import { rhythmGame, paintGame, catchGame, brushGame } from './juegos.js';

const base = {
  id: 'india', name: 'India', icon: '🐘', country: 'India', continent: 'Asia', lat: 27.2, lon: 78.0,
  music: 'raga', musicMsg: '🪘 ¡Música de la India!', sky: 0xb4deff, ground: [0x66c85a, 0x5cbc52], accent: 0xff9933, plaza: 0xf3d9b0,
  flagPaint: (g, w, h) => { stripes('h', [['#ff9933'], ['#ffffff'], ['#138808']])(g, w, h); g.strokeStyle = '#000080'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, h / 2, 28, 0, 7); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.cos(a) * 28, h / 2 + Math.sin(a) * 28); } g.stroke(); },
  welcome: 'NAMASTE · BIENVENIDOS', welcomeSub: 'India',
  tree: (k, x, z, n) => (n % 3 === 0 ? k.palm(x, z, 6) : n % 3 === 1 ? k.tree(x, z, 0xff7a3d, 1) : k.oak(x, z, 0.85)),
  places: [
    { name: 'Taj Mahal', sub: 'Mármol blanco en Agra', icon: '🕌', color: '#e8e8f0', build(k, x, z) {
      const c = 0xfbf9f4; k.house(x, z - 4, 20, 1.2, 12, c); k.house(x, z - 4, 10, 8, 8, c); k.box(3, 5, 0.3, 0xcfc8d8, x, 3.7, z + 0.05); k.box(1.6, 3.4, 0.3, 0x6b5a7a, x, 2.9, z + 0.15);
      k.drum(x, 8, z - 4, 3, 1.4, c); k.dome(x, 9.4, z - 4, 3.6, c, 0xffc928); for (const dx of [-3.8, 3.8]) k.dome(x + dx, 8, z - 1.4, 1.1, c, 0xffc928);
      for (const dx of [-11, 11]) for (const dz of [-9, 1]) { k.drum(x + dx, 0, z + dz, 0.6, 11, c); k.box(1.8, 0.3, 1.8, 0xd8d2e0, x + dx, 8, z + dz); k.dome(x + dx, 11, z + dz, 0.8, c, 0xffc928); k.solid(x + dx, z + dz, 1.4, 1.4, 99); }
      k.water(x - 2, z + 3, x + 2, z + 12); for (const dx of [-4, 4]) for (let i = 0; i < 4; i++) k.pine(x + dx, z + 3.5 + i * 2.6, 0.4);
    } },
    { name: 'Fuerte Rojo', sub: 'En Delhi', icon: '🏰', color: '#b0442f', build(k, x, z) {
      const c = 0xb0442f; for (let i = 0; i < 11; i++) { const px = x - 15 + i * 3; k.house(px, z, 3, 6, 4, c); k.box(1.2, 0.8, 4, 0x963a28, px, 6.4, z); } for (const dx of [-7, 7]) { k.drum(x + dx, 0, z + 1, 2.4, 9, c); k.solid(x + dx, z + 1, 4.8, 4.8, 99); k.dome(x + dx, 9, z + 1, 1.8, 0xfbf9f4, 0xffc928); }
      k.box(5, 5, 0.3, 0xfbe3c8, x, 2.5, z + 2.1); k.box(3, 4, 0.3, 0x5a1a12, x, 2, z + 2.3); k.animal('peacock', x - 12, z + 8, 0.5); k.animal('peacock', x + 12, z + 8, -0.5);
    } },
    { name: 'Escuela de Tabla', sub: 'Dos tambores pequeños', icon: '🪘', color: '#a855f7', build(k, x, z) {
      k.box(9, 0.4, 12, 0xa8265a, x - 2, 0.2, z); for (const [dx, dz] of [[-6, -5.5], [2, -5.5], [-6, 5.5], [2, 5.5]]) k.box(0.3, 4.6, 0.3, 0xffc928, x + dx, 2.3, z + dz); k.box(9, 0.3, 12, 0xff9933, x - 2, 4.7, z);
      for (const dz of [-3, 2]) { k.drum(x - 2, 0.4, z + dz, 0.7, 0.8, 0x8a4a2a); k.drum(x - 2, 1.2, z + dz, 0.55, 0.1, 0xf3e2c0); k.drum(x - 2, 0.4, z + dz + 1.4, 0.55, 1, 0x9a9aa8); k.drum(x - 2, 1.4, z + dz + 1.4, 0.42, 0.1, 0xf3e2c0); k.person(x - 4, z + dz + 0.7, Math.PI / 2, { shirt: 0xff9933, bottom: 0xffffff, hair: 0x111111, hairStyle: dz < 0 ? 'corto' : 'largo' }, 0.4); }
      [0xff4fa3, 0xffd23f, 0x2ee6d6, 0x6be36b].forEach((c, i) => { const s = 3.4 - i * 0.8; k.box(s, 0.02, s, c, x + 5, 0.08 + i * 0.02, z + 8, { ry: i * 0.78 }); });
    } },
    { name: 'Santuario de Elefantes', sub: 'Gigantes amables', icon: '🐘', color: '#7a8a9a', build(k, x, z) {
      k.water(x + 3, z - 11, x + 11, z - 3); k.animal('elephant', x + 2, z - 1, -1.57); k.animal('elephant', x + 6, z + 6, -2); const baby = k.animal('elephant', x, z + 7, -1.2); baby.scale.setScalar(0.55);
      for (const [dx, dz] of [[9, 2], [9, 10], [-3, -9]]) k.oak(x + dx, z + dz, 0.8);
    } },
    { name: 'Fiesta Holi', sub: 'La fiesta de los colores', icon: '🎨', color: '#ff4fa3', build(k, x, z) {
      const cols = [0xff2e8a, 0xffd23f, 0x2d9cff, 0x2ecc71, 0xa855f7, 0xff7a1a];
      for (let i = 0; i < 6; i++) { const px = x - 10 + i * 4; k.drum(px, 0, z, 0.9, 0.9, 0x8a5a2b); k.box(1.4, 0.6, 1.4, cols[i], px, 1.15, z); k.box(0.7, 0.4, 0.7, cols[i], px, 1.6, z); k.solid(px, z, 1.8, 1.8, 1.8); }
      const puff = [...Array(40)].map((_, i) => k.mesh(0.45, 0.45, 0.45, cols[i % 6], x, 2, z, false));
      k.anim((dt, t) => puff.forEach((m, i) => { const u = (t * 0.45 + i / 40) % 1; m.position.set(x - 10 + (i % 6) * 4 + Math.sin(i * 7) * 2 * u, 1.6 + Math.sin(u * Math.PI) * 5, z + Math.cos(i * 5) * 3 * u); m.scale.setScalar(Math.max(0.02, 0.45 * (1 - u * 0.6))); }));
      k.house(x, z + 9, 14, 4, 2, 0xffb6c9, 0xa855f7);
    } },
  ],
  say: { mom: ['¡Hola, {me}! «Namaste» es un saludo, juntando las manos.'], dad: ['¡Hola, {me}! En la India se inventó el número cero como lo usamos hoy.'], sister: ['¡Hola, {me}! El pavo real es el ave nacional de la India.'] },
  missions: [
    { title: 'El palacio blanco', offer: ['¡Namaste, {me}! Te damos la bienvenida a la India.', 'Vamos a ver el Taj Mahal, blanco y brillante.'], line: '🕌 Ve al Taj Mahal', label: 'Mirar el Taj Mahal 🕌', arrive: ['Un emperador lo mandó construir en recuerdo de su esposa.'], text: 'Conociste el Taj Mahal.', info: '🕌 Está en la ciudad de Agra.' },
    { title: 'El Fuerte Rojo', offer: ['¡{me}! Ahora el castillo de piedra roja.'], line: '🏰 Ve al Fuerte Rojo', label: 'Entrar al Fuerte Rojo 🏰', arrive: ['¡Qué murallas! Mira los pavos reales en la entrada.'], text: 'Visitaste el Fuerte Rojo.', info: '🏰 El Fuerte Rojo está en Delhi.' },
    { title: 'Ritmo de tabla', offer: ['¡{me}! Las tablas son dos tambores. ¡Vamos a tocarlas!'], line: '🪘 Ve a la Escuela de Tabla', label: 'Tocar la tabla 🪘', arrive: ['Toca cuando la barra pase por lo verde: ¡dha, dhin, dhin, dha!'], text: 'Tocaste la tabla.', game: { title: '¡Tabla!', icon: '🪘', actor: '✋', btn: '¡Dha!', hit: '🎶 ¡Qué ritmo!', miss: '¡Casi! Otra vez', col: '#a855f7', say: 'Toca cuando la barra pase por lo verde.' } },
    { title: 'Flores de loto', thing: 'la flor de loto', icon: '🪷', color: 0xff6fb5, color2: 0xffd23f, offer: ['¡{me}! ¿Buscas 3 flores de loto para una guirnalda?'], line: '🪷 Busca las flores de loto', arrive: ['¡Preciosas! El loto es la flor nacional de la India.'], text: 'Encontraste las 3 flores de loto.' },
    { title: 'Los elefantes', offer: ['¡{me}! En el santuario hay una familia de elefantes.'], line: '🐘 Ve al santuario de elefantes', label: 'Saludar a los elefantes 🐘', arrive: ['¡Hay un bebé! Los elefantes cuidan mucho a sus crías.'], text: 'Conociste a la familia de elefantes.', info: '🐘 Un santuario protege a los animales.' },
    { title: 'Holi', offer: ['¡{me}! Terminamos con Holi, ¡la fiesta de los colores!'], line: '🎨 Ve a la fiesta Holi', label: 'Jugar con colores 🎨', arrive: ['En Holi la gente se lanza polvos de colores para celebrar la primavera.'], text: 'Celebraste Holi con la familia y {dog}.', info: '🎨 Holi celebra la llegada de la primavera.', partyLine: '🎉 ¡Ve a la gran fiesta!', party: '¡Colores para todos!' },
  ],
  quiz: {
    a: [['¿De qué color es el Taj Mahal?', 'What color is the Taj Mahal?', ['Blanco', 'White'], ['Negro', 'Black'], ['Verde', 'Green'], 'Es de mármol blanco.', 'It is made of white marble.'],
      ['¿En qué siglo se construyó el Taj Mahal?', 'In which century was the Taj Mahal built?', ['Siglo XVII', '17th century'], ['Siglo XX', '20th century'], ['Siglo I', '1st century'], 'Entre 1632 y 1653: siglo XVII.', 'Between 1632 and 1653: 17th century.']],
    b: [['¿De qué color es el Fuerte Rojo?', 'What color is the Red Fort?', ['Rojo', 'Red'], ['Azul', 'Blue'], ['Blanco', 'White'], '¡Rojo, como su nombre!', 'Red, like its name!'],
      ['¿Cuál es la capital de la India?', 'What is the capital of India?', ['Nueva Delhi', 'New Delhi'], ['Agra', 'Agra'], ['Pekín', 'Beijing'], 'Nueva Delhi.', 'New Delhi.']],
    c: [['¿Qué es la tabla?', 'What is a tabla?', ['Un par de tambores', 'A pair of drums'], ['Una mesa', 'A table'], ['Un barco', 'A boat'], 'Dos tambores que se tocan con las manos.', 'Two drums played with the hands.'],
      ['¿Qué número importantísimo se desarrolló en la India?', 'Which very important number was developed in India?', ['El cero', 'Zero'], ['El siete', 'Seven'], ['El cien', 'One hundred'], 'El cero cambió las matemáticas.', 'Zero changed mathematics.']],
    x: [['¿Cuál es el ave nacional de la India?', 'What is India’s national bird?', ['El pavo real', 'The peacock'], ['El pingüino', 'The penguin'], ['La gallina', 'The hen'], 'El pavo real.', 'The peacock.'],
      ['¿Qué juego de tablero nació en la India?', 'Which board game was born in India?', ['El ajedrez', 'Chess'], ['El fútbol de mesa', 'Table football'], ['El bingo', 'Bingo'], 'El ajedrez viene del chaturanga indio.', 'Chess comes from the Indian chaturanga.']],
    d: [['¿Qué usa el elefante para tomar agua?', 'What does an elephant use to get water?', ['La trompa', 'Its trunk'], ['Las orejas', 'Its ears'], ['La cola', 'Its tail'], 'Aspira con la trompa y la lleva a la boca.', 'It sucks water into its trunk and pours it in its mouth.'],
      ['¿Qué clase de animal es el elefante?', 'What kind of animal is an elephant?', ['Mamífero', 'Mammal'], ['Reptil', 'Reptile'], ['Ave', 'Bird'], 'Es un mamífero: la cría toma leche.', 'A mammal: babies drink milk.']],
    e: [['¿Qué se lanza en la fiesta Holi?', 'What do people throw at Holi?', ['Polvos de colores', 'Colored powders'], ['Zapatos', 'Shoes'], ['Piedras', 'Rocks'], '¡Colores!', 'Colors!'],
      ['¿En qué continente está la India?', 'Which continent is India on?', ['Asia', 'Asia'], ['África', 'Africa'], ['Europa', 'Europe'], 'En el sur de Asia.', 'In South Asia.']],
  },
};

// India: paseo en elefante, ritmo de tabla, baño al elefante, lluvia de colores y rangoli en el Taj Mahal.
const GARLAND = (add) => { add(0.15, 1.2, 0.15, 0x8a5a2b, 0, 0.6, 0); for (const [x, y] of [[-0.45, 1.6], [0.45, 1.6], [-0.3, 1.1], [0.3, 1.1], [0, 0.9]]) add(0.35, 0.35, 0.35, 0xff9f1c, x, y, 0); };
const PARTY = [0, 30];

export default propio(base, {
  spawn: { x: 0, z: 14 }, radio: { x: -7, z: 13 }, home: { mom: [-3, 10], dad: [3, 10], sister: [-6, 13] }, party: PARTY, trees: 30, flowers: true,
  at: [[0, -38, 16, -26], [-36, -30, -34, -16], [-36, 22, -30, 37, Math.PI / 2], [30, 24, 20, 40, -Math.PI / 2], [34, -22, 24, -10]],
  terrain(k) {
    k.road(-30, -4, 34, 2, 0xc9895a); k.road(-3, -24, 3, 24, 0xc9895a);
    for (const [x, z] of [[-16, 12], [14, -16]]) { k.water(x - 6, z - 5, x + 6, z + 5); for (let i = 0; i < 7; i++) { const px = x - 4 + (i % 4) * 2.6, pz = z - 3 + (i % 3) * 2.8; k.box(1.1, 0.08, 1.1, 0x2e9d5b, px, 0.12, pz); k.box(0.45, 0.35, 0.45, 0xff6fae, px, 0.32, pz); } }
  },
  extra(k) { k.board('Namaste', 'Bienvenidos a la India', 11, 8, 0); },
  mount: { home: [9, 14], ry: -1.2, speed: 1.35, lift: 2.9, bob: 0.1, r: 4, on: 'Subir al elefante 🐘', off: 'Bajar del elefante 🐘', msg: '🐘 ¡Qué alto! Despacio y con calma',
    model(add) { add(2.1, 1.7, 2.6, 0x9aa3ad, 0, 2, 0); for (const [x, z] of [[-0.65, 0.9], [0.65, 0.9], [-0.65, -0.9], [0.65, -0.9]]) add(0.6, 1.2, 0.6, 0x8a939d, x, 0.6, z); add(2.15, 0.2, 1.3, 0xd6246e, 0, 2.95, 0); add(2.2, 0.4, 0.1, 0xffc928, 0, 2.7, -0.1); add(1.3, 1.3, 1, 0x9aa3ad, 0, 2.6, 1.7); for (const s of [-1, 1]) { add(0.16, 1.2, 0.9, 0x8a939d, s * 0.82, 2.65, 1.5); add(0.13, 0.13, 0.7, 0xf6efe0, s * 0.42, 2, 2.5); add(0.14, 0.14, 0.05, 0x111111, s * 0.4, 2.85, 2.22); } add(0.4, 1.3, 0.4, 0x9aa3ad, 0, 1.6, 2.35); } },
  missions: [
    gather({ title: 'Paseo en elefante', icon: '🌼', how: 'Recoge guirnaldas en elefante', giver: 'mom', what: 'Guirnaldas', radius: 3.4,
      offer: ['¡Namaste, {me}! Te damos la bienvenida a la India.', 'Súbete al elefante y junta 4 guirnaldas de flores para la fiesta.'],
      points: [[24, -1], [-24, -1], [0, -20], [0, 22]], drop: GARLAND, needMount: '🐘 Las guirnaldas se recogen montada en el elefante', quiz: 'x', text: 'Paseaste en elefante por la India.' }),
    spot({ title: 'La escuela de tabla', icon: '🪘', how: 'Repite el ritmo de la tabla', giver: 'sister',
      offer: ['¡{me}! La tabla son dos tambores que se tocan con los dedos.', 'Mira y repite el ritmo.'], line: '🪘 Ve a la Escuela de Tabla', at: [-33, 22], label: 'Tocar la tabla 🪘', quiz: 'c',
      play: (p) => rhythmGame(p, { title: '🪘 La tabla', help: 'Mira qué tambores brillan y tócalos en el mismo orden.', pads: ['🪘', '🥁', '🔔', '🪈'], win: '¡Qué buen ritmo!' }), text: 'Aprendiste un ritmo de tabla.' }),
    spot({ title: 'El baño del elefante', icon: '🚿', how: 'Lava al elefante bebé', giver: 'dad',
      offer: ['¡{me}! El elefante bebé jugó en el barro.', 'Ve al santuario y lávalo con cariño.'], line: '🐘 Ve al Santuario de Elefantes', at: [26, 29], label: 'Bañar al elefante 🚿', quiz: 'd',
      play: (p) => brushGame(p, '🐘', 'al elefante', { title: '🚿 A bañarse', help: 'Frota con tu dedo para quitar todo el barro.', colors: ['#7a5230', '#8a5f3a'], back: '#8fd2f5', win: '¡Quedó limpiecito!' }), text: 'Bañaste al elefante bebé.' }),
    spot({ title: 'Lluvia de colores', icon: '🎨', how: 'Atrapa los colores de Holi', giver: 'mom',
      offer: ['¡{me}! En la fiesta Holi todo el mundo juega con polvos de colores.', 'Atrápalos con tu cubeta.'], line: '🎨 Ve a la Fiesta Holi', at: [34, -18], label: 'Jugar Holi 🎨', quiz: 'b',
      play: (p) => catchGame(p, { title: '🎨 Holi', help: 'Mueve la cubeta con tu dedo y atrapa los colores.', falls: ['🔴', '🟡', '🔵', '🟢', '🟣', '🟠'], basket: '🪣', bg: ['#ffe3ee', '#d9925a'], win: '¡Feliz Holi!' }), text: 'Celebraste la fiesta de los colores.' }),
    spot({ title: 'El rangoli', icon: '🌸', how: 'Dibuja un rangoli en el Taj Mahal', giver: 'dad',
      offer: ['¡{me}! El rangoli es un dibujo de colores que se hace en el suelo para dar la bienvenida.', 'Vamos a hacer uno junto al Taj Mahal.'], line: '🌸 Ve al Taj Mahal', at: [0, -32], label: 'Hacer un rangoli 🌸', quiz: 'a',
      play: (p) => paintGame(p, { title: '🌸 El rangoli', help: 'Elige un color y copia la mitad izquierda, como en un espejo.', colors: ['#ff2e8a', '#ff9f1c', '#2ecc71'], win: '¡Un rangoli precioso!' }), text: 'Creaste un rangoli junto al Taj Mahal.' }),
    fiesta({ title: 'La gran fiesta', icon: '🎆', how: 'Celebra con colores', giver: 'sister', offer: ['¡{me}! Lo lograste todo. ¡Hagamos una fiesta!'], line: '🎉 Ve a la fiesta', party: '¡A llenarnos de colores!', text: 'Celebraste en la India con la familia y {dog}.' }, PARTY),
  ],
});
