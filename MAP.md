# Map of this engine

Written by `node tools/audit.mjs --write`. Do not change it by hand.

The audit goes from number 1 to the last number. A file is finished after two clean audits in a row. When the file is changed, it opens again by itself.

83 files, 0 finished.

- **Works with**: the numbers of the files it shares names with, the closest first. Look at them when a fault leaves the file.
- 🔒: it holds a LOCKED INPUT part, which is changed only when the owner asks for it.

The big files `index.html` are joined from the parts by `node tools/build.mjs`; they are not in this list.

## 01. Start of the page: first safety, addresses, storage, buttons

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 1 | `parts/ORDER-index.html` | 111 | #time-limit-v1, #look-css, #look-js, #headerErrorBtn, #trackerToggleBtn, #afdbBtn, #engineRelockBtn, #copy-confirm-v1 and 5 more | 6, 31, 34, 38, 57 | open |
| 2 | `parts/01-start/01-taps.js` | 61 | resultRows, draw, show, closeAll, raid, inputsText, outText, pickGame and 5 more | 4, 6, 7, 10, 11, 12, 13, 15, 31, 34 | open |

## 03. Leagues and teams

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 3 | `parts/03-leagues-and-teams/01-league-picker.js` | 272 | init, opts, letterOf, label, render, measure, jump, startLabelPolling and 30 more | 6, 9, 34, 38 | open |

## 04. Where games, results and statistics come from

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 4 | `parts/04-data-sources/01-sync-with-server.js` | 76 | sendLog, replayLog, note, paintFault, fault, keep, kept, pull and 9 more | 2, 6, 12, 13, 18, 30, 31, 34, 35, 38 | open |

## 09. Predict page: from the numbers to the pick

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 5 | `parts/09-predict/01-page-league-section.html` | 125 | #leagueSection, #leagueSelect, #leagueNote, #espnSection, #fixtureToolbar, #fixtureSelectLabel, #fixtureSelect, #teamALabel and 98 more | 6, 31, 34, 38, 57 | open |
| 6 | `parts/09-predict/02-draw-home.js` | 56 | dayList, dayNow, shown, dayMenu, setDay, setLeague, status, drawHome and 8 more | 1, 2, 3, 4, 11, 13, 25, 31, 34, 38 | open |

## 10. Tracked Picks page

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 7 | `parts/10-tracked-picks/01-draw-picks.js` | 27 | statusCell, trackerEmptyText, drawPicks, hand, settleTap | 2, 6, 11, 31, 34, 37, 38 | open |

## 12. Learner

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 8 | `parts/12-learner/01-learning-page-help.js` | 99 | textOf, style, build, show, close, decorate, queue, install and 1 more | 34, 38, 57 | open |
| 9 | `parts/12-learner/02-learn-parts.js` | 29 | dn2, marketRows, learnParts, drawLearn | 2, 3, 6, 10, 14, 31, 34 | open |
| 10 | `parts/12-learner/03-draw-lab.js` | 37 | drawHealth, stats, drawLab, copy, file, plain, learnText, csv and 1 more | 2, 6, 9, 14, 31, 34, 35, 38 | open |

## 14. Auto Parlay

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 11 | `parts/14-auto-parlay/01-draw-ap.js` | 56 | ask, asked, custom, customEnd, customOk, gradeAtLeast, chooseLeg, slipLegs and 9 more | 2, 6, 7, 12, 31, 33, 34, 38 | open |
| 12 | `parts/14-auto-parlay/02-book-sheet.js` | 54 | saveBanner, shareBackup, toast, sheet, unsheet, bookSheet, book, edgeOf | 2, 4, 6, 11, 13, 31, 34, 37 | open |

## 15. Results by match and reports

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 13 | `parts/15-results-and-reports/01-results-by-match.js` | 163 | gradeScore, winOf, lockOf, edgeOf, cmpPick, statusOf, dayKey, dayLabel and 13 more | 2, 4, 6, 12, 34, 38 | open |
| 14 | `parts/15-results-and-reports/02-draw-report.js` | 88 | calibStats, calibGrade, edgeBucket, clvStats, driftStats, moveStats, gradeMismatch, storageSize and 4 more | 2, 6, 9, 10, 31, 34, 38 | open |

## 16. Debug

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 15 | `parts/16-debug/01-debug-panel.js` | 203 | usageFmt, usageBadgeHtml, refreshUsage, esc, log, clear, toggleFilter, copy and 38 more | 2, 16, 18, 36, 38 | open |

## 17. Phone app: messages, storage, refresh, cloud copy

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 16 | `parts/17-phone-app/01-refresh-on-open.js` | 113 | touched, busy, held, offer, typing, reloadOnce, askWorker, check and 1 more | 15, 34, 35, 57 | open |
| 17 | `parts/17-phone-app/02-refresh-fab.js` | 94 | clamp, vw, vh, place, saved, save, wait, refreshToNewest and 2 more | 34, 35, 38 | open |
| 18 | `parts/17-phone-app/03-app-notify.js` | 126 | cfg, saveCfg, txt, perm, swReg, show, api, keyBytes and 14 more | 2, 4, 6, 15, 31, 34, 37, 38 | open |
| 19 | `parts/17-phone-app/04-app-fullbleed.js` | 32 | solid, bgOf, overlayAt, check, soon, start |  | open |

## 18. Look: colours, sizes, places

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 20 | `parts/18-look/01-page-1-dark-mode-section.css` | 359 |  | 34, 38 | open |
| 21 | `parts/18-look/02-page-2-autocomplete-list-why-pick-details.css` | 361 |  | 38 | open |
| 22 | `parts/18-look/03-page-3-dark-mode-engine-alert.css` | 363 |  | 6, 31, 34, 38, 57 | open |
| 23 | `parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye.css` | 360 |  | 6, 38 | open |
| 24 | `parts/18-look/05-page-5-edge-lab-tracked-picks-table.css` | 355 |  | 38 | open |
| 25 | `parts/18-look/06-page-6-bbom-ap-all-tbl.css` | 349 |  | 6, 34, 38 | open |
| 26 | `parts/18-look/07-viewport-fill.js` | 79 | bbViewportFill, isStandalone, measureBottomGap, measureTopRed, toggleTop, all, init, doc and 9 more | 34, 38 | open |
| 27 | `parts/18-look/08-full-screen-windows.js` | 148 | cs, alphaOf, isOpenStyle, stillOpen, sheetOf, opaque, isFullOverlay, lockedY and 16 more | 34, 57 | open |
| 28 | `parts/18-look/09-copy-confirm.js` | 12 |  |  | open |
| 29 | `parts/18-look/10-touch-area.css` | 27 |  | 34 | open |

## 20. Files that all six engines share

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 30 | `shared/data-quality.js` | 25 | make, count, pack, level, why, html, DataQuality | 4 | open |
| 31 | `shared/fb-formula.js` | 165 | cleanSettings, fair, grid, sums, goals, tableOf, threeOf, learned and 12 more | 4, 34, 39, 45, 52, 56, 60, 68, 73, 76 | open |
| 32 | `shared/games-used.js` | 51 | day, last, apart, rest, playedSince, season, recent, label and 7 more | 70 | open |
| 33 | `shared/look.css` | 153 |  | 6, 11, 31, 34, 38 | open |
| 34 | `shared/look.js` | 307 | $, esc, get, put, chosen, phoneDark, isDark, mark and 57 more | 1, 3, 4, 6, 9, 10, 11, 13, 16, 31 | open |
| 35 | `shared/phone-room.js` | 169 | open, rows, missing, noted, read, newest, mark, write and 11 more | 2, 4, 6, 10, 16, 17, 31, 34, 37, 38 | open |
| 36 | `shared/raid.js` | 77 | watch, end, say, wait, run, each, fetch, __fetchLimit and 1 more | 2, 6, 15, 34 | open |
| 37 | `shared/slip-book.js` | 140 | refused, no, say, why, noAnswer, keyOf, idOf, lineIn and 9 more | 2, 6, 7, 12, 18, 31, 34, 35, 38, 57 | open |
| 38 | `shared/table-view.js` | 79 | shown, num, edge, hcp, team, hcpPick, side, margin and 11 more | 1, 6, 7, 11, 13, 20, 31, 33, 34, 37 | open |

## 21. Server: its other files

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 39 | `worker/book.js` | 21 | legs, stop, lane, bookPost, MAX, HEAD | 31, 42, 47, 48 | open |
| 40 | `worker/engine-lock.js` | 108 | sha256Hex, hmacHex, sameHex, shortText, callerOf, soundCount, createEngineLock, key and 7 more | 42 | open |
| 41 | `worker/espn.js` 🔒 | 33 | espnDay, espnNext, ask, espnTick, MIN, DAYS, STATE | 42, 43, 62 | open |
| 42 | `worker/fb-worker.js` | 85 | ready, health, status, ownPagesOnly, appMirrorRoute, BUILD, CORS, FILES and 6 more | 39, 40, 41, 43, 44, 45, 46, 47, 49 | open |
| 43 | `worker/lines-sport.js` 🔒 | 17 | PREFIX, MAIN, READS, BLOCKED, SPORTY, CLOUD, ENDED | 41, 42, 44, 56, 61, 62, 67, 68, 71 | open |
| 44 | `worker/lines.js` | 61 | linesPath, linesNext, cloudbet, linesPage, linesTick, HOUR, piece, whole | 42, 43, 47 | open |
| 45 | `worker/picks.js` | 48 | userOf, cleanPick, picksPost, picksGet, settleTick, DAY, newer | 31, 42, 46, 48 | open |
| 46 | `worker/push.js` | 165 | pushBucket, pushB64u, pushUnb64u, pushCat, pushHmac, pushLoad, pushChange, pushKeysOk and 17 more | 42, 45 | open |
| 47 | `worker/sporty.js` 🔒 | 45 | nextPage, ask, sportyTick, GAP_MS, STATE, HEADERS, pagePath, limited and 1 more | 39, 42, 44, 62 | open |
| 48 | `worker/store.js` | 18 | getJson, update, PREFIX, putJson | 39, 45 | open |
| 49 | `worker/usage.js` | 41 | readUsage, usageRoute, backgroundAllowed, USAGE_CACHE_S, FREE_DAILY, BACKGROUND_CAP | 42 | open |

## 22. App: service worker and small pages

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 50 | `sw-app.js` | 125 | mine, relPath, keyOf, timed, savedCopy, isHome, sameBytes, roomLeft and 14 more |  | open |

## 23. Jobs and tools that run on GitHub

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 51 | `tools/audit.mjs` | 59 | files, links, paths, map, at, SUBJECTS, PATHS, heads and 2 more | 53 | open |
| 52 | `tools/backtest-core.mjs` | 26 | parseCsv, backtest, readSeasons, money | 31, 60, 66, 68 | open |
| 53 | `tools/build.mjs` | 37 | pieces, lost, where, ROOT, read, targets, bodyOf, build | 51 | open |
| 54 | `tools/clock-jobs.mjs` | 3 | HOUR, JOBS | 55 | open |
| 55 | `tools/clock.mjs` | 23 | late, main | 54, 78 | open |
| 56 | `tools/engine-job.mjs` | 54 | compact, picksOf, learning, main, DAY, KEEP, saidOf | 31, 43, 61, 68, 69, 70, 73, 75, 77, 78 | open |
| 57 | `tools/engine-lock.client.js` | 173 | load, tok, save, clearTok, until, newer, open, css and 26 more | 1, 2, 5, 6, 8, 16, 22, 27, 34, 35 | open |
| 58 | `tools/espn-leagues.mjs` 🔒 | 216 | LEAGUES, badLeague, badTeamName | 59, 61, 68 | open |
| 59 | `tools/games-core.mjs` | 48 | dedupRows, packGames, addDay, missing, readDay, BASE, dayOf, whole | 58, 68 | open |
| 60 | `tools/learn-core.mjs` | 37 | loss, learn, LL, compare | 31, 52, 68 | open |
| 61 | `tools/lines-core.mjs` 🔒 | 190 | sportyMarkets, packSporty, packCloudbet, american, packEspn, packScores, flipMk, newStore and 25 more | 43, 56, 58, 62, 65, 67, 68, 71, 73, 74 | open |
| 62 | `tools/lines-job.mjs` | 65 | troubles, gaps, readScores, coming, main, HOUR, scoreDays, ago and 1 more | 41, 43, 47, 61, 69, 77, 78 | open |
| 63 | `tools/lock-inputs.mjs` 🔒 | 30 | read, lockedFiles, unread, check, root, sha, skip |  | open |
| 64 | `tools/locked-notes.mjs` | 62 | check, markdown, ROOT, at, load, bare, bareOf |  | open |
| 65 | `tools/look.mjs` | 82 | get, sporty, soon, cloudbet, radar, past, season, rest and 1 more | 61, 80 | open |
| 66 | `tools/market.mjs` | 33 | british, parse, attach, closeReport, closeText, readFiles, DIVS, season and 1 more | 52, 71, 74, 76 | open |
| 67 | `tools/ninety.mjs` 🔒 | 14 | ninety, whole | 43, 61 | open |
| 68 | `tools/past-job.mjs` | 67 | packTeams, vote, idsOf, mergeForm, formByName, ownTest, main, DAY | 31, 43, 52, 56, 58, 59, 60, 61, 69, 70 | open |
| 69 | `tools/r2-store.mjs` | 26 | openStore | 56, 62, 68, 71 | open |
| 70 | `tools/ratings-core.mjs` | 43 | fit, expect, forms, meetings, venueForms, HALF, r3, pack and 3 more | 32, 56, 68, 73 | open |
| 71 | `tools/report.mjs` | 7 | store, M | 43, 61, 66, 69, 76, 82 | open |
| 72 | `tools/season-core.mjs` | 23 | packSeason, readSeasons, seasonRows, DAY, SEASONS, badSeason, seasonNames | 68 | open |
| 73 | `tools/slate-core.mjs` | 89 | snapshot, lands, landOf, slate, record, closing, beat, AHEAD and 9 more | 31, 56, 61, 70, 74 | open |
| 74 | `tools/team-names.mjs` | 60 | near, nameScore, candidates, findSame, set, CLUB, OTHER, JUNIOR and 13 more | 61, 66, 68, 73 | open |
| 75 | `tools/trust-core.mjs` | 38 | numbers, fitZ, judge, RULES, mean, clearly | 56 | open |
| 76 | `tools/value-core.mjs` | 85 | moments, report, text, looks, beside, FAIR, margin, ownLooks and 3 more | 31, 61, 66, 71 | open |

## 24. Timers on GitHub

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 77 | `.github/workflows/check.yml` | 33 |  | 56, 62 | open |
| 78 | `.github/workflows/clock.yml` | 84 |  | 55, 56, 62 | open |
| 79 | `.github/workflows/deploy-fb-worker.yml` | 143 |  |  | open |
| 80 | `.github/workflows/look.yml` | 40 |  | 65 | open |
| 81 | `.github/workflows/past.yml` | 32 |  | 68 | open |
| 82 | `.github/workflows/report.yml` | 30 |  | 71 | open |
| 83 | `.github/workflows/tests.yml` | 131 |  |  | open |

## The paths between the files

Checked after all files are finished: follow one real game through every step.

| Path | From where to where | Subjects | Audit |
|---|---|---|---|
| path-1 | Open the page, unlock, change the sport | 01, 17, 20 | open |
| path-2 | League to the games of the day | 03, 04 | open |
| path-3 | Chosen game to form, meetings, injuries and lines | 04 | open |
| path-4 | Numbers to prediction and its reason | 09 | open |
| path-5 | Prediction to tracked pick, to the server and back | 09, 10, 21 | open |
| path-6 | Finished game to settled pick and Results | 04, 10, 15 | open |
| path-7 | Settled picks to the learner to the next prediction | 12 | open |
| path-8 | Background brain to picks and messages | 17, 21 | open |
| path-9 | Auto Parlay to slip to booking | 09, 14, 20 | open |
| path-10 | Phone storage, cloud copy and bringing it back | 01, 10, 17, 21 | open |
| path-11 | Debug says the truth about every step | 04, 16 | open |
| path-12 | Timers, jobs and what they save on the server | 21, 23, 24 | open |
