/* Printable viewer: opens .t1-sh sheets on the page instead of as bare image files. */
(function () {
  var links = [].slice.call(document.querySelectorAll('.t1-sh a, .sbx-set a'));
  if (!links.length) return;
  var css = document.createElement('style');
  css.textContent = '.sbx{position:fixed;inset:0;z-index:9999;background:rgba(43,30,48,.86);display:none;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}.sbx.on{display:flex}' +
    '.sbx figure{margin:0;max-width:min(720px,100%);max-height:100%;display:flex;flex-direction:column;align-items:center;gap:10px}' +
    '.sbx img{max-width:100%;max-height:calc(100vh - 110px);width:auto;height:auto;border-radius:10px;box-shadow:0 18px 50px rgba(0,0,0,.45);background:#fff}' +
    '.sbx figcaption{color:#FFF6E5;font:700 19px Fredoka,sans-serif;text-align:center}.sbx figcaption small{display:block;font:500 14px "Hanken Grotesk",sans-serif;opacity:.8}' +
    '.sbx button{position:absolute;border:3px solid #3A2140;background:#FFD66B;color:#3A2140;font:700 22px/1 Fredoka,sans-serif;border-radius:50%;width:50px;height:50px;cursor:pointer;box-shadow:3px 3px 0 #3A2140}' +
    '.sbx .x{top:16px;right:16px}.sbx .p{left:16px;top:50%}.sbx .n{right:16px;top:50%}@media(max-width:700px){.sbx .p,.sbx .n{top:auto;bottom:16px}}';
  document.head.appendChild(css);
  var box = document.createElement('div');
  box.className = 'sbx'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button class="x" aria-label="Close">&times;</button><button class="p" aria-label="Previous page">&lsaquo;</button><button class="n" aria-label="Next page">&rsaquo;</button>';
  document.body.appendChild(box);
  var img = box.querySelector('img'), cap = box.querySelector('figcaption'), cur = 0;
  function show(i) {
    cur = (i + links.length) % links.length;
    var a = links[cur], t = a.querySelector('b'), w = a.querySelector('small'), im = a.querySelector('img');
    img.src = a.getAttribute('href'); img.alt = im ? im.alt : '';
    cap.innerHTML = (t ? t.innerHTML : '') + (w ? '<small>' + w.innerHTML + ' &middot; page ' + (cur + 1) + ' of ' + links.length + '</small>' : '');
    box.classList.add('on'); document.documentElement.style.overflow = 'hidden';
  }
  function close() { box.classList.remove('on'); document.documentElement.style.overflow = ''; }
  links.forEach(function (a, i) { a.removeAttribute('target'); a.addEventListener('click', function (e) { e.preventDefault(); show(i); }); });
  [].forEach.call(document.querySelectorAll('[data-sbx-open]'), function (b) { b.addEventListener('click', function (e) { e.preventDefault(); var f = document.querySelector(b.getAttribute('data-sbx-open') + ' a'); show(Math.max(0, links.indexOf(f))); }); });
  box.querySelector('.x').onclick = close;
  box.querySelector('.p').onclick = function () { show(cur - 1); };
  box.querySelector('.n').onclick = function () { show(cur + 1); };
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('on')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1);
  });
})();
