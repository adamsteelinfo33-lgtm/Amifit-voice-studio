/* Amifit voice Studio — audio engine: synth voices, drums, Persian & world instruments, FX.
   Every voice has the signature (c, dest, time, midi, velocity, durationSec, params)
   and works in both a live AudioContext and an OfflineAudioContext. */
'use strict';
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const _noise = new WeakMap(), _shapers = new WeakMap(), _ks = new Map();
function noiseBuf(c) {
  let b = _noise.get(c);
  if (!b) {
    b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    _noise.set(c, b);
  }
  return b;
}
function shaper(c, amt) {
  let m = _shapers.get(c); if (!m) { m = {}; _shapers.set(c, m); }
  const k = Math.round(amt * 10);
  if (!m[k]) {
    const ws = new Float32Array(1024), a = amt * 50 + 1;
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; ws[i] = Math.tanh(a * x) / Math.tanh(a); }
    m[k] = ws;
  }
  const s = c.createWaveShaper(); s.curve = m[k]; s.oversample = '2x'; return s;
}
function O(c, type, f) { const o = c.createOscillator(); o.type = type; o.frequency.value = f; return o; }
function G(c, v = 1) { const g = c.createGain(); g.gain.value = v; return g; }
function F(c, type, f, q = 0.7, gain = 0) { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = gain; return b; }
function N(c) { const s = c.createBufferSource(); s.buffer = noiseBuf(c); s.loop = true; s.loopStart = Math.random(); return s; }
function chain(...n) { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; }
function run(nodes, t, end) { for (const n of nodes) { n.start(t); n.stop(end); } }
function adsr(p, t, { a = 0.005, d = 0.1, s = 0.7, r = 0.2, peak = 1 }, dur) {
  p.cancelScheduledValues(t);
  p.setValueAtTime(0.0001, t);
  p.linearRampToValueAtTime(peak, t + a);
  p.setTargetAtTime(peak * s + 0.0001, t + a, d / 3 + 1e-4);
  const rel = t + Math.max(dur, a + 0.01);
  p.setTargetAtTime(0.0001, rel, r / 3 + 1e-4);
  return rel + r * 1.6 + 0.05;
}
function perc(p, t, peak, dec, a = 0.001) {
  p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(peak, t + a);
  p.exponentialRampToValueAtTime(0.0001, t + a + dec);
  return t + a + dec + 0.02;
}
function vib(c, param, rate, depth, t, end, delay = 0.15) {
  const l = O(c, 'sine', rate), g = G(c, 0);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(depth, t + delay + 0.2);
  l.connect(g); g.connect(param); l.start(t); l.stop(end);
}

/* ---------- Karplus–Strong plucked strings (santur, setar, tar, oud, qanun …) ---------- */
function ksData(sr, midi, pr) {
  const key = sr + '|' + pr.id + '|' + midi;
  if (_ks.has(key)) return _ks.get(key);
  const f = mtof(midi), len = Math.floor(sr * pr.len), out = new Float32Array(len);
  const strings = pr.strings || 1;
  for (let s = 0; s < strings; s++) {
    const ff = f * (1 + (s - (strings - 1) / 2) * (pr.detune || 0.002));
    const Np = Math.max(2, Math.round(sr / ff)), buf = new Float32Array(Np);
    let prev = 0;
    for (let i = 0; i < Np; i++) { prev += ((Math.random() * 2 - 1) - prev) * (0.15 + pr.bright * 0.85); buf[i] = prev; }
    const decay = Math.pow(0.001, 1 / (pr.t60 * ff)), pp = 0.5 + pr.bright * 0.45;
    let idx = 0;
    for (let i = 0; i < len; i++) {
      const nx = idx + 1 === Np ? 0 : idx + 1;
      out[i] += buf[idx] / strings;
      buf[idx] = decay * (buf[idx] * pp + buf[nx] * (1 - pp));
      idx = nx;
    }
  }
  const fade = Math.min(len, Math.floor(sr * 0.05));
  for (let i = 0; i < fade; i++) out[len - 1 - i] *= i / fade;
  _ks.set(key, out);
  return out;
}
const KS = {
  santur: { id: 'santur', strings: 3, detune: 0.0018, bright: 0.93, t60: 3.2, len: 3.5, eq: [['highpass', 180, 0.7], ['peaking', 3200, 1, 5]], click: 0.4 },
  setar: { id: 'setar', strings: 2, detune: 0.001, bright: 0.8, t60: 1.9, len: 2.4, eq: [['peaking', 1400, 2.2, 7], ['highpass', 120, 0.7]] },
  tar: { id: 'tar', strings: 2, detune: 0.0015, bright: 0.88, t60: 1.6, len: 2, eq: [['peaking', 2200, 1.5, 6]], buzz: 0.25 },
  oud: { id: 'oud', strings: 2, detune: 0.0012, bright: 0.5, t60: 2.2, len: 2.6, eq: [['lowpass', 3200, 0.7], ['peaking', 260, 1.2, 4]] },
  qanun: { id: 'qanun', strings: 3, detune: 0.0012, bright: 0.82, t60: 2.4, len: 2.8, eq: [['peaking', 2600, 1, 4]] },
  guitar: { id: 'guitar', strings: 1, bright: 0.6, t60: 2.6, len: 3, eq: [['peaking', 180, 1, 3], ['lowpass', 5000, 0.7]] },
  harp: { id: 'harp', strings: 1, bright: 0.62, t60: 3.4, len: 3.6, eq: [['lowpass', 6000, 0.7]] },
  koto: { id: 'koto', strings: 1, bright: 0.84, t60: 2.1, len: 2.4, eq: [['peaking', 2000, 1.5, 6]] },
  sitar: { id: 'sitar', strings: 2, detune: 0.002, bright: 0.92, t60: 2.6, len: 3, eq: [['peaking', 3000, 3, 8]], buzz: 0.5 },
  baglama: { id: 'baglama', strings: 3, detune: 0.0025, bright: 0.86, t60: 1.8, len: 2.2, eq: [['peaking', 1800, 1.4, 5]] },
};
function ksVoice(pr) {
  return (c, d, t, m, v, dur) => {
    const base = Math.round(m), cents = (m - base) * 100;
    const data = ksData(c.sampleRate, base, pr);
    const b = c.createBuffer(1, data.length, c.sampleRate); b.copyToChannel(data, 0);
    const s = c.createBufferSource(); s.buffer = b; s.detune.value = cents;
    let node = s;
    if (pr.buzz) { const sh = shaper(c, pr.buzz); node.connect(sh); node = sh; }
    for (const [ty, f, q, g] of pr.eq) { const fl = F(c, ty, f, q, g || 0); node.connect(fl); node = fl; }
    const g = G(c, 0); node.connect(g); g.connect(d);
    const end = t + Math.min(pr.len, Math.max(dur + 0.6, 0.6) * (pr.t60 > 2 ? 2.5 : 1.6));
    g.gain.setValueAtTime(v * 0.9, t); g.gain.setValueAtTime(v * 0.9, end - 0.12); g.gain.linearRampToValueAtTime(0, end);
    s.start(t); s.stop(end);
    if (pr.click) { const n = N(c), f = F(c, 'bandpass', 4000, 1), gn = G(c, 0); chain(n, f, gn, d); perc(gn.gain, t, v * pr.click * 0.3, 0.015); run([n], t, t + 0.05); }
  };
}

/* ---------- Drums ---------- */
const DR = {
  kick(c, d, t, m, v, dur, p = {}) {
    const { f0 = 160, f1 = 48, pd = 0.07, dec = 0.45, click = 0.6, drive = 0 } = p;
    const o = O(c, 'sine', f0); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + pd);
    const g = G(c, 0); const end = perc(g.gain, t, v, dec);
    o.connect(g);
    if (drive) chain(g, shaper(c, drive), G(c, 0.8), d); else g.connect(d);
    run([o], t, end);
    if (click) { const n = N(c), f = F(c, 'highpass', 1800), gn = G(c, 0); chain(n, f, gn, d); perc(gn.gain, t, v * click * 0.5, 0.018); run([n], t, t + 0.04); }
  },
  snare(c, d, t, m, v, dur, p = {}) {
    const { tone = 190, toneDec = 0.1, nDec = 0.18, hp = 1200, mix = 0.7 } = p;
    const o = O(c, 'triangle', tone * 1.6); o.frequency.exponentialRampToValueAtTime(tone, t + 0.03);
    const g = G(c, 0); chain(o, g, d); run([o], t, perc(g.gain, t, v * (1 - mix) * 1.1, toneDec));
    const n = N(c), f = F(c, 'highpass', hp), f2 = F(c, 'peaking', 5000, 1, 4), gn = G(c, 0); chain(n, f, f2, gn, d);
    run([n], t, perc(gn.gain, t, v * mix, nDec));
  },
  clap(c, d, t, m, v, dur, p = {}) {
    const { f = 1300, tail = 0.22 } = p;
    const n = N(c), bp = F(c, 'bandpass', f, 1.1), g = G(c, 0); chain(n, bp, g, d);
    const gp = g.gain; gp.setValueAtTime(0, t);
    for (let i = 0; i < 3; i++) { const tt = t + i * 0.011; gp.setValueAtTime(v, tt); gp.exponentialRampToValueAtTime(0.05, tt + 0.009); }
    gp.setValueAtTime(v * 0.8, t + 0.034); gp.exponentialRampToValueAtTime(0.0001, t + 0.034 + tail);
    run([n], t, t + 0.06 + tail);
  },
  hat(c, d, t, m, v, dur, p = {}) {
    const { dec = 0.05, hp = 7000, base = 40 } = p;
    const ratios = [2, 3, 4.16, 5.43, 6.79, 8.21], mix = G(c, 0.6);
    const oscs = ratios.map(r => { const o = O(c, 'square', base * r); o.connect(mix); return o; });
    const bp = F(c, 'bandpass', 10000, 0.8), hpf = F(c, 'highpass', hp), g = G(c, 0);
    chain(mix, bp, hpf, g, d);
    const n = N(c), gn = G(c, 0.25); chain(n, gn, bp);
    const end = perc(g.gain, t, v * 1.6, dec); run([...oscs, n], t, end);
  },
  cymbal(c, d, t, m, v, dur, p = {}) { DR.hat(c, d, t, m, v * 0.8, dur, { dec: p.dec || 1.6, hp: p.hp || 5000, base: p.base || 52 }); },
  tom(c, d, t, m, v, dur, p = {}) {
    const f = p.f || 120, o = O(c, 'sine', f * 1.6); o.frequency.exponentialRampToValueAtTime(f, t + 0.08);
    const g = G(c, 0); chain(o, g, d); run([o], t, perc(g.gain, t, v, p.dec || 0.35));
  },
  rim(c, d, t, m, v) {
    const o = O(c, 'triangle', 820), g = G(c, 0), bp = F(c, 'bandpass', 1700, 3); chain(o, bp, g, d); run([o], t, perc(g.gain, t, v * 1.4, 0.03));
  },
  cowbell(c, d, t, m, v) {
    const a = O(c, 'square', 545), b = O(c, 'square', 815), bp = F(c, 'bandpass', 900, 2), g = G(c, 0);
    a.connect(bp); b.connect(bp); chain(bp, g, d); run([a, b], t, perc(g.gain, t, v * 0.6, 0.28));
  },
  shaker(c, d, t, m, v) {
    const n = N(c), bp = F(c, 'bandpass', 6500, 1.5), g = G(c, 0); chain(n, bp, g, d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.5, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); run([n], t, t + 0.12);
  },
  conga(c, d, t, m, v, dur, p = {}) {
    const f = p.f || 210, o = O(c, 'sine', f * 1.25); o.frequency.exponentialRampToValueAtTime(f, t + 0.02);
    const g = G(c, 0); chain(o, g, d); run([o], t, perc(g.gain, t, v, p.dec || 0.25));
    const n = N(c), bp = F(c, 'bandpass', 2000, 2), gn = G(c, 0); chain(n, bp, gn, d); run([n], t, perc(gn.gain, t, v * 0.25, 0.02));
  },
  snap(c, d, t, m, v) {
    const n = N(c), bp = F(c, 'bandpass', 2600, 4), g = G(c, 0); chain(n, bp, g, d); run([n], t, perc(g.gain, t, v * 1.6, 0.05));
  },
  /* Persian & Middle-Eastern percussion */
  tombakDom(c, d, t, m, v) {
    const o = O(c, 'sine', 100); o.frequency.exponentialRampToValueAtTime(72, t + 0.12);
    const g = G(c, 0); chain(o, g, d); run([o], t, perc(g.gain, t, v, 0.55));
    const n = N(c), bp = F(c, 'bandpass', 170, 6), gn = G(c, 0); chain(n, bp, gn, d); run([n], t, perc(gn.gain, t, v * 2.2, 0.18));
  },
  tombakTek(c, d, t, m, v) {
    const n = N(c), bp = F(c, 'bandpass', 2600, 2.5), g = G(c, 0); chain(n, bp, g, d); run([n], t, perc(g.gain, t, v * 1.5, 0.05));
    const o = O(c, 'sine', 620), go = G(c, 0); chain(o, go, d); run([o], t, perc(go.gain, t, v * 0.5, 0.06));
  },
  tombakPelang(c, d, t, m, v) { for (let i = 0; i < 4; i++) DR.tombakTek(c, d, t + i * 0.028, m, v * (0.5 + i * 0.15)); },
  dafDom(c, d, t, m, v) {
    const o = O(c, 'sine', 78); o.frequency.exponentialRampToValueAtTime(60, t + 0.2);
    const g = G(c, 0); chain(o, g, d); run([o], t, perc(g.gain, t, v, 0.7));
    DR._jingle(c, d, t + 0.005, v * 0.55, 0.32);
  },
  dafTek(c, d, t, m, v) {
    const n = N(c), bp = F(c, 'bandpass', 1500, 1.5), g = G(c, 0); chain(n, bp, g, d); run([n], t, perc(g.gain, t, v * 0.9, 0.06));
    DR._jingle(c, d, t, v * 0.8, 0.22);
  },
  _jingle(c, d, t, v, len) {
    const n = N(c), hp = F(c, 'highpass', 6500), bp = F(c, 'peaking', 9000, 2, 6), g = G(c, 0); chain(n, hp, bp, g, d);
    const gp = g.gain; gp.setValueAtTime(0, t);
    const hits = 9;
    for (let i = 0; i < hits; i++) { const tt = t + (i / hits) * len * (0.7 + Math.random() * 0.3), a = v * (1 - i / hits) * (0.5 + Math.random() * 0.5); gp.setValueAtTime(a, tt); gp.setTargetAtTime(0.0001, tt + 0.002, 0.008); }
    run([n], t, t + len + 0.1);
  },
  riq(c, d, t, m, v) { DR._jingle(c, d, t, v, 0.18); },
  darbukaDoum(c, d, t, m, v) {
    const o = O(c, 'sine', 130); o.frequency.exponentialRampToValueAtTime(95, t + 0.06);
    const g = G(c, 0); chain(o, g, d); run([o], t, perc(g.gain, t, v, 0.4));
    const o2 = O(c, 'sine', 285), g2 = G(c, 0); chain(o2, g2, d); run([o2], t, perc(g2.gain, t, v * 0.25, 0.2));
  },
  darbukaTek(c, d, t, m, v) {
    const n = N(c), bp = F(c, 'bandpass', 3400, 3), g = G(c, 0); chain(n, bp, g, d); run([n], t, perc(g.gain, t, v * 1.6, 0.035));
    const o = O(c, 'sine', 950), go = G(c, 0); chain(o, go, d); run([o], t, perc(go.gain, t, v * 0.4, 0.09));
  },
  darbukaKa(c, d, t, m, v) { DR.darbukaTek(c, d, t, m, v * 0.55); },
  dohol(c, d, t, m, v) {
    const o = O(c, 'sine', 70); o.frequency.exponentialRampToValueAtTime(52, t + 0.15);
    const g = G(c, 0); chain(o, g, shaper(c, 0.2), d); run([o], t, perc(g.gain, t, v, 0.6));
    const n = N(c), lp = F(c, 'lowpass', 900), gn = G(c, 0); chain(n, lp, gn, d); run([n], t, perc(gn.gain, t, v * 0.5, 0.08));
  },
  bendir(c, d, t, m, v) {
    const o = O(c, 'sine', 90); o.frequency.exponentialRampToValueAtTime(70, t + 0.1);
    const g = G(c, 0); chain(o, g, d); run([o], t, perc(g.gain, t, v, 0.5));
    const n = N(c), bp = F(c, 'bandpass', 3500, 0.7), gn = G(c, 0); chain(n, bp, gn, d); run([n], t, perc(gn.gain, t, v * 0.3, 0.35));
  },
};

/* ---------- Pitched instruments ---------- */
function oscStack(c, d, t, m, v, dur, { types = ['sawtooth'], spread = 10, a = 0.01, dc = 0.2, s = 0.7, r = 0.2, cut = 3000, q = 0.8, fenv = 0, fdec = 0.2, peak = 0.3, drive = 0, vibr = 0, oct = [0] }) {
  const f = mtof(m), g = G(c, 0), lp = F(c, 'lowpass', cut, q);
  const end = adsr(g.gain, t, { a, d: dc, s, r, peak: v * peak }, dur);
  if (fenv) { lp.frequency.setValueAtTime(cut + fenv, t); lp.frequency.setTargetAtTime(cut, t + 0.005, fdec / 3); }
  const oscs = [];
  types.forEach((ty, i) => oct.forEach(ov => {
    const o = O(c, ty, f * Math.pow(2, ov)); o.detune.value = (i - (types.length - 1) / 2) * spread;
    if (vibr) vib(c, o.detune, 5.5, vibr, t, end);
    o.connect(lp); oscs.push(o);
  }));
  if (drive) chain(lp, shaper(c, drive), g, d); else chain(lp, g, d);
  run(oscs, t, end);
  return end;
}
function fm(c, d, t, m, v, dur, { ratio = 1, index = 3, idec = 0.4, a = 0.002, dc = 1, s = 0, r = 0.3, peak = 0.35 }) {
  const f = mtof(m), car = O(c, 'sine', f), mod = O(c, 'sine', f * ratio), mg = G(c, 0), g = G(c, 0);
  mg.gain.setValueAtTime(f * index, t); mg.gain.setTargetAtTime(f * index * 0.08, t, idec / 3);
  chain(mod, mg); mg.connect(car.frequency); chain(car, g, d);
  const end = adsr(g.gain, t, { a, d: dc, s, r, peak: v * peak }, dur); run([car, mod], t, end);
}
function formant(c, d, t, m, v, dur, vowel) {
  const F3 = { a: [800, 1150, 2900], o: [350, 800, 2400], e: [400, 2000, 2550], i: [270, 2290, 3010], u: [325, 700, 2530] }[vowel];
  const f = mtof(m), g = G(c, 0), o = O(c, 'sawtooth', f), o2 = O(c, 'sawtooth', f); o2.detune.value = 9;
  const end = adsr(g.gain, t, { a: 0.12, d: 0.3, s: 0.8, r: 0.35, peak: v * 0.9 }, dur);
  vib(c, o.detune, 5.2, 18, t, end, 0.25); vib(c, o2.detune, 5.4, 18, t, end, 0.25);
  const mix = G(c, 0.5); o.connect(mix); o2.connect(mix);
  F3.forEach((ff, i) => { const bp = F(c, 'bandpass', ff, 9 + i * 3), gg = G(c, [1, 0.5, 0.25][i]); chain(mix, bp, gg, g); });
  g.connect(d); run([o, o2], t, end);
}
const INST = {
  piano(c, d, t, m, v, dur) {
    const f = mtof(m), g = G(c, 0), lp = F(c, 'lowpass', 2500 + v * 4000);
    chain(lp, g, d);
    const end = t + Math.max(dur, 0.3) + 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.35, t + 0.004); g.gain.setTargetAtTime(v * 0.12, t + 0.01, 0.6); g.gain.setTargetAtTime(0.0001, t + Math.max(dur, 0.3), 0.12);
    const oscs = [1, 2, 3, 4, 5, 6].map(h => { const o = O(c, 'sine', f * h * (1 + 0.0004 * h * h)); const og = G(c, 1 / (h * h * 0.7 + 0.3)); og.gain.setTargetAtTime(0.0001, t, 1.2 / h); chain(o, og, lp); return o; });
    run(oscs, t, end);
    const n = N(c), bp = F(c, 'bandpass', f * 4, 2), gn = G(c, 0); chain(n, bp, gn, d); run([n], t, perc(gn.gain, t, v * 0.08, 0.02));
  },
  epiano: (c, d, t, m, v, dur) => fm(c, d, t, m, v, dur, { ratio: 1, index: 2.2, idec: 0.5, dc: 1.6, s: 0.15, r: 0.4, peak: 0.35 }),
  bell: (c, d, t, m, v, dur) => fm(c, d, t, m, v, dur, { ratio: 3.5, index: 3, idec: 1.2, dc: 2.5, s: 0, r: 1.5, peak: 0.25 }),
  marimba(c, d, t, m, v) {
    const f = mtof(m), a = O(c, 'sine', f), b = O(c, 'sine', f * 3.93), ga = G(c, 0), gb = G(c, 0);
    chain(a, ga, d); chain(b, gb, d); run([a, b], t, Math.max(perc(ga.gain, t, v * 0.5, 0.5), perc(gb.gain, t, v * 0.12, 0.08)));
  },
  kalimba(c, d, t, m, v) {
    const f = mtof(m), a = O(c, 'sine', f), b = O(c, 'sine', f * 5.4), ga = G(c, 0), gb = G(c, 0);
    chain(a, ga, d); chain(b, gb, d); run([a, b], t, Math.max(perc(ga.gain, t, v * 0.45, 1.1), perc(gb.gain, t, v * 0.1, 0.05)));
  },
  organ: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: ['sine', 'sine'], spread: 4, oct: [0, 1, -1], a: 0.01, s: 1, r: 0.08, cut: 5000, peak: 0.13 }),
  strings: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: ['sawtooth', 'sawtooth', 'sawtooth'], spread: 12, a: 0.35, s: 0.9, r: 0.6, cut: 2600, peak: 0.12, vibr: 8 }),
  brass: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: ['sawtooth', 'sawtooth'], spread: 8, a: 0.05, s: 0.8, r: 0.15, cut: 700, fenv: 2600, fdec: 0.25, peak: 0.16 }),
  pad: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: ['sawtooth', 'square', 'sawtooth'], spread: 14, a: 0.7, dc: 1, s: 0.8, r: 1.4, cut: 1100, q: 1.5, peak: 0.1 }),
  supersaw: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: Array(5).fill('sawtooth'), spread: 11, a: 0.008, s: 0.8, r: 0.25, cut: 5200, peak: 0.08 }),
  pluck: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: ['sawtooth', 'square'], spread: 7, a: 0.002, dc: 0.25, s: 0.05, r: 0.2, cut: 500, fenv: 4500, fdec: 0.18, peak: 0.18 }),
  lead: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: ['square', 'sawtooth'], spread: 6, a: 0.01, s: 0.75, r: 0.15, cut: 3200, q: 2, peak: 0.13, vibr: 14 }),
  chip: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: ['square'], a: 0.001, dc: 0.1, s: 0.6, r: 0.05, cut: 12000, peak: 0.12 }),
  acid: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: ['sawtooth'], a: 0.002, dc: 0.2, s: 0.5, r: 0.06, cut: 320, q: 16, fenv: 2600 * v, fdec: 0.16, peak: 0.22, drive: 0.25 }),
  sub: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: ['sine', 'triangle'], spread: 0, a: 0.005, s: 0.9, r: 0.08, cut: 900, peak: 0.45 }),
  bass808(c, d, t, m, v, dur) {
    const f = mtof(m), o = O(c, 'sine', f * 1.9); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    const g = G(c, 0); const end = t + Math.max(dur, 0.25) + 0.25;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.6, t + 0.004); g.gain.setTargetAtTime(v * 0.42, t + 0.02, 0.5); g.gain.setTargetAtTime(0.0001, t + Math.max(dur, 0.25), 0.07);
    chain(o, shaper(c, 0.35), g, d); run([o], t, end);
  },
  reese: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: ['sawtooth', 'sawtooth'], spread: 22, a: 0.01, s: 0.9, r: 0.12, cut: 520, q: 2, peak: 0.24, drive: 0.15 }),
  pluckBass: (c, d, t, m, v, dur) => oscStack(c, d, t, m, v, dur, { types: ['square', 'sawtooth'], spread: 5, a: 0.003, dc: 0.18, s: 0.3, r: 0.08, cut: 300, fenv: 1600, fdec: 0.12, peak: 0.25 }),
  kamancheh(c, d, t, m, v, dur) {
    const f = mtof(m), o = O(c, 'sawtooth', f), g = G(c, 0), bp = F(c, 'bandpass', 1300, 0.8), pk = F(c, 'peaking', 2600, 2, 6);
    const end = adsr(g.gain, t, { a: 0.14, d: 0.3, s: 0.85, r: 0.22, peak: v * 0.5 }, dur);
    vib(c, o.detune, 5.6, 22, t, end, 0.2); chain(o, bp, pk, g, d); run([o], t, end);
    const n = N(c), nb = F(c, 'bandpass', f * 2, 4), gn = G(c, 0); chain(n, nb, gn, d); adsr(gn.gain, t, { a: 0.05, d: 0.2, s: 0.4, r: 0.2, peak: v * 0.06 }, dur); run([n], t, end);
  },
  ney(c, d, t, m, v, dur) {
    const f = mtof(m), o = O(c, 'triangle', f), o2 = O(c, 'sine', f * 2), g = G(c, 0), g2 = G(c, 0.18), lp = F(c, 'lowpass', 2400);
    const end = adsr(g.gain, t, { a: 0.1, d: 0.3, s: 0.8, r: 0.25, peak: v * 0.42 }, dur);
    vib(c, o.detune, 4.8, 14, t, end, 0.3); vib(c, o2.detune, 4.8, 14, t, end, 0.3);
    o.connect(lp); chain(o2, g2, lp); chain(lp, g, d);
    const n = N(c), nb = F(c, 'bandpass', f * 1.5, 3), gn = G(c, 0); chain(n, nb, gn, d); adsr(gn.gain, t, { a: 0.04, d: 0.2, s: 0.5, r: 0.25, peak: v * 0.22 }, dur);
    run([o, o2, n], t, end);
  },
  sorna(c, d, t, m, v, dur) {
    const f = mtof(m), o = O(c, 'sawtooth', f), o2 = O(c, 'square', f), g = G(c, 0), bp = F(c, 'bandpass', 1800, 2.5), pk = F(c, 'peaking', 3200, 3, 8);
    const end = adsr(g.gain, t, { a: 0.03, d: 0.1, s: 0.9, r: 0.1, peak: v * 0.32 }, dur);
    vib(c, o.detune, 6, 12, t, end, 0.15);
    const mx = G(c, 0.5); o.connect(mx); o2.connect(mx); chain(mx, bp, pk, g, d); run([o, o2], t, end);
  },
  duduk(c, d, t, m, v, dur) {
    const f = mtof(m), o = O(c, 'square', f), g = G(c, 0), lp = F(c, 'lowpass', 1100, 1.5);
    const end = adsr(g.gain, t, { a: 0.12, d: 0.3, s: 0.85, r: 0.3, peak: v * 0.3 }, dur);
    vib(c, o.detune, 4.5, 10, t, end, 0.35); chain(o, lp, g, d); run([o], t, end);
  },
  voxA: (c, d, t, m, v, dur) => formant(c, d, t, m, v, dur, 'a'),
  voxO: (c, d, t, m, v, dur) => formant(c, d, t, m, v, dur, 'o'),
  voxE: (c, d, t, m, v, dur) => formant(c, d, t, m, v, dur, 'e'),
  voxI: (c, d, t, m, v, dur) => formant(c, d, t, m, v, dur, 'i'),
};
for (const k in KS) INST[k] = ksVoice(KS[k]);

/* ---------- FX ---------- */
const FX = {
  riser(c, d, t, m, v, dur = 4) {
    dur = Math.max(dur, 1); const n = N(c), bp = F(c, 'bandpass', 300, 2), g = G(c, 0); chain(n, bp, g, d);
    bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(9000, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * 0.6, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.05);
    const o = O(c, 'sawtooth', 110), go = G(c, 0), lp = F(c, 'lowpass', 2000); o.frequency.exponentialRampToValueAtTime(880, t + dur);
    chain(o, lp, go, d); go.gain.setValueAtTime(0.0001, t); go.gain.exponentialRampToValueAtTime(v * 0.12, t + dur); go.gain.linearRampToValueAtTime(0, t + dur + 0.05);
    run([n, o], t, t + dur + 0.1);
  },
  downlifter(c, d, t, m, v, dur = 3) {
    dur = Math.max(dur, 1); const n = N(c), bp = F(c, 'bandpass', 8000, 1.5), g = G(c, 0); chain(n, bp, g, d);
    bp.frequency.setValueAtTime(8000, t); bp.frequency.exponentialRampToValueAtTime(200, t + dur);
    g.gain.setValueAtTime(v * 0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); run([n], t, t + dur + 0.05);
  },
  impact(c, d, t, m, v) {
    const o = O(c, 'sine', 90); o.frequency.exponentialRampToValueAtTime(32, t + 0.8);
    const g = G(c, 0); chain(o, shaper(c, 0.3), g, d); run([o], t, perc(g.gain, t, v, 2.2));
    const n = N(c), lp = F(c, 'lowpass', 3000), gn = G(c, 0); lp.frequency.exponentialRampToValueAtTime(200, t + 1.5); chain(n, lp, gn, d); run([n], t, perc(gn.gain, t, v * 0.6, 1.6));
  },
  sweep(c, d, t, m, v, dur = 2) {
    const n = N(c), hp = F(c, 'highpass', 200, 4), g = G(c, 0); chain(n, hp, g, d);
    hp.frequency.setValueAtTime(200, t); hp.frequency.exponentialRampToValueAtTime(14000, t + dur);
    adsr(g.gain, t, { a: dur * 0.6, d: 0.2, s: 0.8, r: 0.3, peak: v * 0.4 }, dur); run([n], t, t + dur + 0.6);
  },
  laser(c, d, t, m, v) {
    const o = O(c, 'square', 2400); o.frequency.exponentialRampToValueAtTime(90, t + 0.35);
    const g = G(c, 0); chain(o, F(c, 'lowpass', 5000), g, d); run([o], t, perc(g.gain, t, v * 0.25, 0.35));
  },
  revCymbal(c, d, t, m, v, dur = 2) {
    const n = N(c), hp = F(c, 'highpass', 5500), g = G(c, 0); chain(n, hp, g, d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * 0.55, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.02); run([n], t, t + dur + 0.05);
  },
  crackle(c, d, t, m, v, dur = 4) {
    const sr = c.sampleRate, len = Math.floor(sr * dur), b = c.createBuffer(1, len, sr), x = b.getChannelData(0);
    for (let i = 0; i < len; i++) { if (Math.random() < 0.0009) { const a = (Math.random() * 2 - 1) * 0.8; for (let k = 0; k < 30 && i + k < len; k++) x[i + k] += a * Math.exp(-k / 6); } x[i] += (Math.random() * 2 - 1) * 0.01; }
    const s = c.createBufferSource(); s.buffer = b; const g = G(c, v); chain(s, F(c, 'bandpass', 3000, 0.5), g, d); s.start(t);
  },
  siren(c, d, t, m, v, dur = 2) {
    const o = O(c, 'sawtooth', 700), l = O(c, 'sine', 3), lg = G(c, 380), g = G(c, 0); chain(l, lg); lg.connect(o.frequency);
    chain(o, F(c, 'lowpass', 2500), g, d); adsr(g.gain, t, { a: 0.05, d: 0.1, s: 1, r: 0.2, peak: v * 0.12 }, dur); run([o, l], t, t + dur + 0.4);
  },
  glitch(c, d, t, m, v) {
    for (let i = 0; i < 12; i++) { const tt = t + i * 0.045, o = O(c, 'square', 200 + Math.random() * 2400), g = G(c, 0); chain(o, g, d); run([o], tt, perc(g.gain, tt, v * 0.12, 0.03)); }
  },
  whoosh(c, d, t, m, v, dur = 1.5) {
    const n = N(c), bp = F(c, 'bandpass', 400, 2), g = G(c, 0); chain(n, bp, g, d);
    bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(5000, t + dur / 2); bp.frequency.exponentialRampToValueAtTime(300, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * 0.6, t + dur / 2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); run([n], t, t + dur + 0.05);
  },
  tapeStop(c, d, t, m, v) {
    const g = G(c, 0); g.connect(d); g.gain.setValueAtTime(v * 0.08, t); g.gain.linearRampToValueAtTime(0, t + 1.1);
    const os = [0, 3, 7, 12].map(i => { const o = O(c, 'sawtooth', mtof(57 + i)); o.frequency.exponentialRampToValueAtTime(18, t + 1.1); chain(o, F(c, 'lowpass', 2500), g); return o; });
    run(os, t, t + 1.15);
  },
  horn(c, d, t, m, v) {
    [0, 0.18, 0.36, 0.5].forEach((dt, i) => { const tt = t + dt; [0, 4, 7].forEach(s => { const o = O(c, 'sawtooth', mtof(62 + s + (i === 3 ? 5 : 0))), g = G(c, 0); chain(o, F(c, 'lowpass', 2200), g, d); run([o], tt, adsr(g.gain, tt, { a: 0.01, d: 0.05, s: 0.9, r: 0.05, peak: v * 0.06 }, i === 3 ? 0.6 : 0.12)); }); });
  },
};

/* ---------- Unified voice lookup ---------- */
function voiceFn(id) {
  if (DR[id]) return DR[id]; if (INST[id]) return INST[id]; if (FX[id]) return FX[id];
  if (id && id.startsWith('user:')) return (c, d, t, m, v, dur, p) => { const buf = USER_BUFS[id]; if (!buf) return; const s = c.createBufferSource(); s.buffer = buf; s.playbackRate.value = Math.pow(2, (m - 60) / 12); const g = G(c, v); chain(s, g, d); s.start(t); };
  if (id && id.startsWith('vphr:')) return vocalVoice(id);
  if (id && id.startsWith('buf:')) return (c, d, t, m, v) => { const buf = BUF_CACHE[id]; if (!buf) return; const s = c.createBufferSource(); s.buffer = buf; const g = G(c, v); chain(s, g, d); s.start(t); };
  return null;
}
const USER_BUFS = {}, BUF_CACHE = {};

/* ---------- helpers ---------- */
async function renderVoice(id, midi = 60, dur = 0.6, params, tail = 1.2, sr = 44100) {
  const fn = voiceFn(id); const len = dur + tail;
  const oc = new OfflineAudioContext(2, Math.ceil(len * sr), sr);
  fn(oc, oc.destination, 0.01, midi, 0.9, dur, params);
  return oc.startRendering();
}
