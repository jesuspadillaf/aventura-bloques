// CONTENIDO EN ESPAÑOL — edítalo con libertad, no hace falta tocar el motor.
// Las claves de `words` deben ser las mismas que en en.js (así el modo Bilingüe puede emparejarlas).

// Palabras con dibujo (e = emoji que se muestra como dibujo, w = la palabra)
export const words = {
  sol: { e: '☀️', w: 'SOL' }, pan: { e: '🍞', w: 'PAN' }, pez: { e: '🐟', w: 'PEZ' }, oso: { e: '🐻', w: 'OSO' }, uva: { e: '🍇', w: 'UVA' },
  luna: { e: '🌙', w: 'LUNA' }, gato: { e: '🐱', w: 'GATO' }, casa: { e: '🏠', w: 'CASA' }, flor: { e: '🌺', w: 'FLOR' }, pato: { e: '🦆', w: 'PATO' },
  rana: { e: '🐸', w: 'RANA' }, vaca: { e: '🐮', w: 'VACA' }, tren: { e: '🚂', w: 'TREN' }, mono: { e: '🐵', w: 'MONO' }, cama: { e: '🛏️', w: 'CAMA' },
  perro: { e: '🐶', w: 'PERRO' }, barco: { e: '⛵', w: 'BARCO' }, coche: { e: '🚗', w: 'COCHE' }, libro: { e: '📖', w: 'LIBRO' }, estrella: { e: '⭐', w: 'ESTRELLA' },
};

// Frases para leer (nivel A). t = frase, ok = dibujo correcto, wrong = dibujos que confunden.
export const phrases = {
  1: [
    { t: 'El gato duerme.', ok: '🐱💤', wrong: ['🐶💤', '🐱🍽️', '🐟💤'] },
    { t: 'Un pez nada.', ok: '🐟🌊', wrong: ['🐦🌊', '🐟🌳', '🐸🌊'] },
    { t: 'El sol sale.', ok: '☀️⬆️', wrong: ['🌙⬆️', '☀️⬇️', '⭐⬆️'] },
  ],
  2: [
    { t: 'El perro come pan.', ok: '🐶🍞', wrong: ['🐱🍞', '🐶🍎', '🐶🐟'] },
    { t: 'La rana salta en el agua.', ok: '🐸💦', wrong: ['🐸🌳', '🦆💦', '🐱💦'] },
    { t: 'Mamá pone flores en la mesa.', ok: '🌺🍽️', wrong: ['🌺🛏️', '🍇🍽️', '🌳🍽️'] },
  ],
  3: [
    { t: 'El barco rojo pasa debajo del puente.', ok: '⛵🌉', wrong: ['🚗🌉', '⛵🏠', '🚂🌉'] },
    { t: 'La niña lee un libro bajo el árbol grande.', ok: '👧📖🌳', wrong: ['👧🍎🌳', '👧📖🏠', '🐱📖🌳'] },
    { t: 'Dos patos nadan y un pez salta.', ok: '🦆🦆🐟', wrong: ['🦆🐟🐟', '🦆🦆🐸', '🐱🐱🐟'] },
  ],
};

// Adivinanzas (nivel B). tier 1 = fácil … 3 = difícil.
export const riddles = [
  { tier: 1, q: 'Soy amarillo, brillo en el cielo de día y doy calor. ¿Qué soy?', a: 'sol', wrong: ['luna', 'nube', 'árbol'] },
  { tier: 1, q: 'Tengo pétalos de colores y huelo muy bien. Vivo en el jardín.', a: 'flor', wrong: ['piedra', 'silla', 'taza'] },
  { tier: 1, q: 'Nado todo el día, tengo escamas y no tengo pies.', a: 'pez', wrong: ['pato', 'rana', 'perro'] },
  { tier: 2, q: 'Tengo páginas y cuento historias, pero no hablo.', a: 'libro', wrong: ['radio', 'cuaderno vacío', 'mapa'] },
  { tier: 2, q: 'Tengo agujas pero no coso. Te digo qué hora es.', a: 'reloj', wrong: ['sombrero', 'cactus', 'peine'] },
  { tier: 2, q: 'Soy blanca y fría. Caigo del cielo en invierno y puedes hacer un muñeco conmigo.', a: 'nieve', wrong: ['arena', 'lluvia', 'sal'] },
  { tier: 3, q: 'Cuanto más me secas, más mojada quedo. ¿Qué soy?', a: 'toalla', wrong: ['esponja seca', 'jabón', 'sombrilla'] },
  { tier: 3, q: 'Tengo ciudades sin casas, ríos sin agua y montañas sin piedras.', a: 'mapa', wrong: ['sueño', 'foto', 'globo'] },
  { tier: 3, q: 'Siempre subo y bajo, pero nunca me muevo de mi lugar.', a: 'escalera', wrong: ['ascensor roto', 'montaña rusa', 'puerta'] },
];

// Vocabulario: w = palabra, ok = significado correcto
export const vocab = [
  { tier: 1, w: 'enorme', ok: 'muy grande', wrong: ['muy pequeño', 'muy rápido', 'muy frío'] },
  { tier: 1, w: 'veloz', ok: 'muy rápido', wrong: ['muy lento', 'muy alto', 'muy viejo'] },
  { tier: 1, w: 'alegre', ok: 'contento', wrong: ['cansado', 'enojado', 'dormido'] },
  { tier: 2, w: 'diminuto', ok: 'muy chiquito', wrong: ['muy ruidoso', 'muy pesado', 'muy limpio'] },
  { tier: 2, w: 'valiente', ok: 'que no tiene miedo', wrong: ['que tiene hambre', 'que corre mucho', 'que duerme poco'] },
  { tier: 2, w: 'antiguo', ok: 'de hace mucho tiempo', wrong: ['recién hecho', 'muy brillante', 'muy barato'] },
  { tier: 3, w: 'escaso', ok: 'que hay poco', wrong: ['que hay mucho', 'que es delicioso', 'que es rápido'] },
  { tier: 3, w: 'conservar', ok: 'guardar y cuidar', wrong: ['romper', 'regalar', 'olvidar'] },
  { tier: 3, w: 'curioso', ok: 'que quiere saber y aprender', wrong: ['que siempre se queja', 'que no habla', 'que corre rápido'] },
];

// Ortografía: ok = bien escrita, wrong = mal escritas
export const spelling = [
  { tier: 1, ok: 'invierno', wrong: ['imbierno', 'inbierno'] },
  { tier: 1, ok: 'hormiga', wrong: ['ormiga', 'hormica'] },
  { tier: 1, ok: 'jirafa', wrong: ['girafa', 'jiraffa'] },
  { tier: 2, ok: 'bicicleta', wrong: ['vicicleta', 'bisicleta'] },
  { tier: 2, ok: 'llave', wrong: ['yave', 'llabe'] },
  { tier: 2, ok: 'ciudad', wrong: ['siudad', 'cuidad'] },
  { tier: 3, ok: 'ejercicio', wrong: ['ejersicio', 'hejercicio'] },
  { tier: 3, ok: 'excelente', wrong: ['escelente', 'exelente'] },
  { tier: 3, ok: 'hambre', wrong: ['ambre', 'hanbre'] },
];

// Problemas de palabras de dos pasos (nivel B) se generan en el código; aquí solo los nombres y objetos.
export const wordProblem = {
  names: ['Luna', 'Mateo', 'Sofía', 'Leo', 'Valeria', 'Diego'],
  things: ['calcomanías', 'cuentas de colores', 'cartas', 'conchitas'],
};
