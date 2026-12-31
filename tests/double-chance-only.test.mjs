/* LOCKED NOTE #44 (LOCKED #44): fixed for good, see LOCKED-NOTES.md. */
/* Double Chance alone in the dc market (owner, 31 Dec 2026): exactly 1X, X2, 12.
   Run: node tests/double-chance-only.test.mjs */
import F from "../shared/fb-formula.js";
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL:", m); } };
const now = 1798300000000;
const game = { id: "1", t: now + 5 * 36e5, c: "England", l: "Premier League", li: "17", h: "Home FC", a: "Away FC", fn: [5, 5],
  sb: { at: now - 10 * 6e4, w: [2400, 3700, 3100], t: [2.5, 2100, 1800], mk: { btts: { yes: 1900, no: 1900 }, dc: { "1X": 1500, "X2": 1600, "12": 1400 }, ah: { "home-0.5": 2400, "away+0.5": 1600 }, tt: { "home-over-1.5": 2200, "home-under-1.5": 1700, "away-over-1.5": 2600, "away-under-1.5": 1500 } } },
  fair: { k: "es", at: now - 12 * 6e4, w: [2450, 3300, 2950], t: [2.5, 1950, 1870] } };
const open = { markets: Object.fromEntries(["ou", "btts", "dc", "ah", "tt"].map((m) => [m, { state: "open" }])), leagues: {} };
const p = F.predict(game, F.SETTINGS, open, now);
ok(p.ok && Object.keys(p.markets).join() === "ou,btts,dc,ah,tt", "five markets stay");
ok(p.markets.dc.options.map((o) => o.pick).sort().join() === "12,1X,X2", "dc options are Double Chance alone: " + p.markets.dc.options.map((o) => o.pick));
ok(p.markets.dc.options.every((o) => Math.abs(o.edge - (o.chance * o.price - 1)) < 1e-12), "dc edge is plain chance x price - 1");
ok(["1X", "X2", "12"].includes(p.markets.dc.pick), "dc pick is a Double Chance pick");
ok(F.settle("dc", "1X", [1, 1]) === "win" && F.settle("dc", "X2", [1, 1]) === "win" && F.settle("dc", "12", [1, 1]) === "loss", "Double Chance settles on a draw as itself");
ok(F.book("1", "dc", "1X").marketId === "10" && F.book("1", "dc", "12").outcomeId === "10" && F.book("1", "dc", "X2").outcomeId === "11", "booking codes are market 10 alone");
console.log((fail ? "FAIL" : "PASS") + " double-chance-only: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
