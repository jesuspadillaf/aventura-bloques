// ENGLISH CONTENT — edit freely, no need to touch the engine.
// The keys of `words` must match es.js so Bilingual mode can pair them.

export const words = {
  sol: { e: '☀️', w: 'SUN' }, pan: { e: '🍞', w: 'BREAD' }, pez: { e: '🐟', w: 'FISH' }, oso: { e: '🐻', w: 'BEAR' }, uva: { e: '🍇', w: 'GRAPE' },
  luna: { e: '🌙', w: 'MOON' }, gato: { e: '🐱', w: 'CAT' }, casa: { e: '🏠', w: 'HOUSE' }, flor: { e: '🌺', w: 'FLOWER' }, pato: { e: '🦆', w: 'DUCK' },
  rana: { e: '🐸', w: 'FROG' }, vaca: { e: '🐮', w: 'COW' }, tren: { e: '🚂', w: 'TRAIN' }, mono: { e: '🐵', w: 'MONKEY' }, cama: { e: '🛏️', w: 'BED' },
  perro: { e: '🐶', w: 'DOG' }, barco: { e: '⛵', w: 'BOAT' }, coche: { e: '🚗', w: 'CAR' }, libro: { e: '📖', w: 'BOOK' }, estrella: { e: '⭐', w: 'STAR' },
};

export const phrases = {
  1: [
    { t: 'The cat sleeps.', ok: '🐱💤', wrong: ['🐶💤', '🐱🍽️', '🐟💤'] },
    { t: 'A fish swims.', ok: '🐟🌊', wrong: ['🐦🌊', '🐟🌳', '🐸🌊'] },
    { t: 'The sun comes up.', ok: '☀️⬆️', wrong: ['🌙⬆️', '☀️⬇️', '⭐⬆️'] },
  ],
  2: [
    { t: 'The dog eats bread.', ok: '🐶🍞', wrong: ['🐱🍞', '🐶🍎', '🐶🐟'] },
    { t: 'The frog jumps in the water.', ok: '🐸💦', wrong: ['🐸🌳', '🦆💦', '🐱💦'] },
    { t: 'Mom puts flowers on the table.', ok: '🌺🍽️', wrong: ['🌺🛏️', '🍇🍽️', '🌳🍽️'] },
  ],
  3: [
    { t: 'The red boat goes under the bridge.', ok: '⛵🌉', wrong: ['🚗🌉', '⛵🏠', '🚂🌉'] },
    { t: 'The girl reads a book under the big tree.', ok: '👧📖🌳', wrong: ['👧🍎🌳', '👧📖🏠', '🐱📖🌳'] },
    { t: 'Two ducks swim and a fish jumps.', ok: '🦆🦆🐟', wrong: ['🦆🐟🐟', '🦆🦆🐸', '🐱🐱🐟'] },
  ],
};

export const riddles = [
  { tier: 1, q: 'I am yellow, I shine in the daytime sky and I give warmth. What am I?', a: 'sun', wrong: ['moon', 'cloud', 'tree'] },
  { tier: 1, q: 'I have colorful petals and I smell nice. I live in the garden.', a: 'flower', wrong: ['rock', 'chair', 'cup'] },
  { tier: 1, q: 'I swim all day, I have scales and no feet.', a: 'fish', wrong: ['duck', 'frog', 'dog'] },
  { tier: 2, q: 'I have pages and I tell stories, but I cannot talk.', a: 'book', wrong: ['radio', 'blank notebook', 'map'] },
  { tier: 2, q: 'I have hands but I cannot clap. I tell you what time it is.', a: 'clock', wrong: ['hat', 'cactus', 'comb'] },
  { tier: 2, q: 'I am white and cold. I fall from the sky in winter and you can build a man with me.', a: 'snow', wrong: ['sand', 'rain', 'salt'] },
  { tier: 3, q: 'The more I dry, the wetter I get. What am I?', a: 'towel', wrong: ['dry sponge', 'soap', 'umbrella'] },
  { tier: 3, q: 'I have cities with no houses, rivers with no water and mountains with no rocks.', a: 'map', wrong: ['dream', 'photo', 'balloon'] },
  { tier: 3, q: 'I go up and down, but I never move from my place.', a: 'stairs', wrong: ['broken elevator', 'roller coaster', 'door'] },
];

export const vocab = [
  { tier: 1, w: 'enormous', ok: 'very big', wrong: ['very small', 'very fast', 'very cold'] },
  { tier: 1, w: 'quick', ok: 'fast', wrong: ['slow', 'tall', 'old'] },
  { tier: 1, w: 'cheerful', ok: 'happy', wrong: ['tired', 'angry', 'asleep'] },
  { tier: 2, w: 'tiny', ok: 'very, very small', wrong: ['very noisy', 'very heavy', 'very clean'] },
  { tier: 2, w: 'brave', ok: 'not afraid', wrong: ['hungry', 'always running', 'sleepy'] },
  { tier: 2, w: 'ancient', ok: 'from a very long time ago', wrong: ['just made', 'very shiny', 'very cheap'] },
  { tier: 3, w: 'scarce', ok: 'there is very little of it', wrong: ['there is a lot of it', 'it tastes good', 'it is fast'] },
  { tier: 3, w: 'protect', ok: 'keep safe', wrong: ['break', 'give away', 'forget'] },
  { tier: 3, w: 'curious', ok: 'wants to know and learn', wrong: ['always complains', 'never talks', 'runs fast'] },
];

export const spelling = [
  { tier: 1, ok: 'friend', wrong: ['freind', 'frend'] },
  { tier: 1, ok: 'because', wrong: ['becuase', 'becouse'] },
  { tier: 1, ok: 'island', wrong: ['iland', 'islend'] },
  { tier: 2, ok: 'beautiful', wrong: ['beutiful', 'beatiful'] },
  { tier: 2, ok: 'answer', wrong: ['anser', 'ansewr'] },
  { tier: 2, ok: 'different', wrong: ['diferent', 'difrent'] },
  { tier: 3, ok: 'necessary', wrong: ['neccessary', 'necesary'] },
  { tier: 3, ok: 'receive', wrong: ['recieve', 'receve'] },
  { tier: 3, ok: 'knowledge', wrong: ['nolege', 'knowlege'] },
];

export const wordProblem = {
  names: ['Luna', 'Matt', 'Sophie', 'Leo', 'Vera', 'Dan'],
  things: ['stickers', 'colorful beads', 'cards', 'little shells'],
};
