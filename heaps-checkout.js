/* ==========================================================================
   heaps checkout: THE ONE PLACE TO PASTE THE PAYMENT LINK
   --------------------------------------------------------------------------
   Payment provider is not picked yet (Square or Stripe). Until a URL is
   pasted below, "Get these apps" keeps working as an email to
   hello@threebeau.com. Nothing here takes or fakes a payment.

   HEAPS_CHECKOUT_URL
     ''  -> no checkout yet, fall back to email (current behavior)
     a URL -> sent to checkout. These tokens are filled in for you:
       {apps}  comma list of app keys, e.g. kitchen,budget
       {own}   1 if "I already own a heaps app" is ticked, else 0
       {total} the price shown in the calculator, e.g. 93

   In the provider's settings, set the "after payment" redirect to:
     https://YOUR-DOMAIN/heaps-thanks.html?apps={apps}
   (Stripe Payment Links and Square Payment Links both allow a redirect URL.
    If the provider can't pass {apps} through, leave it off: heaps-thanks.html
    and heaps-intake.html both work without it and simply ask which apps.)
   ========================================================================== */
window.HEAPS_CHECKOUT_URL = ''; // not used: Square payment links below are picked by count
// Square payment links (Studio Three Beau Square, "Heaps" location). Each redirects to /heaps-thanks.html after paying.
window.HEAPS_SQUARE_LINKS = {
  new: { 1: 'https://square.link/u/xeMIWTei', 2: 'https://square.link/u/pVxEFpxe', 3: 'https://square.link/u/zSx8n5US', 4: 'https://square.link/u/c6jXzKL5', 5: 'https://square.link/u/LA22dzmm' },
  addon: { 1: 'https://square.link/u/JI4rkMHg', 2: 'https://square.link/u/7Zvh1SJB', 3: 'https://square.link/u/Jp2yrpQE' }
};

window.heapsCheckoutHref = function (apps, own, total) {
  apps = apps || []; // e.g. ['kitchen','budget']
  var L = window.HEAPS_SQUARE_LINKS, sq = L && L[own ? 'addon' : 'new'][apps.length];
  if (sq) { try { localStorage.setItem('heaps.apps', apps.join(',')); } catch (e) { } return sq; }
  var url = window.HEAPS_CHECKOUT_URL;
  if (!url) {
    var names = { kitchen: 'Kitchen', budget: 'Budget', trips: 'Trips', camp: 'Campfire Crew', baby: 'Baby', homeschool: 'Homeschool', music: 'Music' };
    return 'mailto:hello@threebeau.com?subject=' + encodeURIComponent((own ? 'Adding to my heaps: ' : 'I want heaps: ') + apps.map(function (k) { return names[k] || k; }).join(', '));
  }
  return url
    .replace(/\{apps\}/g, encodeURIComponent(apps.join(',')))
    .replace(/\{own\}/g, own ? '1' : '0')
    .replace(/\{total\}/g, String(total || ''));
};

// Per-order Square checkout: each app is its own line on the receipt. Falls back to the fixed links above if anything fails.
window.heapsGo = function (apps, own, fallback, btn) {
  var t = btn && btn.textContent; if (btn) { btn.textContent = 'Opening checkout\u2026'; btn.style.pointerEvents = 'none'; }
  try { localStorage.setItem('heaps.apps', (apps || []).join(',')); } catch (e) { }
  var p = own && window.heapsOwnProof || {}, done = false, lu = (window.heapsLU || []).slice();
  try { localStorage.setItem('heaps.lu', lu.map(function (x) { return x.k + ':' + x.plan; }).join(',')); } catch (e) {}
  // The fixed links can't carry Level Up, so with Level Up the fallback is an email instead of a wrong charge.
  if (lu.length) fallback = 'mailto:hello@threebeau.com?subject=' + encodeURIComponent('heaps order: ' + (apps || []).join(', ') + (apps && apps.length ? ' + ' : '') + lu.map(function (x) { return x.k + ' Level Up ' + x.plan + (x.kids > 1 ? ' x' + x.kids : ''); }).join(', '));
  var go = function (u) { if (done) return; done = true; if (btn) { btn.textContent = t; btn.style.pointerEvents = ''; } location.href = u; };
  setTimeout(function () { go(fallback); }, 9000);
  fetch('https://uzqcjoblmkstgtkicatk.supabase.co/functions/v1/heaps-mail', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ checkout: { apps: apps, own: !!own, v: p.v, key: p.key, lu: lu, lv: 2 } }) })
    .then(function (r) { return r.json(); }).then(function (j) { go(j && j.ok && j.url ? j.url : fallback); }).catch(function () { go(fallback); });
};
