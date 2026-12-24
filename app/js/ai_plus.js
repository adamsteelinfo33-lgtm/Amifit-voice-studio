/* Amifit voice Studio v4.4 — Amifit voice AI lab:
   - Hum to melody: mic or audio file → YIN pitch tracking → notes quantized to the project grid and key/scale → new melodic track
   - One-prompt song: Persian/English text → genre, mood, BPM, key, singer (on-device rules; Claude when the page has it)
     → makeSong + arrangement, optional original virtual-singer line with generated original lyrics
   - Style morph: new drums/bass/chords in another genre, keeping key, BPM and melody
   - Sample evolve + daily pack 2.0: 8 seeded variations of a sample (pitch, envelope, filter, reverse, granular slice), offline-rendered
   - Provider hub: on-device, Claude, OpenAI, Gemini, ElevenLabs, music models, Stability with clear status
   Everything runs on the device. Recorded or loaded audio never leaves the device. */
'use strict';
Object.assign(T.fa, {
  labTitle: 'آزمایشگاه Amifit voice AI', labSub: 'همه‌چیز روی همین دستگاه ساخته می‌شود؛ صدای شما جایی فرستاده نمی‌شود.',
  humT: 'زمزمه به ملودی', humSub: 'یک ملودی زمزمه یا سوت بزنید (یا فایل صوتی بدهید)؛ نت‌ها روی شبکه و گام پروژه می‌نشینند و یک ترک ملودی تازه ساخته می‌شود.',
  humRec: 'ضبط با میکروفون', humStop: 'پایان ضبط', humFile: 'یا فایل صوتی', humSnap: 'چسباندن به گام پروژه', humFirst: 'شروع از اولین نت', humInst: 'ساز',
  humWrite: 'نوشتن در پروژه', humPlay: 'پیش‌شنوی نت‌ها', humPrivacy: 'صدای ضبط‌شده فقط روی همین دستگاه پردازش می‌شود و ذخیره یا ارسال نمی‌شود.',
  humNoMic: 'میکروفون در دسترس نیست یا اجازه داده نشد؛ می‌توانید فایل صوتی بدهید.', humListening: 'در حال شنیدن… زمزمه کنید', humNone: 'نتی پیدا نشد؛ واضح‌تر و بلندتر زمزمه کنید.',
  humFound: 'نت پیدا شد', humWritten: 'ترک ملودی ساخته شد', humDropped: 'نت بیرون از طول پترن کنار گذاشته شد', humTrack: 'ملودی زمزمه',
  promptT: 'آهنگ با یک جمله', promptSub: 'بنویسید چه می‌خواهید؛ سبک، حال، سرعت، گام و خواننده از جمله شما خوانده می‌شود.', promptPh: 'مثلاً: شاد، پاپ ایرانی، ۱۱۰ bpm با خواننده',
  promptGo: 'ساختن آهنگ', promptSinger: 'افزودن خط خواننده مجازی با شعر تازه', promptDone: 'آهنگ ساخته شد', promptBy: 'برداشت', promptRules: 'قواعد روی دستگاه', lyricsL: 'شعر (تازه و اختصاصی)',
  pGenre: 'سبک', pMood: 'حال', pSinger: 'خواننده', pNone: '—', pYes: 'بله', singerLine: 'شعر',
  morphT: 'تغییر سبک (مورف)', morphSub: 'درام، بیس و آکوردها در سبک دیگری از نو ساخته می‌شوند؛ گام، تمپو و ملودی همان می‌ماند.', morphTo: 'سبک مقصد', morphGo: 'تغییر سبک',
  morphDone: 'سبک عوض شد', morphKept: 'نگه داشته شد', morphNew: 'تازه ساخته شد', morphNoMel: 'ملودی‌ای نبود؛ یک ملودی تازه اضافه شد',
  evoT: 'تکامل سمپل', evoSub: 'از یک سمپل، ۸ نسخه تازه با تغییر زیر و بمی، پوش، فیلتر، معکوس و برش دانه‌ای ساخته می‌شود. با همان عدد بذر، همان نتیجه دوباره ساخته می‌شود.',
  evoSrc: 'سمپل مبدأ', evoSeed: 'بذر', evoGo: 'ساخت ۸ نسخه', evoAddAll: 'همه به کتابخانه', evoAdded: 'به کتابخانه اضافه شد', evoToTrack: 'ترک', evoRendering: 'در حال ساخت',
  evoName: 'تکامل‌یافته', evoDaily: 'پک امروز · تکامل‌یافته', evoReady: 'نسخه آماده است', op_rev: 'معکوس', op_gran: 'دانه‌ای', op_lp: 'فیلتر پایین‌گذر', op_hp: 'فیلتر بالاگذر', op_bp: 'فیلتر میان‌گذر', op_drive: 'دیستورشن', op_env: 'پوش',
  provNote: 'Amifit voice AI روی دستگاه همیشه کار می‌کند، حتی بدون اینترنت. Claude فقط داخل Claude در دسترس است. OpenAI، Gemini، ElevenLabs، مدل‌های موسیقی و Stability به سرور Amifit voice نیاز دارند که کلیدهای API را نگه می‌دارد.',
  provKeys: 'کلیدهای API هرگز در پروژه، فایل‌های ذخیره‌شده یا مرورگر نگه داشته نمی‌شوند؛ فقط روی سرور.',
  stNeedKey: 'نیاز به سرور Amifit voice و کلید API', stOnlyClaude: 'فقط داخل Claude؛ اینجا موتور روی دستگاه کار می‌کند',
  cap_hum: 'زمزمه به ملودی', cap_morph: 'تغییر سبک', cap_lyrics: 'شعر',
});
Object.assign(T.en, {
  labTitle: 'Amifit voice AI lab', labSub: 'Everything is made on this device; your audio is not sent anywhere.',
  humT: 'Hum to melody', humSub: 'Hum or whistle a tune (or load an audio file); the notes snap to the project grid and key, and a new melody track is created.',
  humRec: 'Record with mic', humStop: 'Stop recording', humFile: 'or an audio file', humSnap: 'Snap to project scale', humFirst: 'Start at first note', humInst: 'Instrument',
  humWrite: 'Write to project', humPlay: 'Preview notes', humPrivacy: 'Recorded audio is processed only on this device and is not saved or sent.',
  humNoMic: 'No microphone, or permission was denied; you can load an audio file instead.', humListening: 'Listening… hum now', humNone: 'No notes found; hum louder and clearer.',
  humFound: 'notes found', humWritten: 'Melody track created', humDropped: 'notes past the pattern length were left out', humTrack: 'Hummed melody',
  promptT: 'One-prompt song', promptSub: 'Write what you want; genre, mood, tempo, key and singer are read from your sentence.', promptPh: 'e.g. happy Persian pop, 110 bpm with a singer',
  promptGo: 'Make the song', promptSinger: 'Add a virtual singer line with new lyrics', promptDone: 'Song created', promptBy: 'Read by', promptRules: 'on-device rules', lyricsL: 'Lyrics (new and original)',
  pGenre: 'Genre', pMood: 'Mood', pSinger: 'Singer', pNone: '—', pYes: 'yes', singerLine: 'lyrics',
  morphT: 'Style morph', morphSub: 'Rebuilds drums, bass and chords in another genre; key, tempo and melody stay the same.', morphTo: 'Target genre', morphGo: 'Morph style',
  morphDone: 'Style changed', morphKept: 'kept', morphNew: 'new', morphNoMel: 'There was no melody; a new one was added',
  evoT: 'Sample evolve', evoSub: 'Makes 8 new versions of one sample by changing pitch, envelope, filter, reverse and granular slices. The same seed makes the same result again.',
  evoSrc: 'Source sample', evoSeed: 'Seed', evoGo: 'Make 8 versions', evoAddAll: 'All to library', evoAdded: 'Added to library', evoToTrack: 'Track', evoRendering: 'Rendering',
  evoName: 'Evolved', evoDaily: "Today's pack · evolved", evoReady: 'versions ready', op_rev: 'reverse', op_gran: 'granular', op_lp: 'low-pass', op_hp: 'high-pass', op_bp: 'band-pass', op_drive: 'drive', op_env: 'envelope',
  provNote: 'The on-device Amifit voice AI always works, even offline. Claude is available only inside Claude. OpenAI, Gemini, ElevenLabs, music models and Stability need the Amifit voice backend, which holds the API keys.',
  provKeys: 'API keys are never kept in the project, saved files or the browser; only on the server.',
  stNeedKey: 'Needs the Amifit voice backend and an API key', stOnlyClaude: 'Only inside Claude; the on-device engine is used here',
  cap_hum: 'hum to melody', cap_morph: 'style morph', cap_lyrics: 'lyrics',
});
if (T.de) Object.assign(T.de, {
  labTitle: 'Amifit voice AI Labor', labSub: 'Alles entsteht auf diesem Gerät; dein Audio wird nirgendwohin gesendet.',
  humT: 'Summen zu Melodie', humSub: 'Summe oder pfeife eine Melodie (oder lade eine Audiodatei); die Noten rasten auf Raster und Tonart des Projekts ein, und eine neue Melodiespur entsteht.',
  humRec: 'Mit Mikrofon aufnehmen', humStop: 'Aufnahme beenden', humFile: 'oder eine Audiodatei', humSnap: 'An Projekt-Tonleiter anpassen', humFirst: 'Bei der ersten Note beginnen', humInst: 'Instrument',
  humWrite: 'Ins Projekt schreiben', humPlay: 'Noten vorhören', humPrivacy: 'Aufgenommenes Audio wird nur auf diesem Gerät verarbeitet und weder gespeichert noch gesendet.',
  humNoMic: 'Kein Mikrofon oder keine Erlaubnis; du kannst stattdessen eine Audiodatei laden.', humListening: 'Hört zu… jetzt summen', humNone: 'Keine Noten gefunden; summe lauter und deutlicher.',
  humFound: 'Noten gefunden', humWritten: 'Melodiespur erstellt', humDropped: 'Noten nach dem Pattern-Ende wurden weggelassen', humTrack: 'Gesummte Melodie',
  promptT: 'Song aus einem Satz', promptSub: 'Schreib, was du willst; Genre, Stimmung, Tempo, Tonart und Gesang werden aus deinem Satz gelesen.', promptPh: 'z. B. fröhlicher persischer Pop, 110 bpm mit Gesang',
  promptGo: 'Song erstellen', promptSinger: 'Virtuelle Gesangslinie mit neuem Text hinzufügen', promptDone: 'Song erstellt', promptBy: 'Gelesen von', promptRules: 'Regeln auf dem Gerät', lyricsL: 'Text (neu und eigen)',
  pGenre: 'Genre', pMood: 'Stimmung', pSinger: 'Gesang', pNone: '—', pYes: 'ja', singerLine: 'Text',
  morphT: 'Stil-Morph', morphSub: 'Baut Drums, Bass und Akkorde in einem anderen Genre neu; Tonart, Tempo und Melodie bleiben gleich.', morphTo: 'Ziel-Genre', morphGo: 'Stil ändern',
  morphDone: 'Stil geändert', morphKept: 'behalten', morphNew: 'neu', morphNoMel: 'Es gab keine Melodie; eine neue wurde hinzugefügt',
  evoT: 'Sample-Evolution', evoSub: 'Erzeugt 8 neue Versionen eines Samples durch Tonhöhe, Hüllkurve, Filter, Umkehrung und Granular-Schnitte. Derselbe Seed ergibt wieder dasselbe Ergebnis.',
  evoSrc: 'Quell-Sample', evoSeed: 'Seed', evoGo: '8 Versionen erzeugen', evoAddAll: 'Alle in die Bibliothek', evoAdded: 'Zur Bibliothek hinzugefügt', evoToTrack: 'Spur', evoRendering: 'Wird erzeugt',
  evoName: 'Weiterentwickelt', evoDaily: 'Paket des Tages · weiterentwickelt', evoReady: 'Versionen bereit', op_rev: 'rückwärts', op_gran: 'granular', op_lp: 'Tiefpass', op_hp: 'Hochpass', op_bp: 'Bandpass', op_drive: 'Verzerrung', op_env: 'Hüllkurve',
  provNote: 'Die Amifit voice AI auf dem Gerät funktioniert immer, auch offline. Claude ist nur innerhalb von Claude verfügbar. OpenAI, Gemini, ElevenLabs, Musikmodelle und Stability brauchen den Amifit voice-Server, der die API-Schlüssel verwahrt.',
  provKeys: 'API-Schlüssel werden nie im Projekt, in gespeicherten Dateien oder im Browser gespeichert, nur auf dem Server.',
  stNeedKey: 'Benötigt den Amifit voice-Server und einen API-Schlüssel', stOnlyClaude: 'Nur innerhalb von Claude; hier arbeitet die Engine auf dem Gerät',
  cap_hum: 'Summen zu Melodie', cap_morph: 'Stil-Morph', cap_lyrics: 'Songtext',
});

/* ---------- Provider hub: one entry per provider, same call shape; status shows connected / needs backend ---------- */
(function upgradeProviders() {
  if (typeof PROVIDERS === 'undefined') return;
  const list = [
    { id: 'amy', name: 'Amifit voice AI (on-device)', kind: 'local', can: ['compose', 'mix', 'arrange', 'analyze', 'forge', 'hum', 'morph'] },
    { id: 'claude', name: 'Claude · Anthropic', kind: 'page', can: ['chat', 'edit', 'compose', 'design', 'lyrics'] },
    { id: 'openai', name: 'OpenAI', kind: 'backend', can: ['chat', 'tts', 'lyrics'] },
    { id: 'gemini', name: 'Google Gemini', kind: 'backend', can: ['chat', 'lyrics'] },
    { id: 'elevenlabs', name: 'ElevenLabs', kind: 'connector', can: ['voices', 'tts'] },
    { id: 'suno', name: 'Music models (Suno, Udio style)', kind: 'backend', can: ['music'] },
    { id: 'stability', name: 'Stability AI · Stable Audio', kind: 'backend', can: ['music', 'forge'] },
  ];
  PROVIDERS.splice(0, PROVIDERS.length, ...list);
})();

const AIP = {
  inClaude: !!(window.claude && window.claude.use),
  built: false,
  hum: { notes: null, rec: null },
  evo: { list: [], pending: {}, recipes: {} },
  lastParse: null,

  /* ================= Hum to melody ================= */
  async humStart() {
    if (this.hum.rec) return this.humStop();
    ensureCtx();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast(t('humNoMic'), 'warn'); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch (e) { toast(t('humNoMic'), 'warn'); return; }
    try {
      const src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1), mute = G(ctx, 0);
      const rec = { stream, src, proc, mute, chunks: [], sr: ctx.sampleRate, t0: Date.now() };
      proc.onaudioprocess = e => { rec.chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
      src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
      this.hum.rec = rec;
      const b = $('#aipHumRec'); if (b) { b.textContent = t('humStop'); b.classList.add('on'); }
      const tick = () => { if (this.hum.rec !== rec) return; const s = (Date.now() - rec.t0) / 1000; this.humStatus('● ' + t('humListening') + ' ' + s.toFixed(1) + 's'); if (s > 20) this.humStop(); else setTimeout(tick, 200); };
      tick();
    } catch (e) { stream.getTracks().forEach(x => x.stop()); toast(t('humNoMic'), 'warn'); }
  },
  humStop() {
    const rec = this.hum.rec; if (!rec) return; this.hum.rec = null;
    try { rec.src.disconnect(); rec.proc.disconnect(); rec.mute.disconnect(); } catch (e) { }
    rec.stream.getTracks().forEach(x => x.stop());
    const b = $('#aipHumRec'); if (b) { b.textContent = t('humRec'); b.classList.remove('on'); }
    const n = rec.chunks.reduce((a, c) => a + c.length, 0), x = new Float32Array(n); let o = 0;
    for (const c of rec.chunks) { x.set(c, o); o += c.length; }
    this.humAnalyze(x, rec.sr);
  },
  async humFile(f) {
    if (!f) return; ensureCtx();
    try {
      const buf = await ctx.decodeAudioData(await f.arrayBuffer());
      const n = Math.min(buf.length, Math.floor(buf.sampleRate * 30)), x = new Float32Array(n);
      for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) x[i] += d[i] / buf.numberOfChannels; }
      this.humAnalyze(x, buf.sampleRate);
    } catch (e) { toast(t('decodeFail'), 'warn'); }
  },
  humStatus(s) { const el = $('#aipHumOut'); if (el) el.textContent = s; },
  /* YIN pitch tracking on a decimated signal, then note segmentation */
  detectNotes(x, sr) {
    const f = Math.max(1, Math.floor(sr / 11025)), sr2 = sr / f, n2 = Math.floor(x.length / f), y = new Float32Array(n2);
    for (let i = 0; i < n2; i++) { let s = 0; for (let k = 0; k < f; k++) s += x[i * f + k]; y[i] = s / f; }
    const W = 512, tauMin = Math.max(2, Math.floor(sr2 / 1100)), tauMax = Math.min(W - 1, Math.floor(sr2 / 65)), hop = Math.max(1, Math.floor(sr2 * 0.01));
    const frames = Math.max(0, Math.floor((n2 - W - tauMax) / hop));
    const rms = new Float32Array(frames), pitch = new Float32Array(frames), d = new Float32Array(tauMax + 1);
    for (let fr = 0; fr < frames; fr++) { const o = fr * hop; let e = 0; for (let j = 0; j < W; j++) e += y[o + j] * y[o + j]; rms[fr] = Math.sqrt(e / W); }
    const sorted = Array.from(rms).sort((a, b) => a - b), floor = sorted[Math.floor(frames * 0.2)] || 0, top = sorted[Math.floor(frames * 0.98)] || 0;
    const gate = Math.max(0.006, top * 0.08, Math.min(floor * 2.5, top * 0.25)); // floor term capped: a take with no silence must still pass
    for (let fr = 0; fr < frames; fr++) {
      pitch[fr] = 0; if (rms[fr] < gate) continue;
      const o = fr * hop;
      for (let tau = 1; tau <= tauMax; tau++) { let s = 0; for (let j = 0; j < W; j++) { const v = y[o + j] - y[o + j + tau]; s += v * v; } d[tau] = s; }
      let run = 0, best = -1; d[0] = 1;
      for (let tau = 1; tau <= tauMax; tau++) { run += d[tau]; d[tau] = run ? d[tau] * tau / run : 1; }
      for (let tau = tauMin; tau <= tauMax; tau++) if (d[tau] < 0.15) { while (tau + 1 <= tauMax && d[tau + 1] < d[tau]) tau++; best = tau; break; }
      if (best < 0) { let m = 1e9; for (let tau = tauMin; tau <= tauMax; tau++) if (d[tau] < m) { m = d[tau]; best = tau; } if (m > 0.3) continue; }
      const a = d[best - 1] ?? d[best], b = d[best], c = d[best + 1] ?? d[best], den = a - 2 * b + c, tt = best + (den ? 0.5 * (a - c) / den : 0);
      const hz = sr2 / tt; if (hz < 65 || hz > 1100) continue;
      pitch[fr] = 69 + 12 * Math.log2(hz / 440);
    }
    // median smoothing over voiced frames
    const sm = new Float32Array(frames);
    for (let i = 0; i < frames; i++) { if (!pitch[i]) continue; const w = []; for (let k = -2; k <= 2; k++) { const v = pitch[i + k]; if (v) w.push(v); } w.sort((a, b) => a - b); sm[i] = w[Math.floor(w.length / 2)]; }
    const med = a => { const s = [...a].sort((p, q) => p - q); return s[Math.floor(s.length / 2)]; };
    // a note continues while the pitch stays near its onset pitch, so a glide splits into steps
    const notes = [], minF = 6; let cur = null, gap = 0;
    const close = () => { if (cur && cur.p.length >= minF) notes.push({ t: cur.s * hop / sr2, dur: cur.p.length * hop / sr2, m: med(cur.p), e: cur.e / cur.p.length }); cur = null; };
    for (let i = 0; i < frames; i++) {
      const v = sm[i];
      if (!v) { if (cur && ++gap > 2) close(); continue; }
      gap = 0;
      if (cur && Math.abs(v - med(cur.p.slice(0, 8))) < 0.8) { cur.p.push(v); cur.e += rms[i]; }
      else { close(); cur = { s: i, p: [v], e: rms[i] }; }
    }
    close();
    return notes;
  },
  snapPitch(m, snap) {
    if (!snap) return Math.round(m);
    const n = SCALES[P.scale].c.length, o0 = Math.floor(m / 12); let best = Math.round(m), bd = 1e9;
    for (let o = o0 - 2; o <= o0 + 1; o++) for (let dg = 0; dg < n; dg++) { const c = scaleMidi(P.root, P.scale, o, dg); const dd = Math.abs(c - m); if (dd < bd) { bd = dd; best = c; } }
    return best;
  },
  /* Detected notes → project steps (one note per step, monophonic), octave-placed for a lead */
  quantize(raw, { snap = true, fromFirst = true } = {}) {
    const sd = stepDur(P), L = patternLen(P), notes = Array.from({ length: L }, () => []);
    if (!raw.length) return { notes, count: 0, dropped: 0 };
    const med = [...raw].map(x => x.m).sort((a, b) => a - b)[Math.floor(raw.length / 2)], shift = 12 * Math.round((74 - med) / 12);
    const off = fromFirst ? raw[0].t : 0, eMax = Math.max(...raw.map(x => x.e)) || 1;
    let count = 0, dropped = 0;
    for (const r of raw) {
      const s = Math.round((r.t - off) / sd); if (s < 0) continue;
      if (s >= L) { dropped++; continue; }
      const len = clamp(Math.round(r.dur / sd), 1, L - s), m = this.snapPitch(r.m + shift, snap), v = +(0.55 + 0.4 * Math.min(1, r.e / eMax)).toFixed(2);
      if (notes[s].length) { if (notes[s][0].len >= len) continue; notes[s] = []; count--; }
      notes[s].push({ m, v, len }); count++;
    }
    return { notes, count, dropped };
  },
  humAnalyze(x, sr, pre) {
    const raw = pre || this.detectNotes(x, sr);
    this.hum.raw = raw;
    if (!raw.length) { this.hum.notes = null; this.humStatus(t('humNone')); $('#aipHumWrite') && ($('#aipHumWrite').disabled = true); return raw; }
    const q = this.quantize(raw, this.humOpts());
    this.hum.notes = q;
    const names = []; q.notes.forEach(a => a.forEach(nn => names.push(NOTE_NAMES[((Math.round(nn.m) % 12) + 12) % 12] + (Math.floor(Math.round(nn.m) / 12) - 1))));
    this.humStatus(q.count + ' ' + t('humFound') + ': ' + names.slice(0, 24).join(' ') + (names.length > 24 ? ' …' : '') + (q.dropped ? ' · ' + q.dropped + ' ' + t('humDropped') : ''));
    if ($('#aipHumWrite')) $('#aipHumWrite').disabled = !q.count;
    if ($('#aipHumPlay')) $('#aipHumPlay').disabled = !q.count;
    return raw;
  },
  humOpts() { return { snap: $('#aipHumSnap') ? $('#aipHumSnap').checked : true, fromFirst: $('#aipHumFirst') ? $('#aipHumFirst').checked : true }; },
  humPreview() {
    if (!this.hum.raw) return; ensureCtx();
    const q = this.quantize(this.hum.raw, this.humOpts()), inst = ($('#aipHumInst') || {}).value || 'piano', fn = voiceFn(inst); if (!fn) return;
    const sd = stepDur(P), t0 = ctx.currentTime + 0.05;
    q.notes.forEach((a, s) => a.forEach(nn => fn(ctx, MIX.bus, t0 + s * sd, nn.m, nn.v, nn.len * sd * 0.95)));
  },
  humWrite(inst) {
    if (!this.hum.raw) return null;
    const q = this.quantize(this.hum.raw, this.humOpts()); if (!q.count) return null;
    inst = inst || ($('#aipHumInst') || {}).value || 'piano'; if (!INST_NAMES[inst]) inst = 'piano';
    const tr = addTrack({ type: 'inst', inst, name: t('humTrack'), notes: q.notes, oct: 5, hum: true, rev: 0.2, dly: 0.1 });
    save(); toast(t('humWritten') + ' · ' + q.count + ' ' + t('humFound') + (q.dropped ? ' · ' + q.dropped + ' ' + t('humDropped') : ''));
    return tr;
  },

  /* ================= One-prompt song ================= */
  digits(s) { return String(s).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); },
  GENRE_RX: [
    ['persianClassic', /سنتی|اصیل|persian classical|classical persian|dastgah/], ['bandari', /بندری|bandari/], ['kurdish', /کردی|kurdish|zurna|سرنا|دهل/],
    ['saidi', /سعیدی|saidi/], ['maqsum', /عربی|arabic|maqsum|مقسوم|belly/], ['kpop', /k-?pop|کی ?پاپ/],
    ['persianPop', /پاپ ایرانی|ایرانی|persian|iranian|۶\/۸|6\/8|شش و هشت|شیش و هشت|پاپ/], ['lofi', /lo-?fi|لوفای|لو فای/],
    ['dnb', /dnb|drum ?(and|&|n) ?bass|درام ?(اند|و) ?بیس/], ['trap', /trap|ترپ/], ['hiphop', /hip ?-?hop|\brap\b|رپ|هیپ ?هاپ/],
    ['techno', /techno|تکنو/], ['house', /house|هاوس/], ['reggaeton', /reggaeton|رگیتون|رگتون/], ['afrobeat', /afro|افرو/],
    ['synthwave', /synthwave|سینث ?ویو|retro|رترو|80s/], ['bollywood', /bollywood|indian|هندی/], ['edm', /edm|ای ?دی ?ام|big ?room|festival|فستیوال/],
    ['kpop', /\bpop\b/], ['house', /dance|club|کلاب|رقص/],
  ],
  parsePrompt(text) {
    const raw = String(text || ''), s = this.digits(raw).toLowerCase(), fa = /[؀-ۿ]/.test(raw), out = { lang: fa ? 'fa' : 'en' };
    for (const [g, rx] of this.GENRE_RX) if (GENRES[g] && rx.test(s)) { out.genre = g; break; }
    if (/شاد|پرانرژی|پر ?انرژی|هیجان|رقص|تند|happy|energetic|upbeat|party|joy|fast|hype/.test(s)) out.mood = 'energetic';
    else if (/غمگین|آرام|آروم|غم|ملایم|عاشقانه|آهسته|سوزناک|دلتنگ|sad|calm|chill|slow|soft|mellow|romantic|dreamy|melanchol/.test(s)) out.mood = 'calm';
    out.happy = /شاد|happy|joy|خوشحال|bright|روشن/.test(s); out.sad = /غمگین|غم|sad|دلتنگ|سوزناک|melanchol|dark|تاریک/.test(s);
    const b = s.match(/(\d{2,3})\s*(?:bpm|بی ?پی ?ام|ضرب)/) || s.match(/(?:bpm|tempo|تمپو|سرعت)\D{0,6}(\d{2,3})/);
    if (b) { const v = +b[1]; if (v >= 40 && v <= 220) out.bpm = v; }
    // key: English letter names need a hint (key/in/major/minor/#/b); Persian solfege needs a scale word
    const ek = raw.match(/(?:\bkey of |\bin |گام\s*)?\b([A-G])(#|♯|b|♭)?\s*(major|minor|maj|min|m)?\b/g) || [];
    for (const k of ek) { const m = k.match(/([A-G])(#|♯|b|♭)?\s*(major|minor|maj|min|m)?$/); if (!m) continue; if (!m[2] && !m[3] && !/key of|in |گام/.test(k)) continue; out.root = (NOTE_NAMES.indexOf(m[1]) + (m[2] === '#' || m[2] === '♯' ? 1 : m[2] ? -1 : 0) + 12) % 12; if (m[3]) out.scale = /^maj/.test(m[3]) && m[3] !== 'm' ? 'major' : 'minor'; break; }
    const sol = { 'دو': 0, 'ر': 2, 'ری': 2, 'رِ': 2, 'می': 4, 'فا': 5, 'سل': 7, 'سُل': 7, 'لا': 9, 'سی': 11 };
    const pm = raw.match(/(?:^|\s|گام\s*)(دو|ری|رِ|ر|می|فا|سُل|سل|لا|سی)\s*(دیز|بمل)?\s*(ماژور|مینور)/);
    if (pm) { out.root = (sol[pm[1]] + (pm[2] === 'دیز' ? 1 : pm[2] ? -1 : 0) + 12) % 12; out.scale = pm[3] === 'ماژور' ? 'major' : 'minor'; }
    if (!out.scale) {
      const amb = ['کرد', 'نوا', 'راست', 'صبا'];
      const cands = Object.entries(SCALES).map(([k, v]) => [k, v.en.toLowerCase().replace(/^(dastgah|maqam|avaz) /, ''), v.fa.replace(/^(دستگاه|مقام|آواز) /, '')]).sort((a, b) => b[2].length - a[2].length);
      for (const [k, en, f] of cands) {
        const faHit = amb.includes(f) ? new RegExp('(دستگاه|مقام|آواز|گام)\\s*' + f).test(raw) : raw.includes(f);
        const enHit = new RegExp('\\b' + en.replace(/[^a-z -]/g, '') + '\\b').test(s) && !(k === 'kurd' && /kurdish/.test(s));
        if (faHit || enHit) { out.scale = k; break; }
      }
      if (!out.scale && /ماژور|major/.test(s)) out.scale = 'major';
      if (!out.scale && /مینور|minor/.test(s)) out.scale = 'minor';
    }
    out.singer = /خواننده|آواز|آوازخوان|با صدا|ترانه|شعر|وکال|vocal|singer|sing|lyric|voice/.test(s);
    if (/گروه کر|کُر|choir/.test(s)) out.voice = 'choir';
    else if (/سول|soul|breathy|نفس/.test(s)) out.voice = 'soul';
    else if (/زن|دختر|خانم|female|woman|girl/.test(s)) out.voice = /persian|ایرانی|سنتی/.test(s) ? 'nava' : 'sima';
    else if (/مرد|پسر|آقا|male|\bman\b|boy/.test(s)) out.voice = /bass|باریتون|baritone|بم/.test(s) ? 'bardia' : 'kian';
    return out;
  },
  /* Fill what the text did not say, keep it musical */
  resolve(o) {
    const g = GENRES[o.genre] ? o.genre : (o.lang === 'fa' ? 'persianPop' : 'kpop'), G0 = GENRES[g];
    let scale = o.scale && SCALES[o.scale] ? o.scale : G0.scale;
    if (!o.scale) { const persian = SCALES[G0.scale].g !== 'w'; if (o.happy && !o.sad) scale = persian ? (g === 'persianPop' ? 'mahur' : G0.scale) : 'major'; else if (o.sad && !persian) scale = G0.scale === 'major' ? 'minor' : G0.scale; }
    const root = Number.isFinite(o.root) ? ((o.root % 12) + 12) % 12 : (SCALES[G0.scale].g === 'p' ? 2 : 9);
    const voice = SINGERS[o.voice] ? o.voice : (SCALES[scale].g === 'p' || /persian|bandari|kurdish/.test(g) ? 'nava' : 'sima');
    return { genre: g, mood: ['calm', 'normal', 'energetic'].includes(o.mood) ? o.mood : 'normal', bpm: o.bpm ? clamp(Math.round(o.bpm), 40, 220) : undefined, root, scale, singer: !!o.singer, voice, lang: o.lang, lyrics: o.lyrics };
  },
  async askClaude(text) {
    if (!AI.sample || !AI.sample.json) return null;
    const prompt = `Read this music request and reply with JSON only: {"genre": one of [${Object.keys(GENRES).join(', ')}], "mood": "calm"|"normal"|"energetic", "bpm": number or null, "root": 0-11 (C=0) or null, "scale": one of [${Object.keys(SCALES).join(', ')}] or null, "singer": true|false, "voice": one of [${Object.keys(SINGERS).join(', ')}] or null, "lyrics": [{"text": a short line in the language of the request, "latin": the same line in simple Latin letters}]}. Give 4 short ORIGINAL lyric lines (never quote or imitate existing songs) only when a singer or vocals are wanted, else []. Request: "${String(text).slice(0, 400).replace(/"/g, "'")}"`;
    try {
      const j = await Promise.race([AI.sample.json(prompt), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 25000))]);
      return j && typeof j === 'object' ? j : null;
    } catch (e) { return null; }
  },
  async promptSong(text, { singer, useClaude = true } = {}) {
    if (!String(text || '').trim()) return null;
    ensureCtx();
    const rules = this.parsePrompt(text); let by = t('promptRules');
    if (useClaude && AI.sample) {
      const j = await this.askClaude(text);
      if (j) {
        by = 'Claude';
        if (GENRES[j.genre]) rules.genre = j.genre; if (['calm', 'normal', 'energetic'].includes(j.mood)) rules.mood = j.mood;
        if (+j.bpm >= 40 && +j.bpm <= 220) rules.bpm = +j.bpm; if (Number.isInteger(j.root) && j.root >= 0 && j.root < 12) rules.root = j.root;
        if (SCALES[j.scale]) rules.scale = j.scale; if (typeof j.singer === 'boolean') rules.singer = rules.singer || j.singer; if (SINGERS[j.voice]) rules.voice = j.voice;
        if (Array.isArray(j.lyrics)) rules.lyrics = j.lyrics.filter(l => l && typeof l.text === 'string').slice(0, 4).map(l => ({ text: l.text.slice(0, 60), latin: String(l.latin || l.text).slice(0, 80) }));
      }
    }
    if (singer != null) rules.singer = !!singer;
    const o = this.resolve(rules);
    const seed = Math.floor(Math.random() * 99991);
    AI.compose({ genre: o.genre, mood: o.mood, root: o.root, scale: o.scale, bpm: o.bpm, seed }); // compose takes the undo snapshot
    let lyr = null;
    if (o.singer) lyr = this.addSingerLines(o, seed);
    P.sections = autoSections(P); renderArrange(); setSongMode(true);
    selTrack = P.tracks[0]?.id; renderStudio(); save();
    this.lastParse = { ...o, by };
    const rep = $('#aipPromptOut');
    if (rep) {
      const kv = (k, v) => `<div class="kv"><span>${esc(k)}</span><b>${esc(v)}</b></div>`;
      rep.innerHTML = kv(t('promptBy'), by) + kv(t('pGenre'), lname(GENRES[o.genre])) + kv(t('pMood'), t(o.mood)) + kv('BPM', P.bpm) + kv(t('key'), NOTE_NAMES[P.root] + ' ' + lname(SCALES[P.scale])) +
        kv(t('pSinger'), o.singer ? (LANG === 'fa' ? SINGERS[o.voice].fa : SINGERS[o.voice].en) : t('pNone')) +
        (lyr ? `<div class="kv"><span>${esc(t('lyricsL'))}</span><b>${lyr.map(l => esc(l.text)).join('<br>')}</b></div>` : '');
    }
    toast(t('promptDone') + ': ' + P.title);
    return this.lastParse;
  },
  /* Original lyrics from small word banks (or the lines Claude wrote), turned into formant-synth syllables */
  makeLyrics(lang, mood, seed, n) {
    const r = rng(seed * 13 + 7), pick = a => a[Math.floor(r() * a.length)];
    const FA = {
      nouns: [['دل', 'del'], ['شب', 'shab'], ['ماه', 'mah'], ['باران', 'baran'], ['ستاره', 'setare'], ['دریا', 'darya'], ['نگاه', 'negah'], ['آسمون', 'asemun'], ['جاده', 'jade'], ['خورشید', 'khorshid'], ['شهر', 'shahr'], ['باد', 'bad']],
      energetic: [['امشب {f} می‌رقصه', 'emshab {l} miraghse'], ['دست بزن با {f}', 'dast bezan ba {l}'], ['{f} پر از نوره', '{l} por az nure'], ['بیا تا صبح بخونیم', 'bia ta sobh bekhunim'], ['با {f} پرواز کن', 'ba {l} parvaz kon']],
      calm: [['{f} آروم می‌باره', '{l} arum mibare'], ['تو این {f} تنهام', 'tu in {l} tanham'], ['یادت با {f} میاد', 'yadet ba {l} miad'], ['{f} خوابیده آروم', '{l} khabide arum'], ['صدای {f} میاد', 'sedaye {l} miad']],
      normal: [['با تو {f} قشنگه', 'ba to {l} ghashange'], ['{f} و یه ترانه', '{l} o ye tarane'], ['راه میرم با {f}', 'rah miram ba {l}'], ['از {f} می‌خونم', 'az {l} mikhunam'], ['دنیا مثل {f}ه', 'donya mesle {l}e']],
    };
    const EN = {
      nouns: [['rain', 'rein'], ['moon', 'muun'], ['sea', 'sii'], ['night', 'nait'], ['sky', 'skai'], ['road', 'roud'], ['light', 'lait'], ['stars', 'staaz'], ['fire', 'faia'], ['sun', 'san'], ['city', 'siti'], ['wind', 'wind']],
      energetic: [['hands up to the {f}', 'hands ap tu da {l}'], ['we light up the {f}', 'wi lait ap da {l}'], ['dance until the {f}', 'dans antil da {l}'], ['feel the {f} tonight', 'fiil da {l} tunait'], ['run into the {f}', 'ran intu da {l}']],
      calm: [['quiet like the {f}', 'kuaiet laik da {l}'], ['I wait beneath the {f}', 'ai weit binith da {l}'], ['slowly fades the {f}', 'slouli feids da {l}'], ['hold me like the {f}', 'hould mi laik da {l}'], ['softly falls the {f}', 'softli fols da {l}']],
      normal: [['walking with the {f}', 'woking wit da {l}'], ['you and me and the {f}', 'yu and mi and da {l}'], ['singing to the {f}', 'singing tu da {l}'], ['here beside the {f}', 'hiia bisaid da {l}'], ['follow me to the {f}', 'folou mi tu da {l}']],
    };
    const B = lang === 'fa' ? FA : EN, lines = [], used = new Set();
    for (let i = 0; i < n; i++) {
      let tp, k = 0; do { tp = pick(B[mood] || B.normal); k++; } while (used.has(tp[0]) && k < 8); used.add(tp[0]);
      const [nf, nl] = pick(B.nouns);
      lines.push({ text: tp[0].replace('{f}', nf), latin: tp[1].replace('{l}', nl) });
    }
    return lines;
  },
  syllables(latin) {
    const V = /[aeiou]/, out = [];
    const cmap = on => { on = on.replace(/[^a-z]/g, ''); if (!on) return ''; if (/^(sh|ch|j|zh)/.test(on)) return 'sh'; if (/^(kh|h|f|x)/.test(on)) return 'h'; if (/^(s|z|c(?=[ei]))/.test(on)) return 's'; if (/^(gh|k|g|q|c)/.test(on)) return 'k'; if (/^(t|th|p)/.test(on)) return 't'; if (/^(d|b)/.test(on)) return 'd'; if (/^m/.test(on)) return 'm'; if (/^n/.test(on)) return 'n'; if (/^(l|r|v|w)/.test(on)) return 'l'; return ''; };
    const vmap = nu => /^(ee|ii|ea|ie)/.test(nu) ? 'i' : /^(oo|uu|ou)/.test(nu) ? 'u' : /^(ai|ay|ei)/.test(nu) ? 'e' : nu[0];
    for (const word of String(latin).toLowerCase().split(/\s+/)) {
      const w = word.replace(/[^a-z]/g, ''); let i = 0;
      while (i < w.length) {
        let on = ''; while (i < w.length && !V.test(w[i])) on += w[i++];
        let nu = ''; while (i < w.length && V.test(w[i])) nu += w[i++];
        if (!nu) { if (!out.length && on) out.push({ c: cmap(on), v: 'u' }); break; }
        let j = i; while (j < w.length && !V.test(w[j])) j++;
        if (j >= w.length) i = j; else if (j - i > 1) i = j - 1;
        out.push({ c: cmap(on), v: vmap(nu) });
      }
    }
    return out.slice(0, 16);
  },
  /* One lyric line per phrase, one phrase per 2 bars, sung on the lead melody's pitches in the singer's range */
  addSingerLines(o, seed) {
    const sg = SINGERS[o.voice] ? o.voice : 'sima', S = SINGERS[sg], spb = P.spb, sd = stepDur(P), barSec = sd * spb;
    const nLines = Math.max(1, Math.ceil(P.bars / 2)), lines = (o.lyrics && o.lyrics.length ? o.lyrics : this.makeLyrics(o.lang, o.mood, seed, nLines)).slice(0, nLines);
    const lead = P.tracks.find(x => x.type === 'inst' && (x.oct || 4) >= 5), chords = P.tracks.find(x => x.type === 'inst' && x.oct === 4);
    let base = P.root + 12 * Math.round((S.base - P.root) / 12);
    P.lyrics = P.lyrics || {};
    const pitchAt = step => {
      for (const tr of [lead, chords]) { if (!tr) continue; for (let k = step; k >= Math.max(0, step - spb); k--) { const a = tr.notes[k]; if (a && a.length) return Math.max(...a.map(x => x.m)); } }
      return scaleMidi(P.root, P.scale, 4, 2);
    };
    lines.forEach((ln, i) => {
      const bar = i * 2; if (bar >= P.bars) return;
      const syl = this.syllables(ln.latin || ln.text); if (!syl.length) return;
      const k = Math.min(syl.length, Math.floor(spb * 0.85)), span = Math.max(k, Math.floor(spb * 0.75));
      const pos = Array.from({ length: k }, (_, j) => Math.floor(j * span / k));
      const s = syl.slice(0, k).map((x, j) => {
        let m = pitchAt(bar * spb + pos[j]); while (m - base > 12) m -= 12; while (m - base < -5) m += 12;
        const d = j < k - 1 ? (pos[j + 1] - pos[j]) * sd : Math.max(0.3, Math.min(barSec * 0.9, (spb - pos[j]) * sd * 0.9));
        const o2 = { v: x.v, d: +d.toFixed(3), n: +(m - base).toFixed(2) }; if (x.c) o2.c = x.c; return o2;
      });
      const key = 'lyr' + seed + '_' + i;
      const ph = { fa: ln.text, en: ln.text, s, lyric: true };
      P.lyrics[key] = ph; PHRASE_LIB[key] = ph;
      const st = blankSteps(); st[bar * spb] = 0.9;
      addTrack({ type: 'sample', voice: `vphr:${sg}:${key}`, name: (LANG === 'fa' ? S.fa : S.en).split(' · ')[0] + ' · ' + t('singerLine') + ' ' + (i + 1), steps: st, note: base, role: 'vocal', vol: 0.85, rev: 0.25, dly: 0.1,
        fx: [{ type: 'comp', on: true, p: { thr: -24, ratio: 3, gain: 5 } }, { type: 'eq', on: true, p: { hpf: 110, high: 3 } }] }, true);
    });
    return lines;
  },

  /* ================= Style morph ================= */
  morph(target, { mood = 'normal', seed } = {}) {
    const G0 = GENRES[target]; if (!G0) return null;
    stop(); snapshot();
    const oldSpb = P.spb, newSpb = G0.spb, bars = P.bars;
    const rhythm = tr => tr.type === 'drum' || (tr.type === 'inst' && (tr.oct || 4) <= 4 && !tr.hum);
    const S = makeSong({ genre: target, root: P.root, scale: P.scale, bpm: P.bpm, bars, mood, seed: seed ?? Math.floor(Math.random() * 99991) });
    const fresh = S.tracks.filter(tr => tr.type === 'drum' || (tr.oct || 4) <= 4);
    const kept = P.tracks.filter(tr => !rhythm(tr)), removed = P.tracks.length - kept.length;
    if (oldSpb !== newSpb) {
      const L = bars * newSpb, map = s => Math.floor(s / oldSpb) * newSpb + Math.min(newSpb - 1, Math.round((s % oldSpb) * newSpb / oldSpb));
      kept.forEach(tr => {
        if (tr.notes) { const nn = Array.from({ length: L }, () => []); tr.notes.forEach((a, s) => { if (!a || !a.length) return; const d = map(s); if (d < L && !nn[d].length) a.forEach(x => nn[d].push({ ...x, len: Math.max(1, Math.round(x.len * newSpb / oldSpb)) })); }); tr.notes = nn; }
        if (tr.steps) { const ns = Array(L).fill(0); tr.steps.forEach((v, s) => { if (!v) return; const d = map(s); if (d < L) ns[d] = Math.max(ns[d], v); }); tr.steps = ns; }
      });
    }
    let addedLead = false;
    if (!kept.some(tr => tr.type === 'inst' || tr.type === 'voice' || tr.role === 'vocal')) { const ld = S.tracks.find(tr => tr.type === 'inst' && tr.oct >= 5); if (ld) { kept.push(ld); addedLead = true; } }
    P.tracks = [...fresh, ...kept]; P.spb = newSpb; P.swing = G0.swing; P.genre = target;
    P.title = lname(G0) + ' · ' + NOTE_NAMES[P.root] + ' ' + lname(SCALES[P.scale]);
    P.sections = autoSections(P);
    selTrack = P.tracks[0]?.id; rebuildMixer(); renderStudio(); save();
    const rep = { genre: target, removed, added: fresh.length, kept: kept.length - (addedLead ? 1 : 0), addedLead, tracks: P.tracks.length };
    const el = $('#aipMorphOut');
    if (el) el.textContent = `${t('morphDone')} → ${lname(G0)} · ${NOTE_NAMES[P.root]} ${lname(SCALES[P.scale])} · ${P.bpm} BPM · ${t('morphNew')}: ${rep.added} · ${t('morphKept')}: ${rep.kept}` + (addedLead ? ' · ' + t('morphNoMel') : '');
    toast(t('morphDone') + ': ' + lname(G0));
    return rep;
  },

  /* ================= Sample evolve (offline-rendered variations) + daily pack 2.0 ================= */
  hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); },
  evoSources() {
    return LIB.all().filter(i => i && i.voice && !i.loop && !i.chord && !i.inst && !String(i.voice).startsWith('vphr:') && (!String(i.voice).startsWith('user:') || i.evo));
  },
  async sourceBuffer(src) {
    if (String(src.voice).startsWith('user:')) { if (!USER_BUFS[src.voice] && src.evo) await this.renderEvo(src.voice, src.evo); return USER_BUFS[src.voice] || null; }
    if (!voiceFn(src.voice)) return null;
    return renderVoice(src.voice, src.note || 60, Math.min(src.dur || 0.6, 3), src.params || {}, src.dur > 1 ? 1.2 : 0.9, 44100);
  },
  async evolveBuffer(src, seed, i) {
    const r = rng(((seed >>> 0) * 7919 + (i + 1) * 104729) >>> 0 || 1), sr = src.sampleRate, ops = [];
    let x = new Float32Array(src.length);
    for (let c = 0; c < src.numberOfChannels; c++) { const d = src.getChannelData(c); for (let k = 0; k < x.length; k++) x[k] += d[k] / src.numberOfChannels; }
    let end = x.length; while (end > sr * 0.05 && Math.abs(x[end - 1]) < 1e-4) end--; x = x.slice(0, end);
    if (r() < 0.4) { // granular slice: re-sequence short windowed grains
      const g = 6 + Math.floor(r() * 7), gl = Math.floor(sr * (0.02 + r() * 0.07)), hop = Math.floor(gl * 0.5), y = new Float32Array(g * hop + gl), span = Math.max(1, Math.floor(x.length * 0.7) - gl);
      for (let k = 0; k < g; k++) { const p = Math.floor(r() * span), o = k * hop; for (let j = 0; j < gl; j++) y[o + j] += (x[p + j] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * j / gl)); }
      x = y; ops.push('gran');
    }
    if (r() < 0.3) { x = x.slice().reverse(); ops.push('rev'); }
    const semis = Math.round((r() * 2 - 1) * 9), rate = Math.pow(2, semis / 12); if (semis) ops.push((semis > 0 ? '+' : '') + semis + ' st');
    const fType = ['none', 'lowpass', 'highpass', 'bandpass'][Math.floor(r() * 4)];
    const stretch = 0.4 + r() * 1.1, dur = Math.min(4, Math.max(0.08, (x.length / sr / rate) * Math.min(1, stretch + 0.2)));
    const oc = new OfflineAudioContext(2, Math.ceil((dur + 0.05) * sr), sr), b = oc.createBuffer(1, x.length || 1, sr); b.copyToChannel(x, 0);
    const s = oc.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
    let node = s;
    if (fType !== 'none') { const f0 = fType === 'highpass' ? 200 + r() * 2500 : 300 + r() * 6000, f1 = clamp(f0 * Math.pow(2, (r() * 2 - 1) * 2.5), 60, 16000); const bf = F(oc, fType, f0, 0.7 + r() * 6); bf.frequency.setValueAtTime(f0, 0); bf.frequency.exponentialRampToValueAtTime(f1, dur); node.connect(bf); node = bf; ops.push(t({ lowpass: 'op_lp', highpass: 'op_hp', bandpass: 'op_bp' }[fType])); }
    if (r() < 0.35) { const ws = oc.createWaveShaper(), amt = 2 + r() * 12, cv = new Float32Array(1024); for (let k = 0; k < 1024; k++) { const v = k / 511.5 - 1; cv[k] = Math.tanh(v * amt) / Math.tanh(amt); } ws.curve = cv; node.connect(ws); node = ws; ops.push(t('op_drive')); }
    const env = G(oc, 0), att = r() < 0.3 ? 0.02 + r() * 0.15 : 0.002, pk = 0.9;
    env.gain.setValueAtTime(0, 0); env.gain.linearRampToValueAtTime(pk, att); env.gain.setTargetAtTime(0.0001, att + dur * (0.15 + r() * 0.5), dur * (0.1 + r() * 0.3));
    if (att > 0.01 || stretch < 0.9) ops.push(t('op_env'));
    const pan = oc.createStereoPanner(); pan.pan.value = (r() * 2 - 1) * 0.3;
    node.connect(env); env.connect(pan); pan.connect(oc.destination); s.start(0); s.stop(dur);
    const out = await oc.startRendering();
    let peak = 0; for (let c = 0; c < 2; c++) { const d = out.getChannelData(c); for (let k = 0; k < d.length; k++) peak = Math.max(peak, Math.abs(d[k])); }
    const gn = peak > 1e-5 ? 0.89 / peak : 1, fade = Math.floor(sr * 0.008);
    for (let c = 0; c < 2; c++) { const d = out.getChannelData(c); for (let k = 0; k < d.length; k++) d[k] *= gn * (k > d.length - fade ? (d.length - k) / fade : 1); }
    return { buf: out, ops, semis };
  },
  recipeOf(item) { return { voice: item.voice, params: item.params || {}, note: item.note || 60, dur: item.dur || 0.6, role: item.role || 'perc', evo: item.evo || null }; },
  async renderEvo(id, recipe) {
    if (USER_BUFS[id]) return USER_BUFS[id];
    if (this.evo.pending[id]) return this.evo.pending[id];
    const job = (async () => {
      try {
        const srcBuf = await this.sourceBuffer(recipe.src); if (!srcBuf) return null;
        const r = await this.evolveBuffer(srcBuf, recipe.seed, recipe.i); USER_BUFS[id] = r.buf; return r.buf;
      } catch (e) { return null; } finally { delete this.evo.pending[id]; }
    })();
    this.evo.pending[id] = job; return job;
  },
  async evolve(src, seed, n = 8) {
    if (!src) return [];
    seed = (Math.floor(+seed) || 1) >>> 0;
    const srcBuf = await this.sourceBuffer(src); if (!srcBuf) return [];
    const key = this.hash(JSON.stringify([src.voice, src.params || {}, src.note || 60])), out = [];
    for (let i = 0; i < n; i++) {
      const r = await this.evolveBuffer(srcBuf, seed, i), id = `user:evo:${key}:${seed}:${i}`;
      USER_BUFS[id] = r.buf;
      const sn = src.name || ['سمپل', 'Sample'], tag = r.ops.join(' · ') || '±0';
      out.push({ id: 'evo:' + key + ':' + seed + ':' + i, cat: 'forged', voice: id, note: 60, role: src.role || 'perc', dur: r.buf.duration, tags: 'evolve evolved ' + tag,
        name: [`${T.fa.evoName} · ${sn[0]} #${i + 1} (${tag})`, `${T.en.evoName} · ${sn[1] || sn[0]} #${i + 1} (${tag})`],
        evo: { src: this.recipeOf(src), seed, i }, ops: r.ops });
    }
    this.evo.list = out; return out;
  },
  saveForged() { AI.forged = AI.forged.slice(0, 60); try { localStorage.setItem('amy.forged', JSON.stringify(AI.forged)); } catch (e) { } },
  addToLibrary(items) {
    for (const it of items) { if (!AI.forged.some(x => x.id === it.id)) { const c = { ...it }; delete c.ops; AI.forged.unshift(c); } }
    this.saveForged(); LIB.render();
  },
  addEvoTrack(it) {
    const L = patternLen(P), beat = P.spb === 12 ? 6 : 4, st = Array.from({ length: L }, (_, i) => i % (beat * 2) === (/kick/.test(it.role) ? 0 : beat) ? 1 : 0);
    addTrack({ type: 'drum', voice: it.voice, params: {}, role: it.role, name: nm(it.name).slice(0, 22), steps: st, evo: it.evo });
  },
  preview(id) { ensureCtx(); const b = USER_BUFS[id]; if (!b || !MIX) return; const s = ctx.createBufferSource(); s.buffer = b; s.connect(MIX.bus); s.start(); },
  /* Daily pack 2.0: today's pack also gets evolved versions of today's kick and percussion (same seed for everyone on that day) */
  dailyExtras() {
    if (!AI.daily || !AI.daily.length) return;
    const d = new Date(), seed = d.getFullYear() * 1000 + (d.getMonth() + 1) * 40 + d.getDate();
    [[0, 1], [3, 2], [1, 3]].forEach(([srcIdx, i], k) => {
      const src = AI.daily[srcIdx]; if (!src) return;
      const id = `user:evo:daily:${seed}:${k}`;
      AI.daily.push({ id: `daily:evo:${seed}:${k}`, cat: 'daily', voice: id, note: 60, role: src.role || 'perc', tags: 'evolve daily', name: [`${T.fa.evoDaily} ${k + 1}`, `${T.en.evoDaily} ${k + 1}`], evo: { src: this.recipeOf(src), seed, i } });
    });
  },
  /* Re-create evolved buffers that saved projects, the library or today's pack refer to (they are not stored as audio) */
  restoreEvo() {
    const want = [];
    (AI.daily || []).concat(AI.forged || []).forEach(it => { if (it.evo && String(it.voice).startsWith('user:evo:')) want.push([it.voice, it.evo]); });
    (P && P.tracks || []).forEach(tr => { if (tr.evo && String(tr.voice).startsWith('user:evo:')) want.push([tr.voice, tr.evo]); });
    want.forEach(([id, rc]) => { this.evo.recipes[id] = rc; if (!USER_BUFS[id]) this.renderEvo(id, rc); });
  },

  /* ================= UI ================= */
  build() {
    const host = $('#v-ai'); if (!host || $('#aipLab')) return;
    const box = document.createElement('div');
    box.id = 'aipLab'; box.className = 'panel aip'; box.style.marginTop = '12px';
    box.innerHTML = `
      <div class="ph"><b data-i="labTitle"></b><small data-i="labSub"></small></div>
      <div class="aip-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px;align-items:start">
        <div class="panel card" id="aipPrompt">
          <div class="ph"><b data-i="promptT"></b></div>
          <p class="note small" data-i="promptSub"></p>
          <textarea id="aipPromptIn" class="inp" rows="2" data-pl="promptPh" dir="auto"></textarea>
          <label class="chk note small"><input type="checkbox" id="aipPromptSinger"><span data-i="promptSinger"></span></label>
          <div class="row"><button id="aipPromptGo" class="btn primary" data-i="promptGo"></button></div>
          <div id="aipPromptOut" class="report" aria-live="polite"></div>
        </div>
        <div class="panel card" id="aipHum">
          <div class="ph"><b data-i="humT"></b></div>
          <p class="note small" data-i="humSub"></p>
          <div class="row"><button id="aipHumRec" class="btn primary" data-i="humRec"></button><label class="btn"><input id="aipHumFile" type="file" accept="audio/*" hidden><span data-i="humFile"></span></label></div>
          <div class="row"><label class="lbl" style="flex:1"><span data-i="humInst"></span><select id="aipHumInst" class="inp"></select></label></div>
          <label class="chk note small"><input type="checkbox" id="aipHumSnap" checked><span data-i="humSnap"></span></label>
          <label class="chk note small"><input type="checkbox" id="aipHumFirst" checked><span data-i="humFirst"></span></label>
          <div class="row"><button id="aipHumPlay" class="btn" data-i="humPlay" disabled></button><button id="aipHumWrite" class="btn primary" data-i="humWrite" disabled></button></div>
          <div id="aipHumOut" class="report" aria-live="polite"></div>
          <p class="note small" data-i="humPrivacy"></p>
        </div>
        <div class="panel card" id="aipMorph">
          <div class="ph"><b data-i="morphT"></b></div>
          <p class="note small" data-i="morphSub"></p>
          <label class="lbl"><span data-i="morphTo"></span><select id="aipMorphTo" class="inp"></select></label>
          <div class="row"><button id="aipMorphGo" class="btn primary" data-i="morphGo"></button></div>
          <div id="aipMorphOut" class="report" aria-live="polite"></div>
        </div>
        <div class="panel card" id="aipEvo">
          <div class="ph"><b data-i="evoT"></b></div>
          <p class="note small" data-i="evoSub"></p>
          <div class="grid2"><label class="lbl"><span data-i="evoSrc"></span><select id="aipEvoSrc" class="inp"></select></label><label class="lbl"><span data-i="evoSeed"></span><input id="aipEvoSeed" class="inp" type="number" min="1" step="1" inputmode="numeric"></label></div>
          <div class="row"><button id="aipEvoGo" class="btn primary" data-i="evoGo"></button><button id="aipEvoAll" class="btn" data-i="evoAddAll" disabled></button></div>
          <div id="aipEvoOut" class="report" aria-live="polite"></div>
        </div>
      </div>`;
    host.appendChild(box);
    $$('[data-i]', box).forEach(el => el.textContent = t(el.dataset.i));
    $$('[data-pl]', box).forEach(el => el.placeholder = t(el.dataset.pl));
    const d = new Date(); $('#aipEvoSeed').value = d.getFullYear() * 1000 + (d.getMonth() + 1) * 40 + d.getDate();
    this.bind(); this.built = true; this.refresh();
  },
  refresh() {
    if (!this.built) return;
    const keepSel = (el, html) => { if (!el) return; const v = el.value; el.innerHTML = html; if (v && [...el.options].some(o => o.value === v)) el.value = v; };
    keepSel($('#aipMorphTo'), Object.entries(GENRES).map(([k, g]) => `<option value="${k}">${esc(lname(g))}</option>`).join(''));
    if ($('#aipMorphTo') && !$('#aipMorphTo').dataset.set) { const gs = Object.keys(GENRES); $('#aipMorphTo').value = gs[(gs.indexOf(P.genre) + 1) % gs.length]; $('#aipMorphTo').dataset.set = '1'; }
    const insts = ['santur', 'piano', 'pluck', 'lead', 'kalimba', 'ney', 'kamancheh', 'setar', 'strings', 'epiano', 'marimba', 'bell', 'sing_nava', 'sing_sima', 'sing_kian', 'sing_aria'].filter(i => INST_NAMES[i]);
    keepSel($('#aipHumInst'), insts.map(i => `<option value="${i}">${esc(nm(INST_NAMES[i]))}</option>`).join(''));
    if ($('#aipHumInst') && !$('#aipHumInst').dataset.set) { $('#aipHumInst').value = SCALES[P.scale] && SCALES[P.scale].g !== 'w' ? 'santur' : 'pluck'; $('#aipHumInst').dataset.set = '1'; }
    keepSel($('#aipEvoSrc'), this.evoSources().map(i => `<option value="${esc(i.id)}">${esc(nm(i.name))}</option>`).join(''));
    this.renderEvoList();
  },
  renderEvoList() {
    const el = $('#aipEvoOut'); if (!el) return;
    if (!this.evo.list.length) { el.innerHTML = ''; return; }
    el.innerHTML = `<div class="libl">${this.evo.list.map((it, k) => `<div class="li" data-k="${k}"><button class="li-play" data-a="play" aria-label="${esc(t('preview'))}">▶</button><span class="li-n">${esc(nm(it.name))}</span><button class="btn sm" data-a="track">${esc(t('evoToTrack'))}</button><button class="li-add" data-a="add" aria-label="${esc(t('added'))}">+</button></div>`).join('')}</div>`;
  },
  afterProviders() {
    const pv = $('#providers'); if (!pv) return;
    let n = $('#aipProvNote');
    if (!n) { n = document.createElement('div'); n.id = 'aipProvNote'; pv.insertAdjacentElement('afterend', n); }
    n.innerHTML = `<p class="note small">${esc(t('provNote'))}</p><p class="note small"><b>${esc(t('provKeys'))}</b></p>`;
    this.refresh();
  },
  bind() {
    const on = (id, ev, fn) => { const el = $(id); if (el) el.addEventListener(ev, fn); };
    on('#aipHumRec', 'click', () => this.humStart());
    on('#aipHumFile', 'change', e => { this.humFile(e.target.files[0]); e.target.value = ''; });
    on('#aipHumPlay', 'click', () => this.humPreview());
    on('#aipHumWrite', 'click', () => { ensureCtx(); this.humWrite(); });
    ['#aipHumSnap', '#aipHumFirst'].forEach(id => on(id, 'change', () => { if (this.hum.raw && this.hum.raw.length) this.humAnalyze2(); }));
    on('#aipPromptGo', 'click', async () => { const b = $('#aipPromptGo'); b.disabled = true; try { await this.promptSong($('#aipPromptIn').value, { singer: $('#aipPromptSinger').checked || undefined }); } catch (e) { toast(t('aiError') + ' ' + (e.message || ''), 'warn'); } finally { b.disabled = false; } });
    on('#aipPromptIn', 'keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#aipPromptGo').click(); } });
    on('#aipMorphGo', 'click', () => { ensureCtx(); this.morph($('#aipMorphTo').value); });
    on('#aipEvoGo', 'click', async () => {
      const b = $('#aipEvoGo'), src = LIB.find($('#aipEvoSrc').value); if (!src) return;
      b.disabled = true; $('#aipEvoOut').textContent = t('evoRendering') + '…';
      try { await this.evolve(src, $('#aipEvoSeed').value, 8); this.renderEvoList(); $('#aipEvoAll').disabled = !this.evo.list.length; toast(this.evo.list.length + ' ' + t('evoReady')); }
      catch (e) { $('#aipEvoOut').textContent = t('aiError') + ' ' + (e.message || ''); } finally { b.disabled = false; }
    });
    on('#aipEvoAll', 'click', () => { this.addToLibrary(this.evo.list); toast(t('evoAdded') + ' · ' + this.evo.list.length); this.refresh(); });
    on('#aipEvoOut', 'click', e => {
      const btn = e.target.closest('[data-a]'), row = e.target.closest('[data-k]'); if (!btn || !row) return;
      const it = this.evo.list[+row.dataset.k]; if (!it) return;
      if (btn.dataset.a === 'play') this.preview(it.voice);
      if (btn.dataset.a === 'add') { this.addToLibrary([it]); toast(t('evoAdded')); this.refresh(); }
      if (btn.dataset.a === 'track') { ensureCtx(); this.addEvoTrack(it); }
    });
  },
  humAnalyze2() { if (this.hum.raw) this.humAnalyze(null, 0, this.hum.raw); },
};

/* ---------- Hooks into the existing hub (wrappers; ai.js stays unchanged) ---------- */
AI.provStatus = function (p) {
  if (p.id === 'amy') return ['live', t('stLive')];
  if (p.id === 'claude') return this.sample ? ['live', t('stLive')] : AIP.inClaude ? ['wait', t('stClaudeWait')] : ['off', t('stOnlyClaude')];
  if (p.kind === 'connector' && AIP.inClaude) return ['link', t('stConnector')];
  return ['off', t('stNeedKey')];
};
(function wrapHub() {
  const rp = AI.renderProviders;
  AI.renderProviders = function () { rp.apply(this, arguments); try { AIP.afterProviders(); } catch (e) { } };
  const dp = AI.dailyPack;
  AI.dailyPack = function () { dp.apply(this, arguments); try { AIP.dailyExtras(); AIP.restoreEvo(); } catch (e) { } };
  const tl = AI.tools;
  AI.tools = function () {
    const list = tl.apply(this, arguments);
    list.push(
      { name: 'one_prompt_song', description: 'Make a whole new song (with arrangement) from a short description in Persian or English, e.g. genre, mood, bpm, key, and whether a virtual singer with original lyrics is wanted.', inputSchema: { type: 'object', properties: { prompt: { type: 'string' }, singer: { type: 'boolean' } }, required: ['prompt'] }, execute: async ({ prompt, singer }) => { const r = await AIP.promptSong(prompt, { singer, useClaude: false }); return { ok: !!r, title: P.title, tracks: P.tracks.length }; } },
      { name: 'style_morph', description: 'Rebuild drums, bass and chords in another genre while keeping key, tempo and melody. genre one of: ' + Object.keys(GENRES).join(', '), inputSchema: { type: 'object', properties: { genre: { type: 'string' } }, required: ['genre'] }, execute: ({ genre }) => { if (!GENRES[genre]) throw new Error('unknown genre'); const r = AIP.morph(genre); return { ok: true, ...r }; } },
    );
    return list;
  };
})();
/* Evolved samples are re-rendered on demand; lyric phrases live in the project (P.lyrics) and are registered when first needed */
if (typeof voiceFn === 'function') {
  const vf = voiceFn;
  voiceFn = function (id) {
    if (typeof id === 'string' && id.startsWith('vphr:')) {
      const ph = id.split(':')[2];
      if (!PHRASE_LIB[ph]) { const L = P && P.lyrics && P.lyrics[ph]; if (L && Array.isArray(L.s)) PHRASE_LIB[ph] = L; else return null; }
    }
    if (typeof id === 'string' && id.startsWith('user:evo:') && !USER_BUFS[id] && AIP.evo.recipes[id]) AIP.renderEvo(id, AIP.evo.recipes[id]);
    return vf(id);
  };
}
/* On-device chat: "morph to techno" / «سبک رو تکنو کن» */
if (typeof localAgent === 'function') {
  const la = localAgent;
  localAgent = function (text) {
    const s = String(text || '').toLowerCase();
    if (/morph|restyle|change (the )?style|مورف|تغییر سبک|سبکشو|سبکش رو|سبک رو|سبک را/.test(s)) { const g = AIP.parsePrompt(text).genre; if (g) { AIP.morph(g); return t('morphDone') + ': ' + lname(GENRES[g]); } }
    return la(text);
  };
}
document.addEventListener('DOMContentLoaded', () => {
  try { AIP.build(); AIP.afterProviders(); AIP.restoreEvo(); } catch (e) { console.warn('ai_plus', e); }
});
