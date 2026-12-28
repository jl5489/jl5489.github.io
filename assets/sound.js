/* Sound for the home hero. Everything is synthesised here with Web Audio: no audio files, nothing is loaded.
   Off until the visitor presses Sound. Events hang on the scene's own progress (show.m), so they stay in step
   with the picture whatever the frame rate, and they also run when the scene is rewound. */
import { show } from './crane.js';

const { sin, cos, exp, min, max, random: rnd, floor, PI } = Math;
const clamp = (x, a, b) => min(b, max(a, x)), pick = a => a[floor(rnd() * a.length)];
const NOTES = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.26, 739.99, 880, 987.77]; // D major pentatonic

export function engine(ctx, out) {
  const rate = ctx.sampleRate;
  const buffer = (sec, fill, ch = 1) => { const b = ctx.createBuffer(ch, floor(sec * rate), rate); for (let c = 0; c < ch; c++) fill(b.getChannelData(c)); return b; };
  const white = buffer(3, d => { for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; });
  // Brown noise that joins up at the ends, for water and wind.
  const brown = buffer(8, d => { let y = 0; for (let i = 0; i < d.length; i++) { y = y * 0.985 + (rnd() * 2 - 1) * 0.1; d[i] = y; } const n = floor(rate * 0.5), L = d.length; for (let i = 0; i < n; i++) { const k = i / n; d[L - n + i] = d[L - n + i] * (1 - k) + d[i] * k; } }, 2);
  // Paper: hundreds of tiny fibre snaps under a soft hump. `snap` packs them into the start, for a crease.
  const paper = (sec, grains, snap) => buffer(sec, d => {
    for (let g = 0; g < grains; g++) { const at = floor((snap ? rnd() ** 3 : (rnd() + rnd()) / 2) * d.length * 0.94), a = rnd() ** 2, len = rate * (0.0008 + rnd() * 0.004); for (let i = 0; i < len * 4 && at + i < d.length; i++) d[at + i] += (rnd() * 2 - 1) * a * exp(-i / len); }
    let lo = 0, top = 0.001; for (let i = 0; i < d.length; i++) { const t = i / d.length, hum = (rnd() * 2 - 1) * 0.10; let v = (d[i] + hum) * (snap ? exp(-t * 4) * (1 - t) : sin(PI * t)); lo += (v - lo) * 0.12; d[i] = v - lo; top = max(top, Math.abs(d[i])); }
    for (let i = 0; i < d.length; i++) d[i] *= 0.8 / top; });
  const rustles = [0, 1, 2, 3].map(() => paper(0.34 + rnd() * 0.3, 130)), swishes = [0, 1, 2, 3, 4].map(() => paper(0.15 + rnd() * 0.05, 60)), creases = [0, 1, 2, 3].map(() => paper(0.30 + rnd() * 0.1, 170, true));

  const dry = ctx.createGain(), wet = ctx.createGain(), room = ctx.createConvolver(), glue = ctx.createDynamicsCompressor();
  room.buffer = buffer(3.2, d => { let y = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length, k = 0.5 - 0.42 * t; y += ((rnd() * 2 - 1) - y) * k; d[i] = y * exp(-t * 5.5) * min(1, i / (rate * 0.012)); } }, 2);
  glue.threshold.value = -14; glue.ratio.value = 4; glue.attack.value = 0.004; glue.release.value = 0.2;
  const lift = ctx.createGain(); lift.gain.value = 1.5; dry.connect(glue); wet.connect(room).connect(glue); glue.connect(lift).connect(out);

  const place = (node, pan, send, level) => { const p = ctx.createStereoPanner(), w = ctx.createGain(), g = ctx.createGain(); p.pan.value = clamp(pan, -0.9, 0.9); w.gain.value = send; g.gain.value = level; node.connect(g).connect(p); p.connect(dry); p.connect(w).connect(wet); };
  const filter = (type, f, q = 0.7) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  const env = (t, a, peak, d) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); return g; };
  const play = (b, t, pan, level, send = 0.25, speed = 1, tone = 5200) => { const s = ctx.createBufferSource(), f = filter('lowpass', tone); s.buffer = b; s.playbackRate.value = speed; s.connect(f); place(f, pan, send, level); s.start(t); };
  const air = (t, a, d, f0, f1, q, pan, level, send = 0.4) => { const s = ctx.createBufferSource(), f = filter('bandpass', f0, q), g = env(t, a, 1, d); s.buffer = white; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + a + d); s.connect(f).connect(g); place(g, pan, send, level); s.start(t, rnd() * 1.5, a + d + 0.05); };
  const tone = (t, f, a, d, pan, level, send = 0.6, type = 'sine', f1 = 0) => { const o = ctx.createOscillator(), g = env(t, a, 1, d); o.type = type; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.4); o.connect(g); place(g, pan, send, level); o.start(t); o.stop(t + a + d + 0.05); };
  const bell = (t, f, pan, level) => { tone(t, f, 0.006, 2.4, pan, level, 1.1); tone(t, f * 2.005, 0.004, 1.1, pan, level * 0.28, 1.1); tone(t, f * 3.01, 0.003, 0.4, pan, level * 0.10, 0.9); };
  const thud = (t, pan, level, big) => { tone(t, big ? 190 : 230, 0.003, big ? 0.5 : 0.10, pan, level, big ? 0.5 : 0.15, 'sine', big ? 58 : 130); air(t, 0.002, big ? 0.10 : 0.04, 900, 260, 0.6, pan, level * 0.8, 0.3); };
  const chord = (t, notes, level, a, d) => notes.forEach((f, i) => { const pan = (i / (notes.length - 1) - 0.5) * 1.1; for (const det of [-1, 1]) { const o = ctx.createOscillator(), l = filter('lowpass', 500, 0.4), g = env(t + i * 0.09, a, 1, d); o.type = 'triangle'; o.frequency.value = f; o.detune.value = det * 5; l.frequency.setValueAtTime(400, t); l.frequency.linearRampToValueAtTime(1700, t + a + 0.6); l.frequency.linearRampToValueAtTime(500, t + a + d); o.connect(l).connect(g); place(g, pan, 0.9, level); o.start(t); o.stop(t + a + d + 1); } });

  // Always there: water close by, a little night wind further off.
  const bed = (f, q, type, level, pan, speed, lfo, depth) => { const s = ctx.createBufferSource(), n = filter(type, f, q), g = ctx.createGain(), o = ctx.createOscillator(), k = ctx.createGain(); s.buffer = brown; s.loop = true; s.playbackRate.value = speed; g.gain.value = level; o.frequency.value = lfo; k.gain.value = level * depth; o.connect(k).connect(g.gain); s.connect(filter('highpass', 110)).connect(n).connect(g); place(g, pan, 0.1, 1); s.start(0, rnd() * 4); o.start(); };
  bed(420, 0.5, 'lowpass', 0.045, -0.2, 0.9, 0.11, 0.45); bed(1100, 0.8, 'bandpass', 0.06, 0.35, 1, 0.17, 0.7); bed(1900, 0.9, 'bandpass', 0.04, -0.45, 1.1, 0.23, 0.8); bed(330, 1.6, 'bandpass', 0.03, 0.1, 0.6, 0.06, 0.8);

  // What happens at each point of the story: [progress, going forward, going back]
  const at = [], add = (m, f, b) => at.push([m, f, b]), ring = (k, m) => 0.4 + 0.42 * sin(k * PI * 4 + m * 15);
  const back = (t, m) => play(pick(swishes), t, rnd() * 0.9 - 0.1, 0.13, 0.25, 0.8 + rnd() * 0.3);
  add(0.012, t => { air(t, 0.5, 0.7, 260, 1100, 0.7, 0.35, 0.10); play(pick(rustles), t, 0.4, 0.3); });
  // Pages drop into line one after another: a steady beat grows out of the mess, climbing as the line fills.
  const LINE = 32;
  for (let i = 0; i < LINE; i++) { const k = i / (LINE - 1), m = 0.13 + k * 0.23;
    add(m, t => { const p = ring(k, m); play(pick(swishes), t, p, 0.17 + 0.07 * (i % 4 === 0), 0.2, 0.9 + k * 0.35, 6500); if (k > 0.12) tone(t, NOTES[(floor(k * 7) + [0, 2, 1, 3][i % 4]) % 10], 0.003, 0.22, p, 0.045 + 0.035 * k, 0.5, 'triangle'); }, i % 2 ? 0 : back);
    if (i % 4 === 2) add(m + 0.05, t => thud(t, ring(k, m), 0.16)); }
  // The line runs into one sheet, and the seal comes down.
  add(0.375, t => { air(t, 2.0, 0.5, 300, 2600, 0.9, 0.35, 0.15, 0.6); });
  for (let i = 0; i < 9; i++) add(0.38 + i * 0.0125, t => play(pick(swishes), t, 0.75 - i * 0.045, 0.13, 0.3, 1.15 + i * 0.04), back);
  add(0.505, t => { thud(t, 0.4, 0.5, true); play(pick(creases), t, 0.4, 0.14, 0.4, 0.7, 2600); bell(t + 0.03, 293.66, 0.4, 0.05); }, back);
  // The folds, each a little crisper than the last.
  const F = f => 0.57 + f * 0.43;
  [0.10, 0.27, 0.35, 0.43, 0.50, 0.57, 0.63, 0.68].forEach((f, i) => add(F(f), t => { play(pick(rustles), t, 0.35, 0.10, 0.25, 1.1); play(creases[i % 4], t + 0.10, 0.25 + (i % 2) * 0.3, 0.30 + i * 0.018, 0.3, 0.85 + i * 0.05, 7500); if (i > 3) bell(t + 0.12, NOTES[i - 3], 0.4, 0.022); }, back));
  // The wings open and it takes off.
  add(F(0.72), t => { air(t, 0.32, 0.8, 240, 900, 0.7, 0.35, 0.34, 0.5); chord(t + 0.05, [146.83, 220, 293.66, 369.99, 440, 659.26], 0.034, 1.3, 7.5); });
  add(F(0.775), t => { [587.33, 739.99, 880, 1174.66, 1318.5].forEach((f, i) => bell(t + i * 0.13, f, 0.1 + i * 0.16, 0.030)); });
  at.sort((a, b) => a[0] - b[0]);

  let was = null, beat = null, nextRustle = 0, nextBell = 0;
  return {
    frame(s, t) {
      if (was !== null && s.m !== was && Math.abs(s.m - was) < 0.1) for (const [m, f, b] of at) { if (was < m && s.m >= m) f(t, m); else if (b && was > m && s.m <= m) b(t, m); }
      if (s.dir < 0 && was > F(0.7) && s.m <= F(0.7)) air(t, 0.3, 1.2, 900, 200, 0.7, 0.35, 0.14);
      was = s.m;
      // Loose pages turning over in the air while nothing is sorted yet.
      if (s.m < 0.1 && t > nextRustle) { if (nextRustle) play(pick(rustles), t, rnd() * 0.9 - 0.1, 0.07 + rnd() * 0.10, 0.3, 0.75 + rnd() * 0.35, 4200); nextRustle = t + 0.7 + rnd() * 2.2; }
      // One soft push of air per wing beat, from where the crane is.
      if (beat !== null && s.beat !== beat && s.live > 0.35) { const v = clamp(s.live, 0, 1); air(t, 0.16, 0.42, 520, 230, 0.8, s.x * 0.9, 0.20 * v, 0.25); play(pick(swishes), t + 0.05, s.x * 0.9, 0.035 * v, 0.2, 0.6, 2400); }
      beat = s.beat;
      if (s.live > 0.95 && !s.dir) { if (!nextBell) nextBell = t + 7; if (t > nextBell) { const f = floor(rnd() * 7); bell(t, NOTES[f], s.x * 0.7, 0.026); if (rnd() < 0.5) bell(t + 0.42, NOTES[f + 2], s.x * 0.7, 0.018); nextBell = t + 5 + rnd() * 6; } } else nextBell = 0;
    },
    drop(x, t) { tone(t, 520 + rnd() * 160, 0.002, 0.16, x * 0.9, 0.10, 0.7, 'sine', 1250); tone(t + 0.07, 760, 0.002, 0.09, x * 0.9, 0.035, 0.7, 'sine', 1500); }
  };
}

const button = document.getElementById('sound'), hero = document.querySelector('.hero');
const Ctx = window.AudioContext || window.webkitAudioContext;
if (button && Ctx && show.ready) {
  let ctx, master, sound, on = false, seen = true, timer = 0;
  const apply = () => {
    const play = on && seen && !document.hidden; clearTimeout(timer);
    if (!ctx) return;
    if (play) { ctx.resume(); show.on = () => { if (ctx.state === 'running') sound.frame(show, ctx.currentTime); }; }
    else { show.on = null; timer = setTimeout(() => ctx.suspend(), 450); }
    const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(play ? 0.9 : 0, t, play ? 0.35 : 0.09);
  };
  button.hidden = false;
  button.addEventListener('click', () => {
    if (!ctx) { ctx = new Ctx(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); sound = engine(ctx, master); }
    on = !on; button.setAttribute('aria-pressed', on); apply();
  });
  show.drop = x => { if (on && ctx.state === 'running') sound.drop(x, ctx.currentTime); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; apply(); }).observe(hero);
  document.addEventListener('visibilitychange', apply);
}
