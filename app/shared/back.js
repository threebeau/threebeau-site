/* "Back to the site" bar for people trying a demo from threebeau.com. Hidden in installed apps and for families using their own code. */
(function () {
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('code')) return;
    try { if (window.self !== window.top) return; } catch (e) { return; }
    if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return;
    if (navigator.standalone) return;
    var ref = document.referrer, back = '/heaps';
    try { var u = new URL(ref); if (u.origin === location.origin && !/\/app\//.test(u.pathname)) back = u.pathname + u.search + u.hash; else if (u.origin !== location.origin && !q.get('demo')) return; } catch (e) { if (!q.get('demo')) return; }
    try { var k = 'heaps.back'; if (back !== '/heaps') sessionStorage.setItem(k, back); else back = sessionStorage.getItem(k) || back; } catch (e) { }
    var a = document.createElement('a'); a.href = back; a.className = 'hbk';
    a.innerHTML = '<span aria-hidden="true">&larr;</span> Back to the heaps site';
    var s = document.createElement('style');
    s.textContent = '.hbk{display:flex;align-items:center;justify-content:center;gap:8px;background:#3A2140;color:#FFF6E5;font:600 14px/1 Fredoka,system-ui,sans-serif;text-decoration:none;padding:10px 14px;position:relative;z-index:50}.hbk:hover{background:#2a1730}.hbk span{font-size:16px}';
    document.head.appendChild(s);
    var put = function () { if (document.body && !document.body.contains(a)) document.body.insertBefore(a, document.body.firstChild); };
    if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
    window.addEventListener('load', put); var n = 0, t = setInterval(function () { put(); if (++n > 20) clearInterval(t); }, 300);
  } catch (e) { }
})();
