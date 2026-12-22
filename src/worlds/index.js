// Los mundos "de ficha" y la ubicación de TODOS los mundos en el mapamundi.
import caracas from './caracas.js';
import madrid from './madrid.js';
import rio from './rio.js';
import paris from './paris.js';
import china from './china.js';
import egipto from './egipto.js';
import india from './india.js';
import australia from './australia.js';

export const SPECS = { caracas, madrid, rio, paris, china, egipto, india, australia };

export const PLACES = {
  sanantonio: { name: 'San Antonio', icon: '🌵', country: 'Estados Unidos', continent: 'América del Norte', lat: 29.4, lon: -98.5 },
  denver: { name: 'Denver', icon: '🏔️', country: 'Estados Unidos', continent: 'América del Norte', lat: 39.7, lon: -105 },
  caracas: null, guayana: { name: 'Puerto Ordaz', icon: '🌴', country: 'Venezuela', continent: 'América del Sur', lat: 8.3, lon: -62.7 },
  rio: null, santiago: { name: 'Santiago', icon: '⛰️', country: 'Chile', continent: 'América del Sur', lat: -33.45, lon: -70.65 },
  madrid: null, paris: null, italia: { name: 'Italia', icon: '🍕', country: 'Italia', continent: 'Europa', lat: 41.9, lon: 12.5 },
  egipto: null, india: null, china: null, australia: null,
};
for (const [id, s] of Object.entries(SPECS)) PLACES[id] = { name: s.name, icon: s.icon, country: s.country, continent: s.continent, lat: s.lat, lon: s.lon };
