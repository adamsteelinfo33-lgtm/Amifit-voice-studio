/* Amifit voice Studio — accounts: sign up, log in, log out, forgotten password, Google sign-in.
   Backend: Neon Auth (managed Better Auth) in the Neon project "amifit-voice-studio".
   Signing in is optional; the studio works without an account. */
'use strict';
const AUTH_URL = 'https://ep-jolly-rice-bfcpg7yq.neonauth.c-5.us-west-2.aws.neon.tech/neondb/auth';

Object.assign(T.fa, {
  account: 'حساب کاربری', login: 'ورود', signup: 'ثبت‌نام', logout: 'خروج از حساب', aName: 'نام', aEmail: 'ایمیل', aPass: 'رمز عبور', aPass2: 'تکرار رمز عبور', aShow: 'نمایش رمز',
  aLoginBtn: 'ورود به حساب', aSignupBtn: 'ساخت حساب', aGoogle: 'ادامه با Google', aOr: 'یا', aForgot: 'رمز را فراموش کرده‌اید؟', aSendReset: 'ارسال لینک بازیابی', aBack: 'بازگشت به ورود',
  aNewPass: 'رمز عبور جدید', aSetPass: 'ذخیره رمز جدید', aResetTitle: 'تعیین رمز جدید', aResetSent: 'اگر این ایمیل حساب داشته باشد، لینک بازیابی رمز برایش فرستاده شد.', aResetDone: 'رمز عوض شد؛ حالا وارد شوید.',
  aHello: 'خوش آمدید', aWelcome: 'وارد شدید', aCreated: 'حساب ساخته شد و وارد شدید', aOut: 'از حساب خارج شدید', aSince: 'عضو از', aNoAcc: 'حساب ندارید؟', aHaveAcc: 'حساب دارید؟',
  aWhy: 'با حساب کاربری، اسم شما در استودیو نمایش داده می‌شود و در نسخه‌های بعدی پروژه‌ها و صداهای ساخته‌شده روی همه دستگاه‌هایتان همگام می‌شوند.', aOptional: 'استفاده از استودیو بدون حساب هم ممکن است.',
  aErrCred: 'ایمیل یا رمز عبور درست نیست.', aErrExists: 'با این ایمیل قبلاً حساب ساخته شده؛ وارد شوید.', aErrShort: 'رمز عبور باید حداقل ۸ نویسه باشد.', aErrLong: 'رمز عبور خیلی طولانی است.', aErrEmail: 'ایمیل معتبر نیست.',
  aErrMatch: 'دو رمز عبور یکی نیستند.', aErrNet: 'اتصال به سرور حساب‌ها برقرار نشد. اینترنت را بررسی کنید.', aErrRate: 'تلاش‌ها زیاد شد؛ چند دقیقه بعد دوباره امتحان کنید.', aErrToken: 'لینک بازیابی نامعتبر یا منقضی است؛ دوباره درخواست دهید.', aErr: 'کار انجام نشد:',
  aGoogleApp: 'ورود با Google فقط در نسخه وب در دسترس است؛ اینجا با ایمیل وارد شوید.',
});
Object.assign(T.en, {
  account: 'Account', login: 'Log in', signup: 'Sign up', logout: 'Log out', aName: 'Name', aEmail: 'Email', aPass: 'Password', aPass2: 'Repeat password', aShow: 'Show password',
  aLoginBtn: 'Log in', aSignupBtn: 'Create account', aGoogle: 'Continue with Google', aOr: 'or', aForgot: 'Forgot your password?', aSendReset: 'Send reset link', aBack: 'Back to log in',
  aNewPass: 'New password', aSetPass: 'Save new password', aResetTitle: 'Set a new password', aResetSent: 'If this email has an account, a password reset link has been sent to it.', aResetDone: 'Password changed; log in now.',
  aHello: 'Welcome', aWelcome: 'Logged in', aCreated: 'Account created and logged in', aOut: 'Logged out', aSince: 'Member since', aNoAcc: 'No account yet?', aHaveAcc: 'Already have an account?',
  aWhy: 'With an account your name shows in the studio, and in coming versions your projects and created voices sync across all your devices.', aOptional: 'You can also use the studio without an account.',
  aErrCred: 'Wrong email or password.', aErrExists: 'An account with this email already exists; log in instead.', aErrShort: 'The password must be at least 8 characters.', aErrLong: 'The password is too long.', aErrEmail: 'That email address is not valid.',
  aErrMatch: 'The two passwords do not match.', aErrNet: 'Could not reach the account server. Check your internet connection.', aErrRate: 'Too many attempts; try again in a few minutes.', aErrToken: 'The reset link is invalid or has expired; request a new one.', aErr: 'That did not work:',
  aGoogleApp: 'Google sign-in is only available in the web version; log in with email here.',
});
if (T.de) Object.assign(T.de, {
  account: 'Konto', login: 'Anmelden', signup: 'Registrieren', logout: 'Abmelden', aName: 'Name', aEmail: 'E-Mail', aPass: 'Passwort', aPass2: 'Passwort wiederholen', aShow: 'Passwort anzeigen',
  aLoginBtn: 'Anmelden', aSignupBtn: 'Konto erstellen', aGoogle: 'Weiter mit Google', aOr: 'oder', aForgot: 'Passwort vergessen?', aSendReset: 'Link zum Zurücksetzen senden', aBack: 'Zurück zur Anmeldung',
  aNewPass: 'Neues Passwort', aSetPass: 'Neues Passwort speichern', aResetTitle: 'Neues Passwort festlegen', aResetSent: 'Falls zu dieser E-Mail ein Konto existiert, wurde ein Link zum Zurücksetzen gesendet.', aResetDone: 'Passwort geändert; melde dich jetzt an.',
  aHello: 'Willkommen', aWelcome: 'Angemeldet', aCreated: 'Konto erstellt und angemeldet', aOut: 'Abgemeldet', aSince: 'Mitglied seit', aNoAcc: 'Noch kein Konto?', aHaveAcc: 'Schon ein Konto?',
  aWhy: 'Mit einem Konto erscheint dein Name im Studio, und in kommenden Versionen werden deine Projekte und erstellten Stimmen auf all deinen Geräten synchronisiert.', aOptional: 'Du kannst das Studio auch ohne Konto nutzen.',
  aErrCred: 'E-Mail oder Passwort ist falsch.', aErrExists: 'Mit dieser E-Mail gibt es bereits ein Konto; melde dich an.', aErrShort: 'Das Passwort muss mindestens 8 Zeichen haben.', aErrLong: 'Das Passwort ist zu lang.', aErrEmail: 'Diese E-Mail-Adresse ist ungültig.',
  aErrMatch: 'Die beiden Passwörter stimmen nicht überein.', aErrNet: 'Der Kontoserver ist nicht erreichbar. Prüfe deine Internetverbindung.', aErrRate: 'Zu viele Versuche; versuche es in ein paar Minuten erneut.', aErrToken: 'Der Link ist ungültig oder abgelaufen; fordere einen neuen an.', aErr: 'Das hat nicht geklappt:',
  aGoogleApp: 'Die Google-Anmeldung gibt es nur in der Webversion; melde dich hier mit E-Mail an.',
});

const AUTH = {
  user: null,
  K_TOKEN: 'amy.auth.token', K_USER: 'amy.auth.user',
  /* Installed apps (Android/iOS via Capacitor, desktop via Electron) open other sites in the system browser, so OAuth redirects cannot come back there */
  inShell() { return !!window.Capacitor || /Electron/i.test(navigator.userAgent); },
  token() { try { return localStorage.getItem(this.K_TOKEN) || ''; } catch (e) { return ''; } },
  store(token, user) {
    try {
      if (token) localStorage.setItem(this.K_TOKEN, token);
      if (user) localStorage.setItem(this.K_USER, JSON.stringify({ id: user.id, name: user.name, email: user.email, image: user.image || '', createdAt: user.createdAt }));
    } catch (e) { }
  },
  forget() { this.user = null; try { localStorage.removeItem(this.K_TOKEN); localStorage.removeItem(this.K_USER); } catch (e) { } },
  async call(path, body, method) {
    const headers = { Accept: 'application/json' }; const tk = this.token();
    if (body) headers['Content-Type'] = 'application/json';
    if (tk) headers.Authorization = 'Bearer ' + tk;
    let res;
    try { res = await fetch(AUTH_URL + path, { method: method || (body ? 'POST' : 'GET'), headers, credentials: 'include', body: body ? JSON.stringify(body) : undefined }); }
    catch (e) { const er = new Error(t('aErrNet')); er.code = 'NETWORK'; throw er; }
    const hdrTok = res.headers.get('set-auth-token');
    let data = null; try { data = await res.json(); } catch (e) { }
    if (!res.ok) { const er = new Error((data && (data.message || data.code)) || ('HTTP ' + res.status)); er.code = (data && data.code) || ''; er.status = res.status; throw er; }
    if (hdrTok) this.store(hdrTok);
    return data;
  },
  errText(e) {
    const c = String(e.code || '').toUpperCase(), m = String(e.message || '').toLowerCase();
    if (c === 'NETWORK') return t('aErrNet');
    if (e.status === 429) return t('aErrRate');
    if (c.includes('INVALID_EMAIL_OR_PASSWORD') || c.includes('INVALID_PASSWORD') || c.includes('USER_NOT_FOUND') || c.includes('CREDENTIAL')) return t('aErrCred');
    if (c.includes('ALREADY_EXISTS') || m.includes('already exists')) return t('aErrExists');
    if (c.includes('PASSWORD_TOO_SHORT')) return t('aErrShort');
    if (c.includes('PASSWORD_TOO_LONG')) return t('aErrLong');
    if (c.includes('INVALID_EMAIL')) return t('aErrEmail');
    if (c.includes('INVALID_TOKEN') || m.includes('invalid token')) return t('aErrToken');
    return t('aErr') + ' ' + (e.message || c);
  },
  async refresh() {
    const s = await this.call('/get-session').catch(e => (e.code === 'NETWORK' ? undefined : null));
    if (s === undefined) return; /* offline: keep the cached user */
    if (s && s.user) { this.user = s.user; this.store(s.session && s.session.token, s.user); }
    else this.forget();
    this.render();
  },
  async signUp(name, email, password) {
    const d = await this.call('/sign-up/email', { name, email, password });
    this.store(d && d.token, d && d.user); this.user = d && d.user; await this.refresh();
    if (!this.user && d && d.user) { this.user = d.user; this.render(); }
  },
  async signIn(email, password) {
    const d = await this.call('/sign-in/email', { email, password, rememberMe: true });
    this.store(d && d.token, d && d.user); this.user = d && d.user; await this.refresh();
    if (!this.user && d && d.user) { this.user = d.user; this.render(); }
  },
  async google() {
    const back = location.origin + location.pathname;
    const d = await this.call('/sign-in/social', { provider: 'google', callbackURL: back, errorCallbackURL: back });
    if (d && d.url) location.href = d.url;
  },
  async requestReset(email) { await this.call('/request-password-reset', { email, redirectTo: location.origin + location.pathname }); },
  async resetPassword(token, newPassword) { await this.call('/reset-password', { token, newPassword }); },
  async signOut() { await this.call('/sign-out', {}).catch(() => { }); this.forget(); this.render(); toast(t('aOut')); MODAL.close(); },

  initials(u) { const s = (u.name || u.email || '?').trim(); const p = s.split(/\s+/); return ((p[0] || '')[0] + ((p[1] || '')[0] || '')).toUpperCase(); },
  render() {
    const b = $('#btnAcct'); if (!b) return; const u = this.user;
    b.classList.toggle('in', !!u);
    b.innerHTML = u ? `<span class="av">${u.image ? `<img src="${esc(u.image)}" alt="">` : esc(this.initials(u))}</span><span class="nm">${esc(u.name || u.email)}</span>` : `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg><span>${esc(t('login'))}</span>`;
    b.title = u ? t('account') : t('login') + ' / ' + t('signup');
  },
  show(mode) {
    if (this.user) return this.showProfile();
    mode = mode || 'login';
    const su = mode === 'signup', fg = mode === 'forgot';
    const google = this.inShell() ? '' : `<button type="button" class="btn full gbtn" id="aGoogle"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>${esc(t('aGoogle'))}</button><div class="aor"><span>${esc(t('aOr'))}</span></div>`;
    const tabs = fg ? '' : `<div class="atabs" role="tablist"><button type="button" role="tab" class="${su ? '' : 'on'}" aria-selected="${!su}" data-amode="login">${esc(t('login'))}</button><button type="button" role="tab" class="${su ? 'on' : ''}" aria-selected="${su}" data-amode="signup">${esc(t('signup'))}</button></div>`;
    const fields = fg
      ? `<label class="afld"><span>${esc(t('aEmail'))}</span><input class="inp" id="aEmail" type="email" dir="ltr" autocomplete="email" required></label>`
      : `${su ? `<label class="afld"><span>${esc(t('aName'))}</span><input class="inp" id="aName" autocomplete="name" maxlength="60" required></label>` : ''}
        <label class="afld"><span>${esc(t('aEmail'))}</span><input class="inp" id="aEmail" type="email" dir="ltr" autocomplete="email" required></label>
        <label class="afld"><span>${esc(t('aPass'))}</span><input class="inp" id="aPass" type="password" dir="ltr" minlength="8" maxlength="128" autocomplete="${su ? 'new-password' : 'current-password'}" required></label>
        ${su ? `<label class="afld"><span>${esc(t('aPass2'))}</span><input class="inp" id="aPass2" type="password" dir="ltr" minlength="8" maxlength="128" autocomplete="new-password" required></label>` : ''}
        <label class="achk"><input type="checkbox" id="aShowP"> ${esc(t('aShow'))}</label>`;
    const submit = fg ? t('aSendReset') : su ? t('aSignupBtn') : t('aLoginBtn');
    const foot = fg ? `<button type="button" class="alink" data-amode="login">${esc(t('aBack'))}</button>`
      : su ? `<span>${esc(t('aHaveAcc'))}</span> <button type="button" class="alink" data-amode="login">${esc(t('login'))}</button>`
        : `<button type="button" class="alink" data-amode="forgot">${esc(t('aForgot'))}</button><span class="sp"></span><span>${esc(t('aNoAcc'))}</span> <button type="button" class="alink" data-amode="signup">${esc(t('signup'))}</button>`;
    const html = `<div class="auth">${tabs}${fg ? '' : google}<form id="aForm" novalidate>${fields}<div id="aMsg" class="amsg" role="alert" hidden></div>
      <button class="btn primary full" id="aSubmit" type="submit">${esc(submit)}</button></form><div class="afoot">${foot}</div>
      ${su ? `<p class="anote">${esc(t('aWhy'))}</p>` : `<p class="anote">${esc(t('aOptional'))}</p>`}</div>`;
    MODAL.open(fg ? t('aForgot') : t('account'), html, ov => {
      ov.querySelector('.modal').classList.add('modal-auth');
      ov.querySelectorAll('[data-amode]').forEach(x => x.onclick = () => this.show(x.dataset.amode));
      const g = ov.querySelector('#aGoogle'); if (g) g.onclick = () => this.run(ov, () => this.google());
      const sp = ov.querySelector('#aShowP'); if (sp) sp.onchange = () => ov.querySelectorAll('input[type=password],input[data-pw]').forEach(i => { i.dataset.pw = 1; i.type = sp.checked ? 'text' : 'password'; });
      ov.querySelector('#aForm').onsubmit = e => {
        e.preventDefault();
        const v = id => (ov.querySelector('#' + id) || {}).value || '';
        const email = v('aEmail').trim(), pass = v('aPass');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return this.msg(ov, t('aErrEmail'));
        if (fg) return this.run(ov, async () => { await this.requestReset(email); this.msg(ov, t('aResetSent'), 'ok'); });
        if (pass.length < 8) return this.msg(ov, t('aErrShort'));
        if (su) {
          const name = v('aName').trim() || email.split('@')[0];
          if (pass !== v('aPass2')) return this.msg(ov, t('aErrMatch'));
          return this.run(ov, async () => { await this.signUp(name, email, pass); MODAL.close(); toast(t('aCreated')); });
        }
        this.run(ov, async () => { await this.signIn(email, pass); MODAL.close(); toast(t('aWelcome') + (this.user && this.user.name ? ': ' + this.user.name : '')); });
      };
      setTimeout(() => { const f = ov.querySelector(su ? '#aName' : '#aEmail'); if (f) f.focus(); }, 30);
    });
  },
  showReset(token) {
    const html = `<div class="auth"><form id="aForm" novalidate><label class="afld"><span>${esc(t('aNewPass'))}</span><input class="inp" id="aPass" type="password" dir="ltr" minlength="8" maxlength="128" autocomplete="new-password" required></label>
      <label class="afld"><span>${esc(t('aPass2'))}</span><input class="inp" id="aPass2" type="password" dir="ltr" minlength="8" maxlength="128" autocomplete="new-password" required></label>
      <div id="aMsg" class="amsg" role="alert" hidden></div><button class="btn primary full" type="submit">${esc(t('aSetPass'))}</button></form></div>`;
    MODAL.open(t('aResetTitle'), html, ov => {
      ov.querySelector('.modal').classList.add('modal-auth');
      ov.querySelector('#aForm').onsubmit = e => {
        e.preventDefault(); const p = ov.querySelector('#aPass').value;
        if (p.length < 8) return this.msg(ov, t('aErrShort'));
        if (p !== ov.querySelector('#aPass2').value) return this.msg(ov, t('aErrMatch'));
        this.run(ov, async () => { await this.resetPassword(token, p); toast(t('aResetDone')); this.show('login'); });
      };
    });
  },
  showProfile() {
    const u = this.user; let since = '';
    try { if (u.createdAt) since = new Intl.DateTimeFormat(LANG, { dateStyle: 'medium' }).format(new Date(u.createdAt)); } catch (e) { }
    const html = `<div class="auth"><div class="aprof"><span class="av big">${u.image ? `<img src="${esc(u.image)}" alt="">` : esc(this.initials(u))}</span><div><b>${esc(t('aHello'))}${RTL_LANGS.includes(LANG) ? '،' : ','} ${esc(u.name || '')}</b><small dir="ltr">${esc(u.email || '')}</small>${since ? `<small>${esc(t('aSince'))} ${esc(since)}</small>` : ''}</div></div>
      <p class="anote">${esc(t('aWhy'))}</p><button class="btn full warn" id="aOut">${esc(t('logout'))}</button></div>`;
    MODAL.open(t('account'), html, ov => {
      ov.querySelector('.modal').classList.add('modal-auth');
      ov.querySelector('#aOut').onclick = () => this.signOut();
    });
  },
  msg(ov, text, kind) { const m = ov.querySelector('#aMsg'); if (!m) return toast(text, kind === 'ok' ? '' : 'warn'); m.hidden = false; m.className = 'amsg ' + (kind || 'err'); m.textContent = text; },
  async run(ov, fn) {
    const btns = [...ov.querySelectorAll('button')]; btns.forEach(b => b.disabled = true);
    try { await fn(); } catch (e) { if (ov.isConnected) this.msg(ov, this.errText(e)); else toast(this.errText(e), 'warn'); }
    finally { btns.forEach(b => { if (b.isConnected) b.disabled = false; }); }
  },
  init() {
    try { const c = localStorage.getItem(this.K_USER); if (c) this.user = JSON.parse(c); } catch (e) { }
    const topR = $('.top-r'); if (!topR || $('#btnAcct')) return;
    const b = document.createElement('button'); b.id = 'btnAcct'; b.className = 'btn acct'; b.onclick = () => this.show();
    topR.insertBefore(b, topR.firstChild); this.render();
    const q = new URLSearchParams(location.search), tok = q.get('token');
    if (tok || q.get('error')) { history.replaceState(null, '', location.pathname + location.hash); }
    if (tok) setTimeout(() => this.showReset(tok), 400);
    this.refresh();
  },
};

/* keep the account button text in the chosen language */
const _applyLangAuth = applyLang;
applyLang = function () { _applyLangAuth.apply(this, arguments); AUTH.render(); };
document.addEventListener('DOMContentLoaded', () => AUTH.init());
