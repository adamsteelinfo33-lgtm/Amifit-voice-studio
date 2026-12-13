/* Amifit voice Studio v4: projects, what's new (update notice), shortcuts, duplicate track, more voice effects */
const APP_VERSION = '4.3';
Object.assign(T.fa, {
  tapForSound: 'صدا هنوز فعال نشده؛ یک بار روی صفحه بزنید. در آیفون اگر باز هم صدا نیامد، صدای گوشی را زیاد کنید.',
  projects: 'پروژه‌ها', projName: 'نام پروژه', saveProj: 'ذخیره', saveAsNew: 'ذخیره به‌عنوان جدید', newProj: 'پروژه جدید خالی', open: 'باز کردن', del: 'حذف', sure: 'مطمئنید؟',
  projSaved: 'پروژه ذخیره شد', projOpened: 'پروژه باز شد', projDeleted: 'پروژه حذف شد', noProjects: 'هنوز پروژه‌ای ذخیره نکرده‌اید.', storageFull: 'حافظه مرورگر پر است؛ یک پروژه قدیمی را حذف کنید.',
  tracksN: 'ترک', help: 'راهنما و تازه‌ها', whatsNew: 'تازه‌های نسخه', shortcuts: 'میان‌برهای صفحه‌کلید', close: 'بستن', duplicate: 'کپی ترک', duplicated: 'ترک کپی شد', version: 'نسخه',
  fx_stadium: 'استادیوم', fx_underwater: 'زیر آب', fx_vintage: 'گرامافون قدیمی', fx_whisper: 'نجوا', fx_deep: 'صدای بم', fx_double: 'دابل (دوصدایی)',
});
Object.assign(T.en, {
  tapForSound: 'Sound is not on yet; tap the screen once. On iPhone, if it is still silent, turn the volume up.',
  projects: 'Projects', projName: 'Project name', saveProj: 'Save', saveAsNew: 'Save as new', newProj: 'New empty project', open: 'Open', del: 'Delete', sure: 'Sure?',
  projSaved: 'Project saved', projOpened: 'Project opened', projDeleted: 'Project deleted', noProjects: 'No saved projects yet.', storageFull: 'Browser storage is full; delete an old project.',
  tracksN: 'tracks', help: 'Help & what’s new', whatsNew: 'What’s new', shortcuts: 'Keyboard shortcuts', close: 'Close', duplicate: 'Duplicate track', duplicated: 'Track duplicated', version: 'Version',
  fx_stadium: 'Stadium', fx_underwater: 'Underwater', fx_vintage: 'Vintage record', fx_whisper: 'Whisper', fx_deep: 'Deep voice', fx_double: 'Double-track',
});
if (T.de) Object.assign(T.de, {
  tapForSound: 'Der Ton ist noch nicht an; tippe einmal auf den Bildschirm. Auf dem iPhone ggf. die Lautstärke erhöhen.',
  projects: 'Projekte', projName: 'Projektname', saveProj: 'Speichern', saveAsNew: 'Als neu speichern', newProj: 'Neues leeres Projekt', open: 'Öffnen', del: 'Löschen', sure: 'Sicher?',
  projSaved: 'Projekt gespeichert', projOpened: 'Projekt geöffnet', projDeleted: 'Projekt gelöscht', noProjects: 'Noch keine gespeicherten Projekte.', storageFull: 'Browserspeicher ist voll; lösche ein altes Projekt.',
  tracksN: 'Spuren', help: 'Hilfe & Neuigkeiten', whatsNew: 'Neu in dieser Version', shortcuts: 'Tastenkürzel', close: 'Schließen', duplicate: 'Spur duplizieren', duplicated: 'Spur dupliziert', version: 'Version',
  fx_stadium: 'Stadion', fx_underwater: 'Unter Wasser', fx_vintage: 'Alte Schallplatte', fx_whisper: 'Flüstern', fx_deep: 'Tiefe Stimme', fx_double: 'Doppelung',
});
const CHANGELOG = {
  fa: ['دکمه جدید «🔊 تست صدا»: دو بوق کوتاه پخش می‌کند، میکسر را می‌سنجد و اگر صدا به بلندگو نرسد، قدم‌به‌قدم راه‌حل ویندوز را نشان می‌دهد', 'اگر یک ترک خراب باشد دیگر کل آهنگ بی‌صدا نمی‌شود', 'صفحه بدون منتظر ماندن برای کتابخانه MP3 از اینترنت باز می‌شود', 'ورود و ثبت‌نام: حساب کاربری با ایمیل و رمز عبور (یا Google در نسخه وب)، بازیابی رمز فراموش‌شده و خروج از حساب؛ دکمه آن بالای صفحه است', 'رفع ایراد: در گوشی (به‌خصوص آیفون در حالت سایلنت) موقع پخش آهنگ صدایی نمی‌آمد و فقط افکت‌های صدا کار می‌کردند؛ حالا موسیقی هم پخش می‌شود و بعد از تماس یا قفل صفحه، صدا خودکار برمی‌گردد', 'نام اپ و دستیار به Amifit voice تغییر کرد', 'مدیریت پروژه‌ها: ذخیره، باز کردن، پروژه جدید و حذف، همه داخل مرورگر', 'کپی ترک با یک کلیک (دکمه ⧉ یا Ctrl+D)', 'تشخیص گام آهنگ در دیجی دقیق‌تر شد', '۶ افکت صدای جدید: استادیوم، زیر آب، گرامافون قدیمی، نجوا، صدای بم، دابل', 'میان‌برهای صفحه‌کلید جدید و این پنجره راهنما', 'اطلاع‌رسانی خودکار هر بار که اپ به‌روز می‌شود', 'رفع ایراد: افکت‌هایی مثل رادیو و تلفن صدا را بیش از حد بلند و دیستورت می‌کردند؛ حالا بلندی صدا یکسان می‌ماند'],
  en: ['New “🔊 Sound check” button: plays two short beeps, measures the mixer and, if sound does not reach the speakers, shows step-by-step Windows fixes', 'One broken track no longer silences the whole song', 'The page no longer waits for the MP3 library to download before opening', 'Log in and sign up: an account with email and password (or Google on the web), forgotten-password reset and log out; the button is at the top of the screen', 'Fix: on phones (especially iPhone in silent mode) playback had no music and only the voice effects were heard; music now plays, and sound comes back by itself after a call or screen lock', 'The app and assistant are now named Amifit voice', 'Project manager: save, open, new and delete projects in the browser', 'One-click track duplicate (⧉ button or Ctrl+D)', 'More accurate key detection in the DJ', '6 new voice effects: stadium, underwater, vintage record, whisper, deep voice, double-track', 'New keyboard shortcuts and this help panel', 'Automatic notice whenever the app is updated', 'Fix: effects like radio and telephone made the voice far too loud and clipped; loudness now stays matched'],
  de: ['Neuer Knopf „🔊 Soundtest“: spielt zwei kurze Pieptöne, misst das Mischpult und zeigt Schritt für Schritt Windows-Lösungen, wenn kein Ton ankommt', 'Eine defekte Spur macht nicht mehr den ganzen Song stumm', 'Die Seite wartet beim Öffnen nicht mehr auf die MP3-Bibliothek', 'Anmelden und Registrieren: ein Konto mit E-Mail und Passwort (oder Google im Web), Passwort zurücksetzen und Abmelden; der Knopf ist oben im Bildschirm', 'Fehlerbehebung: Auf Handys (besonders iPhone im Lautlos-Modus) war beim Abspielen keine Musik zu hören, nur die Stimmeffekte; jetzt spielt die Musik, und der Ton kehrt nach Anruf oder Bildschirmsperre selbst zurück', 'App und Assistent heißen jetzt Amifit voice', 'Projektverwaltung: Projekte im Browser speichern, öffnen, neu anlegen und löschen', 'Spur mit einem Klick duplizieren (⧉ oder Strg+D)', 'Genauere Tonarterkennung im DJ', '6 neue Stimmeffekte: Stadion, Unter Wasser, alte Schallplatte, Flüstern, tiefe Stimme, Doppelung', 'Neue Tastenkürzel und dieses Hilfefenster', 'Automatischer Hinweis bei jedem App-Update', 'Fehlerbehebung: Effekte wie Radio und Telefon machten die Stimme viel zu laut und übersteuert; die Lautstärke bleibt jetzt angeglichen'],
};
const SHORTCUTS = [['Space', ['پخش / توقف', 'Play / stop', 'Abspielen / Stopp']], ['Ctrl+S', ['ذخیره پروژه', 'Save project', 'Projekt speichern']], ['Ctrl+Z / Ctrl+Shift+Z', ['برگرداندن / دوباره', 'Undo / redo', 'Rückgängig / Wiederholen']], ['Ctrl+D', ['کپی ترک انتخاب‌شده', 'Duplicate selected track', 'Gewählte Spur duplizieren']], ['M / S', ['بی‌صدا / سولو ترک انتخاب‌شده', 'Mute / solo selected track', 'Gewählte Spur stumm / solo']], ['1 … 5', ['رفتن به استودیو، دیجی، صداها، همخوانی، Amifit voice AI (در دیجی: کیوها)', 'Go to Studio, DJ, Voices, Lip-sync, Amifit voice AI (in DJ: hot cues)', 'Zu Studio, DJ, Stimmen, Lippensync, Amifit voice AI (im DJ: Hot Cues)']], ['P', ['پنجره پروژه‌ها', 'Projects window', 'Projektfenster']], ['?', ['همین راهنما', 'This help', 'Diese Hilfe']], ['Esc', ['بستن پنجره', 'Close window', 'Fenster schließen']]];
const li3 = a => a[LANG === 'fa' ? 0 : LANG === 'de' ? 2 : 1];

[['stadium'], ['underwater'], ['vintage'], ['whisper'], ['deep'], ['double']].forEach(([k]) => { if (!VOICE_FX.find(v => v[0] === k)) VOICE_FX.push([k, T.fa['fx_' + k], T.en['fx_' + k]]); });
Object.assign(FX_SPEECH, { stadium: [1, 0.95], underwater: [0.7, 0.85], vintage: [0.95, 1], whisper: [1.2, 0.9], deep: [0.45, 0.9], double: [1, 1] });

const MODAL = {
  open(title, html, onBind) {
    this.close();
    const ov = document.createElement('div'); ov.className = 'modal-ov'; ov.id = 'modalOv';
    ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-h"><b>${esc(title)}</b><button class="mini" data-close aria-label="${t('close')}">×</button></div><div class="modal-b">${html}</div></div>`;
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-close]')) this.close(); });
    document.body.appendChild(ov); if (onBind) onBind(ov);
  },
  close() { const o = $('#modalOv'); if (o) o.remove(); },
  isOpen() { return !!$('#modalOv'); },
};

const PROJ = {
  key: 'amy.projects',
  all() { try { return JSON.parse(localStorage.getItem(this.key) || '[]'); } catch (e) { return []; } },
  put(list) { try { localStorage.setItem(this.key, JSON.stringify(list)); return true; } catch (e) { toast(t('storageFull'), 'warn'); return false; } },
  saveCurrent(asNew, name) {
    if (name) { P.title = name; renderTransport(); }
    const list = this.all(); let id = P.projId;
    if (asNew || !id || !list.find(x => x.id === id)) { id = 'p' + Date.now().toString(36); P.projId = id; }
    const rec = { id, name: P.title || t('untitled'), at: Date.now(), bpm: P.bpm, n: P.tracks.length, data: JSON.stringify(P) };
    const i = list.findIndex(x => x.id === id); if (i >= 0) list.splice(i, 1);
    list.unshift(rec);
    if (this.put(list)) { save(); toast(t('projSaved') + ': ' + rec.name); }
    if (MODAL.isOpen() && $('#projList')) this.renderList();
  },
  open(id) {
    const r = this.all().find(x => x.id === id); if (!r) return;
    if (typeof SEQ !== 'undefined' && SEQ.playing) stop();
    snapshot(); P = JSON.parse(r.data); P.projId = r.id; selTrack = P.tracks[0]?.id;
    rebuildMixer(); renderStudio(); save(); MODAL.close(); showView('studio'); toast(t('projOpened') + ': ' + r.name);
  },
  remove(id) { const list = this.all().filter(x => x.id !== id); this.put(list); if (P.projId === id) delete P.projId; toast(t('projDeleted')); this.renderList(); },
  newEmpty() {
    if (typeof SEQ !== 'undefined' && SEQ.playing) stop();
    snapshot(); const np = makeSong({ genre: P.genre || 'persianPop', root: P.root, seed: 1 });
    np.tracks = []; np.sections.forEach(s => s.on = {}); np.title = t('untitled'); delete np.projId;
    P = np; selTrack = null; rebuildMixer(); renderStudio(); save(); MODAL.close(); showView('studio');
  },
  show() {
    const html = `<div class="proj-save"><label class="fld"><span>${t('projName')}</span><input id="projName" class="inp" maxlength="60" value="${esc(P.title || t('untitled'))}"></label>
      <div class="row"><button class="btn" id="pSave">${t('saveProj')}</button><button class="btn" id="pSaveNew">${t('saveAsNew')}</button><button class="btn ghost" id="pNew">+ ${t('newProj')}</button></div></div>
      <div id="projList" class="proj-list"></div>`;
    MODAL.open(t('projects'), html, ov => {
      const nm = () => ov.querySelector('#projName').value.trim() || t('untitled');
      ov.querySelector('#pSave').onclick = () => this.saveCurrent(false, nm());
      ov.querySelector('#pSaveNew').onclick = () => this.saveCurrent(true, nm());
      ov.querySelector('#pNew').onclick = () => this.newEmpty();
      ov.querySelector('#projList').onclick = e => {
        const o = e.target.closest('[data-popen]'), d = e.target.closest('[data-pdel]');
        if (o) this.open(o.dataset.popen);
        if (d) { if (d.dataset.armed) this.remove(d.dataset.pdel); else { d.dataset.armed = 1; d.textContent = t('sure'); d.classList.add('warn'); setTimeout(() => { if (d.isConnected) { delete d.dataset.armed; d.textContent = t('del'); d.classList.remove('warn'); } }, 3000); } }
      };
      this.renderList();
    });
  },
  renderList() {
    const el = $('#projList'); if (!el) return; const list = this.all();
    let df; try { df = new Intl.DateTimeFormat(LANG, { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { df = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }); }
    el.innerHTML = list.length ? list.map(r => `<div class="proj ${r.id === P.projId ? 'cur' : ''}"><div><b>${esc(r.name)}</b><small>${esc(df.format(r.at))} · ${r.bpm} BPM · ${r.n} ${t('tracksN')}</small></div>
      <button class="btn sm" data-popen="${esc(r.id)}">${t('open')}</button><button class="btn sm ghost" data-pdel="${esc(r.id)}">${t('del')}</button></div>`).join('') : `<div class="empty">${t('noProjects')}</div>`;
  },
};

function showHelp() {
  const html = `<h4>${t('whatsNew')} · ${t('version')} ${APP_VERSION}</h4><ul class="chg">${(CHANGELOG[LANG] || CHANGELOG.en).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h4>${t('shortcuts')}</h4><div class="keys">${SHORTCUTS.map(([k, d]) => `<kbd dir="ltr">${esc(k)}</kbd><span>${esc(li3(d))}</span>`).join('')}</div>`;
  MODAL.open(t('help'), html);
}

function selectedTrack() { return P.tracks.find(x => x.id === selTrack); }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && MODAL.isOpen()) { MODAL.close(); return; }
  if (e.target.matches('input,textarea,select,[contenteditable]')) return;
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (mod && k === 's') { e.preventDefault(); PROJ.saveCurrent(false); return; }
  if (mod && k === 'd') { e.preventDefault(); if (selTrack) trackAct(selTrack, 'dup'); return; }
  if (mod || e.altKey || MODAL.isOpen()) return;
  if (!$('#v-dj').hidden && /^[0-9pq]$/.test(k)) return; /* DJ view owns these keys (hot cues, deck play) */
  const views = ['studio', 'dj', 'voices', 'lipsync', 'ai'];
  if (/^[1-5]$/.test(e.key)) { showView(views[+e.key - 1]); return; }
  if (e.key === '?') { showHelp(); return; }
  if (k === 'p') { PROJ.show(); return; }
  if ((k === 'm' || k === 's') && selectedTrack() && !$('#v-studio').hidden) { trackAct(selTrack, k === 'm' ? 'mute' : 'solo'); }
});

document.addEventListener('DOMContentLoaded', () => {
  const topR = $('.top-r');
  const bp = document.createElement('button'); bp.id = 'btnProj'; bp.className = 'btn'; bp.dataset.i = 'projects'; bp.textContent = t('projects'); bp.onclick = () => PROJ.show();
  const bh = document.createElement('button'); bh.id = 'btnHelp'; bh.className = 'tbtn sm'; bh.textContent = '?'; bh.title = t('help'); bh.setAttribute('aria-label', 'help'); bh.onclick = showHelp;
  topR.insertBefore(bp, $('#btnExport')); topR.appendChild(bh);
  const br = $('.brand b'); if (br && !br.querySelector('.ver')) br.insertAdjacentHTML('beforeend', ` <span class="ver">v${APP_VERSION}</span>`);
  let seen = null; try { seen = localStorage.getItem('amy.ver'); localStorage.setItem('amy.ver', APP_VERSION); } catch (e) { }
  if (seen !== APP_VERSION) {
    const go = () => setTimeout(showHelp, 300);
    const pw = $('#power'); if (pw) pw.addEventListener('click', go, { once: true }); else go();
  }
});
