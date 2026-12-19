// Kid jobs must only name things the recipe actually uses.
// Runs before every publish: a wrong job (like "grate the cold butter" on pizza night) fails the build.
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../../app/shared/lib.js'), 'utf8');
const w = {};
new Function('window', src)(w);
const L = w.HLIB;
if (!L || !L.jobsFor) { console.error('HLIB.jobsFor not found'); process.exit(1); }

const R = (name, ingredients, steps) => ({ name, ingredients: ingredients.map(t => ({ t })), steps: steps || [] });
const recipes = [
  R('Pizza night', ['Dough (3 crusts)', '1½ cups marinara', '4 cups mozzarella', '1 bell pepper, sliced', '½ cup sliced olives', '8 oz mushrooms, sliced']),
  R('Loaf and pizza dough (midweek bake)', ['½ cup bubbly starter', '1½ cups lukewarm water', '3½ cups all-purpose einkorn', '2 tsp fine salt', '1½ tbsp olive oil']),
  R('Creamy cauliflower soup', ['6 tbsp butter', '3 celery stalks', '2 heads cauliflower', '9 cups broth', '2 cups milk', '2 cups shredded cheddar'], ['Simmer until soft, then blend.']),
  R('Mushroom, spinach and cheese quesadillas', ['10 tortillas', '1 tbsp butter', '8 oz mushrooms', '3 handfuls spinach', '3 cups shredded cheddar']),
  R('Snickerdoodles', ['4 tbsp butter', '⅓ cup coconut sugar', 'half a beaten egg', '¾ cup einkorn', '½ tsp cream of tartar'], ['Roll balls in cinnamon sugar.']),
  R('Sourdough cinnamon rolls', ['½ cup starter', '¾ cup warm milk', '4 tbsp butter', '1 egg', 'Glaze: 4 oz cream cheese']),
  R('Hidden-veggie beef bolognese', ['1 lb ground beef', '2 carrots', '1 jar marinara', '1 cup chicken broth', '1 lb spaghetti']),
  R('Birthday dinner: crescent dogs', ['16 organic uncured beef hot dogs', '2 cans crescent rolls', 'ketchup and mustard']),
  R('Egg salad wraps', ['8 hard-boiled eggs', '¼ cup mayo', '2 celery stalks', '4 tortillas', 'spring mix']),
  R('Ice cream: gingerbread', ['2 cups heavy cream', '1 cup whole milk', '½ cup maple syrup', '4 egg yolks', '1 tsp ground ginger']),
  R('Sesame cucumber salad', ['3 cucumbers', '2 tbsp rice vinegar', '1 tbsp toasted sesame oil', '1 tbsp tamari']),
  R('Veggie rice bowls with fried eggs', ['6 cups cooked rice', '8 eggs', '2 carrots, shredded', '1 bag spinach', '2 cups edamame']),
  R('Maple vanilla granola', ['4½ cups rolled oats', '¾ cup pumpkin seeds', '¾ cup maple syrup', '½ cup coconut oil']),
  R('Tomato basil soup', ['2 cans crushed tomatoes', '1 carrot', '2 cups broth', '2 tbsp butter'], ['Simmer 20 minutes.']),
  R('Maple cutout cookies', ['8 tbsp butter', '½ cup coconut sugar', '1 egg', '300 g einkorn'], ['Cut trees, stars and snowflakes.']),
  R('Dutch oven popcorn', ['½ cup popcorn kernels', '3 tbsp coconut oil', 'salt']),
  R('Roasted Brussels sprouts', ['2 bags Brussels sprouts', '3 tbsp avocado oil', '⅓ cup grated parmesan', '2 tbsp maple syrup'], ['Roast at 425°F.']),
];

// Food words a job might name. If a job names one, the recipe has to contain it.
const FOOD = ['butter', 'cheese', 'mozzarella', 'cheddar', 'parmesan', 'flour', 'einkorn', 'sugar', 'egg', 'dough', 'rice', 'pasta', 'spaghetti', 'noodle', 'lasagna',
  'sauce', 'spinach', 'lettuce', 'kale', 'tortilla', 'meatball', 'beef', 'chicken', 'turkey', 'bacon', 'sausage', 'oats', 'granola', 'yogurt', 'cream', 'milk',
  'carrot', 'potato', 'pepper', 'mushroom', 'tomato', 'cucumber', 'apple', 'banana', 'berries', 'sprinkles', 'chocolate', 'pizza', 'quesadilla', 'custard',
  'jam', 'pancake', 'waffle', 'bagel', 'pretzel', 'broth', 'dressing', 'ranch', 'glaze', 'dip', 'batter', 'thumbprint', 'cutter', 'salad', 'slaw', 'soup', 'pot'];
const stem = s => s.toLowerCase().replace(/[^a-z ]/g, ' ');
let bad = 0;
for (const r of recipes) {
  const txt = stem([r.name, ...r.ingredients.map(i => i.t), ...r.steps].join(' '));
  for (const band of ['little', 'kid', 'big', 'teen']) {
    for (const job of L.jobsFor(r, band)) {
      let j = stem(job);
      // phrases that are fine as a whole when the recipe has them
      for (const ph of ['cream cheese', 'peanut butter', 'ice cream']) if (j.includes(ph) && txt.includes(ph)) j = j.replace(ph, ' ');
      for (const f of FOOD) {
        if (!new RegExp('\\b' + f).test(j)) continue;
        const ok = f === 'cream' ? /\bcream\b(?! cheese| of)/.test(txt) && !/cream cheese|cream of/.test(txt.match(/\bcream\b.{0,7}/)?.[0] || '') || /heavy cream/.test(txt)
          : f === 'cheese' ? /\b(cheese|mozzarella|cheddar|parmesan)\b/.test(txt.replace(/cream cheese/g, ''))
          : f === 'custard' ? /ice cream/.test(txt)
          : f === 'cutter' ? /\bcut (trees|stars|shapes)|cutter/.test(txt)
          : f === 'pot' ? /\b(soup|chili|simmer)\b/.test(txt)
          : f === 'dough' ? /\b(dough|starter|crusts?|einkorn|flour)\b/.test(txt)
          : f === 'chicken' ? /chicken(?! broth| stock)/.test(txt)
          : f === 'beef' ? /beef(?! hot dog)/.test(txt)
          : f === 'egg' ? /\begg/.test(txt)
          : new RegExp('\\b' + f).test(txt);
        if (!ok) { bad++; console.error(`WRONG kid job for "${r.name}" (${band}): "${job}" names ${f}, which isn't in the recipe`); }
      }
    }
  }
}
// Spot checks on the cases that went wrong before
const first = (name, band) => L.jobsFor(recipes.find(r => r.name === name), band)[0];
const expect = (cond, msg) => { if (!cond) { bad++; console.error('WRONG: ' + msg); } };
expect(!/butter/i.test(L.jobsFor(recipes[0], 'big').join('|')), 'pizza night must never get a butter job');
expect(/pizza|dough|cheese/i.test(first('Pizza night', 'big')), 'pizza night big kid should get a pizza job, got: ' + first('Pizza night', 'big'));
expect(!/pizza/i.test(L.jobsFor(recipes[1], 'little').join('|')), 'a bake-day dough recipe is not pizza night');
expect(/custard|mix-ins|ice cream/i.test(first('Ice cream: gingerbread', 'big')), 'ice cream gets ice cream jobs');
if (bad) { console.error(bad + ' wrong kid job(s). Fix app/shared/lib.js kidJobs before publishing.'); process.exit(1); }
console.log('Kid jobs OK across ' + recipes.length + ' recipes and 4 age groups');
