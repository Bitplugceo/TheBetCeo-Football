/* Saved-prediction correction to LOCKED #48: old price-rule rows are re-evaluated on the
   percentage edge, price fields removed, correction date marked, settlement preserved. */
import F from "../shared/fb-formula.js";
import { record } from "../tools/slate-core.mjs";
import { compact, picksOf, regradeRecord } from "../tools/engine-job.mjs";
import { numbers } from "../tools/trust-core.mjs";
import { cleanPick } from "../worker/picks.js";
let pass = 0, fail = 0; const ok = (c, m, d) => { if (c) pass++; else { fail++; console.log("FAIL " + m + (d !== undefined ? " | " + JSON.stringify(d).slice(0, 300) : "")); } };
const now = Date.UTC(2027, 0, 2, 12), before = Date.UTC(2026, 11, 31, 12);
/* shadow leg with saved projection: 2.65 total is 6% over 2.5, below the 8% need */
{ const r = F.regradeSaved({ pick: "Over 2.5", p: 0.55, x: 1.9, e: 0.045, g: "B", play: 1, at: before, hand: { st: "win", r: "2-1", at: before + 864e5 } }, { market: "ou", goals: [1.5, 1.15], now });
  ok(!("x" in r) && r.correctedAt === now && r.regradedAt === now, "price removed, correction date marked", r);
  ok(r.regrade === "fail" && r.rulePass === 0 && r.g === "" && r.play === 0 && /passed_before_failed_now/.test(r.regradeWhy), "passed before, failed now is said", r);
  ok(r.hand.st === "win" && r.hand.r === "2-1" && r.wasGrade === "B" && r.wasPlay === 1, "original settlement and grade preserved", r);
  const again = F.regradeSaved(r, { market: "ou", goals: [1.5, 1.15], now: now + 864e5 });
  ok(again.correctedAt === now, "correction is idempotent, date stands", again); }
/* passing row keeps play, grade from % edge */
{ const r = F.regradeSaved({ pick: "Over 2.5", p: 0.6, x: 1.8, e: 0.08, g: "C", play: 1, at: before }, { market: "ou", goals: [1.8, 1.2], now });
  ok(r.regrade === "pass" && r.play === 1 && r.g === "A" && Math.abs(r.e - 20) < 0.01 && Math.abs(r.u - 0.5) < 0.01, "passing shadow regraded on % edge", r); }
/* tracked btts: edge from chance alone; tracked ou without projection: unproven, EV deleted */
{ const b = F.regradeSaved({ m: "btts", pick: "Yes", p: 0.52, x: 2.0, e: 0.04, g: "B", play: 1, at: before }, { now });
  ok(b.regrade === "fail" && b.e === 2 && b.need === 5, "btts tracked regraded from chance", b);
  const u = F.regradeSaved({ m: "ou", pick: "Over 2.5", p: 0.6, x: 1.8, e: 0.08, g: "B", play: 1, at: before }, { now });
  ok(u.regrade === "unproven_no_projection" && !("e" in u) && !("x" in u) && u.g === "B" && u.play === 1, "no projection: unproven, not invented", u); }
/* SportyBet not-listed proof fails the market; unknown catalogue is said, not guessed */
{ const r = F.regradeSaved({ pick: "Yes", p: 0.7, x: 1.5, g: "A", play: 1, at: before }, { market: "btts", now, catalogueBoxes: ["ou"], bangbetBoxes: ["btts"] });
  ok(r.regrade === "fail" && /not_listed_sportybet/.test(r.regradeWhy), "market not on SportyBet fails", r);
  const u = F.regradeSaved({ pick: "Yes", p: 0.7, x: 1.5, g: "A", play: 1, at: before }, { market: "btts", now });
  ok(u.regradeCatalogue === "unknown_saved_row" && u.regrade === "pass", "unknown catalogue labelled", u); }
/* new-rule row is not marked corrected */
{ const r = F.regradeSaved({ pick: "Over 2.5", p: 0.6, e: 20, u: 0.5, g: "B", play: 1, at: now }, { market: "ou", now });
  ok(!r.correctedAt && r.e === 20, "new-rule row untouched", r); }
/* record(): old shadow/shown/brain/last-look rows corrected, score preserved */
{ const g = { t: before + 3600e3, h: "A", a: "B", l: "L", c: "C", li: "17", r: { ft: [2, 1] } };
  const row = { t: g.t, h: "A", a: "B", l: "L", c: "C", li: "17", end: 1, r: [2, 1],
    ou: { at: before, pick: "Over 2.5", p: 0.55, x: 1.9, e: 0.045, g: "B", play: 1, f: "fb-2.0" },
    bou: { at: before, pick: "Over 2.5", p: 0.55, x: 1.9, e: 0.045, g: "B", play: 0, brain: 1 },
    sh: { ou: { at: before, pick: "Over 2.5", p: 0.55, x: 1.9, e: 0.045, g: "B", play: 1 } },
    p: { at: Math.round(before / 6e4), k: "es", w: [0.4, 0.3, 0.3], z: [1.5, 1.15], fw: [2000, 3000, 4000], mk: { ou: { pick: "Over 2.5", p: 0.55, x: 1.9, e: 0.045, why: "price" } } } };
  const o = record(structuredClone(row), "1", g, now, { settings: { v: 1 }, trust: null });
  ok(o.ou.regrade === "fail" && !("x" in o.ou) && o.ou.correctedAt === now, "shadow leg corrected", o.ou);
  ok(o.bou.correctedAt === now && o.sh.ou.correctedAt === now && o.p.mk.ou.correctedAt === now && !("fw" in o.p), "brain/shown/last-look corrected, fair price removed", [o.bou, o.sh, o.p]);
  ok(JSON.stringify(o.r) === "[2,1]", "settlement score preserved", o.r);
  const c = compact("1", o, o.p.z);
  ok(c.ou.won === true && c.ou.correctedAt === now && !("x" in c.ou) && !("b" in c.ou), "compact keeps won, drops price", c.ou);
  const ps = picksOf("1", o);
  ok(ps.length && ps[0].correctedAt === now && ps[0].st === "win" && !("x" in ps[0]), "picks output corrected, settlement stands", ps); }
/* settled record month row: ratings goals labelled, won preserved, numbers never NaN */
{ const r = regradeRecord({ id: "1", t: before, li: "17", z2: [1.8, 1.2], fw: [1], r: [2, 1],
    ou: { pick: "Over 2.5", p: 0.6, x: 1.8, b: 0.02, e: 0.08, g: "C", play: 1, won: true, void: false, at: before } }, now);
  ok(r.ou.regrade === "pass" && r.ou.regradeGoals === "ratings_goals" && r.ou.won === true && !("x" in r.ou) && !("fw" in r), "record row corrected", r);
  const n = numbers([r.ou]);
  ok(n.n === 1 && n.won === 1 && !("money" in n) && !("beat" in n), "learner numbers carry no money/beat (LOCKED #50)", n); }
/* server tracked pick: new shape accepted without price, old shape corrected, hand stands */
{ const t = now + 864e5, base = { id: "9", t, m: "btts", pick: "Yes", p: 0.7, h: "A", a: "B", at: now - 3600e3 };
  const fresh = cleanPick(Object.assign({}, base, { e: 20, u: 0.2, g: "A", play: true, f: "fb-3.0" }), now);
  ok(fresh && !("x" in fresh) && fresh.e === 20, "new tracked pick needs no price", fresh);
  const old = cleanPick(Object.assign({}, base, { at: before, t: before + 864e5, x: 1.5, e: 0.05, g: "B", play: true, hand: { st: "loss", r: "0-0", at: before + 864e5 } }), now);
  ok(old && !("x" in old) && old.correctedAt === now && old.hand.st === "loss" && old.regrade === "pass", "old tracked pick corrected, hand settlement preserved", old); }
console.log((fail ? "FAIL" : "PASS") + " saved regrade: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
