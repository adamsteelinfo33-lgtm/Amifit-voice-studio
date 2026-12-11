#!/usr/bin/env python3
"""Builds the installable web version into ./web from ./app + ./overlay.
Usage: python3 tools/build_web.py [version]
Every build gets a new build id; installed apps see it in version.json and update themselves."""
import json, os, shutil, sys, time, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP, OV, OUT = (os.path.join(ROOT, d) for d in ('app', 'overlay', 'web'))
src = open(os.path.join(APP, 'js', 'update.js'), encoding='utf-8').read()
m = re.search(r"APP_VERSION = '([^']+)'", src)
version = sys.argv[1] if len(sys.argv) > 1 else (m.group(1) if m else '0')
build = time.strftime('%Y%m%d%H%M%S', time.gmtime())
if os.path.isdir(OUT): shutil.rmtree(OUT)
shutil.copytree(APP, OUT)
shutil.copytree(os.path.join(OV, 'icons'), os.path.join(OUT, 'icons'))
for f in ('manifest.webmanifest', 'platform.css'): shutil.copy(os.path.join(OV, f), OUT)
js = sorted('./js/' + f for f in os.listdir(os.path.join(OUT, 'js')))
for f, extra in (('sw.js', {'__FILES__': ', '.join("'%s'" % j for j in js)}), ('platform.js', {})):
    s = open(os.path.join(OV, f), encoding='utf-8').read().replace('__BUILD__', build)
    for k, v in extra.items(): s = s.replace(k, v)
    open(os.path.join(OUT, f), 'w', encoding='utf-8').write(s)
json.dump({'version': version, 'build': build}, open(os.path.join(OUT, 'version.json'), 'w'))
p = os.path.join(OUT, 'index.html'); h = open(p, encoding='utf-8').read()
head = ('<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#0b0d12">\n'
        '<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Amifit voice">\n'
        '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n<link rel="icon" href="icons/icon-192.png">\n<link rel="stylesheet" href="platform.css">\n</head>')
h = h.replace('</head>', head, 1).replace('</body>', '<script src="platform.js"></script>\n</body>', 1)
h = h.replace('content="width=device-width, initial-scale=1"', 'content="width=device-width, initial-scale=1, viewport-fit=cover"', 1)
open(p, 'w', encoding='utf-8').write(h)
open(os.path.join(OUT, '.nojekyll'), 'w').close()
print('built web/ version', version, 'build', build)
