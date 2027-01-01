/* LOCKED #50 (owner, 2 Jan 2027): the price receipt is deleted entirely — no receipt or
   evidence is made, shown, counted or stored; no priced/closing/shadow-price counts or
   money/beat measures stand in the UI or in storage writing. Settlement/results stay. */
import fs from "node:fs";
import F from "../shared/fb-formula.js";
let pass = 0, fail = 0; const ok = (n, c, d) => { if (c) pass++; else { fail++; console.log("FAIL " + n + (d !== undefined ? " " + JSON.stringify(d).slice(0, 300) : "")); } };
const read = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const MIN = 6e4, H = 36e5, now = 1798300000000;
const open = { markets: Object.fromEntries(["ou", "btts", "dc", "ah", "tt"].map((m) => [m, { state: "open" }])), leagues: {} };
const mk = { btts: { yes: 2100, no: 1700 }, dc: { "1X": 1600, "X2": 1700, "12": 1500 }, ah: { "home-0.5": 2600, "away+0.5": 1500 }, tt: { "home-over-1.5": 2300, "home-under-1.5": 1600, "away-over-1.5": 2700, "away-under-1.5": 1450 } };
const slate = await import("../tools/slate-core.mjs");
const min = Math.floor(now / MIN);
const g = { t: now + 5 * H, c: "England", l: "Premier League", li: "17", h: "Home", a: "Away",
  sb: { seen: now, s: [min - 10], w: [[min - 10, 2400, 3700, 3100]], o: [[min - 10, 2150, 1700]], mk: [[min - 10, mk]] },
  bb: { seen: now, s: [min - 5], w: [[min - 5, 2450, 3600, 3000]], o: [[min - 5, 2100, 1750]], mk: [[min - 5, mk]] } };
const forms = () => ({ fo: [Array(5).fill([1, 1, 3, 1]), Array(5).fill([1, 0, 1, 1])], ve: [[], []], me: [] });
const snap = slate.snapshot("1", g, now, { forms });
const pred = F.predict(snap, null, open, now);
ok("predict makes no receipt", pred.ok && !("receipt" in pred) && !("evidence" in pred), Object.keys(pred));
const rec = slate.record(null, "1", g, now, { settings: null, trust: open, forms });
ok("record stores no receipt/evidence", rec.p && !("evidence" in rec) && !("receipt" in rec) && !("priceReceipt" in rec) && !("last" in rec), Object.keys(rec));
/* an old saved row carrying a receipt: regraded, receipt deleted, settlement untouched */
const old = structuredClone(rec); old.r = [2, 1]; old.end = 1;
old.evidence = { hash: "x", catalogueBoxes: ["ou", "btts", "dc", "ah", "tt"], bangbetBoxes: ["ou", "btts", "dc", "ah", "tt"] };
old.priceReceipt = { x: 2 }; old.shadowPrice = 2; old.closingPrice = 2;
if (old.ou) { old.ou.x = 2.1; old.ou.b = 0.1; old.ou.shadowPrice = 2; }
const rec2 = slate.record(old, "1", { ...g, r: { ft: [2, 1] } }, now + 6 * H, { settings: null, trust: open, forms });
ok("old receipt deleted on record, score kept", !("evidence" in rec2) && !("priceReceipt" in rec2) && !("shadowPrice" in rec2) && !("closingPrice" in rec2) && JSON.stringify(rec2.r) === "[2,1]", rec2.r);
ok("settlement still works", F.settle("ou", "Over 2.5", [2, 1]) === "win" && F.settle("btts", "Yes", [2, 1]) === "win");
/* counts: listed games only, no priced/both/es price counts */
const { coming } = await import("../tools/lines-job.mjs");
const W = [[0, 2000, 3000, 4000]], o = (t, sb, w, e) => ({ t, sb: sb ? { w: W } : undefined, bb: w ? { w } : undefined, es: e ? { w: e } : undefined });
const c = coming({ days: new Map([["d", { 1: o(now + 1, 1, W), 2: o(now + 1, 1), 3: o(now - 1, 1, W) }]]) }, now);
ok("coming counts carry no priced receipt counts", JSON.stringify(c) === JSON.stringify({ all: 2, sb: 2, bb: 1 }), c);
const { coverage } = await import("../tools/lines-core.mjs");
const cov = coverage({ a: { t: now - 9 * H, sb: { w: W, first: now - 20 * H, last: now - 10 * H }, r: { ft: [1, 0] } } }, now);
ok("coverage carries no both-prices count, result score kept", !("both" in cov) && cov.score === 100, cov);
/* storage numbers: no money/beat from priced picks */
const { numbers } = await import("../tools/trust-core.mjs");
const n = numbers([{ p: 0.6, won: true, x: 2, b: 0.1 }, { p: 0.5, won: false, x: 2, b: -0.1 }]);
ok("numbers carry no money/beat", n.n === 2 && n.won === 1 && !("money" in n) && !("beat" in n) && !("beatN" in n), n);
const supply = await import("../tools/supply-core.mjs");
ok("no evidence retention helper", !("pruneEvidence" in supply));
/* UI + writers: no price-receipt words stand */
const ui = read("parts/12-learner/03-draw-lab.js") + read("parts/12-learner/02-learn-parts.js");
ok("UI shows no price counts/report/CLV/money", !/With any price|price report|Both prices|Against the last price|Money a pick|against last price|last fair price|paper units/.test(ui));
const writers = read("tools/lines-job.mjs") + read("tools/engine-job.mjs") + read("worker/fb-worker.js") + read("tools/slate-core-01.mjs");
ok("writers store no receipt/priced counts", !/o\.evidence\s*=|p\.receipt|priced\s*:|report\/|both: days|count\.fair/.test(writers));
console.log(`no-price-receipt: ${pass} passed, ${fail} failed`); if (fail) process.exit(1);
