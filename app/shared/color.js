/* heaps coloring pages: line art made from the heaps drawings, printed from Trips and Camp. */
(function () {
  window.HColor = {
    open(pages, where) {
      const sel = new Set(pages.map((p, i) => i));
      const grid = () => pages.map((p, i) => `<button class="hc-t${sel.has(i) ? ' on' : ''}" data-hc="${i}" aria-pressed="${sel.has(i)}"><img src="${p.f}" alt="" loading="lazy"><span>${p.t}</span></button>`).join('');
      HUI.sheet(`<h2>Coloring pages</h2><p class="note" style="margin-bottom:10px">Drawn from the heaps pictures. Tap to pick the ones you want.</p>
        <style>.hc-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px}.hc-t{border:2px solid #ddd;background:#fff;border-radius:12px;padding:6px;font:600 12px inherit;color:inherit;display:flex;flex-direction:column;gap:4px;align-items:center;cursor:pointer;opacity:.45}.hc-t.on{border-color:currentColor;opacity:1}.hc-t img{width:100%;aspect-ratio:1;object-fit:contain;display:block}</style>
        <div class="hc-acts" style="display:flex;gap:8px;margin-bottom:8px"><button class="btn sm ghost" id="hcAll">All</button><button class="btn sm ghost" id="hcNone">None</button></div>
        <div class="hc-g" id="hcG">${grid()}</div><button class="btn w a" id="hcGo">&#128424;&#65039; Print or save as PDF</button>`, (s) => {
        const g = s.querySelector('#hcG'), go = s.querySelector('#hcGo');
        const redo = () => { g.innerHTML = grid(); go.textContent = sel.size ? `\u{1F5A8}️ Print ${sel.size} ${sel.size === 1 ? 'page' : 'pages'}` : 'Pick at least one'; };
        redo();
        g.onclick = e => { const b = e.target.closest('[data-hc]'); if (!b) return; const i = +b.dataset.hc; sel.has(i) ? sel.delete(i) : sel.add(i); redo(); };
        s.querySelector('#hcAll').onclick = () => { pages.forEach((p, i) => sel.add(i)); redo(); };
        s.querySelector('#hcNone').onclick = () => { sel.clear(); redo(); };
        go.onclick = async () => {
          if (!sel.size) return;
          const html = pages.filter((p, i) => sel.has(i)).map(p => `<section class="pp hc-pp" style="background:#fff;color:#111;display:flex;flex-direction:column;gap:14px"><div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid #111;padding-bottom:6px"><b style="font-size:26px">${p.t}</b><small style="font-size:13px">heaps${where ? ' · ' + where : ''}</small></div><img src="${p.f}" alt="" style="width:100%;height:auto;display:block">${p.wide ? '<div style="flex:1;min-height:220px;border:2px dashed #999;border-radius:12px;display:grid;place-items:center;color:#777;font-size:15px">Draw yourself in the picture, or what happens next</div>' : ''}</section>`).join('');
          let box = document.getElementById('prtArea'); if (!box) { box = document.createElement('div'); box.id = 'prtArea'; document.body.appendChild(box); }
          box.innerHTML = html; document.body.classList.add('printing');
          await Promise.all([...box.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
          setTimeout(() => { HPrint.print(box, 'heaps coloring pages'); setTimeout(() => { document.body.classList.remove('printing'); box.innerHTML = ''; }, 800); }, 80);
        };
      });
    }
  };
})();
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hcopen]'); if (b) HColor.open(window.HCOLOR_PAGES || [], b.dataset.hcopen); });
