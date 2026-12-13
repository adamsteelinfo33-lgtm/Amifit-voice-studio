/* Amifit voice Studio — realistic effects: reverb with early reflections & frequency-dependent decay, ping-pong delay,
   stereo chorus, phaser, auto-filter, saturation, bitcrusher, compressor, parametric EQ, stereo widener.
   Each insert effect works in live and offline contexts. */
'use strict';
const REVERBS = {
  room: { fa: 'اتاق', en: 'Room', de: 'Raum', sec: 0.9, pre: 0.008, damp: 0.55, er: 0.6, width: 0.7 },
  studio: { fa: 'استودیو', en: 'Studio', de: 'Studio', sec: 1.4, pre: 0.012, damp: 0.5, er: 0.5, width: 0.8 },
  plate: { fa: 'پلیت', en: 'Plate', de: 'Plate', sec: 2.0, pre: 0.004, damp: 0.25, er: 0.15, width: 1 },
  hall: { fa: 'سالن کنسرت', en: 'Concert hall', de: 'Konzertsaal', sec: 2.9, pre: 0.025, damp: 0.45, er: 0.45, width: 1 },
  cathedral: { fa: 'کلیسا / مسجد', en: 'Cathedral', de: 'Kathedrale', sec: 5.5, pre: 0.04, damp: 0.5, er: 0.35, width: 1 },
  spring: { fa: 'فنری', en: 'Spring', de: 'Feder', sec: 1.6, pre: 0.002, damp: 0.2, er: 0, width: 0.6, spring: true },
};
const _irCache = new Map();
/* Impulse response: sparse early reflections + decorrelated diffuse tail whose high end decays faster (air absorption) */
function makeIR(c, preset = 'hall') {
  if (typeof preset === 'number') preset = 'hall';
  const pr = REVERBS[preset] || REVERBS.hall, sr = c.sampleRate, key = sr + preset;
  let data = _irCache.get(key);
  if (!data) {
    const len = Math.floor(sr * (pr.sec + pr.pre + 0.1)); data = [new Float32Array(len), new Float32Array(len)];
    const r = rng(preset.length * 977 + 13), preN = Math.floor(pr.pre * sr);
    for (let ch = 0; ch < 2; ch++) {
      const x = data[ch];
      for (let k = 0; k < 18; k++) { const at = preN + Math.floor((0.003 + r() * 0.075) * sr * (1 + ch * 0.07)); if (at < len) x[at] += (r() * 2 - 1) * pr.er * (1 - k / 22); }
      let lp = 0;
      for (let i = preN; i < len; i++) {
        const tt = (i - preN) / sr, env = Math.pow(10, -3 * tt / pr.sec), build = Math.min(1, tt / 0.03);
        const coef = clamp(0.9 - pr.damp * (tt / pr.sec) * 0.85, 0.04, 0.95);
        lp += ((Math.random() * 2 - 1) - lp) * coef;
        x[i] += lp * env * build * (pr.spring ? (1 + 0.6 * Math.sin(i / sr * 2 * Math.PI * 23)) : 1);
      }
    }
    if (pr.width < 1) { const a = data[0], b = data[1], w = pr.width; for (let i = 0; i < len; i++) { const m = (a[i] + b[i]) / 2; a[i] = m + (a[i] - m) * w; b[i] = m + (b[i] - m) * w; } }
    let mx = 0; for (const x of data) for (let i = 0; i < x.length; i++) mx = Math.max(mx, Math.abs(x[i]));
    for (const x of data) for (let i = 0; i < x.length; i++) x[i] /= mx * 2.2;
    _irCache.set(key, data);
  }
  const b = c.createBuffer(2, data[0].length, sr); b.copyToChannel(data[0], 0); b.copyToChannel(data[1], 1); return b;
}

/* ---------- Insert effect definitions: params with [min, max, default] ---------- */
const FXDEF = {
  eq: { fa: 'اکولایزر', en: 'Parametric EQ', de: 'Parametrischer EQ', p: { low: [-15, 15, 0], midF: [200, 6000, 1200], mid: [-15, 15, 0], high: [-15, 15, 0], hpf: [20, 600, 20] } },
  comp: { fa: 'کمپرسور', en: 'Compressor', de: 'Kompressor', p: { thr: [-50, 0, -20], ratio: [1, 20, 4], att: [0.001, 0.1, 0.01], rel: [0.03, 1, 0.2], gain: [0, 24, 4] } },
  drive: { fa: 'ساچوریشن / دیستورشن', en: 'Saturation / drive', de: 'Sättigung / Verzerrung', p: { amt: [0, 1, 0.3], tone: [500, 12000, 6000], mix: [0, 1, 0.6] } },
  chorus: { fa: 'کُر استریو', en: 'Stereo chorus', de: 'Stereo-Chorus', p: { rate: [0.1, 4, 0.8], depth: [0, 1, 0.5], mix: [0, 1, 0.45] } },
  phaser: { fa: 'فیزر', en: 'Phaser', de: 'Phaser', p: { rate: [0.05, 5, 0.4], depth: [0, 1, 0.7], fb: [0, 0.85, 0.5], mix: [0, 1, 0.5] } },
  filter: { fa: 'فیلتر / وا-وا', en: 'Auto-filter', de: 'Auto-Filter', p: { cut: [60, 16000, 2000], q: [0.3, 18, 4], rate: [0, 8, 0], depth: [0, 1, 0.5] } },
  crush: { fa: 'بیت‌کراشر', en: 'Bitcrusher', de: 'Bitcrusher', p: { bits: [2, 12, 6], mix: [0, 1, 0.5] } },
  widen: { fa: 'پهن‌کننده استریو', en: 'Stereo widener', de: 'Stereo-Verbreiterung', p: { width: [0, 1, 0.6], ms: [2, 30, 14] } },
  delay: { fa: 'دیلی پینگ‌پنگ', en: 'Ping-pong delay', de: 'Ping-Pong-Delay', p: { time: [0.05, 1, 0.375], fb: [0, 0.9, 0.4], tone: [800, 12000, 4000], mix: [0, 1, 0.3] } },
  reverb: { fa: 'ریورب', en: 'Reverb', de: 'Hall', p: { type: [0, 5, 3], mix: [0, 1, 0.3] } },
};
/* Extension point: extra insert types (engine_plus.js) add a FXDEF entry plus a builder here.
   builder(c, p, io) wires io.input → io.wet (and may use io.dry/io.mix/io.osc); may return extra fields (e.g. retempo). */
const FX_EXT = {};
function fxName(type) { const d = FXDEF[type]; return d[LANG] || d.en; }
function lfo(c, rate, depth, param, nodes) { const o = O(c, 'sine', rate), g = G(c, depth); o.connect(g); g.connect(param); o.start(); nodes.push(o); return { o, g }; }
function makeInsert(c, fx) {
  const p = { ...Object.fromEntries(Object.entries(FXDEF[fx.type].p).map(([k, v]) => [k, v[2]])), ...fx.p };
  const input = G(c, 1), output = G(c, 1), dry = G(c, 1), wet = G(c, 0), osc = [];
  input.connect(dry); dry.connect(output); wet.connect(output);
  const mix = m => { dry.gain.value = Math.cos(m * Math.PI / 2); wet.gain.value = Math.sin(m * Math.PI / 2); };
  const T = fx.type;
  if (T === 'eq') { dry.gain.value = 0; wet.gain.value = 1; chain(input, F(c, 'highpass', p.hpf, 0.7), F(c, 'lowshelf', 110, 0.7, p.low), F(c, 'peaking', p.midF, 1, p.mid), F(c, 'highshelf', 7500, 0.7, p.high), wet); }
  if (T === 'comp') { const k = c.createDynamicsCompressor(); k.threshold.value = p.thr; k.ratio.value = p.ratio; k.attack.value = p.att; k.release.value = p.rel; k.knee.value = 8; dry.gain.value = 0; wet.gain.value = Math.pow(10, p.gain / 20); chain(input, k, wet); }
  if (T === 'drive') { mix(p.mix); chain(input, F(c, 'highpass', 30), shaper(c, p.amt), F(c, 'lowpass', p.tone, 0.7), G(c, 1 - p.amt * 0.45), wet); }
  if (T === 'chorus') {
    mix(p.mix); [[-1, 0.011, 0], [1, 0.017, Math.PI]].forEach(([pan, base], i) => {
      const d = c.createDelay(0.1); d.delayTime.value = base; const pn = c.createStereoPanner(); pn.pan.value = pan * 0.9;
      lfo(c, p.rate * (1 + i * 0.13), 0.004 * p.depth, d.delayTime, osc); chain(input, d, pn, wet);
    });
  }
  if (T === 'phaser') {
    mix(p.mix); let node = input; const aps = [];
    for (let i = 0; i < 6; i++) { const a = F(c, 'allpass', 400 * (i + 1), 0.6); aps.push(a); node.connect(a); node = a; lfo(c, p.rate, 300 * (i + 1) * p.depth, a.frequency, osc); }
    const fb = G(c, p.fb); node.connect(fb); fb.connect(aps[0]); node.connect(wet);
  }
  if (T === 'filter') { const f = F(c, 'lowpass', p.cut, p.q); dry.gain.value = 0; wet.gain.value = 1; chain(input, f, wet); if (p.rate > 0) lfo(c, p.rate, p.cut * 0.9 * p.depth, f.frequency, osc); fx._f = f; }
  if (T === 'crush') { mix(p.mix); const ws = c.createWaveShaper(), steps = Math.pow(2, p.bits), cv = new Float32Array(4096); for (let i = 0; i < 4096; i++) { const x = i / 2048 - 1; cv[i] = Math.round(x * steps) / steps; } ws.curve = cv; chain(input, ws, F(c, 'lowpass', 2000 + p.bits * 1200), wet); }
  if (T === 'widen') {
    dry.gain.value = 1; wet.gain.value = p.width;
    const sp = c.createChannelSplitter(2), mg = c.createChannelMerger(2), d = c.createDelay(0.05); d.delayTime.value = p.ms / 1000;
    const inv = G(c, -1); input.connect(sp); sp.connect(mg, 0, 0); sp.connect(d, 1); d.connect(inv); inv.connect(mg, 0, 1); chain(mg, F(c, 'highpass', 250), wet);
  }
  if (T === 'delay') {
    mix(p.mix); const sp = c.createChannelMerger(2), dl = c.createDelay(2), dr = c.createDelay(2); dl.delayTime.value = p.time; dr.delayTime.value = p.time;
    const fb = G(c, p.fb), tone = F(c, 'lowpass', p.tone, 0.5), hp = F(c, 'highpass', 180), mono = G(c, 0.7);
    chain(input, mono, dl); chain(dl, dr); dl.connect(sp, 0, 0); dr.connect(sp, 0, 1); chain(dr, tone, hp, fb, dl); sp.connect(wet);
  }
  if (T === 'reverb') { mix(p.mix); const cv = c.createConvolver(); cv.buffer = makeIR(c, Object.keys(REVERBS)[Math.round(p.type)] || 'hall'); chain(input, F(c, 'highpass', 150), cv, wet); }
  let ext = null; if (FX_EXT[T]) { try { ext = FX_EXT[T](c, p, { input, output, dry, wet, mix, osc }); } catch (e) { console.warn('fx', T, e); dry.gain.value = 1; wet.gain.value = 0; } }
  return { input, output, osc, ...(ext || {}) };
}
/* Insert chain on a channel: in → [inserts…] → autoFilter → out */
function buildInserts(c, ch, tr) {
  try { ch.in.disconnect(); } catch (e) { }
  (ch.ins || []).forEach(i => { try { i.output.disconnect(); i.osc.forEach(o => o.stop()); } catch (e) { } });
  ch.ins = [];
  let node = ch.in;
  for (const fx of (tr.fx || [])) { if (!fx.on || !FXDEF[fx.type]) continue; const ins = makeInsert(c, fx); node.connect(ins.input); node = ins.output; ch.ins.push(ins); }
  node.connect(ch.autoF);
}
