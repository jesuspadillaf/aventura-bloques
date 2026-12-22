// Río de Janeiro, Brasil: Cristo Redentor, Pan de Azúcar, samba, Maracaná y la playa de Copacabana.
import { define, disc } from './define.js';

const flag = (g, w, h) => { g.fillStyle = '#009b3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fedf00'; g.beginPath(); g.moveTo(w / 2, 18); g.lineTo(w - 22, h / 2); g.lineTo(w / 2, h - 18); g.lineTo(22, h / 2); g.fill(); disc(g, w / 2, h / 2, 46, '#002776'); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2 + 55, 68, -2.25, -0.9); g.stroke(); };

export default define({
  id: 'rio', name: 'Río de Janeiro', icon: '🏖️', country: 'Brasil', continent: 'América del Sur', lat: -22.9, lon: -43.2,
  music: 'samba', musicMsg: '🥁 ¡Samba!', sky: 0x72d4ff, ground: [0x38d66b, 0x2ec75f], outside: 0x1fb0d8, accent: 0x009b3a, flagPaint: flag, plaza: 0xf4f1ea,
  welcome: 'BEM-VINDOS AO RIO', welcomeSub: 'Brasil · aquí se habla portugués',
  tree: (k, x, z, n) => (n % 4 === 0 ? k.oak(x, z, 0.8) : k.palm(x, z, 5 + (n % 3))),
  places: [
    { name: 'Cristo Redentor', sub: 'Sobre el cerro Corcovado', icon: '🗿', color: '#5a8f6a', build(k, x, z) {
      k.pyramid(x, z - 2, 16, 9, 0x2f8a4e, 0x277a43, 9); const c = 0xf2f4f6, y = 9;
      k.box(2, 1, 2, 0xc9ced6, x, y + 0.5, z - 2); k.box(1.6, 7, 1.2, c, x, y + 4.5, z - 2); k.box(9, 0.9, 0.9, c, x, y + 6.9, z - 2); k.box(0.7, 1.5, 0.8, c, x - 3.8, y + 6.4, z - 2); k.box(0.7, 1.5, 0.8, c, x + 3.8, y + 6.4, z - 2); k.box(1.1, 1.3, 1.1, c, x, y + 8.7, z - 2);
    } },
    { name: 'Pan de Azúcar', sub: 'El teleférico «bondinho»', icon: '⛰️', color: '#8a6d4a', build(k, x, z) {
      k.water(x - 16, z - 22, x + 16, z - 12); for (let i = 0; i < 9; i++) { const w = 9 - Math.pow(i / 8, 3) * 6; k.box(w, 1.8, w, i % 2 ? 0x8a7a66 : 0x7b6c5a, x + 4, 0.9 + i * 1.8, z - 4); } k.box(3, 0.6, 3, 0x2f8a4e, x + 4, 16.5, z - 4); k.solid(x + 4, z - 4, 9, 9, 99);
      k.house(x - 8, z + 4, 5, 3.4, 4, 0xffffff, 0x009b3a); const cab = k.mesh(2.4, 1.6, 1.6, 0xffc928, x, 6, z);
      k.anim((dt, t) => { const u = 0.5 - Math.cos(t * 0.25) * 0.5; cab.position.set(x - 8 + u * 12, 3.6 + u * 13, z + 4 - u * 8); });
    } },
    { name: 'Escuela de Samba', sub: 'Tambores de carnaval', icon: '🥁', color: '#ff4fa3', build(k, x, z) {
      k.box(10, 0.5, 14, 0xff4fa3, x - 2, 0.25, z); for (let i = 0; i < 9; i++) k.box(0.5, 0.5, 0.5, [0xffd23f, 0x2ee6d6, 0xff4fa3][i % 3], x - 7, 5 + (i % 2) * 0.5, z - 6 + i * 1.5); for (const dz of [-6.5, 6.5]) k.box(0.3, 5, 0.3, 0xffffff, x - 7, 2.5, z + dz);
      [-4, 0, 4].forEach((dz, i) => { k.drum(x - 3, 0.5, z + dz, 0.8, 1.2, [0xffd23f, 0x2d9cff, 0x009b3a][i]); const p = k.person(x - 5, z + dz, Math.PI / 2, { shirt: [0x009b3a, 0xffd23f, 0x2d9cff][i], bottom: 0xffffff, hairStyle: ['cola', 'corto', 'largo'][i], accessory: 'corona' }, 0.5); k.anim((dt, t) => { p.group.position.y = 0.5 + Math.abs(Math.sin(t * 5 + i)) * 0.2; }); });
    } },
    { name: 'Estadio Maracaná', sub: 'El templo del fútbol', icon: '⚽', color: '#2d9cff', build(k, x, z) {
      for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; if (Math.abs(a - Math.PI) < 0.35) continue; const px = x + 2 + Math.cos(a) * 11, pz = z + Math.sin(a) * 12; k.box(2.8, 4, 2.8, i % 2 ? 0xe9edf2 : 0x2d9cff, px, 2, pz); k.solid(px, pz, 2.4, 2.4, 99); }
      k.paving(x - 6, z - 8, x + 10, z + 8, 0x2fb457, 0.07); for (const s of [-1, 1]) { k.box(0.2, 2, 0.2, 0xffffff, x + 2 - 2.2, 1, z + s * 7.6); k.box(0.2, 2, 0.2, 0xffffff, x + 2 + 2.2, 1, z + s * 7.6); k.box(4.6, 0.2, 0.2, 0xffffff, x + 2, 2, z + s * 7.6); } k.box(16, 0.02, 0.15, 0xffffff, x + 2, 0.11, z); k.drum(x + 2, 0.1, z, 0.35, 0.6, 0xffffff);
    } },
    { name: 'Copacabana', sub: 'Playa y mosaico de olas', icon: '🏖️', color: '#ffd166', build(k, x, z) {
      k.paving(x - 16, z - 6, x + 16, z + 3, 0xffe3a3, 0.066); k.water(x - 16, z + 3, x + 16, z + 11);
      for (let i = 0; i < 28; i++) k.box(0.9, 0.03, 0.4, 0x333a44, x - 15 + i * 1.1, 0.12, z - 7.2 + Math.sin(i * 0.8) * 0.5);
      for (const [dx, c] of [[-10, 0xff4fa3], [-5, 0x2d9cff], [6, 0xffd23f], [11, 0x009b3a]]) { k.box(0.15, 2.4, 0.15, 0xffffff, x + dx, 1.2, z - 1); k.box(2.6, 0.2, 2.6, c, x + dx, 2.5, z - 1); k.box(1, 0.1, 2, c, x + dx + 1.6, 0.14, z); }
      k.animal('toucan', x - 13, z - 4, 0.8); k.animal('monkey', x + 14, z - 4, -0.8);
    } },
  ],
  say: { mom: ['¡Hola, {me}! En Brasil se habla portugués. «Oi» significa hola.'], dad: ['¡Hola, {me}! La capital de Brasil es Brasilia, pero antes fue Río.'], sister: ['¡Hola, {me}! «Obrigada» significa gracias.'] },
  missions: [
    { title: 'El Cristo del cerro', offer: ['¡Hola, {me}! Te damos la bienvenida a Río de Janeiro.', 'Mira la estatua enorme con los brazos abiertos. ¡Vamos a verla!'], line: '🗿 Ve al Cristo Redentor', label: 'Mirar el Cristo Redentor 🗿', arrive: ['Mide unos 30 metros y está en la cima del cerro Corcovado.'], text: 'Conociste el Cristo Redentor.', info: '🗿 Es una de las nuevas siete maravillas del mundo.' },
    { title: 'En teleférico', offer: ['¡{me}! Ese cerro con forma de cono es el Pan de Azúcar.'], line: '⛰️ Ve al Pan de Azúcar', label: 'Mirar el teleférico 🚠', arrive: ['El carrito amarillo sube hasta la cima. ¡Se llama «bondinho»!'], text: 'Viste el teleférico del Pan de Azúcar.', info: '🚠 El teleférico funciona desde 1912.' },
    { title: 'Ritmo de samba', offer: ['¡{me}! ¿Escuchas los tambores? ¡Vamos a tocar samba!'], line: '🥁 Ve a la Escuela de Samba', label: 'Tocar el tambor 🥁', arrive: ['Golpea el tambor cuando la barra pase por lo verde.'], text: 'Tocaste samba como en el carnaval.', game: { title: '¡Samba!', icon: '🥁', actor: '🥢', btn: '¡Pum!', hit: '🎶 ¡Qué ritmo!', miss: '¡Fuera de ritmo! Otra', col: '#009b3a', say: 'Toca cuando la barra pase por lo verde.' } },
    { title: 'Conchas de la playa', thing: 'la concha', icon: '🐚', color: 0xffb3c6, color2: 0xfff1c9, offer: ['¡{me}! ¿Buscas 3 conchas para hacer un collar?'], line: '🐚 Busca las conchas', arrive: ['¡Preciosas! Las conchas fueron casitas de animales del mar.'], text: 'Encontraste las 3 conchas.' },
    { title: 'Gol en el Maracaná', offer: ['¡{me}! En Brasil aman el fútbol. ¡Vamos al Maracaná!'], line: '⚽ Ve al estadio Maracaná', label: 'Entrar al Maracaná ⚽', arrive: ['¡Qué estadio tan redondo! Aquí se jugaron dos finales del Mundial.'], text: 'Entraste al Maracaná.', info: '⚽ El Maracaná se inauguró en 1950.' },
    { title: 'Carnaval en la playa', offer: ['¡{me}! Terminamos en Copacabana con un carnaval.'], line: '🏖️ Ve a la playa de Copacabana', label: 'Mirar el mar 🌊', arrive: ['La acera tiene dibujos de olas blancas y negras.'], text: 'Celebraste el carnaval de Río con la familia y {dog}.', info: '🏖️ Copacabana mide unos 4 kilómetros.', partyLine: '🎉 ¡Ve al carnaval!', party: '¡Que empiece el carnaval!' },
  ],
  quiz: {
    a: [['¿Cómo tiene los brazos el Cristo Redentor?', 'How are the arms of Christ the Redeemer?', ['Abiertos', 'Wide open'], ['Cruzados', 'Crossed'], ['En los bolsillos', 'In its pockets'], '¡Abiertos, como un abrazo!', 'Open wide, like a hug!'],
      ['¿Sobre qué cerro está el Cristo Redentor?', 'On which mountain does Christ the Redeemer stand?', ['Corcovado', 'Corcovado'], ['Ávila', 'Ávila'], ['Everest', 'Everest'], 'Está en el Corcovado, a unos 700 metros de altura.', 'It is on Corcovado, about 700 meters high.']],
    b: [['¿Cómo se sube al Pan de Azúcar en el juego?', 'How do you go up Sugarloaf here?', ['En teleférico', 'By cable car'], ['En barco', 'By boat'], ['En cohete', 'By rocket'], 'En un carrito que cuelga de un cable.', 'In a car hanging from a cable.'],
      ['El teleférico abrió en 1912. ¿En qué siglo fue?', 'The cable car opened in 1912. Which century was that?', ['Siglo XX', '20th century'], ['Siglo XV', '15th century'], ['Siglo XXI', '21st century'], 'De 1901 a 2000 es el siglo XX.', '1901 to 2000 is the 20th century.']],
    c: [['¿Qué baile es famoso en el carnaval de Río?', 'Which dance is famous at Rio’s carnival?', ['La samba', 'Samba'], ['El vals', 'Waltz'], ['El tango', 'Tango'], '¡La samba!', 'Samba!'],
      ['¿Qué idioma se habla en Brasil?', 'What language is spoken in Brazil?', ['Portugués', 'Portuguese'], ['Español', 'Spanish'], ['Francés', 'French'], 'Brasil habla portugués.', 'Brazil speaks Portuguese.']],
    x: [['¿Dónde se encuentran las conchas?', 'Where do you find seashells?', ['En la playa', 'On the beach'], ['En la nieve', 'In the snow'], ['En el desierto de hielo', 'On an ice field'], 'El mar las deja en la arena.', 'The sea leaves them on the sand.'],
      ['¿Qué océano baña las playas de Río?', 'Which ocean touches Rio’s beaches?', ['El Atlántico', 'The Atlantic'], ['El Pacífico', 'The Pacific'], ['El Índico', 'The Indian'], 'Brasil mira al océano Atlántico.', 'Brazil faces the Atlantic Ocean.']],
    d: [['¿Qué deporte se juega en el Maracaná?', 'Which sport is played at Maracanã?', ['Fútbol', 'Soccer'], ['Hockey sobre hielo', 'Ice hockey'], ['Golf', 'Golf'], '¡Fútbol!', 'Soccer!'],
      ['¿Qué país ha ganado más Mundiales de fútbol masculino?', 'Which country has won the most men’s soccer World Cups?', ['Brasil', 'Brazil'], ['Egipto', 'Egypt'], ['India', 'India'], 'Brasil ha ganado cinco.', 'Brazil has won five.']],
    e: [['¿Qué animal de pico grande vive en Brasil?', 'Which animal with a big beak lives in Brazil?', ['El tucán', 'The toucan'], ['El pingüino rey', 'The king penguin'], ['El búho nival', 'The snowy owl'], '¡El tucán, con su pico de colores!', 'The toucan, with its colorful beak!'],
      ['¿Cuál es el gran río y selva del norte de Brasil?', 'What is the great river and rainforest in northern Brazil?', ['El Amazonas', 'The Amazon'], ['El Nilo', 'The Nile'], ['El Sena', 'The Seine'], 'La selva amazónica es la más grande del mundo.', 'The Amazon is the largest rainforest in the world.']],
  },
});
