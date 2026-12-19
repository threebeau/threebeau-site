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
