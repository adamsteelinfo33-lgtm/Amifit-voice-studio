/* Amifit voice Studio v4.4 — ui_plus: command palette (Ctrl/Cmd+K), themes, quick-start tour, mobile tab bar.
   Loaded last. Everything is guarded: a missing element or function never throws. Storage keys keep the amy.* prefix. */
'use strict';
(function () {
  const call = (n, ...a) => { try { const f = globalThis[n] || (n in window ? window[n] : undefined); if (typeof f === 'function') return f(...a); } catch (e) { console.warn('ui_plus', n, e); } };
  const q = (s, r = document) => { try { return r.querySelector(s); } catch (e) { return null; } };
  const qa = (s, r = document) => { try { return [...r.querySelectorAll(s)]; } catch (e) { return []; } };
  const tt = k => (typeof t === 'function' ? t(k) : k);
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const escH = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
  const MOD = isMac ? '⌘' : 'Ctrl';

  /* ---------- strings (fa / en / de) ---------- */
  if (typeof T !== 'undefined') {
    Object.assign(T.fa, {
      cmdOpen: 'جعبه فرمان', cmdTitle: 'جعبه فرمان', cmdPh: 'یک فرمان یا دکمه را جستجو کنید…', cmdEmpty: 'چیزی پیدا نشد', cmdHint: '↑↓ جابه‌جایی · Enter اجرا · Esc بستن', cmdRecent: 'اخیر',
      grpNav: 'رفتن به', grpTransport: 'پخش', grpProject: 'پروژه', grpLang: 'زبان', grpTheme: 'پوسته', grpHelp: 'راهنما', grpPage: 'دکمه صفحه',
      cmdSave: 'ذخیره پروژه', cmdProjects: 'باز کردن پروژه‌ها', cmdLangTo: 'تغییر زبان به', cmdHelp: 'راهنما و میانبرها',
      theme: 'پوسته', thDark: 'تیره', thNeon: 'نئون', thLight: 'روشن', thContrast: 'کنتراست بالا', thNext: 'پوسته بعدی', thSet: 'پوسته عوض شد',
      tourStart: 'آشنایی سریع با استودیو', tourNext: 'بعدی', tourBack: 'قبلی', tourDone: 'شروع کنیم', tourSkip: 'رد کردن', tourOf: 'از',
      tour1T: 'پخش و توقف', tour1B: 'با این دکمه آهنگ نمونه را بشنوید. کلید Space هم پخش و توقف می‌کند.',
      tour2T: 'کتابخانه سمپل', tour2B: 'صدها ساز و سمپل، از جمله سازهای ایرانی. روی ▶ بزنید تا بشنوید و روی + تا به آهنگ اضافه شود.',
      tour3T: 'صداها', tour3B: 'متن را در بیش از ۱۰۰ زبان بخوانید، صدای جدید بسازید و آن را به ترک آواز بدهید.',
      tour4T: 'Amifit voice AI', tour4B: 'بگویید چه می‌خواهید؛ آهنگ می‌سازد، میکس و مستر می‌کند و ساختار آهنگ را می‌چیند.',
      tour5T: 'جعبه فرمان', tour5B: 'هر کاری را سریع پیدا کنید: Ctrl+K (در مک ⌘K) یا همین دکمه. پوسته و زبان را هم از همین‌جا عوض کنید.',
    });
    Object.assign(T.en, {
      cmdOpen: 'Command palette', cmdTitle: 'Command palette', cmdPh: 'Search a command or button…', cmdEmpty: 'Nothing found', cmdHint: '↑↓ move · Enter run · Esc close', cmdRecent: 'Recent',
      grpNav: 'Go to', grpTransport: 'Transport', grpProject: 'Project', grpLang: 'Language', grpTheme: 'Theme', grpHelp: 'Help', grpPage: 'Page button',
      cmdSave: 'Save project', cmdProjects: 'Open projects', cmdLangTo: 'Switch language to', cmdHelp: 'Help and shortcuts',
      theme: 'Theme', thDark: 'Dark', thNeon: 'Neon', thLight: 'Light', thContrast: 'High contrast', thNext: 'Next theme', thSet: 'Theme changed',
      tourStart: 'Quick-start tour', tourNext: 'Next', tourBack: 'Back', tourDone: "Let's go", tourSkip: 'Skip', tourOf: 'of',
      tour1T: 'Play and stop', tour1B: 'Hear the demo song with this button. The Space key plays and stops too.',
      tour2T: 'Sample library', tour2B: 'Hundreds of instruments and samples, Persian ones included. Press ▶ to listen and + to add it to your song.',
      tour3T: 'Voices', tour3B: 'Speak text in 100+ languages, design new voices and send them to a vocal track.',
      tour4T: 'Amifit voice AI', tour4B: 'Say what you want: it composes, mixes, masters and arranges the song for you.',
      tour5T: 'Command palette', tour5B: 'Find any action fast: Ctrl+K (⌘K on Mac) or this button. Switch theme and language here too.',
    });
    if (T.de) Object.assign(T.de, {
      cmdOpen: 'Befehlspalette', cmdTitle: 'Befehlspalette', cmdPh: 'Befehl oder Schaltfläche suchen…', cmdEmpty: 'Nichts gefunden', cmdHint: '↑↓ wählen · Enter ausführen · Esc schließen', cmdRecent: 'Zuletzt',
      grpNav: 'Gehe zu', grpTransport: 'Transport', grpProject: 'Projekt', grpLang: 'Sprache', grpTheme: 'Design', grpHelp: 'Hilfe', grpPage: 'Schaltfläche',
      cmdSave: 'Projekt speichern', cmdProjects: 'Projekte öffnen', cmdLangTo: 'Sprache wechseln zu', cmdHelp: 'Hilfe und Tastenkürzel',
      theme: 'Design', thDark: 'Dunkel', thNeon: 'Neon', thLight: 'Hell', thContrast: 'Hoher Kontrast', thNext: 'Nächstes Design', thSet: 'Design geändert',
      tourStart: 'Schnelleinstieg', tourNext: 'Weiter', tourBack: 'Zurück', tourDone: 'Los geht’s', tourSkip: 'Überspringen', tourOf: 'von',
      tour1T: 'Abspielen und Stopp', tour1B: 'Hör dir mit dieser Taste den Demo-Song an. Die Leertaste startet und stoppt ebenfalls.',
      tour2T: 'Sample-Bibliothek', tour2B: 'Hunderte Instrumente und Samples, auch persische. ▶ zum Anhören, + zum Hinzufügen zum Song.',
      tour3T: 'Stimmen', tour3B: 'Lass Text in über 100 Sprachen sprechen, entwirf neue Stimmen und lege sie auf eine Gesangsspur.',
      tour4T: 'Amifit voice AI', tour4B: 'Sag, was du willst: Sie komponiert, mischt, mastert und arrangiert den Song für dich.',
      tour5T: 'Befehlspalette', tour5B: 'Jede Aktion schnell finden: Strg+K (⌘K auf dem Mac) oder diese Taste. Auch Design und Sprache wechselst du hier.',
    });
  }

  /* ---------- themes ---------- */
  const THEMES = [['dark', 'thDark'], ['neon', 'thNeon'], ['light', 'thLight'], ['contrast', 'thContrast']];
  const THEME_BG = { dark: '#0b0d12', neon: '#0c0718', light: '#f4f6fa', contrast: '#000000' };
  function curTheme() { const v = lsGet('amy.theme'); return THEMES.some(x => x[0] === v) ? v : 'dark'; }
  function applyTheme(name) {
    const root = document.documentElement;
    if (name === 'dark') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', name);
    const m = q('meta[name="theme-color"]'); if (m) m.setAttribute('content', THEME_BG[name] || THEME_BG.dark);
    const b = q('#btnTheme'); if (b) { const lbl = tt('theme') + ': ' + tt((THEMES.find(x => x[0] === name) || THEMES[0])[1]); b.title = lbl; b.setAttribute('aria-label', lbl); }
  }
  function setTheme(name, quiet) {
    if (!THEMES.some(x => x[0] === name)) name = 'dark';
    lsSet('amy.theme', name); applyTheme(name);
    if (!quiet && typeof toast === 'function') toast(tt('thSet') + ': ' + tt(THEMES.find(x => x[0] === name)[1]));
  }
  function nextTheme() { const i = THEMES.findIndex(x => x[0] === curTheme()); setTheme(THEMES[(i + 1) % THEMES.length][0]); }
  applyTheme(curTheme()); /* as early as possible, before first paint of the app */

  /* ---------- fuzzy matching ---------- */
  const norm = s => String(s || '').normalize('NFKD').toLowerCase().replace(/[̀-ًͯ-ٰٟ‌‍ـ]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/[أإآ]/g, 'ا');
  function fuzzy(qs, s) {
    if (!qs) return 1;
    let total = 0;
    for (const w of qs.split(/\s+/).filter(Boolean)) {
      const i = s.indexOf(w);
      if (i >= 0) { total += 100 - Math.min(i, 40) + (i === 0 || s[i - 1] === ' ' ? 30 : 0); continue; }
      let si = 0, run = 0, sc = 0;
      for (const ch of w) { const j = s.indexOf(ch, si); if (j < 0) return -1; run = j === si ? run + 1 : 0; sc += 1 + run * 2 - Math.min(j - si, 5) * 0.3; si = j + 1; }
      total += sc;
    }
    return total;
  }

  /* ---------- command palette ---------- */
  const VIEWS = [['studio', 'vStudio', '1'], ['dj', 'vDJ', '2'], ['voices', 'vVoices', '3'], ['lipsync', 'vLip', '4'], ['ai', 'vAI', '5']];
  const LANGS3 = [['fa', 'فارسی'], ['en', 'English'], ['de', 'Deutsch']];
  const enOf = k => (typeof T !== 'undefined' && T.en && T.en[k]) || '';
  function powerOn() { const p = q('#power'); if (p && q('#powerOv')) p.click(); else call('ensureCtx'); }
  function staticActions() {
    const A = [];
    VIEWS.forEach(([v, k, key]) => A.push({ id: 'view:' + v, grp: 'grpNav', label: tt(k), en: enOf(k), kbd: key, run: () => call('showView', v) }));
    A.push({ id: 'play', grp: 'grpTransport', label: tt('play'), en: enOf('play') + ' start', kbd: 'Space', run: () => { powerOn(); if (typeof SEQ === 'undefined' || !SEQ.playing) call('play'); } });
    A.push({ id: 'stop', grp: 'grpTransport', label: tt('stopT'), en: enOf('stopT'), run: () => call('stop') });
    A.push({ id: 'rec', grp: 'grpTransport', label: tt('recSet'), en: enOf('recSet'), run: () => { powerOn(); call('toggleRecord'); } });
    A.push({ id: 'save', grp: 'grpProject', label: tt('cmdSave'), en: enOf('cmdSave'), kbd: MOD + '+S', run: () => { try { PROJ.saveCurrent(false); } catch (e) { } } });
    A.push({ id: 'projects', grp: 'grpProject', label: tt('cmdProjects'), en: enOf('cmdProjects'), kbd: 'P', run: () => { try { PROJ.show(); } catch (e) { } } });
    A.push({ id: 'export', grp: 'grpProject', label: tt('export'), en: enOf('export') + ' download', run: () => { powerOn(); call('exportSong'); } });
    A.push({ id: 'undo', grp: 'grpProject', label: tt('undo'), en: enOf('undo'), kbd: MOD + '+Z', run: () => call('undo') });
    A.push({ id: 'redo', grp: 'grpProject', label: tt('redo'), en: enOf('redo'), kbd: MOD + '+Shift+Z', run: () => call('redo') });
    LANGS3.forEach(([c, n]) => { if (c !== LANG) A.push({ id: 'lang:' + c, grp: 'grpLang', label: tt('cmdLangTo') + ' ' + n, en: 'language ' + c + ' ' + n + ' farsi persian english german deutsch', run: () => call('setUILang', c) }); });
    A.push({ id: 'theme:next', grp: 'grpTheme', label: tt('thNext'), en: 'theme next toggle', run: nextTheme });
    THEMES.forEach(([th, k]) => A.push({ id: 'theme:' + th, grp: 'grpTheme', label: tt('theme') + ': ' + tt(k), en: 'theme ' + enOf(k), mark: curTheme() === th, run: () => setTheme(th) }));
    A.push({ id: 'help', grp: 'grpHelp', label: tt('cmdHelp'), en: enOf('cmdHelp'), kbd: '?', run: () => call('showHelp') });
    A.push({ id: 'tour', grp: 'grpHelp', label: tt('tourStart'), en: enOf('tourStart') + ' guide', run: () => TOUR.start(0) });
    return A;
  }
  /* Any button in the page with a data-i label becomes an action (covers panels other modules add later). */
  function pageActions(taken) {
    const seen = new Map();
    qa('main [data-i], .top [data-i]').forEach(el => {
      if (!el.matches('button,[role=button],.btn,.chip')) return;
      if (el.disabled || el.closest('.cmdk-ov,.vtabs,.tour')) return;
      const view = (el.closest('.view') || {}).id; const key = el.dataset.i;
      const id = 'btn:' + (view || 'top') + ':' + key;
      seen.set(id, seen.has(id) ? null : { el, view, key, id });
    });
    const out = [];
    for (const v of seen.values()) {
      if (!v || taken.has(tt(v.key))) continue; /* null = ambiguous (e.g. two decks) */
      const vn = v.view ? VIEWS.find(x => 'v-' + x[0] === v.view) : null;
      out.push({ id: v.id, grp: 'grpPage', label: tt(v.key), en: enOf(v.key), where: vn ? tt(vn[1]) : '', run: () => {
        if (vn && q('#' + v.view) && q('#' + v.view).hidden) call('showView', vn[0]);
        const el = v.el.isConnected ? v.el : qa('[data-i="' + v.key + '"]').find(x => (x.closest('.view') || {}).id === v.view);
        if (!el) return;
        setTimeout(() => { try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); el.click(); } catch (e) { } }, 60);
      } });
    }
    return out;
  }
  const CMD = {
    ov: null, items: [], sel: 0, prevFocus: null,
    recent() { try { return JSON.parse(lsGet('amy.cmdk.recent') || '[]'); } catch (e) { return []; } },
    remember(id) { const r = this.recent().filter(x => x !== id); r.unshift(id); lsSet('amy.cmdk.recent', JSON.stringify(r.slice(0, 5))); },
    build() {
      const ov = document.createElement('div'); ov.className = 'cmdk-ov'; ov.hidden = true;
      ov.innerHTML = `<div class="cmdk" role="dialog" aria-modal="true" aria-labelledby="cmdkTitle">
        <h2 id="cmdkTitle" class="sr-only" data-i="cmdTitle"></h2>
        <div class="cmdk-in"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
        <input id="cmdkQ" type="text" role="combobox" aria-expanded="true" aria-controls="cmdkList" aria-autocomplete="list" autocomplete="off" spellcheck="false" data-pl="cmdPh"><kbd>Esc</kbd></div>
        <ul id="cmdkList" class="cmdk-list" role="listbox" aria-labelledby="cmdkTitle"></ul>
        <div class="cmdk-foot" data-i="cmdHint"></div></div>`;
      document.body.appendChild(ov); this.ov = ov;
      const inp = q('#cmdkQ', ov);
      ov.addEventListener('mousedown', e => { if (e.target === ov) this.close(); });
      inp.addEventListener('input', () => { this.sel = 0; this.render(); });
      inp.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = this.items.length; if (n) { this.sel = (this.sel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; this.mark(); } }
        else if (e.key === 'Enter') { e.preventDefault(); this.exec(this.sel); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.close(); }
        else if (e.key === 'Tab') { e.preventDefault(); }
      });
      q('#cmdkList', ov).addEventListener('click', e => { const li = e.target.closest('[data-n]'); if (li) this.exec(+li.dataset.n); });
      q('#cmdkList', ov).addEventListener('mousemove', e => { const li = e.target.closest('[data-n]'); if (li && +li.dataset.n !== this.sel) { this.sel = +li.dataset.n; this.mark(false); } });
    },
    isOpen() { return !!(this.ov && !this.ov.hidden); },
    open() {
      if (!this.ov) this.build();
      if (typeof MODAL !== 'undefined' && MODAL.isOpen && MODAL.isOpen()) MODAL.close();
      TOUR.end(false);
      this.prevFocus = document.activeElement;
      const inp = q('#cmdkQ', this.ov);
      q('#cmdkTitle', this.ov).textContent = tt('cmdTitle'); inp.placeholder = tt('cmdPh'); q('.cmdk-foot', this.ov).textContent = tt('cmdHint');
      inp.setAttribute('aria-label', tt('cmdTitle'));
      inp.value = ''; this.sel = 0; this.ov.hidden = false; document.documentElement.classList.add('cmdk-lock');
      this.render(); setTimeout(() => inp.focus(), 0);
    },
    close() {
      if (!this.isOpen()) return; this.ov.hidden = true; document.documentElement.classList.remove('cmdk-lock');
      const p = this.prevFocus; this.prevFocus = null; if (p && p.isConnected && p.focus) try { p.focus({ preventScroll: true }); } catch (e) { }
    },
    toggle() { this.isOpen() ? this.close() : this.open(); },
    render() {
      const qs = norm(q('#cmdkQ', this.ov).value.trim());
      const stat = staticActions(), taken = new Set(stat.map(a => a.label));
      let all = stat.concat(pageActions(taken));
      const rec = this.recent();
      if (!qs) {
        const r = rec.map(id => all.find(a => a.id === id)).filter(Boolean).map(a => Object.assign({}, a, { recent: true }));
        const rest = all.filter(a => !rec.includes(a.id) && a.grp !== 'grpPage');
        this.items = r.concat(rest);
      } else {
        this.items = all.map(a => {
          const s1 = fuzzy(qs, norm(a.label)), s2 = fuzzy(qs, norm(a.en + ' ' + (a.where || '') + ' ' + tt(a.grp)));
          let s = Math.max(s1, s2 >= 0 ? s2 - 10 : -1); if (s >= 0 && rec.includes(a.id)) s += 15; if (a.grp === 'grpPage' && s >= 0) s -= 8;
          return [s, a];
        }).filter(x => x[0] >= 0).sort((x, y) => y[0] - x[0]).slice(0, 40).map(x => x[1]);
      }
      const list = q('#cmdkList', this.ov);
      list.innerHTML = this.items.length ? this.items.map((a, n) => `<li id="cmdk-${n}" class="cmdk-it" role="option" data-n="${n}" aria-selected="false">
          <span class="cmdk-l">${a.mark ? '<i class="cmdk-dot" aria-hidden="true"></i>' : ''}${escH(a.label)}</span>
          <span class="cmdk-g">${escH(a.recent ? tt('cmdRecent') : (a.where ? tt(a.grp) + ' · ' + a.where : tt(a.grp)))}</span>${a.kbd ? `<kbd dir="ltr">${escH(a.kbd)}</kbd>` : ''}</li>`).join('')
        : `<li class="cmdk-empty" role="presentation">${escH(tt('cmdEmpty'))}</li>`;
      this.mark();
    },
    mark(scroll = true) {
      qa('.cmdk-it', this.ov).forEach(li => { const on = +li.dataset.n === this.sel; li.classList.toggle('on', on); li.setAttribute('aria-selected', on); if (on && scroll) li.scrollIntoView({ block: 'nearest' }); });
      const inp = q('#cmdkQ', this.ov); if (this.items[this.sel]) inp.setAttribute('aria-activedescendant', 'cmdk-' + this.sel); else inp.removeAttribute('aria-activedescendant');
    },
    exec(n) {
      const a = this.items[n]; if (!a) return;
      this.remember(a.id); this.prevFocus = null; this.close();
      try { a.run(); } catch (e) { console.warn('ui_plus action', a.id, e); }
    },
  };

  /* ---------- quick-start tour ---------- */
  const TOUR = {
    i: 0, el: null, ring: null, steps: [
      { sel: '#btnPlay', k: 'tour1', view: 'studio' },
      { sel: '#v-studio .lib', alt: '.vtab[data-v=studio]', k: 'tour2', view: 'studio' },
      { sel: '.vtab[data-v=voices]', k: 'tour3' },
      { sel: '.vtab[data-v=ai]', k: 'tour4' },
      { sel: '#btnCmdk', k: 'tour5' },
    ],
    start(i) {
      this.end(false); this.i = i || 0;
      const ring = document.createElement('div'); ring.className = 'tour-ring'; ring.setAttribute('aria-hidden', 'true');
      const el = document.createElement('div'); el.className = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'false'); el.setAttribute('aria-labelledby', 'tourT');
      el.innerHTML = '<div class="tour-card"><small class="tour-n"></small><b id="tourT"></b><p id="tourB"></p><div class="tour-btns"><button class="btn sm ghost" data-skip></button><span class="sp"></span><button class="btn sm" data-back></button><button class="btn sm primary" data-next></button></div></div>';
      document.body.append(ring, el); this.el = el; this.ring = ring;
      el.addEventListener('click', e => { if (e.target.closest('[data-skip]')) this.end(true); else if (e.target.closest('[data-back]')) this.go(this.i - 1); else if (e.target.closest('[data-next]')) { if (this.i >= this.steps.length - 1) this.end(true); else this.go(this.i + 1); } });
      this.onMove = () => this.place(); addEventListener('resize', this.onMove); addEventListener('scroll', this.onMove, true);
      this.go(this.i);
    },
    target(s) { const vis = x => x && x.getClientRects().length && !x.closest('[hidden]'); const a = q(s.sel); if (vis(a)) return a; const b = s.alt && q(s.alt); return vis(b) ? b : null; },
    go(i) {
      if (!this.el) return; this.i = Math.max(0, Math.min(this.steps.length - 1, i)); const s = this.steps[this.i];
      if (s.view && q('#v-' + s.view) && q('#v-' + s.view).hidden) call('showView', s.view);
      q('.tour-n', this.el).textContent = (this.i + 1) + ' ' + tt('tourOf') + ' ' + this.steps.length;
      q('#tourT', this.el).textContent = tt(s.k + 'T'); q('#tourB', this.el).textContent = tt(s.k + 'B');
      q('[data-skip]', this.el).textContent = tt('tourSkip'); const bk = q('[data-back]', this.el); bk.textContent = tt('tourBack'); bk.hidden = this.i === 0;
      q('[data-next]', this.el).textContent = this.i === this.steps.length - 1 ? tt('tourDone') : tt('tourNext');
      const tg = this.target(s);
      if (tg) { try { const r = tg.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) tg.scrollIntoView({ block: 'center' }); } catch (e) { } }
      this.place(); setTimeout(() => { const n = q('[data-next]', this.el); if (n) n.focus({ preventScroll: true }); }, 30);
    },
    place() {
      if (!this.el) return; const tg = this.target(this.steps[this.i]); const card = q('.tour-card', this.el);
      if (!tg) { this.ring.hidden = true; card.style.cssText = 'top:50%;left:50%;width:' + Math.min(340, innerWidth - 24) + 'px;transform:translate(-50%,-50%)'; return; }
      this.ring.hidden = false; const r = tg.getBoundingClientRect(), pad = 6;
      Object.assign(this.ring.style, { top: (r.top - pad) + 'px', left: (r.left - pad) + 'px', width: (r.width + pad * 2) + 'px', height: (r.height + pad * 2) + 'px' });
      const cw = Math.min(340, innerWidth - 24), ch = card.offsetHeight || 170, gap = 14;
      let top = r.bottom + gap; if (top + ch > innerHeight - 8) top = r.top - gap - ch; if (top < 8) top = Math.max(8, Math.min(innerHeight - ch - 8, r.bottom + gap));
      let left = r.left + r.width / 2 - cw / 2; left = Math.max(12, Math.min(innerWidth - cw - 12, left));
      card.style.cssText = `top:${Math.round(top)}px;left:${Math.round(left)}px;width:${cw}px`;
    },
    end(remember) {
      if (remember) lsSet('amy.tour', '1');
      if (this.el) { this.el.remove(); this.el = null; } if (this.ring) { this.ring.remove(); this.ring = null; }
      if (this.onMove) { removeEventListener('resize', this.onMove); removeEventListener('scroll', this.onMove, true); this.onMove = null; }
    },
    isOpen() { return !!this.el; },
    /* first visit only: wait until the power overlay and the what's-new window are gone */
    autoStart() {
      if (lsGet('amy.tour')) return; let tries = 0;
      const tick = () => {
        if (lsGet('amy.tour') || this.el) return;
        const busy = q('#powerOv') || q('#modalOv') || (CMD.isOpen && CMD.isOpen());
        if (!busy) return this.start(0);
        if (++tries < 600) setTimeout(tick, 700);
      };
      setTimeout(tick, 1200);
    },
  };

  /* ---------- top bar buttons, mobile bar, refresh hooks ---------- */
  function addTopButtons() {
    const topR = q('.top-r'); if (!topR) return;
    if (!q('#btnCmdk')) {
      const b = document.createElement('button'); b.id = 'btnCmdk'; b.className = 'tbtn sm cmdk-btn'; b.type = 'button';
      b.innerHTML = '<span aria-hidden="true">⌘</span>'; b.onclick = () => CMD.toggle();
      topR.insertBefore(b, topR.firstChild);
    }
    if (!q('#btnTheme')) {
      const b = document.createElement('button'); b.id = 'btnTheme'; b.className = 'tbtn sm theme-btn'; b.type = 'button';
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 000 16z"/></svg>'; b.onclick = nextTheme;
      const after = q('#btnCmdk'); topR.insertBefore(b, after ? after.nextSibling : topR.firstChild);
    }
    labelButtons();
  }
  function labelButtons() {
    const c = q('#btnCmdk'); if (c) { const l = tt('cmdOpen') + ' (' + MOD + '+K)'; c.title = l; c.setAttribute('aria-label', l); }
    applyTheme(curTheme());
    qa('.vtab').forEach(b => { if (!b.getAttribute('aria-label') || b.dataset.uipLabel) { b.setAttribute('aria-label', b.textContent.trim()); b.dataset.uipLabel = 1; } });
  }
  function hookRefresh() {
    if (typeof refreshLang !== 'function' || refreshLang.__uip) return;
    const orig = refreshLang;
    const wrapped = function () { const r = orig.apply(this, arguments); try { labelButtons(); if (CMD.isOpen()) CMD.render(); if (TOUR.isOpen()) TOUR.go(TOUR.i); } catch (e) { } return r; };
    wrapped.__uip = true;
    try { refreshLang = wrapped; } catch (e) { }
  }

  document.addEventListener('keydown', e => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K' || e.code === 'KeyK')) { e.preventDefault(); e.stopPropagation(); CMD.toggle(); return; }
    if (e.key === 'Escape' && TOUR.isOpen()) { TOUR.end(true); return; }
    if (CMD.isOpen() && e.key === 'Escape') { CMD.close(); }
  }, true);

  function init() {
    try { addTopButtons(); hookRefresh(); TOUR.autoStart(); document.documentElement.classList.add('uip'); } catch (e) { console.warn('ui_plus init', e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.UIP = { CMD, TOUR, setTheme, nextTheme, theme: curTheme, themes: THEMES.map(x => x[0]) };
})();
