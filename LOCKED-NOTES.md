# The owner's choices

This engine starts as new: everything in it may be checked, and a fault may be reported at every place.

**Only the points below are no faults. The owner chose or decided each of them, and only the owner can change one.** Do not report them and do not change them. The code round them is no exception: it may hold faults like any other. A test holds each of them (tests/locked-notes.test.mjs).

**#1 SportyBet: every page in turn**  
Before: All eight pages were read in turn, one every half hour. A game's price was up to eight hours old, and nearly no price of ESPN stood beside it.  
Now: Every page is read in turn, still one request every half hour, soonest games first, a page never read before all (owner order 29 Dec 2026: all matches complete; this opens the old first-two-pages rule). Football only: the other engines read other lists.  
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
Now: Every SportyBet page is read in turn at the same one-request-every-thirty-minutes pace, soonest games first, a page never read before all. Sportradar days run -3 to +15, the whole slate window. Football only: only football lists hundreds of matches over many pages.  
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
Before: The last ten games, and the last five at home and away, could be of any season.  
Now: Owner's order of 29 December 2026: "Anything older than last season should be counted out but if it's still within the range of this current season and last then it's acceptable". One shared rule in all engines: a game of the last twelve months always counts, one older than two years never, and between them the breaks between seasons are counted (tennis: calendar years). The meetings of the two teams have their own rule, and the team ratings weigh old games down by themselves.  
Where: `tools/ratings-core.mjs`  
Behaviour test: `tests/order2.test.mjs`

**#18 Owner's order of 29 December 2026: a server without a PIN locks itself**  
Before: When the PIN was taken off the server, every question about data was answered to anybody.  
Now: Without a PIN nothing is answered but the lock's own two questions and the sign of life. No PIN and no made-up unlock opens it. All six engines the same. The tests of other parts run a server without a PIN; they set a mark inside their own process, which no setting, address or request can do, and which never opens a server that has a PIN.  
Where: `worker/engine-lock.js`  
Behaviour test: `tests/no-pin-shut.test.mjs`

**#19 Owner's order of 29 December 2026: the app opens only when the server has said that the unlock counts**  
Before: A phone that held any saved unlock, also a made-up one, opened the app at once, also without the server. Somebody with the open phone in the hand could see what is saved on it. On a server without a PIN the page opened by itself.  
Now: At each start the app is covered by the ball, the name and "Checking your unlock…" until the server has said yes, usually well under a second. By the owner's words of 30 December 2026 no PIN keys are shown meanwhile: they come only when a PIN is needed. While the server can not be reached the app stays shut, the unlock is kept, and it is asked again by itself (after 3, 6, 12, 24, then every 30 seconds, and as soon as the phone is online). An unlock from another tab is asked for too. A server without a PIN opens nothing. The owner knows and accepts that the app does not open while the server is down. All six engines the same.  
Where: `tools/engine-lock.client.js`  
Behaviour test: `tests/lock-check-page.test.mjs`

**#20 Design 1: five tabs at the bottom**  
Before: The pages were reached with small buttons in the header, one inside the other.  
Now: Home, Parlay, Picks, Results and More stand at the bottom of every page. The refresh button stands in the header, nothing floats over the page. The cross of a page is not seen any more, a keyboard and a screen reader still find it. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#21 Home is the engine's own first page**  
Before: The first page showed the games of the day as cards.  
Now: Owner's order of 30 December 2026: the old Home is back: League Tier, the lines, both teams, H2H, and the buttons under them. The tabs at the bottom stay. The header, as on all pages, is a straight red band without round corners, up to the top of the glass (owner's words of 30 December 2026: "Header still round"), with the ball with the arrow, the warning sign exactly in the middle, the debug button and the refresh button. The same text in all six engines (shared/look.js and shared/look.css).  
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
Now: Owner's order of 30 December 2026: the debug page opens with its microscope in the header of Home, Military Raid with its light in the header of Tracked Picks. More holds the six engines, the engine report, the learning page, backup, the notifications, the dark look and Lock now. The same text in all six engines (shared/look.js and shared/look.css).  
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
Now: After an unlock on basketball's address the five others are unlocked too, each by its own server. A server that says no is asked once, and that sport asks for its PIN itself. Lock now locks all six. The PIN is not kept, only the unlock that each server gave. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`

**#30 Two quick taps on the refresh button lock the app**  
Before: The word PREDICTIONS in the header was the lock button.  
Now: Owner's order of 30 December 2026: the refresh button stays at its place in the header of every page. One tap refreshes, two quick taps lock the app at once. So a refresh waits a third of a second for the second tap. The word PREDICTIONS is not shown any more; its button still stands in the page and does the locking. More has a row "Lock now" too. The same text in all six engines (shared/look.js and shared/look.css).  
Where: `index.html`  
Behaviour test: `tests/look-page.test.mjs`
