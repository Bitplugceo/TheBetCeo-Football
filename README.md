# TheBetCeo Football

The sixth TheBetCeo engine: five markets — **Over/Under goals, Both Teams To Score, Double Chance / Draw No Bet, Asian Handicap, Team total goals** — after ninety minutes, with basketball-style Auto Parlay. Draw and correct score are deleted. It predicts every game that has a price, holds SportyBet's price against the fair price of a second
bookmaker, and keeps a pick when SportyBet pays more. Picks run in shadow until 300 settled ones beat the last fair price before the start; then their market opens by itself. It places no bet.

- `shared/fb-formula.js` the formula, one text for page, job and server
- `parts/` the page in small files, one folder for each subject; `node tools/build.mjs` joins them with `shared/` into `index.html`; `MAP.md` lists them all
- `worker/` the server: records prices every five minutes, holds the picks, the PIN lock, notifications and SportyBet codes
- `tools/lines-job.mjs` and `tools/engine-job.mjs` every hour: prices and results, then predictions, settlement, league and market trust
- `tools/past-job.mjs` every day: past games, team ratings, the learner; once a week the test on past seasons
- `tests/` run before every deploy

Secrets (Settings, Secrets and variables, Actions): `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDBET_API_KEY`, and `ENGINE_PIN` (4 to 8 digits). Without a PIN the
predictions are open to everybody who knows the address, and no codes are made. Never write a key or a PIN in a file, a note or a commit: this repository is public.
