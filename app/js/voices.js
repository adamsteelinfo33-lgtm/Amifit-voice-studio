/* Amifit voice Studio — multilingual voices: browser TTS (every installed language), Claude voices, vocal synth singer, voice designer, vocal FX rack */
'use strict';
const LANGS = [
  ['fa-IR', 'فارسی', 'Persian'], ['en-US', 'English (US)', 'English (US)'], ['en-GB', 'English (UK)', 'English (UK)'], ['ar-SA', 'العربية', 'Arabic'], ['tr-TR', 'Türkçe', 'Turkish'], ['ku', 'Kurdî', 'Kurdish'], ['az-AZ', 'Azərbaycan', 'Azerbaijani'], ['ur-PK', 'اردو', 'Urdu'], ['hi-IN', 'हिन्दी', 'Hindi'], ['bn-IN', 'বাংলা', 'Bengali'], ['ps-AF', 'پښتو', 'Pashto'],
  ['es-ES', 'Español', 'Spanish'], ['es-MX', 'Español (MX)', 'Spanish (MX)'], ['fr-FR', 'Français', 'French'], ['de-DE', 'Deutsch', 'German'], ['it-IT', 'Italiano', 'Italian'], ['pt-BR', 'Português (BR)', 'Portuguese (BR)'], ['pt-PT', 'Português', 'Portuguese'], ['nl-NL', 'Nederlands', 'Dutch'], ['sv-SE', 'Svenska', 'Swedish'], ['no-NO', 'Norsk', 'Norwegian'], ['da-DK', 'Dansk', 'Danish'], ['fi-FI', 'Suomi', 'Finnish'], ['pl-PL', 'Polski', 'Polish'], ['cs-CZ', 'Čeština', 'Czech'], ['el-GR', 'Ελληνικά', 'Greek'], ['hu-HU', 'Magyar', 'Hungarian'], ['ro-RO', 'Română', 'Romanian'], ['uk-UA', 'Українська', 'Ukrainian'], ['ru-RU', 'Русский', 'Russian'], ['he-IL', 'עברית', 'Hebrew'], ['hy-AM', 'Հայերեն', 'Armenian'], ['ka-GE', 'ქართული', 'Georgian'],
  ['zh-CN', '中文 (普通话)', 'Chinese (Mandarin)'], ['zh-HK', '粵語', 'Cantonese'], ['ja-JP', '日本語', 'Japanese'], ['ko-KR', '한국어', 'Korean'], ['th-TH', 'ไทย', 'Thai'], ['vi-VN', 'Tiếng Việt', 'Vietnamese'], ['id-ID', 'Bahasa Indonesia', 'Indonesian'], ['ms-MY', 'Bahasa Melayu', 'Malay'], ['fil-PH', 'Filipino', 'Filipino'], ['ta-IN', 'தமிழ்', 'Tamil'], ['te-IN', 'తెలుగు', 'Telugu'], ['sw-KE', 'Kiswahili', 'Swahili'], ['am-ET', 'አማርኛ', 'Amharic'], ['yo-NG', 'Yorùbá', 'Yoruba'], ['zu-ZA', 'isiZulu', 'Zulu'],
  ['de-AT', 'Deutsch (Österreich)', 'German (Austria)'], ['de-CH', 'Deutsch (Schweiz)', 'German (Switzerland)'], ['fr-CA', 'Français (Canada)', 'French (Canada)'], ['en-AU', 'English (Australia)', 'English (Australia)'], ['en-IN', 'English (India)', 'English (India)'], ['ar-EG', 'العربية (مصر)', 'Arabic (Egypt)'], ['ar-AE', 'العربية (الخليج)', 'Arabic (Gulf)'], ['fa-AF', 'دری', 'Dari'], ['tg-TJ', 'Тоҷикӣ', 'Tajik'], ['ckb-IQ', 'کوردی سۆرانی', 'Kurdish (Sorani)'],
  ['sk-SK', 'Slovenčina', 'Slovak'], ['sl-SI', 'Slovenščina', 'Slovenian'], ['hr-HR', 'Hrvatski', 'Croatian'], ['sr-RS', 'Српски', 'Serbian'], ['bs-BA', 'Bosanski', 'Bosnian'], ['mk-MK', 'Македонски', 'Macedonian'], ['bg-BG', 'Български', 'Bulgarian'], ['sq-AL', 'Shqip', 'Albanian'], ['et-EE', 'Eesti', 'Estonian'], ['lv-LV', 'Latviešu', 'Latvian'], ['lt-LT', 'Lietuvių', 'Lithuanian'], ['be-BY', 'Беларуская', 'Belarusian'], ['is-IS', 'Íslenska', 'Icelandic'], ['ga-IE', 'Gaeilge', 'Irish'], ['cy-GB', 'Cymraeg', 'Welsh'], ['ca-ES', 'Català', 'Catalan'], ['eu-ES', 'Euskara', 'Basque'], ['gl-ES', 'Galego', 'Galician'], ['mt-MT', 'Malti', 'Maltese'], ['lb-LU', 'Lëtzebuergesch', 'Luxembourgish'],
  ['kk-KZ', 'Қазақша', 'Kazakh'], ['uz-UZ', 'Oʻzbek', 'Uzbek'], ['ky-KG', 'Кыргызча', 'Kyrgyz'], ['tk-TM', 'Türkmen', 'Turkmen'], ['mn-MN', 'Монгол', 'Mongolian'], ['ug-CN', 'ئۇيغۇرچە', 'Uyghur'], ['pa-IN', 'ਪੰਜਾਬੀ', 'Punjabi'], ['gu-IN', 'ગુજરાતી', 'Gujarati'], ['mr-IN', 'मराठी', 'Marathi'], ['kn-IN', 'ಕನ್ನಡ', 'Kannada'], ['ml-IN', 'മലയാളം', 'Malayalam'], ['si-LK', 'සිංහල', 'Sinhala'], ['ne-NP', 'नेपाली', 'Nepali'], ['sd-PK', 'سنڌي', 'Sindhi'],
  ['lo-LA', 'ລາວ', 'Lao'], ['km-KH', 'ខ្មែរ', 'Khmer'], ['my-MM', 'မြန်မာ', 'Burmese'], ['jv-ID', 'Basa Jawa', 'Javanese'], ['su-ID', 'Basa Sunda', 'Sundanese'], ['so-SO', 'Soomaali', 'Somali'], ['ha-NG', 'Hausa', 'Hausa'], ['ig-NG', 'Igbo', 'Igbo'], ['xh-ZA', 'isiXhosa', 'Xhosa'], ['af-ZA', 'Afrikaans', 'Afrikaans'], ['mg-MG', 'Malagasy', 'Malagasy'], ['rw-RW', 'Kinyarwanda', 'Kinyarwanda'], ['eo', 'Esperanto', 'Esperanto'], ['la', 'Latina', 'Latin'], ['mi-NZ', 'Māori', 'Maori'], ['haw-US', 'ʻŌlelo Hawaiʻi', 'Hawaiian'], ['qu-PE', 'Runasimi', 'Quechua'], ['gn-PY', 'Avañeʼẽ', 'Guarani'], ['yue-HK', '粵語 (香港)', 'Cantonese (HK)'], ['zh-TW', '中文 (台灣)', 'Chinese (Taiwan)'],
];
/* Every language that has a voice installed on this device is added automatically, even if it is not listed above */
function mergeDeviceLangs(list) {
  const have = new Set(LANGS.map(l => l[0].toLowerCase()));
  let dn = null; try { dn = new Intl.DisplayNames([LANG === 'fa' ? 'fa' : 'en'], { type: 'language' }); } catch (e) { }
  for (const v of list) {
    const code = (v.lang || '').replace('_', '-'); if (!code || have.has(code.toLowerCase())) continue;
    have.add(code.toLowerCase()); let self = code;
    try { self = new Intl.DisplayNames([code], { type: 'language' }).of(code); } catch (e) { }
    LANGS.push([code, self || code, (dn ? dn.of(code) : code)]);
  }
}
/* Ready-made DJ / vocal-tag phrases per language */
const PHRASES = {
  fa: ['بزن بریم!', 'دست‌ها بالا!', 'صدا رو زیاد کن', 'آماده‌اید؟', 'این آهنگ مال شماست', 'امی استودیو'],
  en: ["Let's go!", 'Hands up!', 'Turn it up', 'Are you ready?', 'Drop the beat', 'Amifit voice Studio'],
  ar: ['يلا بينا!', 'ارفعوا أيديكم!', 'علّي الصوت', 'جاهزين؟', 'يا حبيبي'],
  tr: ['Hadi bakalım!', 'Eller havaya!', 'Sesi aç', 'Hazır mısınız?'],
  ku: ['Em herin!', 'Dest bilind bikin!', 'Dengê xwe bilind bike'],
  es: ['¡Vamos!', '¡Manos arriba!', 'Súbele el volumen', '¿Están listos?'],
  fr: ['Allez, on y va !', 'Les mains en l’air !', 'Monte le son', 'Vous êtes prêts ?'],
  de: ["Los geht's!", 'Hände hoch!', 'Mach lauter', 'Seid ihr bereit?', 'Willkommen im Amifit voice Studio', 'Jetzt kommt der Drop'],
  nl: ['Daar gaan we!', 'Handen omhoog!'], sv: ['Nu kör vi!', 'Händerna upp!'], pl: ['Jedziemy!', 'Ręce do góry!'], el: ['Πάμε!', 'Ψηλά τα χέρια!'], uk: ['Поїхали!', 'Руки вгору!'], th: ['ไปกันเลย!'], vi: ['Đi thôi!'], ps: ['راځئ چې ځو!'], tg: ['Рафтем!'], bn: ['চলো যাই!'], ta: ['போகலாம்!'], ms: ['Jom!'], fil: ['Tara na!'], am: ['እንሂድ!'],
  it: ['Andiamo!', 'Mani in alto!', 'Alza il volume'],
  pt: ['Vamos lá!', 'Mãos para cima!', 'Aumenta o som'],
  ru: ['Поехали!', 'Руки вверх!', 'Сделай громче'],
  hi: ['चलो चलें!', 'हाथ ऊपर!', 'आवाज़ बढ़ाओ'],
  ur: ['چلو چلیں!', 'ہاتھ اوپر!'],
  zh: ['我们走吧！', '举起手来！', '大声一点'],
  ja: ['いくぞ！', '手を上げて！', 'ボリューム上げて'],
  ko: ['가자!', '손 들어!', '볼륨 올려'],
  he: ['יאללה!', 'ידיים למעלה!'],
  az: ['Gedək!', 'Əllər yuxarı!'],
  sw: ['Twende!', 'Mikono juu!'],
  id: ['Ayo!', 'Angkat tangan!'],
};
const VOICE_FX = [
  ['none', 'بدون افکت', 'Clean'], ['robot', 'ربات', 'Robot'], ['radio', 'رادیو', 'Radio'], ['phone', 'تلفن', 'Telephone'], ['megaphone', 'بلندگو', 'Megaphone'], ['cave', 'غار (ریورب)', 'Cave reverb'], ['echo', 'اکو', 'Echo'], ['chorus', 'کُر', 'Chorus'], ['chipmunk', 'سنجابی', 'Chipmunk'], ['monster', 'هیولا', 'Monster'], ['alien', 'فضایی', 'Alien'], ['lofi', 'لوفای', 'Lo-fi'],
];
/* Browser TTS can't be routed through Web Audio, so live effects map to pitch / rate; full effects apply to audio files & the vocal synth */
const FX_SPEECH = { none: [1, 1], robot: [0.4, 0.9], radio: [1, 1.05], phone: [1.1, 1.05], megaphone: [0.9, 1.1], cave: [0.8, 0.85], echo: [1, 0.95], chorus: [1.1, 1], chipmunk: [2, 1.35], monster: [0.1, 0.75], alien: [1.8, 0.8], lofi: [0.9, 0.9] };

const VOICES = {
  list: [], lang: 'fa-IR', claude: null, designed: [],
  init() {
    const fill = () => { try { this.list = speechSynthesis.getVoices(); } catch (e) { this.list = []; } mergeDeviceLangs(this.list); this.render(); };
    try { speechSynthesis.onvoiceschanged = fill; } catch (e) { }
    fill();
    try { this.designed = JSON.parse(localStorage.getItem('amy.voices') || '[]'); } catch (e) { this.designed = []; }
    if (window.claude && claude.use) claude.use('tts').then(t => { this.claude = t; this.render(); }).catch(() => { });
  },
  forLang(code) { const base = code.split('-')[0]; return this.list.filter(v => v.lang && (v.lang === code || v.lang.replace('_', '-').split('-')[0] === base)); },
  speakPhrase(ph) {
    if (!ph) return;
    if (ph.engine === 'claude' && this.claude) { this.claude.speak(ph.text, { voice: ph.claudeVoice || 'airy', language: ph.lang.split('-')[0], rate: clamp(ph.rate, 0.7, 1.5) }).catch(e => toast(t('ttsFail') + ' ' + (e.code || ''), 'warn')); return; }
    try {
      const u = new SpeechSynthesisUtterance(ph.text); u.lang = ph.lang;
      const v = this.list.find(x => x.voiceURI === ph.voiceURI) || this.forLang(ph.lang)[0]; if (v) u.voice = v;
      const [pm, rm] = FX_SPEECH[ph.fx || 'none']; u.pitch = clamp((ph.pitch ?? 1) * pm, 0, 2); u.rate = clamp((ph.rate ?? 1) * rm, 0.1, 3); u.volume = 1;
      u.onboundary = e => LIPSYNC.onBoundary(e, ph.text); u.onstart = () => LIPSYNC.speechStart(ph.text, u.rate); u.onend = () => LIPSYNC.speechEnd();
      speechSynthesis.speak(u);
    } catch (e) { toast(t('ttsFail'), 'warn'); }
  },
  current() {
    return { text: $('#vText').value.trim() || PHRASES[this.lang.split('-')[0]]?.[0] || 'Amifit voice', lang: this.lang, voiceURI: $('#vVoice').value, pitch: +$('#vPitch').value, rate: +$('#vRate').value, fx: $('#vFx').value, engine: $('#vEngine').value, claudeVoice: $('#vClaudeVoice').value };
  },
  render() {
    const box = $('#langList'); if (!box) return;
    const q = ($('#langSearch').value || '').toLowerCase();
    box.innerHTML = LANGS.filter(l => !q || l.join(' ').toLowerCase().includes(q)).map(([c, n, e]) => { const cnt = this.forLang(c).length; return `<button class="lang ${c === this.lang ? 'on' : ''}" data-lang="${c}"><b>${esc(n)}</b><small>${esc(e)} · ${cnt ? cnt + ' ' + t('voicesN') : t('noVoice')}</small></button>`; }).join('');
    const vs = this.forLang(this.lang);
    $('#vVoice').innerHTML = vs.length ? vs.map(v => `<option value="${esc(v.voiceURI)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('') : `<option value="">${t('defaultVoice')}</option>`;
    $('#vNoVoice').hidden = vs.length > 0;
    const base = this.lang.split('-')[0], ph = PHRASES[base] || PHRASES.en;
    $('#phrases').innerHTML = ph.map(p => `<button class="chip" data-ph="${esc(p)}">${esc(p)}</button>`).join('');
    $('#vEngine').querySelector('[value=claude]').disabled = !this.claude;
    $('#vClaudeNote').textContent = this.claude ? t('claudeVoiceOn') : t('claudeVoiceOff');
    $('#designed').innerHTML = this.designed.map((d, i) => `<div class="dv"><b>${esc(d.name)}</b><small>${esc(d.desc)}</small><button class="btn sm" data-dv="${i}">▶</button><button class="btn sm" data-dvuse="${i}">${t('use')}</button></div>`).join('') || `<div class="muted">${t('noDesigned')}</div>`;
  },
  /* Voice designer: creates a new named voice character from random/explicit traits */
  design(seed) {
    const r = rng(seed || Date.now()); const vs = this.forLang(this.lang);
    const traits = [[t('trWarm'), 0.85, 0.95], [t('trBright'), 1.35, 1.05], [t('trDeep'), 0.55, 0.9], [t('trFast'), 1.05, 1.35], [t('trSoft'), 1.1, 0.85], [t('trRobotic'), 0.4, 1]];
    const tr = traits[Math.floor(r() * traits.length)];
    const fx = VOICE_FX[Math.floor(r() * VOICE_FX.length)][0];
    const names = ['Nova', 'Aria', 'Kian', 'Leyla', 'Orion', 'Sima', 'Atlas', 'Mina', 'Rumi', 'Zara', 'Dara', 'Luna'];
    const d = { name: names[Math.floor(r() * names.length)] + '-' + Math.floor(r() * 90 + 10), desc: `${tr[0]} · ${nmFx(fx)}`, lang: this.lang, voiceURI: vs.length ? vs[Math.floor(r() * vs.length)].voiceURI : '', pitch: +(tr[1] * (0.9 + r() * 0.2)).toFixed(2), rate: +(tr[2] * (0.92 + r() * 0.16)).toFixed(2), fx, formant: { shift: 0.8 + r() * 0.5, vib: 3 + r() * 25, breath: r() * 0.3 } };
    return this.addDesigned(d);
  },
  /* Shared by the random designer and voices_plus.js (random 2.0 / voice from description) */
  addDesigned(d) {
    this.designed.unshift(d); this.designed = this.designed.slice(0, 24);
    try { localStorage.setItem('amy.voices', JSON.stringify(this.designed)); } catch (e) { }
    this.render(); toast(t('voiceCreated') + ': ' + d.name);
    return d;
  },
  apply(d) { this.lang = d.lang; this.render(); $('#vPitch').value = d.pitch; $('#vRate').value = d.rate; $('#vFx').value = d.fx; if (d.voiceURI) $('#vVoice').value = d.voiceURI; },
  addToTrack() {
    ensureCtx(); const ph = this.current(); const st = blankSteps(); st[0] = 1;
    addTrack({ type: 'voice', name: ph.text.slice(0, 14), phrase: ph, steps: st, vol: 1 });
    toast(t('vocalAdded'));
  },
  /* Vocal synth singer: text → syllable vowels → sung melody (fully on-device; exportable, works with effects & lip-sync) */
  singTrack() {
    ensureCtx(); const text = this.current().text;
    const vowels = vowelSeq(text); const notes = blankNotes(); const L = notes.length; let deg = 0;
    const r = rng(text.length * 7919);
    vowels.slice(0, Math.floor(L / 2)).forEach((v, i) => { deg = clamp(deg + [-1, 0, 1, 2, -2][Math.floor(r() * 5)], -2, 6); notes[i * 2].push({ m: scaleMidi(P.root, P.scale, 4, deg), v: 0.8, len: 2, vow: v }); });
    const inst = { a: 'voxA', o: 'voxO', u: 'voxO', e: 'voxE', i: 'voxI' }[vowels[0]] || 'voxA';
    addTrack({ type: 'inst', inst, name: text.slice(0, 12), notes, oct: 4, rev: 0.35, dly: 0.12 });
    toast(t('singAdded'));
  },
};
function nmFx(id) { const f = VOICE_FX.find(x => x[0] === id); return f ? (LANG === 'fa' ? f[1] : f[2]) : id; }
function vowelSeq(text) {
  const map = { 'ا': 'a', 'آ': 'a', 'َ': 'a', 'و': 'o', 'ُ': 'o', 'ی': 'i', 'ي': 'i', 'ِ': 'e', 'ه': 'e', 'a': 'a', 'e': 'e', 'i': 'i', 'o': 'o', 'u': 'u', 'y': 'i', 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u' };
  const out = []; for (const ch of text.toLowerCase()) if (map[ch]) out.push(map[ch]);
  return out.length ? out : ['a', 'o', 'e', 'a'];
}
/* ---------- Vocal FX rack: process any audio file (your recording, TTS export, ElevenLabs file …) ---------- */
async function processVoice(buf, fx) {
  /* Extension hook (voices_plus.js): extra offline voice FX register in VOICE_FX_EXT and return a rendered buffer */
  if (typeof VOICE_FX_EXT !== 'undefined' && VOICE_FX_EXT[fx]) return matchLevel(buf, await VOICE_FX_EXT[fx](buf));
  const sr = buf.sampleRate, rate = fx === 'chipmunk' ? 1.45 : fx === 'monster' ? 0.68 : fx === 'alien' ? 1.2 : fx === 'deep' ? 0.84 : fx === 'underwater' ? 0.97 : 1;
  const tail = ['cave', 'echo', 'stadium'].includes(fx) ? 2.8 : 0.4, len = buf.duration / rate + tail;
  const oc = new OfflineAudioContext(2, Math.ceil(len * sr), sr);
  const s = oc.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate;
  let node = s; const out = G(oc, 1); out.connect(oc.destination);
  const link = n => { node.connect(n); node = n; };
  if (fx === 'robot' || fx === 'alien') { const rm = G(oc, 0), car = O(oc, fx === 'robot' ? 'sine' : 'triangle', fx === 'robot' ? 55 : 180); car.connect(rm.gain); link(rm); car.start(); link(shaper(oc, 0.3)); }
  if (fx === 'radio') { link(F(oc, 'highpass', 400, 1)); link(F(oc, 'lowpass', 3500, 1)); link(shaper(oc, 0.4)); }
  if (fx === 'phone') { link(F(oc, 'highpass', 500, 2)); link(F(oc, 'lowpass', 2800, 2)); link(shaper(oc, 0.2)); }
  if (fx === 'megaphone') { link(F(oc, 'bandpass', 1500, 1.5)); link(shaper(oc, 0.8)); }
  if (fx === 'lofi') { link(F(oc, 'lowpass', 3000)); link(shaper(oc, 0.15)); }
  if (fx === 'monster') link(F(oc, 'lowshelf', 200, 0.7, 8));
  if (fx === 'deep') { link(F(oc, 'lowshelf', 180, 0.7, 5)); link(F(oc, 'highshelf', 6000, 0.7, -4)); }
  if (fx === 'underwater') { const lp = F(oc, 'lowpass', 650, 4), l = O(oc, 'sine', 0.7), lg = G(oc, 250); chain(l, lg); lg.connect(lp.frequency); l.start(); link(lp); }
  if (fx === 'vintage') { link(F(oc, 'highpass', 280, 0.8)); link(F(oc, 'lowpass', 4200, 0.8)); link(F(oc, 'peaking', 1400, 1, 4)); link(shaper(oc, 0.35));
    const nb = oc.createBuffer(1, Math.ceil(len * sr), sr), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * 0.004 + (Math.random() < 0.0004 ? (Math.random() - 0.5) * 0.25 : 0);
    const ns = oc.createBufferSource(); ns.buffer = nb; chain(ns, F(oc, 'bandpass', 2500, 0.6), out); ns.start(); }
  if (fx === 'whisper') { link(F(oc, 'highpass', 900, 0.7)); link(F(oc, 'highshelf', 4000, 0.7, 6)); }
  node.connect(out);
  if (fx === 'cave') { const cv = oc.createConvolver(); cv.buffer = makeIR(oc, 'cathedral'); const g = G(oc, 0.7); node.connect(cv); chain(cv, g, out); }
  if (fx === 'stadium') { const cv = oc.createConvolver(); cv.buffer = makeIR(oc, 'hall'); const g = G(oc, 0.55); node.connect(cv); chain(cv, g, out); const d = oc.createDelay(1), fb = G(oc, 0.3), dg = G(oc, 0.35); d.delayTime.value = 0.14; node.connect(d); chain(d, fb, d); chain(d, dg, out); }
  if (fx === 'double') { [[0.021, -0.8], [0.034, 0.8]].forEach(([dt, p]) => { const d = oc.createDelay(0.1); d.delayTime.value = dt; const pn = oc.createStereoPanner(); pn.pan.value = p; chain(node, d, F(oc, 'peaking', 2000, 1, -2), G(oc, 0.55), pn, out); }); }
  if (fx === 'echo') { const d = oc.createDelay(1), fb = G(oc, 0.45); d.delayTime.value = 0.32; node.connect(d); chain(d, fb, d); d.connect(out); }
  if (fx === 'chorus') { [0.012, 0.019].forEach((dt, i) => { const d = oc.createDelay(0.1); d.delayTime.value = dt; const l = O(oc, 'sine', 0.6 + i * 0.3), lg = G(oc, 0.003); chain(l, lg); lg.connect(d.delayTime); l.start(); const g = G(oc, 0.6); chain(node, d, g, out); }); }
  s.start(0.01);
  return matchLevel(buf, await oc.startRendering());
}
/* Level-match a processed buffer to its source (distortion stages add a lot of gain) and keep peaks under 0.95 */
function matchLevel(buf, res) {
  const rms = b => { let e = 0, n = 0; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i += 4) { e += d[i] * d[i]; n++; } } return Math.sqrt(e / Math.max(1, n)); };
  let pk = 0; for (let c = 0; c < res.numberOfChannels; c++) { const d = res.getChannelData(c); for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); }
  const r0 = rms(buf), r1 = rms(res); let g = r1 > 1e-6 ? Math.max(r0, 0.05) / r1 : 1; if (pk * g > 0.95) g = 0.95 / pk;
  for (let c = 0; c < res.numberOfChannels; c++) { const d = res.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= g; }
  return res;
}
function bindVoices() {
  $('#langSearch').oninput = () => VOICES.render();
  $('#langList').onclick = e => { const b = e.target.closest('[data-lang]'); if (!b) return; VOICES.lang = b.dataset.lang; VOICES.render(); };
  $('#phrases').onclick = e => { const b = e.target.closest('[data-ph]'); if (!b) return; $('#vText').value = b.dataset.ph; VOICES.speakPhrase(VOICES.current()); };
  $('#vSpeak').onclick = () => { ensureCtx(); VOICES.speakPhrase(VOICES.current()); };
  $('#vStop').onclick = () => { try { speechSynthesis.cancel(); } catch (e) { } if (VOICES.claude) VOICES.claude.stop(); };
  $('#vAdd').onclick = () => VOICES.addToTrack();
  $('#vSing').onclick = () => VOICES.singTrack();
  $('#vDesign').onclick = () => VOICES.design();
  $('#vToLip').onclick = () => { LIPSYNC.useSpeech(VOICES.current()); showView('lipsync'); };
  $('#designed').onclick = e => { const p = e.target.closest('[data-dv]'), u = e.target.closest('[data-dvuse]'); if (p) { const d = VOICES.designed[+p.dataset.dv]; VOICES.speakPhrase({ ...d, text: $('#vText').value || d.name, engine: 'browser' }); } if (u) VOICES.apply(VOICES.designed[+u.dataset.dvuse]); };
  $('#fxFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; ensureCtx(); try { FXR.src = await ctx.decodeAudioData(await f.arrayBuffer()); FXR.name = f.name; $('#fxName').textContent = f.name; toast(t('fileLoaded')); } catch (er) { toast(t('decodeFail'), 'warn'); } };
  $('#fxApply').onclick = async () => { if (!FXR.src) return toast(t('needFile'), 'warn'); $('#fxApply').disabled = true; FXR.out = await processVoice(FXR.src, $('#fxPreset').value); $('#fxApply').disabled = false; FXR.preview(); };
  $('#fxPlay').onclick = () => FXR.preview();
  $('#fxLib').onclick = () => { if (!FXR.out) return toast(t('needProcess'), 'warn'); const id = 'user:' + Date.now(); USER_BUFS[id] = FXR.out; const st = blankSteps(); st[0] = 1; addTrack({ type: 'sample', voice: id, name: FXR.name.slice(0, 12), steps: st, note: 60 }); };
  $('#fxLip').onclick = () => { if (!FXR.out && !FXR.src) return toast(t('needFile'), 'warn'); LIPSYNC.useBuffer(FXR.out || FXR.src); showView('lipsync'); };
  $('#fxSave').onclick = () => { if (!FXR.out) return toast(t('needProcess'), 'warn'); exportMp3(FXR.out, 'amy-voice-fx.mp3'); };
}
const FXR = { src: null, out: null, name: '', node: null, preview() { if (!this.out) return; ensureCtx(); try { this.node && this.node.stop(); } catch (e) { } const s = ctx.createBufferSource(); s.buffer = this.out; s.connect(MIX.bus); s.start(); this.node = s; } };
