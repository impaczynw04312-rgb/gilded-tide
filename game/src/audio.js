// Synthesized WebAudio cues — no audio files. Created lazily on first input.
let ac = null;
let muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ctx() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; }
  }
  if (ac && ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ctx();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}
function noise(dur, vol = 0.12, freq = 900, delay = 0) {
  if (muted) return;
  const a = ctx();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  const g = a.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0);
}
export const sfx = {
  cast() { noise(0.35, 0.10, 1400); tone(520, 0.3, 'sine', 0.05, 980); },
  splash(big = false) { noise(big ? 0.5 : 0.28, big ? 0.2 : 0.12, 650); tone(300, 0.2, 'sine', 0.06, 140); },
  nibble() { tone(880, 0.09, 'triangle', 0.1); },
  bite() { tone(1240, 0.14, 'triangle', 0.18); tone(1560, 0.18, 'triangle', 0.16, null, 0.09); },
  hook(perfect) { tone(perfect ? 990 : 740, 0.16, 'square', 0.08, perfect ? 1480 : 990); noise(0.2, 0.14, 800); },
  reel() { tone(1900 + Math.random() * 500, 0.03, 'square', 0.025); },
  surge() { tone(220, 0.35, 'sawtooth', 0.07, 330); },
  snap() { noise(0.18, 0.2, 2600); tone(1400, 0.25, 'sawtooth', 0.08, 300); },
  coin() { tone(1320, 0.1, 'triangle', 0.12); tone(1760, 0.16, 'triangle', 0.12, null, 0.07); },
  buy() { sfx.coin(); tone(880, 0.14, 'triangle', 0.1, null, 0.14); },
  quest() { [660, 880, 1100].forEach((f, i) => tone(f, 0.16, 'triangle', 0.12, null, i * 0.09)); },
  fanfare(rare = 0) {
    const base = [523, 659, 784, 1046];
    if (rare >= 3) base.push(1318, 1568);
    base.forEach((f, i) => tone(f, 0.28, 'triangle', 0.14, null, i * 0.1));
    noise(0.5, 0.08, 1000, 0.1);
  },
  unlock() { [440, 587, 880].forEach((f, i) => tone(f, 0.22, 'sine', 0.13, null, i * 0.11)); },
  click() { tone(700, 0.06, 'triangle', 0.07); },
  ping() { tone(1560, 0.22, 'sine', 0.05, 1180); },
  derby() { [784, 784, 784, 1046].forEach((f, i) => tone(f, 0.18, 'square', 0.06, null, i * 0.14)); },
};
