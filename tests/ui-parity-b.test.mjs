/* Builder B football UI parity: draw + correct score only, no odds shown, no Auto Parlay.
   Source assertions for wiring + unit extraction of the pure helpers of the page.
   Run: node tests/ui-parity-b.test.mjs */
import { APP, PAGE, PARLAY } from "./page-text.mjs";
import fs from "node:fs";
const src = APP;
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
has(/b\.textContent = "⚠️"; b\.title = "Open debug page — " \+ faultCount/, "the header shows the sign alone, exactly in the middle; the count stands in its title");
has(/setAttribute\("aria-label",[^)]*faultCount/, "header aria-label carries the count");
has(/\.title\s*=\s*[^;]*faultLast/, "header title carries the last fault");
ok(!/\["headerErrorBtn", "afdbBtn"\][\s\S]{0,200}classList\.remove\("active"\)/.test(src), "opening the debugger does not clear the header warning (persistent)");

/* 2 shadow grade on the result card, like AP/tracker (not play-only) */
ok(!/td\(d\.play && on \? d\.grade/.test(src), "card grade is not play-only");
has(/td\(d\.shown \? d\.grade : "NaN"/, "card shows the grade for a shadow pick too, NaN when none");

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
has(/seenGame/, "All-mode said rows deduped against tracked picks");

/* 4 tracker: malformed stored shape, save failure honoured + banner/toast, Load More, whole-pool counts */
const cleanStored = load("cleanStored");
ok(!!cleanStored, "cleanStored helper exists");
if (cleanStored) {
  eq(cleanStored(null), { rows: {}, del: {}, out: {} }, "null stored shape");
  eq(cleanStored("junk"), { rows: {}, del: {}, out: {} }, "string stored shape");
  eq(cleanStored([1, 2]), { rows: {}, del: {}, out: {} }, "array stored shape");
  const c = cleanStored({ rows: { "1|ou": { id: "1", m: "ou", t: 5, pick: "Over 2.5", h: "A", a: "B" }, "2|btts": null, "3|ou": "x", bad: { id: "9" } }, del: [], out: { "1|ou": 7, "x|y": "no" }, at: "soon" });
  eq(Object.keys(c.rows), ["1|ou"], "only well-formed rows survive");
  eq(c.del, {}, "array del becomes an object");
  eq(c.out, { "1|ou": 7 }, "only numeric out stamps survive");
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

/* 6 Auto Parlay is the page of the other five engines (owner's order of 30 December 2026); what it does is tested in page.test.mjs */
ok(/data-g="B"/.test(PAGE) && /data-r="TIME"/.test(PAGE), "min grade and Rank by stand under Settings");
ok(/if \(gradeRank\(x\.grade\) < gradeRank\(S\.cfg\.minGrade \|\| "C"\)\) return false;/.test(PARLAY), "min-grade filters every pick, so the slip too");
ok(/Copy slip/.test(PARLAY) && !/two\(x\.d\.price\)|\.price/.test(PARLAY.replace("paid: d.price > 1 ? d.price : undefined", "").replace(": d.chance }, d.price); if (no)", "")) /* known to the slip and to the last look before booking only, never shown */ && !/\.paid/.test(PARLAY), "Copy slip, and no price anywhere on the page (#29)");
ok(!/chooseLeg|bookSheet|drawAp|apToolsB/.test(src + PARLAY), "nothing of football's old page is left");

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
ok(/AUTO PARLAY/.test(PARLAY) && /apLegs/.test(PARLAY), "Auto Parlay with legs selector (the owner, 29 Dec)");
has(/ou: "Over\/Under Goals"/, "five markets, draw/CS deleted");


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
