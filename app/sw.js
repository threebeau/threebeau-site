/* heaps apps: open every time, even with bad or no signal.
   Pages: try the network for a moment, then fall back to the saved copy.
   Scripts, styles, icons and fonts: use the saved copy right away and refresh it in the background.
   Family data never touches this cache: it lives encrypted on the phone and syncs through the API, which is left alone. */
const CACHE = 'heaps-app-v1';
const WAIT_MS = 2500;

self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('heaps-app-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// The page sends the files it just loaded, so the first visit is saved too.
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type !== 'warm' || !Array.isArray(d.urls)) return;
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(d.urls.slice(0, 200).map(async u => {
      try {
        if (!keep(new URL(u))) return;
        if (await c.match(u)) return;
        const r = await fetch(u, { credentials: 'same-origin', mode: new URL(u).origin === location.origin ? 'same-origin' : 'no-cors' });
        if (r && (r.ok || r.type === 'opaque')) await c.put(u, r);
      } catch (x) { }
    }));
  })());
});

function keep(u) {
  if (u.origin === location.origin) return u.pathname.startsWith('/app/') || u.pathname.startsWith('/img/') || u.pathname.startsWith('/fonts/');
  return u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (!keep(u)) return;
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) { e.respondWith(page(req)); return; }
  e.respondWith(asset(req));
});

async function page(req) {
  const c = await caches.open(CACHE);
  const saved = () => c.match(req, { ignoreSearch: true });
  const net = fetch(req).then(r => { if (r && r.ok && !r.redirected) c.put(req.url.split('?')[0], r.clone()); return r; });
  try {
    const r = await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('slow')), WAIT_MS))]);
    return r;
  } catch (x) {
    const s = await saved();
    if (s) { net.catch(() => { }); return s; }
    try { return await net; } catch (y) {
      return new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;background:#FFF6E5;color:#3B2416;display:grid;place-items:center;height:100vh;margin:0;text-align:center;padding:24px"><div><h2>No signal right now</h2><p>Open this app once while you have service, and after that it opens anytime, even offline.</p><button onclick="location.reload()" style="font:inherit;padding:10px 18px;border-radius:99px;border:2px solid #3B2416;background:#fff">Try again</button></div>', { headers: { 'Content-Type': 'text/html' } });
    }
  }
}

async function asset(req) {
  const c = await caches.open(CACHE);
  const hit = await c.match(req);
  const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => null);
  if (hit) { net.catch(() => { }); return hit; }
  const r = await net;
  return r || new Response('', { status: 504 });
}
