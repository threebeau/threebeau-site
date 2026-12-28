// Runs before every publish. Each recipe step must show the ingredients it uses, and no
// ingredient may vanish. Covers sectioned recipes (dough + dips share butter, flour, milk),
// flour named by its grain, and "the maple". Add a recipe here when you find a new miss.
global.window = {}; eval(require('fs').readFileSync(__dirname + '/../../app/shared/lib.js', 'utf8')); const L = window.HLIB;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL: ' + m); } else console.log('ok   ' + m); };
const has = (u, i, re) => (u[i] || []).some(y => re.test(y.join(' ')));
// Pretzels with three dips
const pz = { ingredients: ["1 cup (240 g) active starter", "2 cups (480 g) warm milk", "¼ cup honey", "6 tbsp melted butter", "1 tbsp salt", "4 cups (508 g) bread flour", "3 cups (360 g) all-purpose einkorn", "8 cups water, for the bath", "½ cup baking soda", "1 egg beaten with 1 tbsp water, for the egg wash", "coarse salt, for the tops", "— Cheddar cheese dip (double batch) —", "4 tbsp butter", "4 tbsp (30 g) flour", "2½ cups milk", "4 cups shredded cheddar", "½ tsp garlic powder", "a pinch of paprika", "a pinch of salt", "— Honey mustard —", "¼ cup Dijon", "¼ cup honey", "2 tbsp mayo", "— Maple cinnamon cream cheese dip —", "4 oz cream cheese, softened", "2 tbsp maple syrup", "½ tsp cinnamon", "½ tsp vanilla"].map(t => ({ t })),
  steps: ["~8 am: Mix the starter, milk, honey, butter and salt, then the bread flour and einkorn. Knead 6–8 minutes.", "~2 pm: Heat the oven to 425°F. Divide the dough into 16.", "Make the bath: bring the 8 cups water to a boil in your biggest pot, then add the baking soda a spoonful at a time.", "Lower 2 or 3 pretzels at a time into the bath.", "Brush with the egg wash, sprinkle with coarse salt and bake.", "Cheddar dip: melt the butter, whisk in the flour and cook 1 minute. Whisk in the milk and simmer until thick. Off the heat, stir in the cheddar, garlic powder, paprika and salt.", "Honey mustard: stir the Dijon, honey and mayo together.", "Maple cinnamon dip: beat the cream cheese, maple syrup, cinnamon and vanilla until smooth."] };
let u = L.stepUses(pz);
ok(has(u, 0, /6 tbsp melted butter/) && has(u, 0, /2 cups \(480 g\) warm milk/) && has(u, 0, /einkorn/), 'dough step gets the dough butter, milk and flour');
ok(has(u, 2, /baking soda/), 'bath step gets the baking soda');
ok(!has(u, 2, /cheddar|garlic|paprika/), 'bath step gets no dip ingredients');
ok(has(u, 5, /4 tbsp butter/) && has(u, 5, /4 tbsp \(30 g\) flour/) && has(u, 5, /2½ cups milk/) && has(u, 5, /cheddar/), 'cheddar dip step gets the dip butter, flour, milk and cheese');
ok(!has(u, 5, /6 tbsp melted butter|bread flour/), 'cheddar dip step never gets the dough ingredients');
ok(has(u, 6, /¼ cup honey/) && has(u, 6, /Dijon/), 'honey mustard gets its own honey');
ok(has(u, 7, /cream cheese/) && has(u, 7, /maple syrup/), 'maple dip gets its ingredients');
ok(!u.some(x => x.some(y => /—/.test(y.join(' ')))), 'section headings never show as ingredients');
ok((u.left || []).length === 0, 'no ingredient left out');
// Scones: flour named by its grain, "the maple"
const sc = { ingredients: ["3½ cups (420 g) all-purpose einkorn", "2 tbsp baking powder", "1 tsp salt", "12 tbsp (170 g) cold butter, cubed", "⅓ cup maple syrup or honey", "¾ cup cream or milk", "2 eggs", "2 tsp vanilla", "½ cup discard"].map(t => ({ t })),
  steps: ["Heat oven to 400°F.", "Whisk the flour, baking powder and salt. Rub in the butter.", "Whisk the maple, cream, eggs, vanilla and discard; stir in."] };
u = L.stepUses(sc);
ok(has(u, 1, /einkorn/), 'einkorn counts as the flour');
ok(has(u, 2, /maple syrup/), '"the maple" finds the maple syrup');
ok((u.left || []).length === 0, 'no scone ingredient left out');
// Sections where only the first step is named ("Tonight: …"): the steps after it belong to that section too.
const ic = { ingredients: ["— Tonight: the base —", "2 cups cold heavy cream", "1 cup whole milk", "¾ cup maple syrup", "4 egg yolks", "⅛ tsp salt", "1 tbsp vanilla bean paste", "— Tomorrow: the swirl —", "about ½ cup leftover buttercream", "a handful of rainbow sprinkles (optional)"].map(t => ({ t })),
  steps: ["Tonight: warm the whole milk, 1 cup of the heavy cream, the maple syrup and the salt.", "Whisk the egg yolks in a separate bowl.", "Strain into the cold heavy cream. Stir in the vanilla bean paste.", "Tomorrow: loosen the buttercream.", "By 2 pm: churn. Add the rainbow sprinkles in the last minute."] };
u = L.stepUses(ic);
ok(has(u, 1, /egg yolks/), 'an unnamed step after "Tonight:" still gets the egg yolks');
ok(has(u, 2, /vanilla bean paste/), 'and the vanilla bean paste');
ok(has(u, 4, /sprinkles/), 'a "By 2 pm:" step stays in its section and gets the sprinkles');
ok((u.left || []).length === 0, 'no ice cream ingredient left out');
if (bad) { console.log(bad + ' step-match check(s) failed'); process.exit(1); }
console.log('Step ingredients: all good');
