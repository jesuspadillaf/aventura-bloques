// Lectura en voz alta con la voz del propio dispositivo (speechSynthesis), en español o inglés.
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
export const speechAvailable = !!synth;

let voices = [];
function loadVoices() { if (synth) voices = synth.getVoices() || []; }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

const PREFS = { es: ['es-US', 'es-MX', 'es-ES', 'es'], en: ['en-US', 'en-GB', 'en-AU', 'en'] };

function voiceFor(lang) {
  if (!voices.length) loadVoices();
  for (const p of PREFS[lang]) {
    const v = voices.find((x) => x.lang.replace('_', '-').toLowerCase().startsWith(p.toLowerCase()));
    if (v) return v;
  }
  return null;
}

let token = 0;

export function stopSpeech() { token++; if (synth) synth.cancel(); }

function speakOne(text, lang, rate, myToken) {
  return new Promise((resolve) => {
    if (!synth || myToken !== token) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'es' ? 'es-US' : 'en-US';
    const v = voiceFor(lang); if (v) u.voice = v;
    u.rate = rate;
    const guard = setTimeout(resolve, 1500 + text.length * 130); // por si el navegador no avisa el final
    u.onend = u.onerror = () => { clearTimeout(guard); resolve(); };
    synth.speak(u);
  });
}

/** Lee una lista de {text, lang} una tras otra. Cancela lo que estuviera sonando. */
export async function speakLines(lines, rate = 0.85) {
  if (!synth) return;
  stopSpeech();
  const my = token;
  await new Promise((r) => setTimeout(r, 60)); // Safari necesita un respiro tras cancel()
  for (const l of lines) { if (my !== token) return; await speakOne(l.text, l.lang, rate, my); }
}

export const speak = (text, lang, rate) => speakLines([{ text, lang }], rate);
