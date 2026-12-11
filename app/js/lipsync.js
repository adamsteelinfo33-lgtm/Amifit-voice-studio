/* Amifit voice Studio — lip-sync: animate a mouth on a photo or video from audio energy / spectrum or from speech word timing; record as video */
'use strict';
const LIPSYNC = {
  img: null, video: null, mouth: null, size: 60, open: 0, shape: 'a', src: null, an: null, speech: null, rec: null, raf: 0, style: 'natural',
  init() {
    const cv = $('#lipCanvas'); this.cv = cv; this.g = cv.getContext('2d');
    cv.onclick = e => { const r = cv.getBoundingClientRect(); this.mouth = { x: (e.clientX - r.left) / r.width * cv.width, y: (e.clientY - r.top) / r.height * cv.height }; $('#lipHint').hidden = true; };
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
    if (f.type.startsWith('video')) { const v = document.createElement('video'); v.src = url; v.muted = true; v.loop = true; v.playsInline = true; v.onloadeddata = () => { this.video = v; this.img = null; this.fit(v.videoWidth, v.videoHeight); v.play(); }; }
    else { const im = new Image(); im.onload = () => { this.img = im; this.video = null; this.fit(im.width, im.height); }; im.src = url; }
    $('#lipHint').hidden = false;
  },
  fit(w, h) { const s = Math.min(960 / w, 720 / h, 1.5); this.cv.width = Math.round(w * s); this.cv.height = Math.round(h * s); this.mouth = null; },
  useBuffer(buf) { this.buf = buf; this.src = 'buffer'; $('#lipSrc').textContent = t('lipSrcAudio') + ' · ' + fmtTime(buf.duration); },
  useSpeech(ph) { this.speech = ph; this.src = 'speech'; $('#lipSrc').textContent = t('lipSrcSpeech') + ' · ' + ph.text.slice(0, 40); },
  start() {
    ensureCtx(); if (this.video) this.video.play();
    if (this.src === 'buffer' && this.buf) {
      try { this.node && this.node.stop(); } catch (e) { }
      const s = ctx.createBufferSource(); s.buffer = this.buf; const an = ctx.createAnalyser(); an.fftSize = 1024; s.connect(an); an.connect(MIX.bus);
      if (this.recDest) an.connect(this.recDest);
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
    if (this.timeline) return this.visemeFromText();
    if (!this.an) return 0;
    const n = this.an.fftSize, b = new Float32Array(n); this.an.getFloatTimeDomainData(b);
    let s = 0; for (let i = 0; i < n; i++) s += b[i] * b[i]; const rms = Math.sqrt(s / n);
    const f = new Uint8Array(this.an.frequencyBinCount); this.an.getByteFrequencyData(f);
    let lo = 0, hi = 0; for (let i = 2; i < 20; i++) lo += f[i]; for (let i = 30; i < 90; i++) hi += f[i];
    this.shape = hi > lo * 1.3 ? 'e' : lo > hi * 2 ? 'o' : 'a';
    return clamp((rms - 0.01) * 7, 0, 1);
  },
  loop() {
    requestAnimationFrame(() => this.loop());
    if ($('#v-lipsync').hidden) return;
    const g = this.g, cv = this.cv, W = cv.width, H = cv.height;
    g.fillStyle = '#0b0e14'; g.fillRect(0, 0, W, H);
    const media = this.video || this.img;
    if (media) g.drawImage(media, 0, 0, W, H); else { g.fillStyle = '#ffffff55'; g.font = '18px Vazirmatn, sans-serif'; g.textAlign = 'center'; g.fillText(t('lipEmpty'), W / 2, H / 2); }
    const target = this.level(); this.open += (target - this.open) * 0.45;
    if (!media || !this.mouth) return;
    const { x, y } = this.mouth, w = this.size, o = this.open;
    const wide = this.shape === 'e' ? 1.15 : this.shape === 'o' ? 0.7 : this.shape === 'm' ? 1 : 0.95;
    const hgt = w * 0.55 * o * (this.shape === 'o' ? 1.1 : 1);
    g.save();
    if (this.style === 'natural') {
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
  record() {
    if (!this.cv.captureStream || !window.MediaRecorder) return toast(t('recUnsupported'), 'warn');
    ensureCtx();
    if (this.rec && this.rec.state === 'recording') { this.rec.stop(); return; }
    const vs = this.cv.captureStream(30); this.recDest = ctx.createMediaStreamDestination();
    MIX.out.connect(this.recDest);
    const stream = new MediaStream([...vs.getVideoTracks(), ...this.recDest.stream.getAudioTracks()]);
    const mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
    const chunks = []; this.rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    this.rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    this.rec.onstop = () => { $('#lipRec').classList.remove('on'); try { MIX.out.disconnect(this.recDest); } catch (e) { } const blob = new Blob(chunks, { type: 'video/webm' }); saveFile('amy-lipsync.webm', blob); };
    this.rec.start(); $('#lipRec').classList.add('on'); this.start(); toast(t('recStarted'));
  },
};
