/* heaps Homeschool, family mode: the real school year from the family vault (h.plan), check-offs in h.done. */
(async function () {
  const H = window.Heaps; if (!H) return;
  const has = await H.start({});
  if (H.status === 'wrongcode') { document.getElementById('main').innerHTML = '<div class="card">That family code didn’t match. Check the link and try again.</div>'; return; }
  const P = id => H.get('h.plan', id);
  const meta = P('meta');
  if (!meta) { document.getElementById('main').innerHTML = '<div class="card"><h3>No school year yet</h3><p>Your plan hasn’t been added to this family code yet.</p></div>'; return; }
  document.body.classList.add('fam'); document.title = 'heaps Homeschool';
  const PAL = ['#EE7458', '#2E8C7A', '#E3B53C', '#8FB3E8', '#E8957F', '#7BC6A4', '#F28C38', '#234A36', '#F2C94C', '#4A6FA5'];
  const ppl = H.list('fam.people'); const nm = id => (ppl.find(p => p.id === id) || {}).name || '';
  const KID = [{ id: 'her', pid: meta.kids.her, c: '#8FB3E8' }, { id: 'kid', pid: meta.kids.kid, c: '#EE7458' }, { id: 'two', pid: meta.kids.two, c: '#7BC6A4' }].filter(k => k.pid).map(k => Object.assign(k, { n: nm(k.pid) || ({ her: 'Oldest', kid: 'Middle', two: 'Youngest' })[k.id] }));

  // the family's state and each kid's grade come from the plan (meta.state, meta.grades) or the family's info, never assumed
  const STATES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
  const ST = String(meta.state || (H.setting('fam.info') || {}).state || '').toUpperCase(), STN = STATES[ST] || 'Your state';
  function gradeOf(k) { const G = meta.grades || {}; if (G[k.id] != null) return G[k.id] === 'K' ? 0 : +G[k.id]; const p = ppl.find(x => x.id === k.pid); if (!p || !p.bday) return null; const sy = parse(meta.weeks[0]).getFullYear(), b = parse(p.bday); const age = sy - b.getFullYear() - ((b.getMonth() > 8 || (b.getMonth() === 8 && b.getDate() > 1)) ? 1 : 0); const g = age - 5; return g >= 0 && g <= 12 ? g : null; }
  const STD = {
    0: { 'Big ideas': ['Letters and sounds; reading simple words', 'Count to 100; add and subtract within 10', 'Shapes, comparing sizes, sorting', 'Telling and drawing stories'] },
    1: { Math: ['Add and subtract within 20', 'Place value: tens and ones', 'Measure lengths; tell time to the half hour'], English: ['Sound out words, read grade-level text', 'Write short stories and opinions', 'Capitals and end marks'] },
    2: { Math: ['Add and subtract within 1,000', 'Money and time to 5 minutes', 'Simple data and graphs'], English: ['Read with expression; retell and explain', 'Write how-tos and opinions with reasons', 'Spelling patterns, contractions'] },
    3: { Math: ['Multiply and divide within 100', 'Fractions on a number line', 'Area and perimeter'], English: ['Main idea and details', 'Paragraphs with topic sentences', 'Cursive and editing'] },
    4: { Math: ['Multi-digit multiplication, long division', 'Equivalent fractions; adding fractions', 'Angles and lines'], English: ['Theme, character and point of view', 'Research reports and narratives', 'Greek and Latin word parts'] },
    5: { Math: ['Adding, subtracting and multiplying fractions', 'Decimals to the thousandths', 'Volume; the coordinate plane'], English: ['Compare texts; quote accurately', 'Essays that state and support an opinion', 'Commas, verb tenses'] },
    6: { Math: ['Ratios, rates and percents', 'Dividing fractions; multi-digit numbers; negative numbers', 'Expressions, equations and inequalities', 'Area, surface area and volume', 'Asking questions with data and describing it'], English: ['Cite evidence from stories and nonfiction', 'Write arguments, explanations and narratives', 'Grammar: pronouns, sentence variety, punctuation', 'Greek and Latin roots, context clues', 'Discussions and short presentations'], Science: ['Ask questions, plan fair tests, use evidence', 'Life, earth and physical science through labs', 'Engineering: design, test and improve'], 'Social science': ['Early civilizations and how geography shaped them', 'Government, rules and power', 'Using sources to explain the past'] },
    7: { Math: ['Proportions and percent problems', 'Operations with negative numbers', 'Equations, probability, circles'], English: ['Analyze arguments and evidence', 'Research with several sources', 'Phrases, clauses, concise writing'] },
    8: { Math: ['Linear equations and functions', 'Systems of equations', 'Pythagorean theorem, transformations'], English: ['Compare how texts treat a topic', 'Formal arguments with counterclaims', 'Active and passive voice'] }
  };
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu'], DN = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday' };
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmt = (d, o) => d.toLocaleDateString('en-US', o);
  const dateOf = (n, d) => add(parse(meta.weeks[n - 1]), DAYS.indexOf(d));
  // the school day for a date: same week (Mon..Thu), else the next school day
  function find(date) {
    const t = iso(date);
    for (let n = 1; n <= meta.weeks.length; n++) for (const d of DAYS) if (iso(dateOf(n, d)) === t) return { n, d, exact: true };
    for (let n = 1; n <= meta.weeks.length; n++) for (const d of DAYS) if (dateOf(n, d) > date) return { n, d, exact: false };
    return { n: meta.weeks.length, d: 'Thu', exact: false, over: true };
  }
  const W = n => P('w' + n) || { days: {}, info: {} };
  const TH = t => P('t' + t) || {};
  const col = t => PAL[(t - 1) % PAL.length];
  const light = c => { const v = parseInt(c.slice(1), 16); return (0.299 * (v >> 16) + 0.587 * (v >> 8 & 255) + 0.114 * (v & 255)) > 160; };
  const key = (n, d, k, who) => n + d + '_' + who + '_' + k;
  const isDone = (n, d, k, who) => { const r = H.get('h.done', key(n, d, k, who)); return !!(r && r.v); };
  const baseFor = (n, d, who) => { const day = W(n).days[d] || {}; if (who === 'her') return day.her || []; const kid = day.kid || []; return who === 'two' ? kid.filter(x => x.two) : kid.filter(x => !x.two); };
  // family edits to the week (h.mov 'w<n>': {who: {k: {Mon:1, Tue:0}}}): 0 removes an activity from a day, 1 adds it
  const OV = (n, who) => ((H.get('h.mov', 'w' + n) || {})[who]) || {};
  const srcItem = (n, who, k) => { for (const d of DAYS) { const x = baseFor(n, d, who).find(y => y.k === k); if (x) return x; } return null; };
  const itemsFor = (n, d, who) => { const ov = OV(n, who), out = baseFor(n, d, who).filter(x => !(ov[x.k] && ov[x.k][d] === 0)); Object.keys(ov).forEach(k => { if (ov[k][d] === 1 && !out.some(x => x.k === k)) { const x = srcItem(n, who, k); if (x) { const c = Object.assign({}, x); delete c.t; out.push(c); } } }); return out; };
  function setDay(n, who, k, d, on) { const R = H.get('h.mov', 'w' + n) || { id: 'w' + n }; const o = JSON.parse(JSON.stringify(R)); o.id = 'w' + n; o[who] = o[who] || {}; o[who][k] = o[who][k] || {}; const inBase = baseFor(n, d, who).some(x => x.k === k); if (on === inBase) delete o[who][k][d]; else o[who][k][d] = on ? 1 : 0; if (!Object.keys(o[who][k]).length) delete o[who][k]; H.put('h.mov', o); }
  let wEdit = false;
  const ratio = (n, d) => { let a = 0, b = 0; ['her', 'kid', 'two'].forEach(w => itemsFor(n, d, w).forEach(x => { if (x.nock) return; b++; if (isDone(n, d, x.k, w)) a++; })); return b ? a / b : 0; };
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const cur = find(now);
  const fs = { tab: 'today', kid: 'her', n: cur.n, d: cur.d };
  try { Object.assign(fs, JSON.parse(sessionStorage.getItem('hhsf') || '{}')); } catch (e) { }
  const fsave = () => { try { sessionStorage.setItem('hhsf', JSON.stringify({ tab: fs.tab, kid: fs.kid })); } catch (e) { } };
  const I = k => icon(IC[k] ? k : (k && k.startsWith('k-') ? 'k-read' : 'theme'));
  const info = H.setting('fam.info');
  const hd = document.querySelector('.hd b'); if (hd) hd.textContent = info.name || 'Our school';
  document.querySelectorAll('.pcap,#plan').forEach(e => e.remove());

  function dayNav() {
    const i = (fs.n - 1) * 4 + DAYS.indexOf(fs.d), mx = meta.weeks.length * 4 - 1;
    return `<div class="fnav"><button data-fd="-1" ${i <= 0 ? 'disabled' : ''} aria-label="Previous school day">‹</button><button data-fd="0">Today</button><button data-fd="1" ${i >= mx ? 'disabled' : ''} aria-label="Next school day">›</button></div>`;
  }
  function hero(n, d) {
    const w = W(n), t = w.info.theme, T = TH(t), day = w.days[d] || {}, tb = day.tb || {}, s = tb.s;
    let h = `<div class="hero${light(col(t)) ? ' lt' : ''}" style="--c:${col(t)}"><div class="hsc"><img src="img/t${t}.webp" alt=""></div><div class="hpn"><h3>${E(T.name || '')}</h3><div>Theme ${t} · week ${w.info.tw || ''} of this theme${T.final ? ' · final: ' + E(T.final) : ''}</div></div></div><div class="card fth" style="--c:${col(t)}">${T.big ? `<p class="fbig">${E(T.big)}</p>` : ''}`;
    if (s) h += `<details><summary>Today’s theme lesson: ${E(s.title)}</summary>${s.make ? `<p><b>Makes:</b> ${E(s.make)}</p>` : ''}${s.reading ? `<p><b>Read:</b> ${E(s.reading)}</p>` : ''}${s.supplies ? `<p><b>Supplies:</b> ${E(s.supplies)}</p>` : ''}${(s.steps || []).length ? `<ol>${s.steps.map(x => `<li>${E(x)}</li>`).join('')}</ol>` : ''}</details>`;
    const j = (w.info.joke || {})[d]; if (j) h += `<details><summary>Joke of the day</summary><p>${E(j[0])}</p><p><b>${E(j[1])}</b></p></details>`;
    return h + '</div>';
  }
  function kidRows(n, d, who) {
    const K = KID.find(k => k.id === who), rows = itemsFor(n, d, who), ck = rows.filter(x => !x.nock), dn = ck.filter(x => isDone(n, d, x.k, who)).length;
    let h = `<div class="card kplan" style="--k:${K.c}"><div class="who"><h3>${E(K.n)}’s day</h3><small>${dn} of ${ck.length} done</small></div><div class="bar"><i style="width:${ck.length ? Math.round(dn / ck.length * 100) : 0}%"></i></div>`;
    if (!rows.length) h += '<p class="note">Nothing planned for this day.</p>';
    rows.forEach(r => { const on = !r.nock && isDone(n, d, r.k, who); h += `<div class="row${r.nock ? ' nock' : ''}" ${r.nock ? '' : `data-fck="${E(r.k)}"`}><span class="ri" style="--k:${K.c}">${I(r.k)}</span><div class="tx">${r.t ? `<span class="tm">${E(r.t)}</span>` : ''}<b>${E(r.l)}</b>${r.d ? `<p>${E(r.d)}</p>` : ''}</div>${r.nock ? '' : `<span class="ck${on ? ' on' : ''}" role="checkbox" aria-checked="${on}"></span>`}</div>`; });
    return h + '</div>';
  }
  function vToday() {
    const n = fs.n, d = fs.d, dt = dateOf(n, d);
    let h = `<div class="day"><div><h2>${fmt(dt, { weekday: 'long', month: 'short', day: 'numeric' })}</h2><small>Week ${n} of ${meta.weeks.length}${iso(dt) !== iso(now) && fs.n === cur.n && fs.d === cur.d && !cur.exact ? ' · next school day' : ''}</small></div>${dayNav()}</div>`;
    h += hero(n, d);
    h += `<div class="kids k3">${KID.map(k => `<button data-kid="${k.id}" class="${k.id === fs.kid ? 'on' : ''}" style="--k:${k.c}"><span class="av">${E(k.n[0])}</span>${E(k.n)}</button>`).join('')}</div>`;
    return h + kidRows(n, d, fs.kid);
  }
  function vWeek() {
    const n = fs.n, who = fs.kid, K = KID.find(k => k.id === who);
    const ks = []; const lab = {}; DAYS.forEach(d => (wEdit ? baseFor : itemsFor)(n, d, who).concat(itemsFor(n, d, who)).forEach(x => { if (x.nock) return; if (!ks.includes(x.k)) { ks.push(x.k); lab[x.k] = x.l.split(' · ')[0]; } }));
    const moved = Object.keys(OV(n, who)).length;
    let h = `<div class="day"><div><h2>Week ${n}</h2><small>${fmt(dateOf(n, 'Mon'), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(n, 'Thu'), { month: 'short', day: 'numeric' })} · ${E(TH(W(n).info.theme).name || '')}</small></div><div class="fnav"><button data-fw="-1" ${n <= 1 ? 'disabled' : ''}>‹</button><button data-fw="1" ${n >= meta.weeks.length ? 'disabled' : ''}>›</button></div></div>`;
    h += `<div class="kids k3">${KID.map(k => `<button data-kid="${k.id}" class="${k.id === who ? 'on' : ''}" style="--k:${k.c}"><span class="av">${E(k.n[0])}</span>${E(k.n)}</button>`).join('')}</div>`;
    h += `<div class="wed${wEdit ? ' on' : ''}"><button data-wedit="1">${wEdit ? 'Done editing' : 'Edit days'}</button>${moved && !wEdit ? `<small>${E(K.n)}’s week has changes</small>` : ''}${wEdit && moved ? `<button class="wrs" data-wreset="1">Undo all changes</button>` : ''}</div>`;
    if (wEdit) h += `<p class="note" style="margin:0 2px 10px">Tap a day to add or remove that activity for ${E(K.n)}. Moving sewing to Thursday? Tap Tue to take it off, then Thu to add it.</p>`;
    h += `<div class="card"><table class="fwk${wEdit ? ' ed' : ''}"><tr><th></th>${DAYS.map(d => `<th>${d}</th>`).join('')}</tr>${ks.map(k => `<tr><td><b>${E(lab[k])}</b></td>${DAYS.map(d => { const it = itemsFor(n, d, who).find(x => x.k === k); if (wEdit) return `<td><span class="wc${it ? ' in' : ''}" data-wcell="${d}|${E(k)}" style="--k:${K.c}">${it ? '✓' : '+'}</span></td>`; if (!it) return '<td></td>'; const on = isDone(n, d, k, who); return `<td><span class="ck${on ? ' on' : ''}" data-fwk="${d}|${E(k)}" style="--k:${K.c}"></span></td>`; }).join('')}</tr>`).join('')}</table></div>`;
    return h;
  }
  function vYear() {
    let done = 0, tot = 0; for (let n = 1; n <= meta.weeks.length; n++) DAYS.forEach(d => { tot++; if (ratio(n, d) >= 1) done++; });
    let h = `<div class="day"><div><h2>Our school year</h2><small>${meta.weeks.length} weeks · ${fmt(parse(meta.weeks[0]), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(meta.weeks.length, 'Thu'), { month: 'short', day: 'numeric', year: 'numeric' })}</small></div></div>`;
    h += `<div class="card"><div class="stats"><div><b>${done}</b><small>school days done of ${tot}</small><div class="bar" style="--k:#3BA272"><i style="width:${Math.round(done / tot * 100)}%"></i></div></div><div><b>${cur.n}</b><small>this week of ${meta.weeks.length}</small><div class="bar" style="--k:#8FB3E8"><i style="width:${Math.round(cur.n / meta.weeks.length * 100)}%"></i></div></div></div></div>`;
    h += `<div class="card"><div class="rib">${meta.weeks.map((_, i) => { const n = i + 1, t = W(n).info.theme; return `<div class="rw" title="Week ${n}">${DAYS.map(d => { const r = ratio(n, d); return `<button class="rc${r >= 1 ? ' full' : r > 0 ? ' part' : ''}${n === cur.n && d === cur.d ? ' now' : ''}" style="--c:${col(t)}" data-go="${n}|${d}" aria-label="Week ${n} ${d}"></button>`; }).join('')}</div>`; }).join('')}</div><small class="note">Each column is a week, each square a school day. Tap one to open it.</small></div>`;
    const ths = H.list('h.plan').filter(r => r.id[0] === 't' && r.num).sort((a, b) => a.num - b.num);
    h += `<div class="sec">Themes</div>` + ths.map(T => { const wks = meta.weeks.map((_, i) => i + 1).filter(n => W(n).info.theme === T.num); return `<div class="card fth" style="--c:${col(T.num)}"><small>Theme ${T.num}${wks.length ? ' · weeks ' + wks[0] + (wks.length > 1 ? '–' + wks[wks.length - 1] : '') : ''}${wks.includes(cur.n) ? ' · now' : ''}</small><h3>${E(T.name)}</h3>${T.big ? `<p class="fbig">${E(T.big)}</p>` : ''}${T.final ? `<p><b>Final project:</b> ${E(T.final)}</p>` : ''}${T.trip && T.trip[0] ? `<p><b>Field trip:</b> ${E(T.trip.filter(Boolean).join(' · '))}</p>` : ''}</div>`; }).join('');
    return h;
  }
  function vPrep() {
    const t = W(fs.n).info.theme, T = TH(t);
    let h = `<div class="day"><div><h2>Prep</h2><small>Theme ${t}: ${E(T.name || '')}</small></div><div class="fnav"><button data-ft="-1" ${t <= 1 ? 'disabled' : ''}>‹</button><button data-ft="1">›</button></div></div>`;
    const ses = T.sessions || [];
    h += `<div class="card"><h3>Supplies by lesson</h3>${ses.filter(s => s.supplies).map(s => `<div class="li"><div class="tx"><small class="tm">Week ${s.w} · ${s.d}</small><b>${E(s.title)}</b><p>${E(s.supplies)}</p></div></div>`).join('') || '<p class="note">No supplies listed.</p>'}</div>`;
    h += `<div class="card"><h3>Reading</h3>${ses.filter(s => s.reading).map(s => `<div class="li"><div class="tx"><small class="tm">Week ${s.w} · ${s.d}</small><p>${E(s.reading)}</p></div></div>`).join('')}</div>`;
    if (T.final) h += `<div class="card"><h3>Final project: ${E(T.final)}</h3><p>${E(T.finalText || '')}</p>${T.flex ? `<p class="note">${E(T.flex)}</p>` : ''}</div>`;
    if (T.trip && T.trip[0]) h += `<div class="card"><h3>Field trip</h3><p><b>${E(T.trip[0])}</b></p><p>${E(T.trip.slice(1).filter(Boolean).join(' · '))}</p></div>`;
    return h;
  }

  // ---------- Parent pages: answer keys by subject + theme briefs (h.pp) ----------
  const SUBJ = [['math', 'Math', 'Review sheets (Wed + Thu)'], ['concept', 'Math concept', 'Page 3 “Your Turn!”'], ['ela', 'ELA', 'Practice, Fix-Its, quick-write'], ['spelling', 'Spelling', 'Test sentences + Wed keys'], ['guides', 'Theme guides', 'Daily guide answers'], ['kcard', 'Kindergarten', 'Lesson card + math key']];
  let ppW = null, ppS = 'math';
  function ppImg(id, alt) { return `<button class="ppimg" data-ppv="${E(id)}"><img data-ph="${E(id)}" alt="${E(alt)}"></button>`; }
  function vKeys() {
    const n = ppW || cur.n, R = H.get('h.pp', 'w' + n) || {}, has = Object.keys(R.pages || {}).length || (R.guides || []).length;
    let h = `<div class="day"><div><h2>Parent pages</h2><small>Week ${n} · ${E(TH(W(n).info.theme).name || '')}</small></div><div class="fnav"><button data-ftab="more">‹ Back</button><button data-ppw="-1" ${n <= 1 ? 'disabled' : ''}>‹</button><button data-ppw="1" ${n >= meta.weeks.length ? 'disabled' : ''}>›</button></div></div>`;
    const subs = SUBJ.filter(([k]) => k === 'guides' ? (R.guides || []).length : (R.pages || {})[k]);
    if (!has) return h + '<div class="card"><p>No answer keys for this week yet.</p><p class="note">With Homeschool Level Up, keys for every sheet we make show up here, sorted by subject.</p></div>';
    if (!subs.find(x => x[0] === ppS)) ppS = subs[0][0];
    h += `<div class="pps">${subs.map(([k, l]) => `<button class="${k === ppS ? 'on' : ''}" data-pps="${k}">${l}</button>`).join('')}</div>`;
    const S = SUBJ.find(x => x[0] === ppS);
    h += `<p class="note" style="margin:6px 2px 10px">${S[2]}</p>`;
    if (ppS === 'guides') h += `<div class="card">${(R.guides || []).map(g => `<div class="li"><div class="tx"><small class="tm">${E(g.day)}${g.tag ? ' · ' + E(g.tag) : ''}</small><b>${E(g.title)}</b><p>${E(g.a)}</p></div></div>`).join('')}</div>`;
    else h += ppImg(R.pages[ppS], S[1] + ' key, week ' + n);
    return h;
  }
  function vBriefs() {
    const ths = H.list('h.plan').filter(r => r.id[0] === 't' && r.num).sort((a, b) => a.num - b.num);
    let h = `<div class="day"><div><h2>Theme briefs</h2><small>A 20-minute read for grown-ups, one per theme</small></div><div class="fnav"><button data-ftab="more">‹ Back</button></div></div>`;
    let any = 0;
    ths.forEach(T => { const B = H.get('h.pp', 'brief' + T.num); if (!B) return; any++; h += `<details class="gd"${T.num === W(cur.n).info.theme ? ' open' : ''}><summary><span><b>Theme ${T.num}: ${E(T.name)}</b><small>${(B.pages || []).length} pages</small></span></summary><div class="gdb">${(B.pages || []).map((id, i) => ppImg(id, 'Theme ' + T.num + ' brief page ' + (i + 1))).join('')}</div></details>`; });
    if (!any) h += '<div class="card"><p>Briefs show up here as each theme’s print reminder goes out.</p></div>';
    return h;
  }
  function ppView(id) { const o = document.createElement('div'); o.className = 'pfov'; o.innerHTML = `<div class="pfovt"><span></span><button data-x="1" aria-label="Close">✕</button></div><div class="pfovi" style="overflow:auto;align-items:flex-start"><img alt="" style="max-height:none;background:#fff"></div>`; o.addEventListener('click', e => { if (e.target.closest('[data-x]')) o.remove(); }); document.body.appendChild(o); H.getPhoto(id).then(u => { if (u) o.querySelector('img').src = u; }); }

  // ---------- Work + service: jobs and volunteering, per kid (h.pos + h.wlog) ----------
  const SKILLS = ['Responsibility', 'Animal care', 'Customer service', 'Communication', 'Money handling', 'Time management', 'Teamwork', 'Leadership', 'Kindness', 'Problem solving'];
  const money = v => '$' + (+v || 0).toFixed(2).replace(/\.00$/, '');
  let wf = null;
  function vWork() {
    const K = KID.find(k => k.id === fs.kid) || KID[0], pos = H.list('h.pos').filter(p => (p.who || 'her') === K.id), logs = H.list('h.wlog').filter(l => (l.who || 'her') === K.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const sum = (kind, f) => logs.filter(l => (H.get('h.pos', l.pos) || {}).kind === kind).reduce((t, l) => t + (+l[f] || 0), 0);
    let h = `<div class="day"><div><h2>Work + service</h2><small>Jobs and volunteering, for portfolios and applications</small></div><div class="fnav"><button data-ftab="more">‹ Back</button></div></div>`;
    h += `<div class="kids k3">${KID.map(k => `<button data-kid="${k.id}" class="${k.id === K.id ? 'on' : ''}" style="--k:${k.c}"><span class="av">${E(k.n[0])}</span>${E(k.n)}</button>`).join('')}</div>`;
    h += `<div class="gst" style="margin:12px 0"><div><b>${sum('work', 'hours')}</b><small>hours worked</small></div><div><b>${money(sum('work', 'earned'))}</b><small>earned</small></div><div><b>${sum('volunteer', 'hours')}</b><small>volunteer hours</small></div></div>`;
    if (wf) {
      if (wf.t === 'pos') h += `<div class="card pff"><h3>${wf.kind === 'work' ? 'Add a job' : 'Add volunteering'}</h3><label>${wf.kind === 'work' ? 'Job' : 'Where'}<input id="wn" placeholder="${wf.kind === 'work' ? 'Dog walking' : 'Humane society'}"></label><label>${wf.kind === 'work' ? 'For' : 'Role'}<input id="wo"></label>${wf.kind === 'work' ? '<label>Usual pay per hour<input id="wr" type="number" step="0.5" inputmode="decimal"></label>' : ''}<div class="pfbtns"><button class="go" data-wk="savepos">Save</button><button data-wk="cancel">Cancel</button></div></div>`;
      else { const P = H.get('h.pos', wf.pos) || {}; h += `<div class="card pff"><h3>Log time · ${E(P.name || '')}</h3><div class="pfrow"><label>Date<input type="date" id="wd" value="${iso(now)}"></label><label>Hours<input id="wh" type="number" step="0.25" inputmode="decimal" value="1"></label>${P.kind === 'work' ? `<label>Earned<input id="we" type="number" step="0.5" inputmode="decimal" value="${P.rate || ''}"></label>` : ''}</div><label>Skills used</label><div class="pftodo">${SKILLS.map(sk => `<button data-wsk="${sk}" class="${(wf.skills || []).includes(sk) ? 'got' : ''}" style="--c:#7BC6A4">${sk}</button>`).join('')}</div><label>Note<textarea id="wnote" rows="2" placeholder="What happened, what she learned"></textarea></label><div class="pfbtns"><button class="go" data-wk="savelog">Save</button><button data-wk="cancel">Cancel</button></div></div>`; }
    }
    h += `<div class="pfbtns" style="margin-bottom:10px"><button class="go" data-wk="pos:work">+ Add a job</button><button data-wk="pos:volunteer">+ Add volunteering</button></div>`;
    if (!pos.length) h += `<div class="card"><p class="note">Add a job or a place ${E(K.n)} volunteers, then log time each time.</p></div>`;
    pos.forEach(P => { const L = logs.filter(l => l.pos === P.id), hrs = L.reduce((t, l) => t + (+l.hours || 0), 0); h += `<div class="card"><div style="display:flex;justify-content:space-between;align-items:start;gap:8px"><div><small class="tm">${P.kind === 'work' ? 'Job' : 'Volunteering'}${P.org ? ' · ' + E(P.org) : ''}</small><h3 style="margin:2px 0">${E(P.name)}</h3><small>${hrs} hr${P.kind === 'work' ? ' · ' + money(L.reduce((t, l) => t + (+l.earned || 0), 0)) : ''} · ${L.length} times</small></div><button class="mini gtcap" data-wk="log:${E(P.id)}">+ Log time</button></div>${L.slice(0, 6).map(l => `<div class="li"><div class="tx"><small class="tm">${fmt(parse(l.date), { month: 'short', day: 'numeric' })} · ${l.hours} hr${l.earned ? ' · ' + money(l.earned) : ''}</small>${(l.skills || []).length ? `<p>${l.skills.map(E).join(' · ')}</p>` : ''}${l.note ? `<p>${E(l.note)}</p>` : ''}</div><button class="mini" data-wk="del:${E(l.id)}" aria-label="Delete">✕</button></div>`).join('')}</div>`; });
    return h;
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-ppw],[data-pps],[data-ppv],[data-wk],[data-wsk]'); if (!t) return; e.stopImmediatePropagation(); const ds = t.dataset;
    if (ds.ppw) { ppW = Math.max(1, Math.min(meta.weeks.length, (ppW || cur.n) + +ds.ppw)); draw(); return; }
    if (ds.pps) { ppS = ds.pps; draw(); return; }
    if (ds.ppv) { ppView(ds.ppv); return; }
    if (ds.wsk) { const a = wf.skills = wf.skills || []; const i = a.indexOf(ds.wsk); i < 0 ? a.push(ds.wsk) : a.splice(i, 1); t.classList.toggle('got'); return; }
    const [a, b] = ds.wk.split(':'); const v = id => (document.getElementById(id) || {}).value || '';
    if (a === 'pos') { wf = { t: 'pos', kind: b }; draw(); return; }
    if (a === 'log') { const P = H.get('h.pos', b); wf = { t: 'log', pos: b, skills: P && P.kind === 'work' ? ['Responsibility'] : [] }; draw(); return; }
    if (a === 'cancel') { wf = null; draw(); return; }
    if (a === 'savepos') { if (!v('wn').trim()) return; H.put('h.pos', { name: v('wn').trim(), org: v('wo').trim(), rate: +v('wr') || 0, kind: wf.kind, who: fs.kid }); wf = null; draw(); return; }
    if (a === 'savelog') { H.put('h.wlog', { pos: wf.pos, date: v('wd') || iso(now), hours: +v('wh') || 0, earned: +v('we') || 0, skills: wf.skills || [], note: v('wnote').trim(), who: fs.kid }); wf = null; draw(); toast('Logged'); return; }
    if (a === 'del') { H.del('h.wlog', b); draw(); return; }
  }, true);
  const owns = (app, col) => { const l = (H.get('fam.apps', 'main') || {}).list || []; return l.includes(app) || H.list(col).length > 0; };
  function vTrips() {
    const ths = H.list('h.plan').filter(r => r.id[0] === 't' && r.num).sort((a, b) => a.num - b.num), port = H.list('h.port'), ct = W(cur.n).info.theme;
    let h = `<div class="day"><div><h2>Field trips</h2><small>One for each theme</small></div><div class="fnav"><button data-ftab="more">‹ Back</button></div></div>`;
    h += ths.filter(T => T.trip && T.trip[0]).map(T => { const done = port.some(p => p.ref === 'trip:' + T.num); const wks = meta.weeks.map((_, i) => i + 1).filter(n => W(n).info.theme === T.num); return `<div class="card fth" style="--c:${col(T.num)}"><small>Theme ${T.num}: ${E(T.name)}${wks.length ? ' · ' + fmt(dateOf(wks[0], 'Mon'), { month: 'short', day: 'numeric' }) + ' to ' + fmt(dateOf(wks[wks.length - 1], 'Thu'), { month: 'short', day: 'numeric' }) : ''}${T.num === ct ? ' · now' : ''}</small><h3>${done ? '✓ ' : ''}${E(T.trip[0])}</h3><p class="gsup">${T.trip.slice(1).filter(Boolean).map(E).join(' · ')}</p>${done ? '<p class="note">Photos are in her portfolio.</p>' : `<button class="mini gtcap" data-pfcap="trip:${T.num}">+ Add trip photos to portfolio</button>`}</div>`; }).join('');
    if (owns('trips', 't.trips')) h += `<div class="hub"><button data-href="../trips/${location.search}">${icon('out')}<b>Bigger trips</b><small>Plan travel in heaps Trips</small></button></div>`;
    return h;
  }
  function vMore() {
    const port = H.list('h.port'), nph = port.reduce((a, p) => a + (p.photos || []).length, 0);
    const cover = (port.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).find(p => (p.photos || []).length) || {}).photos;
    let dn = 0, tot = 0; for (let n = 1; n <= meta.weeks.length; n++) DAYS.forEach(d => { tot++; if (ratio(n, d) >= 1) dn++; });
    const w = W(cur.n), T = TH(w.info.theme), ses = (T.sessions || []).filter(x => x.w === w.info.tw);
    const nextBreak = (meta.breaks || []).map(parse).filter(b => b >= now).sort((a, b) => a - b)[0];
    // Oregon counts the first school year as the one where the child is 7 on Sept 1 (OAR 581-021-0026).
    const syEnd = d => d.getMonth() >= 8 ? d.getFullYear() + 1 : d.getFullYear(); // school year ending (Aug 15 of this year)
    const tests = KID.map(k => { const p = ppl.find(x => x.id === k.pid); if (!p || !p.bday) return null; const b = parse(p.bday); const y1 = (b.getFullYear() + 7) + ((b.getMonth() > 8 || (b.getMonth() === 8 && b.getDate() > 1)) ? 1 : 0); const cy = syEnd(now); const yr = cy - y1; const g = [3, 5, 8, 10].find(x => x >= yr + 0); return { k, yr, g, due: g ? (y1 + g) : null }; }).filter(Boolean);
    let h = `<div class="day"><div><h2>Grown-ups</h2><small>Records, requirements and the big picture</small></div></div>
    <div class="gtiles">
      <button class="gt big" data-ftab="port" style="--c:#F2C94C">${cover ? `<img data-ph="${E(cover[0])}" alt="">` : ''}<span><b>${E(KID[0].n)}’s portfolio</b><small>${port.length} entries · ${nph} photos</small></span></button>
      ${owns('music', 'm.plan') ? `<button class="gt" data-href="../music/${location.search}" style="--c:#8FB3E8">${icon('music')}<b>Music practice</b><small>Opens heaps Music</small></button>` : ''}
      <button class="gt wd" data-ftab="prints" style="--c:#8FB3E8">${icon('printer')}<b>Printables</b><small>Every page for the year, by theme</small></button>
      <button class="gt" data-ftab="trips" style="--c:#7BC6A4">${icon('out')}<b>Field trips</b><small>One per theme</small></button>
      <button class="gt" data-ftab="keys" style="--c:#F2C94C">${icon('star')}<b>Parent pages</b><small>Answer keys by subject</small></button>
      <button class="gt" data-ftab="briefs" style="--c:#E8957F">${icon('theme')}<b>Theme briefs</b><small>Background for you</small></button>
      <button class="gt" data-ftab="work" style="--c:#8FB3E8">${icon('medal')}<b>Work + service</b><small>Jobs, volunteering, hours</small></button>
      <button class="gt" data-grec="1" style="--c:#EE7458">${icon('printer')}<b>Year record</b><small>Print for an evaluator</small></button>
    </div>
    <div class="card gwk" style="--c:${col(w.info.theme)}"><small>This week · week ${cur.n} of ${meta.weeks.length}</small><h3>Theme ${w.info.theme}: ${E(T.name || '')}</h3>
      <div class="gst"><div><b>${dn}</b><small>days done</small></div><div><b>${Math.round(dn / tot * 100)}%</b><small>of the year</small></div><div><b>${nextBreak ? fmt(nextBreak, { month: 'short', day: 'numeric' }) : '—'}</b><small>next break</small></div></div>
      ${ses.filter(x => x.supplies).length ? `<p class="gsup"><b>Supplies this week:</b> ${ses.filter(x => x.supplies).map(x => `${x.d}: ${E(x.supplies)}`).join(' · ')}</p>` : ''}
      ${T.trip && T.trip[0] ? `<p class="gsup"><b>Field trip:</b> ${E(T.trip[0])}${T.trip[2] ? ' · ' + E(T.trip[2]) : ''}</p>` : ''}</div>
    ${ST === 'OR' ? `<details class="gd"><summary>${icon('flag')}<span><b>Oregon homeschool rules</b><small>Notice, testing and deadlines</small></span></summary><div class="gdb">
      <p><b>Notice of intent:</b> one time, to your Education Service District (High Desert ESD for Bend), within 10 days of starting. No yearly renewal unless you move ESDs.</p>
      <p><b>Testing:</b> an approved test with an approved tester at the end of grades 3, 5, 8 and 10, done by <b>August 15</b>. Keep the scores; send them to the ESD if asked. No required subjects, hours or records.</p>
      <div class="gtest">${tests.map(t => `<div><b>${E(t.k.n)}</b><small>${t.yr < 1 ? 'Not school age for testing yet' : `School year ${t.yr} by Oregon’s age count`}${t.due ? ` · next test: grade ${t.g} by Aug 15, ${t.due}` : ''}</small></div>`).join('')}</div>
      <p class="note">Oregon counts year 1 as the school year a child is 7 on September 1, or earlier if you choose. A child who left a public or private school gets 18 months before the first test. Confirm dates with your ESD.</p>
      <p class="glinks"><a href="https://www.oregon.gov/ode/learning-options/homeschool/pages/infoforfamilies.aspx" target="_blank" rel="noopener">ODE: info for families</a><a href="https://www.oregon.gov/ode/learning-options/HomeSchool/Pages/infoabouttesting.aspx" target="_blank" rel="noopener">Testing + approved testers</a><a href="https://www.hdesd.org/" target="_blank" rel="noopener">High Desert ESD</a></p></div></details>` : `<details class="gd"><summary>${icon('flag')}<span><b>${E(STN)} homeschool rules</b><small>Notice, testing and records</small></span></summary><div class="gdb">
      <p>Every state is different. Some ask for a notice to the school district, some for yearly tests or a portfolio review, and some ask for nothing at all.</p>
      <p>HSLDA keeps a plain-English summary of the rules for each state, kept up to date by their lawyers.</p>
      <p class="glinks"><a href="https://hslda.org/legal/${STN.toLowerCase().replace(/\s+/g, '-')}" target="_blank" rel="noopener">${E(STN)} rules (HSLDA)</a></p>
      <p class="note">Your year record (Grown-ups) prints everything an evaluator usually asks to see.</p></div></details>`}
    <details class="gd"><summary>${icon('star')}<span><b>${ST ? 'State standards' : 'Grade-level goals'}</b><small>What ${ST ? E(STN) : 'each grade'} expects, by kid</small></span></summary><div class="gdb">
      ${KID.map(k => ({ k, g: gradeOf(k) })).filter(x => x.g != null && STD[x.g]).map(({ k, g }) => `<h4>${E(k.n)} · ${g === 0 ? 'kindergarten' : 'grade ' + g}</h4>${Object.entries(STD[g]).map(([sub, items]) => `<div class="gstd"><b>${E(sub)}</b><ul>${items.map(x => `<li>${E(x)}</li>`).join('')}</ul></div>`).join('')}`).join('')}
      ${ST === 'OR' ? `<p class="glinks"><a href="https://www.oregon.gov/ode/educator-resources/standards/Pages/default.aspx" target="_blank" rel="noopener">All Oregon standards</a></p>` : ''}
      <p class="note">Summaries in plain words. ${ST ? E(STN) + ' may not require homeschoolers to follow them, but state tests are built on them.' : 'Most states don\u2019t require homeschoolers to follow them, but state tests are built on them.'}</p></div></details>
    <details class="gd"><summary>${icon('cal')}<span><b>School calendar</b><small>${meta.weeks.length} weeks · ${fmt(parse(meta.weeks[0]), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(meta.weeks.length, 'Thu'), { month: 'short', day: 'numeric' })}</small></span></summary><div class="gdb">${meta.weeks.map((wk, i) => `<div class="li${i + 1 === cur.n ? ' gnow' : ''}"><div class="tx"><b>Week ${i + 1}</b> · ${fmt(parse(wk), { month: 'short', day: 'numeric' })} · ${E(TH(W(i + 1).info.theme).name || '')}</div></div>`).join('')}${(meta.breaks || []).length ? `<p class="note">Break weeks: ${meta.breaks.map(b => fmt(parse(b), { month: 'short', day: 'numeric' })).join(', ')}</p>` : ''}</div></details>`;
    return h;
  }
  function yearRecord() {
    const port = H.list('h.port').sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    let dn = 0, tot = 0; for (let n = 1; n <= meta.weeks.length; n++) DAYS.forEach(d => { tot++; if (ratio(n, d) >= 1) dn++; });
    const ths = H.list('h.plan').filter(r => r.id[0] === 't' && r.num).sort((a, b) => a.num - b.num);
    const byK = {}; port.forEach(p => { byK[p.kind] = (byK[p.kind] || 0) + 1; });
    const wn = window.open('', '_blank'); if (!wn) { toast('Allow pop-ups to print'); return; }
    wn.document.write(`<!doctype html><title>${E(KID[0].n)} · school year record</title><style>body{font:14px/1.45 -apple-system,Segoe UI,sans-serif;max-width:760px;margin:30px auto;padding:0 20px;color:#222}h1{margin:0}h2{border-bottom:2px solid #222;padding-bottom:4px;margin-top:26px}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:5px 4px;text-align:left;vertical-align:top}small{color:#666}@media print{button{display:none}}</style>
    <button onclick="print()">Print</button><h1>${E(KID[0].n)}’s school year</h1><p>${E(info.name || '')} · ${fmt(parse(meta.weeks[0]), { month: 'long', day: 'numeric', year: 'numeric' })} to ${fmt(dateOf(meta.weeks.length, 'Thu'), { month: 'long', day: 'numeric', year: 'numeric' })}</p>
    <h2>Attendance</h2><p>${dn} of ${tot} planned school days fully completed so far.</p>
    <h2>Themes studied</h2><table>${ths.map(T => `<tr><td><b>${T.num}. ${E(T.name)}</b><br><small>${E(T.big || '')}</small></td><td>${E(T.final || '')}</td></tr>`).join('')}</table>
    <h2>Portfolio (${port.length} pieces)</h2><p>${Object.entries(byK).map(([k, v]) => `${v} ${E(k)}`).join(' · ')}</p><table><tr><th>Date</th><th>Work</th><th>Kind</th></tr>${port.map(p => `<tr><td>${E(p.date || '')}</td><td><b>${E(p.title)}</b>${p.note ? `<br><small>${E(p.note)}</small>` : ''}</td><td>${E(p.kind || '')}</td></tr>`).join('')}</table>`);
    wn.document.close();
  }

  // ---------- Portfolio: photos of her projects, labs, art and writing, by theme ----------
  const PKINDS = ['Project', 'Lab report', 'Art', 'Writing', 'Worksheet', 'Math', 'Field trip', 'Final project'];
  const kindOf = m => /lab|test|experiment/i.test(m) ? 'Lab report' : /paint|draw|portrait|art|mosaic|mask/i.test(m) ? 'Art' : /story|speech|front page|write|poem|letter/i.test(m) ? 'Writing' : /map|chart|worksheet/i.test(m) ? 'Worksheet' : 'Project';
  const caps = t => { const T = TH(t); const out = (T.sessions || []).map(s => ({ ref: `s:${t}:${s.w}:${s.d}`, label: `Wk${s.w} ${s.d}: ${s.make || s.title}`, title: s.title, kind: kindOf(s.make || '') })); if (T.final) out.push({ ref: 'final:' + t, label: 'Final project: ' + T.final, title: T.final, kind: 'Final project' }); if (T.trip && T.trip[0]) out.push({ ref: 'trip:' + t, label: 'Field trip: ' + T.trip[0], title: T.trip[0], kind: 'Field trip' }); return out; };
  let pf = null, pfDel = null, pfBusy = '';
  const thumb = id => `<img data-ph="${E(id)}" alt="" loading="lazy">`;
  function vPort() {
    const all = H.list('h.port'), ct = W(cur.n).info.theme;
    let h = `<div class="day"><div><h2>${E(KID[0].n)}’s portfolio</h2><small>${all.length} ${all.length === 1 ? 'entry' : 'entries'} · ${all.reduce((a, p) => a + (p.photos || []).length, 0)} photos · projects, labs, art and writing</small></div><div class="fnav"><button data-ftab="more">‹ Back</button><button class="pfadd" data-pf="new">+ Add</button></div></div>`;
    if (pf) {
      const f = pf;
      h += `<div class="card pff"><h3>Add to portfolio</h3>
      <label class="pfpick">${f.photos && f.photos.length ? f.photos.length + ' photo' + (f.photos.length > 1 ? 's' : '') + ' ready' : window.HSIco('camera') + ' Take or choose photos'}<input type="file" accept="image/*" multiple id="pffile" hidden></label>
      <div class="pfprev">${(f.photos || []).map(u => `<img src="${u}" alt="">`).join('')}</div>
      <label>Title<input id="pft" value="${E(f.title || '')}" placeholder="Mud brick lab report"></label>
      <div class="pfrow"><label>Theme<select id="pfth">${H.list('h.plan').filter(r => r.id[0] === 't' && r.num).sort((a, b) => a.num - b.num).map(T => `<option value="${T.num}" ${+f.theme === T.num ? 'selected' : ''}>${T.num}. ${E(T.name)}</option>`).join('')}</select></label>
      <label>Kind<select id="pfk">${PKINDS.map(k => `<option ${f.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
      <label>Date<input type="date" id="pfd" value="${E(f.date || iso(now))}"></label></div>
      <label>Note <small>what she did or learned</small><textarea id="pfn" rows="2">${E(f.note || '')}</textarea></label>
      ${f.err ? `<p class="pferr">${E(f.err)}</p>` : ''}
      <div class="pfbtns"><button class="go" data-pf="save" ${pfBusy ? 'disabled' : ''}>${pfBusy || 'Save'}</button><button data-pf="cancel">Cancel</button></div></div>`;
    }
    const ths = [...new Set(H.list('h.plan').filter(r => r.id[0] === 't' && r.num).map(r => r.num))].sort((a, b) => a - b).filter(t => t <= ct || all.some(p => +p.theme === t));
    ths.reverse().forEach(t => {
      const T = TH(t), items = all.filter(p => +p.theme === t).sort((a, b) => (b.date || '').localeCompare(a.date || '')), cs = caps(t), got = new Set(items.map(p => p.ref).filter(Boolean));
      h += `<div class="pfth" style="--c:${col(t)}"><h3>Theme ${t}: ${E(T.name || '')}</h3>
      <details${t === ct ? ' open' : ''}><summary>${cs.filter(c => got.has(c.ref)).length} of ${cs.length} projects captured · tap one to add it</summary><div class="pftodo">${cs.map(c => `<button class="${got.has(c.ref) ? 'got' : ''}" data-pfcap="${E(c.ref)}">${got.has(c.ref) ? '✓ ' : ''}${E(c.label)}</button>`).join('')}</div></details>
      ${items.length ? `<div class="pgrid">${items.map(p => { const ph = p.photos || []; return `<div class="pcard">${ph.length ? `<div class="ph n${Math.min(ph.length, 4)}">${ph.slice(0, 4).map(id => `<button data-pfv="${E(p.id)}|${E(id)}">${thumb(id)}</button>`).join('')}${ph.length > 4 ? `<span class="more">+${ph.length - 4}</span>` : ''}</div>` : ''}<div class="bd"><b>${E(p.title || 'Untitled')}</b><small>${E(p.kind || '')}${p.date ? ' · ' + fmt(parse(p.date), { month: 'short', day: 'numeric', year: 'numeric' }) : ''}${ph.length ? ' · ' + ph.length + ' photo' + (ph.length > 1 ? 's' : '') : ''}</small>${p.note ? `<p>${E(p.note)}</p>` : ''}${pfDel === p.id ? `<div class="pfbtns"><button class="warn" data-pfdel2="${E(p.id)}">Delete for good</button><button data-pfdel0="1">Keep</button></div>` : `<button class="mini" data-pfdel="${E(p.id)}">Delete</button>`}</div></div>`; }).join('')}</div>` : '<p class="note">No photos yet.</p>'}</div>`;
    });
    return h;
  }
  async function loadThumbs() { for (const im of document.querySelectorAll('img[data-ph]:not([src])')) { const id = im.dataset.ph; H.getPhoto(id).then(u => { if (u) im.src = u; else im.closest('button') && im.closest('button').classList.add('miss'); }); } }
  const shrink = file => new Promise((ok, no) => { const url = URL.createObjectURL(file), img = new Image(); img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.82)); }; img.onerror = () => { URL.revokeObjectURL(url); no(new Error('img')); }; img.src = url; });
  const pfRead = () => { if (!pf) return; const g = id => document.getElementById(id); if (g('pft')) Object.assign(pf, { title: g('pft').value, theme: +g('pfth').value, kind: g('pfk').value, date: g('pfd').value, note: g('pfn').value }); };
  async function pfSave() {
    pfRead(); const f = pf; f.err = '';
    if (!(f.photos || []).length && !(f.title || '').trim()) { f.err = 'Add a photo or a title.'; draw(); return; }
    const ids = [];
    try { for (let i = 0; i < (f.photos || []).length; i++) { pfBusy = `Saving ${i + 1} of ${f.photos.length}…`; draw(); ids.push(await H.putPhoto(f.photos[i])); } }
    catch (e) { pfBusy = ''; f.err = 'Could not save the photos. Check your connection and try again.'; draw(); return; }
    H.put('h.port', { title: (f.title || '').trim() || 'Untitled', theme: +f.theme, kind: f.kind, date: f.date || iso(now), note: (f.note || '').trim(), ref: f.ref || '', photos: ids, who: 'her' });
    pf = null; pfBusy = ''; draw(); toast('Added to her portfolio');
  }
  function pfView(pid, id) {
    const p = H.get('h.port', pid); if (!p) return; const ph = p.photos || []; let i = Math.max(0, ph.indexOf(id));
    const o = document.createElement('div'); o.className = 'pfov';
    const show = () => { o.innerHTML = `<div class="pfovt"><b>${E(p.title)}</b><span>${i + 1} of ${ph.length}</span><button data-x="1" aria-label="Close">✕</button></div><div class="pfovi"><img alt=""></div>${ph.length > 1 ? '<button class="pfnav l" data-s="-1" aria-label="Previous">‹</button><button class="pfnav r" data-s="1" aria-label="Next">›</button>' : ''}`; H.getPhoto(ph[i]).then(u => { const im = o.querySelector('.pfovi img'); if (u && im) im.src = u; }); };
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { if (e.target === o) o.remove(); return; } if (b.dataset.x) o.remove(); if (b.dataset.s) { i = (i + +b.dataset.s + ph.length) % ph.length; show(); } });
    document.body.appendChild(o); show();
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-pf],[data-pfcap],[data-pfdel],[data-pfdel0],[data-pfdel2],[data-pfv]'); if (!t) return; e.stopImmediatePropagation(); const ds = t.dataset;
    if (ds.pf === 'new') { pf = { theme: W(cur.n).info.theme, kind: 'Project', date: iso(now), photos: [] }; draw(); scrollTo({ top: 0 }); return; }
    if (ds.pf === 'cancel') { pf = null; draw(); return; }
    if (ds.pf === 'save') { pfSave(); return; }
    if (ds.pfcap) { const th = +ds.pfcap.split(':')[1], c = caps(th).find(x => x.ref === ds.pfcap); pf = { theme: th, kind: c.kind, title: c.title, ref: c.ref, date: iso(now), photos: [] }; fs.tab = 'port'; draw(); scrollTo({ top: 0 }); return; }
    if (ds.pfdel) { pfDel = ds.pfdel; draw(); return; }
    if (ds.pfdel0) { pfDel = null; draw(); return; }
    if (ds.pfdel2) { const p = H.get('h.port', ds.pfdel2); pfDel = null; (p && p.photos || []).forEach(id => H.delPhoto(id)); H.del('h.port', ds.pfdel2); draw(); return; }
    if (ds.pfv) { const [pid, id] = ds.pfv.split('|'); pfView(pid, id); return; }
  }, true);
  document.addEventListener('change', async e => {
    if (e.target.id !== 'pffile') return; pfRead(); const fs_ = [...e.target.files];
    for (const f of fs_) { try { pf.photos.push(await shrink(f)); } catch (x) { } }
    draw();
  });
  const vPrints = () => window.HSPrint ? window.HSPrint.view({ H, meta, W, TH, KID, col, dateOf, fmt, parse, cur }) : '<div class="card">Loading printables…</div>';
  const V = { prints: vPrints, today: vToday, week: vWeek, port: vPort, trips: vTrips, keys: vKeys, briefs: vBriefs, work: vWork, year: vYear, prep: vPrep, more: vMore };
  const FT = [['today', 'sun', 'Today'], ['week', 'cal', 'Week'], ['year', 'grow', 'Year'], ['prep', 'printer', 'Prep'], ['more', 'users', 'Grown-ups']];
  function draw() {
    document.getElementById('main').innerHTML = (V[fs.tab] || vToday)();
    if (['port', 'more', 'keys', 'briefs'].includes(fs.tab)) loadThumbs();
    document.getElementById('tabs').innerHTML = FT.map(t => `<button data-ftab="${t[0]}" class="${t[0] === (['port', 'trips', 'keys', 'briefs', 'work', 'prints'].includes(fs.tab) ? 'more' : fs.tab) ? 'on' : ''}">${icon(t[1])}${t[2]}</button>`).join('');
    fsave();
  }
  const step = (n, d, k) => { let i = (n - 1) * 4 + DAYS.indexOf(d) + k; i = Math.max(0, Math.min(meta.weeks.length * 4 - 1, i)); return { n: Math.floor(i / 4) + 1, d: DAYS[i % 4] }; };
  // take over clicks before the demo's handler
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-ftab],[data-kid],[data-fck],[data-fwk],[data-wedit],[data-wcell],[data-wreset],[data-fd],[data-fw],[data-ft],[data-go],[data-href],[data-grec],[data-plan],[data-tab],[data-ck],[data-t]'); if (!t) return;
    e.stopImmediatePropagation();
    const ds = t.dataset;
    if (ds.ftab || ds.tab) { fs.tab = ds.ftab || ds.tab; draw(); scrollTo({ top: 0 }); return; }
    if (ds.kid) { fs.kid = ds.kid; draw(); return; }
    if (ds.fck) { const k = key(fs.n, fs.d, ds.fck, fs.kid), on = isDone(fs.n, fs.d, ds.fck, fs.kid); H.put('h.done', { id: k, v: !on, at: Date.now() }); draw(); if (!on) toast('Nice! One more done.'); return; }
    if (ds.wedit) { wEdit = !wEdit; draw(); return; }
    if (ds.wcell) { const [d, kk] = ds.wcell.split('|'), on = itemsFor(fs.n, d, fs.kid).some(x => x.k === kk); setDay(fs.n, fs.kid, kk, d, !on); draw(); return; }
    if (ds.wreset) { const R = H.get('h.mov', 'w' + fs.n); if (R) { const o = JSON.parse(JSON.stringify(R)); delete o[fs.kid]; H.put('h.mov', o); } draw(); return; }
    if (ds.fwk) { const [d, kk] = ds.fwk.split('|'), on = isDone(fs.n, d, kk, fs.kid); H.put('h.done', { id: key(fs.n, d, kk, fs.kid), v: !on, at: Date.now() }); draw(); return; }
    if (ds.fd) { const v = +ds.fd; if (!v) { fs.n = cur.n; fs.d = cur.d; } else Object.assign(fs, step(fs.n, fs.d, v)); draw(); return; }
    if (ds.fw) { fs.n = Math.max(1, Math.min(meta.weeks.length, fs.n + +ds.fw)); draw(); return; }
    if (ds.ft) { const t0 = W(fs.n).info.theme + +ds.ft; const n = meta.weeks.findIndex((_, i) => W(i + 1).info.theme === t0); if (n >= 0) { fs.n = n + 1; fs.d = 'Mon'; } draw(); return; }
    if (ds.go) { const [n, d] = ds.go.split('|'); fs.n = +n; fs.d = d; fs.tab = 'today'; draw(); scrollTo({ top: 0 }); return; }
    if (ds.href) { location.href = ds.href; return; }
    if (ds.grec) { yearRecord(); return; }
  }, true);
  H.on && H.on(() => draw());
  const st2 = document.createElement('style');
  st2.textContent = `.fnav{display:flex;gap:6px}.fnav button{min-width:40px;height:38px;border:2px solid var(--ink);border-radius:12px;background:#fff;font:700 15px Fredoka;padding:0 10px}.fnav button:disabled{opacity:.3}
  .kids.k3{grid-template-columns:repeat(3,1fr)}.fth{border-top:8px solid var(--c)}.hero.lt .hpn{color:var(--ink)}.fth h3{margin:2px 0 4px}.fbig{font-style:italic;opacity:.8;margin:0 0 6px}.fth details{border-top:1px solid var(--line);margin-top:8px;padding-top:6px}.fth summary{font:700 14.5px Fredoka;cursor:pointer}.fth ol{padding-left:20px}
  .row.nock{cursor:default;opacity:.85}.row .tx p{margin:2px 0 0;font-size:14px}.note{font-size:13px;opacity:.7}
  .fwk{width:100%;border-collapse:collapse;font-size:13.5px}.fwk th{font:700 12px Fredoka;color:var(--mute);padding:4px}.fwk td{border-top:1px solid var(--line);padding:6px 4px;text-align:center}.fwk td:first-child{text-align:left}.fwk .ck{width:26px;height:26px;border-radius:8px;display:inline-grid;cursor:pointer}.wed{display:flex;align-items:center;gap:10px;margin:0 2px 10px;flex-wrap:wrap}.wed button{font:700 14px Fredoka;border:2px solid var(--ink,#1d1b2e);background:#fff;border-radius:999px;padding:7px 16px;cursor:pointer}.wed.on button[data-wedit]{background:var(--ink,#1d1b2e);color:#fff}.wed .wrs{border-color:#ccc;color:#8a8696}.wed small{color:var(--mute)}.fwk .wc{width:28px;height:28px;border-radius:8px;display:inline-grid;place-items:center;cursor:pointer;border:2px dashed #c9c4d4;color:#b4aec2;font:700 15px Fredoka}.fwk .wc.in{border:2px solid var(--k);background:var(--k);color:#fff}
  .rib{display:flex;gap:3px;overflow-x:auto;padding:2px 0 8px}.rw{display:grid;gap:3px}.rc{width:14px;height:14px;border-radius:4px;border:0;padding:0;background:color-mix(in srgb,var(--c) 18%,#fff)}.rc.part{background:color-mix(in srgb,var(--c) 55%,#fff)}.rc.full{background:var(--c)}.rc.now{outline:2px solid var(--ink);outline-offset:1px}
  .hub button[data-href]{cursor:pointer}

  .pfadd{border:2px solid var(--ink);border-radius:12px;background:#F2C94C;font:700 15px Fredoka;padding:8px 14px;box-shadow:3px 3px 0 var(--ink)}
  .pff label{display:block;font:600 13px Fredoka;margin-top:10px}.pff input,.pff select,.pff textarea{display:block;width:100%;margin-top:4px;border:2px solid var(--line);border-radius:10px;padding:9px;font-size:15px;font-family:inherit;box-sizing:border-box}
  .pfrow{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:8px}.pfpick{display:block!important;text-align:center;border:2px dashed var(--ink)!important;border-radius:14px;padding:16px;font:700 16px Fredoka!important;cursor:pointer;background:#FFF8E5}
  .pfprev{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.pfprev img{width:64px;height:64px;object-fit:cover;border-radius:8px;border:2px solid var(--ink)}
  .pfbtns{display:flex;gap:8px;margin-top:12px}.pfbtns button{border:2px solid var(--ink);border-radius:12px;background:#fff;font:700 15px Fredoka;padding:9px 16px}.pfbtns .go{background:var(--ink);color:#fff}.pfbtns .warn{border-color:#C0392B;color:#C0392B}.pferr{color:#C0392B;font-weight:600}
  .pfth{margin:18px 0 8px}.pfth h3{border-left:8px solid var(--c);padding-left:10px;margin:0 0 6px}.pfth summary{font-size:13.5px;font-weight:600;opacity:.75;cursor:pointer;margin-bottom:6px}
  .pftodo{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.pftodo button{border:1.5px solid var(--line);background:#fff;border-radius:99px;padding:5px 11px;font:600 12.5px inherit;font-family:inherit;text-align:left}.pftodo button.got{background:color-mix(in srgb,var(--c) 22%,#fff);border-color:var(--c)}
  .pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.pcard{background:#fff;border:2px solid var(--ink);border-radius:16px;overflow:hidden;box-shadow:4px 4px 0 color-mix(in srgb,var(--c) 70%,#fff)}
  .ph{display:grid;gap:2px;background:var(--ink);position:relative}.ph.n1{grid-template-columns:1fr}.ph.n2,.ph.n4{grid-template-columns:1fr 1fr}.ph.n3{grid-template-columns:2fr 1fr}.ph.n3 button:first-child{grid-row:span 2}
  .ph button{border:0;padding:0;background:#ddd;aspect-ratio:4/3;overflow:hidden;cursor:zoom-in}.ph.n1 button{aspect-ratio:4/3}.ph.n3 button:first-child{aspect-ratio:auto}.ph img{width:100%;height:100%;object-fit:cover;display:block}.ph button.miss{background:#eee}
  .ph .more{position:absolute;right:6px;bottom:6px;background:rgba(0,0,0,.7);color:#fff;border-radius:99px;padding:2px 9px;font:700 13px Fredoka}
  .pcard .bd{padding:10px 12px 12px}.pcard b{font:700 16px Fredoka;display:block}.pcard small{opacity:.65;font-size:12.5px}.pcard p{margin:6px 0 0;font-size:14px}.pcard .mini{margin-top:8px;border:1.5px solid var(--line);background:#fff;border-radius:99px;padding:3px 10px;font-size:12px;font-weight:600;font-family:inherit;opacity:.7}
  .pfov{position:fixed;inset:0;z-index:60;background:rgba(15,12,20,.94);display:flex;flex-direction:column}.pfovt{display:flex;align-items:center;gap:10px;color:#fff;padding:12px 14px;font:15px Fredoka}.pfovt span{opacity:.7;flex:1}.pfovt button{background:#fff;border:0;border-radius:99px;width:36px;height:36px;font-size:17px}
  .pfovi{flex:1;display:flex;align-items:center;justify-content:center;padding:0 8px 20px;min-height:0}.pfovi img{max-width:100%;max-height:100%;object-fit:contain;border-radius:6px}
  .pfnav{position:absolute;top:50%;width:44px;height:60px;border:0;border-radius:12px;background:rgba(255,255,255,.18);color:#fff;font-size:32px}.pfnav.l{left:8px}.pfnav.r{right:8px}
  
  .gtiles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}.gt{position:relative;border:2px solid var(--ink);border-radius:18px;background:color-mix(in srgb,var(--c) 30%,#fff);box-shadow:4px 4px 0 var(--ink);padding:14px;text-align:left;display:flex;flex-direction:column;gap:2px;font-family:inherit;overflow:hidden;cursor:pointer}
  .gt svg{width:30px;height:30px;margin-bottom:6px}.gt b{font:700 16px Fredoka}.gt small{font-size:12.5px;opacity:.7}
  .gt.wd{grid-column:span 2}.gt.big{grid-column:span 2;min-height:150px;justify-content:flex-end;background:var(--ink);color:#fff;padding:0}.gt.big img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.gt.big span{position:relative;display:block;padding:14px;background:linear-gradient(transparent,rgba(0,0,0,.75))}.gt.big b{font-size:20px;display:block}.gt.big small{opacity:.9;display:block}.gt:last-child:nth-child(even){grid-column:span 2}
  .gwk{border-top:8px solid var(--c)}.gwk h3{margin:2px 0 8px}.gst{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}.gst div{background:color-mix(in srgb,var(--c) 16%,#fff);border-radius:12px;padding:8px 4px}.gst b{display:block;font:700 20px Fredoka}.gst small{font-size:11.5px;opacity:.7}.gsup{font-size:14px;margin:10px 0 0}
  .gd{background:#fff;border:2px solid var(--line);border-radius:16px;margin-top:10px;overflow:hidden}.gd summary{list-style:none;display:flex;align-items:center;gap:12px;padding:14px;cursor:pointer}.gd summary::-webkit-details-marker{display:none}.gd summary svg{width:28px;height:28px;flex:none}.gd summary span{flex:1}.gd summary b{display:block;font:700 16px Fredoka}.gd summary small{font-size:12.5px;opacity:.65}.gd summary:after{content:"+";font:700 22px Fredoka;transition:transform .2s}.gd[open] summary:after{transform:rotate(45deg)}
  .gdb{padding:0 14px 14px;font-size:14.5px}.gdb h4{font:700 15px Fredoka;margin:12px 0 6px}.gdb p{margin:8px 0}.gstd{background:#FAF6EE;border-radius:12px;padding:8px 12px;margin:6px 0}.gstd b{font:700 13.5px Fredoka}.gstd ul{margin:4px 0;padding-left:18px}.gstd li{margin:2px 0}
  .gtest{display:grid;gap:6px;margin:8px 0}.gtest div{background:#FAF6EE;border-radius:12px;padding:8px 12px}.gtest b{font:700 15px Fredoka;margin-right:6px}.gtest small{font-size:13px}
  .glinks{display:flex;flex-wrap:wrap;gap:6px}.glinks a{border:1.5px solid var(--ink);border-radius:99px;padding:4px 11px;font-size:13px;font-weight:600;color:inherit;text-decoration:none}.gnow{background:#FFF4D6;border-radius:8px}.gtcap{margin-top:8px;border:1.5px solid var(--ink);background:#fff;border-radius:99px;padding:5px 12px;font:600 13px inherit;font-family:inherit}
  
  .tabs{padding-left:max(4px,env(safe-area-inset-left))!important;padding-right:max(4px,env(safe-area-inset-right))!important}.tabs button{min-width:0;font-size:clamp(10.5px,3vw,12.5px)!important;white-space:nowrap;letter-spacing:-.01em}.tabs button svg{flex:none}
  .pps{display:flex;gap:6px;overflow-x:auto;padding:2px 0 4px;scrollbar-width:none}.pps button{flex:none;border:2px solid var(--ink);border-radius:99px;background:#fff;padding:7px 13px;font:700 14px Fredoka}.pps button.on{background:var(--ink);color:#fff}
  .ppimg{display:block;width:100%;border:2px solid var(--line);border-radius:12px;background:#fff;padding:0;overflow:hidden;margin:0 0 10px;cursor:zoom-in;min-height:120px}.ppimg img{display:block;width:100%}
  @media(max-width:520px){.pfrow{grid-template-columns:1fr 1fr}.pfrow label:first-child{grid-column:span 2}}`;
  document.head.appendChild(st2);
  draw();
})();
