// audio.js — every sound is synthesized with WebAudio; the game ships no audio files.
// Card snaps, lantern chimes, tide splashes, hits, blocks, and win/lose stings are
// small oscillator/noise recipes. Mute is a toggle the player controls (M key).

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, filterFreq = 1200, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const length = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  cardPlay() {
    noiseBurst(0.09, 0.07, 2600);
    tone(660, 0.08, 'triangle', 0.05, 880);
  },
  attack() {
    noiseBurst(0.16, 0.14, 900);
    tone(190, 0.18, 'sawtooth', 0.08, 70);
  },
  heavyHit() {
    noiseBurst(0.28, 0.2, 600);
    tone(120, 0.32, 'sawtooth', 0.12, 45);
  },
  block() {
    tone(340, 0.14, 'triangle', 0.1, 300);
    tone(510, 0.18, 'sine', 0.07, 470, 0.03);
  },
  hurt() {
    tone(240, 0.2, 'square', 0.06, 150);
    noiseBurst(0.12, 0.08, 700);
  },
  splash() {
    noiseBurst(0.35, 0.1, 1400);
    tone(420, 0.3, 'sine', 0.05, 180);
  },
  chime() {
    tone(880, 0.35, 'sine', 0.08);
    tone(1318, 0.45, 'sine', 0.06, null, 0.07);
  },
  coin() {
    tone(988, 0.09, 'square', 0.045);
    tone(1319, 0.16, 'square', 0.045, null, 0.07);
  },
  power() {
    tone(392, 0.4, 'triangle', 0.09, 784);
    tone(587, 0.5, 'sine', 0.07, 1175, 0.08);
  },
  turnEnd() {
    tone(494, 0.12, 'triangle', 0.06, 370);
  },
  enemyTurn() {
    tone(196, 0.25, 'triangle', 0.08, 147);
  },
  victory() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, null, i * 0.13));
  },
  defeat() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, 'triangle', 0.1, null, i * 0.18));
  },
  click() {
    tone(740, 0.05, 'triangle', 0.04);
  },
  mapStep() {
    noiseBurst(0.1, 0.05, 500);
    tone(330, 0.12, 'sine', 0.05, 392);
  },
};
