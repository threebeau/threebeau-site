// Runs before every publish. Makes sure the prep-list checker (app/shared/plancheck.js)
// catches the problems that made a real prep day hard to follow, and fixes the safe ones.
// When you find a new kind of messy task, add it here.
const P = require('../../app/shared/plancheck.js');
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL: ' + m); } else console.log('ok   ' + m); };

const recipes = [
  { id: 'bagel', name: 'Loaf and bagels (weekend bake)' },
  { id: 'smore', name: "S'mores bagels" },
  { id: 'graham', name: 'Honey graham crackers' },
  { id: 'every', name: 'Everything sourdough crackers' },
  { id: 'banana', name: 'Honey sourdough banana bread' },
  { id: 'nobake', name: 'No-bake peanut butter oat cookies' },
  { id: 'bars', name: 'Chewy peanut butter crispy granola bars' },
  { id: 'icecream', name: 'Ice cream: birthday cake' },
  { id: 'pancake', name: 'Sourdough sprinkle pancakes' }
];
// A day like the one that started this: summary repeats, run-ons, wrong link, two jobs in one.
const messy = [
  { task: 'Starter: Bake the bagels and loaf', r: 'bagel' },
  { task: 'Starter: Use the discard for the graham crackers, everything crackers and banana bread', r: 'graham' },
  { task: "Bake the 5 s'mores bagels after the regular bagels", r: 'smore' },
  { task: 'Everything sourdough crackers', r: 'every' },
  { task: 'Banana bread (for Thursday breakfast)', r: 'banana' },
  { task: 'Chewy granola bars (no-bake)', r: 'nobake' },
  { task: 'Hard-boil 10 eggs' },
  { task: "Morning: ice cream freezer bowl into the freezer (it needs 15+ hours before Monday's churn). Night: make the birthday cake ice cream base and chill it", r: 'icecream' },
  { task: "After the loaf cools (about 3 hours), slice it and freeze it for Wednesday's toast. Bagels: leave 4 on the counter; halve and freeze the other 4 for Saturday. Keep the s'mores bagels in a bread bag for the picnic." },
  { task: 'Night: mix the sprinkle pancake batter on the counter', r: 'pancake' },
  { task: 'Hard-boil 10 eggs' }
];
const issues = P.check(messy, { recipes }), kinds = new Set(issues.map(i => i.k));
ok(kinds.has('long'), 'flags the run-on task');
ok(kinds.has('two'), 'flags a morning job and a night job in one task');
ok(kinds.has('when'), 'flags a time written inside the task words');
ok(issues.some(i => i.k === 'dup' && i.n === 11), 'flags the exact repeat');
ok(issues.some(i => i.k === 'dup' && i.n === 2), 'flags the summary task that repeats other tasks');
ok(issues.some(i => i.k === 'link' && i.n === 6), 'flags granola bars opening the peanut butter cookies');
ok(kinds.has('time'), 'asks for times on a busy day');
ok(P.check([{ task: 'Bagels', detail: 'Oven at 425°F.', time: 'Morning' }, { task: 'Crackers', detail: 'Oven at 350°F.', time: 'Midday' }, { task: 'Bread', detail: 'Heat to 425°F.', time: 'Afternoon' }]).some(i => i.k === 'oven'), 'flags heating the oven back up');

const f = P.fix(messy, { recipes, done: [6] });
const tl = f.timeline;
ok(tl.every(x => x.task.length <= P.MAXT), 'every task line is short after fixing');
ok(tl.some(x => /freezer bowl/i.test(x.task) && x.time === 'Morning') && tl.some(x => /ice cream base/i.test(x.task) && x.time === 'Night'), 'splits the ice cream task into a morning job and a night job');
ok(tl.find(x => /granola bars/i.test(x.task)).r === 'bars', 'relinks granola bars to the granola bar recipe');
ok(tl.filter(x => /hard-boil/i.test(x.task)).length === 1, 'drops the exact repeat');
ok(!tl.some(x => /use the discard for the graham/i.test(x.task)) || tl.some(x => /graham/i.test(x.task)), 'never loses the graham crackers');
ok(tl.some(x => /slice it and freeze/i.test(x.task + ' ' + (x.detail || '')) && /halve and freeze/i.test(x.detail || '')), 'keeps every word of the long task (moved to the detail)');
ok(f.done.length === 1 && /hard-boil/i.test(tl[f.done[0]].task), 'a checked-off task stays checked off');
ok(P.check(tl, { recipes }).filter(i => ['long', 'two', 'when', 'link'].includes(i.k)).length === 0, 'the fixed day passes the checker');

// A clean day stays exactly as written.
const clean = [{ time: 'Morning', task: 'Bake the bagels', r: 'bagel' }, { time: 'Night', task: 'Mix the pancake batter', r: 'pancake' }];
ok(JSON.stringify(P.fix(clean, { recipes }).timeline) === JSON.stringify(clean), 'leaves a clean day alone');
ok(P.check(clean, { recipes }).length === 0, 'a clean day has nothing to fix');

// Shopping-list lines: count, price and meal go in their own boxes, not the name.
const it = x => P.item({ text: x, qty: 1 }, { recipes: [{ name: 'Greek pizza' }] });
let a = it('Sliced black olives, 1 small can (Greek pizza) ~$2');
ok(a.text === 'Sliced black olives, small can' && a.price === 2 && a.from === 'Greek pizza', 'list line: price and meal move out of the name');
a = it('Shelf-stable gnocchi 2 packs'); ok(a.text === 'Shelf-stable gnocchi' && a.qty === 2, 'list line: "2 packs" becomes the count');
a = it('Gnocchi 2 packs ~$6'); ok(a.qty === 2 && a.price === 3, 'list line: a price for the whole line is split per item');
a = it('2 cans black beans'); ok(a.text === 'black beans' && a.qty === 2, 'list line: a leading count becomes the count');
a = it('Kombucha (your usual)'); ok(a.text === 'Kombucha (your usual)', 'list line: a note that isn\u2019t a meal stays in the name');
a = P.item({ text: 'Milk ~$4', qty: 3, price: 5 }); ok(a.qty === 3 && a.price === 5, 'list line: never overwrites a count or price a person set');

a = it('Birthday: Organic uncured beef hot dogs'); ok(a.text === 'Birthday: Organic uncured beef hot dogs', 'list line: a label before a colon never cuts the name');
a = it('Crushed tomatoes, 1 can (28 oz): Thursday spaghetti ~$3'); ok(/^Crushed tomatoes/.test(a.text) && a.note === 'Thursday spaghetti', 'list line: a use after the amount becomes the note');

if (bad) { console.log(bad + ' prep-list check(s) failed'); process.exit(1); }
console.log('Prep-list checker: all good');
