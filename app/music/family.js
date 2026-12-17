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
  // lesson details (m.les 'main': {pick, w: {n: {hp, hg, kp, kd, kg}}}), each [what, steps, done, tip]
  const LES = () => H.get('m.les', 'main') || {};
  function lesFor(n, who, k) { const L = LES(), W = (L.w || {})[String(n)] || {}; if (k === 'pick') return L.pick; return W[(who === 'her' ? 'h' : 'k') + ({ piano: 'p', guitar: 'g', drums: 'd' })[k]]; }
  function lesOpen(n, d, who, k) {
    const b = blocks(n, d, who).find(x => x.k === k); if (!b) return; const K = KIDS.find(x => x.id === who), L = lesFor(n, who, k), on = done(n, d, who, k);
    let o = document.getElementById('mles'); if (!o) { o = document.createElement('div'); o.id = 'mles'; document.body.appendChild(o); }
    o.innerHTML = `<div class="mls-bg" data-mlx="1"></div><div class="mls" role="dialog" aria-label="Lesson details" style="--c:${K.c}"><button class="mls-x" data-mlx="1" aria-label="Close">&times;</button><div class="mls-hd"><span class="ri" style="--c:${K.c}">${icon(b.ic)}</span><div><small>${E(K.n)} · ${E(b.t)} · ${fmt(dateOf(n, d), { weekday: 'short', month: 'short', day: 'numeric' })}</small><h2>${E((b.l || '').replace('★ ', ''))}</h2></div></div>`
      + (b.s ? `<p class="mls-s">${E(b.s)}</p>` : '')
      + (L ? `<p class="mls-w">${E(L[0])}</p><h3>Today’s practice</h3><ol class="mls-st">${L[1].map(x => `<li>${E(x)}</li>`).join('')}</ol><div class="mls-dn"><b>Done when</b>${E(L[2])}</div>${L[3] ? `<p class="mls-tip">${E(L[3])}</p>` : ''}` : `<p class="mls-w">Details for this lesson aren’t written yet. Work on it with the book or video you’re using, a little at a time.</p>`)
      + `<button class="mls-ck${on ? ' on' : ''}" data-mlck="${n}|${d}|${who}|${k}">${on ? '✓ Done. Nice work!' : 'Mark it done'}</button></div>`;
    o.hidden = false; document.documentElement.classList.add('mls-on');
  }
  const lesClose = () => { const o = document.getElementById('mles'); if (o) o.hidden = true; document.documentElement.classList.remove('mls-on'); };
  document.addEventListener('click', e => { const t = e.target.closest('[data-mles],[data-mlx],[data-mlck]'); if (!t) return; e.stopImmediatePropagation(); const ds = t.dataset;
    if (ds.mlx) return lesClose();
    if (ds.mles) { const [n, d, who, k] = ds.mles.split('|'); return lesOpen(+n, d, who, k); }
    if (ds.mlck) { const [n, d, who, k] = ds.mlck.split('|'), was = done(+n, d, who, k); H.put('m.done', { id: id(+n, d, who, k), v: !was, at: Date.now() }); lesOpen(+n, d, who, k); try { render(); } catch (x) { } } }, true);
  const mcss = document.createElement('style'); mcss.textContent = `#mles[hidden]{display:none}.mls-bg{position:fixed;inset:0;background:rgba(40,25,50,.45);z-index:80}.mls{position:fixed;left:0;right:0;bottom:0;max-height:88vh;overflow:auto;background:#FFF8EC;border-radius:26px 26px 0 0;border:3px solid #33203F;border-bottom:0;padding:22px 20px calc(24px + env(safe-area-inset-bottom));z-index:81;max-width:640px;margin:0 auto;box-shadow:0 -8px 0 rgba(51,32,63,.15)}.mls-x{position:absolute;right:14px;top:12px;width:38px;height:38px;border-radius:50%;border:2px solid #33203F;background:#fff;font:700 22px/1 Fredoka;cursor:pointer}.mls-hd{display:flex;gap:12px;align-items:center;padding-right:44px}.mls-hd small{font:600 13px Fredoka;opacity:.7}.mls-hd h2{font:700 22px/1.15 Fredoka;margin:2px 0 0}.mls-s{margin:12px 0 0;font-weight:600;opacity:.8}.mls-w{margin:14px 0 0;font-size:16px;line-height:1.5}.mls h3{font:700 17px Fredoka;margin:18px 0 6px}.mls-st{margin:0;padding-left:22px;line-height:1.5;font-size:15.5px}.mls-st li{margin:7px 0}.mls-dn{margin-top:16px;background:#fff;border:2px solid #33203F;border-radius:16px;padding:12px 14px;font-size:15px}.mls-dn b{display:block;font:700 13px Fredoka;text-transform:uppercase;letter-spacing:.06em;color:#3BA272;margin-bottom:3px}.mls-tip{margin:12px 2px 0;font-size:14.5px;opacity:.8;font-style:italic}.mls-ck{display:block;width:100%;margin-top:18px;border:3px solid #33203F;background:var(--c);border-radius:18px;padding:14px;font:700 17px Fredoka;color:#33203F;cursor:pointer;box-shadow:0 4px 0 #33203F}.mls-ck.on{background:#3BA272;color:#fff}html.mls-on{overflow:hidden}.li2 .tx[data-mles],.mlh .tx[data-mles]{cursor:pointer}.mlh{display:flex;gap:12px;align-items:center;margin:16px 0 4px;padding:10px 12px;border-radius:16px;background:var(--c)}.mlh .tx{flex:1}.mlh .tx b{font:700 17px Fredoka}.mlh .mmore,.li2 .mmore{display:inline-block;margin-top:4px;font:700 13px Fredoka;color:#33203F;text-decoration:underline;text-underline-offset:3px}.li2 .tx[data-mles] .mmore{display:inline-block;margin-top:4px;font:700 13px Fredoka;color:#33203F;text-decoration:underline;text-underline-offset:3px}`; document.head.appendChild(mcss);
  const done = (n, d, who, k) => { const r = H.get('m.done', id(n, d, who, k)); return !!(r && r.v); };
  const perf = n => /★/.test((HER(n)[1] || '') + (HER(n)[4] || ''));
  const nextPerf = () => { for (let n = cur.n; n <= NW; n++) if (perf(n)) return n; return 0; };
  window.hdr = function () { let s = 0, i = (cur.n - 1) * 4 + DAYS.indexOf(cur.d); const full = i2 => { const n = Math.floor(i2 / 4) + 1, d = DAYS[i2 % 4]; return ['her', 'his'].every(w => blocks(n, d, w).every(b => done(n, d, w, b.k))); }; if (!full(i)) i--; while (i >= 0 && full(i)) { s++; i--; } const el = document.getElementById('streak'); if (el) el.innerHTML = s ? `${icon('fire', 'i18')}${s} day${s === 1 ? '' : 's'}` : ''; };
  const nav = () => { const i = (fs.n - 1) * 4 + DAYS.indexOf(fs.d), mx = NW * 4 - 1; return `<div class="fnav"><button data-md="-1" ${i <= 0 ? 'disabled' : ''}>‹</button><button data-md="0">Today</button><button data-md="1" ${i >= mx ? 'disabled' : ''}>›</button></div>`; };

  const prCard = n => `<div class="card"><h3>${icon('print', 'i18')} Printables for week ${n}</h3><p class="sub" style="margin:0 0 8px">Charts for the music stand, made from this week&rsquo;s plan.</p><div class="li2"><span class="ri" style="--c:#7BC6A4">${icon('piano')}</span><div class="tx"><b>${E(her)}&rsquo;s practice chart</b><small>Piano and guitar, songs, warm-up and a box for each day</small></div><button class="btn sm alt" data-mprint="her">Print</button></div><div class="li2"><span class="ri" style="--c:#FFC4B5">${icon('drum')}</span><div class="tx"><b>${E(his)}&rsquo;s sticker chart</b><small>Big boxes, one instrument a day, a star for each</small></div><button class="btn sm alt" data-mprint="his">Print</button></div><button class="btn w" data-mprint="both" style="margin-top:8px">Print both</button></div>`;
  function prPages(n, who) {
    const h = HER(n), k = HIS(n), wk = `Week ${n} &middot; ${fmt(dateOf(n, 'Mon'), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(n, 'Thu'), { month: 'short', day: 'numeric' })}`;
    const clean = x => E(String(x || '').replace('★ ', ''));
    const top = (nmx, col, title) => `<div class="pp-band"><span class="pp-logo"><i style="background:${col}"></i>heaps Music</span><span>${wk}</span></div><div class="pp-top"><h1>${title}</h1><span class="pp-chip" style="background:${col}">${E(nmx)}</span></div>`;
    const pg = [];
    if (who !== 'his') {
      const songs = String(h[2] || '').split(/;\s*/).filter(Boolean);
      pg.push(`<section class="pp">${top(her, '#7BC6A4', clean(h[1]) || 'This week')}
        <div class="pp-row"><div class="pp-box"><b>Piano &middot; ${clean(h[1])}</b>${songs.map(x => `<div class="pp-ck"><i></i>${E(x)}</div>`).join('')}${h[3] ? `<p><b>Warm-up:</b> ${E(h[3])}</p>` : ''}</div>
        <div class="pp-box"><b>Guitar &middot; ${clean(h[4])}</b>${h[5] ? `<div class="pp-ck"><i></i>${E(h[5])}</div>` : ''}</div></div>
        <h2>This week&rsquo;s practice</h2><div class="pp-days">${DAYS.map(d => `<div class="pp-day"><b>${d} <small>${fmt(dateOf(n, d), { month: 'short', day: 'numeric' })}</small></b>${blocks(n, d, 'her').map(b => `<div class="pp-ck"><i></i>${E(b.t)}</div>`).join('')}<small class="pp-l">Minutes played</small><div class="pp-ln"></div><small class="pp-l">What got easier?</small><div class="pp-ln"></div><div class="pp-ln"></div></div>`).join('')}</div>
        <h2>Notes for next week</h2><div class="pp-ln"></div><div class="pp-ln"></div><div class="pp-ln"></div>
        ${perf(n) ? '<p class="pp-star">&#9733; Concert week! Play each concert piece start to finish once a day.</p>' : ''}</section>`);
    }
    if (who !== 'her') {
      const D = [['Mon', 'Piano', k[1]], ['Tue', 'Drums', k[2]], ['Wed', 'Guitar', k[3]], ['Thu', 'My pick', 'Pick piano, drums or guitar, then a mini concert']];
      pg.push(`<section class="pp pp-kid">${top(his, '#FFC4B5', E(his) + '&rsquo;s music week')}
        ${k[4] ? `<div class="pp-word"><small>Word of the week</small>${E(k[4])}</div>` : ''}
        <div class="pp-kdays">${D.map(([d, ins, t]) => `<div class="pp-kday"><div><b>${d}</b><span class="pp-ins">${ins}</span><p>${E(t || '')}</p></div><span class="pp-stk"></span></div>`).join('')}</div>
        <p class="pp-foot">10 minutes a day. Stick a star on each day you play!</p></section>`);
    }
    return pg.join('');
  }
  function prCards(n, who) {
    const wk = `Week ${n} &middot; ${fmt(dateOf(n, 'Mon'), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(n, 'Thu'), { month: 'short', day: 'numeric' })}`, pg = [];
    const top = (nmx, col, title) => `<div class="pp-band"><span class="pp-logo"><i style="background:${col}"></i>heaps Music</span><span>${wk}</span></div><div class="pp-top"><h1>${title}</h1><span class="pp-chip" style="background:${col}">${E(nmx)}</span></div>`;
    const card = (lbl, ttl, L) => `<div class="pp-box" style="margin-bottom:10px"><b>${E(lbl)} &middot; ${E(String(ttl || '').replace('★ ', ''))}</b>${L ? `<p style="margin:4px 0 6px">${E(L[0])}</p><ol style="margin:0 0 6px;padding-left:18px">${L[1].map(x => `<li>${E(x)}</li>`).join('')}</ol><p style="margin:0"><b>Done when:</b> ${E(L[2])}</p>${L[3] ? `<p style="margin:4px 0 0;font-style:italic">${E(L[3])}</p>` : ''}` : ''}</div>`;
    if (who !== 'his') { const h = HER(n); pg.push(`<section class="pp">${top(her, '#7BC6A4', 'This week&rsquo;s lessons')}${card('Piano', h[1], lesFor(n, 'her', 'piano'))}${card('Guitar', h[4], lesFor(n, 'her', 'guitar'))}</section>`); }
    if (who !== 'her') { const k = HIS(n); pg.push(`<section class="pp pp-kid">${top(his, '#FFC4B5', 'This week&rsquo;s lessons')}${card('Mon · Piano', k[1], lesFor(n, 'his', 'piano'))}${card('Tue · Drums', k[2], lesFor(n, 'his', 'drums'))}${card('Wed · Guitar', k[3], lesFor(n, 'his', 'guitar'))}${card('Thu · His pick', 'Mini concert', lesFor(n, 'his', 'pick'))}</section>`); }
    return pg.join('');
  }
  function prRange(a, b, kind) {
    let o = document.getElementById('prt'); if (!o) { o = document.createElement('div'); o.id = 'prt'; document.body.appendChild(o); }
    let pages = ''; for (let n = a; n <= b; n++) pages += kind === 'cards' ? prCards(n, 'both') : prPages(n, 'both');
    o.innerHTML = `<div class="pp-bar"><button class="btn" id="ppGo">${icon('print', 'i18')} Print</button><button class="btn alt" id="ppX">Close</button></div><div class="pp-wrap">${pages}</div>`;
    o.hidden = false; document.documentElement.classList.add('pp-on');
    o.querySelector('#ppGo').onclick = () => window.print();
    o.querySelector('#ppX').onclick = () => { o.hidden = true; document.documentElement.classList.remove('pp-on'); };
  }
  const libCard = () => `<div class="card"><h3>${icon('print', 'i18')} Printables for the year</h3><p class="sub" style="margin:0 0 8px">Every chart and lesson card, built from your plan.</p>${[['This week&rsquo;s lesson cards', 'What each lesson is, the steps and &ldquo;done when&rdquo;', cur.n + '|' + cur.n + '|cards', '2 pages'], ['Next 4 weeks of practice charts', 'Charts for the music stand, both kids', cur.n + '|' + Math.min(NW, cur.n + 3) + '|charts', (Math.min(NW, cur.n + 3) - cur.n + 1) * 2 + ' pages'], ['The whole year: practice charts', NW + ' weeks, both kids', '1|' + NW + '|charts', NW * 2 + ' pages'], ['The whole year: lesson cards', NW + ' weeks, both kids', '1|' + NW + '|cards', NW * 2 + ' pages']].map(([t, d, v, c]) => `<div class="li2" data-mprange="${v}" style="cursor:pointer"><span class="ri" style="--c:#F2C94C">${icon('print')}</span><div class="tx"><b>${t}</b><small>${d}</small></div><small style="white-space:nowrap;opacity:.6">${c} ›</small></div>`).join('')}</div>`;
  function prOpen(n, who) {
    let o = document.getElementById('prt'); if (!o) { o = document.createElement('div'); o.id = 'prt'; document.body.appendChild(o); }
    o.innerHTML = `<div class="pp-bar"><button class="btn" id="ppGo">${icon('print', 'i18')} Print</button><button class="btn alt" id="ppX">Close</button></div><div class="pp-wrap">${prPages(n, who)}</div>`;
    o.hidden = false; document.documentElement.classList.add('pp-on');
    o.querySelector('#ppGo').onclick = () => window.print();
    o.querySelector('#ppX').onclick = () => { o.hidden = true; document.documentElement.classList.remove('pp-on'); };
  }
  window.vToday = function () {
    const K = KIDS.find(k => k.id === st.kid); document.documentElement.style.setProperty('--k', K.c);
    const n = fs.n, d = fs.d, dt = dateOf(n, d), np = nextPerf(), h0 = HER(n);
    let h = `<div class="day fday"><div><h2>${fmt(dt, { weekday: 'long', month: 'short', day: 'numeric' })}</h2><small>Week ${n} of ${NW}</small></div>${nav()}</div>`;
    h += `<div class="hero"><div class="hsc"><img src="img/hero.webp" alt="A cozy music corner with a piano, guitars and a music stand"><span class="pill"><i>${icon('note')}</i>Week ${n}</span>${np ? `<span class="cd">${np === n ? 'Concert<b>this</b>week' : `Concert in<b>${np - n}</b>week${np - n === 1 ? '' : 's'}`}</span>` : ''}</div><div class="hpn"><h3>${E((h0[1] || '').replace('★ ', ''))}</h3><div>${E(her)}: ${E((h0[4] || '').replace('★ ', ''))} on guitar · ${E(his)}: ${E(HIS(n)[1] || '')}</div></div></div>`;
    h += kidSw();
    const B = blocks(n, d, st.kid), dn = B.filter(b => done(n, d, st.kid, b.k)).length;
    // each block becomes timed steps from its lesson card, like a real practice session
    const COL = { piano: '#E7F5EE', guitar: '#FFF1C9', drums: '#FFE1D8', pick: '#EAF1FC' }, BAR = { piano: '#7BC6A4', guitar: '#F2C94C', drums: '#FF6B4A', pick: '#8FB3E8' };
    const plan = B.map(b => { const L = lesFor(n, st.kid, b.k), mins = +(b.t.match(/(\d+) min/) || [0, 10])[1], st8 = L ? L[1] : [b.l + (b.s ? ' · ' + b.s : '')]; const per = Math.max(1, Math.floor(mins / st8.length)); return { b, L, mins, steps: st8.map((x, i) => ({ x, m: i === st8.length - 1 ? mins - per * (st8.length - 1) : per })) }; });
    const total = plan.reduce((a, p) => a + p.mins, 0); fs.plan = plan;
    let clockT = 0; const tmOf = m => { const a = clockT; clockT += m; return a; };
    const sdone = (b, i) => done(n, d, st.kid, b.k + '.' + i) || done(n, d, st.kid, b.k);
    const allSteps = plan.reduce((a, p) => a + p.steps.length, 0), stepsDone = plan.reduce((a, p) => a + p.steps.filter((x, i) => sdone(p.b, i)).length, 0);
    h += `<div class="sess"${st.kid === 'his' ? ' style="background:#FF6B4A;color:#3A2140"' : ''}><div class="top"><div class="clock" id="mclk"${st.kid === 'his' ? ' style="color:#3A2140"' : ''}>${total}:00</div><div class="lab"><b id="mclkL"${st.kid === 'his' ? ' style="color:#3A2140"' : ''}>${fmt(dt, { weekday: 'long' })}: ${plan.map(p => p.b.t).join(' · ')}</b>${st.kid === 'his' ? 'Stop while it\u2019s still fun.' : 'Each step tells her what\u2019s next. No guessing.'}</div><button class="go" id="msessGo">Start</button></div><div class="blocks">${plan.flatMap(p => p.steps.map(x => `<i style="flex:${x.m};--c:${BAR[p.b.k] || '#F2C94C'}"><b></b></i>`)).join('')}</div><div class="bl">${plan.map(p => `<span>${E(p.b.t.split(' · ')[0])} ${p.mins}</span>`).join('')}</div></div>`;
    h += `<div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>${E(K.n)}’s practice</h3><span class="sub">${stepsDone} of ${allSteps} done</span></div>`;
    plan.forEach(p => { const b = p.b, L = p.L;
      h += `<div class="mlh" style="--c:${COL[b.k] || '#FFF1C9'}"><span class="ri" style="--c:${K.c}">${icon(b.ic)}</span><div class="tx" data-mles="${n}|${d}|${st.kid}|${b.k}" role="button" tabindex="0"><small style="display:block;font:600 12px Fredoka;opacity:.7">${E(b.t)}</small><b>${E((b.l || '').replace('★ ', ''))}</b>${b.s ? `<small style="display:block">${E(b.s)}</small>` : ''}<span class="mmore">See the lesson ›</span></div><button class="ck${done(n, d, st.kid, b.k) ? ' on' : ''}" data-mck="${b.k}" aria-label="All done"></button></div>`;
      p.steps.forEach((x, i) => { const a = tmOf(x.m); h += `<div class="st${sdone(b, i) ? ' done' : ''}" style="--c:${COL[b.k] || '#FFF1C9'}"><span class="tg">${icon(i === 0 ? 'metro' : b.ic)}</span><div class="tx"><span class="tm">${a}–${a + x.m} min · ${x.m} min</span><b class="t">${E(x.x)}</b>${i === 0 && L ? `<span class="tag">${b.k === 'pick' ? 'Concert' : 'Warm-up'}</span>` : ''}${i === p.steps.length - 1 && L && L[2] ? `<div class="got">${icon('star')}<span><b>${st.kid === 'his' ? 'He\u2019s' : 'She\u2019s'} got it when</b>${E(L[2])}</span></div>` : ''}${i === p.steps.length - 1 && L && L[3] && st.kid === 'his' ? `<div class="say"><b>Grown-up tip</b>${E(L[3].replace(/^Grown-up tip:\s*/, ''))}</div>` : ''}</div><button class="ck${sdone(b, i) ? ' on' : ''}" data-mstep="${b.k}|${i}" aria-label="Done"></button></div>`; });
    });
    h += `</div>`;
    h += `<div class="card"><h3>${icon('metro', 'i18')} Need a beat?</h3><p class="sub" style="margin:0">The metronome, drum grid and keyboard are on the Play tab.</p></div>`;
    return h;
  };
  window.vWeek = function () {
    const n = fs.n; let h = `<div class="day fday"><div><h2>Week ${n}</h2><small>${fmt(dateOf(n, 'Mon'), { month: 'short', day: 'numeric' })} to ${fmt(dateOf(n, 'Thu'), { month: 'short', day: 'numeric' })}</small></div><div class="fnav"><button data-mw="-1" ${n <= 1 ? 'disabled' : ''}>‹</button><button data-mw="1" ${n >= NW ? 'disabled' : ''}>›</button></div></div>`;
    ['her', 'his'].forEach(w => { const K = KIDS.find(k => k.id === w); h += `<div class="card"><h3>${E(K.n)} · ${w === 'her' ? '45' : '10'} min</h3>${DAYS.map(d => `<div class="wk${n === cur.n && d === cur.d ? ' today' : ''}"><div class="d">${d}<small>${fmt(dateOf(n, d), { month: 'short', day: 'numeric' })}</small></div><div class="p">${blocks(n, d, w).map(b => `<div data-mles="${n}|${d}|${w}|${b.k}" style="cursor:pointer"><i style="--c:${done(n, d, w, b.k) ? '#3BA272' : K.c}"></i>${E(b.t)}${b.l ? ' · ' + E(b.l) : ''}${done(n, d, w, b.k) ? ' ✓' : ''} <span style="opacity:.55">›</span></div>`).join('')}</div></div>`).join('')}</div>`; });
    h += prCard(n);
    return h;
  };
  window.vSongs = function () {
    let h = `<div class="day"><div><h2>The path</h2><small>${NW} weeks · concerts marked ★</small></div></div>`;
    ['her', 'his'].forEach(w => { const K = KIDS.find(k => k.id === w); h += `<div class="card"><h3>${E(K.n)}</h3>${Array.from({ length: NW }, (_, i) => i + 1).map(n => { const r = w === 'her' ? HER(n) : HIS(n); const t = w === 'her' ? `Piano: ${r[1] || ''} · Guitar: ${r[4] || ''}` : `Piano: ${r[1] || ''} · Drums: ${r[2] || ''} · Guitar: ${r[3] || ''}`; return `<div class="li2${n === cur.n ? ' now' : ''}"><span class="ri" style="--c:${n < cur.n ? '#E7F5EE' : n === cur.n ? K.c : '#fff'}"><b style="font:700 13px Fredoka">${n}</b></span><div class="tx"><small style="display:block;opacity:.65">${fmt(parse(M.weeks[n - 1]), { month: 'short', day: 'numeric' })}${n === cur.n ? ' · this week' : ''}</small>${E(t)}</div></div>`; }).join('')}</div>`; });
    return h;
  };
  window.vGrown = function () {
    let mins = 0, days = 0; for (let n = 1; n <= NW; n++) for (const d of DAYS) { let any = false; ['her', 'his'].forEach(w => blocks(n, d, w).forEach(b => { if (done(n, d, w, b.k)) { mins += +(b.t.match(/(\d+) min/) || [0, 0])[1]; any = true; } })); if (any) days++; }
    return `<div class="day"><div><h2>Grown-ups</h2><small>Your practice at a glance</small></div></div><div class="card"><div class="stats"><div><b>${mins}</b><small>minutes checked off</small></div><div><b>${days}</b><small>practice days</small></div><div><b>${cur.n}</b><small>week of ${NW}</small></div></div></div><div class="card"><h3>${E(her)}’s schedule</h3><p class="sub" style="margin:0">Mon and Wed: piano 30, guitar 15. Tue and Thu: guitar 30, piano 15.</p></div><div class="card"><h3>${E(his)}’s schedule</h3><p class="sub" style="margin:0">10 minutes: Mon piano, Tue drums, Wed guitar, Thu he picks.</p></div><div class="card"><button class="go" data-mhref="../homeschool/${location.search}" style="width:100%">Open the school day</button></div>` + libCard() + prCard(cur.n);
  };
  let msess = null;
  function runFam(b) { if (msess) { clearInterval(msess); msess = null; b.textContent = 'Start'; return; } const plan = fs.plan || [], steps = plan.flatMap(p => p.steps.map(x => ({ m: x.m, x: x.x, k: p.b.t }))), total = steps.reduce((a, x) => a + x.m, 0) * 60; let left = total; b.textContent = 'Pause';
    msess = setInterval(() => { left -= 1; if (left <= 0) { clearInterval(msess); msess = null; confetti(); toast('Practice time is up. Great work!'); left = 0; } const c = document.getElementById('mclk'); if (!c) { clearInterval(msess); msess = null; return; } c.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); const used = (total - left) / 60, bl = [...document.querySelectorAll('.blocks i b')]; let acc = 0, ix = 0; steps.forEach((x, i) => { const f = Math.max(0, Math.min(1, (used - acc) / x.m)); if (bl[i]) bl[i].style.width = f * 100 + '%'; if (used >= acc) ix = i; acc += x.m; }); const L2 = document.getElementById('mclkL'); if (L2 && steps[ix]) L2.textContent = 'Now: ' + steps[ix].k.split(' · ')[0] + ' · ' + steps[ix].x.split(/[.:]/)[0]; }, 1000); }
  const step = k => { let i = (fs.n - 1) * 4 + DAYS.indexOf(fs.d) + k; i = Math.max(0, Math.min(NW * 4 - 1, i)); fs.n = Math.floor(i / 4) + 1; fs.d = DAYS[i % 4]; };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-mck],[data-md],[data-mw],[data-mhref],[data-mprint],[data-mprange],[data-mstep],#msessGo'); if (!t) return; e.stopImmediatePropagation(); const d = t.dataset;
    if (d.mstep) { const [k, i] = d.mstep.split('|'), sid = id(fs.n, fs.d, st.kid, k + '.' + i), was = done(fs.n, fs.d, st.kid, k + '.' + i) || done(fs.n, fs.d, st.kid, k); H.put('m.done', { id: sid, v: !was, at: Date.now() }); if (was && done(fs.n, fs.d, st.kid, k)) H.put('m.done', { id: id(fs.n, fs.d, st.kid, k), v: false, at: Date.now() });
      const P = (fs.plan || []).find(p => p.b.k === k); if (!was && P && P.steps.every((x, j) => j === +i || done(fs.n, fs.d, st.kid, k + '.' + j))) { H.put('m.done', { id: id(fs.n, fs.d, st.kid, k), v: true, at: Date.now() }); const all = blocks(fs.n, fs.d, st.kid).every(b => b.k === k || done(fs.n, fs.d, st.kid, b.k)); toast(all ? 'Practice done!' : 'That one\u2019s done. On to the next.'); if (all) confetti(); } render(); return; }
    if (t.id === 'msessGo') { runFam(t); return; }
    if (d.mprange) { const [a, b, k] = d.mprange.split('|'); prRange(+a, +b, k); return; }
    if (d.mck) { const k = id(fs.n, fs.d, st.kid, d.mck), on = done(fs.n, fs.d, st.kid, d.mck); H.put('m.done', { id: k, v: !on, at: Date.now() }); render(); if (!on) { const all = blocks(fs.n, fs.d, st.kid).every(b => done(fs.n, fs.d, st.kid, b.k)); toast(all ? 'Practice done!' : 'Nice. On to the next one.'); if (all) confetti(); } return; }
    if (d.md) { if (+d.md === 0) { fs.n = cur.n; fs.d = cur.d; } else step(+d.md); render(); return; }
    if (d.mw) { fs.n = Math.max(1, Math.min(NW, fs.n + +d.mw)); render(); return; }
    if (d.mhref) location.href = d.mhref;
    if (d.mprint) prOpen(document.querySelector('.fday h2') && /^Week /.test(document.querySelector('.fday h2').textContent) ? fs.n : cur.n, d.mprint);
  }, true);
  const s2 = document.createElement('style'); s2.textContent = `.fday{display:flex;align-items:center;justify-content:space-between;gap:10px}.fnav{display:flex;gap:6px}.fnav button{min-width:40px;height:38px;border:2px solid var(--ink);border-radius:12px;background:#fff;font:700 15px Fredoka;padding:0 10px}.fnav button:disabled{opacity:.3}.li2.now{background:#FFF6D6;border-radius:10px}.pp-on body>*:not(#prt){display:none!important}#prt{position:fixed;inset:0;z-index:999;overflow:auto;background:#EDE6DA}#prt[hidden]{display:none}.pp-bar{position:sticky;top:0;display:flex;gap:8px;padding:10px;background:#3A2140;z-index:2}.pp-bar .btn{flex:1}.pp-wrap{padding:12px}.pp{background:#fff;color:#3A2140;width:min(8.5in,100%);margin:0 auto 14px;padding:.45in;box-sizing:border-box;font:14px/1.45 'Hanken Grotesk',system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.12)}.pp-band{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #3A2140;padding-bottom:6px;font:700 11px Fredoka;letter-spacing:.06em;text-transform:uppercase;color:#2E8C7A}.pp-logo{display:flex;align-items:center;gap:6px;color:#3A2140;font-size:13px;text-transform:none;letter-spacing:0}.pp-logo i{width:12px;height:12px;border-radius:50%}.pp-top{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin:12px 0}.pp h1{font:700 30px/1.05 Fredoka;margin:0}.pp-chip{font:700 13px Fredoka;border-radius:99px;padding:3px 12px;border:2px solid #3A2140}.pp h2{font:700 17px Fredoka;margin:16px 0 8px}.pp-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pp-box{border:2px solid #3A2140;border-radius:12px;padding:10px 12px}.pp-box>b{display:block;font:700 14px Fredoka;margin-bottom:6px}.pp-box p{margin:6px 0 0;font-size:13px}.pp-ck{display:flex;gap:8px;align-items:flex-start;margin:4px 0}.pp-ck i{flex-shrink:0;width:15px;height:15px;border:2px solid #3A2140;border-radius:4px;margin-top:2px}.pp-days{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.pp-day{border:2px solid #3A2140;border-radius:12px;padding:8px;font-size:12.5px}.pp-day>b{display:block;font:700 14px Fredoka}.pp-day>b small{font-weight:500;opacity:.7}.pp-l{display:block;margin-top:8px;font-size:11px;opacity:.7}.pp-ln{border-bottom:1.5px solid #bfb2bc;height:24px}.pp-star{margin-top:14px;font:700 15px Fredoka;color:#EE7458}.pp-word{text-align:center;border:3px solid #3A2140;border-radius:16px;padding:10px;font:700 30px Fredoka;background:#FFF2C4;margin:6px 0 14px}.pp-word small{display:block;font:600 12px Fredoka;letter-spacing:.06em;text-transform:uppercase;opacity:.7}.pp-kdays{display:grid;gap:12px}.pp-kday{display:flex;align-items:center;gap:14px;border:3px solid #3A2140;border-radius:18px;padding:12px 16px}.pp-kday>div{flex:1}.pp-kday b{font:700 24px Fredoka;margin-right:10px}.pp-ins{font:700 16px Fredoka;background:#FFC4B5;border-radius:99px;padding:2px 12px}.pp-kday p{margin:6px 0 0;font-size:15px}.pp-stk{flex-shrink:0;width:1.15in;height:1.15in;border:3px dashed #3A2140;border-radius:50%}.pp-foot{text-align:center;font:700 17px Fredoka;margin-top:14px}@media print{@page{size:letter;margin:0}#prt{position:static;overflow:visible;background:#fff}.pp-bar{display:none}.pp-wrap{padding:0}.pp{width:8.5in;height:11in;margin:0;box-shadow:none;page-break-after:always;break-after:page}.pp:last-child{page-break-after:auto;break-after:auto}}@media(max-width:600px){.pp{padding:.3in}.pp-days{grid-template-columns:1fr 1fr}.pp-row{grid-template-columns:1fr}}`; document.head.appendChild(s2);
  H.on && H.on(() => render());
  render();
})();
