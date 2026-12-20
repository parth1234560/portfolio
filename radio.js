// Original music, synthesised live in the browser. No audio files.
export const STATIONS = [
  { name: "Dockside FM", about: "Synthwave for long deploys", bpm: 102, roots: [45, 41, 48, 43], scale: [0, 7, 12, 15, 19, 15, 12, 7], swing: 0, wave: "sawtooth", drums: "four" },
  { name: "Night Shift", about: "Slow beats for the 2 AM pager", bpm: 74, roots: [43, 46, 39, 41], scale: [0, 10, 15, 14, 10, 7, 3, 7], swing: .16, wave: "triangle", drums: "lazy" },
  { name: "Storm Drain", about: "Fast, for when you're being chased", bpm: 150, roots: [40, 40, 43, 38], scale: [0, 12, 3, 12, 7, 12, 10, 15], swing: 0, wave: "square", drums: "break" },
];

let ctx, master, noise, timer, step = 0, next = 0;
export let playing = -1;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

function init() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor();
  master = ctx.createGain();
  master.gain.value = .32;
  master.connect(comp).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function tone(t, f, len, vol, type, cut, slideTo) {
  const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createBiquadFilter();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + len);
  l.type = "lowpass"; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(Math.max(80, cut * .35), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(l).connect(g).connect(master);
  o.start(t); o.stop(t + len + .05);
}
function hiss(t, len, vol, freq) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  s.buffer = noise; f.type = "highpass"; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  s.connect(f).connect(g).connect(master);
  s.start(t, Math.random() * .5, len + .02);
}
const DRUMS = {
  four: { k: [0, 4, 8, 12], s: [4, 12], h: [2, 6, 10, 14] },
  lazy: { k: [0, 7, 10], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14] },
  break: { k: [0, 10], s: [4, 7, 12], h: [0, 2, 4, 6, 8, 10, 12, 14] },
};
function schedule() {
  const s = STATIONS[playing];
  if (!s) return;
  const len = 60 / s.bpm / 4;
  while (next < ctx.currentTime + .18) {
    const i = step % 16, bar = Math.floor(step / 16), root = s.roots[bar % 4], d = DRUMS[s.drums];
    const t = next + (i % 2 ? len * s.swing : 0);
    if (d.k.includes(i)) tone(t, 130, .22, .9, "sine", 900, 42);
    if (d.s.includes(i)) hiss(t, .16, .32, 1400);
    if (d.h.includes(i)) hiss(t, .04, .11, 7500);
    if (i % 2 === 0 || s.drums === "break") tone(t, hz(root - 12 + (i % 8 === 6 ? 12 : 0)), len * 1.7, .34, s.wave, 520);
    if (bar % 8 > 1 && i % 2 === 0) tone(t, hz(root + 12 + s.scale[(i / 2 + (bar % 2) * 3) % 8]), len * 3, .11, s.wave, 2600);
    if (i === 0) for (const n of [12, 15, 19]) tone(t, hz(root + n), len * 15, .07, "sawtooth", 1100);
    step++; next += len;
  }
}
export function play(i) {
  if (!ctx) init();
  ctx.resume();
  clearInterval(timer);
  playing = i;
  if (i < 0) { master.gain.setTargetAtTime(0, ctx.currentTime, .05); return; }
  master.gain.setTargetAtTime(.32, ctx.currentTime, .05);
  step = 0; next = ctx.currentTime + .06;
  timer = setInterval(schedule, 60);
  schedule();
}
export function sfx(kind) { // only heard while the radio is on
  if (!ctx || playing < 0) return;
  const t = ctx.currentTime;
  if (kind === "win") [0, 4, 7, 12].forEach((n, i) => tone(t + i * .11, hz(72 + n), .4, .4, "square", 4000));
  if (kind === "fail") [0, -3, -7].forEach((n, i) => tone(t + i * .16, hz(58 + n), .4, .4, "sawtooth", 1400));
  if (kind === "hit") hiss(t, .18, .5, 300);
  if (kind === "gate") tone(t, hz(84), .22, .4, "square", 5000);
}
document.addEventListener("visibilitychange", () => { if (ctx && playing >= 0) document.hidden ? ctx.suspend() : ctx.resume(); });
