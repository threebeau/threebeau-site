/* heaps Music: sheet music. Notes are stored as ABC text and drawn on the phone as real notation, so a page is tiny,
   stays sharp at any size, prints cleanly, works with no signal and can play itself.
   m.sheets {id, who, inst, name, by, abc, photos: [photo ids], tip}. A song or a lesson points at one with `sheet`.
   Only original pieces or arrangements of public-domain tunes go in as notation. Families can add photos of pages they own. */
window.MSheets = function (x) {
  const { H, U, esc, I } = x; let lib = null, tc = null;
  const load = () => lib || (lib = new Promise((ok, no) => { if (window.ABCJS) return ok(); const s = document.createElement('script'); s.src = '../shared/vendor/abcjs.min.js?v=1'; s.onload = ok; s.onerror = () => { lib = null; no(new Error('abc')); }; document.head.appendChild(s); }));
  const get = id => id && H.get('m.sheets', id);
  const has = id => { const s = get(id); return !!(s && (s.abc || (s.photos || []).length)); };
  // fetch the drawing code quietly once there is any notation, so the stand opens offline later
  setTimeout(() => { if (H.list('m.sheets').some(s => s.abc)) load().catch(() => { }); }, 3500);
  // ukulele chord pictures: frets for G C E A
  const CH = { C: '0003', C7: '0001', F: '2010', G: '0232', G7: '0212', Am: '2000', Dm: '2210', D: '2220', D7: '2223', Em: '0432', A: '2100', A7: '0100', E7: '1202', Bb: '3211' };
  const chords = s => { const L = (s.chords || []).filter(c => CH[c]); return L.length ? `<div class="mchs">${L.map(c => `<figure><svg viewBox="0 0 64 78" role="img" aria-label="${esc(c)} chord, frets ${CH[c].split('').join(' ')}"><path d="M11 13H53" stroke="#1d1420" stroke-width="4"/>${[0, 1, 2, 3].map(i => `<path d="M${11 + i * 14} 13V73" stroke="#1d1420" stroke-width="1.6"/>`).join('')}${[1, 2, 3, 4].map(i => `<path d="M11 ${13 + i * 15}H53" stroke="#1d1420" stroke-width="1.6"/>`).join('')}${CH[c].split('').map((f, i) => +f ? `<circle cx="${11 + i * 14}" cy="${13 + f * 15 - 7.5}" r="5.6" fill="#1d1420"/>` : `<circle cx="${11 + i * 14}" cy="5.500" r="3" fill="none" stroke="#1d1420" stroke-width="1.5"/>`).join('')}</svg><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>` : ''; };
  let xs = [], ct = []; // xs: the rest of the band. ct: count-in clicks
  const stop = () => { ct.forEach(clearTimeout); ct = []; xs.forEach(t => { try { t.stop(); } catch (e) { } }); xs = []; if (tc) { try { tc.stop(); } catch (e) { } tc = null; } window.MSound.hush && window.MSound.hush(); };
  // one hand at a time: keep just that hand's staff
  const hand = (abc, h) => h === 'both' ? abc : abc.split('\n').filter(l => !new RegExp('^(V:|\\[V:)' + (h === 'RH' ? 'LH' : 'RH')).test(l) && !/^%%staves/.test(l)).join('\n');
  const twoHands = s => /^\[V:LH\]/m.test(s.abc || '') && /^\[V:RH\]/m.test(s.abc);
  const beat = s => { const m = /^M:\s*(\d+)\/(\d+)/m.exec(s.abc) || [0, 4, 4]; return { n: +m[1], d: +m[2], cmp: +m[2] === 8 && +m[1] % 3 === 0 }; };
  // where each chord symbol lands, in whole notes, so a ukulele page strums along
  function chordMap(v) { const out = []; let t = 0; v.lines.forEach(l => l.staff && l.staff[0].voices[0].forEach(e => { if (e.el_type !== 'note') return; const c = (e.chord || []).map(c => c.name).find(n => CH[n]); if (c) out.push([t, c]); t += e.duration || 0; })); return out; }
  // turn drawn music into sound. on(ev) also lights up the notes when it is the page on screen
  function player(s, v, slow, on, end) {
    const b = beat(s), base = +(/^Q:.*?=?\s*(\d+)\s*$/m.exec(s.abc || '') || [0, 96])[1], q = base * slow, bw = b.cmp ? 3 / 8 : 1 / b.d === 1 / 8 ? 1 / 8 : 1 / 4, ms = 60000 / q / bw; // ms per whole note
    const drum = s.inst === 'drums' || /clef=perc/.test(s.abc), cm = /uku/.test(s.inst) ? chordMap(v) : [], slash = /style=rhythm/.test(s.abc); v.setUpAudio({ qpm: q });
    let acc = 0, seen = -1;
    return new ABCJS.TimingCallbacks(v, { qpm: q, beatSubdivisions: 1, beatCallback: n => { if (!cm.length || n === seen) return; seen = n; const t = n * bw - pick(v, b), c = cm.filter(x => x[0] <= t + pick(v, b) + .001).pop(); if (c && n >= 0) window.MSound.strum(CH[c[1]], Math.min(1.2, bw * ms / 1000), slash ? .2 : n % 2 ? .09 : .13); },
      eventCallback: ev => { if (!ev) { on(null); return end && end(); } on(ev); if (slash) return; const P = ev.midiPitches || []; P.forEach(p => drum ? window.MSound.drum(p.pitch) : window.MSound.note(s.inst, p.pitch, Math.min(4, p.duration * ms / 1000), P.length > 2 ? .24 : .3)); } });
  }
  function pick() { return 0; }
  function open(id) {
    const s = get(id); if (!s) return; let zoom = 1, slow = 1, vis = null, hd = 'both', full = false; const two = twoHands(s), band = (s.band || []).map(get).filter(Boolean);
    const o = document.createElement('div'); o.className = 'mstand'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', s.name);
    const seg = (k, L, on, lab) => `<div class="msv" role="group" aria-label="${lab}">${L.map(([v, n]) => `<button data-${k}="${v}" class="${v === on ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    o.innerHTML = `<div class="msb"><button data-m="x" aria-label="Close">‹</button><div><b>${esc(s.name)}</b><small>${esc(s.by || '')}</small></div>${s.abc ? '<button data-m="z-" aria-label="Smaller">A−</button><button data-m="z+" aria-label="Bigger">A+</button>' : ''}<button data-m="p" aria-label="Print">${I('print')}</button></div><div class="msp">${chords(s)}<div class="msa" id="msa"></div>${(s.photos || []).map(p => `<img data-sp="${esc(p)}" alt="Page of ${esc(s.name)}">`).join('')}${s.tip ? `<p class="mst0">${esc(s.tip)}</p>` : ''}</div>${s.abc ? `<div class="msc">${two ? seg('hd', [['both', 'Both hands'], ['RH', 'Right'], ['LH', 'Left']], 'both', 'Which hand') : ''}${seg('v', [[.5, 'Slow'], [.75, 'Medium'], [1, 'Full speed']], 1, 'Speed')}<div class="msg"><button class="mgo" data-m="play">Hear it</button>${band.length ? '<button class="mgo alt" data-m="band">With the band</button>' : ''}</div></div>` : ''}`;
    document.body.appendChild(o); document.documentElement.classList.add('mstand-on');
    const src = () => hand(s.abc, hd);
    const draw = () => { if (!s.abc) return; const small = o.clientWidth < 700; vis = ABCJS.renderAbc(o.querySelector('#msa'), src(), Object.assign({ responsive: 'resize', staffwidth: Math.max(300, Math.min(760, o.clientWidth - 40) / zoom), add_classes: true, paddingleft: 4, paddingright: 4 }, small || zoom > 1.1 ? { wrap: { minSpacing: 1.6, maxSpacing: 2.8, preferredMeasuresPerLine: small ? 2 : 3 } } : {}))[0]; };
    if (s.abc) load().then(draw).catch(() => { o.querySelector('#msa').innerHTML = '<p class="mst0">Open this once with signal and it works anywhere after that.</p>'; });
    o.querySelectorAll('[data-sp]').forEach(i => H.getPhoto(i.dataset.sp).then(u => { if (u) i.src = u; }));
    const btn = k => o.querySelector(`[data-m=${k || 'play'}]`), clear = () => o.querySelectorAll('.nowp').forEach(e => e.classList.remove('nowp')), idle = () => { clear(); if (btn()) btn().textContent = 'Hear it'; if (btn('band')) btn('band').textContent = 'With the band'; };
    let going = false;
    const light = ev => { clear(); if (!ev) return; (ev.elements || []).flat().forEach(e => e.classList.add('nowp')); const e0 = (ev.elements || []).flat()[0]; if (e0) { const r = e0.getBoundingClientRect(); if (r.bottom > innerHeight - 210 || r.top < 70) e0.scrollIntoView({ block: 'center', behavior: 'smooth' }); } };
    const halt = () => { going = false; stop(); idle(); };
    const play = k => {
      if (going) { halt(); return; } if (!vis) return; window.MSound.wake(); going = true; btn(k).textContent = 'Stop';
      const b = beat(s), base = +(/^Q:.*?=?\s*(\d+)\s*$/m.exec(s.abc) || [0, 96])[1], one = 60000 / (base * slow), n = b.cmp ? 2 : b.n; // a bar of clicks, then in
      const first = vis.lines[0].staff[0].voices[0], up = (() => { let t = 0; for (const e of first) { if (e.el_type === 'bar') break; t += e.duration || 0; } return t; })(), bar = b.n / b.d, pk = up < bar - .001 ? Math.round(up / (b.cmp ? 3 / 8 : 1 / 4)) : 0;
      const total = n + (pk ? n - pk : 0); for (let i = 0; i < total; i++) ct.push(setTimeout(() => window.MSound.click(i % n === 0), i * one));
      tc = player(s, vis, slow, light, () => { tc = null; if (!xs.length) { going = false; idle(); } else ct.push(setTimeout(halt, 900)); });
      ct.push(setTimeout(() => tc && tc.start(), total * one));
      if (k === 'band') band.forEach(q => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-9999px;width:700px'; o.appendChild(d); let v = ABCJS.renderAbc(d, q.abc, {})[0]; const p1 = q.inst === 'drums' ? pk : 0, mk = () => { const t = player(q, v, slow * base / +(/^Q:.*?=?\s*(\d+)\s*$/m.exec(q.abc) || [0, 96])[1], () => { }, () => { if (going && q.inst === 'drums' && tc) { const t2 = mk(); xs.push(t2); t2.start(); } }); return t; }; const t = mk(); xs.push(t); ct.push(setTimeout(() => t.start(), (total + p1) * one)); });
    };
    o.onclick = e => { const b = e.target.closest('button'); if (!b) return; const m = b.dataset.m, d = b.dataset, mark = k => o.querySelectorAll(`[data-${k}]`).forEach(q => q.classList.toggle('on', q === b));
      if (d.v) { slow = +d.v; mark('v'); if (going) { halt(); } return; } if (d.hd) { hd = d.hd; mark('hd'); halt(); draw(); return; }
      if (m === 'x') { halt(); o.remove(); document.documentElement.classList.remove('mstand-on'); } if ((m === 'play' || m === 'band') && vis) play(m); if (m === 'z+' || m === 'z-') { halt(); zoom = Math.max(.7, Math.min(2, zoom * (m === 'z+' ? 1.2 : 1 / 1.2))); draw(); } if (m === 'p') { halt(); print([id]); } };
  }
  // printable pages: one piece per page, black on white
  async function print(ids, extra) {
    const L = ids.map(get).filter(Boolean); if (L.some(s => s.abc)) { try { await load(); } catch (e) { return U.toast('Connect once to load the sheet music, then try again.'); } }
    x.printIt((extra || '') + L.map((s, i) => `<section class="shp"><div class="pb"><span><i style="background:#F2C94C"></i>heaps Music</span><span>${esc(x.whoName(s.who))}</span></div><h1>${esc(s.name)}</h1>${s.by ? `<p class="shb">${esc(s.by)}</p>` : ''}${chords(s)}<div data-abc="${i}"></div>${(s.photos || []).map(p => `<img data-sp="${esc(p)}" alt="" style="width:100%">`).join('')}${s.tip ? `<p>${esc(s.tip)}</p>` : ''}</section>`).join(''));
    L.forEach((s, i) => { if (s.abc) ABCJS.renderAbc(document.querySelector(`#mprt [data-abc="${i}"]`), s.abc, { responsive: 'resize', staffwidth: 720 }); });
    document.querySelectorAll('#mprt [data-sp]').forEach(i => H.getPhoto(i.dataset.sp).then(u => { if (u) i.src = u; }));
  }
  const shrink = f => new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { const k = Math.min(1, 1800 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .82)); }; i.onerror = no; i.src = u; });
  // a family's own page, snapped from their book
  async function addPhotos(sheetId, song, files) { const s = get(sheetId) || {}, ph = (s.photos || []).slice(); for (const f of files) { try { ph.push(await H.putPhoto(await shrink(f))); } catch (e) { U.toast('One photo didn\u2019t save. Try it again.'); } } return H.put('m.sheets', { id: s.id, who: song.who, inst: song.inst, name: s.name || song.name, by: s.by || song.by || '', photos: ph }).id; }
  return { open, has, get, print, addPhotos, stop, load };
};
