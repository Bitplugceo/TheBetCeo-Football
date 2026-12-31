# TheBetCeo Football ⚽

<!-- FILES START: written by node tools/audit.mjs --write -->

## 📂 The code, in small files

Every subject stands alone in its own folder. Tap a folder to open it, or tap a file below.

| | Subject | Folder | Files |
|---|---|---|---|
| 01 | **Start of the page: first safety, addresses, storage, buttons** | [`parts/01-start`](parts/01-start) | 5 |
| 03 | **Leagues and teams** | [`parts/03-leagues-and-teams`](parts/03-leagues-and-teams) | 3 |
| 04 | **Where games, results and statistics come from** | [`parts/04-data-sources`](parts/04-data-sources) | 2 |
| 05 | **Games of the day and betting lines** | [`parts/05-games-and-lines`](parts/05-games-and-lines) | 3 |
| 09 | **Predict page: from the numbers to the pick** | [`parts/09-predict`](parts/09-predict) | 4 |
| 10 | **Tracked Picks page** | [`parts/10-tracked-picks`](parts/10-tracked-picks) | 7 |
| 12 | **Learner** | [`parts/12-learner`](parts/12-learner) | 4 |
| 14 | **Auto Parlay** | [`parts/14-auto-parlay`](parts/14-auto-parlay) | 16 |
| 15 | **Results by match and reports** | [`parts/15-results-and-reports`](parts/15-results-and-reports) | 6 |
| 16 | **Debug** | [`parts/16-debug`](parts/16-debug) | 4 |
| 17 | **Phone app: messages, storage, refresh, cloud copy** | [`parts/17-phone-app`](parts/17-phone-app) | 6 |
| 18 | **Look: colours, sizes, places** | [`parts/18-look`](parts/18-look) | 33 |
| 20 | **Files that all six engines share** | [`shared`](shared) | 15 |
| 21 | **Server: its other files** | [`worker`](worker) | 24 |
| 22 | **App: service worker and small pages** | front folder | 1 |
| 23 | **Jobs and tools that run on GitHub** | [`tools`](tools) | 33 |
| 24 | **Timers on GitHub** | [`.github/workflows`](.github/workflows) | 7 |

### Every file

<details>
<summary><b>01. Start of the page: first safety, addresses, storage, buttons</b> (5)</summary>

- [parts/ORDER-index.html](parts/ORDER-index.html)
- [parts/01-start/01-words-and-log.js](parts/01-start/01-words-and-log.js)
- [parts/01-start/02-screens.js](parts/01-start/02-screens.js)
- [parts/01-start/03-taps.js](parts/01-start/03-taps.js)
- [parts/01-start/04-boot.js](parts/01-start/04-boot.js)

</details>

<details>
<summary><b>03. Leagues and teams</b> (3)</summary>

- [parts/03-leagues-and-teams/01-league-picker-02.js](parts/03-leagues-and-teams/01-league-picker-02.js)
- [parts/03-leagues-and-teams/01-league-picker-03.js](parts/03-leagues-and-teams/01-league-picker-03.js)
- [parts/03-leagues-and-teams/01-league-picker.js](parts/03-leagues-and-teams/01-league-picker.js)

</details>

<details>
<summary><b>04. Where games, results and statistics come from</b> (2)</summary>

- [parts/04-data-sources/01-read-files.js](parts/04-data-sources/01-read-files.js)
- [parts/04-data-sources/02-prices-now.js](parts/04-data-sources/02-prices-now.js)

</details>

<details>
<summary><b>05. Games of the day and betting lines</b> (3)</summary>

- [parts/05-games-and-lines/01-days-leagues-matches.js](parts/05-games-and-lines/01-days-leagues-matches.js)
- [parts/05-games-and-lines/01-page-day-menu.html](parts/05-games-and-lines/01-page-day-menu.html)
- [parts/05-games-and-lines/02-match-boxes.js](parts/05-games-and-lines/02-match-boxes.js)

</details>

<details>
<summary><b>09. Predict page: from the numbers to the pick</b> (4)</summary>

- [parts/09-predict/01-page-league-section.html](parts/09-predict/01-page-league-section.html)
- [parts/09-predict/02-output-table.js](parts/09-predict/02-output-table.js)
- [parts/09-predict/03-run.js](parts/09-predict/03-run.js)
- [parts/09-predict/04-names-and-checks.js](parts/09-predict/04-names-and-checks.js)

</details>

<details>
<summary><b>10. Tracked Picks page</b> (7)</summary>

- [parts/10-tracked-picks/01-own-picks.js](parts/10-tracked-picks/01-own-picks.js)
- [parts/10-tracked-picks/01-page-card.html](parts/10-tracked-picks/01-page-card.html)
- [parts/10-tracked-picks/01-page-tracker.html](parts/10-tracked-picks/01-page-tracker.html)
- [parts/10-tracked-picks/02-draw-picks.js](parts/10-tracked-picks/02-draw-picks.js)
- [parts/10-tracked-picks/03-settle-by-hand.js](parts/10-tracked-picks/03-settle-by-hand.js)
- [parts/10-tracked-picks/04-backup-and-notes.js](parts/10-tracked-picks/04-backup-and-notes.js)
- [parts/10-tracked-picks/05-live-clock.js](parts/10-tracked-picks/05-live-clock.js)

</details>

<details>
<summary><b>12. Learner</b> (4)</summary>

- [parts/12-learner/01-learning-page-help.js](parts/12-learner/01-learning-page-help.js)
- [parts/12-learner/01-page-edge-lab.html](parts/12-learner/01-page-edge-lab.html)
- [parts/12-learner/02-learn-parts.js](parts/12-learner/02-learn-parts.js)
- [parts/12-learner/03-draw-lab.js](parts/12-learner/03-draw-lab.js)

</details>

<details>
<summary><b>14. Auto Parlay</b> (16)</summary>

- [parts/14-auto-parlay/01-page-ap-modal.html](parts/14-auto-parlay/01-page-ap-modal.html)
- [parts/14-auto-parlay/02-settings.js](parts/14-auto-parlay/02-settings.js)
- [parts/14-auto-parlay/03-games-and-picks.js](parts/14-auto-parlay/03-games-and-picks.js)
- [parts/14-auto-parlay/04-run-and-status.js](parts/14-auto-parlay/04-run-and-status.js)
- [parts/14-auto-parlay/05-table-02.js](parts/14-auto-parlay/05-table-02.js)
- [parts/14-auto-parlay/05-table.js](parts/14-auto-parlay/05-table.js)
- [parts/14-auto-parlay/06-slip.js](parts/14-auto-parlay/06-slip.js)
- [parts/14-auto-parlay/07-check-the-legs.js](parts/14-auto-parlay/07-check-the-legs.js)
- [parts/14-auto-parlay/08-book-slip-02.js](parts/14-auto-parlay/08-book-slip-02.js)
- [parts/14-auto-parlay/08-book-slip.js](parts/14-auto-parlay/08-book-slip.js)
- [parts/14-auto-parlay/09-split-codes-02.js](parts/14-auto-parlay/09-split-codes-02.js)
- [parts/14-auto-parlay/09-split-codes.js](parts/14-auto-parlay/09-split-codes.js)
- [parts/14-auto-parlay/10-random-codes.js](parts/14-auto-parlay/10-random-codes.js)
- [parts/14-auto-parlay/11-leagues.js](parts/14-auto-parlay/11-leagues.js)
- [parts/14-auto-parlay/12-taps-02.js](parts/14-auto-parlay/12-taps-02.js)
- [parts/14-auto-parlay/12-taps.js](parts/14-auto-parlay/12-taps.js)

</details>

<details>
<summary><b>15. Results by match and reports</b> (6)</summary>

- [parts/15-results-and-reports/01-results-by-match-02.js](parts/15-results-and-reports/01-results-by-match-02.js)
- [parts/15-results-and-reports/01-results-by-match-03.js](parts/15-results-and-reports/01-results-by-match-03.js)
- [parts/15-results-and-reports/01-results-by-match.js](parts/15-results-and-reports/01-results-by-match.js)
- [parts/15-results-and-reports/02-edge-of-a-pick.js](parts/15-results-and-reports/02-edge-of-a-pick.js)
- [parts/15-results-and-reports/03-draw-report.js](parts/15-results-and-reports/03-draw-report.js)
- [parts/15-results-and-reports/04-results-rows.js](parts/15-results-and-reports/04-results-rows.js)

</details>

<details>
<summary><b>16. Debug</b> (4)</summary>

- [parts/16-debug/01-debug-panel-02.js](parts/16-debug/01-debug-panel-02.js)
- [parts/16-debug/01-debug-panel-03.js](parts/16-debug/01-debug-panel-03.js)
- [parts/16-debug/01-debug-panel.js](parts/16-debug/01-debug-panel.js)
- [parts/16-debug/01-page-debug.html](parts/16-debug/01-page-debug.html)

</details>

<details>
<summary><b>17. Phone app: messages, storage, refresh, cloud copy</b> (6)</summary>

- [parts/17-phone-app/01-refresh-on-open-02.js](parts/17-phone-app/01-refresh-on-open-02.js)
- [parts/17-phone-app/01-refresh-on-open.js](parts/17-phone-app/01-refresh-on-open.js)
- [parts/17-phone-app/02-refresh-fab.js](parts/17-phone-app/02-refresh-fab.js)
- [parts/17-phone-app/03-app-notify-02.js](parts/17-phone-app/03-app-notify-02.js)
- [parts/17-phone-app/03-app-notify.js](parts/17-phone-app/03-app-notify.js)
- [parts/17-phone-app/04-app-fullbleed.js](parts/17-phone-app/04-app-fullbleed.js)

</details>

<details>
<summary><b>18. Look: colours, sizes, places</b> (33)</summary>

- [parts/18-look/01-page-1-dark-mode-section-02.css](parts/18-look/01-page-1-dark-mode-section-02.css)
- [parts/18-look/01-page-1-dark-mode-section-03.css](parts/18-look/01-page-1-dark-mode-section-03.css)
- [parts/18-look/01-page-1-dark-mode-section-04.css](parts/18-look/01-page-1-dark-mode-section-04.css)
- [parts/18-look/01-page-1-dark-mode-section.css](parts/18-look/01-page-1-dark-mode-section.css)
- [parts/18-look/02-page-2-autocomplete-list-why-pick-details-02.css](parts/18-look/02-page-2-autocomplete-list-why-pick-details-02.css)
- [parts/18-look/02-page-2-autocomplete-list-why-pick-details-03.css](parts/18-look/02-page-2-autocomplete-list-why-pick-details-03.css)
- [parts/18-look/02-page-2-autocomplete-list-why-pick-details-04.css](parts/18-look/02-page-2-autocomplete-list-why-pick-details-04.css)
- [parts/18-look/02-page-2-autocomplete-list-why-pick-details-05.css](parts/18-look/02-page-2-autocomplete-list-why-pick-details-05.css)
- [parts/18-look/02-page-2-autocomplete-list-why-pick-details.css](parts/18-look/02-page-2-autocomplete-list-why-pick-details.css)
- [parts/18-look/03-page-3-dark-mode-engine-alert-02.css](parts/18-look/03-page-3-dark-mode-engine-alert-02.css)
- [parts/18-look/03-page-3-dark-mode-engine-alert-03.css](parts/18-look/03-page-3-dark-mode-engine-alert-03.css)
- [parts/18-look/03-page-3-dark-mode-engine-alert-04.css](parts/18-look/03-page-3-dark-mode-engine-alert-04.css)
- [parts/18-look/03-page-3-dark-mode-engine-alert-05.css](parts/18-look/03-page-3-dark-mode-engine-alert-05.css)
- [parts/18-look/03-page-3-dark-mode-engine-alert.css](parts/18-look/03-page-3-dark-mode-engine-alert.css)
- [parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye-02.css](parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye-02.css)
- [parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye-03.css](parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye-03.css)
- [parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye-04.css](parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye-04.css)
- [parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye.css](parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye.css)
- [parts/18-look/05-page-5-edge-lab-tracked-picks-table-02.css](parts/18-look/05-page-5-edge-lab-tracked-picks-table-02.css)
- [parts/18-look/05-page-5-edge-lab-tracked-picks-table-03.css](parts/18-look/05-page-5-edge-lab-tracked-picks-table-03.css)
- [parts/18-look/05-page-5-edge-lab-tracked-picks-table-04.css](parts/18-look/05-page-5-edge-lab-tracked-picks-table-04.css)
- [parts/18-look/05-page-5-edge-lab-tracked-picks-table-05.css](parts/18-look/05-page-5-edge-lab-tracked-picks-table-05.css)
- [parts/18-look/05-page-5-edge-lab-tracked-picks-table.css](parts/18-look/05-page-5-edge-lab-tracked-picks-table.css)
- [parts/18-look/06-auto-parlay-02.css](parts/18-look/06-auto-parlay-02.css)
- [parts/18-look/06-auto-parlay-03.css](parts/18-look/06-auto-parlay-03.css)
- [parts/18-look/06-auto-parlay.css](parts/18-look/06-auto-parlay.css)
- [parts/18-look/06-learning-page.css](parts/18-look/06-learning-page.css)
- [parts/18-look/06-window-flow.css](parts/18-look/06-window-flow.css)
- [parts/18-look/07-viewport-fill.js](parts/18-look/07-viewport-fill.js)
- [parts/18-look/08-full-screen-windows-02.js](parts/18-look/08-full-screen-windows-02.js)
- [parts/18-look/08-full-screen-windows.js](parts/18-look/08-full-screen-windows.js)
- [parts/18-look/09-copy-confirm.js](parts/18-look/09-copy-confirm.js)
- [parts/18-look/10-touch-area.css](parts/18-look/10-touch-area.css)

</details>

<details>
<summary><b>20. Files that all six engines share</b> (15)</summary>

- [shared/data-quality.js](shared/data-quality.js)
- [shared/fb-formula.js](shared/fb-formula.js)
- [shared/games-used.js](shared/games-used.js)
- [shared/learner-honest.js](shared/learner-honest.js)
- [shared/look.css](shared/look.css)
- [shared/look.js](shared/look.js)
- [shared/match-list.js](shared/match-list.js)
- [shared/one-rule.js](shared/one-rule.js)
- [shared/phone-room.js](shared/phone-room.js)
- [shared/push-all.js](shared/push-all.js)
- [shared/raid.js](shared/raid.js)
- [shared/slip-bangbet.js](shared/slip-bangbet.js)
- [shared/slip-book.js](shared/slip-book.js)
- [shared/slip-mix.js](shared/slip-mix.js)
- [shared/table-view.js](shared/table-view.js)

</details>

<details>
<summary><b>21. Server: its other files</b> (24)</summary>

- [worker/aim.js](worker/aim.js)
- [worker/bb-lines.js](worker/bb-lines.js)
- [worker/book-log.js](worker/book-log.js)
- [worker/book.js](worker/book.js)
- [worker/books-01.js](worker/books-01.js)
- [worker/books-02.js](worker/books-02.js)
- [worker/books-03.js](worker/books-03.js)
- [worker/books-sport.js](worker/books-sport.js)
- [worker/books.js](worker/books.js)
- [worker/engine-lock-01.js](worker/engine-lock-01.js)
- [worker/engine-lock-02.js](worker/engine-lock-02.js)
- [worker/engine-lock.js](worker/engine-lock.js)
- [worker/espn.js](worker/espn.js)
- [worker/fb-worker.js](worker/fb-worker.js)
- [worker/lines-sport.js](worker/lines-sport.js)
- [worker/lines.js](worker/lines.js)
- [worker/picks.js](worker/picks.js)
- [worker/push-01.js](worker/push-01.js)
- [worker/push-02.js](worker/push-02.js)
- [worker/push-03.js](worker/push-03.js)
- [worker/push.js](worker/push.js)
- [worker/sporty.js](worker/sporty.js)
- [worker/store.js](worker/store.js)
- [worker/usage.js](worker/usage.js)

</details>

<details>
<summary><b>22. App: service worker and small pages</b> (1)</summary>

- [sw-app.js](sw-app.js)

</details>

<details>
<summary><b>23. Jobs and tools that run on GitHub</b> (33)</summary>

- [tools/audit.mjs](tools/audit.mjs)
- [tools/backtest-core.mjs](tools/backtest-core.mjs)
- [tools/build.mjs](tools/build.mjs)
- [tools/clock-jobs.mjs](tools/clock-jobs.mjs)
- [tools/clock.mjs](tools/clock.mjs)
- [tools/engine-job.mjs](tools/engine-job.mjs)
- [tools/engine-lock.client.js](tools/engine-lock.client.js)
- [tools/espn-leagues.mjs](tools/espn-leagues.mjs)
- [tools/every-ten.mjs](tools/every-ten.mjs)
- [tools/free-sources.mjs](tools/free-sources.mjs)
- [tools/games-core.mjs](tools/games-core.mjs)
- [tools/graduation-core.mjs](tools/graduation-core.mjs)
- [tools/learn-core.mjs](tools/learn-core.mjs)
- [tools/lines-core.mjs](tools/lines-core.mjs)
- [tools/lines-job.mjs](tools/lines-job.mjs)
- [tools/lock-inputs.mjs](tools/lock-inputs.mjs)
- [tools/locked-notes.mjs](tools/locked-notes.mjs)
- [tools/look.mjs](tools/look.mjs)
- [tools/market.mjs](tools/market.mjs)
- [tools/ninety.mjs](tools/ninety.mjs)
- [tools/past-job.mjs](tools/past-job.mjs)
- [tools/r2-store.mjs](tools/r2-store.mjs)
- [tools/ratings-core.mjs](tools/ratings-core.mjs)
- [tools/report.mjs](tools/report.mjs)
- [tools/season-core.mjs](tools/season-core.mjs)
- [tools/slate-core-01.mjs](tools/slate-core-01.mjs)
- [tools/slate-core-02.mjs](tools/slate-core-02.mjs)
- [tools/slate-core.mjs](tools/slate-core.mjs)
- [tools/split-text.mjs](tools/split-text.mjs)
- [tools/supply-core.mjs](tools/supply-core.mjs)
- [tools/team-names.mjs](tools/team-names.mjs)
- [tools/trust-core.mjs](tools/trust-core.mjs)
- [tools/value-core.mjs](tools/value-core.mjs)

</details>

<details>
<summary><b>24. Timers on GitHub</b> (7)</summary>

- [.github/workflows/check.yml](.github/workflows/check.yml)
- [.github/workflows/clock.yml](.github/workflows/clock.yml)
- [.github/workflows/deploy-fb-worker.yml](.github/workflows/deploy-fb-worker.yml)
- [.github/workflows/look.yml](.github/workflows/look.yml)
- [.github/workflows/past.yml](.github/workflows/past.yml)
- [.github/workflows/report.yml](.github/workflows/report.yml)
- [.github/workflows/tests.yml](.github/workflows/tests.yml)

</details>

`index.html` do not stand here: they are joined from these small files by `node tools/build.mjs` when the engine is published, because the phone and the server ask for one file.

<!-- FILES END -->

## About this engine

The sixth TheBetCeo engine: five markets — **Over/Under goals, Both Teams To Score, Double Chance, Asian Handicap, Team total goals** — after ninety minutes, with basketball-style Auto Parlay. Draw and correct score are deleted. It predicts every game that has a price, holds SportyBet's price against the fair price of a second
bookmaker, and keeps a pick when SportyBet pays more. Picks run in shadow until 300 settled ones beat the last fair price before the start; then their market opens by itself. It places no bet.

- `shared/fb-formula.js` the formula, one text for page, job and server
- `worker/` the server: records prices every five minutes, holds the picks, the PIN lock, notifications and SportyBet codes
- `tools/lines-job.mjs` and `tools/engine-job.mjs` every hour, and again every ten minutes in between: prices and results, then predictions, settlement, league and market trust
- `tools/past-job.mjs` every day: past games, team ratings, the learner; once a week the test on past seasons
- `tests/` run before every deploy

Secrets (Settings, Secrets and variables, Actions): `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and `ENGINE_PIN` (4 to 8 digits). Without a PIN the
predictions are open to everybody who knows the address, and no codes are made. Never write a key or a PIN in a file, a note or a commit: this repository is public.

## Notes

- [LOCKED-NOTES.md](LOCKED-NOTES.md): what the owner chose
- [AUDIT-PROMPT.md](AUDIT-PROMPT.md): how an audit goes
- [MAP.md](MAP.md): every file, what stands in it and which files it works with
