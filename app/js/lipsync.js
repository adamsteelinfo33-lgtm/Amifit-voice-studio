/* Amifit voice Studio — lip-sync: animate a mouth on a photo or video from audio energy / spectrum or from speech word timing; record as video */
'use strict';
const LIPSYNC = {
  img: null, video: null, mouth: null, size: 60, open: 0, shape: 'a', src: null, an: null, speech: null, rec: null, raf: 0, style: 'natural',
  /* smoothed viseme weights (0..1): open = jaw, round = o/u lips, wide = e/i spread */
  vis: { open: 0, round: 0, wide: 0 }, track: false, manual: false, detBusy: false, frame: 0, detMethod: '',
  init() {
    const cv = $('#lipCanvas'); this.cv = cv; this.g = cv.getContext('2d');
    /* Manual placement: tap to place, drag to move (mouse, touch and pen) */
    const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * cv.width, y: (e.clientY - r.top) / r.height * cv.height }; };
    cv.onpointerdown = e => { this.drag = true; this.manual = true; this.mouth = at(e); $('#lipHint').hidden = true; try { cv.setPointerCapture(e.pointerId); } catch (er) { } };
    cv.onpointermove = e => { if (this.drag) this.mouth = at(e); };
    cv.onpointerup = cv.onpointercancel = () => { this.drag = false; };
    $('#lipFile').onchange = e => this.loadMedia(e.target.files[0]);
    $('#lipAudio').onchange = async e => { const f = e.target.files[0]; if (!f) return; ensureCtx(); try { this.useBuffer(await ctx.decodeAudioData(await f.arrayBuffer())); toast(t('fileLoaded')); } catch (er) { toast(t('decodeFail'), 'warn'); } };
    $('#lipSize').oninput = e => this.size = +e.target.value;
    $('#lipStyle').onchange = e => this.style = e.target.value;
    $('#lipPlay').onclick = () => this.start();
    $('#lipStop').onclick = () => this.stopAll();
    $('#lipRec').onclick = () => this.record();
    $('#lipMix').onclick = () => { ensureCtx(); this.an = MIX.an; this.src = 'mix'; toast(t('lipMixOn')); };
    this.loop();
  },
  loadMedia(f) {
    if (!f) return; const url = URL.createObjectURL(f);
    if (f.type.startsWith('video')) { const v = document.createElement('video'); v.src = url; v.muted = true; v.loop = true; v.playsInline = true; v.onloadeddata = () => { this.video = v; this.img = null; this.fit(v.videoWidth, v.videoHeight); v.play(); this.autoDetect(); }; }
    else { const im = new Image(); im.onload = () => { this.img = im; this.video = null; this.fit(im.width, im.height); this.autoDetect(); }; im.src = url; }
    $('#lipHint').hidden = false;
  },
  fit(w, h) { const s = Math.min(960 / w, 720 / h, 1.5); this.cv.width = Math.round(w * s); this.cv.height = Math.round(h * s); this.mouth = null; this.manual = false; },
  /* Automatic mouth placement: browser FaceDetector (Shape Detection API) when present, otherwise a skin-tone heuristic.
     Async and throttled, never blocks the animation frame. quiet = no toast (used by video tracking). */
  async autoDetect(quiet) {
    const media = this.video || this.img; if (!media || this.detBusy) return null;
    this.detBusy = true; let res = null;
    try {
      const mw = this.video ? media.videoWidth : (media.naturalWidth || media.width), mh = this.video ? media.videoHeight : (media.naturalHeight || media.height);
      const sx = this.cv.width / mw, sy = this.cv.height / mh;
      if ('FaceDetector' in window) {
        try {
          const fd = this._fd || (this._fd = new FaceDetector({ maxDetectedFaces: 1, fastMode: true }));
          const faces = await fd.detect(media);
          if (faces && faces[0]) {
            const f = faces[0], bb = f.boundingBox, lm = (f.landmarks || []).find(l => l.type === 'mouth');
            let mx = bb.x + bb.width / 2, my = bb.y + bb.height * 0.78;
            if (lm && lm.locations && lm.locations.length) { mx = lm.locations.reduce((a, p) => a + p.x, 0) / lm.locations.length; my = lm.locations.reduce((a, p) => a + p.y, 0) / lm.locations.length; }
            res = { x: mx * sx, y: my * sy, size: bb.width * sx * 0.42, method: 'face' };
          }
        } catch (e) { this._fd = null; }
      }
      if (!res) res = this.skinDetect(media, mw, mh);
    } catch (e) { res = null; }
    this.detBusy = false;
    if (res) {
      if (this.mouth && quiet) { this.mouth.x += (res.x - this.mouth.x) * 0.5; this.mouth.y += (res.y - this.mouth.y) * 0.5; }
      else this.mouth = { x: res.x, y: res.y };
      if (!quiet) { this.size = clamp(Math.round(res.size), 16, 220); const sz = $('#lipSize'); if (sz) sz.value = this.size; }
      this.detMethod = res.method; const h = $('#lipHint'); if (h) h.hidden = true;
    }
    if (!quiet) toast(t(res ? (res.method === 'face' ? 'lipAutoFace' : 'lipAutoSkin') : 'lipAutoNone'), res ? '' : 'warn');
    return res;
  },
  /* Fallback: largest skin-coloured region (YCbCr rule) on a small copy; mouth = reddest row in its lower part */
  skinDetect(media, mw, mh) {
    const W = 96, H = Math.max(24, Math.round(96 * mh / mw));
    const oc = this._sc || (this._sc = document.createElement('canvas')); oc.width = W; oc.height = H;
    const g = oc.getContext('2d', { willReadFrequently: true }); g.drawImage(media, 0, 0, W, H);
    const px = g.getImageData(0, 0, W, H).data, skin = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      const r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2];
      const cb = 128 - 0.1687 * r - 0.3313 * gg + 0.5 * b, cr = 128 + 0.5 * r - 0.4187 * gg - 0.0813 * b;
      skin[i] = cb > 77 && cb < 127 && cr > 135 && cr < 175 && r > 60 && r > b ? 1 : 0;
    }
    const seen = new Uint8Array(W * H), q = new Int32Array(W * H); let best = null;
    for (let s0 = 0; s0 < W * H; s0++) {
      if (!skin[s0] || seen[s0]) continue;
      let h = 0, tl = 0; q[tl++] = s0; seen[s0] = 1; let x0 = W, y0 = H, x1 = 0, y1 = 0, n = 0;
      while (h < tl) { const p = q[h++], x = p % W, y = (p / W) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (const nb of [p - 1, p + 1, p - W, p + W]) { if (nb < 0 || nb >= W * H || seen[nb] || !skin[nb]) continue; if ((nb === p - 1 && x === 0) || (nb === p + 1 && x === W - 1)) continue; seen[nb] = 1; q[tl++] = nb; } }
      if (n > W * H * 0.015 && (!best || n > best.n)) best = { n, x0, y0, x1, y1 };
    }
    if (!best) return null;
    const fw = best.x1 - best.x0 + 1, fh = Math.min(best.y1 - best.y0 + 1, Math.round(fw * 1.35)), cx = (best.x0 + best.x1) / 2;
    let bestRow = best.y0 + fh * 0.76, bestRed = -1;
    for (let y = Math.round(best.y0 + fh * 0.6); y <= Math.min(H - 1, Math.round(best.y0 + fh * 0.9)); y++) {
      let red = 0, k = 0; for (let x = Math.round(cx - fw * 0.2); x <= Math.round(cx + fw * 0.2); x++) { if (x < 0 || x >= W) continue; const i = (y * W + x) * 4; red += px[i] / (px[i + 1] + px[i + 2] + 1); k++; }
      if (k && red / k > bestRed) { bestRed = red / k; bestRow = y; }
    }
    const sx = this.cv.width / W, sy = this.cv.height / H;
    return { x: cx * sx, y: bestRow * sy, size: fw * sx * 0.4, method: 'skin' };
  },
  useBuffer(buf) { this.buf = buf; this.src = 'buffer'; $('#lipSrc').textContent = t('lipSrcAudio') + ' · ' + fmtTime(buf.duration); },
  useSpeech(ph) { this.speech = ph; this.src = 'speech'; $('#lipSrc').textContent = t('lipSrcSpeech') + ' · ' + ph.text.slice(0, 40); },
  start() {
    ensureCtx(); if (this.video) this.video.play();
    if (this.src === 'buffer' && this.buf) {
      try { this.node && this.node.stop(); } catch (e) { }
      const s = ctx.createBufferSource(); s.buffer = this.buf; const an = ctx.createAnalyser(); an.fftSize = 1024; s.connect(an); an.connect(MIX.bus);
      /* no direct link to recDest: the recorder already taps MIX.out, which carries this source (avoids doubled audio) */
      s.start(); this.node = s; this.an = an; s.onended = () => { if (this.node === s) { this.an = null; this.open = 0; } };
    } else if (this.src === 'speech' && this.speech) VOICES.speakPhrase(this.speech);
    else if (this.src !== 'mix') toast(t('lipNeedSrc'), 'warn');
  },
  stopAll() { try { this.node && this.node.stop(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } this.an = this.src === 'mix' ? null : this.an; this.timeline = null; if (this.rec && this.rec.state === 'recording') this.rec.stop(); },
  /* Speech engines expose word boundaries but not audio: build a viseme timeline from the text */
  speechStart(text, rate) { this.timeline = { t0: performance.now(), text, rate, idx: 0 }; },
  onBoundary(e, text) { if (this.timeline) { this.timeline.idx = e.charIndex; this.timeline.tb = performance.now(); } },
  speechEnd() { this.timeline = null; },
  visemeFromText() {
    const tl = this.timeline; if (!tl) return 0;
    const cps = 13 * tl.rate, elapsed = (performance.now() - (tl.tb || tl.t0)) / 1000, i = tl.idx + Math.floor(elapsed * cps);
    const ch = (tl.text[i] || ' ').toLowerCase();
    if ('aاآَ'.includes(ch)) { this.shape = 'a'; return 1; }
    if ('oouوُ'.includes(ch)) { this.shape = 'o'; return 0.7; }
    if ('eiyیيِه'.includes(ch)) { this.shape = 'e'; return 0.55; }
    if ('mbpمبپ'.includes(ch)) { this.shape = 'm'; return 0; }
    if (ch === ' ' || '.,!?،؟'.includes(ch)) return 0.05;
    return 0.3 + Math.random() * 0.2;
  },
  level() {
    if (this.timeline) { const v = this.visemeFromText(); this._tw = { a: [0, 0.15], o: [0.9, 0], e: [0, 0.9], m: [0, 0] }[this.shape] || [0, 0]; return v; }
    this._tw = null;
    if (!this.an) return 0;
    const n = this.an.fftSize, b = this._tb && this._tb.length === n ? this._tb : (this._tb = new Float32Array(n)); this.an.getFloatTimeDomainData(b);
    let s = 0; for (let i = 0; i < n; i++) s += b[i] * b[i]; const rms = Math.sqrt(s / n);
    const fb = this.an.frequencyBinCount, f = this._fb && this._fb.length === fb ? this._fb : (this._fb = new Uint8Array(fb)); this.an.getByteFrequencyData(f);
    /* band energies by frequency (not bin index), so any fftSize / sample rate works:
       lo 150–900 Hz (F1, jaw), mid 900–1700 (F2 of back vowels o/u), hi 1700–3500 (F2/F3 of front vowels e/i) */
    const hz = this.an.context.sampleRate / n, band = (a, z) => { let e = 0; for (let i = Math.max(1, Math.round(a / hz)); i <= Math.min(fb - 1, Math.round(z / hz)); i++) e += f[i] * f[i]; return e; };
    const lo = band(150, 900), mid = band(900, 1700), hi = band(1700, 3500), tot = lo + mid + hi + 1;
    const wide = clamp((hi / tot - 0.12) * 3, 0, 1), round = clamp((lo / tot - 0.62) * 3.2, 0, 1) * (1 - wide);
    this._tw = [round, wide];
    this.shape = wide > 0.5 ? 'e' : round > 0.5 ? 'o' : 'a';
    return clamp((rms - 0.01) * 7, 0, 1);
  },
  /* attack fast, release slower: no jitter, but consonant closures still show */
  smoothVis(open) {
    const v = this.vis, tw = this._tw || [0, 0], sm = (k, tg) => { v[k] += (tg - v[k]) * (tg > v[k] ? 0.5 : 0.2); };
    sm('open', open); sm('round', tw[0]); sm('wide', tw[1]);
  },
  loop() {
    requestAnimationFrame(() => this.loop());
    if ($('#v-lipsync').hidden) return;
    const g = this.g, cv = this.cv, W = cv.width, H = cv.height;
    g.fillStyle = '#0b0e14'; g.fillRect(0, 0, W, H);
    const media = this.video || this.img;
    if (media) g.drawImage(media, 0, 0, W, H); else { g.fillStyle = '#ffffff55'; g.font = '18px Vazirmatn, sans-serif'; g.textAlign = 'center'; g.fillText(t('lipEmpty'), W / 2, H / 2); }
    const target = this.level(); this.smoothVis(target); this.open = this.vis.open;
    /* video face tracking: re-detect about 3x per second, async (no blocking work in the frame) */
    if (this.video && this.track && !this.manual && !this.detBusy && (++this.frame % 20 === 0)) this.autoDetect(true);
    if (!media || !this.mouth) return;
    const { x, y } = this.mouth, w = this.size, o = this.open, V = this.vis;
    const wide = clamp(0.95 + V.wide * 0.3 - V.round * 0.35, 0.55, 1.3);
    const hgt = w * 0.55 * o * (1 + V.round * 0.15);
    g.save();
    if (this.style === 'puppet') this.drawPuppet(g, x, y, w, wide, hgt, W, H);
    else if (this.style === 'neon') this.drawNeon(g, x, y, w, wide, hgt, o);
    else if (this.style === 'natural') {
      // sample skin tone just below the mouth to repaint the jaw drop
      const px = g.getImageData(clamp(Math.round(x), 0, W - 1), clamp(Math.round(y + w * 0.6), 0, H - 1), 1, 1).data;
      g.fillStyle = `rgb(${px[0]},${px[1]},${px[2]})`; g.beginPath(); g.ellipse(x, y + hgt * 0.35, w * wide * 0.62, w * 0.25 + hgt * 0.6, 0, 0, Math.PI * 2); g.fill();
      if (o > 0.04) {
        g.fillStyle = '#2a0b10'; g.beginPath(); g.ellipse(x, y + hgt * 0.15, w * wide * 0.48, Math.max(1, hgt * 0.5), 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#f2ece4'; g.fillRect(x - w * wide * 0.3, y + hgt * 0.15 - hgt * 0.5 + 1, w * wide * 0.6, Math.min(hgt * 0.18, 6));
        g.fillStyle = '#b5474f'; g.beginPath(); g.ellipse(x, y + hgt * 0.45, w * wide * 0.25, Math.max(1, hgt * 0.12), 0, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = `rgba(${px[0] * 0.55 | 0},${px[1] * 0.4 | 0},${px[2] * 0.4 | 0},0.9)`; g.lineWidth = Math.max(2, w * 0.06);
      g.beginPath(); g.ellipse(x, y + hgt * 0.15, w * wide * 0.5, Math.max(1.5, hgt * 0.52), 0, 0, Math.PI * 2); g.stroke();
    } else {
      g.fillStyle = '#111'; g.strokeStyle = '#ff5d73'; g.lineWidth = 4;
      g.beginPath(); g.ellipse(x, y, w * wide * 0.5, Math.max(3, hgt * 0.6), 0, 0, Math.PI * 2); g.fill(); g.stroke();
      if (o > 0.2) { g.fillStyle = '#ff5d73'; g.beginPath(); g.ellipse(x, y + hgt * 0.3, w * 0.22, hgt * 0.15, 0, 0, Math.PI * 2); g.fill(); }
    }
    g.restore();
  },
  /* Puppet: the chin area below the mouth drops like a hinged jaw */
  drawPuppet(g, x, y, w, wide, hgt, W, H) {
    const drop = Math.round(hgt * 0.7), bw = Math.round(w * wide * 1.1), sx = Math.max(0, Math.round(x - bw / 2)), sy = Math.round(y), sh = Math.round(Math.min(H - sy, w * 1.2));
    if (drop > 1 && sh > 2 && bw > 2) {
      g.drawImage(this.cv, sx, sy, bw, sh - drop, sx, sy + drop, bw, sh - drop);
      g.fillStyle = '#1c0609'; g.beginPath(); g.ellipse(x, sy + drop / 2, bw / 2, drop / 2 + 1, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#a63c47'; g.beginPath(); g.ellipse(x, sy + drop * 0.8, bw * 0.28, Math.max(1, drop * 0.18), 0, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(40,10,10,0.85)'; g.lineWidth = Math.max(2, w * 0.05);
    g.beginPath(); g.moveTo(x - bw / 2, sy); g.lineTo(x + bw / 2, sy); g.stroke();
    g.beginPath(); g.moveTo(x - bw / 2, sy); g.lineTo(x - bw / 2, sy + drop + w * 0.5); g.moveTo(x + bw / 2, sy); g.lineTo(x + bw / 2, sy + drop + w * 0.5); g.globalAlpha = 0.35; g.stroke();
  },
  /* Neon: glowing outline that shifts colour with loudness */
  drawNeon(g, x, y, w, wide, hgt, o) {
    const hue = (200 + o * 140 + performance.now() / 40) % 360, col = `hsl(${hue},100%,62%)`;
    g.fillStyle = 'rgba(5,5,20,0.75)'; g.beginPath(); g.ellipse(x, y, w * wide * 0.5, Math.max(2, hgt * 0.55), 0, 0, Math.PI * 2); g.fill();
    g.shadowColor = col; g.shadowBlur = 14; g.strokeStyle = col; g.lineWidth = Math.max(2, w * 0.05);
    g.beginPath(); g.ellipse(x, y, w * wide * 0.5, Math.max(2, hgt * 0.55), 0, 0, Math.PI * 2); g.stroke();
    if (o > 0.15) { g.lineWidth = Math.max(1, w * 0.025); g.beginPath(); for (let k = -2; k <= 2; k++) { const tx = x + k * w * wide * 0.12; g.moveTo(tx, y - hgt * 0.5); g.lineTo(tx, y - hgt * 0.3); } g.stroke(); }
    g.shadowBlur = 0;
  },
  record() {
    if (!this.cv.captureStream || !window.MediaRecorder) return toast(t('recUnsupported'), 'warn');
    ensureCtx();
    if (this.rec && this.rec.state === 'recording') { this.rec.stop(); return; }
    if (this.src === 'speech') toast(t('vpLipSpeechRec'), 'warn');
    const vs = this.cv.captureStream(30); this.recDest = ctx.createMediaStreamDestination();
    MIX.out.connect(this.recDest);
    const stream = new MediaStream([...vs.getVideoTracks(), ...this.recDest.stream.getAudioTracks()]);
    const mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
    const chunks = []; this.rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    this.rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    this.rec.onstop = () => { $('#lipRec').classList.remove('on'); try { MIX.out.disconnect(this.recDest); } catch (e) { } this.recDest = null; const blob = new Blob(chunks, { type: 'video/webm' }); saveFile('amy-lipsync.webm', blob); };
    this.rec.start(); $('#lipRec').classList.add('on'); this.start(); toast(t('recStarted'));
  },
};
