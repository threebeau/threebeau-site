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

  // ---------- Portfolio: photos of her projects, labs, art and writing, by theme ----------
  const PKINDS = ['Project', 'Lab report', 'Art', 'Writing', 'Worksheet', 'Math', 'Field trip', 'Final project'];
  const kindOf = m => /lab|test|experiment/i.test(m) ? 'Lab report' : /paint|draw|portrait|art|mosaic|mask/i.test(m) ? 'Art' : /story|speech|front page|write|poem|letter/i.test(m) ? 'Writing' : /map|chart|worksheet/i.test(m) ? 'Worksheet' : 'Project';
  const caps = t => { const T = TH(t); const out = (T.sessions || []).map(s => ({ ref: `s:${t}:${s.w}:${s.d}`, label: `Wk${s.w} ${s.d}: ${s.make || s.title}`, title: s.title, kind: kindOf(s.make || '') })); if (T.final) out.push({ ref: 'final:' + t, label: 'Final project: ' + T.final, title: T.final, kind: 'Final project' }); if (T.trip && T.trip[0]) out.push({ ref: 'trip:' + t, label: 'Field trip: ' + T.trip[0], title: T.trip[0], kind: 'Field trip' }); return out; };
  let pf = null, pfDel = null, pfBusy = '';
  const thumb = id => `<img data-ph="${E(id)}" alt="" loading="lazy">`;
  function vPort() {
    const all = H.list('h.port'), ct = W(cur.n).info.theme;
    let h = `<div class="day"><div><h2>${E(KID[0].n)}’s portfolio</h2><small>${all.length} ${all.length === 1 ? 'entry' : 'entries'} · ${all.reduce((a, p) => a + (p.photos || []).length, 0)} photos · projects, labs, art and writing</small></div><button class="pfadd" data-pf="new">+ Add</button></div>`;
    if (pf) {
      const f = pf;
      h += `<div class="card pff"><h3>Add to portfolio</h3>
      <label class="pfpick">${f.photos && f.photos.length ? f.photos.length + ' photo' + (f.photos.length > 1 ? 's' : '') + ' ready' : '📷 Take or choose photos'}<input type="file" accept="image/*" multiple id="pffile" hidden></label>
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
    if (ds.pfcap) { const th = +ds.pfcap.split(':')[1], c = caps(th).find(x => x.ref === ds.pfcap); pf = { theme: th, kind: c.kind, title: c.title, ref: c.ref, date: iso(now), photos: [] }; draw(); scrollTo({ top: 0 }); return; }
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
  const V = { today: vToday, week: vWeek, port: vPort, year: vYear, prep: vPrep, more: vMore };
  const FT = [['today', 'sun', 'Today'], ['week', 'cal', 'Week'], ['port', 'star', 'Portfolio'], ['year', 'grow', 'Year'], ['prep', 'printer', 'Prep'], ['more', 'users', 'Grown-ups']];
  function draw() {
    document.getElementById('main').innerHTML = (V[fs.tab] || vToday)();
    if (fs.tab === 'port') loadThumbs();
    document.getElementById('tabs').innerHTML = FT.map(t => `<button data-ftab="${t[0]}" class="${t[0] === fs.tab ? 'on' : ''}">${icon(t[1])}${t[2]}</button>`).join('');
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
  .hub button[data-href]{cursor:pointer}
  .tabs button{font-size:11px}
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
  @media(max-width:520px){.pfrow{grid-template-columns:1fr 1fr}.pfrow label:first-child{grid-column:span 2}}`;
  document.head.appendChild(st2);
  draw();
})();
