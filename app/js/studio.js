/* Amifit voice Studio — project state, mixer graph, scheduler, offline render, sequencer UI */
'use strict';
let ctx = null, P = null, MIX = null;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const UNDO = [], REDO = [];
let selTrack = null;

function toast(msg, kind = '') { const el = document.createElement('div'); el.className = 'toast ' + kind; el.textContent = msg; $('#toasts').appendChild(el); setTimeout(() => el.classList.add('out'), 3200); setTimeout(() => el.remove(), 3700); }
function snapshot() { UNDO.push(JSON.stringify(P)); if (UNDO.length > 60) UNDO.shift(); REDO.length = 0; save(); }
function undo() { if (!UNDO.length) return; REDO.push(JSON.stringify(P)); P = JSON.parse(UNDO.pop()); rebuildMixer(); renderStudio(); save(); }
function redo() { if (!REDO.length) return; UNDO.push(JSON.stringify(P)); P = JSON.parse(REDO.pop()); rebuildMixer(); renderStudio(); save(); }
function save() { try { localStorage.setItem('amy.project.v2', JSON.stringify(P)); } catch (e) { } }
function load() { try { const s = localStorage.getItem('amy.project.v2'); if (s) { const p = JSON.parse(s); if (p && p.v === 2 && Array.isArray(p.tracks)) return p; } } catch (e) { } return null; }

/* ---------- Audio graph ---------- */
function ensureCtx() {
  if (ctx) { unlockAudio(); return ctx; }
  ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
  ctx.onstatechange = () => { if (ctx.state !== 'running' && ctx.state !== 'closed' && !document.hidden) unlockAudio(); };
  unlockAudio();
  MIX = buildMixer(ctx, P, true);
  DJ.init();
  requestAnimationFrame(drawLoop);
  return ctx;
}
/* Sound unlock for phones and installed apps.
   - iPhone/iPad: Web Audio follows the silent (ring/mute) switch, while spoken voices do not, so music was silent
     but voices still played. Telling Safari this is a media app (audioSession 'playback') and keeping a silent
     HTML audio element playing moves the page into the media channel, which ignores the switch.
   - Every browser: the AudioContext may start or fall back to 'suspended'/'interrupted' (other app, call, screen lock);
     it is resumed on every tap/key and when the page comes back. */
let silentEl = null;
function silentWavUrl() {
  const sr = 8000, n = sr / 2, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
function unlockAudio() {
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { }
  if (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) {
    try {
      if (!silentEl) { silentEl = document.createElement('audio'); silentEl.setAttribute('playsinline', ''); silentEl.setAttribute('x-webkit-airplay', 'deny'); silentEl.preload = 'auto'; silentEl.loop = true; silentEl.src = silentWavUrl(); }
      if (silentEl.paused) silentEl.play().catch(() => { });
    } catch (e) { }
  }
  if (!ctx) return;
  if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => { });
  try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0); } catch (e) { }
}
['pointerdown', 'touchend', 'keydown', 'click'].forEach(ev => addEventListener(ev, () => { if (ctx && ctx.state !== 'running') unlockAudio(); }, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx && ctx.state !== 'running') unlockAudio(); });
addEventListener('pageshow', () => { if (ctx && ctx.state !== 'running') unlockAudio(); });
/* Same mixer is built for live playback and for offline export */
function buildMixer(c, proj, live, raw) {
  const M = { tracks: {}, c };
  M.bus = G(c, 1); M.djBus = G(c, 1);
  M.low = F(c, 'lowshelf', 120); M.mid = F(c, 'peaking', 1000, 0.8); M.high = F(c, 'highshelf', 8000);
  M.comp = c.createDynamicsCompressor(); M.makeup = G(c, 1);
  M.lim = c.createDynamicsCompressor(); M.lim.threshold.value = -1.5; M.lim.knee.value = 0; M.lim.ratio.value = 20; M.lim.attack.value = 0.002; M.lim.release.value = 0.08;
  M.out = G(c, 1);
  chain(M.bus, M.low, M.mid, M.high, M.comp, M.makeup, M.lim, M.out);
  M.djBus.connect(M.low);
  M.rev = c.createConvolver(); M.rev.buffer = makeIR(c, proj.master.revType || 'hall'); M.revRet = G(c, 0.9); M.revIn = G(c, 1); chain(M.revIn, F(c, 'highpass', 180), M.rev); chain(M.rev, M.revRet, M.bus);
  // stereo ping-pong delay with filtered feedback
  M.dly = G(c, 0.8); M.dlL = c.createDelay(2); M.dlR = c.createDelay(2); M.dlyFb = G(c, 0.38); M.dlyRet = G(c, 0.6);
  const dm = c.createChannelMerger(2), dlp = F(c, 'lowpass', 4200, 0.5), dhp = F(c, 'highpass', 200);
  chain(M.dly, M.dlL, M.dlR); M.dlL.connect(dm, 0, 0); M.dlR.connect(dm, 0, 1); chain(M.dlR, dlp, dhp, M.dlyFb, M.dlL); chain(dm, M.dlyRet, M.bus);
  if (live) {
    M.an = c.createAnalyser(); M.an.fftSize = 2048; M.an.smoothingTimeConstant = 0.75;
    M.anL = c.createAnalyser(); M.anL.fftSize = 1024;
    M.out.connect(M.an); M.an.connect(c.destination); M.out.connect(M.anL);
    M.rec = c.createMediaStreamDestination(); M.out.connect(M.rec);
  } else M.out.connect(c.destination);
  if (raw) { M.bus.disconnect(); M.bus.connect(c.destination); }
  applyMaster(M, proj);
  proj.tracks.forEach(t => addChannel(M, t, live));
  return M;
}
function addChannel(M, t, live) {
  const c = M.c, ch = { in: G(c, 1), autoF: F(c, 'lowpass', 20000, 0.8), autoG: G(c, 1), duck: G(c, 1), pan: c.createStereoPanner(), fader: G(c, 1), sr: G(c, 0), sd: G(c, 0) };
  chain(ch.autoF, ch.autoG, ch.duck, ch.pan, ch.fader, M.bus); buildInserts(c, ch, t);
  ch.fader.connect(ch.sr); ch.sr.connect(M.revIn); ch.fader.connect(ch.sd); ch.sd.connect(M.dly);
  if (live) { ch.an = c.createAnalyser(); ch.an.fftSize = 256; ch.fader.connect(ch.an); }
  M.tracks[t.id] = ch; applyChannel(M, t);
}
function applyChannel(M, t) {
  const ch = M.tracks[t.id]; if (!ch) return;
  const anySolo = P.tracks.some(x => x.solo), audible = !t.mute && (!anySolo || t.solo);
  const now = M.c.currentTime;
  ch.fader.gain.setTargetAtTime(audible ? t.vol : 0, now, 0.01);
  ch.pan.pan.setTargetAtTime(t.pan, now, 0.01);
  ch.sr.gain.setTargetAtTime(t.rev, now, 0.01); ch.sd.gain.setTargetAtTime(t.dly, now, 0.01);
}
function applyMaster(M, proj) {
  const m = proj.master, now = M.c.currentTime;
  M.low.gain.value = m.low; M.mid.gain.value = m.mid; M.high.gain.value = m.high;
  M.comp.threshold.value = m.comp; M.comp.ratio.value = m.ratio; M.comp.attack.value = 0.01; M.comp.release.value = 0.15; M.comp.knee.value = 6;
  M.makeup.gain.setTargetAtTime(m.gain, now, 0.02); M.revRet.gain.value = 0.5 + m.rev * 2;
  if (M.dlL) { const dt = (60 / proj.bpm) * 0.75; M.dlL.delayTime.value = dt; M.dlR.delayTime.value = dt; }
}
function rebuildMixer() { if (!ctx) return; const old = MIX; MIX = buildMixer(ctx, P, true); DJ.reconnect(); setTimeout(() => { try { old.out.disconnect(); old.djBus.disconnect(); } catch (e) { } }, 200); }
function syncAll() { if (!MIX) return; P.tracks.forEach(t => { if (!MIX.tracks[t.id]) addChannel(MIX, t, true); applyChannel(MIX, t); }); applyMaster(MIX, P); }

/* ---------- Step playback (shared by live + offline) ---------- */
function stepDur(proj) { return 60 / proj.bpm / 4; }
function patternLen(proj) { return proj.spb * proj.bars; }
function sectionAt(proj, bar) { let acc = 0; for (const s of proj.sections) { if (bar < acc + s.bars) return { s, startBar: acc }; acc += s.bars; } return null; }
function songBars(proj) { return proj.sections.reduce((a, s) => a + s.bars, 0); }
function playStep(c, M, proj, g, t, songMode) {
  const pl = patternLen(proj), s = g % pl, sd = stepDur(proj);
  let sec = null, bar = Math.floor(g / proj.spb);
  if (songMode) { const r = sectionAt(proj, bar); if (!r) return; sec = r; if (g % proj.spb === 0 && bar === r.startBar) sectionFx(c, M, proj, r, t); }
  const kickHit = [];
  for (const tr of proj.tracks) { try {
    if (sec && sec.s.on[tr.id] === false) continue;
    const ch = M.tracks[tr.id]; if (!ch) continue;
    if (tr.auto && tr.auto.param !== 'off' && tr.auto.vals) {
      const av = tr.auto.vals[s % tr.auto.vals.length] ?? 1;
      if (tr.auto.param === 'cut') ch.autoF.frequency.setTargetAtTime(60 * Math.pow(2, av * 8.3), t, 0.015);
      if (tr.auto.param === 'vol') ch.autoG.gain.setTargetAtTime(av, t, 0.01);
    }
    if (tr.type === 'drum' || tr.type === 'sample') {
      const v = tr.steps[s % tr.steps.length]; if (!v) continue;
      const fn = voiceFn(tr.voice); if (!fn) continue;
      fn(c, ch.in, t, tr.note || 60, v, sd, tr.params);
      if (tr.role === 'kick' || tr.role === 'tombakDom' || tr.role === 'dohol' || tr.role === 'darbukaDoum') kickHit.push(v);
    } else if (tr.type === 'inst') {
      const ns = tr.notes[s % tr.notes.length]; if (!ns || !ns.length) continue;
      const fn = voiceFn(tr.inst); if (!fn) continue;
      for (const n of ns) fn(c, ch.in, t, n.m + (tr.transpose || 0), n.v, n.len * sd * 0.95, tr.params);
    } else if (tr.type === 'voice' && c === ctx && tr.steps[s % tr.steps.length]) {
      const delay = Math.max(0, (t - c.currentTime) * 1000);
      setTimeout(() => VOICES.speakPhrase(tr.phrase), delay);
    }
  } catch (e) { audioError(tr, e); } } // one broken track must not silence the whole song
  if (kickHit.length && proj.sidechain !== false) for (const tr of proj.tracks) if (tr.duck && M.tracks[tr.id]) { const p = M.tracks[tr.id].duck.gain; p.cancelScheduledValues(t); p.setValueAtTime(0.35, t); p.setTargetAtTime(1, t + 0.01, 0.07); }
}
function sectionFx(c, M, proj, r, t) {
  const barSec = stepDur(proj) * proj.spb, dur = r.s.bars * barSec;
  if (r.s.fx === 'riser') FX.riser(c, M.bus, t, 60, 0.5, dur);
  if (r.s.fx === 'impact') FX.impact(c, M.bus, t, 60, 0.45);
  if (r.s.fx === 'filterIn' || r.s.fx === 'filterOut') {
    const f = M.high; const a = r.s.fx === 'filterIn' ? -18 : 0, b = r.s.fx === 'filterIn' ? proj.master.high : -18;
    f.gain.setValueAtTime(a, t); f.gain.linearRampToValueAtTime(b, t + dur);
  }
}

const AUDIO_ERRS = [];
function audioError(tr, e) {
  const msg = (tr ? (tr.name || tr.id) + ': ' : '') + (e && e.message || e);
  if (AUDIO_ERRS.length < 20 && !AUDIO_ERRS.includes(msg)) { AUDIO_ERRS.push(msg); console.warn('[audio]', msg); }
}
/* ---------- Live scheduler ---------- */
const SEQ = { playing: false, g: 0, next: 0, timer: null, queue: [], song: false, rec: null };
function play() {
  ensureCtx(); if (SEQ.playing) return;
  SEQ.playing = true; SEQ.g = SEQ.song ? (SEQ.startBar || 0) * P.spb : 0; SEQ.next = ctx.currentTime + 0.06;
  SEQ.timer = setInterval(tick, 25); tick(); $('#btnPlay').classList.add('on');
  setTimeout(() => { if (SEQ.playing && ctx.state !== 'running') { unlockAudio(); toast(t('tapForSound'), 'warn'); } }, 900);
}
function stop() {
  SEQ.playing = false; clearInterval(SEQ.timer); SEQ.queue = []; $('#btnPlay').classList.remove('on');
  if (MIX) applyMaster(MIX, P);
  $$('.step.now').forEach(e => e.classList.remove('now')); $$('.pr-col.now').forEach(e => e.classList.remove('now'));
  try { speechSynthesis.cancel(); } catch (e) { }
}
function tick() {
  const sd = stepDur(P);
  if (ctx.state !== 'running') return; // wait for the audio device instead of piling up notes
  if (SEQ.next < ctx.currentTime - 0.25) SEQ.next = ctx.currentTime + 0.03; // resumed after a pause: don't fire a burst of old notes
  while (SEQ.next < ctx.currentTime + 0.12) {
    if (SEQ.song && Math.floor(SEQ.g / P.spb) >= songBars(P)) SEQ.g = 0;
    const sw = (SEQ.g % 2) ? P.swing * sd * 0.66 : 0;
    playStep(ctx, MIX, P, SEQ.g, SEQ.next + sw, SEQ.song);
    SEQ.queue.push({ g: SEQ.g, t: SEQ.next + sw });
    SEQ.g++; SEQ.next += sd;
  }
}

/* ---------- Offline render (export, analysis, loops, DJ demo tracks) ----------
   Rendered bar by bar (cached per pattern bar + section mask) and stitched, then one master pass.
   Keeps render time linear in song length instead of quadratic. */
async function renderProject(proj, { song = true, bars, sr = 44100, onlyTrack = null } = {}) {
  const totalBars = bars || (song ? songBars(proj) : proj.bars);
  const sd = stepDur(proj), barSec = sd * proj.spb, tail = 2.5;
  const pp = onlyTrack ? { ...proj, tracks: proj.tracks.filter(t => t.id === onlyTrack).map(t => ({ ...t, mute: false, solo: false })) } : proj;
  const len = Math.ceil((totalBars * barSec + tail) * sr);
  const L = new Float32Array(len), R = new Float32Array(len);
  const add = (buf, at) => { const o = Math.floor(at * sr), a = buf.getChannelData(0), b = buf.getChannelData(1); const n = Math.min(a.length, len - o); for (let i = 0; i < n; i++) { L[o + i] += a[i]; R[o + i] += b[i]; } };
  const cache = new Map(), autom = [];
  for (let bar = 0; bar < totalBars; bar++) {
    let sec = null; if (song) { sec = sectionAt(pp, bar); if (!sec) continue; }
    const pb = bar % pp.bars, mask = sec ? pp.tracks.map(t => sec.s.on[t.id] === false ? 0 : 1).join('') : 'all';
    const key = pb + '|' + mask;
    if (!cache.has(key)) {
      const tr = sec ? pp.tracks.filter(t => sec.s.on[t.id] !== false) : pp.tracks;
      cache.set(key, tr.length ? await renderBar({ ...pp, tracks: tr }, pb, barSec + tail, sr) : null);
    }
    const ch = cache.get(key); if (ch) add(ch, bar * barSec);
    if (sec && bar === sec.startBar && sec.s.fx) {
      const dur = sec.s.bars * barSec;
      if (sec.s.fx === 'riser' || sec.s.fx === 'impact') {
        const oc = new OfflineAudioContext(2, Math.ceil((dur + 2.5) * sr), sr);
        if (sec.s.fx === 'riser') FX.riser(oc, oc.destination, 0.02, 60, 0.5, dur); else FX.impact(oc, oc.destination, 0.02, 60, 0.45);
        add(await oc.startRendering(), bar * barSec);
      } else autom.push({ t: bar * barSec, dur, kind: sec.s.fx });
    }
  }
  const raw = new AudioBuffer({ numberOfChannels: 2, length: len, sampleRate: sr }); raw.copyToChannel(L, 0); raw.copyToChannel(R, 1);
  return masterPass(raw, proj, autom);
}
async function renderBar(proj, pb, dur, sr) {
  const oc = new OfflineAudioContext(2, Math.ceil(dur * sr), sr);
  const saveP = P; P = proj; const M = buildMixer(oc, proj, false, true); P = saveP;
  const sd = stepDur(proj);
  for (let s = 0; s < proj.spb; s++) { const g = pb * proj.spb + s, sw = (g % 2) ? proj.swing * sd * 0.66 : 0; playStep(oc, M, proj, g, 0.02 + s * sd + sw, false); }
  return oc.startRendering();
}
async function masterPass(buf, proj, autom = []) {
  const oc = new OfflineAudioContext(2, buf.length, buf.sampleRate);
  const src = oc.createBufferSource(); src.buffer = buf;
  const M = { c: oc }; M.low = F(oc, 'lowshelf', 120); M.mid = F(oc, 'peaking', 1000, 0.8); M.high = F(oc, 'highshelf', 8000);
  M.comp = oc.createDynamicsCompressor(); M.makeup = G(oc, 1); M.lim = oc.createDynamicsCompressor();
  M.lim.threshold.value = -1.5; M.lim.knee.value = 0; M.lim.ratio.value = 20; M.lim.attack.value = 0.002; M.lim.release.value = 0.08;
  M.rev = { buffer: null }; M.revRet = G(oc, 1); M.dly = oc.createDelay(1);
  chain(src, M.low, M.mid, M.high, M.comp, M.makeup, M.lim, oc.destination);
  applyMaster(M, proj);
  for (const a of autom) { const from = a.kind === 'filterIn' ? -18 : proj.master.high, to = a.kind === 'filterIn' ? proj.master.high : -18; M.high.gain.setValueAtTime(from, a.t); M.high.gain.linearRampToValueAtTime(to, a.t + a.dur); if (a.kind === 'filterOut') M.high.gain.setValueAtTime(proj.master.high, a.t + a.dur + 0.01); }
  src.start(0);
  return oc.startRendering();
}
function analyzeBuffer(buf) {
  const x = buf.getChannelData(0), y = buf.numberOfChannels > 1 ? buf.getChannelData(1) : x;
  let sum = 0, peak = 0; for (let i = 0; i < x.length; i += 4) { const v = (x[i] + y[i]) / 2; sum += v * v; const a = Math.max(Math.abs(x[i]), Math.abs(y[i])); if (a > peak) peak = a; }
  const rms = Math.sqrt(sum / (x.length / 4)); return { rms, db: 20 * Math.log10(rms + 1e-9), peak, peakDb: 20 * Math.log10(peak + 1e-9) };
}

/* ---------- Track factory ---------- */
function blankSteps() { return Array(patternLen(P)).fill(0); }
function blankNotes() { return Array.from({ length: patternLen(P) }, () => []); }
function addTrack(tr, silent) {
  if (!silent) snapshot();
  tr.id = tr.id || newId(); tr.color = tr.color || TRACK_COLORS[P.tracks.length % TRACK_COLORS.length];
  Object.assign(tr, { vol: tr.vol ?? 0.75, pan: tr.pan ?? 0, mute: false, solo: false, rev: tr.rev ?? 0.1, dly: tr.dly ?? 0 });
  P.tracks.push(tr); P.sections.forEach(s => s.on[tr.id] = true);
  if (MIX) addChannel(MIX, tr, true);
  selTrack = tr.id; renderStudio(); return tr;
}
async function addFromLibrary(item) {
  ensureCtx();
  if (item.loop) {
    const tr = await loopTrack(item.loop.genre, item.loop.part);
    addTrack(tr); toast(t('added') + ': ' + nm(item.name)); return;
  }
  if (item.inst) {
    const notes = blankNotes();
    if (item.chord) { for (let b = 0; b < P.bars; b++) [0, 2, 4].forEach(d => notes[b * P.spb].push({ m: scaleMidi(P.root, P.scale, 4, d), v: 0.6, len: P.spb })); }
    addTrack({ type: 'inst', inst: item.inst, name: nm(item.name), notes, oct: item.note < 48 ? 2 : 4 });
  } else if (item.cat === 'vocal' && item.voice && item.voice.startsWith('vphr:')) {
    const st = blankSteps(); for (let b = 0; b < P.bars; b += 2) st[b * P.spb] = 0.9;
    addTrack({ type: 'sample', voice: item.voice, name: nm(item.name), steps: st, note: item.note, role: 'vocal', rev: 0.25, dly: 0.1, fx: [{ type: 'comp', on: true, p: { thr: -24, ratio: 3, gain: 5 } }, { type: 'eq', on: true, p: { hpf: 110, high: 3 } }] });
  } else if (item.cat === 'fx') {
    const st = blankSteps(); st[0] = 1; addTrack({ type: 'sample', voice: item.voice, name: nm(item.name), steps: st, role: 'fx' });
  } else {
    const st = blankSteps(); for (let i = 0; i < st.length; i += item.role === 'kick' ? 4 : 8) st[i + (item.role === 'kick' ? 0 : 4) < st.length ? i + (item.role === 'kick' ? 0 : 4) : i] = 1;
    addTrack({ type: 'drum', voice: item.voice, params: item.params || {}, role: item.role, name: nm(item.name), steps: st });
  }
  toast(t('added') + ': ' + nm(item.name));
}
async function loopTrack(genre, part) {
  const S = makeSong({ genre, root: P.root, scale: GENRES[genre].fifths ? P.scale : undefined, bpm: P.bpm, bars: P.bars });
  const map = { drums: t => t.type === 'drum', bass: t => t.oct === 2, chords: t => t.oct === 4, lead: t => t.oct === 5 };
  const picked = S.tracks.filter(map[part]);
  if (part === 'drums') { // merge drum loop into one group by keeping first; others added as separate tracks
    picked.slice(1).forEach(t => { const c = { ...t, id: null, steps: fit(t.steps) }; addTrack(c, true); });
    const f = picked[0]; return { ...f, id: null, steps: fit(f.steps) };
  }
  const f = picked[0]; return { ...f, id: null, notes: fit(f.notes, true) };
}
function fit(arr, notes) { const L = patternLen(P), out = []; for (let i = 0; i < L; i++) out.push(notes ? (arr[i] ? arr[i].map(n => ({ ...n })) : []) : (arr[i] ?? 0)); return out; }
function resizePattern(bars, spb) {
  snapshot(); const oldL = patternLen(P); P.bars = bars; if (spb) P.spb = spb; const L = patternLen(P);
  P.tracks.forEach(t => {
    if (t.steps) t.steps = Array.from({ length: L }, (_, i) => t.steps[i % oldL] || 0);
    if (t.notes) t.notes = Array.from({ length: L }, (_, i) => (t.notes[i] || (i >= oldL ? (t.notes[i % oldL] || []).map(n => ({ ...n })) : [])));
  });
  renderStudio();
}

/* ---------- Studio UI ---------- */
function renderStudio() {
  renderTransport(); renderArrange(); renderRack(); renderEditor(); renderMixer(); AI.suggest();
}
function renderTransport() {
  $('#bpm').value = P.bpm; $('#swing').value = Math.round(P.swing * 100);
  $('#root').innerHTML = NOTE_NAMES.map((n, i) => `<option value="${i}" ${i === P.root ? 'selected' : ''}>${n}</option>`).join('');
  $('#scale').innerHTML = scaleOptions(P.scale);
  $('#bars').value = P.bars; $('#meter').value = P.spb;
  $('#projTitle').textContent = P.title || t('untitled');
}
function scaleOptions(sel) {
  const grp = { w: t('grpWestern'), p: t('grpPersian'), a: t('grpArabic') };
  return Object.entries(grp).map(([g, label]) => `<optgroup label="${esc(label)}">` + Object.entries(SCALES).filter(([, s]) => s.g === g).map(([k, s]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(lname(s))}</option>`).join('') + '</optgroup>').join('');
}
function renderArrange() {
  const tot = songBars(P), el = $('#arrange');
  el.innerHTML = `<div class="arr-head"><div class="arr-name"></div>${P.sections.map((s, i) => `<div class="arr-sec" style="flex:${s.bars}" data-sec="${i}"><span>${esc(s.name)}</span><small>${s.bars}</small></div>`).join('')}</div>` +
    P.tracks.map(tr => `<div class="arr-row"><div class="arr-name" style="--c:${tr.color}">${esc(tr.name)}</div>${P.sections.map((s, i) => `<button class="arr-cell ${s.on[tr.id] !== false ? 'on' : ''}" style="flex:${s.bars};--c:${tr.color}" data-sec="${i}" data-tr="${tr.id}" aria-label="${esc(tr.name)} ${esc(s.name)}"></button>`).join('')}</div>`).join('') +
    `<div class="arr-play" id="arrHead"></div>`;
  $('#songLen').textContent = `${tot} ${t('bars')} · ${fmtTime(tot * P.spb * stepDur(P))}`;
}
function fmtTime(s) { s = Math.max(0, s); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); }
function renderRack() {
  const L = patternLen(P);
  $('#rack').innerHTML = P.tracks.map(tr => {
    const isInst = tr.type === 'inst';
    const cells = Array.from({ length: L }, (_, i) => {
      const v = isInst ? (tr.notes[i] && tr.notes[i].length ? 1 : 0) : (tr.steps[i] || 0);
      return `<button class="step ${v ? 'on' : ''} ${v && v < 0.75 ? 'soft' : ''} ${i % (P.spb === 12 ? 3 : 4) === 0 ? 'beat' : ''} ${i % P.spb === 0 ? 'bar' : ''}" data-i="${i}" aria-label="step ${i + 1}"></button>`;
    }).join('');
    return `<div class="trk ${selTrack === tr.id ? 'sel' : ''}" data-tr="${tr.id}" style="--c:${tr.color}">
      <div class="trk-h">
        <button class="trk-name" data-act="sel">${esc(tr.name)}<small>${esc(trackKind(tr))}</small></button>
        <button class="mini ${tr.mute ? 'on' : ''}" data-act="mute" title="${t('mute')}">M</button>
        <button class="mini ${tr.solo ? 'on solo' : ''}" data-act="solo" title="${t('solo')}">S</button>
        <div class="knob" data-k="vol" data-tr="${tr.id}" data-min="0" data-max="1.2" data-v="${tr.vol}" title="${t('volume')}"></div>
        <div class="knob" data-k="pan" data-tr="${tr.id}" data-min="-1" data-max="1" data-v="${tr.pan}" title="${t('pan')}"></div>
        <button class="mini" data-act="dup" title="${t('duplicate')}">⧉</button>
        <button class="mini" data-act="del" title="${t('delete')}">×</button>
      </div>
      <div class="steps" dir="ltr" style="grid-template-columns:repeat(${L},minmax(0,1fr))">${cells}</div></div>`;
  }).join('') || `<div class="empty">${t('emptyRack')}</div>`;
  bindKnobs($('#rack'));
}
function trackKind(tr) { if (tr.type === 'inst') return nm(INST_NAMES[tr.inst]) || tr.inst; if (tr.type === 'voice') return t('vocalTrack'); return nm(ROLE_NAMES[tr.role]) || nm(FX_NAMES[tr.voice]) || tr.voice; }
function renderEditor() {
  const tr = P.tracks.find(x => x.id === selTrack);
  const ed = $('#editor');
  if (!tr) { ed.innerHTML = `<div class="empty">${t('selectTrack')}</div>`; return; }
  const L = patternLen(P);
  let head = `<div class="ed-head"><b style="color:${tr.color}">${esc(tr.name)}</b>`;
  if (tr.type === 'inst') {
    head += `<label>${t('instrument')} <select id="edInst">${INST_GROUPS.map(([g, l]) => `<optgroup label="${esc(t(g))}">${l.map(i => `<option value="${i}" ${i === tr.inst ? 'selected' : ''}>${esc(nm(INST_NAMES[i]))}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label>${t('octave')} <input type="number" id="edOct" min="1" max="7" value="${tr.oct || 4}"></label>
      <button class="btn sm" id="edPreview">▶ ${t('preview')}</button><button class="btn sm" id="edClear">${t('clear')}</button><button class="btn sm ai" id="edGen">✦ ${t('aiFill')}</button>`;
  } else if (tr.type === 'voice') {
    head += `<span class="muted">${esc(tr.phrase.text)} · ${esc(tr.phrase.lang)}</span>`;
  } else head += `<span class="muted">${t('velHint')}</span><button class="btn sm" id="edClear">${t('clear')}</button><button class="btn sm ai" id="edGen">✦ ${t('aiFill')}</button>`;
  head += `<label class="rng">${t('reverb')} <input type="range" id="edRev" min="0" max="1" step="0.01" value="${tr.rev}"></label><label class="rng">${t('delay')} <input type="range" id="edDly" min="0" max="0.8" step="0.01" value="${tr.dly}"></label><label class="chk"><input type="checkbox" id="edDuck" ${tr.duck ? 'checked' : ''}> ${t('sidechain')}</label></div>`;
  let body = '';
  if (tr.type === 'inst') {
    const oct = tr.oct || 4, nDeg = SCALES[P.scale].c.length, rows = [];
    for (let d = nDeg * 2; d >= 0; d--) rows.push(scaleMidi(P.root, P.scale, oct, d));
    body = `<div class="pr" dir="ltr" style="grid-template-columns:64px repeat(${L},minmax(0,1fr))">` + rows.map(m => {
      const nn = NOTE_NAMES[((Math.floor(m) % 12) + 12) % 12] + (Math.floor(m / 12) - 1) + (m % 1 ? (m % 1 > 0.4 ? '♭̸' : '') : '');
      const isRoot = Math.abs(((m - P.root) % 12 + 12) % 12) < 0.01;
      return `<div class="pr-key ${isRoot ? 'root' : ''}">${esc(nn)}${m % 1 ? '<i>~</i>' : ''}</div>` + Array.from({ length: L }, (_, i) => { const on = (tr.notes[i] || []).find(n => Math.abs(n.m - m) < 0.01); return `<button class="pr-cell ${on ? 'on' : ''} ${i % P.spb === 0 ? 'bar' : ''} ${i % (P.spb === 12 ? 3 : 4) === 0 ? 'beat' : ''} pr-col" data-i="${i}" data-m="${m}" style="${on ? `--w:${on.len}` : ''}"></button>`; }).join('');
    }).join('') + '</div>';
  } else if (tr.steps) {
    body = `<div class="vel" dir="ltr" style="grid-template-columns:repeat(${L},minmax(0,1fr))">` + tr.steps.map((v, i) => `<div class="vel-c pr-col" data-i="${i}"><i style="height:${v * 100}%"></i></div>`).join('') + '</div>';
  }
  ed.innerHTML = head + body + renderAuto(tr, L) + renderInserts(tr);
  bindKnobs(ed);
}
function renderAuto(tr, L) {
  const a = tr.auto || { param: 'off' };
  const sel = `<select id="autoParam">${[['off', t('autoOff')], ['cut', t('autoCut')], ['vol', t('autoVol')]].map(([v, l]) => `<option value="${v}" ${a.param === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const lane = a.param !== 'off' ? `<div class="vel auto" dir="ltr" style="grid-template-columns:repeat(${L},minmax(0,1fr))">` + Array.from({ length: L }, (_, i) => `<div class="auto-c pr-col" data-i="${i}"><i style="height:${(a.vals?.[i] ?? 1) * 100}%"></i></div>`).join('') + '</div>' : '';
  return `<div class="sec-h"><b>${t('automation')}</b>${sel}${a.param !== 'off' ? `<button class="btn sm" id="autoSweep">${t('autoSweep')}</button><button class="btn sm" id="autoReset">${t('clear')}</button>` : ''}</div>${lane}`;
}
function renderInserts(tr) {
  const list = (tr.fx || []).map((fx, i) => {
    const def = FXDEF[fx.type]; if (!def) return '';
    const knobs = Object.entries(def.p).map(([k, [mn, mx, df]]) => { const v = fx.p?.[k] ?? df; return `<label class="fxk"><div class="knob sm ${k === 'mix' ? 'fx' : ''}" data-k="fx.${i}.${k}" data-min="${mn}" data-max="${mx}" data-v="${v}" data-def="${df}" title="${esc(fxParam(k))}"></div><small>${esc(fxParam(k))}</small><em data-fxv="${i}.${k}">${fmtFx(k, v)}</em></label>`; }).join('');
    return `<div class="plug ${fx.on ? '' : 'off'}"><div class="plug-h"><button class="led ${fx.on ? 'on' : ''}" data-fxon="${i}" aria-label="on/off"></button><b>${esc(fxName(fx.type))}</b><button class="mini" data-fxup="${i}" title="↑">‹</button><button class="mini" data-fxdel="${i}">×</button></div><div class="plug-k">${knobs}</div></div>`;
  }).join('');
  return `<div class="sec-h"><b>${t('inserts')}</b><select id="fxAdd"><option value="">+ ${t('addFx')}</option>${Object.keys(FXDEF).map(k => `<option value="${k}">${esc(fxName(k))}</option>`).join('')}</select><button class="btn sm ai" id="fxSmart">✦ ${t('smartChain')}</button></div><div class="plugs" dir="ltr">${list || `<div class="muted">${t('noInserts')}</div>`}</div>`;
}
function fxParam(k) { return t('fp_' + k); }
function fmtFx(k, v) { v = +v; if (k === 'type') return esc(REVERBS[Object.keys(REVERBS)[Math.round(v)]]?.[LANG] || REVERBS[Object.keys(REVERBS)[Math.round(v)]]?.en || ''); if (['midF', 'cut', 'tone', 'hpf'].includes(k)) return v >= 1000 ? (v / 1000).toFixed(1) + 'k' : Math.round(v) + ''; if (['low', 'mid', 'high', 'thr', 'gain'].includes(k)) return v.toFixed(1); if (k === 'ratio') return v.toFixed(1) + ':1'; if (k === 'bits') return Math.round(v); if (k === 'ms') return Math.round(v) + 'ms'; if (k === 'time') return Math.round(v * 1000) + 'ms'; return Math.round(v * 100) + '%'; }
let _fxT = null;
function rebuildTrackFx(tr) { if (!MIX || !MIX.tracks[tr.id]) return; clearTimeout(_fxT); _fxT = setTimeout(() => buildInserts(ctx, MIX.tracks[tr.id], tr), 60); }
function smartChain(tr) {
  const role = tr.type === 'inst' ? ((tr.oct || 4) <= 2 ? 'bass' : String(tr.inst).startsWith('sing_') || /^vox/.test(tr.inst) ? 'vocal' : (tr.oct || 4) >= 5 ? 'lead' : 'chords') : tr.role === 'vocal' ? 'vocal' : /kick|Dom|dohol|doum/i.test(tr.role || '') ? 'kick' : 'perc';
  const C = {
    kick: [['eq', { low: 3, mid: -3, midF: 400, high: 2, hpf: 30 }], ['comp', { thr: -18, ratio: 4, att: 0.02, gain: 3 }], ['drive', { amt: 0.15, mix: 0.3 }]],
    perc: [['eq', { hpf: 180, high: 2 }], ['comp', { thr: -20, ratio: 3, gain: 2 }]],
    bass: [['eq', { low: 2, mid: -2, midF: 300, hpf: 35 }], ['comp', { thr: -22, ratio: 5, gain: 4 }], ['drive', { amt: 0.2, tone: 3000, mix: 0.35 }]],
    chords: [['eq', { hpf: 160, mid: -1.5, midF: 500 }], ['chorus', { mix: 0.35 }], ['widen', { width: 0.5 }]],
    lead: [['eq', { hpf: 200, high: 2 }], ['comp', { thr: -20, ratio: 3, gain: 3 }], ['delay', { time: 60 / P.bpm * 0.75, mix: 0.2 }]],
    vocal: [['eq', { hpf: 110, mid: -2, midF: 350, high: 3 }], ['comp', { thr: -24, ratio: 4, att: 0.005, gain: 6 }], ['chorus', { mix: 0.15, depth: 0.3 }], ['reverb', { type: 2, mix: 0.22 }]],
  }[role];
  tr.fx = C.map(([type, p]) => ({ type, on: true, p }));
  return role;
}
function renderMixer() {
  $('#mixer').innerHTML = P.tracks.map(tr => `<div class="strip" style="--c:${tr.color}" data-tr="${tr.id}">
    <div class="strip-n">${esc(tr.name)}</div>
    <div class="slots">${[0, 1, 2].map(i => { const f = (tr.fx || [])[i]; return `<button class="slot ${f ? (f.on ? 'on' : 'off') : ''}" data-act="sel">${f ? esc(fxName(f.type)) : '—'}</button>`; }).join('')}${(tr.fx || []).length > 3 ? `<small>+${tr.fx.length - 3}</small>` : ''}</div>
    <div class="knob sm" data-k="rev" data-tr="${tr.id}" data-min="0" data-max="1" data-v="${tr.rev}" title="${t('reverb')}"></div>
    <div class="knob sm" data-k="pan" data-tr="${tr.id}" data-min="-1" data-max="1" data-v="${tr.pan}" title="${t('pan')}"></div>
    <div class="fader-wrap"><canvas class="vu" width="8" height="120" data-vu="${tr.id}"></canvas><input class="fader" type="range" orient="vertical" min="0" max="1.2" step="0.01" value="${tr.vol}" data-fader="${tr.id}" aria-label="${t('volume')}"></div>
    <div class="strip-db" data-db="${tr.id}">${(20 * Math.log10(tr.vol + 1e-6)).toFixed(1)} dB</div>
    <div class="strip-b"><button class="mini ${tr.mute ? 'on' : ''}" data-act="mute">M</button><button class="mini ${tr.solo ? 'on solo' : ''}" data-act="solo">S</button></div></div>`).join('') +
    `<div class="strip master"><div class="strip-n">${t('master')}</div>
     <div class="knob sm" data-k="m.high" data-min="-12" data-max="12" data-v="${P.master.high}" title="${t('high')}"></div>
     <div class="knob sm" data-k="m.mid" data-min="-12" data-max="12" data-v="${P.master.mid}" title="${t('mid')}"></div>
     <div class="knob sm" data-k="m.low" data-min="-12" data-max="12" data-v="${P.master.low}" title="${t('low')}"></div>
     <div class="knob sm" data-k="m.comp" data-min="-40" data-max="0" data-v="${P.master.comp}" title="${t('comp')}"></div>
     <div class="fader-wrap"><canvas class="vu" width="8" height="120" data-vu="master"></canvas><input class="fader" type="range" min="0" max="2" step="0.01" value="${P.master.gain}" data-fader="master" aria-label="${t('master')}"></div>
     <select id="revType" class="revsel" title="${t('reverb')}">${Object.entries(REVERBS).map(([k, r]) => `<option value="${k}" ${k === (P.master.revType || 'hall') ? 'selected' : ''}>${esc(r[LANG] || r.en)}</option>`).join('')}</select>
     <div class="strip-db" data-db="master">${(20 * Math.log10(P.master.gain)).toFixed(1)} dB</div></div>`;
  bindKnobs($('#mixer'));
}

/* ---------- Knobs ---------- */
function bindKnobs(root) {
  $$('.knob', root).forEach(k => {
    const min = +k.dataset.min, max = +k.dataset.max;
    const draw = () => { const v = +k.dataset.v; k.style.setProperty('--a', ((v - min) / (max - min) * 270 - 135) + 'deg'); k.style.setProperty('--p', ((v - min) / (max - min) * 75) + '%'); };
    draw(); k.tabIndex = 0; k.setAttribute('role', 'slider'); k.setAttribute('aria-valuemin', min); k.setAttribute('aria-valuemax', max); k.setAttribute('aria-label', k.title || '');
    const set = v => { v = clamp(v, min, max); k.dataset.v = v; draw(); k.setAttribute('aria-valuenow', v.toFixed(2)); knobChanged(k, v); };
    k.onpointerdown = e => { e.preventDefault(); k.setPointerCapture(e.pointerId); const y0 = e.clientY, v0 = +k.dataset.v; k.onpointermove = ev => set(v0 + (y0 - ev.clientY) / 150 * (max - min) * (ev.shiftKey ? 0.2 : 1)); k.onpointerup = () => { k.onpointermove = null; save(); }; };
    k.ondblclick = () => set(k.dataset.k === 'vol' ? 0.8 : k.dataset.k.startsWith('m.') || k.dataset.k === 'pan' || k.dataset.k.startsWith('dj.') ? (k.dataset.def ? +k.dataset.def : 0) : 0);
    k.onkeydown = e => { const st = (max - min) / 50; if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { set(+k.dataset.v + st); e.preventDefault(); } if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { set(+k.dataset.v - st); e.preventDefault(); } };
  });
}
function knobChanged(k, v) {
  const key = k.dataset.k;
  if (key.startsWith('dj.')) return DJ.knob(k, key, v);
  if (key.startsWith('fx.')) {
    const tr = P.tracks.find(x => x.id === selTrack); if (!tr) return; const [, i, pk] = key.split('.'); const fx = tr.fx[+i]; if (!fx) return;
    fx.p = fx.p || {}; fx.p[pk] = pk === 'type' || pk === 'bits' ? Math.round(v) : v; const em = document.querySelector(`[data-fxv="${i}.${pk}"]`); if (em) em.innerHTML = fmtFx(pk, fx.p[pk]);
    rebuildTrackFx(tr); return;
  }
  if (key.startsWith('m.')) { P.master[key.slice(2)] = v; if (MIX) applyMaster(MIX, P); return; }
  const tr = P.tracks.find(x => x.id === k.dataset.tr); if (!tr) return;
  tr[key] = v; if (MIX) applyChannel(MIX, tr);
  $$(`.knob[data-k="${key}"][data-tr="${tr.id}"]`).forEach(o => { if (o !== k) { o.dataset.v = v; o.style.setProperty('--a', ((v - +o.dataset.min) / (+o.dataset.max - +o.dataset.min) * 270 - 135) + 'deg'); } });
}

/* ---------- Studio events ---------- */
function bindStudio() {
  $('#rack').addEventListener('pointerdown', e => {
    const st = e.target.closest('.step'); if (!st) return;
    const tr = P.tracks.find(x => x.id === st.closest('.trk').dataset.tr); const i = +st.dataset.i;
    snapshot();
    if (tr.type === 'inst') {
      if (tr.notes[i].length) tr.notes[i] = []; else tr.notes[i] = [{ m: scaleMidi(P.root, P.scale, tr.oct || 4, 0), v: 0.75, len: 1 }];
    } else tr.steps[i] = tr.steps[i] ? 0 : (e.shiftKey ? 0.5 : 1);
    selTrack = tr.id; renderRack(); renderEditor(); renderArrange();
    if (ctx && !SEQ.playing) previewTrackStep(tr, i);
  });
  $('#rack').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const id = b.closest('.trk').dataset.tr; trackAct(id, b.dataset.act);
  });
  $('#mixer').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; trackAct(b.closest('.strip').dataset.tr, b.dataset.act); });
  $('#mixer').addEventListener('input', e => {
    const f = e.target.closest('[data-fader]'); if (!f) return; const id = f.dataset.fader, v = +f.value;
    if (id === 'master') { P.master.gain = v; if (MIX) applyMaster(MIX, P); } else { const tr = P.tracks.find(x => x.id === id); tr.vol = v; if (MIX) applyChannel(MIX, tr); $$(`.knob[data-k="vol"][data-tr="${id}"]`).forEach(k => { k.dataset.v = v; k.style.setProperty('--a', (v / 1.2 * 270 - 135) + 'deg'); }); }
    $(`[data-db="${id}"]`).textContent = (20 * Math.log10(v + 1e-6)).toFixed(1) + ' dB';
  });
  $('#mixer').addEventListener('change', e => { if (e.target.id === 'revType') { P.master.revType = e.target.value; if (MIX) MIX.rev.buffer = makeIR(ctx, P.master.revType); } save(); });
  $('#arrange').addEventListener('click', e => {
    const c = e.target.closest('.arr-cell'); if (c) { snapshot(); const s = P.sections[+c.dataset.sec]; s.on[c.dataset.tr] = s.on[c.dataset.tr] === false; renderArrange(); return; }
    const h = e.target.closest('.arr-sec'); if (h) { let b = 0; for (let i = 0; i < +h.dataset.sec; i++) b += P.sections[i].bars; SEQ.startBar = b; setSongMode(true); stop(); play(); }
  });
  $('#editor').addEventListener('pointerdown', e => {
    const tr = P.tracks.find(x => x.id === selTrack); if (!tr) return;
    const c = e.target.closest('.pr-cell');
    if (c) {
      snapshot(); const i = +c.dataset.i, m = +c.dataset.m, arr = tr.notes[i], ex = arr.findIndex(n => Math.abs(n.m - m) < 0.01);
      if (ex >= 0) arr.splice(ex, 1); else { arr.push({ m, v: e.shiftKey ? 0.5 : 0.8, len: e.altKey ? 4 : 1 }); ensureCtx(); voiceFn(tr.inst)(ctx, MIX.tracks[tr.id].in, ctx.currentTime + 0.01, m, 0.8, 0.4); }
      renderEditor(); renderRack(); return;
    }
    const au = e.target.closest('.auto-c');
    if (au && tr.auto) {
      snapshot(); const setA = (el, y) => { const r = el.getBoundingClientRect(); tr.auto.vals[+el.dataset.i] = Math.round(clamp(1 - (y - r.top) / r.height, 0, 1) * 50) / 50; el.firstChild.style.height = tr.auto.vals[+el.dataset.i] * 100 + '%'; };
      setA(au, e.clientY);
      const mv = ev => { const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.auto-c'); if (el) setA(el, ev.clientY); };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); save(); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); return;
    }
    const v = e.target.closest('.vel-c');
    if (v && tr.steps) {
      snapshot(); const setV = (el, y) => { const r = el.getBoundingClientRect(); const val = clamp(1 - (y - r.top) / r.height, 0, 1); tr.steps[+el.dataset.i] = val < 0.08 ? 0 : Math.round(val * 20) / 20; el.firstChild.style.height = tr.steps[+el.dataset.i] * 100 + '%'; };
      setV(v, e.clientY);
      const mv = ev => { const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.vel-c'); if (el) setV(el, ev.clientY); };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); renderRack(); save(); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up);
    }
  });
  $('#editor').addEventListener('change', e => {
    const tr = P.tracks.find(x => x.id === selTrack); if (!tr) return;
    if (e.target.id === 'edInst') { snapshot(); tr.inst = e.target.value; tr.name = nm(INST_NAMES[tr.inst]); renderStudio(); }
    if (e.target.id === 'edOct') { snapshot(); const d = (+e.target.value - (tr.oct || 4)) * 12; tr.oct = +e.target.value; tr.notes.forEach(a => a.forEach(n => n.m += d)); renderEditor(); }
    if (e.target.id === 'edDuck') { tr.duck = e.target.checked; save(); }
    if (e.target.id === 'fxAdd' && e.target.value) { snapshot(); (tr.fx = tr.fx || []).push({ type: e.target.value, on: true, p: {} }); rebuildTrackFx(tr); renderEditor(); renderMixer(); }
    if (e.target.id === 'autoParam') { snapshot(); const L = patternLen(P); tr.auto = { param: e.target.value, vals: tr.auto?.vals?.length === L ? tr.auto.vals : Array(L).fill(e.target.value === 'cut' ? 1 : 1) }; if (MIX && MIX.tracks[tr.id]) { MIX.tracks[tr.id].autoF.frequency.value = 20000; MIX.tracks[tr.id].autoG.gain.value = 1; } renderEditor(); }
  });
  $('#editor').addEventListener('input', e => {
    const tr = P.tracks.find(x => x.id === selTrack); if (!tr) return;
    if (e.target.id === 'edRev') { tr.rev = +e.target.value; applyChannel(MIX || { tracks: {} }, tr); }
    if (e.target.id === 'edDly') { tr.dly = +e.target.value; applyChannel(MIX || { tracks: {} }, tr); }
  });
  $('#editor').addEventListener('click', e => {
    const tr = P.tracks.find(x => x.id === selTrack); if (!tr) return;
    if (e.target.id === 'edClear') { snapshot(); if (tr.notes) tr.notes = blankNotes(); if (tr.steps) tr.steps = blankSteps(); renderStudio(); }
    if (e.target.id === 'edPreview') { ensureCtx(); voiceFn(tr.inst)(ctx, MIX.tracks[tr.id].in, ctx.currentTime + 0.02, scaleMidi(P.root, P.scale, tr.oct || 4, 0), 0.85, 0.8); }
    if (e.target.id === 'edGen') AI.fillTrack(tr);
    const b = e.target.closest('[data-fxon],[data-fxdel],[data-fxup]');
    if (b) { snapshot(); if (b.dataset.fxon) tr.fx[+b.dataset.fxon].on = !tr.fx[+b.dataset.fxon].on; if (b.dataset.fxdel) tr.fx.splice(+b.dataset.fxdel, 1); if (b.dataset.fxup && +b.dataset.fxup > 0) { const i = +b.dataset.fxup; [tr.fx[i - 1], tr.fx[i]] = [tr.fx[i], tr.fx[i - 1]]; } rebuildTrackFx(tr); renderEditor(); renderMixer(); }
    if (e.target.id === 'fxSmart') { snapshot(); const role = smartChain(tr); rebuildTrackFx(tr); renderEditor(); renderMixer(); toast(t('smartChainDone') + ' (' + role + ')'); }
    if (e.target.id === 'autoSweep') { snapshot(); const L = patternLen(P); tr.auto.vals = Array.from({ length: L }, (_, i) => tr.auto.param === 'cut' ? 0.25 + 0.75 * i / (L - 1) : 0.4 + 0.6 * Math.abs(Math.sin(i / L * Math.PI * P.bars))); renderEditor(); }
    if (e.target.id === 'autoReset') { snapshot(); tr.auto.vals = Array(patternLen(P)).fill(1); renderEditor(); }
  });
  const num = (id, fn) => $(id).addEventListener('change', e => { snapshot(); fn(e.target.value); if (MIX) applyMaster(MIX, P); renderStudio(); });
  num('#bpm', v => P.bpm = clamp(+v || 120, 40, 220));
  num('#swing', v => P.swing = clamp(+v, 0, 60) / 100);
  num('#root', v => transposeProject(+v, P.scale));
  num('#scale', v => transposeProject(P.root, v));
  $('#bars').addEventListener('change', e => resizePattern(+e.target.value));
  $('#meter').addEventListener('change', e => resizePattern(P.bars, +e.target.value));
  $('#btnPlay').onclick = () => SEQ.playing ? stop() : play();
  $('#btnStop').onclick = () => { stop(); SEQ.startBar = 0; };
  $('#modePat').onclick = () => setSongMode(false); $('#modeSong').onclick = () => setSongMode(true);
  $$('.subtab').forEach(b => b.onclick = () => { $$('.subtab').forEach(x => x.classList.toggle('on', x === b)); $$('.subpane').forEach(p => p.hidden = p.id !== b.dataset.pane); });
}
function trackAct(id, act) {
  const tr = P.tracks.find(x => x.id === id); if (!tr) return;
  if (act === 'sel') { selTrack = id; renderRack(); renderEditor(); if (event && event.target && event.target.closest('#mixer')) document.querySelector('.subtab[data-pane=pane-editor]').click(); return; }
  if (act === 'mute') tr.mute = !tr.mute;
  if (act === 'solo') tr.solo = !tr.solo;
  if (act === 'dup') { snapshot(); const c = JSON.parse(JSON.stringify(tr)); delete c.id; delete c.color; c.name = tr.name + ' 2'; const i = P.tracks.indexOf(tr); addTrack(c, true); P.tracks.splice(P.tracks.indexOf(c), 1); P.tracks.splice(i + 1, 0, c); renderStudio(); save(); toast(t('duplicated') + ': ' + c.name); return; }
  if (act === 'del') { snapshot(); P.tracks = P.tracks.filter(x => x !== tr); if (selTrack === id) selTrack = P.tracks[0]?.id; renderStudio(); return; }
  if (MIX) P.tracks.forEach(x => applyChannel(MIX, x));
  renderRack(); renderMixer(); save();
}
function setSongMode(on) { SEQ.song = on; $('#modePat').classList.toggle('on', !on); $('#modeSong').classList.toggle('on', on); if (SEQ.playing) { stop(); play(); } }
function previewTrackStep(tr, i) {
  const ch = MIX.tracks[tr.id]; if (!ch) return; const t0 = ctx.currentTime + 0.01;
  if (tr.type === 'inst') (tr.notes[i] || []).forEach(n => voiceFn(tr.inst)(ctx, ch.in, t0, n.m, n.v, 0.3));
  else if (tr.steps[i] && voiceFn(tr.voice)) voiceFn(tr.voice)(ctx, ch.in, t0, tr.note || 60, tr.steps[i], 0.2, tr.params);
}
/* Re-map every note to a new key/scale by scale degree (keeps melodies musical, supports microtones) */
function transposeProject(root, scale) {
  const oldC = SCALES[P.scale].c, newC = SCALES[scale].c, oldRoot = P.root;
  P.tracks.forEach(tr => { if (!tr.notes) return; tr.notes.forEach(a => a.forEach(n => {
    const rel = n.m - oldRoot - 12; const oct = Math.floor(rel / 12); const cents = (rel - oct * 12) * 100;
    let best = 0, bd = 1e9; oldC.forEach((c, i) => { const d = Math.abs(c - cents); if (d < bd) { bd = d; best = i; } });
    const idx = Math.round(best * newC.length / oldC.length) % newC.length;
    n.m = root + 12 + oct * 12 + newC[idx] / 100;
  })); });
  P.root = root; P.scale = scale;
  P.title = (GENRES[P.genre] ? lname(GENRES[P.genre]) : P.title.split(' · ')[0]) + ' · ' + NOTE_NAMES[root] + ' ' + lname(SCALES[scale]);
}

/* ---------- Visuals: playheads, meters, spectrum ---------- */
function drawLoop() {
  requestAnimationFrame(drawLoop);
  if (!ctx) return;
  const now = ctx.currentTime;
  if (SEQ.playing) {
    while (SEQ.queue.length > 1 && SEQ.queue[1].t <= now) SEQ.queue.shift();
    const cur = SEQ.queue[0];
    if (cur && cur.t <= now && cur.g !== SEQ.shown) {
      SEQ.shown = cur.g; const s = cur.g % patternLen(P);
      $$('.step.now').forEach(e => e.classList.remove('now')); $$(`.step[data-i="${s}"]`).forEach(e => e.classList.add('now'));
      $$('.pr-col.now').forEach(e => e.classList.remove('now')); $$(`.pr-col[data-i="${s}"]`).forEach(e => e.classList.add('now'));
      const head = $('#arrHead'); if (head) { const tot = songBars(P); const pos = SEQ.song ? (cur.g / P.spb) / tot : 0; head.style.insetInlineStart = `calc(120px + (100% - 120px) * ${pos})`; head.hidden = !SEQ.song; }
      $('#posDisp').textContent = `${Math.floor(cur.g / P.spb) + 1}.${Math.floor((cur.g % P.spb) / (P.spb === 12 ? 3 : 4)) + 1}`;
    }
  }
  drawSpectrum(); drawMeters(); DJ.draw(now);
}
const _buf = new Uint8Array(1024), _tb = new Float32Array(1024);
function drawSpectrum() {
  const cv = $('#spec'); if (!cv || !MIX) return;
  const w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== w * 2) { cv.width = w * 2; cv.height = h * 2; }
  const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, w, h);
  MIX.an.getByteFrequencyData(_buf);
  const n = 64; const grad = g.createLinearGradient(0, h, 0, 0); grad.addColorStop(0, '#3be8ff'); grad.addColorStop(1, '#ff5d73');
  g.fillStyle = grad;
  for (let i = 0; i < n; i++) { const lo = Math.floor(Math.pow(i / n, 2) * 700) + 1, v = _buf[lo] / 255; const bw = w / n; g.fillRect(i * bw + 1, h - v * h, bw - 2, v * h); }
}
function drawMeters() {
  if (!MIX) return;
  const lvl = an => { an.getFloatTimeDomainData(_tb.subarray(0, an.fftSize)); let p = 0; for (let i = 0; i < an.fftSize; i++) { const a = Math.abs(_tb[i]); if (a > p) p = a; } return p; };
  const pm = lvl(MIX.anL); const mm = $('#mMeter'); if (mm) { mm.style.setProperty('--l', Math.min(1, Math.pow(pm, 0.5)) * 100 + '%'); mm.classList.toggle('clip', pm > 0.98); }
  if ($('#pane-mixer') && !$('#pane-mixer').hidden && !$('#v-studio').hidden) {
    $$('canvas[data-vu]').forEach(cv => {
      const id = cv.dataset.vu, an = id === 'master' ? MIX.anL : MIX.tracks[id]?.an; if (!an) return;
      const v = Math.min(1, Math.pow(lvl(an), 0.5)), g = cv.getContext('2d'); g.clearRect(0, 0, 8, 120);
      const gr = g.createLinearGradient(0, 120, 0, 0); gr.addColorStop(0, '#3be8ff'); gr.addColorStop(0.75, '#7cf29a'); gr.addColorStop(1, '#ff5d73'); g.fillStyle = gr; g.fillRect(0, 120 - v * 120, 8, v * 120);
    });
  }
}
