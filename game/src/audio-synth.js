// Procedural WebAudio: storm wash, clicks, keypad beeps, dial ratchets,
// the safe clunk and the lamp flare. No audio files, no network.
let ctx = null;
let stormGain = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  startStorm();
  return ctx;
}

function startStorm() {
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { // brown-ish noise = wind and sea
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 420;
  stormGain = ctx.createGain(); stormGain.gain.value = 0.055;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain); lfoGain.connect(stormGain.gain);
  src.connect(filter); filter.connect(stormGain); stormGain.connect(ctx.destination);
  src.start(); lfo.start();
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (!ctx) return;
  const osc = ctx.createOscillator(); const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(g); g.connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur);
}

function noiseBurst(dur, freq, gain = 0.15) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(ctx.destination);
  src.start();
}

export const sfx = {
  click: () => { tone(1400, 0.05, 'square', 0.03); noiseBurst(0.04, 2600, 0.05); },
  pickup: () => { tone(660, 0.12, 'sine', 0.1, 990); },
  keypad: () => tone(1175, 0.09, 'square', 0.05),
  denied: () => tone(160, 0.28, 'sawtooth', 0.08, 110),
  safeOpen: () => { noiseBurst(0.18, 300, 0.25); tone(98, 0.4, 'sine', 0.2, 65); setTimeout(() => tone(880, 0.2, 'sine', 0.08), 160); },
  ratchet: () => { noiseBurst(0.05, 1800, 0.12); setTimeout(() => noiseBurst(0.05, 1400, 0.1), 55); },
  clack: () => { noiseBurst(0.07, 700, 0.2); tone(220, 0.15, 'triangle', 0.12); },
  oil: () => noiseBurst(0.35, 900, 0.06),
  match: () => { noiseBurst(0.22, 3200, 0.16); setTimeout(() => tone(523, 0.5, 'sine', 0.07, 784), 200); },
  unlock: () => { noiseBurst(0.06, 2000, 0.14); setTimeout(() => tone(1046, 0.25, 'sine', 0.09), 90); },
  thunder: () => noiseBurst(1.4, 90, 0.3),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.6, 'sine', 0.1), i * 170)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.7, 'triangle', 0.1), i * 240)),
};
