#!/usr/bin/env python3
"""Find broken image/asset references anywhere on the site.

Static pass: every .html/.css/.js file, every quoted string or attribute that
names an image (src, srcset, url(), data-*, JS strings), plus image names
built in JS like 'img/live-'+k+'.jpg' (the prefix must match at least one file).
Browser pass (--browser): loads every page on desktop and phone sizes and
reports any local request that 404s and any <img> that failed to load.

Usage: python3 .github/sitecheck/check_images.py [--browser]
Exit code 1 if anything is broken.
"""
import os, re, sys, glob, threading, http.server, socketserver, functools

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
EXT = r'(?:png|jpe?g|webp|gif|svg|avif|ico|mp4|webm)'
SKIP_DIRS = {'.git', '.github', 'node_modules', 'vendor'}  # vendor: third-party minified libraries, not our pages
problems = []
IGNORE = {'photo.jpg'}  # default name for customer uploads, not a site file

def files(exts):
    for d, ds, fs in os.walk(ROOT):
        ds[:] = [x for x in ds if x not in SKIP_DIRS]
        for f in fs:
            if f.endswith(exts):
                yield os.path.join(d, f)

def exists(ref, base):
    ref = ref.split('#')[0].split('?')[0]
    if not ref or ref.startswith(('http:', 'https:', 'data:', '//', 'blob:', 'mailto:')):
        return True
    p = os.path.join(ROOT, ref.lstrip('/')) if ref.startswith('/') else os.path.normpath(os.path.join(base, ref))
    if os.path.exists(p):
        return True
    # bare file names held in data-* attributes are looked up in img/
    return '/' not in ref and os.path.exists(os.path.join(ROOT, 'img', ref))

def static():
    lit = re.compile(r'''["'(=\s,]([^"'()\s,<>{}`]*?\.''' + EXT + r''')(?=[?#"')\s,])''', re.I)
    built = re.compile(r'''['"]([^'"\s]*?)['"]\s*\+[^;'"]{1,60}\+\s*['"](\.''' + EXT + r''')['"]''', re.I)
    for f in files(('.html', '.css', '.js')):
        s = open(f, encoding='utf-8', errors='ignore').read()
        base = os.path.dirname(f); rel = os.path.relpath(f, ROOT)
        for m in lit.finditer(s):
            ref = m.group(1)
            if '${' in ref or '+' in ref or ref.startswith(('http', 'data:')) or os.path.basename(ref).startswith('.') or ref in IGNORE:
                continue
            if not exists(ref, base):
                line = s.count('\n', 0, m.start()) + 1
                problems.append(f'{rel}:{line}  missing file: {ref}')
        for m in built.finditer(s):
            pre, ext = m.group(1), m.group(2)
            if not pre or pre.endswith('/') or ('/' not in pre and not pre.startswith(('img', 'shot'))):
                continue  # a bare folder prefix can't be checked statically; the browser pass covers it
            pat = os.path.normpath(os.path.join(base, pre)) + '*' + ext
            if not glob.glob(pat):
                line = s.count('\n', 0, m.start()) + 1
                problems.append(f'{rel}:{line}  code builds {pre}…{ext} but no such files exist')

def browser():
    from playwright.sync_api import sync_playwright
    H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
    srv = socketserver.TCPServer(('127.0.0.1', 0), H); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    pages = sorted(os.path.relpath(f, ROOT) for f in files(('.html',)))
    with sync_playwright() as p:
        b = p.chromium.launch()
        for vp in ({'width': 1440, 'height': 900}, {'width': 390, 'height': 844}):
            ctx = b.new_context(viewport=vp)
            for page in pages:
                pg = ctx.new_page(); bad = set()
                pg.on('response', lambda r: r.status >= 400 and f'127.0.0.1:{port}' in r.url and bad.add(f'{r.status} {r.url.split(str(port))[1]}'))
                try:
                    pg.goto(f'http://127.0.0.1:{port}/{page}', wait_until='load', timeout=20000)
                    pg.evaluate('window.scrollTo(0,document.body.scrollHeight)'); pg.wait_for_timeout(600)
                    for u in pg.evaluate('''[...document.images].filter(i=>i.currentSrc&&i.complete&&i.naturalWidth===0&&!i.currentSrc.startsWith('data:')).map(i=>i.currentSrc)'''):
                        if f'127.0.0.1:{port}' in u: bad.add('broken <img> ' + u.split(str(port))[1])
                except Exception as e:
                    bad.add(f'page error: {e.__class__.__name__}')
                for x in sorted(bad):
                    if 'favicon' not in x:
                        problems.append(f'{page} [{vp["width"]}px]  {x}')
                pg.close()
            ctx.close()
        b.close()
    srv.shutdown()

static()
if '--browser' in sys.argv:
    browser()
seen = []
for x in problems:
    if x not in seen: seen.append(x)
print('\n'.join(seen) if seen else 'All image references OK.')
sys.exit(1 if seen else 0)
