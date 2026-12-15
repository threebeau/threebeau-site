/* heaps wonder layer: a Wonder of the day, a shared Good Things jar, saved kid questions,
   and a few small joy tools for each app. Optional, one tap, never a chore. */
(function () {
  const H = window.Heaps, U = () => window.HUI, J = () => window.HJoy;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fmt = iso => { const [y, m, d] = String(iso).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  const set = () => H.setting('fam.joy') || {};
  const on = () => !set().off;
  const people = () => { try { return U().people(); } catch (e) { return []; } };
  const kids = () => people().filter(p => { const a = U().age ? U().age(p) : null; return a != null && a < 18; });
  const pick = (arr, n) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };

  // ---------- Wonder libraries: [question, answer]. Short, true and kid-friendly. ----------
  const ALL = [
    ['How many hearts does an octopus have?', 'Three! Two pump blood to the gills and one pumps it to the rest of the body.'],
    ['Which planet has a day longer than its year?', 'Venus. It spins so slowly that one turn takes longer than one trip around the sun.'],
    ['How do butterflies taste their food?', 'With their feet. They have taste sensors on their legs, so they can taste a flower just by landing on it.'],
    ['What do you call a group of flamingos?', 'A flamboyance. A big, pink, fancy name for a big, pink, fancy group.'],
    ['Can a hummingbird fly backward?', 'Yes. Hummingbirds are the only birds that can fly backward, and they can hover in place, too.'],
    ['Is lightning hotter than the sun?', 'A lightning bolt can be about five times hotter than the surface of the sun, but only for a split second.'],
    ['Why do snowflakes have six sides?', 'Water molecules lock together in a six-sided pattern when they freeze, so every snowflake grows six arms.'],
    ['What shape is wombat poop?', 'Cubes! Wombats are the only animals known to make square poop, which stays put on rocks and logs.'],
    ['Does the Eiffel Tower grow in summer?', 'Yes, by about 6 inches. Metal expands in the heat and shrinks back in the cold.'],
    ['Are there more trees on Earth or stars in our galaxy?', 'Trees! Scientists estimate about 3 trillion trees, and a few hundred billion stars in the Milky Way.'],
    ['Do babies have more bones than grown-ups?', 'Yes. Babies are born with about 300 bones, and some fuse together as they grow, ending at 206.'],
    ['Were sharks around before trees?', 'Yes. Sharks were swimming in the ocean millions of years before the first trees grew.'],
    ['How many times does your heart beat in a day?', 'About 100,000 times. Put your hand on your chest and count for 10 seconds!'],
    ['Why is the sky blue?', 'Sunlight has every color in it. The air scatters blue light the most, so blue bounces all over the sky.'],
    ['How does a caterpillar become a butterfly?', 'Inside its chrysalis, its body breaks down into a kind of soup and rebuilds into a butterfly.']
  ];
  const LIB = {
    kitchen: [
      ['Why does bread rise?', 'Yeast are tiny living things. They eat the sugar in dough and breathe out bubbles of gas, and stretchy gluten traps the bubbles so the dough puffs up.'],
      ['Why does popcorn pop?', 'Each kernel has a little water inside. When it heats up, the water turns to steam, the pressure bursts the shell, and the starch puffs out.'],
      ['Is a tomato a fruit or a vegetable?', 'A fruit, because it grows from a flower and holds seeds. But in 1893 the U.S. Supreme Court called it a vegetable for tax rules.'],
      ['Why do apples turn brown after you cut them?', 'Air reacts with something inside the apple. A squeeze of lemon juice slows it down.'],
      ['Where does cinnamon come from?', 'It’s tree bark! The inner bark of the cinnamon tree curls into those little rolls as it dries.'],
      ['How does shaking cream make butter?', 'Shaking makes the tiny drops of fat bump and stick together until they clump into butter, leaving buttermilk behind.'],
      ['Is a banana a berry?', 'Yes, to a scientist. And a strawberry is not! Berries grow from one flower with seeds inside.'],
      ['Were carrots always orange?', 'No. Long ago, carrots were mostly purple or yellow. Orange carrots became popular in the Netherlands in the 1600s.'],
      ['Where does chocolate come from?', 'Cacao beans, which grow in pods right on the trunk of the cacao tree. The Maya and Aztecs drank it as a bitter drink.'],
      ['Why does sourdough taste sour?', 'The wild yeast and friendly bacteria in a starter make acids, the same kind of sour you taste in yogurt and vinegar.'],
      ['Why do old eggs float?', 'As an egg ages, a little air pocket inside it grows. A big enough pocket makes the egg float.'],
      ['Is a peanut a nut?', 'Nope. Peanuts are legumes, like beans and peas, and they grow underground.'],
      ['How did people make ice cream before freezers?', 'They packed ice and salt around the cream. Salt makes the icy water colder than plain ice, cold enough to freeze the cream.'],
      ['How long does a pineapple take to grow?', 'About two years for one pineapple. Every pineapple you eat is a little patient miracle.'],
      ['Where does vanilla come from?', 'The pod of an orchid flower. In most places, each flower has to be pollinated by hand.'],
      ['How many people eat rice?', 'Rice is an everyday food for more than half the people on Earth.'],
      ['Why do onions make you cry?', 'Cutting an onion lets out a gas that stings your eyes, so your eyes make tears to wash it away. A cold onion makes less of it.'],
      ['How old are noodles?', 'Very old! A bowl of noodles about 4,000 years old was found in China.'],
      ['Why does honey last so long?', 'Honey has so little water and so much sugar that germs can’t grow in it. Jars thousands of years old have been found.']
    ],
    budget: [
      ['Why do we call a dollar a buck?', 'One popular idea: in the 1700s, people traded deerskins, called buckskins, like money.'],
      ['What is paper money made of?', 'U.S. bills are mostly cotton and linen, not paper. That’s why they survive the washing machine.'],
      ['When were the first coins made?', 'About 2,600 years ago in Lydia, in what is now Turkey. They were made of a gold and silver mix.'],
      ['Who used paper money first?', 'China, about 1,000 years ago.'],
      ['What is compound interest?', 'When your savings earn a little extra, and then that extra earns extra, too. It grows like a snowball rolling downhill.'],
      ['Where is money made in the U.S.?', 'Coins come from the U.S. Mint. Bills are printed by the Bureau of Engraving and Printing in Washington, D.C., and Fort Worth, Texas.'],
      ['How long does a dollar bill last?', 'About six or seven years of being spent, folded and stuffed in pockets before it wears out.'],
      ['What did people use before money?', 'They traded, or bartered: eggs for a basket, wool for grain. Money made trading easier.'],
      ['Who is on the $100 bill?', 'Benjamin Franklin, and he was never a president.'],
      ['Have shells ever been money?', 'Yes. Cowrie shells were used as money in parts of Africa and Asia for hundreds of years.'],
      ['What does the word budget come from?', 'An old French word, bougette, meaning a small leather bag for carrying money.'],
      ['Why does a bank pay you to save?', 'The bank lends your savings to other people and pays you a little, called interest, for letting it use your money.'],
      ['Does giving make people happier?', 'Studies have found people often feel happier spending money on others than on themselves.'],
      ['What is opportunity cost?', 'Every choice means giving something else up. If you buy the toy, the cost is also the ice cream you can’t buy.'],
      ['What were the first credit cards?', 'The first card for many different stores was the Diners Club card in 1950, made for paying at restaurants.']
    ],
    trips: [
      ['Why does the moon seem to follow the car?', 'It’s so far away that its spot in the sky barely changes, while trees and signs close by zip past.'],
      ['Why do your ears pop in the mountains?', 'Air pressure changes as you go up or down. A tiny tube in your ear opens to even it out, and pop!'],
      ['Why are sunsets orange and red?', 'At sunset, light travels through much more air. The blue gets scattered away, leaving warm oranges and reds.'],
      ['Which way do interstate highways run?', 'Even numbers usually run east and west, like I-84. Odd numbers usually run north and south, like I-5.'],
      ['Why do we have time zones?', 'In 1883, railroads set up standard time zones in the U.S. so train schedules made sense.'],
      ['How far away is the horizon?', 'For a grown-up standing on flat ground, about 3 miles. Climb higher and you can see farther.'],
      ['Why is there snow on mountains in summer?', 'Air gets colder as you go up, about 3 to 4 degrees for every 1,000 feet.'],
      ['What is the longest road in the U.S.?', 'U.S. Route 20, about 3,365 miles, from Boston all the way to Newport, Oregon.'],
      ['What is the deepest lake in the U.S.?', 'Crater Lake in Oregon, almost 2,000 feet deep. It formed in the bowl of an old volcano.'],
      ['How does GPS know where you are?', 'Satellites about 12,500 miles up send out time signals. Your phone compares them to figure out exactly where you are.'],
      ['Why do bridges have little gaps in them?', 'Metal and concrete grow in the heat and shrink in the cold. The gaps give them room to move.'],
      ['How do you make a rainbow happen?', 'Stand with the sun behind you and rain or a sprinkler in front. Sunlight bends inside each drop and splits into colors.'],
      ['How long is the Pacific Crest Trail?', 'About 2,650 miles, from Mexico to Canada, through California, Oregon and Washington.']
    ],
    camp: [
      ['Can crickets tell the temperature?', 'Count a cricket’s chirps for 14 seconds and add 40. That’s close to the temperature in Fahrenheit.'],
      ['Why do stars twinkle?', 'Moving air bends their light on its way to your eyes. Planets usually shine steady.'],
      ['Why does a campfire crackle and pop?', 'Water and sap inside the wood turn to steam and burst out.'],
      ['Why do pine cones open and close?', 'They close when it’s wet and open when it’s dry, to let their seeds fly on dry, windy days.'],
      ['How can you tell a tree’s age?', 'Count the rings in its stump. Most trees grow one ring each year.'],
      ['Why do leaves change color in fall?', 'The green fades away. The yellows were hiding there all along, and the reds are made fresh in fall.'],
      ['How far can an owl turn its head?', 'About 270 degrees, almost all the way around.'],
      ['Does moss always grow on the north side of trees?', 'No! Moss grows wherever it’s shady and damp, so it’s not a reliable compass.'],
      ['What is a shooting star?', 'A tiny bit of space dust, often smaller than a grain of sand, burning up high in the air.'],
      ['How do you find the North Star?', 'Find the Big Dipper. Follow the two stars at the end of its cup up and out to a bright star. That’s Polaris.'],
      ['What is the Milky Way?', 'Our own galaxy! That cloudy stripe across a dark sky is billions of stars seen from inside.'],
      ['Why do marshmallows turn golden?', 'Heat turns the sugar brown and toasty. That’s caramelizing.'],
      ['Where does a woodpecker keep its long tongue?', 'Wrapped around the inside of its skull, like a built-in seatbelt.'],
      ['How old is starlight?', 'Some of the starlight you see tonight left its star hundreds of years ago.']
    ],
    baby: [
      ['What made you smile today?', 'Write it down. These little moments are the ones you’ll want to remember.'],
      ['Who helped you this week?', 'A meal, a text, a nap you got to take. Add them to your thank-you list.'],
      ['What tiny thing do you never want to forget?', 'A sound, a smell, a little face. Save it as a small wonder.'],
      ['What would you tell your baby about today?', 'Start a letter. A few lines now become a treasure later.'],
      ['What are you proud of yourself for today?', 'Even if it was just getting through it. That counts.']
    ]
  };
  LIB.homeschool = ALL; LIB.music = ALL;
  function libFor(app) { return (LIB[app] || []).concat(app === 'baby' ? [] : ALL); }
  let shift = 0;
  function wonderFor(app) { const L = libFor(app), d = new Date(), doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); return L[(doy + shift) % L.length]; }

  // ---------- Good Things jar (shared across every app) ----------
  const goods = () => H.list('fam.good').sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b._c || 0) - (a._c || 0));
  const weekStart = () => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function goodSheet(app, preset) {
    const ps = people();
    const list = () => { const g = goods(), wk = g.filter(x => x.date >= weekStart()); return (wk.length ? `<p class="lbl2">This week</p><div class="card soft">${wk.map(row).join('')}</div>` : '') + (g.length > wk.length ? `<button class="btn w ghost" id="gyr" style="margin-top:8px">Look back on the year (${g.length})</button>` : ''); };
    const row = x => `<div class="row"><div class="gr">${esc(x.text)}<small>${fmt(x.date)}${x.who ? ' · ' + esc(x.who) : ''}</small></div><button class="ib" data-gdel="${x.id}" aria-label="Remove" style="width:32px;height:32px;font-size:13px">&#10005;</button></div>`;
    U().sheet(`<h2 style="margin-top:0">\u{1FAD9} Good things</h2><p class="note" style="margin-bottom:10px">Save a good moment as it happens. Every Sunday you get a little look back.</p>
      <label class="fld"><input id="gt" placeholder="${esc(preset || 'Millie made the pancakes all by herself')}" maxlength="140" autocomplete="off"></label>
      ${ps.length ? `<div class="chips" id="gwho" style="margin-bottom:10px">${ps.map(p => `<button type="button" class="pill" data-w="${esc(p.name)}">${esc(p.name)}</button>`).join('')}<button type="button" class="pill" data-w="All of us">All of us</button></div>` : ''}
      <button class="btn w a" id="gsv">Add to the jar</button><div id="glist" style="margin-top:14px">${list()}</div>`, (s, close) => {
      const t = s.querySelector('#gt'); setTimeout(() => t.focus(), 250);
      const save = () => { const v = t.value.trim(); if (!v) return U().toast('Type a good thing first'); const w = s.querySelector('#gwho .on'); H.put('fam.good', { text: v.slice(0, 140), who: w ? w.dataset.w : '', date: today(), app }); t.value = ''; J() && J().tick(s.querySelector('#gsv')); s.querySelector('#glist').innerHTML = list(); U().toast('In the jar ✨'); };
      s.querySelector('#gsv').onclick = save; t.onkeydown = e => { if (e.key === 'Enter') save(); };
      s.addEventListener('click', e => { const w = e.target.closest('#gwho [data-w]'); if (w) { const was = w.classList.contains('on'); s.querySelectorAll('#gwho .pill').forEach(x => x.classList.remove('on')); if (!was) w.classList.add('on'); }
        const d = e.target.closest('[data-gdel]'); if (d) { H.del('fam.good', d.dataset.gdel); s.querySelector('#glist').innerHTML = list(); }
        if (e.target.id === 'gyr') { close(); setTimeout(yearSheet, 60); } });
    });
  }
  function yearSheet() {
    const g = goods(), by = {}; g.forEach(x => { const k = (x.date || '').slice(0, 7); (by[k] = by[k] || []).push(x); });
    U().sheet(`<h2 style="margin-top:0">A year of heaps of good</h2><p class="note" style="margin-bottom:10px">${g.length} good thing${g.length === 1 ? '' : 's'} saved. Read them out loud at dinner sometime.</p>${Object.keys(by).sort().reverse().map(k => { const [y, m] = k.split('-').map(Number); return `<p class="lbl2">${new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p><div class="card soft">${by[k].map(x => `<div class="row"><div class="gr">${esc(x.text)}<small>${fmt(x.date)}${x.who ? ' · ' + esc(x.who) : ''}</small></div></div>`).join('')}</div>`; }).join('') || '<p class="note">Nothing yet. The first good thing is waiting.</p>'}`);
  }

  // ---------- Kids' questions (the Wonder Wall), shared across apps ----------
  const qs = () => H.list('fam.wonders').sort((a, b) => (b._c || 0) - (a._c || 0));
  function askSheet(app) {
    const ks = kids().length ? kids() : people();
    const list = () => { const o = qs().filter(q => !q.found), f = qs().filter(q => q.found); return (o.length ? `<p class="lbl2">Still wondering</p><div class="card soft">${o.map(q => `<div class="row"><div class="gr">${esc(q.q)}<small>${q.who ? esc(q.who) + ' · ' : ''}${fmt(q.date)}${q.star ? ' · ⭐ great question' : ''}</small></div><button class="btn sm ghost" data-qf="${q.id}">We found out</button></div>`).join('')}</div>` : '') + (f.length ? `<details class="cart"><summary>Found out (${f.length})</summary><div class="card soft">${f.map(q => `<div class="row"><div class="gr">${esc(q.q)}<small>${esc(q.answer || 'Found out')} · ${q.who ? esc(q.who) : ''}</small></div></div>`).join('')}</div></details>` : ''); };
    U().sheet(`<h2 style="margin-top:0">❓ What are they wondering?</h2><p class="note" style="margin-bottom:10px">Save a kid’s question the moment they ask it, even in the car. Look it up together later. ${app === 'homeschool' ? 'They show up on the Wonder Wall for curiosity hour.' : 'They show up in heaps Homeschool, too.'}</p>
      <label class="fld"><input id="qq" placeholder="Why do cats purr?" maxlength="140" autocomplete="off"></label>
      ${ks.length ? `<div class="chips" id="qwho" style="margin-bottom:10px">${ks.map(p => `<button type="button" class="pill" data-w="${esc(p.name)}">${esc(p.name)}</button>`).join('')}</div>` : ''}
      <label class="fld ck"><input type="checkbox" id="qstar"><span>⭐ That was a great question (give them a sticker)</span></label>
      <button class="btn w a" id="qsv">Save the question</button><div id="qlist" style="margin-top:14px">${list()}</div>`, (s) => {
      const t = s.querySelector('#qq'); setTimeout(() => t.focus(), 250);
      const save = () => { const v = t.value.trim(); if (!v) return U().toast('Type their question first'); const w = s.querySelector('#qwho .on'); H.put('fam.wonders', { q: v.slice(0, 140), who: w ? w.dataset.w : '', date: today(), app, star: s.querySelector('#qstar').checked, found: false }); t.value = ''; s.querySelector('#qstar').checked = false; s.querySelector('#qlist').innerHTML = list(); U().toast('Saved. Keep wondering ✨'); };
      s.querySelector('#qsv').onclick = save; t.onkeydown = e => { if (e.key === 'Enter') save(); };
      s.addEventListener('click', e => { const w = e.target.closest('#qwho [data-w]'); if (w) { s.querySelectorAll('#qwho .pill').forEach(x => x.classList.toggle('on', x === w && !x.classList.contains('on'))); }
        const f = e.target.closest('[data-qf]'); if (f) { const q = H.get('fam.wonders', f.dataset.qf); const a = prompt('What did you find out? (optional)', '') ; H.put('fam.wonders', { id: q.id, found: true, answer: (a || '').slice(0, 200), foundOn: today() }); s.querySelector('#qlist').innerHTML = list(); J() && J().done && J().done('Mystery solved', 'Curiosity wins.'); } });
    });
  }

  // ---------- Joy tools per app ----------
  const HUNT = ['Something purple', 'A fruit you’ve never tried', 'Something grown in another country', 'A vegetable that grows underground', 'Something with a picture of an animal', 'The biggest pumpkin or melon', 'Something that starts with the first letter of your name', 'Five different colors of peppers or apples', 'Something made from milk', 'A food from the sea', 'Something with exactly 3 words on the front', 'A spice you can smell through the jar', 'Something heavier than a baby', 'The tiniest thing in the store', 'A food your grandparents might have eaten as kids', 'Something round, something square, something long', 'A bread from another country', 'The coldest aisle in the store', 'A fruit that is also a berry', 'Something you could plant to grow more of it'];
  function huntSheet() {
    let list = pick(HUNT, 6);
    const draw = s => { s.querySelector('#hl').innerHTML = list.map((x, i) => `<label class="row" style="gap:10px"><input type="checkbox" data-h="${i}"><span class="gr">${esc(x)}</span></label>`).join(''); };
    U().sheet(`<h2 style="margin-top:0">\u{1F50E} Store scavenger hunt</h2><p class="note" style="margin-bottom:10px">Hand this to the kids at the store. Find them all before checkout!</p><div class="card soft" id="hl"></div><div class="grid2" style="margin-top:10px"><button class="btn ghost" id="hn">New hunt</button><button class="btn a" id="hd">We found them all!</button></div>`, (s, close) => {
      draw(s); s.querySelector('#hn').onclick = () => { list = pick(HUNT, 6); draw(s); };
      s.querySelector('#hd').onclick = () => { close(); J() && J().done('Scavenger hunt complete', 'Great eyes, crew.'); };
    });
  }
  const DINNER = ['Rose, thorn, bud: the best part of today, the hard part, and something you’re looking forward to.', 'What made you laugh today?', 'Who was kind to you today, and who were you kind to?', 'What’s something you wondered about today?', 'If you could eat dinner anywhere in the world tonight, where would it be?', 'What’s one thing you’re thankful for that you usually don’t notice?', 'What was the bravest thing you did today?', 'What’s something new you learned today?', 'If our family had a motto, what would it be?', 'Who should we thank for this meal? Think of everyone, from the farm to the table.'];
  function dinnerSheet(app) {
    let q = DINNER[Math.floor(Math.random() * DINNER.length)];
    U().sheet(`<h2 style="margin-top:0">\u{1F339} Around the table</h2><div class="card" style="font:600 21px/1.35 Fredoka,sans-serif;padding:20px" id="dq">${esc(q)}</div><div class="grid2" style="margin-top:10px"><button class="btn ghost" id="dn">Another one</button><button class="btn a" id="dg">Save a good one</button></div>`, (s, close) => {
      s.querySelector('#dn').onclick = () => { q = DINNER[Math.floor(Math.random() * DINNER.length)]; s.querySelector('#dq').textContent = q; };
      s.querySelector('#dg').onclick = () => { close(); setTimeout(() => goodSheet(app, 'Something someone shared at dinner'), 60); };
    });
  }
  function tasteSheet() {
    const ps = people(); let who = (kids()[0] || ps[0] || {}).name || '';
    const all = () => H.list('fam.taste');
    const stamps = () => { const mine = all().filter(x => x.who === who); return `<p class="lbl2">${esc(who || 'Our')} passport · ${mine.length} food${mine.length === 1 ? '' : 's'} tried</p><div class="tst">${mine.sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(x => `<span class="ts ${x.v}">${{ loved: '\u{1F60D}', ok: '\u{1F642}', notyet: '\u{1F914}' }[x.v] || '⭐'}<b>${esc(x.food)}</b><small>${x.v === 'notyet' ? 'not yet' : fmt(x.date)}</small></span>`).join('') || '<p class="note">No stamps yet. Every new bite earns one, even a “not yet.”</p>'}</div>`; };
    U().sheet(`<h2 style="margin-top:0">\u{1F30E} Taste Adventure passport</h2><p class="note" style="margin-bottom:10px">Try a new food, earn a stamp. “Not yet” counts, because tastes change as we grow.</p>
      ${ps.length ? `<div class="chips" id="tw" style="margin-bottom:10px">${ps.map(p => `<button type="button" class="pill${p.name === who ? ' on' : ''}" data-w="${esc(p.name)}">${esc(p.name)}</button>`).join('')}</div>` : ''}
      <label class="fld"><input id="tf" placeholder="Mango, sushi, Brussels sprouts..." maxlength="40" autocomplete="off"></label>
      <div class="grid3" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><button class="btn ghost" data-tv="loved">\u{1F60D} Loved it</button><button class="btn ghost" data-tv="ok">\u{1F642} It’s OK</button><button class="btn ghost" data-tv="notyet">\u{1F914} Not yet</button></div><div id="ts" style="margin-top:14px">${stamps()}</div>`, (s) => {
      s.addEventListener('click', e => {
        const w = e.target.closest('#tw [data-w]'); if (w) { who = w.dataset.w; s.querySelectorAll('#tw .pill').forEach(x => x.classList.toggle('on', x === w)); s.querySelector('#ts').innerHTML = stamps(); return; }
        const v = e.target.closest('[data-tv]'); if (v) { const f = s.querySelector('#tf').value.trim(); if (!f) return U().toast('Which food did they try?'); H.put('fam.taste', { who, food: f.slice(0, 40), v: v.dataset.tv, date: today() }); s.querySelector('#tf').value = ''; J() && J().tick(v); s.querySelector('#ts').innerHTML = stamps(); U().toast('Stamped! \u{1F30E}'); }
      });
    });
  }
  function guessSheet() {
    const mem = H.setting('k.prices') || {}, cart = H.list('k.items').filter(i => !i.done);
    const pOf = i => i.price != null && i.price !== '' ? +i.price : ((mem[String(i.text || '').toLowerCase().trim()] || {}).p || null);
    const priced = cart.filter(i => pOf(i) != null), tot = Math.round(priced.reduce((a, i) => a + pOf(i), 0) * 100) / 100, ps = kids().length ? kids() : people();
    if (!priced.length) return U().toast('Add prices to a few list items first (tap +$), then play.');
    U().sheet(`<h2 style="margin-top:0">\u{1F9EE} Guess the total</h2><p class="note" style="margin-bottom:10px">Everyone guesses what the ${priced.length} priced item${priced.length > 1 ? 's' : ''} on the list will cost. Closest wins the cart push.</p>
      ${(ps.length ? ps : [{ name: 'Guess' }]).map((p, i) => `<label class="fld"><span>${esc(p.name)}</span><input data-g="${i}" data-n="${esc(p.name)}" inputmode="decimal" placeholder="$"></label>`).join('')}<button class="btn w a" id="gr">Reveal the total</button><div id="go" style="margin-top:12px"></div>`, (s) => {
      s.querySelector('#gr').onclick = () => { const gs = [...s.querySelectorAll('[data-g]')].map(x => ({ n: x.dataset.n, v: parseFloat(String(x.value).replace(/[^0-9.]/g, '')) })).filter(x => x.v >= 0);
        const best = gs.sort((a, b) => Math.abs(a.v - tot) - Math.abs(b.v - tot))[0];
        s.querySelector('#go').innerHTML = `<div class="card" style="text-align:center"><p class="note" style="margin:0">The total is</p><p style="font:700 40px Fredoka,sans-serif;margin:4px 0">${U().money(tot)}</p>${best ? `<p style="margin:0;font-weight:700">\u{1F3C6} ${esc(best.n)} was closest!</p>` : ''}</div>`; };
    });
  }
  // Budget
  function worthSheet() {
    const m0 = today().slice(0, 7), tx = H.list('b.tx').filter(t => (t.date || '').slice(0, 7) === m0).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const draw = s => { const w = H.list('b.tx').filter(t => (t.date || '').slice(0, 7) === m0 && t.worth); s.querySelector('#wtop').innerHTML = w.length ? `<div class="card" style="--sh:#E8957F"><b class="f">❤️ Best money spent this month</b>${w.map(t => `<div class="row"><div class="gr">${esc(t.note || t.cat || 'Spending')}<small>${esc(t.cat || '')}</small></div><b>${U().money(t.amount)}</b></div>`).join('')}</div>` : ''; };
    U().sheet(`<h2 style="margin-top:0">❤️ Worth it</h2><p class="note" style="margin-bottom:10px">Heart the spending that brought real joy this month: the field trip, the date night, the new paint set. It’s a nice way to see what money made possible.</p><div id="wtop"></div><div class="card soft" style="margin-top:10px">${tx.map(t => `<div class="row"><div class="gr">${esc(t.note || t.cat || 'Spending')}<small>${fmt(t.date)} · ${esc(t.cat || '')}</small></div><b>${U().money(t.amount)}</b><button class="ib wh${t.worth ? ' on' : ''}" data-wt="${t.id}" aria-label="Worth it">${t.worth ? '❤️' : '♡'}</button></div>`).join('') || '<p class="note">No spending logged this month yet.</p>'}</div>`, (s) => {
      draw(s); s.addEventListener('click', e => { const b = e.target.closest('[data-wt]'); if (!b) return; const t = H.get('b.tx', b.dataset.wt); H.put('b.tx', { id: t.id, worth: !t.worth }); b.classList.toggle('on'); b.textContent = !t.worth ? '❤️' : '♡'; J() && J().tick(b); draw(s); });
    });
  }
  function possibleSheet() {
    const gs = H.list('b.goals');
    U().sheet(`<h2 style="margin-top:0">\u{1F308} What it makes possible</h2><p class="note" style="margin-bottom:10px">Every goal is really a “so we can.” Write yours, and it shows here whenever you need a reminder why you’re saving.</p>${gs.map(g => { const pct = +g.target ? Math.min(100, Math.round((+g.saved || 0) / +g.target * 100)) : 0; return `<div class="card soft"><b class="f">${esc(g.name)}</b><p class="note" style="margin:2px 0 8px">${pct}% of the way there</p><label class="fld"><span>So we can…</span><input data-gw="${g.id}" value="${esc(g.why || '')}" placeholder="watch the sunset on the beach together"></label></div>`; }).join('') || '<p class="note">Add a goal on the Goals tab first.</p>'}`, (s) => {
      s.querySelectorAll('[data-gw]').forEach(i => i.onchange = () => { H.put('b.goals', { id: i.dataset.gw, why: i.value.trim().slice(0, 120) }); U().toast('Saved'); });
    });
  }
  function givingSheet() {
    const gv = goods().filter(x => x.kind === 'gave');
    U().sheet(`<h2 style="margin-top:0">\u{1F49B} Giving stories</h2><p class="note" style="margin-bottom:10px">When the Share jar or the family gives, write down who it helped and who chose it. Kids love seeing their giving add up.</p>
      <label class="fld"><input id="gvt" placeholder="Millie gave $10 from her Share jar to the animal shelter" maxlength="160"></label><button class="btn w a" id="gvs">Save the story</button>
      <div class="card soft" style="margin-top:12px">${gv.map(x => `<div class="row"><div class="gr">${esc(x.text)}<small>${fmt(x.date)}</small></div></div>`).join('') || '<p class="note">No giving stories yet.</p>'}</div>`, (s, close) => {
      s.querySelector('#gvs').onclick = () => { const v = s.querySelector('#gvt').value.trim(); if (!v) return; H.put('fam.good', { text: v, date: today(), app: 'budget', kind: 'gave' }); close(); J() && J().done('Saved to Good things', 'Generous crew.'); };
    });
  }
  // Trips + Camp
  const NOTICE = ['Something red', 'An animal (real or on a sign)', 'A cloud shaped like something', 'A sign with the letter Q', 'A license plate from far away', 'A bridge', 'Water: a river, lake or ocean', 'A tree taller than the rest', 'Someone waving', 'A barn', 'A number bigger than 100', 'A mountain', 'Something that makes you smile', 'A vehicle carrying something unusual', 'A bird flying', 'The oldest-looking building you can see', 'A flag', 'Something you’ve never seen before'];
  function noticeSheet(app) {
    let list = pick(NOTICE, 3);
    const draw = s => { s.querySelector('#nl').innerHTML = list.map((x, i) => `<label class="row" style="gap:10px"><input type="checkbox"><span class="gr" style="font:600 18px Fredoka,sans-serif">${esc(x)}</span></label>`).join(''); };
    U().sheet(`<h2 style="margin-top:0">\u{1F440} Notice 3 things</h2><p class="note" style="margin-bottom:10px">First one to spot each thing calls it out. Then pick the best thing anyone saw.</p><div class="card soft" id="nl"></div><div class="grid2" style="margin-top:10px"><button class="btn ghost" id="nn">Three more</button><button class="btn a" id="ng">Save the best one</button></div>`, (s, close) => {
      draw(s); s.querySelector('#nn').onclick = () => { list = pick(NOTICE, 3); draw(s); };
      s.querySelector('#ng').onclick = () => { close(); setTimeout(() => goodSheet(app, 'The best thing we saw on the road'), 60); };
    });
  }
  const SKY = [ // Northern Hemisphere evening sky by season
    { m: [12, 1, 2], name: 'Winter', see: [['Orion', 'Look for three bright stars in a row: Orion’s belt. The hunter stands around it.'], ['Sirius', 'Follow Orion’s belt down and to the left to the brightest star in the night sky.'], ['The Pleiades', 'Follow the belt up and to the right to a tiny, misty cluster of stars, also called the Seven Sisters.']] },
    { m: [3, 4, 5], name: 'Spring', see: [['The Big Dipper', 'High in the north. Its two end stars point to the North Star.'], ['Arcturus', '“Arc to Arcturus”: follow the curve of the Dipper’s handle to a bright orange star.'], ['Leo', 'Look for a backward question mark: the lion’s head and mane.']] },
    { m: [6, 7, 8], name: 'Summer', see: [['The Summer Triangle', 'Three bright stars overhead: Vega, Deneb and Altair.'], ['The Milky Way', 'Away from town lights, a cloudy stripe runs right through the Summer Triangle.'], ['Scorpius', 'Low in the south: a curving tail and a red star, Antares, for its heart.']] },
    { m: [9, 10, 11], name: 'Fall', see: [['Cassiopeia', 'A big W or M shape in the north.'], ['The Great Square of Pegasus', 'Four stars making a giant square high in the sky.'], ['The Andromeda Galaxy', 'From a really dark spot, a faint smudge near Pegasus: another galaxy, 2.5 million light-years away.']] }
  ];
  const SHOWERS = [[1, 3, 'Quadrantids'], [4, 22, 'Lyrids'], [5, 6, 'Eta Aquariids'], [8, 12, 'Perseids'], [10, 21, 'Orionids'], [11, 17, 'Leonids'], [12, 14, 'Geminids']];
  function skySheet() {
    const d = new Date(), mo = d.getMonth() + 1, ss = SKY.find(x => x.m.includes(mo));
    const near = SHOWERS.map(([m, day, n]) => { let t = new Date(d.getFullYear(), m - 1, day); if (t < d - 3 * 864e5) t = new Date(d.getFullYear() + 1, m - 1, day); return { n, t, days: Math.round((t - d) / 864e5) }; }).sort((a, b) => a.days - b.days)[0];
    U().sheet(`<h2 style="margin-top:0">✨ Stars tonight</h2><p class="note" style="margin-bottom:10px">${ss.name} evening sky, about an hour after dark. Let your eyes adjust for 15 minutes, no screens!</p>${ss.see.map(([n, t]) => `<div class="card soft"><b class="f">${esc(n)}</b><p style="margin:4px 0 0">${esc(t)}</p></div>`).join('')}
      ${near && near.days <= 30 ? `<div class="card" style="margin-top:10px"><b class="f">☄️ ${esc(near.n)} meteor shower</b><p style="margin:4px 0 0">It peaks around ${near.t.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}. Lie back, look up and count the shooting stars.</p></div>` : ''}
      <p class="note" style="margin-top:10px">For the Northern Hemisphere. Planets move around, so a bright “star” that doesn’t twinkle is probably a planet.</p>`);
  }
  const CLEAN = ['Pick up 10 pieces of litter', 'Find 3 bottle caps', 'Leave the fire ring cleaner than you found it', 'Pack out every crumb from dinner', 'Spot something someone else left and pack it out', 'Make sure the campsite looks like no one was here', 'Thank a ranger or camp host'];
  function cleanSheet(app) {
    U().sheet(`<h2 style="margin-top:0">\u{1F33F} Leave it better</h2><p class="note" style="margin-bottom:10px">Before you pack up, can the crew leave it better than you found it?</p><div class="card soft">${CLEAN.map(x => `<label class="row" style="gap:10px"><input type="checkbox"><span class="gr">${esc(x)}</span></label>`).join('')}</div><button class="btn w a" id="cd" style="margin-top:10px">We left it better!</button>`, (s, close) => {
      s.querySelector('#cd').onclick = () => { H.put('fam.good', { text: 'We left our campsite better than we found it', date: today(), app, who: 'All of us' }); close(); J() && J().done('Saved to Good things', 'The trees say thanks.'); };
    });
  }
  const FIRE = ['What was your favorite moment today?', 'What’s something in nature you’re thankful for?', 'Who would you bring here next time?', 'What sound do you hear right now?', 'What was the hardest part of today, and how did you get through it?', 'What do you want to remember about this trip when you’re grown up?'];
  function fireSheet(app) {
    let q = FIRE[0];
    U().sheet(`<h2 style="margin-top:0">\u{1F525} Campfire round</h2><p class="note" style="margin-bottom:10px">Go around the fire. Everyone answers, and nobody has to.</p><div class="card" style="font:600 21px/1.35 Fredoka,sans-serif;padding:20px" id="fq">${esc(q)}</div><div class="grid2" style="margin-top:10px"><button class="btn ghost" id="fn">Next question</button><button class="btn a" id="fg">Save a good one</button></div>`, (s, close) => {
      s.querySelector('#fn').onclick = () => { q = FIRE[(FIRE.indexOf(q) + 1) % FIRE.length]; s.querySelector('#fq').textContent = q; };
      s.querySelector('#fg').onclick = () => { close(); setTimeout(() => goodSheet(app, 'Something someone said by the fire'), 60); };
    });
  }
  // Baby
  function lettersSheet() {
    const ls = H.list('fam.letters').sort((a, b) => (b._c || 0) - (a._c || 0));
    U().sheet(`<h2 style="margin-top:0">\u{1F48C} Letters to baby</h2><p class="note" style="margin-bottom:10px">A few lines now become a treasure later. Write about today, who they are and who you hope they’ll be.</p>
      <label class="fld"><textarea id="lt" rows="5" placeholder="Dear little one, today you..." style="width:100%;font:inherit;padding:12px;border-radius:14px"></textarea></label><button class="btn w a" id="ls">Save the letter</button>
      ${ls.length ? `<p class="lbl2" style="margin-top:14px">Your letters (${ls.length})</p><div class="card soft">${ls.map(l => `<details style="padding:8px 0;border-top:1px solid rgba(0,0,0,.08)"><summary style="font-weight:600;cursor:pointer">${fmt(l.date)} · ${esc(String(l.text).slice(0, 40))}…</summary><p style="white-space:pre-wrap;margin:8px 0 0">${esc(l.text)}</p></details>`).join('')}</div>` : ''}`, (s, close) => {
      s.querySelector('#ls').onclick = () => { const v = s.querySelector('#lt').value.trim(); if (!v) return; H.put('fam.letters', { text: v.slice(0, 4000), date: today() }); close(); J() && J().done('Letter saved', 'Someday they’ll read this.'); };
    });
  }
  function firstsSheet() {
    const fs = H.list('fam.firsts').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    U().sheet(`<h2 style="margin-top:0">\u{1F31F} Small wonders</h2><p class="note" style="margin-bottom:10px">The little firsts and the tiny everyday magic: the first time they grabbed your finger, the sound of their laugh.</p>
      <div class="grid2"><label class="fld"><span>What happened?</span><input id="ft" placeholder="Laughed at the dog" maxlength="120"></label><label class="fld"><span>When</span><input id="fd" type="date" value="${today()}"></label></div><button class="btn w a" id="fs">Save it</button>
      <div class="card soft" style="margin-top:12px">${fs.map(f => `<div class="row"><div class="gr">${esc(f.text)}<small>${fmt(f.date)}</small></div></div>`).join('') || '<p class="note">Nothing yet. It’s coming.</p>'}</div>`, (s, close) => {
      s.querySelector('#fs').onclick = () => { const v = s.querySelector('#ft').value.trim(); if (!v) return; H.put('fam.firsts', { text: v, date: s.querySelector('#fd').value || today() }); close(); J() && J().done('Saved', 'A small wonder, kept.'); };
    });
  }
  function thanksSheet() {
    const draw = () => H.list('fam.thanks').sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (b._c || 0) - (a._c || 0)).map(t => `<label class="row" style="gap:10px"><input type="checkbox" data-th="${t.id}" ${t.done ? 'checked' : ''}><span class="gr"${t.done ? ' style="opacity:.5"' : ''}>${esc(t.who)}<small>${esc(t.for || '')}${t.done ? ' · thanked' : ''}</small></span></label>`).join('') || '<p class="note">Add the people who show up for you.</p>';
    U().sheet(`<h2 style="margin-top:0">\u{1F64F} Thank-you list</h2><p class="note" style="margin-bottom:10px">Meals, gifts, a ride, a nap you got to take. Keep track, and check them off when you’ve said thanks.</p>
      <div class="grid2"><label class="fld"><span>Who</span><input id="tw" placeholder="Aunt Kim"></label><label class="fld"><span>For</span><input id="tf" placeholder="Lasagna and diapers"></label></div><button class="btn w a" id="ta">Add</button><div class="card soft" id="tl" style="margin-top:12px">${draw()}</div>`, (s) => {
      s.querySelector('#ta').onclick = () => { const w = s.querySelector('#tw').value.trim(); if (!w) return; H.put('fam.thanks', { who: w, for: s.querySelector('#tf').value.trim(), done: false }); s.querySelector('#tw').value = ''; s.querySelector('#tf').value = ''; s.querySelector('#tl').innerHTML = draw(); };
      s.addEventListener('change', e => { const c = e.target.closest('[data-th]'); if (c) { H.put('fam.thanks', { id: c.dataset.th, done: c.checked }); s.querySelector('#tl').innerHTML = draw(); } });
    });
  }
  const TOOLS = {
    kitchen: [['\u{1F30E}', 'Taste passport', tasteSheet], ['\u{1F339}', 'Around the table', dinnerSheet], ['\u{1F50E}', 'Store hunt', huntSheet], ['\u{1F9EE}', 'Guess the total', guessSheet]],
    budget: [['❤️', 'Worth it', worthSheet], ['\u{1F308}', 'So we can…', possibleSheet], ['\u{1F49B}', 'Giving stories', givingSheet]],
    trips: [['\u{1F440}', 'Notice 3 things', noticeSheet], ['\u{1F50E}', 'Store hunt', huntSheet]],
    camp: [['✨', 'Stars tonight', skySheet], ['\u{1F525}', 'Campfire round', fireSheet], ['\u{1F33F}', 'Leave it better', cleanSheet], ['\u{1F440}', 'Notice 3 things', noticeSheet]],
    baby: [['\u{1F48C}', 'Letters to baby', lettersSheet], ['\u{1F31F}', 'Small wonders', firstsSheet], ['\u{1F64F}', 'Thank-you list', thanksSheet]]
  };

  // ---------- The card ----------
  function card(app, m) {
    if (!on() || !m || m.querySelector('.wnd')) return;
    const key = app.key || app, w = wonderFor(key), tools = TOOLS[key] || [], g = goods(), wk = g.filter(x => x.date >= weekStart()), sun = new Date().getDay() === 0;
    const isBaby = key === 'baby';
    const el = document.createElement('section'); el.className = 'wnd'; el.setAttribute('aria-label', isBaby ? 'A moment for you' : 'Wonder of the day');
    el.innerHTML = `<div class="wnd-h"><span>${isBaby ? '\u{1F33C} A moment for you' : '✨ Wonder of the day'}</span><button class="wnd-x" data-wx aria-label="Another one">↻</button></div>
      <p class="wnd-q">${esc(w[0])}</p>${isBaby ? `<p class="wnd-a">${esc(w[1])}</p>` : `<button class="wnd-rev" data-wrev>Find out</button><p class="wnd-a" hidden>${esc(w[1])}</p>`}
      ${sun && wk.length ? `<button class="wnd-rc" data-wrc>\u{1F4D6} This week’s good things (${wk.length}) ›</button>` : ''}
      <div class="wnd-row"><button data-wgood>\u{1FAD9} Good things${g.length ? ` <b>${g.length}</b>` : ''}</button>${isBaby ? '' : '<button data-wask>❓ Save a kid’s question</button>'}${tools.map((t, i) => `<button data-wt="${i}">${t[0]} ${esc(t[1])}</button>`).join('')}</div>`;
    el.onclick = e => {
      if (e.target.closest('[data-wrev]')) { el.querySelector('.wnd-a').hidden = false; e.target.closest('[data-wrev]').remove(); J() && J().tick(el.querySelector('.wnd-a')); return; }
      if (e.target.closest('[data-wx]')) { shift++; const n = wonderFor(key); el.querySelector('.wnd-q').textContent = n[0]; const a = el.querySelector('.wnd-a'); a.textContent = n[1]; if (!isBaby) { a.hidden = true; if (!el.querySelector('[data-wrev]')) a.insertAdjacentHTML('beforebegin', '<button class="wnd-rev" data-wrev>Find out</button>'); } return; }
      if (e.target.closest('[data-wgood]')) return goodSheet(key);
      if (e.target.closest('[data-wask]')) return askSheet(key);
      if (e.target.closest('[data-wrc]')) return goodSheet(key);
      const t = e.target.closest('[data-wt]'); if (t) return tools[+t.dataset.wt][2](key);
    };
    const jn = [...m.querySelectorAll('.jnow')].find(x => !x.closest('.exbar, .tourc, [hidden]') && getComputedStyle(x).display !== 'none');
    if (jn) jn.after(el); else { const ncb = m.querySelector('.ncb'); ncb ? ncb.after(el) : m.prepend(el); }
  }
  function settingsHTML() { return `<div class="card soft"><label class="fld ck" style="margin:0"><input type="checkbox" id="wndon" ${on() ? 'checked' : ''}><span><b>Wonder and good things</b><br><small style="opacity:.75">A daily wonder, your Good Things jar and the little joy tools in every heaps app.</small></span></label></div>`; }
  function settingsWire(s) { const c = s.querySelector('#wndon'); if (c) c.onchange = () => { H.setting('fam.joy', { off: !c.checked }); U().toast(c.checked ? 'Wonder is on ✨' : 'Wonder is off'); }; }

  const css = document.createElement('style');
  css.textContent = `.wnd{background:#fff;border:2.5px solid var(--ink);border-radius:22px;padding:14px 16px 12px;margin:0 0 16px;box-shadow:4px 4px 0 color-mix(in srgb,var(--a) 55%,transparent)}
.wnd-h{display:flex;justify-content:space-between;align-items:center;font:700 13px Fredoka,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--a)}.wnd-x{border:0;background:none;font-size:20px;color:var(--ink);opacity:.5;cursor:pointer;padding:2px 6px}
.wnd-q{font:600 19px/1.3 Fredoka,sans-serif;margin:6px 0 8px;color:var(--ink)}.wnd-a{margin:0 0 8px;font-size:15.5px;line-height:1.45;background:color-mix(in srgb,var(--a) 8%,#fff);border-radius:14px;padding:10px 12px}
.wnd-rev{border:2px dashed var(--a);background:none;color:var(--ink);font:700 14px Fredoka,sans-serif;border-radius:99px;padding:6px 14px;cursor:pointer;margin-bottom:8px}
.wnd-rc{display:block;width:100%;text-align:left;border:0;background:color-mix(in srgb,#FFD66B 45%,#fff);border-radius:14px;padding:10px 12px;font:600 15px Fredoka,sans-serif;color:var(--ink);margin-bottom:8px;cursor:pointer}
.wnd-row{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 2px}.wnd-row::-webkit-scrollbar{display:none}.wnd-row button{flex:none;border:2px solid var(--ink);background:#fff;border-radius:99px;padding:7px 12px;font:600 14px Fredoka,sans-serif;color:var(--ink);cursor:pointer;white-space:nowrap}.wnd-row b{background:var(--a);color:#fff;border-radius:99px;padding:0 7px;margin-left:3px;font-size:12px}
.tst{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}.ts{display:flex;flex-direction:column;align-items:center;text-align:center;border:2.5px dashed var(--a);border-radius:16px;padding:8px 4px;font-size:24px;transform:rotate(-2deg)}.ts:nth-child(2n){transform:rotate(2deg)}.ts b{font:700 13px Fredoka,sans-serif;margin-top:2px}.ts small{font-size:11px;opacity:.65}.ts.notyet{border-color:#B8B0C8}
.wh{font-size:18px}`;
  document.head.appendChild(css);
  window.HWonder = { card, goodSheet, askSheet, yearSheet, settingsHTML, settingsWire, wonderFor, LIB, TOOLS };
})();
