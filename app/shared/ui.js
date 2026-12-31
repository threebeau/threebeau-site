/* Heaps shared UI: the shell, the family screen and settings used by every app. */
(function () {
  const H = window.Heaps;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const pd = s => { const [a, b, c] = String(s).split('-').map(Number); return new Date(a, b - 1, c); };
  const money = n => (n < 0 ? '-' : '') + '$' + Math.abs(+n || 0).toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const LOGO = (a, b) => `<svg viewBox="0 0 48 40"><circle cx="14" cy="27" r="11" fill="${a}"/><circle cx="34" cy="27" r="11" fill="${b}"/><circle cx="24" cy="12.5" r="10" fill="#FFF6E5" stroke="#3A2140" stroke-width="2.5"/><path d="M24 7.5v5.5l3.5 2" stroke="#3A2140" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;

  function age(p) { if (!p.bday) return p.age ?? null; const b = pd(p.bday), t = today(); let a = t.getFullYear() - b.getFullYear(); if (t < new Date(t.getFullYear(), b.getMonth(), b.getDate())) a--; return a; }
  function people(opts) {
    const t = iso(today());
    return H.list('fam.people').filter(p => !p.guest || ((!p.from || p.from <= t) && (!p.to || p.to >= t)) || (opts && opts.all));
  }
  function toast(m, o) { document.querySelectorAll('.toast.act').forEach(x => x.remove()); const t = document.createElement('div'); t.className = 'toast' + (o && o.act ? ' act' : ''); const sp = document.createElement('span'); m = String(m == null ? '' : m); if (m.length > 60) { const c = m.slice(0, 58); m = c.slice(0, Math.max(c.lastIndexOf(' '), 40)).replace(/[\s,(:;-]+$/, '') + '…'; } sp.textContent = m; t.style.borderRadius = '22px'; t.style.maxWidth = 'min(90vw, 440px)'; t.style.width = 'max-content'; t.appendChild(sp);
    if (o && o.act) { const b = document.createElement('button'); b.type = 'button'; b.textContent = o.act; b.onclick = () => { t.remove(); try { o.fn && o.fn(); } catch (e) { } }; t.appendChild(b); }
    document.body.appendChild(t); setTimeout(() => t.remove(), o && o.ms || (o && o.act ? 5000 : 2200)); }
  function sheet(html, onMount) {
    const bg = document.createElement('div'); bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet" role="dialog"><button class="ib x" data-close aria-label="Close">&times;</button>${html}</div>`;
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-close]')) bg.remove(); });
    document.body.appendChild(bg); onMount && onMount(bg.querySelector('.sheet'), () => bg.remove()); return bg;
  }
  function form(el) { const o = {}; el.querySelectorAll('[name]').forEach(i => { o[i.name] = i.type === 'checkbox' ? i.checked : i.value.trim(); }); return o; }

  function familySheet(ak, editId) {
    ak = ak || (document.body.dataset.app || '');
    const food = !['budget', 'baby'].includes(ak), guests = ['kitchen', 'camp', 'trips'].includes(ak) || !ak;
    const draw = (s) => {
      const ps = H.list('fam.people');
      s.querySelector('#fl').innerHTML = ps.length ? ps.map(p => `<div class="row"><div class="gr"><b class="f">${esc(p.name)}</b><small>${age(p) != null ? age(p) + ' yrs' : 'Grown-up'}${p.guest ? ' · staying ' + (p.from || '') + ' to ' + (p.to || '') : ''}${p.note ? ' · ' + esc(p.note) : ''}</small></div><button class="btn ghost sm" data-ed="${p.id}">Edit</button></div>`).join('') : '<p class="empty">No one yet.</p>';
      const pt = pets(); s.querySelector('#pl').innerHTML = pt.length ? pt.map(p => `<div class="row"><div class="gr"><b class="f">${esc(p.name)}</b><small>${esc(p.kind || 'Pet')}${p.note ? ' · ' + esc(p.note) : ''}</small></div><button class="btn ghost sm" data-pe="${p.id}">Edit</button></div>`).join('') : '<p class="empty">No pets yet. Add one and their food and gear show up in your lists.</p>';
    };
    sheet(`<h2>Your family</h2><p class="note" style="margin-bottom:10px">Every heaps app uses this list for portions, kid jobs and plans. Ages update on their own on birthdays.</p><div class="card soft" id="fl"></div><button class="btn w" id="fadd">+ Add someone</button><h2 style="margin-top:22px">Pets</h2><div class="card soft" id="pl"></div><button class="btn w ghost" id="padd">+ Add a pet</button>`, (s) => {
      draw(s);
      s.addEventListener('click', e => {
        const pe = e.target.closest('[data-pe]'); if (!pe && e.target.id !== 'padd') return;
        const p = pe ? H.get('fam.pets', pe.dataset.pe) : {};
        sheet(`<h2>${pe ? 'Edit pet' : 'Add a pet'}</h2>
          <label class="fld"><span>Name</span><input name="name" value="${esc(p.name)}" placeholder="Biscuit"></label>
          <label class="fld"><span>Kind</span><input name="kind" value="${esc(p.kind)}" placeholder="Dog, cat, chickens..."></label>
          <label class="fld"><span>Food, vet and meds</span><input name="note" value="${esc(p.note)}" placeholder="Purina Pro Plan, Dr. Lee, flea pill monthly"></label>
          <button class="btn w a" id="sv">Save</button>${pe ? '<button class="btn w ghost" id="rm" style="margin-top:8px">Remove</button>' : ''}`, (s2, close) => {
          s2.querySelector('#sv').onclick = () => { const f = form(s2); if (!f.name) return; H.put('fam.pets', Object.assign({ id: p.id }, p, f)); close(); draw(s); };
          const rm = s2.querySelector('#rm'); if (rm) rm.onclick = () => { H.del('fam.pets', p.id); close(); draw(s); };
        });
      });
      if (editId) setTimeout(() => { const b = s.querySelector('[data-ed="' + editId + '"]'); if (b) b.click(); }, 0);
      s.addEventListener('click', e => {
        const ed = e.target.closest('[data-ed]'); if (!ed && e.target.id !== 'fadd') return;
        const p = ed ? H.get('fam.people', ed.dataset.ed) : {};
        sheet(`<h2>${ed ? 'Edit' : 'Add someone'}</h2>
          <label class="fld"><span>Name</span><input name="name" value="${esc(p.name)}"></label>
          <label class="fld"><span>Birthday (keeps ages up to date)</span><input type="date" name="bday" value="${esc(p.bday)}"></label>
          ${food ? `<label class="fld"><span>Allergies or food notes</span><input name="note" value="${esc(p.note)}" placeholder="Peanuts, picky about onions..."></label>` : ''}
          ${guests ? `<label class="fld ck"><input type="checkbox" name="guest" ${p.guest ? 'checked' : ''}><span>Just staying for a while (a guest)</span></label>
          <div class="grid2" id="gd" style="${p.guest ? '' : 'display:none'}"><label class="fld"><span>From</span><input type="date" name="from" value="${esc(p.from)}"></label><label class="fld"><span>Until</span><input type="date" name="to" value="${esc(p.to)}"></label></div>` : ''}
          <button class="btn w a" id="sv">Save</button>${ed ? '<button class="btn w ghost" id="rm" style="margin-top:8px">Remove</button>' : ''}`, (s2, close) => {
          const gc = s2.querySelector('[name=guest]'); if (gc) gc.onchange = () => { s2.querySelector('#gd').style.display = gc.checked ? '' : 'none'; };
          s2.querySelector('#sv').onclick = () => { const f = form(s2); if (!f.name) return; H.put('fam.people', Object.assign({ id: p.id }, p, f)); close(); draw(s); };
          const rm = s2.querySelector('#rm'); if (rm) rm.onclick = () => { H.del('fam.people', p.id); close(); draw(s); };
        });
      });
    });
  }


  // ---------- heaps apps: open the ones you own, add the ones you don't ----------
  const CATALOG = [
    { k: 'kitchen', n: 'Kitchen', a: '#E8553D', b: '#4F8A4B', d: 'Weekly meal plan, family recipes and shopping lists split by store.' },
    { k: 'budget', n: 'Budget', a: '#2E8C7A', b: '#E8B64C', d: 'Snap a receipt and the month updates itself.' },
    { k: 'trips', n: 'Trips', a: '#F28C38', b: '#2F6FB0', d: 'Itineraries, reservations and packing lists everyone can see.' },
    { k: 'camp', n: 'Campfire Crew', a: '#E2622B', b: '#234A36', d: 'Crew-size camp meals, gear lists and booking reminders.' },
    { k: 'baby', n: 'Baby', a: '#E8957F', b: '#9DBF9E', d: 'Bump to birth, planned together by both of you.' },
    { k: 'homeschool', n: 'Homeschool', a: '#8FB3E8', b: '#EE7458', d: 'Each kid\u2019s own school day, records and portfolio.' },
    { k: 'music', n: 'Music', a: '#F2C94C', b: '#7BC6A4', d: 'Practice plans, a song ladder, lesson notes and recitals.' },
  ];
  const ADDON = { 1: 'https://square.link/u/JI4rkMHg', 2: 'https://square.link/u/7Zvh1SJB', 3: 'https://square.link/u/Jp2yrpQE' };
  const owned = () => { const l = (H.setting('fam.apps').list || []).slice(); return l; };
  function noteOwned(key) { try { if (!H.code) return; const l = owned(); if (!l.includes(key)) { l.push(key); H.setting('fam.apps', { list: l }); } } catch (e) { } }
  function appsCard(cur) {
    const own = owned(); if (!own.includes(cur)) own.push(cur);
    return `<div class="card soft"><b class="f">Your heaps apps</b><div class="apl">${CATALOG.map(c => {
      const has = own.includes(c.k), me = c.k === cur;
      return `<div class="apr"><span class="api">${LOGO(c.a, c.b)}</span><span class="apn"><b>${esc(c.n)}</b><small>${me ? 'You are here' : has ? 'In your family' : 'Add for $39'}</small></span>${me ? '' : has ? `<a class="btn sm ghost" href="${location.origin}/app/${c.k}/#code=${H.pretty()}">Open</a>` : `<button class="btn sm" data-add="${c.k}">Add</button>`}</div>`;
    }).join('')}</div></div>`;
  }
  function addSheet(cur, first) {
    const own = owned(); if (!own.includes(cur)) own.push(cur);
    const avail = CATALOG.filter(c => !own.includes(c.k));
    const pick = new Set(first ? [first] : []);
    sheet(`<h2>Add a heaps app</h2><p class="note" style="margin-bottom:10px">Each app you add is <b>$39</b>, one time. It joins your family code, so it shares your people and lists from day one. We set it up around your family, and it arrives within 3 business days of a short form.</p>
      <div class="apl">${avail.map(c => `<label class="apr ck"><input type="checkbox" value="${c.k}" ${pick.has(c.k) ? 'checked' : ''}><span class="api">${LOGO(c.a, c.b)}</span><span class="apn"><b>heaps ${esc(c.n)}</b><small>${esc(c.d)} <a href="${location.origin}/heaps-${c.k}.html" target="_blank" rel="noopener">Try it first</a></small></span></label>`).join('')}</div>
      <a class="btn w a" id="buy" style="margin-top:12px">Pick an app</a><p class="note" style="margin-top:8px">You'll check out with Square. Use the same email you used before.</p>`, (s) => {
      const b = s.querySelector('#buy');
      const up = () => { const l = [...s.querySelectorAll('input:checked')].map(i => i.value); const n = l.length;
        b.textContent = n ? `Get ${n === 1 ? 'it' : 'them'} for $${39 * n}` : 'Pick an app';
        const names = l.map(k => 'heaps ' + CATALOG.find(c => c.k === k).n).join(', ');
        b.href = !n ? '#' : ADDON[n] || ('mailto:hello@threebeau.com?subject=' + encodeURIComponent('Adding to my heaps: ' + names) + '&body=' + encodeURIComponent('Family code: ' + H.pretty()));
        b.dataset.apps = l.join(','); b.setAttribute('aria-disabled', n ? 'false' : 'true'); b.style.opacity = n ? '' : '.5'; };
      s.querySelectorAll('input').forEach(i => i.onchange = up); up();
      b.onclick = e => { e.preventDefault(); if (!b.dataset.apps) return; try { localStorage.setItem('heaps.apps', b.dataset.apps); localStorage.setItem('heaps.addon', '1'); } catch (x) { }
        const fb = b.href, t = b.textContent; let done = false; const go = u => { if (done) return; done = true; b.textContent = t; location.href = u; };
        b.textContent = 'Opening checkout…'; setTimeout(() => go(fb), 9000);
        fetch('https://uzqcjoblmkstgtkicatk.supabase.co/functions/v1/heaps-mail', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ checkout: { apps: b.dataset.apps.split(','), own: true, v: H.vid, key: H.jk } }) })
          .then(r => r.json()).then(j => go(j && j.ok && j.url ? j.url : fb)).catch(() => go(fb)); };
    });
  }
  function settingsSheet(app) {
    const link = location.origin + location.pathname + '?code=' + H.pretty();
    sheet(`<h2>Settings</h2>
      ${H.code ? `<div class="card soft"><b class="f">Family code</b><p style="font:700 22px Fredoka;letter-spacing:.06em;margin:6px 0">${H.pretty()}</p>
      <p class="note">Anyone with this code can open your family's apps. Share it only with your household. Everything is locked with this code on your phone before it\u2019s saved online. We make the code and email it to you, so we could only open your apps by using it. If we ever need to for a fix, we ask first.</p>
      <button class="btn sm" id="cp" style="margin-top:10px">Copy invite link</button></div>` : H.demo ? '' : codeCard()}
      ${window.HAPP_EXTRA && HAPP_EXTRA.key === app ? HAPP_EXTRA.html() : ''}${window.HWonder ? HWonder.settingsHTML() : ''}
      ${H.code ? appsCard(app) : ''}
      ${window.HSmart && app !== 'baby' ? `<div class="card soft"><b class="f">&#10024; Smart features</b><p class="note" style="margin-top:4px">Free for 30 days, then $7.99/mo if you want them. Planning and typed recipes are free; photos and lookups use 1 of 100 a month. ${esc(HSmart.trialLine().startsWith('\u2728') ? '' : HSmart.trialLine())} You only use them if you tap a &#10024; button. After 30 free days they stay off unless you turn them on.</p><a class="btn sm" style="margin-top:8px" href="mailto:hello@threebeau.com?subject=${encodeURIComponent('Turn on heaps smart features')}">Keep smart features on ($7.99/mo)</a></div>` : ''}<button class="btn w ghost" id="fm" style="margin-bottom:8px">Your family</button>
      ${(() => { const A = window.HAPP; if (!A || A.key !== app || !(A.optional || []).length) return ''; return `<div class="card soft"><b class="f">Your tabs</b><p class="note" style="margin:4px 0 8px">Turn on the extras you use. Turning one off only hides it. Nothing is deleted.</p>${A.optional.map(o => `<label class="optrow"><span><b>${esc(o[1])}</b><small>${esc(o[2])}</small></span><input type="checkbox" data-opt="${o[0]}" ${optOn(A, o[0]) ? 'checked' : ''}></label>`).join('')}</div>`; })()}
      ${exampleInfo(app) ? '<button class="btn w ghost" id="exs" style="margin-bottom:8px">Clear the examples</button>' : ''}
${window.HAPP_TOUR && HAPP_TOUR.key === app ? '<button class="btn w ghost" id="tourAgain" style="margin-bottom:12px">Take the 1-minute tour</button>' : ''}<div class="card soft"><b class="f">Keep it safe</b><p class="note" style="margin:4px 0 10px">Everything syncs to every phone in your house. These are extra safety nets.</p>
      <button class="btn w ghost" id="rdel" style="margin-bottom:8px">Recently deleted</button>
      <button class="btn w ghost" id="past" style="margin-bottom:8px">Go back to a past day</button>
      <button class="btn w ghost" id="dl" style="margin-bottom:8px">Save a backup file</button>
      <label class="btn w ghost" style="display:block;text-align:center;margin-bottom:8px;cursor:pointer">Restore from a backup file<input type="file" id="rf" accept=".json,application/json" hidden></label>
      ${photoCard(app)}${window.HAPP_PHOTOS && HAPP_PHOTOS.key === app ? '<button class="btn w ghost" id="pbk" style="margin-bottom:8px">Back up my photos</button><label class="btn w ghost" style="display:block;text-align:center;margin-bottom:8px;cursor:pointer">Put backed-up photos back<input type="file" id="prf" accept="image/*" multiple hidden></label>' : ''}
      ${H.code ? '<button class="btn w ghost" id="eml">Email me my link</button>' : ''}</div>
      <button class="btn w ghost" id="tw" style="margin-bottom:8px">Help &amp; feedback</button>
      <p class="note">Sync: <b>${{ synced: 'Up to date', saving: 'Saving...', offline: 'Offline, will sync when you are back', local: 'Not connected to your family', wrongcode: 'Family code not recognized', full: 'This phone is out of storage' }[H.status] || H.status}</b></p>
      <details style="margin-top:14px"><summary class="note">Leave or delete</summary>
      <button class="btn w ghost sm" id="lv" style="margin-top:8px">Leave on this phone</button>
      <button class="btn w ghost sm" id="del" style="margin-top:8px;color:#B23A17;border-color:#B23A17">Delete all family data</button></details>`, (s, close) => {
      if (window.HAPP_EXTRA && HAPP_EXTRA.key === app) HAPP_EXTRA.wire(s, close);
      if (window.HWonder) HWonder.settingsWire(s);
      codeWire(s);
      const cp = s.querySelector('#cp'); if (cp) cp.onclick = () => { navigator.clipboard.writeText(link).then(() => toast('Invite link copied')); };
      s.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { close(); addSheet(app, b.dataset.add); });
      s.querySelector('#fm').onclick = () => { close(); familySheet(app); };
      s.querySelectorAll('[data-opt]').forEach(c => c.onchange = () => { setOpt(window.HAPP, c.dataset.opt, c.checked); toast(c.checked ? 'Tab added' : 'Tab hidden'); });
      const ex = s.querySelector('#exs'); if (ex) ex.onclick = () => { if (!ex.dataset.arm) { ex.dataset.arm = 1; ex.textContent = 'Tap again to clear the examples'; return; } close(); clearExamples(app); };
      const ta = s.querySelector('#tourAgain'); if (ta) ta.onclick = () => { close(); setTimeout(tour, 250); };
      s.querySelector('#dl').onclick = () => saveBackup(app);
      s.querySelector('#rdel').onclick = () => { close(); trashSheet(app); };
      s.querySelector('#past').onclick = () => { close(); pastSheet(); };
      s.querySelector('#rf').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const d = JSON.parse(await f.text()); if (!d || typeof d !== 'object' || Array.isArray(d)) throw 0; close(); restoreConfirm(d, 'the backup from ' + (f.name.match(/\d{4}-\d\d-\d\d/) || ['that file'])[0]); } catch (x) { toast('That file isn\u2019t a heaps backup'); } };
      photoWire(s, app);
      const pbk = s.querySelector('#pbk'); if (pbk) pbk.onclick = () => photoBackup();
      const prf = s.querySelector('#prf'); if (prf) prf.onchange = e => photoRestore([...e.target.files]);
      const eml = s.querySelector('#eml'); if (eml) eml.onclick = () => { const link = location.origin + location.pathname + '?code=' + H.pretty(); location.href = 'mailto:?subject=' + encodeURIComponent('My heaps app link (keep this!)') + '&body=' + encodeURIComponent('This is the private link to our heaps apps. Open it on any phone to get everything back.\n\n' + link + '\n\nKeep this email. Anyone with the link can open our apps, so only share it with people in our house.'); };
      s.querySelector('#tw').onclick = () => { close(); sheet(`<h2>Help &amp; feedback</h2><p style="margin:0 0 8px">Have a question, an idea, or something acting up? Tell us what happened and which screen you were on. We&rsquo;ll email you back within one business day.</p><p class="note" style="margin:0 0 12px">Most fixes don&rsquo;t need anything from you. If we ever need to see your app to sort something out, we&rsquo;ll ask first and walk you through it.</p><label class="fld"><textarea name="t" rows="4" placeholder="What happened, and what screen were you on?"></textarea></label><button class="btn w a" id="go">Email us</button><p class="note" style="margin-top:8px;text-align:center">Opens your email app. Or write to hello@threebeau.com.</p>`, (s3, c3) => { s3.querySelector('#go').onclick = () => { const t = s3.querySelector('textarea').value.trim(); const fam = (H.setting('fam.info').name || ''), an = { kitchen: 'Kitchen', budget: 'Budget', trips: 'Trips', camp: 'Campfire Crew', baby: 'Baby' }[app] || app; if (t) H.put('fam.requests', { app, text: t, at: new Date().toISOString(), status: 'new' }); location.href = 'mailto:hello@threebeau.com?subject=' + encodeURIComponent('heaps ' + an + ' help' + (fam ? ' (' + fam + ')' : '')) + '&body=' + encodeURIComponent((t || '') + '\n\n---\nApp: heaps ' + an + '\nPhone: ' + navigator.userAgent.replace(/\).*$/, ')')); c3(); }; }); };
      s.querySelector('#lv').onclick = () => { if (confirmIn(s, 'Leave on this phone? Your family keeps everything.')) H.leave(); };
      s.querySelector('#del').onclick = () => { if (confirmIn(s, 'Delete every list, plan and note for your whole family? This cannot be undone.')) H.forget(); };
    });
  }
  function confirmIn(s, msg) { const b = s.querySelector('[data-cf]'); if (b && b.dataset.cf === msg) return true; const p = document.createElement('p'); p.className = 'note'; p.dataset.cf = msg; p.style.color = '#B23A17'; p.textContent = msg + ' Tap again to confirm.'; s.querySelectorAll('[data-cf]').forEach(x => x.remove()); s.appendChild(p); return false; }

  const standalone = () => { try { return !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); } catch (e) { return false; } };
  // A Home Screen app keeps its own storage, so the first time it opens without a code we ask for it instead of showing an empty app.
  function needCode() { try { return !H.code && !H.demo && !!H.fresh && standalone() && !H.skipped(); } catch (e) { return false; } }
  const codeIn = `<label class="fld"><input id="cd" placeholder="ABCD-EFGH-JK23" autocapitalize="characters" autocomplete="off" spellcheck="false" style="font:700 20px Fredoka;letter-spacing:.08em;text-transform:uppercase"></label>`;
  const codeGo = (root, btn) => { const c = H.normCode(root.querySelector('#cd').value), er = root.querySelector('#er'); if (c.length !== 12) { er.textContent = c.length < 12 ? 'That code looks too short. It has 12 letters and numbers.' : 'That code looks too long. It has 12 letters and numbers.'; return; } if (btn) btn.textContent = 'Opening\u2026'; H.useCode(c); };
  function lockScreen(app, opts) {
    opts = opts || {};
    if (app.a) { document.documentElement.style.setProperty('--a', app.a); document.documentElement.style.setProperty('--b', app.b); document.documentElement.style.setProperty('--ink', app.ink); document.documentElement.style.setProperty('--bg', app.bg); }
    const logo = app.logo || `<div class="lg"><img class="lgi" src="${location.pathname.replace(/[^/]*$/, '')}icon-192.png" alt="" width="40" height="40"><div><b>heaps <i>${esc(app.name)}</i></b></div></div>`;
    document.body.innerHTML = `<div class="lock"><div class="top" style="position:static;border:0;padding:0">${logo}</div>
      <h1>Open your family's ${esc(app.name)}</h1><p>Type the family code from your welcome email. Everyone in your house uses the same code.${opts.fresh ? ' Your Home Screen app keeps its own copy, so it needs the code once.' : ''}</p>
      ${codeIn}<button class="btn w a" id="go">Open</button><p class="note" id="er" style="color:#B23A17"></p>
      ${opts.fresh ? '<button class="btn w ghost sm" id="skip" style="margin-top:10px">No code yet? Use it on this phone for now</button>' : ''}</div>`;
    $('#go').onclick = () => codeGo(document.body, $('#go'));
    $('#cd').onkeydown = e => { if (e.key === 'Enter') codeGo(document.body, $('#go')); };
    const sk = $('#skip'); if (sk) sk.onclick = () => H.skipCode();
  }
  // Enter a code, or start a brand-new family (everything on this phone moves into it).
  function codeCard() {
    return `<div class="card soft ncard"><b class="f">Not connected to your family</b><p class="note" style="margin:4px 0 10px">Already have a code? It\u2019s in your welcome email. Enter it and everything syncs to every phone in your house.</p>
      ${codeIn}<button class="btn w a" id="cdgo">Connect</button><p class="note" id="er" style="color:#B23A17"></p>
      <button class="btn w ghost sm" id="cdnew" style="margin-top:6px">Start a new family code</button><p class="note" style="font-size:12.5px;margin-top:6px">Starting a new code makes a fresh family and moves everything on this phone into it. Share the invite link so the rest of your house can join.</p></div>`;
  }
  function codeWire(s) {
    const go = s.querySelector('#cdgo'); if (!go) return;
    go.onclick = () => codeGo(s, go); s.querySelector('#cd').onkeydown = e => { if (e.key === 'Enter') codeGo(s, go); };
    s.querySelector('#cdnew').onclick = () => { if (!confirmIn(s.querySelector('.ncard'), 'This makes a brand-new family code.')) return; H.newFamily(); };
  }
  function codeSheet() { sheet(`<h2>Connect to your family</h2>${codeCard()}`, s => codeWire(s)); }
  function codeBanner() { return H.code || H.demo ? '' : `<button class="ncb" id="ncb" type="button"><span aria-hidden="true">\u26A0\uFE0F</span><span><b>Not connected to your family</b><small>Enter your code so everything syncs and stays safe</small></span><span class="ncb-go">Enter code</span></button>`; }

  function shell(app) {
    app.logo = `<div class="lg"><img class="lgi" src="${location.pathname.replace(/[^/]*$/, '')}icon-192.png" alt="" width="40" height="40"><div><span class="fam" id="famname"></span><b>heaps<sup style="font-size:.45em;line-height:0;font-weight:600;margin-left:.04em;vertical-align:1em">&trade;</sup> <i>${esc(app.name)}</i></b></div></div>`;
    document.documentElement.style.setProperty('--a', app.a); document.documentElement.style.setProperty('--b', app.b);
    document.documentElement.style.setProperty('--ink', app.ink); document.documentElement.style.setProperty('--bg', app.bg);
    document.title = 'heaps ' + app.name;
    if (needCode()) return lockScreen(app, { fresh: true });
    document.body.innerHTML = `<header class="top">${app.logo}<button class="dot" id="syncdot" aria-label="Sync status"></button><button class="ib" id="st" aria-label="Settings">&#9881;</button></header><main id="m"></main>
      <nav class="tabs">${app.tabs.map(t => `<button data-t="${t[0]}"><i>${t[1]}</i>${t[2]}</button>`).join('')}</nav>`;
    let cur = sessionStorage.getItem('tab.' + app.key) || app.tabs[0][0];
    const go = t => { cur = t; sessionStorage.setItem('tab.' + app.key, t); document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); const mm = $('#m'); mm.classList.remove('jenter'); void mm.offsetWidth; mm.classList.add('jenter'); clearTimeout(go.t); go.t = setTimeout(() => mm.classList.remove('jenter'), 900); render(); window.scrollTo(0, 0); };
    const render = () => { const f = H.setting('fam.info'); $('#famname').textContent = f.name ? 'The ' + f.name + ' house' : '';
      const hide = t => (app.hideTab && app.hideTab(t)) || !optOn(app, t);
      document.querySelectorAll('.tabs button').forEach(b => { b.hidden = !!hide(b.dataset.t); }); document.querySelector('.tabs').style.setProperty('--n', app.tabs.filter(t => !hide(t[0])).length);
      if (hide(cur)) { cur = app.tabs.find(t => !hide(t[0]))[0]; document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === cur)); }
      $('#m').innerHTML = ''; app.render(cur, $('#m')); const tc = cur === app.tabs[0][0] ? tourCard(app.key) : ''; if (!tc) { if (!H.code && !H.demo) { $('#m').insertAdjacentHTML('afterbegin', codeBanner()); $('#ncb').onclick = codeSheet; } if (!exampleInfo(app.key)) backupNudge(app.key); exampleBar(app); } else $('#m').insertAdjacentHTML('afterbegin', tc); if (cur === app.tabs[0][0]) allergyCard(app.key); $('#m').querySelectorAll('.smtl, .sm-tl').forEach((e, i) => { if (i) e.remove(); }); if (window.HWonder && cur === app.tabs[0][0]) HWonder.card(app, $('#m')); window.HJoy && HJoy.fill($('#m'), !$('#m').classList.contains('jenter')); };
    document.querySelector('.tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) go(b.dataset.t); };
    $('#st').onclick = () => settingsSheet(app.key);
    $('#syncdot').onclick = () => toast({ synced: 'Saved and synced to everyone in your house', saving: 'Saving your changes…', offline: 'Offline. Changes are saved on this phone and sync when you are back online', local: 'Not connected to your family yet. Saved on this phone only.', wrongcode: 'This code was not recognized. Open your invite link again.', full: 'This phone is out of storage. Free up some space so changes can save.' }[H.status] || 'Saved');
    let focus = null;
    let rq = 0; const soon = why => { if (rq) { if (why === 'local') soon.w = 'local'; return; } soon.w = why; rq = requestAnimationFrame(() => { rq = 0; const a = document.activeElement, inMain = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.closest('main'); if (inMain && soon.w === 'remote') return; const key = inMain ? (a.id ? '#' + a.id : a.name ? '[name="' + a.name + '"]' : a.placeholder ? '[placeholder="' + a.placeholder.replace(/"/g, '') + '"]' : '') : ''; const y = window.scrollY; render(); window.scrollTo(0, y); if (key) { try { const n = document.querySelector('main ' + key); if (n) n.focus({ preventScroll: true }); } catch (e) { } } }); };
    H.on(why => { if (why === 'remote' || (why === 'local' && app.live !== false)) soon(why); });
    // left open overnight: redraw for the new day as soon as it's back on screen (never while someone is typing)
    let day0 = +today(); const newDay = () => { if (+today() === day0 || document.visibilityState === 'hidden') return; const f = document.activeElement; if (f && /INPUT|TEXTAREA|SELECT/.test(f.tagName)) return; if (app.onDay && app.onDay() === false) return; day0 = +today(); render(); };
    document.addEventListener('visibilitychange', newDay); addEventListener('pageshow', newDay); addEventListener('focus', newDay); setInterval(newDay, 30000);
    noteOwned(app.key);
    window.HAPP = app; app.go = go; app.rerender = render; go(cur); if (['kitchen', 'budget', 'trips', 'camp'].includes(app.key)) firstSetup(app.key);
  }


  // ---------- KEEP IT SAFE ----------
  const CNAME = { 'k.recipes': 'Recipe', 'k.items': 'List item', 'k.pantry': 'Pantry item', 'k.meals': 'Meal', 'k.days': 'Day plan', 'k.sourlog': 'Sourdough log', 'b.tx': 'Spending', 'b.bills': 'Bill', 'b.goals': 'Goal', 'b.cats': 'Category', 'b.debts': 'Debt', 'b.pol': 'Policy', 'b.steps': 'Money step', 'b.paychecks': 'Paycheck', 't.trips': 'Trip', 't.plan': 'Plan', 't.conf': 'Confirmation', 't.pack': 'Packing item', 't.check': 'List item', 't.places': 'Place', 't.book': 'Scrapbook page', 'c.trips': 'Camping trip', 'c.spots': 'Campsite', 'c.meals': 'Camp meal', 'c.gear': 'Gear', 'c.book': 'Scrapbook page', 'fam.people': 'Person', 'm.songs': 'Song', 'm.notes': 'Lesson note', 'm.events': 'Recital or event', 'm.players': 'Player', 'h.subj': 'Subject', 'h.port': 'Portfolio piece', 'h.wonder': 'Question', 'h.life': 'Life learning', 'h.kids': 'Student', 'h.off': 'Day off' };
  const PREFIX = { kitchen: 'k.', budget: 'b.', trips: 't.', camp: 'c.', baby: 'y.', homeschool: 'h.', music: 'm.' };
  const recLabel = r => String(r.name || r.text || r.title || r.task || r.q || r.what || r.note || r.cap || r.camp || r.place || 'Untitled').slice(0, 60);
  function trashSheet(app) {
    const pf = PREFIX[app] || '', items = H.trash().filter(x => x.name.startsWith(pf) || x.name.startsWith('fam.'));
    sheet(`<h2>Recently deleted</h2><p class="note" style="margin-bottom:10px">Anything deleted in the last 30 days. Tap Restore to bring it back for everyone.</p>
      ${items.length ? `<div class="card soft">${items.slice(0, 80).map((x, i) => `<div class="row"><div class="gr">${esc(recLabel(x.rec))}<small>${esc(CNAME[x.name] || x.name.split('.').pop())} · ${new Date(x.rec._dt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small></div><button class="btn sm" data-ud="${i}">Restore</button></div>`).join('')}</div>` : '<p class="empty">Nothing deleted lately.</p>'}`, (s2, close) => {
      s2.onclick = e => { const b = e.target.closest('[data-ud]'); if (!b) return; const x = items[+b.dataset.ud]; H.undel(x.name, x.rec.id); b.textContent = 'Restored'; b.disabled = true; toast(recLabel(x.rec) + ' is back'); };
    });
  }
  async function pastSheet() {
    const days = await H.snaps(), today_ = iso(today());
    sheet(`<h2>Go back to a past day</h2><p class="note" style="margin-bottom:10px">This phone saves a copy of everything once a day and keeps the last 14 days. Going back puts every app the way it was that day, for everyone. Anything newer goes to Recently deleted, so nothing is lost.</p>
      ${days.length ? `<div class="card soft">${days.map(d => `<div class="row"><div class="gr">${d === today_ ? 'Earlier today' : U_pd(d).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div><button class="btn sm" data-day="${d}">Go back</button></div>`).join('')}</div>` : '<p class="empty">No saved days yet. Check back tomorrow.</p>'}`, (s2, close) => {
      s2.onclick = async e => { const b = e.target.closest('[data-day]'); if (!b) return; const snap = await H.snapGet(b.dataset.day); if (!snap) return toast('That day couldn’t be opened'); close(); restoreConfirm(snap, U_pd(b.dataset.day).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })); };
    });
  }
  const U_pd = d => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd); };
  function restoreConfirm(snap, when) {
    sheet(`<h2>Go back to ${esc(when)}?</h2><p style="margin:0 0 12px">Every app goes back to how it was then, on every phone in your house. Anything added since goes to Recently deleted for 30 days, so you can still get it back.</p><p class="note" style="margin:0 0 12px">Photos aren’t changed. They live on each phone.</p><button class="btn w a" id="rgo">Yes, go back</button><button class="btn w ghost" id="rno" style="margin-top:8px">Cancel</button>`, (s2, close) => {
      s2.querySelector('#rno').onclick = close;
      s2.querySelector('#rgo').onclick = () => { H.restoreAll(snap); close(); toast('Done. Everything is back to ' + when); if (window.HAPP && HAPP.rerender) HAPP.rerender(); else setTimeout(() => location.reload(), 900); };
    });
  }
  async function saveBackup(app) {
    const name = 'heaps-' + app + '-' + iso(today()) + '.json', f = new File([H.exportAll()], name, { type: 'application/json' });
    try { localStorage.setItem('heaps.bk.' + app, Date.now()); } catch (e) { }
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); toast('Backup saved'); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); toast('Backup saved to your downloads');
  }
  const pkey = k => 'heaps_' + encodeURIComponent(k).replace(/%/g, '!') + '.jpg', unkey = n => { const m = String(n).match(/^heaps_(.+)\.(jpe?g|png|webp)$/i); return m ? decodeURIComponent(m[1].replace(/!/g, '%')) : null; };
  function idb(dbn, st) { return new Promise((res, rej) => { const q = indexedDB.open(dbn); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); q.onupgradeneeded = () => { try { q.result.createObjectStore(st); } catch (e) { } }; }); }
  async function photoBackup() {
    const P = window.HAPP_PHOTOS; if (!P) return;
    toast('Gathering your photos…');
    const db = await idb(P.db, P.store), files = await new Promise(res => { const out = [], rq = db.transaction(P.store).objectStore(P.store).openCursor(); rq.onsuccess = () => { const c = rq.result; if (c) { if (c.value instanceof Blob) out.push(new File([c.value], pkey(c.key), { type: c.value.type || 'image/jpeg' })); c.continue(); } else res(out); }; rq.onerror = () => res(out); });
    if (!files.length) return toast('No photos to back up yet');
    if (navigator.canShare && navigator.canShare({ files })) { try { await navigator.share({ files }); toast(files.length + ' photos backed up'); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    files.forEach((f, i) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); }, i * 250)); toast(files.length + ' photos saved to your downloads');
  }
  async function photoRestore(files) {
    const P = window.HAPP_PHOTOS; if (!P || !files.length) return;
    const db = await idb(P.db, P.store); let n = 0;
    for (const f of files) { const k = unkey(f.name); if (!k) continue; await new Promise(res => { const tx = db.transaction(P.store, 'readwrite'); tx.objectStore(P.store).put(f, k); tx.oncomplete = res; tx.onerror = res; }); n++; }
    if (!n) return toast('Those aren’t photos from a heaps backup. Pick the files from Save to Files.');
    toast(n + ' photo' + (n > 1 ? 's' : '') + ' back in place'); setTimeout(() => location.reload(), 1200);
  }
  // ---------- FAMILY PHOTO BACKUP (off until someone turns it on) ----------
  // Bump and scrapbook photos live on the phone that took them. When this is on, each one is locked with the family code,
  // saved online, and shows up on every phone in the house. The apps keep reading their own on-phone store, so nothing else changes.
  const phOn = app => !!(H.setting('photo.share') || {})[app];
  function photoCard(app) {
    if (!window.HAPP_PHOTOS || HAPP_PHOTOS.key !== app || H.demo) return '';
    return H.code ? `<label class="optrow" style="margin:0 0 10px"><span><b>Save photos for the whole house</b><small>Locks each photo with your family code, saves it online and shows it on every phone that uses your code. Off means photos stay only on the phone that took them.</small></span><input type="checkbox" id="phs" ${phOn(app) ? 'checked' : ''}></label>` : '';
  }
  function photoWire(s, app) { const c = s.querySelector('#phs'); if (c) c.onchange = () => { H.setting('photo.share', { [app]: c.checked }); toast(c.checked ? 'Photos are saving for everyone' : 'New photos stay on this phone'); if (c.checked) photoSync(); }; }
  const blobUrl = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  async function slim(b) { // one photo has to fit in one saved row
    if (b.size < 900000) return blobUrl(b);
    const u = URL.createObjectURL(b); try { const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }); const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82); } finally { URL.revokeObjectURL(u); }
  }
  let phBusy = false;
  async function photoSync() {
    const P = window.HAPP_PHOTOS; if (!P || phBusy || !H.code || H.demo || !phOn(P.key)) return; phBusy = true;
    const KN = 'heaps.v1.phknown.' + H.vid + '.' + P.key, col = 'photo.idx.' + P.key; let got = 0;
    try {
      const db = await idb(P.db, P.store), op = (m, f) => new Promise((res, rej) => { const tx = db.transaction(P.store, m), r = f(tx.objectStore(P.store)); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); });
      const keys = (await op('readonly', st => st.getAllKeys())).map(String), have = new Set(keys);
      let known = new Set(); try { known = new Set(JSON.parse(localStorage.getItem(KN)) || []); } catch (e) { }
      const keep = () => { try { localStorage.setItem(KN, JSON.stringify([...known])); } catch (e) { } };
      const pid = k => P.key + '-' + encodeURIComponent(k).replace(/%/g, '!');
      for (const k of keys) { // new here: send it up
        const r = H.get(col, k), raw = H.col(col)[k];
        if (raw && raw._del) { if (known.has(k)) { await op('readwrite', st => st.delete(k)); known.delete(k); keep(); got++; continue; } }
        const b = await op('readonly', st => st.get(k)); if (!(b instanceof Blob)) continue;
        if (r && r.size === b.size && known.has(k)) continue;
        if (r && !known.has(k) && r.size === b.size) { known.add(k); keep(); continue; }
        if (r && known.has(k) && r.from !== me()) { const u = await H.getPhoto(pid(k) + '~' + r.size); if (u) { const nb = await (await fetch(u)).blob(); await op('readwrite', st => st.put(nb, k)); H.put(col, { id: k, size: nb.size, src: r.src || r.size, from: me() }); got++; continue; } }
        await H.putPhoto(await slim(b), pid(k) + '~' + b.size); H.put(col, { id: k, size: b.size, src: b.size, from: me() }); known.add(k); keep();
      }
      for (const r of H.list(col)) { if (have.has(r.id)) continue;
        if (known.has(r.id)) { H.del(col, r.id); H.delPhoto(pid(r.id) + '~' + (r.src || r.size)); known.delete(r.id); keep(); continue; } // removed on this phone
        const u = await H.getPhoto(pid(r.id) + '~' + (r.src || r.size)); if (!u) continue; const b = await (await fetch(u)).blob(); await op('readwrite', st => st.put(b, r.id)); known.add(r.id); keep(); got++; if (b.size !== r.size) H.put(col, { id: r.id, size: b.size, src: r.src || r.size, from: me() }); }
    } catch (e) { console.warn('photos', e); }
    phBusy = false; if (got) { try { P.reload ? P.reload() : (window.HAPP && HAPP.rerender && HAPP.rerender()); } catch (e) { } }
  }
  function me() { try { let m = localStorage.getItem('heaps.v1.me'); if (!m) { m = H.rid(); localStorage.setItem('heaps.v1.me', m); } return m; } catch (e) { return 'me'; } }
  setTimeout(photoSync, 6000); setInterval(() => { if (document.visibilityState === 'visible') photoSync(); }, 45000);
  H.on(why => { if (why === 'big') toast('This phone\u2019s quick storage is full, so we moved your data to a bigger spot. Nothing was lost.', { act: 'OK', ms: 9000 }); if (why === 'full') sheet('<h2>This phone is out of storage</h2><p>Your last change couldn\u2019t be saved on this phone. Free up some space (old videos are the quickest win), then make the change again.</p><button class="btn w a" data-close>Got it</button>'); });

  function backupNudge(app) {
    const m = $('#m'); if (!m || !H.code) return;
    let last = 0; try { last = +localStorage.getItem('heaps.bk.' + app) || 0; if (!last) { last = Date.now() - 16 * 864e5; localStorage.setItem('heaps.bk.' + app, last); } } catch (e) { return; }
    if (Date.now() - last < 30 * 864e5) return;
    const d = document.createElement('div'); d.className = 'exbar bknudge';
    d.innerHTML = '<div><b>Time for a monthly backup</b><span>Save a copy of everything to Files, iCloud or Google Drive. Takes five seconds.</span></div><div class="exb"><button class="btn sm a" id="bkGo">Save a backup</button><button class="btn sm ghost" id="bkNo">Not now</button></div>';
    d.style.marginTop = '24px'; m.append(d);
    d.querySelector('#bkGo').onclick = () => { saveBackup(app); d.remove(); };
    d.querySelector('#bkNo').onclick = () => { try { localStorage.setItem('heaps.bk.' + app, Date.now() - 23 * 864e5); } catch (e) { } d.remove(); };
  }


  // ---------- TOUR (1-minute "here's where everything is") ----------
  function tourCard(key) {
    const t = H.setting('tour.' + key) || {}; if (t.done || t.no || !window.HAPP_TOUR || HAPP_TOUR.key !== key) return '';
    return `<div class="exbar tourc"><div><b>New here? Take the 1-minute tour</b><span>See where everything lives and what each part does for you.</span></div><div class="exb"><button class="btn sm a" data-tour-go>Show me around</button><button class="btn sm ghost" data-tour-x>No thanks</button></div></div>`;
  }
  function tour() {
    const T = window.HAPP_TOUR; if (!T) return; let i = 0;
    const ov = document.createElement('div'); ov.className = 'tour-ov'; ov.innerHTML = '<div class="tour-hole"></div><div class="tour-tip" role="dialog"><small class="tour-n"></small><b class="tour-t"></b><p class="tour-b"></p><div class="tour-btns"><button class="btn sm ghost" data-tb="skip">Skip</button><span style="flex:1"></span><button class="btn sm ghost" data-tb="back">Back</button><button class="btn sm a" data-tb="next">Next</button></div></div>';
    document.body.appendChild(ov);
    const hole = ov.querySelector('.tour-hole'), tip = ov.querySelector('.tour-tip');
    const end = done => { ov.remove(); H.setting('tour.' + T.key, done ? { done: true } : { no: true }); try { window.HAPP && HAPP.rerender && HAPP.rerender(); } catch (x) { } if (done) toast('That’s the tour. Tap the gear anytime to take it again.'); if (window.HAPP && HAPP.rerender) HAPP.rerender(); };
    function show() {
      const st = T.steps[i]; if (st[0]) T.go(st[0]);
      tip.style.visibility = 'hidden'; hole.style.opacity = 0;
      setTimeout(() => {
        let el = st[1] && document.querySelector(st[1]); if (!el && st[0]) el = document.querySelector(T.tabSel(st[0]));
        if (el && !el.closest('nav, header, .tabs, .hb-bot, .bar')) el.scrollIntoView({ block: 'center' });
        setTimeout(() => {
          ov.querySelector('.tour-n').textContent = (i + 1) + ' of ' + T.steps.length; ov.querySelector('.tour-t').textContent = st[2]; ov.querySelector('.tour-b').textContent = st[3];
          ov.querySelector('[data-tb=back]').style.visibility = i ? 'visible' : 'hidden'; ov.querySelector('[data-tb=next]').textContent = i === T.steps.length - 1 ? 'Done' : 'Next';
          const vh = innerHeight, vw = innerWidth;
          if (el) { const r = el.getBoundingClientRect(), p = 6, top = Math.max(4, r.top - p), h = Math.min(r.height + p * 2, vh * .55);
            Object.assign(hole.style, { left: Math.max(4, r.left - p) + 'px', top: top + 'px', width: Math.min(vw - 8, r.width + p * 2) + 'px', height: h + 'px', opacity: 1 });
            const below = top + h / 2 < vh / 2; tip.style.top = below ? Math.min(vh - 230, top + h + 12) + 'px' : ''; tip.style.bottom = below ? '' : Math.max(12, vh - top + 12) + 'px';
          } else { hole.style.opacity = 0; tip.style.top = '30%'; tip.style.bottom = ''; }
          tip.style.visibility = 'visible';
        }, 260);
      }, 220);
    }
    ov.onclick = e => { const b = e.target.closest('[data-tb]'); if (!b) return; const a = b.dataset.tb; if (a === 'skip') return end(false); if (a === 'back') { i = Math.max(0, i - 1); return show(); } if (i === T.steps.length - 1) return end(true); i++; show(); };
    show();
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-tour-go]')) { e.stopPropagation(); tour(); }
    else if (e.target.closest('[data-tour-x]')) { e.stopPropagation(); const T = window.HAPP_TOUR; if (T) H.setting('tour.' + T.key, { no: true }); const c = e.target.closest('.tourc'); if (c) c.remove(); toast('You can take the tour anytime from the gear'); try { window.HAPP && HAPP.rerender && HAPP.rerender(); } catch (x) { } }
  }, true);

  // ---------- OPTIONAL TABS (Settings > Your tabs) ----------
  function optOn(app, t) {
    const o = (app.optional || []).find(x => x[0] === t); if (!o) return true;
    const f = (H.setting('fam.info') || {}).tabs || {}, k = app.key + '.' + t;
    if (f[k] === true || f[k] === false) return f[k];
    return !!(app.optHas && app.optHas(t));
  }
  function setOpt(app, t, on) { const f = H.setting('fam.info') || {}; H.setting('fam.info', { tabs: Object.assign({}, f.tabs || {}, { [app.key + '.' + t]: on }) }); }
  // ---------- EXAMPLE DATA (tracked when seeded, cleared in one tap) ----------
  function trackSeed(key, fn, arg, only) {
    const rec = {}, orig = H.put;
    H.put = function (name, r) { const isNew = !(r && r.id && H.get(name, r.id)); const out = orig.call(H, name, r); if (isNew && out && out.id !== 'main' && name !== 'fam.info' && (!only || only.includes(name))) (rec[name] = rec[name] || []).push(out.id); return out; };
    try { return fn(arg); } finally { H.put = orig; if (Object.keys(rec).length) H.setting('ex.' + key, { recs: rec, on: true, hidden: false }); }
  }
  function exampleInfo(key) { const e = H.setting('ex.' + key) || {}; return e.on ? e : null; }
  function clearExamples(key) { const e = H.setting('ex.' + key) || {}; Object.entries(e.recs || {}).forEach(([c, ids]) => ids.forEach(id => H.del(c, id))); H.setting('ex.' + key, { on: false, recs: {} }); toast('Examples cleared. It’s all yours now.'); }
  function exampleBar(app) {
    const e = exampleInfo(app.key), m = $('#m'); if (!e || !m) return;
    if (e.hidden) { if (app.key === 'camp') return; const t = document.createElement('button'); t.type = 'button'; t.className = 'extag'; t.innerHTML = '<b>Example</b> These are sample ' + esc(app.exWhat || 'plans') + '. <u>Clear them</u>'; m.prepend(t); t.onclick = () => { if (!t.dataset.arm) { t.dataset.arm = 1; t.querySelector('u').textContent = 'Tap again to clear'; return; } clearExamples(app.key); }; return; }
    const d = document.createElement('div'); d.className = 'exbar';
    d.innerHTML = `<div><b>You&rsquo;re looking at examples</b><span>Sample ${esc(app.exWhat || 'plans')} so you can see how everything works. Clear them when you&rsquo;re ready to start yours.</span></div><div class="exb"><button class="btn sm a" id="exClr">Clear examples</button><button class="btn sm ghost" id="exKeep">Keep for now</button></div>`;
    m.prepend(d);
    d.querySelector('#exKeep').onclick = () => { H.setting('ex.' + app.key, { hidden: true }); toast('You can clear them anytime in Settings'); };
    d.querySelector('#exClr').onclick = e2 => { const b = e2.currentTarget; if (!b.dataset.arm) { b.dataset.arm = 1; b.textContent = 'Tap again to clear'; return; } clearExamples(app.key); };
  }
  // ---------- START HERE (first steps, until done or dismissed) ----------
  function startCard(key, steps) {
    const st = H.setting('start.' + key) || {}; if (st.gone) return '';
    const done = steps.filter(x => x[2]()).length; if (done === steps.length) return '';
    return `<div class="card startc" data-start="${key}"><div class="sc-h"><b class="f">Start here</b><small>${done} of ${steps.length}</small><button class="ib sc-x" data-scx="${key}" aria-label="Hide">&times;</button></div>${steps.map(([t, act, ok], i) => `<button class="sc-r ${ok() ? 'done' : ''}" data-scgo="${i}"><i>${ok() ? '&#10003;' : i + 1}</i><span>${t}</span></button>`).join('')}</div>`;
  }
  const tapped = (key, i) => !!(H.setting('start.' + key) || {})['t' + i];
  function own(key, c) { const r = ((exampleInfo(key) || {}).recs || {})[c] || []; return H.list(c).filter(x => !r.includes(x.id)); }
  function startWire(m, key, steps) {
    const c = m.querySelector('[data-start="' + key + '"]'); if (!c) return;
    c.onclick = e => { e.stopPropagation(); const x = e.target.closest('[data-scx]'); if (x) { H.setting('start.' + key, { gone: true }); return; } const g = e.target.closest('[data-scgo]'); if (g) { H.setting('start.' + key, { ['t' + g.dataset.scgo]: true }); steps[+g.dataset.scgo][1](); } };
  }

  function quickFam(s, onAdd) {
    const b = s.querySelector('.qf-btn'); if (!b) return;
    b.onclick = () => {
      const w = document.createElement('div'); w.className = 'qf';
      w.innerHTML = `<input class="qf-n" placeholder="Name" autocomplete="off"><input class="qf-b" type="date" aria-label="Birthday"><small class="qf-h">Birthday keeps their age right in every app. Leave it blank for grown-ups.</small><div class="qf-r"><button type="button" class="btn sm ghost qf-x">Cancel</button><button type="button" class="btn sm a qf-ok">Add to family</button></div>`;
      b.replaceWith(w); w.querySelector('.qf-n').focus();
      w.querySelector('.qf-x').onclick = () => w.replaceWith(b);
      w.querySelector('.qf-ok').onclick = () => {
        const name = w.querySelector('.qf-n').value.trim(); if (!name) return w.querySelector('.qf-n').focus();
        const p = H.put('fam.people', { name, bday: w.querySelector('.qf-b').value || '' });
        onAdd(p); w.replaceWith(b); toast(name + ' added to your family');
      };
    };
  }

  // ---------- WORDING: say "you" instead of "family" when there are no kids ----------
  function hasKids() {
    try {
      if (/\/baby\//.test(location.pathname)) return true; // a baby on the way counts
      const f = H.setting('fam.info') || {};
      if (f.kids === true || f.kids === false) return f.kids;
      return H.list('fam.people').some(p => { const a = age(p); return a != null && a < 18; });
    } catch (e) { return true; }
  }
  const NOKIDS = [
    ['for your whole family', 'for everyone'], ['For the whole family', 'For everyone'], ['the whole family listens to', 'everyone listens to'],
    ['to everyone in the family', 'to everyone'], ['made just for your family', 'made just for you'], ['We set it up around your family', 'We set it up around you'],
    ['where your family plans the week and keeps', 'where you plan the week and keep'], ['Name them the way your family talks', 'Name them the way you talk'],
    ['Add the things your family always forgets', 'Add the things you always forget'], ['rewrites this recipe for your family', 'rewrites this recipe for you'],
    ["Add your family's favorites", 'Add your favorites'], ['Your family keeps everything.', 'Everyone else keeps everything.'],
    ['private to your family', 'private to you'], ['shared only with your family', 'shared only with you'], ['separate from your family spending', 'separate from your everyday spending'],
    ["your family's apps", 'your apps'], ["Open your family's ", 'Open your '], ['your family code', 'your app code'], ['Your family ref', 'Your ref'],
    ['Family code not recognized', 'App code not recognized'], ['Family code', 'App code'], ['family code', 'app code'], ['part of the family yet', 'connected yet'],
    ['Delete all family data', 'Delete all data'], ['added to your family', 'added to your people'], ['Add to family', 'Add'], ['+ Add family member', '+ Add someone'],
    ['In your family', 'In your apps'], ['Your family', 'Your people'], ['Most families shop', 'Most people shop'], ['Families who shop', 'People who shop'],
    ['Look for free family days.', 'Look for free days.'], ['Family movie night', 'Movie night'], ['family recipes', 'favorite recipes'], ['the view, the family.', 'the view, the crew.'],
    ['Parents hand them out, then you check them off together', 'Hand them out, then check them off together'], ['Parents: read them out at dinner. ', 'Read them out at dinner. '],
    ['Give every kid a whistle: three blasts means "I need help." Teach them to hug a tree and stay put if they get lost. ', 'Carry a whistle: three blasts means "I need help." '],
    ['Fire jobs always with a grown-up. ', ''], [' Fire jobs always with a grown-up.', ''], [' · kid favorite', ' · favorite'], ['Kids fed early, something nice for the two of you.', 'Something nice for the two of you.']
  ];
  const NKRE = new RegExp(NOKIDS.map(p => p[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g'), NKMAP = Object.fromEntries(NOKIDS);
  const fixStr = t => t && t.indexOf('amil') > -1 ? t.replace(NKRE, m => NKMAP[m]) : t;
  function fixNode(root) {
    if (!root) return;
    if (root.nodeType === 3) { const v = fixStr(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(root.tagName)) return;
    if (root.placeholder) { const v = fixStr(root.placeholder); if (v !== root.placeholder) root.placeholder = v; }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n; while ((n = w.nextNode())) { if (n.nodeType === 3) { if (n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.tagName)) continue; const v = fixStr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } else if (n.placeholder) { const v = fixStr(n.placeholder); if (v !== n.placeholder) n.placeholder = v; } }
  }
  (function wording() {
    const start = () => {
      let on = null;
      const check = () => { if (!document.querySelector('#m, #hbApp .hb-body, .hb-body')) return; const k = hasKids(); if (k === on) return; on = k; if (!k) fixNode(document.body); };
      const mo = new MutationObserver(ms => { if (on === null || on) { check(); if (on) return; } ms.forEach(m => { if (m.type === 'characterData') fixNode(m.target); else m.addedNodes.forEach(fixNode); }); });
      mo.observe(document.body, { childList: true, subtree: true, characterData: true });
      check(); setInterval(check, 3000);
    };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  })();

  // ---------- FIRST-OPEN WELCOME (add to Home Screen) ----------
  (function welcome() {
    let key = 'heaps.welcome.' + (location.pathname.split('/').filter(Boolean).slice(-1)[0] || 'app');
    const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
    const installed = navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    let deferred = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
    window.HUIHome = { installed: !!installed, phone: ios || android, show: () => show(true) };
    if ((installed || (!ios && !android)) && !/[?&]welcome=1/.test(location.search)) { try { localStorage.setItem(key, '1'); } catch (e) { } return; }
    let seen = false; try { seen = !!localStorage.getItem(key) || /[?&]nowelcome/.test(location.search); } catch (e) { seen = true; }
    if (/[?&]welcome=1/.test(location.search)) seen = false;
    if (seen) return;
    let tries = 0;
    const wait = () => {
      tries++; if (tries > 40) return;
      if (!document.body || document.querySelector('.lock, .hb-lock, .sheet-bg, .hb-ov')) return setTimeout(wait, 700);
      show();
    };
    setTimeout(wait, 1400);
    function show(again) {
      const nm = /^heaps/i.test(document.title || '') ? 'heaps' + document.title.slice(5) : 'heaps app';
      const crios = /CriOS|FxiOS|EdgiOS/.test(ua);
      const steps = (ios || !android) ? (crios
        ? ['Look up at the top right of the address bar and tap the <b>Share</b> button', 'Scroll down and tap <b>Add to Home Screen</b>', 'Tap <b>Add</b>. Your app now lives on your phone with its own icon']
        : ['Look down in the <b>bottom right-hand corner</b> and tap the <b>&bull;&bull;&bull;</b> button (or the <b>Share</b> button)', 'Tap <b>Share</b>, then <b>Add to Home Screen</b> (you may need to tap <b>View More</b>)', 'Tap <b>Add</b>. Your app now lives on your phone with its own icon'])
        : ['Tap the <b>&#8942;</b> menu in the top right corner', 'Tap <b>Add to Home screen</b> or <b>Install app</b>', 'Tap <b>Install</b>. Your app now lives on your phone with its own icon'];
      const w = document.createElement('div');
      w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
      w.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:flex-end;justify-content:center;background:rgba(22,20,16,.55);padding:14px;padding-bottom:calc(14px + env(safe-area-inset-bottom));animation:hwIn .25s ease';
      w.innerHTML = `<style>@keyframes hwIn{from{opacity:0}to{opacity:1}}@keyframes hwUp{from{transform:translateY(30px)}to{transform:none}}@keyframes hwBob{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}
        .hw{width:100%;max-width:440px;background:#FFF8EE;color:#2B231C;border-radius:26px;padding:24px 22px 18px;box-shadow:0 20px 60px rgba(0,0,0,.3);animation:hwUp .35s cubic-bezier(.2,.9,.3,1.2);font-family:Inter,system-ui,sans-serif;max-height:calc(100vh - 40px);overflow:auto}
        .hw h2{font:700 25px/1.15 Fredoka,system-ui,sans-serif;margin:0 0 8px}.hw p{margin:0 0 14px;font-size:15.5px;line-height:1.45;opacity:.85}
        .hw ol{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:9px}.hw li{display:flex;gap:11px;align-items:flex-start;background:#fff;border-radius:14px;padding:11px 12px;font-size:15px;line-height:1.35}
        .hw li i{flex:none;width:26px;height:26px;border-radius:50%;background:var(--a,#D2693B);color:#fff;font:700 14px/26px Fredoka,system-ui;text-align:center;font-style:normal}
        .hw button{width:100%;border:0;border-radius:99px;padding:14px;font:700 17px Fredoka,system-ui,sans-serif;cursor:pointer}.hw .go{background:var(--a,#D2693B);color:#fff}.hw .lt{background:transparent;color:#2B231C;opacity:.7;font-size:15px;padding:10px;margin-top:4px}
        .hw-arrow{position:fixed;font-size:34px;color:#fff;animation:hwBob 1.2s ease-in-out infinite;text-shadow:0 2px 8px rgba(0,0,0,.4)}</style>
        <div class="hw"><h2>${again ? 'Add ' + nm.replace(/</g, '&lt;') + ' to your Home Screen' : 'Welcome to your custom-made ' + nm.replace(/</g, '&lt;') + '!'}</h2>
        <p>${again ? 'It takes 10 seconds and keeps your photos and lists safe on this phone:' : 'This is your first look at the app we made just for your family. For your one-of-a-kind app experience, add it to your Home Screen:'}</p>
        <ol>${steps.map((t, i) => `<li><i>${i + 1}</i><span>${t}</span></li>`).join('')}</ol>
        ${deferred ? '<button class="go" id="hwInst">Add it to my Home Screen</button>' : '<button class="go" id="hwOk">Got it</button>'}
        <button class="lt" id="hwLater">Maybe later</button></div>
        ${ios && !crios ? '<div class="hw-arrow" style="right:22px;bottom:calc(4px + env(safe-area-inset-bottom))">&#8600;</div>' : !ios ? '<div class="hw-arrow" style="right:16px;top:6px">&#8599;</div>' : '<div class="hw-arrow" style="right:22px;top:6px">&#8599;</div>'}`;
      document.body.appendChild(w);
      const done = () => { try { localStorage.setItem(key, '1'); } catch (e) { } w.remove(); };
      const later = () => { w.remove(); };
      const ok = w.querySelector('#hwOk'); if (ok) ok.onclick = done;
      const inst = w.querySelector('#hwInst'); if (inst) inst.onclick = async () => { try { deferred.prompt(); await deferred.userChoice; } catch (e) { } done(); };
      w.querySelector('#hwLater').onclick = later;
      w.addEventListener('click', e => { if (e.target === w) later(); });
    }
  })();
  // ---------- pets: one shared list (fam.pets) every app reads ----------
  function pets() { try { return H.list('fam.pets'); } catch (e) { return []; } }
  function seedPets(d) { try { if (d && d.pets && d.pets.length && !H.list('fam.pets').length) d.pets.forEach(p => H.put('fam.pets', p)); } catch (e) { } }
  function petPack() {
    const ps = pets(); if (!ps.length) return [];
    const k = ps.map(p => (p.kind || '') + ' ' + (p.name || '')).join(' ').toLowerCase(), dog = /dog|pup/.test(k), cat = /cat|kitt/.test(k);
    return ps.map(p => (p.name || 'Pet') + '\u2019s food and treats').concat(['Pet bowls'], dog ? ['Leash, collar and ID tags', 'Poop bags'] : [], cat ? ['Litter box and litter'] : [], ['Pet bed or crate', 'Pet meds and vet records']);
  }
  function hasApp(k) { try { if (!H.code) return true; return owned().includes(k); } catch (e) { return false; } }
  async function shareText(title, text) { try { if (navigator.share) { await navigator.share({ title, text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text); toast('Copied. Paste it into your notes or a text'); } catch (e) { toast('Could not copy on this phone'); } }
  // ---------- FIRST SETUP (a family whose list is still empty) + ALLERGY CHECK ----------
  const STORES_ = ['Fred Meyer', 'Safeway', 'Costco', 'Walmart', 'Target', 'Trader Joe’s'];
  const FOOD_ = ['kitchen', 'camp'];
  // Only when we're sure: a phone that hasn't heard from the family's vault yet must not think the family is empty.
  const sure = () => !H.demo && (!H.code || H.status === 'synced');
  function needSetup() { return sure() && !H.list('fam.people').length && !(H.setting('fam.info') || {}).setup; }
  function firstSetup(key, extra) {
    if (!needSetup() || document.querySelector('.fsx')) return false;
    const food = FOOD_.includes(key), kit = key === 'kitchen', nm = (H.setting('fam.info') || {}).name || '';
    const row = () => `<div class="fsr"><div class="grid2"><label class="fld"><span>First name</span><input data-n autocomplete="off"></label><label class="fld"><span>Birthday (optional)</span><input type="date" data-b max="${iso(today())}"></label></div>${food ? '<label class="fld"><span>Food allergies, if any</span><input data-a autocomplete="off" placeholder="Peanuts, dairy"></label>' : ''}</div>`;
    const bg = sheet(`<h2>Make it yours</h2><p class="note" style="margin-bottom:14px">Takes about a minute. You can change all of it later.</p>
      <label class="fld"><span>Your last name</span><input id="fsN" value="${esc(nm)}" autocomplete="family-name"></label>
      <h3 class="fsh">Who’s at your house?</h3><div id="fsP">${row()}</div><button type="button" class="btn sm ghost" id="fsM">+ Add another person</button>
      ${food ? '<label class="fld ck" style="margin-top:14px"><input type="checkbox" id="fsNo"><span>No food allergies at our house</span></label>' : ''}
      ${kit ? `<h3 class="fsh">Where do you shop?</h3><div class="fsc">${STORES_.map(s => `<button type="button" class="pill" aria-pressed="false" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div><label class="fld"><span>Somewhere else</span><input id="fsS" autocomplete="off" placeholder="Newport Market"></label>` : ''}
      ${(extra && extra.html) || ''}
      <p class="fse" id="fsE" role="alert" hidden></p><button class="btn w a" id="fsOk">Save and start</button><button class="btn w ghost" id="fsSkip" style="margin-top:8px">Skip for now</button>`, (s, close) => {
      const $s = q => s.querySelector(q), err = $s('#fsE'); let warned = false;
      const say = t => { err.textContent = t; err.hidden = false; err.scrollIntoView({ block: 'center' }); };
      $s('#fsM').onclick = () => { $s('#fsP').insertAdjacentHTML('beforeend', row()); $s('#fsP').lastElementChild.querySelector('[data-n]').focus(); };
      s.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on); });
      $s('#fsSkip').onclick = () => { H.setting('fam.info', { setup: 'skipped', askAllergy: true }); close(); };
      $s('#fsOk').onclick = () => {
        const ps = [...s.querySelectorAll('.fsr')].map(r => ({ name: r.querySelector('[data-n]').value.trim(), bday: r.querySelector('[data-b]').value || '', note: r.querySelector('[data-a]') ? r.querySelector('[data-a]').value.trim() : '' }));
        if (ps.some(p => !p.name && (p.bday || p.note))) return say('Add a first name so we know who that’s for.');
        const people = ps.filter(p => p.name), none = !!($s('#fsNo') && $s('#fsNo').checked), some = people.some(p => p.note);
        if (none && some) return say('You ticked “No food allergies” but also typed one. Which is right?');
        if (food && !none && !some && !warned) { warned = true; return say('Any food allergies? Type them next to the person’s name, or tick the box if there are none. Not sure? Tap Save again and we’ll ask later.'); }
        people.forEach(p => H.put('fam.people', p));
        const info = { setup: 'done', askAllergy: !(none || some) }, name = $s('#fsN').value.trim().replace(/^the\s+/i, ''); if (name) info.name = name; if (none) info.noAllergies = true;
        H.setting('fam.info', info);
        if (kit) { const st = [...s.querySelectorAll('[data-s].on')].map(b => b.dataset.s).concat($s('#fsS').value.split(',').map(x => x.trim()).filter(Boolean)); if (st.length) H.setting('k.settings', { stores: [...new Set(st)] }); }
        if (extra && extra.save) extra.save(s);
        close(); toast(name ? 'All set. Welcome, ' + name + ' house!' : 'All set. It’s yours now.');
      };
    });
    bg.classList.add('fsx');
    return true;
  }
  // Allergies we were never told about: ask, never assume there are none.
  function allergyCard(key) {
    const m = $('#m'), f = H.setting('fam.info') || {}; if (!m || H.demo || !FOOD_.includes(key) || !f.askAllergy) return;
    const d = document.createElement('div'); d.className = 'exbar algc';
    d.innerHTML = '<div><b>Any food allergies at your house?</b><span>We don’t have an answer yet. Check every recipe until you’ve added them.</span></div><div class="exb"><button class="btn sm a" data-al="y">Yes, add them</button><button class="btn sm ghost" data-al="n">No allergies</button></div>';
    m.prepend(d);
    d.onclick = e => { const b = e.target.closest('[data-al]'); if (!b) return; if (b.dataset.al === 'n') { H.setting('fam.info', { askAllergy: false, noAllergies: true }); return toast('Got it. No food allergies.'); } familySheet(key); };
  }
  // Adding a food note to anyone answers the question.
  H.on(() => { try { const f = H.setting('fam.info') || {}; if (f.askAllergy && !H.demo && H.list('fam.people').some(p => p.note)) H.setting('fam.info', { askAllergy: false }); } catch (e) { } });
  (function () { const c = document.createElement('style'); c.textContent = '.fsh{font:600 18px/1.25 Fredoka,sans-serif;margin:20px 0 10px}.fsr+.fsr{border-top:2px solid color-mix(in srgb,var(--ink) 12%,transparent);padding-top:12px;margin-top:4px}.fsr .fld,.fsx .grid2{margin-bottom:0}.fsr .fld{margin-bottom:10px}.fsc{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}.fsc .pill{min-height:42px;padding:8px 14px}.fse{background:#FFE9E2;color:#8A2A12;border-radius:14px;padding:12px 14px;margin:14px 0 0;font-size:15px;line-height:1.45}#fsOk{margin-top:18px}'; document.head.appendChild(c); })();

  window.HUI = { firstSetup, needSetup,  photoSync, addApp: addSheet, hasApp, shareText, tour, tourCard, saveBackup, photoBackup, tapped, own, trackSeed, clearExamples, exampleInfo, startCard, startWire, optOn, esc, $, today, iso, pd, money, age, people, toast, sheet, form, familySheet, quickFam, hasKids, pets, seedPets, petPack, fixWords: fixStr, settingsSheet, shell, lockScreen, LOGO, needCode, codeSheet, codeBanner };
})();
