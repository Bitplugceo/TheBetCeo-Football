# Read this first: the owner's standing rules

These rules are for every person and every model that reviews, audits, fixes or builds anything here.

## Rule 1: this engine only (owner order 31 Dec 2026; fix-for-all deleted)

There are six engines, and they are one product:

| Engine | Repository |
|---|---|
| Basketball | `Bitplugceo/TheBetCeo-Basketball` |
| Ice hockey | `Bitplugceo/TheBetCeo-Ice-Hockey` |
| American football | `Bitplugceo/TheBetCeo-American-Football` |
| Tennis | `Bitplugceo/TheBetCeo-Tennis` |
| Baseball | `Bitplugceo/TheBetCeo-Baseball` |
| Football (soccer) | `Bitplugceo/TheBetCeo-Football` |

This repository is **football** (soccer). It has five markets and never more: **Over/Under goals, Both Teams To Score, Double Chance, Asian Handicap, Team total goals**, all after ninety minutes. Draw and correct score are deleted permanently (the owner, 29 Dec 2026). Auto Parlay is basketball-style, adapted to the five markets. Input rules: form last 5 newest-first, all senior competitive only (league, domestic cup, league cup, super cup, continental; no friendlies/youth/reserve/women); venue last 5 home A / away B same scope; H2H last 5, no year limit, recent weighted more, over 3 years less weight, 90-minute score only; fewer than 4 form games = NO PLAY (min-4, last-5 form; ratings history kept labelled), never padded. LOCKED #48 (owner, 1 Jan 2027): odds/price are deleted from every decision (no value door, EV, price receipt, CLV/closing, display or setting); odds only identify a line transiently (and, LOCKED #51, stand beside a booked code for display only). Superbet is deleted entirely. Lines are Bangbet's only; the picks are translated to SportyBet's catalogue numbers and booked there directly, one SportyBet code only, max 50, no converter (LOCKED #51, owner, 2 Jan 2027); a single tap on Book on SportyBet shows SportyBet's own code only, double-tapping the same button books a Bangbet code only instead (LOCKED #52, owner, 2 Jan 2027). Before predicting, the cached SportyBet catalogue is checked at market level (minimal calls): a market not listed, or a stale/absent catalogue, is NO PLAY for that market only. Chances come from own ratings and last-five form; a pick must clear its percentage edge threshold (OU 8% of 2.5, team total 10% of 1.5, handicap 8% of projected total, BTTS 5 / Double Chance 15 chance points), units shown. Winner never. LOCKED #49 (owner, 2 Jan 2027): main line only — the mid lines Over/Under 2.5, team total 1.5, Asian handicap 0.5; no alternate low line (0.5/1.5 goals etc.) is chased when the main line fails its edge, is unlisted on SportyBet, or is gone at Bangbet booking: that market/leg is NO PLAY / left out and named. LOCKED #50 (owner, 2 Jan 2027): the price receipt is deleted entirely — no receipt/evidence is made, shown, counted or stored, no priced/both-prices/weekly-price-report count, and no money or against-the-last-price measure in UI, league pauses or storage; settlement/results stay. Auto Parlay and Tracked Picks show the same picks (LOCKED-NOTES.md #37), with a SportyBet code, and they are settled.

- Deal only with football when football is named. Do not mirror fixes to other engines.

## Rule 2: only the owner's choices are locked

- By the owner's order of 30 December 2026 the audit starts new. No code is "already checked": every file may be questioned.
- `LOCKED-NOTES.md` lists what the owner chose (design and behaviour). Do not change a choice without the owner's word. A choice is no proof that the code round it is right: that code is audited like all other code.
- A fix gets no locked note. It gets a test that fails without the fix. Only a new choice of the owner gets a note, in **each** engine: add it to `tools/locked-notes.json`, then run `node tools/locked-notes.mjs --write`.
- Blocks marked `LOCKED INPUT` are changed only when the owner asks for that change in their own words.
- A fault that a test proves inside a `LOCKED INPUT` block is told to the owner, who decides.

## Rule 3: where the code stands

- The code stands in small files in `parts/`, one folder for each subject, in the order of the audit. `MAP.md` lists every file, what stands in it and which files it works with.
- The big files do not stand in the repository. The website and the workflows join them with `node tools/build.mjs`; run it once in a fresh copy, before the tests.
- Never change a joined file. Change the part, then run `node tools/build.mjs` and `node tools/audit.mjs --write` (it writes the map and the list with links in `README.md`, the front page on GitHub).
- `node tools/build.mjs --where index.html:1234` names the part that a line of the page comes from.
- A new part is named in the `parts/ORDER-` file of its big file, at the place where it has to stand. Keep a part under about 400 lines, one subject in each.
- Files in `shared/` with the same name in several engines hold the same text. Change all of them, then join in each engine.
- `index.html` is a joined file; the server stands in small files in `worker/`. The formula is `shared/fb-formula.js`, one text for the page, the hourly job and the server.

## Rule 4: how an audit goes

1. An audit follows `AUDIT-PROMPT.md`, word for word. `node tools/audit.mjs` names the next file. Read the whole file, and the files that `MAP.md` says it works with. Each section is read at least twice, and again and again until a whole pass finds nothing new; then the file the same way.
2. An issue counts only when a test proves it: write the test, see it fail, then fix the fault, see it pass. What is not proven yet is told apart, as UNPROVEN, with the test that would decide it; it is never counted or fixed as an issue.
3. Look for the same fault in the other five engines (rule 1).
4. Faults found and fixed: `node tools/audit.mjs found FILE NUMBER`. Nothing found: `node tools/audit.mjs clean FILE`.
5. Two clean audits in a row, made as two separate audits, finish a file. When the file is changed, it opens again by itself. A finished file is opened again only for a fault that a test proves.
6. When all files are finished, the paths between the files are audited the same way (the last table of `MAP.md`): follow one real game through every step.

## Rule 5: how work is finished

- Commit straight to `main`. A push to `main` deploys the engine.
- Give each change a test.
- A new test must be named in `.github/workflows/tests.yml` and, when it needs no browser, in `deploy-fb-worker.yml`.
- `shared/{phone-room,table-view,data-quality,slip-book,raid}.js`, `tools/engine-lock.client.js`, `worker/engine-lock.js`, `worker/push.js`, `worker/lines.js`, `tools/r2-store.mjs` and `tools/clock.mjs` do the same as in baseball; a fix there is made in all of them.
- Before a push, run the whole suite, `node tests/locked-notes.test.mjs`, `node tests/locked-inputs.test.mjs` and `node tests/parts.test.mjs`.
- The repositories and their job logs are public: no PIN, key, address or personal data in code, notes, commits or logs.
- Report to the owner in short, plain words, and say honestly what was not done or not tested.
