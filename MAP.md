# Map of this engine

Written by `node tools/audit.mjs --write`. Do not change it by hand.

The audit goes from number 1 to the last number. A file is finished after two clean audits in a row. When the file is changed, it opens again by itself.

115 files, 0 finished.

- **Works with**: the numbers of the files it shares names with, the closest first. Look at them when a fault leaves the file.
- 🔒: it holds a LOCKED INPUT part, which is changed only when the owner asks for it.

The big files `index.html` are joined from the parts by `node tools/build.mjs`; they are not in this list.

## 01. Start of the page: first safety, addresses, storage, buttons

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 1 | `parts/ORDER-index.html` | 144 | #time-limit-v1, #look-css, #look-js, #headerErrorBtn, #trackerToggleBtn, #afdbBtn, #engineRelockBtn, #copy-confirm-v1 and 5 more | 8, 60, 63, 69, 88 | open |
| 2 | `parts/01-start/01-words-and-log.js` | 21 | sendLog, replayLog, note, paintFault, fault | 4, 5, 37, 59, 60, 69 | open |
| 3 | `parts/01-start/02-screens.js` | 12 | draw, show, closeAll, raid, inputsText, outText | 4, 8, 13, 14, 18, 19, 20, 23, 24, 36 | open |
| 4 | `parts/01-start/03-taps.js` | 23 | pickGame, triggerTrackerMilitaryRaid, openVisualReportFromDebug | 2, 3, 8, 12, 13, 19, 20, 24, 37, 41 | open |
| 5 | `parts/01-start/04-boot.js` | 8 | start, again, FBApp | 2, 13, 14, 37, 63, 66, 69 | open |

## 03. Leagues and teams

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 6 | `parts/03-leagues-and-teams/01-league-picker.js` | 272 | init, opts, letterOf, label, render, measure, jump, startLabelPolling and 30 more | 8, 10, 23, 36, 63, 64, 69 | open |

## 04. Where games, results and statistics come from

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 7 | `parts/04-data-sources/01-read-files.js` | 18 | keep, kept, pull, tell | 8, 60, 63, 66, 69 | open |

## 05. Games of the day and betting lines

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 8 | `parts/05-games-and-lines/01-days-leagues-matches.js` | 21 | dayList, dayNow, shown, dayMenu, setDay, setLeague, status, drawHome | 1, 3, 4, 6, 7, 13, 28, 37, 63, 69 | open |
| 9 | `parts/05-games-and-lines/01-page-day-menu.html` | 2 | #dayMenu | 8 | open |
| 10 | `parts/05-games-and-lines/02-match-boxes.js` | 19 | put1, lines, fill, say | 6, 8 | open |

## 09. Predict page: from the numbers to the pick

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 11 | `parts/09-predict/01-page-league-section.html` | 66 | #leagueSection, #leagueSelect, #leagueNote, #espnSection, #fixtureToolbar, #fixtureSelectLabel, #fixtureSelect, #teamALabel and 43 more | 60, 63, 69 | open |
| 12 | `parts/09-predict/02-output-table.js` | 34 | lineIn, projected, edgeText, whyText, drawOut | 4, 13, 14, 60, 63, 69 | open |
| 13 | `parts/09-predict/03-run.js` | 15 | showPredicted, run, openGame, drop | 3, 4, 5, 8, 12, 14, 37, 60, 63, 65 | open |
| 14 | `parts/09-predict/04-names-and-checks.js` | 20 | marketName, pickName, checkOf, against, picksOf | 3, 5, 8, 12, 13, 15, 18, 27, 40, 65 | open |

## 10. Tracked Picks page

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 15 | `parts/10-tracked-picks/01-own-picks.js` | 42 | cleanStored, save, sync, put, gone, look, ownPicks, picks and 1 more | 8, 14, 20, 45, 60, 63, 69 | open |
| 16 | `parts/10-tracked-picks/01-page-card.html` | 2 | #sheet, #sheetCard | 88 | open |
| 17 | `parts/10-tracked-picks/01-page-tracker.html` | 48 | #trackerModal, #trackerHeadTitle, #trackerStatusLabel, #trackerAutoParlayBtn, #trackerMilitaryRaidBtn, #trackerConfigBtn, #trackerCopyDataBtn, #engineHealthBatteryWrap and 26 more | 60, 88 | open |
| 18 | `parts/10-tracked-picks/02-draw-picks.js` | 22 | statusCell, trackerEmptyText, drawPicks | 3, 8, 14, 19, 68, 69 | open |
| 19 | `parts/10-tracked-picks/03-settle-by-hand.js` | 11 | hand, settleTap, ask, asked, custom, customEnd, customOk | 3, 4, 18, 69 | open |
| 20 | `parts/10-tracked-picks/04-backup-and-notes.js` | 21 | saveBanner, shareBackup, toast, sheet, unsheet | 3, 4, 8, 15, 34, 37 | open |

## 12. Learner

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 21 | `parts/12-learner/01-learning-page-help.js` | 99 | textOf, style, build, show, close, decorate, queue, install and 1 more | 63, 64, 69, 88 | open |
| 22 | `parts/12-learner/01-page-edge-lab.html` | 2 | #edgeLab, #elClose, #elTabs, #elBody |  | open |
| 23 | `parts/12-learner/02-learn-parts.js` | 30 | marketRows, learnParts, drawLearn | 3, 6, 8, 14, 24, 39, 60, 63 | open |
| 24 | `parts/12-learner/03-draw-lab.js` | 37 | drawHealth, stats, drawLab, copy, file, plain, learnText, csv and 1 more | 3, 4, 8, 14, 23, 39, 60, 63, 66, 69 | open |

## 14. Auto Parlay

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 25 | `parts/14-auto-parlay/01-page-ap-modal.html` | 89 | #apModal, #apHead, #apClose, #apToolbar, #apLegsMinus, #apLegs, #apLegsPlus, #apDayWrap and 51 more | 8 | open |
| 26 | `parts/14-auto-parlay/02-settings.js` | 39 | $, sleep, esc, fin, clampInt, dayKeyOf, startMs, hasStarted and 6 more | 8, 27, 28, 29, 30, 31, 32, 33, 36, 37 | open |
| 27 | `parts/14-auto-parlay/03-games-and-picks.js` | 35 | lineOfPick, bookOf, finishGame, leagueOptions, readyGame, leagueLabel, discover, scopeGames and 3 more | 14, 26, 28, 29, 30, 35, 36, 37, 60, 63 | open |
| 28 | `parts/14-auto-parlay/04-run-and-status.js` | 99 | acquireWake, releaseWake, runLoop, pauseRun, counts, render, markSeg | 8, 26, 27, 29, 30, 36, 63, 66, 69 | open |
| 29 | `parts/14-auto-parlay/05-table.js` | 134 | dirOfCand, candKey, pickLabel, marketLabel, fmtPct, lineOf, renderAllGames, candidates and 5 more | 8, 14, 26, 27, 28, 30, 31, 32, 33, 34 | open |
| 30 | `parts/14-auto-parlay/06-slip.js` | 59 | makeSlipSnapshot, slipSnapshotKey, slipSel, renderBook, slipStats, parlayText | 8, 26, 27, 28, 29, 32, 33, 34, 36, 69 | open |
| 31 | `parts/14-auto-parlay/07-check-the-legs.js` | 43 | legName, usedAlready, bookIdOf, movedHtmlOf, skipHtmlOf, onceEach, preflightLegs, validateLegs and 3 more | 14, 26, 29, 32, 33, 34, 36, 60, 66, 68 | open |
| 32 | `parts/14-auto-parlay/08-book-slip.js` | 140 | fetchT, postBook, sortByKickoff, splitIsCorrect, legLine, bindCopyBox, bookSlip, bookSlipNow and 12 more | 8, 14, 26, 29, 30, 31, 33, 34, 66, 68 | open |
| 33 | `parts/14-auto-parlay/09-split-codes.js` | 116 | rndLoad, rndSave, rndReset, multiKey, multiN, askGone, setMultiN, updateMultiHint and 12 more | 26, 29, 30, 31, 32, 34, 36, 68, 69 | open |
| 34 | `parts/14-auto-parlay/10-random-codes.js` | 76 | runRandom, bindMulti, copyText, fallback | 20, 29, 30, 31, 32, 33, 36, 68, 69 | open |
| 35 | `parts/14-auto-parlay/11-leagues.js` | 41 | setLeague, openLeagues, closeLeagues, apLetter, drawLeagues | 27, 36 | open |
| 36 | `parts/14-auto-parlay/12-taps.js` | 120 | emptied, clearAll, forgetAll, openPanel, closePanel, bind, setLegs, setDay and 6 more | 3, 6, 26, 27, 28, 30, 31, 33, 34, 35 | open |

## 15. Results by match and reports

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 37 | `parts/15-results-and-reports/01-results-by-match.js` | 166 | gradeScore, winOf, lockOf, edgeOf, cmpPick, statusOf, dayKey, dayLabel and 14 more | 2, 3, 4, 5, 8, 13, 27, 40, 63, 69 | open |
| 38 | `parts/15-results-and-reports/02-edge-of-a-pick.js` | 8 | edgeOf |  | open |
| 39 | `parts/15-results-and-reports/03-draw-report.js` | 88 | calibStats, calibGrade, edgeBucket, clvStats, driftStats, moveStats, gradeMismatch, storageSize and 4 more | 3, 8, 14, 23, 24, 60, 63, 69 | open |
| 40 | `parts/15-results-and-reports/04-results-rows.js` | 12 | resultRows | 8, 14, 27, 37, 60, 63 | open |

## 16. Debug

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 41 | `parts/16-debug/01-debug-panel.js` | 203 | usageFmt, usageBadgeHtml, refreshUsage, esc, log, clear, toggleFilter, copy and 38 more | 4, 43, 45, 67, 69 | open |
| 42 | `parts/16-debug/01-page-debug.html` | 2 | #afdbOverlay, #afdbPanel |  | open |

## 17. Phone app: messages, storage, refresh, cloud copy

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 43 | `parts/17-phone-app/01-refresh-on-open.js` | 115 | touched, busy, held, offer, typing, reloadOnce, askWorker, check and 1 more | 26, 36, 41, 63, 66, 88 | open |
| 44 | `parts/17-phone-app/02-refresh-fab.js` | 94 | clamp, vw, vh, place, saved, save, wait, refreshToNewest and 2 more | 64, 66, 69 | open |
| 45 | `parts/17-phone-app/03-app-notify.js` | 128 | cfg, saveCfg, txt, perm, swReg, show, api, keyBytes and 14 more | 3, 8, 14, 15, 29, 41, 60, 63, 68, 69 | open |
| 46 | `parts/17-phone-app/04-app-fullbleed.js` | 32 | solid, bgOf, overlayAt, check, soon, start | 64 | open |

## 18. Look: colours, sizes, places

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 47 | `parts/18-look/01-page-1-dark-mode-section.css` | 359 |  | 69 | open |
| 48 | `parts/18-look/02-page-2-autocomplete-list-why-pick-details.css` | 361 |  | 64, 69 | open |
| 49 | `parts/18-look/03-page-3-dark-mode-engine-alert.css` | 363 |  | 8, 60, 63, 69, 88 | open |
| 50 | `parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye.css` | 360 |  | 8, 69 | open |
| 51 | `parts/18-look/05-page-5-edge-lab-tracked-picks-table.css` | 355 |  | 69 | open |
| 52 | `parts/18-look/06-auto-parlay.css` | 258 |  | 8, 69 | open |
| 53 | `parts/18-look/06-learning-page.css` | 79 |  | 8, 63, 69 | open |
| 54 | `parts/18-look/06-window-flow.css` | 24 |  | 69 | open |
| 55 | `parts/18-look/07-viewport-fill.js` | 79 | bbViewportFill, isStandalone, measureBottomGap, measureTopRed, toggleTop, all, init, doc and 9 more | 63, 64, 69 | open |
| 56 | `parts/18-look/08-full-screen-windows.js` | 148 | cs, alphaOf, isOpenStyle, stillOpen, sheetOf, opaque, isFullOverlay, lockedY and 16 more | 14, 63, 64, 88 | open |
| 57 | `parts/18-look/09-copy-confirm.js` | 12 |  |  | open |
| 58 | `parts/18-look/10-touch-area.css` | 27 |  | 63 | open |

## 20. Files that all six engines share

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 59 | `shared/data-quality.js` | 25 | make, count, pack, level, why, html, DataQuality | 2, 29 | open |
| 60 | `shared/fb-formula.js` | 197 | cleanSettings, fair, grid, sums, goals, tableOf, threeOf, learned and 15 more | 13, 23, 70, 76, 83, 87, 92, 100, 105, 108 | open |
| 61 | `shared/games-used.js` | 51 | day, last, apart, rest, playedSince, season, recent, label and 7 more | 102 | open |
| 62 | `shared/look.css` | 87 |  | 8, 69 | open |
| 63 | `shared/look.js` | 253 | $, esc, get, put, chosen, phoneDark, isDark, mark and 42 more | 1, 6, 8, 13, 24, 27, 37, 43, 60, 64 | open |
| 64 | `shared/match-list.js` | 60 | games, head, loading, known, row, draw, settle, choose and 4 more | 4, 6, 21, 36, 44, 46, 48, 55, 56, 63 | open |
| 65 | `shared/one-rule.js` | 56 | num, need, count, form, agree, reach, hard, paint and 2 more | 8, 13, 14, 29, 60, 66, 105 | open |
| 66 | `shared/phone-room.js` | 169 | open, rows, missing, noted, read, newest, mark, write and 11 more | 3, 4, 5, 7, 8, 24, 26, 28, 30, 60 | open |
| 67 | `shared/raid.js` | 75 | watch, end, say, wait, run, each, fetch, __fetchLimit and 1 more | 3, 8, 41, 69 | open |
| 68 | `shared/slip-book.js` | 140 | refused, no, say, why, noAnswer, keyOf, idOf, lineIn and 9 more | 8, 18, 31, 32, 33, 34, 45, 60, 66, 69 | open |
| 69 | `shared/table-view.js` | 88 | shown, num, edge, hcp, team, hcpPick, side, margin and 15 more | 5, 8, 18, 30, 33, 37, 47, 60, 68, 88 | open |

## 21. Server: its other files

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 70 | `worker/book.js` | 21 | legs, stop, lane, bookPost, MAX, HEAD | 60, 73, 78, 79 | open |
| 71 | `worker/engine-lock.js` | 108 | sha256Hex, hmacHex, sameHex, shortText, callerOf, soundCount, createEngineLock, key and 7 more | 73 | open |
| 72 | `worker/espn.js` 🔒 | 33 | espnDay, espnNext, ask, espnTick, MIN, DAYS, STATE | 73, 74, 94 | open |
| 73 | `worker/fb-worker.js` | 85 | ready, health, status, ownPagesOnly, appMirrorRoute, BUILD, CORS, FILES and 6 more | 70, 71, 72, 74, 75, 76, 77, 78, 80 | open |
| 74 | `worker/lines-sport.js` 🔒 | 17 | PREFIX, MAIN, READS, BLOCKED, SPORTY, CLOUD, ENDED | 72, 73, 75, 87, 93, 94, 99, 100, 103 | open |
| 75 | `worker/lines.js` | 67 | linesPath, linesNext, cloudbet, linesPage, linesTick, linesRound, HOUR, piece and 1 more | 73, 74, 78 | open |
| 76 | `worker/picks.js` | 48 | userOf, cleanPick, picksPost, picksGet, settleTick, DAY, newer | 60, 73, 77, 79 | open |
| 77 | `worker/push.js` | 165 | pushBucket, pushB64u, pushUnb64u, pushCat, pushHmac, pushLoad, pushChange, pushKeysOk and 17 more | 73, 76 | open |
| 78 | `worker/sporty.js` 🔒 | 45 | nextPage, ask, sportyTick, GAP_MS, STATE, HEADERS, pagePath, limited and 1 more | 70, 73, 75, 94 | open |
| 79 | `worker/store.js` | 18 | getJson, update, PREFIX, putJson | 70, 76 | open |
| 80 | `worker/usage.js` | 41 | readUsage, usageRoute, backgroundAllowed, USAGE_CACHE_S, FREE_DAILY, BACKGROUND_CAP | 73 | open |

## 22. App: service worker and small pages

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 81 | `sw-app.js` | 125 | mine, relPath, keyOf, timed, savedCopy, isHome, sameBytes, roomLeft and 14 more |  | open |

## 23. Jobs and tools that run on GitHub

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 82 | `tools/audit.mjs` | 70 | files, links, paths, map, front, at, SUBJECTS, PATHS and 4 more | 84 | open |
| 83 | `tools/backtest-core.mjs` | 26 | parseCsv, backtest, readSeasons, money | 60, 92, 98, 100 | open |
| 84 | `tools/build.mjs` | 38 | pieces, lost, where, ROOT, read, targets, bodyOf, build | 82, 109, 110, 111, 112, 113, 114, 115 | open |
| 85 | `tools/clock-jobs.mjs` | 3 | HOUR, JOBS | 86 | open |
| 86 | `tools/clock.mjs` | 23 | late, main | 85, 110 | open |
| 87 | `tools/engine-job.mjs` | 57 | compact, picksOf, learning, main, DAY, KEEP, shortOf, saidOf | 60, 74, 93, 100, 101, 102, 105, 107, 109, 110 | open |
| 88 | `tools/engine-lock.client.js` | 173 | load, tok, save, clearTok, until, newer, open, css and 24 more | 1, 3, 8, 16, 17, 21, 43, 49, 63, 69 | open |
| 89 | `tools/espn-leagues.mjs` 🔒 | 216 | LEAGUES, badLeague, badTeamName | 91, 93, 100 | open |
| 90 | `tools/every-ten.mjs` | 19 | loop, EVERY_S, nextAt, run | 110 | open |
| 91 | `tools/games-core.mjs` | 48 | dedupRows, packGames, addDay, missing, readDay, BASE, dayOf, whole | 89, 100 | open |
| 92 | `tools/learn-core.mjs` | 37 | loss, learn, LL, compare | 60, 83, 100 | open |
| 93 | `tools/lines-core.mjs` 🔒 | 190 | sportyMarkets, packSporty, packCloudbet, american, packEspn, packScores, flipMk, newStore and 25 more | 74, 87, 89, 94, 97, 99, 100, 103, 105, 106 | open |
| 94 | `tools/lines-job.mjs` | 65 | troubles, gaps, readScores, coming, main, HOUR, scoreDays, ago and 1 more | 72, 74, 78, 93, 101, 109, 110 | open |
| 95 | `tools/lock-inputs.mjs` 🔒 | 30 | read, lockedFiles, unread, check, root, sha, skip |  | open |
| 96 | `tools/locked-notes.mjs` | 62 | check, markdown, ROOT, at, load, bare, bareOf |  | open |
| 97 | `tools/look.mjs` | 82 | get, sporty, soon, cloudbet, radar, past, season, rest and 1 more | 93, 112 | open |
| 98 | `tools/market.mjs` | 33 | british, parse, attach, closeReport, closeText, readFiles, DIVS, season and 1 more | 83, 103, 106, 108 | open |
| 99 | `tools/ninety.mjs` 🔒 | 14 | ninety, whole | 74, 93 | open |
| 100 | `tools/past-job.mjs` | 67 | packTeams, vote, idsOf, mergeForm, formByName, ownTest, main, DAY | 60, 74, 83, 87, 89, 91, 92, 93, 101, 102 | open |
| 101 | `tools/r2-store.mjs` | 26 | openStore | 87, 94, 100, 103 | open |
| 102 | `tools/ratings-core.mjs` | 43 | fit, expect, forms, meetings, venueForms, HALF, r3, pack and 3 more | 61, 87, 100, 105 | open |
| 103 | `tools/report.mjs` | 7 | store, M | 74, 93, 98, 101, 108, 114 | open |
| 104 | `tools/season-core.mjs` | 23 | packSeason, readSeasons, seasonRows, DAY, SEASONS, badSeason, seasonNames | 100 | open |
| 105 | `tools/slate-core.mjs` | 100 | snapshot, lands, landOf, slate, shownOf, record, closing, beat and 11 more | 60, 65, 87, 93, 102, 106 | open |
| 106 | `tools/team-names.mjs` | 60 | near, nameScore, candidates, findSame, set, CLUB, OTHER, JUNIOR and 13 more | 93, 98, 100, 105 | open |
| 107 | `tools/trust-core.mjs` | 38 | numbers, fitZ, judge, RULES, mean, clearly | 87 | open |
| 108 | `tools/value-core.mjs` | 85 | moments, report, text, looks, beside, FAIR, margin, ownLooks and 3 more | 60, 93, 98, 103 | open |

## 24. Timers on GitHub

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 109 | `.github/workflows/check.yml` | 35 |  | 84, 87, 94 | open |
| 110 | `.github/workflows/clock.yml` | 91 |  | 84, 86, 87, 90, 94 | open |
| 111 | `.github/workflows/deploy-fb-worker.yml` | 145 |  | 84 | open |
| 112 | `.github/workflows/look.yml` | 42 |  | 84, 97 | open |
| 113 | `.github/workflows/past.yml` | 34 |  | 84, 100 | open |
| 114 | `.github/workflows/report.yml` | 32 |  | 84, 103 | open |
| 115 | `.github/workflows/tests.yml` | 148 |  | 84 | open |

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
