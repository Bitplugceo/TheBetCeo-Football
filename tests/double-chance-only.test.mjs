/* LOCKED NOTE #45 (LOCKED #45): fixed for good, see LOCKED-NOTES.md. */
/* Double Chance alone in the dc market (owner, 31 Dec 2026): exactly 1X, X2, 12.
   Run: node tests/double-chance-only.test.mjs */
import F from "../shared/fb-formula.js";
import { sportyMarkets } from "../tools/lines-core.mjs";
import { pagePath } from "../worker/sporty.js";
import { record } from "../tools/slate-core.mjs";
import { picksOf, compact, shortOf } from "../tools/engine-job.mjs";
import * as G from "../tools/graduation-core.mjs";
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL:", m); } };
const now = 1798300000000;
const game = { id: "1", t: now + 5 * 36e5, c: "England", l: "Premier League", li: "17", h: "Home FC", a: "Away FC", fn:[5,5],rt:[1.9,0.9],sporty:{at:now-5*6e4,boxes:["ou","btts","dc","ah-","ah+","tth","tta"]},bangbet:{at:now-5*6e4,boxes:["ou","btts","dc","ah-","ah+","tth","tta"]},
  sb: { at: now - 10 * 6e4, w: [2400, 3700, 3100], t: [2.5, 2100, 1800], mk: { btts: { yes: 1900, no: 1900 }, dc: { "1X": 1500, "X2": 1600, "12": 1400 }, ah: { "home-0.5": 2400, "away+0.5": 1600 }, tt: { "home-over-1.5": 2200, "home-under-1.5": 1700, "away-over-1.5": 2600, "away-under-1.5": 1500 } } },
  fair: { k: "es", at: now - 12 * 6e4, w: [2450, 3300, 2950], t: [2.5, 1950, 1870] } };
const open = { markets: Object.fromEntries(["ou", "btts", "dc", "ah", "tt"].map((m) => [m, { state: "open" }])), leagues: {} };
const p = F.predict(game, F.SETTINGS, open, now);
ok(p.ok && Object.keys(p.markets).join() === "ou,btts,dc,ah,tt", "five markets stay");
ok(p.markets.dc.options.map((o) => o.pick).sort().join() === "12,1X,X2", "dc options are Double Chance alone: " + p.markets.dc.options.map((o) => o.pick));
ok(p.markets.dc.options.every((o) => !("price" in o) && Math.abs(o.edgePct - (o.chance - 0.5) * 100) < 1e-9), "dc edge is chance points above 50, no price (LOCKED #48)");
ok(["1X", "X2", "12"].includes(p.markets.dc.pick), "dc pick is a Double Chance pick");
ok(F.settle("dc", "1X", [1, 1]) === "win" && F.settle("dc", "X2", [1, 1]) === "win" && F.settle("dc", "12", [1, 1]) === "loss", "Double Chance settles on a draw as itself");
ok(F.book("1", "dc", "1X").marketId === "10" && F.book("1", "dc", "12").outcomeId === "10" && F.book("1", "dc", "X2").outcomeId === "11", "booking codes are market 10 alone");

/* the deleted market is never asked for, and an old answer carrying it is ignored, not counted strange */
ok(!/(^|,)11(,|&)/.test(pagePath(1).split("marketId=")[1]), "SportyBet is not asked for the deleted market: " + pagePath(1));
{ const odd = {}, m = sportyMarkets([{ id: "11", status: 0, outcomes: [{ id: "4", desc: "Home", odds: "1.50", isActive: 1 }, { id: "5", desc: "Away", odds: "2.40", isActive: 1 }] }, { id: "10", status: 0, outcomes: [{ id: "9", desc: "1X", odds: "1.28", isActive: 1 }, { id: "10", desc: "12", odds: "1.35", isActive: 1 }, { id: "11", desc: "X2", odds: "1.75", isActive: 1 }] }], odd, { h: "H", a: "A" });
  ok(!Object.keys(odd).length && m.mk.dc["1X"] === 1280 && Object.keys(m.mk).join() === "dc", "old market ignored, Double Chance kept: " + JSON.stringify([odd, m])); }
/* an old row of the deleted kind leaks nowhere served, counted or shown; settled store untouched */
{ const old = "D" + "NB Home", g = { t: now + 5 * 36e5, h: "H", a: "A", l: "L", c: "C", li: "1", sb: { s: [Math.floor((now - 10 * 6e4) / 6e4)], w: [[Math.floor((now - 10 * 6e4) / 6e4), 2400, 3700, 3100, 0, 0, 0]], o: [[Math.floor((now - 10 * 6e4) / 6e4), 2100, 1800, 0]] }, es: { s: [Math.floor((now - 12 * 6e4) / 6e4)], w: [[Math.floor((now - 12 * 6e4) / 6e4), 2450, 3300, 2950, 0, 0, 0]], t: [[Math.floor((now - 12 * 6e4) / 6e4), 2.5, 1950, 1870]] } };
  const row = { t: g.t, h: "H", a: "A", dc: { pick: old, x: 1.8, p: 0.5 }, sh: { dc: { pick: old, x: 1.8, p: 0.5 } }, p: { k: "es", w: [0.4, 0.3, 0.3], mk: { dc: { pick: old, p: 0.5 } } } };
  const ctx = { settings: F.SETTINGS, trust: open, forms: () => ({ fo: [Array(5).fill([1, 1, 1, 0]), Array(5).fill([1, 1, 1, 0])], ve: [[], []], me: [] }) };
  const out = record(JSON.parse(JSON.stringify(row)), "1", g, now, ctx);
  ok(!out.dc || out.dc.pick !== old, "record drops the deleted pick");
  ok(!(out.sh && out.sh.dc && out.sh.dc.pick === old), "shown picks drop the deleted pick");
  ok(picksOf("1", row).every((x) => x.pick !== old), "served picks drop the deleted pick");
  ok(!("dc" in shortOf(row)), "follow list drops the deleted pick");
  const c = compact("1", Object.assign({}, row, { r: [1, 1] })); ok(!c.dc, "learner record drops the deleted pick"); }
{ const m = G.market("dc", [], { g: 1, state: "open", hold: ["Draw No " + "Bet", "Double Chance"] }, now);
  ok(JSON.stringify(m.m.hold) === '["Double Chance"]', "a hold of the deleted kind cannot freeze: " + JSON.stringify(m.m.hold)); }
console.log((fail ? "FAIL" : "PASS") + " double-chance-only: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
