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
  const KID = [{ id: 'her', pid: meta.kids.her, c: '#8FB3E8' }, { id: 'kid', pid: meta.kids.kid, c: '#EE7458' }, { id: 'two', pid: meta.kids.two, c: '#7BC6A4' }].map(k => Object.assign(k, { n: nm(k.pid) || ({ her: 'Oldest', kid: 'Middle', two: 'Youngest' })[k.id] }));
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
  const itemsFor = (n, d, who) => { const day = W(n).days[d] || {}; if (who === 'her') return day.her || []; const kid = day.kid || []; return who === 'two' ? kid.filter(x => x.two) : kid.filter(x => !x.two); };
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
    const ks = []; const lab = {}; DAYS.forEach(d => itemsFor(n, d, who).forEach(x => { if (x.nock) return; if (!ks.includes(x.k)) { ks.push(x.k); lab[x.k] = x.l.split(' · ')[0]; } }));
    let h = `<div class="day"><div><h2>Week ${n}</h2><small>${fmt(dateOf(n, 'Mon'), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(n, 'Thu'), { month: 'short', day: 'numeric' })} · ${E(TH(W(n).info.theme).name || '')}</small></div><div class="fnav"><button data-fw="-1" ${n <= 1 ? 'disabled' : ''}>‹</button><button data-fw="1" ${n >= meta.weeks.length ? 'disabled' : ''}>›</button></div></div>`;
    h += `<div class="kids k3">${KID.map(k => `<button data-kid="${k.id}" class="${k.id === who ? 'on' : ''}" style="--k:${k.c}"><span class="av">${E(k.n[0])}</span>${E(k.n)}</button>`).join('')}</div>`;
    h += `<div class="card"><table class="fwk"><tr><th></th>${DAYS.map(d => `<th>${d}</th>`).join('')}</tr>${ks.map(k => `<tr><td><b>${E(lab[k])}</b></td>${DAYS.map(d => { const it = itemsFor(n, d, who).find(x => x.k === k); if (!it) return '<td></td>'; const on = isDone(n, d, k, who); return `<td><span class="ck${on ? ' on' : ''}" data-fwk="${d}|${E(k)}" style="--k:${K.c}"></span></td>`; }).join('')}</tr>`).join('')}</table></div>`;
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
  function vMore() {
    return `<div class="day"><div><h2>Grown-ups</h2><small>Your calendar and the other apps</small></div></div>
    <div class="card"><h3>School calendar</h3>${meta.weeks.map((w, i) => `<div class="li"><div class="tx"><b>Week ${i + 1}</b> · ${fmt(parse(w), { month: 'short', day: 'numeric' })} · ${E(TH(W(i + 1).info.theme).name || '')}</div></div>`).join('')}${(meta.breaks || []).length ? `<p class="note">Break weeks: ${meta.breaks.map(b => fmt(parse(b), { month: 'short', day: 'numeric' })).join(', ')}</p>` : ''}</div>
    <div class="hub"><button data-href="../music/${location.search}">${icon('music')}<b>Music practice</b><small>Piano, guitar and the practice plan</small></button><button data-href="../trips/${location.search}">${icon('out')}<b>Field trips + travel</b><small>In heaps Trips</small></button></div>`;
  }
  const V = { today: vToday, week: vWeek, year: vYear, prep: vPrep, more: vMore };
  function draw() {
    document.getElementById('main').innerHTML = V[fs.tab]();
    document.getElementById('tabs').innerHTML = TABS.map(t => `<button data-ftab="${t[0]}" class="${t[0] === fs.tab ? 'on' : ''}">${icon(t[1])}${t[2]}</button>`).join('');
    fsave();
  }
  const step = (n, d, k) => { let i = (n - 1) * 4 + DAYS.indexOf(d) + k; i = Math.max(0, Math.min(meta.weeks.length * 4 - 1, i)); return { n: Math.floor(i / 4) + 1, d: DAYS[i % 4] }; };
  // take over clicks before the demo's handler
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-ftab],[data-kid],[data-fck],[data-fwk],[data-fd],[data-fw],[data-ft],[data-go],[data-href],[data-plan],[data-tab],[data-ck],[data-t]'); if (!t) return;
    e.stopImmediatePropagation();
    const ds = t.dataset;
    if (ds.ftab || ds.tab) { fs.tab = ds.ftab || ds.tab; draw(); scrollTo({ top: 0 }); return; }
    if (ds.kid) { fs.kid = ds.kid; draw(); return; }
    if (ds.fck) { const k = key(fs.n, fs.d, ds.fck, fs.kid), on = isDone(fs.n, fs.d, ds.fck, fs.kid); H.put('h.done', { id: k, v: !on, at: Date.now() }); draw(); if (!on) toast('Nice! One more done.'); return; }
    if (ds.fwk) { const [d, kk] = ds.fwk.split('|'), on = isDone(fs.n, d, kk, fs.kid); H.put('h.done', { id: key(fs.n, d, kk, fs.kid), v: !on, at: Date.now() }); draw(); return; }
    if (ds.fd) { const v = +ds.fd; if (!v) { fs.n = cur.n; fs.d = cur.d; } else Object.assign(fs, step(fs.n, fs.d, v)); draw(); return; }
    if (ds.fw) { fs.n = Math.max(1, Math.min(meta.weeks.length, fs.n + +ds.fw)); draw(); return; }
    if (ds.ft) { const t0 = W(fs.n).info.theme + +ds.ft; const n = meta.weeks.findIndex((_, i) => W(i + 1).info.theme === t0); if (n >= 0) { fs.n = n + 1; fs.d = 'Mon'; } draw(); return; }
    if (ds.go) { const [n, d] = ds.go.split('|'); fs.n = +n; fs.d = d; fs.tab = 'today'; draw(); scrollTo({ top: 0 }); return; }
    if (ds.href) { location.href = ds.href; return; }
  }, true);
  H.on && H.on(() => draw());
  const st2 = document.createElement('style');
  st2.textContent = `.fnav{display:flex;gap:6px}.fnav button{min-width:40px;height:38px;border:2px solid var(--ink);border-radius:12px;background:#fff;font:700 15px Fredoka;padding:0 10px}.fnav button:disabled{opacity:.3}
  .kids.k3{grid-template-columns:repeat(3,1fr)}.fth{border-top:8px solid var(--c)}.hero.lt .hpn{color:var(--ink)}.fth h3{margin:2px 0 4px}.fbig{font-style:italic;opacity:.8;margin:0 0 6px}.fth details{border-top:1px solid var(--line);margin-top:8px;padding-top:6px}.fth summary{font:700 14.5px Fredoka;cursor:pointer}.fth ol{padding-left:20px}
  .row.nock{cursor:default;opacity:.85}.row .tx p{margin:2px 0 0;font-size:14px}.note{font-size:13px;opacity:.7}
  .fwk{width:100%;border-collapse:collapse;font-size:13.5px}.fwk th{font:700 12px Fredoka;color:var(--mute);padding:4px}.fwk td{border-top:1px solid var(--line);padding:6px 4px;text-align:center}.fwk td:first-child{text-align:left}.fwk .ck{width:26px;height:26px;border-radius:8px;display:inline-grid;cursor:pointer}
  .rib{display:flex;gap:3px;overflow-x:auto;padding:2px 0 8px}.rw{display:grid;gap:3px}.rc{width:14px;height:14px;border-radius:4px;border:0;padding:0;background:color-mix(in srgb,var(--c) 18%,#fff)}.rc.part{background:color-mix(in srgb,var(--c) 55%,#fff)}.rc.full{background:var(--c)}.rc.now{outline:2px solid var(--ink);outline-offset:1px}
  .hub button[data-href]{cursor:pointer}`;
  document.head.appendChild(st2);
  draw();
})();
