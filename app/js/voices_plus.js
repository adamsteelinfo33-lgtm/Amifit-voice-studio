/* Amifit voice Studio v4.4 — voices_plus: auto-harmonizer, vocoder, new voice FX (offline, loudness-matched),
   auto voice creation 2.0 and lip-sync controls. Original synthesized voices only: nothing here imitates,
   clones or names a real singer. All processing is on-device (OfflineAudioContext or plain JS on buffers). */
'use strict';
/* Read by processVoice() in voices.js: id -> async (AudioBuffer) => AudioBuffer (level is matched there) */
const VOICE_FX_EXT = {};
const VPLUS = {};
(function () {
  const tr = k => (typeof t === 'function' ? t(k) : k);
  const q = s => { try { return document.querySelector(s); } catch (e) { return null; } };
  const note = (m, k = '') => { try { toast(m, k); } catch (e) { } };
  const pause = () => new Promise(r => setTimeout(r, 0));

  /* ---------- strings (fa / en / de) ---------- */
  const STR = {
    fa: {
      vpHarmTitle: 'هارمونی خودکار', vpHarmSub: 'از فایل رک افکت یا یک فایل تازه، ۲ تا ۴ صدای هارمونی در گام پروژه می‌سازد (با پخش استریو و کمی حالت طبیعی).',
      vpKey: 'گام', vpVoicesN: 'تعداد صدا', vpSpread: 'پهنای استریو', vpHuman: 'طبیعی‌سازی', vpLead: 'صدای اصلی هم باشد', vpMakeHarm: 'ساخت هارمونی',
      vpHarmDone: 'هارمونی ساخته شد', vpWorking: 'در حال پردازش…', vpSrcRack: 'منبع: فایل رک افکت', vpSrcOwn: 'منبع', vpNeedSrc: 'اول یک فایل صوتی انتخاب کنید (این‌جا یا در رک افکت)',
      vpCreateTitle: 'ساخت خودکار صدا ۲', vpCreateSub: 'یک صدای مجازی تازه و اصیل بسازید، تصادفی یا از روی توصیف (فارسی یا انگلیسی). صدای افراد واقعی تقلید نمی‌شود.',
      vpDescPh: 'مثلاً: صدای بم و گرم برای راوی / deep warm narrator', vpRandom: 'صدای تصادفی تازه', vpFromDesc: 'صدا از روی توصیف', vpNeedDesc: 'یک توصیف کوتاه بنویسید',
      vpNoImitate: 'تقلید یا شبیه‌سازی صدای افراد واقعی ممکن نیست؛ فقط ویژگی‌ها (بم، گرم، سریع…) به کار رفت.', vpNoTrait: 'ویژگی آشنایی پیدا نشد؛ یک صدای متعادل ساخته شد.',
      vpFxNote: 'افکت‌ها روی فایل صوتی و خواننده مجازی کامل اعمال می‌شوند. صدای «خواندن متن» مرورگر قابل ضبط نیست؛ برای آن فقط زیر و بمی و سرعت عوض می‌شود.',
      fx_vocoder: 'وکودر (آکورد گام)', fx_spacestation: 'ایستگاه فضایی', fx_cathedral: 'کلیسای بزرگ', fx_pitchsnap: 'چسبیدن نت به گام', fx_chip8: 'بازی ۸ بیتی', fx_ghost: 'شبح (ریورب معکوس)', fx_harmony: 'هارمونی خودکار',
      vpTr_deep: 'بم', vpTr_warm: 'گرم', vpTr_bright: 'روشن', vpTr_child: 'کودکانه', vpTr_old: 'مسن', vpTr_fast: 'سریع', vpTr_slow: 'آرام', vpTr_soft: 'نرم', vpTr_narrator: 'راوی', vpTr_strong: 'پرقدرت',
      vpLipAuto: 'یافتن خودکار دهان', vpLipTrack: 'دنبال کردن چهره در ویدیو', vpLipManual: 'برای جای دقیق، روی دهان بزنید یا آن را بکشید.',
      vpPuppet: 'عروسکی (فک متحرک)', vpNeon: 'نئون', vpLipSpeechRec: 'صدای «خواندن متن» مرورگر در ویدیو ضبط نمی‌شود؛ برای ویدیو با صدا، فایل صوتی یا میکس را انتخاب کنید.',
      lipAutoFace: 'دهان با تشخیص چهره پیدا شد', lipAutoSkin: 'دهان تقریبی پیدا شد؛ اگر لازم است جابه‌جا کنید', lipAutoNone: 'چهره‌ای پیدا نشد؛ روی دهان بزنید',
      vpMethod: 'جای دهان', vpMethodFace: 'تشخیص چهره مرورگر', vpMethodSkin: 'تخمین از رنگ پوست', vpMethodManual: 'دستی', vpMethodNone: 'هنوز تعیین نشده',
    },
    en: {
      vpHarmTitle: 'Auto-harmonizer', vpHarmSub: 'Builds 2–4 harmony voices in the project key from the FX rack file or a new file, with stereo spread and a little humanizing.',
      vpKey: 'Key', vpVoicesN: 'Voices', vpSpread: 'Stereo spread', vpHuman: 'Humanize', vpLead: 'Keep lead voice', vpMakeHarm: 'Make harmony',
      vpHarmDone: 'Harmony ready', vpWorking: 'Processing…', vpSrcRack: 'Source: FX rack file', vpSrcOwn: 'Source', vpNeedSrc: 'Choose an audio file first (here or in the FX rack)',
      vpCreateTitle: 'Auto voice creation 2.0', vpCreateSub: 'Create a new original virtual voice, at random or from a description (English or Persian). Real people\'s voices are never imitated.',
      vpDescPh: 'e.g. deep warm narrator / صدای بم و گرم', vpRandom: 'Random new voice', vpFromDesc: 'Voice from description', vpNeedDesc: 'Write a short description',
      vpNoImitate: 'Imitating or cloning a real person\'s voice is not possible; only the traits (deep, warm, fast…) were used.', vpNoTrait: 'No known trait found; made a balanced voice.',
      vpFxNote: 'Effects fully apply to audio files and the virtual singer. Browser "read text" speech cannot be captured, so for it only pitch and speed change.',
      fx_vocoder: 'Vocoder (key chord)', fx_spacestation: 'Space station', fx_cathedral: 'Cathedral', fx_pitchsnap: 'Pitch snap to scale', fx_chip8: '8-bit game', fx_ghost: 'Ghost (reverse reverb)', fx_harmony: 'Auto harmony',
      vpTr_deep: 'Deep', vpTr_warm: 'Warm', vpTr_bright: 'Bright', vpTr_child: 'Childlike', vpTr_old: 'Elder', vpTr_fast: 'Fast', vpTr_slow: 'Calm', vpTr_soft: 'Soft', vpTr_narrator: 'Narrator', vpTr_strong: 'Powerful',
      vpLipAuto: 'Find mouth automatically', vpLipTrack: 'Track face in video', vpLipManual: 'For an exact spot, tap or drag on the mouth.',
      vpPuppet: 'Puppet (moving jaw)', vpNeon: 'Neon', vpLipSpeechRec: 'Browser "read text" speech is not recorded into the video; pick a voice file or the mix for a video with sound.',
      lipAutoFace: 'Mouth found with face detection', lipAutoSkin: 'Mouth found approximately; drag it if needed', lipAutoNone: 'No face found; tap on the mouth',
      vpMethod: 'Mouth position', vpMethodFace: 'browser face detection', vpMethodSkin: 'skin-tone estimate', vpMethodManual: 'manual', vpMethodNone: 'not set yet',
    },
    de: {
      vpHarmTitle: 'Auto-Harmonizer', vpHarmSub: 'Erzeugt 2–4 Harmoniestimmen in der Projekttonart aus der FX-Rack-Datei oder einer neuen Datei, mit Stereobreite und etwas Humanisierung.',
      vpKey: 'Tonart', vpVoicesN: 'Stimmen', vpSpread: 'Stereobreite', vpHuman: 'Humanisieren', vpLead: 'Hauptstimme behalten', vpMakeHarm: 'Harmonie erzeugen',
      vpHarmDone: 'Harmonie fertig', vpWorking: 'Wird verarbeitet…', vpSrcRack: 'Quelle: FX-Rack-Datei', vpSrcOwn: 'Quelle', vpNeedSrc: 'Wähle zuerst eine Audiodatei (hier oder im FX-Rack)',
      vpCreateTitle: 'Automatische Stimmerstellung 2.0', vpCreateSub: 'Erstelle eine neue, eigene virtuelle Stimme – zufällig oder aus einer Beschreibung (Englisch oder Persisch). Stimmen echter Menschen werden nie nachgeahmt.',
      vpDescPh: 'z. B. deep warm narrator / صدای بم و گرم', vpRandom: 'Zufällige neue Stimme', vpFromDesc: 'Stimme aus Beschreibung', vpNeedDesc: 'Schreibe eine kurze Beschreibung',
      vpNoImitate: 'Die Stimme einer echten Person nachzuahmen oder zu klonen ist nicht möglich; nur die Eigenschaften (tief, warm, schnell…) wurden verwendet.', vpNoTrait: 'Keine bekannte Eigenschaft gefunden; eine ausgewogene Stimme wurde erstellt.',
      vpFxNote: 'Effekte wirken vollständig auf Audiodateien und den virtuellen Sänger. Die Browser-Sprachausgabe lässt sich nicht aufnehmen; dort ändern sich nur Tonhöhe und Tempo.',
      fx_vocoder: 'Vocoder (Tonart-Akkord)', fx_spacestation: 'Raumstation', fx_cathedral: 'Kathedrale', fx_pitchsnap: 'Tonhöhe auf Skala', fx_chip8: '8-Bit-Spiel', fx_ghost: 'Geist (Reverse-Hall)', fx_harmony: 'Auto-Harmonie',
      vpTr_deep: 'Tief', vpTr_warm: 'Warm', vpTr_bright: 'Hell', vpTr_child: 'Kindlich', vpTr_old: 'Älter', vpTr_fast: 'Schnell', vpTr_slow: 'Ruhig', vpTr_soft: 'Sanft', vpTr_narrator: 'Erzähler', vpTr_strong: 'Kraftvoll',
      vpLipAuto: 'Mund automatisch finden', vpLipTrack: 'Gesicht im Video verfolgen', vpLipManual: 'Für eine genaue Stelle auf den Mund tippen oder ziehen.',
      vpPuppet: 'Puppe (bewegter Kiefer)', vpNeon: 'Neon', vpLipSpeechRec: 'Die Browser-Sprachausgabe wird nicht ins Video aufgenommen; wähle für ein Video mit Ton eine Audiodatei oder den Mix.',
      lipAutoFace: 'Mund per Gesichtserkennung gefunden', lipAutoSkin: 'Mund ungefähr gefunden; bei Bedarf verschieben', lipAutoNone: 'Kein Gesicht gefunden; tippe auf den Mund',
      vpMethod: 'Mundposition', vpMethodFace: 'Browser-Gesichtserkennung', vpMethodSkin: 'Hautton-Schätzung', vpMethodManual: 'manuell', vpMethodNone: 'noch nicht gesetzt',
    },
  };
  try { if ((typeof T !== 'undefined')) for (const l in STR) if (T[l]) Object.assign(T[l], STR[l]); } catch (e) { }

  /* ---------- buffer helpers ---------- */
  const mkBuf = (ch, len, sr) => { try { return new AudioBuffer({ numberOfChannels: ch, length: Math.max(1, len), sampleRate: sr }); } catch (e) { return new OfflineAudioContext(1, 1, sr).createBuffer(ch, Math.max(1, len), sr); } };
  function mono(buf) { const n = buf.length, m = new Float32Array(n), C = buf.numberOfChannels; for (let c = 0; c < C; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) m[i] += d[i] / C; } return m; }
  function reverseBuf(b) { const r = mkBuf(b.numberOfChannels, b.length, b.sampleRate); for (let c = 0; c < b.numberOfChannels; c++) { const s = b.getChannelData(c), d = r.getChannelData(c), n = s.length; for (let i = 0; i < n; i++) d[i] = s[n - 1 - i]; } return r; }
  const level = typeof matchLevel === 'function' ? matchLevel : (a, b) => b;

  /* ---------- project key / scale ---------- */
  function keyInfo() {
    const root = ((typeof P !== 'undefined') && P && Number.isFinite(+P.root)) ? +P.root : 0;
    const scale = ((typeof P !== 'undefined') && P && (typeof SCALES !== 'undefined') && SCALES[P.scale]) ? P.scale : 'minor';
    const cents = ((typeof SCALES !== 'undefined') && SCALES[scale] ? SCALES[scale].c : [0, 200, 300, 500, 700, 800, 1000]).map(c => c / 100);
    return { root, scale, cents };
  }
  function keyLabel() {
    const k = keyInfo(); let nm = String(k.root); try { nm = NOTE_NAMES[k.root]; } catch (e) { }
    let sc = k.scale; try { const S = SCALES[k.scale]; sc = (typeof LANG !== 'undefined' && LANG === 'fa') ? S.fa : (S.en || k.scale); } catch (e) { }
    return nm + ' ' + sc;
  }
  /* midi (float) -> scale degree index (deg = octave * n + i, relative to the root at octave -1) */
  function toDegree(m, k) {
    const n = k.cents.length, rel = m - k.root, oct = Math.floor(rel / 12), pc = rel - oct * 12;
    let best = 0, bd = 1e9; for (let i = 0; i <= n; i++) { const c = i < n ? k.cents[i] : 12, d = Math.abs(pc - c); if (d < bd) { bd = d; best = i; } }
    return best === n ? (oct + 1) * n : oct * n + best;
  }
  function degMidi(deg, k) { const n = k.cents.length, o = Math.floor(deg / n), i = ((deg % n) + n) % n; return k.root + 12 * o + k.cents[i]; }

  /* ---------- pitch detection (YIN-style, on a decimated mono copy; one value every 10 ms) ---------- */
  async function detectPitch(x, sr) {
    const D = Math.max(1, Math.round(sr / 11025)), srd = sr / D, nd = Math.floor(x.length / D), y = new Float32Array(nd);
    for (let i = 0; i < nd; i++) { let s = 0; for (let k = 0; k < D; k++) s += x[i * D + k]; y[i] = s / D; }
    let ge = 0; for (let i = 0; i < nd; i++) ge += y[i] * y[i]; const gRms = Math.sqrt(ge / Math.max(1, nd));
    const hop = Math.round(srd * 0.01), W = Math.round(srd * 0.03), minL = Math.floor(srd / 1000), maxL = Math.ceil(srd / 70);
    const frames = Math.ceil(nd / hop), f0 = new Float32Array(frames), dd = new Float32Array(maxL + 2);
    for (let f = 0; f < frames; f++) {
      const s0 = f * hop - (W >> 1); if (s0 < 0 || s0 + W + maxL + 1 >= nd) continue;
      let e = 0; for (let j = 0; j < W; j++) e += y[s0 + j] * y[s0 + j];
      if (Math.sqrt(e / W) < Math.max(0.004, gRms * 0.2)) continue;
      let run = 0; dd[0] = 1; let tau = -1;
      for (let L = 1; L <= maxL; L++) {
        let d = 0; for (let j = 0; j < W; j++) { const v = y[s0 + j] - y[s0 + j + L]; d += v * v; }
        run += d; dd[L] = run > 0 ? d * L / run : 1;
        if (tau < 0 && L > minL + 1 && dd[L - 1] < 0.18 && dd[L - 1] <= dd[L] && dd[L - 1] <= dd[L - 2]) { tau = L - 1; break; }
      }
      if (tau < 0) { let b = 1e9; for (let L = minL; L <= maxL; L++) if (dd[L] < b) { b = dd[L]; tau = L; } if (b > 0.3) continue; }
      const a = dd[tau - 1] ?? dd[tau], b = dd[tau], c = dd[tau + 1] ?? dd[tau], den = a - 2 * b + c;
      const tt = tau + (Math.abs(den) > 1e-9 ? 0.5 * (a - c) / den : 0);
      f0[f] = srd / tt;
      if (f % 400 === 399) await pause();
    }
    // median-of-5 to remove octave blips
    const out = new Float32Array(frames);
    for (let f = 0; f < frames; f++) { const w = []; for (let k = -2; k <= 2; k++) { const v = f0[f + k]; if (v > 0) w.push(v); } out[f] = f0[f] > 0 && w.length >= 3 ? w.sort((p, r) => p - r)[w.length >> 1] : f0[f]; }
    return { f0: out, hopSec: 0.01 };
  }
  const ftom = f => 69 + 12 * Math.log2(f / 440);

  /* ---------- granular pitch shifter, time-preserving; ratio can change per grain ---------- */
  async function shiftVar(x, sr, ratioAt) {
    const n = x.length, N = 2 * Math.round(sr * 0.02), hop = N >> 2, out = new Float32Array(n), ws = new Float32Array(n), w = new Float32Array(N);
    for (let k = 0; k < N; k++) w[k] = 0.5 - 0.5 * Math.cos(2 * Math.PI * k / N);
    let g = 0;
    for (let p = -(N >> 1); p < n; p += hop) {
      const c = p + (N >> 1), r = ratioAt(Math.max(0, Math.min(n - 1, c)));
      for (let k = 0; k < N; k++) {
        const idx = p + k; if (idx < 0 || idx >= n) continue;
        const src = c + (k - (N >> 1)) * r, i0 = Math.floor(src); if (i0 < 0 || i0 + 1 >= n) continue;
        const fr = src - i0; out[idx] += (x[i0] + (x[i0 + 1] - x[i0]) * fr) * w[k]; ws[idx] += w[k];
      }
      if (++g % 3000 === 0) await pause();
    }
    for (let i = 0; i < n; i++) out[i] = ws[i] > 0.05 ? out[i] / ws[i] : out[i];
    return out;
  }
  /* per-frame target ratios -> sample-indexed ratio function with one-pole smoothing (retune speed) */
  function ratioCurve(f0, hopSec, sr, targetOf, fallback, speed, drift) {
    const R = new Float32Array(f0.length); let last = fallback, cur = fallback;
    for (let f = 0; f < f0.length; f++) {
      if (f0[f] > 0) { const m = ftom(f0[f]), tm = targetOf(m); last = Math.pow(2, (tm - m) / 12); }
      cur += (last - cur) * speed; R[f] = cur * (drift ? drift(f) : 1);
    }
    return i => { const f = Math.min(R.length - 1, Math.floor(i / (hopSec * sr))); return R.length ? R[Math.max(0, f)] : fallback; };
  }

  /* ---------- pitch snap to scale (original auto-tune-style effect) ---------- */
  async function pitchSnap(buf) {
    const sr = buf.sampleRate, k = keyInfo(), x = mono(buf), pd = await detectPitch(x, sr);
    const ratio = ratioCurve(pd.f0, pd.hopSec, sr, m => degMidi(toDegree(m, k), k), 1, 0.55);
    const y = await shiftVar(x, sr, ratio), out = mkBuf(2, y.length, sr);
    out.getChannelData(0).set(y); out.getChannelData(1).set(y); return out;
  }

  /* ---------- auto-harmonizer ---------- */
  const H_STEPS = [2, 4, -3, 7], H_FALL = [4, 7, -5, 12], H_PAN = [-1, 1, -0.5, 0.5];
  async function harmonize(buf, opt = {}) {
    const voices = Math.max(1, Math.min(4, opt.voices || 2)), spread = opt.spread ?? 0.7, human = opt.human ?? 0.3, lead = opt.lead !== false;
    const sr = buf.sampleRate, k = keyInfo(), x = mono(buf), pd = await detectPitch(x, sr), r0 = rng(buf.length + voices * 31);
    const maxDel = Math.round(sr * 0.035), n = x.length + maxDel, L = new Float32Array(n), Rr = new Float32Array(n);
    if (lead) for (let i = 0; i < x.length; i++) { L[i] += x[i] * 0.8; Rr[i] += x[i] * 0.8; }
    const gain = (lead ? 0.62 : 0.85) / Math.sqrt(voices);
    for (let v = 0; v < voices; v++) {
      const step = H_STEPS[v]; let ph = r0() * 6.28;
      const rate = 0.05 + r0() * 0.1, cents = human * 14 * (0.6 + r0() * 0.4);
      const drift = f => Math.pow(2, Math.sin(ph + f * rate * 0.0628) * cents / 1200);
      const ratio = ratioCurve(pd.f0, pd.hopSec, sr, m => degMidi(toDegree(m, k) + step, k), Math.pow(2, H_FALL[v] / 12), 0.35, human > 0 ? drift : null);
      const y = await shiftVar(x, sr, ratio);
      const del = Math.round(human * maxDel * (0.3 + r0() * 0.7)), pan = Math.max(-1, Math.min(1, H_PAN[v] * spread));
      const gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
      for (let i = 0; i < y.length; i++) { L[i + del] += y[i] * gl; Rr[i + del] += y[i] * gr; }
      await pause();
    }
    const out = mkBuf(2, n, sr); out.getChannelData(0).set(L); out.getChannelData(1).set(Rr); return out;
  }

  /* ---------- vocoder: carrier chord in project key, band-pass bank + envelope followers (all in OfflineAudioContext) ---------- */
  async function vocoder(buf) {
    const sr = buf.sampleRate, oc = new OfflineAudioContext(2, Math.ceil((buf.duration + 0.4) * sr), sr), k = keyInfo();
    const s = oc.createBufferSource(); s.buffer = buf; const mod = G(oc, 1); s.connect(mod);
    const car = G(oc, 1), out = G(oc, 1); out.connect(oc.destination);
    [0, 2, 4, 7].forEach((d, i) => { const o = O(oc, 'sawtooth', mtof(degMidi(d, k) + 48)); o.detune.value = i % 2 ? 5 : -5; chain(o, G(oc, 0.22), car); o.start(); });
    const nz = N(oc); chain(nz, F(oc, 'highpass', 5000), G(oc, 0.08), car); nz.start();
    const abs = new Float32Array(1025); for (let i = 0; i < 1025; i++) abs[i] = Math.abs(i / 512 - 1);
    const B = 18, lo = 110, hi = 8000;
    for (let b = 0; b < B; b++) {
      const f = lo * Math.pow(hi / lo, b / (B - 1)), Q = 7;
      const ws = oc.createWaveShaper(); ws.curve = abs;
      const env = F(oc, 'lowpass', 28, 0.5), amt = G(oc, 5), vca = G(oc, 0), pn = oc.createStereoPanner(); pn.pan.value = (b % 2 ? 0.3 : -0.3);
      chain(mod, F(oc, 'bandpass', f, Q), F(oc, 'bandpass', f, Q), ws, env, amt); amt.connect(vca.gain);
      chain(car, F(oc, 'bandpass', f, Q), F(oc, 'bandpass', f, Q), vca, pn, out);
    }
    s.start(0.01);
    return oc.startRendering();
  }

  /* ---------- space station: metallic tube comb + band-limited "comms" + big hall ---------- */
  async function spaceStation(buf) {
    const sr = buf.sampleRate, oc = new OfflineAudioContext(2, Math.ceil((buf.duration + 3.2) * sr), sr);
    const s = oc.createBufferSource(); s.buffer = buf; const out = G(oc, 1); out.connect(oc.destination);
    const v = chain(s, F(oc, 'highpass', 260, 0.9), F(oc, 'lowpass', 4800, 0.9), F(oc, 'peaking', 1800, 1.2, 5));
    const d = oc.createDelay(0.05), fb = G(oc, 0.55); d.delayTime.value = 0.007; const l = O(oc, 'sine', 0.23), lg = G(oc, 0.0025); chain(l, lg); lg.connect(d.delayTime); l.start();
    v.connect(d); chain(d, fb, d); chain(d, G(oc, 0.55), out); chain(v, G(oc, 0.7), out);
    const cv = oc.createConvolver(); cv.buffer = makeIR(oc, 'hall'); const pre = oc.createDelay(0.2); pre.delayTime.value = 0.08; chain(v, pre, cv, F(oc, 'highpass', 300), G(oc, 0.5), out);
    s.start(0.01); return oc.startRendering();
  }
  /* ---------- cathedral: long stone reverb with pre-delay ---------- */
  async function cathedral(buf) {
    const sr = buf.sampleRate, oc = new OfflineAudioContext(2, Math.ceil((buf.duration + 6) * sr), sr);
    const s = oc.createBufferSource(); s.buffer = buf; const out = G(oc, 1); out.connect(oc.destination);
    chain(s, G(oc, 0.55), out);
    const cv = oc.createConvolver(); cv.buffer = makeIR(oc, 'cathedral'); const pre = oc.createDelay(0.2); pre.delayTime.value = 0.035;
    chain(s, F(oc, 'highpass', 220), pre, cv, F(oc, 'lowpass', 7000), G(oc, 0.85), out);
    s.start(0.01); return oc.startRendering();
  }
  /* ---------- 8-bit game: sample-rate reduction + 4-bit quantizing, then band-limit offline ---------- */
  async function chip8(buf) {
    const sr = buf.sampleRate, x = mono(buf), hold = Math.max(1, Math.round(sr / 7000)), lv = 8;
    let pk = 0; for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i])); const nrm = pk > 1e-6 ? 1 / pk : 1;
    const b = mkBuf(1, x.length, sr), y = b.getChannelData(0); let hv = 0;
    for (let i = 0; i < x.length; i++) { if (i % hold === 0) { const v = x[i] * nrm, sh = Math.sign(v) * Math.pow(Math.abs(v), 0.7); hv = Math.round(sh * lv) / lv; } y[i] = hv; }
    const oc = new OfflineAudioContext(2, x.length + Math.round(sr * 0.05), sr), s = oc.createBufferSource(); s.buffer = b;
    chain(s, F(oc, 'highpass', 140), F(oc, 'lowpass', 6500, 0.6), oc.destination); s.start(0); return oc.startRendering();
  }
  /* ---------- ghost: reverse reverb swell into each phrase ---------- */
  async function ghost(buf) {
    const sr = buf.sampleRate, ir = makeIR(new OfflineAudioContext(1, 1, sr), 'hall'), irLen = ir.length;
    const oc1 = new OfflineAudioContext(2, buf.length + irLen, sr), s1 = oc1.createBufferSource(); s1.buffer = reverseBuf(buf);
    const cv = oc1.createConvolver(); cv.buffer = makeIR(oc1, 'hall'); chain(s1, cv, oc1.destination); s1.start(0);
    const wet = reverseBuf(await oc1.startRendering()), off = (wet.length - buf.length) / sr;
    const oc2 = new OfflineAudioContext(2, wet.length + Math.round(sr * 0.6), sr), out = G(oc2, 1); out.connect(oc2.destination);
    const w = oc2.createBufferSource(); w.buffer = wet; chain(w, F(oc2, 'highpass', 320), F(oc2, 'lowpass', 6000), G(oc2, 0.9), out); w.start(0);
    const d = oc2.createBufferSource(); d.buffer = buf; const dd = oc2.createDelay(0.1); dd.delayTime.value = 0.018; const dg = G(oc2, 0.7);
    chain(d, F(oc2, 'lowpass', 9000), dg, out); chain(dg, dd, G(oc2, 0.25), out); d.start(off);
    return oc2.startRendering();
  }

  /* ---------- register FX: VOICE_FX (menus), FX_SPEECH (browser speech fallback), VOICE_FX_EXT (offline render) ---------- */
  const NEW_FX = { vocoder: [vocoder, [0.3, 0.95]], spacestation: [spaceStation, [0.8, 0.95]], cathedral: [cathedral, [0.9, 0.85]], pitchsnap: [pitchSnap, [1, 1]], chip8: [chip8, [1.6, 1.15]], ghost: [ghost, [0.7, 0.8]], harmony: [b => harmonize(b, { voices: 2 }), [1, 1]] };
  try {
    for (const id in NEW_FX) {
      VOICE_FX_EXT[id] = NEW_FX[id][0];
      if ((typeof VOICE_FX !== 'undefined') && !VOICE_FX.find(v => v[0] === id)) VOICE_FX.push([id, STR.fa['fx_' + id], STR.en['fx_' + id]]);
      if ((typeof FX_SPEECH !== 'undefined') && !FX_SPEECH[id]) FX_SPEECH[id] = NEW_FX[id][1];
    }
  } catch (e) { console.warn('voices_plus fx', e); }

  /* ---------- auto voice creation 2.0 ---------- */
  const fixDigits = s => String(s || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/ي/g, 'ی').replace(/ك/g, 'ک');
  const TRAITS = [
    ['deep', /deep|low|bass|baritone|بم|عمیق|کلفت|tief|dunkel/i, 0.6, 0.94],
    ['warm', /warm|gentle|cozy|kind|گرم|مهربان|دلنشین|herzlich/i, 0.86, 0.95],
    ['bright', /bright|clear|high|light|روشن|زیر|شفاف|hell|klar|hoch/i, 1.35, 1.03],
    ['child', /child|kid|cartoon|tiny|کودک|بچه|کارتون|kindlich/i, 1.75, 1.1],
    ['old', /\bold|elder|wise|grand|پیر|مسن|سالخورده|\balt\b|weise/i, 0.78, 0.82],
    ['fast', /fast|quick|energetic|excited|hype|سریع|تند|پرانرژی|هیجان|schnell|energisch/i, 1, 1.28],
    ['slow', /slow|calm|relax|sleep|آرام|آهسته|کند|خواب|langsam|ruhig/i, 0.97, 0.8],
    ['soft', /soft|intimate|tender|نرم|لطیف|zart|sanft/i, 1.06, 0.9],
    ['narrator', /narrat|story|documentar|announc|radio host|راوی|گوینده|قصه|داستان|مستند|erzähl|sprecher/i, 0.92, 0.93],
    ['strong', /strong|power|epic|bold|قوی|پرقدرت|حماسی|kraft|stark|episch/i, 0.85, 1.02],
  ];
  const FX_WORDS = [
    ['robot', /robot|ربات|roboter/i], ['radio', /\bradio\b|رادیو/i], ['phone', /phone|telephone|تلفن|telefon/i], ['spacestation', /space|astronaut|alien|فضا|weltraum/i],
    ['cathedral', /church|cathedral|کلیسا|مسجد|تالار|kirche|kathedrale/i], ['ghost', /ghost|spook|haunt|horror|روح|شبح|ترسناک|geist|grusel/i], ['chip8', /8.?bit|game|retro|arcade|بازی|بیتی|spiel/i],
    ['echo', /echo|اکو|پژواک/i], ['megaphone', /megaphone|bullhorn|بلندگو/i], ['monster', /monster|هیولا/i], ['pitchsnap', /auto.?tune|tuned|کوک|تیون/i], ['vocoder', /vocoder|وکودر/i],
    ['harmony', /harmon|هارمونی/i], ['whisper', /whisper|نجوا|پچ.?پچ|flüster/i], ['underwater', /underwater|زیر.?آب|unterwasser/i], ['vintage', /vintage|old record|گرامافون|قدیمی/i], ['chorus', /choir|chorus|کُر|کر |chor/i],
  ];
  /* Requests to copy a real person are recognised and declined (only the generic traits are used) */
  const IMITATE = /sound(s|ing)? like|voice of|in the style of|imitat|impersonat|clone|cloning|شبیه|مثل صدای|تقلید|کپی صدا|شبیه.?سازی|klingt wie|stimme von|wie .* klingen|imitier|nachahm|klonen/i;
  const SYL = ['ra', 'na', 'vi', 'so', 'ka', 'li', 'mo', 'da', 're', 'ya', 'ti', 'ze', 'lu', 'ba', 'sa', 'ne', 'ro', 'mi', 'ta', 'vo'];
  function newName(r) { const s = SYL[Math.floor(r() * SYL.length)] + SYL[Math.floor(r() * SYL.length)] + (r() < 0.4 ? SYL[Math.floor(r() * SYL.length)] : ''); return s[0].toUpperCase() + s.slice(1) + '-' + Math.floor(r() * 90 + 10); }
  const fxName = id => { try { return nmFx(id); } catch (e) { return id; } };
  function pickVoiceURI(r) { try { const vs = VOICES.forLang(VOICES.lang); return vs.length ? vs[Math.floor(r() * vs.length)].voiceURI : ''; } catch (e) { return ''; } }
  function build(traits, fx, r) {
    let pitch = 1, rate = 1; traits.forEach(tt => { pitch *= tt[2]; rate *= tt[3]; });
    pitch = +Math.max(0.1, Math.min(2, pitch * (0.96 + r() * 0.08))).toFixed(2); rate = +Math.max(0.5, Math.min(2, rate * (0.97 + r() * 0.06))).toFixed(2);
    const labels = traits.map(tt => tr('vpTr_' + tt[0]));
    return { name: newName(r), desc: (labels.join(' · ') || tr('trWarm')) + ' · ' + fxName(fx), lang: ((typeof VOICES !== 'undefined') ? VOICES.lang : 'fa-IR'), voiceURI: pickVoiceURI(r), pitch, rate, fx,
      formant: { shift: +Math.min(1.4, Math.max(0.7, Math.sqrt(pitch))).toFixed(2), vib: +(3 + r() * 22).toFixed(1), breath: +(traits.some(tt => tt[0] === 'soft') ? 0.25 : r() * 0.2).toFixed(2) }, v2: true };
  }
  VPLUS.randomVoice = function () {
    const r = rng(Date.now() ^ Math.floor(Math.random() * 1e9));
    const pool = TRAITS.slice(), traits = []; const cnt = 1 + Math.floor(r() * 2);
    for (let i = 0; i < cnt; i++) { const t0 = pool.splice(Math.floor(r() * pool.length), 1)[0]; if (t0[0] === 'fast' && traits.some(x => x[0] === 'slow')) continue; if (t0[0] === 'slow' && traits.some(x => x[0] === 'fast')) continue; traits.push(t0); }
    const fxPool = ['none', 'none', 'none', 'echo', 'chorus', 'cathedral', 'spacestation', 'pitchsnap', 'radio', 'ghost', 'chip8', 'vocoder', 'robot'].filter(f => f === 'none' || ((typeof VOICE_FX !== 'undefined') && VOICE_FX.find(v => v[0] === f)));
    const d = build(traits, fxPool[Math.floor(r() * fxPool.length)], r);
    return VOICES.addDesigned(d);
  };
  VPLUS.fromDescription = function (text) {
    const s = fixDigits(text).trim(); if (!s) { note(tr('vpNeedDesc'), 'warn'); return null; }
    if (IMITATE.test(s)) note(tr('vpNoImitate'), 'warn');
    const traits = TRAITS.filter(tt => tt[1].test(s)), fxm = FX_WORDS.find(f => f[1].test(s) && (!(typeof VOICE_FX !== 'undefined') || VOICE_FX.find(v => v[0] === f[0])));
    if (!traits.length && !fxm) note(tr('vpNoTrait'));
    let seed = 7; for (const ch of s) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const d = build(traits, fxm ? fxm[0] : 'none', rng(seed ^ (Date.now() & 0xffff)));
    return VOICES.addDesigned(d);
  };
  VPLUS.harmonize = harmonize; VPLUS.pitchSnap = pitchSnap; VPLUS.detectPitch = detectPitch; VPLUS.keyLabel = keyLabel;

  /* ---------- UI ---------- */
  const H = { src: null, name: '', out: null, node: null };
  function i18nIn(root) { try { root.querySelectorAll('[data-i]').forEach(el => el.textContent = tr(el.dataset.i)); root.querySelectorAll('[data-pl]').forEach(el => el.placeholder = tr(el.dataset.pl)); } catch (e) { } }
  function updKey() { const el = q('#vpKey'); if (el) el.textContent = tr('vpKey') + ': ' + keyLabel(); const s = q('#vpHSrcName'); if (s) s.textContent = H.src ? tr('vpSrcOwn') + ': ' + H.name : ((typeof FXR !== 'undefined') && FXR.src ? tr('vpSrcRack') + (FXR.name ? ' · ' + FXR.name : '') : ''); }
  function buildVoices() {
    const host = q('#v-voices .vmain') || q('#v-voices'); if (!host || q('#vpVoices')) return;
    const wrap = document.createElement('div'); wrap.className = 'vcols'; wrap.id = 'vpVoices';
    wrap.innerHTML = `
      <div class="panel plus-panel" id="vpCreate">
        <div class="ph"><b data-i="vpCreateTitle"></b></div>
        <p class="note small" data-i="vpCreateSub"></p>
        <input id="vpDesc" class="inp" type="text" dir="auto" data-pl="vpDescPh" maxlength="160">
        <div class="row"><button id="vpRand" class="btn ai" data-i="vpRandom"></button><button id="vpDescGo" class="btn ai" data-i="vpFromDesc"></button></div>
      </div>
      <div class="panel plus-panel" id="vpHarm">
        <div class="ph"><b data-i="vpHarmTitle"></b><small id="vpKey"></small></div>
        <p class="note small" data-i="vpHarmSub"></p>
        <label class="drop sm"><input id="vpHFile" type="file" accept="audio/*" hidden><u data-i="chooseFile"></u> <span id="vpHSrcName"></span></label>
        <div class="grid3">
          <label class="lbl"><span data-i="vpVoicesN"></span><select id="vpHVoices" class="inp"><option>2</option><option selected>3</option><option>4</option></select></label>
          <label class="lbl"><span data-i="vpSpread"></span><input id="vpHSpread" type="range" min="0" max="1" step="0.05" value="0.7"></label>
          <label class="lbl"><span data-i="vpHuman"></span><input id="vpHHuman" type="range" min="0" max="1" step="0.05" value="0.35"></label>
        </div>
        <label class="lbl"><span><input id="vpHLead" type="checkbox" checked> <span data-i="vpLead"></span></span></label>
        <div class="row"><button id="vpHMake" class="btn primary" data-i="vpMakeHarm"></button><button id="vpHPlay" class="btn" data-i="listen"></button><button id="vpHTrack" class="btn" data-i="toTrack"></button><button id="vpHSave" class="btn" data-i="saveMp3"></button></div>
      </div>`;
    host.appendChild(wrap); i18nIn(wrap); updKey();
    // honest note under the FX rack: speech synthesis audio cannot be processed
    const rack = q('#fxPreset') && q('#fxPreset').closest('.panel');
    if (rack && !q('#vpFxNote')) { const p = document.createElement('p'); p.id = 'vpFxNote'; p.className = 'note small'; p.dataset.i = 'vpFxNote'; p.textContent = tr('vpFxNote'); rack.appendChild(p); }
    wrap.addEventListener('pointerenter', updKey);
    q('#vpRand').onclick = () => { try { VPLUS.randomVoice(); } catch (e) { console.warn(e); } };
    q('#vpDescGo').onclick = () => { try { VPLUS.fromDescription(q('#vpDesc').value); } catch (e) { console.warn(e); } };
    q('#vpDesc').onkeydown = e => { if (e.key === 'Enter') q('#vpDescGo').click(); };
    q('#vpHFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; ensureCtx(); try { H.src = await ctx.decodeAudioData(await f.arrayBuffer()); H.name = f.name; updKey(); note(tr('fileLoaded')); } catch (er) { note(tr('decodeFail'), 'warn'); } };
    q('#vpHMake').onclick = async () => {
      const src = H.src || ((typeof FXR !== 'undefined') && (FXR.src || FXR.out)); if (!src) return note(tr('vpNeedSrc'), 'warn');
      const b = q('#vpHMake'); b.disabled = true; const lbl = b.textContent; b.textContent = tr('vpWorking'); updKey();
      try { H.out = level(src, await harmonize(src, { voices: +q('#vpHVoices').value, spread: +q('#vpHSpread').value, human: +q('#vpHHuman').value, lead: q('#vpHLead').checked })); note(tr('vpHarmDone') + ' · ' + keyLabel()); play(); }
      catch (e) { console.warn('harmony', e); note(String(e && e.message || e), 'warn'); }
      b.disabled = false; b.textContent = lbl;
    };
    const play = () => { if (!H.out) return; ensureCtx(); try { H.node && H.node.stop(); } catch (e) { } const s = ctx.createBufferSource(); s.buffer = H.out; s.connect(MIX.bus); s.start(); H.node = s; };
    q('#vpHPlay').onclick = play;
    q('#vpHTrack').onclick = () => { if (!H.out) return note(tr('needProcess'), 'warn'); const id = 'user:' + Date.now(); USER_BUFS[id] = H.out; const st = blankSteps(); st[0] = 1; addTrack({ type: 'sample', voice: id, name: ('Harm ' + (H.name || ((typeof FXR !== 'undefined') && FXR.name) || '')).slice(0, 12), steps: st, note: 60 }); };
    q('#vpHSave').onclick = () => { if (!H.out) return note(tr('needProcess'), 'warn'); exportMp3(H.out, 'amy-harmony.mp3'); };
  }
  function buildLip() {
    const side = q('#v-lipsync .lip-side'), sel = q('#lipStyle'); if (!side || q('#vpLip')) return;
    if (sel) [['puppet', 'vpPuppet'], ['neon', 'vpNeon']].forEach(([v, k]) => { if (!sel.querySelector(`option[value="${v}"]`)) { const o = document.createElement('option'); o.value = v; o.dataset.i = k; o.textContent = tr(k); sel.appendChild(o); } });
    const box = document.createElement('div'); box.id = 'vpLip'; box.className = 'plus-panel';
    box.innerHTML = `<div class="row"><button id="vpLipAuto" class="btn ai" data-i="vpLipAuto"></button></div>
      <label class="lbl"><span><input id="vpLipTrack" type="checkbox"> <span data-i="vpLipTrack"></span></span></label>
      <p class="note small"><span data-i="vpMethod"></span>: <b id="vpLipMethod"></b> · <span data-i="vpLipManual"></span></p>`;
    const anchor = q('#lipPlay') && q('#lipPlay').closest('.row');
    if (anchor && anchor.parentNode === side) side.insertBefore(box, anchor); else side.appendChild(box);
    i18nIn(box);
    const L = (typeof LIPSYNC !== 'undefined') ? LIPSYNC : null; if (!L) return;
    const status = () => { const el = q('#vpLipMethod'); if (el) el.textContent = tr(L.manual ? 'vpMethodManual' : L.detMethod === 'face' ? 'vpMethodFace' : L.detMethod === 'skin' ? 'vpMethodSkin' : 'vpMethodNone'); };
    q('#vpLipAuto').onclick = async () => { L.manual = false; await L.autoDetect(); status(); };
    q('#vpLipTrack').onchange = e => { L.track = e.target.checked; if (L.track) L.manual = false; };
    if (typeof L.autoDetect === 'function' && !L.autoDetect.__vp) { const orig = L.autoDetect; L.autoDetect = async function () { const r = await orig.apply(this, arguments); status(); return r; }; L.autoDetect.__vp = true; }
    if (L.cv) L.cv.addEventListener('pointerdown', () => setTimeout(status, 0));
    status();
  }
  function hookLang() {
    try {
      if (typeof refreshLang !== 'function' || refreshLang.__vp) return;
      const orig = refreshLang, wrapped = function () { const r = orig.apply(this, arguments); try { ['#vpVoices', '#vpLip'].forEach(s => { const el = q(s); if (el) i18nIn(el); }); updKey(); const st = q('#lipStyle'); if (st) i18nIn(st); } catch (e) { } return r; };
      wrapped.__vp = true; refreshLang = wrapped;
    } catch (e) { }
  }
  function init() {
    try { buildVoices(); } catch (e) { console.warn('voices_plus ui', e); }
    try { buildLip(); } catch (e) { console.warn('voices_plus lip', e); }
    try { if (typeof fillFxSelects === 'function') fillFxSelects(); } catch (e) { }
    hookLang();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
