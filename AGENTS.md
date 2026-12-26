# Read this first: the owner's standing rules

These rules are for every person and every model that reviews, audits, fixes or builds anything here.

## Rule 1: a fix for one is a fix for all

There are six engines, and they are one product:

| Engine | Repository |
|---|---|
| Basketball | `Bitplugceo/TheBetCeo-Basketball` |
| Ice hockey | `Bitplugceo/TheBetCeo-Ice-Hockey` |
| American football | `Bitplugceo/TheBetCeo-American-Football` |
| Tennis | `Bitplugceo/TheBetCeo-Tennis` |
| Baseball | `Bitplugceo/TheBetCeo-Baseball` |
| Football | `Bitplugceo/TheBetCeo-Football` |

This repository is **football** (soccer). It has two markets and never more: **draw** and **correct score**, both after ninety minutes. It has no Auto Parlay, and no meetings or last-ten rule that decides a pick. Every game is predicted; picks run in shadow (NO PLAY, no codes) until their market has proven itself, then they open by themselves.

- Whatever you fix, change or add in one engine, you do in the other five too, as far as they have that part, in the same piece of work. The owner must never have to ask for it.
- Before you say that something is done, look in all six. The same feature has the same name, the same look, the same place and the same behaviour in each.
- **The only exception:** the fix is personal to that engine alone and does not fit the others (a rule of one sport, a market or a data source that only one has). Then say so plainly in your report and in the locked note: which engine, and why it does not fit the rest.
- If you can not reach one of the six repositories, say which one is still open. Do not call the work finished.

## Rule 2: what is fixed stays fixed

- `LOCKED-NOTES.md` lists what was fixed for good. Do not review, reopen or change it. The code carries `LOCKED NOTE #N` at the place; a few old notes, and notes about workflows, documents or words, have no mark, and the note itself names their file.
- Every new fix gets its own note in **each** engine. The numbers are each engine's own and have no gaps: add it to `tools/locked-notes.json`, then run `node tools/locked-notes.mjs --write`.
- Blocks marked `LOCKED INPUT` are changed only when the owner asks for that change in their own words.

## Rule 3: how work is finished

- Commit straight to `main`. A push to `main` deploys the engine.
- `index.html` is built: change `app/` or `shared/`, then run `node tools/build.mjs`. Never change `index.html` itself. The formula is `shared/fb-formula.js`, one text for the page, the hourly job and the server.
- `shared/{phone-room,table-view,data-quality,slip-book,raid}.js`, `tools/engine-lock.client.js`, `worker/engine-lock.js`, `worker/push.js`, `worker/lines.js`, `tools/r2-store.mjs` and `tools/clock.mjs` do the same as in baseball; a fix there is made in all of them.
- Give each change a test. In this engine a new test must be listed in `.github/workflows/tests.yml` and, when it needs no browser, in `deploy-fb-worker.yml`.
- Before a push, run the whole suite, `node tests/locked-notes.test.mjs` and `node tests/locked-inputs.test.mjs`.
- The repositories and their job logs are public: no PIN, key, address or personal data in code, notes, commits or logs.
- Report to the owner in short, plain words, and say honestly what was not done or not tested.
