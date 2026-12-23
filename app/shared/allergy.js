/* heaps food allergy warnings: compares each person's allergies with a recipe's own words.
   It never says a recipe is safe. It can only point out what it spots, and always says to check labels.
   Tested by .github/sitecheck/allergy_test.js before every publish. */
(function (root) {
  // key: [what to call it, how people write it in an allergy note, words in a recipe that contain it, words that only look like it]
  const NUTS = 'almonds?|walnuts?|pecans?|cashews?|pistachios?|hazelnuts?|filberts?|macadamias?|macadamia nuts?|brazil nuts?|pine nuts?|pignoli|praline|marzipan|frangipane|nutella|gianduja|pesto|amaretto|baklava';
  const G = {
    peanut: ['peanuts', /\bpea-?nuts?\b|\bgroundnuts?\b|(?<!tree |tree-|pine )\bnuts?\b(?! ?meg)/i, 'peanut butter|peanut oil|peanut sauce|peanuts?|groundnuts?|satay|pb&j|pb & j|mixed nuts|(?<!pine |brazil |macadamia |tree )nuts|(?<!pine |brazil |macadamia |tree )nut butter|trail mix', ''],
    treenut: ['tree nuts', new RegExp('\\btree.?nuts?\\b|(?<!pea)(?<!pea-)\\bnuts?\\b|\\b(?:' + NUTS + ')\\b', 'i'), NUTS + '|tree nuts?|mixed nuts|(?<!ground)nuts|nut butter|trail mix', ''],
    milk: ['dairy', /\bdairy\b|\bmilk\b|\blactose\b|\bcheeses?\b|\bcasein\b|\bwhey\b|\bbutter\b(?<!peanut butter)(?<!nut butter)|\byogh?urt\b|\bcream\b/i,
      'sour cream|cream cheese|heavy cream|whipping cream|whipped cream|milk|buttermilk|butter|buttery|ghee|cheeses?|cheesy|cheeseburgers?|cheesecake|cheddar|mozzarella|parmesan|parmigiano|pecorino|romano|asiago|feta|ricotta|provolone|monterey jack|pepper ?jack|colby|mexican blend|gouda|swiss|brie|camembert|queso|cotija|gruyere|gruyère|havarti|muenster|paneer|mascarpone|burrata|goat cheese|blue cheese|gorgonzola|halloumi|velveeta|cream|creamer|creme fraiche|crème fraîche|half[- ]and[- ]half|half & half|yogh?urt|kefir|tzatziki|whey|casein|custard|ice cream|gelato|alfredo|ranch|caesar dressing|quesadillas?|milk chocolate|dulce de leche|condensed milk|whipped topping|pudding|lattes?',
      '(?:almond|oat|soy|soya|coconut|rice|cashew|hemp|pea|flax|macadamia|plant|nut|non-?dairy|dairy-?free|vegan)(?:[- ]based)? (?:milk|creamer|cream|yogh?urt|cheese|butter|ice cream)|coconut (?:milk|cream)s?|(?:peanut|almond|cashew|nut|sunflower|sunbutter|seed|apple|pumpkin|cocoa|shea|cookie) butters?|cream of tartar|butter ?(?:lettuce|beans?)|butternut|butterfl\\w+|creamed corn|(?:dairy|milk|lactose)-?free|swiss chard|romano beans?|cream (?:the|together|until)'],
    egg: ['eggs', /\beggs?\b/i, 'eggs?|egg whites?|egg yolks?|yolks?|mayo|mayonnaise|miracle whip|aioli|meringues?|hollandaise|custard|brioche|challah|egg noodles?|french toast|frittatas?|quiches?|omelet(?:te)?s?|eggnog|tartar sauce|caesar dressing|marshmallow fluff', '(?:vegan|egg-?free|eggless) (?:mayo|mayonnaise|\\w+)|egg (?:replacers?|substitutes?)|flax eggs?|eggplants?|egg-?free'],
    wheat: ['wheat or gluten', /\bwheat\b|\bgluten\b|\bcoeliac\b|\bceliac\b|\bbarley\b|\brye\b/i,
      'flour|bread|breads|breadcrumbs?|bread crumbs?|breaded|panko|toast|croutons?|stuffing|pasta|spaghetti|macaroni|mac and cheese|penne|rigatoni|ziti|rotini|fusilli|farfalle|fettuccine|linguine|lasagna|lasagne|orzo|ravioli|tortellini|gnocchi|vermicelli|noodles?|ramen|udon|soba|couscous|bulgur|farro|semolina|seitan|spelt|einkorn|kamut|durum|barley|malt|rye|wheat|tortillas?|wraps|buns?|bagels?|baguettes?|ciabatta|focaccia|sourdough|pita|pitas|naan|flatbreads?|english muffins?|muffins?|croissants?|biscuits?|crackers?|pretzels?|pizza|dough|pie crusts?|pizza crusts?|graham crusts?|puff pastry|pastry|phyllo|filo|wontons?|dumplings?|egg rolls?|dinner rolls?|hoagie rolls?|sandwich rolls?|crescent rolls?|slider rolls?|pancakes?|waffles?|cakes?|cookies?|brownies?|graham|cereal|granola|soy sauce|teriyaki|hoisin|beer|roux|sandwich(?:es)?|quesadillas?|burritos?|(?:sourdough|einkorn|bubbly|active|levain) (?:starter|discard)|discard starter|cobbler',
      '(?:almond|coconut|rice|corn|oat|tapioca|chickpea|garbanzo|cassava|buckwheat|potato|arrowroot|masa) flours?|corn (?:tortillas?|bread mix)|corn or flour(?! tortilla)|rice (?:noodles?|cakes?|crackers?|vermicelli|paper)|(?:glass|zucchini|shirataki|kelp) noodles?|crab cakes?|buckwheat|(?:gluten|wheat)-?free(?: [\\w-]+){1,3}|(?:gluten|wheat)-?free|tamari|toast(?:ed|ing)?(?: (?:the|them|it|until|in|on|for|over|spices?|nuts|seeds?|sesame|walnuts|pecans|almonds|coconut|pine|rice))|lightly toast(?:ed)?'],
    soy: ['soy', /\bsoya?\b|\bsoybeans?\b|\btofu\b|\bedamame\b/i, 'soy|soya|soy sauce|soybeans?|tofu|edamame|tempeh|miso|tamari|shoyu|teriyaki|hoisin|natto|stir[- ]fry sauce|bouillon', 'soy-?free'],
    fish: ['fish', /(?<!shell)\bfish\b|\bseafood\b|\bsalmon\b|\btuna\b|\bcod\b|\btilapia\b/i, 'fish|salmon|tuna|cod|tilapia|halibut|haddock|pollock|catfish|bass|flounder|sole|trout|mahi(?:[- ]mahi)?|snapper|swordfish|sardines?|anchov(?:y|ies)|herring|mackerel|caviar|roe|lox|seafood|worcestershire|caesar dressing|fish sauce|sushi|surimi|dashi|cioppino', 'swedish fish|goldfish(?: crackers?)?|fish (?:out|it out)|fishing|sole purpose'],
    shellfish: ['shellfish', /\bshell-?fish\b|\bcrustaceans?\b|\bmoll?us[ck]s?\b|\bseafood\b|\bshrimps?\b|\bprawns?\b|\bcrabs?\b|\blobsters?\b|\bclams?\b|\bscallops?\b|\boysters?\b|\bmussels?\b/i, 'shellfish|shrimps?|prawns?|crabs?|crabmeat|lobsters?|crawfish|crayfish|langoustines?|scallops?|clams?|mussels?|oysters?|oyster sauce|squid|calamari|octopus|seafood|surimi|old bay shrimp|cioppino', 'oyster (?:crackers?|mushrooms?)|crab ?apples?|scalloped(?: potatoes)?'],
    sesame: ['sesame', /\bsesame\b|\btahini\b/i, 'sesame|tahini|hummus|houmous|halva|everything bagels?|everything seasoning|za.?atar|benne|baba gan\\w+|falafel|gomasio|furikake', 'sesame-?free'],
    mustard: ['mustard', /\bmustard\b/i, 'mustard|dijon|honey mustard', 'mustard greens'],
    corn: ['corn', /\bcorn\b|\bmaize\b/i, 'corn|cornstarch|corn starch|cornmeal|cornbread|corn syrup|polenta|grits|hominy|masa|popcorn|tortilla chips|nachos?|tamales?|tostadas?|baking powder|sweetcorn', 'corned beef|peppercorns?'],
    redmeat: ['red meat', /\balpha.?gal\b|\bred meat\b/i, 'beef|steaks?|burgers?|hamburgers?|pork|bacon|ham|sausages?|lamb|venison|bison|veal|hot dogs?|brats?|bratwurst|pepperoni|salami|prosciutto|chorizo|pancetta|meatballs?|meatloaf|(?:spare ?|short ?|baby back |pork |beef |country-style )ribs|brisket|gelatin|lard|beef broth|beef stock', '(?:turkey|chicken|veggie|plant-based|black bean|salmon) (?:bacon|ham|sausages?|burgers?|pepperoni|meatballs?|meatloaf|chorizo|hot dogs?)']
  };
  const re = s => new RegExp("(?<![\\w])(?:" + s + ")(?![\\w])", 'gi');
  Object.values(G).forEach(g => { g.hit = re(g[2]); g.not = g[3] ? re(g[3]) : null; });
  // Taste, not allergy. A food in the same phrase as one of these isn't warned about.
  const TASTE = /\b(hates?|dislikes?|picky|doesn.?t (?:like|love|care)|don.?t (?:like|love)|do not like|does not like|not a fan|isn.?t a fan|won.?t eat|will not eat|loves?|likes?|enjoys?|favou?rites?|prefers?|fine with|ok(?:ay)? with|can (?:eat|have))\b/i;
  const ISALL = /allerg|intoleran|sensitiv|celiac|coeliac|anaphyla|epi.?pen|reacts?\b|\bfree\b/i;
  const NONE = /\b(?:no|not|none|without|zero)\b[\w\s]*\ballerg|\boutgrew\b|\boutgrown\b|\bno longer\b|^\s*(?:none|n\/?a|no|nope|nothing)\s*\.?\s*$/i;
  const NOTFOOD = /\b(?:cats?|dogs?|pets?|dander|pollen|hay ?fever|seasonal|bees?|wasps?|stings?|insects?|mosquito(?:es)?|penicillin|amoxicillin|sulfa|ibuprofen|aspirin|codeine|latex|dust|mites?|mold|mould|grass|trees?(?!.?nut)|ragweed|nickel|adhesives?|band-?aids?|feathers?|horses?|medicines?|medications?)\b/gi;
  const FILL = /\b(?:allerg\w*|intoleran\w*|intolerances?|sensitiv\w*|anaphyla\w*|epi.?pens?|carr(?:y|ies)|severe(?:ly)?|serious(?:ly)?|mild(?:ly)?|slight(?:ly)?|very|deathly|highly|a|an|the|to|has|have|is|are|he|she|they|his|her|my|our|no|not|any|all|avoids?|avoiding|can.?t|cannot|eat|eats|have|foods?|only|raw|cooked|products?|of|with|for|from|in|gets?|hives|rash|free|please|must|never|strict(?:ly)?|especially|like|such|as|and|or|also|plus|reacts?|reaction|bad|big|life.?threatening|contact|airborne|trace|traces|kids?|stuff|things?|mostly|some|tested|positive|issues?|problems?|years?|old|vegetarian|vegan|kosher|halal|low|high|spicy|spice|spiciness|sodium|sugar|carbs?|keto|diabetic|healthy|eater|small|portions?|tree|nuts?|new|since|when|if|too|much|well|done)\b/gi;
  const words = s => String(s || '').replace(/[\u2018\u2019]/g, "'");
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  // A food we don't have a group for: match the word itself, singular or plural.
  function own(w) {
    const x = w.toLowerCase().trim(), st = x.replace(/ies$/, 'y').replace(/(?<=[sxz]|ch|sh|o)es$/, '').replace(/(?<!s)s$/, ''), safe = st.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let r = /y$/.test(st) ? safe.slice(0, -1) + '(?:y|ies)' : safe + '(?:s|es)?';
    if (/berry$/.test(st)) r += '|(?:mixed |fresh |frozen )?berries|berry';
    if (/^tomato$/.test(st)) r += '|salsa|ketchup|marinara|pico de gallo|pizza sauce|pasta sauce|spaghetti sauce|enchilada sauce';
    if (/^onion$/.test(st)) r += '|shallots?|scallions?|leeks?|chives?|onion powder';
    if (/^citrus$/.test(st)) r += '|lemons?|limes?|oranges?|grapefruits?|clementines?|mandarins?';
    if (/^chocolate$/.test(st)) r += '|cocoa|cacao|brownies?';
    if (/^coconut$/.test(st)) r += '|coconut \\w+';
    return { label: x, hit: re(r), not: null };
  }
  // "Peanut allergy, hates mushrooms" -> [{key:'peanut'}]
  function parse(note) {
    const out = [], seen = new Set(); let unread = false, taste = false;
    const add = (k, o) => { if (!seen.has(k)) { seen.add(k); out.push(o); } };
    words(note).split(/[,;.\n!()]+|\bbut\b|\s[-\u2013\u2014]\s|\u00B7/i).forEach(c => {
      c = c.trim(); if (!c || NONE.test(c)) { return; }
      const strong = ISALL.test(c), dis = TASTE.test(c) && !strong; let n = 0;
      if (dis) { taste = true; return; }
      let rest = c;
      Object.entries(G).forEach(([k, g]) => { if (g[1].test(c)) { add(k, { key: k, label: g[0], hit: g.hit, not: g.not }); n++; } });
      if (strong) taste = false;
      if (!n && !taste) {
        const nf = NOTFOOD.test(rest); NOTFOOD.lastIndex = 0;
        rest = rest.replace(NOTFOOD, ' ');
        rest.split(/\s+(?:and|or|&|plus|with)\s+|[\/&+:]/i).forEach(p => {
          const w = p.replace(FILL, ' ').replace(/[^a-z\u00C0-\u024F' -]/gi, ' ').replace(/\s+/g, ' ').trim();
          if (w.length > 2 && w.split(' ').length <= 3) { const o = own(w); add('own:' + o.label, Object.assign({ key: 'own' }, o)); n++; }
        });
        if (!n && strong && !nf) unread = true;
      } else if (n) {
        // "peanuts and kiwi": the group is found, so look for other foods beside it
        c.split(/\s+(?:and|or|&|plus)\s+|[\/&+:]/i).forEach(p => {
          if (Object.values(G).some(g => g[1].test(p))) return;
          const w = p.replace(NOTFOOD, ' ').replace(FILL, ' ').replace(/[^a-z\u00C0-\u024F' -]/gi, ' ').replace(/\s+/g, ' ').trim();
          if (w.length > 2 && w.split(' ').length <= 2) { const o = own(w); add('own:' + o.label, Object.assign({ key: 'own' }, o)); }
        });
      }
    });
    return { list: out, unread };
  }
  function find(a, text) {
    let t = words(text); if (a.not) t = t.replace(a.not, ' ~ ');
    const seen = new Map(); (t.match(a.hit) || []).forEach(x => { if (!seen.has(x.toLowerCase())) seen.set(x.toLowerCase(), /^[A-Z][^A-Z]*$/.test(x) && !/^(Mexican|Monterey|Dijon|Worcestershire|Old|Parmesan|Swiss)/.test(x) ? x.toLowerCase() : x); });
    return [...seen.values()].filter((x, i, A) => !A.some(y => y !== x && y.toLowerCase().includes(x.toLowerCase())));
  }
  const ingT = g => typeof g === 'string' ? g : (g && (g.t || g.text || g.name)) || '';
  // r: {name, ingredients|ing, steps}. Returns one entry per person and allergy that shows up.
  function check(r, people) {
    const ings = (r.ingredients || r.ing || []).map(ingT), hits = [], rows = {}, clear = [], unread = [];
    (people || []).forEach(p => {
      const a = parse(p.note); if (a.unread) unread.push({ who: p.name, note: p.note });
      a.list.forEach(x => {
        const w = new Set();
        ings.forEach((t, i) => { const f = find(x, t); if (f.length) { f.forEach(y => w.add(y)); (rows[i] = rows[i] || new Set()).add(p.name); } });
        if (!w.size) find(x, [r.name].concat(r.steps || []).join('. ')).forEach(y => w.add(y));
        if (w.size) hits.push({ who: p.name, what: x.label, words: [...w] }); else clear.push({ who: p.name, what: x.label });
      });
    });
    return { hits, rows: Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, [...v]])), clear, unread, any: hits.length + clear.length + unread.length > 0, empty: !ings.length };
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  // The box at the top of a recipe.
  function box(r, people) {
    const c = check(r, people); if (!c.any) return '';
    const by = l => { const m = new Map(); l.forEach(x => m.set(x.who, (m.get(x.who) || []).concat(x.what))); return [...m].map(([w, t]) => '<b>' + esc(w) + ':</b> ' + esc(and(t))).join(' &middot; '); };
    const un = c.unread.length ? `<p>We couldn’t read this note, so check it yourself: ${c.unread.map(x => '<b>' + esc(x.who) + ':</b> ' + esc(x.note)).join('; ')}</p>` : '';
    if (c.hits.length) return `<div class="algw" role="note"><h3><i aria-hidden="true">!</i>Heads up: allergy</h3>${c.hits.map(h => `<p><b>${esc(h.who)}: ${esc(h.what)}.</b> This recipe has ${esc(and(h.words.slice(0, 5)))}${h.words.length > 5 ? ' and more' : ''}.</p>`).join('')}${un}<small>We can miss things. Always check labels and swaps.</small></div>`;
    return `<div class="algq" role="note">${c.clear.length ? `<p>${by(c.clear)}. ${c.empty ? 'This recipe has no ingredient list, so we can’t check it.' : 'We didn’t spot any in this recipe, but we can miss things. Always check labels.'}</p>` : ''}${un}</div>`;
  }
  // The small tag beside a recipe's name in a list. Remembered, so long lists stay quick.
  const memo = new Map();
  function hitsOf(r, people) { if (!(people || []).some(p => p.note)) return []; const k = JSON.stringify([r.name, r.ingredients || r.ing, r.steps, people.map(p => [p.name, p.note])]); if (!memo.has(k)) { if (memo.size > 800) memo.clear(); memo.set(k, check(r, people).hits); } return memo.get(k); }
  function tag(r, people) { if (!r) return ''; const h = hitsOf(r, people); return h.length ? `<span class="algt">Allergy: ${esc([...new Set(h.map(x => x.who))].join(', '))}</span>` : ''; }
  const API = { parse, check, box, tag };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.HAllergy = API;
  const css = document.createElement('style');
  css.textContent = '.algw{background:#FFE3DA;border:2.5px solid #B23A17;color:#5E1C0A;border-radius:18px;padding:14px 16px;margin:12px 0 14px}.algw h3{font:700 19px/1.2 Fredoka,sans-serif;margin:0 0 8px;display:flex;align-items:center;gap:9px}.algw h3 i{flex:none;width:26px;height:26px;border-radius:50%;background:#B23A17;color:#fff;font:700 17px/26px Fredoka,sans-serif;text-align:center}.algw p{margin:0 0 6px;font-size:16px;line-height:1.4}.algw small{display:block;font-size:14px;line-height:1.4}.algq{border:2px solid color-mix(in srgb,var(--ink) 16%,transparent);border-radius:16px;padding:10px 14px;margin:12px 0 14px;font-size:14.5px;line-height:1.45}.algq p{margin:0}.algq p+p{margin-top:6px}.algt{display:inline-block;background:#FFE3DA;color:#8A2A12;border-radius:8px;padding:2px 8px;font:600 13px/1.35 Fredoka,sans-serif;margin-top:3px}.ringr.algr,.algr{background:#FFE3DA!important;border-radius:10px}.algr em.algn{font-style:normal;font-weight:700;color:#8A2A12}';
  document.head.appendChild(css);
})(typeof window !== 'undefined' ? window : globalThis);
