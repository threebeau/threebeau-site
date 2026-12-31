/* heaps prep-list checker.
   Every list of prep tasks (a day in k.days) passes through HPlan.fix before it is saved,
   and HPlan.check reports anything a person would trip over. Used by the Kitchen app,
   by Ask, by plan files and by the pre-publish test (.github/sitecheck/plan_check_test.js).
   Rules: one job per task, short task line (details go in `detail`), a time of day when the
   day is busy, no duplicates, the recipe link matches the task, and the oven only cools down. */
(function (root) {
  const MAXT = 110;
  const WHEN = [
    [/^(first thing|early|wake ?up)/i, 0], [/^morning|^am\b|^breakfast/i, 1], [/^(late morning|midday|noon|lunch)/i, 2],
    [/^afternoon|^pm\b/i, 3], [/^(once (it'?s )?cool|after .*cool|later)/i, 4], [/^(evening|before dinner|dinner)/i, 5],
    [/^(night|tonight|before bed|bedtime)/i, 6]];
  const rank = t => { t = String(t || '').trim(); if (!t) return -1; for (const [re, n] of WHEN) if (re.test(t)) return n; return -1; };
  const LEAD = /^\s*(first thing|morning|late morning|midday|afternoon|evening|tonight|night|before bed|once cool|later)\s*[:\u2013\u2014-]\s*/i;
  const SPLIT = /[.;]\s+(first thing|morning|late morning|midday|afternoon|evening|tonight|night|before bed|later)\s*:\s*/i;
  const STOP = new Set('a an and the for of to in on with into from at by or your my our this that these it its is are be up out off over about after before then than one two three four five six seven eight nine ten each per bake baking make making mix start batch week weekly day today tonight morning night afternoon midday first thing use uses using recipe set put get ready some more'.split(' '));
  const words = s => String(s || '').toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w)).map(w => w.replace(/(ies)$/, 'y').replace(/(s)$/, ''));
  const overlap = (a, b) => { const A = new Set(words(a)); return words(b).filter(w => A.has(w)).length; };
  const norm = s => String(s || '').toLowerCase().replace(/^starter:\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const temps = s => (String(s || '').match(/(\d{3})\s?°?\s?F\b/g) || []).map(x => parseInt(x, 10)).filter(n => n >= 200 && n <= 550);
  const titleCase = t => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();

  // Make one task line short: keep the first clause as the task, move the rest to the detail.
  function shorten(x) {
    let t = String(x.task || '').trim();
    if (t.length <= MAXT) return x;
    const starter = /^starter:\s*/i.test(t) ? 'Starter: ' : ''; t = t.replace(/^starter:\s*/i, '');
    let cut = -1; const colon = t.indexOf(':');
    if (colon > 8 && colon < 90) cut = colon;
    else { const m = t.slice(0, MAXT).match(/^.*?[.;](?=\s)/); if (m && m[0].length > 15) cut = m[0].length - 1; }
    if (cut < 0) { const sp = t.lastIndexOf(' ', MAXT - 5); cut = sp > 40 ? sp : MAXT - 5; }
    const head = t.slice(0, cut).trim().replace(/[,;:]$/, ''), rest = t.slice(cut + 1).trim();
    const det = [rest.charAt(0).toUpperCase() + rest.slice(1), x.detail || ''].filter(Boolean).join(' ');
    return Object.assign({}, x, { task: starter + head, detail: det });
  }

  // Returns { timeline, done, changes } with the safe fixes applied. Nothing a person wrote is lost:
  // long text moves into the detail, and a dropped duplicate only goes if another task covers it.
  function fix(timeline, opts) {
    opts = opts || {};
    const recipes = opts.recipes || [], doneIn = new Set(opts.done || []), changes = [];
    let out = []; // {x, wasDone}
    (timeline || []).forEach((x0, j) => {
      if (!x0 || typeof x0 !== 'object') return;
      let x = Object.assign({}, x0), wasDone = doneIn.has(j);
      let parts = [x];
      // "Morning: A. Night: B" -> two tasks
      const t = String(x.task || '');
      const m = t.match(SPLIT);
      if (m && m.index > 8) {
        const a = Object.assign({}, x, { task: t.slice(0, m.index).trim() }), bt = t.slice(m.index + m[0].length).trim(), b = Object.assign({}, x, { task: bt.charAt(0).toUpperCase() + bt.slice(1), time: titleCase(m[1]) });
        if (b.task) { parts = [a, b]; changes.push('Split \u201C' + t.slice(0, 40) + '\u2026\u201D into two tasks'); }
      }
      parts.forEach(p => {
        const lm = String(p.task || '').match(LEAD);
        if (lm) { if (!p.time) p.time = titleCase(lm[1]); p.task = p.task.slice(lm[0].length).trim(); p.task = p.task.charAt(0).toUpperCase() + p.task.slice(1); }
        const before = p.task; p = shorten(p); if (p.task !== before) changes.push('Shortened \u201C' + before.slice(0, 40) + '\u2026\u201D');
        out.push({ x: p, wasDone });
      });
    });
    // Relink a recipe that doesn't match its task to the recipe that does.
    if (recipes.length) out.forEach(o => {
      const x = o.x; if (!x.r) return; const r = recipes.find(z => z.id === x.r);
      if (r && overlap(x.task, r.name) > 0) return;
      let best = null, bs = 0; recipes.forEach(z => { const s = overlap(x.task, z.name); if (s > bs) { bs = s; best = z; } });
      if (best && bs >= 2 && best.id !== x.r) { changes.push('Linked \u201C' + x.task.slice(0, 40) + '\u201D to ' + best.name); x.r = best.id; if (x.recipe) x.recipe = best.name; }
    });
    // Link a task that names a saved recipe but has no link yet ("Make Friday's Greek lentil salad" -> that recipe).
    // Only when one recipe clearly wins: most of its name is in the task, and no other recipe ties it.
    if (recipes.length) out.forEach(o => {
      const x = o.x; if (x.r || x.act) return;
      const sc = recipes.map(z => { const zw = words(z.name), hit = overlap(x.task, z.name); return { z, hit, cov: zw.length ? hit / zw.length : 0 }; }).filter(v => v.hit >= 1 && v.cov >= 0.67 && (v.hit >= 2 || v.cov === 1)).sort((p, q) => q.cov - p.cov || q.hit - p.hit);
      if (!sc.length || (sc[1] && sc[1].cov === sc[0].cov && sc[1].hit === sc[0].hit)) return;
      x.r = sc[0].z.id; x.recipe = sc[0].z.name; changes.push('Linked \u201C' + x.task.slice(0, 40) + '\u201D to ' + sc[0].z.name);
    });
    // Drop exact duplicates, and a "summary" task that only repeats two or more other tasks.
    const seen = new Set();
    out = out.filter((o, i) => {
      const k = norm(o.x.task); if (seen.has(k)) { changes.push('Removed a repeat of \u201C' + o.x.task.slice(0, 40) + '\u201D'); return false; } seen.add(k);
      if (!recipes.length) return true;
      const named = recipes.filter(z => words(z.name).length && new RegExp('\\b' + norm(z.name).split(' ').filter(w => w.length > 3).slice(0, 2).join('\\b.*\\b') + '\\b').test(norm(o.x.task)));
      const covered = named.filter(z => out.some((p, k2) => k2 !== i && p.x.r === z.id));
      if (covered.length >= 2 && covered.length === named.length && !o.x.detail) { changes.push('Removed \u201C' + o.x.task.slice(0, 40) + '\u2026\u201D, the tasks below already cover it'); return false; }
      return true;
    });
    // When every task has a time, keep them in time order (stable).
    if (out.length > 1 && out.every(o => rank(o.x.time) >= 0)) {
      const sorted = out.map((o, i) => [o, i]).sort((a, b) => rank(a[0].x.time) - rank(b[0].x.time) || a[1] - b[1]).map(p => p[0]);
      if (sorted.some((o, i) => o !== out[i])) changes.push('Put the tasks in time order');
      out = sorted;
    }
    return { timeline: out.map(o => o.x), done: out.map((o, i) => o.wasDone ? i : -1).filter(i => i >= 0), changes };
  }

  // Everything a person would trip over, in plain words. [] means the day reads well.
  function check(timeline, opts) {
    opts = opts || {};
    const recipes = opts.recipes || [], tl = (timeline || []).filter(x => x && typeof x === 'object'), out = [];
    const seen = new Map();
    tl.forEach((x, i) => {
      const t = String(x.task || ''), n = i + 1;
      if (!t.trim()) out.push({ n, k: 'empty', msg: 'Task ' + n + ' is empty' });
      if (t.length > MAXT) out.push({ n, k: 'long', msg: 'Task ' + n + ' is too long to read at a glance (' + t.length + ' letters)' });
      if (SPLIT.test(t)) out.push({ n, k: 'two', msg: 'Task ' + n + ' holds two jobs at different times' });
      if (LEAD.test(t)) out.push({ n, k: 'when', msg: 'Task ' + n + ' has its time inside the words instead of the time' });
      const k = norm(t); if (seen.has(k)) out.push({ n, k: 'dup', msg: 'Task ' + n + ' repeats task ' + seen.get(k) }); else seen.set(k, n);
      if (x.r && recipes.length) { const r = recipes.find(z => z.id === x.r); if (!r) out.push({ n, k: 'gone', msg: 'Task ' + n + ' links to a recipe that isn\u2019t there' }); else if (overlap(t, r.name) === 0) out.push({ n, k: 'link', msg: 'Task ' + n + ' (\u201C' + t.slice(0, 40) + '\u201D) opens ' + r.name }); }
    });
    if (tl.length >= 6 && tl.some(x => !String(x.time || '').trim())) out.push({ n: 0, k: 'time', msg: 'A busy day: give every task a time of day' });
    let hi = 0; tl.forEach((x, i) => { temps(x.task + ' ' + (x.detail || '')).forEach(f => { if (hi && f > hi + 25) out.push({ n: i + 1, k: 'oven', msg: 'Task ' + (i + 1) + ' heats the oven back up to ' + f + '\u00B0F' }); hi = hi ? Math.min(hi, f) : f; }); });
    if (recipes.length) tl.forEach((x, i) => {
      const named = recipes.filter(z => z.id !== x.r && overlap(x.task, z.name) >= 2 && tl.some((y, j) => j !== i && y.r === z.id));
      if (named.length >= 2) out.push({ n: i + 1, k: 'dup', msg: 'Task ' + (i + 1) + ' repeats tasks that are already on the list' });
    });
    return out;
  }

  // A shopping-list line written as one sentence ("Sliced black olives, 1 small can (Greek pizza) ~$2")
  // becomes its parts: the name, a count in qty, a price in price, and the meal in from.
  // Only fills a field that is empty (or qty 1); never changes what a person set.
  const COUNT = 'packs?|packages?|pkgs?|cans?|bags?|boxes|box|jars?|bottles?|cartons?|bunch(?:es)?|heads?|loaves|loaf|containers?|tubs?|blocks?|bricks?|bars?|rolls?|dozen|pints?|quarts?|gallons?';
  function item(o, opts) {
    if (!o || typeof o.text !== 'string') return o;
    opts = opts || {}; let t = o.text.trim(), price = null, qty = null, from = '', size = '', note = '', m;
    m = t.match(/\s*[,;\-\u2013]?\s*[~\u2248]?\s*\$\s?(\d{1,4}(?:\.\d{1,2})?)\s*(?:each|ea\.?|apiece)?\s*$/i);
    if (m) { price = +m[1]; t = t.slice(0, m.index).trim(); }
    m = t.match(/\s*:\s*([^:()]{3,60})$/);
    // Only "Crushed tomatoes, 1 can (28 oz): Thursday spaghetti" style; a label like "Birthday: Hot dogs" stays whole.
    if (m && /[,)]/.test(t.slice(0, m.index))) { note = m[1].trim(); t = t.slice(0, m.index).trim(); }
    m = t.match(/\s*\(([^()]{2,200})\)\s*$/);
    if (m) { const inner = m[1].trim(), nm = inner.replace(/^for\s+(the\s+)?/i, ''), rec = (opts.recipes || []).find(r => r.name && nm.length > 3 && r.name.toLowerCase().includes(nm.toLowerCase()));
      if ((/^for\s/i.test(inner) || rec) && !o.from) { from = rec ? rec.name : nm; t = t.slice(0, m.index).trim(); }
      else if (!/^\d/.test(inner) && (o.from || inner.length > 18 || /[,;]| and /.test(inner))) { note = inner + (note ? '; ' + note : ''); t = t.slice(0, m.index).trim(); } }
    m = t.match(/\s*(?:[x\u00D7]\s?(\d{1,2})|(\d{1,2})\s?[x\u00D7])\s*$/i);
    if (m) { qty = +(m[1] || m[2]); t = t.slice(0, m.index).trim(); }
    else { m = t.match(new RegExp('\\s*[,;\\-\u2013]?\\s*(\\d{1,2})\\s+((?:small|medium|large|big|mini|half|family-size|\\d+(?:\\.\\d+)?\\s?(?:oz|lb|g|ml|l)\\.?)\\s+)?(' + COUNT + ')\\s*$', 'i'));
      if (m) { qty = +m[1]; size = m[2] || /^(dozen|pints?|quarts?|gallons?)$/i.test(m[3]) ? ((m[2] || '').trim() + ' ' + m[3]).trim().replace(/s$/, '').replace(/^bunche$/, 'bunch').replace(/^loave$/, 'loaf').replace(/^boxe$/, 'box') : ''; t = t.slice(0, m.index).trim(); }
      else { m = t.match(/,\s*(\d{1,2})(?:\s+(small|medium|large|big))?\s*$/i); if (m) { qty = +m[1]; size = m[2] || ''; t = t.slice(0, m.index).trim(); } } }
    if (!qty) { m = t.match(new RegExp('^(\\d{1,2})\\s+(' + COUNT + ')\\s+(?:of\\s+)?(.+)$', 'i')); if (m) { qty = +m[1]; t = m[3].trim(); } }
    t = t.replace(/[,;\-\u2013\s]+$/, '');
    if (size) t = t + ', ' + size;
    if (!t || (t === o.text.trim() && !note)) return o;
    const out = Object.assign({}, o, { text: t });
    if (qty && qty > 0 && (!(+o.qty) || +o.qty === 1)) out.qty = qty;
    // A price written on the line is for the whole line; the app stores the price of one.
    if (price != null && (o.price == null || o.price === '')) out.price = qty > 1 ? Math.round(price / qty * 100) / 100 : price;
    if (from && !o.from) out.from = from;
    if (note && !o.note) out.note = note;
    return out;
  }


  const api = { fix, check, rank, MAXT, item };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HPlan = api;
})(typeof window !== 'undefined' ? window : this);
