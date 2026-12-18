/* One receipt, two jobs: food goes to Kitchen's pantry and comes off the list; every line lands in Budget. */
(function () {
  const H = window.Heaps, U = window.HUI;
  const FOOD = /(milk|egg|bread|cheese|butter|yogurt|chicken|beef|pork|turkey|fish|salmon|apple|banana|berr|grape|orange|lettuce|spinach|carrot|onion|potato|tomato|pepper|rice|pasta|flour|oat|cereal|tortilla|bean|sauce|snack|cracker|coffee|tea|juice|fruit|veg|avocado|lemon|lime|garlic|sugar|salt|spice|meat|sausage|bacon|ham|frozen|peas|corn|broccoli)/i;
  const HOUSE = /(towel|tissue|soap|detergent|paper|trash|bag|clean|wipe|sponge|foil|wrap|battery|bulb|shampoo|toothpaste|diaper)/i;
  const KIDS = /(vitamin|toy|crayon|kid|school)/i;
  function guessCat(n) { return FOOD.test(n) ? 'Groceries' : HOUSE.test(n) ? 'Household' : KIDS.test(n) ? 'Kids' : 'Groceries'; }
  function parse(txt) {
    return txt.split(/\n/).map(l => l.trim()).filter(Boolean).map(l => {
      const m = l.match(/^(.*?)[\s$]+(\d+(?:\.\d{1,2})?)\s*$/); const name = (m ? m[1] : l).replace(/[\s.$-]+$/, '').trim(); const price = m ? +m[2] : 0;
      return { name, price, cat: guessCat(name), food: FOOD.test(name) };
    }).filter(x => x.name && !/^(sub)?total|tax|change|cash|visa|balance/i.test(x.name));
  }
  function apply(r) {
    const rid = H.rid();
    H.put('shared.receipts', { id: rid, store: r.store, date: r.date, lines: r.lines, total: r.lines.reduce((a, x) => a + (+x.price || 0), 0) });
    const byCat = {}; r.lines.forEach(x => { byCat[x.cat] = (byCat[x.cat] || 0) + (+x.price || 0); });
    Object.entries(byCat).forEach(([cat, amt]) => H.put('b.tx', { date: r.date, amount: Math.round(amt * 100) / 100, cat, note: r.store + ' receipt', receipt: rid }));
    let pantry = 0, crossed = 0;
    r.lines.filter(x => x.food && x.pantry !== false).forEach(x => {
      const key = x.name.toLowerCase().split(/\s+/)[0];
      const p = H.list('k.pantry').find(p => p.name.toLowerCase().includes(key));
      if (p) H.put('k.pantry', { id: p.id, qty: (+p.qty || 0) + 1 }); else { const ks = (H.setting('k.settings').stores || ['Groceries']); H.put('k.pantry', { name: x.name, qty: 1, low: 0, place: 'Pantry', store: ks.includes(r.store) ? r.store : ks[0] }); }
      pantry++;
      const it = H.list('k.items').find(i => !i.done && i.text.toLowerCase().includes(key)); if (it) { H.put('k.items', { id: it.id, done: true }); crossed++; }
    });
    return { pantry, crossed, cats: byCat };
  }
  function open(onDone) {
    const stores = (H.setting('k.settings').stores || ['Groceries']);
    U.sheet(`<h2>Add a receipt</h2><p class="note" style="margin-bottom:10px">Type or paste the lines, one item per line with its price. Food goes to your pantry and comes off your list. Everything lands in your budget.</p>
      <div class="grid2"><label class="fld"><span>Store</span><select name="store">${stores.map(s => `<option>${U.esc(s)}</option>`).join('')}<option>Other</option></select></label>
      <label class="fld"><span>Date</span><input type="date" name="date" value="${U.iso(U.today())}"></label></div>
      <label class="fld"><span>Lines</span><textarea name="txt" rows="7" placeholder="Bananas 2.14&#10;Milk 4.29&#10;Paper towels 9.99"></textarea></label>
      <div id="pv"></div><button class="btn w a" id="go">Add receipt</button>
      ${window.HSmart ? `<button class="btn w ghost" id="snapr" style="margin-top:8px">&#128247; Snap a photo of the receipt instead &#10024;</button>` : `<p class="note" style="margin-top:10px">&#10024; With smart features, you just snap a photo instead.</p>`}`, (s, close) => {
      const ta = s.querySelector('[name=txt]'), pv = s.querySelector('#pv');
      const sr = s.querySelector('#snapr'); if (sr) sr.onclick = () => { close(); snap(); };
      ta.oninput = () => { const ls = parse(ta.value); pv.innerHTML = ls.length ? `<div class="card soft">${ls.map(x => `<div class="row"><div class="gr">${U.esc(x.name)}<small>${x.cat}${x.food ? ' · to pantry' : ''}</small></div><b>${U.money(x.price)}</b></div>`).join('')}</div>` : ''; };
      s.querySelector('#go').onclick = () => {
        const f = U.form(s), lines = parse(f.txt); if (!lines.length) { U.toast('Type at least one line, like Milk 4.29'); ta.focus(); return; }
        close(); confirm({ store: f.store, date: f.date, lines }, res => {
          U.toast(`Added. ${res.pantry} to pantry, ${res.crossed} off the list, ${Object.keys(res.cats).length} budget ${Object.keys(res.cats).length === 1 ? 'category' : 'categories'}.`);
          onDone && onDone(); });
      };
    });
  }
  // Before anything lands in the pantry, the family picks which food is actually for home (not the work lunch or a gift).
  function confirm(r, done) {
    const food = r.lines.map((x, i) => [x, i]).filter(([x]) => x.food);
    if (!food.length) return done(apply(r));
    U.sheet(`<h2>Which of these are for home?</h2><p class="note" style="margin-bottom:10px">Checked items go in your pantry. Uncheck anything that isn\u2019t, like a work lunch or a gift. Everything still counts in your budget.</p>
      <div class="card soft">${food.map(([x, i]) => `<label class="row" style="cursor:pointer"><input type="checkbox" data-pi="${i}" checked style="margin-right:10px"><div class="gr">${U.esc(x.name)}</div></label>`).join('')}</div>
      <button class="btn w a" id="ok" style="margin-top:12px">Add it</button>`, (s, close) => {
      s.querySelector('#ok').onclick = () => { s.querySelectorAll('[data-pi]').forEach(c => { r.lines[+c.dataset.pi].pantry = c.checked; }); close(); done(apply(r)); };
    });
  }
  // ---------- Snap a photo (smart) ----------
  const H$ = () => window.HSmart;
  function shrink(file) {
    return new Promise((ok, no) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.8).split(',')[1]); };
      img.onerror = () => { URL.revokeObjectURL(url); no(new Error('img')); }; img.src = url;
    });
  }
  // Long receipts get cut into overlapping slices so small print stays readable (each slice is read at full size).
  function slices(file) {
    return new Promise((ok, no) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { const W = img.naturalWidth, Ht = img.naturalHeight, ratio = Ht / W;
        const n = ratio > 1.8 ? Math.min(5, Math.ceil(ratio / 1.3)) : 1, ov = n > 1 ? Math.round(Ht * 0.04) : 0, step = Math.ceil(Ht / n), out = [];
        for (let i = 0; i < n; i++) { const y0 = Math.max(0, i * step - ov), y1 = Math.min(Ht, (i + 1) * step + ov), h = y1 - y0;
          const k = Math.min(1, 1568 / Math.max(W, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(h * k));
          const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, y0, W, h, 0, 0, c.width, c.height); out.push(c.toDataURL('image/jpeg', 0.85).split(',')[1]); }
        URL.revokeObjectURL(url); ok(out); };
      img.onerror = () => { URL.revokeObjectURL(url); no(new Error('img')); }; img.src = url;
    });
  }
  async function snapReceipt(file, keep) {
    let data = keep; if (!data) { try { data = await slices(file); } catch (e) { return U.toast("We couldn't open that photo. Try another one."); } }
    let res; try { res = await HSmart.run('receipt_photo', { image: { data: data[0], media_type: 'image/jpeg' }, images: data.map(d => ({ data: d, media_type: 'image/jpeg' })) }, data.length > 1 ? 'Reading your long receipt…' : 'Reading your receipt…'); } catch (e) {
      // keep the photo so one tap tries again; nothing they did is lost
      if (!e || !/^(trial_over|cap|budget|light_cap|local|not_member)$/.test(e.code || '')) setTimeout(() => U.toast("That receipt didn't go through. We kept your photo.", { act: 'Try again', fn: () => snapReceipt(null, data) }), 80);
      return; }
    const r = res.result || {}, num = v => { const n = parseFloat(String(v ?? '').replace(/[^0-9.-]/g, '')); return isFinite(n) ? Math.round(n * 100) / 100 : 0; };
    const lines = (Array.isArray(r.lines) ? r.lines : []).map(l => ({ name: String(l && (l.name || l.text || l.item) || '').replace(/\s+/g, ' ').trim(), price: num(l && (l.price ?? l.amount)) })).filter(l => l.name);
    const tax = num(r.tax), kst = (H.setting('k.settings').stores || []), date = /^\d{4}-\d{2}-\d{2}$/.test(r.date || '') ? r.date : U.iso(U.today());
    const store = String(r.store || '').trim() || kst[0] || 'Store';
    if (!lines.length) return U.toast("We couldn't read any items. Try a closer, flatter photo, or type it in.");
    if (tax > 0) lines.push({ name: 'Sales tax', price: tax, tax: true });
    const row = (l, i) => `<div class="rl" data-i="${i}"><input value="${U.esc(l.name)}" data-k="name" aria-label="Item"><input value="${l.price.toFixed(2)}" data-k="price" inputmode="decimal" aria-label="Price"><button class="ib" data-del="${i}" aria-label="Remove line">&times;</button></div>`;
    U.sheet(`<h2>&#10024; Your receipt</h2><p class="note" style="margin-bottom:10px">Fix anything we misread, then add it.${U.hasApp('kitchen') ? ' Food goes to your heaps Kitchen pantry and comes off your list.' : ''} Everything lands in your budget.</p>
      <div class="grid2"><label class="fld"><span>Store</span><input name="store" list="kst" value="${U.esc(store)}"><datalist id="kst">${kst.map(x => `<option value="${U.esc(x)}">`).join('')}</datalist></label><label class="fld"><span>Date</span><input type="date" name="date" value="${date}"></label></div>
      <div id="gap"></div><div class="card soft" id="rls"></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><button class="btn ghost sm" id="addl">+ Add a line</button><button class="btn ghost sm" id="more">&#128247; Snap the rest of it</button></div>
      <div class="row" style="border:0;margin-bottom:10px"><div class="gr"><b class="f">Total</b><small id="chk"></small></div><b class="f" id="tot"></b></div>
      <button class="btn w a" id="go">Add this receipt</button>${HSmart.sourcesHTML(res.sources)}<p class="sm-dis">${U.esc(HSmart.DISCLAIM)}</p>`, (s, close) => {
      const box = s.querySelector('#rls');
      const read = () => [...box.querySelectorAll('.rl')].map(el => ({ name: el.querySelector('[data-k=name]').value.trim(), price: num(el.querySelector('[data-k=price]').value), tax: lines[+el.dataset.i] && lines[+el.dataset.i].tax })).filter(l => l.name);
      const sum = () => { const ls = read(), t = ls.reduce((a, l) => a + l.price, 0), rt = num(r.total); s.querySelector('#tot').textContent = U.money(t); s.querySelector('#chk').textContent = rt ? (Math.abs(rt - t) < 0.02 ? 'Matches the receipt total' : 'Receipt says ' + U.money(rt)) : '';
        const g = s.querySelector('#gap'); g.innerHTML = rt && t < rt * 0.85 ? `<div class="card" style="background:#FFF3D6;border:2px solid #E8A33D;padding:12px 14px;margin-bottom:10px"><b>We only read ${U.money(t)} of your ${U.money(rt)} receipt.</b><br><small>Long receipts are hard to read in one shot. Tap <b>Snap the rest of it</b> and take a close photo of the part we missed, and we'll add those lines here.</small></div>` : ''; };
      const draw = () => { box.innerHTML = lines.map((l, i) => l && row(l, i)).join('') || '<p class="empty">No lines</p>'; sum(); };
      draw();
      box.addEventListener('input', sum);
      box.addEventListener('click', e => { const d = e.target.closest('[data-del]'); if (!d) return; const cur = read(); lines.length = 0; cur.forEach(l => lines.push(l)); lines.splice(+d.dataset.del, 1); draw(); });
      s.querySelector('#more').onclick = () => { const fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.setAttribute('capture', 'environment');
        fi.onchange = async () => { const f = fi.files && fi.files[0]; if (!f) return; let d; try { d = await slices(f); } catch (e) { return U.toast("We couldn't open that photo."); }
          let r2; try { r2 = await HSmart.run('receipt_photo', { image: { data: d[0], media_type: 'image/jpeg' }, images: d.map(x => ({ data: x, media_type: 'image/jpeg' })) }, 'Reading the rest…'); } catch (e) { return; }
          const cur = read(); lines.length = 0; cur.forEach(l => lines.push(l)); const seen = new Set(cur.map(l => l.name.toLowerCase() + '|' + l.price.toFixed(2)));
          let n = 0; (Array.isArray((r2.result || {}).lines) ? r2.result.lines : []).forEach(l => { const nm = String(l && l.name || '').trim(), pr = num(l && l.price); if (!nm) return; const k = nm.toLowerCase() + '|' + pr.toFixed(2); if (seen.has(k)) return; seen.add(k); lines.push({ name: nm, price: pr }); n++; });
          if (!r.total && r2.result && r2.result.total) r.total = r2.result.total; draw(); U.toast(n ? 'Added ' + n + ' more line' + (n === 1 ? '' : 's') : 'No new lines in that photo'); };
        fi.click(); };
      s.querySelector('#addl').onclick = () => { const cur = read(); lines.length = 0; cur.forEach(l => lines.push(l)); lines.push({ name: '', price: 0 }); draw(); const ins = box.querySelectorAll('[data-k=name]'); ins[ins.length - 1].focus(); };
      s.querySelector('#go').onclick = () => {
        const f = U.form(s), ls = read(); if (!ls.length) return U.toast('Add at least one line.');
        const st = f.store || 'Store';
        // Same sorting as the typed receipt: HReceipt.parse picks the budget category and whether it's food.
        const out = ls.map(l => { const p = l.tax ? null : HReceipt.parse(l.name.replace(/[\d.\s$]+$/, '') + ' 0')[0]; return { name: l.name, price: l.price, cat: p ? p.cat : null, food: p ? p.food : false, tax: l.tax }; });
        const top = Object.entries(out.reduce((a, l) => (l.cat && (a[l.cat] = (a[l.cat] || 0) + l.price), a), {})).sort((a, b) => b[1] - a[1]);
        out.forEach(l => { if (!l.cat) l.cat = top.length ? top[0][0] : 'Groceries'; delete l.tax; });
        close(); HReceipt.confirm({ store: st, date: f.date || U.iso(U.today()), lines: out }, res2 => {
        const nc = Object.keys(res2.cats).length;
        U.toast(`Added. ${res2.pantry} to pantry, ${res2.crossed} off the list, ${nc} budget ${nc === 1 ? 'category' : 'categories'}.`); });
      };
    });
  }
  let snapIn = null;
  function snap() { if (!snapIn) { snapIn = document.createElement('input'); snapIn.type = 'file'; snapIn.accept = 'image/*'; snapIn.setAttribute('capture', 'environment'); snapIn.hidden = true; snapIn.onchange = () => { const f = snapIn.files && snapIn.files[0]; if (f) snapReceipt(f); }; document.body.appendChild(snapIn); } snapIn.value = ''; snapIn.click(); }
  window.HReceipt = { open, parse, apply, confirm, snap };
})();
