# Notes for building Three Beau and heaps apps

## Every app we make must open with bad or no signal

This applies to every app we build: customer apps (Halberstadt's, Ready to Remodel, K1 Range Log, and every new one) as well as the heaps apps. An app that shows a black or blank screen on weak cell service looks broken, even if nothing else is wrong.

Before any app launches, check all of these:

1. **Service worker.** The app registers a service worker scoped to its own folder. Copy `app/sw.js` as the model:
   - Pages are network-first with a short wait (about 2.5 seconds), then fall back to the saved copy. Never let a page hang on a slow connection.
   - Scripts, styles, icons and fonts (including Google Fonts) are served from the cache right away and refreshed in the background.
   - The page posts the list of files it just loaded to the service worker, so the very first visit is saved too.
   - Cached pages are matched with `ignoreSearch`, so links with `?code=` or other query strings still open offline.
   - Data APIs (Supabase, the smart-features function) are never cached by the service worker.
2. **Data lives on the phone first.** The app draws from what's saved on the phone before it tries the network, and syncs in the background. No screen may wait on the network before it shows something.
3. **Offline fallback page.** If the app was never opened with signal, show a friendly "No signal right now" page with a Try again button, never a blank screen.
4. **Test it before launch.** Load the app once, turn the network off (Playwright `context.set_offline(True)`, or airplane mode on a real phone) and reload. The app must open with the customer's information showing. Also test on a slow connection.
5. **Tell the customer** that the app saves itself the first time they open it with signal, and after that opens anywhere.

## Other things that must hold in every app

- **Never lose what someone typed or snapped.** If a smart feature or save fails, put their text back in the box (or keep their photo) and offer a one-tap Try again. Never clear input before the request succeeds.
- **Smart-feature answers need enough room.** Give long jobs (long receipts, multi-part requests) a big enough output budget the first time. Cut tall photos into overlapping slices so small print stays readable. Tell the model to list only what it can read and never invent items or prices.
- **Show a mismatch, don't hide it.** When a scanned receipt's lines don't add up to its total, warn and offer "Snap the rest of it".
- **Renaming never orphans data.** Renaming or removing a category, store or list must carry its items along.
- **Every name a person types can be edited later**, to fix typos.

## Kid jobs in heaps Kitchen

- Kid jobs are built from each recipe's own ingredients and steps (`kidJobs` and `jobsFor` in `app/shared/lib.js`). Every job must name only things that recipe actually uses. Pizza night never gets a butter job.
- New recipes, rewritten recipes ("Make it my way"), recipes added by Ask and Level Up plans all go through the same builder. Don't hard-code a list of jobs into recipe data. A recipe's own `jobs` are only used when a person wrote them (`jobsMine`).
- `.github/sitecheck/kid_jobs_test.js` runs before every publish and fails the build if any job names something missing from its recipe. When you add a kind of recipe or a new job rule, add a sample recipe to that test.

## Every meal and prep task opens its recipe

- When a chat loads meals (`k.meals`) or prep (`k.days`), link each one to a saved recipe: `recipe: <id>` on a meal, `r: <id>` on a task. If the recipe isn't saved yet, save it first, then link it.
- Plain text with no recipe is only for things that need none (cheese sticks, fruit, takeout). "Make granola" with no recipe is a bug.
- Before adding a recipe, check the recipe box for one with the same name. Give variations their own clear names ("Pizza night: pesto and tomato"), never a second "Pizza night".

## Prep days in heaps Kitchen must read cleanly

- Every prep day (`k.days` `timeline`) is saved through `HPlan.fix` in `app/shared/plancheck.js` (the Kitchen app wraps `H.put` for `k.days`). It splits a task holding two jobs ("Morning: … Night: …"), moves a time written in the words into `time`, keeps the task line short and moves the rest into `detail`, drops exact repeats and summary tasks that only repeat other tasks, relinks a recipe that doesn't match its task, and keeps a fully timed day in time order. Nothing a person wrote is thrown away.
- Write prep the clean way to begin with: one job per task, a short task line, extra words in `detail`, a `time` (Morning, Midday, Afternoon, Once cool, Night) on every task of a busy day, the oven only cooling down through the day, and `r` pointing at the recipe the task names.
- Before loading any Kitchen plan for a family, run `node .github/sitecheck/plancheck_cli.js plan.json` and fix everything it lists.
- `.github/sitecheck/plan_check_test.js` runs before every publish. When you find a new kind of messy task, add it there.

## heaps Music and heaps Homeschool: plans are data, not code

Both apps are shared by every family. Never write a kid's name, an instrument, a school day or a number of kids into the code. A custom order is content saved under the family's code:

- **Music:** `m.players` (one per player: name, color, `days`, `inst: [{k, n, min, days}]`, teacher, lesson day/time, what to bring), `m.songs` (`st` 0 learning, 1 polishing, 2 mastered), `m.events` for recitals. Level Up goes in `m.plan` `main`: `{v: 2, weeks: ['YYYY-MM-DD' Mondays], wk: {'1': {title, concert, p: {<player id>: {<inst k>: {t, s, what, steps: [], got, tip}}}}}}`.
- **Homeschool:** `h.kids` (name, `grade`, color), `h.setup` (`days`, `start`, `weeks`, `state`, `needDays`, `needHours`), `h.subj` for a family's own books (`from`, `to`, `per`, `unit`, `days`, `time`, `min`). Level Up goes in `h.plan`: `meta` `{weeks, days, state, kids: [{id, pid, name, c, grade}]}`, `w<n>` `{info: {theme, tw}, days: {Mon: {k: {<kid id>: [{k, t, l, d}]}}}}`, `t<n>` themes.
- **Homeschool lesson extras:** an item can carry `how: [[title, text]]` (`- item`, `1. step`, `**bold**`, `[label](https://link)`; hidden in kid view because it holds answers). A week can carry `pages: [{id, t, who, on: [[day, item key]]}]`; each page is an image saved with `H.putPhoto` under that id. When a page changes, give it a new id, because phones keep the old one. A day missing from a week's `days` is skipped, not counted as missed. `hide: [...]` on a theme retires printable sets that no longer match it.
- The first plans (`kids: {her, his}` / `{her, kid, two}`) still open. Don't remove that support while a family uses it.
- Everything on the intake form has to have a place in the app.

## Saving

- `H.put` is the only way to save. Unsent changes are kept in `heaps.v1.dirty.<vault>` and anything newer on the phone than on the server is sent again, so closing the app offline never strands a change.
- Photos go through `H.putPhoto`, which queues them when there's no signal.
- Bump `?v=` on every page that loads a shared file when that file changes. Phones serve the saved copy first.

## Level Up music comes with the sheet music

- Every piece in a Level Up plan needs real sheet music in `m.sheets`: `{id, who, inst, name, by, abc, tip}`. A lesson lists them in `sheets: ['id']`; a song points at one with `sheet`.
- `abc` is ABC notation. Write originals or arrange public-domain tunes only. Never write out a song that's under copyright; the family buys that page and snaps a photo.
- Check every piece: each bar adds up to the meter in both hands, and the melody matches the real tune.
- Finished pages can also be attached as images in `photos` (saved with `H.putPhoto`).

- **Full weekly pages** (day list, how-tos, tab, worksheets, print) go in `m.book`, one record per player per week (`app/music/pages.js`). They load from a plan file in Grown-ups, "Add a plan file", which only adds. Never commit a family's plan file, and never use "Restore from a backup file" to add content: it clears whatever isn't in the file.
- **Level Up goes on top of the app price**, for Kitchen, Homeschool and Music alike. The order form (`objs` script in `heaps.html`) and the `checkout` part of the `heaps-mail` Supabase function must charge the same total. Never publish one without the other.

## Every instruction must stand on its own

A parent or kid should never have to ask what a step means. This goes for every practice step, lesson, worksheet and printout, in every app.

- Each step says **where** (the page, and which line or measures), **how** (hands alone or together, solid or broken, slow or at speed), **how many times or how long**, and **when it's done**.
- A bare label ("shapes 5 to 8", "old favorites", "warm-up", "twice through") is never enough. In `m.book`, a day's item carries `x` (the short label) and `h` (the full directions). Both are required, in the app and on the printed page.
- If a step uses something from another week, name the week and the page.
- If one day splits a job into two parts, say so on every day that job continues. Don't count on them remembering yesterday.
- Never ask for a whole piece if a line of it hasn't been practiced yet. Say which part is new and how to learn it first.
- Before loading a plan, read each step as if you'd never seen it. If a question comes to mind, answer it in the step.
- `.cont` marks a page that continues the one before it. It doesn't count as a page number.
