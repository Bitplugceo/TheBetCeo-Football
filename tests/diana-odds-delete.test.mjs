/* LOCKED #48: Diana 1 Jan 2027 — odds/price deleted from decisions, Superbet deleted,
   Bangbet lines only + Bangbet booking code max 50, SportyBet market-level check,
   winner never, last-5, percentage edge thresholds with units shown. */
import fs from "node:fs";
import F from "../shared/fb-formula.js";
import SlipMix from "../shared/slip-mix.js";
let pass = 0, fail = 0; const ok = (c, m, d) => { if (c) pass++; else { fail++; console.log("FAIL " + m + (d !== undefined ? " | " + JSON.stringify(d).slice(0, 300) : "")); } };
const MIN = 6e4, HOUR = 36e5, now = 1798300000000;
const BOXES = ["ou", "btts", "dc", "ah-", "ah+", "tth", "tta"];
const game = (o = {}) => Object.assign({ id: "61000001", t: now + 5 * HOUR, c: "England", l: "Premier League", li: "17", h: "Home FC", a: "Away FC", fn: [5, 5],
  rt: [2.1, 0.7], sporty: { at: now - 5 * MIN, boxes: BOXES.slice() }, bangbet: { at: now - 5 * MIN, boxes: BOXES.slice() } }, o);

/* no prices anywhere: own model (ratings) + Bangbet lines + SportyBet catalogue = picks */
{ const p = F.predict(game(), null, null, now);
  ok(p.ok && p.markets.ou.play && p.markets.ou.pick === "Over 2.5", "no-price game plays Over on projection", p.markets && p.markets.ou);
  ok(p.list.every((m) => !("price" in m) && !("ev" in m) && m.options.every((x) => !("price" in x) && !("ev" in x))), "no price/ev fields in decision output");
  ok(p.markets.ou.edgePct >= F.EDGE_PCT.ou && Math.abs(p.markets.ou.edgeUnits - 0.3) < 0.01 && p.markets.ou.needPct === F.EDGE_PCT.ou, "OU edge % of line with goal units", p.markets.ou);
  ok(p.markets.ah.pick === "Home -0.5", "handicap pick is the -0.5 side, +0.5 is Double Chance", p.markets.ah.pick);
  ok(!p.list.some((m) => m.market === "w" || /^(Home|Away)$/.test(m.pick)), "winner never"); }
/* odds invariance: wild prices change nothing */
{ const a = F.predict(game(), null, null, now);
  const b = F.predict(game({ sb: { at: now - MIN, w: [1100, 9000, 9000], t: [2.5, 1050, 12000], mk: { btts: { yes: 1050, no: 12000 } } },
    fair: { k: "es", at: now - MIN, w: [1050, 20000, 20000], t: [2.5, 1050, 12000] } }), null, null, now);
  const strip = (p) => p.list.map((m) => [m.market, m.pick, m.chance.toFixed(6), m.play, m.grade, (m.edgePct || 0).toFixed(4)].join("|")).join(";");
  ok(strip(a) === strip(b), "odds values do not move any decision", [strip(a), strip(b)]); }
/* SportyBet market-level: one market missing = NO PLAY that market only */
{ const p = F.predict(game({ sporty: { at: now - 5 * MIN, boxes: BOXES.filter((b) => b !== "ou") } }), null, null, now);
  ok(!p.markets.ou.play && !p.markets.ou.ap && p.markets.ou.why[0] === "not_listed", "market not on SportyBet: NO PLAY that market", p.markets.ou.why);
  ok(p.markets.dc.play || p.markets.ah.play || p.markets.tt.play, "other markets still play (not whole game)", p.list.map((m) => [m.market, m.play, m.why && m.why[0]])); }
/* stale / absent catalogue = NO PLAY */
{ const stale = F.predict(game({ sporty: { at: now - 91 * MIN, boxes: BOXES.slice() } }), null, null, now);
  ok(stale.list.every((m) => !m.play && !m.ap && m.why[0] === "sporty_stale"), "stale catalogue NO PLAY");
  const absent = F.predict(game({ sporty: undefined, sb: undefined }), null, null, now);
  ok(absent.list.every((m) => !m.play && !m.ap && /sporty/.test(m.why[0])), "absent catalogue NO PLAY", absent.list.map((m) => m.why)); }
/* Bangbet line absent for a market = NO PLAY that market only */
{ const p = F.predict(game({ bangbet: { at: now - 5 * MIN, boxes: BOXES.filter((b) => b !== "btts") } }), null, null, now);
  ok(!p.markets.btts.play && p.markets.btts.why[0] === "no_bangbet_line" && p.markets.ou.play, "no Bangbet line: that market only", p.markets.btts.why); }
/* percentage threshold: projection 2.65 is 6% over 2.5 (<8 need) NO PLAY; 2.8 is 12% plays */
{ const low = F.predict(game({ rt: [1.5, 1.15] }), null, null, now);
  ok(!low.markets.ou.play && low.markets.ou.why[0] === "edge", "below % edge threshold NO PLAY", low.markets.ou);
  const high = F.predict(game({ rt: [1.65, 1.15] }), null, null, now);
  ok(high.markets.ou.play && high.markets.ou.edgePct >= 8, "above % edge threshold plays", high.markets.ou); }
/* last-5 form derivation: games older than last five change nothing */
{ const fo = (gf, ga, extra) => [Array.from({ length: 5 }, (_, i) => [i, 0, gf, ga]).concat(extra || []), Array.from({ length: 5 }, (_, i) => [i, 0, ga, gf])];
  const a = F.predict(game({ rt: undefined, fo: fo(3, 0) }), null, null, now);
  const b = F.predict(game({ rt: undefined, fo: fo(3, 0, [[9, 0, 0, 9], [10, 0, 0, 9]]) }), null, null, now);
  ok(a.ok && a.goals.join() === b.goals.join(), "form projection uses last 5 only", [a.goals, b.goals]); }
/* slip: no EV door, rank by chance, no price needed */
{ ok(SlipMix.allows({ p: 0.6 }) === true && SlipMix.allows({ p: 0.4 }) === false, "slip allows by chance, no price");
  ok(!("ev" in SlipMix), "slip EV deleted");
  const t = SlipMix.table([{ g: { league: "A" }, main: { marketKey: "ou", win: 0.62, book: { eventId: "1", marketId: "18", outcomeId: "12" } }, picks: [{ marketKey: "ou", win: 0.62, book: { eventId: "1", marketId: "18", outcomeId: "12" } }] }], 8, false);
  ok(t[0].main && !t[0].off, "slip table keeps priceless pick"); }
/* Superbet deleted from worker code; booking is one SportyBet code only, max 50 (LOCKED #51) */
{ const src = ["worker/books-01.js", "worker/books-02.js", "worker/books-03.js", "worker/lines.js", "worker/books-sport.js"]
    .map((f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8")).join("\n");
  ok(!/superbetPrices|superbetGames|BOOKS\.superbet|production-superbet|\"superbet\"/.test(src), "Superbet code deleted from worker");
  const book = fs.readFileSync(new URL("../parts/14-auto-parlay/08-book-slip.js", import.meta.url), "utf8");
  ok(/Book on SportyBet|postBook|\/fb\/book/.test(book) && /bangbetOnly/.test(book), "single tap SportyBet only, double tap Bangbet only (LOCKED #52)");
  ok(fs.readFileSync(new URL("../index.html", import.meta.url), "utf8").includes("BangBook.make"), "Bangbet code only on double tap (LOCKED #52)"); }
console.log((fail ? "FAIL" : "PASS") + " diana odds delete: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
