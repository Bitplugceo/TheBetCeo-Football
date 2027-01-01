/* LOCKED #49 (owner, 2 Jan 2027): main line only. Football's main (mid) lines are
   Over/Under 2.5, team total 1.5, Asian handicap 0.5. No alternate low line
   (0.5/1.5 goals etc.) is chased when the main line fails its edge, is not
   listed, or is gone at booking: that market/leg is NO PLAY / left out.
   SportyBet market-level check (LOCKED #48) verified again here. */
import { createRequire } from "node:module";
import F from "../shared/fb-formula.js";
const need = createRequire(import.meta.url), B = need("../shared/slip-bangbet.js"), S = need("../shared/slip-book.js");
let pass = 0, fail = 0; const ok = (c, m, d) => { if (c) pass++; else { fail++; console.log("FAIL " + m + (d !== undefined ? " | " + JSON.stringify(d).slice(0, 300) : "")); } };
const MIN = 6e4, HOUR = 36e5, now = 1798300000000;
const BOXES = ["ou", "btts", "dc", "ah-", "ah+", "tth", "tta"];
const game = (o = {}) => Object.assign({ id: "61000001", t: now + 5 * HOUR, c: "England", l: "Premier League", li: "17", h: "Home FC", a: "Away FC", fn: [5, 5],
  rt: [2.1, 0.7], sporty: { at: now - 5 * MIN, boxes: BOXES.slice() }, bangbet: { at: now - 5 * MIN, boxes: BOXES.slice() } }, o);

/* main lines are named and are the only options ever offered */
ok(F.MAIN_LINES && F.MAIN_LINES.ou === 2.5 && F.MAIN_LINES.tt === 1.5 && F.MAIN_LINES.ah === 0.5, "main lines ou 2.5 / tt 1.5 / ah 0.5", F.MAIN_LINES);
{ const p = F.predict(game(), null, null, now);
  const picks = p.list.flatMap((m) => m.options.map((o) => o.pick));
  ok(picks.every((x) => !/^(Over|Under) (0\.5|1\.5|3\.5)$/.test(x) && !/(Over|Under) (0\.5|2\.5)$/.test(x.replace(/^(Over|Under) /, "X ")) || /^(Over|Under) 2\.5$/.test(x)), "no alternate OU/TT option offered", picks);
  ok(p.markets.ou.options.map((o) => o.pick).join() === "Over 2.5,Under 2.5", "OU options are the main 2.5 only", p.markets.ou.options);
  ok(p.markets.tt.options.every((o) => / 1\.5$/.test(o.pick)), "TT options are the main 1.5 only", p.markets.tt.options);
  ok(p.markets.ah.options.every((o) => /[+-]0\.5$/.test(o.pick)), "AH options are the main 0.5 only", p.markets.ah.options); }

/* main line fails its edge: NO PLAY, never a drop to Over 0.5/1.5 to pass */
{ const p = F.predict(game({ rt: [1.5, 1.15] }), null, null, now); /* projected 2.65: 6% over 2.5 < 8% need; Over 1.5 would pass easily */
  ok(!p.markets.ou.play && !p.markets.ou.ap && p.markets.ou.why[0] === "edge" && p.markets.ou.pick === "Over 2.5", "mid line fails edge = NO PLAY, no low-line chase", p.markets.ou); }
{ const p = F.predict(game({ rt: [1.55, 1.55] }), null, null, now); /* team total 1.55: 3.3% over 1.5 < 10% need; Over 0.5 would pass */
  ok(!p.markets.tt.play && p.markets.tt.why[0] === "edge", "team-total main line fails = NO PLAY, no 0.5 chase", p.markets.tt); }

/* booking selection: only the main line can be booked */
ok(F.book("123", "ou", "Over 2.5").specifier === "total=2.5" && F.book("123", "ou", "Under 2.5").specifier === "total=2.5", "main OU line books");
for (const [m, pick] of [["ou", "Over 0.5"], ["ou", "Over 1.5"], ["ou", "Under 1.5"], ["ou", "Over 3"], ["ou", "Over 3.5"],
  ["tt", "Home Over 0.5"], ["tt", "Home Over 2.5"], ["tt", "Away Under 0.5"],
  ["ah", "Home -1.5"], ["ah", "Home +1.5"], ["ah", "Away -2.5"], ["ah", "Home 0"]])
  ok(F.book("123", m, pick) === null, "alternate line not bookable: " + m + " " + pick, F.book("123", m, pick));
ok(F.book("123", "tt", "Home Over 1.5").specifier === "total=1.5" && F.book("123", "ah", "Home -0.5").specifier === "hcp=-0.5", "main TT/AH lines book");

/* slip-book chase machinery is deleted: no other lines, no shift, no moved */
ok(S.lines({ book: { marketId: "18", specifier: "total=2.5", outcomeId: "12" }, markets: [{ id: "18", specifier: "total=1.5", outcomes: [{ id: "12", odds: 1.3 }, { id: "13", odds: 3 }] }] }).length === 0, "slip-book offers no alternate lines");
ok(S.others({ best: { line: 2.5, pick: "Over 2.5", book: { marketId: "18", specifier: "total=2.5", outcomeId: "12" } } }, [], (x) => x).length === 0, "slip-book others is empty");
ok(S.shift({ best: { line: 2.5, pick: "Over 2.5" } }, { line: 1.5, from: 2.5, book: {} }) === null, "slip-book shift refuses an alternate line");
ok(S.moved([{ game: { best: { movedFrom: "Over 2.5", pick: "Over 1.5" } } }], () => "g").length === 0, "no moved-line reporting");

/* Bangbet booking: main line gone, alternate present = leg left out and named, never chased */
{ const rows = [{ id: "18", specifiers: "total=1.5&", active: true, outcomes: [{ id: "12", odds: 1.3, active: true }, { id: "13", odds: 3.2, active: true }] },
                { id: "29", specifiers: "", active: true, outcomes: [{ id: "74", odds: 1.9, active: true }, { id: "76", odds: 1.9, active: true }] }];
  const f = async (u, r) => { const path = u.split("/api/bet/")[1], js = (x) => ({ status: 200, json: async () => x });
    if (path === "match/odds") { const q = JSON.parse(r.body); return js({ result: 1, data: { id: q.matchId, betradarId: q.matchId, producer: 3, marketList: [{ id: "x", markets: rows }] } }); }
    if (path === "share") { f.items = JSON.parse(r.body).items; return js({ result: 1, info: "success", data: "Mmain" }); }
    return js({ result: 1, data: { items: f.items } }); };
  const leg = (marketId, specifier, outcomeId, pick) => ({ book: { eventId: "sr:match:77", marketId, specifier, outcomeId }, game: { n: 77, best: { marketKey: "ou", side: "OVER", pick, line: 2.5, projection: 3.4 } } });
  const r = await B.make([leg("18", "total=2.5", "12", "Over 2.5"), leg("29", "", "74", "Yes")], { sport: 1, name: (v) => "game " + v.game.n + " " + v.game.best.pick, fetch: f, slip: S }).catch((e) => ({ error: e.message, out: e.out }));
  ok(r.code === "Mmain" && r.legs.length === 1 && r.legs[0].book.marketId === "29", "only the exact main-line leg books; alternate 1.5 not taken", r);
  ok(/Over 2\.5 \(Bangbet does not have this line now\)/.test((r.out || []).join()), "main-line leg left out and named", r.out);
  ok(!f.items.some((x) => /total=1\.5/.test(x.specifiers)), "no alternate line in the Bangbet payload", f.items);
  ok(!r.moved || r.moved.length === 0, "nothing reported as moved", r.moved); }

/* LOCKED #48 verify: SportyBet market-only — one market unlisted/stale = NO PLAY that market only */
{ const p = F.predict(game({ sporty: { at: now - 5 * MIN, boxes: BOXES.filter((b) => b !== "ou") } }), null, null, now);
  ok(!p.markets.ou.play && p.markets.ou.why[0] === "not_listed" && (p.markets.dc.play || p.markets.ah.play || p.markets.tt.play), "#48: unlisted market NO PLAY, other markets stand", p.list.map((m) => [m.market, m.play])); }
{ const p = F.predict(game({ sporty: { at: now - 91 * MIN, boxes: BOXES.slice() } }), null, null, now);
  ok(p.list.every((m) => !m.play && m.why[0] === "sporty_stale"), "#48: stale SportyBet catalogue NO PLAY"); }

console.log((fail ? "FAIL" : "PASS") + " main line only: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
