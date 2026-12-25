// Configuración central: colores tropicales, valores ajustables y (más adelante) misiones.
export const COLORS = {
  sky: 0x4fd8ff,
  fog: 0xbff3ff,
  water: 0x12c8e8,
  sand: 0xffdf8a,
  grass: 0x35e05a,
  grassDark: 0x1fc247,
  wall: 0x2ee6d6,
  wallTrim: 0xffffff,
  roof: 0xff5a36,
  roofDark: 0xe0392a,
  door: 0xffd23f,
  window: 0x8fe3ff,
  trunk: 0xb86a2e,
  leaf: 0x00d65c,
  leafDark: 0x00b84d,
  pink: 0xff4fa3,
  magenta: 0xe91e8c,
  orange: 0xff8a1f,
  yellow: 0xffd23f,
  purple: 0xa855f7,
  red: 0xff3b3b,
  blue: 0x2d9cff,
  skin: 0xf2b38a,
  hairBrown: 0x5a3320,
  stone: [0xffe066, 0xff9ecb, 0x7be0ff, 0xb6f56a],
};

export const GAME = {
  walkSpeed: 6.5,     // unidades por segundo
  jumpSpeed: 8.5,
  gravity: 22,
  playerRadius: 0.45,
  worldHalf: 58,      // límite del mapa (más allá está la playa y el mar)
  camDistance: 9,
  camPitch: 0.27,          // mirando más al frente, para ver el horizonte
  maxDpr: 2,
};

// ---- Personalización (price > 0 = se desbloquea con monedas en la tienda; etapa 4)
export const SKIN_TONES = [0xffe0c4, 0xf2b38a, 0xd99a6c, 0xb9774a, 0x8d5a36, 0x6b4226];
export const HAIR_COLORS = [
  { c: 0x5a3320, price: 0 }, { c: 0x1c1410, price: 0 }, { c: 0xd9a441, price: 0 }, { c: 0xb5451b, price: 0 },
  { c: 0xff4fa3, price: 30 }, { c: 0x2d9cff, price: 30 }, { c: 0xa855f7, price: 30 },
];
export const BOY_STYLES = ['corto', 'puas', 'flequillo'];
export const HAIR_STYLES = [
  { id: 'puas', name: 'Puntas', price: 0 }, { id: 'flequillo', name: 'Flequillo', price: 0 },
  { id: 'coletas', name: 'Coletas', price: 0 }, { id: 'cola', name: 'Cola', price: 0 }, { id: 'suelto', name: 'Suelto', price: 0 },
  { id: 'mono', name: 'Moño', price: 0 }, { id: 'corto', name: 'Corto', price: 0 },
];
export const SHIRT_COLORS = [
  { c: 0xff4fa3, price: 0 }, { c: 0x00c2b0, price: 0 }, { c: 0xffb300, price: 0 }, { c: 0x2d9cff, price: 0 },
  { c: 0xa855f7, price: 15 }, { c: 0xff3b3b, price: 15 }, { c: 0x6be36b, price: 15 },
];
export const BOTTOM_COLORS = [
  { c: 0x2d9cff, price: 0 }, { c: 0xffb300, price: 0 }, { c: 0xff4fa3, price: 0 }, { c: 0x00c853, price: 0 },
  { c: 0xa855f7, price: 15 }, { c: 0xffffff, price: 15 },
];
export const ACCESSORIES = [
  { id: 'none', name: 'Ninguno', icon: '✖️', price: 0 }, { id: 'lazo', name: 'Lazo', icon: '🎀', price: 0 },
  { id: 'gafas', name: 'Gafas de sol', icon: '🕶️', price: 20 }, { id: 'gorra', name: 'Gorra', icon: '🧢', price: 30 },
  { id: 'corona', name: 'Corona de flores', icon: '🌺', price: 40 }, { id: 'sombrero', name: 'Sombrero', icon: '👒', price: 50 },
];
export const DEFAULT_LOOKS = {
  p1: { hair: 0x5a3320, hairStyle: 'coletas', shirt: 0xff4fa3, bottom: 0x2d9cff, skin: 0xf2b38a, accessory: 'none' },
  p2: { hair: 0x1c1410, hairStyle: 'cola', shirt: 0x00c2b0, bottom: 0xffb300, skin: 0xf2b38a, accessory: 'lazo' },
};
export const DOG_ITEMS = [
  { id: 'none', name: 'Nada', icon: '✖️', price: 0 }, { id: 'collar', name: 'Collar rojo', icon: '🔴', price: 10 },
  { id: 'panuelo', name: 'Pañuelo', icon: '🟡', price: 20 }, { id: 'sombrero', name: 'Sombrerito', icon: '👒', price: 35 },
];
