/* heaps Music: one app for any number of players, any instruments, any practice days.
   Players:  m.players {id, name, pid, c, little, days[], inst[{k,n,min,days?}], sched?, teacher, lday, ltime, bring}
   Songs:    m.songs {id, who, inst, name, by, st: 0 learning | 1 polishing | 2 mastered}
   Notes:    m.notes {id, who, date, said, fix, next}     Events: m.events {id, name, date, time, where, bring, who[]}
   Check-offs: m.done {id, v, at}     Stickers: m.stk {id: <player>_<date>, s}     Extra minutes: m.log {id, who, date, min}
   A written plan (Level Up) lives in m.plan 'main'. Two shapes work:
     v2:     {v:2, weeks:['2027-01-04',...], wk:{'1':{title, concert, p:{<playerId>:{<inst key>:{t, s, steps[], got, tip}}}}}}
     Full weekly pages (day-by-day lists, how-tos, music, worksheets) live in m.book, see pages.js. A week that has pages uses them.
     first:  {weeks, kids:{her,his}, her:{'1':[...]}, his:{...}} with lesson details in m.les. */
(async function () {
  const H = window.Heaps, U = window.HUI, esc = U.esc, S = window.MSound;
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], DL = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
  const COLORS = ['#7BC6A4', '#FFC4B5', '#8FB3E8', '#F2C94C', '#C9B3E6', '#F5A27A'];
  const iso = U.iso, pd = U.pd, add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmt = (d, o) => d.toLocaleDateString('en-US', o || { month: 'short', day: 'numeric' });
  const dow = d => DAYS[(d.getDay() + 6) % 7], monday = d => { const x = add(d, -((d.getDay() + 6) % 7)); x.setHours(0, 0, 0, 0); return x; };
  const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'music';
  const clean = s => String(s || '').replace('★ ', '');
  const clock = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return ((h + 11) % 12 + 1) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' am' : ' pm'); };

  // ---------- instruments ----------
  const FAM = {
    piano: { i: 'piano', re: /piano|keyboard|organ/i, warm: ['Five-finger pattern in C, then G. Hands apart, then together', 'One-octave scale, slow and even, both hands', 'Broken chords: C, F, G. Say the note names out loud', 'Play a scale loud, then as soft as you can', 'Finger taps on the lid: 1-2-3-4-5, then backwards'] },
    guitar: { i: 'guitar', re: /guitar|bass|banjo|mandolin/i, warm: ['Tune up, then one finger per fret, low string to high', 'Four slow strums on each chord you know', 'Switch between two chords for one minute. Count the clean ones', 'Down-up strums on open strings with the metronome', 'Pick each string alone and listen for buzz'] },
    uke: { i: 'guitar', re: /uku|uke/i, warm: ['Tune up (G C E A), then strum down 8 times', 'Switch C to Am and back for one minute', 'Down, down-up, up, down-up. Slow first', 'Pluck each string and sing its note'] },
    strings: { i: 'violin', re: /violin|viola|cello|fiddle|string/i, warm: ['Tune up, check your bow hold, then long bows on each open string', 'One-octave scale, whole bows, listening for pitch', 'Four slow notes on each string. Aim for no scratch', 'Finger taps on the string, then play the pattern'] },
    drums: { i: 'drum', re: /drum|percussion/i, warm: ['Singles, right-left-right-left, for one minute with the metronome', 'Doubles, right-right-left-left. Slow and even', 'Steady beat: feet first, then add hands', 'Paradiddles: right-left-right-right, left-right-left-left'] },
    wind: { i: 'horn', re: /flute|clarinet|sax|oboe|trumpet|trombone|horn|tuba|recorder|bassoon/i, warm: ['Long tones: 8 slow counts on 4 easy notes', 'One scale, tongued, then slurred', 'Deep breaths in for 4, out for 8, then one long note', 'Softest note you can hold steady for 10 counts'] },
    voice: { i: 'mic', re: /voice|sing|vocal|choir/i, warm: ['Hum up and down five notes', 'Lip trills, low to high and back', 'Sing "mah-may-mee-moh-moo" on one note, then move up', 'Big yawn, loose shoulders, then a gentle siren'] },
    other: { i: 'note', re: /./, warm: ['Start with something easy you can play well', 'One scale or pattern, slow and even', 'Play the hardest bar from last time three times, slowly'] },
  };
  const famOf = n => Object.values(FAM).find(f => f.re.test(n || ''));
  const HOW = ['Play it hands separately or one line at a time first', 'Pick the two hardest bars. Get them right three times in a row', 'Play it at half speed with the metronome', 'Start from the last line and work backwards', 'Count out loud the whole way through', 'Record yourself once, listen, then fix one thing'];
  const POLISH = ['Play it start to finish without stopping, even if you slip', 'Add the louds and softs', 'Bump the metronome up 4 beats', 'Play it for someone in the house', 'Close your eyes for the parts you know by heart'];

  const I = (k, c) => `<svg class="${c || 'mi'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MICONS[k] || MICONS.note}</svg>`;

  // ---------- family, players and plan ----------
  const has = await H.start({});
  const plan = () => H.get('m.plan', 'main');
  const pname = id => (H.get('fam.people', id) || {}).name || '';
  function players() {
    const L = H.list('m.players'), P = plan();
    if (P && P.kids && (P.kids.her || P.her)) { // plans written before players could be edited
      const out = [];
      [['her', 'Oldest', '#7BC6A4', { Mon: [['piano', 30], ['guitar', 15]], Tue: [['guitar', 30], ['piano', 15]], Wed: [['piano', 30], ['guitar', 15]], Thu: [['guitar', 30], ['piano', 15]] }, [{ k: 'piano', n: 'Piano', min: 30 }, { k: 'guitar', n: 'Guitar', min: 15 }]],
       ['his', 'Middle', '#FFC4B5', { Mon: [['piano', 10]], Tue: [['drums', 10]], Wed: [['guitar', 10]], Thu: [['pick', 10]] }, [{ k: 'piano', n: 'Piano', min: 10 }, { k: 'drums', n: 'Drums', min: 10 }, { k: 'guitar', n: 'Guitar', min: 10 }, { k: 'pick', n: 'Free pick', min: 10 }]]].forEach(([id, fb, c, sched, inst], ix) => {
        const e = H.get('m.players', id), gone = (H.col('m.players')[id] || {})._del; if (gone || (!P.kids[id] && !e)) return;
        out.push(Object.assign({ id, sort: ix, name: pname(P.kids[id]) || fb, pid: P.kids[id], c, little: id === 'his', days: ['Mon', 'Tue', 'Wed', 'Thu'], inst, sched }, e || {}));
      });
      return out.concat(L.filter(p => p.id !== 'her' && p.id !== 'his'));
    }
    return L.map(p => Object.assign({ days: [], inst: [] }, p, p.pid && pname(p.pid) ? { name: pname(p.pid) } : {}));
  }
  const player = id => players().find(p => p.id === id);
  // which plan week and day a date falls in
  function pw(d) { const P = plan(); if (!P || !P.weeks) return null; const m = iso(monday(d)), n = P.weeks.indexOf(m) + 1; return n ? { n, d: dow(d) } : null; }
  const keyFor = (d, who, k) => { const w = pw(d); return w ? w.n + w.d + '_' + who + '_' + k : iso(d) + '_' + who + '_' + k; };
  const done = (d, who, k) => { const r = H.get('m.done', keyFor(d, who, k)); return !!(r && r.v); };
  // finished blocks carry their minutes, date and person, so heaps Homeschool can count them as music class
  const tagOf = (d, who, k) => { if (String(k).includes('.')) return {}; const p = player(who), b = p && blocks(d, p).find(x => x.k === k); return b ? { m: b.min, pid: p.pid || '', date: iso(d) } : {}; };
  const setDone = (d, who, k, v) => H.put('m.done', Object.assign({ id: keyFor(d, who, k), v, at: Date.now() }, v ? tagOf(d, who, k) : {}));

  // a week that came with full pages: its own day list runs the practice
  const book = (d, p) => p ? H.get('m.book', p.id + '_' + iso(monday(d))) : null;
  // a day off inside a week that has pages: say when practice starts, or picks up again
  const restNote = (d, W) => { const i = DAYS.indexOf(dow(d)), on = DAYS.map((x, j) => ((W.days || {})[x] || []).length ? j : -1).filter(j => j >= 0), nx = on.find(j => j > i), nm = nx != null && fmt(add(d, nx - i), { weekday: 'long' }); return nm == null || nm === false ? 'That’s all the practice for this week. Play for fun if you feel like it.' : on[0] > i ? `No practice today. Week ${W.n}, “${esc(W.t)},” starts ${nm}.` : `No practice today. Next one is ${nm}.`; };
  const nextWeek = (d, p) => { const t = iso(monday(d)); return H.list('m.book').filter(r => r.who === p.id && r.w > t).sort((a, b) => a.w.localeCompare(b.w))[0]; };
  function blocks(d, p) {
    const W = book(d, p); if (W) { const L = W.days[dow(d)]; return L ? [{ k: 'day', n: 'Practice', min: L.reduce((a, x) => a + x.m, 0), L }] : []; }
    if (!pw(d) && nextWeek(d, p)) return []; // a break between written weeks
    const w = dow(d); if (!(p.days || []).includes(w)) return [];
    if (p.sched) return (p.sched[w] || []).map(([k, min]) => { const x = (p.inst || []).find(i => i.k === k) || { k, n: k }; return { k, n: x.n, min }; });
    return (p.inst || []).filter(i => !(i.days && i.days.length) || i.days.includes(w)).map(i => ({ k: i.k, n: i.n, min: +i.min || 15 }));
  }
  // the written lesson for a block, if there is one
  function lesson(d, p, k) {
    const P = plan(), w = pw(d); if (!P || !w) return null; const n = String(w.n);
    if (P.v === 2) { const L = ((((P.wk || {})[n] || {}).p || {})[p.id] || {})[k]; return L ? { t: L.t, s: L.s, steps: L.steps || [], got: L.got, tip: L.tip, what: L.what, sheets: L.sheets || (L.sheet ? [L.sheet] : []) } : null; }
    let t = '', s = '', lk = '';
    if (p.id === 'her') { const r = (P.her || {})[n] || []; if (k === 'piano') { t = r[1]; s = [r[2] && 'Songs: ' + r[2], r[3] && 'Warm-up: ' + r[3]].filter(Boolean).join(' · '); lk = 'hp'; } else if (k === 'guitar') { t = r[4]; s = r[5] ? 'Play: ' + r[5] : ''; lk = 'hg'; } }
    else if (p.id === 'his') { const r = (P.his || {})[n] || []; if (k === 'pick') { t = 'Pick any instrument, then a mini concert'; lk = 'pick'; } else { t = r[{ piano: 1, drums: 2, guitar: 3 }[k]]; lk = { piano: 'kp', drums: 'kd', guitar: 'kg' }[k]; } }
    if (!t && !lk) return null;
    const M = H.get('m.les', 'main') || {}, L = lk === 'pick' ? M.pick : ((M.w || {})[n] || {})[lk];
    return { t, s, what: L && L[0], steps: L ? L[1] : [], got: L && L[2], tip: L && L[3] };
  }
  const songsFor = (who, inst) => H.list('m.songs').filter(x => x.who === who && (!inst || !x.inst || x.inst === inst));
  const lastNote = who => H.list('m.notes').filter(n => n.who === who).sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0];
  // every block becomes a short, ordered session: from the written lesson, or built from the family's own songs
  function session(d, p, b) {
    const W = b.k === 'day' && book(d, p); if (W) return { L: null, W, title: W.t, sub: '', steps: W.days[dow(d)].map((x, i) => ({ id: String(i), x: x.x, h: x.h, m: x.m, tag: x.i, pg: x.pg })) };
    const L = lesson(d, p, b.k), ix = Math.floor(d / 864e5);
    if (L && L.steps.length) { const per = Math.max(1, Math.floor(b.min / L.steps.length)); return { L, title: clean(L.t), sub: L.s, steps: L.steps.map((x, i) => ({ id: String(i), x, m: i === L.steps.length - 1 ? Math.max(1, b.min - per * (L.steps.length - 1)) : per, tag: i ? '' : 'Warm-up' })) }; }
    const F = famOf(b.n), A = songsFor(p.id, b.k), le = A.filter(x => !x.st), po = A.filter(x => x.st === 1), ms = A.filter(x => x.st === 2), pick = a => a[ix % a.length], st = [];
    const note = lastNote(p.id), fix = note && note.fix && (!note.inst || note.inst === b.k) ? note.fix : '';
    st.push({ id: 'w', tag: 'Warm-up', x: pick(F.warm), w: 1.5 });
    if (L && L.t) st.push({ id: 'l', tag: 'This week', x: clean(L.t), p: L.s, w: 4 });
    if (le.length) { const s = pick(le); st.push({ id: 'n', tag: 'New piece', x: s.name, p: pick(HOW), w: 4, song: s.id }); }
    if (fix) st.push({ id: 'f', tag: 'From the lesson', x: fix, p: 'Your teacher asked for this one.', w: 2 });
    if (po.length) { const s = pick(po); st.push({ id: 'p', tag: 'Polish', x: s.name, p: pick(POLISH), w: 2.5, song: s.id }); }
    st.push(ms.length ? { id: 'g', tag: 'Just for fun', x: pick(ms).name, p: 'You already own this one. Enjoy it.', w: 2, song: pick(ms).id } : { id: 'g', tag: 'Just for fun', x: 'Play anything you like', p: 'End on something that sounds good.', w: 1.5 });
    const tot = st.reduce((a, x) => a + x.w, 0); let left = b.min; st.forEach((x, i) => { x.m = i === st.length - 1 ? Math.max(1, left) : Math.max(1, Math.round(b.min * x.w / tot)); left -= x.m; });
    return { L: null, title: L && L.t ? clean(L.t) : (le[0] || po[0] || {}).name || b.n + ' practice', sub: '', steps: st };
  }
  const blockDone = (d, p, b) => done(d, p.id, b.k);
  const dayDone = (d, p) => { const B = blocks(d, p); return B.length > 0 && B.every(b => blockDone(d, p, b)); };
  function streak(p) { let s = 0, d = U.today(), g = 0; if (blocks(d, p).length && !dayDone(d, p)) d = add(d, -1); while (g++ < 400) { if (blocks(d, p).length) { if (dayDone(d, p)) s++; else break; } d = add(d, -1); if (!(p.days || []).length) break; } return s; }
  function minutes(p, from, to) { let m = 0; for (let d = from; d <= to; d = add(d, 1)) blocks(d, p).forEach(b => { if (blockDone(d, p, b)) m += b.min; }); const a = iso(from), z = iso(to); H.list('m.log').forEach(l => { if (l.who === p.id && l.date >= a && l.date <= z) m += +l.min || 0; }); return m; }
  const firstDay = () => { const ds = H.list('m.done').map(r => r.at).concat(H.list('m.log').map(r => +pd(r.date))).filter(Boolean); return ds.length ? monday(new Date(Math.min(...ds))) : monday(U.today()); };
  // recitals, plus each player's weekly lesson
  function upcoming(days) {
    const t = U.today(), out = [];
    H.list('m.events').filter(e => e.date >= iso(t)).forEach(e => out.push({ d: pd(e.date), e }));
    players().filter(p => p.lday).forEach(p => { for (let i = 0; i < days; i++) { const d = add(t, i); if (dow(d) === p.lday) out.push({ d, les: p }); } });
    const P = plan(); if (P && P.weeks) P.weeks.forEach((w, i) => { const n = String(i + 1), c = P.v === 2 ? ((P.wk || {})[n] || {}).concert : /★/.test(((P.her || {})[n] || []).join('')), d = add(pd(w), 5); if (c && d >= t && !H.list('m.events').some(e => Math.abs(pd(e.date) - d) < 7 * 864e5)) out.push({ d, con: +n }); });
    return out.sort((a, b) => a.d - b.d);
  }
  const nextBig = () => upcoming(1).find(x => x.e || x.con);

  const whoName = id => (player(id) || {}).name || '';
  const SH = window.MSheets({ H, U, esc, I, whoName, printIt: h => printIt(h) });
  const PG = window.MPages({ H, U, esc, I, whoName, players: () => players(), load: SH.load, monday: () => iso(monday(U.today())) });
  const shBtn = (id, t) => SH.has(id) ? `<button class="mshb" data-sh="${esc(id)}">${I('note')}<span>${esc(t || SH.get(id).name)}</span><i>Open music ›</i></button>` : '';
  document.addEventListener('click', e => { const b = e.target.closest('[data-sh]'); if (!b) return; e.stopPropagation(); e.preventDefault(); if (run && run.on) { } SH.open(b.dataset.sh); }, true);

  // ---------- state ----------
  const st = { who: null, date: U.today(), week: monday(U.today()), sk: null };
  const cur = () => { const L = players(); let p = L.find(x => x.id === st.who); if (!p) { p = L[0]; st.who = p && p.id; } return p; };
  const kids = extra => { const L = players(); return L.length < 2 ? '' : `<div class="mkids">${L.map(p => `<button data-who="${p.id}" class="${p.id === st.who ? 'on' : ''}" style="--c:${p.c}"><span>${esc(p.name[0] || '?')}</span>${esc(p.name)}</button>`).join('')}${extra || ''}</div>`; };
  const party = () => { const b = document.createElement('div'); b.className = 'mconf'; for (let i = 0; i < 42; i++) { const e = document.createElement('i'); e.style.cssText = `left:${Math.random() * 100}%;background:${COLORS[i % 6]};animation-delay:${Math.random() * .4}s`; b.appendChild(e); } document.body.appendChild(b); setTimeout(() => b.remove(), 2400); };

  // ---------- Today ----------
  const byInst = L => { const t = {}; L.forEach(x => t[x.i] = (t[x.i] || 0) + x.m); return Object.entries(t).map(([k, v]) => esc(k === 'Both' ? 'Together' : k) + ' ' + v).join(' · '); };
  let run = null; // the practice timer keeps going while you scroll or check things off
  function today(m) {
    const p = cur(); if (!p) return setup(m);
    const d = st.date, isT = iso(d) === iso(U.today()), B = blocks(d, p), w = pw(d), big = nextBig(), P = plan(), sk = streak(p);
    const bk = book(d, p), wkT = bk ? bk.t : w && P && (P.v === 2 || p.id !== 'her' ? ((P.wk || {})[String(w.n)] || {}).title : clean(((P.her || {})[String(w.n)] || [])[1]));
    const total = B.reduce((a, b) => a + b.min, 0), SS = B.map(b => ({ b, s: session(d, p, b) }));
    const les = p.lday === dow(d);
    let h = `<div class="mday"><div><h2>${isT ? 'Today' : DL[dow(d)]}</h2><small>${fmt(d, { weekday: 'long', month: 'long', day: 'numeric' })}${bk ? ' · week ' + bk.n : w ? ' · week ' + w.n + ' of ' + P.weeks.length : ''}</small></div><div class="mnav"><button data-day="-1" aria-label="Day before">‹</button>${isT ? '' : '<button data-day="0">Today</button>'}<button data-day="1" aria-label="Day after">›</button></div></div>`;
    h += kids();
    h += `<div class="mhero" style="--c:${p.c}"><div class="mimg"><img src="img/hero.webp" alt="">${sk ? `<span class="mstreak">${I('fire')}${sk} day${sk > 1 ? 's' : ''}</span>` : ''}${big ? `<span class="mcd">${esc(big.con ? 'Concert' : big.e.name).slice(0, 18)}<b>${Math.round((big.d - (d > U.today() && d <= big.d ? d : U.today())) / 864e5) || 'Today'}</b>${Math.round((big.d - (d > U.today() && d <= big.d ? d : U.today())) / 864e5) ? 'days' : ''}</span>` : ''}</div>
      <div class="mhb"><div class="mht"><small>${esc(p.name)}’s practice</small><h1>${B.length ? total + ' minutes' : 'Rest day'}</h1><p>${B.length ? B.map(b => b.L ? byInst(b.L) : esc(b.n) + ' ' + b.min).join(' · ') : nextWeek(d, p) && !bk ? 'On a break. Play for fun if you feel like it.' : bk ? restNote(d, bk) : 'Nothing planned. Play for fun if you feel like it.'}${wkT && !(bk && !B.length) ? '<br>' + esc(wkT) : ''}</p></div>${B.length ? `<button class="mgo" id="mgo">${run && run.key === iso(d) + p.id ? (run.on ? 'Pause' : 'Go on') : 'Start'}</button>` : `<button class="mgo" data-extra>Log it</button>`}</div>
      ${B.length ? `<div class="mrun" id="mrun">${runBar(SS, d, p)}</div>` : ''}</div>`;
    const nx = !bk && !B.length && nextWeek(d, p); if (nx) h += `<div class="card"><small style="display:block;opacity:.7">Starts ${fmt(add(pd(nx.w), Math.max(0, DAYS.findIndex(x => ((nx.days || {})[x] || []).length))), { weekday: 'long', month: 'long', day: 'numeric' })}</small><b class="f" style="font-size:19px">Week ${nx.n}: ${esc(nx.t)}</b><button class="mshb" data-nx="${esc(nx.w)}">${I('note')}<span>Look at the pages</span><i>Open ›</i></button></div>`;
    if (les) h += `<div class="card soft mles">${I('users')}<div><b class="f">Lesson today${p.ltime ? ' at ' + clock(p.ltime) : ''}</b><small>${esc([p.teacher, p.bring && 'Bring: ' + p.bring].filter(Boolean).join(' · '))}</small></div><button class="btn sm" data-note>Add notes</button></div>`;
    SS.forEach(({ b, s }) => {
      const on = blockDone(d, p, b);
      h += `<div class="card mblk${on ? ' ok' : ''}" style="--c:${p.c}"><div class="mbh"><span class="mic">${I(famOf(b.n).i)}</span><div><small>${s.W ? 'Week ' + s.W.n : esc(b.n)} · ${b.min} min</small><b class="f">${esc(s.title)}</b>${s.sub ? `<small>${esc(s.sub)}</small>` : ''}</div><button class="mck${on ? ' on' : ''}" data-ck="${b.k}" aria-label="${on ? 'Undo' : 'Mark all of'} ${esc(b.n)} done"></button></div>
        ${s.L && s.L.what ? `<p class="mwhat">${esc(s.L.what)}</p>` : ''}
        ${[...new Set((s.L && s.L.sheets || []).concat(s.steps.map(x => x.song && (H.get('m.songs', x.song) || {}).sheet)).filter(Boolean))].map(id => shBtn(id)).join('')}
        ${s.W ? `<button class="mshb" data-pages="1">${I('note')}<span>This week’s pages</span><i>Open ›</i></button><button class="mprb" data-pwk>${I('print')}Print this week</button>` : ''}
        ${s.steps.map(x => { const o = on || done(d, p.id, b.k + '.' + x.id); if (s.W) return `<div class="mstp"><button class="mst${o ? ' on' : ''}" data-st="${b.k}|${x.id}"><i></i><span><em>${esc(x.tag)} · ${x.m} min</em><b>${esc(x.x)}</b>${x.h ? `<small>${esc(x.h)}</small>` : ''}</span></button>${x.pg ? `<button class="mpgb" data-pages="${x.pg}" aria-label="Open page ${x.pg}">Page ${x.pg}</button>` : ''}</div>`; return `<button class="mst${o ? ' on' : ''}" data-st="${b.k}|${x.id}"><i></i><span>${x.tag ? `<em>${x.tag}</em>` : ''}<b>${esc(x.x)}</b>${x.p ? `<small>${esc(x.p)}</small>` : ''}</span><u>${x.m} min</u></button>`; }).join('')}
        ${s.L && s.L.got ? `<div class="mgot">${I('star')}<span><b>You’ve got it when</b> ${esc(s.L.got)}</span></div>` : ''}${s.L && s.L.tip ? `<p class="note">${esc(s.L.tip)}</p>` : ''}</div>`;
    });
    if (B.length && !bk && !songsFor(p.id).length && !B.some(b => lesson(d, p, b.k))) h += `<button class="card mcta" data-song>${I('note')}<span><b class="f">Add what ${esc(p.name)} is working on</b><small>A piece, a page or a song. Practice builds itself around it.</small></span><i>›</i></button>`;
    if (B.length && dayDone(d, p)) h += stickerCard(d, p);
    h += `<div class="mtools"><button data-go="play">${I('metro')}Metronome</button><button data-go="play" data-x="tuner">${I('ear')}Tuner</button><button data-extra>${I('clock')}Log extra time</button></div>`;
    m.innerHTML = h; wireToday(m, d, p, B, SS);
  }
  const STK = ['star', 'heart', 'fire', 'note', 'trophy', 'drum', 'guitar', 'sun'];
  function stickerCard(d, p) { const s = H.get('m.stk', p.id + '_' + iso(d)); return s ? `<div class="card soft mles"><span class="mstk" style="--c:${p.c}">${I(s.s)}</span><div><b class="f">Practice done</b><small>That sticker is in ${esc(p.name)}’s book.</small></div></div>` : `<div class="card soft"><b class="f">All done! Pick a sticker</b><div class="mstks">${STK.map((k, i) => `<button class="mstk" data-stk="${k}" style="--c:${COLORS[i % 6]}" aria-label="${k} sticker">${I(k)}</button>`).join('')}</div></div>`; }
  const flat = SS => SS.flatMap(({ b, s }) => s.steps.map(x => ({ k: b.k, id: x.id, x: x.x, m: x.m })));
  function runBar(SS, d, p) {
    if (!run || run.key !== iso(d) + p.id) return `<div class="mseg">${flat(SS).map(x => `<i style="flex:${x.m}"></i>`).join('')}</div>`;
    const F = run.steps, left = Math.max(0, run.total - run.el); let acc = 0, ci = F.length - 1; const seg = F.map((x, i) => { const s = x.m * 60, f = Math.max(0, Math.min(1, (run.el - acc) / s)); if (run.el >= acc && run.el < acc + s) ci = i; acc += s; return `<i style="flex:${x.m}"><b style="width:${f * 100}%"></b></i>`; }).join('');
    let before = 0; for (let i = 0; i < ci; i++) before += F[i].m * 60; const sl = Math.max(0, F[ci].m * 60 - (run.el - before));
    return `<div class="mseg">${seg}</div><div class="mnow"><span class="mclk">${Math.floor(sl / 60)}:${String(Math.floor(sl % 60)).padStart(2, '0')}</span><span><small>Now · ${ci + 1} of ${F.length} · ${Math.ceil(left / 60)} min left</small><b>${esc(F[ci].x)}</b></span><button data-skip aria-label="Next step">Next ›</button></div>`;
  }
  function tick() { if (!run || !run.on) return; const n = Date.now(); run.el += (n - run.t) / 1000; run.t = n; let acc = 0, ci = 0; run.steps.forEach((x, i) => { if (run.el >= acc) ci = i; acc += x.m * 60; }); if (ci !== run.ci) { for (let i = run.ci; i < ci; i++) finish(run.steps[i]); run.ci = ci; S.ding(); }
    if (run.el >= run.total) { finish(run.steps[run.steps.length - 1]); const w = run.who; clearInterval(run.iv); run = null; S.ding(); party(); U.toast('Practice done. Great work, ' + ((player(w) || {}).name || '') + '!'); window.HAPP && HAPP.rerender(); return; }
    const e = document.getElementById('mrun'); if (e && run.show) e.innerHTML = runBar(null, run.date, player(run.who)); }
  function finish(x) { const p = player(run.who); if (!p || done(run.date, p.id, x.k + '.' + x.id)) return; setDone(run.date, p.id, x.k + '.' + x.id, true); roll(run.date, p, x.k); }
  // when every step is checked, the block is done
  function roll(d, p, k) { const b = blocks(d, p).find(x => x.k === k); if (!b) return; const s = session(d, p, b); if (s.steps.every(x => done(d, p.id, k + '.' + x.id)) && !blockDone(d, p, b)) { setDone(d, p.id, k, true); if (dayDone(d, p)) party(); } }
  function wireToday(m, d, p, B, SS) {
    const g = m.querySelector('#mgo'), key = iso(d) + p.id; if (run) run.show = run.key === key;
    if (g) g.onclick = () => { S.wake(); if (run && run.key === key) { run.on = !run.on; run.t = Date.now(); g.textContent = run.on ? 'Pause' : 'Go on'; return; } if (run) clearInterval(run.iv); const F = flat(SS); run = { key, who: p.id, date: d, steps: F, total: F.reduce((a, x) => a + x.m * 60, 0), el: 0, t: Date.now(), on: true, ci: 0, show: true, iv: setInterval(tick, 500) }; g.textContent = 'Pause'; try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => { }); } catch (e) { } tick(); };
    m.onclick = e => {
      const t = e.target.closest('button'); if (!t) return; const ds = t.dataset;
      if (ds.who) { st.who = ds.who; return HAPP.rerender(); }
      if ('day' in ds) { st.date = +ds.day ? add(d, +ds.day) : U.today(); return HAPP.rerender(); }
      if ('skip' in ds && run) { let acc = 0; for (const x of run.steps) { acc += x.m * 60; if (acc > run.el) { run.el = acc; break; } } return tick(); }
      if (ds.nx) return PG.open(PG.find(p.id, ds.nx), 1);
      if ('pwk' in ds) return PG.printSheet(book(d, p));
      if (ds.pages) return PG.open(book(d, p), +ds.pages);
      if (ds.ck) { const b = B.find(x => x.k === ds.ck), on = blockDone(d, p, b); if (on) session(d, p, b).steps.forEach(x => done(d, p.id, b.k + '.' + x.id) && setDone(d, p.id, b.k + '.' + x.id, false)); setDone(d, p.id, b.k, !on); if (!on) { if (dayDone(d, p)) party(); else U.toast('Nice. On to the next one.'); } return; }
      if (ds.st) { const [k, i] = ds.st.split('|'), b = B.find(x => x.k === k), all = blockDone(d, p, b), on = all || done(d, p.id, k + '.' + i); if (all) { session(d, p, b).steps.forEach(x => setDone(d, p.id, k + '.' + x.id, x.id !== i)); setDone(d, p.id, k, false); } else { setDone(d, p.id, k + '.' + i, !on); if (!on) roll(d, p, k); } return; }
      if (ds.stk) { H.put('m.stk', { id: p.id + '_' + iso(d), who: p.id, date: iso(d), s: ds.stk }); return party(); }
      if ('song' in ds) return songSheet({ who: p.id, inst: (p.inst[0] || {}).k });
      if ('note' in ds) return noteSheet({ who: p.id, date: iso(d) });
      if ('extra' in ds) return extraSheet(p, d);
      if (ds.go) { st.x = ds.x; HAPP.go(ds.go); }
    };
  }
  function extraSheet(p, d) { let v = 15; U.sheet(`<h2>Log extra time</h2><p class="note" style="margin-bottom:10px">Jamming on the couch counts too.</p><div class="pills">${[5, 10, 15, 20, 30, 45, 60].map(n => `<button class="pill${n === 15 ? ' on' : ''}" data-n="${n}">${n} min</button>`).join('')}</div><label class="fld"><span>What did ${esc(p.name)} play? (optional)</span><input name="what"></label><button class="btn w a" id="sv">Save</button>`, (s, close) => { s.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { v = +b.dataset.n; s.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('on', x === b)); }); s.querySelector('#sv').onclick = () => { H.put('m.log', { who: p.id, pid: p.pid || '', date: iso(d), min: v, what: U.form(s).what }); close(); U.toast(v + ' minutes added'); }; }); }

  // ---------- setup and players ----------
  function setup(m) {
    m.innerHTML = `<div class="mhero" style="--c:#F2C94C"><div class="mimg"><img src="img/hero.webp" alt=""></div><div class="mhb"><div class="mht"><small>Welcome</small><h1>Who’s playing?</h1><p>Add each player, what they play and which days. Practice plans itself from there.</p></div></div></div>
      <button class="btn w a" id="ap">+ Add a player</button>${H.list('fam.people').length ? `<p class="note" style="margin:14px 0 6px">Or start with someone in your family:</p><div class="pills" style="flex-wrap:wrap">${H.list('fam.people').map(x => `<button class="pill" data-p="${x.id}">${esc(x.name)}</button>`).join('')}</div>` : ''}`;
    m.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'ap') playerSheet(); if (b.dataset.p) playerSheet(null, b.dataset.p); };
  }
  const chips = (nm, on) => `<div class="mdays" data-days="${nm}">${DAYS.map(d => `<button type="button" data-d="${d}" class="${on.includes(d) ? 'on' : ''}">${d}</button>`).join('')}</div>`;
  function playerSheet(id, pid) {
    const p = id ? JSON.parse(JSON.stringify(player(id))) : { name: pid ? pname(pid) : '', pid: pid || '', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], inst: [{ n: '', min: 15 }], c: COLORS[players().length % 6] };
    const custom = !!p.sched;
    U.sheet(`<h2>${id ? 'Edit ' + esc(p.name) : 'Add a player'}</h2><label class="fld"><span>Name</span><input name="name" value="${esc(p.name)}" autocomplete="off"></label>
      <div class="fld"><span>Color</span><div class="mcols">${COLORS.map(c => `<button type="button" data-c="${c}" class="${c === p.c ? 'on' : ''}" style="background:${c}" aria-label="Color"></button>`).join('')}</div></div>
      <div class="fld"><span>Practice days</span>${chips('days', p.days)}</div>
      <div class="fld"><span>Instruments and minutes each day</span><div id="ins"></div><button type="button" class="btn sm ghost" id="ai">+ Another instrument</button>${custom ? '<p class="note">This plan uses different minutes on different days. Changing days or minutes here makes every day the same.</p>' : ''}</div>
      <label class="fld ck"><input type="checkbox" name="little" ${p.little ? 'checked' : ''}><span>Little one: keep it playful</span></label>
      <details class="mdet" ${p.teacher || p.lday ? 'open' : ''}><summary class="f">Lessons and teacher</summary><label class="fld"><span>Teacher</span><input name="teacher" value="${esc(p.teacher)}" placeholder="Ms. Kim"></label><div class="grid2"><label class="fld"><span>Lesson day</span><select name="lday"><option value="">No lessons</option>${DAYS.map(d => `<option value="${d}" ${p.lday === d ? 'selected' : ''}>${DL[d]}</option>`).join('')}</select></label><label class="fld"><span>Time</span><input type="time" name="ltime" value="${esc(p.ltime)}"></label></div><label class="fld"><span>What to bring</span><input name="bring" value="${esc(p.bring)}" placeholder="Book 2, notebook, shoulder rest"></label></details>
      <button class="btn w a" id="sv">Save</button><p class="note" id="er" style="color:#B23A17"></p>${id ? '<button class="btn w ghost" id="rm" style="margin-top:6px">Remove player</button>' : ''}`, (s, close) => {
      const ins = s.querySelector('#ins'); let touched = false;
      const draw = () => { ins.innerHTML = p.inst.map((x, i) => `<div class="minr"><input data-i="${i}" data-f="n" value="${esc(x.n)}" placeholder="Piano, violin, drums..." aria-label="Instrument" list="mil"><input data-i="${i}" data-f="min" type="number" inputmode="numeric" min="1" max="240" value="${x.min}" aria-label="Minutes"><small>min</small>${p.inst.length > 1 ? `<button type="button" data-x="${i}" aria-label="Remove">×</button>` : ''}${p.inst.length > 1 ? `<div class="mwhen"><button type="button" data-all="${i}" class="${x.days && x.days.length ? '' : 'on'}">Every practice day</button>${p.days.map(d => `<button type="button" data-id="${i}|${d}" class="${(x.days || []).includes(d) ? 'on' : ''}">${d}</button>`).join('')}</div>` : ''}</div>`).join('') + '<datalist id="mil">' + ['Piano', 'Guitar', 'Violin', 'Ukulele', 'Drums', 'Voice', 'Cello', 'Flute', 'Clarinet', 'Trumpet', 'Saxophone', 'Recorder', 'Bass'].map(x => `<option>${x}</option>`).join('') + '</datalist>'; };
      draw();
      s.addEventListener('input', e => { const t = e.target; if (t.dataset.f) { p.inst[+t.dataset.i][t.dataset.f] = t.dataset.f === 'min' ? +t.value : t.value; if (t.dataset.f === 'min') touched = true; } });
      s.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; const ds = t.dataset;
        if (ds.c) { p.c = ds.c; s.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === t)); }
        if (ds.d) { touched = true; const a = p.days, i = a.indexOf(ds.d); i < 0 ? a.push(ds.d) : a.splice(i, 1); t.classList.toggle('on'); draw(); }
        if (ds.all) { touched = true; p.inst[+ds.all].days = []; draw(); }
        if (ds.id) { touched = true; const [i, d] = ds.id.split('|'), x = p.inst[+i]; x.days = x.days || []; const j = x.days.indexOf(d); j < 0 ? x.days.push(d) : x.days.splice(j, 1); draw(); }
        if (ds.x) { touched = true; p.inst.splice(+ds.x, 1); draw(); }
        if (t.id === 'ai') { p.inst.push({ n: '', min: 15 }); draw(); } });
      s.querySelector('#sv').onclick = () => {
        const f = U.form(s), er = s.querySelector('#er'); if (!f.name) { er.textContent = 'Add a name.'; return; } if (!p.days.length) { er.textContent = 'Pick at least one practice day.'; return; }
        const used = {}; p.inst = p.inst.filter(x => String(x.n || '').trim()).map(x => { let k = x.k || slug(x.n); while (used[k]) k += '2'; used[k] = 1; return { k, n: x.n.trim(), min: Math.max(1, +x.min || 15), days: (x.days || []).filter(d => p.days.includes(d)) }; });
        if (!p.inst.length) { er.textContent = 'Add at least one instrument.'; return; }
        const r = { id: p.id, name: f.name, pid: p.pid || '', c: p.c, days: DAYS.filter(d => p.days.includes(d)), inst: p.inst, little: f.little, teacher: f.teacher, lday: f.lday, ltime: f.ltime, bring: f.bring, sched: custom && !touched ? p.sched : null };
        const px = r.pid && H.get('fam.people', r.pid); if (px && px.name !== f.name) H.put('fam.people', { id: px.id, name: f.name }); if (!r.pid) { const m0 = H.list('fam.people').find(x => x.name.toLowerCase() === f.name.toLowerCase()); r.pid = m0 ? m0.id : H.put('fam.people', { name: f.name }).id; }
        const o = H.put('m.players', r); st.who = o.id; close(); U.toast(f.name + ' is set'); };
      const rm = s.querySelector('#rm'); if (rm) rm.onclick = () => { if (!rm.dataset.a) { rm.dataset.a = 1; rm.textContent = 'Tap again to remove ' + p.name; return; } if (!H.get('m.players', p.id)) H.put('m.players', { id: p.id, name: p.name }); H.del('m.players', p.id); close(); }; });
  }

  // ---------- Songs: the ladder and the wall ----------
  const LAD = [['Learning', 'New notes, slow and careful'], ['Polishing', 'Smooth it out and add feeling'], ['Mastered', 'On the wall for good']];
  // the music book: every page of sheet music a player has, grouped by instrument, with the week it's used
  const bookOf = p => H.list('m.sheets').filter(q => q.who === p.id && SH.has(q.id)).sort((a, b) => (a.sort || 0) - (b.sort || 0));
  function weekOf(id, p) { const P = plan(); if (!P || P.v !== 2) return 0; return (P.weeks.findIndex((_, i) => Object.values(((P.wk[i + 1] || {}).p || {})[p.id] || {}).some(l => (l.sheets || [l.sheet]).includes(id))) + 1) || 0; }
  function bookSheet(p) { const B = bookOf(p), K = [...new Set(B.map(q => q.inst))]; U.sheet(`<h2>${esc(p.name)}\u2019s music book</h2><p class="note" style="margin-bottom:8px">${B.length} page${B.length > 1 ? 's' : ''}. Tap one to see it and hear it.</p><div class="mbk">${K.map(k => `<h4>${esc((p.inst.find(i => i.k === k) || {}).n || k || 'Music')}</h4>${B.filter(q => q.inst === k).map(q => { const w = weekOf(q.id, p); return `<button class="mshb" data-sh="${esc(q.id)}">${I('note')}<span>${esc(q.name)}<small style="display:block;font:500 13.5px 'Hanken Grotesk',sans-serif;opacity:.75">${esc([w ? 'Starts week ' + w : '', q.kind === 'warm' ? 'Warm-up' : q.by].filter(Boolean).join(' \u00B7 '))}</small></span><i>Open \u203A</i></button>`; }).join('')}`).join('')}</div><button class="btn w a" id="pbk" style="margin-top:14px">Print the whole book</button>`, s => { s.querySelector('#pbk').onclick = () => SH.print(B.map(q => q.id)); }); }
  // pieces from the written weeks land in Learning by themselves: this week's (or the next one's, on a break) and last week's
  const soon = p => { const t = iso(monday(U.today())); return PG.all(p.id).find(w => w.w >= t); };
  function fromPages(p, A) { const W = soon(p); if (!W) return []; const L = PG.all(p.id), i = L.indexOf(W), out = []; [W, W.w === iso(monday(U.today())) ? L[i - 1] : null].filter(Boolean).forEach(w => (w.songs || []).forEach((x, k) => { if (!A.concat(out).some(a => a.name === x.name)) out.push({ id: 'pg|' + w.w + '|' + k, name: x.name, by: x.by, inst: x.inst, st: 0, who: p.id, auto: 1 }); })); return out; }
  const saveAuto = (p, id) => { if (!/^pg\|/.test(id)) return H.get('m.songs', id); const [, w, k] = id.split('|'), x = PG.find(p.id, w).songs[+k]; return H.put('m.songs', { who: p.id, name: x.name, by: x.by || '', inst: x.inst, st: 0, when: '' }); };
  // the page in the written weeks that has a piece's music
  function pageOf(p, name) { for (const w of PG.all(p.id)) if ((w.songs || []).some(x => x.name === name)) { const T = [...w.html.matchAll(/<h2>(.*?)<\/h2>/g)].map(m => m[1].replace(/<[^>]+>/g, '')), i = T.indexOf(name), k = i < 0 ? T.findIndex(t => t.startsWith(name)) : i; return { w: w.w, pg: k < 0 ? 1 : k + 1 }; } return null; }
  function weeksSheet(p) { const L = PG.all(p.id), t = iso(monday(U.today())); U.sheet(`<h2>${esc(p.name)}’s weekly pages</h2><div class="card soft">${L.map(w => `<button class="mpw${w.w === t ? ' now' : ''}" data-ow="${esc(w.w)}"><b>${w.n}</b><span><small>${esc(w.d || '')}${w.w === t ? ' · this week' : ''}</small>${esc(w.t)}</span></button>`).join('')}</div>`, (s, close) => { s.onclick = e => { const b = e.target.closest('[data-ow]'); if (b) { close(); PG.open(PG.find(p.id, b.dataset.ow), 1); } }; }); }
  function songs(m) {
    const p = cur(); if (!p) return setup(m); const A = songsFor(p.id), AU = fromPages(p, A), ms = A.filter(x => x.st === 2), stk = H.list('m.stk').filter(x => x.who === p.id).sort((a, b) => b.date.localeCompare(a.date));
    const total = minutes(p, firstDay(), U.today()), sk = streak(p), B = [['First song mastered', ms.length >= 1], ['5 songs', ms.length >= 5], ['10 songs', ms.length >= 10], ['3-day streak', sk >= 3 || stk.length >= 3], ['10 practices', stk.length >= 10], ['5 hours', total >= 300], ['20 hours', total >= 1200], ['50 hours', total >= 3000]];
    m.innerHTML = `<div class="h"><h2>${esc(p.name)}’s songs</h2><button class="btn sm a" data-add>+ Add a song</button></div>${kids()}${bookOf(p).length ? `<button class="mshb" data-book style="margin:0 0 14px">${I('note')}<span>${esc(p.name)}\u2019s music book<small style="display:block;font:500 14px 'Hanken Grotesk',sans-serif;opacity:.75">${bookOf(p).length} page${bookOf(p).length > 1 ? 's' : ''} of sheet music</small></span><i>Open \u203A</i></button>` : ''}
      ${PG.all(p.id).length ? `<button class="mshb" data-weeks style="margin:0 0 14px">${I('note')}<span>${esc(p.name)}’s weekly pages<small style="display:block;font:500 14px 'Hanken Grotesk',sans-serif;opacity:.75">${PG.all(p.id).length} weeks of music and how-tos</small></span><i>Open ›</i></button>` : ''}
      <p class="note" style="margin:0 0 10px">Tap a piece to open its music. When it’s ready, move it up: Learning, then Polishing, then the wall.</p>
      ${[0, 1].map(k => { const L = (k ? [] : AU).concat(A.filter(x => (x.st || 0) === k)); return `<div class="card mlad" style="--c:${p.c}"><b class="f">${LAD[k][0]}</b><small>${LAD[k][1]}</small>${L.map(x => { const at = pageOf(p, x.name); return `<div class="msg1"><button class="msgo" ${at ? `data-at="${at.w}|${at.pg}"` : SH.has(x.sheet) ? `data-sh="${x.sheet}"` : `data-ed="${x.id}"`}><span class="mic">${I(famOf((p.inst.find(i => i.k === x.inst) || {}).n).i)}</span><span><b>${esc(x.name)}</b><small>${esc([(p.inst.find(i => i.k === x.inst) || {}).n, x.by].filter(Boolean).join(' · '))}</small></span><i>›</i></button><div class="msg2">${x.auto ? '' : `<button class="btn sm ghost" data-ed="${x.id}">Edit</button>`}<button class="btn sm" data-up="${x.id}">${k ? 'Move to the wall' : 'Move to Polishing'}</button></div></div>`; }).join('') || `<p class="note">${k ? 'Songs move here once the notes are in.' : 'Add the piece, page or song they’re on now.'}</p>`}</div>`; }).join('')}
      <div class="h"><h2>The wall</h2><small>${ms.length} mastered</small></div>${ms.length ? `<div class="mwall">${ms.map((x, i) => `<button data-ed="${x.id}" style="--c:${COLORS[i % 6]};--r:${[-2, 1.5, -1, 2, -1.5, 1][i % 6]}deg">${I(famOf((p.inst.find(j => j.k === x.inst) || {}).n).i)}<b>${esc(x.name)}</b><small>${x.when ? fmt(pd(x.when)) : ''}</small></button>`).join('')}</div>` : '<p class="empty">The first mastered song goes right here.</p>'}
      ${stk.length ? `<div class="h"><h2>Sticker book</h2><small>${stk.length} practices</small></div><div class="card soft mbook">${stk.slice(0, 60).map((x, i) => `<span class="mstk" style="--c:${COLORS[i % 6]}" title="${x.date}">${I(x.s)}</span>`).join('')}</div>` : ''}
      <div class="h"><h2>Badges</h2></div><div class="mbad">${B.map(([n, ok]) => `<span class="${ok ? 'on' : ''}">${I(ok ? 'trophy' : 'lock')}${n}</span>`).join('')}</div>${pathCard(p)}`;
    m.onclick = e => { const b = e.target.closest('button'); if (!b) return; const ds = b.dataset; if (ds.who) { st.who = ds.who; return HAPP.rerender(); } if ('book' in ds) return bookSheet(p); if ('weeks' in ds) return weeksSheet(p); if (ds.at) { const [w, n] = ds.at.split('|'); return PG.open(PG.find(p.id, w), +n); } if ('add' in ds) return songSheet({ who: p.id, inst: (p.inst[0] || {}).k }); if (ds.ed) return songSheet(H.get('m.songs', ds.ed)); if (ds.up) { const x = saveAuto(p, ds.up), n = (x.st || 0) + 1; H.put('m.songs', { id: x.id, st: n, when: n === 2 ? iso(U.today()) : x.when || '' }); if (n === 2) { party(); U.toast(x.name + ' is on the wall!'); } else U.toast(x.name + ' moved to Polishing'); } if (ds.wk) { st.date = pd(ds.wk); HAPP.go('today'); } };
  }
  function pathCard(p) { const P = plan(); if (!P || !P.weeks) return ''; const nw = pw(U.today()), c = nw ? nw.n : 0; return `<div class="h"><h2>The path</h2><small>${P.weeks.length} weeks</small></div><div class="card soft">${P.weeks.map((w, i) => { const n = i + 1, t = p.inst.map(x => { const d = add(pd(w), 0), L = book(d, p) ? null : lesson(d, p, x.k); return L && L.t && x.k !== 'pick' ? x.n + ': ' + clean(L.t) : ''; }).filter(Boolean).join(' · ') || (book(pd(w), p) || {}).t; return t ? `<button class="mpw${n === c ? ' now' : ''}" data-wk="${w}"><b>${n}</b><span><small>${fmt(pd(w))}${n === c ? ' · this week' : ''}</small>${esc(t)}</span></button>` : ''; }).join('')}</div>`; }
  function songSheet(x) {
    const p = player(x.who); if (!p) return;
    U.sheet(`<h2>${x.id ? 'Edit song' : 'Add a song'}</h2><label class="fld"><span>Song, piece or page</span><input name="name" value="${esc(x.name)}" placeholder="Ode to Joy, or Book 2 page 14"></label><label class="fld"><span>From (optional)</span><input name="by" value="${esc(x.by)}" placeholder="Composer, book or artist"></label>${p.inst.length > 1 ? `<label class="fld"><span>Instrument</span><select name="inst">${p.inst.filter(i => i.k !== 'pick').map(i => `<option value="${i.k}" ${i.k === x.inst ? 'selected' : ''}>${esc(i.n)}</option>`).join('')}</select></label>` : ''}<label class="fld"><span>Where is it?</span><select name="st">${LAD.map((l, i) => `<option value="${i}" ${(+x.st || 0) === i ? 'selected' : ''}>${l[0]}</option>`).join('')}</select></label>${SH.has(x.sheet) ? shBtn(x.sheet, 'Sheet music') : ''}<label class="btn w ghost" style="display:block;text-align:center;margin-bottom:10px;cursor:pointer"><span id="sfl">${SH.has(x.sheet) ? 'Add another page' : 'Snap the page from your book'}</span><input type="file" accept="image/*" multiple id="sf" hidden></label><button class="btn w a" id="sv">Save</button>${x.id ? '<button class="btn w ghost" id="rm" style="margin-top:8px">Delete</button>' : ''}`, (s, close) => {
      let files = []; s.querySelector('#sf').onchange = e => { files = [...e.target.files]; s.querySelector('#sfl').textContent = files.length + ' page' + (files.length === 1 ? '' : 's') + ' ready to save'; };
      s.querySelector('#sv').onclick = async () => { const f = U.form(s); if (!f.name) return; const inst = f.inst || (p.inst[0] || {}).k; let sheet = x.sheet || ''; if (files.length) { s.querySelector('#sv').textContent = 'Saving\u2026'; sheet = await SH.addPhotos(sheet, { who: x.who, inst, name: f.name, by: f.by }, files); } H.put('m.songs', { id: x.id, sheet, who: x.who, name: f.name, by: f.by, inst: f.inst || (p.inst[0] || {}).k, st: +f.st, when: +f.st === 2 ? x.when || iso(U.today()) : '' }); close(); };
      const r = s.querySelector('#rm'); if (r) r.onclick = () => { H.del('m.songs', x.id); close(); U.toast('Deleted', { act: 'Undo', fn: () => H.undel('m.songs', x.id) }); }; });
  }

  // ---------- Calendar: the week, lessons, recitals and notes ----------
  function cal(m) {
    const p = cur(); if (!p) return setup(m); const L = players(), w0 = st.week, up = upcoming(21).slice(0, 8), notes = H.list('m.notes').filter(n => n.who === p.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    m.innerHTML = `<div class="mday"><div><h2>${iso(w0) === iso(monday(U.today())) ? 'This week' : 'Week of ' + fmt(w0)}</h2><small>${fmt(w0)} to ${fmt(add(w0, 6))}</small></div><div class="mnav"><button data-w="-7" aria-label="Week before">‹</button><button data-w="7" aria-label="Week after">›</button></div></div>
      <div class="card soft mweek">${DAYS.map((x, i) => { const d = add(w0, i), ev = H.list('m.events').filter(e => e.date === iso(d)); const rows = L.map(q => { const B = blocks(d, q); return B.length ? `<button data-day="${iso(d)}" data-pw="${q.id}" style="--c:${q.c}"><i class="${dayDone(d, q) ? 'on' : ''}"></i><b>${esc(q.name)}</b> ${B.map(b => b.L ? byInst(b.L).replace(/ · /g, ', ') : esc(b.n) + ' ' + b.min).join(', ')}</button>` : ''; }).join('') + L.filter(q => q.lday === x).map(q => `<em>${esc(q.name)}: lesson${q.ltime ? ' ' + clock(q.ltime) : ''}</em>`).join('') + ev.map(e => `<em class="ev">${esc(e.name)}${e.time ? ' ' + clock(e.time) : ''}</em>`).join(''); return `<div class="${iso(d) === iso(U.today()) ? 'now' : ''}"><span>${x}<small>${d.getDate()}</small></span><div>${rows || '<small>Rest day</small>'}</div></div>`; }).join('')}</div>
      <div class="h"><h2>Coming up</h2><button class="btn sm a" data-ev>+ Recital or event</button></div><div class="card soft">${up.map(x => x.e ? `<button class="row mlb mev" data-ee="${x.e.id}"><span class="mdt">${fmt(x.d, { month: 'short' })}<b>${x.d.getDate()}</b></span><span class="gr">${esc(x.e.name)}<small>${esc([x.e.time && clock(x.e.time), x.e.where, (x.e.who || []).map(i => (player(i) || {}).name).filter(Boolean).join(', '), x.e.bring && 'Bring: ' + x.e.bring].filter(Boolean).join(' · '))}</small></span><b class="tag">${Math.round((x.d - U.today()) / 864e5) || 'Today'}${Math.round((x.d - U.today()) / 864e5) ? ' days' : ''}</b></button>` : x.con ? `<div class="row"><span class="mdt">${fmt(x.d, { month: 'short' })}<b>${x.d.getDate()}</b></span><span class="gr">Family concert week<small>Week ${x.con} of the plan. Pick songs from the wall.</small></span></div>` : `<div class="row"><span class="mdt">${fmt(x.d, { month: 'short' })}<b>${x.d.getDate()}</b></span><span class="gr">${esc(x.les.name)}’s lesson<small>${esc([x.les.ltime && clock(x.les.ltime), x.les.teacher, x.les.bring && 'Bring: ' + x.les.bring].filter(Boolean).join(' · '))}</small></span></div>`).join('') || '<p class="empty">Nothing on the calendar yet. Add a recital and we’ll count down to it.</p>'}</div>
      ${H.setting('m.settings').rem === false ? '' : `<button class="btn w ghost" data-ics>Add practice reminders to my phone’s calendar</button><p class="note" style="text-align:center">Your phone’s own calendar does the nudging, so you don’t have to.</p>`}
      <div class="h"><h2>Lesson notes</h2><button class="btn sm a" data-note>+ Notes</button></div>${kids()}${notes.map(n => `<button class="card soft mnote" data-en="${n.id}"><small>${n.date ? fmt(pd(n.date), { weekday: 'short', month: 'short', day: 'numeric' }) : ''}</small>${n.said ? `<p><b>What the teacher said</b>${esc(n.said)}</p>` : ''}${n.fix ? `<p><b>What to fix</b>${esc(n.fix)}</p>` : ''}${n.next ? `<p><b>What’s next</b>${esc(n.next)}</p>` : ''}</button>`).join('') || `<p class="empty">After a lesson, jot down what the teacher said. “What to fix” shows up in ${esc(p.name)}’s practice.</p>`}`;
    m.onclick = e => { const b = e.target.closest('button'); if (!b) return; const ds = b.dataset; if (ds.w) { st.week = add(w0, +ds.w); return HAPP.rerender(); } if (ds.day) { st.date = pd(ds.day); st.who = ds.pw; return HAPP.go('today'); } if (ds.who) { st.who = ds.who; return HAPP.rerender(); } if ('ev' in ds) return eventSheet({ who: L.map(x => x.id) }); if (ds.ee) return eventSheet(H.get('m.events', ds.ee)); if ('note' in ds) return noteSheet({ who: p.id, date: iso(U.today()) }); if (ds.en) return noteSheet(H.get('m.notes', ds.en)); if ('ics' in ds) return icsSheet(); };
  }
  function noteSheet(n) {
    const p = player(n.who); U.sheet(`<h2>${esc(p ? p.name : '')}’s lesson notes</h2><label class="fld"><span>Date</span><input type="date" name="date" value="${esc(n.date)}"></label><label class="fld"><span>What did the teacher say?</span><textarea name="said" rows="2">${esc(n.said)}</textarea></label><label class="fld"><span>What to fix (goes into practice)</span><textarea name="fix" rows="2" placeholder="Left hand in bar 9, count the rests">${esc(n.fix)}</textarea></label><label class="fld"><span>What’s next</span><textarea name="next" rows="2" placeholder="Start page 16">${esc(n.next)}</textarea></label><button class="btn w a" id="sv">Save</button>${n.id ? '<button class="btn w ghost" id="rm" style="margin-top:8px">Delete</button>' : ''}`, (s, close) => { s.querySelector('#sv').onclick = () => { const f = U.form(s); if (!f.said && !f.fix && !f.next) return; H.put('m.notes', Object.assign({ id: n.id, who: n.who }, f)); close(); U.toast('Notes saved'); }; const r = s.querySelector('#rm'); if (r) r.onclick = () => { H.del('m.notes', n.id); close(); }; });
  }
  function eventSheet(x) {
    const who = (x.who || []).slice(); U.sheet(`<h2>${x.id ? 'Edit' : 'Recital or event'}</h2><label class="fld"><span>What is it?</span><input name="name" value="${esc(x.name)}" placeholder="Spring recital"></label><div class="grid2"><label class="fld"><span>Date</span><input type="date" name="date" value="${esc(x.date)}"></label><label class="fld"><span>Time</span><input type="time" name="time" value="${esc(x.time)}"></label></div><label class="fld"><span>Where</span><input name="where" value="${esc(x.where)}"></label><label class="fld"><span>What to bring or wear</span><input name="bring" value="${esc(x.bring)}" placeholder="Black shoes, music folder"></label><div class="fld"><span>Who’s playing</span><div class="pills" style="flex-wrap:wrap">${players().map(p => `<button type="button" class="pill${who.includes(p.id) ? ' on' : ''}" data-q="${p.id}">${esc(p.name)}</button>`).join('')}</div></div><button class="btn w a" id="sv">Save</button><p class="note" id="er" style="color:#B23A17"></p>${x.id ? '<button class="btn w ghost" id="rm" style="margin-top:8px">Delete</button>' : ''}`, (s, close) => { s.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const i = who.indexOf(b.dataset.q); i < 0 ? who.push(b.dataset.q) : who.splice(i, 1); b.classList.toggle('on'); }); s.querySelector('#sv').onclick = () => { const f = U.form(s); if (!f.name || !f.date) { s.querySelector('#er').textContent = 'Add a name and a date.'; return; } H.put('m.events', Object.assign({ id: x.id, who }, f)); close(); }; const r = s.querySelector('#rm'); if (r) r.onclick = () => { H.del('m.events', x.id); close(); }; });
  }
  // practice, lessons and recitals as real calendar entries with alerts
  function icsSheet() {
    U.sheet(`<h2>Practice reminders</h2><p class="note" style="margin-bottom:12px">This adds practice days, lessons and recitals to your phone’s calendar, with an alert at the time you pick.</p><label class="fld"><span>Practice time</span><input type="time" name="t" value="${esc((H.setting('m.settings') || {}).time || '16:00')}"></label><button class="btn w a" id="go">Add to my calendar</button>`, (s, close) => { s.querySelector('#go').onclick = () => { const t = s.querySelector('[name=t]').value || '16:00'; H.setting('m.settings', { time: t }); ics(t); close(); }; });
  }
  function ics(t) {
    const z = s => String(s).replace(/[\\,;]/g, c => '\\' + c).replace(/\n/g, '\\n'), dt = (d, h) => iso(d).replace(/-/g, '') + 'T' + h.replace(':', '') + '00', D2 = { Mon: 'MO', Tue: 'TU', Wed: 'WE', Thu: 'TH', Fri: 'FR', Sat: 'SA', Sun: 'SU' };
    const first = ds => { let d = U.today(); for (let i = 0; i < 7; i++) if (ds.includes(dow(add(d, i)))) return add(d, i); return d; }, ev = (uid, d, h, sum, desc, rr, mins, al) => ['BEGIN:VEVENT', 'UID:' + uid + '@heaps-music', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + dt(d, h), 'DURATION:PT' + (mins || 30) + 'M', 'SUMMARY:' + z(sum), desc ? 'DESCRIPTION:' + z(desc) : '', rr || '', ...al.map(a => `BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${z(sum)}\r\nTRIGGER:${a}\r\nEND:VALARM`), 'END:VEVENT'].filter(Boolean).join('\r\n');
    // weekly pages decide the practice days when there are any: the days most of the coming weeks use
    const wks = p => H.list('m.book').filter(r => r.who === p.id && r.w >= iso(monday(U.today()))), on = (r, d) => ((r.days || {})[d] || []).length;
    const pdays = p => { const L = wks(p); return L.length ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].filter(d => L.filter(r => on(r, d)).length * 2 > L.length) : p.days; };
    const pmin = (p, ds) => { const L = wks(p); return L.length ? Math.max(0, ...L.flatMap(r => ds.map(d => on(r, d) ? r.days[d].reduce((a, x) => a + x.m, 0) : 0))) : blocks(first(ds), p).reduce((a, b) => a + b.min, 0); };
    const out = []; players().map(p => Object.assign({}, p, { days: pdays(p) })).forEach(p => { if (p.days.length) out.push(ev('p-' + p.id, first(p.days), t, p.name + ': music practice', 'Open heaps Music to see today’s practice.', 'RRULE:FREQ=WEEKLY;BYDAY=' + p.days.map(d => D2[d]).join(','), Math.max(5, pmin(p, p.days)), ['PT0M'])); if (p.lday) out.push(ev('l-' + p.id, first([p.lday]), p.ltime || t, p.name + ': music lesson', p.bring ? 'Bring: ' + p.bring : '', 'RRULE:FREQ=WEEKLY;BYDAY=' + D2[p.lday], 30, ['-PT1H'])); });
    H.list('m.events').filter(e => e.date >= iso(U.today())).forEach(e => out.push(ev('e-' + e.id, pd(e.date), e.time || '17:00', e.name, [e.where, e.bring && 'Bring: ' + e.bring].filter(Boolean).join('\n'), '', 60, ['-P1D', '-PT2H'])));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//heaps//Music//EN\r\n' + out.join('\r\n') + '\r\nEND:VCALENDAR\r\n'], { type: 'text/calendar' })); a.download = 'heaps-music.ics'; document.body.appendChild(a); a.click(); a.remove(); U.toast('Open the file to add it to your calendar');
  }

  // ---------- Grown-ups ----------
  function grown(m) {
    const L = players(); if (!L.length) return setup(m); const w0 = monday(U.today()), T = U.today();
    const mx = Math.max(1, ...L.flatMap(p => DAYS.map((_, i) => minutes(p, add(T, i - 6), add(T, i - 6)))));
    m.innerHTML = `<div class="h"><h2>Grown-ups</h2><small>The week in two minutes</small></div>
      <div class="card"><b class="f">The last 7 days</b><div class="mbars">${DAYS.map((x, i) => `<div><span>${L.map(p => { const v = minutes(p, add(T, i - 6), add(T, i - 6)); return `<i style="height:${v ? Math.max(6, v / mx * 84) : 3}px;--c:${p.c}" title="${esc(p.name)} ${v} min"></i>`; }).join('')}</span><small>${i === 6 ? 'Today' : dow(add(T, i - 6)).slice(0, 2)}</small></div>`).join('')}</div><div class="mleg">${L.map(p => `<span><i style="--c:${p.c}"></i>${esc(p.name)}</span>`).join('')}</div></div>
      ${L.map(p => { const wk = minutes(p, w0, T), all = minutes(p, firstDay(), T), A = songsFor(p.id); return `<div class="card soft mpl" style="--c:${p.c}"><div class="mph"><span>${esc(p.name[0] || '?')}</span><div><b class="f">${esc(p.name)}</b><small>${esc(p.inst.map(i => i.n).join(', '))} · ${(soon(p) ? DAYS.filter(x => soon(p).days[x]) : p.days).join(', ')}</small></div><button class="btn sm ghost" data-ed="${p.id}">Edit</button></div><div class="mstat"><div><b>${wk}</b><small>minutes this week</small></div><div><b>${streak(p)}</b><small>day streak</small></div><div><b>${all >= 60 ? (all / 60).toFixed(1).replace('.0', '') + 'h' : all + 'm'}</b><small>all time</small></div></div><p class="note">${A.filter(x => !x.st).length ? 'Learning: ' + esc(A.filter(x => !x.st).map(x => x.name).join(', ')) : 'No songs in progress yet.'}</p></div>`; }).join('')}
      <button class="btn w a" data-addp>+ Add a player</button>
      <div class="h"><h2>Print</h2></div><div class="card soft">${L.filter(p => PG.all(p.id).length).map(p => `<div class="row"><span class="mic" style="background:${p.c}">${I('print')}</span><div class="gr">${esc(p.name)}’s weekly pages<small>Pick a week, or print the next four</small></div><button class="btn sm" data-prw="${p.id}">Choose</button></div>`).join('')}${L.filter(p => !PG.all(p.id).length).map(p => `<div class="row"><span class="mic" style="background:${p.c}">${I('print')}</span><div class="gr">${esc(p.name)}’s practice chart<small>${p.little ? 'Big boxes for stickers' : 'Songs, steps and a box for each day'}</small></div><button class="btn sm" data-pr="${p.id}">Print</button></div>`).join('')}${plan() && L.some(p => !PG.all(p.id).length) ? `<div class="row"><span class="mic">${I('print')}</span><div class="gr">The next 4 weeks<small>Every player, straight from the plan</small></div><button class="btn sm" data-pr4>Print</button></div><div class="row"><span class="mic">${I('print')}</span><div class="gr">The whole plan<small>${plan().weeks.length} weeks of charts with lesson steps</small></div><button class="btn sm" data-pra>Print</button></div>` : ''}${H.list('m.sheets').length ? L.filter(p => H.list('m.sheets').some(q => q.who === p.id)).map(p => `<div class="row"><span class="mic" style="background:${p.c}">${I('note')}</span><div class="gr">${esc(p.name)}’s sheet music<small>${H.list('m.sheets').filter(q => q.who === p.id).length} pieces, one to a page</small></div><button class="btn sm" data-prs="${p.id}">Print</button></div>`).join('') : ''}<div class="row"><span class="mic">${I('mic')}</span><div class="gr">Concert program<small>From the songs on the wall</small></div><button class="btn sm" data-prc>Print</button></div><div class="row"><span class="mic">${I('clock')}</span><div class="gr">Practice record<small>Hours by month, for school or lesson records</small></div><button class="btn sm" data-prh>Print</button></div></div>
      <div class="h"><h2>Written plans</h2></div><div class="card soft">${L.filter(p => PG.all(p.id).length).map(p => `<div class="row"><div class="gr">${esc(p.name)}<small>${PG.all(p.id).length} weeks of pages</small></div><button class="btn sm ghost" data-rmp="${p.id}">Remove</button></div>`).join('')}<p class="note" style="margin:0 0 12px">Got a plan file from us? Add it here once and it shows up on every phone and tablet in the family.</p><label class="btn w ghost" style="display:block;text-align:center;cursor:pointer">Add a plan file<input type="file" id="pf" accept=".json,application/json" hidden></label></div>
      ${U.hasApp && U.hasApp('homeschool') ? `<a class="btn w ghost" href="../homeschool/${location.search}" style="display:block;text-align:center;text-decoration:none">Open heaps Homeschool</a>` : ''}`;
    m.querySelector('#pf').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) PG.pick(f); };
    m.onclick = e => { const b = e.target.closest('button'); if (!b) return; const ds = b.dataset; if (ds.ed) return playerSheet(ds.ed); if ('addp' in ds) return playerSheet(); if (ds.prw) return PG.printWeeks(ds.prw); if (ds.rmp) { if (!b.dataset.a) { b.dataset.a = 1; b.textContent = 'Tap again'; return; } PG.remove(ds.rmp); return U.toast('Weekly pages removed. They’re in Recently deleted for 30 days.'); } if (ds.prs) return SH.print(bookOf(player(ds.prs)).map(q => q.id)); if (ds.pr) return printIt(chart(player(ds.pr), w0)); const wks = (plan() || {}).weeks || []; if ('pr4' in ds) { const c = Math.max(0, wks.findIndex(w => w >= iso(w0))); return printIt(wks.slice(c, c + 4).flatMap(w => L.map(p => chart(p, pd(w)))).join('')); } if ('pra' in ds) return printIt(wks.flatMap(w => L.map(p => chart(p, pd(w)))).join('')); if ('prc' in ds) return printIt(program()); if ('prh' in ds) return printIt(record()); };
  }
  const band = (t, c, r) => `<div class="pb"><span><i style="background:${c}"></i>heaps Music</span><span>${r}</span></div><h1>${t}</h1>`;
  function chart(p, w) {
    const ds = DAYS.map((x, i) => ({ x, d: add(w, i), B: blocks(add(w, i), p) })).filter(x => x.B.length), seen = {}; let les = '';
    ds.forEach(({ d, B }) => B.forEach(b => { if (seen[b.k] && !b.L) return; seen[b.k] = 1; const s = session(d, p, b); les += `<div class="bx"><b>${b.L ? DL[dow(d)] : esc(b.n) + ': ' + esc(s.title)}</b><ol>${s.steps.map(x => `<li>${x.tag ? '<em>' + x.tag + ':</em> ' : ''}${esc(x.x)}</li>`).join('')}</ol>${s.L && s.L.got ? `<p><b>Done when:</b> ${esc(s.L.got)}</p>` : ''}</div>`; }));
    const cols = Math.min(4, ds.length) || 1;
    return `<section>${band(esc(p.name) + '’s music week', p.c, fmt(w) + ' to ' + fmt(add(w, 6)))}<div class="gr2">${les}</div><h2>Check it off</h2><div class="dy" style="grid-template-columns:repeat(${p.little ? Math.min(3, cols) : cols},1fr)">${ds.map(({ x, d, B }) => `<div class="${p.little ? 'big' : ''}"><b>${x} <small>${fmt(d)}</small></b>${B.map(b => `<p class="c"><i></i>${esc(b.n)} ${b.min} min</p>`).join('')}${p.little ? '<span class="sk"></span>' : '<small>Minutes played</small><hr><small>What got easier?</small><hr>'}</div>`).join('')}</div>${p.little ? '' : '<h2>Questions for the teacher</h2><hr><hr>'}</section>`;
  }
  // concert program: filled in from the pieces learned since the last concert, or from the song wall
  function program() {
    const t = iso(U.today()), E = H.list('m.events').sort((a, b) => a.date.localeCompare(b.date)), e = E.find(x => x.date >= t), who = players().filter(p => !e || !(e.who || []).length || e.who.includes(p.id));
    const prev = e ? (E.filter(x => x.date < e.date).pop() || {}).date || '' : '', nm = (p, k) => (p.inst.find(i => i.k === k) || {}).n || '', L = [];
    who.forEach(p => { const seen = {}, put = x => { const k = x.name.toLowerCase(); if (!seen[k]) { seen[k] = 1; L.push({ n: x.name.replace(/, on (guitar|piano)$/i, ''), by: x.by, who: p.name, inst: nm(p, x.inst) }); } };
      const W = e ? PG.all(p.id).filter(w => w.w <= e.date && w.w > prev) : []; if (W.length) W.forEach(w => (w.songs || []).forEach(put)); else songsFor(p.id).filter(x => x.st >= 1).slice(0, 6).forEach(put); });
    const fam = (H.setting('fam.info') || {}).name, rows = L.map(o => `<li><div><b>${esc(o.n)}</b>${o.by ? `<small>${esc(o.by)}</small>` : ''}</div><span>${esc(o.who)}${o.inst ? `<small>${esc(o.inst)}</small>` : ''}</span><button class="cpx" aria-label="Leave out ${esc(o.n)}" onclick="this.parentNode.remove()">×</button></li>`).join('') + '<li class="wr"><div></div></li>'.repeat(Math.max(L.length ? 1 : 6, 5 - L.length));
    return `<p class="cphint">${L.length ? 'Tap × to leave a piece out. There’s a blank line for a surprise.' : 'Print it and write your pieces in, or add songs first and they’ll show up here.'}</p><section class="cprog${L.length > 6 ? ' many' : ''}"><div class="cpi"><div class="cpa"><img src="img/hero.webp" alt=""></div><small class="cpk">${esc(fam ? 'The ' + fam + ' family presents' : 'Live at our house')}</small><h1>${esc(e ? (e.bk && !/^the |night/i.test(e.name) ? 'The ' : '') + e.name : 'Family concert')}</h1><p class="cpd">${e ? fmt(pd(e.date), { weekday: 'long', month: 'long', day: 'numeric' }) + (e.time ? ' at ' + clock(e.time) : '') + (e.where ? '<br>' + esc(e.where) : '') : '<span class="cpl"></span>'}</p><ol>${rows}</ol><p class="cpt">Thank you for coming!</p></div></section>`;
  }
  function record() { const f = firstDay(), T = U.today(); return `<section>${band('Music practice record', '#7BC6A4', fmt(T, { month: 'long', day: 'numeric', year: 'numeric' }))}${players().map(p => { const rows = []; for (let d = new Date(f.getFullYear(), f.getMonth(), 1); d <= T; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) { const e = new Date(d.getFullYear(), d.getMonth() + 1, 0), v = minutes(p, d, e < T ? e : T); if (v) rows.push([d, v]); } return `<h2>${esc(p.name)} · ${esc(p.inst.map(i => i.n).join(', '))}</h2><table>${rows.map(([d, v]) => `<tr><td>${fmt(d, { month: 'long', year: 'numeric' })}</td><td>${(v / 60).toFixed(1)} hours</td></tr>`).join('') || '<tr><td>No practice logged yet</td></tr>'}</table><p><b>Songs mastered:</b> ${esc(songsFor(p.id).filter(x => x.st === 2).map(x => x.name).join(', ')) || 'None yet'}</p>`; }).join('')}</section>`; }
  function printIt(html) { let o = document.getElementById('mprt'); if (o) o.remove(); o = document.createElement('div'); o.id = 'mprt'; o.innerHTML = `<div class="pbar"><button class="btn a" id="pgo">Print or save as PDF</button><button class="btn ghost" id="pcl">Close</button></div><div class="pw">${html}</div>`; document.body.appendChild(o); document.documentElement.classList.add('mprt'); o.querySelector('#pgo').onclick = () => window.print(); o.querySelector('#pcl').onclick = () => { o.remove(); document.documentElement.classList.remove('mprt'); }; }

  // ---------- start ----------
  const app = { key: 'music', name: 'Music', a: '#D9553A', b: '#2E8C6A', ink: '#3A2140', bg: '#FFF6E5', exWhat: 'players and songs',
    tabs: [['today', I('note'), 'Today'], ['play', I('piano'), 'Play'], ['songs', I('star'), 'Songs'], ['cal', I('cal'), 'Calendar'], ['grown', I('users'), 'Grown-ups']],
    render: (t, m) => { S.stop(); SH.stop(); m.onclick = null; ({ today, songs, cal, grown, play: mm => window.MPlay(mm, { st, I, esc, U, H, player: cur, famOf, go: t2 => app.go(t2) }) }[t] || today)(m); } };
  window.HAPP_TOUR = { key: 'music', go: t => app.go(t), tabSel: t => `.tabs [data-t="${t}"]`, steps: [
    ['today', '.mhero', 'Today’s practice', 'Tap Start and it walks you through each part, with a timer.'],
    ['play', null, 'Play', 'A keyboard, drum beats, a metronome, a tuner and a note-reading game.'],
    ['songs', null, 'Songs', 'Each piece climbs from learning to polishing to mastered, then goes on the wall.'],
    ['cal', null, 'Calendar', 'Lessons, recitals and notes from the teacher. It can add practice to your phone’s calendar.'],
    ['grown', null, 'Grown-ups', 'Who practiced and for how long, plus charts to print. Add or edit players here.']] };
  if (H.demo) window.MDemo(H, iso, add, monday);
  { // one time: give older check-offs their minutes
    const P = plan(); H.list('m.done').filter(r => r.v && r.m == null && !/\./.test(r.id)).forEach(r => { const m = /^(?:(\d{4}-\d\d-\d\d)|(\d+)(Mon|Tue|Wed|Thu|Fri|Sat|Sun))_(.+)_([^_]+)$/.exec(r.id); if (!m) return; const d = m[1] ? pd(m[1]) : P && P.weeks[m[2] - 1] ? add(pd(P.weeks[m[2] - 1]), DAYS.indexOf(m[3])) : null; const t = d && tagOf(d, m[4], m[5]); if (t && t.m) H.put('m.done', Object.assign({ id: r.id }, t)); });
  }
  // a new day moves Today and the calendar along; a running practice timer finishes first
  app.onDay = () => { if (run && run.on) return false; run = null; st.date = U.today(); st.week = monday(U.today()); };
  U.shell(app);
})();
