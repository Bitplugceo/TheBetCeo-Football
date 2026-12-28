/* LOCKED NOTE #277 (LOCKED #277): fixed for good, see LOCKED-NOTES.md. */
/* Builder B football UI parity: draw + correct score only, no odds shown, no Auto Parlay.
   Source assertions for wiring + unit extraction of the pure helpers in app/app.js.
   Run: node tests/ui-parity-b.test.mjs */
import fs from "node:fs";
const src = fs.readFileSync(new URL("../app/app.js", import.meta.url), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL:", m); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ": " + JSON.stringify(a));
const has = (re, m) => ok(re.test(src), m);

/* extract a top-level (inside the IIFE) function declaration by name, brace-matched */
function extract(name) {
  const i = src.indexOf("function " + name + "(");
  if (i < 0) return null;
  let depth = 0, started = false;
  for (let j = i; j < src.length; j++) {
    if (src[j] === "{") { depth++; started = true; }
    else if (src[j] === "}") { depth--; if (started && depth === 0) return src.slice(i, j + 1); }
  }
  return null;
}
const load = (name, deps = "") => { const t = extract(name); return t ? new Function(deps + "\n" + t + "\nreturn " + name + ";")() : null; };

/* 1 header warning: count, title, aria, and opening the debugger does not clear it */
has(/faultCount/, "header fault count is kept");
has(/\.textContent = "⚠️ " \+ faultCount/, "header shows the warning count");
has(/setAttribute\("aria-label",[^)]*faultCount/, "header aria-label carries the count");
has(/\.title\s*=\s*[^;]*faultLast/, "header title carries the last fault");
ok(!/\["headerErrorBtn", "afdbBtn"\][\s\S]{0,200}classList\.remove\("active"\)/.test(src), "opening the debugger does not clear the header warning (persistent)");

/* 2 shadow grade on the result card, like AP/tracker (not play-only) */
ok(!/td\(d\.play && on \? d\.grade/.test(src), "card grade is not play-only");
has(/td\(on \? d\.grade : "NaN"/, "card shows the grade for a shadow pick too, NaN when none (LOCKED #279)");

/* 3 results edge from stored price/chance, All-mode score dedup */
const edgeOf = load("edgeOf");
ok(!!edgeOf, "edgeOf helper exists");
if (edgeOf) {
  ok(Math.abs(edgeOf({ x: 3.7, p: 0.3 }) - 0.11) < 1e-9, "edge = price*chance-1 from stored x/p: " + edgeOf({ x: 3.7, p: 0.3 }));
  eq([edgeOf({ p: 0.3 }), edgeOf({ x: 3.7 }), edgeOf({ x: 1, p: 0.3 }), edgeOf({ x: 3.7, p: 0 }), edgeOf({ x: "3.7", p: "0.3" }), edgeOf(null), edgeOf({ e: 0.05 })],
     [null, null, null, null, null, null, 0.05], "edge is null without a stored price+chance, kept when already stored");
}
ok(!/edge:\s*p\.e\b/.test(src), "result rows no longer read the undefined p.e");
has(/edge:\s*edgeOf\(p\)/, "result rows compute edge via edgeOf");
has(/seenScore/, "All-mode said score rows are deduped against tracked score picks");

/* 4 tracker: malformed stored shape, save failure honoured + banner/toast, Load More, whole-pool counts */
const cleanStored = load("cleanStored");
ok(!!cleanStored, "cleanStored helper exists");
if (cleanStored) {
  eq(cleanStored(null), { rows: {}, del: {}, out: {} }, "null stored shape");
  eq(cleanStored("junk"), { rows: {}, del: {}, out: {} }, "string stored shape");
  eq(cleanStored([1, 2]), { rows: {}, del: {}, out: {} }, "array stored shape");
  const c = cleanStored({ rows: { "1|draw": { id: "1", m: "draw", t: 5, pick: "DRAW", h: "A", a: "B" }, "2|score": null, "3|draw": "x", bad: { id: "9" } }, del: [], out: { "1|draw": 7, "x|y": "no" }, at: "soon" });
  eq(Object.keys(c.rows), ["1|draw"], "only well-formed rows survive");
  eq(c.del, {}, "array del becomes an object");
  eq(c.out, { "1|draw": 7 }, "only numeric out stamps survive");
  ok(!("at" in c) || typeof c.at === "number", "non-numeric at is dropped");
}
has(/cleanStored\(JSON\.parse/, "stored picks are cleaned on load");
has(/saveBanner/, "a visible save-failure banner exists");
has(/role", "alert"|role="alert"|setAttribute\("role", "alert"\)/, "save banner is an alert");
has(/could not be saved on this phone/, "save failure is said in plain words");
ok(/function put\(row\) \{[^}]*if \(!save\(\)\)/.test(src) || /var saved = save\(\)/.test(src), "put() honours save() failure");
has(/trackMore/, "tracker Load More state exists");
has(/Load more \(/, "tracker Load More button is labelled with what is left");
ok(!/on\.slice\(0, 200\)/.test(src), "tracker rows are not hard-capped at 200 with no way past");
has(/counts\(\{ live: all\.filter\(live\)/, "tracker counts come from the whole pool, not the filtered/shown slice");

/* 5 custom settle keyboard + backdrop */
has(/manualSettleOverlay"\)\.addEventListener\("click"/, "custom settle backdrop click is wired");
has(/manualSettleOverlay"\)\.addEventListener\("keydown"/, "custom settle keys are wired");
has(/e\.key === "Enter"[\s\S]{0,120}customOk\(\)/, "Enter confirms custom settle");
has(/e\.key === "Escape"[\s\S]{0,120}customEnd\(\)/, "Escape cancels custom settle");

/* 6 AP min-grade + labelled Rank, copy-slip/Slip summary gated, higher-edge leg explicit */
const gradeAtLeast = load("gradeAtLeast");
ok(!!gradeAtLeast, "gradeAtLeast helper exists");
if (gradeAtLeast) eq(
  [gradeAtLeast("A", ""), gradeAtLeast("", ""), gradeAtLeast("A", "B"), gradeAtLeast("B", "B"), gradeAtLeast("C", "B"), gradeAtLeast("", "C"), gradeAtLeast("C", "C"), gradeAtLeast("A", "A"), gradeAtLeast("B", "A")],
  [true, true, true, true, false, false, true, true, false], "min-grade ordering A>B>C, ungraded never passes a minimum");
has(/apMinGrade/, "AP min-grade control is injected from JS");
has(/Min grade/, "AP min-grade control is labelled");
has(/Rank: Strongest|Rank.*Strongest/, "Rank Strongest is labelled");
has(/Rank: Kickoff|Rank.*Kickoff/, "Rank Kickoff is labelled");
has(/data-rank/, "rank control is a real segmented control");
has(/gradeAtLeast\(d\.grade, S\.minGrade\)/, "min-grade filters the AP rows themselves, not only games");
has(/slipLegs\(list\)\.filter/, "min-grade also filters slip legs");
has(/Slip: /, "Slip N legs summary exists");
has(/data-slipcopy|Copy slip/, "copy-slip exists");
has(/shadow[^\n]{0,80}no code|no code[^\n]{0,80}shadow/i, "shadow slip says no code");
const chooseLeg = load("chooseLeg");
ok(!!chooseLeg, "chooseLeg helper exists");
if (chooseLeg) {
  const d = (market, edge, play = true) => ({ market, edge, play, pick: market === "draw" ? "DRAW" : "1-1", grade: "B", chance: 0.3 });
  /* original identity (pre-parity bookSheet: [draw, score], first playable per game; page.test
     expects marketId 1 / outcomeId 2). No Diana rule replaced it with higher-edge. */
  eq(chooseLeg(d("draw", 0.03), d("score", 0.09)).d.market, "draw", "both playable: Draw first, as before parity (page test identity)");
  eq(chooseLeg(d("draw", 0.09), d("score", 0.03)).d.market, "draw", "both playable: Draw first whatever the edges");
  eq(chooseLeg(d("draw", 0.03, false), d("score", 0.09)).d.market, "score", "draw not playable: Correct Score is the leg");
  ok(/Draw first/.test(chooseLeg(d("draw", 0.03), d("score", 0.09)).why) && /one leg per game/.test(chooseLeg(d("draw", 0.03), d("score", 0.09)).why), "the choice says why: " + chooseLeg(d("draw", 0.03), d("score", 0.09)).why);
  eq(chooseLeg(d("draw", 0.03), d("score", 0.09, false)).d.market, "draw", "a shadow leg is never chosen over a play leg");
  eq(chooseLeg(d("draw", 0.03, false), d("score", 0.09, false)), null, "no play leg, no slip leg");
  ok(/only/.test(chooseLeg(d("draw", 0.03), d("score", 0.09, false)).why), "single playable market is said explicitly");
}
ok(!/at " \+ two\(x\.d\.price\)/.test(src), "book sheet shows no odds price (#29)");
has(/chooseLeg\(p\.draw, p\.score\)/, "book/AP slip uses the Draw-first choice");

/* 7 share backup with download fallback */
has(/navigator\.share/, "backup uses navigator.share when available");
has(/navigator\.canShare/, "backup checks canShare for files");
has(/AbortError/, "a cancelled share does not force a download");
has(/football-backup-/, "backup keeps its filename for share and download");

/* 8 debugger: more log sources */
has(/addEventListener\("error"/, "window errors reach the debugger");
has(/unhandledrejection/, "unhandled rejections reach the debugger");
has(/addEventListener\("offline"|addEventListener\("online"/, "online/offline reaches the debugger");
has(/replayLog|unsent/, "notes made before the debugger existed are replayed into it");

/* locked scope: draw + correct score only, no Auto Parlay feature added */
ok(!/Auto Parlay|autoParlay|parlay/i.test(src.replace(/trackerAutoParlayBtn/g, "")), "no Auto Parlay is added");
has(/draw: "Draw", score: "Correct Score"/, "only draw and correct score markets");


/* attack round: AP filters reach the sheet, honest counts/messages, 50 cap, dedupe, ASCII copy */
has(/function bookSheet\(fromAp\)/, "bookSheet knows whether it was opened in AP");
has(/fromAp \? \(S\.apLegs \|\| \[\]\)\.slice\(\)/, "opened in AP: the sheet books S.apLegs (day/leagues/min grade as chosen)");
has(/apBook"\)\.addEventListener\("click", function \(\) \{ bookSheet\(true\); \}\)/, "the AP button opens the sheet from AP");
has(/All coming games, not the All Predictions filters/, "global entry is labelled as all coming games");
has(/From All Predictions: the day, leagues and min grade you chose/, "AP entry is labelled with its filters");
ok(!/names\.length\) \+ " chosen"/.test(src), "league chosen count is not the search-filtered count");
has(/Object\.keys\(by\)\.length\) \+ " chosen"/, "league chosen count counts all chosen leagues while searching");
has(/Untick/, "over 50 legs: the sheet tells the owner to untick");
ok(!/Split into codes/.test(src), "over 50 legs: no Split instruction in the sheet");
has(/legs\.length > 50/, "booking itself refuses over 50 ticked legs before SlipBook");
const tickFirst = load("tickFirst");
ok(!!tickFirst, "tickFirst helper exists");
if (tickFirst) {
  const legs55 = Array.from({ length: 55 }, (_, i) => ({ d: { edge: i / 100 } }));
  const t = tickFirst(legs55);
  ok(t.filter(Boolean).length === 50 && !t[0] && !t[4] && t[5] && t[54], "55 legs: only the strongest 50 by edge are pre-ticked");
  ok(tickFirst(legs55.slice(0, 50)).every(Boolean), "50 legs: all ticked");
  const mixed = tickFirst([{ d: { edge: null } }, { d: { edge: 0.5 } }].concat(Array.from({ length: 49 }, () => ({ d: { edge: 0.1 } }))));
  ok(mixed.filter(Boolean).length === 50 && !mixed[0] && mixed[1], "a leg with no edge is ticked last, not first");
}
const slipLegs = load("slipLegs", extract("chooseLeg") || "");
ok(!!slipLegs, "slipLegs helper exists");
if (slipLegs) {
  const g = (id) => ({ g: { id }, p: { ok: true, draw: { market: "draw", play: true, pick: "DRAW", edge: 0.03 }, score: { market: "score", play: true, pick: "1-1", edge: 0.09 } } });
  eq(slipLegs([g(71), g("71"), g(72)]).map((x) => String(x.g.id)), ["71", "72"], "slipLegs dedupes by game id (number and string are one game)");
}
const slipText = load("slipText", "var pct = function (x) { return Math.round(100 * x) + '%'; }; var when = function () { return 'today'; }; var nb = function (t) { return String(t).replace(/(\d)-(\d)/g, '$1\u2011$2'); };");
ok(!!slipText, "slipText helper exists");
if (slipText) {
  const txt = slipText([{ g: { h: "A", a: "B", t: 1 }, d: { market: "score", pick: "1-1", grade: "B", chance: 0.2 }, why: "Draw first - one leg per game" }]);
  ok(txt.includes("Correct Score 1-1"), "copied slip keeps the ASCII hyphen in the score: " + txt.split("\n")[1]);
  ok(!/[\u2011\u2014]/.test(txt), "copied slip has no non-breaking hyphen or em dash");
}
const trackerEmptyText = load("trackerEmptyText");
ok(!!trackerEmptyText, "trackerEmptyText helper exists");
if (trackerEmptyText) {
  ok(/saved yet/.test(trackerEmptyText(0, 0, "all")), "no picks at all: said so");
  ok(/Tap All/.test(trackerEmptyText(5, 0, "mine")), "none of this kind: Tap All is true advice");
  const older = trackerEmptyText(5, 2, "mine");
  ok(/window|older/i.test(older) && !/Tap All/.test(older), "picks of this kind exist but are outside the window: no Tap All lie: " + older);
  ok(/window|older/i.test(trackerEmptyText(5, 5, "all")), "all picks outside the window: window is named");
}
has(/trackerEmptyText\(all\.length, list\.length, S\.kind\)/, "tracker empty message uses all/list counts, not list-or-all");

console.log((fail ? "FAIL" : "PASS") + " ui-parity-b: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
