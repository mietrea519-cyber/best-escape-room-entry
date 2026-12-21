// audio.js — tiny WebAudio foley: clicks, clunks, chimes, water. No files.
let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setSoundEnabled(on) {
  enabled = on;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (!enabled) return;
  const ac = ensureContext();
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain = 0.08, delay = 0) {
  if (!enabled) return;
  const ac = ensureContext();
  const t = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  click() { tone(660, 0.06, "triangle", 0.06); },
  examine() { tone(440, 0.09, "sine", 0.05); tone(554, 0.09, "sine", 0.04, null, 0.07); },
  pickup() { tone(784, 0.1, "triangle", 0.1); tone(1175, 0.16, "triangle", 0.09, null, 0.08); },
  denied() { tone(196, 0.18, "square", 0.05); tone(185, 0.22, "square", 0.05, null, 0.12); },
  drawer() { noiseBurst(0.35, 0.1); tone(140, 0.3, "sine", 0.06, 90); },
  dial() { tone(980, 0.05, "square", 0.04); noiseBurst(0.04, 0.03); },
  keypadBeep() { tone(1250, 0.07, "square", 0.045); },
  unlock() {
    noiseBurst(0.08, 0.12);
    tone(523, 0.14, "triangle", 0.11, null, 0.05);
    tone(784, 0.2, "triangle", 0.11, null, 0.16);
    tone(1047, 0.3, "triangle", 0.1, null, 0.27);
  },
  chainTurn() { noiseBurst(0.22, 0.09); tone(220, 0.2, "sawtooth", 0.03, 160); },
  splash() { noiseBurst(0.4, 0.06); tone(300, 0.35, "sine", 0.04, 140); },
  doorOpen() {
    noiseBurst(0.9, 0.1);
    tone(98, 0.9, "sine", 0.1, 65);
    tone(659, 0.35, "triangle", 0.1, null, 0.45);
    tone(880, 0.35, "triangle", 0.1, null, 0.62);
    tone(1319, 0.6, "triangle", 0.1, null, 0.8);
  },
};
