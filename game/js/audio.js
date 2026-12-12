// Procedural WebAudio: a slow ember-court drone with plucked strings, plus combat SFX.
let ctx = null, master = null, musicTimer = null, muted = false, step = 0;
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startMusic();
  } catch { /* audio is optional */ }
}
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export const isMuted = () => muted;
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
function noise(dur, vol = 0.12, freq = 900, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}
const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33]; // A minor pentatonic-ish
function startMusic() {
  if (musicTimer) return;
  const playStep = () => {
    if (!muted) {
      const bar = Math.floor(step / 8) % 4;
      if (step % 8 === 0) tone([110, 87.31, 98, 110][bar], 3.4, 'triangle', 0.11);
      if (step % 2 === 0 && Math.random() < 0.72) {
        const note = SCALE[(step * 3 + bar * 2) % SCALE.length];
        tone(note, 0.9, 'triangle', 0.055);
        tone(note * 2, 0.5, 'sine', 0.02);
      }
      if (Math.random() < 0.3) noise(0.4, 0.012, 2400); // fire crackle
    }
    step++;
    musicTimer = setTimeout(playStep, 430);
  };
  playStep();
}
export const sfx = {
  card: () => { noise(0.12, 0.07, 1800); tone(520, 0.12, 'triangle', 0.05, 240); },
  attack: () => { noise(0.18, 0.16, 700); tone(160, 0.22, 'sawtooth', 0.07, -90); },
  block: () => { tone(240, 0.18, 'square', 0.045); tone(360, 0.22, 'square', 0.035, 0, 0.05); },
  hurt: () => { tone(220, 0.3, 'sawtooth', 0.1, -140); noise(0.2, 0.1, 500); },
  poison: () => { tone(700, 0.35, 'sine', 0.06, -420); },
  burn: () => { noise(0.5, 0.1, 1200); tone(90, 0.5, 'sawtooth', 0.05, 60); },
  heal: () => { tone(523, 0.4, 'sine', 0.07); tone(659, 0.5, 'sine', 0.07, 0, 0.12); tone(784, 0.6, 'sine', 0.06, 0, 0.24); },
  gold: () => { tone(1320, 0.12, 'square', 0.04); tone(1760, 0.2, 'square', 0.04, 0, 0.07); },
  die: () => { tone(320, 0.7, 'sawtooth', 0.09, -260); noise(0.6, 0.12, 400); },
  victory: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.55, 'triangle', 0.09, 0, i * 0.16)); },
  defeat: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.8, 'triangle', 0.09, 0, i * 0.24)); },
  click: () => tone(660, 0.07, 'triangle', 0.05),
  shop: () => { tone(880, 0.14, 'triangle', 0.06); tone(1175, 0.22, 'triangle', 0.06, 0, 0.09); },
  power: () => { tone(330, 0.5, 'triangle', 0.08, 220); noise(0.4, 0.05, 900); },
  turn: () => { tone(392, 0.16, 'triangle', 0.06); tone(523, 0.2, 'triangle', 0.06, 0, 0.1); },
};
