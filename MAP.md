# Map of this engine

Written by `node tools/audit.mjs --write`. Do not change it by hand.

The audit goes from number 1 to the last number. A file is finished after two clean audits in a row. When the file is changed, it opens again by itself.

114 files, 0 finished.

- **Works with**: the numbers of the files it shares names with, the closest first. Look at them when a fault leaves the file.
- 🔒: it holds a LOCKED INPUT part, which is changed only when the owner asks for it.

The big files `index.html` are joined from the parts by `node tools/build.mjs`; they are not in this list.

## 01. Start of the page: first safety, addresses, storage, buttons

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 1 | `parts/ORDER-index.html` | 143 | #time-limit-v1, #look-css, #look-js, #headerErrorBtn, #trackerToggleBtn, #afdbBtn, #engineRelockBtn, #copy-confirm-v1 and 5 more | 8, 59, 62, 68, 87 | open |
| 2 | `parts/01-start/01-words-and-log.js` | 21 | sendLog, replayLog, note, paintFault, fault | 4, 5, 36, 58, 59, 68 | open |
| 3 | `parts/01-start/02-screens.js` | 12 | draw, show, closeAll, raid, inputsText, outText | 4, 8, 13, 17, 18, 19, 22, 23, 35, 36 | open |
| 4 | `parts/01-start/03-taps.js` | 23 | pickGame, triggerTrackerMilitaryRaid, openVisualReportFromDebug | 2, 3, 8, 12, 13, 18, 19, 23, 36, 40 | open |
| 5 | `parts/01-start/04-boot.js` | 8 | start, again, FBApp | 2, 13, 36, 62, 65, 68 | open |

## 03. Leagues and teams

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 6 | `parts/03-leagues-and-teams/01-league-picker.js` | 272 | init, opts, letterOf, label, render, measure, jump, startLabelPolling and 30 more | 8, 10, 22, 35, 62, 63, 68 | open |

## 04. Where games, results and statistics come from

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 7 | `parts/04-data-sources/01-read-files.js` | 18 | keep, kept, pull, tell | 8, 59, 62, 65, 68 | open |

## 05. Games of the day and betting lines

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 8 | `parts/05-games-and-lines/01-days-leagues-matches.js` | 21 | dayList, dayNow, shown, dayMenu, setDay, setLeague, status, drawHome | 1, 3, 4, 6, 7, 13, 27, 36, 62, 68 | open |
| 9 | `parts/05-games-and-lines/01-page-day-menu.html` | 2 | #dayMenu | 8 | open |
| 10 | `parts/05-games-and-lines/02-match-boxes.js` | 19 | put1, lines, fill, say | 6, 8 | open |

## 09. Predict page: from the numbers to the pick

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 11 | `parts/09-predict/01-page-league-section.html` | 66 | #leagueSection, #leagueSelect, #leagueNote, #espnSection, #fixtureToolbar, #fixtureSelectLabel, #fixtureSelect, #teamALabel and 43 more | 59, 62, 68 | open |
| 12 | `parts/09-predict/02-output-table.js` | 16 | lineIn, whyText, drawOut | 4, 13, 59, 62, 68 | open |
| 13 | `parts/09-predict/03-run.js` | 15 | showPredicted, run, openGame, drop | 3, 4, 5, 8, 12, 36, 59, 62 | open |

## 10. Tracked Picks page

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 14 | `parts/10-tracked-picks/01-own-picks.js` | 34 | cleanStored, save, sync, put, gone, look, picks, g_tracker | 8, 19, 44, 59, 62, 68 | open |
| 15 | `parts/10-tracked-picks/01-page-card.html` | 2 | #sheet, #sheetCard | 87 | open |
| 16 | `parts/10-tracked-picks/01-page-tracker.html` | 48 | #trackerModal, #trackerHeadTitle, #trackerStatusLabel, #trackerAutoParlayBtn, #trackerMilitaryRaidBtn, #trackerConfigBtn, #trackerCopyDataBtn, #engineHealthBatteryWrap and 26 more | 59, 87 | open |
| 17 | `parts/10-tracked-picks/02-draw-picks.js` | 22 | statusCell, trackerEmptyText, drawPicks | 3, 8, 18, 67, 68 | open |
| 18 | `parts/10-tracked-picks/03-settle-by-hand.js` | 11 | hand, settleTap, ask, asked, custom, customEnd, customOk | 3, 4, 17, 68 | open |
| 19 | `parts/10-tracked-picks/04-backup-and-notes.js` | 21 | saveBanner, shareBackup, toast, sheet, unsheet | 3, 4, 8, 14, 33, 36 | open |

## 12. Learner

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 20 | `parts/12-learner/01-learning-page-help.js` | 99 | textOf, style, build, show, close, decorate, queue, install and 1 more | 62, 63, 68, 87 | open |
| 21 | `parts/12-learner/01-page-edge-lab.html` | 2 | #edgeLab, #elClose, #elTabs, #elBody |  | open |
| 22 | `parts/12-learner/02-learn-parts.js` | 29 | dn2, marketRows, learnParts, drawLearn | 3, 6, 8, 23, 38, 59, 62 | open |
| 23 | `parts/12-learner/03-draw-lab.js` | 37 | drawHealth, stats, drawLab, copy, file, plain, learnText, csv and 1 more | 3, 4, 8, 22, 38, 59, 62, 65, 68 | open |

## 14. Auto Parlay

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 24 | `parts/14-auto-parlay/01-page-ap-modal.html` | 89 | #apModal, #apHead, #apClose, #apToolbar, #apLegsMinus, #apLegs, #apLegsPlus, #apDayWrap and 51 more | 8 | open |
| 25 | `parts/14-auto-parlay/02-settings.js` | 38 | $, sleep, esc, fin, clampInt, dayKeyOf, startMs, hasStarted and 6 more | 8, 26, 27, 28, 29, 30, 31, 32, 35, 36 | open |
| 26 | `parts/14-auto-parlay/03-games-and-picks.js` | 45 | ruleOf, lineOfPick, bookOf, finishGame, leagueOptions, leagueLabel, discover, scopeGames and 3 more | 8, 25, 27, 28, 29, 34, 35, 36, 39, 62 | open |
| 27 | `parts/14-auto-parlay/04-run-and-status.js` | 99 | acquireWake, releaseWake, runLoop, pauseRun, counts, render, markSeg | 8, 25, 26, 28, 29, 35, 62, 65, 68 | open |
| 28 | `parts/14-auto-parlay/05-table.js` | 131 | dirOfCand, candKey, pickLabel, marketLabel, fmtPct, lineOf, renderAllGames, candidates and 5 more | 8, 25, 26, 27, 29, 30, 31, 32, 33, 44 | open |
| 29 | `parts/14-auto-parlay/06-slip.js` | 72 | makeSlipSnapshot, slipSnapshotKey, slipSel, renderBook, slipStats, parlayText | 8, 25, 26, 27, 28, 31, 32, 33, 35, 68 | open |
| 30 | `parts/14-auto-parlay/07-check-the-legs.js` | 43 | legName, usedAlready, bookIdOf, movedHtmlOf, skipHtmlOf, onceEach, preflightLegs, validateLegs and 3 more | 25, 28, 31, 32, 33, 35, 59, 65, 67 | open |
| 31 | `parts/14-auto-parlay/08-book-slip.js` | 140 | fetchT, postBook, sortByKickoff, splitIsCorrect, legLine, bindCopyBox, bookSlip, bookSlipNow and 12 more | 8, 25, 28, 29, 30, 32, 33, 65, 67, 68 | open |
| 32 | `parts/14-auto-parlay/09-split-codes.js` | 116 | rndLoad, rndSave, rndReset, multiKey, multiN, askGone, setMultiN, updateMultiHint and 12 more | 25, 28, 29, 30, 31, 33, 35, 67, 68 | open |
| 33 | `parts/14-auto-parlay/10-random-codes.js` | 76 | runRandom, bindMulti, copyText, fallback | 19, 28, 29, 30, 31, 32, 35, 67, 68 | open |
| 34 | `parts/14-auto-parlay/11-leagues.js` | 41 | setLeague, openLeagues, closeLeagues, apLetter, drawLeagues | 26, 35 | open |
| 35 | `parts/14-auto-parlay/12-taps.js` | 120 | emptied, clearAll, forgetAll, openPanel, closePanel, bind, setLegs, setDay and 6 more | 3, 6, 25, 26, 27, 29, 30, 32, 33, 34 | open |

## 15. Results by match and reports

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 36 | `parts/15-results-and-reports/01-results-by-match.js` | 166 | gradeScore, winOf, lockOf, edgeOf, cmpPick, statusOf, dayKey, dayLabel and 14 more | 2, 3, 4, 5, 8, 13, 26, 39, 62, 68 | open |
| 37 | `parts/15-results-and-reports/02-edge-of-a-pick.js` | 8 | edgeOf |  | open |
| 38 | `parts/15-results-and-reports/03-draw-report.js` | 88 | calibStats, calibGrade, edgeBucket, clvStats, driftStats, moveStats, gradeMismatch, storageSize and 4 more | 3, 8, 22, 23, 59, 62, 68 | open |
| 39 | `parts/15-results-and-reports/04-results-rows.js` | 12 | resultRows | 8, 26, 36, 59, 62 | open |

## 16. Debug

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 40 | `parts/16-debug/01-debug-panel.js` | 203 | usageFmt, usageBadgeHtml, refreshUsage, esc, log, clear, toggleFilter, copy and 38 more | 4, 42, 44, 66, 68 | open |
| 41 | `parts/16-debug/01-page-debug.html` | 2 | #afdbOverlay, #afdbPanel |  | open |

## 17. Phone app: messages, storage, refresh, cloud copy

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 42 | `parts/17-phone-app/01-refresh-on-open.js` | 115 | touched, busy, held, offer, typing, reloadOnce, askWorker, check and 1 more | 25, 35, 40, 62, 65, 87 | open |
| 43 | `parts/17-phone-app/02-refresh-fab.js` | 94 | clamp, vw, vh, place, saved, save, wait, refreshToNewest and 2 more | 63, 65, 68 | open |
| 44 | `parts/17-phone-app/03-app-notify.js` | 128 | cfg, saveCfg, txt, perm, swReg, show, api, keyBytes and 14 more | 3, 8, 14, 28, 40, 59, 62, 67, 68 | open |
| 45 | `parts/17-phone-app/04-app-fullbleed.js` | 32 | solid, bgOf, overlayAt, check, soon, start | 63 | open |

## 18. Look: colours, sizes, places

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 46 | `parts/18-look/01-page-1-dark-mode-section.css` | 359 |  | 68 | open |
| 47 | `parts/18-look/02-page-2-autocomplete-list-why-pick-details.css` | 361 |  | 63, 68 | open |
| 48 | `parts/18-look/03-page-3-dark-mode-engine-alert.css` | 363 |  | 8, 59, 62, 68, 87 | open |
| 49 | `parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye.css` | 360 |  | 8, 68 | open |
| 50 | `parts/18-look/05-page-5-edge-lab-tracked-picks-table.css` | 355 |  | 68 | open |
| 51 | `parts/18-look/06-auto-parlay.css` | 258 |  | 8, 68 | open |
| 52 | `parts/18-look/06-learning-page.css` | 79 |  | 8, 62, 68 | open |
| 53 | `parts/18-look/06-window-flow.css` | 24 |  | 68 | open |
| 54 | `parts/18-look/07-viewport-fill.js` | 79 | bbViewportFill, isStandalone, measureBottomGap, measureTopRed, toggleTop, all, init, doc and 9 more | 62, 63, 68 | open |
| 55 | `parts/18-look/08-full-screen-windows.js` | 148 | cs, alphaOf, isOpenStyle, stillOpen, sheetOf, opaque, isFullOverlay, lockedY and 16 more | 62, 63, 87 | open |
| 56 | `parts/18-look/09-copy-confirm.js` | 12 |  |  | open |
| 57 | `parts/18-look/10-touch-area.css` | 27 |  | 62 | open |

## 20. Files that all six engines share

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 58 | `shared/data-quality.js` | 25 | make, count, pack, level, why, html, DataQuality | 2, 28 | open |
| 59 | `shared/fb-formula.js` | 165 | cleanSettings, fair, grid, sums, goals, tableOf, threeOf, learned and 12 more | 13, 22, 69, 75, 82, 86, 91, 99, 104, 107 | open |
| 60 | `shared/games-used.js` | 51 | day, last, apart, rest, playedSince, season, recent, label and 7 more | 101 | open |
| 61 | `shared/look.css` | 87 |  | 8, 68 | open |
| 62 | `shared/look.js` | 253 | $, esc, get, put, chosen, phoneDark, isDark, mark and 42 more | 1, 6, 8, 13, 23, 26, 36, 42, 59, 63 | open |
| 63 | `shared/match-list.js` | 60 | games, head, loading, known, row, draw, settle, choose and 4 more | 4, 6, 20, 35, 43, 45, 47, 54, 55, 62 | open |
| 64 | `shared/one-rule.js` | 56 | num, need, count, form, agree, reach, hard, paint and 2 more | 8, 26, 59, 65 | open |
| 65 | `shared/phone-room.js` | 169 | open, rows, missing, noted, read, newest, mark, write and 11 more | 3, 4, 5, 7, 8, 23, 25, 27, 29, 59 | open |
| 66 | `shared/raid.js` | 75 | watch, end, say, wait, run, each, fetch, __fetchLimit and 1 more | 3, 8, 40, 68 | open |
| 67 | `shared/slip-book.js` | 140 | refused, no, say, why, noAnswer, keyOf, idOf, lineIn and 9 more | 8, 17, 30, 31, 32, 33, 44, 59, 65, 68 | open |
| 68 | `shared/table-view.js` | 88 | shown, num, edge, hcp, team, hcpPick, side, margin and 15 more | 5, 8, 17, 29, 32, 36, 46, 59, 67, 87 | open |

## 21. Server: its other files

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 69 | `worker/book.js` | 21 | legs, stop, lane, bookPost, MAX, HEAD | 59, 72, 77, 78 | open |
| 70 | `worker/engine-lock.js` | 108 | sha256Hex, hmacHex, sameHex, shortText, callerOf, soundCount, createEngineLock, key and 7 more | 72 | open |
| 71 | `worker/espn.js` 🔒 | 33 | espnDay, espnNext, ask, espnTick, MIN, DAYS, STATE | 72, 73, 93 | open |
| 72 | `worker/fb-worker.js` | 85 | ready, health, status, ownPagesOnly, appMirrorRoute, BUILD, CORS, FILES and 6 more | 69, 70, 71, 73, 74, 75, 76, 77, 79 | open |
| 73 | `worker/lines-sport.js` 🔒 | 17 | PREFIX, MAIN, READS, BLOCKED, SPORTY, CLOUD, ENDED | 71, 72, 74, 86, 92, 93, 98, 99, 102 | open |
| 74 | `worker/lines.js` | 61 | linesPath, linesNext, cloudbet, linesPage, linesTick, HOUR, piece, whole | 72, 73, 77 | open |
| 75 | `worker/picks.js` | 48 | userOf, cleanPick, picksPost, picksGet, settleTick, DAY, newer | 59, 72, 76, 78 | open |
| 76 | `worker/push.js` | 165 | pushBucket, pushB64u, pushUnb64u, pushCat, pushHmac, pushLoad, pushChange, pushKeysOk and 17 more | 72, 75 | open |
| 77 | `worker/sporty.js` 🔒 | 45 | nextPage, ask, sportyTick, GAP_MS, STATE, HEADERS, pagePath, limited and 1 more | 69, 72, 74, 93 | open |
| 78 | `worker/store.js` | 18 | getJson, update, PREFIX, putJson | 69, 75 | open |
| 79 | `worker/usage.js` | 41 | readUsage, usageRoute, backgroundAllowed, USAGE_CACHE_S, FREE_DAILY, BACKGROUND_CAP | 72 | open |

## 22. App: service worker and small pages

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 80 | `sw-app.js` | 125 | mine, relPath, keyOf, timed, savedCopy, isHome, sameBytes, roomLeft and 14 more |  | open |

## 23. Jobs and tools that run on GitHub

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 81 | `tools/audit.mjs` | 70 | files, links, paths, map, front, at, SUBJECTS, PATHS and 4 more | 83 | open |
| 82 | `tools/backtest-core.mjs` | 26 | parseCsv, backtest, readSeasons, money | 59, 91, 97, 99 | open |
| 83 | `tools/build.mjs` | 37 | pieces, lost, where, ROOT, read, targets, bodyOf, build | 81 | open |
| 84 | `tools/clock-jobs.mjs` | 3 | HOUR, JOBS | 85 | open |
| 85 | `tools/clock.mjs` | 23 | late, main | 84, 109 | open |
| 86 | `tools/engine-job.mjs` | 54 | compact, picksOf, learning, main, DAY, KEEP, saidOf | 59, 73, 92, 99, 100, 101, 104, 106, 108, 109 | open |
| 87 | `tools/engine-lock.client.js` | 173 | load, tok, save, clearTok, until, newer, open, css and 24 more | 1, 3, 8, 15, 16, 20, 42, 48, 62, 68 | open |
| 88 | `tools/espn-leagues.mjs` 🔒 | 216 | LEAGUES, badLeague, badTeamName | 90, 92, 99 | open |
| 89 | `tools/every-ten.mjs` | 19 | loop, EVERY_S, nextAt, run | 109 | open |
| 90 | `tools/games-core.mjs` | 48 | dedupRows, packGames, addDay, missing, readDay, BASE, dayOf, whole | 88, 99 | open |
| 91 | `tools/learn-core.mjs` | 37 | loss, learn, LL, compare | 59, 82, 99 | open |
| 92 | `tools/lines-core.mjs` 🔒 | 190 | sportyMarkets, packSporty, packCloudbet, american, packEspn, packScores, flipMk, newStore and 25 more | 73, 86, 88, 93, 96, 98, 99, 102, 104, 105 | open |
| 93 | `tools/lines-job.mjs` | 65 | troubles, gaps, readScores, coming, main, HOUR, scoreDays, ago and 1 more | 71, 73, 77, 92, 100, 108, 109 | open |
| 94 | `tools/lock-inputs.mjs` 🔒 | 30 | read, lockedFiles, unread, check, root, sha, skip |  | open |
| 95 | `tools/locked-notes.mjs` | 62 | check, markdown, ROOT, at, load, bare, bareOf |  | open |
| 96 | `tools/look.mjs` | 82 | get, sporty, soon, cloudbet, radar, past, season, rest and 1 more | 92, 111 | open |
| 97 | `tools/market.mjs` | 33 | british, parse, attach, closeReport, closeText, readFiles, DIVS, season and 1 more | 82, 102, 105, 107 | open |
| 98 | `tools/ninety.mjs` 🔒 | 14 | ninety, whole | 73, 92 | open |
| 99 | `tools/past-job.mjs` | 67 | packTeams, vote, idsOf, mergeForm, formByName, ownTest, main, DAY | 59, 73, 82, 86, 88, 90, 91, 92, 100, 101 | open |
| 100 | `tools/r2-store.mjs` | 26 | openStore | 86, 93, 99, 102 | open |
| 101 | `tools/ratings-core.mjs` | 43 | fit, expect, forms, meetings, venueForms, HALF, r3, pack and 3 more | 60, 86, 99, 104 | open |
| 102 | `tools/report.mjs` | 7 | store, M | 73, 92, 97, 100, 107, 113 | open |
| 103 | `tools/season-core.mjs` | 23 | packSeason, readSeasons, seasonRows, DAY, SEASONS, badSeason, seasonNames | 99 | open |
| 104 | `tools/slate-core.mjs` | 89 | snapshot, lands, landOf, slate, record, closing, beat, AHEAD and 9 more | 59, 86, 92, 101, 105 | open |
| 105 | `tools/team-names.mjs` | 60 | near, nameScore, candidates, findSame, set, CLUB, OTHER, JUNIOR and 13 more | 92, 97, 99, 104 | open |
| 106 | `tools/trust-core.mjs` | 38 | numbers, fitZ, judge, RULES, mean, clearly | 86 | open |
| 107 | `tools/value-core.mjs` | 85 | moments, report, text, looks, beside, FAIR, margin, ownLooks and 3 more | 59, 92, 97, 102 | open |

## 24. Timers on GitHub

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 108 | `.github/workflows/check.yml` | 33 |  | 86, 93 | open |
| 109 | `.github/workflows/clock.yml` | 88 |  | 85, 86, 89, 93 | open |
| 110 | `.github/workflows/deploy-fb-worker.yml` | 143 |  |  | open |
| 111 | `.github/workflows/look.yml` | 40 |  | 96 | open |
| 112 | `.github/workflows/past.yml` | 32 |  | 99 | open |
| 113 | `.github/workflows/report.yml` | 30 |  | 102 | open |
| 114 | `.github/workflows/tests.yml` | 139 |  |  | open |

## The paths between the files

Checked after all files are finished: follow one real game through every step.

| Path | From where to where | Subjects | Audit |
|---|---|---|---|
| path-1 | Open the page, unlock, change the sport | 01, 17, 20 | open |
| path-2 | League to the games of the day | 03, 04, 05 | open |
| path-3 | Chosen game to form, meetings, injuries and lines | 04, 05 | open |
| path-4 | Numbers to prediction and its reason | 09 | open |
| path-5 | Prediction to tracked pick, to the server and back | 09, 10, 21 | open |
| path-6 | Finished game to settled pick and Results | 04, 10, 15 | open |
| path-7 | Settled picks to the learner to the next prediction | 12 | open |
| path-8 | Background brain to picks and messages | 17, 21 | open |
| path-9 | Auto Parlay to slip to booking | 05, 09, 14, 20 | open |
| path-10 | Phone storage, cloud copy and bringing it back | 01, 10, 17, 21 | open |
| path-11 | Debug says the truth about every step | 04, 16 | open |
| path-12 | Timers, jobs and what they save on the server | 21, 23, 24 | open |
