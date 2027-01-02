/* Owner 2 Jan 2027 all-engine rules, football gaps closed: slip header
   'Slip · 3 Legs · Odds 5.29' with odds before booking (display only, omitted
   if missing), booking code shown once, Forget all predictions clears codes,
   manual Release button for paused league/market on the Learning page. */
import fs from "fs";
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const read = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const slip = read("parts/14-auto-parlay/06-slip.js"), book = read("parts/14-auto-parlay/08-book-slip.js"),
  taps = read("parts/14-auto-parlay/12-taps.js"), learn = read("parts/12-learner/02-learn-parts.js"),
  readFiles = read("parts/04-data-sources/01-read-files.js"), click = read("parts/01-start/03-taps.js"),
  worker = read("worker/book.js"), page = read("index.html");
ok(slip.includes('"Slip · " + snapshot.length + " Leg"') && slip.includes('" · Odds " + slipOddsNow.toFixed(2)'), "slip header: Legs then Odds, exact case");
ok(/slipQuoteOdds\(quoteLegs\)/.test(slip) && /async function slipQuoteOdds/.test(book), "odds quoted before booking");
ok(book.includes('sportId: "sr:sport:1"'), "football Bangbet sport id in quote");
ok(/if \(!hit \|\| hit\.why \|\| !\(Number\(hit\.odds\) > 1\)\) return null;/.test(book), "missing leg odds -> no odds shown, never invented");
ok(!book.includes('"Bangbet code " + r.code'), "Bangbet code not repeated in status line (shown once in Booked codes)");
ok(/bkReset\(\)/.test(taps) && /rndReset\(\)/.test(taps) && taps.includes("Your booking codes are deleted too"), "Forget all predictions clears booking codes");
ok(learn.includes('data-release="league:') && learn.includes('data-release="market:') && learn.includes(">Release</button>"), "Release buttons on paused league and shadow market");
ok(/FB_MANUAL_RELEASE_V1/.test(readFiles) && /applyManualRelease/.test(readFiles) && /Number\(r\.leagues\[li\]\) > \(Number\(L\.since\) \|\| 0\)/.test(readFiles), "release persists; a later pause pauses again");
ok(/data-release/.test(click) && /releaseScope\(rp\[0\]/.test(click), "Release click handled");
ok(/released/.test(worker) && /league_paused/.test(worker), "booking honours manual league release, other checks stand");
ok(page.includes("Slip · ") && page.includes("data-release"), "built page carries header + Release");
console.log((fail ? "FAIL" : "PASS") + " diana all-engine gaps: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
