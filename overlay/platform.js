/* Platform layer for the installable versions (web/PWA, Android, iOS, Windows, macOS, Linux).
   - registers the service worker (offline + always-fresh)
   - checks version.json every few minutes and on focus; when the published version changes it offers a one-tap reload
   - replaces Claude-only services with device ones when the app runs outside Claude */
(function () {
  const BUILD = '__BUILD__';
  const L = () => (typeof LANG !== 'undefined' ? LANG : 'fa');
  const S = { fa: ['نسخه جدید آماده است', 'به‌روزرسانی'], de: ['Neue Version verfügbar', 'Aktualisieren'], en: ['A new version is ready', 'Update'] };
  const s = () => S[L()] || S.en;
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  let shown = false;
  async function check() {
    if (shown || !navigator.onLine) return;
    try {
      const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
      const v = await r.json(); if (v.build && v.build !== BUILD) offer(v);
    } catch (e) { }
  }
  function offer(v) {
    shown = true;
    const bar = document.createElement('div'); bar.className = 'upd-bar'; bar.setAttribute('role', 'status');
    bar.innerHTML = '<span></span><button class="btn"></button>';
    bar.querySelector('span').textContent = s()[0] + (v.version ? ' · v' + v.version : '');
    const b = bar.querySelector('button'); b.textContent = s()[1];
    b.onclick = async () => { try { const rs = await navigator.serviceWorker?.getRegistrations?.(); for (const x of rs || []) await x.update(); const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (e) { } location.reload(); };
    document.body.appendChild(bar);
  }
  addEventListener('focus', check); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  setInterval(check, 5 * 60 * 1000); setTimeout(check, 8000);

  /* Outside Claude: save files with the browser / share sheet instead of Claude downloads */
  const inClaude = !!(window.claude && window.claude.use);
  if (!inClaude) {
    window.saveFile = async function (name, data) {
      const type = /\.mp3$/i.test(name) ? 'audio/mpeg' : /\.webm$/i.test(name) ? 'video/webm' : 'application/octet-stream';
      const blob = data instanceof Blob ? data : new Blob([data], { type });
      try {
        const f = new File([blob], name, { type });
        if (navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { await navigator.share({ files: [f], title: name }); if (typeof toast === 'function') toast(t('exported')); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      if (typeof toast === 'function') toast(t('exported'));
    };
  }
})();
