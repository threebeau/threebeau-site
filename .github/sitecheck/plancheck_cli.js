// Check a Kitchen plan file before it goes to a family.
//   node .github/sitecheck/plancheck_cli.js path/to/plan.json
// Finds every prep day (anything with a `timeline` list) and every recipe (anything with a
// `name` and `steps`) in the file, runs the prep-list checker and lists what needs fixing.
// Exits with 1 if anything does, so a plan with problems can't be sent by mistake.
const fs = require('fs'), P = require('../../app/shared/plancheck.js');
const file = process.argv[2];
if (!file) { console.log('Usage: node .github/sitecheck/plancheck_cli.js plan.json'); process.exit(2); }
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const days = [], recipes = [];
(function walk(v) {
  if (Array.isArray(v)) return v.forEach(walk);
  if (!v || typeof v !== 'object') return;
  if (Array.isArray(v.timeline)) days.push(v);
  if (v.id && v.name && Array.isArray(v.steps)) recipes.push({ id: v.id, name: v.name });
  Object.values(v).forEach(walk);
})(data);
let n = 0;
days.forEach(d => {
  const issues = P.check(d.timeline, { recipes });
  if (!issues.length) return;
  console.log('\n' + (d.date || d.id || 'A day') + (d.title ? ' \u00B7 ' + d.title : ''));
  issues.forEach(i => { n++; console.log('  - ' + i.msg); });
});
console.log(n ? '\n' + n + ' thing(s) to fix in ' + days.length + ' day(s).' : 'All ' + days.length + ' prep day(s) read well.');
process.exit(n ? 1 : 0);
