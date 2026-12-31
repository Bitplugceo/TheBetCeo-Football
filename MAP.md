# Map of this engine

Written by `node tools/audit.mjs --write`. Do not change it by hand.

The audit goes from number 1 to the last number. A file is finished after two clean audits in a row. When the file is changed, it opens again by itself.

173 files, 0 finished.

- **Works with**: the numbers of the files it shares names with, the closest first. Look at them when a fault leaves the file.
- 🔒: it holds a LOCKED INPUT part, which is changed only when the owner asks for it.

The big files `index.html` are joined from the parts by `node tools/build.mjs`; they are not in this list.

## 01. Start of the page: first safety, addresses, storage, buttons

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 1 | `parts/ORDER-index.html` | 185 | #time-limit-v1, #look-css, #look-js, #headerErrorBtn, #trackerToggleBtn, #afdbBtn, #engineRelockBtn, #copy-confirm-v1 and 6 more | 11, 95, 99, 108, 140 | open |
| 2 | `parts/01-start/01-words-and-log.js` | 21 | sendLog, replayLog, note, paintFault, fault | 4, 5, 47, 94, 95, 108 | open |
| 3 | `parts/01-start/02-screens.js` | 12 | draw, show, closeAll, raid, inputsText, outText | 4, 11, 16, 17, 21, 22, 23, 24, 27, 28 | open |
| 4 | `parts/01-start/03-taps.js` | 23 | pickGame, triggerTrackerMilitaryRaid, openVisualReportFromDebug | 2, 3, 11, 15, 16, 22, 23, 28, 47, 51 | open |
| 5 | `parts/01-start/04-boot.js` | 8 | start, again, FBApp | 2, 10, 16, 17, 46, 47, 99, 108 | open |

## 03. Leagues and teams

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 6 | `parts/03-leagues-and-teams/01-league-picker-02.js` | 101 | measure, jump, startLabelPolling, open, close, letterAtY, d, b and 7 more | 7, 13, 27, 44, 99 | open |
| 7 | `parts/03-leagues-and-teams/01-league-picker-03.js` | 89 | go, L, i, t, bbLeaguePicker | 6, 11, 100 | open |
| 8 | `parts/03-leagues-and-teams/01-league-picker.js` | 84 | init, opts, letterOf, label, render, sel, existingBtn, existingValue and 13 more | 99, 108 | open |

## 04. Where games, results and statistics come from

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 9 | `parts/04-data-sources/01-read-files.js` | 18 | keep, kept, pull, tell | 10, 11, 95, 99, 108 | open |
| 10 | `parts/04-data-sources/02-prices-now.js` | 17 | readAgain, priceNow, pricesNow, linesFrom | 5, 9, 11, 13, 16, 95, 108 | open |

## 05. Games of the day and betting lines

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 11 | `parts/05-games-and-lines/01-days-leagues-matches.js` | 21 | dayList, dayNow, shown, dayMenu, setDay, setLeague, status, drawHome | 1, 3, 4, 7, 9, 16, 32, 47, 99, 108 | open |
| 12 | `parts/05-games-and-lines/01-page-day-menu.html` | 2 | #dayMenu | 11 | open |
| 13 | `parts/05-games-and-lines/02-match-boxes.js` | 19 | put1, lines, fill, say | 6, 10, 11 | open |

## 09. Predict page: from the numbers to the pick

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 14 | `parts/09-predict/01-page-league-section.html` | 66 | #leagueSection, #leagueSelect, #leagueNote, #espnSection, #fixtureToolbar, #fixtureSelectLabel, #fixtureSelect, #teamALabel and 43 more | 95, 99, 108 | open |
| 15 | `parts/09-predict/02-output-table.js` | 34 | lineIn, projected, edgeText, whyText, drawOut | 4, 16, 17, 95, 99, 106, 108 | open |
| 16 | `parts/09-predict/03-run.js` | 17 | showPredicted, run, openGame, drop | 3, 4, 5, 10, 11, 15, 17, 47, 95, 99 | open |
| 17 | `parts/09-predict/04-names-and-checks.js` | 20 | marketName, pickName, checkOf, against, picksOf | 3, 5, 11, 15, 16, 18, 21, 31, 50, 101 | open |

## 10. Tracked Picks page

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 18 | `parts/10-tracked-picks/01-own-picks.js` | 43 | cleanStored, save, sync, put, gone, look, ownPicks, picks and 1 more | 11, 17, 23, 59, 95, 99, 108 | open |
| 19 | `parts/10-tracked-picks/01-page-card.html` | 2 | #sheet, #sheetCard | 140 | open |
| 20 | `parts/10-tracked-picks/01-page-tracker.html` | 48 | #trackerModal, #trackerHeadTitle, #trackerStatusLabel, #trackerAutoParlayBtn, #trackerMilitaryRaidBtn, #trackerConfigBtn, #trackerCopyDataBtn, #engineHealthBatteryWrap and 26 more | 95, 140 | open |
| 21 | `parts/10-tracked-picks/02-draw-picks.js` | 23 | statusCell, trackerEmptyText, drawPicks | 3, 11, 17, 22, 24, 108 | open |
| 22 | `parts/10-tracked-picks/03-settle-by-hand.js` | 11 | hand, settleTap, ask, asked, custom, customEnd, customOk | 3, 4, 21, 108 | open |
| 23 | `parts/10-tracked-picks/04-backup-and-notes.js` | 21 | saveBanner, shareBackup, toast, sheet, unsheet | 3, 4, 11, 18, 41, 47 | open |
| 24 | `parts/10-tracked-picks/05-live-clock.js` | 74 | liveRow, espnRow, halves, liveClock, liveOf, liveBlock, liveWanted, livePull and 2 more | 3, 11, 21, 27, 95, 99, 108 | open |

## 12. Learner

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 25 | `parts/12-learner/01-learning-page-help.js` | 99 | textOf, style, build, show, close, decorate, queue, install and 1 more | 99, 100, 108, 140 | open |
| 26 | `parts/12-learner/01-page-edge-lab.html` | 2 | #edgeLab, #elClose, #elTabs, #elBody |  | open |
| 27 | `parts/12-learner/02-learn-parts.js` | 32 | marketRows, learnParts, drawLearn | 3, 6, 11, 17, 24, 28, 49, 95, 97, 99 | open |
| 28 | `parts/12-learner/03-draw-lab.js` | 37 | drawHealth, stats, drawLab, copy, file, plain, learnText, csv and 1 more | 3, 4, 11, 17, 27, 49, 95, 99, 102, 108 | open |

## 14. Auto Parlay

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 29 | `parts/14-auto-parlay/01-page-ap-modal.html` | 90 | #apModal, #apHead, #apClose, #apToolbar, #apLegsMinus, #apLegs, #apLegsPlus, #apDayWrap and 52 more | 11 | open |
| 30 | `parts/14-auto-parlay/02-settings.js` | 39 | $, sleep, esc, fin, clampInt, dayKeyOf, startMs, hasStarted and 6 more | 11, 31, 32, 33, 34, 35, 36, 38, 39, 44 | open |
| 31 | `parts/14-auto-parlay/03-games-and-picks.js` | 35 | lineOfPick, bookOf, finishGame, leagueOptions, readyGame, leagueLabel, discover, scopeGames and 3 more | 11, 17, 30, 32, 34, 35, 42, 43, 95, 99 | open |
| 32 | `parts/14-auto-parlay/04-run-and-status.js` | 99 | acquireWake, releaseWake, runLoop, pauseRun, counts, render, markSeg | 11, 30, 31, 34, 35, 43, 99, 107, 108 | open |
| 33 | `parts/14-auto-parlay/05-table-02.js` | 37 | isLocked, row | 30, 31, 34, 35, 94, 95, 106, 107, 108 | open |
| 34 | `parts/14-auto-parlay/05-table.js` | 100 | dirOfCand, candKey, pickLabel, marketLabel, fmtPct, lineOf, renderAllGames, candidates and 3 more | 11, 17, 30, 31, 32, 33, 35, 36, 38, 39 | open |
| 35 | `parts/14-auto-parlay/06-slip.js` | 59 | makeSlipSnapshot, slipSnapshotKey, slipSel, renderBook, slipStats, parlayText | 11, 30, 31, 32, 33, 34, 38, 40, 41, 108 | open |
| 36 | `parts/14-auto-parlay/07-check-the-legs.js` | 45 | legName, usedAlready, bookIdOf, movedHtmlOf, skipHtmlOf, onceEach, preflightLegs, validateLegs and 3 more | 17, 30, 34, 37, 38, 39, 40, 41, 43, 95 | open |
| 37 | `parts/14-auto-parlay/08-book-slip-02.js` | 54 | bkClean, bkLoad, codesLostHtml, bkSave, bkKeep, bkCut, bkAdd, bkReset and 4 more | 36, 38, 40, 41, 108 | open |
| 38 | `parts/14-auto-parlay/08-book-slip.js` | 100 | fetchT, bangCode, bangHtml, postBook, sortByKickoff, splitIsCorrect, legLine, bindCopyBox and 2 more | 11, 17, 30, 34, 35, 36, 37, 39, 41, 106 | open |
| 39 | `parts/14-auto-parlay/09-split-codes-02.js` | 33 | runSplit | 30, 34, 36, 38, 40, 41, 106 | open |
| 40 | `parts/14-auto-parlay/09-split-codes.js` | 86 | rndLoad, rndSave, rndReset, multiKey, multiN, askGone, setMultiN, updateMultiHint and 11 more | 34, 35, 36, 37, 38, 39, 41, 44, 108 | open |
| 41 | `parts/14-auto-parlay/10-random-codes.js` | 77 | runRandom, bindMulti, copyText, fallback | 23, 34, 35, 36, 37, 38, 39, 40, 43, 106 | open |
| 42 | `parts/14-auto-parlay/11-leagues.js` | 41 | setLeague, openLeagues, closeLeagues, apLetter, drawLeagues | 31, 44 | open |
| 43 | `parts/14-auto-parlay/12-taps-02.js` | 22 | init, BBAutoParlay | 3, 31, 32, 35, 36, 41, 44 | open |
| 44 | `parts/14-auto-parlay/12-taps.js` | 99 | emptied, clearAll, forgetAll, openPanel, closePanel, bind, setLegs, setDay and 4 more | 6, 30, 31, 40, 42, 43, 56, 100, 107, 108 | open |

## 15. Results by match and reports

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 45 | `parts/15-results-and-reports/01-results-by-match-02.js` | 52 | allRows, oneEach, build, put, render | 11, 31, 46, 47, 99, 108 | open |
| 46 | `parts/15-results-and-reports/01-results-by-match-03.js` | 53 | save, open, close, addButton, __rvRepaint, ResultsView, installResultsView | 3, 5, 11, 31, 45, 47, 50, 99, 108 | open |
| 47 | `parts/15-results-and-reports/01-results-by-match.js` | 63 | gradeScore, winOf, lockOf, edgeOf, cmpPick, statusOf, dayKey, dayLabel and 2 more | 2, 4, 5, 11, 16, 23, 30, 31, 45, 46 | open |
| 48 | `parts/15-results-and-reports/02-edge-of-a-pick.js` | 8 | edgeOf |  | open |
| 49 | `parts/15-results-and-reports/03-draw-report.js` | 88 | calibStats, calibGrade, edgeBucket, clvStats, driftStats, moveStats, gradeMismatch, storageSize and 4 more | 3, 11, 17, 27, 28, 95, 99, 108 | open |
| 50 | `parts/15-results-and-reports/04-results-rows.js` | 12 | resultRows | 11, 17, 31, 46, 47, 95, 99 | open |

## 16. Debug

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 51 | `parts/16-debug/01-debug-panel-02.js` | 88 | log, clear, toggleFilter, copy, _render, open, close, entry and 18 more | 4, 52, 53, 56, 58, 104, 108 | open |
| 52 | `parts/16-debug/01-debug-panel-03.js` | 22 | ov, AFDB | 51, 53 | open |
| 53 | `parts/16-debug/01-debug-panel.js` | 95 | usageFmt, usageBadgeHtml, refreshUsage, esc, AFDB, LOG_LIMIT, _log, _isOpen and 12 more | 51, 52 | open |
| 54 | `parts/16-debug/01-page-debug.html` | 2 | #afdbOverlay, #afdbPanel |  | open |

## 17. Phone app: messages, storage, refresh, cloud copy

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 55 | `parts/17-phone-app/01-refresh-on-open-02.js` | 15 | __refreshOnOpen | 56 | open |
| 56 | `parts/17-phone-app/01-refresh-on-open.js` | 101 | touched, busy, held, offer, typing, reloadOnce, askWorker, check | 30, 44, 51, 55, 99, 140 | open |
| 57 | `parts/17-phone-app/02-refresh-fab.js` | 94 | clamp, vw, vh, place, saved, save, wait, refreshToNewest and 2 more | 100, 108 | open |
| 58 | `parts/17-phone-app/03-app-notify-02.js` | 31 | appNotifyPanel | 3, 51, 59, 99, 108 | open |
| 59 | `parts/17-phone-app/03-app-notify.js` | 101 | cfg, saveCfg, txt, perm, swReg, show, api, keyBytes and 13 more | 11, 17, 18, 34, 58, 95, 103, 106 | open |
| 60 | `parts/17-phone-app/04-app-fullbleed.js` | 32 | solid, bgOf, overlayAt, check, soon, start | 100 | open |

## 18. Look: colours, sizes, places

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 61 | `parts/18-look/01-page-1-dark-mode-section-02.css` | 87 |  | 108 | open |
| 62 | `parts/18-look/01-page-1-dark-mode-section-03.css` | 99 |  | 108 | open |
| 63 | `parts/18-look/01-page-1-dark-mode-section-04.css` | 92 |  | 108 | open |
| 64 | `parts/18-look/01-page-1-dark-mode-section.css` | 84 |  | 108 | open |
| 65 | `parts/18-look/02-page-2-autocomplete-list-why-pick-details-02.css` | 65 |  | 100, 108 | open |
| 66 | `parts/18-look/02-page-2-autocomplete-list-why-pick-details-03.css` | 97 |  | 108 | open |
| 67 | `parts/18-look/02-page-2-autocomplete-list-why-pick-details-04.css` | 99 |  | 106, 108 | open |
| 68 | `parts/18-look/02-page-2-autocomplete-list-why-pick-details-05.css` | 9 |  |  | open |
| 69 | `parts/18-look/02-page-2-autocomplete-list-why-pick-details.css` | 95 |  | 108 | open |
| 70 | `parts/18-look/03-page-3-dark-mode-engine-alert-02.css` | 62 |  | 95, 106, 108 | open |
| 71 | `parts/18-look/03-page-3-dark-mode-engine-alert-03.css` | 57 |  | 108 | open |
| 72 | `parts/18-look/03-page-3-dark-mode-engine-alert-04.css` | 99 |  |  | open |
| 73 | `parts/18-look/03-page-3-dark-mode-engine-alert-05.css` | 57 |  | 108 | open |
| 74 | `parts/18-look/03-page-3-dark-mode-engine-alert.css` | 92 |  | 11, 99, 108, 140 | open |
| 75 | `parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye-02.css` | 101 |  | 106 | open |
| 76 | `parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye-03.css` | 100 |  | 11 | open |
| 77 | `parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye-04.css` | 63 |  | 11 | open |
| 78 | `parts/18-look/04-page-4-tracker-analytics-table-tracker-gods-eye.css` | 99 |  | 108 | open |
| 79 | `parts/18-look/05-page-5-edge-lab-tracked-picks-table-02.css` | 79 |  | 106 | open |
| 80 | `parts/18-look/05-page-5-edge-lab-tracked-picks-table-03.css` | 64 |  | 106, 108 | open |
| 81 | `parts/18-look/05-page-5-edge-lab-tracked-picks-table-04.css` | 101 |  | 106, 108 | open |
| 82 | `parts/18-look/05-page-5-edge-lab-tracked-picks-table-05.css` | 16 |  |  | open |
| 83 | `parts/18-look/05-page-5-edge-lab-tracked-picks-table.css` | 99 |  | 108 | open |
| 84 | `parts/18-look/06-auto-parlay-02.css` | 97 |  | 11, 108 | open |
| 85 | `parts/18-look/06-auto-parlay-03.css` | 100 |  | 106, 108 | open |
| 86 | `parts/18-look/06-auto-parlay.css` | 63 |  | 108 | open |
| 87 | `parts/18-look/06-learning-page.css` | 79 |  | 11, 99, 106, 108 | open |
| 88 | `parts/18-look/06-window-flow.css` | 24 |  | 108 | open |
| 89 | `parts/18-look/07-viewport-fill.js` | 79 | bbViewportFill, isStandalone, measureBottomGap, measureTopRed, toggleTop, all, init, doc and 9 more | 99, 100, 108 | open |
| 90 | `parts/18-look/08-full-screen-windows-02.js` | 48 | check, consider, queue, install, __v4Fullscreen | 17, 91, 99, 100 | open |
| 91 | `parts/18-look/08-full-screen-windows.js` | 101 | cs, alphaOf, isOpenStyle, stillOpen, sheetOf, opaque, isFullOverlay, lockedY and 11 more | 90, 99, 140 | open |
| 92 | `parts/18-look/09-copy-confirm.js` | 12 |  |  | open |
| 93 | `parts/18-look/10-touch-area.css` | 27 |  | 99 | open |

## 20. Files that all six engines share

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 94 | `shared/data-quality.js` | 25 | make, count, pack, level, why, html, DataQuality | 2, 33 | open |
| 95 | `shared/fb-formula.js` | 286 | cleanSettings, fair, grid, sums, goals, tableOf, threeOf, learned and 26 more | 112, 125, 135, 139, 146, 154, 159, 160, 163, 166 | open |
| 96 | `shared/games-used.js` | 51 | day, last, apart, rest, playedSince, season, recent, label and 7 more | 156 | open |
| 97 | `shared/learner-honest.js` | 22 | last, lines, html, brain, LearnerHonest | 27, 95, 108 | open |
| 98 | `shared/look.css` | 87 |  | 11, 106, 108 | open |
| 99 | `shared/look.js` | 253 | $, esc, get, put, chosen, phoneDark, isDark, mark and 42 more | 1, 6, 11, 16, 28, 31, 45, 56, 95, 100 | open |
| 100 | `shared/match-list.js` | 60 | games, head, loading, known, row, draw, settle, choose and 4 more | 4, 7, 25, 44, 57, 60, 65, 89, 90, 99 | open |
| 101 | `shared/one-rule.js` | 58 | num, need, count, form, agree, reach, hard, paint and 2 more | 11, 16, 17, 34, 95, 106, 159 | open |
| 102 | `shared/phone-room.js` | 169 | open, rows, missing, noted, read, newest, mark, write and 11 more | 11, 28, 95, 106, 108, 140 | open |
| 103 | `shared/push-all.js` | 51 | get, put, bytes, pathOf, own, awake, note, ask and 4 more | 59, 99 | open |
| 104 | `shared/raid.js` | 75 | watch, end, say, wait, run, each, fetch, __fetchLimit and 1 more | 3, 11, 51, 108 | open |
| 105 | `shared/slip-bangbet.js` | 76 | id, bare, lines, find, ask, pool, rowsForBook, keyOf and 2 more | 11, 38, 106, 108 | open |
| 106 | `shared/slip-book.js` | 159 | refused, no, say, why, noAnswer, keyOf, idOf, lineIn and 13 more | 11, 15, 33, 36, 38, 39, 41, 59, 67, 108 | open |
| 107 | `shared/slip-mix.js` | 54 | num, ev, allows, worth, pick, table, take, said and 5 more | 30, 32, 33, 34, 44, 95, 99 | open |
| 108 | `shared/table-view.js` | 88 | shown, num, edge, hcp, team, hcpPick, side, margin and 15 more | 5, 11, 21, 35, 40, 46, 62, 63, 95, 106 | open |

## 21. Server: its other files

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 109 | `worker/aim.js` 🔒 | 29 | soonAnswer, soonTell, H, SOON, hoursOf, soonPath, soonMay, soonNext and 2 more | 130, 148 | open |
| 110 | `worker/bb-lines.js` | 14 | boxesOf, readOf, P | 112, 122, 147 | open |
| 111 | `worker/book-log.js` | 23 | bookEntry, bookNote, bookTell, KEEP, text | 157 | open |
| 112 | `worker/book.js` | 24 | legs, stop, lane, bookPost, MAX, HEAD | 95, 110, 117, 122, 130, 131 | open |
| 113 | `worker/books-01.js` | 97 | keep, bangbetPrices, bangbetGames, superbetPrices, superbetGames, ask, nextGames, MIN and 14 more | 114, 115, 116, 117 | open |
| 114 | `worker/books-02.js` | 103 | round, store, booksMeta, booksNow, booksTick, booksLast, booksRead, booksHealth and 4 more | 113, 115, 116, 117 | open |
| 115 | `worker/books-03.js` | 29 | shadowPrice, shadowPrices, shadowTell | 113, 114, 116, 117 | open |
| 116 | `worker/books-sport.js` | 10 | OU, PREFIX, AHEAD_H, MARKETS, FULL, SUPER | 113, 114, 115 | open |
| 117 | `worker/books.js` | 5 |  | 112, 113, 114, 115, 122, 139, 148 | open |
| 118 | `worker/engine-lock-01.js` | 26 | sha256Hex, hmacHex, sameHex, shortText, callerOf, soundCount, TTL_MS, enc and 1 more | 119, 120 | open |
| 119 | `worker/engine-lock-02.js` | 85 | createEngineLock, key, makeToken, valid, route, gate | 118, 120 | open |
| 120 | `worker/engine-lock.js` | 4 |  | 118, 119, 122 | open |
| 121 | `worker/espn.js` 🔒 | 33 | espnDay, espnNext, ask, espnTick, MIN, DAYS, STATE | 122, 123, 148 | open |
| 122 | `worker/fb-worker.js` | 96 | ready, health, status, now1, ownPagesOnly, appMirrorRoute, BUILD, CORS and 7 more | 110, 112, 117, 120, 121, 123, 124, 125, 129, 130 | open |
| 123 | `worker/lines-sport.js` 🔒 | 11 | PREFIX, BLOCKED, SPORTY, ENDED | 121, 122, 124, 139, 147, 148, 153, 154, 157 | open |
| 124 | `worker/lines.js` | 21 | linesPage, linesBooks, JSON_TYPE, piece, whole, BOOK_SRC | 122, 123, 130 | open |
| 125 | `worker/picks.js` | 53 | userOf, cleanPick, picksPost, picksGet, settleTick, DAY, newer | 95, 122, 129, 131 | open |
| 126 | `worker/push-01.js` | 89 | pushBucket, pushB64u, pushUnb64u, pushCat, pushHmac, pushLoad, pushChange, pushKeysOk and 11 more | 127, 128, 129 | open |
| 127 | `worker/push-02.js` | 77 | pushSendAll, pushSettledMessage, pushSettled, pushOut, pushRetry, pushCleanSub, pushRenew, PUSH_ICON and 1 more | 126, 128, 129 | open |
| 128 | `worker/push-03.js` | 42 | pushRoute, pushItemOf | 126, 127, 129 | open |
| 129 | `worker/push.js` | 5 |  | 122, 125, 126, 127, 128 | open |
| 130 | `worker/sporty.js` 🔒 | 50 | nextPage, ask, sportyTick, GAP_MS, STATE, HEADERS, pagePath, limited and 1 more | 109, 112, 122, 124, 148 | open |
| 131 | `worker/store.js` | 18 | getJson, update, PREFIX, putJson | 112, 125 | open |
| 132 | `worker/usage.js` | 41 | readUsage, usageRoute, backgroundAllowed, USAGE_CACHE_S, FREE_DAILY, BACKGROUND_CAP | 122 | open |

## 22. App: service worker and small pages

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 133 | `sw-app.js` | 143 | mine, relPath, keyOf, timed, savedCopy, isHome, sameBytes, roomLeft and 15 more |  | open |

## 23. Jobs and tools that run on GitHub

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 134 | `tools/audit.mjs` | 70 | files, links, paths, map, front, at, SUBJECTS, PATHS and 4 more | 136 | open |
| 135 | `tools/backtest-core.mjs` | 26 | parseCsv, backtest, readSeasons, money | 95, 146, 152, 154 | open |
| 136 | `tools/build.mjs` | 38 | pieces, lost, where, ROOT, read, targets, bodyOf, build | 134, 167, 168, 169, 170, 171, 172, 173 | open |
| 137 | `tools/clock-jobs.mjs` | 3 | HOUR, JOBS | 138 | open |
| 138 | `tools/clock.mjs` | 23 | late, main | 137, 168 | open |
| 139 | `tools/engine-job.mjs` | 79 | compact, picksOf, learning, linesTell, main, DAY, KEEP, VALID and 4 more | 95, 117, 123, 143, 147, 154, 155, 156, 161, 163 | open |
| 140 | `tools/engine-lock.client.js` | 173 | load, tok, save, clearTok, until, newer, open, css and 24 more | 1, 3, 11, 19, 20, 25, 56, 74, 99, 108 | open |
| 141 | `tools/espn-leagues.mjs` 🔒 | 216 | LEAGUES, badLeague, badTeamName | 144, 147, 154 | open |
| 142 | `tools/every-ten.mjs` | 19 | loop, EVERY_S, nextAt, run | 168 | open |
| 143 | `tools/free-sources.mjs` | 38 | parseMet, fetchFree, SOURCES, adapter, parseFootballData, parseOddsApi | 139 | open |
| 144 | `tools/games-core.mjs` | 48 | dedupRows, packGames, addDay, missing, readDay, BASE, dayOf, whole | 141, 154 | open |
| 145 | `tools/graduation-core.mjs` | 81 | ledger, effective, figures, gates, block, market, G, PLAYED and 7 more | 165 | open |
| 146 | `tools/learn-core.mjs` | 37 | loss, learn, LL, compare | 95, 135, 154 | open |
| 147 | `tools/lines-core.mjs` 🔒 | 178 | sportyMarkets, packSporty, packBangbet, american, packEspn, packScores, flipMk, newStore and 25 more | 110, 123, 139, 141, 148, 151, 153, 154, 157, 159 | open |
| 148 | `tools/lines-job.mjs` | 66 | troubles, gaps, readScores, coming, main, HOUR, scoreDays, ago and 1 more | 109, 117, 121, 123, 130, 147, 155, 167, 168 | open |
| 149 | `tools/lock-inputs.mjs` 🔒 | 30 | read, lockedFiles, unread, check, root, sha, skip |  | open |
| 150 | `tools/locked-notes.mjs` | 63 | check, markdown, ROOT, at, load, bare, bareOf | 162 | open |
| 151 | `tools/look.mjs` | 57 | get, sporty, soon, radar, past, season, rest, UA | 147, 170 | open |
| 152 | `tools/market.mjs` | 33 | british, parse, attach, closeReport, closeText, readFiles, DIVS, season and 1 more | 135, 157, 164, 166 | open |
| 153 | `tools/ninety.mjs` 🔒 | 14 | ninety, whole | 123, 147 | open |
| 154 | `tools/past-job.mjs` | 67 | packTeams, vote, idsOf, mergeForm, formByName, ownTest, main, DAY | 95, 123, 135, 139, 141, 144, 146, 147, 155, 156 | open |
| 155 | `tools/r2-store.mjs` | 26 | openStore | 139, 148, 154, 157 | open |
| 156 | `tools/ratings-core.mjs` | 43 | fit, expect, forms, meetings, venueForms, HALF, r3, pack and 3 more | 96, 139, 154, 159 | open |
| 157 | `tools/report.mjs` | 8 | store, M | 111, 123, 147, 152, 155, 166, 172 | open |
| 158 | `tools/season-core.mjs` | 23 | packSeason, readSeasons, seasonRows, DAY, SEASONS, badSeason, seasonNames | 154 | open |
| 159 | `tools/slate-core-01.mjs` | 107 | snapshot, lands, landOf, fixtures, slate, shownOf, record, closing and 11 more | 95, 101, 147, 156, 160, 161, 163, 164 | open |
| 160 | `tools/slate-core-02.mjs` | 7 | beat, marketOf, outcome | 95, 159, 161 | open |
| 161 | `tools/slate-core.mjs` | 4 |  | 139, 159, 160 | open |
| 162 | `tools/split-text.mjs` | 26 | readSplit, ROOT | 150 | open |
| 163 | `tools/supply-core.mjs` | 65 | altFromBooks, contextOf, calibrationRows, calibrationSettings, MIN, ll, pruneEvidence, supplyState | 95, 139, 154, 159 | open |
| 164 | `tools/team-names.mjs` | 60 | near, nameScore, candidates, findSame, set, CLUB, OTHER, JUNIOR and 13 more | 147, 152, 154, 159 | open |
| 165 | `tools/trust-core.mjs` | 33 | numbers, fitZ, judge, mean, clearly | 139, 145 | open |
| 166 | `tools/value-core.mjs` | 85 | moments, report, text, looks, beside, FAIR, margin, ownLooks and 3 more | 95, 147, 152, 157 | open |

## 24. Timers on GitHub

| No. | File | Lines | What stands in it | Works with | Audit |
|---|---|---|---|---|---|
| 167 | `.github/workflows/check.yml` | 35 |  | 136, 139, 148 | open |
| 168 | `.github/workflows/clock.yml` | 91 |  | 136, 138, 139, 142, 148 | open |
| 169 | `.github/workflows/deploy-fb-worker.yml` | 154 |  | 136 | open |
| 170 | `.github/workflows/look.yml` | 39 |  | 136, 151 | open |
| 171 | `.github/workflows/past.yml` | 34 |  | 136, 154 | open |
| 172 | `.github/workflows/report.yml` | 32 |  | 136, 157 | open |
| 173 | `.github/workflows/tests.yml` | 228 |  | 136 | open |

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
