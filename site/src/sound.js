/** مؤثرات صوتية مولّدة بالكود: نقرة، ووشّة انتقال، ورنّة وصول. */
let ac, out, hiss;
let muted = false;
try { muted = localStorage.getItem('factory-muted') === '1'; } catch { /* بدون تخزين */ }

export function build(ctx) {
  const comp = ctx.createDynamicsCompressor(), gain = ctx.createGain(); gain.gain.value = 0.9;
  gain.connect(comp).connect(ctx.destination);
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.12 * w) / 1.12; d[i] = last * 2.2 + w * 0.25; }
  return { ctx, out: gain, buf };
}
function env(r, vol, t, peak, dur) {
  const g = r.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * peak); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(r.out); return g;
}
function tone(r, f0, f1, t, dur, vol, type = 'sine', peak = 0.2) {
  const o = r.ctx.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  o.connect(env(r, vol, t, peak, dur)); o.start(t); o.stop(t + dur + 0.05);
}
/** هواء يمرّ: ضجيج يصعد ترشيحه ثم يهبط، مع نبضة عميقة تحته. */
export function playWhoosh(r, dur) {
  const t = r.ctx.currentTime + 0.01, src = r.ctx.createBufferSource(), f = r.ctx.createBiquadFilter();
  src.buffer = r.buf; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.9;
  f.frequency.setValueAtTime(220, t); f.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.55); f.frequency.exponentialRampToValueAtTime(320, t + dur);
  src.connect(f).connect(env(r, 0.42, t, 0.55, dur)); src.start(t); src.stop(t + dur + 0.05);
  tone(r, 48, 120, t, dur * 0.85, 0.16, 'sine', 0.6);
  // رنّة وصول زجاجية
  [[784, 0.05], [1175, 0.032], [1568, 0.018]].forEach(([hz, v], i) => tone(r, hz, hz * 0.995, t + dur * 0.82 + i * 0.05, 0.9, v, 'sine', 0.03));
}
export const playClick = r => { const t = r.ctx.currentTime; tone(r, 1500, 900, t, 0.07, 0.2, 'triangle', 0.1); tone(r, 320, 190, t, 0.09, 0.14); };

function ready() {
  if (muted) return null;
  try { out ??= build(ac ??= new AudioContext()); if (ac.state !== 'running') ac.resume(); return out; } catch { return null; }
}
export const click = () => { const r = ready(); if (r) playClick(r); };
export const whoosh = (dur = 1.6) => { const r = ready(); if (r) playWhoosh(r, dur); };
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; try { localStorage.setItem('factory-muted', muted ? '1' : '0'); } catch { /* بدون تخزين */ } return muted; }
