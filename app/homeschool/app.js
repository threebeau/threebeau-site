/* heaps Homeschool: the family's real school year. Works for any number of kids and any school days.
   Kids:      h.kids {id, name, pid, c, grade}            Setup: h.setup {start, weeks, days[], state, needDays, needHours}
   Subjects:  h.subj {id, who, name, ic, book, unit, from, to, per, days[], time, min, credit}: the family's own books, paced by what's done
   Days off:  h.off {id: <date>, why}      Check-offs: h.done {id, v, at, u}      Also h.life, h.wonder, h.sup, h.port, h.pos, h.wlog
   A written plan (Level Up) lives in h.plan: 'meta' {weeks, days, kids}, 'w<n>' {days:{Mon:{k:{<kidId>:[items]}, tb}}, info}, 't<n>' themes.
   Plans in the first shape (days.Mon.her / .kid) keep working. */
(async function () {
  const H = window.Heaps, U = window.HUI; if (!H) return;
  const ALLD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], DN = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
  await H.start({});
  document.title = 'heaps Homeschool';
  document.getElementById('hst').onclick = () => U.settingsSheet('homeschool');
  document.getElementById('hsync').onclick = () => U.toast({ synced: 'Saved and synced to everyone in your house', saving: 'Saving your changes…', offline: 'Offline. Changes are saved on this phone and sync when you are back online', local: 'Not connected to your family yet. Saved on this phone only.' }[H.status] || 'Saved');
  if (H.demo) window.HSDemo(H);
  if (U.needCode()) return U.lockScreen({ name: 'Homeschool', a: '#D9553A', b: '#2E8C7A', ink: '#2B2640', bg: '#FFF6E5' }, { fresh: true });
  if (H.status === 'wrongcode') { document.getElementById('main').innerHTML = '<div class="card"><h3>That code didn’t match</h3><p>Check the link and try again, or enter your code.</p><button class="hsb" id="cf">Enter code</button></div>'; document.getElementById('cf').onclick = () => U.codeSheet(); return; }
  document.body.classList.add('fam');
  const P = id => H.get('h.plan', id);
  const PAL = ['#EE7458', '#2E8C7A', '#E3B53C', '#8FB3E8', '#E8957F', '#7BC6A4', '#F28C38', '#234A36', '#F2C94C', '#4A6FA5'];
  const KC = ['#8FB3E8', '#EE7458', '#7BC6A4', '#E3B53C', '#B79BE0', '#F28C38', '#4FA3A5', '#E58BB0'];
  const ppl = H.list('fam.people'); const nm = id => (ppl.find(p => p.id === id) || {}).name || '';
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmt = (d, o) => d.toLocaleDateString('en-US', o);
  const monday = d => add(d, -((d.getDay() + 6) % 7));
  const SET = H.setting('h.setup'), pm = P('meta'), mk = (pm || {}).kids || {};
  // kids: the ones in the plan, plus any added in the app
  const KID = (Array.isArray(mk) ? mk.map((k, i) => ({ id: k.id, pid: k.pid, n: nm(k.pid) || k.name, c: k.c || KC[i % 8], grade: k.grade })) : ['her', 'kid', 'two'].filter(k => mk[k]).map((k, i) => ({ id: k, pid: mk[k], c: KC[i], n: nm(mk[k]) || ['Oldest', 'Middle', 'Youngest'][i] }))).map(k => { const e = H.get('h.kids', k.id); return e ? Object.assign(k, { n: nm(e.pid || k.pid) || e.name || k.n, c: e.c || k.c, grade: e.grade != null && e.grade !== '' ? e.grade : k.grade }) : k; }).filter(k => !(H.col('h.kids')[k.id] || {})._del);
  H.list('h.kids').forEach(k => { if (!KID.some(x => x.id === k.id)) KID.push({ id: k.id, pid: k.pid, n: nm(k.pid) || k.name, c: k.c || KC[KID.length % 8], grade: k.grade }); });
  const DAYS = ALLD.filter(d => ((SET.days && SET.days.length ? SET.days : pm && pm.days) || ['Mon', 'Tue', 'Wed', 'Thu']).includes(d)), ND = DAYS.length, D0 = DAYS[0], DZ = DAYS[ND - 1];
  const made = !pm; // no written plan: the family runs its own books
  const meta = pm ? Object.assign({}, pm) : { weeks: [], breaks: [] };
  if (made) { let w = monday(SET.start ? parse(SET.start) : new Date()); const br = SET.breaks || []; for (let g = 0; meta.weeks.length < (+SET.weeks || 36) && g < 120; g++, w = add(w, 7)) if (!br.includes(iso(w))) meta.weeks.push(iso(w)); }
  const restart = () => { H.saveLocal(); setTimeout(() => { if (H.demo) return draw(); location.reload(); }, 250); };
  const EMPTY = !KID.length; if (EMPTY) KID.push({ id: '_', n: ' ', c: KC[0] });

  // the family's state and each kid's grade come from the plan (meta.state, meta.grades) or the family's info, never assumed
  const STATES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
  const ST = String(SET.state || meta.state || (H.setting('fam.info') || {}).state || '').toUpperCase(), STN = STATES[ST] || 'Your state';
  function gradeOf(k) { if (k.grade != null && k.grade !== '') return k.grade === 'K' ? 0 : +k.grade; const G = meta.grades || {}; if (G[k.id] != null) return G[k.id] === 'K' ? 0 : +G[k.id]; const p = ppl.find(x => x.id === k.pid); if (!p || !p.bday) return null; const sy = parse(meta.weeks[0]).getFullYear(), b = parse(p.bday); const age = sy - b.getFullYear() - ((b.getMonth() > 8 || (b.getMonth() === 8 && b.getDate() > 1)) ? 1 : 0); const g = age - 5; return g >= 0 && g <= 12 ? g : null; }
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
  const dateOf = (n, d) => add(parse(meta.weeks[n - 1]), ALLD.indexOf(d));
  // the school day for a date: same week (Mon..Thu), else the next school day
  function find(date) {
    const t = iso(date);
    for (let n = 1; n <= meta.weeks.length; n++) for (const d of dIn(n)) if (iso(dateOf(n, d)) === t) return { n, d, exact: true };
    for (let n = 1; n <= meta.weeks.length; n++) for (const d of dIn(n)) if (dateOf(n, d) > date) return { n, d, exact: false };
    return { n: meta.weeks.length, d: last(meta.weeks.length), exact: false, over: true };
  }
  const W = n => P('w' + n) || { days: {}, info: {} };
  // A written plan can leave a day out of a week (a holiday, a trip, a four-day stretch). That day is skipped, not counted as missed.
  let hasM = {};
  const has = (n, d) => { const k = n + d; if (k in hasM) return hasM[k]; const D = W(n).days || {}; return hasM[k] = !Object.keys(D).length || d in D || H.list('h.subj').some(x => !x.stop && (x.days && x.days.length ? x.days : DAYS).includes(d)); };
  // a week can hold a one-off day outside the usual ones (a Saturday, say) when its plan has lessons on it
  const dIn = n => { const D = W(n).days || {}, a = ALLD.filter(d => DAYS.includes(d) ? has(n, d) : d in D); return a.length ? a : DAYS; }, first = n => dIn(n)[0], last = n => dIn(n).at(-1);
  const TH = t => P('t' + t) || {};
  const col = t => PAL[(t - 1) % PAL.length];
  const light = c => { const v = parseInt(c.slice(1), 16); return (0.299 * (v >> 16) + 0.587 * (v >> 8 & 255) + 0.114 * (v & 255)) > 160; };
  const key = (n, d, k, who) => n + d + '_' + who + '_' + k;
  const isOff = (n, d) => { const r = H.get('h.off', iso(dateOf(n, d))); return !!r; };
  // Weekly pages in heaps Music (m.book) are the music lesson here too: same pieces, same days, and practice checked off there counts here.
  const isMk = k => k === 'music' || k === 'k-music';
  const mPlayer = who => { const k = KID.find(z => z.id === who), pl = k && k.pid && H.list('m.players').find(p => p.pid === k.pid); if (pl) return pl.id; const mk = (H.get('m.plan', 'main') || {}).kids || {}; return k && k.pid ? Object.keys(mk).find(x => mk[x] === k.pid) : ''; };
  const mBook = (n, who) => { const p = mPlayer(who); return p ? H.get('m.book', p + '_' + meta.weeks[n - 1]) : null; };
  const mDone = (n, d, who) => { const k = KID.find(z => z.id === who), t = iso(dateOf(n, d)); return !!(k && k.pid && mBook(n, who) && H.list('m.done').some(r => r.v && r.pid === k.pid && r.date === t && /_day$/.test(r.id))); };
  function withMusic(rows, n, d, who) {
    const W0 = mBook(n, who); if (!W0) return rows; const L = W0.days[d], i = rows.findIndex(x => isMk(x.k) && !x.own); if (!L) return i < 0 ? rows : rows.filter((x, j) => j !== i);
    const t = {}; L.forEach(x => { t[x.i] = (t[x.i] || 0) + x.m; }); const it = Object.assign({ k: 'music' }, rows[i] || {}, { l: 'Music · ' + L.reduce((a, x) => a + x.m, 0) + ' min', d: 'Week ' + W0.n + ': ' + W0.t + '. ' + Object.entries(t).map(([k, m]) => (k === 'Both' ? 'Together' : k) + ' ' + m).join(', ') + '.', go: 1 });
    return i < 0 ? rows.concat(it) : rows.map((x, j) => j === i ? it : x);
  }
  const isDone = (n, d, k, who) => { const r = H.get('h.done', key(n, d, k, who)); return !!(r && r.v) || (isMk(k) && mDone(n, d, who)); };
  // The family's dinner prep time (set once in Kitchen settings) wins over the time written in a plan.
  const dinAt = () => { const v = String((H.setting('fam.info') || {}).dinnerPrep || ''); const m = /^(\d{1,2}):(\d\d)$/.exec(v); return m ? ((+m[1] % 12) || 12) + ':' + m[2] : ''; };
  const dinFix = L => { const t = dinAt(); return t ? L.map(x => x && x.k === 'dinner' && x.t ? Object.assign({}, x, { t }) : x) : L; };
  const baseFor = (n, d, who) => { const day = (W(n).days || {})[d] || {}; return dinFix(blend(withMusic(day.k ? day.k[who] || [] : legacyFor(day, who), n, d, who), subjFor(n, d, who))); };
  const tmin = t => { const m = /^(\d+):(\d\d)/.exec(t || ''); if (!m) return 1e4; const h = +m[1]; return (h < 7 ? h + 12 : h) * 60 + +m[2]; };
  const blend = (a, b) => b.length ? a.concat(b).map((x, i) => [x, i]).sort((p, q) => tmin(p[0].t) - tmin(q[0].t) || p[1] - q[1]).map(p => p[0]) : a;
  const legacyFor = (day, who) => { if (!['her', 'kid', 'two'].includes(who)) return []; if (who === 'her') return day.her || []; const kid = day.kid || []; return who === 'two' ? kid.filter(x => x.two) : kid.filter(x => !x.two); };
  // family edits to the week (h.mov 'w<n>': {who: {k: {Mon:1, Tue:0}}}): 0 removes an activity from a day, 1 adds it
  // ---------- the family's own books ----------
  // A subject's next lesson is simply the first one not done yet, so a missed day never leaves anyone "behind".
  const subs = who => H.list('h.subj').filter(x => x.who === who && !x.stop);
  const sdone = x => { const end = '_' + x.who + '_s-' + x.id; return H.list('h.done').filter(r => r.v && r.id.endsWith(end)).length; };
  const sdays = x => (x.days && x.days.length ? x.days : DAYS);
  function subjNum(x, n, d) { // which lesson falls on this day
    if (!x.unit || x.unit === 'none') return null; const id = key(n, d, 's-' + x.id, x.who), r = H.get('h.done', id); if (r && r.v && r.u != null) return r.u;
    let c = sdone(x), t = dateOf(n, d); if (t > now) { let q = { n: cur.n, d: cur.d }; for (let g = 0; g < 400; g++) { if (dateOf(q.n, q.d) >= t) break; if (sdays(x).includes(q.d) && !isOff(q.n, q.d) && !isDone(q.n, q.d, 's-' + x.id, x.who)) c++; const z = step(q.n, q.d, 1); if (z.n === q.n && z.d === q.d) break; q = z; } }
    return (+x.from || 1) + c * (+x.per || 1); }
  const over = (x, u) => u != null && x.to && u > +x.to;
  function finish(x) { if (!x.to || !x.unit || x.unit === 'none') return null; let left = Math.ceil((+x.to - ((+x.from || 1) + sdone(x) * (+x.per || 1)) + 1) / (+x.per || 1)); if (left <= 0) return 'done'; let q = { n: cur.n, d: cur.d }; for (let g = 0; g < 700; g++) { if (sdays(x).includes(q.d) && !isOff(q.n, q.d) && dateOf(q.n, q.d) >= now && !isDone(q.n, q.d, 's-' + x.id, x.who)) { if (--left <= 0) return dateOf(q.n, q.d); } const z = step(q.n, q.d, 1); if (z.n === q.n && z.d === q.d) return 'late'; q = z; } return 'late'; }
  const subjFor = (n, d, who) => subs(who).filter(x => sdays(x).includes(d)).map(x => { const u = subjNum(x, n, d); if (over(x, u)) return null; const e = u != null ? Math.min(u + (+x.per || 1) - 1, +x.to || 1e9) : 0; return { k: 's-' + x.id, own: x, u, l: x.name + (u != null ? ' · ' + x.unit + (e > u ? 's ' + u + ' to ' + e : ' ' + u) : ''), d: [x.book, x.note].filter(Boolean).join(' · '), t: x.time ? clock(x.time) + (x.min ? ' · ' + x.min + ' min' : '') : x.min ? x.min + ' min' : '', min: +x.min || 0, ic: x.ic, sort: x.time || 'z' }; }).filter(Boolean).sort((a, b) => a.sort.localeCompare(b.sort));
  const clock = t => { const [h, m] = t.split(':').map(Number); return ((h + 11) % 12 + 1) + ':' + String(m).padStart(2, '0'); };
  // lessons from a written plan that landed on a day off, waiting on the next school day
  function catchUp(n, d, who) { const out = []; let q = { n, d }; for (let g = 0; g < 10; g++) { const z = step(q.n, q.d, -1); if (z.n === q.n && z.d === q.d) break; q = z; if (!isOff(q.n, q.d)) break; itemsFor(q.n, q.d, who, 1).filter(x => !x.nock && !x.own).forEach(x => out.push({ x, n: q.n, d: q.d })); } return out; }
  const OV = (n, who) => ((H.get('h.mov', 'w' + n) || {})[who]) || {};
  const srcItem = (n, who, k) => { for (const d of dIn(n)) { const x = baseFor(n, d, who).find(y => y.k === k); if (x) return x; } return null; };
  const itemsFor = (n, d, who, raw) => { if (!raw && isOff(n, d)) return []; const ov = OV(n, who), out = baseFor(n, d, who).filter(x => !(ov[x.k] && ov[x.k][d] === 0)); Object.keys(ov).forEach(k => { if (ov[k][d] === 1 && !out.some(x => x.k === k)) { const x = srcItem(n, who, k); if (x) { const c = Object.assign({}, x); delete c.t; out.push(c); } } }); return out; };
  function setDay(n, who, k, d, on) { const R = H.get('h.mov', 'w' + n) || { id: 'w' + n }; const o = JSON.parse(JSON.stringify(R)); o.id = 'w' + n; o[who] = o[who] || {}; o[who][k] = o[who][k] || {}; const inBase = baseFor(n, d, who).some(x => x.k === k); if (on === inBase) delete o[who][k][d]; else o[who][k][d] = on ? 1 : 0; if (!Object.keys(o[who][k]).length) delete o[who][k]; H.put('h.mov', o); }
  let wEdit = false;
  const ratio = (n, d) => { let a = 0, b = 0; KID.forEach(({ id: w }) => itemsFor(n, d, w).forEach(x => { if (x.nock) return; b++; if (isDone(n, d, x.k, w)) a++; })); return b ? a / b : 0; };
  // minutes of school on a day: the family's own subjects, plus life learning
  const setDone = (n, d, k, who, on) => { const it = itemsFor(n, d, who, 1).find(x => x.k === k); H.put('h.done', Object.assign({ id: key(n, d, k, who), v: on, at: Date.now() }, on && it && it.own ? { u: it.u, m: it.min } : {})); };
  // practice from heaps Music, matched by person. When there is any, a plain "music" check-off here isn't counted twice.
  const music = who => { const k = KID.find(z => z.id === who); if (!k || !k.pid) return 0; const a = meta.weeks[0], z = iso(now), f = r => r.pid === k.pid && r.date >= a && r.date <= z; return H.list('m.done').filter(r => r.v && r.m && f(r)).reduce((t, r) => t + +r.m, 0) + H.list('m.log').filter(f).reduce((t, r) => t + (+r.min || 0), 0); };
  const isMusic = r => /_(k-)?music$/.test(r.id) || (/_s-/.test(r.id) && (H.get('h.subj', r.id.split('_s-')[1]) || {}).ic === 'music');
  const mins = who => music(who) + H.list('h.done').filter(r => r.v && (!who || r.id.includes('_' + who + '_')) && !(music(who) && isMusic(r))).reduce((t, r) => t + (+r.m || (/_s-/.test(r.id) ? 0 : 30)), 0) + H.list('h.life').filter(l => !who || (l.who || []).includes(who)).reduce((t, l) => t + (+l.min || 0), 0);
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const cur = find(now);
  const fs = { tab: 'today', kid: KID[0].id, n: cur.n, d: cur.d };
  try { Object.assign(fs, JSON.parse(sessionStorage.getItem('hhsf') || '{}')); } catch (e) { }
  if (!KID.some(k => k.id === fs.kid)) fs.kid = KID[0].id;
  const fsave = () => { try { sessionStorage.setItem('hhsf', JSON.stringify({ tab: fs.tab, kid: fs.kid, all: !!fs.all })); } catch (e) { } };
  const I = k => icon(!k ? 'book' : IC[k] ? k : (k && k.startsWith('k-') ? 'k-read' : 'theme'));
  const info = H.setting('fam.info');
  const hd = document.querySelector('.hd b'); if (hd) hd.textContent = info.name || 'Our school';

  function dayNav() {
    const at = k => { const q = step(fs.n, fs.d, k); return q.n === fs.n && q.d === fs.d; };
    return `<div class="fnav"><button data-fd="-1" ${at(-1) ? 'disabled' : ''} aria-label="Previous school day">‹</button><button data-fd="0">Today</button><button data-fd="1" ${at(1) ? 'disabled' : ''} aria-label="Next school day">›</button></div>`;
  }
  function hero(n, d) {
    const w = W(n), t = (w.info || {}).theme; if (!t) return ''; const T = TH(t), day = (w.days || {})[d] || {}, tb = day.tb || {}, s = tb.s;
    let h = `<div class="hero${light(col(t)) ? ' lt' : ''}" style="--c:${col(t)}"><div class="hsc"><img src="img/t${t}.webp" alt=""></div><div class="hpn"><h3>${E(T.name || '')}</h3><div>Theme ${t} · week ${(w.info || {}).tw || ''} of this theme${T.final ? ' · final: ' + E(T.final) : ''}</div></div></div><div class="card fth" style="--c:${col(t)}">${T.big ? `<p class="fbig">${E(T.big)}</p>` : ''}`;
    if (s) h += `<details><summary>Today’s theme lesson: ${E(s.title)}</summary>${s.make ? `<p><b>Makes:</b> ${E(s.make)}</p>` : ''}${s.reading ? `<p><b>Read:</b> ${E(s.reading)}</p>` : ''}${s.supplies ? `<p><b>Supplies:</b> ${E(s.supplies)}</p>` : ''}${(s.steps || []).length ? `<ol>${s.steps.map(x => `<li>${E(x)}</li>`).join('')}</ol>` : ''}</details>`;
    const j = ((w.info || {}).joke || {})[d]; if (j) h += `<details><summary>Joke of the day</summary><p>${E(j[0])}</p><p><b>${E(j[1])}</b></p></details>`;
    return h + '</div>';
  }
  // ---------- how-tos and printable pages on a lesson ----------
  // how: [[title, text]] with simple marks: "- item", "1. step", **bold**, [label](https://link). Kid view leaves them out: they hold answers.
  const inl = t => E(t).replace(/\*\*(.+?)\*\*/g, '<b class="hb">$1</b>').replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  function lines(t) { let h = '', o = ''; const end = x => { if (o && o !== x) { h += `</${o}>`; o = ''; } }; String(t || '').split('\n').forEach(l => { const m = /^(-|\d+\.) (.*)$/.exec(l); if (m) { const k = m[1] === '-' ? 'ul' : 'ol'; end(k); if (!o) { h += `<${k}>`; o = k; } h += `<li>${inl(m[2])}</li>`; } else if (l.trim()) { end(''); h += `<p>${inl(l)}</p>`; } }); end(''); return h; }
  const howOpen = new Set();
  const howRow = (n, d, who, r) => klock() ? '' : (r.how || []).map(([t, x], i) => { const id = [n, d, who, r.k, i].join('|'); return `<details class="how" data-how="${E(id)}"${howOpen.has(id) ? ' open' : ''}><summary>${E(t)}</summary><div>${lines(x)}</div></details>`; }).join('');
  // pages: [{id, t, who, on: [[day, item]]}] on a week. The page itself is saved like a photo, under its id. A changed page gets a new id.
  const PH = {};
  const pgImg = p => `<img ${PH[p.id] ? `src="${PH[p.id]}"` : `data-ph="${E(p.id)}"`} alt="">`;
  const pgBtn = (n, p) => `<button class="pgt" data-pgo="${n}|${E(p.id)}" aria-label="Open page: ${E(p.t)}">${pgImg(p)}<span>${E(p.t)}</span></button>`;
  const pgRow = (n, d, who, r) => { const L = (W(n).pages || []).filter(p => p.who === who && (p.on || []).some(o => o[0] === d && o[1] === r.k)); return L.length ? `<div class="pgs">${L.map(p => pgBtn(n, p)).join('')}</div>` : ''; };
  let pgAll = false;
  function pgWeek(n) { const A = W(n).pages || []; if (!A.length) return ''; const mine = A.filter(p => pgAll || p.who === fs.kid); return `<div class="card"><h3>Week ${n} pages</h3><p class="note">Tap a page to see it big.</p><div class="pgs grid">${mine.map(p => pgBtn(n, p)).join('')}</div><div class="pfbtns"><button class="go" data-pgp="${n}">See + print all ${A.length}</button>${KID.length > 1 ? `<button data-pga="1">${pgAll ? 'Just ' + E((KID.find(k => k.id === fs.kid) || {}).n) : 'Show everyone’s'}</button>` : ''}</div></div>`; }
  function pgView(n, id) {
    const A = W(n).pages || []; let i = Math.max(0, A.findIndex(p => p.id === id)), x0 = null;
    const o = document.createElement('div'); o.className = 'pfov pgv'; o.setAttribute('role', 'dialog');
    const show = () => { const p = A[i], K = KID.find(k => k.id === p.who); o.classList.remove('big'); o.innerHTML = `<div class="pfovt"><b>${E(p.t)}</b><span>${K ? E(K.n) + ' · ' : ''}${i + 1} of ${A.length}</span><button data-x="1" aria-label="Close">✕</button></div><div class="pgi"><p class="pgw">Getting this page…</p></div><div class="pgn"><button data-s="-1" ${i ? '' : 'disabled'}>‹ Back</button><button data-z="1">Zoom</button><button data-s="1" ${i < A.length - 1 ? '' : 'disabled'}>Next ›</button></div>`; const at = i; H.getPhoto(p.id).then(u => { if (at !== i) return; const b = o.querySelector('.pgi'); if (u) { PH[p.id] = u; b.innerHTML = `<img src="${u}" alt="${E(p.t)}">`; } else b.innerHTML = '<p class="pgw">This page needs signal the first time you open it. Try again in a bit.</p>'; }); };
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { if (e.target.tagName === 'IMG') o.classList.toggle('big'); return; } if (b.dataset.x) o.remove(); else if (b.dataset.z) o.classList.toggle('big'); else { i = Math.max(0, Math.min(A.length - 1, i + +b.dataset.s)); show(); } });
    o.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
    o.addEventListener('touchend', e => { if (!x0 || o.classList.contains('big')) return; const t = e.changedTouches[0], dx = t.clientX - x0[0], dy = t.clientY - x0[1]; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) { const j = i + (dx < 0 ? 1 : -1); if (A[j]) { i = j; show(); } } }, { passive: true });
    document.body.appendChild(o); show();
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-pgo],[data-pga],[data-pgp]');
    if (t) { e.stopImmediatePropagation(); if (t.dataset.pgo) { const [n, id] = t.dataset.pgo.split('|'); pgView(+n, id); } else if (t.dataset.pga) { pgAll = !pgAll; draw(); } else window.HSPrint.week(pctx(), +t.dataset.pgp); return; }
    if (e.target.closest('details.how')) e.stopImmediatePropagation(); // opening a how-to never checks off the lesson
  }, true);
  document.addEventListener('toggle', e => { const id = e.target.dataset && e.target.dataset.how; if (id) e.target.open ? howOpen.add(id) : howOpen.delete(id); }, true);
  function kidRows(n, d, who) {
    const K = KID.find(k => k.id === who), rows = itemsFor(n, d, who), cu = isOff(n, d) ? [] : catchUp(n, d, who), ck = rows.filter(x => !x.nock), dn = ck.filter(x => isDone(n, d, x.k, who)).length;
    let h = `<div class="card kplan" style="--k:${K.c}"><div class="who"><h3>${E(K.n)}’s day</h3><small>${dn} of ${ck.length} done</small></div><div class="bar"><i style="width:${ck.length ? Math.round(dn / ck.length * 100) : 0}%"></i></div>`;
    if (isOff(n, d)) { const o = H.get('h.off', iso(dateOf(n, d))); return `<div class="card hoff"><h3>${E(o.why || 'Day off')}</h3><p>No school today. Lessons pick up right where they left off next time.</p><button class="hsb alt" data-x="off">Have school after all</button></div>`; }
    if (!rows.length) h += subs(who).length || !made ? '<p class="note">Nothing planned for this day.</p>' : `<p>Add ${E(K.n)}’s subjects and books once, and every day fills itself in.</p><button class="hsb" data-x="subj">+ Add a subject</button>`;
    if (cu.length) h += `<div class="cu"><b>Catch up, if you want to</b>${cu.map(({ x, n: a, d: b }) => { const on = isDone(a, b, x.k, who); return `<button class="${on ? 'on' : ''}" data-cu="${a}|${b}|${E(x.k)}">${on ? '✓ ' : ''}${E(x.l)}</button>`; }).join('')}</div>`;
    rows.forEach(r => { const on = !r.nock && isDone(n, d, r.k, who); h += `<div class="row${r.nock ? ' nock' : ''}" ${r.nock ? '' : `data-fck="${E(r.k)}"`}><span class="ri" style="--k:${K.c}">${I(r.ic || r.k)}</span><div class="tx">${r.t ? `<span class="tm">${E(r.t)}</span>` : ''}<b>${E(r.l)}</b>${r.d ? `<p>${E(r.d)}</p>` : ''}${pgRow(n, d, who, r)}${howRow(n, d, who, r)}${r.go ? `<button class="mgo2" data-href="../music/${location.search}">Open heaps Music</button>` : ''}</div>${r.nock ? '' : `<span class="ck${on ? ' on' : ''}" role="checkbox" aria-checked="${on}"></span>`}</div>`; });
    return h + '</div>';
  }
  // ---------- everyone's week on one page (the All pill) ----------
  const allOn = () => !!fs.all && KID.length > 1;
  const kidPills = () => `<div class="kids kn${KID.length > 1 ? ' ka' : ''}">${KID.map(k => `<button data-kid="${k.id}" class="${!allOn() && k.id === fs.kid ? 'on' : ''}" style="--k:${k.c}"><span class="av">${E(k.n[0])}</span><span class="kl">${E(k.n)}</span></button>`).join('')}${KID.length > 1 ? `<button data-kid="*" class="kall${allOn() ? ' on' : ''}" style="--k:var(--ink)">All</button>` : ''}</div>`;
  function allDay(n, d) {
    const dt = dateOf(n, d), head = `<button class="alh" data-ago="${n}|${d}|"><b>${fmt(dt, { weekday: 'long' })}</b><small>${fmt(dt, { month: 'short', day: 'numeric' })}${iso(dt) === iso(now) ? ' · today' : ''}</small></button>`;
    if (isOff(n, d)) return `<div class="card alc">${head}<p class="note">${E((H.get('h.off', iso(dt)) || {}).why || 'Day off')}</p></div>`;
    const at = new Map(), put = (t, id, x) => { const m = tmin(t), k = m < 1e4 ? m : m + (t || ''); if (!at.has(k)) at.set(k, { m, t: m < 1e4 ? /^\d+:\d\d/.exec(t)[0] : (t && !/^\d+ min/.test(t) ? t : 'Any time'), by: {} }); const R = at.get(k); (R.by[id] = R.by[id] || []).push(x); };
    KID.forEach(({ id }) => itemsFor(n, d, id).forEach(x => put(x.t, id, x)));
    const rows = [...at.values()].map((x, i) => [x, i]).sort((a, b) => a[0].m - b[0].m || a[1] - b[1]).map(x => x[0]);
    const say = x => { const [a, ...b] = String(x.l).split(' · '); const m = b.filter(y => !/^\d+ (min|hours?)$/.test(y)).join(' · '); return `<b>${E(a)}</b>${m ? `<i>${E(m)}</i>` : ''}`; };
    const cell = (id, L) => L.map(x => `<button class="alx${!x.nock && isDone(n, d, x.k, id) ? ' dn' : ''}" data-ago="${n}|${d}|${id}">${say(x)}</button>`).join('');
    // one line across when it's the whole family
    const fam = R => { const L = Object.entries(R.by).flatMap(([id, a]) => a.map(x => [id, x])); return L.length && L.every(([, x]) => x.l === L[0][1].l) && (L.length === KID.length || /\beveryone\b/i.test(L[0][1].l) || /^(everyone|the whole family)\b/i.test(L[0][1].d || '')) ? L[0] : null; };
    return `<div class="card alc">${head}${rows.length ? `<div class="alw"><table class="alt" style="min-width:${54 + KID.length * 82}px"><tr><th></th>${KID.map(k => `<th style="--k:${k.c}">${E(k.n)}</th>`).join('')}</tr>${rows.map(R => { const f = fam(R); return `<tr><td class="alm">${E(R.t)}</td>${f ? `<td class="alf" colspan="${KID.length}">${cell(f[0], [f[1]])}</td>` : KID.map(k => `<td style="--k:${k.c}"${R.by[k.id] ? ' class="has"' : ''}>${cell(k.id, R.by[k.id] || [])}</td>`).join('')}</tr>`; }).join('')}</table></div>` : '<p class="note">Nothing planned for this day.</p>'}</div>`;
  }
  function vAll() {
    const n = fs.n, DW = dIn(n);
    return `<div class="day"><div><h2>Everyone’s week</h2><small>Week ${n} of ${meta.weeks.length} · ${fmt(dateOf(n, DW[0]), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(n, DW.at(-1)), { month: 'short', day: 'numeric' })}</small></div><div class="fnav"><button data-fw="-1" ${n <= 1 ? 'disabled' : ''} aria-label="Previous week">‹</button><button data-fw="1" ${n >= meta.weeks.length ? 'disabled' : ''} aria-label="Next week">›</button></div></div>${kidPills()}${DW.map(d => allDay(n, d)).join('')}`;
  }
  // school days skipped between two days of the plan (a break, a day off): the arrows stop here and say so, they never just jump
  const YDAYS = () => ALLD.filter(d => DAYS.includes(d) || meta.weeks.some((_, i) => dIn(i + 1).includes(d)));
  function gapOf(a, b) { const x = dateOf(a.n, a.d), y = dateOf(b.n, b.d); let k = 0; for (let t = add(x, 1); t < y; t = add(t, 1)) if (DAYS.includes(ALLD[(t.getDay() + 6) % 7])) k++; return k ? { prev: a, next: b, k, from: add(x, 1), to: add(y, -1) } : null; }
  function vGap(G) {
    const L = { weekday: 'long', month: 'short', day: 'numeric' }, one = iso(G.from) === iso(G.to), rg = one ? fmt(G.from, L) : fmt(G.from, L) + ' to ' + fmt(G.to, L), a = dateOf(G.prev.n, G.prev.d), b = dateOf(G.next.n, G.next.d);
    return `<div class="day"><div><h2>${G.k >= 5 ? 'School break' : 'No school'}</h2><small>${[G.from, G.to].slice(0, one ? 1 : 2).map(x => fmt(x, { month: 'short', day: 'numeric' })).join(' to ')}</small></div>${dayNav()}</div><div class="card hoff"><h3>No school ${rg}</h3><p>${b > now ? 'School starts back' : 'School started back'} <b>${fmt(b, { weekday: 'long', month: 'long', day: 'numeric' })}</b>, week ${G.next.n}. The last school day before this was ${fmt(a, { weekday: 'long', month: 'long', day: 'numeric' })}.</p><button class="hsb" data-fd="1">Go to ${fmt(b, L)}</button></div>`;
  }
  function vToday() {
    if (allOn()) return vAll();
    if (fs.gap) return vGap(fs.gap);
    const n = fs.n, d = fs.d, dt = dateOf(n, d);
    let h = `<div class="day"><div><h2>${fmt(dt, { weekday: 'long', month: 'short', day: 'numeric' })}</h2><small>Week ${n} of ${meta.weeks.length}${iso(dt) !== iso(now) && fs.n === cur.n && fs.d === cur.d && !cur.exact ? ' · next school day' : ''}</small></div>${dayNav()}</div>`;
    h += hero(n, d);
    h += kidPills();
    h += kidRows(n, d, fs.kid);
    return h + todayMore(n, d);
  }
  function vWeek() {
    if (allOn()) return vAll();
    const n = fs.n, who = fs.kid, K = KID.find(k => k.id === who), DW = dIn(n);
    const ks = []; const lab = {}; DW.forEach(d => (wEdit ? baseFor : itemsFor)(n, d, who).concat(itemsFor(n, d, who)).forEach(x => { if (x.nock) return; if (!ks.includes(x.k)) { ks.push(x.k); lab[x.k] = x.l.split(' · ')[0]; } }));
    const moved = Object.keys(OV(n, who)).length;
    let h = `<div class="day"><div><h2>Week ${n}</h2><small>${fmt(dateOf(n, DW[0]), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(n, DW.at(-1)), { month: 'short', day: 'numeric' })}${made ? '' : ' · ' + E(TH((W(n).info || {}).theme).name || '')}</small></div><div class="fnav"><button data-fw="-1" ${n <= 1 ? 'disabled' : ''}>‹</button><button data-fw="1" ${n >= meta.weeks.length ? 'disabled' : ''}>›</button></div></div>`;
    h += kidPills();
    h += `<div class="wed${wEdit ? ' on' : ''}"><button data-wedit="1">${wEdit ? 'Done editing' : 'Edit days'}</button>${moved && !wEdit ? `<small>${E(K.n)}’s week has changes</small>` : ''}${wEdit && moved ? `<button class="wrs" data-wreset="1">Undo all changes</button>` : ''}</div>`;
    h += pgWeek(n);
    if (wEdit) h += `<p class="note" style="margin:0 2px 10px">Tap a day to add or remove that activity for ${E(K.n)}. To move something, tap its old day to take it off, then the new day to add it.</p>`;
    h += `<div class="card"><table class="fwk${wEdit ? ' ed' : ''}"><tr><th></th>${DW.map(d => `<th>${d}</th>`).join('')}</tr>${ks.map(k => `<tr><td><b>${E(lab[k])}</b></td>${DW.map(d => { const it = itemsFor(n, d, who).find(x => x.k === k); if (wEdit) return `<td><span class="wc${it ? ' in' : ''}" data-wcell="${d}|${E(k)}" style="--k:${K.c}">${it ? '✓' : '+'}</span></td>`; if (!it) return '<td></td>'; const on = isDone(n, d, k, who); return `<td><span class="ck${on ? ' on' : ''}" data-fwk="${d}|${E(k)}" style="--k:${K.c}"></span></td>`; }).join('')}</tr>`).join('')}</table></div>`;
    return h;
  }
  function vYear() {
    let done = 0, tot = 0; for (let n = 1; n <= meta.weeks.length; n++) dIn(n).forEach(d => { tot++; if (ratio(n, d) >= 1) done++; });
    let h = `<div class="day"><div><h2>Our school year</h2><small>${meta.weeks.length} weeks · ${fmt(parse(meta.weeks[0]), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(meta.weeks.length, last(meta.weeks.length)), { month: 'short', day: 'numeric', year: 'numeric' })}</small></div></div>`;
    h += reqCard(done) + `<div class="card"><div class="rib">${meta.weeks.map((_, i) => { const n = i + 1, t = (W(n).info || {}).theme; return `<div class="rw" title="Week ${n}">${YDAYS().map(d => { if (!dIn(n).includes(d)) return '<i class="rc" style="visibility:hidden"></i>'; const r = ratio(n, d); return `<button class="rc${isOff(n, d) ? ' off' : ''}${r >= 1 ? ' full' : r > 0 ? ' part' : ''}${n === cur.n && d === cur.d ? ' now' : ''}" style="--c:${col(t || 4)}" data-go="${n}|${d}" aria-label="Week ${n} ${d}"></button>`; }).join('')}</div>`; }).join('')}</div><small class="note">Each column is a week, each square a school day. Tap one to open it.</small></div>`;
    const ths = H.list('h.plan').filter(r => r.id[0] === 't' && r.num).sort((a, b) => a.num - b.num);
    if (ths.length) h += `<div class="sec">Themes</div>` + ths.map(T => { const wks = meta.weeks.map((_, i) => i + 1).filter(n => (W(n).info || {}).theme === T.num); return `<div class="card fth" style="--c:${col(T.num)}"><small>Theme ${T.num}${wks.length ? ' · weeks ' + wks[0] + (wks.length > 1 ? '–' + wks[wks.length - 1] : '') : ''}${wks.includes(cur.n) ? ' · now' : ''}</small><h3>${E(T.name)}</h3>${T.big ? `<p class="fbig">${E(T.big)}</p>` : ''}${T.final ? `<p><b>Final project:</b> ${E(T.final)}</p>` : ''}${T.trip && T.trip[0] ? `<p><b>Field trip:</b> ${E(T.trip.filter(Boolean).join(' · '))}</p>` : ''}</div>`; }).join('');
    return h;
  }
  function vPrep() {
    if (made) return supView(1);
    const t = (W(fs.n).info || {}).theme, T = TH(t);
    let h = `<div class="day"><div><h2>Prep</h2><small>Theme ${t}: ${E(T.name || '')}</small></div><div class="fnav"><button data-ft="-1" ${t <= 1 ? 'disabled' : ''}>‹</button><button data-ft="1">›</button></div></div>`;
    const ses = T.sessions || [];
    h += `<div class="card"><h3>Supplies by lesson</h3>${ses.filter(s => s.supplies).map(s => `<div class="li"><div class="tx"><small class="tm">Week ${s.w} · ${s.d}</small><b>${E(s.title)}</b><p>${E(s.supplies)}</p></div></div>`).join('') || '<p class="note">No supplies listed.</p>'}</div>`;
    h += `<div class="card"><h3>Reading</h3>${ses.filter(s => s.reading).map(s => `<div class="li"><div class="tx"><small class="tm">Week ${s.w} · ${s.d}</small><p>${E(s.reading)}</p></div></div>`).join('')}</div>`;
    if (T.final) h += `<div class="card"><h3>Final project: ${E(T.final)}</h3><p>${E(T.finalText || '')}</p>${T.flex ? `<p class="note">${E(T.flex)}</p>` : ''}</div>`;
    if (T.trip && T.trip[0]) h += `<div class="card"><h3>Field trip</h3><p><b>${E(T.trip[0])}</b></p><p>${E(T.trip.slice(1).filter(Boolean).join(' · '))}</p></div>`;
    return h + supView();
  }

  // ---------- Parent pages: answer keys by subject + theme briefs (h.pp) ----------
  const SUBJ = [['math', 'Math', 'Review sheets (Wed + Thu)'], ['concept', 'Math concept', 'Page 3 “Your Turn!”'], ['ela', 'ELA', 'Practice, Fix-Its, quick-write'], ['spelling', 'Spelling', 'Test sentences + Wed keys'], ['guides', 'Theme guides', 'Daily guide answers'], ['kcard', 'Kindergarten', 'Lesson card + math key']];
  let ppW = null, ppS = 'math';
  function ppImg(id, alt) { return `<button class="ppimg" data-ppv="${E(id)}"><img data-ph="${E(id)}" alt="${E(alt)}"></button>`; }
  function vKeys() {
    const n = ppW || cur.n, R = H.get('h.pp', 'w' + n) || {}, has = Object.keys(R.pages || {}).length || (R.guides || []).length;
    let h = `<div class="day"><div><h2>Parent pages</h2><small>Week ${n} · ${E(TH((W(n).info || {}).theme).name || '')}</small></div><div class="fnav"><button data-ftab="more">‹ Back</button><button data-ppw="-1" ${n <= 1 ? 'disabled' : ''}>‹</button><button data-ppw="1" ${n >= meta.weeks.length ? 'disabled' : ''}>›</button></div></div>`;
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
    ths.forEach(T => { const B = H.get('h.pp', 'brief' + T.num); if (!B) return; any++; h += `<details class="gd"${T.num === (W(cur.n).info || {}).theme ? ' open' : ''}><summary><span><b>Theme ${T.num}: ${E(T.name)}</b><small>${(B.pages || []).length} pages</small></span></summary><div class="gdb">${(B.pages || []).map((id, i) => ppImg(id, 'Theme ' + T.num + ' brief page ' + (i + 1))).join('')}</div></details>`; });
    if (!any) h += '<div class="card"><p>Briefs show up here as each theme’s print reminder goes out.</p></div>';
    return h;
  }
  function ppView(id) { const o = document.createElement('div'); o.className = 'pfov'; o.innerHTML = `<div class="pfovt"><span></span><button data-x="1" aria-label="Close">✕</button></div><div class="pfovi" style="overflow:auto;align-items:flex-start"><img alt="" style="max-height:none;background:#fff"></div>`; o.addEventListener('click', e => { if (e.target.closest('[data-x]')) o.remove(); }); document.body.appendChild(o); H.getPhoto(id).then(u => { if (u) o.querySelector('img').src = u; }); }

  // ---------- Work + service: jobs and volunteering, per kid (h.pos + h.wlog) ----------
  const SKILLS = ['Responsibility', 'Animal care', 'Customer service', 'Communication', 'Money handling', 'Time management', 'Teamwork', 'Leadership', 'Kindness', 'Problem solving'];
  const money = v => '$' + (+v || 0).toFixed(2).replace(/\.00$/, '');
  let wf = null;
  function vWork() {
    const K = KID.find(k => k.id === fs.kid) || KID[0], pos = H.list('h.pos').filter(p => (p.who || KID[0].id) === K.id), logs = H.list('h.wlog').filter(l => (l.who || KID[0].id) === K.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const sum = (kind, f) => logs.filter(l => (H.get('h.pos', l.pos) || {}).kind === kind).reduce((t, l) => t + (+l[f] || 0), 0);
    let h = `<div class="day"><div><h2>Work + service</h2><small>Jobs and volunteering, for portfolios and applications</small></div><div class="fnav"><button data-ftab="more">‹ Back</button></div></div>`;
    h += `<div class="kids kn">${KID.map(k => `<button data-kid="${k.id}" class="${k.id === K.id ? 'on' : ''}" style="--k:${k.c}"><span class="av">${E(k.n[0])}</span>${E(k.n)}</button>`).join('')}</div>`;
    h += `<div class="gst" style="margin:12px 0"><div><b>${sum('work', 'hours')}</b><small>hours worked</small></div><div><b>${money(sum('work', 'earned'))}</b><small>earned</small></div><div><b>${sum('volunteer', 'hours')}</b><small>volunteer hours</small></div></div>`;
    if (wf) {
      if (wf.t === 'pos') h += `<div class="card pff"><h3>${wf.kind === 'work' ? 'Add a job' : 'Add volunteering'}</h3><label>${wf.kind === 'work' ? 'Job' : 'Where'}<input id="wn" placeholder="${wf.kind === 'work' ? 'Dog walking' : 'Humane society'}"></label><label>${wf.kind === 'work' ? 'For' : 'Role'}<input id="wo"></label>${wf.kind === 'work' ? '<label>Usual pay per hour<input id="wr" type="number" step="0.5" inputmode="decimal"></label>' : ''}<div class="pfbtns"><button class="go" data-wk="savepos">Save</button><button data-wk="cancel">Cancel</button></div></div>`;
      else { const P = H.get('h.pos', wf.pos) || {}; h += `<div class="card pff"><h3>Log time · ${E(P.name || '')}</h3><div class="pfrow"><label>Date<input type="date" id="wd" value="${iso(now)}"></label><label>Hours<input id="wh" type="number" step="0.25" inputmode="decimal" value="1"></label>${P.kind === 'work' ? `<label>Earned<input id="we" type="number" step="0.5" inputmode="decimal" value="${P.rate || ''}"></label>` : ''}</div><label>Skills used</label><div class="pftodo">${SKILLS.map(sk => `<button data-wsk="${sk}" class="${(wf.skills || []).includes(sk) ? 'got' : ''}" style="--c:#7BC6A4">${sk}</button>`).join('')}</div><label>Note<textarea id="wnote" rows="2" placeholder="What happened, what they learned"></textarea></label><div class="pfbtns"><button class="go" data-wk="savelog">Save</button><button data-wk="cancel">Cancel</button></div></div>`; }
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
    const ths = H.list('h.plan').filter(r => r.id[0] === 't' && r.num).sort((a, b) => a.num - b.num), port = H.list('h.port'), ct = (W(cur.n).info || {}).theme;
    let h = `<div class="day"><div><h2>Field trips</h2><small>One for each theme</small></div><div class="fnav"><button data-ftab="more">‹ Back</button></div></div>`;
    h += ths.filter(T => T.trip && T.trip[0]).map(T => { const done = port.some(p => p.ref === 'trip:' + T.num); const wks = meta.weeks.map((_, i) => i + 1).filter(n => (W(n).info || {}).theme === T.num); return `<div class="card fth" style="--c:${col(T.num)}"><small>Theme ${T.num}: ${E(T.name)}${wks.length ? ' · ' + fmt(dateOf(wks[0], D0), { month: 'short', day: 'numeric' }) + ' to ' + fmt(dateOf(wks[wks.length - 1], last(wks[wks.length - 1])), { month: 'short', day: 'numeric' }) : ''}${T.num === ct ? ' · now' : ''}</small><h3>${done ? '✓ ' : ''}${E(T.trip[0])}</h3><p class="gsup">${T.trip.slice(1).filter(Boolean).map(E).join(' · ')}</p>${done ? '<p class="note">Photos are in the portfolio.</p>' : `<button class="mini gtcap" data-pfcap="trip:${T.num}">+ Add trip photos to portfolio</button>`}</div>`; }).join('');
    if (owns('trips', 't.trips')) h += `<div class="hub"><button data-href="../trips/${location.search}">${icon('out')}<b>Bigger trips</b><small>Plan travel in heaps Trips</small></button></div>`;
    return h;
  }
  function vMore() {
    const port = H.list('h.port'), pk = KID.find(k => k.id === fs.kid) || KID[0], nph = port.reduce((a, p) => a + (p.photos || []).length, 0);
    const cover = (port.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).find(p => (p.photos || []).length) || {}).photos;
    let dn = 0, tot = 0; for (let n = 1; n <= meta.weeks.length; n++) dIn(n).forEach(d => { tot++; if (ratio(n, d) >= 1) dn++; });
    const w = W(cur.n), T = TH((w.info || {}).theme), ses = (T.sessions || []).filter(x => x.w === (w.info || {}).tw);
    const nextBreak = (meta.breaks || []).map(parse).filter(b => b >= now).sort((a, b) => a - b)[0];
    // Oregon counts the first school year as the one where the child is 7 on Sept 1 (OAR 581-021-0026).
    const syEnd = d => d.getMonth() >= 8 ? d.getFullYear() + 1 : d.getFullYear(); // school year ending (Aug 15 of this year)
    const tests = KID.map(k => { const p = ppl.find(x => x.id === k.pid); if (!p || !p.bday) return null; const b = parse(p.bday); const y1 = (b.getFullYear() + 7) + ((b.getMonth() > 8 || (b.getMonth() === 8 && b.getDate() > 1)) ? 1 : 0); const cy = syEnd(now); const yr = cy - y1; const g = [3, 5, 8, 10].find(x => x >= yr + 0); return { k, yr, g, due: g ? (y1 + g) : null }; }).filter(Boolean);
    let h = `<div class="day"><div><h2>Grown-ups</h2><small>Records, requirements and the big picture</small></div></div>
    <div class="gtiles">
      <button class="gt big" data-ftab="port" style="--c:#F2C94C">${cover ? `<img data-ph="${E(cover[0])}" alt="">` : ''}<span><b>Portfolios</b><small>${port.length} entries · ${nph} photos</small></span></button>
      ${owns('music', 'm.plan') ? `<button class="gt" data-href="../music/${location.search}" style="--c:#8FB3E8">${icon('music')}<b>Music practice</b><small>Opens heaps Music</small></button>` : ''}
      ${made ? '' : `<button class="gt wd" data-ftab="prints" style="--c:#8FB3E8">${icon('printer')}<b>Printables</b><small>Every page for the year, by theme</small></button>`}
      ${made ? '' : `<button class="gt" data-ftab="trips" style="--c:#7BC6A4">${icon('out')}<b>Field trips</b><small>One per theme</small></button>`}
      ${made ? '' : `<button class="gt" data-ftab="keys" style="--c:#F2C94C">${icon('star')}<b>Parent pages</b><small>Answer keys by subject</small></button>`}
      ${made ? '' : `<button class="gt" data-ftab="briefs" style="--c:#E8957F">${icon('theme')}<b>Theme briefs</b><small>Background for you</small></button>`}
      <button class="gt" data-ftab="work" style="--c:#8FB3E8">${icon('medal')}<b>Work + service</b><small>Jobs, volunteering, hours</small></button>
      <button class="gt" data-ftab="subj" style="--c:#7BC6A4">${icon('book')}<b>Subjects</b><small>Books, pace and finish dates</small></button>
      <button class="gt" data-ftab="kids" style="--c:#E8957F">${icon('users')}<b>Kids + school days</b><small>Names, grades, your calendar</small></button>
      <button class="gt wd" data-x="kidlock" style="--c:#F2C94C">${icon('key')}<b>Kid view</b><small>Hand the phone to one kid</small></button>
      <button class="gt" data-grec="1" style="--c:#EE7458">${icon('printer')}<b>Year record</b><small>Print for an evaluator</small></button>
    </div>
    <div class="card gwk" style="--c:${col((w.info || {}).theme || 4)}"><small>This week · week ${cur.n} of ${meta.weeks.length}</small><h3>${(w.info || {}).theme ? 'Theme ' + (w.info || {}).theme + ': ' + E(T.name || '') : 'How it’s going'}</h3>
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
    <details class="gd"><summary>${icon('cal')}<span><b>School calendar</b><small>${meta.weeks.length} weeks · ${fmt(parse(meta.weeks[0]), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(meta.weeks.length, last(meta.weeks.length)), { month: 'short', day: 'numeric' })}</small></span></summary><div class="gdb">${meta.weeks.map((wk, i) => `<div class="li${i + 1 === cur.n ? ' gnow' : ''}"><div class="tx"><b>Week ${i + 1}</b> · ${fmt(parse(wk), { month: 'short', day: 'numeric' })} · ${E(TH((W(i + 1).info || {}).theme).name || '')}</div></div>`).join('')}${(meta.breaks || []).length ? `<p class="note">Break weeks: ${meta.breaks.map(b => fmt(parse(b), { month: 'short', day: 'numeric' })).join(', ')}</p>` : ''}</div></details>`;
    return h;
  }
  function yearRecord() {
    let dn = 0, off = 0, past = 0; for (let n = 1; n <= meta.weeks.length; n++) dIn(n).forEach(d => { if (dateOf(n, d) > now) return; past++; if (isOff(n, d)) off++; else if (ratio(n, d) > 0) dn++; });
    const ths = H.list('h.plan').filter(r => r.id[0] === 't' && r.num).sort((a, b) => a.num - b.num);
    const body = KID.map(K => {
      const port = H.list('h.port').filter(p => (p.who || KID[0].id) === K.id).sort((a, b) => (a.date || '').localeCompare(b.date || '')), S = H.list('h.subj').filter(x => x.who === K.id), g = gradeOf(K), life = H.list('h.life').filter(l => (l.who || []).includes(K.id)), wl = H.list('h.wlog').filter(l => (l.who || KID[0].id) === K.id);
      return `<section><h1>${E(K.n)}’s school year</h1><p>${E(info.name || '')}${g != null ? ' · ' + (g === 0 ? 'Kindergarten' : 'Grade ' + g) : ''} · ${fmt(parse(meta.weeks[0]), { month: 'long', day: 'numeric', year: 'numeric' })} to ${fmt(dateOf(meta.weeks.length, last(meta.weeks.length)), { month: 'long', day: 'numeric', year: 'numeric' })}</p>
      <h2>Attendance and hours</h2><p>${dn} school days so far${off ? ', ' + off + ' days off' : ''}. About ${Math.round(mins(K.id) / 60)} hours logged.</p>
      ${S.length ? `<h2>Courses</h2><table><tr><th>Course</th><th>Materials</th><th>Progress</th><th>Hours</th><th>Credit</th><th>Grade</th></tr>${S.map(x => { const c = sdone(x), hr = H.list('h.done').filter(r => r.v && r.id.endsWith('_' + x.who + '_s-' + x.id)).reduce((t, r) => t + (+r.m || +x.min || 0), 0) / 60; return `<tr><td><b>${E(x.name)}</b></td><td>${E(x.book || '')}</td><td>${x.unit && x.unit !== 'none' ? `${E(x.unit)} ${(+x.from || 1) + c * (+x.per || 1) - 1}${x.to ? ' of ' + x.to : ''}` : c + ' sessions'}</td><td>${hr.toFixed(1)}</td><td>${E(x.credit || '')}</td><td>${E(x.mark || '')}</td></tr>`; }).join('')}</table>` : ''}
      ${music(K.id) ? `<h2>Music</h2><p>${(music(K.id) / 60).toFixed(1)} hours of practice in heaps Music.${H.list('m.players').filter(p => p.pid === K.pid).map(p => ' ' + E(p.inst.map(i => i.n).join(', ')) + '.').join('')}</p>` : ''}
      ${ths.length ? `<h2>Themes studied</h2><table>${ths.map(T => `<tr><td><b>${T.num}. ${E(T.name)}</b><br><small>${E(T.big || '')}</small></td><td>${E(T.final || '')}</td></tr>`).join('')}</table>` : ''}
      ${life.length ? `<h2>Life learning</h2><table>${life.map(l => `<tr><td>${E(l.date)}</td><td>${E(l.what)}${(l.ideas || []).filter(x => x.startsWith(K.n + ': ')).map(x => `<br><small>${E(x.slice(K.n.length + 2))}</small>`).join('')}</td><td>${E(l.subj || '')}</td></tr>`).join('')}</table>` : ''}
      ${wl.length ? `<h2>Work and service</h2><p>${wl.reduce((t, l) => t + (+l.hours || 0), 0)} hours</p>` : ''}
      <h2>Portfolio (${port.length} pieces)</h2><table><tr><th>Date</th><th>Work</th><th>Kind</th></tr>${port.map(p => `<tr><td>${E(p.date || '')}</td><td><b>${E(p.title)}</b>${p.note ? `<br><small>${E(p.note)}</small>` : ''}</td><td>${E(p.kind || '')}</td></tr>`).join('')}</table></section>`; }).join('');
    let o = document.getElementById('hrec'); if (o) o.remove(); o = document.createElement('div'); o.id = 'hrec'; o.innerHTML = `<div class="hrb"><button class="hsb" data-hr="p">Print or save as PDF</button><button class="hsb alt" data-hr="x">Close</button></div>${body}`; document.body.appendChild(o); document.documentElement.classList.add('hrec');
    o.onclick = e => { const b = e.target.closest('[data-hr]'); if (!b) return; if (b.dataset.hr === 'p') window.print(); else { o.remove(); document.documentElement.classList.remove('hrec'); } };
  }

  // ---------- Portfolio: photos of her projects, labs, art and writing, by theme ----------
  const PKINDS = ['Project', 'Lab report', 'Art', 'Writing', 'Worksheet', 'Math', 'Field trip', 'Final project'];
  const kindOf = m => /lab|test|experiment/i.test(m) ? 'Lab report' : /paint|draw|portrait|art|mosaic|mask/i.test(m) ? 'Art' : /story|speech|front page|write|poem|letter/i.test(m) ? 'Writing' : /map|chart|worksheet/i.test(m) ? 'Worksheet' : 'Project';
  const caps = t => { const T = TH(t); const out = (T.sessions || []).map(s => ({ ref: `s:${t}:${s.w}:${s.d}`, label: `Wk${s.w} ${s.d}: ${s.make || s.title}`, title: s.title, kind: kindOf(s.make || '') })); if (T.final) out.push({ ref: 'final:' + t, label: 'Final project: ' + T.final, title: T.final, kind: 'Final project' }); if (T.trip && T.trip[0]) out.push({ ref: 'trip:' + t, label: 'Field trip: ' + T.trip[0], title: T.trip[0], kind: 'Field trip' }); return out; };
  let pf = null, pfDel = null, pfBusy = '', pfItem = null; const pfOpen = new Set();
  const thumb = id => `<img data-ph="${E(id)}" alt="" loading="lazy">`;
  function pfForm() {
    const f = pf;
    return `<div class="card pff"><h3>${f.id ? 'Edit this piece' : 'Add to portfolio'}</h3>
      <label class="pfpick">${f.photos && f.photos.length && !f.id ? f.photos.length + ' photo' + (f.photos.length > 1 ? 's' : '') + ' ready' : window.HSIco('camera') + (f.id ? ' Add photos' : ' Take or choose photos')}<input type="file" accept="image/*" multiple id="pffile" hidden></label>
      <div class="pfprev">${(f.keep || []).map(id => `<span class="pfx">${thumb(id)}<button data-pfrm="k|${E(id)}" aria-label="Take this photo off">✕</button></span>`).join('')}${(f.photos || []).map((u, n) => `<span class="pfx"><img src="${u}" alt=""><button data-pfrm="n|${n}" aria-label="Take this photo off">✕</button></span>`).join('')}</div>
      <label>Title<input id="pft" value="${E(f.title || '')}" placeholder="Mud brick lab report"></label>
      <div class="pfrow">${made ? '' : '<label>Theme<select id="pfth">'}${H.list('h.plan').filter(r => r.id[0] === 't' && r.num).sort((a, b) => a.num - b.num).map(T => `<option value="${T.num}" ${+f.theme === T.num ? 'selected' : ''}>${T.num}. ${E(T.name)}</option>`).join('')}${made ? '' : '</select></label>'}
      <label>Kind<select id="pfk">${PKINDS.map(k => `<option ${f.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
      <label>Date<input type="date" id="pfd" value="${E(f.date || iso(now))}"></label></div>
      <label>Note <small>what they did or learned</small><textarea id="pfn" rows="${f.id ? 6 : 3}">${E(f.note || '')}</textarea></label>
      ${f.err ? `<p class="pferr">${E(f.err)}</p>` : ''}
      <div class="pfbtns"><button class="go" data-pf="save" ${pfBusy ? 'disabled' : ''}>${pfBusy || 'Save'}</button><button data-pf="cancel">Cancel</button></div></div>`;
  }
  function vPort() {
    const PK = KID.find(k => k.id === fs.kid) || KID[0], all = H.list('h.port').filter(p => (p.who || KID[0].id) === PK.id), ct = (W(cur.n).info || {}).theme;
    let h = `<div class="day"><div><h2>${E(PK.n)}’s portfolio</h2><small>${all.length} ${all.length === 1 ? 'entry' : 'entries'} · ${all.reduce((a, p) => a + (p.photos || []).length, 0)} photos</small></div><div class="fnav"><button data-ftab="more">‹ Back</button><button class="pfadd" data-pf="new">+ Add</button></div></div>`;
    h += kidBar(PK.id);
    if (pf && !pf.id) h += pfForm();
    const ths = [...new Set(H.list('h.plan').filter(r => r.id[0] === 't' && r.num).map(r => r.num))].sort((a, b) => a - b).filter(t => t <= ct || all.some(p => +p.theme === t)); if (made || all.some(p => !+p.theme)) ths.unshift(0);
    ths.reverse().forEach(t => {
      const T = TH(t), items = all.filter(p => (+p.theme || 0) === t).sort((a, b) => (b.date || '').localeCompare(a.date || '')), cs = caps(t), got = new Set(items.map(p => p.ref).filter(Boolean)), todo = cs.filter(c => !got.has(c.ref));
      const op = pfOpen.has(PK.id + t), cv = (items.find(p => p.kind === 'Final project' && (p.photos || []).length) || items.find(p => (p.photos || []).length) || {}).photos;
      h += `<div class="pft" style="--c:${col(t || 1)}"><button class="pfthd" data-pfth="${PK.id + t}" aria-expanded="${op}">${cv ? `<span class="pfcv">${thumb(cv[0])}</span>` : '<span class="pfcv"></span>'}<span class="pfnm">${t ? `<small>Theme ${t}</small>` : ''}<b>${t ? E(T.name || '') : 'This year’s work'}</b><small>${items.length ? items.length + (items.length === 1 ? ' piece' : ' pieces') : 'Nothing yet'}</small></span><i class="pfch">›</i></button>${op ? `<div class="pfin">
      ${items.map(p => { const ph = p.photos || [], o = pfItem === p.id; return `<div class="pfit"><button class="pfrw" data-pfit="${E(p.id)}" aria-expanded="${o}">${ph.length ? thumb(ph[0]) : '<span class="pfno"></span>'}<span><b>${E(p.title || 'Untitled')}</b><small>${E(p.kind || '')}${p.date ? ' · ' + fmt(parse(p.date), { month: 'short', day: 'numeric' }) : ''}</small></span><i class="pfch">›</i></button>${o && pf && pf.id === p.id ? pfForm() : o ? `<div class="pfmore">${p.note ? `<p>${E(p.note)}</p>` : ''}${ph.length ? `<div class="pfphs">${ph.map(id => `<button data-pfv="${E(p.id)}|${E(id)}">${thumb(id)}</button>`).join('')}</div>` : ''}${pfDel === p.id ? `<div class="pfbtns"><button class="warn" data-pfdel2="${E(p.id)}">Delete for good</button><button data-pfdel0="1">Keep</button></div>` : `<div class="pfbtns"><button data-pfed="${E(p.id)}">Edit</button><button class="mini" data-pfdel="${E(p.id)}">Delete</button></div>`}</div>` : ''}</div>`; }).join('')}
      ${todo.length ? `<div class="pfadds"><small>Still to add. Tap one.</small>${todo.map(c => `<button data-pfcap="${E(c.ref)}">+ ${E(c.title)}</button>`).join('')}</div>` : ''}</div>` : ''}</div>`;
    });
    return h;
  }
  async function loadThumbs() { for (const im of document.querySelectorAll('img[data-ph]:not([src])')) { const id = im.dataset.ph; H.getPhoto(id).then(u => { if (u) { im.src = u; if (im.closest('.pgt')) PH[id] = u; } else im.closest('button') && im.closest('button').classList.add('miss'); }); } }
  const shrink = file => new Promise((ok, no) => { const url = URL.createObjectURL(file), img = new Image(); img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.82)); }; img.onerror = () => { URL.revokeObjectURL(url); no(new Error('img')); }; img.src = url; });
  const pfRead = () => { if (!pf) return; const g = id => document.getElementById(id); if (g('pft')) Object.assign(pf, { title: g('pft').value, theme: g('pfth') ? +g('pfth').value : +pf.theme || 0, kind: g('pfk').value, date: g('pfd').value, note: g('pfn').value }); };
  const pfTo = id => { const n = [...document.querySelectorAll('[data-pfit]')].find(b => b.dataset.pfit === id); if (n) scrollTo({ top: n.getBoundingClientRect().top + scrollY - 90 }); };
  async function pfSave() {
    pfRead(); const f = pf; f.err = '';
    if (!(f.photos || []).length && !(f.keep || []).length && !(f.title || '').trim()) { f.err = 'Add a photo or a title.'; draw(); return; }
    const ids = [];
    try { for (let i = 0; i < (f.photos || []).length; i++) { pfBusy = `Saving ${i + 1} of ${f.photos.length}…`; draw(); ids.push(await H.putPhoto(f.photos[i])); } }
    catch (e) { pfBusy = ''; f.err = 'Could not save the photos. Check your connection and try again.'; draw(); return; }
    if (f.id) {
      const was = H.get('h.port', f.id) || {}, kid = was.who || KID[0].id;
      H.put('h.port', { id: f.id, title: (f.title || '').trim() || 'Untitled', theme: +f.theme || 0, kind: f.kind, date: f.date || was.date || iso(now), note: (f.note || '').trim(), photos: (f.keep || []).concat(ids) });
      (f.gone || []).forEach(id => H.delPhoto(id));
      pfOpen.add(kid + (+f.theme || 0)); pfItem = f.id; pf = null; pfBusy = ''; draw(); pfTo(f.id); toast('Saved'); return;
    }
    H.put('h.port', { title: (f.title || '').trim() || 'Untitled', theme: +f.theme, kind: f.kind, date: f.date || iso(now), note: (f.note || '').trim(), ref: f.ref || '', photos: ids, who: fs.kid });
    pfOpen.add(fs.kid + (+f.theme || 0)); pf = null; pfBusy = ''; draw(); toast('Added to the portfolio');
  }
  function pfView(pid, id) {
    const p = H.get('h.port', pid); if (!p) return; const ph = p.photos || []; let i = Math.max(0, ph.indexOf(id));
    const o = document.createElement('div'); o.className = 'pfov';
    const show = () => { o.innerHTML = `<div class="pfovt"><b>${E(p.title)}</b><span>${i + 1} of ${ph.length}</span><button data-x="1" aria-label="Close">✕</button></div><div class="pfovi"><img alt=""></div>${ph.length > 1 ? '<button class="pfnav l" data-s="-1" aria-label="Previous">‹</button><button class="pfnav r" data-s="1" aria-label="Next">›</button>' : ''}`; H.getPhoto(ph[i]).then(u => { const im = o.querySelector('.pfovi img'); if (u && im) im.src = u; }); };
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { if (e.target === o) o.remove(); return; } if (b.dataset.x) o.remove(); if (b.dataset.s) { i = (i + +b.dataset.s + ph.length) % ph.length; show(); } });
    document.body.appendChild(o); show();
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-pfed],[data-pfrm],[data-pfth],[data-pfit],[data-pf],[data-pfcap],[data-pfdel],[data-pfdel0],[data-pfdel2],[data-pfv]'); if (!t) return; e.stopImmediatePropagation(); const ds = t.dataset;
    if (ds.pfth) { pfOpen.has(ds.pfth) ? pfOpen.delete(ds.pfth) : pfOpen.add(ds.pfth); pfDel = null; draw(); return; }
    if (ds.pfit) { if (pf && pf.id) pf = null; pfItem = pfItem === ds.pfit ? null : ds.pfit; pfDel = null; const y = t.getBoundingClientRect().top; draw(); const n = [...document.querySelectorAll('[data-pfit]')].find(b => b.dataset.pfit === ds.pfit); if (n) scrollBy(0, n.getBoundingClientRect().top - y); return; }
    if (ds.pf === 'new') { pf = { theme: (W(cur.n).info || {}).theme, kind: 'Project', date: iso(now), photos: [] }; draw(); scrollTo({ top: 0 }); return; }
    if (ds.pf === 'cancel') { const id = pf && pf.id; pf = null; draw(); if (id) pfTo(id); return; }
    if (ds.pfed) { const p = H.get('h.port', ds.pfed); if (!p) return; pf = { id: p.id, title: p.title, theme: +p.theme || 0, kind: p.kind, date: p.date, note: p.note, keep: (p.photos || []).slice(), gone: [], photos: [] }; pfItem = p.id; pfDel = null; draw(); pfTo(p.id); return; }
    if (ds.pfrm) { pfRead(); const [w, v] = ds.pfrm.split('|'); if (w === 'n') pf.photos.splice(+v, 1); else { pf.keep = pf.keep.filter(x => x !== v); pf.gone.push(v); } draw(); return; }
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
  // ---------- setup, subjects, wonder wall, life learning, supplies, kid view ----------
  function noteApp() { try { if (H.code) { const l = (H.setting('fam.apps').list || []).slice(); if (!l.includes('homeschool')) { l.push('homeschool'); H.setting('fam.apps', { list: l }); } } } catch (e) { } window.HAPP = { key: 'homeschool', rerender: draw, go: t => { fs.tab = t; draw(); } }; }
  function kidBar(on) { return KID.length < 2 ? '' : `<div class="kids kn">${KID.map(k => `<button data-kid="${k.id}" class="${k.id === on ? 'on' : ''}" style="--k:${k.c}"><span class="av">${E(k.n[0] || '?')}</span>${E(k.n)}</button>`).join('')}</div>`; }
  const CH = ['Nice! One more done.', 'Look at you go.', 'Done and done.', 'That one’s in the books.', 'Great work!'];
  function cheer() { const r = itemsFor(fs.n, fs.d, fs.kid).filter(x => !x.nock), all = r.length && r.every(x => isDone(fs.n, fs.d, x.k, fs.kid)); toast(all ? 'All done for today!' : CH[Math.floor(Math.random() * CH.length)]); if (all) { const b = document.createElement('div'); b.className = 'hconf'; for (let i = 0; i < 40; i++) { const e = document.createElement('i'); e.style.cssText = `left:${Math.random() * 100}%;background:${KC[i % 8]};animation-delay:${Math.random() * .4}s`; b.appendChild(e); } document.body.appendChild(b); setTimeout(() => b.remove(), 2300); } }
  // everything below the day's lessons
  function todayMore(n, d) {
    const q = H.list('h.wonder').filter(x => !x.ans), off = isOff(n, d);
    return `${off ? '' : `<div class="hqk"><button data-x="off">${icon('snow')}Sick or day off</button><button data-x="life">${icon('t-idea')}Life learning</button><button data-ftab="wonder">${icon('star')}Wonder wall${q.length ? ' (' + q.length + ')' : ''}</button></div>`}`;
  }
  // ---- Wonder wall
  function vWonder() {
    const A = H.list('h.wonder').sort((a, b) => b._c - a._c), op = A.filter(x => !x.ans), dn = A.filter(x => x.ans);
    const row = x => { const K = KID.find(k => k.id === x.who); return `<button class="wqr" data-x="wq" data-id="${x.id}"><span class="av" style="--k:${K ? K.c : '#ccc'}">${E(K ? K.n[0] : '?')}</span><span><b>${E(x.q)}</b>${x.ans ? `<small>${E(x.ans)}</small>` : ''}</span></button>`; };
    return `<div class="day"><div><h2>Wonder wall</h2><small>Every question gets saved, even the ones from the car</small></div><div class="fnav"><button data-ftab="today">‹ Back</button></div></div><div class="card"><div class="hadd"><input id="wqn" placeholder="Why do horses sleep standing up?" aria-label="A question"><button class="hsb" data-x="wadd">Save</button></div><div class="hwho">${KID.map(k => `<button data-kid="${k.id}" class="${k.id === fs.kid ? 'on' : ''}" style="--k:${k.c}">${E(k.n)} asked</button>`).join('')}</div></div>
      ${op.length ? `<button class="llb" data-x="wpick"><span class="ri" style="background:#F6C744">${icon('t-idea')}</span><span style="flex:1"><b>Curiosity hour</b><small>Pick one for us to figure out together</small></span><b>›</b></button><div class="card">${op.map(row).join('')}</div>` : '<div class="card"><p class="note">No open questions yet. The next good one goes here.</p></div>'}${dn.length ? `<div class="sec">Figured out</div><div class="card">${dn.map(row).join('')}</div>` : ''}`;
  }
  function wqSheet(x) { U.sheet(`<h2>${E(x.q)}</h2><p style="margin:0 0 12px">Guess first. Then look it up, try it or ask someone who’d know.</p><label class="fld"><span>What did you find out?</span><textarea name="ans" rows="3">${E(x.ans || '')}</textarea></label><button class="btn w a" id="sv">Save the answer</button><button class="btn w ghost" id="rm" style="margin-top:8px">Delete question</button>`, (s, close) => { s.querySelector('#sv').onclick = () => { H.put('h.wonder', { id: x.id, ans: U.form(s).ans }); close(); }; s.querySelector('#rm').onclick = () => { H.del('h.wonder', x.id); close(); }; }); }
  // ---- Life learning
  // six ideas per level: [little (K to 2), middle (3 to 5), big (6 and up)]
  const LIFE = {
    'Baking': ['Math', [
      ['Count and scoop. Which cup is bigger?', 'Find the numbers on the recipe and read them out loud', 'Smell each ingredient with eyes closed and guess', 'Crack the eggs and count how many are left', 'Set the timer and say what time it will ring', 'Draw what the dough looks like before and after'],
      ['Double or halve the recipe', 'Find three ways to measure one cup', 'Write the steps in your own words for a friend', 'Work out when it will be done if you start now', 'Guess what baking powder does, then look it up', 'Cut it into equal pieces and name the fraction'],
      ['Convert it to grams and price a serving', 'Change one ingredient, predict what happens, then test it', 'Explain what makes it rise', 'Scale it to feed 25 and write the shopping list', 'Compare the cost with the store-bought one', 'Trace where one ingredient comes from']]],
    'Grocery store': ['Math', [
      ['Find 5 things that are red', 'Weigh an apple and a potato. Which is heavier?', 'Count out 6 of something', 'Find the first letter of your name on 3 signs', 'Name a fruit you have never tried', 'Sort the cart into cold and not cold'],
      ['Add up 3 items in your head', 'Find the best deal on cereal', 'Pick dinner for under $15', 'Read a label and find the sugar', 'Find foods from 4 different countries', 'Round every price and guess the total'],
      ['Compare price per ounce and pick the better buy', 'Work out the sale price before you see it', 'Plan 3 dinners inside a budget', 'Compare two labels and say which is healthier and why', 'Notice what is at eye level and explain why the store put it there', 'Find what costs more than last month and suggest a swap']]],
    'Car ride': ['Geography', [
      ['Spot letters A to Z on signs', 'Count the red cars until we get there', 'Say left or right at every turn', 'Name an animal for every color you see', 'Tell a story about someone in another car', 'Clap the beats in the words on signs'],
      ['Read the map and call the turns', 'Guess how many miles, then check', 'Find 5 license plates and name the capitals', 'Tell which way is north right now', 'Add up the numbers on the next 5 plates', 'Describe the land: what made it look this way?'],
      ['Work out the arrival time from miles and speed', 'Figure out what this drive cost in gas', 'Plan a second route and compare the time', 'Explain why the town is where it is', 'Listen to a podcast, then sum it up in 3 sentences', 'Pick a side on something and argue it for 2 minutes, then switch']]],
    'Walk or hike': ['Science', [
      ['Find something rough, smooth and fuzzy', 'Listen for one minute and count the sounds', 'Collect 5 leaves and line them up by size', 'Walk like 3 different animals', 'Find something a bird would want', 'Look for a circle, a line and a triangle'],
      ['Name 3 trees by their leaves or bark', 'Look for signs an animal was here', 'Count your steps and work out the distance', 'Find something living, once living and never living', 'Draw a map of where we went', 'Turn over a log, look, and put it back gently'],
      ['Sketch what you see and look up one species', 'Work out how tall a tree is from its shadow', 'Trace a food chain with things you can see', 'Find where water has shaped the ground', 'Write 6 lines describing this place with no color words', 'Measure your pulse before and after a hill and explain it']]],
    'Garden or yard': ['Science', [
      ['Count seeds and dig the holes', 'Water one plant and tell what it needs', 'Find 3 bugs and count their legs', 'Sort rocks from small to big', 'Pick a leaf and find its lines', 'Plant something and give it a name'],
      ['Measure a plant and guess next week', 'Draw a plant and label the parts', 'Find the sunniest spot at 3 times of day', 'Dig a little and sort what is in the soil', 'Find out which bugs help and which ones don’t', 'Make a chart of what is growing'],
      ['Plan a bed to scale on graph paper', 'Work out how much soil a bed needs', 'Test two spots or two waterings and compare', 'Look up our growing zone and plan what goes in when', 'Design a way to water it with less water', 'Explain what compost turns into and how']]],
    'Building or fixing': ['Engineering', [
      ['Sort screws by size', 'Hand over the tools by name', 'Build the tallest tower you can', 'Count how many turns it takes', 'Find 5 things in the house held together by screws', 'Draw what it will look like when it is done'],
      ['Measure twice, mark the cut', 'Put the steps in order before you start', 'Find a lever, a wheel and a screw at work', 'Take something broken apart and draw the inside', 'Measure in inches, then in centimeters', 'Test which shape holds the most weight'],
      ['Draw the plan, list parts and total the cost', 'Work out what is wrong before touching it', 'Write instructions someone else could follow', 'Calculate the paint, wood or wire you need with 10% extra', 'Explain how the part that broke is supposed to work', 'Improve the design and say what you would change next time']]],
    'Library or museum': ['Reading', [
      ['Pick a book by its cover and tell why', 'Find a book about something you wonder about', 'Find the oldest thing in the room', 'Pick a picture and make up its story', 'Find an animal in 3 different places', 'Tell a grown-up your favorite thing and why'],
      ['Find one fact to teach the family', 'Find a book by its number on the shelf', 'Pick one object and write 3 questions about it', 'Read the first page of 3 books and choose one', 'Draw something and write its label', 'Find two things from the same time or place'],
      ['Compare two sources on the same thing', 'Choose the 3 most important things here and defend it', 'Ask someone who works here a good question', 'Find something you disagree with and say why', 'Work out who is missing from the story', 'Plan a small exhibit of your own with 5 objects']]],
    'Game night': ['Logic', [
      ['Take turns and count spaces', 'Add the two dice', 'Say the rules back in your own words', 'Deal the cards evenly', 'Match pairs and count them', 'Practice winning and losing kindly'],
      ['Keep score for everyone', 'Guess which roll comes up most, then test it', 'Teach the game to someone new', 'Make up one new rule and try it', 'Plan two moves ahead', 'Add scores in your head only'],
      ['Explain the strategy that won', 'Work out the odds before you roll', 'Design a card or board game and test it', 'Play once for speed, once for the best moves, then compare', 'Find the unfair part of a game and fix it', 'Keep notes on your mistakes for three rounds']]]
  };
  function lifeSheet() {
    let pick = '', who = [fs.kid], auto = ''; const at = {}, day = Math.floor(now / 864e5), gi = k => { const g = gradeOf(k); return g == null ? 1 : g <= 2 ? 0 : g <= 5 ? 1 : 2; };
    // a different idea each day; "New idea" steps through the rest before any repeat. Kids at the same level start on different ones.
    const idea = k => { const L = LIFE[pick][1][gi(k)], ix = KID.indexOf(k); return L[(day + ix * 2 + (at[pick + k.id] || 0)) % L.length]; };
    U.sheet(`<h2>Life learning</h2><p class="note" style="margin-bottom:10px">What are you up to? You’ll get an idea at each kid’s level, and it counts toward your hours.</p><div class="pills" style="flex-wrap:wrap">${Object.keys(LIFE).map(k => `<button class="pill" data-l="${k}">${k}</button>`).join('')}</div><div id="li"></div><label class="fld"><span>What did you do?</span><input name="what" placeholder="Made bread together"></label><div class="grid2"><label class="fld"><span>Counts as</span><input name="subj" placeholder="Math"></label><label class="fld"><span>Minutes</span><input name="min" type="number" inputmode="numeric" value="30"></label></div><div class="fld"><span>Who</span><div class="pills" style="flex-wrap:wrap">${KID.map(k => `<button class="pill${who.includes(k.id) ? ' on' : ''}" data-w="${k.id}">${E(k.n)}</button>`).join('')}</div></div><button class="btn w a" id="sv">Save to our records</button>`, (s, close) => {
      const what = s.querySelector('[name=what]'), fill = v => { if (!what.value.trim() || what.value === auto) what.value = auto = v; };
      const draw2 = () => { s.querySelector('#li').innerHTML = `<div class="lifei">${KID.map(k => `<div><span><b>${E(k.n)}</b>${E(idea(k))}</span><button type="button" data-ni="${k.id}" aria-label="New idea for ${E(k.n)}">New idea</button></div>`).join('')}${KID.length > 1 ? '<button type="button" class="hsb alt sm" data-ni="all">New ideas for everyone</button>' : ''}</div>`; };
      s.onclick = e => { const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.l) { pick = b.dataset.l; s.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('on', x === b)); s.querySelector('[name=subj]').value = LIFE[pick][0]; fill(pick); draw2(); }
        if (b.dataset.ni) { KID.forEach(k => { if (b.dataset.ni === 'all' || b.dataset.ni === k.id) at[pick + k.id] = (at[pick + k.id] || 0) + 1; }); draw2(); }
        if (b.dataset.w) { const i = who.indexOf(b.dataset.w); i < 0 ? who.push(b.dataset.w) : who.splice(i, 1); b.classList.toggle('on'); }
        if (b.id === 'sv') { const f = U.form(s); if (!f.what || !who.length) return U.toast('Add what you did and who was there'); H.put('h.life', { date: iso(dateOf(fs.n, fs.d)), what: f.what, subj: f.subj, min: +f.min || 0, who, ideas: pick ? KID.filter(k => who.includes(k.id)).map(k => k.n + ': ' + idea(k)) : [] }); close(); U.toast('Saved. That counts!'); } }; });
  }
  // ---- Subjects
  const SI = [['math', 'Math', 'math'], ['ela', 'Reading', 'ela|read|phonics|lit|language|english'], ['spell', 'Spelling', 'spell'], ['hist', 'History', 'hist|social|geog|civic'], ['science', 'Science', 'sci|bio|chem|phys'], ['music', 'Music', 'music|piano|violin|guitar'], ['book', 'Read-aloud', 'book|aloud'], ['gym', 'PE', 'pe|gym|swim|sport|dance'], ['k-write', 'Writing', 'writ|hand'], ['t-idea', 'Art', 'art|draw']];
  const sic = n => (SI.find(x => new RegExp('\\b(' + x[2] + ')', 'i').test(n)) || ['theme'])[0];
  const dstr = f => f === 'done' ? 'Finished!' : f === 'late' ? 'Runs past the last day of school' : f ? 'Done around ' + fmt(f, { month: 'short', day: 'numeric' }) : '';
  function vSubj() {
    const K = KID.find(k => k.id === fs.kid), S = H.list('h.subj').filter(x => x.who === K.id);
    return `<div class="day"><div><h2>Subjects</h2><small>Set the book once. It paces itself.</small></div><div class="fnav"><button data-ftab="more">‹ Back</button><button class="pfadd" data-x="subj">+ Add</button></div></div>${kidBar(K.id)}
      ${S.map(x => { const c = sdone(x), at = (+x.from || 1) + c * (+x.per || 1), num = x.unit && x.unit !== 'none', f = finish(x), pc = x.to ? Math.min(100, Math.round((at - (+x.from || 1)) / (+x.to - (+x.from || 1) + 1) * 100)) : 0; return `<button class="card hsj" data-x="subj" data-id="${x.id}" style="--k:${K.c}"><span class="ri">${I(x.ic)}</span><span class="tx"><b>${E(x.name)}</b><small>${E([x.book, sdays(x).length === ND ? 'every school day' : sdays(x).join(', '), x.stop ? 'paused' : ''].filter(Boolean).join(' · '))}</small>${num ? `<span class="bar"><i style="width:${pc}%"></i></span><small>${f === 'done' ? 'Finished!' : `Next: ${E(x.unit)} ${at}${x.to ? ' of ' + x.to : ''}${f ? ' · ' + dstr(f) : ''}`}</small>` : `<small>${c} times so far</small>`}</span></button>`; }).join('') || `<div class="card"><p>Add ${E(K.n)}’s first subject. Say which lesson they’re on and how many there are, and we’ll work out every day and when the book will be done.</p><button class="hsb" data-x="subj">+ Add a subject</button></div>`}${S.length && KID.length > 1 ? `<button class="hsb alt" data-x="copy" style="width:100%">Copy these to another kid</button>` : ''}`;
  }
  function subjSheet(x) {
    x = x || { who: fs.kid, unit: 'Lesson', per: 1, from: 1, min: 30, days: DAYS.slice() }; const K = KID.find(k => k.id === x.who); let days = sdays(x).slice();
    U.sheet(`<h2>${x.id ? 'Edit' : 'Add a subject'} for ${E(K.n)}</h2><label class="fld"><span>Subject</span><input name="name" value="${E(x.name || '')}" placeholder="Math" list="hsl"></label><datalist id="hsl">${SI.map(i => `<option>${i[1]}</option>`).join('')}</datalist><label class="fld"><span>Book or program (optional)</span><input name="book" value="${E(x.book || '')}" placeholder="Saxon 5/4"></label>
      <div class="grid2"><label class="fld"><span>Counts by</span><select name="unit">${[['Lesson', 'Lessons'], ['Page', 'Pages'], ['Chapter', 'Chapters'], ['Unit', 'Units'], ['Day', 'Days'], ['none', 'Just check it off']].map(o => `<option value="${o[0]}" ${o[0] === x.unit ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label><label class="fld"><span>How many a day</span><input name="per" type="number" inputmode="numeric" min="1" value="${x.per || 1}"></label></div>
      <div class="grid2" id="rng"><label class="fld"><span>${x.id && sdone(x) ? 'Started at' : 'Start at'}</span><input name="from" type="number" inputmode="numeric" min="1" value="${x.from || 1}"></label><label class="fld"><span>Last one in the book</span><input name="to" type="number" inputmode="numeric" value="${x.to || ''}" placeholder="120"></label></div>
      <div class="fld"><span>Which days</span><div class="hdays">${DAYS.map(d => `<button type="button" data-d="${d}" class="${days.includes(d) ? 'on' : ''}">${d}</button>`).join('')}</div></div>
      <div class="grid2"><label class="fld"><span>Time (optional)</span><input name="time" type="time" value="${E(x.time || '')}"></label><label class="fld"><span>Minutes</span><input name="min" type="number" inputmode="numeric" value="${x.min || ''}"></label></div><label class="fld"><span>Note for the day (optional)</span><input name="note" value="${E(x.note || '')}" placeholder="Do the odds, then check"></label>
      <details class="hdet"${x.credit || x.mark ? ' open' : ''}><summary>High school credit</summary><div class="grid2"><label class="fld"><span>Credit</span><input name="credit" value="${E(x.credit || '')}" placeholder="1.0" inputmode="decimal"></label><label class="fld"><span>Final grade</span><input name="mark" value="${E(x.mark || '')}" placeholder="A"></label></div></details>
      <button class="btn w a" id="sv">Save</button>${x.id ? `<button class="btn w ghost" id="pz" style="margin-top:8px">${x.stop ? 'Start it again' : 'Pause this subject'}</button><button class="btn w ghost" id="rm" style="margin-top:8px">Delete</button>` : ''}`, (s, close) => {
      const un = s.querySelector('[name=unit]'), sh = () => { s.querySelector('#rng').style.display = un.value === 'none' ? 'none' : ''; }; un.onchange = sh; sh();
      s.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const i = days.indexOf(b.dataset.d); i < 0 ? days.push(b.dataset.d) : days.splice(i, 1); b.classList.toggle('on'); });
      s.querySelector('#sv').onclick = () => { const f = U.form(s); if (!f.name) return U.toast('Give it a name'); if (!days.length) return U.toast('Pick at least one day'); H.put('h.subj', { id: x.id, who: x.who, name: f.name, ic: sic(f.name), book: f.book, unit: f.unit, per: Math.max(1, +f.per || 1), from: Math.max(1, +f.from || 1), to: +f.to || '', days: DAYS.filter(d => days.includes(d)), time: f.time, min: +f.min || 0, note: f.note, credit: f.credit, mark: f.mark, stop: !!x.stop }); close(); draw(); };
      const pz = s.querySelector('#pz'), rm = s.querySelector('#rm'); if (pz) pz.onclick = () => { H.put('h.subj', { id: x.id, stop: !x.stop }); close(); }; if (rm) rm.onclick = () => { H.del('h.subj', x.id); close(); U.toast('Deleted', { act: 'Undo', fn: () => H.undel('h.subj', x.id) }); }; });
  }
  function copySheet() { const S = H.list('h.subj').filter(x => x.who === fs.kid); U.sheet(`<h2>Copy ${S.length} subjects to…</h2>${KID.filter(k => k.id !== fs.kid).map(k => `<button class="btn w" data-k="${k.id}" style="margin-bottom:8px">${E(k.n)}</button>`).join('')}<p class="note">Everyone keeps their own place in the book.</p>`, (s, close) => { s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { S.forEach(x => { const c = Object.assign({}, x); ['id', '_t', '_c', 'sort'].forEach(z => delete c[z]); H.put('h.subj', Object.assign(c, { who: b.dataset.k })); }); fs.kid = b.dataset.k; close(); draw(); }); }); }
  // ---- Kids and school days
  const GR = ['', 'K', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  function vKids() { return `<div class="day"><div><h2>Kids + school days</h2></div><div class="fnav"><button data-ftab="more">‹ Back</button></div></div><div class="card">${KID.map(k => `<div class="li"><span class="av" style="--k:${k.c}">${E(k.n[0] || '?')}</span><div class="tx"><b>${E(k.n)}</b><small>${k.grade || k.grade === 0 ? (k.grade === 'K' ? 'Kindergarten' : 'Grade ' + k.grade) : gradeOf(k) != null ? (gradeOf(k) ? 'Grade ' + gradeOf(k) : 'Kindergarten') : 'Add a grade'}</small></div><button class="hsb alt sm" data-x="kid" data-id="${k.id}">Edit</button></div>`).join('')}<button class="hsb" data-x="kid" style="margin-top:10px">+ Add a kid</button></div><div class="card"><h3>Our school year</h3><p>${DAYS.map(d => DN[d]).join(', ')}<br>${meta.weeks.length} weeks, starting ${fmt(parse(meta.weeks[0]), { month: 'long', day: 'numeric', year: 'numeric' })}${ST ? '<br>' + E(STN) : ''}</p><button class="hsb alt" data-x="year">Change</button></div>`; }
  function kidSheet(k, done0) { const c0 = k ? k.c : KC[KID.length % 8]; let c = c0; U.sheet(`<h2>${k ? 'Edit ' + E(k.n) : 'Add a kid'}</h2><label class="fld"><span>Name</span><input name="name" value="${E(k ? k.n : '')}"></label><label class="fld"><span>Grade this year</span><select name="grade">${GR.map(g => `<option value="${g}" ${k && String(k.grade == null ? '' : k.grade) === String(g) ? 'selected' : ''}>${g === '' ? 'Go by birthday' : g === 'K' ? 'Kindergarten' : 'Grade ' + g}</option>`).join('')}</select></label><div class="fld"><span>Color</span><div class="hcol">${KC.map(x => `<button type="button" data-c="${x}" class="${x === c0 ? 'on' : ''}" style="background:${x}" aria-label="Color"></button>`).join('')}</div></div><button class="btn w a" id="sv">Save</button>${k && KID.length > 1 ? '<button class="btn w ghost" id="rm" style="margin-top:8px">Remove from school</button>' : ''}`, (s, close) => { s.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { c = b.dataset.c; s.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); }); s.querySelector('#sv').onclick = () => { const f = U.form(s); if (!f.name) return; let pid = k && k.pid; if (pid) { if (nm(pid) !== f.name) H.put('fam.people', { id: pid, name: f.name }); } else { const m = ppl.find(p => p.name.toLowerCase() === f.name.toLowerCase()); pid = m ? m.id : H.put('fam.people', { name: f.name }).id; } H.put('h.kids', { id: k && k.id, name: f.name, pid, grade: f.grade, c }); close(); done0 ? done0() : restart(); }; const rm = s.querySelector('#rm'); if (rm) rm.onclick = () => { if (!rm.dataset.a) { rm.dataset.a = 1; rm.textContent = 'Tap again. Their records are kept 30 days.'; return; } if (!H.get('h.kids', k.id)) H.put('h.kids', { id: k.id, name: k.n }); H.del('h.kids', k.id); close(); restart(); }; }); }
  function yearSheet(first) { let days = first ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] : DAYS.slice(); const sd = made ? SET.start || iso(now) : meta.weeks[0]; U.sheet(`<h2>Your school year</h2><div class="fld"><span>School days</span><div class="hdays">${ALLD.map(d => `<button type="button" data-d="${d}" class="${days.includes(d) ? 'on' : ''}">${d}</button>`).join('')}</div></div>${made ? `<div class="grid2"><label class="fld"><span>First day</span><input type="date" name="start" value="${E(sd)}"></label><label class="fld"><span>Weeks of school</span><input type="number" inputmode="numeric" name="weeks" value="${SET.weeks || 36}"></label></div>` : ''}<label class="fld"><span>State</span><select name="state"><option value="">Pick one</option>${Object.entries(STATES).map(([a, b]) => `<option value="${a}" ${a === (SET.state || (typeof ST === 'string' ? ST : '')) ? 'selected' : ''}>${b}</option>`).join('')}</select></label><div class="grid2"><label class="fld"><span>Days you need</span><input type="number" inputmode="numeric" name="needDays" value="${E(SET.needDays || '')}" placeholder="180"></label><label class="fld"><span>Hours you need</span><input type="number" inputmode="numeric" name="needHours" value="${E(SET.needHours || '')}" placeholder="Leave blank if none"></label></div><p class="note" style="margin-bottom:10px">Every state is different. Check yours, then put its numbers here and we’ll keep count.</p><button class="btn w a" id="sv">Save</button>`, (s, close) => { s.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const i = days.indexOf(b.dataset.d); i < 0 ? days.push(b.dataset.d) : days.splice(i, 1); b.classList.toggle('on'); }); s.querySelector('#sv').onclick = () => { const f = U.form(s); if (!days.length) return U.toast('Pick at least one day'); H.setting('h.setup', Object.assign(f, { days: ALLD.filter(d => days.includes(d)) })); close(); restart(); }; }); }
  function reqCard(dn) { let days = 0; for (let n = 1; n <= meta.weeks.length; n++) dIn(n).forEach(d => { if (ratio(n, d) > 0) days++; }); const nd = +SET.needDays, nh = +SET.needHours, hr = Math.round(mins(KID[0].id) / 60); return `<div class="card"><h3>${ST ? E(STN) + ' checklist' : 'Days and hours'}</h3><div class="stats"><div><b>${days}</b><small>days${nd ? ' of ' + nd : ' of school'}</small>${nd ? `<div class="bar" style="--k:#3BA272"><i style="width:${Math.min(100, days / nd * 100)}%"></i></div>` : ''}</div><div><b>${hr}</b><small>hours${nh ? ' of ' + nh : ' logged'}${KID.length > 1 ? ' (' + E(KID[0].n) + ')' : ''}</small>${nh ? `<div class="bar" style="--k:#8FB3E8"><i style="width:${Math.min(100, hr / nh * 100)}%"></i></div>` : ''}</div></div>${KID.some(k => music(k.id)) ? `<p class="note">Includes practice from heaps Music: ${KID.filter(k => music(k.id)).map(k => E(k.n) + ' ' + (music(k.id) / 60).toFixed(1) + ' hours').join(', ')}</p>` : ''}${nd || nh ? '' : '<button class="hsb alt sm" data-x="year" style="margin-top:10px">Set what your state needs</button>'}</div>`; }
  // ---- Supplies and library
  function supView(full) { const A = H.list('h.sup'), L = (k, t, ph) => `<div class="card"><h3>${t}</h3>${A.filter(x => x.k === k).map(x => `<div class="row" data-x="sup" data-id="${x.id}"><span class="tx"><b style="${x.v ? 'opacity:.45;text-decoration:line-through' : ''}">${E(x.t)}</b></span><span class="ck${x.v ? ' on' : ''}" style="--k:#7BC6A4"></span></div>`).join('')}<div class="hadd"><input data-sup="${k}" placeholder="${ph}" aria-label="${t}"><button class="hsb" data-x="supadd" data-id="${k}">Add</button></div></div>`; return (full ? '<div class="day"><div><h2>Prep</h2><small>What to gather, borrow and print</small></div></div>' : '<div class="sec">Our lists</div>') + L('s', 'Supplies', 'Air-dry clay') + L('b', 'Library holds', 'Charlotte’s Web') + L('p', 'To print', 'Map of Oregon') + (A.some(x => x.v) ? '<button class="hsb alt" data-x="supclr" style="width:100%">Clear what’s done</button>' : ''); }
  // ---- Kid view: one kid's day, big and simple. A quick sum gets a grown-up back out.
  function klock() { if (H.demo && !window._kl) return ''; try { return window._kl || localStorage.getItem('heaps.hs.kid') || ''; } catch (e) { return window._kl || ''; } }
  function kidMode() {
    const K = KID.find(k => k.id === klock()); if (!K) { try { localStorage.removeItem('heaps.hs.kid'); } catch (e) { } window._kl = ''; return draw(); } fs.kid = K.id; fs.n = cur.n; fs.d = cur.d;
    const r = itemsFor(cur.n, cur.d, K.id).filter(x => !x.nock), dn = r.filter(x => isDone(cur.n, cur.d, x.k, K.id)).length;
    let stars = 0; for (let n = 1; n <= cur.n; n++) dIn(n).forEach(d => { const q = itemsFor(n, d, K.id).filter(x => !x.nock); if (q.length && dateOf(n, d) <= now && q.every(x => isDone(n, d, x.k, K.id))) stars++; });
    document.getElementById('main').innerHTML = `<div class="kmh" style="--k:${K.c}"><h2>Hi, ${E(K.n)}!</h2><p>${!r.length ? 'No school today. Go play!' : dn === r.length ? 'You did it all. Amazing!' : dn ? r.length - dn + ' to go' : r.length + ' things today'}</p><div class="kms">${icon('star')}<b>${stars}</b> star day${stars === 1 ? '' : 's'}</div></div>${kidRows(cur.n, cur.d, K.id)}<div class="card"><h3>I wonder…</h3><div class="hadd"><input id="wqn" placeholder="Ask anything" aria-label="A question"><button class="hsb" data-x="wadd">Save</button></div></div><button class="hsb alt" data-x="kidout" style="width:100%">Grown-ups</button>`;
    document.getElementById('tabs').innerHTML = ''; document.body.classList.add('klock');
  }
  function kidOut() { const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4); U.sheet(`<h2>Grown-ups only</h2><label class="fld"><span>What is ${a} × ${b}?</span><input name="z" inputmode="numeric"></label><button class="btn w a" id="sv">Open</button>`, (s, close) => { s.querySelector('#sv').onclick = () => { if (+U.form(s).z !== a * b) return U.toast('Not quite'); window._kl = ''; try { localStorage.removeItem('heaps.hs.kid'); } catch (e) { } document.body.classList.remove('klock'); close(); draw(); }; }); }
  function offSheet() { const id = iso(dateOf(fs.n, fs.d)); if (H.get('h.off', id)) { H.del('h.off', id); return draw(); } U.sheet(`<h2>No school ${id === iso(now) ? 'today' : 'on ' + fmt(dateOf(fs.n, fs.d), { weekday: 'long' })}?</h2><p style="margin:0 0 12px">Your own books pick up where they left off, so nobody falls behind. Lessons from a written plan wait for you under “Catch up” on the next school day.</p>${['Sick day', 'Field trip', 'Holiday', 'Just need a break'].map(w => `<button class="btn w ghost" data-w="${w}" style="margin-bottom:8px">${w}</button>`).join('')}`, (s, close) => { s.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { H.put('h.off', { id, why: b.dataset.w }); close(); draw(); }); }); }
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-cu]'); if (c) { e.stopImmediatePropagation(); const [n, d, k] = c.dataset.cu.split('|'); setDone(+n, d, k, fs.kid, !isDone(+n, d, k, fs.kid)); return draw(); }
    const t = e.target.closest('[data-x]'); if (!t || !t.closest('#main')) return; const x = t.dataset.x, id = t.dataset.id, val = q => { const i = document.querySelector(q); return i ? i.value.trim() : ''; }; e.stopImmediatePropagation();
    ({ off: offSheet, life: lifeSheet, subj: () => subjSheet(id && H.get('h.subj', id)), copy: copySheet, kid: () => kidSheet(KID.find(k => k.id === id)), year: () => yearSheet(), kidout: kidOut, wq: () => wqSheet(H.get('h.wonder', id)),
      wadd: () => { const q = val('#wqn'); if (!q) return; H.put('h.wonder', { q, who: fs.kid, date: iso(now) }); toast('Great question. Saved!'); draw(); }, wpick: () => { const A = H.list('h.wonder').filter(z => !z.ans); wqSheet(A[Math.floor(Math.random() * A.length)]); },
      sup: () => { const r = H.get('h.sup', id); H.put('h.sup', { id, v: !r.v }); draw(); }, supadd: () => { const v = val(`[data-sup="${id}"]`); if (!v) return; H.put('h.sup', { k: id, t: v }); draw(); }, supclr: () => { H.list('h.sup').filter(z => z.v).forEach(z => H.del('h.sup', z.id)); draw(); },
      kidlock: () => { const go = k => { window._kl = k; try { if (!H.demo) localStorage.setItem('heaps.hs.kid', k); } catch (er) { } draw(); scrollTo(0, 0); }; if (KID.length === 1) return go(KID[0].id); U.sheet(`<h2>Who’s using this phone?</h2>${KID.map(k => `<button class="btn w" data-k="${k.id}" style="margin-bottom:8px;background:${k.c};color:var(--ink)">${E(k.n)}</button>`).join('')}<p class="note">They’ll see only their own day. A quick times-table question brings you back.</p>`, (s, close) => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { close(); go(b.dataset.k); })); } }[x] || (() => { }))();
  }, true);
  document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.target.id === 'wqn') document.querySelector('[data-x=wadd]').click(); else if (e.target.dataset && e.target.dataset.sup) document.querySelector(`[data-x=supadd][data-id="${e.target.dataset.sup}"]`).click(); });
  // first open with nothing set up yet
  function welcome() {
    const m = document.getElementById('main'), K = () => H.list('h.kids'); document.getElementById('tabs').innerHTML = '';
    const go = () => { m.innerHTML = `<div class="hero" style="--c:#2E8C7A"><div class="hsc"><img src="img/t9.webp" alt=""></div><div class="hpn"><h3>Let’s set up your school</h3><div>Add your kids and your school days. Then add each kid’s books, and every day plans itself.</div></div></div><div class="card"><h3>Who’s doing school?</h3>${K().map(k => `<div class="li"><span class="av" style="--k:${k.c}">${E(k.name[0])}</span><div class="tx"><b>${E(k.name)}</b><small>${k.grade ? (k.grade === 'K' ? 'Kindergarten' : 'Grade ' + k.grade) : ''}</small></div></div>`).join('')}<button class="hsb${K().length ? ' alt' : ''}" id="wk" style="margin-top:8px">+ Add a kid</button></div>${K().length ? '<button class="hsb" id="wy" style="width:100%">Next: school days</button>' : ''}<p class="note" style="text-align:center">Ordered a plan from us? It shows up here as soon as it’s ready.</p>`; document.getElementById('wk').onclick = () => { KID.length = K().length; kidSheet(null, go); }; const y = document.getElementById('wy'); if (y) y.onclick = () => yearSheet(1); };
    go(); H.on(w => { if (w === 'remote' && P('meta')) location.reload(); });
  }
  const pctx = () => ({ D0, DZ, first, last, H, meta, W, TH, KID, col, dateOf, fmt, parse, cur });
  const vPrints = () => window.HSPrint ? window.HSPrint.view(pctx()) : '<div class="card">Loading printables…</div>';
  const V = { prints: vPrints, today: vToday, week: vWeek, port: vPort, trips: vTrips, keys: vKeys, briefs: vBriefs, work: vWork, year: vYear, prep: vPrep, more: vMore, subj: vSubj, kids: vKids, wonder: vWonder };
  const FT = [['today', 'sun', 'Today'], ['week', 'cal', 'Week'], ['year', 'grow', 'Year'], ['prep', 'printer', 'Prep'], ['more', 'users', 'Grown-ups']];
  function draw() {
    hasM = {};
    if (klock()) { kidMode(); return loadThumbs(); }
    document.getElementById('main').innerHTML = (V[fs.tab] || vToday)();
    loadThumbs();
    document.getElementById('tabs').innerHTML = FT.map(t => `<button data-ftab="${t[0]}" class="${t[0] === (['port', 'trips', 'keys', 'briefs', 'work', 'prints', 'subj', 'kids', 'wonder'].includes(fs.tab) ? 'more' : fs.tab) ? 'on' : ''}">${icon(t[1])}${t[2]}</button>`).join('');
    fsave();
  }
  function step(n, d, k) { const z = meta.weeks.length * 7 - 1, i = (n - 1) * 7 + ALLD.indexOf(d); for (let j = i + k; j >= 0 && j <= z; j += k) { const a = Math.floor(j / 7) + 1, b = ALLD[j % 7]; if (dIn(a).includes(b)) return { n: a, d: b }; } return { n, d }; }
  // take over clicks before the demo's handler
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-ftab],[data-kid],[data-ago],[data-fck],[data-fwk],[data-wedit],[data-wcell],[data-wreset],[data-fd],[data-fw],[data-ft],[data-go],[data-href],[data-grec],[data-plan],[data-tab],[data-ck],[data-t]'); if (!t) return;
    e.stopImmediatePropagation();
    const ds = t.dataset;
    if (!ds.fd) fs.gap = null;
    if (ds.ftab || ds.tab) { fs.tab = ds.ftab || ds.tab; draw(); scrollTo({ top: 0 }); return; }
    if (ds.ago) { const [n, d, k] = ds.ago.split('|'); fs.n = +n; fs.d = d; if (k) fs.kid = k; fs.all = false; fs.tab = 'today'; fsave(); draw(); scrollTo({ top: 0 }); return; }
    if (ds.kid) { fs.all = ds.kid === '*'; if (!fs.all) fs.kid = ds.kid; draw(); if (fs.all) scrollTo({ top: 0 }); return; }
    if (ds.fck) { const k = key(fs.n, fs.d, ds.fck, fs.kid), on = isDone(fs.n, fs.d, ds.fck, fs.kid); setDone(fs.n, fs.d, ds.fck, fs.kid, !on); draw(); if (!on) cheer(); return; }
    if (ds.wedit) { wEdit = !wEdit; draw(); return; }
    if (ds.wcell) { const [d, kk] = ds.wcell.split('|'), on = itemsFor(fs.n, d, fs.kid).some(x => x.k === kk); setDay(fs.n, fs.kid, kk, d, !on); draw(); return; }
    if (ds.wreset) { const R = H.get('h.mov', 'w' + fs.n); if (R) { const o = JSON.parse(JSON.stringify(R)); delete o[fs.kid]; H.put('h.mov', o); } draw(); return; }
    if (ds.fwk) { const [d, kk] = ds.fwk.split('|'), on = isDone(fs.n, d, kk, fs.kid); setDone(fs.n, d, kk, fs.kid, !on); draw(); return; }
    if (ds.fd) {
      const v = +ds.fd, G = fs.gap; fs.gap = null;
      if (!v) { fs.n = cur.n; fs.d = cur.d; } else if (G) Object.assign(fs, v > 0 ? G.next : G.prev);
      else { const a = { n: fs.n, d: fs.d }, b = step(fs.n, fs.d, v), g = gapOf(v > 0 ? a : b, v > 0 ? b : a); if (g) fs.gap = g; else Object.assign(fs, b); }
      draw(); return;
    }
    if (ds.fw) { fs.n = Math.max(1, Math.min(meta.weeks.length, fs.n + +ds.fw)); if (!dIn(fs.n).includes(fs.d)) fs.d = first(fs.n); draw(); return; }
    if (ds.ft) { const t0 = (W(fs.n).info || {}).theme + +ds.ft; const n = meta.weeks.findIndex((_, i) => (W(i + 1).info || {}).theme === t0); if (n >= 0) { fs.n = n + 1; fs.d = first(n + 1); } draw(); return; }
    if (ds.go) { fs.all = false; const [n, d] = ds.go.split('|'); fs.n = +n; fs.d = d; fs.tab = 'today'; draw(); scrollTo({ top: 0 }); return; }
    if (ds.href) { location.href = ds.href; return; }
    if (ds.grec) { yearRecord(); return; }
  }, true);
  H.on && H.on(w => { if (w === 'status') return; const a = document.activeElement; if (w === 'remote' && a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; pfRead(); draw(); });
  const st2 = document.createElement('style');
  st2.textContent = `.fnav{display:flex;gap:6px}.fnav button{min-width:40px;height:38px;border:2px solid var(--ink);border-radius:12px;background:#fff;font:700 15px Fredoka,sans-serif;padding:0 10px}.fnav button:disabled{opacity:.3}
  .kids.kn{display:flex;overflow-x:auto;scrollbar-width:none;padding:2px}.kids.kn button{flex:1 0 auto;padding:7px 14px 7px 7px}.rc.off{background:repeating-linear-gradient(45deg,#ddd6ca 0 3px,#fff 3px 6px)}.fth{border-top:8px solid var(--c)}.hero.lt .hpn{color:var(--ink)}.fth h3{margin:2px 0 4px}.fbig{font-style:italic;opacity:.8;margin:0 0 6px}.fth details{border-top:1px solid var(--line);margin-top:8px;padding-top:6px}.fth summary{font:700 14.5px Fredoka,sans-serif;cursor:pointer}.fth ol{padding-left:20px}
  .row.nock{cursor:default;opacity:.85}.row .tx p{margin:2px 0 0;font-size:14px}.note{font-size:13px;opacity:.7}
  .fwk{width:100%;border-collapse:collapse;font-size:13.5px}.fwk th{font:700 12px Fredoka,sans-serif;color:var(--mute);padding:4px}.fwk td{border-top:1px solid var(--line);padding:6px 4px;text-align:center}.fwk td:first-child{text-align:left}.fwk .ck{width:26px;height:26px;border-radius:8px;display:inline-grid;cursor:pointer}.wed{display:flex;align-items:center;gap:10px;margin:0 2px 10px;flex-wrap:wrap}.wed button{font:700 14px Fredoka,sans-serif;border:2px solid var(--ink,#1d1b2e);background:#fff;border-radius:999px;padding:7px 16px;cursor:pointer}.wed.on button[data-wedit]{background:var(--ink,#1d1b2e);color:#fff}.wed .wrs{border-color:#ccc;color:#8a8696}.wed small{color:var(--mute)}.fwk .wc{width:28px;height:28px;border-radius:8px;display:inline-grid;place-items:center;cursor:pointer;border:2px dashed #c9c4d4;color:#b4aec2;font:700 15px Fredoka,sans-serif}.fwk .wc.in{border:2px solid var(--k);background:var(--k);color:#fff}
  .rib{display:flex;gap:3px;overflow-x:auto;padding:2px 0 8px}.rw{display:grid;gap:3px}.rc{width:14px;height:14px;border-radius:4px;border:0;padding:0;background:color-mix(in srgb,var(--c) 18%,#fff)}.rc.part{background:color-mix(in srgb,var(--c) 55%,#fff)}.rc.full{background:var(--c)}.rc.now{outline:2px solid var(--ink);outline-offset:1px}
  .hub button[data-href]{cursor:pointer}
  .how{margin-top:8px;font-size:15px}.how summary{display:inline-block;font:700 14px Fredoka,sans-serif;border:2px solid var(--ink);border-radius:99px;padding:7px 14px;cursor:pointer;list-style:none;background:#fff}.how summary::-webkit-details-marker{display:none}.how[open] summary{background:#FFF1CF}.how div{padding:6px 0 4px;line-height:1.5}.how ul,.how ol{margin:4px 0 8px;padding-left:22px}.how li{margin:4px 0}.row .tx .how p{font-size:15px;margin:6px 0}.how .hb{display:inline;font:700 15px inherit;font-family:inherit}.how a{text-decoration:underline;color:inherit;font-weight:700}
  .pgs{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start;margin:8px 0 2px}.pgs .pgt{width:84px}.pgs.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));align-items:start}.pgs.grid .pgt{width:100%}.pgt{background:none;border:0;padding:0;font:inherit;color:inherit;text-align:left;cursor:pointer;min-width:0}.pgt img{display:block;width:100%;aspect-ratio:8.5/11;object-fit:cover;background:#fff;border:1.5px solid #bdb6a8;border-radius:7px}.pgt span{display:block;font:600 13px/1.25 Fredoka,sans-serif;margin-top:4px}
  .pgv{display:flex!important;flex-direction:column;background:#f3efe6!important}.pgv .pfovt{color:#222;background:#fff}.pgv .pgi{flex:1;min-height:0;overflow:auto;padding:8px;-webkit-overflow-scrolling:touch}.pgv .pgi img{display:block;margin:0 auto;width:100%;max-width:820px;height:auto;max-height:none;background:#fff}.pgv.big .pgi img{width:230%;max-width:1900px;margin:0}.pgw{text-align:center;padding:40px 20px;color:#222}.pgn{display:flex;justify-content:space-between;gap:10px;padding:10px 14px max(10px,env(safe-area-inset-bottom));background:#fff}.pgn button{font:700 16px Fredoka,sans-serif;min-height:44px;padding:0 16px;border:2px solid #222;border-radius:12px;background:#fff;color:#222}.pgn button:disabled{opacity:.3}

  .pfadd{border:2px solid var(--ink);border-radius:12px;background:#F2C94C;font:700 15px Fredoka,sans-serif;padding:8px 14px;box-shadow:3px 3px 0 var(--ink)}
  .pff label{display:block;font:600 13px Fredoka,sans-serif;margin-top:10px}.pff input,.pff select,.pff textarea{display:block;width:100%;margin-top:4px;border:2px solid var(--line);border-radius:10px;padding:9px;font-size:15px;font-family:inherit;box-sizing:border-box}
  .pff input[hidden]{display:none}
  .pfrow{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:8px}@media(max-width:560px){.pfrow{grid-template-columns:1fr 1fr}.pfrow label:first-child:nth-last-child(3){grid-column:1/-1}}.pfrow>*{min-width:0}.pfpick{display:block!important;text-align:center;border:2px dashed var(--ink)!important;border-radius:14px;padding:16px;font:700 16px Fredoka,sans-serif!important;cursor:pointer;background:#FFF8E5}
  .pfprev{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.pfprev img{width:64px;height:64px;object-fit:cover;border-radius:8px;border:2px solid var(--ink)}
  .pfbtns{display:flex;gap:8px;margin-top:12px}.pfbtns button{border:2px solid var(--ink);border-radius:12px;background:#fff;font:700 15px Fredoka,sans-serif;padding:9px 16px}.pfbtns .go{background:var(--ink);color:#fff}.pfbtns .warn{border-color:#C0392B;color:#C0392B}.pferr{color:#C0392B;font-weight:600}
  .pftodo{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.pftodo button{border:1.5px solid var(--line);background:#fff;border-radius:99px;padding:5px 11px;font:600 12.5px inherit;font-family:inherit;text-align:left}.pftodo button.got{background:color-mix(in srgb,var(--c) 22%,#fff);border-color:var(--c)}
  .pft{margin:0 0 12px;background:#fff;border:2px solid var(--ink);border-radius:18px;box-shadow:4px 4px 0 var(--c);overflow:hidden}
  .pft button{font-family:inherit;color:inherit;text-align:left}.pfthd{display:flex;align-items:center;gap:14px;width:100%;border:0;background:none;padding:12px 14px;min-height:84px}
  .pfcv{width:60px;height:60px;flex:none;border-radius:14px;overflow:hidden;background:color-mix(in srgb,var(--c) 45%,#fff)}.pfcv img{width:100%;height:100%;object-fit:cover;display:block}
  .pfnm{flex:1;min-width:0}.pfnm b{display:block;font:700 19px/1.2 Fredoka,sans-serif}.pfnm small{display:block;font-size:13.5px;opacity:.7}
  .pfch{font:700 24px/1 Fredoka,sans-serif;opacity:.5;transition:transform .15s}[aria-expanded="true"]>.pfch{transform:rotate(90deg)}
  .pfin{border-top:2px solid var(--line)}.pfit+.pfit{border-top:1.5px solid var(--line)}.pfrw{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;padding:10px 14px;min-height:64px}
  .pfrw>span:not(.pfno){flex:1;min-width:0}.pfrw img,.pfno{width:44px;height:44px;flex:none;border-radius:10px;object-fit:cover;background:color-mix(in srgb,var(--c) 28%,#fff)}.pfrw b{display:block;font-weight:700;font-size:15.5px;line-height:1.25}.pfrw small{font-size:13px;opacity:.7}
  .pfmore{padding:0 14px 16px}.pfmore p{margin:0 0 12px;font-size:15.5px;line-height:1.5}.pfphs{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.pfphs button{border:0;padding:0;background:var(--line);border-radius:12px;overflow:hidden;aspect-ratio:1}.pfphs img{width:100%;height:100%;object-fit:cover;display:block}
  .pfmore .mini{border:1.5px solid var(--line);opacity:.75}.pfit .pff{border:0;border-radius:0;box-shadow:none;margin:0;padding:4px 14px 16px}.pfx{position:relative;display:inline-block}.pfx button{position:absolute;top:-6px;right:-6px;width:32px;height:32px;border:2px solid var(--ink);border-radius:99px;background:#fff;font-size:14px;line-height:1;padding:0;text-align:center}
  .pfadds{border-top:1.5px solid var(--line);padding:12px 14px 14px}.pfadds small{display:block;font-size:13.5px;opacity:.7;margin-bottom:8px}.pfadds button{display:block;width:100%;border:1.5px dashed var(--line);background:none;border-radius:12px;padding:10px 12px;margin-top:6px;font-weight:600;font-size:14.5px}
  .pfov{position:fixed;inset:0;z-index:60;background:rgba(15,12,20,.94);display:flex;flex-direction:column}.pfovt{display:flex;align-items:center;gap:10px;color:#fff;padding:12px 14px;font:15px Fredoka,sans-serif}.pfovt span{opacity:.7;flex:1}.pfovt button{background:#fff;border:0;border-radius:99px;width:36px;height:36px;font-size:17px}
  .pfovi{flex:1;display:flex;align-items:center;justify-content:center;padding:0 8px 20px;min-height:0}.pfovi img{max-width:100%;max-height:100%;object-fit:contain;border-radius:6px}
  .pfnav{position:absolute;top:50%;width:44px;height:60px;border:0;border-radius:12px;background:rgba(255,255,255,.18);color:#fff;font-size:32px}.pfnav.l{left:8px}.pfnav.r{right:8px}
  
  .gtiles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}.gt{position:relative;border:2px solid var(--ink);border-radius:18px;background:color-mix(in srgb,var(--c) 30%,#fff);box-shadow:4px 4px 0 var(--ink);padding:14px;text-align:left;display:flex;flex-direction:column;gap:2px;font-family:inherit;overflow:hidden;cursor:pointer}
  .gt svg{width:30px;height:30px;margin-bottom:6px}.gt b{font:700 16px Fredoka,sans-serif}.gt small{font-size:12.5px;opacity:.7}
  .gt.wd{grid-column:span 2}.gt.big{grid-column:span 2;min-height:150px;justify-content:flex-end;background:var(--ink);color:#fff;padding:0}.gt.big img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.gt.big span{position:relative;display:block;padding:14px;background:linear-gradient(transparent,rgba(0,0,0,.75))}.gt.big b{font-size:20px;display:block}.gt.big small{opacity:.9;display:block}.gt:last-child:nth-child(even){grid-column:span 2}
  .gwk{border-top:8px solid var(--c)}.gwk h3{margin:2px 0 8px}.gst{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}.gst div{background:color-mix(in srgb,var(--c) 16%,#fff);border-radius:12px;padding:8px 4px}.gst b{display:block;font:700 20px Fredoka,sans-serif}.gst small{font-size:11.5px;opacity:.7}.gsup{font-size:14px;margin:10px 0 0}
  .gd{background:#fff;border:2px solid var(--line);border-radius:16px;margin-top:10px;overflow:hidden}.gd summary{list-style:none;display:flex;align-items:center;gap:12px;padding:14px;cursor:pointer}.gd summary::-webkit-details-marker{display:none}.gd summary svg{width:28px;height:28px;flex:none}.gd summary span{flex:1}.gd summary b{display:block;font:700 16px Fredoka,sans-serif}.gd summary small{font-size:12.5px;opacity:.65}.gd summary:after{content:"+";font:700 22px Fredoka,sans-serif;transition:transform .2s}.gd[open] summary:after{transform:rotate(45deg)}
  .gdb{padding:0 14px 14px;font-size:14.5px}.gdb h4{font:700 15px Fredoka,sans-serif;margin:12px 0 6px}.gdb p{margin:8px 0}.gstd{background:#FAF6EE;border-radius:12px;padding:8px 12px;margin:6px 0}.gstd b{font:700 13.5px Fredoka,sans-serif}.gstd ul{margin:4px 0;padding-left:18px}.gstd li{margin:2px 0}
  .gtest{display:grid;gap:6px;margin:8px 0}.gtest div{background:#FAF6EE;border-radius:12px;padding:8px 12px}.gtest b{font:700 15px Fredoka,sans-serif;margin-right:6px}.gtest small{font-size:13px}
  .glinks{display:flex;flex-wrap:wrap;gap:6px}.glinks a{border:1.5px solid var(--ink);border-radius:99px;padding:4px 11px;font-size:13px;font-weight:600;color:inherit;text-decoration:none}.gnow{background:#FFF4D6;border-radius:8px}.gtcap{margin-top:8px;border:1.5px solid var(--ink);background:#fff;border-radius:99px;padding:5px 12px;font:600 13px inherit;font-family:inherit}
  
  .tabs{padding-left:max(4px,env(safe-area-inset-left))!important;padding-right:max(4px,env(safe-area-inset-right))!important}.tabs button{min-width:0;font-size:clamp(10.5px,3vw,12.5px)!important;white-space:nowrap;letter-spacing:-.01em}.tabs button svg{flex:none}
  .pps{display:flex;gap:6px;overflow-x:auto;padding:2px 0 4px;scrollbar-width:none}.pps button{flex:none;border:2px solid var(--ink);border-radius:99px;background:#fff;padding:7px 13px;font:700 14px Fredoka,sans-serif}.pps button.on{background:var(--ink);color:#fff}
  .ppimg{display:block;width:100%;border:2px solid var(--line);border-radius:12px;background:#fff;padding:0;overflow:hidden;margin:0 0 10px;cursor:zoom-in;min-height:120px}.ppimg img{display:block;width:100%}
  @media(max-width:520px){.pfrow{grid-template-columns:1fr 1fr}.pfrow label:first-child{grid-column:span 2}}`;
  document.head.appendChild(st2);
  if (EMPTY) { KID.length = 0; return welcome(); }
  noteApp();
  draw();
  // an app left open overnight moves itself to the new day; never while someone is typing
  const rollDay = () => { const t = new Date(); t.setHours(0, 0, 0, 0); if (+t === +now || document.visibilityState === 'hidden') return; const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; now.setTime(+t); Object.assign(cur, { over: false }, find(now)); fs.gap = null; fs.n = cur.n; fs.d = cur.d; pfRead(); draw(); };
  document.addEventListener('visibilitychange', rollDay); addEventListener('pageshow', rollDay); addEventListener('focus', rollDay); setInterval(rollDay, 30000);
})();
