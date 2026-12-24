#!/usr/bin/env node
/* Amifit voice Studio — audio smoke test (used by the QA agent and CI).
   Serves a folder (default: app/), opens it in headless Chromium, presses "power", presses Play,
   and measures the real signal on the master analyser. Fails if playback is silent.
   Usage: node tools/audio_smoke.mjs [folder] [--seconds=3]
   Exit code 0 = sound, 1 = silence or page errors. Network to outside hosts is blocked, so CDN-only
   features (MP3 export) are not part of this test. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = await import('playwright')); }

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const dir = resolve(ROOT, process.argv.slice(2).find(a => !a.startsWith('--')) || 'app');
const secs = +(process.argv.find(a => a.startsWith('--seconds=')) || '--seconds=3').split('=')[1];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = join(dir, p);
    if (!file.startsWith(dir)) throw new Error('outside');
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|cdnjs/.test(m.text())) errors.push('console: ' + m.text()); });
await page.route(u => !u.href.startsWith(`http://localhost:${port}`), r => r.abort());

let ok = false;
try {
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'load' });
  await page.waitForSelector('#power', { timeout: 10000 });
  await page.click('#power');
  await page.waitForTimeout(400);
  // the "what's new" notice opens after power; close it so it does not cover the transport
  await page.keyboard.press('Escape');
  await page.evaluate(() => document.querySelectorAll('.modal-ov').forEach(m => { m.hidden = true; m.style.display = 'none'; }));
  const info = await page.evaluate(() => ({ ctx: typeof ctx !== 'undefined' && ctx ? ctx.state : 'none', tracks: (typeof P !== 'undefined' && P) ? P.tracks.length : -1 }));
  console.log('AudioContext:', info.ctx, '| tracks in project:', info.tracks);
  await page.click('#btnPlay');
  const stats = await page.evaluate(async ms => {
    const an = MIX.an, buf = new Float32Array(an.fftSize);
    let peak = 0, sum = 0, n = 0;
    const t0 = performance.now();
    while (performance.now() - t0 < ms) {
      an.getFloatTimeDomainData(buf);
      for (const v of buf) { const a = Math.abs(v); if (a > peak) peak = a; sum += v * v; n++; }
      await new Promise(r => setTimeout(r, 50));
    }
    return { peak, rms: Math.sqrt(sum / Math.max(1, n)), state: ctx.state, playing: SEQ.playing };
  }, secs * 1000);
  console.log(`playing=${stats.playing} state=${stats.state} peak=${stats.peak.toFixed(4)} rms=${stats.rms.toFixed(4)}`);
  ok = stats.peak > 0.01 && stats.rms > 0.001;
  console.log(ok ? 'PASS: playback makes sound' : 'FAIL: playback is silent');
} catch (e) {
  errors.push('test: ' + e.message);
}
if (errors.length) { console.log('Errors:\n  ' + errors.join('\n  ')); ok = false; }
await browser.close(); server.close();
process.exit(ok ? 0 : 1);
