/* Amifit voice Studio desktop shell: always opens the live online version, so every update published online
   reaches this app on the next launch (and through the in-app "update" bar while it is open).
   Without internet it opens the copy bundled at build time. */
const { app, BrowserWindow, shell, session } = require('electron');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const path = require('path'), fs = require('fs');
const URL_LIVE = fs.readFileSync(path.join(__dirname, 'app-url.txt'), 'utf8').trim();
const OFFLINE = path.join(__dirname, 'offline', 'index.html');
function create() {
  const win = new BrowserWindow({ width: 1440, height: 920, minWidth: 900, minHeight: 600, backgroundColor: '#0b0d12', title: 'Amifit voice Studio', icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true, webPreferences: { contextIsolation: true, sandbox: true } });
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(['media', 'clipboard-sanitized-write', 'fullscreen'].includes(perm)));
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(URL_LIVE) && !url.startsWith('file:')) { e.preventDefault(); shell.openExternal(url); } });
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => { if (isMain && !url.startsWith('file:') && fs.existsSync(OFFLINE)) win.loadFile(OFFLINE); });
  win.loadURL(URL_LIVE);
}
app.whenReady().then(() => { create(); app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) create(); }); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
