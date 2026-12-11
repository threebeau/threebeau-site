/* heaps print helper. In a home-screen app on iPhone/iPad, window.print() does nothing,
   so there we build a PDF and hand it to the share sheet (Print, Save to Files, Messages...).
   Everywhere else we use the normal print dialog. */
(function () {
  const isStandalone = () => window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const needPdf = () => isStandalone() || (isIOS() && !window.print);
  const base = (document.currentScript && document.currentScript.src.replace(/pdf\.js.*$/, '')) || '../shared/';
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  let libs;
  const getLibs = () => libs || (libs = Promise.all([window.html2canvas ? 0 : load(base + 'vendor/html2canvas.min.js'), window.jspdf ? 0 : load(base + 'vendor/jspdf.umd.min.js')]));
  function busy(on) {
    let b = document.getElementById('hpdfBusy');
    if (!on) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'hpdfBusy'; b.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(30,30,30,.45);display:grid;place-items:center;font:600 17px system-ui,sans-serif;color:#222'; b.innerHTML = '<div style="background:#fff;border-radius:18px;padding:18px 22px;box-shadow:0 10px 30px rgba(0,0,0,.25)">Making your PDF…</div>'; document.body.appendChild(b); }
  }
  function ready(file, title) {
    const w = document.createElement('div');
    w.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(30,30,30,.45);display:grid;place-items:center;padding:20px';
    w.innerHTML = `<div style="background:#fff;border-radius:20px;padding:22px;max-width:340px;width:100%;text-align:center;font:16px system-ui,sans-serif;color:#222"><b style="font-size:19px;display:block;margin-bottom:6px">Your PDF is ready</b><p style="margin:0 0 16px;opacity:.75">Tap below, then choose Print, Save to Files or send it.</p><button id="hpGo" style="width:100%;border:0;border-radius:99px;padding:14px;font:700 17px system-ui,sans-serif;background:#F28C38;color:#fff">Print or share</button><button id="hpX" style="margin-top:10px;width:100%;border:0;background:none;font:600 15px system-ui,sans-serif;color:#555;padding:8px">Close</button></div>`;
    document.body.appendChild(w);
    const close = () => w.remove();
    w.querySelector('#hpX').onclick = close;
    w.querySelector('#hpGo').onclick = async () => {
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); close(); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      const url = URL.createObjectURL(file); window.open(url, '_blank') || (location.href = url); close();
    };
  }
  async function makePdf(html, title) {
    busy(true);
    try {
      await getLibs();
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const PW = 600, PH = 776; // letter shape, sized so text prints at a comfortable size
      const host = document.createElement('div');
      host.className = 'hpdf';
      host.style.cssText = `position:fixed;left:-12000px;top:0;width:${PW}px;background:#fff`;
      host.innerHTML = html;
      const st = document.createElement('style');
      st.textContent = `.hpdf .pp{width:${PW}px;min-height:${PH}px;box-sizing:border-box;padding:38px;border-radius:0;box-shadow:none;margin:0;background:#fff}.hpdf{display:block!important}`;
      host.prepend(st); document.body.appendChild(host);
      await Promise.all([...host.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
      const { jsPDF } = window.jspdf, pdf = new jsPDF({ unit: 'pt', format: 'letter' }), W = 612, H = 792;
      const pages = host.querySelectorAll('.pp');
      let first = true;
      const addCanvas = (c, y0, h) => {
        const part = document.createElement('canvas'); part.width = c.width; part.height = h;
        part.getContext('2d').drawImage(c, 0, y0, c.width, h, 0, 0, c.width, h);
        if (!first) pdf.addPage(); first = false;
        const r = Math.min(W / part.width, H / part.height);
        pdf.addImage(part.toDataURL('image/jpeg', .92), 'JPEG', (W - part.width * r) / 2, 0, part.width * r, part.height * r);
      };
      if (pages.length) {
        for (const p of pages) { const c = await html2canvas(p, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false }); addCanvas(c, 0, Math.min(c.height, Math.round(c.width * H / W))); }
      } else {
        host.style.padding = '38px'; host.style.boxSizing = 'border-box';
        const c = await html2canvas(host, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false }), ph = Math.round(c.width * H / W);
        for (let y = 0; y < c.height; y += ph) addCanvas(c, y, Math.min(ph, c.height - y));
      }
      host.remove();
      const name = String(title || 'heaps').replace(/[^\w\- ]+/g, '').trim() || 'heaps';
      return new File([pdf.output('blob')], name + '.pdf', { type: 'application/pdf' });
    } finally { busy(false); }
  }
  // print(box, title): box is the element holding the printable content
  window.HPrint = {
    needPdf,
    async print(box, title, fallback) {
      if (!needPdf()) return fallback ? fallback() : window.print();
      const html = box.innerHTML; document.body.classList.remove('printing', 'printingK');
      try { const f = await makePdf(html, title); ready(f, title); }
      catch (e) { if (window.HUI && HUI.toast) HUI.toast('Couldn’t make the PDF. Try again in a moment.'); }
    }
  };
})();
