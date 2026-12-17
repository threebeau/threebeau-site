/* heaps Homeschool sheet templates: weekly spelling and math review pages generated from a family's plan.
   Same inputs for every family (word lists, week number, skill list), so every customer gets fresh, matching sheets and keys. */
(function () {
  try { const st = document.createElement('style'); st.textContent = '.hsi{width:1.15em;height:1.15em;vertical-align:-.2em;margin-right:3px;flex:none}'; document.head.appendChild(st); } catch (e) { }
  window.HSIco = (function () { const P = {"books": "<path d=\"M4 4h4v16H4zM9 7h4v13H9z\"/><path d=\"M14.5 6.4l3-.8 3.3 12.6-3 .8z\"/>", "ruler": "<path d=\"M4 20V4l16 16z\"/><path d=\"M8 16v-3.5l3.5 3.5z\"/>", "divide": "<path d=\"M5 12h14\"/><circle cx=\"12\" cy=\"6.5\" r=\"1.2\"/><circle cx=\"12\" cy=\"17.5\" r=\"1.2\"/>", "pencil": "<path d=\"M4 20l1-4L16 5l3 3L8 19z\"/><path d=\"M14 7l3 3\"/>", "abc": "<path d=\"M2.5 19L7 5l4.5 14M4.2 14h5.6\"/><path d=\"M15 5v14\"/><circle cx=\"18.2\" cy=\"15.6\" r=\"3.2\"/>", "bear": "<circle cx=\"12\" cy=\"13\" r=\"6.5\"/><circle cx=\"6.5\" cy=\"6.5\" r=\"2.4\"/><circle cx=\"17.5\" cy=\"6.5\" r=\"2.4\"/><circle cx=\"9.6\" cy=\"11.8\" r=\".5\"/><circle cx=\"14.4\" cy=\"11.8\" r=\".5\"/><ellipse cx=\"12\" cy=\"15.2\" rx=\"1.6\" ry=\"1.1\"/>", "sparkle": "<path d=\"M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8z\"/><path d=\"M19 15v5M16.5 17.5h5\"/>", "map": "<path d=\"M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z\"/><path d=\"M9 4v14M15 6v14\"/>", "guide": "<path d=\"M6 3h9l4 4v14H6z\"/><path d=\"M14 3v5h5M9 12h7M9 16h7\"/>", "flask": "<path d=\"M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3\"/><path d=\"M7.5 15h9\"/>", "star": "<path d=\"M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z\"/>", "trophy": "<path d=\"M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7\"/>", "cup": "<path d=\"M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z\"/><path d=\"M16 11h1.5a2.5 2.5 0 0 1 0 5H16M9 3c-.8 1 .8 2 0 3M12.5 3c-.8 1 .8 2 0 3\"/>", "key": "<circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"M11 12l8-8M16 7l2.5 2.5M14 9l2 2\"/>", "page": "<path d=\"M6 3h9l4 4v14H6z\"/><path d=\"M14 3v5h5\"/>", "read": "<path d=\"M3 5.5C5.5 4.5 9 4.5 12 6.5c3-2 6.5-2 9-1V19c-2.5-1-6-1-9 1-3-2-6.5-2-9-1z\"/><path d=\"M12 6.5V20\"/>", "toolbox": "<path d=\"M3 9h18v10H3zM8 9V6h8v3M3 13h18M10 13v2h4v-2\"/>", "target": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1.5\"/>", "question": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7\"/><circle cx=\"12\" cy=\"17\" r=\".4\"/>", "bulb": "<path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1v1h6v-1c0-.4.2-.8.5-1.1A6 6 0 0 0 12 3z\"/>", "chart": "<path d=\"M4 4v16h16\"/><path d=\"M8 16v-4M12 16V8M16 16v-6\"/>", "check": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12.5l2.7 2.7L16 10\"/>", "wrench": "<path d=\"M15 4a4.5 4.5 0 0 0-4.3 5.8L4 16.5 7.5 20l6.7-6.7A4.5 4.5 0 0 0 20 9l-2.8 2.8-3-3L17 6A4.5 4.5 0 0 0 15 4z\"/>", "mic": "<rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6\"/>", "notepad": "<path d=\"M6 4h12v17H6z\"/><path d=\"M9 2.5v3M15 2.5v3M9 10h6M9 14h6M9 18h3\"/>", "vase": "<path d=\"M9 3h6M10 3v3c-3 1.5-4.5 4-4.5 7 0 4 2.5 8 6.5 8s6.5-4 6.5-8c0-3-1.5-5.5-4.5-7V3\"/>", "camera": "<path d=\"M4 8h3.5L9 5.5h6L16.5 8H20v11H4z\"/><circle cx=\"12\" cy=\"13.5\" r=\"3.5\"/>"}; return (k, c) => `<svg class="${c || 'hsi'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] || P.star}</svg>`; })();
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // seeded random so a week's sheet is the same every time it's printed
  function rng(seed) { let a = 0; for (const ch of String(seed)) a = (a * 31 + ch.charCodeAt(0)) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const pick = (R, a) => a[Math.floor(R() * a.length)];
  const ri = (R, lo, hi) => lo + Math.floor(R() * (hi - lo + 1));
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const fr = (n, d) => { const g = gcd(n, d); n /= g; d /= g; if (d === 1) return String(n); if (n > d) { const w = Math.floor(n / d); return `${w} ${n - w * d}/${d}`; } return `${n}/${d}`; };
  const fmtN = x => Number(x.toFixed(4)).toLocaleString('en-US', { maximumFractionDigits: 4 });
  const money = x => '$' + x.toFixed(2);

  const CSS = `.sh-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.sh-p{border:1.8px solid #2B2640;border-radius:12px;padding:8px 11px 6px;position:relative;min-height:1.55in;display:flex;flex-direction:column}
.sh-p .sh-n{font:700 12pt Fredoka,sans-serif;color:var(--ct,var(--c))}.sh-p .sh-tag{position:absolute;right:9px;top:8px;font:700 7.2pt Fredoka,sans-serif;letter-spacing:.12em;text-transform:uppercase;background:var(--cs);border-radius:99px;padding:2px 8px}
.sh-p .sh-q{font-size:10.6pt;margin:3px 0 0}.sh-p .sh-big{font:600 15pt Fredoka,sans-serif;margin:4px 0}.sh-p .sh-a{margin-top:auto;display:flex;gap:6px;align-items:flex-end;font:700 8pt Fredoka,sans-serif;color:#8B849A}.sh-p .sh-a span{flex:1;border-bottom:1.4px solid #B9B3C6;height:16px}
.sh-p.wide{grid-column:span 2;min-height:1.75in}.sh-facts{display:grid;grid-template-columns:1fr 1fr;gap:4px 14px;font:600 12pt Fredoka,sans-serif;margin-top:4px}
.sh-score{display:flex;gap:8px;margin-top:6px}.sh-score div{flex:1;background:var(--cs);border-radius:10px;padding:5px 10px;font:700 8pt Fredoka,sans-serif;letter-spacing:.1em;text-transform:uppercase}.sh-score b{display:block;font:700 13pt Fredoka,sans-serif;letter-spacing:0;text-transform:none}
.sh-key li{margin:4px 0}.sh-words{display:grid;grid-template-columns:1fr 1fr;gap:6px 16px;margin-top:6px}.sh-words div{display:flex;gap:10px;align-items:baseline;font:600 14pt Fredoka,sans-serif;border-bottom:1.4px solid #E3DCEB;padding:4px 0}.sh-words i{font-style:normal;font:700 9pt Fredoka,sans-serif;color:#9A94A8;width:18px}
.sh-ws{border-collapse:collapse;margin:6px auto 0}.sh-ws td{width:.33in;height:.33in;text-align:center;font:600 13pt Fredoka,sans-serif;border:1px solid #E3DCEB}
.sh-wl{display:grid;grid-template-columns:1fr 1fr;gap:4px 14px;margin-top:6px;font:600 11pt Fredoka,sans-serif}.sh-wl span:before{content:'';display:inline-block;width:12px;height:12px;border:1.6px solid #2B2640;border-radius:3px;margin-right:8px;vertical-align:-1px}
.sh-scr{display:grid;grid-template-columns:1fr 1fr;gap:6px 16px;margin-top:6px}.sh-scr div{display:flex;gap:10px;align-items:flex-end}.sh-scr b{font:700 12pt Fredoka,sans-serif;letter-spacing:.14em;min-width:1.5in}.sh-scr span{flex:1;border-bottom:1.4px solid #B9B3C6;height:18px}
.sh-tl{display:grid;grid-template-columns:1fr 1fr;gap:2px 22px;margin-top:6px}.sh-tl div{display:flex;gap:10px;align-items:flex-end;height:.42in;border-bottom:1.4px solid #B9B3C6}.sh-tl i{font-style:normal;font:700 10pt Fredoka,sans-serif;color:#9A94A8}
.sh-tri{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;border:1.6px solid #2B2640;border-radius:10px;overflow:hidden;margin-top:6px}.sh-tri div{border-bottom:1px solid #E3DCEB;border-right:1px solid #E3DCEB;height:.36in;padding:5px 8px;font:600 10.5pt Fredoka,sans-serif}.sh-tri .h{background:var(--cs);font:700 8pt Fredoka,sans-serif;letter-spacing:.1em;text-transform:uppercase;height:auto}`;

  // ---------------- MATH REVIEW ----------------
  const CONCEPTS = ['Ratios', 'Unit Rates', 'Percents', 'Converting Units', 'Dividing Fractions', 'Decimals', 'Long Division', 'GCF and LCM', 'Negative Numbers', 'Absolute Value', 'Coordinate Plane', 'Exponents', 'Order of Operations', 'Expressions', 'Equivalent Expressions', 'One-Step Equations', 'Inequalities', 'Dependent and Independent Variables', 'Area', 'Volume', 'Surface Area', 'Polygons on the Coordinate Plane', 'Statistical Questions', 'Measures of Center', 'Measures of Spread', 'Data Displays'];
  const NAMES = ['Ava', 'Leo', 'Maya', 'Sam', 'Nora', 'Eli', 'Ruby', 'Max', 'Iris', 'Jude', 'Lila', 'Owen'];
  function mental(R, n) { const t = ri(R, 0, 5); if (t === 0) { const k = ri(R, 6, 14 + n); return [`25 × ${4 * k / 2 | 0 || 8}`, null]; } return null; }
  const P = {
    mental(R, n) {
      const ty = ri(R, 0, 5);
      if (ty === 0) { const b = pick(R, [12, 16, 24, 28, 32, 36, 44]); return { q: `25 × ${b}`, hint: 'Think: 25 × 4 = 100', a: 25 * b }; }
      if (ty === 1) { const d = pick(R, [20, 30, 40, 50, 60]), k = ri(R, 3, 12 + Math.floor(n / 4)); return { q: `${(d * k).toLocaleString()} ÷ ${d}`, hint: 'Cancel the zeros first', a: k }; }
      if (ty === 2) { const x = ri(R, 23, 88); return { q: `99 + ${x}`, hint: 'Add 100, then take 1 away', a: 99 + x }; }
      if (ty === 3) { const x = 2 * ri(R, 21, 95); return { q: `50% of ${x}`, hint: '50% means half', a: x / 2 }; }
      if (ty === 4) { const x = 2 * ri(R, 12, 48); return { q: `0.5 × ${x}`, hint: '× 0.5 is the same as half', a: x / 2 }; }
      const a = ri(R, 12, 19), b = pick(R, [5, 11]); return { q: `${a} × ${b}`, hint: b === 5 ? '× 10, then half' : '× 10, then add one more', a: a * b };
    },
    facts(R) { const out = []; for (let i = 0; i < 4; i++) { const a = ri(R, 3, 12), b = ri(R, 3, 12); out.push(R() < .5 ? [`${a} × ${b} =`, a * b] : [`${a * b} ÷ ${a} =`, b]); } return { facts: out };
    },
    fractions(R, n) {
      const ty = ri(R, 0, n < 8 ? 1 : 3), D = [2, 3, 4, 5, 6, 8, 10, 12];
      if (ty === 0) { const d = pick(R, [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24]), k = pick(R, [2, 3, 4].filter(x => d % x === 0) || [2]), m = ri(R, 1, d / k - 1); return { q: 'Write in simplest form.', big: `${m * k}/${d}`, a: fr(m * k, d) }; }
      if (ty === 1) { const a = pick(R, D), b = pick(R, D.filter(x => x !== a)), x = ri(R, 1, a - 1), y = ri(R, 1, b - 1); return { q: 'Add. Simplify your answer.', big: `${x}/${a} + ${y}/${b}`, a: fr(x * b + y * a, a * b) }; }
      if (ty === 2) { const a = pick(R, D), b = pick(R, D), x = ri(R, 1, a - 1), y = ri(R, 1, b - 1); return { q: 'Multiply. Simplify your answer.', big: `${x}/${a} × ${y}/${b}`, a: fr(x * y, a * b) }; }
      const d = pick(R, [4, 6, 8]), w1 = ri(R, 2, 5), w2 = ri(R, 1, w1 - 1), x = ri(R, 1, d - 1), y = ri(R, 1, d - 1); return { q: 'Subtract. Simplify your answer.', big: `${w1} ${x}/${d} − ${w2} ${y}/${d}`, a: fr((w1 * d + x) - (w2 * d + y), d) };
    },
    decimals(R, n) {
      const ty = ri(R, 0, 3);
      if (ty === 0) { const x = ri(R, 1000, 99999) / 1000; return { q: 'Round to the nearest tenth.', big: x.toFixed(3), a: (Math.round(x * 10) / 10).toFixed(1) }; }
      if (ty === 1) { const a = ri(R, 100, 999) / 100, b = ri(R, 10, 99) / 10; return { q: 'Add.', big: `${a.toFixed(2)} + ${b.toFixed(1)}`, a: fmtN(a + b) }; }
      if (ty === 2) { const a = ri(R, 101, 999) / 100, p = pick(R, [10, 100, 1000]); return { q: 'Multiply in your head.', big: `${a.toFixed(2)} × ${p.toLocaleString()}`, a: fmtN(a * p) }; }
      const x = ri(R, 1000, 9999) / 10, d = pick(R, ['ones', 'tenths', 'tens', 'hundreds']); const s = x.toFixed(1), v = { ones: s.split('.')[0].slice(-1), tens: s.split('.')[0].slice(-2, -1), hundreds: s.split('.')[0].slice(-3, -2), tenths: s.split('.')[1] }[d];
      return { q: `Which digit is in the ${d} place?`, big: s, a: v };
    },
    rotate(R, n) {
      const ty = n % 6;
      if (ty === 0) { const m = ri(R, 2, 9), s = ri(R, 5, 55); return { tag: 'Measurement', q: 'Fill in the blank.', big: `${m} min ${s} sec = ___ sec`, a: m * 60 + s }; }
      if (ty === 1) { const l = ri(R, 6, 18), w = ri(R, 3, 12); return { tag: 'Area', q: `A rectangle is ${l} ft long and ${w} ft wide. Find its perimeter and area.`, a: `P = ${2 * (l + w)} ft, A = ${l * w} sq ft` }; }
      if (ty === 2) { const h = ri(R, 8, 11), m = pick(R, [5, 10, 15, 20, 25, 35, 40, 45]), add = ri(R, 35, 140); const t = h * 60 + m + add, H = Math.floor(t / 60), M = t % 60; return { tag: 'Time', q: `Practice starts at ${h}:${String(m).padStart(2, '0')} a.m. and lasts ${add} minutes. When does it end?`, a: `${H > 12 ? H - 12 : H}:${String(M).padStart(2, '0')} ${H >= 12 ? 'p.m.' : 'a.m.'}` }; }
      if (ty === 3) { const p = ri(R, 315, 1875) / 100, pay = p < 10 ? 10 : 20; return { tag: 'Money', q: `You pay ${money(pay)} for something that costs ${money(p)}. What is your change?`, a: money(pay - p) }; }
      if (ty === 4) { const x = pick(R, [24, 36, 42, 48, 54, 60, 72, 84, 90]); const f = []; for (let i = 1; i <= x; i++) if (x % i === 0) f.push(i); return { tag: 'Factors', q: `List all the factors of ${x}.`, a: f.join(', ') }; }
      const a = ri(R, 2, 9) / 10, b = ri(R, 1, 7) / 8, c = ri(R, 2, 9) / 10 + .05; const arr = [[a.toFixed(1), a], [fr(Math.round(b * 8), 8), b], [c.toFixed(2), c]]; return { tag: 'Ordering', q: 'Order from least to greatest.', big: arr.map(x => x[0]).join(',  '), a: arr.slice().sort((x, y) => x[1] - y[1]).map(x => x[0]).join(' < ') };
    },
    spiral(R, n, day) {
      if (n <= 1) { if (day === 'Wed') { const a = ri(R, 23, 89), b = ri(R, 21, 68); return { tag: 'Readiness', sub: 'Multi-digit multiplication', q: 'Multiply. Show your work.', big: `${a} × ${b}`, a: a * b }; } const d = ri(R, 3, 9), q = ri(R, 41, 289); return { tag: 'Readiness', sub: 'Dividing by one digit', q: 'Divide. Show your work.', big: `${d * q} ÷ ${d}`, a: q }; }
      // Wed looks back 1–3 sheets, Thu reaches further back
      const back = day === 'Wed' ? Math.max(1, n - ri(R, 1, Math.min(3, n - 1))) : Math.max(1, ri(R, 1, Math.max(1, n - 3)));
      const c = back, nm = CONCEPTS[c - 1], G = SP[c - 1](R);
      return Object.assign({ tag: 'Spiral', sub: `From sheet ${c}: ${nm}` }, G);
    },
    word(R, n, i) {
      const N = pick(R, NAMES), ty = ri(R, 0, 5);
      if (ty === 0) { const b = ri(R, 3, 6), c = ri(R, 2, 4) * 6, e = ri(R, 2, 5); return { q: `${N} bakes ${b} batches of ${c} cookies and gives away ${e} dozen. How many cookies are left?`, a: b * c - e * 12, ms: 1 }; }
      if (ty === 1) { const mi = ri(R, 3, 8) + .5, d = ri(R, 3, 5); return { q: `A trail is ${mi} miles long. ${N} hikes it there and back ${d} times this month. How many miles is that?`, a: fmtN(mi * 2 * d), ms: 1 }; }
      if (ty === 2) { const p = ri(R, 4, 12), k = ri(R, 3, 6), m = ri(R, 4, 9) * 10; return { q: `${N} has ${money(m)}. Craft kits cost ${money(p)} each. ${N} buys ${k} kits. How much money is left?`, a: money(m - p * k), ms: 1 }; }
      if (ty === 3) { const mins = ri(R, 15, 35), days = ri(R, 4, 6), w = ri(R, 2, 4); return { q: `${N} practices piano ${mins} minutes a day, ${days} days a week. How many hours is that in ${w} weeks?`, a: fmtN(mins * days * w / 60) + ' hours', ms: 1 }; }
      if (ty === 4) { const dog = ri(R, 18, 30), c = ri(R, 2, 3), bag = c * dog * 7; return { q: `A dog eats ${c} cups of food a day. A bag holds ${bag} cups. How many weeks does one bag last?`, a: dog ? (bag / c / 7) + ' weeks' : '', ms: 1 }; }
      const t = ri(R, 4, 8), tent = ri(R, 2, 4), s = ri(R, 2, 3); return { q: `${t * tent} campers share tents that sleep ${tent} each. Each tent needs ${s} stakes per corner, 4 corners. How many stakes?`, a: t * s * 4, ms: 1 };
    }
  };
  // spiral generators, one per concept sheet
  const SP = [
    R => { const a = ri(R, 2, 5), b = ri(R, 3, 7), k = ri(R, 3, 6); return { q: `The ratio of red to blue beads is ${a}:${b}. There are ${a * k} red beads. How many blue?`, a: b * k }; },
    R => { const m = ri(R, 3, 8), h = ri(R, 2, 5); return { q: `A car goes ${m * h * 10} miles in ${h} hours. What is its speed in miles per hour?`, a: m * 10 + ' mph' }; },
    R => { const p = pick(R, [10, 20, 25, 30, 40, 75]), x = pick(R, [40, 60, 80, 120, 160, 200]); return { q: `What is ${p}% of ${x}?`, a: fmtN(p * x / 100) }; },
    R => { const f = ri(R, 3, 9); return { q: `${f} feet = ___ inches`, a: f * 12 }; },
    R => { const a = ri(R, 1, 4), b = pick(R, [5, 6, 8]), c = ri(R, 1, 3), d = pick(R, [2, 3, 4]); return { q: 'Divide. Simplify.', big: `${a}/${b} ÷ ${c}/${d}`, a: fr(a * d, b * c) }; },
    R => { const a = ri(R, 12, 98) / 10, b = ri(R, 2, 9); return { q: 'Multiply.', big: `${a.toFixed(1)} × ${b}`, a: fmtN(a * b) }; },
    R => { const d = ri(R, 12, 28), q = ri(R, 21, 89); return { q: 'Divide. Show your work.', big: `${(d * q).toLocaleString()} ÷ ${d}`, a: q }; },
    R => { const a = pick(R, [12, 18, 24, 30]), b = pick(R, [16, 20, 36, 42]); const l = a * b / gcd(a, b); return { q: `Find the GCF and LCM of ${a} and ${b}.`, a: `GCF ${gcd(a, b)}, LCM ${l}` }; },
    R => { const a = ri(R, 2, 9), b = ri(R, 3, 12); return { q: `The temperature is −${a}°F, then rises ${b}°F. What is it now?`, a: (b - a) + '°F' }; },
    R => { const a = ri(R, 3, 15); return { q: `Find |−${a}| + |${a - 1}|.`, a: 2 * a - 1 }; },
    R => { const x = ri(R, 1, 6), y = ri(R, 1, 6), sx = pick(R, [1, -1]), sy = pick(R, [1, -1]); const Q = sx > 0 ? (sy > 0 ? 'I' : 'IV') : (sy > 0 ? 'II' : 'III'); return { q: `In which quadrant is (${sx * x}, ${sy * y})?`, a: 'Quadrant ' + Q }; },
    R => { const b = ri(R, 2, 5), e = ri(R, 2, 4); return { q: 'Evaluate.', big: `${b}^${e}`.replace('^2', '²').replace('^3', '³').replace('^4', '⁴'), a: b ** e }; },
    R => { const a = ri(R, 2, 6), b = ri(R, 2, 5), c = ri(R, 2, 9); return { q: 'Evaluate.', big: `${c} + ${a} × (${b} + 1)`, a: c + a * (b + 1) }; },
    R => { const x = ri(R, 2, 9), a = ri(R, 2, 6), b = ri(R, 1, 9); return { q: `Evaluate ${a}x + ${b} when x = ${x}.`, a: a * x + b }; },
    R => { const a = ri(R, 2, 6), b = ri(R, 2, 9); return { q: 'Use the distributive property.', big: `${a}(x + ${b})`, a: `${a}x + ${a * b}` }; },
    R => { const x = ri(R, 4, 19), a = ri(R, 3, 15); return { q: 'Solve.', big: `x + ${a} = ${x + a}`, a: 'x = ' + x }; },
    R => { const a = ri(R, 3, 12); return { q: `Write an inequality: you must be at least ${a * 10} cm tall to ride.`, a: `h ≥ ${a * 10}` }; },
    R => { const r = ri(R, 6, 15); return { q: `You earn $${r} per hour. Write an equation for pay (p) after h hours. Which is dependent?`, a: `p = ${r}h; p is dependent` }; },
    R => { const b = ri(R, 4, 14), h = ri(R, 3, 10); return { q: `Find the area of a triangle with base ${b} cm and height ${h} cm.`, a: fmtN(b * h / 2) + ' sq cm' }; },
    R => { const l = ri(R, 2, 8), w = ri(R, 2, 6), h = ri(R, 2, 5); return { q: `Volume of a box ${l} in × ${w} in × ${h} in?`, a: l * w * h + ' cubic in' }; },
    R => { const s = ri(R, 2, 7); return { q: `Surface area of a cube with ${s} cm edges?`, a: 6 * s * s + ' sq cm' }; },
    R => { const a = ri(R, 1, 5), b = ri(R, 2, 6); return { q: `A rectangle has corners (${-a}, 1), (${b}, 1), (${b}, 5), (${-a}, 5). Find its perimeter.`, a: 2 * (a + b) + 2 * 4 + ' units' }; },
    R => ({ q: 'Statistical question or not? "How many pets do students in our class have?"', a: 'Yes, the answers vary' }),
    R => { const xs = Array.from({ length: 5 }, () => ri(R, 2, 20)); return { q: `Find the mean: ${xs.join(', ')}`, a: fmtN(xs.reduce((a, b) => a + b) / 5) }; },
    R => { const xs = Array.from({ length: 6 }, () => ri(R, 3, 40)); return { q: `Find the range: ${xs.join(', ')}`, a: Math.max(...xs) - Math.min(...xs) }; },
    R => ({ q: 'Which display shows the median and quartiles: a dot plot, a histogram or a box plot?', a: 'A box plot' })
  ];
  function mathSheet(n, day, seed) {
    const R = rng(seed + '|' + n + '|' + day);
    return [Object.assign({ tag: 'Mental math' }, P.mental(R, n)), Object.assign({ tag: 'Facts' }, P.facts(R)), Object.assign({ tag: 'Fractions' }, P.fractions(R, n)), Object.assign({ tag: 'Place value' }, P.decimals(R, n)), P.rotate(R, n + (day === 'Thu' ? 3 : 0)), P.spiral(R, n, day), Object.assign({ tag: 'Word problem · multi-step' }, P.word(R, n, 7)), Object.assign({ tag: 'Word problem' }, P.word(R, n, 8))];
  }
  function mathPages(ctx, n, seed) {
    const { pg, T } = ctx, out = [], keys = [];
    ['Wed', 'Thu'].forEach(day => {
      const ps = mathSheet(n, day, seed); keys.push([day, ps]);
      const cell = (p, i) => `<div class="sh-p${i >= 6 ? ' wide' : ''}"><span class="sh-tag">${esc(p.tag)}</span><span class="sh-n">${i + 1}.</span>${p.sub ? `<div style="font:700 9pt Fredoka;color:#5d566b">${esc(p.sub)}</div>` : ''}${p.facts ? `<div class="sh-facts">${p.facts.map(f => `<span>${esc(f[0])} ____</span>`).join('')}</div>` : `${p.q ? `<div class="sh-q">${esc(p.q)}</div>` : ''}${p.big ? `<div class="sh-big">${esc(p.big)}</div>` : ''}${p.hint ? `<div style="font-size:8.6pt;color:#8B849A">${esc(p.hint)}</div>` : ''}`}<div class="sh-a">Answer<span></span></div></div>`;
      out.push(pg(`<div class="hp-top"><div><div class="hp-eb">Math review · Week ${n} · ${day === 'Wed' ? 'Wednesday' : 'Thursday'}</div><h1>${day === 'Wed' ? 'Wednesday' : 'Thursday'} warm-up</h1><div class="hp-sub">15 minutes · 8 problems · show your work in the boxes</div></div><div class="hp-nm"><div><b>NAME</b><span></span></div><div><b>DATE</b><span></span></div></div></div>
        <div class="sh-score"><div>Time<b>15 min</b></div><div>Problems<b>8</b></div><div>Score<b>____ / 8</b></div></div>
        <div class="sh-grid">${ps.map(cell).join('')}</div>`, `Math review · week ${n}`));
    });
    out.push(pg(`<div class="hp-top"><div><div class="hp-eb">Math review · Week ${n} · for grown-ups</div><h1>Answer key</h1><div class="hp-sub">Accept equivalent answers (2/4 = 1/2, 0.50 = 0.5).</div></div></div>
      <div class="hp-two" style="margin-top:10px">${keys.map(([day, ps]) => `<div class="hp-box"><h3>${day === 'Wed' ? 'Wednesday' : 'Thursday'}</h3><ol class="sh-key" style="padding-left:18px;margin:4px 0">${ps.map(p => `<li>${p.facts ? p.facts.map(f => f[1]).join(', ') : esc(p.a)}</li>`).join('')}</ol></div>`).join('')}</div>`, `Math review key · week ${n}`));
    return out;
  }

  // ---------------- SPELLING ----------------
  function wordSearch(words, R) {
    const N = Math.max(12, ...words.map(w => w.replace(/[^A-Za-z]/g, '').length)), G = Array.from({ length: N }, () => Array(N).fill('')), dirs = [[0, 1], [1, 0], [1, 1]], placed = [];
    words.map(w => w.toUpperCase().replace(/[^A-Z]/g, '')).filter(w => w.length <= N).sort((a, b) => b.length - a.length).forEach(w => {
      for (let t = 0; t < 200; t++) { const [dr, dc] = pick(R, dirs), r = ri(R, 0, N - 1 - dr * (w.length - 1)), c = ri(R, 0, N - 1 - dc * (w.length - 1)); let ok = true; for (let i = 0; i < w.length; i++) { const x = G[r + dr * i][c + dc * i]; if (x && x !== w[i]) { ok = false; break; } } if (!ok) continue; for (let i = 0; i < w.length; i++) G[r + dr * i][c + dc * i] = w[i]; placed.push(w); return; }
    });
    const AB = 'ABCDEFGHIJKLMNOPRSTUVWY'; G.forEach(row => row.forEach((x, i) => { if (!x) row[i] = pick(R, AB.split('')); }));
    return G;
  }
  const scramble = (w, R) => { const a = w.toUpperCase().split(''); for (let t = 0; t < 8; t++) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } if (a.join('') !== w.toUpperCase()) break; } return a.join(''); };
  function spellPages(ctx, n, info, seed) {
    const { pg, themeName } = ctx, th = info.spell || [], ru = info.rule || [], all = th.concat(ru), R = rng(seed + '|sp|' + n);
    if (!all.length) return [];
    const head = (eb, h1, sub) => `<div class="hp-top"><div><div class="hp-eb">Spelling · Week ${n} · ${esc(eb)}</div><h1>${esc(h1)}</h1><div class="hp-sub">${esc(sub)}</div></div><div class="hp-nm"><div><b>NAME</b><span></span></div><div><b>DATE</b><span></span></div></div></div>`;
    const lst = (ws, st) => ws.map((w, i) => `<div><i>${i + st}</i>${esc(w)}</div>`).join('');
    const p1 = pg(`${head('Word list', 'This week\u2019s words', 'Put this page on the fridge.')}
      <div class="hp-box"><h3>${window.HSIco('vase')} Theme words · ${esc(themeName)}</h3><div class="sh-words">${lst(th, 1)}</div></div>
      <div class="hp-box"><h3>${window.HSIco('abc')} Rule words · ${esc(info.ruleName || '')}</h3><div class="sh-words">${lst(ru, th.length + 1)}</div></div>
      <div class="hp-box hp-soft"><h3>✍️ My words</h3><p style="margin:0 0 4px">Two words I misspelled in my own writing this week.</p><div class="sh-words"><div><i>${all.length + 1}</i></div><div><i>${all.length + 2}</i></div></div></div>
      <div class="hp-box"><h3>🗓️ My spelling week</h3><div class="sh-tri"><div class="h">Day</div><div class="h">Mon</div><div class="h">Tue / Wed</div><div class="h">Thu</div><div>What to do</div><div>Pretest, then write each miss 3 times</div><div>Type it, then game day</div><div>Test day</div></div></div>`, `Spelling · week ${n}`);
    const p2 = pg(`${head('Monday', 'Pretest', 'A grown-up reads each word. Write it, then check it with the word list.')}
      <div class="sh-tl">${all.concat(['', '']).map((w, i) => `<div><i>${i + 1}</i></div>`).join('')}</div>
      <h2><i>3×</i>Fix the misses</h2><div class="sh-tri"><div class="h">Word, spelled right</div><div class="h">1</div><div class="h">2</div><div class="h">3</div>${'<div></div><div></div><div></div><div></div>'.repeat(6)}</div>`, `Spelling · week ${n}`);
    const G = wordSearch(all, R);
    const p3 = pg(`${head('Wednesday', 'Game day', 'Find every word, then unscramble the rest.')}
      <h2><i>🔍</i>Word search</h2><table class="sh-ws">${G.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>
      <div class="sh-wl">${all.map(w => `<span>${esc(w)}</span>`).join('')}</div>
      <h2><i>🔀</i>Scrambled words</h2><div class="sh-scr">${all.slice(0, 8).map(w => `<div><b>${scramble(w, R)}</b><span></span></div>`).join('')}</div>`, `Spelling · week ${n}`);
    const p4 = pg(`${head('Thursday', 'Test day', 'Listen to each word and sentence. Write the word in your best handwriting.')}
      <div class="sh-tl">${all.concat(['', '']).map((w, i) => `<div><i>${i + 1}</i></div>`).join('')}</div>
      <div class="hp-two" style="margin-top:12px"><div class="hp-box"><h3>My score</h3><div style="font:700 28pt Fredoka">____ / ${all.length + 2}</div></div><div class="hp-box"><h3>Words to carry to next week</h3>${'<div class="hp-lines"><div></div></div>'.repeat(3)}</div></div>`, `Spelling · week ${n}`);
    return [p1, p2, p3, p4];
  }
  window.HSSheets = { CSS, mathPages, spellPages };
})();
