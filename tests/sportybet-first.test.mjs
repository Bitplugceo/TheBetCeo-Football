/* LOCKED #46: SportyBet-first, chosen by the owner, see LOCKED-NOTES.md. */
/* SportyBet-first (owner order 31 Dec 2026): she only plays on SportyBet. The SportyBet
   catalogue is seen first; Bangbet/Superbet only fill lines/prices for listed games/markets.
   Not listed, or catalogue stale, is NO PLAY. Made-up games, no network. */
import F from "../shared/fb-formula.js";
let pass = 0, fail = 0; const ok = (c, m, d) => { if (c) pass++; else { fail++; console.log("FAIL " + m + (d !== undefined ? " | " + JSON.stringify(d).slice(0, 400) : "")); } };
const MIN = 6e4, HOUR = 36e5, now = 1798300000000;
const open = { markets: Object.fromEntries(["ou", "btts", "dc", "ah", "tt"].map((m) => [m, { state: "open" }])), leagues: {} };
const mkAll = { btts: { yes: 2100, no: 1700 }, dc: { "1X": 1600, "X2": 1700, "12": 1500 }, ah: { "home-0.5": 2600, "away+0.5": 1500 }, tt: { "home-over-1.5": 2300, "home-under-1.5": 1600, "away-over-1.5": 2700, "away-under-1.5": 1450 } };
const game = (o = {}) => Object.assign({ id: "61000001", t: now + 5 * HOUR, c: "England", l: "Premier League", li: "17", h: "Home FC", a: "Away FC", fn:[5,5],rt:[1.9,0.9],sporty:{at:now-5*6e4,boxes:["ou","btts","dc","ah-","ah+","tth","tta"]},bangbet:{at:now-5*6e4,boxes:["ou","btts","dc","ah-","ah+","tth","tta"]},
  sb: { at: now - 10 * MIN, w: [2400, 3700, 3100], t: [2.5, 2150, 1700], mk: mkAll },
  fair: { k: "es", at: now - 12 * MIN, w: [2450, 3300, 2950], t: [2.5, 1950, 1870] } }, o);
const say = (o) => F.predict(game(o), null, open, now);

/* catalogue: explicit SportyBet boxes, and derived from per-box source tags */
ok(typeof F.sportyCatalogue === "function" && typeof F.sportyGuard === "function", "catalogue and guard exist");
{ const c = F.sportyCatalogue(game()); ok(c.known && c.listed("ou") && c.listed("dc") && c.listed("btts"), "plain SportyBet read: its boxes are listed", c); }
{ const g = game({ sporty: undefined }); g.sb = Object.assign({}, g.sb, { by: { ou: "bb", dc: "sb", btts: "bb" }, ats: { sb: now - 30 * MIN, bb: now - 10 * MIN } });
  const c = F.sportyCatalogue(g); ok(c.known && !c.listed("ou") && c.listed("dc") && !c.listed("btts"), "Bangbet-filled box is not SportyBet-listed", c.boxes); }
{ const g = game({ sporty: { at: now - 5 * MIN, boxes: ["w", "dc"] } }); const c = F.sportyCatalogue(g);
  ok(c.known && c.listed("dc") && !c.listed("ou") && !c.listed("tt"), "explicit catalogue wins over merged boxes", c.boxes); }
ok(!F.sportyCatalogue({}).known && !F.sportyCatalogue(null).known, "no SportyBet read: catalogue unknown, never invented");

/* predict: listed plays, not listed is NO PLAY with plain reason, no shadow/ap leg */
{ const p = say({}); ok(p.markets.ou.play && p.markets.ou.bookable === true && /Bookable on SportyBet/.test(p.markets.ou.bookableLabel), "listed market bookable and plays", p.markets.ou); }
{ const p = say({ sporty: { at: now - 5 * MIN, boxes: ["w", "dc"] } });
  ok(!p.markets.ou.play && !p.markets.ou.ap && !p.markets.ou.rule && !p.markets.ou.grade && p.markets.ou.why[0] === "not_listed" && /not offered on SportyBet/.test(p.markets.ou.why[1]), "not listed: NO PLAY, no shadow leg", p.markets.ou);
  ok(p.markets.ou.bookable === false && /Not offered on SportyBet/.test(p.markets.ou.bookableLabel), "not listed label", p.markets.ou.bookableLabel);
  ok(p.markets.dc.bookable === true, "listed dc stays bookable"); }
{ const g = game({ sporty: undefined }); g.sb = Object.assign({}, g.sb, { by: { ou: "bb" }, ats: { sb: now - 30 * MIN, bb: now - 10 * MIN } });
  const p = F.predict(g, null, open, now); ok(p.markets.ou.why[0] === "not_listed" && !p.markets.ou.ap, "Bangbet-only OU box never becomes a pick", p.markets.ou.why); }

/* stale catalogue (rate-limit cache too old) is NO PLAY even with fresh Bangbet fill */
{ const p = say({ sporty: { at: now - 91 * MIN, boxes: ["w", "ou", "btts", "dc", "ah-", "ah+", "tth", "tta"] } });
  ok(p.list.every((m) => !m.play && !m.ap && m.why[0] === "sporty_stale"), "stale catalogue: every market NO PLAY", p.list.map((m) => m.why)); }
{ const p = say({ sporty: { at: now - 89 * MIN, boxes: ["w", "ou", "btts", "dc", "ah-", "ah+", "tth", "tta"] } });
  ok(p.markets.ou.bookable === true, "catalogue inside freshness still counts"); }

/* fill-only merge: Bangbet completes listed boxes, never introduces a market */
{ const base = { at: now - 30 * MIN, w: [2400, 3700, 3100], sporty: { at: now - 30 * MIN, boxes: ["w", "dc"] }, mk: { dc: { "1X": 1600, "X2": 1700, "12": 1500 } } };
  const add = { k: "bb", at: now - 5 * MIN, w: [2450, 3300, 2950], t: [2.5, 2150, 1700], mk: mkAll };
  const m = F.newest(base, add);
  ok(m.mk && m.mk.dc && !m.mk.btts && !m.mk.tt && !m.t && m.bangbet.boxes.includes("ou"), "Bangbet lines identified; unlisted boxes dropped from merge, stamp keeps its lines", m);
  ok(m.sporty && m.sporty.boxes.join() === "w,dc", "catalogue survives fill merge", m.sporty); }
{ const base = { at: now - 30 * MIN, w: [2400, 3700, 3100], sporty: { at: now - 30 * MIN, boxes: ["w", "ou"] }, t: [2.5, 2000, 1800] };
  const m = F.newest(base, { k: "bb", at: now - 5 * MIN, w: [2450, 3300, 2950], t: [2.5, 2150, 1700] });
  ok(m.t && m.t[1] === 2150 && m.by.ou === "bb", "Bangbet line inside listed OU box (odds transient identification)", m); }
{ const m = F.newest(null, { k: "sb", at: now - 5 * MIN, w: [2400, 3700, 3100], t: [2.5, 2150, 1700], mk: { dc: mkAll.dc } });
  ok(m.sporty && m.sporty.at === now - 5 * MIN && m.sporty.boxes.includes("ou") && m.sporty.boxes.includes("dc") && !m.sporty.boxes.includes("btts"), "SportyBet read stamps its own catalogue", m.sporty); }

/* guard: cache first, spacing, daily budget, refusal backoff stops calling */
{ const g = F.sportyGuard({ dailyCap: 2, spacingMs: 600000, ttlMs: 240000, backoffMs: 900000 });
  ok(g.shouldCall(now, now - 60000).why === "cache", "fresh cache: no call");
  ok(g.shouldCall(now, now - 300000).call === true, "stale cache: call allowed");
  g.recordCall(now); ok(g.shouldCall(now + 60000, null).why === "spacing", "spacing respected");
  g.recordRefusal(now + 700000); const b = g.shouldCall(now + 800000, null);
  ok(b.call === false && b.why === "backoff" && b.retryAt > now + 800000, "refusal: stop calling until window", b);
  g.recordOk(); g.recordCall(now + 2000000);
  ok(g.shouldCall(now + 3000000, null).why === "budget", "daily budget caps calls"); }

console.log((fail ? "FAIL" : "PASS") + " sportybet-first: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
