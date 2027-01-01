/* heaps smart features: the client side. Every smart button in every app goes through HSmart.ask().
   It sends the request to the family's secure server function, which checks the family code,
   counts the use (100 a month, 30-day free trial) and asks the AI. The AI key never touches the phone.
   Tests: add ?smartmock=1 to the URL to get canned answers without the server. */
(function () {
  const FN = 'https://uzqcjoblmkstgtkicatk.supabase.co/functions/v1/heaps-smart';
  const KEY = 'sb_publishable_UWgMDorSEWKQxNP8QiKMAA_34SJjZB1';
  const H = window.Heaps;
  const MOCK = /[?&]smartmock=1/.test(location.search) || window.HSMART_MOCK;
  const msgs = {
    local: 'Smart features work once your family code is set up. Open the invite link from your welcome email.',
    not_ready: 'Smart features are almost ready. Check back soon.',
    trial_over: 'Your 30 free days of smart features are up. Turn them on for $7.99/mo in Settings, or keep using everything else free.',
    cap: "You've used this month's 100 photo and lookup smart uses. They come back on the 1st. Everything else keeps working.",
    budget: "You've used this month's smart features. They come back on the 1st. Everything else keeps working.",
    light_cap: "That's a lot of planning this month! Smart features come back on the 1st. Everything else keeps working.",
    offline: "You're offline. Smart features need a connection.",
    signin: 'Please reopen the app and try again.',
    not_member: 'This phone is not part of the family yet. Open your invite link again.',
    ai_failed: "That didn't work this time. Try again in a minute.",
  };
  const DISCLAIM = 'Smart features are automated (AI) and can be wrong. Double-check, especially allergies, food safety, health, weather and money.';

  async function ask(kind, input) {
    if (MOCK) return mock(kind, input);
    if (!H || !H.vid) throw err('local');
    if (!navigator.onLine) throw err('offline');
    await H.session();
    let r;
    try {
      r = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + H.tok }, body: JSON.stringify({ vault: H.vid, kind, input: (window.HUI && HUI.hasKids && !HUI.hasKids()) ? Object.assign({}, input, { household: 'Adults only, no kids. Speak to them as "you". Never say "family" or mention kids.' }) : input }) });
    } catch (e) { throw err('offline'); }
    let j = {}; try { j = await r.json(); } catch (e) { }
    if (r.status === 403 && j.error === 'not_member') { try { await H.join(); return ask(kind, input); } catch (e) { } }
    if (!r.ok || !j.ok) { if (j.error === 'cap' || j.error === 'budget') setTimeout(() => morePack(j, true), 300); throw err(j.error || 'ai_failed', j); }
    const st = j.status || {}; const ym = new Date().toISOString().slice(0, 7);
    if (j.uses == null) { j.uses = st.month === ym ? (st.uses || 0) : 0; j.trial_start = j.trial_start || st.trial_start || null; j.paid_until = j.paid_until || st.paid_until || null; }
    try { localStorage.setItem('heaps.v1.smartuses', JSON.stringify({ uses: j.uses, cap: j.cap, ref: j.ref, at: Date.now(), trial_start: j.trial_start, paid_until: j.paid_until })); } catch (e) { }
    setTimeout(() => nearCap(j), 900);
    return j; // { result, sources, uses, cap, trial_start, paid_until }
  }
  function err(code, extra) { const e = new Error(msgs[code] || msgs.ai_failed); e.code = code; e.extra = extra; return e; }
  function usage() { try { return JSON.parse(localStorage.getItem('heaps.v1.smartuses')) || null; } catch (e) { return null; } }
  function trialLine() {
    const u = usage(); if (!u) return '\u2728 Smart features are free for 30 days, then $7.99/mo if you want them. Details in Settings.';
    let t = `${u.uses} of ${u.cap} photo and lookup uses this month. Planning doesn\u2019t count.`;
    if (u.trial_start && !u.paid_until) { const left = Math.max(0, 30 - Math.floor((Date.now() - Date.parse(u.trial_start)) / 864e5)); t += ` ${left} free day${left === 1 ? '' : 's'} left.`; }
    return t;
  }
  // Busy overlay with a friendly line while waiting.
  // Long jobs show what's happening, so a 15-second web search never looks stuck.
  const STEPS = {
    nearby: [[0, 'Searching the web for spots near you. This one takes up to 20 seconds.'], [5000, 'Checking hours, links and what each place is like…'], [11000, 'Almost there. Putting your list together…']],
    receipt_photo: [[0, 'Reading every line on your receipt…'], [6000, 'Sorting items into categories…'], [18000, 'Long receipt! Still reading every line…'], [40000, 'Almost there. Big shops take up to a minute.']],
    pack_forecast: [[0, 'Building your packing lists…'], [6000, 'Almost done…']],
    plan_week: [[0, 'Planning your week…'], [6000, 'Almost done…']],
    pantry_photo: [[0, 'Looking at your shelves…'], [4000, 'Counting what’s there…'], [9000, 'Sorting fridge, freezer and pantry…']],
    budget_ask: [[0, 'Got it…']],
    statement_photo: [[0, 'Reading your statement…'], [5000, 'Sorting each line…']],
    goal_plan: [[0, 'Running the numbers…']],
    budget_checkin: [[0, 'Looking at your month…'], [4000, 'Finding the good news first…']],
    conf_photo: [[0, 'Reading your confirmation…'], [5000, 'Pulling out codes, dates and addresses…']],
    trip_days: [[0, 'Planning your days…'], [6000, 'Leaving room for naps and downtime…']],
    travel_day: [[0, 'Working back from departure…']],
    trip_ask: [[0, 'Thinking…']],
    camp_menu: [[0, 'Planning the camp menu…'], [6000, 'Putting cold stuff first…']],
    camp_spot: [[0, 'Looking up the campground…'], [5000, 'Reading camper reviews…'], [12000, 'Finding the best sites for your setup…']],
    camp_conditions: [[0, 'Checking fire rules and alerts. This one takes up to 20 seconds.'], [6000, 'Reading the forest service and park pages…'], [12000, 'Almost done…']],
    camp_day: [[0, 'Planning a relaxed camp day…']],
    appliance: [[0, 'Looking at the buttons…'], [4000, 'Finding the model…'], [9000, 'Working out the settings…']],
    plan_day: [[0, 'Reading your day…'], [4000, 'Starting the slow things first…'], [10000, 'Fitting it around your plans…'], [18000, 'Writing out the recipes…']],
    recipe_transform: [[0, 'Rewriting your recipe…'], [6000, 'Almost done…']],
    recipe_new: [[0, 'Writing your recipe…'], [5000, 'Measuring everything out…'], [11000, 'Almost there…']],
  };
  function busy(text, kind) {
    const d = document.createElement('div'); d.className = 'sm-busy';
    d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite');
    d.innerHTML = `<div><i></i><b>${text || 'Thinking…'}</b><small>Smart feature ✨</small></div>`;
    document.body.appendChild(d);
    const sm = d.querySelector('small'), timers = (STEPS[kind] || []).map(([ms, t]) => setTimeout(() => { sm.textContent = t; }, ms));
    return () => { timers.forEach(clearTimeout); d.remove(); };
  }
  async function run(kind, input, text) {
    const done = busy(text, kind);
    try { return await ask(kind, input); }
    catch (e) { (window.HUI ? HUI.toast : alert)(e.message); throw e; }
    finally { done(); }
  }

  // Canned answers for tests (no server, no cost).
  function mock(kind, input) {
    input = Object.assign({ recipes: [{}], slots: ['d'], cats: ['Groceries'] }, input || {});
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const R = {
      recipe_new: { name: 'Honey garlic chicken and rice', serves: '4', time: '30 min', tags: ['dinner', 'easy', 'kid favorite'], ingredients: ['1.5 lb chicken thighs', '1 cup rice', '3 tbsp honey', '3 tbsp soy sauce', '3 cloves garlic', '1 bag frozen broccoli'], steps: ['Start the rice.', 'Brown the chicken, about 6 minutes a side.', 'Stir in honey, soy and garlic and simmer 3 minutes.', 'Steam the broccoli and serve it all over rice.'], note: '' },
      recipe_transform: { name: (input.recipe && input.recipe.name || 'Recipe') + ' (dairy-free)', serves: '4', ingredients: ['1 lb ground turkey', '8 corn tortillas', '1 avocado', 'Salsa'], steps: ['Brown the turkey with taco spices.', 'Warm the tortillas.', 'Top with avocado and salsa.'], changes: ['Swapped cheese for avocado', 'Skipped sour cream'], still_need: ['Avocado'] },
      pantry_photo: { items: [{ name: 'Eggs', qty: 12, place: 'Fridge' }, { name: 'Butter', qty: 2, place: 'Fridge' }, { name: 'Whole milk', qty: 1, place: 'Fridge' }, { name: 'Shredded cheddar', qty: 1, place: 'Fridge' }, { name: 'Greek yogurt', qty: 3, place: 'Fridge' }], note: '' },
      budget_ask: { reply: 'Added $42 to Kids for school supplies.', actions: [{ type: 'spend', amount: 42, cat: (input.cats || ['Groceries'])[0], note: 'Target, school supplies', date: input.today }] },
      statement_photo: { lines: [{ date: (input.year || 2026) + '-12-01', description: 'Safeway', amount: 84.12, cat: (input.cats || ['Groceries'])[0], recurring: false }, { date: (input.year || 2026) + '-12-02', description: 'Netflix', amount: 15.49, cat: (input.cats || ['Fun'])[0], recurring: true }, { date: (input.year || 2026) + '-12-03', description: 'Shell gas', amount: 52.3, cat: (input.cats || ['Gas'])[0], recurring: false }], note: '' },
      conf_photo: { items: [{ kind: 'flight', title: 'Alaska Airlines, RDM to OGG', code: 'HXQ7RL', date: (input.year || 2027) + '-01-12', time: '08:05', end_date: '', address: '', phone: '', site: '', notes: 'Seats 14A, 14B, 14C' }], note: '' },
      trip_days: { days: (input.days || []).map(d => ({ date: d, items: input.rainy ? [{ time: '10:00', title: 'Aquarium or museum morning', note: 'Indoors and easy with little kids', kind: 'rainy' }, { time: '13:00', title: 'Lunch and rest at the condo', note: '', kind: 'rest' }, { time: '16:00', title: 'Movie and popcorn night in', note: '', kind: 'rest' }] : [{ time: '09:00', title: 'Beach morning near the condo', note: 'Go early before it gets hot', kind: 'outdoors' }, { time: '12:30', title: 'Lunch and nap time', note: '', kind: 'rest' }, { time: '16:00', title: ((input.places || [])[0] || {}).name || 'Pool time', note: '', kind: 'fun' }] })), tip: 'Mornings are best for little kids. Keep afternoons light.' },
      travel_day: { title: 'Flight day', steps: [{ time: '04:45', what: 'Wake up, quick breakfast', note: 'Kids can stay in pajamas' }, { time: '05:15', what: 'Last bags in the car, car seats in', note: '' }, { time: '05:30', what: 'Leave for the airport', note: '' }, { time: '06:00', what: 'Park and check bags', note: '' }, { time: '06:30', what: 'Through security, snacks and bathroom', note: '' }, { time: '07:35', what: 'Boarding', note: 'Families can board early' }], tips: ['Pack a change of clothes for each kid in your carry-on.'] },
      trip_ask: { reply: 'For a rainy afternoon with little kids, an indoor spot close to where you\u2019re staying keeps it easy. Check hours the day before.', ideas: ['Aquarium or museum', 'Library story time', 'Movie and popcorn at the rental'] },
      camp_menu: { meals: [{ day: 1, slot: 'd', name: 'Foil packet tacos', ingredients: ['Ground beef, browned at home', 'Tortillas', 'Cheese', 'Salsa'], prep_home: 'Brown the meat and freeze it flat', no_cooler: false }, { day: 2, slot: 'b', name: 'Pancakes and bacon', ingredients: ['Pancake mix in a squeeze bottle', 'Bacon', 'Syrup'], prep_home: 'Mix dry pancake mix in a bottle', no_cooler: false }, { day: 2, slot: 'l', name: 'Wraps and fruit', ingredients: ['Tortillas', 'Deli turkey', 'Apples'], prep_home: '', no_cooler: false }, { day: 2, slot: 'd', name: 'Chili mac', ingredients: ['Canned chili', 'Pasta', 'Cheese'], prep_home: '', no_cooler: true }, { day: 1, slot: 's', name: "S'mores", ingredients: ['Graham crackers', 'Marshmallows', 'Chocolate'], prep_home: '', no_cooler: true }], shopping: ['Ground beef', 'Tortillas', 'Cheese', 'Salsa', 'Pancake mix', 'Bacon', 'Syrup', 'Deli turkey', 'Apples', 'Canned chili', 'Pasta', 'Graham crackers', 'Marshmallows', 'Chocolate'], tip: 'Freeze the taco meat flat. It doubles as an ice pack.' },
      camp_conditions: { fire: 'Campfires are allowed in established fire rings right now. Restrictions can change fast in summer.', alerts: ['Day-use area closed for maintenance'], weather: 'Clear, highs in the 70s, lows near 40.', checked: new Date().toISOString().slice(0, 10), note: 'Call the campground or ranger station the day before to confirm.' },
      camp_spot: { area: 'Sublimity, Oregon', shade: 'Tall firs, mostly shady', water: 'Spigots in each loop', bathrooms: 'Flush toilets and showers', cell: 'Spotty. Download maps before you go.', sites: 'The B loop has the most tent sites with shade and is close to the showers. Trailers over 30 ft fit best in the A loop pull-throughs. Sites along the main road get car noise.', booking: 'Opens 6 months ahead on the state parks reservation site.', notes: 'Trail of Ten Falls starts near the day-use area. Bring bug spray in June.', unsure: [] },
      camp_day: { title: 'Easy day at camp', steps: [{ time: '07:30', what: 'Coffee and pancakes', note: '' }, { time: '09:00', what: 'Short hike to the lake', note: 'Bring snacks and water' }, { time: '12:00', what: 'Lunch at camp', note: '' }, { time: '13:00', what: 'Quiet time in the tent', note: 'Little kids rest' }, { time: '15:00', what: 'Creek play and collecting firewood', note: '' }, { time: '17:30', what: 'Dinner and cleanup', note: '' }, { time: '19:30', what: "S'mores by the fire", note: '' }, { time: '21:00', what: 'Lights out', note: '' }], tips: ['Fill water jugs in the morning.'] },
      goal_plan: { monthly: 250, months: 10, fits: true, headline: 'Put $250 a month toward it and you get there by October.', ideas: ['Sell the outgrown kids gear in one weekend', 'Pause one streaming service until the trip', 'Put birthday cash from grandparents straight in'] },
      budget_checkin: { headline: 'A solid month: groceries came in under, and the trip fund grew.', wins: ['Groceries $38 under target', 'Added $200 to the Montreal fund'], watch: ['Eating out is $45 over'], ideas: ['Plan two easy freezer dinners for busy nights', 'Move coffee runs to Fridays only', 'Use the pantry list before the next big shop'], subscriptions: ['Netflix $15.49', 'Hulu $9.99'] },
      appliance: { appliance: { type: 'Slow cooker', brand: '', model: '6-quart programmable', nickname: 'Slow cooker', controls: ['High', 'Low', 'Warm', 'Timer up/down', 'Start/Stop'] }, title: 'Chili in your slow cooker', steps: ['Brown the onions on the stove first for more flavor (optional).', 'Add everything to the pot and stir.', 'Press High, then use the arrows to set 4 hours. Press Start.', 'It switches to Warm on its own when the time is up.'], settings: [{ name: 'High', what: 'About twice as fast as Low. 4 hours for chili.' }, { name: 'Low', what: 'Gentle all day. 7 to 8 hours for chili.' }, { name: 'Warm', what: 'Holds food hot. Not for cooking.' }], tips: ['Keep the lid on. Each peek adds about 20 minutes.', 'Fill it half to two-thirds full for even cooking.'], note: 'Check your manual if your model looks different.' },
      plan_day: { title: 'Cookie day and pizza night', note: 'Dough goes in first so it can rise while you are out.', timeline: [{ time: '9:30 AM', task: 'Mix the pizza dough', detail: 'Mix, cover and leave it on the counter. It rises while you are out.', kind: 'cook', recipe: 'Sourdough pizza night' }, { time: '9:50 AM', task: 'Make the cookie dough', detail: 'Mix and chill 30 minutes so the cookies hold their shape.', kind: 'cook', recipe: 'Sugar cookies' }, { time: '10:20 AM', task: 'Dough chills', detail: 'Wash the bowls while you wait.', kind: 'wait', recipe: '' }, { time: '10:50 AM', task: 'Roll, cut and bake', detail: 'Bake 8 to 10 minutes per tray.', kind: 'cook', recipe: 'Sugar cookies' }, { time: '12:15 PM', task: 'Make the frosting', detail: 'Cover it so it stays soft.', kind: 'cook', recipe: 'Sugar cookies' }, { time: '1:00 PM', task: 'Haircut and errands', detail: 'Cookies cool, dough rises.', kind: 'away', recipe: '' }, { time: '4:00 PM', task: 'Heat the oven to 500°F', detail: 'With the stone inside, 45 minutes.', kind: 'cook', recipe: '' }, { time: '4:15 PM', task: 'Frost the cookies', detail: 'Set them out on a platter.', kind: 'cook', recipe: 'Sugar cookies' }, { time: '4:45 PM', task: 'Stretch and top the pizzas', detail: 'Sauce thin, cheese edge to edge.', kind: 'cook', recipe: 'Sourdough pizza night' }, { time: '5:00 PM', task: 'Guests arrive', detail: 'First pizza goes in.', kind: 'event', recipe: '' }], recipes: [{ name: 'Sugar cookies', serves: '24 cookies', time: '1 hr plus chilling', tags: ['dessert'], ingredients: ['1 cup butter, softened', '1 cup sugar', '1 egg', '2 tsp vanilla', '3 cups flour', '1/2 tsp baking powder', '1/2 tsp salt'], steps: ['Cream butter and sugar.', 'Beat in egg and vanilla.', 'Mix in dry ingredients.', 'Chill 30 minutes, roll, cut and bake at 350°F 8 to 10 minutes.'] }], need: ['Powdered sugar', 'Sprinkles'] },
      plan_week: { meals: (input.days || []).flatMap((d, i) => (input.slots || ['d']).map(sl => sl === 'd' ? { date: d, slot: 'd', recipe_id: (input.recipes[i % input.recipes.length] || {}).id } : { date: d, slot: sl, text: sl === 'b' ? 'Yogurt and fruit' : sl === 'l' ? 'Sandwiches' : 'Popcorn' })), extras: [{ text: 'Sprinkles', for: 'cookie decorating' }, { text: 'Powdered sugar', for: 'cookie decorating' }], note: 'Saturday stays easy so the cookie decorating gets the spotlight.' },
      ask_kitchen: input.chat && !input.image ? (() => { const d = new Date(); d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7)); const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); return { reply: 'Here you go: an easy sheet pan dinner for Friday, and ice cream on your list every Friday.', actions: [{ type: 'add_meal', date: iso, slot: 'd', name: 'Sheet pan chicken and potatoes', recipe: { name: 'Sheet pan chicken and potatoes', serves: '4', ingredients: ['1.5 lb chicken thighs', '1.5 lb baby potatoes, halved', '2 tbsp olive oil', '1 tsp salt', '1 tsp garlic powder'], steps: ['Heat the oven to 425\u00B0F.', 'Toss everything on a sheet pan.', 'Roast 35 minutes, until the chicken reaches 165\u00B0F.'], tags: ['dinner', 'easy'] } }, { type: 'repeat_item', text: 'Ice cream', store: (input.context && input.context.stores || ['Groceries'])[0], weekday: 5 }] }; })() : input.image ? { reply: 'That says 1\u2153 cups of milk: a 1 with a small \u2153 beside it, in front of the cup.', actions: [] } : { reply: 'Done! Ice cream lands on your list every Friday.', actions: [{ type: 'repeat_item', text: 'Ice cream', store: (input.context && input.context.stores || ['Groceries'])[0], weekday: 5 }] },
      receipt_photo: { store: 'Fred Meyer', date: null, lines: [{ name: 'Bananas', price: 2.14 }, { name: 'Tortillas 20ct', price: 4.29 }, { name: 'Paper towels 6pk', price: 9.99 }], tax: 0, total: 16.42 },
      pack_forecast: { lists: { Everyone: ['Rain jackets', 'Sunscreen', 'Swimsuits'], Jamie: ['Warm layer', 'Sandals'], Sam: ['Hat', 'Hiking shoes'] }, tip: 'Saturday looks wet, so pack rain gear on top.' },
      nearby: { places: [{ name: 'Example Shave Ice', type: 'food', why: 'Kid favorite, 5 minutes away.', free: false, url: 'https://example.com' }, { name: 'Example Beach Park', type: 'outdoors', why: 'Tide pools for ages 4 to 10.', free: true, url: 'https://example.com' }], safety: input.kind === 'camp' ? 'Spotty cell signal. Nearest ranger station is 6 miles away.' : null, note: 'Example results for testing.' },
    };
    return wait(500).then(() => ({ ok: true, result: R[kind] || {}, sources: [{ url: 'https://example.com', title: 'Example source' }], uses: 3, cap: 100, trial_start: new Date().toISOString(), paid_until: null }));
  }

  // Styles for the busy overlay, sources list and smart buttons.
  const css = document.createElement('style');
  css.textContent = `.sm-busy{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.28);display:grid;place-items:center}
.sm-busy>div{background:var(--bg,#fff);border-radius:22px;padding:22px 26px;display:grid;justify-items:center;gap:8px;box-shadow:0 10px 30px rgba(0,0,0,.2);text-align:center;max-width:80vw}
.sm-busy i{width:34px;height:34px;border-radius:50%;border:4px solid color-mix(in srgb,var(--a,#e8553d) 25%,transparent);border-top-color:var(--a,#e8553d);animation:smspin 0.9s linear infinite}
.sm-busy b{font:600 17px Fredoka,system-ui,sans-serif}.sm-busy small{opacity:.7;font-size:14px;line-height:1.35;max-width:260px}
@keyframes smspin{to{transform:rotate(360deg)}}
.btn.smb{background:linear-gradient(135deg,var(--a),color-mix(in srgb,var(--a) 60%,#7b5cff));color:#fff}
.sm-src{font-size:12.5px;opacity:.75;margin-top:8px}.sm-src a{color:inherit}
.sm-dis{font-size:12px;opacity:.6;margin-top:10px}`;
  document.head.appendChild(css);

  function sourcesHTML(src) { if (!src || !src.length) return ''; const e = window.HUI ? HUI.esc : (s => s); return `<p class="sm-src">Sources: ${src.slice(0, 6).map(s => `<a href="${e(s.url)}" target="_blank" rel="noopener">${e((s.title || s.url).slice(0, 40))}</a>`).join(' · ')}</p>`; }

  // 100 more uses: a reminder at 90, and an offer when the month's uses run out.
  const PACK = { price: '$7.99', n: 100 };
  function packHref(ref) {
    if (window.HEAPS_MORE_LINK) return window.HEAPS_MORE_LINK;
    return 'mailto:hello@threebeau.com?subject=' + encodeURIComponent('100 more smart uses') + '&body=' + encodeURIComponent('Please add 100 more smart uses for this month.\n\nFamily ref: ' + (ref || '') + '\n');
  }
  function morePack(j, out) {
    if (!window.HUI) return; const ref = (j && j.ref) || (usage() || {}).ref || '';
    HUI.sheet(`<h2>${out ? 'You\u2019ve used this month\u2019s smart uses' : 'Heads up: ' + (j.uses) + ' of ' + (j.cap) + ' smart uses'}</h2><p style="margin:0 0 10px">${out ? 'They come back on the 1st, and everything else in your app keeps working.' : 'Photos and lookups count toward your monthly ' + (j.cap) + '. Planning and typing don\u2019t.'} Need more before then?</p>
      <div class="card soft" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><b class="f" style="font-size:18px">${PACK.n} more this month</b><small style="display:block;opacity:.7">One-time ${PACK.price}. No subscription change.</small></div><b class="f" style="font-size:22px">${PACK.price}</b></div>
      <a class="btn w a" href="${packHref(ref)}" target="_blank" rel="noopener" style="margin-top:12px;text-align:center;display:block;text-decoration:none">Get ${PACK.n} more</a><button class="btn w ghost" id="nn" style="margin-top:8px">${out ? 'I\u2019ll wait for the 1st' : 'Not now'}</button>
      <p class="note" style="margin-top:8px">${ref ? 'Your family ref: <b>' + ref + '</b>. ' : ''}We add them within one business day.</p>`, (s, close) => { s.querySelector('#nn').onclick = close; });
  }
  function nearCap(j) {
    if (!j || !j.cap || j.uses == null) return; const left = j.cap - j.uses, ym = new Date().toISOString().slice(0, 7), key = 'heaps.v1.capwarn';
    if (left > 10 || left <= 0) return; let seen = {}; try { seen = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { }
    if (seen[ym + ':' + j.cap]) return; seen[ym + ':' + j.cap] = 1; try { localStorage.setItem(key, JSON.stringify(seen)); } catch (e) { }
    morePack(j, false);
  }
  // Pick a photo, shrink it and run a photo kind. Resolves with the result, or null if cancelled or failed.
  function shrinkImg(file) {
    return new Promise((ok, no) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.8).split(',')[1]); };
      img.onerror = () => { URL.revokeObjectURL(url); no(new Error('img')); }; img.src = url;
    });
  }
  function snap(kind, input, text) {
    return new Promise(done => {
      const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.style.display = 'none'; document.body.appendChild(f);
      f.onchange = async () => { const file = f.files && f.files[0]; f.remove(); if (!file) return done(null);
        let data; try { data = await shrinkImg(file); } catch (e) { window.HUI && HUI.toast("We couldn't open that photo. Try another one."); return done(null); }
        try { done(await run(kind, Object.assign({}, input || {}, { image: { data, media_type: 'image/jpeg' } }), text)); } catch (e) { done(null); } };
      f.click();
    });
  }
  window.HSmart = { ask, run, snap, morePack, usage, trialLine, busy, sourcesHTML, DISCLAIM, mock: !!MOCK };
})();
