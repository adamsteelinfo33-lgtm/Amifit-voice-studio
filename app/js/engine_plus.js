/* Amifit voice Studio v4.4 — engine_plus: new original instruments, tempo-synced insert FX, DJ FX pads, master presets.
   Every instrument keeps the signature (c, dest, time, midi, velocity, durationSec, params) and every insert FX
   is built from plain Web Audio nodes, so both work in a live AudioContext and in an OfflineAudioContext (export).
   Everything here is additive and guarded: a missing element or API never throws at load. */
'use strict';
(function () {
  /* ---------- i18n (Persian default; fa/en/de) ---------- */
  const STR = {
    fa: {
      fp_div: 'تقسیم ضرب', fp_hiss: 'خش نوار', fp_wow: 'لرزش نوار', fp_curve: 'منحنی', fp_drive: 'درایو', fp_bump: 'گرمای بم', fp_pat: 'الگو',
      padsTitle: 'پدهای افکت دی‌جی', padEcho: 'اکو-اوت', padSweep: 'سوییپ فیلتر', padRoll4: 'رول ۱/۴', padRoll8: 'رول ۱/۸', padRoll16: 'رول ۱/۱۶', padBrake: 'ترمز نوار',
      padHint: 'رول‌ها را نگه دارید؛ با رها کردن، آهنگ از جای درست ادامه می‌دهد.', padNeedPlay: 'اول این دک را پخش کنید',
      mpTitle: 'پریست مستر', mp_clean: 'تمیز', mp_warm: 'گرم', mp_club: 'بلند کلابی', mp_podcast: 'پادکست / صدا', mp_lofi: 'لوفای آرام', mpApplied: 'پریست مستر اعمال شد',
    },
    en: {
      fp_div: 'Division', fp_hiss: 'Hiss', fp_wow: 'Wow', fp_curve: 'Curve', fp_drive: 'Drive', fp_bump: 'Low warmth', fp_pat: 'Pattern',
      padsTitle: 'DJ FX pads', padEcho: 'Echo out', padSweep: 'Filter sweep', padRoll4: 'Roll 1/4', padRoll8: 'Roll 1/8', padRoll16: 'Roll 1/16', padBrake: 'Tape brake',
      padHint: 'Hold a roll pad; on release the track continues where it would have been.', padNeedPlay: 'Play this deck first',
      mpTitle: 'Master preset', mp_clean: 'Clean', mp_warm: 'Warm', mp_club: 'Loud club', mp_podcast: 'Podcast / voice', mp_lofi: 'Lo-fi chill', mpApplied: 'Master preset applied',
    },
    de: {
      fp_div: 'Teilung', fp_hiss: 'Rauschen', fp_wow: 'Leiern', fp_curve: 'Kurve', fp_drive: 'Drive', fp_bump: 'Bass-Wärme', fp_pat: 'Muster',
      padsTitle: 'DJ-FX-Pads', padEcho: 'Echo-Out', padSweep: 'Filter-Sweep', padRoll4: 'Roll 1/4', padRoll8: 'Roll 1/8', padRoll16: 'Roll 1/16', padBrake: 'Bandbremse',
      padHint: 'Roll-Pad halten; beim Loslassen läuft der Track an der richtigen Stelle weiter.', padNeedPlay: 'Spiele dieses Deck zuerst ab',
      mpTitle: 'Master-Preset', mp_clean: 'Sauber', mp_warm: 'Warm', mp_club: 'Laut (Club)', mp_podcast: 'Podcast / Stimme', mp_lofi: 'Lo-fi chill', mpApplied: 'Master-Preset angewendet',
    },
  };
  try { if (typeof T !== 'undefined') for (const l in STR) if (T[l]) Object.assign(T[l], STR[l]); } catch (e) { }
  const tr = k => { try { return t(k); } catch (e) { return (STR.en[k] || k); } };
  const liveCtx = () => (typeof ctx !== 'undefined' ? ctx : null);
  const curBpm = () => { try { return (typeof P !== 'undefined' && P && P.bpm) || 120; } catch (e) { return 120; } };

  /* ---------- Instruments ---------- */
  if (typeof INST === 'undefined' || typeof G !== 'function') return; // engine.js missing: nothing to extend

  // Santur riz: the Persian tremolo technique, rapid alternating mezrab strokes on one course of strings.
  // Uses the existing Karplus–Strong santur data; AudioBuffers are cached per context so tick() stays light.
  const _rizBufs = new WeakMap();
  function rizBuf(c, base) {
    let m = _rizBufs.get(c); if (!m) { m = new Map(); _rizBufs.set(c, m); }
    if (!m.has(base)) { const data = ksData(c.sampleRate, base, KS.santur), b = c.createBuffer(1, data.length, c.sampleRate); b.copyToChannel(data, 0); m.set(base, b); }
    return m.get(base);
  }
  function santurRiz(c, d, t, m, v, dur) {
    const base = Math.round(m), buf = rizBuf(c, base), cents = (m - base) * 100;
    const hp = F(c, 'highpass', 180, 0.7), pk = F(c, 'peaking', 3200, 1, 5), out = G(c, 1); chain(hp, pk, out, d);
    const iv = 0.072, n = dur < 0.22 ? 1 : Math.min(40, Math.max(2, Math.floor(dur / iv)));
    let last = t;
    for (let i = 0; i < n; i++) {
      const tt = t + i * iv + (i ? (Math.random() - 0.5) * 0.006 : 0), lastHit = i === n - 1;
      const vel = v * (i % 2 ? 0.72 : 0.92) * (0.94 + Math.random() * 0.12) * (n > 1 ? 0.75 : 0.9);
      const s = c.createBufferSource(); s.buffer = buf; s.detune.value = cents; const g = G(c, 0); chain(s, g, hp);
      const ring = lastHit ? Math.min(buf.duration - 0.05, 2.2) : 0.5, end = tt + ring;
      g.gain.setValueAtTime(vel, tt); g.gain.setValueAtTime(vel, end - 0.12); g.gain.linearRampToValueAtTime(0, end);
      s.start(tt); s.stop(end + 0.01); last = end;
      if (i === 0) { const nz = N(c), f = F(c, 'bandpass', 4000, 1), gn = G(c, 0); chain(nz, f, gn, d); perc(gn.gain, tt, v * 0.12, 0.015); run([nz], tt, tt + 0.05); }
    }
    return last;
  }
  // Glass pad: inharmonic additive partials in two detuned, panned layers; bright bloom that settles into a soft shimmer.
  function glassPad(c, d, t, m, v, dur) {
    const f = mtof(m), g = G(c, 0), hiG = G(c, 1), hp = F(c, 'highpass', 140, 0.7), trem = G(c, 1);
    const end = adsr(g.gain, t, { a: 0.45, d: 1, s: 0.8, r: 1.3, peak: v * 0.11 }, dur);
    hiG.gain.setValueAtTime(1, t); hiG.gain.setTargetAtTime(0.4, t + 0.3, 0.5);
    const lf = O(c, 'sine', 0.35 + (m % 5) * 0.04), lg = G(c, 0.12); chain(lf, lg); lg.connect(trem.gain);
    chain(hp, trem, g, d);
    const ratios = [1, 2.0, 3.01, 4.18, 5.43, 6.79], amps = [1, 0.5, 0.3, 0.18, 0.11, 0.06], oscs = [lf];
    [-1, 1].forEach(side => {
      const pan = c.createStereoPanner(); pan.pan.value = side * 0.35; pan.connect(hp);
      const lo = G(c, 1); lo.connect(pan); hiG.connect(pan);
      ratios.forEach((r, i) => { const o = O(c, 'sine', f * r); o.detune.value = side * (4 + i * 0.7); const og = G(c, amps[i] * 0.5); chain(o, og, i >= 3 ? hiG : lo); oscs.push(o); });
    });
    run(oscs, t, end); return end;
  }
  // 808 glide: sine sub with punch drop; overlapping/legato notes on the same channel slide in pitch (portamento).
  const _glide = new WeakMap();
  function glide808(c, d, t, m, v, dur) {
    const f = mtof(m), st = _glide.get(d), legato = st && st.c === c && t > st.t && t <= st.off + 0.06;
    const from = legato ? st.f : f * 1.7, gt = legato ? 0.085 : 0.045;
    const o = O(c, 'sine', from), o2 = O(c, 'triangle', from * 2), g = G(c, 0), g2 = G(c, 0.07);
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(f, t + gt);
    o2.frequency.setValueAtTime(from * 2, t); o2.frequency.exponentialRampToValueAtTime(f * 2, t + gt);
    const hold = Math.max(dur, 0.2), end = t + hold + 0.35;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.55, t + (legato ? 0.012 : 0.004));
    g.gain.setTargetAtTime(v * 0.42, t + 0.03, 0.6); g.gain.setTargetAtTime(0.0001, t + hold, 0.06);
    if (legato && st.g) { try { st.g.gain.cancelScheduledValues(t); st.g.gain.setTargetAtTime(0.0001, t, 0.012); } catch (e) { } }
    const mx = G(c, 1); o.connect(mx); chain(o2, g2, mx); chain(mx, shaper(c, 0.3), F(c, 'lowpass', 1800, 0.7), g, d);
    run([o, o2], t, end);
    _glide.set(d, { c, t, off: t + hold, f, g });
    return end;
  }
  // Mbira buzz: thumb-piano tines (strong fundamental + inharmonic overtones) with the bottle-cap rattle,
  // made by amplitude-modulating band-passed noise with the tone itself.
  function mbira(c, d, t, m, v) {
    const f = mtof(m), a = O(c, 'sine', f), b = O(c, 'sine', f * 4.92), e = O(c, 'sine', f * 9.6), ga = G(c, 0), gb = G(c, 0), ge = G(c, 0);
    chain(a, ga, d); chain(b, gb, d); chain(e, ge, d);
    const endA = perc(ga.gain, t, v * 0.42, 1.6), endB = perc(gb.gain, t, v * 0.1, 0.22), endE = perc(ge.gain, t, v * 0.04, 0.05);
    const nz = N(c), bp = F(c, 'bandpass', 4200, 1.6), rat = G(c, 0), am = G(c, 0), env = G(c, 0);
    chain(nz, bp, rat, env, d); a.connect(am); am.connect(rat.gain); am.gain.value = 1.2;
    perc(env.gain, t, v * 0.09, 0.7);
    const th = N(c), tf = F(c, 'lowpass', 1200), tg = G(c, 0); chain(th, tf, tg, d); perc(tg.gain, t, v * 0.15, 0.012);
    const end = Math.max(endA, endB, endE);
    run([a, b, e, nz], t, end); run([th], t, t + 0.04);
    return end;
  }
  // Vocal-chop lead: short gated formant voice that scoops into pitch and morphs between two vowels per note.
  const VOW = { a: [800, 1150, 2900], o: [350, 800, 2400], e: [400, 2000, 2550], i: [270, 2290, 3010], u: [325, 700, 2530] };
  const MORPH = [['a', 'i'], ['o', 'a'], ['e', 'u'], ['i', 'a'], ['u', 'e']];
  function chopVox(c, d, t, m, v, dur) {
    const f = mtof(m), [v0, v1] = MORPH[((Math.round(m) % 5) + 5) % 5], g = G(c, 0);
    const o = O(c, 'sawtooth', f), o2 = O(c, 'square', f * 1.003), src = G(c, 0.5);
    [o, o2].forEach(x => { x.detune.setValueAtTime(-80, t); x.detune.setTargetAtTime(0, t, 0.025); x.connect(src); });
    const nz = N(c), nzf = F(c, 'highpass', 3500), nzg = G(c, v * 0.05); chain(nz, nzf, nzg, g);
    const len = Math.max(0.06, Math.min(dur, 1.5)), end = adsr(g.gain, t, { a: 0.006, d: 0.12, s: 0.7, r: 0.05, peak: v * 1.05 }, len);
    VOW[v0].forEach((ff, i) => {
      const bp = F(c, 'bandpass', ff, 8 + i * 3), gg = G(c, [1, 0.55, 0.28][i]);
      bp.frequency.setValueAtTime(ff, t); bp.frequency.linearRampToValueAtTime(VOW[v1][i], t + Math.max(0.05, len * 0.8));
      chain(src, bp, gg, g);
    });
    g.connect(d); run([o, o2, nz], t, end);
    return end;
  }
  const NEW_INST = {
    santurRiz: [santurRiz, ['سنتور ریز (ترمولو)', 'Santur tremolo (riz)'], 'persianInst'],
    mbira: [mbira, ['مبیرا (با جرنگ)', 'Mbira buzz'], 'worldInst'],
    glassPad: [glassPad, ['پد شیشه‌ای', 'Glass pad'], 'synths'],
    glide808: [glide808, ['بیس ۸۰۸ گلاید', '808 glide bass'], 'basses'],
    chopVox: [chopVox, ['لید وکال‌چاپ', 'Vocal-chop lead'], 'vocalSynth'],
  };
  for (const id in NEW_INST) {
    if (INST[id]) continue; // never overwrite an existing voice
    const [fn, names, group] = NEW_INST[id];
    INST[id] = fn;
    try { if (typeof INST_NAMES !== 'undefined') INST_NAMES[id] = names; } catch (e) { }
    try { if (typeof INST_GROUPS !== 'undefined') { const g = INST_GROUPS.find(x => x[0] === group); if (g && !g[1].includes(id)) g[1].push(id); } } catch (e) { }
  }

  /* ---------- Insert FX (registered in fx.js FXDEF + FX_EXT) ---------- */
  if (typeof FXDEF === 'undefined' || typeof FX_EXT === 'undefined') return;
  const DIVS = [['1/32', 0.125], ['1/16', 0.25], ['1/8', 0.5], ['1/8.', 0.75], ['1/4', 1], ['1/4.', 1.5], ['1/2', 2], ['1/1', 4]];
  const divBeats = v => DIVS[clamp(Math.round(v), 0, DIVS.length - 1)][1];
  const GATE_PATS = [[1, 0, 1, 0, 1, 0, 1, 0], [1, 1, 0, 1, 1, 0, 1, 0], [1, 0, 0, 1, 0, 0, 1, 0], [1, 1, 1, 0, 1, 0, 1, 1], [1, 0, 1, 1, 0, 1, 0, 1]];
  Object.assign(FXDEF, {
    lofi: { fa: 'لوفای نواری', en: 'Lo-fi tape', de: 'Lo-fi-Band', p: { amt: [0, 1, 0.4], tone: [800, 9000, 3600], wow: [0, 1, 0.35], hiss: [0, 1, 0.2], mix: [0, 1, 0.85] } },
    pump: { fa: 'پمپ ریتمیک (سایدچین)', en: 'Tempo pump (sidechain)', de: 'Tempo-Pump (Sidechain)', p: { div: [1, 6, 4], depth: [0, 1, 0.7], curve: [0.1, 0.95, 0.55] } },
    beatDelay: { fa: 'دیلی هم‌گام با تمپو', en: 'Tempo-synced ping-pong', de: 'Tempo-Ping-Pong', p: { div: [0, 7, 3], fb: [0, 0.9, 0.42], tone: [800, 12000, 4500], width: [0, 1, 0.85], mix: [0, 1, 0.3] } },
    tape: { fa: 'گرمای نوار', en: 'Tape warmth', de: 'Bandwärme', p: { drive: [0, 1, 0.35], bump: [0, 8, 2.5], tone: [2000, 16000, 10000], wow: [0, 1, 0.12], mix: [0, 1, 1] } },
    gate: { fa: 'گیت ریتمیک', en: 'Rhythm gate', de: 'Rhythmus-Gate', p: { div: [0, 2, 1], pat: [0, 4, 0], depth: [0, 1, 0.85] } },
  });
  const _curves = new Map();
  function curve(key, fn) { if (!_curves.has(key)) { const a = new Float32Array(2048); for (let i = 0; i < 2048; i++) a[i] = fn(i / 1024 - 1); _curves.set(key, a); } return _curves.get(key); }
  function ws(c, cv, os = '2x') { const s = c.createWaveShaper(); s.curve = cv; s.oversample = os; return s; }
  // tempo grid reference for live playback: the time of step 0 of the running pattern/song
  function gridRef(c) {
    try { if (c === liveCtx() && typeof SEQ !== 'undefined' && SEQ.playing) return SEQ.next - SEQ.g * stepDur(P); } catch (e) { }
    return c.currentTime;
  }
  /* A looping one-period envelope (AudioBufferSource → AudioParam). Offline: starts on the bar grid at 0.02 s,
     matching renderBar(). Live: starts on the next grid boundary and can be re-aligned/re-tempoed without clicks
     (the new loop starts exactly where the old one stops, at phase 0). */
  function loopEnv(c, param, beats, shape, osc) {
    const live = c === liveCtx(), E = { src: null, bpm: curBpm() };
    const make = bpm => {
      const per = beats * 60 / bpm, n = Math.max(64, Math.round(per * c.sampleRate)), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = shape(i / n, per);
      const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(param); return { s, per };
    };
    E.sync = (bpm = curBpm()) => {
      const { s, per } = make(bpm); E.bpm = bpm;
      let at;
      if (!live) at = 0.02;
      else { const ref = gridRef(c), now = c.currentTime + 0.04; at = ref + Math.ceil((now - ref) / per) * per; if (at < now) at += per; }
      s.start(at);
      if (E.src) { try { E.src.stop(at); } catch (e) { } const i = osc.indexOf(E.src); if (i >= 0) osc.splice(i, 1); }
      E.src = s; osc.push(s);
    };
    E.sync();
    return E;
  }
  const LIVE_SYNCED = new Set();
  function registerSynced(c, obj) { if (c === liveCtx()) { LIVE_SYNCED.add(obj); obj._ctx = c; } return obj; }

  FX_EXT.lofi = (c, p, io) => {
    io.mix(p.mix);
    const wow = c.createDelay(0.05); wow.delayTime.value = 0.008;
    lfoP(c, 0.55, 0.0022 * p.wow, wow.delayTime, io.osc); lfoP(c, 6.5, 0.00025 * p.wow, wow.delayTime, io.osc);
    const steps = Math.round(Math.pow(2, 12 - p.amt * 7)), cr = curve('lofi' + steps, x => Math.round(Math.tanh(1.6 * x) * steps) / steps);
    chain(io.input, wow, F(c, 'highpass', 110, 0.7), ws(c, cr, 'none'), F(c, 'lowpass', p.tone, 0.6), F(c, 'peaking', 900, 0.8, 2), io.wet);
    if (p.hiss > 0.001) { // hiss rides the signal level (envelope follower), so silence stays silent and export matches playback
      const nz = N(c), bp = F(c, 'bandpass', 5000, 0.5), hg = G(c, 0), rect = ws(c, curve('abs', x => Math.abs(x)), 'none'), sm = F(c, 'lowpass', 6, 0.5), depth = G(c, p.hiss * 0.35);
      chain(io.input, rect, sm, depth); depth.connect(hg.gain); chain(nz, bp, hg, io.wet); nz.start(); io.osc.push(nz);
    }
  };
  function lfoP(c, rate, depth, param, osc) { const o = O(c, 'sine', rate), g = G(c, depth); o.connect(g); g.connect(param); o.start(); osc.push(o); }
  FX_EXT.pump = (c, p, io) => {
    io.dry.gain.value = 0; io.wet.gain.value = 1;
    const vca = G(c, 1); chain(io.input, vca, io.wet);
    const depth = p.depth, rel = p.curve;
    const shape = (x, per) => { const atk = Math.min(0.004 / per, 0.05); if (x < atk) return -depth * (x / atk); const y = (x - atk) / rel; return y >= 1 ? 0 : -depth * Math.pow(1 - y, 2); };
    const E = loopEnv(c, vca.gain, divBeats(p.div), shape, io.osc);
    return registerSynced(c, { retempo: bpm => E.sync(bpm) });
  };
  FX_EXT.gate = (c, p, io) => {
    io.dry.gain.value = 0; io.wet.gain.value = 1;
    const vca = G(c, 1); chain(io.input, vca, io.wet);
    const pat = GATE_PATS[clamp(Math.round(p.pat), 0, GATE_PATS.length - 1)], beatsPer = divBeats(clamp(Math.round(p.div), 0, 2)), depth = p.depth;
    const shape = (x, per) => { const n = pat.length, pos = x * n, k = Math.floor(pos), fr = pos - k, edge = Math.min(0.003 / (per / n), 0.2), on = pat[k], prev = pat[(k + n - 1) % n];
      const lvl = o => o ? 0 : -depth; return fr < edge ? lvl(prev) + (lvl(on) - lvl(prev)) * (fr / edge) : lvl(on); }; // short ramp at each slot edge: no clicks
    const E = loopEnv(c, vca.gain, beatsPer * pat.length, shape, io.osc);
    return registerSynced(c, { retempo: bpm => E.sync(bpm) });
  };
  FX_EXT.beatDelay = (c, p, io) => {
    io.mix(p.mix);
    const beats = divBeats(p.div), dt = bpm => Math.min(3.9, beats * 60 / bpm);
    const dl = c.createDelay(4), dr = c.createDelay(4); dl.delayTime.value = dt(curBpm()); dr.delayTime.value = dt(curBpm());
    const mono = G(c, 0.7), fb = G(c, p.fb), tone = F(c, 'lowpass', p.tone, 0.5), hp = F(c, 'highpass', 160), pl = c.createStereoPanner(), pr = c.createStereoPanner();
    pl.pan.value = -p.width; pr.pan.value = p.width;
    chain(io.input, mono, dl, dr); chain(dr, tone, hp, fb, dl); chain(dl, pl, io.wet); chain(dr, pr, io.wet);
    return registerSynced(c, { retempo: bpm => { const now = c.currentTime; dl.delayTime.setTargetAtTime(dt(bpm), now, 0.05); dr.delayTime.setTargetAtTime(dt(bpm), now, 0.05); } });
  };
  FX_EXT.tape = (c, p, io) => {
    io.mix(p.mix);
    const k = Math.round(p.drive * 20), drv = 1 + k / 20 * 3.5, bias = 0.12;
    const cv = curve('tape' + k, x => { const n = Math.tanh(drv * (bias + 1)) - Math.tanh(drv * bias), m = Math.tanh(drv * (bias - 1)) - Math.tanh(drv * bias); const y = Math.tanh(drv * (x + bias)) - Math.tanh(drv * bias); return y >= 0 ? y / n : -y / m; });
    const wow = c.createDelay(0.03); wow.delayTime.value = 0.005; lfoP(c, 0.45, 0.0011 * p.wow, wow.delayTime, io.osc);
    chain(io.input, wow, ws(c, cv), F(c, 'highpass', 18, 0.7), F(c, 'peaking', 85, 0.9, p.bump), F(c, 'peaking', 3200, 0.7, -1.2), F(c, 'lowpass', p.tone, 0.55), G(c, 1 / (1 + p.drive * 0.6)), io.wet);
  };
  // live tempo follow: re-sync synced inserts when transport starts or BPM changes (cheap; never in tick())
  let lastKey = '';
  function resyncLive(force) {
    const c = liveCtx(); if (!c || !LIVE_SYNCED.size) return;
    let key = ''; try { key = (SEQ.playing ? 1 : 0) + '|' + P.bpm + '|' + (SEQ.song ? 1 : 0); } catch (e) { }
    if (!force && key === lastKey) return; lastKey = key;
    const alive = new Set(); try { for (const id in MIX.tracks) for (const ins of (MIX.tracks[id].ins || [])) alive.add(ins); } catch (e) { }
    for (const obj of [...LIVE_SYNCED]) {
      if (obj._ctx !== c || ![...alive].some(a => a.retempo === obj.retempo)) { LIVE_SYNCED.delete(obj); continue; }
      try { obj.retempo(curBpm()); } catch (e) { }
    }
  }
  setInterval(() => { try { resyncLive(false); } catch (e) { } }, 300);
  document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('#btnPlay,#btnStop,#modePat,#modeSong')) setTimeout(() => resyncLive(true), 0); });

  // param display for the new knobs; anything else goes to the original formatter
  try {
    if (typeof fmtFx === 'function') {
      const base = fmtFx;
      fmtFx = function (k, v) { // eslint-disable-line no-global-assign
        if (k === 'div') return DIVS[clamp(Math.round(+v), 0, DIVS.length - 1)][0];
        if (k === 'pat') return String.fromCharCode(65 + clamp(Math.round(+v), 0, GATE_PATS.length - 1));
        if (k === 'bump') return (+v).toFixed(1) + 'dB';
        return base(k, v);
      };
    }
  } catch (e) { }

  /* ---------- DJ FX pads ---------- */
  const PADS = {
    busy: {}, // per deck + kind: 'stop' (echo-out / brake end the deck) and 'sweep' run independently
    deck(id) { if (typeof DJ === 'undefined') return null; if (!liveCtx()) { try { ensureCtx(); } catch (e) { return null; } } const d = DJ.decks && DJ.decks[id]; if (!d || !d.buf || !d.playing) { try { toast(tr('padNeedPlay'), 'warn'); } catch (e) { } return null; } return d; },
    beat(d) { return 60 / DJ.bpm(d); },
    echoOut(id) {
      const d = this.deck(id); if (!d || this.busy[id + 'stop']) return; this.busy[id + 'stop'] = 1;
      const c = ctx, now = c.currentTime, b = this.beat(d), src = d.src, trim0 = d.trim.gain.value, fb0 = d.echoFb.gain.value, send0 = d.echoSend.gain.value;
      d.echo.delayTime.setTargetAtTime(Math.min(1.9, b * 0.75), now, 0.01);
      d.echoSend.gain.cancelScheduledValues(now); d.echoSend.gain.setTargetAtTime(0.85, now, 0.01);
      d.echoFb.gain.cancelScheduledValues(now); d.echoFb.gain.setTargetAtTime(0.62, now, 0.02);
      d.trim.gain.cancelScheduledValues(now); d.trim.gain.setTargetAtTime(0, now + b, b * 0.12); // dry signal out after one beat, echo tail rings on
      setTimeout(() => {
        const n2 = ctx.currentTime; if (d.src === src) DJ.pause(id); // the user may have restarted the deck meanwhile
        d.trim.gain.cancelScheduledValues(n2); d.trim.gain.setTargetAtTime(trim0, n2, 0.01);
        d.echoSend.gain.cancelScheduledValues(n2); d.echoSend.gain.setTargetAtTime(send0, n2, 0.02);
        d.echoFb.gain.cancelScheduledValues(n2); d.echoFb.gain.setTargetAtTime(fb0, n2 + b * 4, 0.3);
        this.busy[id + 'stop'] = 0;
      }, (b * 9) * 1000);
    },
    sweep(id) {
      const d = this.deck(id); if (!d || this.busy[id + 'sweep']) return; this.busy[id + 'sweep'] = 1;
      const now = ctx.currentTime, b = this.beat(d), hp0 = Math.max(10, d.hp.frequency.value), end = now + b * 8;
      const f = d.hp.frequency, q = d.hp.Q;
      f.cancelScheduledValues(now); f.setValueAtTime(hp0, now); f.exponentialRampToValueAtTime(Math.max(hp0, 2200), end); f.setTargetAtTime(hp0, end, 0.015);
      q.cancelScheduledValues(now); q.setTargetAtTime(5, now, 0.3); q.setTargetAtTime(0.9, end, 0.02);
      setTimeout(() => { this.busy[id + 'sweep'] = 0; }, b * 8000 + 100);
    },
    rollOn(id, frac) {
      const d = this.deck(id); if (!d || d._roll) return;
      const bb = 60 / d.baseBpm, len = bb * frac, p = DJ.pos(d), now = ctx.currentTime;
      const s = Math.max(0, d.firstBeat + Math.floor((p - d.firstBeat) / len) * len), e = s + len;
      d._roll = { p0: p, t0: now, prev: d.loop };
      d.offset = p; d.start = now; d.loop = { s, e, beats: frac, roll: true };
      if (d.src) { d.src.loopStart = s; d.src.loopEnd = e; d.src.loop = true; }
      try { DJ.renderDeck(id); } catch (er) { }
    },
    rollOff(id) {
      const d = DJ.decks && DJ.decks[id]; if (!d || !d._roll) return;
      const r = d._roll; d._roll = null;
      let target = r.p0 + (ctx.currentTime - r.t0) * d.rate; // slip: continue where the track would have been
      d.loop = r.prev || null;
      if (d.loop) { const L = d.loop.e - d.loop.s; if (target > d.loop.e) target = d.loop.s + ((target - d.loop.s) % L); if (d.src) { d.src.loopStart = d.loop.s; d.src.loopEnd = d.loop.e; d.src.loop = true; } }
      else if (d.src) d.src.loop = false;
      if (d.buf && target >= d.buf.duration - 0.06) { DJ.pause(id); d.offset = 0; DJ.renderDeck(id); return; }
      DJ.seek(id, target);
    },
    brake(id) {
      const d = this.deck(id); if (!d || this.busy[id + 'stop']) return; this.busy[id + 'stop'] = 1;
      const T0 = 1.1, now = ctx.currentTime, r = d.rate, p0 = DJ.pos(d), src = d.src, trim0 = d.trim.gain.value;
      const pr = src.playbackRate; pr.cancelScheduledValues(now); pr.setValueAtTime(r, now); pr.linearRampToValueAtTime(0.001, now + T0);
      d.trim.gain.cancelScheduledValues(now); d.trim.gain.setTargetAtTime(0, now + T0 - 0.15, 0.04);
      setTimeout(() => {
        this.busy[id + 'stop'] = 0; if (d.src !== src) return;
        DJ.pause(id);
        let off = p0 + r * T0 / 2; if (d.loop && off > d.loop.e) off = d.loop.s + ((off - d.loop.s) % (d.loop.e - d.loop.s));
        d.offset = clamp(off, 0, d.buf.duration - 0.05);
        const n2 = ctx.currentTime; d.trim.gain.cancelScheduledValues(n2); d.trim.gain.setTargetAtTime(trim0, n2 + 0.02, 0.01);
        DJ.renderDeck(id);
      }, T0 * 1000 + 30);
    },
  };
  /* ---------- Master presets (values of P.master, so export renders them exactly like playback) ---------- */
  const MASTER_PRESETS = {
    clean: { low: 0, mid: 0, high: 0, comp: -18, ratio: 3, gain: 1, rev: 0.18, revType: 'hall' },
    warm: { low: 2.5, mid: -1, high: -1.5, comp: -20, ratio: 2.5, gain: 1.05, rev: 0.2, revType: 'studio' },
    club: { low: 3.5, mid: -0.5, high: 2.5, comp: -26, ratio: 5, gain: 1.35, rev: 0.12, revType: 'room' },
    podcast: { low: -4, mid: 2.5, high: 1.5, comp: -28, ratio: 4, gain: 1.15, rev: 0.04, revType: 'room' },
    lofi: { low: 1.5, mid: -2, high: -7, comp: -22, ratio: 3, gain: 1, rev: 0.25, revType: 'plate' },
  };
  function applyMasterPreset(name) {
    const pr = MASTER_PRESETS[name]; if (!pr || typeof P === 'undefined' || !P) return false;
    try { snapshot(); } catch (e) { }
    Object.assign(P.master, pr);
    const M = typeof MIX !== 'undefined' ? MIX : null;
    if (M && M.c) { // ramp everything on the running graph (no clicks)
      const now = M.c.currentTime, s = (prm, v) => { prm.cancelScheduledValues(now); prm.setTargetAtTime(v, now, 0.05); };
      s(M.low.gain, pr.low); s(M.mid.gain, pr.mid); s(M.high.gain, pr.high); s(M.comp.threshold, pr.comp); s(M.comp.ratio, pr.ratio);
      s(M.makeup.gain, pr.gain); s(M.revRet.gain, 0.5 + pr.rev * 2);
      try { if (M.rev && M.rev.buffer !== undefined && typeof makeIR === 'function') M.rev.buffer = makeIR(M.c, pr.revType); } catch (e) { }
    }
    try { save(); } catch (e) { }
    try { if (typeof renderMixer === 'function' && document.querySelector('#mixer')) renderMixer(); } catch (e) { }
    markPreset(name);
    try { toast(tr('mpApplied') + ': ' + tr('mp_' + name)); } catch (e) { }
    return true;
  }
  function markPreset(name) { document.querySelectorAll('#masterPresets [data-mp]').forEach(b => b.classList.toggle('on', b.dataset.mp === name)); }
  window.MASTER_PRESETS = MASTER_PRESETS; window.applyMasterPreset = applyMasterPreset; window.DJ_PADS = PADS;

  /* ---------- UI (built after boot; uses existing classes; labels follow applyLang via data-i) ---------- */
  function el(tag, cls, attrs = {}) { const e = document.createElement(tag); if (cls) e.className = cls; for (const k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function label(e, key) { e.dataset.i = key; e.textContent = tr(key); return e; }
  function buildPads() {
    const host = document.querySelector('#djMixer'); if (!host || document.querySelector('#djPads')) return;
    const box = el('div', 'djpads', { id: 'djPads' });
    const h = label(el('small'), 'padsTitle'); h.dataset.tt = 'padHint'; h.title = tr('padHint'); box.appendChild(h);
    for (const id of ['A', 'B']) {
      const row = el('div', 'chips', { dir: 'ltr' }); row.appendChild(Object.assign(el('span', 'mini'), { textContent: id }));
      for (const [k, key] of [['echo', 'padEcho'], ['sweep', 'padSweep'], ['r1', 'padRoll4'], ['r0.5', 'padRoll8'], ['r0.25', 'padRoll16'], ['brake', 'padBrake']]) {
        const b = label(el('button', 'btn sm ' + (id === 'A' ? 'a' : 'b'), { type: 'button', 'data-pad': k, 'data-deck': id }), key);
        row.appendChild(b);
      }
      box.appendChild(row);
    }
    host.appendChild(box);
    box.addEventListener('click', e => { const b = e.target.closest('[data-pad]'); if (!b) return; const k = b.dataset.pad, id = b.dataset.deck; if (k === 'echo') PADS.echoOut(id); if (k === 'sweep') PADS.sweep(id); if (k === 'brake') PADS.brake(id); });
    box.addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-pad^="r"]'); if (!b) return; const id = b.dataset.deck;
      try { b.setPointerCapture(e.pointerId); } catch (er) { }
      PADS.rollOn(id, +b.dataset.pad.slice(1)); b.classList.add('on');
      const up = () => { b.classList.remove('on'); PADS.rollOff(id); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); b.removeEventListener('lostpointercapture', up); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    });
  }
  function buildPresets() {
    const pane = document.querySelector('#pane-mixer'); if (!pane || document.querySelector('#masterPresets')) return;
    const row = el('div', 'chips', { id: 'masterPresets' }); row.appendChild(label(el('small'), 'mpTitle'));
    for (const k in MASTER_PRESETS) row.appendChild(label(el('button', 'chip', { type: 'button', 'data-mp': k }), 'mp_' + k));
    row.addEventListener('click', e => { const b = e.target.closest('[data-mp]'); if (b) applyMasterPreset(b.dataset.mp); });
    pane.insertBefore(row, pane.firstChild);
  }
  function buildUI() { try { buildPads(); } catch (e) { console.warn('engine_plus pads', e); } try { buildPresets(); } catch (e) { console.warn('engine_plus presets', e); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildUI); else buildUI();
})();
