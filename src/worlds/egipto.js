// Egipto: pirámides de Giza, la Esfinge, la faluca del Nilo, templo con obeliscos y museo.
import { define, stripes, star } from './define.js';

export default define({
  id: 'egipto', name: 'Egipto', icon: '🐫', country: 'Egipto', continent: 'África', lat: 30.0, lon: 31.2,
  music: 'oud', musicMsg: '🪘 ¡Música del Nilo!', sky: 0x9fd8ff, fog: 0xf7ead0, ground: [0xf0d28a, 0xe9c97e], outside: 0xe5c374, accent: 0xc8952f, plaza: 0xfff0c8, street: 0xb89a68, flowers: false,
  flagPaint: (g, w, h) => { stripes('h', [['#ce1126'], ['#ffffff'], ['#000000']])(g, w, h); star(g, w / 2, h / 2, 28, '#c09300', 8); },
  welcome: 'BIENVENIDOS A EGIPTO', welcomeSub: 'La tierra de los faraones',
  tree: (k, x, z, n) => (n % 2 ? k.palm(x, z, 5) : n % 6 === 0 ? k.cactus(x, z) : k.palm(x, z, 7)),
  places: [
    { name: 'Pirámides de Giza', sub: 'Unos 4.500 años', icon: '🔺', color: '#c8952f', build(k, x, z) {
      k.pyramid(x - 4, z - 3, 17, 14, 0xd9b05a, 0xcfa44e, 14); k.pyramid(x + 11, z - 7, 11, 9, 0xd9b05a, 0xcfa44e, 9); k.pyramid(x + 9, z + 6, 6, 5, 0xd9b05a, 0xcfa44e, 6);
      k.animal('camel', x - 12, z + 9, 1.2); k.animal('camel', x, z + 9, -1.4);
    } },
    { name: 'La Esfinge', sub: 'Cuerpo de león, cara de persona', icon: '🦁', color: '#b98a3c', build(k, x, z) {
      const c = 0xd2a654; k.box(6, 3, 12, c, x, 1.5, z - 3); k.solid(x, z - 3, 6, 12, 99); for (const dx of [-2, 2]) { k.box(1.6, 1.2, 6, c, x + dx, 0.6, z + 5); k.solid(x + dx, z + 5, 1.6, 6, 99); }
      k.box(3.4, 3.4, 3, c, x, 4.6, z + 1.5); k.box(4.6, 3.2, 2, 0xc8952f, x, 5, z + 0.9); k.box(5.2, 0.6, 2.2, 0x2d6bd6, x, 6.2, z + 0.9); k.box(3, 0.9, 3, c, x, 6.9, z + 1.4);
      for (const dx of [-0.8, 0.8]) k.box(0.6, 0.35, 0.1, 0x3d2b1f, x + dx, 5.1, z + 3.05); k.box(1.4, 0.3, 0.1, 0x9a6a3a, x, 3.8, z + 3.05); k.box(0.7, 1, 0.4, 0xc8952f, x, 2.8, z + 3.1);
    } },
    { name: 'El río Nilo', sub: 'Paseo en faluca', icon: '⛵', color: '#2bb8e8', build(k, x, z) {
      k.water(x - 14, z - 14, x + 2, z + 14); k.paving(x + 2, z - 14, x + 5, z + 14, 0x6bbf4a, 0.08); for (const dz of [-12, -6, 6, 12]) k.palm(x + 3.5, z + dz, 6); k.box(3, 0.3, 2, 0x8a5a2b, x + 2, 0.3, z);
      const boat = [[2, 0.8, 5, 0x8a5a2b, 0.5], [0.2, 7, 0.2, 0x6b4a2a, 4.2], [0.08, 4, 2.6, 0xfff8ea, 4.6]].map(([w, h, d, c, y]) => k.mesh(w, h, d, c, x - 4, y, z));
      k.anim((dt, t) => { const dz = Math.sin(t * 0.25) * 9; boat[0].position.z = z + dz; boat[1].position.z = z + dz; boat[2].position.z = z + dz + 1.2; });
    } },
    { name: 'El Templo', sub: 'Obeliscos y columnas', icon: '🏛️', color: '#d9b05a', build(k, x, z) {
      k.house(x + 8, z, 4, 8, 20, 0xe0bd72); for (let i = 0; i < 5; i++) { const pz = z - 8 + i * 4; k.drum(x + 3, 0, pz, 0.8, 6, 0xe8cc8a); k.box(2.2, 0.8, 2.2, 0x2e9d8a, x + 3, 6.4, pz); k.solid(x + 3, pz, 1.8, 1.8, 99); } k.box(3, 1, 20, 0xc8952f, x + 3, 7.3, z);
      for (const dz of [-10, 10]) { k.box(1.6, 12, 1.6, 0xdab35f, x - 5, 6, z + dz); k.pyramid(x - 5, z + dz, 0, 0, 0xffc928); k.box(1.1, 0.8, 1.1, 0xffc928, x - 5, 12.4, z + dz); k.box(0.6, 0.6, 0.6, 0xffc928, x - 5, 13.1, z + dz); k.solid(x - 5, z + dz, 2, 2, 99); }
      k.paint((g, w, h) => { g.fillStyle = '#e8cc8a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a4a2a'; g.font = '42px serif'; g.textAlign = 'center'; ['𓂀 𓋹 𓆣', '𓅓 𓇳 𓃭', '𓊽 𓂋 𓆓'].forEach((s, i) => g.fillText(s, w / 2, 52 + i * 56)); }, 6, 4.5, x + 5.9, 4, z, -Math.PI / 2);
    } },
    { name: 'Museo Egipcio', sub: 'El tesoro de Tutankamón', icon: '👑', color: '#2d6bd6', build(k, x, z) {
      k.house(x, z + 4, 22, 7, 7, 0xd98a6a, 0xf2e2c0); for (const dx of [-7, -3.5, 3.5, 7]) k.box(1, 6, 1, 0xf2e2c0, x + dx, 3, z + 0.3); k.box(3, 4, 0.2, 0x3d2b1f, x, 2, z + 0.4);
      k.paint((g, w, h) => { g.fillStyle = '#10234f'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9b930'; g.beginPath(); g.moveTo(40, 190); g.lineTo(62, 30); g.lineTo(194, 30); g.lineTo(216, 190); g.fill(); g.fillStyle = '#1f4fa8'; for (let y = 50; y < 185; y += 22) { g.fillRect(44, y, 48, 10); g.fillRect(164, y, 48, 10); } g.fillStyle = '#f2cf73'; g.beginPath(); g.ellipse(128, 100, 40, 54, 0, 0, 7); g.fill(); g.fillStyle = '#222'; g.fillRect(100, 84, 20, 8); g.fillRect(136, 84, 20, 8); g.fillRect(110, 128, 36, 6); g.fillStyle = '#1f4fa8'; g.fillRect(120, 154, 16, 36); }, 4.4, 3.3, x, 9.4, z + 0.4, Math.PI);
    } },
  ],
  say: { mom: ['¡Hola, {me}! Los antiguos egipcios escribían con dibujos llamados jeroglíficos.'], dad: ['¡Hola, {me}! Casi todo Egipto es desierto: la gente vive cerca del Nilo.'], sister: ['¡Hola, {me}! Los gatos eran muy queridos en el antiguo Egipto.'] },
  missions: [
    { title: 'Las pirámides', offer: ['¡Hola, {me}! Te damos la bienvenida a Egipto, en África.', '¡Mira esos triángulos gigantes! Vamos a las pirámides.'], line: '🔺 Ve a las pirámides de Giza', label: 'Mirar las pirámides 🔺', arrive: ['Se construyeron con millones de bloques de piedra, ¡como en este juego!'], text: 'Conociste las pirámides de Giza.', info: '🔺 La más grande es la del faraón Keops.' },
    { title: 'El guardián de arena', offer: ['¡{me}! Hay una estatua con cuerpo de león. ¿La ves?'], line: '🦁 Ve a la Esfinge', label: 'Saludar a la Esfinge 🦁', arrive: ['La Esfinge cuida las pirámides desde hace miles de años.'], text: 'Saludaste a la Esfinge.', info: '🦁 Fue tallada en roca.' },
    { title: 'La faluca', offer: ['¡{me}! Vamos a navegar por el Nilo en una faluca, un velero.'], line: '⛵ Ve al río Nilo', label: 'Remar en la faluca ⛵', arrive: ['Rema cuando la barra pase por lo verde.'], text: 'Remaste por el río Nilo.', game: { title: '¡A remar!', icon: '⛵', actor: '🚣', btn: '¡Rema!', hit: '🌊 ¡Avanzamos!', miss: '¡Chapuzón! Otra', col: '#1f4fa8', say: 'Toca cuando la barra pase por lo verde.' } },
    { title: 'Escarabajos de la suerte', thing: 'el escarabajo', icon: '🪲', color: 0x1f9d8a, color2: 0xffc928, offer: ['¡{me}! Se perdieron 3 amuletos de escarabajo. ¿Los buscas?'], line: '🪲 Busca los escarabajos', arrive: ['¡Muy bien! El escarabajo era un amuleto muy especial.'], text: 'Encontraste los 3 escarabajos.' },
    { title: 'El templo', offer: ['¡{me}! En el templo hay dibujos secretos en la pared.'], line: '🏛️ Ve al templo de los obeliscos', label: 'Leer los jeroglíficos 📜', arrive: ['Estos dibujos son letras: ¡jeroglíficos!'], text: 'Descubriste los jeroglíficos.', info: '📜 Un obelisco es un pilar alto con punta.' },
    { title: 'El tesoro del faraón', offer: ['¡{me}! Terminamos en el museo, donde brilla una máscara de oro.'], line: '👑 Ve al Museo Egipcio', label: 'Ver el tesoro 👑', arrive: ['¡Es la máscara del joven faraón Tutankamón!'], text: 'Celebraste en Egipto con la familia y {dog}.', info: '👑 La tumba de Tutankamón se descubrió en 1922.', partyLine: '🎉 ¡Ve a la fiesta del desierto!', party: '¡Fiesta bajo las estrellas!' },
  ],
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
});
