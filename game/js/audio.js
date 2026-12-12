// audio.js — tiny synthesized sound effects, no audio files.
// Every sound is a few oscillator notes shaped by an envelope.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.12, delay = 0, lowpass = 1200 } = {}) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  select() { tone(660, 0.07, { type: 'triangle', gain: 0.08 }); },
  draw() { noise(0.09, { gain: 0.05, lowpass: 2600 }); },
  playCard() { noise(0.12, { gain: 0.09, lowpass: 3000 }); tone(520, 0.1, { type: 'triangle', slide: 240 }); },
  hit() { noise(0.14, { gain: 0.2, lowpass: 900 }); tone(160, 0.16, { type: 'square', gain: 0.1, slide: -70 }); },
  bigHit() { noise(0.26, { gain: 0.28, lowpass: 700 }); tone(110, 0.3, { type: 'square', gain: 0.14, slide: -50 }); },
  block() { tone(340, 0.14, { type: 'triangle', gain: 0.14 }); tone(510, 0.12, { type: 'triangle', gain: 0.1, delay: 0.03 }); },
  hurt() { tone(220, 0.2, { type: 'sawtooth', gain: 0.1, slide: -90 }); },
  poison() { tone(880, 0.16, { type: 'sine', gain: 0.09, slide: -420 }); },
  heal() { tone(523, 0.16, { type: 'sine', gain: 0.1 }); tone(784, 0.22, { type: 'sine', gain: 0.1, delay: 0.1 }); },
  coin() { tone(988, 0.09, { type: 'square', gain: 0.06 }); tone(1319, 0.16, { type: 'square', gain: 0.06, delay: 0.07 }); },
  power() { tone(392, 0.2, { type: 'triangle', gain: 0.12 }); tone(587, 0.24, { type: 'triangle', gain: 0.12, delay: 0.09 }); tone(784, 0.3, { type: 'triangle', gain: 0.12, delay: 0.18 }); },
  enemyDie() { tone(300, 0.34, { type: 'sawtooth', gain: 0.09, slide: -220 }); noise(0.3, { gain: 0.1, lowpass: 600 }); },
  turnStart() { tone(587, 0.1, { type: 'triangle', gain: 0.08 }); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, { type: 'triangle', gain: 0.13, delay: i * 0.13 })); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, { type: 'triangle', gain: 0.12, delay: i * 0.16 })); },
};
