/* heaps Music, family mode: the real practice plan from the family vault (m.plan), check-offs in m.done. */
(async function () {
  const H = window.Heaps; if (!H) return;
  await H.start({});
  const M = H.get('m.plan', 'main');
  if (H.status === 'wrongcode' || !M) { document.getElementById('main').innerHTML = `<div class="card"><h3>${H.status === 'wrongcode' ? 'That family code didn’t match' : 'No practice plan yet'}</h3><p>${H.status === 'wrongcode' ? 'Check the link and try again.' : 'Your practice plan hasn’t been added to this family code yet.'}</p></div>`; return; }
  document.title = 'heaps Music';
  const ppl = H.list('fam.people'), nm = id => (ppl.find(p => p.id === id) || {}).name || '';
  const info = H.setting('fam.info'); const hb = document.querySelector('.hd b'); if (hb) hb.textContent = info.name || 'Our house';
  document.querySelectorAll('.pcap,#plan').forEach(e => e.remove());
  const her = nm(M.kids.her) || 'Oldest', his = nm(M.kids.his) || 'Middle';
  KIDS.splice(0, KIDS.length, { id: 'her', n: her, age: 'piano + guitar · 45 min', c: '#7BC6A4' }, { id: 'his', n: his, age: '3 instruments · 10 min', c: '#FFC4B5' });
  if (!['her', 'his'].includes(st.kid)) st.kid = 'her';
  st.plan = 'w36';
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu'];
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmt = (d, o) => d.toLocaleDateString('en-US', o);
  const NW = M.weeks.length, dateOf = (n, d) => add(parse(M.weeks[n - 1]), DAYS.indexOf(d));
  const now = new Date(); now.setHours(0, 0, 0, 0);
  function find(date) { for (let n = 1; n <= NW; n++) for (const d of DAYS) if (iso(dateOf(n, d)) === iso(date)) return { n, d, exact: true }; for (let n = 1; n <= NW; n++) for (const d of DAYS) if (dateOf(n, d) > date) return { n, d }; return { n: NW, d: 'Thu' }; }
  const cur = find(now); const fs = { n: cur.n, d: cur.d };
  const HER = n => M.her[String(n)] || [], HIS = n => M.his[String(n)] || [];
  // her day: long block alternates piano (Mon/Wed) and guitar (Tue/Thu)
  function blocks(n, d, who) {
    if (who === 'her') { const h = HER(n), pLong = d === 'Mon' || d === 'Wed';
      const P = { k: 'piano', ic: 'piano', t: 'Piano · ' + (pLong ? 30 : 15) + ' min', l: h[1] || '', s: [h[2] && 'Songs: ' + h[2], h[3] && 'Warm-up: ' + h[3]].filter(Boolean).join(' · ') };
      const G = { k: 'guitar', ic: 'guitar', t: 'Guitar · ' + (pLong ? 15 : 30) + ' min', l: h[4] || '', s: h[5] ? 'Play: ' + h[5] : '' };
      return pLong ? [P, G] : [G, P]; }
    const h = HIS(n), m = { Mon: ['piano', 'piano', h[1]], Tue: ['drums', 'drum', h[2]], Wed: ['guitar', 'guitar', h[3]], Thu: ['pick', 'star', 'He picks piano, drums or guitar, then a mini concert'] }[d];
    return [{ k: m[0], ic: m[1], t: ({ piano: 'Piano', drums: 'Drums', guitar: 'Guitar', pick: 'His pick' })[m[0]] + ' · 10 min', l: m[2] || '', s: '' }];
  }
  const id = (n, d, who, k) => n + d + '_' + who + '_' + k;
  const done = (n, d, who, k) => { const r = H.get('m.done', id(n, d, who, k)); return !!(r && r.v); };
  const perf = n => /★/.test((HER(n)[1] || '') + (HER(n)[4] || ''));
  const nextPerf = () => { for (let n = cur.n; n <= NW; n++) if (perf(n)) return n; return 0; };
  window.hdr = function () { let s = 0, i = (cur.n - 1) * 4 + DAYS.indexOf(cur.d); const full = i2 => { const n = Math.floor(i2 / 4) + 1, d = DAYS[i2 % 4]; return ['her', 'his'].every(w => blocks(n, d, w).every(b => done(n, d, w, b.k))); }; if (!full(i)) i--; while (i >= 0 && full(i)) { s++; i--; } const el = document.getElementById('streak'); if (el) el.innerHTML = s ? `${icon('fire', 'i18')}${s} day${s === 1 ? '' : 's'}` : ''; };
  const nav = () => { const i = (fs.n - 1) * 4 + DAYS.indexOf(fs.d), mx = NW * 4 - 1; return `<div class="fnav"><button data-md="-1" ${i <= 0 ? 'disabled' : ''}>‹</button><button data-md="0">Today</button><button data-md="1" ${i >= mx ? 'disabled' : ''}>›</button></div>`; };
  window.vToday = function () {
    const K = KIDS.find(k => k.id === st.kid); document.documentElement.style.setProperty('--k', K.c);
    const n = fs.n, d = fs.d, dt = dateOf(n, d), np = nextPerf(), h0 = HER(n);
    let h = `<div class="day fday"><div><h2>${fmt(dt, { weekday: 'long', month: 'short', day: 'numeric' })}</h2><small>Week ${n} of ${NW}</small></div>${nav()}</div>`;
    h += `<div class="hero"><div class="hsc"><img src="img/hero.webp" alt="A cozy music corner with a piano, guitars and a music stand"><span class="pill"><i>${icon('note')}</i>Week ${n}</span>${np ? `<span class="cd">${np === n ? 'Concert<b>this</b>week' : `Concert in<b>${np - n}</b>week${np - n === 1 ? '' : 's'}`}</span>` : ''}</div><div class="hpn"><h3>${E((h0[1] || '').replace('★ ', ''))}</h3><div>${E(her)}: ${E((h0[4] || '').replace('★ ', ''))} on guitar · ${E(his)}: ${E(HIS(n)[1] || '')}</div></div></div>`;
    h += kidSw();
    const B = blocks(n, d, st.kid), dn = B.filter(b => done(n, d, st.kid, b.k)).length;
    h += `<div class="card"><h3>${E(K.n)}’s practice · ${dn} of ${B.length} done</h3>${B.map(b => `<div class="li2"><span class="ri" style="--c:${K.c}">${icon(b.ic)}</span><div class="tx"><small style="display:block;font:600 12px Fredoka;opacity:.7">${E(b.t)}</small><b>${E(b.l)}</b>${b.s ? `<small style="display:block">${E(b.s)}</small>` : ''}</div><button class="ck${done(n, d, st.kid, b.k) ? ' on' : ''}" data-mck="${b.k}" aria-label="Done"></button></div>`).join('')}</div>`;
    h += `<div class="card"><h3>${icon('metro', 'i18')} Need a beat?</h3><p class="sub" style="margin:0">The metronome, drum grid and keyboard are on the Play tab.</p></div>`;
    return h;
  };
  window.vWeek = function () {
    const n = fs.n; let h = `<div class="day fday"><div><h2>Week ${n}</h2><small>${fmt(dateOf(n, 'Mon'), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(n, 'Thu'), { month: 'short', day: 'numeric' })}</small></div><div class="fnav"><button data-mw="-1" ${n <= 1 ? 'disabled' : ''}>‹</button><button data-mw="1" ${n >= NW ? 'disabled' : ''}>›</button></div></div>`;
    ['her', 'his'].forEach(w => { const K = KIDS.find(k => k.id === w); h += `<div class="card"><h3>${E(K.n)} · ${w === 'her' ? '45' : '10'} min</h3>${DAYS.map(d => `<div class="wk${n === cur.n && d === cur.d ? ' today' : ''}"><div class="d">${d}<small>${fmt(dateOf(n, d), { month: 'short', day: 'numeric' })}</small></div><div class="p">${blocks(n, d, w).map(b => `<div><i style="--c:${done(n, d, w, b.k) ? '#3BA272' : K.c}"></i>${E(b.t)}${b.l ? ' · ' + E(b.l) : ''}${done(n, d, w, b.k) ? ' ✓' : ''}</div>`).join('')}</div></div>`).join('')}</div>`; });
    return h;
  };
  window.vSongs = function () {
    let h = `<div class="day"><div><h2>The path</h2><small>${NW} weeks · concerts marked ★</small></div></div>`;
    ['her', 'his'].forEach(w => { const K = KIDS.find(k => k.id === w); h += `<div class="card"><h3>${E(K.n)}</h3>${Array.from({ length: NW }, (_, i) => i + 1).map(n => { const r = w === 'her' ? HER(n) : HIS(n); const t = w === 'her' ? `Piano: ${r[1] || ''} · Guitar: ${r[4] || ''}` : `Piano: ${r[1] || ''} · Drums: ${r[2] || ''} · Guitar: ${r[3] || ''}`; return `<div class="li2${n === cur.n ? ' now' : ''}"><span class="ri" style="--c:${n < cur.n ? '#E7F5EE' : n === cur.n ? K.c : '#fff'}"><b style="font:700 13px Fredoka">${n}</b></span><div class="tx"><small style="display:block;opacity:.65">${fmt(parse(M.weeks[n - 1]), { month: 'short', day: 'numeric' })}${n === cur.n ? ' · this week' : ''}</small>${E(t)}</div></div>`; }).join('')}</div>`; });
    return h;
  };
  window.vGrown = function () {
    let mins = 0, days = 0; for (let n = 1; n <= NW; n++) for (const d of DAYS) { let any = false; ['her', 'his'].forEach(w => blocks(n, d, w).forEach(b => { if (done(n, d, w, b.k)) { mins += +(b.t.match(/(\d+) min/) || [0, 0])[1]; any = true; } })); if (any) days++; }
    return `<div class="day"><div><h2>Grown-ups</h2><small>Your practice at a glance</small></div></div><div class="card"><div class="stats"><div><b>${mins}</b><small>minutes checked off</small></div><div><b>${days}</b><small>practice days</small></div><div><b>${cur.n}</b><small>week of ${NW}</small></div></div></div><div class="card"><h3>${E(her)}’s schedule</h3><p class="sub" style="margin:0">Mon and Wed: piano 30, guitar 15. Tue and Thu: guitar 30, piano 15.</p></div><div class="card"><h3>${E(his)}’s schedule</h3><p class="sub" style="margin:0">10 minutes: Mon piano, Tue drums, Wed guitar, Thu he picks.</p></div><div class="card"><button class="go" data-mhref="../homeschool/${location.search}" style="width:100%">Open the school day</button></div>`;
  };
  const step = k => { let i = (fs.n - 1) * 4 + DAYS.indexOf(fs.d) + k; i = Math.max(0, Math.min(NW * 4 - 1, i)); fs.n = Math.floor(i / 4) + 1; fs.d = DAYS[i % 4]; };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-mck],[data-md],[data-mw],[data-mhref]'); if (!t) return; e.stopImmediatePropagation(); const d = t.dataset;
    if (d.mck) { const k = id(fs.n, fs.d, st.kid, d.mck), on = done(fs.n, fs.d, st.kid, d.mck); H.put('m.done', { id: k, v: !on, at: Date.now() }); render(); if (!on) { const all = blocks(fs.n, fs.d, st.kid).every(b => done(fs.n, fs.d, st.kid, b.k)); toast(all ? 'Practice done!' : 'Nice. On to the next one.'); if (all) confetti(); } return; }
    if (d.md) { if (+d.md === 0) { fs.n = cur.n; fs.d = cur.d; } else step(+d.md); render(); return; }
    if (d.mw) { fs.n = Math.max(1, Math.min(NW, fs.n + +d.mw)); render(); return; }
    if (d.mhref) location.href = d.mhref;
  }, true);
  const s2 = document.createElement('style'); s2.textContent = `.fday{display:flex;align-items:center;justify-content:space-between;gap:10px}.fnav{display:flex;gap:6px}.fnav button{min-width:40px;height:38px;border:2px solid var(--ink);border-radius:12px;background:#fff;font:700 15px Fredoka;padding:0 10px}.fnav button:disabled{opacity:.3}.li2.now{background:#FFF6D6;border-radius:10px}`; document.head.appendChild(s2);
  H.on && H.on(() => render());
  render();
})();
