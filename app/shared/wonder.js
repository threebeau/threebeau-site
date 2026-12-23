/* Small extras for each app: kid questions, a few games, and Baby's keepsakes. One quiet row at the end of the first screen. */
(function () {
  const H = window.Heaps, U = () => window.HUI, J = () => window.HJoy;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fmt = iso => { const [y, m, d] = String(iso).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  const set = () => H.setting('fam.joy') || {};
  const on = () => !set().off;
  const people = () => { try { return U().people(); } catch (e) { return []; } };
  const kids = () => people().filter(p => { const a = U().age ? U().age(p) : null; return a != null && a < 18; });
  const pick = (arr, n) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };

  // ---------- Wonder libraries: [question, answer]. Short, true and kid-friendly. ----------
  // ---------- Good things families already saved (still readable from Settings) ----------
  const goods = () => H.list('fam.good').sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b._c || 0) - (a._c || 0));
  function yearSheet() {
    const g = goods(), by = {}; g.forEach(x => { const k = (x.date || '').slice(0, 7); (by[k] = by[k] || []).push(x); });
    U().sheet(`<h2 style="margin-top:0">Your saved good things</h2><p class="note" style="margin-bottom:10px">${g.length} good thing${g.length === 1 ? '' : 's'} saved. They\u2019re yours to keep.</p>${Object.keys(by).sort().reverse().map(k => { const [y, m] = k.split('-').map(Number); return `<p class="lbl2">${new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p><div class="card soft">${by[k].map(x => `<div class="row"><div class="gr">${esc(x.text)}<small>${fmt(x.date)}${x.who ? ' · ' + esc(x.who) : ''}</small></div></div>`).join('')}</div>`; }).join('') || '<p class="note">Nothing yet. The first good thing is waiting.</p>'}`);
  }

  // ---------- Kids' questions (the Wonder Wall), shared across apps ----------
  const qs = () => H.list('fam.wonders').sort((a, b) => (b._c || 0) - (a._c || 0));
  function askSheet(app) {
    const ks = kids().length ? kids() : people();
    const list = () => { const o = qs().filter(q => !q.found), f = qs().filter(q => q.found); return (o.length ? `<p class="lbl2">Still wondering</p><div class="card soft">${o.map(q => `<div class="row"><div class="gr">${esc(q.q)}<small>${q.who ? esc(q.who) + ' · ' : ''}${fmt(q.date)}${q.star ? ' · ⭐ great question' : ''}</small></div><button class="btn sm ghost" data-qf="${q.id}">We found out</button></div>`).join('')}</div>` : '') + (f.length ? `<details class="cart"><summary>Found out (${f.length})</summary><div class="card soft">${f.map(q => `<div class="row"><div class="gr">${esc(q.q)}<small>${esc(q.answer || 'Found out')} · ${q.who ? esc(q.who) : ''}</small></div></div>`).join('')}</div></details>` : ''); };
    U().sheet(`<h2 style="margin-top:0">❓ What are they wondering?</h2><p class="note" style="margin-bottom:10px">Save a kid’s question the moment they ask it, even in the car. Look it up together later. ${app === 'homeschool' ? 'They show up on the Wonder Wall for curiosity hour.' : 'They show up in heaps Homeschool, too.'}</p>
      <label class="fld"><input id="qq" placeholder="Why do cats purr?" maxlength="140" autocomplete="off"></label>
      ${ks.length ? `<div class="chips" id="qwho" style="margin-bottom:10px">${ks.map(p => `<button type="button" class="pill" data-w="${esc(p.name)}">${esc(p.name)}</button>`).join('')}</div>` : ''}
      <label class="fld ck"><input type="checkbox" id="qstar"><span>⭐ That was a great question (give them a sticker)</span></label>
      <button class="btn w a" id="qsv">Save the question</button><div id="qlist" style="margin-top:14px">${list()}</div>`, (s) => {
      const t = s.querySelector('#qq'); setTimeout(() => t.focus(), 250);
      const save = () => { const v = t.value.trim(); if (!v) return U().toast('Type their question first'); const w = s.querySelector('#qwho .on'); H.put('fam.wonders', { q: v.slice(0, 140), who: w ? w.dataset.w : '', date: today(), app, star: s.querySelector('#qstar').checked, found: false }); t.value = ''; s.querySelector('#qstar').checked = false; s.querySelector('#qlist').innerHTML = list(); U().toast('Saved. Keep wondering ✨'); };
      s.querySelector('#qsv').onclick = save; t.onkeydown = e => { if (e.key === 'Enter') save(); };
      s.addEventListener('click', e => { const w = e.target.closest('#qwho [data-w]'); if (w) { s.querySelectorAll('#qwho .pill').forEach(x => x.classList.toggle('on', x === w && !x.classList.contains('on'))); }
        const f = e.target.closest('[data-qf]'); if (f) { const q = H.get('fam.wonders', f.dataset.qf); const a = prompt('What did you find out? (optional)', '') ; H.put('fam.wonders', { id: q.id, found: true, answer: (a || '').slice(0, 200), foundOn: today() }); s.querySelector('#qlist').innerHTML = list(); J() && J().done && J().done('Mystery solved', 'Curiosity wins.'); } });
    });
  }

  // ---------- Joy tools per app ----------
  const HUNT = ['Something purple', 'A fruit you’ve never tried', 'Something grown in another country', 'A vegetable that grows underground', 'Something with a picture of an animal', 'The biggest pumpkin or melon', 'Something that starts with the first letter of your name', 'Five different colors of peppers or apples', 'Something made from milk', 'A food from the sea', 'Something with exactly 3 words on the front', 'A spice you can smell through the jar', 'Something heavier than a baby', 'The tiniest thing in the store', 'A food your grandparents might have eaten as kids', 'Something round, something square, something long', 'A bread from another country', 'The coldest aisle in the store', 'A fruit that is also a berry', 'Something you could plant to grow more of it'];
  function huntSheet() {
    let list = pick(HUNT, 6);
    const draw = s => { s.querySelector('#hl').innerHTML = list.map((x, i) => `<label class="row" style="gap:10px"><input type="checkbox" data-h="${i}"><span class="gr">${esc(x)}</span></label>`).join(''); };
    U().sheet(`<h2 style="margin-top:0">\u{1F50E} Store scavenger hunt</h2><p class="note" style="margin-bottom:10px">Hand this to the kids at the store. Find them all before checkout!</p><div class="card soft" id="hl"></div><div class="grid2" style="margin-top:10px"><button class="btn ghost" id="hn">New hunt</button><button class="btn a" id="hd">We found them all!</button></div>`, (s, close) => {
      draw(s); s.querySelector('#hn').onclick = () => { list = pick(HUNT, 6); draw(s); };
      s.querySelector('#hd').onclick = () => { close(); J() && J().done('Scavenger hunt complete', 'Great eyes, crew.'); };
    });
  }
  const DINNER = ['Rose, thorn, bud: the best part of today, the hard part, and something you’re looking forward to.', 'What made you laugh today?', 'Who was kind to you today, and who were you kind to?', 'What’s something you wondered about today?', 'If you could eat dinner anywhere in the world tonight, where would it be?', 'What’s one thing you’re thankful for that you usually don’t notice?', 'What was the bravest thing you did today?', 'What’s something new you learned today?', 'If our family had a motto, what would it be?', 'Who should we thank for this meal? Think of everyone, from the farm to the table.'];
  function dinnerSheet(app) {
    let q = DINNER[Math.floor(Math.random() * DINNER.length)];
    U().sheet(`<h2 style="margin-top:0">\u{1F339} Around the table</h2><div class="card" style="font:600 21px/1.35 Fredoka,sans-serif;padding:20px" id="dq">${esc(q)}</div><div class="grid2" style="margin-top:10px"><button class="btn ghost" id="dn">Another one</button></div>`, (s, close) => {
      s.querySelector('#dn').onclick = () => { q = DINNER[Math.floor(Math.random() * DINNER.length)]; s.querySelector('#dq').textContent = q; };
    });
  }
  function tasteSheet() {
    const ps = people(); let who = (kids()[0] || ps[0] || {}).name || '';
    const all = () => H.list('fam.taste');
    const stamps = () => { const mine = all().filter(x => x.who === who); return `<p class="lbl2">${esc(who || 'Our')} passport · ${mine.length} food${mine.length === 1 ? '' : 's'} tried</p><div class="tst">${mine.sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(x => `<span class="ts ${x.v}">${{ loved: '\u{1F60D}', ok: '\u{1F642}', notyet: '\u{1F914}' }[x.v] || '⭐'}<b>${esc(x.food)}</b><small>${x.v === 'notyet' ? 'not yet' : fmt(x.date)}</small></span>`).join('') || '<p class="note">No stamps yet. Every new bite earns one, even a “not yet.”</p>'}</div>`; };
    U().sheet(`<h2 style="margin-top:0">\u{1F30E} Taste Adventure passport</h2><p class="note" style="margin-bottom:10px">Try a new food, earn a stamp. “Not yet” counts, because tastes change as we grow.</p>
      ${ps.length ? `<div class="chips" id="tw" style="margin-bottom:10px">${ps.map(p => `<button type="button" class="pill${p.name === who ? ' on' : ''}" data-w="${esc(p.name)}">${esc(p.name)}</button>`).join('')}</div>` : ''}
      <label class="fld"><input id="tf" placeholder="Mango, sushi, Brussels sprouts..." maxlength="40" autocomplete="off"></label>
      <div class="grid3" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><button class="btn ghost" data-tv="loved">\u{1F60D} Loved it</button><button class="btn ghost" data-tv="ok">\u{1F642} It’s OK</button><button class="btn ghost" data-tv="notyet">\u{1F914} Not yet</button></div><div id="ts" style="margin-top:14px">${stamps()}</div>`, (s) => {
      s.addEventListener('click', e => {
        const w = e.target.closest('#tw [data-w]'); if (w) { who = w.dataset.w; s.querySelectorAll('#tw .pill').forEach(x => x.classList.toggle('on', x === w)); s.querySelector('#ts').innerHTML = stamps(); return; }
        const v = e.target.closest('[data-tv]'); if (v) { const f = s.querySelector('#tf').value.trim(); if (!f) return U().toast('Which food did they try?'); H.put('fam.taste', { who, food: f.slice(0, 40), v: v.dataset.tv, date: today() }); s.querySelector('#tf').value = ''; J() && J().tick(v); s.querySelector('#ts').innerHTML = stamps(); U().toast('Stamped! \u{1F30E}'); }
      });
    });
  }
  function guessSheet() {
    const mem = H.setting('k.prices') || {}, cart = H.list('k.items').filter(i => !i.done);
    const pOf = i => i.price != null && i.price !== '' ? +i.price : ((mem[String(i.text || '').toLowerCase().trim()] || {}).p || null);
    const priced = cart.filter(i => pOf(i) != null), tot = Math.round(priced.reduce((a, i) => a + pOf(i), 0) * 100) / 100, ps = kids().length ? kids() : people();
    if (!priced.length) return U().toast('Add prices to a few list items first (tap +$), then play.');
    U().sheet(`<h2 style="margin-top:0">\u{1F9EE} Guess the total</h2><p class="note" style="margin-bottom:10px">Everyone guesses what the ${priced.length} priced item${priced.length > 1 ? 's' : ''} on the list will cost. Closest wins the cart push.</p>
      ${(ps.length ? ps : [{ name: 'Guess' }]).map((p, i) => `<label class="fld"><span>${esc(p.name)}</span><input data-g="${i}" data-n="${esc(p.name)}" inputmode="decimal" placeholder="$"></label>`).join('')}<button class="btn w a" id="gr">Reveal the total</button><div id="go" style="margin-top:12px"></div>`, (s) => {
      s.querySelector('#gr').onclick = () => { const gs = [...s.querySelectorAll('[data-g]')].map(x => ({ n: x.dataset.n, v: parseFloat(String(x.value).replace(/[^0-9.]/g, '')) })).filter(x => x.v >= 0);
        const best = gs.sort((a, b) => Math.abs(a.v - tot) - Math.abs(b.v - tot))[0];
        s.querySelector('#go').innerHTML = `<div class="card" style="text-align:center"><p class="note" style="margin:0">The total is</p><p style="font:700 40px Fredoka,sans-serif;margin:4px 0">${U().money(tot)}</p>${best ? `<p style="margin:0;font-weight:700">\u{1F3C6} ${esc(best.n)} was closest!</p>` : ''}</div>`; };
    });
  }
  // Budget
  function worthSheet() {
    const m0 = today().slice(0, 7), tx = H.list('b.tx').filter(t => (t.date || '').slice(0, 7) === m0).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const draw = s => { const w = H.list('b.tx').filter(t => (t.date || '').slice(0, 7) === m0 && t.worth); s.querySelector('#wtop').innerHTML = w.length ? `<div class="card" style="--sh:#E8957F"><b class="f">❤️ Best money spent this month</b>${w.map(t => `<div class="row"><div class="gr">${esc(t.note || t.cat || 'Spending')}<small>${esc(t.cat || '')}</small></div><b>${U().money(t.amount)}</b></div>`).join('')}</div>` : ''; };
    U().sheet(`<h2 style="margin-top:0">❤️ Worth it</h2><p class="note" style="margin-bottom:10px">Heart the spending that brought real joy this month: the field trip, the date night, the new paint set. It’s a nice way to see what money made possible.</p><div id="wtop"></div><div class="card soft" style="margin-top:10px">${tx.map(t => `<div class="row"><div class="gr">${esc(t.note || t.cat || 'Spending')}<small>${fmt(t.date)} · ${esc(t.cat || '')}</small></div><b>${U().money(t.amount)}</b><button class="ib wh${t.worth ? ' on' : ''}" data-wt="${t.id}" aria-label="Worth it">${t.worth ? '❤️' : '♡'}</button></div>`).join('') || '<p class="note">No spending logged this month yet.</p>'}</div>`, (s) => {
      draw(s); s.addEventListener('click', e => { const b = e.target.closest('[data-wt]'); if (!b) return; const t = H.get('b.tx', b.dataset.wt); H.put('b.tx', { id: t.id, worth: !t.worth }); b.classList.toggle('on'); b.textContent = !t.worth ? '❤️' : '♡'; J() && J().tick(b); draw(s); });
    });
  }
  // an example that fits the goal's own name, never the same one twice on a screen
  const WHY = [[/emergenc|rainy|cushion|safety net|buffer/i, ['fix a surprise without stress', 'sleep better at night']], [/bike|scooter/i, ['ride to the park together']], [/tax/i, ['pay it in April and forget about it']], [/holiday|christmas|hanukkah|gift/i, ['enjoy December with nothing to pay off in January']], [/birthday|party/i, ['throw the party they keep talking about']], [/repair|tire|\bcar\b|truck|van\b/i, ['say yes to the mechanic the same day']], [/camp|tent|trailer|\brv\b/i, ['wake up by the river more often']], [/hawaii|maui|beach|ocean/i, ['watch the sunset on the beach together']], [/vacation|trip|travel|disney|flight|visit/i, ['say yes to the fun stuff once we get there']], [/house|home|down payment|mortgage/i, ['paint the walls any color we want']], [/remodel|kitchen|bath|roof|floor|furnace/i, ['love the room we use the most']], [/college|school|tuition|529|class|lesson/i, ['let them pick what they love']], [/baby|maternity|leave/i, ['stay home a little longer']], [/debt|loan|card|visa|pay ?off/i, ['keep more of every paycheck']], [/wedding|anniversary|date/i, ['celebrate without checking the price']], [/dog|cat|pet|vet/i, ['take care of them no matter what']], [/retire|invest/i, ['have choices later']], [/computer|laptop|phone|camera/i, ['replace it before it quits on us']]];
  const WHY0 = ['stop worrying about it', 'say yes when the time comes', 'do it without a credit card', 'look forward to it all year', 'have one less thing on the list'];
  const whyFor = (n, used) => { const w = WHY.filter(x => x[0].test(n || '')).flatMap(x => x[1]).concat(WHY0).find(x => !used.has(x)) || WHY0[0]; used.add(w); return w; };
  function possibleSheet() {
    const gs = H.list('b.goals'), used = new Set();
    U().sheet(`<h2 style="margin-top:0">\u{1F308} What it makes possible</h2><p class="note" style="margin-bottom:10px">Every goal is really a “so we can.” Write yours, and it shows here whenever you need a reminder why you’re saving.</p>${gs.map(g => { const pct = +g.target ? Math.min(100, Math.round((+g.saved || 0) / +g.target * 100)) : 0; return `<div class="card soft"><b class="f">${esc(g.name)}</b><p class="note" style="margin:2px 0 8px">${pct}% of the way there</p><label class="fld"><span>So we can…</span><input data-gw="${g.id}" value="${esc(g.why || '')}" placeholder="${esc(whyFor(g.name, used))}"></label></div>`; }).join('') || '<p class="note">Add a goal on the Goals tab first.</p>'}`, (s) => {
      s.querySelectorAll('[data-gw]').forEach(i => i.onchange = () => { H.put('b.goals', { id: i.dataset.gw, why: i.value.trim().slice(0, 120) }); U().toast('Saved'); });
    });
  }
  function givingSheet() {
    const gv = goods().filter(x => x.kind === 'gave');
    U().sheet(`<h2 style="margin-top:0">\u{1F49B} Giving stories</h2><p class="note" style="margin-bottom:10px">When the Share jar or the family gives, write down who it helped and who chose it. Kids love seeing their giving add up.</p>
      <label class="fld"><input id="gvt" placeholder="Emma gave $10 from her Share jar to the animal shelter" maxlength="160"></label><button class="btn w a" id="gvs">Save the story</button>
      <div class="card soft" style="margin-top:12px">${gv.map(x => `<div class="row"><div class="gr">${esc(x.text)}<small>${fmt(x.date)}</small></div></div>`).join('') || '<p class="note">No giving stories yet.</p>'}</div>`, (s, close) => {
      s.querySelector('#gvs').onclick = () => { const v = s.querySelector('#gvt').value.trim(); if (!v) return; H.put('fam.good', { text: v, date: today(), app: 'budget', kind: 'gave' }); close(); J() && J().done('Story saved', 'Generous crew.'); };
    });
  }
  // Trips + Camp
  const NOTICE = ['Something red', 'An animal (real or on a sign)', 'A cloud shaped like something', 'A sign with the letter Q', 'A license plate from far away', 'A bridge', 'Water: a river, lake or ocean', 'A tree taller than the rest', 'Someone waving', 'A barn', 'A number bigger than 100', 'A mountain', 'Something that makes you smile', 'A vehicle carrying something unusual', 'A bird flying', 'The oldest-looking building you can see', 'A flag', 'Something you’ve never seen before'];
  function noticeSheet(app) {
    let list = pick(NOTICE, 3);
    const draw = s => { s.querySelector('#nl').innerHTML = list.map((x, i) => `<label class="row" style="gap:10px"><input type="checkbox"><span class="gr" style="font:600 18px Fredoka,sans-serif">${esc(x)}</span></label>`).join(''); };
    U().sheet(`<h2 style="margin-top:0">\u{1F440} Notice 3 things</h2><p class="note" style="margin-bottom:10px">First one to spot each thing calls it out. Then pick the best thing anyone saw.</p><div class="card soft" id="nl"></div><div class="grid2" style="margin-top:10px"><button class="btn ghost" id="nn">Three more</button></div>`, (s, close) => {
      draw(s); s.querySelector('#nn').onclick = () => { list = pick(NOTICE, 3); draw(s); };
    });
  }
  const SKY = [ // Northern Hemisphere evening sky by season
    { m: [12, 1, 2], name: 'Winter', see: [['Orion', 'Look for three bright stars in a row: Orion’s belt. The hunter stands around it.'], ['Sirius', 'Follow Orion’s belt down and to the left to the brightest star in the night sky.'], ['The Pleiades', 'Follow the belt up and to the right to a tiny, misty cluster of stars, also called the Seven Sisters.']] },
    { m: [3, 4, 5], name: 'Spring', see: [['The Big Dipper', 'High in the north. Its two end stars point to the North Star.'], ['Arcturus', '“Arc to Arcturus”: follow the curve of the Dipper’s handle to a bright orange star.'], ['Leo', 'Look for a backward question mark: the lion’s head and mane.']] },
    { m: [6, 7, 8], name: 'Summer', see: [['The Summer Triangle', 'Three bright stars overhead: Vega, Deneb and Altair.'], ['The Milky Way', 'Away from town lights, a cloudy stripe runs right through the Summer Triangle.'], ['Scorpius', 'Low in the south: a curving tail and a red star, Antares, for its heart.']] },
    { m: [9, 10, 11], name: 'Fall', see: [['Cassiopeia', 'A big W or M shape in the north.'], ['The Great Square of Pegasus', 'Four stars making a giant square high in the sky.'], ['The Andromeda Galaxy', 'From a really dark spot, a faint smudge near Pegasus: another galaxy, 2.5 million light-years away.']] }
  ];
  const SHOWERS = [[1, 3, 'Quadrantids'], [4, 22, 'Lyrids'], [5, 6, 'Eta Aquariids'], [8, 12, 'Perseids'], [10, 21, 'Orionids'], [11, 17, 'Leonids'], [12, 14, 'Geminids']];
  function skySheet() {
    const d = new Date(), mo = d.getMonth() + 1, ss = SKY.find(x => x.m.includes(mo));
    const near = SHOWERS.map(([m, day, n]) => { let t = new Date(d.getFullYear(), m - 1, day); if (t < d - 3 * 864e5) t = new Date(d.getFullYear() + 1, m - 1, day); return { n, t, days: Math.round((t - d) / 864e5) }; }).sort((a, b) => a.days - b.days)[0];
    U().sheet(`<h2 style="margin-top:0">✨ Stars tonight</h2><p class="note" style="margin-bottom:10px">${ss.name} evening sky, about an hour after dark. Let your eyes adjust for 15 minutes, no screens!</p>${ss.see.map(([n, t]) => `<div class="card soft"><b class="f">${esc(n)}</b><p style="margin:4px 0 0">${esc(t)}</p></div>`).join('')}
      ${near && near.days <= 30 ? `<div class="card" style="margin-top:10px"><b class="f">☄️ ${esc(near.n)} meteor shower</b><p style="margin:4px 0 0">It peaks around ${near.t.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}. Lie back, look up and count the shooting stars.</p></div>` : ''}
      <p class="note" style="margin-top:10px">For the Northern Hemisphere. Planets move around, so a bright “star” that doesn’t twinkle is probably a planet.</p>`);
  }
  const CLEAN = ['Pick up 10 pieces of litter', 'Find 3 bottle caps', 'Leave the fire ring cleaner than you found it', 'Pack out every crumb from dinner', 'Spot something someone else left and pack it out', 'Make sure the campsite looks like no one was here', 'Thank a ranger or camp host'];
  function cleanSheet(app) {
    U().sheet(`<h2 style="margin-top:0">\u{1F33F} Leave it better</h2><p class="note" style="margin-bottom:10px">Before you pack up, can the crew leave it better than you found it?</p><div class="card soft">${CLEAN.map(x => `<label class="row" style="gap:10px"><input type="checkbox"><span class="gr">${esc(x)}</span></label>`).join('')}</div><button class="btn w a" id="cd" style="margin-top:10px">We left it better!</button>`, (s, close) => {
      s.querySelector('#cd').onclick = () => { close(); J() && J().done('Better than you found it', 'The trees say thanks.'); };
    });
  }
  const FIRE = ['What was your favorite moment today?', 'What’s something in nature you’re thankful for?', 'Who would you bring here next time?', 'What sound do you hear right now?', 'What was the hardest part of today, and how did you get through it?', 'What do you want to remember about this trip when you’re grown up?'];
  function fireSheet(app) {
    let q = FIRE[0];
    U().sheet(`<h2 style="margin-top:0">\u{1F525} Campfire round</h2><p class="note" style="margin-bottom:10px">Go around the fire. Everyone answers, and nobody has to.</p><div class="card" style="font:600 21px/1.35 Fredoka,sans-serif;padding:20px" id="fq">${esc(q)}</div><div class="grid2" style="margin-top:10px"><button class="btn ghost" id="fn">Next question</button></div>`, (s, close) => {
      s.querySelector('#fn').onclick = () => { q = FIRE[(FIRE.indexOf(q) + 1) % FIRE.length]; s.querySelector('#fq').textContent = q; };
    });
  }
  // Baby
  function lettersSheet() {
    const ls = H.list('fam.letters').sort((a, b) => (b._c || 0) - (a._c || 0));
    U().sheet(`<h2 style="margin-top:0">\u{1F48C} Letters to baby</h2><p class="note" style="margin-bottom:10px">A few lines now become a treasure later. Write about today, who they are and who you hope they’ll be.</p>
      <label class="fld"><textarea id="lt" rows="5" placeholder="Dear little one, today you..." style="width:100%;font:inherit;padding:12px;border-radius:14px"></textarea></label><button class="btn w a" id="ls">Save the letter</button>
      ${ls.length ? `<p class="lbl2" style="margin-top:14px">Your letters (${ls.length})</p><div class="card soft">${ls.map(l => `<details style="padding:8px 0;border-top:1px solid rgba(0,0,0,.08)"><summary style="font-weight:600;cursor:pointer">${fmt(l.date)} · ${esc(String(l.text).slice(0, 40))}…</summary><p style="white-space:pre-wrap;margin:8px 0 0">${esc(l.text)}</p></details>`).join('')}</div>` : ''}`, (s, close) => {
      s.querySelector('#ls').onclick = () => { const v = s.querySelector('#lt').value.trim(); if (!v) return; H.put('fam.letters', { text: v.slice(0, 4000), date: today() }); close(); J() && J().done('Letter saved', 'Someday they’ll read this.'); };
    });
  }
  function firstsSheet() {
    const fs = H.list('fam.firsts').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    U().sheet(`<h2 style="margin-top:0">\u{1F31F} Small wonders</h2><p class="note" style="margin-bottom:10px">The little firsts and the tiny everyday magic: the first time they grabbed your finger, the sound of their laugh.</p>
      <div class="grid2"><label class="fld"><span>What happened?</span><input id="ft" placeholder="Laughed at the dog" maxlength="120"></label><label class="fld"><span>When</span><input id="fd" type="date" value="${today()}"></label></div><button class="btn w a" id="fs">Save it</button>
      <div class="card soft" style="margin-top:12px">${fs.map(f => `<div class="row"><div class="gr">${esc(f.text)}<small>${fmt(f.date)}</small></div></div>`).join('') || '<p class="note">Nothing yet. It’s coming.</p>'}</div>`, (s, close) => {
      s.querySelector('#fs').onclick = () => { const v = s.querySelector('#ft').value.trim(); if (!v) return; H.put('fam.firsts', { text: v, date: s.querySelector('#fd').value || today() }); close(); J() && J().done('Saved', 'A small wonder, kept.'); };
    });
  }
  function thanksSheet() {
    const draw = () => H.list('fam.thanks').sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (b._c || 0) - (a._c || 0)).map(t => `<label class="row" style="gap:10px"><input type="checkbox" data-th="${t.id}" ${t.done ? 'checked' : ''}><span class="gr"${t.done ? ' style="opacity:.5"' : ''}>${esc(t.who)}<small>${esc(t.for || '')}${t.done ? ' · thanked' : ''}</small></span></label>`).join('') || '<p class="note">Add the people who show up for you.</p>';
    U().sheet(`<h2 style="margin-top:0">\u{1F64F} Thank-you list</h2><p class="note" style="margin-bottom:10px">Meals, gifts, a ride, a nap you got to take. Keep track, and check them off when you’ve said thanks.</p>
      <div class="grid2"><label class="fld"><span>Who</span><input id="tw" placeholder="Aunt Kim"></label><label class="fld"><span>For</span><input id="tf" placeholder="Lasagna and diapers"></label></div><button class="btn w a" id="ta">Add</button><div class="card soft" id="tl" style="margin-top:12px">${draw()}</div>`, (s) => {
      s.querySelector('#ta').onclick = () => { const w = s.querySelector('#tw').value.trim(); if (!w) return; H.put('fam.thanks', { who: w, for: s.querySelector('#tf').value.trim(), done: false }); s.querySelector('#tw').value = ''; s.querySelector('#tf').value = ''; s.querySelector('#tl').innerHTML = draw(); };
      s.addEventListener('change', e => { const c = e.target.closest('[data-th]'); if (c) { H.put('fam.thanks', { id: c.dataset.th, done: c.checked }); s.querySelector('#tl').innerHTML = draw(); } });
    });
  }
  const TOOLS = {
    kitchen: [['\u{1F30E}', 'Taste passport', tasteSheet], ['\u{1F339}', 'Around the table', dinnerSheet], ['\u{1F50E}', 'Store hunt', huntSheet], ['\u{1F9EE}', 'Guess the total', guessSheet]],
    budget: [['❤️', 'Worth it', worthSheet], ['\u{1F308}', 'So we can…', possibleSheet], ['\u{1F49B}', 'Giving stories', givingSheet]],
    trips: [['\u{1F440}', 'Notice 3 things', noticeSheet], ['\u{1F50E}', 'Store hunt', huntSheet]],
    camp: [['✨', 'Stars tonight', skySheet], ['\u{1F525}', 'Campfire round', fireSheet], ['\u{1F33F}', 'Leave it better', cleanSheet], ['\u{1F440}', 'Notice 3 things', noticeSheet]],
    baby: [['\u{1F48C}', 'Letters to baby', lettersSheet], ['\u{1F31F}', 'Small wonders', firstsSheet], ['\u{1F64F}', 'Thank-you list', thanksSheet]]
  };

  // ---------- One quiet row at the end of the first screen ----------
  function card(app, m) {
    if (!on() || !m || m.querySelector('.wnd')) return;
    const key = app.key || app, tools = TOOLS[key] || [], isBaby = key === 'baby', kids = !isBaby && key !== 'budget' && U().hasKids(); if (!tools.length) return;
    const el = document.createElement('section'); el.className = 'wnd'; el.setAttribute('aria-label', isBaby ? 'Keepsakes' : 'Just for fun');
    el.innerHTML = `<b class="wnd-t">${isBaby ? 'Keepsakes' : key === 'budget' ? 'The why behind it' : 'Just for fun'}</b><div class="wnd-row">${tools.map((t, i) => `<button data-wt="${i}">${t[0]} ${esc(t[1])}</button>`).join('')}${kids ? '<button data-wask>❓ Save a kid’s question</button>' : ''}</div>`;
    el.onclick = e => { if (e.target.closest('[data-wask]')) return askSheet(key); const t = e.target.closest('[data-wt]'); if (t) return tools[+t.dataset.wt][2](key); };
    el.style.marginTop = '28px'; m.append(el);
  }
  function settingsHTML() { const g = goods(); return `<div class="card soft"><label class="fld ck" style="margin:0"><input type="checkbox" id="wndon" ${on() ? 'checked' : ''}><span><b>Show the extras row</b><br><small style="opacity:.75">Small games and keepsakes at the end of each app\u2019s first screen.</small></span></label>${g.length ? `<button class="btn ghost sm" id="gsee" style="margin-top:10px">See your ${g.length} saved good thing${g.length === 1 ? '' : 's'}</button>` : ''}</div>`; }
  function settingsWire(s) { const c = s.querySelector('#wndon'); if (c) c.onchange = () => { H.setting('fam.joy', { off: !c.checked }); U().toast(c.checked ? 'Extras are on' : 'Extras are off'); }; const g = s.querySelector('#gsee'); if (g) g.onclick = yearSheet; }

  const css = document.createElement('style');
  css.textContent = `.wnd{margin:0 0 16px}.wnd-t{display:block;font:700 17px Fredoka,sans-serif;margin-bottom:8px}
.wnd-h{display:flex;justify-content:space-between;align-items:center;font:700 13px Fredoka,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--a)}.wnd-x{border:0;background:none;font-size:20px;color:var(--ink);opacity:.5;cursor:pointer;padding:2px 6px}
.wnd-q{font:600 19px/1.3 Fredoka,sans-serif;margin:6px 0 8px;color:var(--ink)}.wnd-a{margin:0 0 8px;font-size:15.5px;line-height:1.45;background:color-mix(in srgb,var(--a) 8%,#fff);border-radius:14px;padding:10px 12px}
.wnd-rev{border:2px dashed var(--a);background:none;color:var(--ink);font:700 14px Fredoka,sans-serif;border-radius:99px;padding:6px 14px;cursor:pointer;margin-bottom:8px}
.wnd-rc{display:block;width:100%;text-align:left;border:0;background:color-mix(in srgb,#FFD66B 45%,#fff);border-radius:14px;padding:10px 12px;font:600 15px Fredoka,sans-serif;color:var(--ink);margin-bottom:8px;cursor:pointer}
.wnd-row{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 2px}.wnd-row::-webkit-scrollbar{display:none}.wnd-row button{flex:none;border:2px solid var(--ink);background:#fff;border-radius:99px;padding:7px 12px;font:600 14px Fredoka,sans-serif;color:var(--ink);cursor:pointer;white-space:nowrap}.wnd-row b{background:var(--a);color:#fff;border-radius:99px;padding:0 7px;margin-left:3px;font-size:12px}
.tst{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}.ts{display:flex;flex-direction:column;align-items:center;text-align:center;border:2.5px dashed var(--a);border-radius:16px;padding:8px 4px;font-size:24px;transform:rotate(-2deg)}.ts:nth-child(2n){transform:rotate(2deg)}.ts b{font:700 13px Fredoka,sans-serif;margin-top:2px}.ts small{font-size:11px;opacity:.65}.ts.notyet{border-color:#B8B0C8}
.wh{font-size:18px}`;
  document.head.appendChild(css);
  window.HWonder = { card, askSheet, yearSheet, settingsHTML, settingsWire, TOOLS };
})();
