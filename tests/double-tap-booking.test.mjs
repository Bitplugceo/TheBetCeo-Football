/* LOCKED #52 (owner, 2 Jan 2027): single tap on Book on SportyBet books SportyBet
   only and shows only SportyBet's own code; double-tapping the same button (350ms
   window) books Bangbet only instead. No duplicate codes. Football only. */
import fs from "fs";
let pass = 0, fail = 0; const ok = (c, m, d) => { if (c) pass++; else { fail++; console.log("FAIL " + m + (d !== undefined ? " | " + JSON.stringify(d).slice(0, 300) : "")); } };
const read = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const slip = read("parts/14-auto-parlay/06-slip.js"), book = read("parts/14-auto-parlay/08-book-slip.js"),
  bk = read("parts/14-auto-parlay/08-book-slip-02.js"), modal = read("parts/14-auto-parlay/01-page-ap-modal.html"),
  order = read("parts/ORDER-index.html"), page = read("index.html");
ok(/bookTapTimer/.test(slip) && /\}, 350\);/.test(slip), "double-tap window is 350ms on the same button");
ok(slip.includes('bookSlip(snapshot, bk, $("apBookOut"), key, "bangbet")'), "second tap inside the window books Bangbet only");
ok(slip.includes('key, "sportybet")'), "a single tap books SportyBet only after the window");
ok(/async function bookSlip\(sel, btn, out, expectedKey, mode\)/.test(book) && /bangbetOnly = mode === "bangbet"/.test(book), "bookSlip takes a mode param");
ok(book.indexOf("if (bangbetOnly)") > -1 && book.indexOf("if (bangbetOnly)") < book.indexOf("await bookSafe("), "Bangbet branch returns before any SportyBet booking");
ok(/BangBook\.make\(legs, \{ sport: 1,/.test(book), "bangCode uses football sr:sport:1");
ok(read("worker/books-sport.js").includes("SPORT = 1"), "football sport id verified in the repo (SPORT = 1)");
ok(order.includes("@@ shared/slip-bangbet.js") && page.includes("BangBook"), "shared/slip-bangbet.js is joined into the page");
ok(/exact main line only, no alternate-line chase/.test(read("shared/slip-bangbet.js")), "Bangbet booking keeps main line only (LOCKED #49)");
ok(/BK\.codes = BK\.codes\.filter\(function \(c\) \{ return c\.code !== String\(code\); \}\)/.test(bk), "bkAdd dedupes: a code shows once, never twice");
ok(modal.includes("double-tap the same button to book on Bangbet instead"), "settings text tells Diana about the double tap");
for (const f of ["parts/14-auto-parlay/09-split-codes.js", "parts/14-auto-parlay/09-split-codes-02.js", "parts/14-auto-parlay/10-random-codes.js"])
  ok(!read(f).includes("bangCode"), "no automatic Bangbet backup in " + f);
console.log((fail ? "FAIL" : "PASS") + " double-tap booking: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
