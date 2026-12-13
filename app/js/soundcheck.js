/* Amifit voice Studio: sound check.
   Plays two short beeps (one straight to the speakers, one through the studio mixer), measures the mixer level,
   and shows what the browser reports about the audio device, with plain steps for the usual causes of
   "music is silent but spoken voices still play" on Windows: a muted tab, the browser muted in the
   Windows volume mixer, or the browser sent to another output device (spoken voices use Windows' own
   speech service, so they keep playing in all three cases). */
'use strict';
Object.assign(T.fa, {
  sndCheck: 'تست صدا', sndBeep1: 'بوق ۱: مستقیم به بلندگو', sndBeep2: 'بوق ۲: از داخل میکسر استودیو', sndPlaying: 'دو بوق کوتاه پخش می‌شود…',
  sndHeard: 'بوق‌ها را شنیدی؟', sndYes: 'بله، شنیدم', sndNo: 'نه، هیچ صدایی نیامد', sndOk: 'صدا درست کار می‌کند. حالا Play را بزن.',
  sndMixerOk: 'میکسر سالم است (سطح سیگنال: {v})', sndMixerBad: 'میکسر سیگنالی نداد؛ گزارش زیر را برای ما بفرست.',
  sndFixTitle: 'صدا از مرورگر بیرون نمی‌آید. صدای گوینده‌ها از سرویس خود ویندوز پخش می‌شود و برای همین کار می‌کند، ولی موسیقی از خود مرورگر. این‌ها را چک کن:',
  sndFix1: 'روی تب این سایت کلیک راست کن؛ اگر «Unmute site» یا «صدای سایت را وصل کن» دیدی، بزن.',
  sndFix2: 'روی آیکون بلندگوی ویندوز کلیک راست کن ← Open Volume mixer؛ اسلایدر Chrome یا Edge را بالا ببر و بی‌صدا نباشد.',
  sndFix3: 'Settings ← System ← Sound ← App volume and device preferences: خروجی Chrome یا Edge را روی Default بگذار.',
  sndFix4: 'اگر هدفون یا اسپیکر بلوتوث وصل یا قطع کرده‌ای، مرورگر را کامل ببند و دوباره باز کن.',
  sndReport: 'گزارش فنی (برای پشتیبانی)', sndCopy: 'کپی گزارش', sndCopied: 'گزارش کپی شد', sndSilentHint: 'موسیقی پخش می‌شود ولی شاید صدایش به بلندگو نرسد. «تست صدا» را بزن.',
});
Object.assign(T.en, {
  sndCheck: 'Sound check', sndBeep1: 'Beep 1: straight to the speakers', sndBeep2: 'Beep 2: through the studio mixer', sndPlaying: 'Playing two short beeps…',
  sndHeard: 'Did you hear the beeps?', sndYes: 'Yes, I heard them', sndNo: 'No, nothing', sndOk: 'Sound works. Press Play now.',
  sndMixerOk: 'Mixer is fine (signal level: {v})', sndMixerBad: 'The mixer gave no signal; please send us the report below.',
  sndFixTitle: 'Sound is not leaving the browser. Spoken voices use Windows’ own speech service, so they still play, but music comes from the browser itself. Check:',
  sndFix1: 'Right-click this site’s tab; if you see “Unmute site”, click it.',
  sndFix2: 'Right-click the Windows speaker icon → Open Volume mixer; raise the Chrome or Edge slider and make sure it is not muted.',
  sndFix3: 'Settings → System → Sound → App volume and device preferences: set Chrome or Edge output to Default.',
  sndFix4: 'If you plugged in or removed Bluetooth headphones or speakers, fully close and reopen the browser.',
  sndReport: 'Technical report (for support)', sndCopy: 'Copy report', sndCopied: 'Report copied', sndSilentHint: 'Music is playing but may not reach your speakers. Press “Sound check”.',
});
if (T.de) Object.assign(T.de, {
  sndCheck: 'Soundtest', sndBeep1: 'Piep 1: direkt zu den Lautsprechern', sndBeep2: 'Piep 2: über das Studio-Mischpult', sndPlaying: 'Zwei kurze Pieptöne werden gespielt…',
  sndHeard: 'Hast du die Pieptöne gehört?', sndYes: 'Ja, gehört', sndNo: 'Nein, nichts', sndOk: 'Ton funktioniert. Drück jetzt Play.',
  sndMixerOk: 'Mischpult ist in Ordnung (Pegel: {v})', sndMixerBad: 'Das Mischpult liefert kein Signal; bitte schick uns den Bericht unten.',
  sndFixTitle: 'Der Ton kommt nicht aus dem Browser. Gesprochene Stimmen nutzen den Sprachdienst von Windows und laufen deshalb weiter, die Musik kommt aber aus dem Browser selbst. Prüfe:',
  sndFix1: 'Rechtsklick auf den Tab dieser Seite; steht dort „Website-Ton aktivieren“, klicke darauf.',
  sndFix2: 'Rechtsklick auf das Lautsprechersymbol von Windows → Lautstärkemixer öffnen; Chrome bzw. Edge hochziehen und nicht stumm.',
  sndFix3: 'Einstellungen → System → Sound → App-Lautstärke- und Geräteeinstellungen: Ausgabe von Chrome bzw. Edge auf Standard.',
  sndFix4: 'Wenn du Bluetooth-Kopfhörer oder -Lautsprecher verbunden oder getrennt hast, Browser ganz schließen und neu öffnen.',
  sndReport: 'Technischer Bericht (für den Support)', sndCopy: 'Bericht kopieren', sndCopied: 'Bericht kopiert', sndSilentHint: 'Musik läuft, erreicht aber evtl. die Lautsprecher nicht. Drück „Soundtest“.',
});

const SOUNDCHECK = {
  level() { if (!MIX || !MIX.an) return 0; const a = new Float32Array(MIX.an.fftSize); MIX.an.getFloatTimeDomainData(a); let p = 0; for (const v of a) { const x = Math.abs(v); if (x > p) p = x; } return p; },
  beep(dest, at, freq) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.35, at + 0.02); g.gain.setValueAtTime(0.35, at + 0.45); g.gain.linearRampToValueAtTime(0, at + 0.5);
    o.connect(g); g.connect(dest); o.start(at); o.stop(at + 0.55);
  },
  report(mixPeak) {
    const c = ctx || {}, m = typeof MIX !== 'undefined' && MIX;
    return [
      'Amifit voice Studio v' + (typeof APP_VERSION !== 'undefined' ? APP_VERSION : '?'),
      'UA: ' + navigator.userAgent,
      'state: ' + c.state + ' · sampleRate: ' + c.sampleRate + ' · baseLatency: ' + (c.baseLatency ?? '-') + ' · outputLatency: ' + (c.outputLatency ?? '-') + ' · sinkId: ' + (c.sinkId === '' ? 'default' : (typeof c.sinkId === 'string' ? c.sinkId : '-')),
      'mixer peak during beep 2: ' + mixPeak.toFixed(3) + ' · tracks: ' + (P ? P.tracks.length : 0) + ' · muted: ' + (P ? P.tracks.filter(x => x.mute).length : 0) + ' · master gain: ' + (P ? P.master.gain : '-') + ' · playing: ' + (SEQ && SEQ.playing),
      'errors: ' + (AUDIO_ERRS.length ? AUDIO_ERRS.join(' | ') : 'none'),
    ].join('\n');
  },
  async run() {
    ensureCtx(); unlockAudio();
    if (ctx.state !== 'running') { try { await ctx.resume(); } catch (e) { } }
    const t0 = ctx.currentTime + 0.1;
    this.beep(ctx.destination, t0, 660);
    this.beep(MIX.bus, t0 + 0.8, 880);
    MODAL.open(t('sndCheck'), `<p class="sc-st">${t('sndPlaying')}</p><ol class="sc-l"><li>${t('sndBeep1')}</li><li>${t('sndBeep2')}</li></ol><div class="sc-res"></div>`);
    let peak = 0; const until = performance.now() + 1500;
    await new Promise(res => { const f = () => { peak = Math.max(peak, this.level()); if (performance.now() < until) setTimeout(f, 30); else res(); }; setTimeout(f, 800); });
    const box = $('#modalOv .sc-res'); if (!box) return;
    const rep = this.report(peak), mixOk = peak > 0.02 && ctx.state === 'running';
    $('#modalOv .sc-st').textContent = (mixOk ? t('sndMixerOk').replace('{v}', peak.toFixed(2)) : t('sndMixerBad'));
    box.innerHTML = `<p><b>${t('sndHeard')}</b></p><div class="sc-btns"><button class="btn" data-y>${t('sndYes')}</button> <button class="btn" data-n>${t('sndNo')}</button></div><div class="sc-out"></div>`;
    const out = box.querySelector('.sc-out');
    box.querySelector('[data-y]').onclick = () => { out.innerHTML = `<p>${t('sndOk')}</p>`; };
    box.querySelector('[data-n]').onclick = () => {
      out.innerHTML = `<p>${t('sndFixTitle')}</p><ol><li>${t('sndFix1')}</li><li>${t('sndFix2')}</li><li>${t('sndFix3')}</li><li>${t('sndFix4')}</li></ol>
        <details open><summary>${t('sndReport')}</summary><pre class="sc-rep" dir="ltr"></pre><button class="btn" data-c>${t('sndCopy')}</button></details>`;
      out.querySelector('.sc-rep').textContent = rep;
      out.querySelector('[data-c]').onclick = async () => { try { await navigator.clipboard.writeText(rep); toast(t('sndCopied')); } catch (e) { } };
    };
  },
  /* After Play: if the scheduler runs but the mixer stays silent, or errors piled up, point to the sound check */
  watch() {
    let checks = 0, heard = 0;
    const id = setInterval(() => {
      if (!SEQ.playing) { clearInterval(id); return; }
      if (this.level() > 0.01) heard++;
      if (++checks >= 12) { clearInterval(id); if (!heard || AUDIO_ERRS.length) toast(t('sndSilentHint'), 'warn'); }
    }, 250);
  },
};
(function () {
  const top = document.querySelector('.top-r'); if (!top || document.getElementById('btnSnd')) return;
  const b = document.createElement('button'); b.id = 'btnSnd'; b.className = 'btn'; b.textContent = '🔊 ' + t('sndCheck'); b.setAttribute('data-i', 'sndCheck');
  b.onclick = () => SOUNDCHECK.run();
  top.insertBefore(b, document.getElementById('btnExport'));
  const pb = document.getElementById('btnPlay'); if (pb) pb.addEventListener('click', () => setTimeout(() => SOUNDCHECK.watch(), 300));
  const css = document.createElement('style');
  css.textContent = '.sc-l{margin:6px 0 12px;padding-inline-start:20px;color:var(--mut)}.sc-btns{display:flex;gap:8px;margin:8px 0}.sc-out ol{padding-inline-start:20px;line-height:1.8}.sc-rep{white-space:pre-wrap;font-size:11px;background:var(--p2);padding:8px;border-radius:6px;max-height:160px;overflow:auto;text-align:left}';
  document.head.appendChild(css);
})();
