/* Amifit voice Studio — DJ: two decks, 3-band EQ, filter, crossfader, tempo, sync, loops, hot cues, AI transition, set recording */
'use strict';
const DJ = {
  decks: {}, xf: 0.5, tracks: [], ready: false,
  init() {
    for (const id of ['A', 'B']) {
      const c = ctx, d = { id, buf: null, src: null, playing: false, offset: 0, start: 0, rate: 1, baseBpm: 120, key: '', cue: 0, hot: [null, null, null, null], loop: null, peaks: null, firstBeat: 0, name: '', echo: 0 };
      d.trim = G(c, 1); d.low = F(c, 'lowshelf', 220); d.mid = F(c, 'peaking', 1100, 0.9); d.high = F(c, 'highshelf', 3800);
      d.hp = F(c, 'highpass', 10, 0.9); d.lp = F(c, 'lowpass', 22000, 0.9); d.fader = G(c, 1); d.xg = G(c, 1);
      d.echoSend = G(c, 0); d.echo = c.createDelay(2); d.echoFb = G(c, 0.45);
      d.an = c.createAnalyser(); d.an.fftSize = 512;
      chain(d.trim, d.low, d.mid, d.high, d.hp, d.lp, d.fader, d.xg, MIX.djBus);
      d.fader.connect(d.an);
      chain(d.lp, d.echoSend, d.echo, d.echoFb, d.echo); d.echo.connect(d.xg);
      this.decks[id] = d;
    }
    this.applyXf(); this.ready = true;
  },
  reconnect() { for (const id in this.decks) { const d = this.decks[id]; try { d.xg.disconnect(); } catch (e) { } d.xg.connect(MIX.djBus); } },
  pos(d) { if (!d.buf) return 0; if (!d.playing) return d.offset; let p = d.offset + (ctx.currentTime - d.start) * d.rate; if (d.loop && p > d.loop.e) p = d.loop.s + ((p - d.loop.s) % (d.loop.e - d.loop.s)); return Math.min(p, d.buf.duration); },
  bpm(d) { return d.baseBpm * d.rate; },
  async load(id, item) {
    ensureCtx(); const d = this.decks[id];
    this.pause(id); d.name = item.name; $(`#dk${id} .dk-title`).textContent = '…' + t('rendering');
    let buf = item.buf;
    if (!buf) { buf = await this.renderDemo(item); item.buf = buf; }
    d.buf = buf; d.offset = 0; d.cue = 0; d.hot = [null, null, null, null]; d.loop = null;
    const a = item.bpm ? { bpm: item.bpm, first: 0.02 } : detectBpm(buf);
    d.baseBpm = a.bpm; d.firstBeat = a.first; d.key = item.key || detectKey(buf).name;
    d.peaks = peaks(buf, 2400); d.rate = 1; $(`#tempo${id}`).value = 0;
    this.renderDeck(id); toast(t('loadedDeck') + ' ' + id + ': ' + item.name);
  },
  async renderDemo(item) {
    const S = makeSong({ genre: item.genre, root: item.root, bpm: item.bpm, seed: item.seed, bars: 4 });
    const L = LANG === 'fa';
    S.sections = [
      { name: 'i', bars: 8, on: Object.fromEntries(S.tracks.map(t => [t.id, t.type === 'drum'])) },
      { name: 'a', bars: 16, on: Object.fromEntries(S.tracks.map(t => [t.id, t.oct !== 5])) },
      { name: 'b', bars: 16, on: Object.fromEntries(S.tracks.map(t => [t.id, true])) },
      { name: 'c', bars: 8, on: Object.fromEntries(S.tracks.map(t => [t.id, t.type !== 'drum' || t.role === 'kick'])) },
      { name: 'd', bars: 16, on: Object.fromEntries(S.tracks.map(t => [t.id, true])) },
      { name: 'o', bars: 8, on: Object.fromEntries(S.tracks.map(t => [t.id, t.type === 'drum'])) },
    ];
    S.master.gain = 1.1;
    return renderProject(S, { song: true });
  },
  play(id) {
    const d = this.decks[id]; if (!d.buf || d.playing) return; ensureCtx();
    const s = ctx.createBufferSource(); s.buffer = d.buf; s.playbackRate.value = d.rate;
    if (d.loop) { s.loop = true; s.loopStart = d.loop.s; s.loopEnd = d.loop.e; }
    s.connect(d.trim); s.start(ctx.currentTime + 0.005, d.offset); d.start = ctx.currentTime + 0.005; d.src = s; d.playing = true;
    s.onended = () => { if (d.src === s && d.playing) { d.playing = false; d.offset = 0; this.renderDeck(id); } };
    this.renderDeck(id);
  },
  pause(id) { const d = this.decks[id]; if (!d || !d.playing) return; d.offset = this.pos(d); d.playing = false; try { d.src.stop(); } catch (e) { } d.src = null; this.renderDeck(id); },
  toggle(id) { const d = this.decks[id]; d.playing ? this.pause(id) : this.play(id); },
  seek(id, p) { const d = this.decks[id]; if (!d.buf) return; const was = d.playing; if (was) this.pause(id); d.offset = clamp(p, 0, d.buf.duration - 0.05); if (was) this.play(id); },
  cue(id) { const d = this.decks[id]; if (d.playing) { this.pause(id); d.offset = d.cue; } else { d.cue = this.snap(d, this.pos(d)); d.offset = d.cue; } this.renderDeck(id); },
  snap(d, p) { const beat = 60 / d.baseBpm; return d.firstBeat + Math.round((p - d.firstBeat) / beat) * beat; },
  setRate(id, r) { const d = this.decks[id]; if (d.playing) { d.offset = this.pos(d); d.start = ctx.currentTime; d.src.playbackRate.setValueAtTime(r, ctx.currentTime); } d.rate = r; this.renderDeck(id, true); },
  sync(id) {
    const d = this.decks[id], o = this.decks[id === 'A' ? 'B' : 'A']; if (!d.buf || !o.buf) return toast(t('needBoth'), 'warn');
    const r = this.bpm(o) / d.baseBpm; this.setRate(id, r); $(`#tempo${id}`).value = ((r - 1) * 100).toFixed(1);
    if (o.playing) { // phase-align beats
      const beat = 60 / d.baseBpm, ob = 60 / o.baseBpm;
      const ophase = ((this.pos(o) - o.firstBeat) / ob) % 1, mp = this.pos(d), myBeat = Math.floor((mp - d.firstBeat) / beat);
      const target = d.firstBeat + (myBeat + ophase) * beat; this.seek(id, target < 0 ? target + beat : target);
    }
    toast(`${t('synced')} ${id} → ${this.bpm(o).toFixed(1)} BPM`);
  },
  hot(id, i, del) {
    const d = this.decks[id]; if (!d.buf) return;
    if (del) d.hot[i] = null; else if (d.hot[i] == null) d.hot[i] = this.snap(d, this.pos(d)); else this.seek(id, d.hot[i]);
    this.renderDeck(id);
  },
  setLoop(id, beats) {
    const d = this.decks[id]; if (!d.buf) return;
    if (!beats || (d.loop && d.loop.beats === beats)) { const p = this.pos(d); d.loop = null; if (d.src) { d.src.loop = false; } if (d.playing) { d.offset = p; d.start = ctx.currentTime; } this.renderDeck(id); return; }
    const p = this.pos(d), s = this.snap(d, p - 0.05 < 0 ? 0 : p), e = s + beats * 60 / d.baseBpm;
    if (d.playing) { d.offset = p; d.start = ctx.currentTime; }
    d.loop = { s, e, beats }; if (d.src) { d.src.loopStart = s; d.src.loopEnd = e; d.src.loop = true; }
    this.renderDeck(id);
  },
  knob(k, key, v) {
    const [, id, what] = key.split('.'), d = this.decks[id]; if (!d) return; const now = ctx ? ctx.currentTime : 0;
    if (what === 'low' || what === 'mid' || what === 'high') d[what].gain.setTargetAtTime(v <= -24 ? -40 : v, now, 0.01);
    if (what === 'trim') d.trim.gain.setTargetAtTime(v, now, 0.01);
    if (what === 'filter') { // single-knob DJ filter: left = low-pass, right = high-pass
      d.lp.frequency.setTargetAtTime(v < 0 ? 22000 * Math.pow(0.01, -v) : 22000, now, 0.02);
      d.hp.frequency.setTargetAtTime(v > 0 ? 10 * Math.pow(800, v) : 10, now, 0.02);
    }
    if (what === 'echo') { d.echoSend.gain.setTargetAtTime(v, now, 0.02); d.echo.delayTime.setTargetAtTime(60 / this.bpm(d) * 0.75, now, 0.02); }
  },
  applyXf() {
    const x = this.xf, a = Math.cos(x * Math.PI / 2), b = Math.cos((1 - x) * Math.PI / 2), now = ctx.currentTime;
    this.decks.A.xg.gain.setTargetAtTime(a, now, 0.01); this.decks.B.xg.gain.setTargetAtTime(b, now, 0.01);
  },
  /* AI transition: sync incoming deck, start on phrase, 16-beat blend with bass swap and filter */
  async autoMix() {
    const A = this.decks.A, B = this.decks.B;
    const from = this.xf <= 0.5 ? 'A' : 'B', to = from === 'A' ? 'B' : 'A', F0 = this.decks[from], T0 = this.decks[to];
    if (!F0.buf || !T0.buf) return toast(t('needBoth'), 'warn');
    if (!F0.playing) this.play(from);
    this.sync(to);
    const beat = 60 / this.bpm(F0), now = ctx.currentTime, ph = ((this.pos(F0) - F0.firstBeat) / (60 / F0.baseBpm));
    const toPhrase = (16 - (ph % 16)) * beat; const startAt = now + toPhrase;
    this.pause(to); T0.offset = T0.firstBeat; T0.rate = this.bpm(F0) / T0.baseBpm;
    toast(t('aiMixStart') + ' ' + toPhrase.toFixed(1) + 's');
    setTimeout(() => {
      this.play(to);
      const dur = beat * 16, t0 = ctx.currentTime, tl = T0.low.gain, fl = F0.low.gain;
      tl.setValueAtTime(-40, t0); tl.setValueAtTime(-40, t0 + dur / 2); tl.linearRampToValueAtTime(0, t0 + dur / 2 + beat);
      fl.setValueAtTime(0, t0 + dur / 2); fl.linearRampToValueAtTime(-40, t0 + dur / 2 + beat);
      F0.hp.frequency.setValueAtTime(10, t0 + dur / 2); F0.hp.frequency.exponentialRampToValueAtTime(900, t0 + dur);
      const steps = 64, target = to === 'B' ? 1 : 0, start = this.xf;
      let i = 0; const iv = setInterval(() => { i++; this.xf = start + (target - start) * (i / steps); this.applyXf(); $('#xf').value = this.xf; if (i >= steps) { clearInterval(iv); this.pause(from); F0.low.gain.cancelScheduledValues(ctx.currentTime); F0.low.gain.value = 0; F0.hp.frequency.cancelScheduledValues(ctx.currentTime); F0.hp.frequency.value = 10; toast(t('aiMixDone')); } }, dur * 1000 / steps);
    }, toPhrase * 1000);
  },
  /* ---------- UI ---------- */
  renderDeck(id, light) {
    const d = this.decks[id], el = $(`#dk${id}`); if (!el) return;
    el.querySelector('.dk-title').textContent = d.name || t('noTrack');
    el.querySelector('.dk-bpm').textContent = d.buf ? this.bpm(d).toFixed(1) : '—';
    el.querySelector('.dk-key').textContent = d.key || '—';
    el.querySelector('.dk-play').classList.toggle('on', d.playing);
    el.querySelector('.disc').classList.toggle('spin', d.playing);
    el.querySelector('.disc').style.animationDuration = (1.8 / d.rate) + 's';
    if (light) return;
    el.querySelectorAll('.hc').forEach((b, i) => { b.classList.toggle('set', d.hot[i] != null); });
    el.querySelectorAll('.lp').forEach(b => b.classList.toggle('on', d.loop && d.loop.beats === +b.dataset.beats));
  },
  draw(now) {
    if (!this.ready || $('#v-dj').hidden) return;
    for (const id of ['A', 'B']) {
      const d = this.decks[id], cv = $(`#wf${id}`), ov = $(`#ov${id}`); if (!cv) continue;
      const p = this.pos(d);
      const time = $(`#dk${id} .dk-time`); if (time) time.textContent = d.buf ? `${fmtTime(p)} / -${fmtTime((d.buf.duration - p) / d.rate)}` : '0:00';
      drawWave(cv, d, p, id === 'A' ? '#3be8ff' : '#ff5d73', true, this);
      drawWave(ov, d, p, id === 'A' ? '#3be8ff' : '#ff5d73', false, this);
      const vu = $(`#vu${id}`); if (vu) { d.an.getFloatTimeDomainData(_tb.subarray(0, 512)); let pk = 0; for (let i = 0; i < 512; i++) pk = Math.max(pk, Math.abs(_tb[i])); vu.style.setProperty('--l', Math.min(1, Math.sqrt(pk)) * 100 + '%'); }
    }
  },
};
function peaks(buf, n) {
  const x = buf.getChannelData(0), out = new Float32Array(n * 3), step = Math.floor(x.length / n);
  const lowState = [0, 0];
  for (let i = 0; i < n; i++) { let mx = 0, lo = 0, hi = 0; for (let j = i * step; j < (i + 1) * step; j += 8) { const v = x[j]; lowState[0] += (v - lowState[0]) * 0.02; const a = Math.abs(v); if (a > mx) mx = a; lo = Math.max(lo, Math.abs(lowState[0])); hi = Math.max(hi, Math.abs(v - lowState[0])); } out[i * 3] = mx; out[i * 3 + 1] = lo; out[i * 3 + 2] = hi; }
  return out;
}
function drawWave(cv, d, p, color, zoom, dj) {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width !== w * 2) { cv.width = w * 2; cv.height = h * 2; }
  const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, w, h);
  if (!d.peaks) { g.fillStyle = '#ffffff22'; g.fillRect(0, h / 2, w, 1); return; }
  const n = d.peaks.length / 3, dur = d.buf.duration;
  const span = zoom ? 8 : dur, t0 = zoom ? p - span / 2 : 0;
  const mid = h / 2;
  for (let x = 0; x < w; x++) {
    const tt = t0 + (x / w) * span; if (tt < 0 || tt > dur) continue;
    const i = Math.floor(tt / dur * n) * 3, a = d.peaks[i], lo = d.peaks[i + 1], hi = d.peaks[i + 2];
    const played = tt < p;
    g.fillStyle = played && !zoom ? '#ffffff55' : color; g.globalAlpha = zoom ? 0.9 : (played ? 0.5 : 0.85);
    g.fillRect(x, mid - a * mid * 0.95, 1, a * mid * 1.9);
    if (zoom) { g.fillStyle = '#ffffff'; g.globalAlpha = 0.35; g.fillRect(x, mid - lo * mid * 2.2, 1, lo * mid * 4.4); }
  }
  g.globalAlpha = 1;
  if (zoom) {
    const beat = 60 / d.baseBpm; g.fillStyle = '#ffffff30';
    for (let b = Math.ceil((t0 - d.firstBeat) / beat); ; b++) { const tt = d.firstBeat + b * beat; if (tt > t0 + span) break; const x = (tt - t0) / span * w; g.fillStyle = b % 16 === 0 ? '#ffd166aa' : b % 4 === 0 ? '#ffffff55' : '#ffffff1f'; g.fillRect(x, 0, b % 4 === 0 ? 1.5 : 1, h); }
  }
  const X = tt => zoom ? (tt - t0) / span * w : tt / dur * w;
  if (d.loop) { g.fillStyle = '#7cf29a33'; g.fillRect(X(d.loop.s), 0, X(d.loop.e) - X(d.loop.s), h); }
  d.hot.forEach((c, i) => { if (c == null) return; g.fillStyle = ['#ff5d73', '#ffd166', '#7cf29a', '#a0a8ff'][i]; g.fillRect(X(c) - 1, 0, 3, h * 0.3); });
  g.fillStyle = '#ffd166'; g.fillRect(X(d.cue) - 1, h - 8, 3, 8);
  g.fillStyle = '#fff'; g.fillRect(zoom ? w / 2 - 1 : X(p) - 1, 0, 2, h);
}
/* ---------- Analysis: BPM (onset autocorrelation) and key (chroma + Krumhansl profiles) ---------- */
function detectBpm(buf) {
  const sr = buf.sampleRate, x = buf.getChannelData(0), hop = 512, n = Math.min(Math.floor(x.length / hop), Math.floor(60 * sr / hop));
  const env = new Float32Array(n); let prev = 0, lp = 0;
  for (let i = 0; i < n; i++) { let e = 0; for (let j = 0; j < hop; j++) { lp += (x[i * hop + j] - lp) * 0.08; e += lp * lp; } e = Math.sqrt(e / hop); env[i] = Math.max(0, e - prev); prev = e; }
  const fps = sr / hop; let best = 120, bv = -1;
  for (let bpm = 70; bpm <= 180; bpm += 0.5) { const lag = fps * 60 / bpm; let s = 0; for (let i = 0; i + lag * 2 < n; i++) s += env[i] * (env[Math.round(i + lag)] + 0.5 * env[Math.round(i + lag * 2)]); s *= 1 + 0.15 * Math.exp(-Math.pow((bpm - 122) / 30, 2)); if (s > bv) { bv = s; best = bpm; } }
  const lag = fps * 60 / best; let bo = 0, bs = -1;
  for (let o = 0; o < lag; o++) { let s = 0; for (let k = o; k < n; k += lag) s += env[Math.round(k)] || 0; if (s > bs) { bs = s; bo = o; } }
  return { bpm: Math.round(best * 2) / 2, first: bo / fps };
}
function detectKey(buf) {
  /* Chroma from Goertzel filters (full sample rate, 3 octaves), per-frame normalised and log-compressed so loud bass does not dominate */
  const sr = buf.sampleRate, ch = buf.numberOfChannels, x0 = buf.getChannelData(0), x1 = ch > 1 ? buf.getChannelData(1) : null;
  const chroma = new Float64Array(12), N = 8192, frames = Math.min(48, Math.floor(x0.length / N));
  const ws = []; for (let m = 45; m < 84; m++) ws.push([m, 2 * Math.cos(2 * Math.PI * mtof(m) / sr)]);
  const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
  const fr = new Float32Array(N), c = new Float64Array(12);
  for (let f = 0; f < frames; f++) {
    const off = Math.floor((f + 0.5) * (x0.length - N) / frames); let rms = 0;
    for (let i = 0; i < N; i++) { const v = (x1 ? (x0[off + i] + x1[off + i]) * 0.5 : x0[off + i]) * win[i]; fr[i] = v; rms += v * v; }
    if (rms / N < 1e-7) continue; c.fill(0);
    for (const [m, w] of ws) { let s1 = 0, s2 = 0; for (let i = 0; i < N; i++) { const s0 = fr[i] + w * s1 - s2; s2 = s1; s1 = s0; } c[m % 12] += Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - w * s1 * s2)); }
    let mx = 0; for (let i = 0; i < 12; i++) mx = Math.max(mx, c[i]);
    if (mx > 0) for (let i = 0; i < 12; i++) chroma[i] += Math.log1p(10 * c[i] / mx);
  }
  const maj = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], min = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
  const corr = (p, r) => { let mx = 0, my = 0; for (let i = 0; i < 12; i++) { mx += chroma[i]; my += p[i]; } mx /= 12; my /= 12; let a = 0, b = 0, cc = 0; for (let i = 0; i < 12; i++) { const dx = chroma[(i + r) % 12] - mx, dy = p[i] - my; a += dx * dy; b += dx * dx; cc += dy * dy; } return a / Math.sqrt(b * cc + 1e-9); };
  let best = { s: -2 };
  for (let r = 0; r < 12; r++) { const a = corr(maj, r), b = corr(min, r); if (a > best.s) best = { s: a, root: r, minor: false }; if (b > best.s) best = { s: b, root: r, minor: true }; }
  return { ...best, name: NOTE_NAMES[best.root] + (best.minor ? 'm' : ''), confidence: best.s };
}
function bindDJ() {
  for (const id of ['A', 'B']) {
    const el = $(`#dk${id}`);
    el.querySelector('.dk-play').onclick = () => DJ.toggle(id);
    el.querySelector('.dk-cue').onclick = () => DJ.cue(id);
    el.querySelector('.dk-sync').onclick = () => DJ.sync(id);
    el.querySelectorAll('.hc').forEach((b, i) => { b.onclick = e => DJ.hot(id, i, e.shiftKey); b.oncontextmenu = e => { e.preventDefault(); DJ.hot(id, i, true); }; });
    el.querySelectorAll('.lp').forEach(b => b.onclick = () => DJ.setLoop(id, +b.dataset.beats));
    el.querySelector('.lp-exit').onclick = () => DJ.setLoop(id, 0);
    $(`#tempo${id}`).oninput = e => { if (!ctx) ensureCtx(); DJ.setRate(id, 1 + (+e.target.value) / 100); };
    $(`#tempo${id}`).ondblclick = e => { e.target.value = 0; DJ.setRate(id, 1); };
    el.querySelector('.nudge-').onclick = () => { const d = DJ.decks[id]; DJ.seek(id, DJ.pos(d) - 0.02); };
    el.querySelector('.nudge\\+').onclick = () => { const d = DJ.decks[id]; DJ.seek(id, DJ.pos(d) + 0.02); };
    const scrub = (cv, zoom) => cv.onpointerdown = e => {
      const d = DJ.decks[id]; if (!d.buf) return; cv.setPointerCapture(e.pointerId);
      const r = cv.getBoundingClientRect();
      if (!zoom) { DJ.seek(id, (e.clientX - r.left) / r.width * d.buf.duration); return; }
      const x0 = e.clientX, p0 = DJ.pos(d); cv.onpointermove = ev => DJ.seek(id, p0 - (ev.clientX - x0) / r.width * 8); cv.onpointerup = () => cv.onpointermove = null;
    };
    scrub($(`#wf${id}`), true); scrub($(`#ov${id}`), false);
  }
  bindKnobs($('#djMixer'));
  $('#xf').oninput = e => { DJ.xf = +e.target.value; if (ctx) DJ.applyXf(); };
  $('#xf').ondblclick = e => { e.target.value = 0.5; DJ.xf = 0.5; DJ.applyXf(); };
  $$('#djMixer .fader').forEach(f => f.oninput = () => { if (!ctx) ensureCtx(); DJ.decks[f.dataset.deck].fader.gain.setTargetAtTime(+f.value, ctx.currentTime, 0.01); });
  $('#btnAutoMix').onclick = () => { ensureCtx(); DJ.autoMix(); };
  $('#djList').addEventListener('click', e => { const b = e.target.closest('[data-load]'); if (!b) return; DJ.load(b.dataset.load, DJ.tracks[+b.dataset.idx]); });
  document.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea,select')) return;
    if (!$('#v-dj').hidden) { const k = e.key.toLowerCase(); if (k === 'q') DJ.toggle('A'); if (k === 'p') DJ.toggle('B'); if ('1234'.includes(k) && k) DJ.hot('A', +k - 1); if ('7890'.includes(k)) DJ.hot('B', '7890'.indexOf(k)); }
  });
}
function demoTracks() {
  const L = LANG === 'fa';
  const list = [['house', 9, 124, 11], ['persianPop', 2, 118, 22], ['techno', 4, 130, 33], ['bandari', 7, 126, 44], ['trap', 1, 140, 55], ['maqsum', 2, 104, 66], ['afrobeat', 5, 108, 77], ['edm', 10, 128, 88], ['kurdish', 7, 132, 99], ['lofi', 0, 80, 111], ['reggaeton', 9, 95, 122], ['dnb', 5, 174, 133]];
  DJ.tracks = list.map(([g, root, bpm, seed]) => ({ genre: g, root, bpm, seed, name: (L ? 'دمو ' + GENRES[g].fa : GENRES[g].en + ' demo') + ' ' + NOTE_NAMES[root], key: NOTE_NAMES[root] + (['major', 'mahur'].includes(GENRES[g].scale) ? '' : 'm'), src: 'demo' })).concat(DJ.tracks.filter(t => t.src === 'user'));
  renderDJList();
}
function renderDJList() {
  $('#djList').innerHTML = DJ.tracks.map((tr, i) => `<div class="djrow"><span class="djn">${esc(tr.name)}</span><span class="tag">${tr.bpm ? tr.bpm + ' BPM' : '—'}</span><span class="tag">${esc(tr.key || '—')}</span><span class="tag ${tr.src}">${tr.src === 'user' ? t('yourFile') : t('generated')}</span><button class="btn sm a" data-load="A" data-idx="${i}">${t('loadTo')} A</button><button class="btn sm b" data-load="B" data-idx="${i}">${t('loadTo')} B</button></div>`).join('');
}
