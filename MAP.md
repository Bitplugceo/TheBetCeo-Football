# Map of this engine

Written by `node tools/audit.mjs --write`. Do not change it by hand.

The audit goes from number 1 to the last number. A file is finished after two clean audits in a row. When the file is changed, it opens again by itself.

123 files, 0 finished.

- **Works with**: the numbers of the files it shares names with, the closest first. Look at them when a fault leaves the file.
- 🔒: it holds a LOCKED INPUT part, which is changed only when the owner asks for it.

The big files `index.html` are joined from the parts by `node tools/build.mjs`; they are not in this list.

## 01. Start of the page: first safety, addresses, storage, buttons

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 1 | `parts/ORDER-index.html` | 150 | #time-limit-v1, #look-css, #look-js, #headerErrorBtn, #trackerToggleBtn, #afdbBtn, #engineRelockBtn, #copy-confirm-v1 and 6 more | 9, 62, 65, 73, 96 | open |
| 2 | `parts/01-start/01-words-and-log.js` | 21 | sendLog, replayLog, note, paintFault, fault | 4, 5, 39, 61, 62, 73 | open |
| 3 | `parts/01-start/02-screens.js` | 12 | draw, show, closeAll, raid, inputsText, outText | 4, 9, 14, 15, 19, 20, 21, 22, 25, 26 | open |
| 4 | `parts/01-start/03-taps.js` | 23 | pickGame, triggerTrackerMilitaryRaid, openVisualReportFromDebug | 2, 3, 9, 13, 14, 20, 21, 26, 39, 43 | open |
| 5 | `parts/01-start/04-boot.js` | 8 | start, again, FBApp | 2, 8, 14, 15, 39, 65, 73 | open |

## 03. Leagues and teams

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 6 | `parts/03-leagues-and-teams/01-league-picker.js` | 272 | init, opts, letterOf, label, render, measure, jump, startLabelPolling and 30 more | 9, 11, 25, 38, 65, 66, 73 | open |

## 04. Where games, results and statistics come from

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 7 | `parts/04-data-sources/01-read-files.js` | 18 | keep, kept, pull, tell | 8, 9, 62, 65, 73 | open |
| 8 | `parts/04-data-sources/02-prices-now.js` | 17 | readAgain, priceNow, pricesNow, linesFrom | 5, 7, 9, 11, 14, 62, 73 | open |

## 05. Games of the day and betting lines

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 9 | `parts/05-games-and-lines/01-days-leagues-matches.js` | 21 | dayList, dayNow, shown, dayMenu, setDay, setLeague, status, drawHome | 1, 3, 4, 6, 7, 14, 30, 39, 65, 73 | open |
| 10 | `parts/05-games-and-lines/01-page-day-menu.html` | 2 | #dayMenu | 9 | open |
| 11 | `parts/05-games-and-lines/02-match-boxes.js` | 19 | put1, lines, fill, say | 6, 8, 9 | open |

## 09. Predict page: from the numbers to the pick

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 12 | `parts/09-predict/01-page-league-section.html` | 66 | #leagueSection, #leagueSelect, #leagueNote, #espnSection, #fixtureToolbar, #fixtureSelectLabel, #fixtureSelect, #teamALabel and 43 more | 62, 65, 73 | open |
| 13 | `parts/09-predict/02-output-table.js` | 34 | lineIn, projected, edgeText, whyText, drawOut | 4, 14, 15, 62, 65, 73 | open |
| 14 | `parts/09-predict/03-run.js` | 17 | showPredicted, run, openGame, drop | 3, 4, 5, 8, 9, 13, 15, 39, 62, 65 | open |
| 15 | `parts/09-predict/04-names-and-checks.js` | 20 | marketName, pickName, checkOf, against, picksOf | 3, 5, 9, 13, 14, 16, 19, 29, 42, 67 | open |

## 10. Tracked Picks page

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 16 | `parts/10-tracked-picks/01-own-picks.js` | 42 | cleanStored, save, sync, put, gone, look, ownPicks, picks and 1 more | 9, 15, 21, 47, 62, 65, 73 | open |
| 17 | `parts/10-tracked-picks/01-page-card.html` | 2 | #sheet, #sheetCard | 96 | open |
| 18 | `parts/10-tracked-picks/01-page-tracker.html` | 48 | #trackerModal, #trackerHeadTitle, #trackerStatusLabel, #trackerAutoParlayBtn, #trackerMilitaryRaidBtn, #trackerConfigBtn, #trackerCopyDataBtn, #engineHealthBatteryWrap and 26 more | 62, 96 | open |
| 19 | `parts/10-tracked-picks/02-draw-picks.js` | 23 | statusCell, trackerEmptyText, drawPicks | 3, 9, 15, 20, 22, 73 | open |
| 20 | `parts/10-tracked-picks/03-settle-by-hand.js` | 11 | hand, settleTap, ask, asked, custom, customEnd, customOk | 3, 4, 19, 73 | open |
| 21 | `parts/10-tracked-picks/04-backup-and-notes.js` | 21 | saveBanner, shareBackup, toast, sheet, unsheet | 3, 4, 9, 16, 36, 39 | open |
| 22 | `parts/10-tracked-picks/05-live-clock.js` | 74 | liveRow, espnRow, halves, liveClock, liveOf, liveBlock, liveWanted, livePull and 2 more | 3, 9, 19, 62, 65, 73 | open |

## 12. Learner

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 23 | `parts/12-learner/01-learning-page-help.js` | 99 | textOf, style, build, show, close, decorate, queue, install and 1 more | 65, 66, 73, 96 | open |
| 24 | `parts/12-learner/01-page-edge-lab.html` | 2 | #edgeLab, #elClose, #elTabs, #elBody |  | open |
| 25 | `parts/12-learner/02-learn-parts.js` | 30 | marketRows, learnParts, drawLearn | 3, 6, 9, 15, 26, 41, 62, 65 | open |
| 26 | `parts/12-learner/03-draw-lab.js` | 37 | drawHealth, stats, drawLab, copy, file, plain, learnText, csv and 1 more | 3, 4, 9, 15, 25, 41, 62, 65, 68, 73 | open |

## 14. Auto Parlay

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 27 | `parts/14-auto-parlay/01-page-ap-modal.html` | 99 | #apModal, #apHead, #apClose, #apToolbar, #apLegsMinus, #apLegs, #apLegsPlus, #apDayWrap and 54 more | 9 | open |
| 28 | `parts/14-auto-parlay/02-settings.js` | 39 | $, sleep, esc, fin, clampInt, dayKeyOf, startMs, hasStarted and 6 more | 9, 29, 30, 31, 32, 33, 34, 35, 38, 39 | open |
| 29 | `parts/14-auto-parlay/03-games-and-picks.js` | 35 | lineOfPick, bookOf, finishGame, leagueOptions, readyGame, leagueLabel, discover, scopeGames and 3 more | 15, 28, 30, 31, 32, 37, 38, 39, 62, 65 | open |
| 30 | `parts/14-auto-parlay/04-run-and-status.js` | 100 | acquireWake, releaseWake, runLoop, pauseRun, counts, render, markSeg | 9, 28, 29, 31, 32, 38, 65, 72, 73 | open |
| 31 | `parts/14-auto-parlay/05-table.js` | 136 | dirOfCand, candKey, pickLabel, marketLabel, fmtPct, lineOf, renderAllGames, candidates and 5 more | 9, 15, 28, 29, 30, 32, 33, 34, 35, 36 | open |
| 32 | `parts/14-auto-parlay/06-slip.js` | 59 | makeSlipSnapshot, slipSnapshotKey, slipSel, renderBook, slipStats, parlayText | 9, 28, 29, 30, 31, 34, 35, 36, 38, 73 | open |
| 33 | `parts/14-auto-parlay/07-check-the-legs.js` | 44 | legName, usedAlready, bookIdOf, movedHtmlOf, skipHtmlOf, onceEach, preflightLegs, validateLegs and 3 more | 15, 28, 31, 34, 35, 36, 38, 62, 71 | open |
| 34 | `parts/14-auto-parlay/08-book-slip.js` | 140 | fetchT, postBook, sortByKickoff, splitIsCorrect, legLine, bindCopyBox, bookSlip, bookSlipNow and 12 more | 9, 15, 28, 31, 32, 33, 35, 36, 71, 73 | open |
| 35 | `parts/14-auto-parlay/09-split-codes.js` | 116 | rndLoad, rndSave, rndReset, multiKey, multiN, askGone, setMultiN, updateMultiHint and 12 more | 28, 31, 32, 33, 34, 36, 38, 71, 73 | open |
| 36 | `parts/14-auto-parlay/10-random-codes.js` | 76 | runRandom, bindMulti, copyText, fallback | 21, 31, 32, 33, 34, 35, 38, 71, 73 | open |
| 37 | `parts/14-auto-parlay/11-leagues.js` | 41 | setLeague, openLeagues, closeLeagues, apLetter, drawLeagues | 29, 38 | open |
| 38 | `parts/14-auto-parlay/12-taps.js` | 121 | emptied, clearAll, forgetAll, openPanel, closePanel, bind, setLegs, setDay and 6 more | 3, 6, 28, 29, 30, 32, 33, 35, 36, 37 | open |

## 15. Results by match and reports

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 39 | `parts/15-results-and-reports/01-results-by-match.js` | 166 | gradeScore, winOf, lockOf, edgeOf, cmpPick, statusOf, dayKey, dayLabel and 14 more | 2, 3, 4, 5, 9, 14, 29, 42, 65, 73 | open |
| 40 | `parts/15-results-and-reports/02-edge-of-a-pick.js` | 8 | edgeOf |  | open |
| 41 | `parts/15-results-and-reports/03-draw-report.js` | 88 | calibStats, calibGrade, edgeBucket, clvStats, driftStats, moveStats, gradeMismatch, storageSize and 4 more | 3, 9, 15, 25, 26, 62, 65, 73 | open |
| 42 | `parts/15-results-and-reports/04-results-rows.js` | 12 | resultRows | 9, 15, 29, 39, 62, 65 | open |

## 16. Debug

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 43 | `parts/16-debug/01-debug-panel.js` | 203 | usageFmt, usageBadgeHtml, refreshUsage, esc, log, clear, toggleFilter, copy and 38 more | 4, 45, 47, 70, 72, 73 | open |
| 44 | `parts/16-debug/01-page-debug.html` | 2 | #afdbOverlay, #afdbPanel |  | open |

## 17. Phone app: messages, storage, refresh, cloud copy

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 45 | `parts/17-phone-app/01-refresh-on-open.js` | 115 | touched, busy, held, offer, typing, reloadOnce, askWorker, check and 1 more | 28, 38, 43, 65, 96 | open |
| 46 | `parts/17-phone-app/02-refresh-fab.js` | 94 | clamp, vw, vh, place, saved, save, wait, refreshToNewest and 2 more | 66, 73 | open |
| 47 | `parts/17-phone-app/03-app-notify.js` | 131 | cfg, saveCfg, txt, perm, swReg, show, api, keyBytes and 14 more | 3, 9, 15, 16, 31, 43, 62, 65, 69, 71 | open |
| 48 | `parts/17-phone-app/04-app-fullbleed.js` | 32 | solid, bgOf, overlayAt, check, soon, start | 66 | open |

## 18. Look: colours, sizes, places

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 49 | `parts/18-look/01-page-1-dark-mode-section.css` | 359 |  | 73 | open |
| 50 | `parts/18-look/02-page-2-autocomplete-list-why-pick-details.css` | 361 |  | 66, 73 | open |
| 51 | `parts/18-look/03-page-3-dark-mode-engine-alert.css` | 363 |  | 9, 62, 65, 73, 96 | open |
| 52 | `parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye.css` | 360 |  | 9, 73 | open |
| 53 | `parts/18-look/05-page-5-edge-lab-tracked-picks-table.css` | 355 |  | 73 | open |
| 54 | `parts/18-look/06-auto-parlay.css` | 258 |  | 9, 73 | open |
| 55 | `parts/18-look/06-learning-page.css` | 79 |  | 9, 65, 73 | open |
| 56 | `parts/18-look/06-window-flow.css` | 24 |  | 73 | open |
| 57 | `parts/18-look/07-viewport-fill.js` | 79 | bbViewportFill, isStandalone, measureBottomGap, measureTopRed, toggleTop, all, init, doc and 9 more | 65, 66, 73 | open |
| 58 | `parts/18-look/08-full-screen-windows.js` | 148 | cs, alphaOf, isOpenStyle, stillOpen, sheetOf, opaque, isFullOverlay, lockedY and 16 more | 15, 65, 66, 96 | open |
| 59 | `parts/18-look/09-copy-confirm.js` | 12 |  |  | open |
| 60 | `parts/18-look/10-touch-area.css` | 27 |  | 65 | open |

## 20. Files that all six engines share

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 61 | `shared/data-quality.js` | 25 | make, count, pack, level, why, html, DataQuality | 2, 31 | open |
| 62 | `shared/fb-formula.js` | 224 | cleanSettings, fair, grid, sums, goals, tableOf, threeOf, learned and 19 more | 14, 25, 76, 84, 91, 95, 100, 108, 113, 116 | open |
| 63 | `shared/games-used.js` | 51 | day, last, apart, rest, playedSince, season, recent, label and 7 more | 110 | open |
| 64 | `shared/look.css` | 87 |  | 9, 73 | open |
| 65 | `shared/look.js` | 253 | $, esc, get, put, chosen, phoneDark, isDark, mark and 42 more | 1, 6, 9, 14, 26, 29, 39, 45, 62, 66 | open |
| 66 | `shared/match-list.js` | 60 | games, head, loading, known, row, draw, settle, choose and 4 more | 4, 6, 23, 38, 46, 48, 50, 57, 58, 65 | open |
| 67 | `shared/one-rule.js` | 56 | num, need, count, form, agree, reach, hard, paint and 2 more | 9, 14, 15, 31, 62, 113 | open |
| 68 | `shared/phone-room.js` | 169 | open, rows, missing, noted, read, newest, mark, write and 11 more | 9, 26, 62, 71, 73, 96 | open |
| 69 | `shared/push-all.js` | 51 | get, put, bytes, pathOf, own, awake, note, ask and 4 more | 47, 65 | open |
| 70 | `shared/raid.js` | 75 | watch, end, say, wait, run, each, fetch, __fetchLimit and 1 more | 3, 9, 43, 73 | open |
| 71 | `shared/slip-book.js` | 140 | refused, no, say, why, noAnswer, keyOf, idOf, lineIn and 9 more | 9, 33, 34, 35, 36, 47, 62, 68, 73, 96 | open |
| 72 | `shared/slip-mix.js` | 47 | num, level, ev, allows, worth, pick, table, take and 2 more | 28, 30, 31, 38, 43, 62, 65 | open |
| 73 | `shared/table-view.js` | 88 | shown, num, edge, hcp, team, hcpPick, side, margin and 15 more | 5, 9, 19, 32, 35, 39, 49, 62, 71, 96 | open |

## 21. Server: its other files

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 74 | `worker/aim.js` 🔒 | 29 | soonAnswer, soonTell, H, SOON, hoursOf, soonPath, soonMay, soonNext and 2 more | 86, 102 | open |
| 75 | `worker/bb-lines.js` | 14 | boxesOf, readOf, P | 76, 81, 101 | open |
| 76 | `worker/book.js` | 23 | legs, stop, lane, bookPost, MAX, HEAD | 62, 75, 78, 81, 86, 87 | open |
| 77 | `worker/books-sport.js` | 10 | OU, PREFIX, AHEAD_H, MARKETS, FULL, SUPER | 78 | open |
| 78 | `worker/books.js` | 220 | keep, bangbetPrices, bangbetGames, superbetPrices, superbetGames, ask, nextGames, round and 29 more | 76, 77, 81, 95, 102 | open |
| 79 | `worker/engine-lock.js` | 108 | sha256Hex, hmacHex, sameHex, shortText, callerOf, soundCount, createEngineLock, key and 7 more | 81 | open |
| 80 | `worker/espn.js` 🔒 | 33 | espnDay, espnNext, ask, espnTick, MIN, DAYS, STATE | 81, 82, 102 | open |
| 81 | `worker/fb-worker.js` | 96 | ready, health, status, now1, ownPagesOnly, appMirrorRoute, BUILD, CORS and 7 more | 75, 76, 78, 79, 80, 82, 83, 84, 85, 86 | open |
| 82 | `worker/lines-sport.js` 🔒 | 11 | PREFIX, BLOCKED, SPORTY, ENDED | 80, 81, 83, 95, 101, 102, 107, 108, 111 | open |
| 83 | `worker/lines.js` | 21 | linesPage, linesBooks, JSON_TYPE, piece, whole, BOOK_SRC | 81, 82, 86 | open |
| 84 | `worker/picks.js` | 54 | userOf, cleanPick, picksPost, picksGet, settleTick, DAY, newer | 62, 81, 85, 87 | open |
| 85 | `worker/push.js` | 203 | pushBucket, pushB64u, pushUnb64u, pushCat, pushHmac, pushLoad, pushChange, pushKeysOk and 22 more | 81, 84 | open |
| 86 | `worker/sporty.js` 🔒 | 50 | nextPage, ask, sportyTick, GAP_MS, STATE, HEADERS, pagePath, limited and 1 more | 74, 76, 81, 83, 102 | open |
| 87 | `worker/store.js` | 18 | getJson, update, PREFIX, putJson | 76, 84 | open |
| 88 | `worker/usage.js` | 41 | readUsage, usageRoute, backgroundAllowed, USAGE_CACHE_S, FREE_DAILY, BACKGROUND_CAP | 81 | open |

## 22. App: service worker and small pages

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 89 | `sw-app.js` | 143 | mine, relPath, keyOf, timed, savedCopy, isHome, sameBytes, roomLeft and 15 more |  | open |

## 23. Jobs and tools that run on GitHub

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 90 | `tools/audit.mjs` | 70 | files, links, paths, map, front, at, SUBJECTS, PATHS and 4 more | 92 | open |
| 91 | `tools/backtest-core.mjs` | 26 | parseCsv, backtest, readSeasons, money | 62, 100, 106, 108 | open |
| 92 | `tools/build.mjs` | 38 | pieces, lost, where, ROOT, read, targets, bodyOf, build | 90, 117, 118, 119, 120, 121, 122, 123 | open |
| 93 | `tools/clock-jobs.mjs` | 3 | HOUR, JOBS | 94 | open |
| 94 | `tools/clock.mjs` | 23 | late, main | 93, 118 | open |
| 95 | `tools/engine-job.mjs` | 76 | compact, picksOf, learning, linesTell, main, DAY, KEEP, shortOf and 3 more | 62, 78, 82, 101, 108, 109, 110, 113, 115, 117 | open |
| 96 | `tools/engine-lock.client.js` | 173 | load, tok, save, clearTok, until, newer, open, css and 24 more | 1, 3, 9, 17, 18, 23, 45, 51, 65, 73 | open |
| 97 | `tools/espn-leagues.mjs` 🔒 | 216 | LEAGUES, badLeague, badTeamName | 99, 101, 108 | open |
| 98 | `tools/every-ten.mjs` | 19 | loop, EVERY_S, nextAt, run | 118 | open |
| 99 | `tools/games-core.mjs` | 48 | dedupRows, packGames, addDay, missing, readDay, BASE, dayOf, whole | 97, 108 | open |
| 100 | `tools/learn-core.mjs` | 37 | loss, learn, LL, compare | 62, 91, 108 | open |
| 101 | `tools/lines-core.mjs` 🔒 | 179 | sportyMarkets, packSporty, packBangbet, american, packEspn, packScores, flipMk, newStore and 25 more | 75, 82, 95, 97, 102, 105, 107, 108, 111, 113 | open |
| 102 | `tools/lines-job.mjs` | 66 | troubles, gaps, readScores, coming, main, HOUR, scoreDays, ago and 1 more | 74, 78, 80, 82, 86, 101, 109, 117, 118 | open |
| 103 | `tools/lock-inputs.mjs` 🔒 | 30 | read, lockedFiles, unread, check, root, sha, skip |  | open |
| 104 | `tools/locked-notes.mjs` | 62 | check, markdown, ROOT, at, load, bare, bareOf |  | open |
| 105 | `tools/look.mjs` | 57 | get, sporty, soon, radar, past, season, rest, UA | 101, 120 | open |
| 106 | `tools/market.mjs` | 33 | british, parse, attach, closeReport, closeText, readFiles, DIVS, season and 1 more | 91, 111, 114, 116 | open |
| 107 | `tools/ninety.mjs` 🔒 | 14 | ninety, whole | 82, 101 | open |
| 108 | `tools/past-job.mjs` | 67 | packTeams, vote, idsOf, mergeForm, formByName, ownTest, main, DAY | 62, 82, 91, 95, 97, 99, 100, 101, 109, 110 | open |
| 109 | `tools/r2-store.mjs` | 26 | openStore | 95, 102, 108, 111 | open |
| 110 | `tools/ratings-core.mjs` | 43 | fit, expect, forms, meetings, venueForms, HALF, r3, pack and 3 more | 63, 95, 108, 113 | open |
| 111 | `tools/report.mjs` | 7 | store, M | 82, 101, 106, 109, 116, 122 | open |
| 112 | `tools/season-core.mjs` | 23 | packSeason, readSeasons, seasonRows, DAY, SEASONS, badSeason, seasonNames | 108 | open |
| 113 | `tools/slate-core.mjs` | 105 | snapshot, lands, landOf, fixtures, slate, shownOf, record, closing and 14 more | 62, 67, 95, 101, 110, 114 | open |
| 114 | `tools/team-names.mjs` | 60 | near, nameScore, candidates, findSame, set, CLUB, OTHER, JUNIOR and 13 more | 101, 106, 108, 113 | open |
| 115 | `tools/trust-core.mjs` | 38 | numbers, fitZ, judge, RULES, mean, clearly | 95 | open |
| 116 | `tools/value-core.mjs` | 85 | moments, report, text, looks, beside, FAIR, margin, ownLooks and 3 more | 62, 101, 106, 111 | open |

## 24. Timers on GitHub

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 117 | `.github/workflows/check.yml` | 35 |  | 92, 95, 102 | open |
| 118 | `.github/workflows/clock.yml` | 91 |  | 92, 94, 95, 98, 102 | open |
| 119 | `.github/workflows/deploy-fb-worker.yml` | 151 |  | 92 | open |
| 120 | `.github/workflows/look.yml` | 39 |  | 92, 105 | open |
| 121 | `.github/workflows/past.yml` | 34 |  | 92, 108 | open |
| 122 | `.github/workflows/report.yml` | 32 |  | 92, 111 | open |
| 123 | `.github/workflows/tests.yml` | 181 |  | 92 | open |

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
