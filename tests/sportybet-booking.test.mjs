/* LOCKED #51 (owner, 2 Jan 2027): Bangbet picks are translated to SportyBet and
   booked there directly — one SportyBet code only (max 50), from SportyBet's
   catalogue numbers, main line/market only (LOCKED #48/#49). Odds are booking
   display only: shown beside the code, deciding nothing, stored nowhere.
   No Bangbet code, no converter. Run: node tests/sportybet-booking.test.mjs */
import fs from "fs"; import { createRequire } from "module";
import F from "../shared/fb-formula.js"; import { bookPost, legs, displayOdds } from "../worker/book.js";
const need = createRequire(import.meta.url), S = need("../shared/slip-book.js");
let pass = 0, fail = 0; const ok = (c, m, d) => { if (c) pass++; else { fail++; console.log("FAIL " + m + (d !== undefined ? " | " + JSON.stringify(d).slice(0, 300) : "")); } };
const MIN = 6e4, HOUR = 36e5, now = 1798300000000, BOXES = ["ou", "btts", "dc", "ah-", "ah+", "tth", "tta"];
const game = (id, o = {}) => Object.assign({ id, t: now + 5 * HOUR, c: "England", l: "Premier League", li: "17", h: "A" + id, a: "B" + id, fn: [5, 5], rt: [1.9, 0.9],
  sporty: { at: now - 5 * MIN, boxes: BOXES.slice() }, bangbet: { at: now - 5 * MIN, boxes: BOXES.slice() },
  sb: { at: now - 5 * MIN, sporty: { at: now - 5 * MIN, boxes: BOXES.slice() }, bangbet: { at: now - 5 * MIN, boxes: BOXES.slice() } } }, o);
const bucket = () => { const m = new Map(); let n = 0; const obj = (k) => { const x = m.get(k); return x ? { key: k, etag: x.e, text: async () => x.v } : null; };
  return { m, get: async (k) => obj(k), put: async (k, v, o) => { const x = m.get(k), c = o && o.onlyIf;
    if (c && ((c.etagMatches && (!x || x.e !== c.etagMatches)) || (c.etagDoesNotMatch === "*" && x))) return null;
    m.set(k, { v: String(v), e: "e" + ++n }); return obj(k); } }; };
const envWith = (games, odds) => { const e = { FB_BUCKET: bucket() };
  e.FB_BUCKET.m.set("fb/v1/slate/slate.json", { v: JSON.stringify({ settings: F.SETTINGS, games }), e: "s" });
  for (const g of odds ? games : []) e.FB_BUCKET.m.set("fb/v1/books/bangbet/" + g.id + ".json", { e: "b" + g.id, v: JSON.stringify(
    { v: 1, book: "bangbet", id: g.id, at: now - 5 * MIN, start: g.t, home: g.h, away: g.a, p: odds }) });
  return e; };
const req = (selections) => new Request("https://server.test/fb/book", { method: "POST", body: JSON.stringify({ selections }) });
const share = (sent) => async (u, o) => { sent.push({ u, body: JSON.parse(o.body) });
  return { status: 200, text: async () => JSON.stringify({ bizCode: 10000, data: { shareCode: "SB51CODE", shareURL: "https://www.sportybet.com/ng/share/SB51CODE" } }) }; };
const ODDS = { "18|2.5": [1.85, 1.95], "29|": [1.8, 1.9], "10|": [1.3, 1.6, 1.4], "19|1.5": [2.1, 1.65], "20|1.5": [2.6, 1.45], "16|-0.5": [2.0, 1.75], "16|0.5": [1.35, 3.1] };

/* the code is SportyBet's, made from its catalogue numbers, main line only */
{ const sent = [], e = envWith([game("71"), game("72")], ODDS);
  const r = await bookPost(req([{ id: "71", m: "ou", pick: "Over 2.5" }, { id: "72", m: "ou", pick: "Over 2.5" }]), e, now, share(sent));
  ok(r.status === 200 && r.body.ok && r.body.code === "SB51CODE", "one SportyBet code is made", r);
  ok(sent.length === 1 && sent[0].u === "https://www.sportybet.com/api/ng/orders/share", "asked of SportyBet once, nowhere else", sent);
  ok(JSON.stringify(sent[0].body) === JSON.stringify({ selections: [
    { eventId: "sr:match:71", marketId: "18", specifier: "total=2.5", outcomeId: "12" },
    { eventId: "sr:match:72", marketId: "18", specifier: "total=2.5", outcomeId: "12" }] }),
    "payload is the catalogue numbers of the main line, no odds in it", sent[0].body);
  ok(JSON.stringify(r.body.odds) === JSON.stringify([{ id: "71", odds: 1.85 }, { id: "72", odds: 1.85 }]) && r.body.totalOdds === 3.42,
    "Bangbet odds handed back beside the code for display", r.body);
  const log = e.FB_BUCKET.m.get("fb/v1/book/log.json");
  ok(log && !/1\.85|SB51CODE/.test(log.v), "odds and code are stored nowhere (book log holds neither)", log && log.v); }

/* odds decide nothing: other odds, same code and same legs; no odds, still booked */
{ const sent = [], e = envWith([game("71")], { "18|2.5": [1.01, 9.9] });
  const r = await bookPost(req([{ id: "71", m: "ou", pick: "Over 2.5" }]), e, now, share(sent));
  ok(r.body.code === "SB51CODE" && r.body.odds[0].odds === 1.01, "a tiny odd does not stop or change the booking", r.body);
  const sent2 = [], e2 = envWith([game("71")], null);
  const r2 = await bookPost(req([{ id: "71", m: "ou", pick: "Over 2.5" }]), e2, now, share(sent2));
  ok(r2.body.code === "SB51CODE" && r2.body.odds[0].odds === null && r2.body.totalOdds === null, "no odds shown is never guessed, booking stands", r2.body); }

/* main line/market only: an alternate line is refused before SportyBet is asked */
{ const sent = [], e = envWith([game("71")], ODDS);
  for (const pick of ["Over 0.5", "Over 1.5", "Under 3.5"]) {
    const r = await bookPost(req([{ id: "71", m: "ou", pick }]), e, now, share(sent));
    ok(r.status === 400 && r.body.error === "market_not_bookable_yet", "alternate line not bookable: " + pick, r); }
  ok(sent.length === 0, "SportyBet was never asked for an alternate line", sent);
  ok(legs(Array.from({ length: 51 }, (_, i) => ({ id: String(i + 1), m: "ou", pick: "Over 2.5" }))).error === "selections_must_be_1_to_50", "one code holds at most 50"); }

/* a market SportyBet does not list is NO PLAY that market: not booked (LOCKED #48) */
{ const sent = [], e = envWith([game("71", { sporty: { at: now - 5 * MIN, boxes: BOXES.filter((b) => b !== "ou") },
    sb: { at: now - 5 * MIN, sporty: { at: now - 5 * MIN, boxes: BOXES.filter((b) => b !== "ou") }, bangbet: { at: now - 5 * MIN, boxes: BOXES.slice() } } })], ODDS);
  const r = await bookPost(req([{ id: "71", m: "ou", pick: "Over 2.5" }]), e, now, share(sent));
  ok(r.status === 403 && r.body.error === "not_open" && /no_play:not_listed/.test(r.body.reason) && sent.length === 0,
    "unlisted market is not booked and SportyBet is not asked", r); }

/* display odds of every market come from the main line's own Bangbet row */
{ const kept = { p: ODDS }, leg = (m, pick) => ({ m, pick });
  ok([["ou", "Under 2.5", 1.95], ["btts", "Yes", 1.8], ["dc", "12", 1.6], ["tt", "Home Over 1.5", 2.1], ["tt", "Away Under 1.5", 1.45],
      ["ah", "Home -0.5", 2.0], ["ah", "Away +0.5", 1.75], ["ah", "Away -0.5", 3.1], ["ah", "Home +0.5", 1.35]]
    .every(([m, pick, want]) => displayOdds(leg(m, pick), kept) === want), "display odds per market/main line");
  ok(displayOdds(leg("ou", "Over 2.5"), null) === null && displayOdds(leg("ou", "Over 2.5"), { p: {} }) === null, "missing odds stay missing"); }

/* a refused leg is hunted, left out and named; the code and its odds pass through */
{ S.forget();
  const mk = (id) => ({ game: { value: id }, sure: true, book: { eventId: "sr:match:" + id, marketId: "18", specifier: "total=2.5", outcomeId: "12" } });
  const send = async (part) => { if (part.some((v) => v.game.value === "72")) { const e = new Error("refused"); e.refused = true; throw e; }
    return { code: "SB51", odds: part.map((v) => ({ id: v.game.value, odds: 1.85 })), totalOdds: 1.85 }; };
  const r = await S.run([mk("71"), mk("72")], { send, name: (v) => "game " + v.game.value, sure: () => true });
  ok(r.code === "SB51" && r.legs.length === 1 && r.legs[0].game.value === "71" && /game 72/.test(r.out.join()),
    "refused leg left out and named, the rest booked once", r);
  ok(r.totalOdds === 1.85 && r.odds.length === 1 && r.odds[0].id === "71", "display odds of the booked legs pass through", r); }

/* single tap books on SportyBet directly; Bangbet only on double tap (LOCKED #52) */
{ const page = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  ok(page.includes("Book on SportyBet") && page.includes('"/fb/book"') && page.includes("SportyBet code"), "page books a SportyBet code directly");
  ok(page.includes("BangBook.make") && !page.includes("Book on Bangbet") && !page.includes("ready for the converter"), "Bangbet code on double tap only, no converter on the page");
  ok(page.includes("bangbetOnly") && page.includes("double-tap the same button to book on Bangbet instead"), "double-tap Bangbet is the only Bangbet path");
  ok(/display only/.test(page) && /Bangbet odds/.test(page), "odds are shown beside the code, labelled display only"); }

console.log((fail ? "FAIL" : "PASS") + " sportybet booking: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
