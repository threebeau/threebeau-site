/* Built-in libraries written by Heaps: ingredient swaps, kid kitchen jobs, sourdough. */
window.HLIB = {
  swaps: [
    [/sweet potato/i, 'Butternut squash, carrots or regular potatoes, cut the same size.'],
    [/butternut|squash/i, 'Sweet potatoes or carrots, same amount.'],
    [/potato/i, 'Sweet potatoes, cauliflower florets or carrots. Cut the same size so they cook evenly.'],
    [/broccoli/i, 'Cauliflower, green beans, Brussels sprouts (halved) or zucchini.'],
    [/cauliflower/i, 'Broccoli, or more of whatever veggie you have.'],
    [/green beans/i, 'Asparagus, broccoli or snap peas.'],
    [/zucchini/i, 'Yellow squash, bell pepper or eggplant.'],
    [/bell pepper|poblano/i, 'Any color bell pepper, zucchini, or skip it.'],
    [/carrot/i, 'Sweet potato, parsnip or celery.'],
    [/celery/i, 'Carrot, or skip it.'],
    [/spinach|kale/i, 'Any tender greens: spinach, kale (stems out), arugula or chard.'],
    [/lettuce/i, 'Spinach, cabbage slaw or cucumber.'],
    [/cucumber/i, 'Bell pepper strips, celery or shredded carrot.'],
    [/mushroom/i, 'Zucchini or eggplant, or skip it.'],
    [/tortilla chips/i, 'Crackers, cornbread or rice.'],
    [/tortilla/i, 'Flour and corn tortillas swap for each other, or make it a bowl over rice or lettuce.'],
    [/frozen corn|\bcorn\b(?! tortilla)/i, 'Peas, diced zucchini or bell pepper.'],
    [/\bpeas\b/i, 'Corn, edamame or green beans.'],
    [/diced tomatoes|crushed tomatoes|canned tomatoes/i, 'Any canned tomatoes, or 1 cup marinara per can.'],
    [/tomato paste/i, '3 Tbsp ketchup or marinara per 1 Tbsp, simmered a little longer.'],
    [/(fresh )?tomato/i, 'Cherry tomatoes, or canned diced tomatoes, drained.'],
    [/black beans|pinto|kidney|cannellini|\bbeans\b/i, 'Any canned bean works: black, pinto, kidney or white.'],
    [/chicken thigh|chicken breast|\bchicken\b/i, 'Chicken thighs and breasts swap for each other (breasts cook about 5 min faster). Pork chops or tofu work too.'],
    [/ground beef/i, 'Ground turkey, ground chicken or Italian sausage. Add a little oil with lean turkey.'],
    [/ground turkey|ground chicken/i, 'Ground beef or pork.'],
    [/sausage/i, 'Ground pork or beef with ½ tsp fennel and a pinch of red pepper flakes.'],
    [/pepperoni/i, 'Salami, cooked sausage, ham or more veggies.'],
    [/deli turkey|turkey slices|sliced.*turkey/i, 'Ham, rotisserie chicken or roast beef.'],
    [/bacon/i, 'Ham or pancetta, or smoked paprika for the smoky flavor.'],
    [/mozzarella/i, 'Provolone, Monterey Jack or a mozzarella blend.'],
    [/cheddar/i, 'Monterey Jack, Colby or a Mexican blend.'],
    [/cream cheese/i, 'Hummus or ricotta.'],
    [/spaghetti|pasta|penne|noodle/i, 'Any pasta shape. Cook it to the package time.'],
    [/\brice\b/i, 'Quinoa, cauliflower rice or orzo.'],
    [/bread flour/i, 'All-purpose flour. The crust will be a little softer.'],
    [/einkorn/i, 'All-purpose flour. Use about 10% less water.'],
    [/all-purpose flour|\bflour\b/i, 'For thickening: half as much cornstarch. For baking, whole wheat for up to half.'],
    [/marinara|pizza sauce/i, 'Canned crushed tomatoes with a pinch of salt, oregano and garlic.'],
    [/broth|stock/i, 'Water plus 1 bouillon cube per cup.'],
    [/lemon/i, 'Lime, or 1 Tbsp white vinegar in place of the juice.'],
    [/lime/i, 'Lemon juice, or a splash of vinegar.'],
    [/chili powder/i, 'Mild: 1 Tbsp sweet paprika + ½ tsp cumin + ¼ tsp garlic powder per Tbsp.'],
    [/smoked paprika/i, 'Sweet paprika plus a pinch of cumin.'],
    [/paprika/i, 'Smoked paprika (smokier) or a little chili powder.'],
    [/cumin/i, 'Chili powder or taco seasoning.'],
    [/oregano|thyme|italian seasoning/i, 'Any dried herb you like: oregano, thyme, basil or Italian seasoning.'],
    [/olive oil|\boil\b/i, 'Any cooking oil, or melted butter.'],
    [/maple syrup/i, 'Honey or brown sugar, same amount.'],
    [/\bsugar\b/i, 'Honey or maple syrup, ¾ the amount.'],
    [/berries|strawberr|blueberr/i, 'Any fresh or frozen fruit: berries, peaches or banana.'],
    [/\boats\b/i, 'Quick oats work, just a softer texture.'],
    [/chia/i, 'Ground flax, or skip it.'],
    [/tortilla chips/i, 'Crackers, cornbread or rice.'],
    [/buttermilk/i, '1 cup milk + 1 Tbsp lemon juice or vinegar. Let it sit 5 minutes.'],
    [/\begg/i, 'For baking: 1 Tbsp ground flax + 3 Tbsp water per egg, or ¼ cup applesauce.'],
    [/sour cream/i, 'Plain Greek yogurt, same amount.'],
    [/heavy cream|whipping cream/i, 'For cooking: ¾ cup milk + ¼ cup melted butter.'],
    [/brown sugar/i, '1 cup white sugar + 1 Tbsp molasses or maple syrup.'],
    [/baking powder/i, '¼ tsp baking soda + ½ tsp cream of tartar per 1 tsp.'],
    [/\bbutter\b/i, 'Same amount of oil for cooking, or ¾ the amount of oil in baking.'],
    [/\bmilk\b/i, 'Any plant milk, or half water, half plain yogurt.'],
    [/breadcrumb/i, 'Crushed crackers, oats or cornflakes.'],
    [/lemon juice/i, 'Lime juice or half the amount of white vinegar.'],
    [/\bhoney\b/i, 'Maple syrup, same amount.'],
    [/ricotta/i, 'Cottage cheese, blended smooth.'],
    [/tortilla/i, 'Lettuce wraps, or serve it as a bowl over rice.'],
    [/taco seasoning/i, '1 Tbsp chili powder + 1 tsp cumin + ½ tsp each garlic powder, onion powder, salt.'],
    [/chicken broth|chicken stock/i, 'Water + 1 bouillon cube, or veggie broth.'],
    [/\bwine\b/i, 'Broth with a splash of vinegar.'],
    [/mayo/i, 'Plain Greek yogurt.'],
    [/parmesan/i, 'Any hard cheese, or a pinch more salt.'],
    [/fresh herbs?|cilantro|parsley|basil/i, '1 tsp dried herbs for every 1 Tbsp fresh.'],
    [/garlic clove|\bgarlic\b/i, '⅛ tsp garlic powder per clove.'],
    [/onion/i, '1 tsp onion powder per small onion.'],
    [/cornstarch/i, '2 Tbsp flour for every 1 Tbsp cornstarch.'],
    [/vanilla/i, 'Maple syrup, same amount, or skip it.'],
    [/yogurt/i, 'Sour cream, same amount.']
  ],
  // ---- easy-to-follow recipes: each step split into short lines, with the amounts that step needs ----
  lines(step) { return String(step || '').replace(/([a-z0-9)°F][.!?])\s+(?=[A-Z(])/g, '$1\n').split('\n').map(x => x.trim()).filter(Boolean); },
  ingParts(raw) {
    let t = String(raw && (raw.t || raw.text) || raw || '').trim(); const grp = (t.match(/^([A-Z][A-Za-z ]{2,24}):\s+(?=\S)/) || [])[1] || ''; if (grp) t = t.replace(/^[^:]+:\s+/, '');
    const m = t.match(/^((?:about |a |an |half an? )?(?:pinch|dash|handful|splash)(?: of)?|(?:\d+[\d\s\/.\u00BC-\u00BE\u2150-\u215E\u2013-]*|[\u00BC-\u00BE\u2150-\u215E]|a |an |half an? )\s*(?:\([^)]*\)\s*)?(?:(?:cups?|tbsps?|tablespoons?|tsps?|teaspoons?|lbs?|pounds?|oz|ounces?|g|grams?|kg|ml|l|cloves?|cans?|jars?|bags?|boxe?s?|packs?|packages?|packets?|slices?|sticks?|stalks?|heads?|bunch(?:es)?|handfuls?|sprigs?|inch(?:es)?)\b\.?\s*)?(?:\([^)]*\)\s*)?)/i);
    const amt = m ? m[1].trim() : '', rest = (m ? t.slice(m[0].length) : t).replace(/^of /i, '').trim();
    return { grp, amt, rest, raw: t };
  },
  ingKeys(raw) {
    const p = this.ingParts(raw); let b = p.rest.replace(/\([^)]*\)/g, ' ').replace(/,\s*(?:or|plus)\b.*$/i, '');
    if (/^bone-in/i.test(b)) b = b.replace(/^bone-in,\s*/i, '');
    b = b.split(',')[0].replace(/\b(to serve|to taste|optional|plus more.*|for (the|dusting|serving).*)$/i, '');
    const GEN = /^(powder|paste|sauce|seeds?|soda|cream|water|blend|seasoning|cheese|juice|extract|vinegar|sugar|broth|stock|butter|milk|flakes|starch|pepper|chips|discard|starter|oil|flour|mix|beans?)$/, out = [], add = (k, w) => { if (k && k.length > 2 && !out.some(o => o[0] === k)) out.push([k, w]); };
    const st = w => w.replace(/ies$/, 'y').replace(/(tomato|potato)es$/, '$1').replace(/([^s])s$/, '$1');
    b.split(/\s+(?:or|and|plus)\s+/i).forEach((alt, i, all) => {
      const w = alt.toLowerCase().replace(/[^a-z\u00C0-\u00FF\- ]/g, ' ').split(/\s+/).filter(x => x && !/^(of|the|about|containers?|small|medium|large|big|fresh|dried|ground|frozen|sliced|shredded|grated|chopped|diced|minced|cooked|warm|lukewarm|cold|melted|softened|fine|plain|extra|low-moisture|thick|ripe|raw|whole|sweet|smoked|regular|active|instant|old-fashioned|rolled|baby|boneless|skinless|skin-on|deli|canned|unsalted|salted)$/.test(x) || /^sweet$/.test(x) && /potato/.test(alt)); if (!w.length) return;
      const last = st(w[w.length - 1]), two = w.length > 1 ? w.slice(-2, -1)[0] + ' ' + last : '';
      if (i < all.length - 1 && w.length === 1 && /^(flour|corn)$/.test(last) && /tortilla/i.test(b)) return;
      if (two) add(two, 2); if (!two || !GEN.test(last)) add(last, 1); else if (/^(flour|oil|broth|stock|water|milk|sugar|cheese|butter|discard|starter|bean|vinegar|pepper|sauce)$/.test(last) && !/cream|peanut|almond|coconut (oil|milk)|baking|soy|hot sauce|fish/.test(two)) add(last, 1);
      if (w.length > 1 && !/^(tomato|chili|baking|sour|cream|red|black|white|brown|olive|garlic|onion|lemon|lime|bread|all-purpose|peanut|rice|apple|soy|flaky|chicken|corn|flour|pizza|tortilla|vanilla|maple|veggie|vegetable|beef)$/.test(w[0])) add(st(w[0]), 1);
    });
    const r = p.rest.toLowerCase();
    if (/chicken (thigh|breast|leg|drum)/.test(r)) add('chicken', 1);
    if (/^ground|beef|sausage|pork/.test(r) && !/broth|stock|cumin|cinnamon|ginger/.test(r)) { add('meat', 1); if (/beef/.test(r)) add('beef', 1); }
    if (/spaghetti|penne|noodle|macaroni|rigatoni|linguine|fettuccine|elbows|shells/.test(r)) add('pasta', 1);
    if (/rosemary|thyme|oregano|parsley|basil|cilantro/.test(r)) add('herb', 1);
    if (/cheddar|mozzarella|provolone|jack|gouda|swiss|feta/.test(r)) add('cheese', 1);
    if (/maple syrup/.test(r)) add('syrup', 1);
    // A flour named by its grain ("all-purpose einkorn", "spelt") is still the flour a step asks for.
    if (/\bmaple syrup\b/i.test(b)) add('maple', 1);
    if (!out.some(o => o[0] === 'flour') && /\b(einkorn|spelt|kamut|rye|all-purpose|whole wheat|whole-wheat|bread|cake|pastry|semolina|00)\b/i.test(b) && !/\b(crumbs?|cubes?|bowl|loaf|rolls?)\b/i.test(b)) add('flour', 1);
    return out;
  },
  // For each step: what goes in now, with amounts. Only the first time an ingredient is used, so nobody adds it twice.
  // Recipes with sections ("— Cheddar dip —") match each step only against its own section:
  // a step that starts "Cheddar dip:" uses the dip's butter, flour and milk, never the dough's.
  // Section headings are never shown as ingredients.
  stepUses(r) {
    const HEAD = /^\s*[\u2014\u2013-]{1,2}\s*(.+?)\s*[\u2014\u2013-]{1,2}\s*$/, raw = r.ingredients || [], txt = g => String(g && g.t !== undefined ? g.t : g);
    // "Cake: 2¾ cups einkorn … Buttercream: 1¼ cups butter …" works like section headings.
    // "Graham crunch topping: 2 tbsp einkorn" inside a section starts a smaller section of its own.
    const isG = q => q && !/^(to serve|for serving|optional)$/i.test(q);
    if (!r._g && raw.some(g => !HEAD.test(txt(g)) && isG(this.ingParts(g).grp))) {
      const rr = []; let last = ''; raw.forEach(g => { if (HEAD.test(txt(g))) { last = ''; rr.push(g); return; } const q = this.ingParts(g).grp; if (isG(q) && q !== last) { rr.push('\u2014 ' + q + ' \u2014'); last = q; } rr.push(isG(q) ? txt(g).replace(/^[^:]+:\s+/, '') : g); });
      return this.stepUses({ ingredients: rr, steps: r.steps, _g: 1 });
    }
    if (!raw.some(g => HEAD.test(txt(g)))) { const st = (r.steps || []).map(x => String(x).replace(/^\s*(?![^:]*\d)(?![^:]*\bnote:)(?!\s*tips?:)[^:]{2,60}:\s*(?=\S)/i, '')); return this._dedupe(this._placeLeft(this._stepUses({ ingredients: raw, steps: st }), st)); }
    const groups = [{ name: '', ings: [] }];
    raw.forEach(g => { const m = txt(g).match(HEAD); if (m) groups.push({ name: m[1], ings: [] }); else groups[groups.length - 1].ings.push(g); });
    const W = s => String(s).toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => (w.length > 2 || /^\d+$/.test(w)) && !/^(the|and|with|for|dip|sauce|batch|double|extra)$/.test(w));
    // A step with no section name of its own ("Whisk the yolks…", "By 2 pm: churn…") carries on the section before it.
    // A step's own section name ("Cheesy nutritional yeast dip: melt the butter…") is not matched as an ingredient.
    let cur = 0; const lab = [];
    const steps = r.steps || [], at = steps.map((st, j) => {
      const m = String(st).match(/^\s*([^:]{2,120}):/); if (!m || /^\s*(~|by |at |around )?\d|\b\d{1,2}(:\d\d)?\s*(am|pm)\b/i.test(m[1])) return cur;
      const pw = W(m[1]); let best = 0, bs = 0;
      groups.forEach((g, i) => { if (!i) return; const gw = W(g.name), sc = pw.filter(w => gw.includes(w)).length; if (sc > bs) { bs = sc; best = i; } });
      if (bs) { cur = best; lab[j] = true; } return bs ? best : cur;
    }), ms = steps.map(st => String(st).replace(/^\s*(?![^:]*\d)(?![^:]*\bnote:)(?!\s*tips?:)[^:]{2,60}:\s*(?=\S)/i, ''));
    const out = steps.map(() => []); let left = [];
    groups.forEach((g, i) => {
      const idx = steps.map((_, j) => j).filter(j => at[j] === i);
      if (!g.ings.length) return;
      // A section no step names ("Decorating") belongs after the sections before it: place it among those later steps.
      if (!idx.length) {
        if (!i) { left = left.concat(g.ings.map(txt)); return; }
        // A section no step is labeled with ("Dough:", "Glaze:"): a step that says "the dough ingredients" takes all of it;
        // otherwise each item goes where a step names it, then by a shared word, then to the first step that names the section.
        const gw = W(g.name).filter(w => w.length > 3), all = steps.map((_, j) => j), named = all.filter(j => gw.some(w => new RegExp('\\b' + w.slice(0, 4)).test(String(steps[j]).toLowerCase())));
        const whole = named.filter(j => /\bingredients\b/i.test(String(steps[j]))), after = all.filter(j => !at[j] || at[j] >= i - 1), pool = whole.length ? whole : after.length ? after : all;
        if (named.length && !whole.length) named.slice().reverse().forEach(n => { const f = pool.indexOf(n); if (f > 0) pool.unshift(pool.splice(f, 1)[0]); });
        // A one-line mix ("3 tbsp einkorn, 3 tbsp maple sugar, ¾ tsp cinnamon…") goes where the section is named.
        const multi = g.ings.filter(x => named.length && (txt(x).match(/\d[\d\s\/.\u00BC-\u00BE\u2150-\u215E]*\s*(?:cups?|tbsps?|tsps?|g|oz)\b/gi) || []).length > 1);
        if (multi.length) { const j = named[0]; out[j] = (out[j] || []).concat(multi.map(x => { const q = this.ingParts(x); return [q.amt, q.rest]; })); }
        const ex = this._stepUses({ ingredients: g.ings.filter(x => !multi.includes(x)), steps: pool.map(j => ms[j]) });
        const u = this._placeLeft(ex, pool.map(j => ms[j]), true); pool.forEach((j, k) => { if (u[k] && u[k].length) out[j] = (out[j] || []).concat(u[k]); }); return;
      }
      // Its own section first: named outright, then by a shared word ("garlic" for the garlic powder), then the section's main step.
      const u = this._placeLeft(this._stepUses({ ingredients: g.ings, steps: idx.map(j => ms[j]) }), idx.map(j => ms[j]), i ? true : 'own');
      idx.forEach((j, k) => { out[j] = u[k]; });
    });
    // Ingredients listed outside any section that has steps: look for them in every step.
    if (left.length) { const u = this._stepUses({ ingredients: left, steps: ms }); u.forEach((g, j) => { if (g.length) out[j] = (out[j] || []).concat(g); }); left = u.left || []; }
    out.left = left; return this._dedupe(this._placeLeft(out, ms));
  },
  // Last pass, so nothing sits in a separate "also" box. An ingredient no step names exactly goes to the step that
  // shares the most words with it ("seasoning", "garlic", "cereal"), skipping a step that already holds one like it, so a
  // frosting's butter lands in the frosting step, not the cake batter. "To serve" things go to the last step; anything
  // else goes to the step that already holds the most ingredients (the main mixing step). A repeat of something a
  // step already shows is dropped instead of shown twice.
  _placeLeft(out, steps, keep) {
    const left = (out.left || []).filter(t => !/^\s*[\u2014\u2013-]|^\s*$/.test(t)); if (!left.length || !steps.length) return out;
    const STOP = /^(about|very|soft|firm|packed|ripe|cups?|tbsps?|tsps?|plus|more|extra|optional|small|large|medium|fresh|finely|grated|chopped|sliced|thin|with|from|into|each|half|whole|plain|cold|warm|melted|softened|serve|serving|taste|little|handful|pinch|splash|then|your|some|over|until|they|this|that|leftover|room|temperature)$/;
    const stem = w => w.replace(/(ies)$/, 'y').replace(/(es|s)$/, ''), words = t => String(t).toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z ]+/g, ' ').split(/\s+/).filter(w => w.length > 3 && !STOP.test(w)).map(stem);
    const sw = steps.map(st => String(st).toLowerCase().replace(/[^a-z ]+/g, ' ').split(/\s+/).filter(Boolean).map(stem)), shown = () => out.flat().map(u => (u && u[1] ? words(u[1]).join(' ') : ''));
    // A note or tips line never takes an ingredient. In a section, the fallback is the section's first step
    // ("Shake everything in a jar"); otherwise it's the step that already holds the most.
    const ok = steps.map(st => !/^\s*(tips?:|[^:]{0,60}\bnote:)/i.test(String(st)));
    let main = ok.indexOf(true); if (main < 0) main = 0; if (keep !== true) out.forEach((g, j) => { if (ok[j] && (g || []).length > (out[main] || []).length) main = j; });
    const rest = steps.findIndex((st, k) => ok[k] && /\b(the rest|everything else|remaining ingredients)\b(?! of)/i.test(String(st))); if (rest >= 0) main = rest;
    left.forEach(t => {
      const serve = /^\s*(to serve|for serving|serve with)\b/i.test(t), opt = /optional/i.test(t), clean = String(t).replace(/^\s*(optional|to serve|for serving)\s*:\s*/i, '');
      const p = this.ingParts(clean), name = p.rest.replace(/\([^)]*\)/g, '').replace(/\boptional\b[:,]?/gi, '').split(',')[0].replace(/\s+/g, ' ').trim(), ws = words(name);
      if (!serve && !p.amt && ws.length && shown().includes(ws.join(' '))) return;
      let j = -1, best = 0;
      const sweetCue = /\b(maple syrup|honey|syrup|molasses)\b/i.test(name) ? steps.findIndex((st, k) => ok[k] && /\bsweeteners?\b/i.test(String(st))) : -1;
      if (serve) j = steps.length - 1; else if (sweetCue >= 0) j = sweetCue; else sw.forEach((s, k) => { if (!ok[k]) return; const hits = ws.filter(w => s.includes(w)).length; if (!hits) return; const has = (out[k] || []).some(u => u && words(u[1]).some(w => ws.includes(w))); const sc = hits - (has ? 0.5 : 0); if (sc > best) { best = sc; j = k; } });
      // No shared word: follow the step's own words. "the spices" takes the spices, "the dry ingredients" the flour,
      // leaveners and salt, "the wet" the milk, eggs, butter and sweeteners.
      if (j < 0) { const n = name.toLowerCase(), cue = re => steps.findIndex((st, k) => ok[k] && re.test(String(st))),
        sp = /\b(cumin|chili powder|paprika|garlic powder|onion powder|oregano|italian seasoning|curry|turmeric|cinnamon|ginger|nutmeg|allspice|cloves|cardamom|salt|pepper)\b/.test(n) ? cue(/\b(spices|seasonings?)\b/i) : -1,
        dry = /\b(flour|einkorn|spelt|oats|cornmeal|baking (soda|powder)|salt|cinnamon|ginger|nutmeg|allspice|cloves|cardamom|cocoa|cream of tartar)\b/.test(n) ? cue(/\b(the dry|dry ingredients|dry mix)\b/i) : -1,
        wet = /\b(milk|yogurt|eggs?|yolks?|butter|oil|molasses|maple|honey|syrup|vanilla|discard|starter|water|cream|applesauce|bananas?)\b/.test(n) ? cue(/\b(the wet|wet ingredients)\b/i) : -1,
        sweet = /\b(maple|honey|syrup|sugar|molasses)\b/.test(n) ? cue(/\bsweeteners?\b/i) : -1;
        j = sweet >= 0 ? sweet : sp >= 0 ? sp : dry >= 0 ? dry : wet >= 0 ? wet : main; }
      out[j] = (out[j] || []).concat([[serve ? 'To serve:' : p.amt, (serve ? clean : name) + (opt ? ' (optional)' : '')]]);
    });
    out.left = []; return keep ? out : this._dedupe(out);
  },
  // A recipe that lists the same thing twice ("3 lb russet potatoes" and "3 lb russet potatoes, scrubbed", or a bare
  // "avocado oil" under "4 tbsp avocado oil") shows it once.
  _dedupe(out) {
    const words = t => String(t || '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z ]+/g, ' ').split(/\s+/).filter(w => w.length > 2 && !/^(optional|the|and)$/.test(w));
    const all = []; out.forEach((g, j) => (g || []).forEach((u, k) => all.push({ j, k, a: String(u[0] || '').trim(), w: words(u[1]) })));
    const drop = new Set(); all.forEach((x, i) => { if (!x.w.length) return; if (all.some((y, n) => n !== i && !drop.has(n) && x.w.every(w => y.w.includes(w)) && (!x.a ? !!y.a || n < i : x.a === y.a && y.w.length > x.w.length))) drop.add(i); });
    if (!drop.size) return out; const left = out.left; const res = out.map((g, j) => (g || []).filter((_, k) => !drop.has(all.findIndex(x => x.j === j && x.k === k)))); res.left = left; return res;
  },
  _stepUses(r) {
    const ings = (r.ingredients || []).map(g => ({ g, p: this.ingParts(g), k: this.ingKeys(g), used: false })), steps = r.steps || [];
    const cnt = {}; ings.forEach(x => x.k.forEach(k => { cnt[k[0]] = (cnt[k[0]] || 0) + 1; }));
    const NOT = '(?<!pasta |pan |cooking |boiling |peanut |almond |cookie |rice |ice |flaky )', OWN = /(?:handful|pinch|splash|drizzle|dash|sprinkle|spoonful|bit|pot|bowl|cup|little|more)(?: of)?\s+(?:the |a )?$/i;
    const uses = steps.map(s => {
      const txt = String(s).toLowerCase(), got = [];
      if (/^\s*(tips?:|[^:]{0,60}\bnote:)/i.test(String(s))) return got;
      ings.forEach(x => {
        if (/^\s*(to serve|for serving)\b/i.test(String(x.g && x.g.t !== undefined ? x.g.t : x.g))) return;
        const div = /\bdivided\b/i.test(x.p.raw);
        if (x.used && !(div && !x.rest)) return;
        const hit = x.k.map(([k, w]) => { if (w === 1 && cnt[k] > 1 && ings.find(y => y.k.some(z => z[0] === k)) !== x && !/^(herb|cheese|meat|paprika)$/.test(k)) return null; const re = new RegExp((/^(salt|water|butter|cream|oil|flour|pepper)$/.test(k) ? (k === 'pepper' ? '(?<!bell |red |chili )' : NOT) : k === 'cheese' ? '(?<!cream )' : '') + '\\b' + k.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&').replace(/y$/, '(?:y|ies)') + '(?:e?s)?\\b(?! (?:pan|water|juices|flakes|towel|reaches|is (?:tender|done)|powder|paste)\\b)(?! (?:an?|the) (?:\\d|8x8|9x13|pan|dish|baking|muffin|loaf|sheet)\\b)'); const m = txt.match(re); return m && { at: m.index, k }; }).filter(Boolean).sort((a, b) => a.at - b.at)[0];
        if (!hit) return; const before = txt.slice(0, hit.at), nm = x.p.rest.replace(/\([^)]*\)/g, '').split(',')[0].trim();
        if (x.used && div) { x.rest = true; if (/rest of|remaining|other/.test(before.slice(-30))) got.push(['the rest of the', nm]); return; }
        const own = before.match(/(\d[\d\s\/.\u00BC-\u00BE]*(?:cups?|tbsp|tsp|oz|lbs?|g))\s+(?:of )?(?:the )?(?:[a-z-]+ )?$/i);
        if (own) { x.used = true; if (div) got.push([String(s).slice(before.length - own[0].length).match(/^\s*(\d[\d\s\/.\u00BC-\u00BE]*[A-Za-z]+)/)[1].trim(), nm]); return; }
        if (OWN.test(before) && /^(salt|water|oil|butter|flour|milk)$/.test(hit.k) && x.p.amt && !/pinch/i.test(x.p.amt)) return;
        x.used = true;
        const body = x.p.rest.replace(/^bone-in,\s*(skin-on\s*)?/i, 'bone-in '), opt = /optional/i.test(x.p.raw) ? ' (optional)' : '', prep = body.replace(/\([^)]*\)/g, '').split(',').slice(1).join(',').trim();
        got.push([(div ? 'part of the ' : '') + x.p.amt, body.replace(/\([^)]*\)/g, '').split(',')[0].replace(/\s+/g, ' ').trim() + (prep && prep.length < 34 && !/^(or|plus|to |for |divided|with)/i.test(prep) ? ', ' + prep : '') + opt]);
      });
      return got;
    });
    uses.left = ings.filter(x => !x.used).map(x => { const t = String(x.g && x.g.t !== undefined ? x.g.t : x.g); return /^\s*(to serve|for serving)\b/i.test(t) ? t : x.p.raw; });
    return uses;
  },
  swap(ing) { const t = String(ing).replace(/^[A-Za-z ]+:\s*/, ''); const s = this.swaps.find(x => x[0].test(t)); return s ? s[1] : null; },
  bands: [[3, 5, 'little', 'Little helper'], [6, 9, 'kid', 'Kid chef'], [10, 13, 'big', 'Big kid'], [14, 17, 'teen', 'Teen']],
  band(age) { const b = this.bands.find(b => age >= b[0] && age <= b[1]); return b ? b[2] : null; },
  generic: {
    little: ['Wash the produce', 'Stir the bowl', 'Tear the lettuce', 'Set the table', 'Sprinkle the cheese'],
    kid: ['Measure the dry ingredients', 'Crack the eggs', 'Read the next step out loud', 'Mix the sauce', 'Tear and toss the salad'],
    big: ['Chop soft veggies with a grown-up', 'Run the stand mixer', 'Brown the meat with a grown-up nearby', 'Check the timer and temps'],
    teen: ['Take a full station', 'Make the side dish start to finish', 'Handle the stove with a grown-up around', 'Plate it up']
  },
  // Kid jobs come from what's actually in the recipe: every job names something the recipe uses,
  // so pizza never gets "grate the butter" and soup never gets "shape the dough".
  // Each job: [bands it fits, needs (tested on ingredients + steps), text]. {x} fills in with the matched word.
  kidJobs: [
    // ---- by what the recipe is (checked on the name) ----
    ['little', /ice cream/i, 'Add the mix-ins', 'name'],
    ['kid', /ice cream/i, 'Pour the base into the ice cream maker', 'name'],
    ['big|teen', /ice cream/i, 'Make the custard base at the stove with a grown-up', 'name'],
    ['little', /thumbprint/i, 'Press a thumbprint into each cookie', 'name'],
    ['kid', /thumbprint/i, 'Spoon the jam into the thumbprints', 'name'],
    ['little|kid', /^(?!.*(granola|cutout|decorating|gingerbread people)).*\b(snickerdoodles?|crinkles?|cookies|bites)\b/i, 'Roll the dough into balls', 'name'],
    ['little', /^(?!.*dough).*pizza/i, 'Sprinkle the cheese on the pizzas', 'name'],
    ['big', /^(?!.*dough).*pizza/i, 'Stretch the dough into crusts', 'name'],
    ['little', /quesadilla/i, 'Sprinkle the cheese on the tortillas', 'name'],
    ['big', /quesadilla/i, 'Crisp the quesadillas in the skillet with a grown-up', 'name'],
    ['big', /fried eggs/i, 'Fry the eggs with a grown-up nearby', 'name'],
    ['kid', /^(?!.*dough).*\b(nachos|pizza|tacos?)\b/i, 'Spread out the toppings', 'name'],
    // ---- little (3-5) ----
    ['little', /\b(lettuce|spinach|kale|romaine|spring mix|greens)\b/i, 'Tear the {x}'],
    ['little', /\b(berries|blueberries|(?<!freeze-dried )strawberries|apples(?! cider)|apple(?! cider)|grapes|cucumbers?|carrots?|(?<!crushed |canned |diced |sun-dried )tomatoes|potatoes|bell peppers?|peppers|broccoli|asparagus|brussels sprouts|mushrooms|cauliflower|celery|bananas?)\b/i, 'Wash the {x}'],
    ['little', /\b((?<!cream )cheese(?! dip)|mozzarella|cheddar|parmesan)\b/i, 'Sprinkle on the {x}'],
    ['little|kid', /\b(toppings?|olives|sprinkles|chocolate chips|pumpkin seeds|cranberries|blueberries)\b/i, 'Add the {x} on top'],
    ['little', /\b(batter|dressing|ranch|glaze|dip|yogurt|oats|granola)\b/i, 'Give the {x} a big stir'],
    ['little', /\b(milk|broth|water|(?<!sour |ice |heavy )cream(?! cheese| of))\b/i, 'Pour in the measured {x}'],
    ['little', /\bparchment\b/i, 'Line the pan with parchment'],
    ['little|kid', /\bcookie cutters?|\bcut (trees|stars|shapes)|cutouts?\b/i, 'Press the cookie cutters'],
    ['little|kid', /\broll (\S+ )?(in|through) (coconut )?sugar|roll(ed)? in (the )?(cinnamon )?sugar\b/i, 'Roll the dough balls in sugar'],
    ['little|kid', /\b(bananas?)\b/i, 'Mash the {x} with a fork'],
    ['little|kid|big|teen', /\btable\b|dinner|lunch|night|bowls?|tacos?|pizza|soup|pasta/i, 'Set the table'],
    // ---- kid (6-9) ----
    ['kid', /\beggs?\b/i, 'Crack the eggs into a bowl'],
    ['kid|big', /\b(flour|einkorn|oats|coconut sugar|sugar|rice(?! vinegar| crisp| cereal))\b/i, 'Measure the {x}'],
    ['kid', /\b(carrots?|potatoes|cucumbers?|apples?)\b/i, 'Peel the {x} with a veggie peeler'],
    ['kid', /\b(avocados?)\b/i, 'Mash the {x}'],
    ['kid', /\b(marinara|pizza sauce|sauce)\b.*\b(dough|crusts?|tortillas?|noodles|pizza)\b|\bspread\b.*\b(sauce|marinara)\b/i, 'Spread the sauce'],
    ['kid', /\b(cream cheese|peanut butter|jam|hummus|mayo)\b/i, 'Spread the {x}'],
    ['kid', /\b(tortillas?)\b/i, 'Fill and fold the {x}'],
    ['kid|big', /\bmeatballs?\b/i, 'Roll the meatballs'],
    ['kid', /\b(dressing|vinaigrette|ranch|glaze|honey mustard|dip)\b/i, 'Whisk the {x}'],
    ['kid', /\b(pizza|crusts?)\b/i, 'Arrange the toppings on the pizza'],
    ['kid|little', /\b((?<!egg )salad|slaw)\b/i, 'Toss the {x}'],
    ['kid', /\b(muffin (tin|cups)|cupcake)\b/i, 'Spoon it into the {x}'],
    ['kid', /\bwhisk\b/i, 'Do the whisking'],
    // ---- big (10-13) ----
    ['big', /\bgrate(d)? (the )?(cold )?butter|cut in the (cold )?butter|cold butter, cubed|cold butter\b/i, 'Cut the cold butter into the flour'],
    ['big', /\b(block cheese|cheddar block|parmesan|cheese, grated|grated cheese|grate the cheese)\b/i, 'Grate the cheese'],
    ['big', /\b(carrots?)\b.*\b(grated|shredded)\b|\bgrated carrot|shredded carrot/i, 'Grate the carrots'],
    ['big', /\b(mushrooms|bell peppers?|peppers|cucumbers?|zucchini|(?<!crushed |canned |diced |sun-dried )tomatoes|celery|apples(?! cider)|strawberries)\b/i, 'Slice the {x} with a grown-up'],
    ['big', /\b(dough)\b/i, 'Knead and shape the dough'],
    ['big', /\b(pretzels?|bagels?|rolls|buns)\b/i, 'Shape the {x}'],
    ['big', /\b(ground beef|ground turkey|ground chicken|beef(?! hot dogs?| broth| stock)|chicken(?! broth| stock)|turkey|bacon|sausage)\b/i, 'Brown the {x} with a grown-up nearby'],
    ['big', /\b(soup|chili|simmer)\b/i, 'Stir the pot at the stove with a grown-up'],
    ['big', /\b(pasta|noodles|elbows|shells|spaghetti|lasagna)\b/i, 'Cook the {x} and set a timer'],
    ['big', /\b(rice)\b/i, 'Cook the rice and set a timer'],
    ['big', /\b(pancakes?|waffles?)\b/i, 'Flip the {x} with a grown-up nearby'],
    ['big', /\b(eggs?)\b.*\b(fry|fried|scramble|scrambled|hash)\b|\bfried eggs\b/i, 'Cook the eggs with a grown-up nearby'],
    ['big', /\b(oven|bake|roast)\b/i, 'Set the timer and check when it\'s done'],
    ['big|teen', /\b(dressing|vinaigrette|(?<!soy |hot |fish |apple)sauce|dip|glaze)\b/i, 'Make the {x} from the recipe'],
    // ---- teen (14-17) ----
    ['teen', /./, 'Make the main dish start to finish with a grown-up around'],
    ['teen', /\b(salad|slaw|side|veggies|asparagus|brussels sprouts|broccoli|fries)\b/i, 'Make the {x} start to finish'],
    ['teen', /\b(dough|batter)\b/i, 'Make the {x} on their own'],
    ['teen', /\b(oven|stove|skillet|pan)\b/i, 'Run the {x} with a grown-up around'],
    ['teen|big', /./, 'Read the recipe and get every ingredient out first']
  ],
  jobsFor(r, band) {
    const txt = [r.name, (r.ingredients || []).map(g => (g && (g.t || g.text)) || g).join(' \n '), (r.steps || []).join(' ')].join(' \n ');
    const out = [];
    const isIce = /ice cream/i.test(r.name || '');
    this.kidJobs.forEach(([bs, re, t, on]) => {
      if (!bs.split('|').includes(band)) return;
      if (isIce && on !== 'name' && !/^Set the table/.test(t)) return;
      if (/^Brown the/.test(t) && !/\b(brown|sear|saut|skillet|taco|bolognese|meat sauce|chili)/i.test(txt)) return; // roasted or cold meat never gets a "brown it" job
      const m = (on === 'name' ? String(r.name || '') : txt).match(re); if (!m) return;
      let w = (m[1] || m[0] || '').trim().toLowerCase();
      if (/\{x\}/.test(t) && (!w || w.length < 3)) return;
      const job = t.replace('{x}', w);
      const nm = String(r.name || '').toLowerCase(), generic = !/\{x\}/.test(t) && re.source === '.' || /^Set the table|^Read the recipe/.test(t);
      const score = on === 'name' ? 4 : generic ? 0 : (w && nm.includes(w.replace(/s$/, '')) ? 3 : re.test(r.name || '') ? 2 : 1);
      if (!out.some(o => o[0] === job)) out.push([job, score, out.length]);
    });
    out.sort((a, b) => b[1] - a[1] || a[2] - b[2]);
    for (let i = 0; i < out.length; i++) out[i] = out[i][0];
    // nothing safe found: jobs that fit any meal
    return out.length ? out : (band === 'teen' ? ['Make the main dish start to finish with a grown-up around'] : band === 'big' ? ['Read the recipe and get every ingredient out first', 'Set the table'] : ['Help gather the ingredients', 'Set the table']);
  },
  starterPlan: [
    ['Day 1', 'Mix 50 g whole wheat (or whole grain einkorn) flour with 50 g lukewarm water in a clean jar. Cover loosely and leave it somewhere warm.'],
    ['Day 2', 'You may see a few bubbles, or nothing yet. That\'s normal. Stir it, cover and wait.'],
    ['Day 3', 'Keep 50 g, toss the rest. Feed 50 g flour + 50 g water. Mark the level with a rubber band.'],
    ['Day 4', 'Same feed: keep 50 g, add 50 g flour + 50 g water. It may smell sour or funky. That\'s normal.'],
    ['Day 5', 'Feed again. Look for bubbles and some rise after a few hours.'],
    ['Day 6', 'Feed again. It\'s getting more predictable.'],
    ['Day 7', 'Feed again. When it doubles within 4 to 8 hours of feeding for two days in a row, it\'s ready to bake with.']
  ],
  discard: ['Discard crackers: spread thin with olive oil and salt, bake at 350°F until crisp.', 'Sourdough pancakes: swap 1 cup of your favorite pancake batter for discard.', 'Waffles: add discard to the batter the night before for extra-crisp waffles.', 'Banana bread: stir ½ cup discard into your usual recipe.', 'Pizza crust: add discard to the dough for a tangy crust.', 'Muffins: replace ½ cup of the liquid and flour with discard.', 'Flatbread: discard + flour + salt, cooked in a hot skillet.', 'Chocolate cake: discard keeps it extra moist.'],
  bakePlan(bake) {
    const B = new Date(bake), h = n => new Date(B.getTime() + n * 3600e3);
    return [[h(-37), 'Feed your starter'], [h(-25), 'Mix the dough (starter should be bubbly and doubled)'], [h(-24), 'Stretch and folds every 30 minutes, 4 times'], [h(-15), 'Shape, then into the fridge overnight'], [h(-1), 'Heat the oven and Dutch oven to 475°F'], [h(0), 'Bake: 20 min lid on, 20 to 25 min lid off'], [h(2), 'Let it cool before slicing']];
  }
};
