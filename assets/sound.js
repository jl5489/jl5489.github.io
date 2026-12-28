/* Music for the home hero. Off until the visitor presses Sound; the track is only fetched then.
   assets/bgm.mp3 is an original piece written for this scene: 8 bars that build while the paper sorts itself,
   a gentle lift as the crane takes off, then 16 calm bars that loop while it flies. Background, not the show.
   Instruments are recorded samples from MuseScore General (MIT License, S. Christian Collins). */
import { show } from './crane.js';

const DROP = 15.83, LOOP = [31.66, 63.32];
const button = document.getElementById('sound'), hero = document.querySelector('.hero');
const Ctx = window.AudioContext || window.webkitAudioContext;

if (button && Ctx && show.ready) {
  let ctx, out, tone, track, voice = null, on = false, seen = true, timer = 0, was = 0;

  // Start the track at a point in it, fading over from whatever was playing.
  const play = at => {
    const t = ctx.currentTime, src = ctx.createBufferSource(), g = ctx.createGain(), start = Math.max(0, at);
    src.buffer = track; src.loop = true; src.loopStart = LOOP[0]; src.loopEnd = LOOP[1];
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (start ? 0.35 : 0.02));
    src.connect(g).connect(tone); src.start(t, start);
    if (voice) { voice.g.gain.cancelScheduledValues(t); voice.g.gain.setTargetAtTime(0, t, 0.12); voice.src.stop(t + 0.8); }
    voice = { src, g, zero: t - start };
  };
  // Open while the story runs; heard from far away while the pile is a pile again.
  const open = yes => tone.frequency.setTargetAtTime(yes ? 20000 : 420, ctx.currentTime, yes ? 0.05 : 0.9);
  const frame = () => {
    if (!track || ctx.state !== 'running') return;
    const { m, dir, sec } = show;
    if (!voice) { play(dir > 0 ? m * sec : m === 1 ? DROP : 0); open(dir > 0 || m === 1); }
    else if (dir !== was) { if (dir > 0) { play(m * sec); open(true); } else if (dir < 0) open(false); }
    was = dir;
    // Picture and music share one clock: the picture leans a little to stay on the beat.
    if (dir > 0) { const off = ctx.currentTime - (ctx.outputLatency || 0) - voice.zero - m * sec; if (Math.abs(off) > 1.5) play(m * sec); show.rate = Math.min(1.6, Math.max(0.7, 1 + off * 1.5)); } else show.rate = 1;
  };
  const apply = () => {
    if (!ctx) return;
    const go = on && seen && !document.hidden, t = ctx.currentTime; clearTimeout(timer);
    if (go) { ctx.resume(); show.on = frame; }
    else { show.on = null; show.rate = 1; timer = setTimeout(() => ctx.suspend(), 500); }
    out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(go ? 0.85 : 0, t, go ? 0.9 : 0.1);
  };
  const load = async () => {
    try { const r = await fetch(new URL('bgm.mp3', import.meta.url)); if (!r.ok) throw 0; track = await ctx.decodeAudioData(await r.arrayBuffer()); }
    catch { on = false; button.setAttribute('aria-pressed', 'false'); button.hidden = true; apply(); }
  };

  button.hidden = false;
  button.addEventListener('click', () => {
    if (!ctx) {
      ctx = new Ctx(); out = ctx.createGain(); tone = ctx.createBiquadFilter();
      out.gain.value = 0; tone.type = 'lowpass'; tone.frequency.value = 20000; tone.connect(out).connect(ctx.destination); load();
    }
    on = !on; button.setAttribute('aria-pressed', on); apply();
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; apply(); }).observe(hero);
  document.addEventListener('visibilitychange', apply);
}
