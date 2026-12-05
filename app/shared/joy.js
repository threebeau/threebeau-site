/* heaps joy kit: the "right now" card, gentle motion, and small finishing moments.
   Everything here reads only what the family already put in the app. Nothing is tracked or sent anywhere. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const part = (d = new Date()) => { const h = d.getHours(); return h < 5 ? 'Late night' : h < 11 ? 'Good morning' : h < 15 ? 'Afternoon' : h < 20 ? 'This evening' : 'Tonight'; };
  const dayKey = () => new Date().toISOString().slice(0, 10);
  try { if (/[?&]showall=1/.test(location.search)) { localStorage.removeItem('heaps.joy.hide'); history.replaceState(null, '', location.pathname + location.hash); } } catch (e) { }
  const hidden = k => { try { return (JSON.parse(localStorage.getItem('heaps.joy.hide') || '{}')[k] || '') === dayKey(); } catch (e) { return false; } };
  const unhide = ks => { try { const o = JSON.parse(localStorage.getItem('heaps.joy.hide') || '{}'); ks.forEach(k => delete o[k]); localStorage.setItem('heaps.joy.hide', JSON.stringify(o)); } catch (e) { } };
  const hide = k => { try { const o = JSON.parse(localStorage.getItem('heaps.joy.hide') || '{}'); o[k] = dayKey(); localStorage.setItem('heaps.joy.hide', JSON.stringify(o)); } catch (e) { } };

  // A tiny tap you can feel (Android) and see (everywhere).
  function tick(el) {
    try { navigator.vibrate && navigator.vibrate(8); } catch (e) { }
    if (!el || calm()) return;
    el.classList.remove('jpop'); void el.offsetWidth; el.classList.add('jpop');
  }
  // Check something off: hop the box, slide the row, then save.
  function check(btn, save) {
    tick(btn); btn.classList.add('on');
    const row = btn.closest('.row'); if (row && !calm()) row.classList.add('jleave');
    setTimeout(save, calm() ? 0 : 260);
  }
  function done(msg, sub) {
    const t = document.createElement('div'); t.className = 'jdone'; t.setAttribute('role', 'status');
    t.innerHTML = `<b>${esc(msg)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}`;
    document.body.appendChild(t); try { navigator.vibrate && navigator.vibrate([10, 40, 14]); } catch (e) { }
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100);
  }
  // Animate any [data-fill="0.42"] bar from empty to its value.
  function fill(root, instant) {
    (root || document).querySelectorAll('[data-fill]').forEach(el => {
      const v = Math.max(0, Math.min(1, +el.dataset.fill || 0));
      if (instant || calm()) { el.style.width = v * 100 + '%'; return; }
      el.style.width = '0%'; requestAnimationFrame(() => requestAnimationFrame(() => { el.style.width = v * 100 + '%'; }));
    });
  }
  function why() {
    HUI.sheet(`<h2>How does it know?</h2><p style="margin:0 0 10px">This card only looks at what your family put in the app: your plans, lists, dates and the time of day.</p><p style="margin:0 0 10px">It runs on your phone. Nothing is tracked, nothing is sold, and we can't see it. Your family's data is encrypted with your family code.</p><p class="note">Tap “Not now” on any card and it steps aside for the rest of the day.</p>`);
  }
  // The "right now" card. items: [{key, kick, title, body, acts:[{t, fn, alt}], icon}]
  // Shows the first item big and up to two more as small rows.
  function now(m, items, redraw) {
    const all = (items || []).filter(Boolean), list = all.filter(x => !hidden(x.key));
    if (!list.length) {
      if (!all.length) return;
      const b = document.createElement('button'); b.className = 'jback-btn'; b.textContent = '\u21BA Show today\u2019s card again';
      b.onclick = () => { tick(b); unhide(all.map(x => x.key)); redraw ? redraw() : location.reload(); };
      m.prepend(b); return;
    }
    const [top, ...rest] = list, more = rest.slice(0, 2), fns = [];
    const act = (a, cls) => { fns.push(a.fn); return `<button class="btn ${cls || (a.alt ? 'jalt' : 'jgo')}" data-jact="${fns.length - 1}">${esc(a.t)}</button>`; };
    const el = document.createElement('section'); el.className = 'jnow' + (top.compact ? ' jsm2' : ''); el.setAttribute('aria-label', 'Right now');
    el.innerHTML = `<div class="jk"><span>${esc(top.kick || part())}</span></div>
      <h2>${top.icon ? `<i aria-hidden="true">${top.icon}</i>` : ''}${esc(top.title)}</h2>${top.body ? `<p>${esc(top.body)}</p>` : ''}
      ${(top.acts || []).length ? `<div class="jacts">${top.acts.map(a => act(a)).join('')}${top.key ? `<button class="jskip" data-jskip="${esc(top.key)}">Not now</button>` : ''}</div>` : ''}
      ${more.length ? `<div class="jmore">${more.map(x => { fns.push((x.acts && x.acts[0] && x.acts[0].fn) || (() => { })); return `<button class="jrow" data-jact="${fns.length - 1}">${x.icon ? `<i aria-hidden="true">${x.icon}</i>` : ''}<span><b>${esc(x.title)}</b>${x.body ? `<small>${esc(x.body)}</small>` : ''}</span><em aria-hidden="true">›</em></button>`; }).join('')}</div>` : ''}<button class="jwhy">Based on your plans ⓘ</button>`;
    el.onclick = e => {
      const a = e.target.closest('[data-jact]'); if (a) { tick(a); return fns[+a.dataset.jact] && fns[+a.dataset.jact](); }
      const s = e.target.closest('[data-jskip]'); if (s) { hide(s.dataset.jskip); el.classList.add('jgone'); setTimeout(() => redraw ? redraw() : el.remove(), calm() ? 0 : 280); return; }
      if (e.target.closest('.jwhy')) return why();
    };
    m.prepend(el);
  }
  // A guided flow inside a sheet: steps = [{render(el, next, back), }]. Simple step dots + slide.
  function steps(title, list, onEnd) {
    HUI.sheet(`<div class="jst"><div class="jdots">${list.map((_, i) => `<i data-d="${i}"></i>`).join('')}</div><div class="jbody"></div></div>`, (s, close) => {
      let i = 0; const body = s.querySelector('.jbody'), dots = [...s.querySelectorAll('.jdots i')];
      const show = (dir) => {
        dots.forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('past', k < i); });
        body.classList.remove('jin', 'jback'); void body.offsetWidth; if (!calm()) body.classList.add(dir < 0 ? 'jback' : 'jin');
        body.innerHTML = ''; list[i].render(body, () => { if (i < list.length - 1) { i++; show(1); } else { close(); onEnd && onEnd(); } }, () => { if (i > 0) { i--; show(-1); } }, close, k => { i = k < 0 ? list.length + k : k; show(1); });
      };
      show(1);
    });
  }
  window.HJoy = { now, tick, check, done, fill, why, steps, part, hide, hidden, esc };
})();
