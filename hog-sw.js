// heaps of good: works offline once it's on your phone.
const V='hog-v1';
const CORE=['/heaps-give','/heaps-give?app=1','/img/hero-good-d.webp','/img/brand/apps/good-192.png','/img/brand/apps/good-512.png','/img/brand/heaps-small.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('hog-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(r.mode==='navigate'){ // fresh page when online, saved copy when not
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(u.pathname.replace(/\.html$/,'')==='/heaps-give'?'/heaps-give':r,c));return res}).catch(()=>caches.match('/heaps-give').then(m=>m||caches.match(r))));return}
  const same=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if((same&&/\.(webp|png|jpe?g|svg|js|css|woff2?)$/.test(u.pathname))||font){ // images and fonts: instant from cache, refreshed in the background
    e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>m);return m||net})))}
});
