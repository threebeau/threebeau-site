/* heaps Homeschool printables: every page for the year, built from the family's plan (h.plan) and briefs (h.br).
   window.HSPrint.view(ctx) -> library HTML; pages open in a print preview. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const DN = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
  let C = null; // context from family.js
  const css = `
#hsprt[hidden]{display:none}#hsprt{position:fixed;inset:0;z-index:90;background:#E9E4DA;overflow:auto;-webkit-overflow-scrolling:touch}
.hp-bar{position:sticky;top:0;z-index:2;display:flex;gap:8px;align-items:center;padding:10px 12px calc(10px);padding-top:calc(10px + env(safe-area-inset-top));background:#2B2640;color:#fff}
.hp-bar b{flex:1;font:700 15px Fredoka,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hp-bar button{border:0;border-radius:99px;padding:9px 16px;font:700 14px Fredoka,sans-serif;cursor:pointer;background:#fff;color:#2B2640}.hp-bar button.go{background:#F2C94C}
.hp-wrap{padding:14px 0 40px;display:flex;flex-direction:column;align-items:center;gap:14px}
.hp-pg{width:8.5in;height:11in;background:#fff;position:relative;overflow:hidden;padding:.45in .5in .42in;box-sizing:border-box;font:400 10.4pt/1.4 'Hanken Grotesk',sans-serif;color:#1F1C2C;box-shadow:0 2px 10px rgba(0,0,0,.18);--c:#2B2640;--cs:#F3F0FA}
.hp-pg *{box-sizing:border-box}.hp-flex{display:flex;flex-direction:column;padding-bottom:.55in}.hp-sketch{flex:1;min-height:1in;margin-top:10px;border:1.8px solid #D9D3E2;border-radius:12px;background-image:radial-gradient(#C9C2D6 1.1px,transparent 1.2px);background-size:.25in .25in;background-position:.12in .12in;position:relative}.hp-sketch small,.hp-refl small{font:700 7.6pt Fredoka,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8B849A}.hp-sketch small{position:absolute;left:12px;top:8px;background:#fff;padding:0 6px;border-radius:6px}.hp-refl{margin-top:10px;border:1.8px solid #2B2640;border-radius:12px;padding:8px 12px}
.hp-band{position:absolute;left:0;right:0;top:0;height:.17in;background:var(--c)}
.hp-band:after{content:'';position:absolute;right:.5in;top:0;width:1.1in;height:100%;background:repeating-linear-gradient(90deg,#fff 0 .06in,transparent .06in .14in);opacity:.5}
.hp-top{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;margin-top:.08in}
.hp-eb{font:700 8.4pt Fredoka,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--ct,var(--c))}
.hp-pg h1{font:700 23pt/1.05 Fredoka,sans-serif;margin:3px 0 4px;color:#1F1C2C}
.hp-pg h2{font:700 12.5pt Fredoka,sans-serif;margin:12px 0 5px;display:flex;align-items:center;gap:8px;color:#1F1C2C}
.hp-pg h2 i{font-style:normal;background:var(--c);color:var(--ci,#fff);border-radius:50%;width:22px;height:22px;display:grid;place-items:center;font-size:10pt;flex:none}
.hp-pg h3{font:700 10.5pt Fredoka,sans-serif;margin:0 0 4px}
.hp-sub{color:#5d566b;max-width:4.9in}
.hp-nm{border:2px solid #2B2640;border-radius:12px;padding:7px 11px;font-size:8.6pt;width:2.15in;flex:none}.hp-nm div{display:flex;gap:6px;margin:4px 0;align-items:flex-end}.hp-nm b{font:700 7.4pt Fredoka,sans-serif;letter-spacing:.12em;width:36px}.hp-nm span{flex:1;border-bottom:1px solid #999;height:13px}
.hsi{width:1.15em;height:1.15em;vertical-align:-.2em;margin-right:3px}.hp-box{border:1.8px solid #2B2640;border-radius:12px;padding:9px 12px;margin-top:8px}.hp-soft{background:var(--cs);border:0}
.hp-chips{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 2px}.hp-chips span{background:var(--cs);border-radius:99px;padding:2px 9px;font:600 8.2pt Fredoka,sans-serif}
.hp-steps{list-style:none;padding:0;margin:4px 0 0}.hp-steps li{display:flex;gap:10px;align-items:flex-start;margin:7px 0}
.hp-steps li>b{flex:none;width:22px;height:22px;border-radius:50%;background:var(--c);color:var(--ci,#fff);display:grid;place-items:center;font:700 9.5pt Fredoka,sans-serif}
.hp-steps li>span{flex:1;padding-top:2px}.hp-steps li>i{flex:none;width:17px;height:17px;border:2px solid #2B2640;border-radius:5px;margin-top:2px}
.hp-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.hp-lines{margin-top:4px}.hp-lines div{border-bottom:1px solid #B9B3C6;height:25px}
.hp-fill{position:absolute;left:.5in;right:.5in;bottom:.62in;border:1.8px dashed #B9B3C6;border-radius:12px;padding:8px 12px}.hp-fill small{font:700 7.6pt Fredoka,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8B849A}
.hp-foot{position:absolute;left:.5in;right:.5in;bottom:.22in;display:flex;justify-content:space-between;font:600 7.4pt Fredoka,sans-serif;color:#9A94A8;letter-spacing:.06em}
.hp-warn{background:#FFF1E6;border-left:5px solid #E2733D;border-radius:8px;padding:7px 11px;margin-top:8px;font-size:9.4pt}
.hp-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:6px}
.hp-ses{border:1.6px solid #2B2640;border-radius:11px;padding:7px 10px;position:relative}.hp-ses small{font:700 7.4pt Fredoka,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--ct,var(--c))}.hp-ses b{display:block;font:700 10pt/1.15 Fredoka,sans-serif;margin:1px 22px 2px 0}.hp-ses span{font-size:8.6pt;color:#5d566b;display:block;line-height:1.3}.hp-ses i{position:absolute;right:8px;top:8px;width:15px;height:15px;border:2px solid #2B2640;border-radius:4px}
.hp-big{background:var(--c);color:var(--ci,#fff);border-radius:16px;padding:14px 18px;margin-top:10px}.hp-big small{font:700 8pt Fredoka,sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.85}.hp-big p{font:600 14pt/1.3 Fredoka,sans-serif;margin:4px 0 0}
.hp-table{width:100%;border-collapse:collapse;margin-top:6px;font-size:9pt}.hp-table th{background:var(--cs);font:700 8.4pt Fredoka,sans-serif;text-align:left;padding:5px 7px;border:1.4px solid #2B2640}.hp-table td{border:1.4px solid #2B2640;height:30px;padding:3px 7px}.hp-tight td{height:auto;padding:4px 7px}
.hp-kc{height:4.85in;border:2.4px solid #2B2640;border-radius:20px;padding:16px 20px;position:relative;margin-bottom:.18in;display:flex;flex-direction:column}
.hp-kc .hp-eb{font-size:9pt}.hp-kc h1{font-size:22pt}.hp-kc p{font:600 14pt/1.35 Fredoka,sans-serif;margin:4px 0 8px}
.hp-kc .hp-draw{flex:1;border:2px dashed #B9B3C6;border-radius:14px;position:relative}.hp-kc .hp-draw small{position:absolute;left:12px;top:8px;font:700 9pt Fredoka,sans-serif;color:#9A94A8}
.hp-stars{position:absolute;right:18px;top:16px;display:flex;gap:5px}.hp-stars i{font-style:normal;font-size:22pt;color:#E3DCEB;line-height:1}
.hp-kc .hp-nmk{position:absolute;right:20px;bottom:14px;font:700 9pt Fredoka,sans-serif;color:#9A94A8}
.hp-img{padding:.3in;display:flex;align-items:center;justify-content:center}.hp-imgf{padding:0}.hp-imgf img{width:100%;height:100%;object-fit:contain}.hp-img img{max-width:100%;max-height:100%;object-fit:contain}
.hp-ans{margin:0 0 7px;break-inside:avoid}.hp-ans small{font:700 7.6pt Fredoka,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--ct,var(--c))}.hp-ans b{display:block;font:700 10pt Fredoka,sans-serif}.hp-cols{columns:2;column-gap:.3in;margin-top:8px}
.hp-br p{margin:0 0 7px}.hp-br ul{margin:3px 0 6px;padding-left:18px}.hp-br li{margin:3px 0}
html.hp-on{overflow:hidden}
@media screen{.hp-pg{zoom:var(--z,1)}}
@media print{@page{size:letter;margin:0}html.hp-on,html.hp-on body{overflow:visible!important;height:auto!important;background:#fff!important}html.hp-on body>*:not(#hsprt){display:none!important}#hsprt{position:static!important;overflow:visible!important;background:#fff!important}.hp-bar{display:none!important}.hp-wrap{padding:0!important;gap:0!important;display:block!important}.hp-pg{zoom:1!important;box-shadow:none!important;page-break-after:always;break-after:page}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
/* library */
.hpl-th{border:2px solid var(--ink,#2B2640);border-radius:18px;background:#fff;margin:0 0 12px;overflow:hidden}
.hpl-th>summary{list-style:none;display:flex;gap:12px;align-items:center;padding:12px 14px;cursor:pointer}.hpl-th>summary::-webkit-details-marker{display:none}
.hpl-th>summary>i{flex:none;width:44px;height:44px;border-radius:12px;background:var(--c);color:#fff;display:grid;place-items:center;font:700 18px Fredoka,sans-serif;font-style:normal}
.hpl-th>summary b{display:block;font:700 16px/1.2 Fredoka,sans-serif}.hpl-th>summary small{display:block;font-size:13px;opacity:.7;margin-top:2px}
.hpl-due{display:inline-block;margin-top:4px;background:#FFF1D6;color:#8A5A00;border-radius:99px;padding:1px 9px;font:700 12px Fredoka,sans-serif}
.hpl-b{padding:0 12px 12px}.hpl-all{display:flex;align-items:center;gap:10px;width:100%;border:0;background:var(--c);color:#fff;border-radius:14px;padding:12px 14px;font:700 15px Fredoka,sans-serif;cursor:pointer;text-align:left;margin-bottom:8px}
.hpl-all span{flex:1}.hpl-all small{font:600 12.5px 'Hanken Grotesk',sans-serif;opacity:.9}
.hpl-row{display:flex;align-items:center;gap:10px;width:100%;border:0;border-top:1px solid #EEE8F2;background:none;padding:10px 2px;text-align:left;cursor:pointer;color:inherit}
.hpl-row>i{flex:none;width:38px;height:38px;border-radius:11px;background:color-mix(in srgb,var(--c) 16%,#fff);color:color-mix(in srgb,var(--c) 55%,#2B2640);display:grid;place-items:center;font-style:normal;font-size:17px}.hpl-row>i .hsi,.hpl-th>summary>i .hsi{width:21px;height:21px;margin:0}.hpl-all .hsi{width:20px;height:20px;margin-right:4px;vertical-align:-4px}
.hpl-row span{flex:1}.hpl-row b{display:block;font:700 14.5px Fredoka,sans-serif}.hpl-row small{display:block;font-size:12.5px;opacity:.65}.hpl-row em{font-style:normal;font:700 12px Fredoka,sans-serif;opacity:.55;white-space:nowrap}
.hpl-tip{font-size:13px;opacity:.75;margin:2px 2px 12px}`;
  function addCss() { if (document.getElementById('hsp-css')) return; const s = document.createElement('style'); s.id = 'hsp-css'; s.textContent = css + (window.HSSheets ? window.HSSheets.CSS : ''); document.head.appendChild(s); }

  // ---------- data helpers ----------
  const themes = () => C.H.list('h.plan').filter(r => /^t\d+$/.test(r.id)).sort((a, b) => a.num - b.num);
  function weeksOf(t) { const out = []; for (let n = 1; n <= C.meta.weeks.length; n++) if (C.W(n).info.theme === t) out.push(n); return out; }
  const kidN = i => (C.KID[i] || {}).n || '';
  function sesDate(t, s) { const wk = weeksOf(t)[s.w - 1]; return wk ? C.dateOf(wk, s.d) : null; }
  const dshort = d => d ? C.fmt(d, { month: 'short', day: 'numeric' }) : '';

  // ---------- page parts ----------
  const foot = (T, extra) => `<div class="hp-foot"><span>heaps Homeschool · Theme ${T.num}: ${esc(T.name)}</span><span>${esc(extra || '')}</span></div>`;
  const nameBox = (who) => `<div class="hp-nm"><div><b>NAME</b><span>${who ? '' : ''}</span></div><div><b>DATE</b><span></span></div></div>`;
  const pg = (T, inner, extra, cls) => `<section class="hp-pg${cls ? ' ' + cls : ''}" style="--c:${C.col(T.num)};--cs:${tint(C.col(T.num))};--ci:${lum(C.col(T.num)) > 165 ? '#1F1C2C' : '#fff'};--ct:${lum(C.col(T.num)) > 165 ? shade(C.col(T.num)) : C.col(T.num)}"><div class="hp-band"></div>${inner}${foot(T, extra)}</section>`;
  function lum(hex) { const v = parseInt(hex.slice(1), 16); return 0.299 * (v >> 16) + 0.587 * (v >> 8 & 255) + 0.114 * (v & 255); }
  function shade(hex) { const v = parseInt(hex.slice(1), 16), f = x => Math.round(x * .55); return `rgb(${f(v >> 16)},${f(v >> 8 & 255)},${f(v & 255)})`; }
  function tint(hex) { const v = parseInt(hex.slice(1), 16), r = v >> 16, g = v >> 8 & 255, b = v & 255, m = x => Math.round(x + (255 - x) * .86); return `rgb(${m(r)},${m(g)},${m(b)})`; }
  const lines = n => `<div class="hp-lines">${'<div></div>'.repeat(n)}</div>`;

  function cover(T) {
    const ses = T.sessions || [], wks = weeksOf(T.num), books = ((T.holds || {}).books || []);
    return pg(T, `<div class="hp-top"><div><div class="hp-eb">Theme ${T.num} · weeks ${wks[0]}–${wks.at(-1)} · ${dshort(C.dateOf(wks[0], C.D0 || 'Mon'))} to ${dshort(C.dateOf(wks.at(-1), C.last ? C.last(wks.at(-1)) : C.DZ || 'Thu'))}</div><h1>${esc(T.name)}</h1><div class="hp-sub">Everything you'll explore, make and show off in this theme.</div></div>${nameBox()}</div>
      ${T.big ? `<div class="hp-big"><small>The big question</small><p>${esc(T.big)}</p></div>` : ''}
      <h2><i>★</i>Your mission, lesson by lesson</h2>
      <div class="hp-grid">${ses.map(s => `<div class="hp-ses"><i></i><small>Week ${s.w} · ${esc(s.d)}${s.lab ? ' · Lab' : ''}</small><b>${esc(s.title)}</b><span>${esc(s.make || '')}</span></div>`).join('')}</div>
      ${T.final ? `<div class="hp-box hp-soft" style="margin-top:10px"><h3>Final project: ${esc(T.final)}</h3>${esc(T.finalText || '')}</div>` : ''}
      ${books.length ? `<div class="hp-box" style="margin-top:8px"><h3>Books for this theme</h3>${books.map(esc).join(' · ')}</div>` : ''}`, 'Theme overview');
  }
  function guide(T, s) {
    const dt = sesDate(T.num, s), subj = String(s.subj || '').split(/,\s*/).filter(Boolean);
    return pg(T, `<div class="hp-top"><div><div class="hp-eb">Theme ${T.num} · Week ${s.w} · ${DN[s.d] || s.d}${dt ? ' · ' + dshort(dt) : ''}</div><h1>${esc(s.title)}</h1>${subj.length ? `<div class="hp-chips">${subj.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}</div>${nameBox()}</div>
      <div class="hp-two" style="margin-top:8px"><div class="hp-box hp-soft" style="margin:0"><h3>${window.HSIco('read')} Read</h3>${esc(s.reading || s.read || 'No new reading today.')}</div><div class="hp-box hp-soft" style="margin:0"><h3>${window.HSIco('toolbox')} Gather</h3>${esc(s.supplies || 'Just your binder and a pencil.')}</div></div>
      ${s.make ? `<div class="hp-box" style="margin-top:8px"><h3>${window.HSIco('target')} Today you'll make</h3>${esc(s.make)}</div>` : ''}
      ${s.safety ? `<div class="hp-warn"><b>Safety first:</b> ${esc(s.safety)}</div>` : ''}
      <h2><i>✓</i>Your steps</h2>
      <ol class="hp-steps">${(s.steps || []).map((x, i) => `<li><b>${i + 1}</b><span>${esc(x)}</span><i></i></li>`).join('')}</ol>
      ${s.map ? `<p style="margin:6px 0 0;font-size:9pt"><b>Map add-on:</b> ${esc(s.map)}</p>` : ''}
      <div class="hp-sketch"><small>Sketch, map or notes</small></div>
      <div class="hp-refl"><small>What I learned today</small>${lines(2)}<small style="display:block;margin-top:8px">One question I still have</small>${lines(1)}</div>`, `Daily guide · ${kidN(0)}`, 'hp-flex');
  }
  function lab(T, s) {
    const dt = sesDate(T.num, s);
    return pg(T, `<div class="hp-top"><div><div class="hp-eb">Lab report · Week ${s.w} · ${DN[s.d] || s.d}${dt ? ' · ' + dshort(dt) : ''}</div><h1>${esc(s.title)}</h1><div class="hp-sub">Scientists write down what they expect before they test, then compare.</div></div>${nameBox()}</div>
      <div class="hp-box"><h3>${window.HSIco('question')} Question: what are we trying to find out?</h3>${lines(2)}</div>
      <div class="hp-box"><h3>${window.HSIco('bulb')} Prediction: I think… because…</h3>${lines(2)}</div>
      <div class="hp-two"><div class="hp-box"><h3>${window.HSIco('toolbox')} Materials</h3><div style="font-size:9pt;color:#5d566b">${esc(s.supplies || '')}</div>${lines(2)}</div><div class="hp-box"><h3>${window.HSIco('flask')} What we did</h3>${lines(3)}</div></div>
      <div class="hp-box"><h3>${window.HSIco('chart')} Results</h3><table class="hp-table"><tr><th>Trial</th><th>What we changed</th><th>What happened</th><th>Notes</th></tr>${'<tr><td></td><td></td><td></td><td></td></tr>'.repeat(5)}</table></div>
      <div class="hp-box"><h3>${window.HSIco('check')} Conclusion: was my prediction right? What did we learn?</h3>${lines(3)}</div>
      ${s.safety ? `<div class="hp-warn"><b>Safety:</b> ${esc(s.safety)}</div>` : ''}`, `Lab report · ${kidN(0)}`);
  }
  function kcardsPages(T) {
    const ks = (T.sessions || []).filter(s => s.k5), out = [];
    for (let i = 0; i < ks.length; i += 2) {
      out.push(pg(T, ks.slice(i, i + 2).map(s => { const dt = sesDate(T.num, s); return `<div class="hp-kc"><div class="hp-stars"><i>★</i><i>★</i><i>★</i></div><div class="hp-eb">${DN[s.d] || s.d}${dt ? ' · ' + dshort(dt) : ''} · ${esc(T.name)}</div><h1>${esc(s.title)}</h1><p>${esc(s.k5)}</p><div class="hp-draw"><small>Draw what you did!</small></div><span class="hp-nmk">${esc(kidN(1))}</span></div>`; }).join(''), `Lesson cards · ${kidN(1)}`));
    }
    return out;
  }
  function finalPg(T) {
    if (!T.final) return '';
    return pg(T, `<div class="hp-top"><div><div class="hp-eb">Theme ${T.num} · Final project</div><h1>${esc(T.final)}</h1><div class="hp-sub">${esc(T.finalText || '')}</div></div>${nameBox()}</div>
      <div class="hp-two"><div class="hp-box"><h3>${window.HSIco('wrench')} Get it ready</h3><ol class="hp-steps">${(T.setup || []).map((x, i) => `<li><b>${i + 1}</b><span>${esc(x)}</span><i></i></li>`).join('')}</ol></div>
      <div class="hp-box"><h3>${window.HSIco('mic')} Show it off</h3><ol class="hp-steps">${(T.present || []).map((x, i) => `<li><b>${i + 1}</b><span>${esc(x)}</span><i></i></li>`).join('')}</ol></div></div>
      <div class="hp-box"><h3>${window.HSIco('notepad')} My plan</h3>${lines(5)}</div>
      <div class="hp-box"><h3>⭐ How did it go?</h3><table class="hp-table"><tr><th>I can…</th><th style="width:1.6in">Not yet · Getting there · Got it</th></tr><tr><td>Explain the big question in my own words</td><td></td></tr><tr><td>Show what I made and how I made it</td><td></td></tr><tr><td>Answer a question from my audience</td><td></td></tr><tr><td>Name one thing I'd do differently</td><td></td></tr></table></div>`, 'Final project');
  }
  function brief(T) {
    const B = C.H.get('h.br', 't' + T.num), wks = weeksOf(T.num), ses = T.sessions || [], sup = T.sup || {};
    if (!B) return [];
    const p1 = pg(T, `<div class="hp-top"><div><div class="hp-eb">Parent brief · Theme ${T.num} · a 20-minute read</div><h1>${esc(T.name)}</h1><div class="hp-sub">Weeks ${wks[0]}–${wks.at(-1)} · ${dshort(C.dateOf(wks[0], C.D0 || 'Mon'))} to ${dshort(C.dateOf(wks.at(-1), C.last ? C.last(wks.at(-1)) : C.DZ || 'Thu'))}</div></div></div>
      ${T.big ? `<div class="hp-big"><small>The big question</small><p>${esc(T.big)}</p></div>` : ''}
      <div class="hp-br" style="margin-top:10px"><h2><i>1</i>The story in a nutshell</h2>${(B.story || []).map(x => `<p>${esc(x)}</p>`).join('')}
      <h2><i>2</i>Five things worth knowing</h2><ul>${(B.know || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h2><i>3</i>Words they'll meet</h2><p>${(B.words || []).map(w => `<b>${esc(w[0])}</b>: ${esc(w[1])}`).join(' · ')}</p>
      <h2><i>4</i>Talk about it at dinner</h2><ul>${(B.talk || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h2><i>5</i>Handle with care</h2>${(B.care || []).map(x => `<p>${esc(x)}</p>`).join('')}</div>`, 'Parent brief 1');
    const p2 = pg(T, `<div class="hp-br"><h2 style="margin-top:4px"><i>6</i>Lesson by lesson</h2><table class="hp-table hp-tight" style="font-size:8.4pt"><tr><th style="width:.9in">When</th><th>Lesson</th><th>Your job</th></tr>${ses.map(s => `<tr><td>Wk ${s.w} ${esc(s.d)}</td><td><b>${esc(s.title)}</b>${s.lab ? ' · lab' : ''}</td><td>${esc(s.supplies ? 'Set out: ' + s.supplies : 'Nothing to prep')}</td></tr>`).join('')}</table>
      <h2><i>7</i>Go further</h2><ul>${(B.more || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${(sup.buy || []).length ? `<div class="hp-box hp-soft"><h3>Shopping list${sup.when ? ' · buy by ' + dshort(C.parse(sup.when)) : ''}</h3>${sup.buy.map(esc).join(' · ')}</div>` : ''}
      ${T.trip && T.trip[0] ? `<div class="hp-box"><h3>Field trip: ${esc(T.trip[0])}</h3>${esc(T.trip.slice(1).filter(Boolean).join(' · '))}</div>` : ''}</div>`, 'Parent brief 2');
    return [p1, p2];
  }
  function keysPages(T) {
    const out = [], wks = weeksOf(T.num), ses = T.sessions || [];
    const ans = ses.filter(s => s.ans).map(s => `<div class="hp-ans"><small>Week ${s.w} · ${DN[s.d] || s.d}</small><b>${esc(s.title)}</b>${esc(s.ans)}</div>`).join('');
    let more = '';
    wks.forEach(n => { const R = C.H.get('h.pp', 'w' + n) || {}; (R.guides || []).forEach(g => { more += `<div class="hp-ans"><small>Week ${n} · ${esc(g.day)}${g.tag ? ' · ' + esc(g.tag) : ''}</small><b>${esc(g.title)}</b>${esc(g.a)}</div>`; }); });
    if (ans || more) out.push(pg(T, `<div class="hp-top"><div><div class="hp-eb">Answer key · Theme ${T.num}</div><h1>Daily guide answers</h1><div class="hp-sub">For grown-ups. Answers can be worded differently and still be right.</div></div></div><div class="hp-cols">${ans}${more}</div>`, 'Answer key'));
    wks.forEach(n => { const R = C.H.get('h.pp', 'w' + n) || {}, w = WS('w' + n); Object.entries(R.pages || {}).forEach(([k, id]) => { out.push(`<section class="hp-pg hp-img"><img data-hpph="${esc(id)}" alt="${esc(k)} key, week ${n}"></section>`); }); ['mathkey', 'elakey', 'spellkey', 'kcard'].filter(k => !(k === 'kcard' && (R.pages || {}).kcard)).forEach(k => (w[k] || []).forEach(id => out.push(imgPg(id, k + ' week ' + n)))); });
    return out;
  }
  const WS = k => C.H.get('h.ws', k) || {};
  const imgPg = (id, alt) => `<section class="hp-pg hp-img hp-imgf"><img data-hpph="${esc(id)}" alt="${esc(alt || '')}"></section>`;
  const wsPages = (T, sub) => weeksOf(T.num).flatMap(n => (WS('w' + n)[sub] || []).map(id => imgPg(id, sub + ' week ' + n)));
  const addonPages = T => (WS('t' + T.num).sets || []).flatMap(x => x.ids.map(id => imgPg(id, x.t)));
  function packs(T) {
    const ses = T.sessions || [];
    const hasWS = sub => weeksOf(T.num).some(n => (WS('w' + n)[sub] || []).length);
    const weekly = () => weeksOf(T.num).flatMap(n => { const w = WS('w' + n); return ['concept', 'math', 'mixed', 'ela', 'spell'].flatMap(k => (w[k] || []).map(id => imgPg(id, k + ' week ' + n))); });
    const P = {
      binder: { ic: window.HSIco('books'), t: 'Whole theme binder', d: 'Overview, daily guides, labs, add-ons, final project, then each week\u2019s math concept sheet, math review, ELA, spelling and kindergarten pages', pages: () => [cover(T)].concat(ses.flatMap(s => [guide(T, s)].concat(s.lab ? [lab(T, s)] : [])), addonPages(T), [finalPg(T)], weekly(), wsPages(T, 'k'), kcardsPages(T)).filter(Boolean) },
      concept: { ic: window.HSIco('ruler'), t: 'Math concept sheets', d: 'Big idea, tools and practice, one concept a week' + (hasWS('mixed') ? ', plus the unit review' : ''), pages: () => weeksOf(T.num).flatMap(n => ['concept', 'mixed'].flatMap(k => (WS('w' + n)[k] || []).map(id => imgPg(id, k + ' week ' + n)))), hide: !hasWS('concept') },
      math: { ic: window.HSIco('divide'), t: 'Math review sheets', d: 'Wednesday and Thursday review, every week', pages: () => wsPages(T, 'math'), hide: !hasWS('math') },
      ela: { ic: window.HSIco('pencil'), t: 'ELA', d: 'Big idea, practice and daily Fix-Its', pages: () => wsPages(T, 'ela'), hide: !hasWS('ela') },
      spell: { ic: window.HSIco('abc'), t: 'Spelling', d: 'Word list, pretest, game day and test day', pages: () => wsPages(T, 'spell'), hide: !hasWS('spell') },
      kweek: { ic: window.HSIco('bear'), t: `Kindergarten pages · ${kidN(1)}`, d: 'Read It, Write It, Math Fun and Life Skills', pages: () => wsPages(T, 'k'), hide: !hasWS('k') },
      nmath: { ic: window.HSIco('sparkle'), t: 'Math review · new template', d: 'Generated from the plan: 8 problems, spiral review, answer key', pages: () => window.HSSheets ? weeksOf(T.num).flatMap(n => window.HSSheets.mathPages({ pg: (h, x) => pg(T, h, x) }, n, C.meta.id || 'heaps')) : [] },
      nspell: { ic: window.HSIco('sparkle'), t: 'Spelling · new template', d: 'Generated from each week\u2019s word list, with a word search', pages: () => window.HSSheets ? weeksOf(T.num).flatMap(n => window.HSSheets.spellPages({ pg: (h, x) => pg(T, h, x), themeName: T.name }, n, C.W(n).info || {}, C.meta.id || 'heaps')) : [] },
      addons: { ic: window.HSIco('map'), t: 'Maps, labs and add-ons', d: (WS('t' + T.num).sets || []).map(x => x.t).join(' · '), pages: () => addonPages(T), hide: !(WS('t' + T.num).sets || []).length },
      guides: { ic: window.HSIco('guide'), t: `Daily guides · ${kidN(0)}`, d: `${ses.length} lessons, one page each`, pages: () => ses.map(s => guide(T, s)) },
      labs: { ic: window.HSIco('flask'), t: 'Lab reports', d: `${ses.filter(s => s.lab).length} labs`, pages: () => ses.filter(s => s.lab).map(s => lab(T, s)), hide: !ses.some(s => s.lab) },
      kcards: { ic: window.HSIco('star'), t: `Lesson cards · ${kidN(1)}`, d: `${ses.filter(s => s.k5).length} cards, two to a page`, pages: () => kcardsPages(T), hide: !ses.some(s => s.k5) },
      final: { ic: window.HSIco('trophy'), t: 'Final project', d: T.final || '', pages: () => [finalPg(T)], hide: !T.final },
      brief: { ic: window.HSIco('cup'), t: 'Parent brief', d: 'Background, talking points and the shopping list', pages: () => brief(T), hide: !C.H.get('h.br', 't' + T.num) },
      keys: { ic: window.HSIco('key'), t: 'Answer keys', d: 'Daily guide answers, math, ELA and spelling keys, kindergarten lesson cards', pages: () => keysPages(T) }
    };
    // a theme can retire sets that no longer match its plan (T.hide), and show finished week pages instead
    const ws = weeksOf(T.num).filter(n => (C.W(n).pages || []).length);
    if (T.hide) Object.keys(P).forEach(k => { if (T.hide.includes(k)) P[k].hide = true; });
    P._weeks = ws;
    return P;
  }
  const weekPages = n => (C.W(n).pages || []).map(p => imgPg(p.id, p.t));
  const count = P => { try { return P.pages().length; } catch (e) { return 0; } };

  // ---------- preview + print ----------
  function open(T, which) { const P = packs(T)[which]; if (!P) return; openPages(`Theme ${T.num} · ${P.t}`, P.pages()); }
  function openPages(title, pages) {
    addCss();
    let o = document.getElementById('hsprt'); if (!o) { o = document.createElement('div'); o.id = 'hsprt'; document.body.appendChild(o); }
    o.innerHTML = `<div class="hp-bar"><b>${esc(title)} · ${pages.length} page${pages.length === 1 ? '' : 's'}</b><button class="go" data-hpgo="1">Print</button><button data-hpx="1">Close</button></div><div class="hp-wrap">${pages.join('')}</div>`;
    o.hidden = false; document.documentElement.classList.add('hp-on'); o.scrollTop = 0;
    const z = Math.min(1, (window.innerWidth - 24) / 816); o.style.setProperty('--z', z); o.querySelectorAll('.hp-pg').forEach(p => p.style.setProperty('--z', z));
    const load = img => { if (img.dataset.ld) return img._p; img.dataset.ld = 1; img._p = C.H.getPhoto(img.dataset.hpph).then(u => { if (u) { img.src = u; return new Promise(r => { if (img.complete) r(); else { img.onload = img.onerror = r; } }); } }); return img._p; };
    window.__hpLoadAll = () => Promise.all([...o.querySelectorAll('[data-hpph]')].map(load));
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } }), { root: o, rootMargin: '1500px' }) : null;
    o.querySelectorAll('[data-hpph]').forEach(img => io ? io.observe(img) : load(img));
  }
  function close() { const o = document.getElementById('hsprt'); if (o) o.hidden = true; document.documentElement.classList.remove('hp-on'); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-hpgo],[data-hpx],[data-hpo],[data-hpall],[data-hpw]'); if (!b) return; e.stopImmediatePropagation();
    if (b.dataset.hpx) return close();
    if (b.dataset.hpw) return openPages(`Week ${b.dataset.hpw} pages`, weekPages(+b.dataset.hpw));
    if (b.dataset.hpgo) { const n = document.querySelectorAll('#hsprt [data-hpph]').length; if (n) b.textContent = 'Getting pages ready…'; (window.__hpLoadAll ? window.__hpLoadAll() : Promise.resolve()).then(() => { b.textContent = 'Print'; window.print(); }); return; }
    if (b.dataset.hpall != null) { const x = (window.__hpAll || [])[+b.dataset.hpall]; if (x) openPages(x.t, x.ids.map(id => imgPg(id, x.t))); return; }
    if (b.dataset.hpo) { const [t, w] = b.dataset.hpo.split('|'); const T = themes().find(x => String(x.num) === t); if (T) open(T, w); }
  }, true);

  // ---------- library view ----------
  function view(ctx) {
    C = ctx; addCss();
    const curT = C.W(C.cur.n).info.theme;
    let h = `<div class="day"><div><h2>Printables</h2><small>Every page for the year, ready to print</small></div><div class="fnav"><button data-ftab="more">‹ Back</button></div></div>
      <p class="hpl-tip">Open any set to see it first, then tap Print. Print the whole binder a few days before each theme starts.</p>`;
    const A = WS('all'); if ((A.sets || []).length || (A.ela_every || []).length) {
      const sets = (A.ela_every || []).length ? [{ t: 'Proofreading marks and editing checklist', ids: A.ela_every }].concat(A.sets || []) : (A.sets || []);
      h += `<details class="hpl-th" style="--c:#2B2640"><summary><i>${window.HSIco('star')}</i><span><b>All year</b><small>Field trips, maps, guides and reference pages</small></span></summary><div class="hpl-b">${sets.map((x, i) => `<button class="hpl-row" data-hpall="${i}"><i>${window.HSIco('page')}</i><span><b>${esc(x.t)}</b></span><em>${x.ids.length} pg ›</em></button>`).join('')}</div></details>`;
      window.__hpAll = sets;
    }
    themes().forEach(T => {
      const P = packs(T), wks = weeksOf(T.num), due = T.printDate ? C.parse(T.printDate) : null;
      h += `<details class="hpl-th" style="--c:${C.col(T.num)}"${T.num === curT || T.num === curT + 1 ? ' open' : ''}><summary><i>${T.num}</i><span><b>${esc(T.name)}</b><small>Weeks ${wks[0]}–${wks.at(-1)} · ${dshort(C.dateOf(wks[0], C.D0 || 'Mon'))} to ${dshort(C.dateOf(wks.at(-1), C.last ? C.last(wks.at(-1)) : C.DZ || 'Thu'))}</small>${due && T.num >= curT ? `<span class="hpl-due">Print by ${dshort(due)}</span>` : ''}</span></summary><div class="hpl-b">
        ${P._weeks.map(n => `<button class="hpl-all" data-hpw="${n}"><span>${window.HSIco('page')} Week ${n} pages<br><small>Everything for the week, in order</small></span><small>${C.W(n).pages.length} pages ›</small></button>`).join('')}${P.binder.hide ? (P._weeks.length < wks.length ? `<p class="hpl-tip" style="margin:8px 4px">New pages for ${P._weeks.length ? 'the other weeks' : 'this theme'} are on the way.</p>` : '') : ''}
        ${P.binder.hide ? '' : `<button class="hpl-all" data-hpo="${T.num}|binder"><span>${P.binder.ic} ${P.binder.t}<br><small>${P.binder.d}</small></span><small>${count(P.binder)} pages ›</small></button>`}
        ${['guides', 'labs', 'addons', 'concept', 'math', 'ela', 'spell', 'kweek', 'kcards', 'final', 'brief', 'keys', 'nmath', 'nspell'].filter(k => !P[k].hide).map(k => `<button class="hpl-row" data-hpo="${T.num}|${k}"><i>${P[k].ic}</i><span><b>${esc(P[k].t)}</b><small>${esc(P[k].d)}</small></span><em>${count(P[k])} pg ›</em></button>`).join('')}
      </div></details>`;
    });
    return h;
  }
  window.HSPrint = { view, week: (ctx, n) => { C = ctx; openPages(`Week ${n} pages`, weekPages(n)); }, open: (ctx, t, w) => { C = ctx; const T = themes().find(x => x.num === t); if (T) open(T, w); } };
})();
