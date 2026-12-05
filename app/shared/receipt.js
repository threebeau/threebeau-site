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
      <p class="note" style="margin-top:10px">&#10024; With smart features, you just snap a photo instead.</p>`, (s, close) => {
      const ta = s.querySelector('[name=txt]'), pv = s.querySelector('#pv');
      ta.oninput = () => { const ls = parse(ta.value); pv.innerHTML = ls.length ? `<div class="card soft">${ls.map(x => `<div class="row"><div class="gr">${U.esc(x.name)}<small>${x.cat}${x.food ? ' · to pantry' : ''}</small></div><b>${U.money(x.price)}</b></div>`).join('')}</div>` : ''; };
      s.querySelector('#go').onclick = () => {
        const f = U.form(s), lines = parse(f.txt); if (!lines.length) return;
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
  window.HReceipt = { open, parse, apply, confirm };
})();
