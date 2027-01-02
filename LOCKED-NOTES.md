# The owner's choices

This engine starts as new: everything in it may be checked, and a fault may be reported at every place.

**Only the points below are no faults. The owner chose or decided each of them, and only the owner can change one.** Do not report them and do not change them. The code round them is no exception: it may hold faults like any other. A test holds each of them (tests/locked-notes.test.mjs).

**#1 SportyBet: every page in turn**  
Before: All eight pages were read in turn, one every half hour. A game's price was up to eight hours old, and nearly no price of ESPN stood beside it.  
Now: Every page is read in turn, one request every ten minutes (owner's order of 30 December 2026; every half hour before), soonest games first, a page never read before all (owner order 29 Dec 2026: all matches complete; this opens the old first-two-pages rule). Football only: the other engines read other lists. Since 30 December 2026, by the owner's order, every second request is aimed at the games that start within the next hours once every page is known (worker/aim.js); it takes the place of a page, no request is added, and every page is still read in turn.  
Where: `worker/sporty.js`  
Behaviour test: `tests/recorder.test.mjs`

**#2 The PIN has six digits, the sixth opens by itself**  
Before: Four dots stood on the PIN screen, and after four digits and a short pause the page sent four of the six: "Wrong PIN", and the owner was locked out.  
Now: Owner's order of 30 December 2026: six dots, and the sixth digit sends the PIN by itself, every time and on every phone. Fewer digits are never sent by themselves, however slowly somebody types. After two wrong ones in a row six to eight digits are sent when typing pauses, so that a longer PIN opens too. The button and Enter still work. The phone keeps nothing about the PIN, not its length either.  
Where: `tools/engine-lock.client.js`  
Behaviour test: `tests/pin-own-page.test.mjs`

**#3 Every game is listed and predicted**  
Before: A game without a price or with teams the engine did not know was left out. The owner: every pick should predict too. Only football: the others need their own sport's stats.  
Now: Every coming game with two names is listed. With no price the strength of the teams is used, then the average of the league, and the page says when little is known. A guess is never a pick.  
Where: `tools/slate-core.mjs`  
Behaviour test: `tests/engine.test.mjs`

**#4 Today, Tomorrow, All, and only leagues with games on that day**  
Before: The day was chosen in another way than in basketball, and all leagues stood in the list. Only football, by the owner's own words of 26 December 2026: three day filters, a list with counts behind All, and only leagues with a game on the chosen day.  
Now: Three filters. All opens a list with All, Today, Tomorrow, the five days after, and Weekend, each with its number of games. The league list holds only leagues with a game on the chosen day.  
Where: `index.html`  
Behaviour test: `tests/page.test.mjs`

**#5 Home-screen name is TheBetCeo ⚽**  
Before: Add to Home Screen showed Football. The owner ordered the name TheBetCeo with the sport's sign for the other five engines on 26 December 2026.  
Now: The manifest, the apple title and the page title are all TheBetCeo ⚽. An icon already on the home screen keeps its old name until it is removed and added again.  
Where: `index.html`  
Behaviour test: `tests/page.test.mjs`

**#6 The app refreshes itself on open**  
Before: Opening the home-screen app could show the saved old copy until the owner refreshed by hand.  
Now: On open, and on coming back after a minute away, the app asks for the newest copy and reloads once only if a new version arrived, never while typing. The unlock and settings stay. Changed in all six engines and the VCF page.  
Where: `index.html`  
Behaviour test: `tests/refresh-on-open.test.mjs`

**#7 The PIN screen fills the whole phone and never zooms**  
Before: A small card, later a page with a white strip under it on an iPhone.  
Now: Owner's order of 30 December 2026: the PIN screen reaches from the top of the glass to its bottom edge, also when an iPhone gives the app a page that is a status bar too short. A tap never zooms. The page of the app is always a little longer than the glass, because an iPhone cuts only a shorter one: so the tabs stand on the bottom edge too.  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#8 The PIN is taken on the Cloudflare address of the engine**  
Before: The check of note 147 knew only the GitHub address and the Worker's own copy. The owner opens the engines from their Cloudflare Pages address, so the right PIN was refused on the owner's own phone as soon as the last 12-hour unlock ended, in all six engines.  
Now: The Cloudflare Pages address of each engine (and its previews) and the GitHub address are the engine's own page. Another website is still refused, also one whose name only looks like ours. The message names the address of the page, so a screenshot tells what is wrong.  
Where: `worker/engine-lock.js`  
Behaviour test: `tests/list-fixes.test.mjs`

**#9 Small buttons, a bigger area for the finger**  
Before: Some buttons in Auto Parlay were small for a finger.  
Now: The look is the same. A bigger area around each button reacts, as far as the next button allows. The lock icon stays as ordered. The owner's choice of 27 December 2026, the same in all six engines.  
Where: `index.html`  
Behaviour test: `tests/touch-area-page.test.mjs`

**#10 A tap on the league that is already chosen loads its games once more**  
Before: A tap on the chosen league did nothing, so a list that had not loaded could not be asked for again. In basketball a load could also be dropped without a word when the page was wiped right after the tap.  
Now: Owner's order of 27 December 2026: "Yes, fix them all, then relock and push to main". Every tap on a league loads its games. In basketball the load is kept as long as that league is still chosen.  
Where: `index.html`  
Behaviour test: `tests/page.test.mjs`

**#11 A missing value shows the word "NaN"**  
Before: Beside NO PLAY stood the word "NaN", so a dash was put there instead.  
Now: Owner's order: the word "NaN" is the missing-value word everywhere in football. A cell without a value shows NaN; an older record that holds a dash is shown with NaN too. This is a design choice, not a fault: an audit must not report NaN as an issue and no model may change it. See #13.  
Where: `shared/table-view.js`  
Behaviour test: `tests/page.test.mjs`

**#12 No "Games used" list in football**  
Before: The list "Games used" stood under the boxes in football, as in the other engines.  
Now: Owner's order, football only: the list is gone from the football page and is not packed into it. shared/games-used.js stays for the other five engines, which keep the list. This exception fits football alone because the owner ordered it for football alone.  
Where: `index.html`  
Behaviour test: `tests/nanback.test.mjs`

**#13 NaN everywhere a value is missing (design choice)**  
Before: A missing value showed a dash, in some places an en dash or a hyphen.  
Now: Owner's order: every missing-value placeholder in the football display is the word "NaN" (output, All Predictions, tracked picks, why box grade and Required, learning, health, Edge Lab, results). Checks that read a placeholder still accept the old dash and NaN. This is a design choice: an audit must not report NaN as an issue, and no model may touch it. Only the owner can open it.  
Where: `shared/table-view.js`  
Behaviour test: `tests/nanback.test.mjs`

**#14 All SportyBet pages and the fifteenth day: every match is read**  
Before: Only SportyBet pages 1 and 2 of about seven were read (locked #1), so most listed matches never got a SportyBet price; and Sportradar fixtures stopped at day +14 while the slate promises 15 days, so day +15 games could be missing. Owner order 29 Dec 2026: check all matches today, tomorrow and all, make it complete.  
Now: Every SportyBet page is read in turn at one request every ten minutes, soonest games first, a page never read before all. By the owner's "Yes" of 30 December 2026 to reading SportyBet more often: the pace of the other engines, and after a refusal a wait of 10, 20 and at most 30 minutes, not up to four hours. Sportradar days run -3 to +15, the whole slate window. Football only: only football lists hundreds of matches over many pages. Since 30 December 2026, by the owner's order, every second request is aimed at the games that start within the next hours once every page is known (worker/aim.js); it takes the place of a page, no request is added, and every page is still read in turn.  
Where: `worker/sporty.js`  
Behaviour test: `tests/recorder.test.mjs`

**#15 Design choice of the owner: no list "Games used" on the page**  
Before: The list of the games behind the numbers stood under the boxes.  
Now: It is not shown in any engine. The engine still knows the games: the rest days, the count beside a box and the test "has a team played since" work as before.  
Where: `index.html`  
Behaviour test: `tests/order2.test.mjs`

**#16 Design choice of the owner: no line about the siren under "Tracked Picks"**  
Before: A small line said what one, two and three taps on the siren do.  
Now: The line is gone. The siren works as before: one tap the raid, two taps the logs, three taps the report.  
Where: `index.html`  
Behaviour test: `tests/order2.test.mjs`

**#17 The recent form counts games of this season and the last one, nothing older**  
Before: The recent form and the venue form could be of any season.  
Now: Owner's order of 29 December 2026: "Anything older than last season should be counted out but if it's still within the range of this current season and last then it's acceptable". One shared rule in all engines: a game of the last twelve months always counts, one older than two years never, and between them the breaks between seasons are counted (tennis: calendar years). The meetings of the two teams have their own rule, and the team ratings weigh old games down by themselves.  
Where: `tools/ratings-core.mjs`  
Behaviour test: `tests/order2.test.mjs`

**#18 Owner's order of 29 December 2026: a server without a PIN locks itself**  
Before: When the PIN was taken off the server, every question about data was answered to anybody.  
Now: Without a PIN nothing is answered but the lock's own two questions and the sign of life. No PIN and no made-up unlock opens it. All six engines the same. The tests of other parts run a server without a PIN; they set a mark inside their own process, which no setting, address or request can do, and which never opens a server that has a PIN.  
Where: `worker/engine-lock.js`  
Behaviour test: `tests/no-pin-shut.test.mjs`

**#19 One unlock counts for its 12 hours and the lock is never seen meanwhile**  
Before: Since 29 December 2026 the app was covered at each start until the server had confirmed the unlock. The PIN screen or its cover flashed each time the sport was changed or the app was opened again.  
Now: Owner's order of 30 December 2026: while this phone holds an unlock that has not ended, the app opens at once and no lock and no cover is seen, at a new start and when the sport is changed. The server is asked meanwhile: when it says that the unlock does not count, the PIN screen comes. A server that can not be reached closes nothing and is asked again by itself. An unlock from another tab opens a standing PIN screen only after the server has said yes. A server without a PIN opens nothing. This replaces the owner's order of 29 December 2026. All six engines the same.  
Where: `tools/engine-lock.client.js`  
Behaviour test: `tests/lock-check-page.test.mjs`

**#20 Design 1: five tabs at the bottom of Home, a slide goes back**  
Before: The tabs stood on every page and jumped or were cut on the phone. Their order was Home, Parlay, Picks, Results, More.  
Now: Owner's order of 30 December 2026: Home, Picks, Results, Parlay and More, in this order, stand at the bottom of Home and of no other page. On every other page a slide goes one step back, to the right as well as to the left (owner's order of 30 December 2026: both sides), also from a page opened inside another. The refresh button stands in the header, nothing floats over the page. The cross of a page is not seen, a keyboard and a screen reader still find it. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#21 Home is the engine's own first page**  
Before: The first page showed the games of the day as cards.  
Now: Owner's order of 30 December 2026: the old Home is back: League Tier, the lines, both teams, H2H, and the buttons under them. The tabs at the bottom stay. The header, as on all pages, is a straight red band without round corners, up to the top of the glass (owner's words of 30 December 2026: "Header still round"), with the warning sign exactly in the middle, then the ball of the sport with its arrow immediately before the debug button, and the refresh button last. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#22 Tracked Picks is the engine's own table**  
Before: Each match was a card.  
Now: Owner's order of 30 December 2026: the old table is back. The header is the new one, with the round Military Raid button beside the refresh button. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#23 Design 4: Results as cards**  
Before: A table with the number of the row before each match.  
Now: The same rows as cards, with the league's flag and how much was won today. The counting is the engine's own, nothing was changed in it. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#24 Auto Parlay is the engine's own page**  
Before: Its buttons stood in another order and the picks were cards.  
Now: Owner's order of 30 December 2026: the old Auto Parlay is back, with all its buttons at their old places, under the new header. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#25 The debug button and Military Raid stand in the headers, More holds the rest**  
Before: More held Military Raid, the debug page and copy too.  
Now: Owner's order of 30 December 2026: the debug page opens with its microscope in the header of Home, right after the ball of the sport, Military Raid with its light in the header of Tracked Picks; the message of Military Raid stands exactly in the middle of the page. More holds the engine report, the learning page, backup, the notifications and the dark look. It has no Lock now and no list of the engines: two quick taps on the refresh button lock, and the ball changes the sport. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#26 Design 7: the dark look has a switch**  
Before: Only the phone decided whether the page was dark.  
Now: A switch under More. Without a choice the phone decides, as before. The choice is kept on the phone. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#27 Design 8: the keys of the PIN are as big as those of the phone**  
Before: A small box and the keyboard of the phone, later keys that were too small.  
Now: Owner's order of 30 December 2026: nine round keys as big as on the iPhone's own screen, a dot for each of the six digits, and the words of the lock above them. The key with the tick is the Unlock button, and the PIN is written nowhere. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#28 Design 9: the ball in the header leads to all six sports**  
Before: Each engine had only its own address.  
Now: A tap on the ball shows the six balls, a tap on one changes the whole page to that sport. On basketball's address the five others stand in folders of it, so the app stays open; the app starts with basketball. Opened at its own address, an engine leads to the others at theirs. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#29 One PIN opens all six on the shared address**  
Before: Each sport would have asked for the PIN again.  
Now: After an unlock on basketball's address the five others are unlocked too, each by its own server. A server that says no is asked once, and that sport asks for its PIN itself. Two quick taps on the refresh button lock all six. The PIN is not kept, only the unlock that each server gave. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#30 Two quick taps on the refresh button lock the app**  
Before: The word PREDICTIONS in the header was the lock button.  
Now: Owner's order of 30 December 2026: the refresh button stays at its place in the header of every page. One tap refreshes, two quick taps lock the app at once. So a refresh waits a third of a second for the second tap. The word PREDICTIONS is not shown any more; its button still stands in the page and does the locking. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#31 A tap on a league shows its matches at once**  
Before: The matches often stood there only after a second or third tap. The league of the last visit came back after a reload.  
Now: Owner's order of 30 December 2026: a tap on a league opens the list of its matches by itself, and the list fills by itself while the matches are still being read. After a reload or a refresh no league is chosen and the day is Today. The same text in all six engines (shared/match-list.js).  
Where: `index.html`  
Behaviour test: `tests/first-tap-page.test.mjs`

**#32 A chosen match that is predicted already shows its table at once**  
Before: The table came only after Run. A box told that saved stats were used and offered to read them again.  
Now: Owner's order of 30 December 2026: choosing a match that is predicted already fills its boxes and shows its output table by itself, as if Run was pressed. It is only shown: no pick is saved and the learner sees nothing before Run. Run reads only the lines of now, at most once a minute, and predicts again. There is no card of the ready prediction, no text about saved stats and no button Refresh stats. All six engines the same.  
Where: `index.html`  
Behaviour test: `tests/page.test.mjs`

**#33 A count is shown only when it is right**  
Before: The numbers of the picks showed what the phone remembered and changed a moment later.  
Now: Owner's order of 30 December 2026: the counts on Tracked Picks and Results wait until they are certain; a number that will change is never shown first. The same text in all six engines (shared/table-view.js).  
Where: `index.html`  
Behaviour test: `tests/first-count-page.test.mjs`

**#34 Football looks and works like the other five engines**  
Before: Football had its own Auto Parlay page, a Win% column and SHADOW tags in Tracked Picks and no Market Lines on Home.  
Now: Owner's order of 30 December 2026: "Everything else should be 100% exactly like basketball", "Apart from how it's fetching it's inputs and games". Auto Parlay is the page of the other five: the same buttons, words, table, codes, split and random picks. Tracked Picks has the column Line, Home has Market Lines. What stays football's own: where the games and prices come from, the days and the league list (#4). By the owner's order of the same day ("football auto parley is still not working 100% as basketball", "let football output table match basketball too") the output table has basketball's words, and every pick the table shows can be booked on SportyBet, also while its market is still being tested.  
Where: `index.html`  
Behaviour test: `tests/page.test.mjs`

**#35 Every predicted game is looked at again every ten minutes**  
Before: Lines of games that were predicted already were looked at once an hour.  
Now: Owner's order of 30 December 2026: "Every already predicted games should fetch new lines for all the matches already predicted every 30mins. Or even 5 or 10mins". The background job looks every ten minutes and predicts every coming game with the newest prices. The phone takes the new pick over by itself.  
Where: `.github/workflows/clock.yml`  
Behaviour test: `tests/every-ten.test.mjs`

**#36 Two bookmakers alone, and the price read last counts**  
Before: Cloudbet stood beside SportyBet. Its closed lines had no price, and SportyBet's stored price could be 30 minutes old or more while another bookmaker had one of now.  
Now: Owner's orders of 30 December 2026: "Then Let's use those 3 alone" (Bangbet, SportyBet and Superbet; "delete the rest permanently") and "We should confirm all the lines together. Maybe sportybet own is 30 minutes old and the other two can use latest. That's what we will use". Football only: Superbet sends 3.5 megabytes for one football game, more than the server may read, so here it is Bangbet and SportyBet. For each box the price comes from the bookmaker that was read last and shows it; the other one confirms it and fills a box the newest does not show, with its own name and its own time. Nothing four hours older than the newest read counts, a box nobody shows stays NaN. A game that is opened, run or booked is asked for at Bangbet at that moment (at most once a minute); SportyBet is never asked more often for it. The fair price comes from ESPN's list (DraftKings), which is no bookmaker that is played, and from Bangbet where ESPN has none; a price is never held against the fair price of its own bookmaker. This takes the place of the older choice to ask Cloudbet more often.  
Where: `shared/fb-formula.js`  
Behaviour test: `tests/newest.test.mjs`

**#37 Tracked Picks holds the picks of Auto Parlay**  
Before: Auto Parlay showed every pick with a price and a chance of 55%, Tracked Picks only the few whose price was new and good enough, and a pick stayed there after the engine had dropped it. On 30 December 2026 nineteen games stood in Auto Parlay and none of them in Tracked Picks.  
Now: The owner's "Yes" of 30 December 2026: every pick on Auto Parlay also goes into Tracked Picks and is settled, a dropped pick leaves both pages, as in the other five engines. Another pick of the same market takes the place of the old one; what was shown at the last look before the start is settled. The learner and the opening of a market still count the picks of the price rule alone. Picks settled before this stay as they were. Football only: the other five engines work like this already.  
Where: `tools/slate-core.mjs`  
Behaviour test: `tests/shown-picks.test.mjs`

**#38 One more bookmaker is read for prices (owner, 30 Dec 2026)**  
Before: A price could only come from SportyBet or Cloudbet. A line that Cloudbet had closed, or a game whose copy of SportyBet was old, had no price anywhere else.  
Now: Owner's order of 30 December 2026, after the same was approved for basketball: "Yes. And that's how we will do it for the rest of the engines too". Bangbet is read by the timer after all its other work: soonest games first, a few in each run, with a daily cap and long pauses after a refusal. The prices are kept with the bookmaker's name and their age and are never handed out after 90 minutes. Since the same day they are the lines of the engine beside SportyBet's (#36). Superbet sends 3.5 megabytes for one football game, more than the server may read, so it is not asked here. When a shown pick has no price of SportyBet, or only an old one, the kept price at exactly the same market, line and side is noted beside it (shadowPrice), or the reason why there is none.  
Where: `worker/books-01.js`  
Behaviour test: `tests/books.test.mjs`

**#39 The slip of Auto Parlay is mixed over leagues and markets, and holds only what is worth its price (owner, 30 and 31 Dec 2026)**  
Before: The slip took the games with the highest chance, whatever league or market they came from. EV was a setting with five choices that began at Off.  
Now: Owner's order of 30 December 2026: "I wand it to show the Ev settings too" and "If the engine has looked at everything together, it should now give me games that best match and can be in the same 8 game booking game ... So it might take one game from Germany and put another from Spain". The slip takes the strongest picks of all chosen leagues together; each time a league or a market stands on it already, another pick of it counts one point of chance less, and of one game the market that fits the others is taken. Owner's order of 31 December 2026: "For the Ev just make one settings permanent" and "Auto Parlay up to 8 legs only as many as pass EV gate never fill count". The choice is gone; one rule is always on: a pick goes on the slip only when a price is known and its EV (chance times price, less 1) is above 0, best value first. Owner's later order of the same day: "Dont let it cap at 8, let it be unlimited": the slip holds every pick that is worth its price, unless she sets a number herself; it is never filled up with others. One code of SportyBet holds at most 50 games; Split makes several codes. The higher levels of 3, 5 and 10 percent are only measured, not used. No price is guessed and none is shown. Kickoff keeps the order of the starts. The same text in all six engines (shared/slip-mix.js).  
Where: `index.html`  
Behaviour test: `tests/slip-mix.test.mjs`

**#40 The games of a day come from the bookmakers' own fixture list (owner, 30 Dec 2026)**  
Before: Games that only ESPN or the results feed knew stood in the list too, and a game a bookmaker had taken off its list stayed until its start.  
Now: Owner's order of 30 December 2026: "for football let's make sure the game it's loading is 100% from the fixture list for that day selected ... It should use either sportybet fixture or bangbet own". A game is in the list, predicted and shown only when SportyBet or Bangbet has it on its own list for that day. When a bookmaker's list was read on for a day without the game, it is off that list. ESPN gives results and a fair price, never a game. Football only: the lists of the other five engines are SportyBet's already.  
Where: `tools/slate-core.mjs`  
Behaviour test: `tests/fixture-list.test.mjs`

**#41 A market is played only after real profit (owner, 31 Dec 2026)**  
Before: A market opened by itself after 300 settled picks that beat the last fair price and did not clearly lose money. A market that really loses 5 percent passed that money test about two times in three.  
Now: Owner's order of 31 December 2026: "promotion stricter real-profit rule adopted". A market is looked at after every 50 settled picks that count: picks of the price rule that were shown, with five known form games of both teams; a refund and a pick without its stamps do not count. It needs 500 of them with at least 20 paper units and 4 percent, in both halves, at 2 percent worse prices, without the five best wins, the best league and the best month, not carried by one league or one side, and better than the last fair price by 1.5 percent. Then 100 fresh picks must do it again. After that it is on probation: played. From 1,000 picks and half a year it is open. It goes back by itself, at once when something is broken, and has to wait for fresh picks. Every look is kept as a file of its own. Football only: the other five engines have no market that opens after a count of priced picks. Not built: the second witness of the closing price for Over/Under. The rule of one probation pick a slip is not used while picks of shadow markets may stand on the slip too (note 37).  
Where: `tools/graduation-core.mjs`  
Behaviour test: `tests/graduation.test.mjs`

**#42 What the learners really did stands on top of the Learning page (owner, 31 Dec 2026)**  
Before: The page counted the live changes in one of its boxes; what the last change was had to be looked up in the logs further down.  
Now: Owner's order of 31 December 2026 ("fix / implement everything 100%", Part 13 of the owner's document): the first lines of the Learning page say whether anything learned plays now (TESTING, LIVE or OFF), how many learned changes are applied, and the last one with its day and its number of games. The count is the same as in the box below. Nothing is rounded up: 0 stays 0, a day or a number that was not recorded is said to be so, a count that could not be read is NaN. It shows only; no learner changes anything it did not change before. The same text in all six engines (shared/learner-honest.js).  
Where: `index.html`  
Behaviour test: `tests/learner-honest.test.mjs`

**#43 All six engines stripped to last 5 only (owner, 31 Dec 2026)**  
Before: Form, meetings and inputs used a wider window in places.  
Now: Every engine uses last 5 only: form, meetings, inputs, gates and presentation. Zero trace of the old window anywhere. Locked rules stay.  
Where: `shared/one-rule.js`  
Behaviour test: `tests/shared-same.test.mjs`

**#44 Staking is deleted for good (owner, 31 Dec 2026)**  
Before: The measuring tool of the value levels held empty places for a bankroll, a unit and loss limits, and a few texts spoke of staking.  
Now: Owner's ruling of 31 December 2026: "Staking: delete it permanently. I will not give staking amounts. Remove it entirely, not just switched off." No engine has a place for an amount, works one out or advises one. The least price a pick may have stays: it is a rule about the price, not about money. The word "stake limit" stays only where SportyBet itself refuses a slip for that reason.  
Where: `tests/no-staking.test.mjs`  
Behaviour test: `tests/no-staking.test.mjs`

**#45 Double Chance alone in its market (owner, 31 Dec 2026)**  
Before: The dc market held five picks: the three Double Chance picks and two more that refunded on a draw.  
Now: Owner's order of 31 December 2026: the two refund-on-draw picks are deleted permanently, everywhere: prediction, output table, Auto Parlay, tracked picks, learner, graduation, bookmaker reading, booking codes, settings, tests and docs, with zero trace. Double Chance stays as one of the five markets with exactly 1X, X2 and 12. Settled records already stored are untouched. Football only: no other engine has this market.  
Where: `shared/fb-formula.js`  
Behaviour test: `tests/double-chance-only.test.mjs`

**#46 SportyBet-first: only listed games and markets are predicted (owner, 31 Dec 2026)**  
Before: Bangbet/Superbet lines could make a pick on a market SportyBet does not offer, so the pick could not be booked where she plays.  
Now: Owner's order of 31 December 2026: she only plays games on SportyBet. The engine sees the SportyBet catalogue first (cached, minimal calls, budget and refusal backoff), predicts only listed games/markets/lines, and Bangbet/Superbet only complete lines or prices inside that list, never introduce a market. Not listed, or a stale catalogue after a rate limit, is NO PLAY with a plain reason. Football only in this note; the same order was given for every engine.  
Where: `shared/fb-formula.js`  
Behaviour test: `tests/sportybet-first.test.mjs`

**#47 Football sealed: price hidden, 90-minute freshness, intervals, kill switches (owner, 31 Dec 2026)**  
Before: Price was shown, freshness was 240 minutes, Bangbet-only games were listed, no intervals or kill switch.  
Now: Owner approved all recommendations 31 Dec 2026: price never shown; shadow bookable labelled max one probation leg; ratings history kept with last-5 form and min-4; Bangbet-only hidden and Bangbet only for SportyBet-listed ids, absence immediate; football is SportyBet+Bangbet (Superbet not read); unknown league NO PLAY; 90-minute per-box freshness and EV at SportyBet price; alternate/quarter lines push-counted; intervals with grade on lower end; kill switches; graduation gate kept; free sources only, no manual injuries; one SportyBet budget; evidence receipts and retention caps.  
Where: `shared/fb-formula.js`  
Behaviour test: `tests/batch1-correctness.test.mjs`

**#48 Odds and Superbet deleted, percentage edges, SportyBet market check, Bangbet code (owner, 1 Jan 2027)**  
Before: Chances came from a fair price, one EV door (chance x price 1.02-1.25) decided every market in every league, graduation/shadow-price/closing measured prices, Superbet code stood in the worker, and booking made a SportyBet code with a Bangbet backup.  
Now: Owner 1 Jan 2027 supersedes the price/Superbet/EV/graduation parts of earlier notes: odds/price deleted from every decision (value door, EV, price receipt, CLV/closing, display, settings); odds only identify a line transiently and fill the Bangbet booking payload. Superbet deleted entirely. Bangbet lines only; booking is a Bangbet code, max 50, which Diana converts to SportyBet. Chances from own ratings and last-five form only (min-4, winner never). Before predicting, the cached SportyBet catalogue is checked at market level with minimal calls: market not listed, or stale/absent catalogue, is NO PLAY for that market only, not the game; no Bangbet line likewise. Percentage edge thresholds, audited (before: no league/market threshold existed): OU 8% of the 2.5 line, team total 10% of 1.5, handicap 8% of projected total goals, BTTS 5 and Double Chance 15 percentage points of chance above 50; goal/chance units shown beside the %. Football only; each engine stands alone.  
Where: `shared/fb-formula.js`  
Behaviour test: `tests/diana-odds-delete.test.mjs`

**#49 Main line only, no alternate low-line chase (owner, 2 Jan 2027)**  
Before: Prediction already stood on the fixed lines, but booking chased alternates: book() accepted any line (Over 0.5/1.5/3 etc.) and a gone main line moved to Bangbet's other line of the market (slip-book lines/others/shift, slip-bangbet fallback), so a pick could end up on a low alternate line Diana never approved.  
Now: Main line only: the mid lines Over/Under 2.5, team total 1.5, Asian handicap 0.5 (MAIN_LINES) are the only lines predicted or booked. If the main line fails its percentage edge, is not listed on SportyBet (market-level, LOCKED #48), has no Bangbet line, or is gone/refused at booking, that market is NO PLAY / that leg is left out and named — never a drop to Over 0.5/1.5 or any alternate. book() returns null for alternate lines; slip-book lines/others/shift/moved return nothing and run() never retries another line; Bangbet booking takes the exact main line only, max 50, converted by Diana to SportyBet. Settlement of old saved picks on other lines is untouched. Football only; each engine stands alone.  
Where: `shared/fb-formula.js`  
Behaviour test: `tests/main-line-only.test.mjs`

**#50 Price receipt deleted entirely (owner, 2 Jan 2027)**  
Before: LOCKED #48 deleted price from decisions, but a receipt/evidence was still made by predict and stored on every record, priced/both-prices counts stood in the status and health pages, a weekly price report was read and shown, and money/against-the-last-price measures stood in the Edge Lab, the tracker battery, league pauses and stored numbers.  
Now: Owner order 2 Jan 2027: remove the price receipt entirely. predict makes no receipt; no evidence/receipt/priceReceipt/shadowPrice/closingPrice is written to storage, and an old saved one is deleted on record after the one regrade that reads its boxes. No priced, both-prices or weekly-price-report count is made, shown or stored; coming/coverage counts are listed games and result score only. No money or against-the-last-price (CLV) measure stands in the UI, in league pauses, or in stored numbers; the tracker battery is deleted. Settlement and results are untouched. Football only; each engine stands alone.  
Where: `shared/fb-formula.js`  
Behaviour test: `tests/no-price-receipt.test.mjs`

**#51 Bangbet picks booked on SportyBet directly, one code, odds display only (owner, 2 Jan 2027)**  
Before: LOCKED #48/#49: booking made a Bangbet code (max 50) which Diana converted to SportyBet herself; the server SportyBet booking lane was deleted and odds were shown nowhere.  
Now: Owner 2 Jan 2027 supersedes the booking part of #48/#49: the Bangbet picks are translated to SportyBet's own catalogue numbers (eventId of its list, marketId/specifier/outcomeId of the main line only) and booked on SportyBet directly — one SportyBet code only, max 50, no Bangbet code and no converter; no Bangbet code is made. The server checks each leg against its own newest prediction before asking SportyBet for the share code (market listed on SportyBet at market level, LOCKED #48, lined by Bangbet, percentage edge passed, main line only, LOCKED #49); a market not listed or a refused/gone main line is NO PLAY / that leg left out and named, never an alternate line. Odds are booking display only: the Bangbet odds of each leg and their total stand beside the booked code, labelled display only (SportyBet odds may differ); they decide nothing, are in no payload, and are stored nowhere. It never places a bet. Football only; each engine stands alone.  
Where: `worker/book.js`  
Behaviour test: `tests/sportybet-booking.test.mjs`

**#52 Single tap SportyBet only, double tap Bangbet (owner, 2 Jan 2027)**  
Before: LOCKED #51: booking made one SportyBet code only, max 50, and no Bangbet code was made at all.  
Now: Owner 2 Jan 2027 supersedes the no-Bangbet-code part of #51: a single tap on Book on SportyBet books SportyBet only and shows only SportyBet's own code; double-tapping the same button (350ms window) books Bangbet only instead, exact main line only (LOCKED #49), max 50. No Bangbet backup is made automatically, including Split and Random, and a booking code shows once, never duplicated. Football only; each engine stands alone.  
Where: `parts/14-auto-parlay/08-book-slip.js`  
Behaviour test: `tests/double-tap-booking.test.mjs`
