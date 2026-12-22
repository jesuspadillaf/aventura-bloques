// París, Francia: Torre Eiffel, Arco del Triunfo, crepas, el Louvre y Notre-Dame.
import { define, stripes } from './define.js';

export default define({
  id: 'paris', name: 'París', icon: '🗼', country: 'Francia', continent: 'Europa', lat: 48.86, lon: 2.35,
  music: 'musette', musicMsg: '🪗 ¡Vals de París!', sky: 0xa6d4ff, ground: [0x63c46a, 0x58b860], accent: 0x0055a4, plaza: 0xe9e2d0,
  flagPaint: stripes('v', [['#0055a4'], ['#ffffff'], ['#ef4135']]),
  welcome: 'BIENVENUE À PARIS', welcomeSub: 'Bienvenidos a París · Francia',
  tree: (k, x, z, n) => (n % 2 ? k.oak(x, z, 0.75) : k.tree(x, z, 0x4fae57, 0.9)),
  places: [
    { name: 'Torre Eiffel', sub: 'La torre de hierro', icon: '🗼', color: '#8a6d4a', build(k, x, z) {
      const c = 0x7a5a42; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { for (let i = 0; i < 6; i++) { const r = 7 - i * 0.85; k.box(1.3, 1.9, 1.3, c, x + sx * r, 0.9 + i * 1.8, z + sz * r); } k.solid(x + sx * 7, z + sz * 7, 1.6, 1.6, 99); }
      k.box(8.4, 0.7, 8.4, c, x, 11, z); for (let i = 0; i < 8; i++) k.box(5 - i * 0.45, 1.7, 5 - i * 0.45, i % 2 ? c : 0x8a684e, x, 12.2 + i * 1.7, z); k.box(3, 0.5, 3, c, x, 26, z); k.box(0.35, 4, 0.35, c, x, 28, z); k.glow(0.6, 0.6, 0.6, 0xfff2a0, x, 30.3, z);
    } },
    { name: 'Arco del Triunfo', sub: 'Napoleón lo mandó construir', icon: '🏛️', color: '#c9b68a', build(k, x, z) {
      const c = 0xe6d8b4; for (const dx of [-5, 5]) { k.box(4, 9, 5, c, x + dx, 4.5, z); k.solid(x + dx, z, 4, 5, 99); k.box(2, 3, 0.2, 0xcdbb90, x + dx, 4, z + 2.6); } k.box(14, 3, 5, c, x, 10.5, z); k.box(14.6, 0.5, 5.6, 0xcdbb90, x, 12.2, z); k.box(6, 1.2, 4, c, x, 13, z);
    } },
    { name: 'La Crepería', sub: 'Crêpes y baguettes', icon: '🥞', color: '#e07a5f', build(k, x, z) {
      k.house(x - 6, z, 5, 5, 11, 0xf6e7c8, 0x5a6b80); for (let i = 0; i < 9; i++) k.box(1.6, 0.25, 1.2, i % 2 ? 0xef4135 : 0xffffff, x - 3, 3.5, z - 4.8 + i * 1.2);
      k.box(3, 1.1, 6, 0x8a5a2b, x, 0.55, z); k.solid(x, z, 3, 6, 1.1); k.box(1.4, 0.15, 1.4, 0x222222, x, 1.18, z - 1.5); k.box(1.2, 0.08, 1.2, 0xf2c14e, x, 1.3, z - 1.5); for (let i = 0; i < 4; i++) k.box(0.25, 0.25, 1.4, 0xd9953b, x - 0.4 + i * 0.3, 1.25, z + 1.6);
      k.person(x - 2.2, z, Math.PI / 2, { shirt: 0xffffff, bottom: 0x222222, hairStyle: 'corto', accessory: 'gorra', accColor: 0x0055a4 }); k.table(x + 4, z + 8, 0xef4135);
    } },
    { name: 'Museo del Louvre', sub: 'La pirámide de cristal', icon: '🖼️', color: '#5fa8d3', build(k, x, z) {
      k.house(x + 8, z, 5, 7, 18, 0xe8d9b6, 0x5a6b80); for (let i = 0; i < 8; i++) k.box(0.1, 1.6, 1, 0x3a5a8c, x + 5.45, 3, z - 7 + i * 2);
      for (let i = 0; i < 10; i++) { const w = 9 * (1 - i / 10); k.box(w, 0.55, w, i % 2 ? 0xbfe9ff : 0x8fd2f5, x - 1.5, 0.27 + i * 0.55, z); } k.solid(x - 1.5, z, 8, 8, 99);
      k.paint((g, w, h) => { g.fillStyle = '#c8952f'; g.fillRect(0, 0, w, h); g.fillStyle = '#5d7a55'; g.fillRect(16, 16, w - 32, h - 32); g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(w / 2, 92, 52, 66, 0, 0, 7); g.fill(); g.fillRect(w / 2 - 66, 140, 132, 40); g.fillStyle = '#e8c39a'; g.beginPath(); g.ellipse(w / 2, 88, 32, 42, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a10'; g.fillRect(w / 2 - 18, 76, 10, 6); g.fillRect(w / 2 + 8, 76, 10, 6); g.strokeStyle = '#8a3b2a'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, 96, 16, 0.5, 2.6); g.stroke(); }, 3, 2.25, x + 5.4, 5, z + 10, -Math.PI / 2);
    } },
    { name: 'Notre-Dame', sub: 'La catedral junto al Sena', icon: '⛪', color: '#9a8f80', build(k, x, z) {
      k.water(x - 17, z - 8, x + 17, z - 6); const c = 0xd9ceb8; k.house(x, z + 4, 10, 8, 8, c, 0x5a6470); for (const dx of [-5, 5]) { k.house(x + dx, z + 1, 4, 13, 4, c); k.box(4.4, 0.5, 4.4, 0xbfb39a, x + dx, 13.2, z + 1); k.box(1.2, 3, 0.1, 0x3a4a6a, x + dx, 10, z - 1.05); }
      k.box(2.4, 3.4, 0.2, 0x6b3a1f, x, 1.7, z - 0.1); k.sign('✿', '', x, 6, z - 0.2, Math.PI, 2.6, '#3b2a7a', '#ff9ad5'); k.box(0.5, 6, 0.5, 0x5a6470, x, 12, z + 5);
    } },
  ],
  say: { mom: ['¡Hola, {me}! En París se habla francés. «Bonjour» significa buenos días.'], dad: ['¡Hola, {me}! El río Sena cruza París y tiene muchos puentes.'], sister: ['¡Hola, {me}! «Merci» significa gracias.'] },
  missions: [
    { title: 'La torre de hierro', offer: ['¡Bonjour, {me}! Te damos la bienvenida a París, la capital de Francia.', '¿Ves la torre altísima? ¡Vamos a la Torre Eiffel!'], line: '🗼 Ve a la Torre Eiffel', label: 'Mirar la Torre Eiffel 🗼', arrive: ['Mide unos 330 metros y está hecha de hierro.'], text: 'Conociste la Torre Eiffel.', info: '🗼 Se construyó para la Exposición Universal de 1889.' },
    { title: 'El gran arco', offer: ['¡{me}! Al otro lado está el Arco del Triunfo.'], line: '🏛️ Ve al Arco del Triunfo', label: 'Cruzar el Arco del Triunfo 🏛️', arrive: ['¡Pasa por debajo! Es uno de los arcos más famosos del mundo.'], text: 'Cruzaste el Arco del Triunfo.', info: '🏛️ Se terminó en 1836.' },
    { title: 'Crêpes voladoras', offer: ['¡{me}! Huele riquísimo. ¡Vamos a voltear crêpes!'], line: '🥞 Ve a La Crepería', label: 'Voltear crêpes 🥞', arrive: ['Voltea la crêpe cuando la barra pase por lo verde.'], text: 'Volteaste crêpes como en París.', game: { title: '¡Crêpes!', icon: '🥞', actor: '🍳', btn: '¡Voltea!', hit: '🥞 ¡Voilà!', miss: '¡Se cayó! Otra', col: '#0055a4', say: 'Toca cuando la barra pase por lo verde.' } },
    { title: 'Baguettes perdidas', thing: 'la baguette', icon: '🥖', color: 0xd9953b, color2: 0xf2c14e, offer: ['¡{me}! Al panadero se le cayeron 3 baguettes. ¿Las recoges?'], line: '🥖 Busca las baguettes', arrive: ['¡Merci! La baguette es el pan más famoso de Francia.'], text: 'Recogiste las 3 baguettes.' },
    { title: 'El museo famoso', offer: ['¡{me}! En el Louvre vive una señora de sonrisa misteriosa.'], line: '🖼️ Ve al Museo del Louvre', label: 'Entrar al Louvre 🖼️', arrive: ['¡Es la Mona Lisa! La pintó Leonardo da Vinci. Aquí ves una copia de juguete.'], text: 'Visitaste el Louvre y la Mona Lisa.', info: '🖼️ La pirámide de cristal es de 1989.' },
    { title: 'Noche en París', offer: ['¡{me}! Terminamos en Notre-Dame, junto al río.'], line: '⛪ Ve a Notre-Dame', label: 'Mirar Notre-Dame ⛪', arrive: ['Hubo un incendio en 2019 y la restauraron. ¡Reabrió en 2024!'], text: 'Celebraste en París con la familia y {dog}.', info: '⛪ Su construcción empezó en 1163.', partyLine: '🎉 ¡Ve a la fiesta de París!', party: '¡Que suene el acordeón!' },
  ],
  quiz: {
    a: [['¿De qué está hecha la Torre Eiffel?', 'What is the Eiffel Tower made of?', ['De hierro', 'Iron'], ['De madera', 'Wood'], ['De galleta', 'Cookie'], 'De hierro, con miles de piezas.', 'Of iron, with thousands of pieces.'],
      ['¿En qué año se inauguró la Torre Eiffel?', 'What year did the Eiffel Tower open?', ['1889', '1889'], ['1492', '1492'], ['2001', '2001'], 'En 1889, para una Exposición Universal.', 'In 1889, for a World’s Fair.']],
    b: [['¿Qué forma tiene el Arco del Triunfo?', 'What is the shape of the Arc de Triomphe?', ['Una puerta grande', 'A big gateway'], ['Una pelota', 'A ball'], ['Un barco', 'A ship'], 'Es un arco enorme.', 'It is a huge arch.'],
      ['¿Quién mandó construir el Arco del Triunfo?', 'Who ordered the Arc de Triomphe to be built?', ['Napoleón', 'Napoleon'], ['Simón Bolívar', 'Simón Bolívar'], ['Un faraón', 'A pharaoh'], 'Napoleón lo encargó en 1806.', 'Napoleon ordered it in 1806.']],
    c: [['¿Cómo se dice «hola» o «buenos días» en francés?', 'How do you say hello in French?', ['Bonjour', 'Bonjour'], ['Ciao', 'Ciao'], ['Oi', 'Oi'], '¡Bonjour!', 'Bonjour!'],
      ['Haces 24 crêpes para 8 personas. ¿Cuántas le tocan a cada una?', 'You make 24 crêpes for 8 people. How many each?', ['3', '3'], ['4', '4'], ['2', '2'], '24 ÷ 8 = 3.', '24 ÷ 8 = 3.']],
    x: [['¿Qué es una baguette?', 'What is a baguette?', ['Un pan largo', 'A long loaf of bread'], ['Un zapato', 'A shoe'], ['Un pez', 'A fish'], 'Un pan largo y crujiente.', 'A long, crusty bread.'],
      ['¿Qué colores tiene la bandera de Francia?', 'What colors is the French flag?', ['Azul, blanco y rojo', 'Blue, white and red'], ['Verde y amarillo', 'Green and yellow'], ['Negro y naranja', 'Black and orange'], 'Tres franjas verticales.', 'Three vertical stripes.']],
    d: [['¿Qué famoso cuadro está en el Louvre?', 'Which famous painting is in the Louvre?', ['La Mona Lisa', 'The Mona Lisa'], ['El Pato Feo', 'The Ugly Duckling'], ['Un mapa del metro', 'A subway map'], 'La Mona Lisa, de Leonardo da Vinci.', 'The Mona Lisa, by Leonardo da Vinci.'],
      ['¿De qué país era Leonardo da Vinci?', 'Where was Leonardo da Vinci from?', ['Italia', 'Italy'], ['Francia', 'France'], ['China', 'China'], 'Era italiano y además inventor.', 'He was Italian, and an inventor too.']],
    e: [['¿Qué río pasa por París?', 'Which river runs through Paris?', ['El Sena', 'The Seine'], ['El Orinoco', 'The Orinoco'], ['El Nilo', 'The Nile'], '¡El Sena!', 'The Seine!'],
      ['¿En qué continente está Francia?', 'Which continent is France on?', ['Europa', 'Europe'], ['África', 'Africa'], ['Asia', 'Asia'], 'Francia está en Europa occidental.', 'France is in western Europe.']],
  },
});
