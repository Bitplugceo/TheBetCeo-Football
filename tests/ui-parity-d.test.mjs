/* Builder D football UI parity round2: learning/report/health/edge gaps.
   Draw + correct score only, no odds shown (#29), existing data only.
   Run: node tests/ui-parity-d.test.mjs */
import fs from "node:fs";
const src = fs.readFileSync(new URL("../app/app.js", import.meta.url), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL:", m); } };
const near = (a, b, m) => ok(a != null && Math.abs(a - b) < 1e-9, m + ": " + a + " vs " + b);
const has = (re, m) => ok(re.test(src), m);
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
const pick = (o) => Object.assign({ id: "1", m: "draw", p: 0.3, x: 3.7, t: 1000, resultStatus: "win", play: false, g: "B" }, o);

/* 1 calibration: exact Brier/ECE from settled chance+result only */
const calibStats = load("calibStats");
ok(!!calibStats, "calibStats helper exists");
if (calibStats) {
  const c = calibStats([pick({ p: 0.5, resultStatus: "win" }), pick({ p: 0.5, resultStatus: "loss" }), pick({ p: 0.9, resultStatus: "pending" }), pick({ p: null, resultStatus: "win" })]);
  ok(c.n === 2, "only settled picks with a chance count: " + c.n);
  near(c.brier, 0.25, "Brier of two 50% picks, one won");
  near(c.ece, 0, "ECE zero when promised equals came in the bucket");
  near(c.winRate, 0.5, "win rate"); near(c.promised, 0.5, "promised rate");
  const d = calibStats([pick({ p: 0.2, resultStatus: "win" }), pick({ p: 0.2, resultStatus: "win" })]);
  near(d.ece, 0.8, "ECE is the promised-vs-came gap");
  ok(calibStats([]).brier === null && calibStats([]).ece === null, "no settled picks: honest nulls, no invented zero");
}
/* calibration score+grade from ECE, withheld when too few */
const calibGrade = load("calibGrade");
ok(!!calibGrade, "calibGrade helper exists");
if (calibGrade) {
  ok(calibGrade(0.01, 500) === "A" && calibGrade(0.03, 500) === "B" && calibGrade(0.2, 500) === "F", "grade follows ECE");
  ok(calibGrade(0.01, 20) === null && calibGrade(null, 500) === null, "too few games or no ECE: no grade invented");
}

/* 2 edge buckets + CLV from stored chance/price/result (b = vs last fair price) */
const edgeBucket = load("edgeBucket");
ok(!!edgeBucket, "edgeBucket helper exists");
if (edgeBucket) {
  ok(edgeBucket(0.01) === "under 2%" && edgeBucket(0.02) === "2% to 4%" && edgeBucket(0.05) === "4% to 6%" && edgeBucket(0.09) === "6% or more", "buckets follow the grade thresholds");
  ok(edgeBucket(null) === null && edgeBucket(NaN) === null, "no edge, no bucket");
}
const clvStats = load("clvStats");
ok(!!clvStats, "clvStats helper exists");
if (clvStats) {
  const c = clvStats([pick({ b: 0.1 }), pick({ b: -0.05 }), pick({ b: null }), pick({})]);
  ok(c.n === 2 && c.good === 1, "only picks measured against the last price count");
  near(c.mean, 0.025, "mean CLV"); near(c.goodRate, 0.5, "share beating the last price");
  ok(clvStats([]).mean === null, "no CLV data: null, not zero");
}

/* 3 win-rate drift: newest settled half vs the half before, withheld when thin */
const driftStats = load("driftStats");
ok(!!driftStats, "driftStats helper exists");
if (driftStats) {
  const many = [];
  for (let i = 0; i < 40; i++) many.push(pick({ t: i, resultStatus: i < 20 ? "loss" : "win" }));
  const d = driftStats(many);
  ok(d && d.n === 20, "drift compares 20 vs 20");
  near(d && d.diff, 1, "drift is recent minus earlier win rate");
  ok(driftStats(many.slice(0, 10)) === null, "too few settled picks: no drift invented");
}

/* 4 price movement: direction counts only, never a price (#29) */
const moveStats = load("moveStats");
ok(!!moveStats, "moveStats helper exists");
if (moveStats) {
  const g = (was, now) => ({ sb: { was, w: [2000, now, 3000] } });
  const m = moveStats([g(3000, 2800), g(2800, 3000), g(null, 3000), { sb: { w: [2000, 3000, 3000] } }, {}]);
  ok(m.moved === 2 && m.shorter === 1 && m.longer === 1, "movement counted by direction: " + JSON.stringify(m));
  ok(!JSON.stringify(m).includes("2800"), "no price value leaves moveStats");
}

/* 5 grading mismatch: stored grade vs grade of stored edge, borderline forgiven */
const gradeMismatch = load("gradeMismatch", "var F = { grade: function (e) { return e >= 0.06 ? 'A' : e >= 0.04 ? 'B' : e >= 0.02 ? 'C' : ''; } }; var edgeOf = function (p) { return p.x > 1 && p.p > 0 && p.p < 1 ? p.x * p.p - 1 : null; };");
ok(!!gradeMismatch, "gradeMismatch helper exists");
if (gradeMismatch) {
  const r = gradeMismatch([pick({ p: 0.3, x: 3.7, g: "B" }), pick({ p: 0.3, x: 3.7, g: "A" }), pick({ p: 0.3, x: null, g: "A" }), pick({ p: 0.5, x: 2.119, g: "B" })]);
  ok(r.checked === 3 && r.bad === 1, "one clear mismatch of three checkable: " + JSON.stringify(r));
}

/* 6 watchdog rows: every check, severity + suggested fix, honest unknowns */
const watchdogRows = load("watchdogRows");
ok(!!watchdogRows, "watchdogRows helper exists");
if (watchdogRows) {
  const bad = watchdogRows({ ece: 0.09, calibN: 400, storageBytes: 6000000, saveFails: 2, stuck: 3, recorder: ["source silent"], gradeBad: 1, gradeChecked: 50 });
  const names = bad.map((r) => r.name).join("|");
  for (const n of ["Calibration drift", "Storage size", "Save failures", "Stuck pending", "Recorder faults", "Grading mismatch"])
    ok(names.includes(n), "watchdog checks " + n);
  ok(bad.every((r) => r.sev && r.fix), "every watchdog row has severity and a suggested fix");
  ok(bad.some((r) => r.sev === "bad"), "real faults are bad, not hidden");
  const clean = watchdogRows({ ece: 0.01, calibN: 400, storageBytes: 1000, saveFails: 0, stuck: 0, recorder: [], gradeBad: 0, gradeChecked: 50 });
  ok(clean.every((r) => r.sev === "ok"), "clean inputs: all ok");
  const none = watchdogRows({});
  ok(none.length >= 6 && none.every((r) => r.sev && r.fix), "absent data still lists checks honestly");
  ok(none.some((r) => /no data|not known|—/i.test(r.detail)), "absent data is said, not zero-filled");
}

/* 7 health light + storage size */
const healthLight = load("healthLight");
ok(!!healthLight, "healthLight helper exists");
if (healthLight) {
  ok(healthLight({ ok: true, wrong: 0, slateAgeMs: 60000, saveBad: false, pin: true }).sev === "ok", "all fine: green");
  ok(healthLight({ ok: true, wrong: 2, slateAgeMs: 60000, saveBad: false, pin: true }).sev !== "ok", "recorder faults: not green");
  ok(healthLight({ ok: false }).sev === "bad", "server silent: red");
  ok(healthLight({}).sev !== "ok", "unknown is never green");
}
const storageSize = load("storageSize");
ok(!!storageSize, "storageSize helper exists");
if (storageSize) {
  ok(storageSize([["a", "12345"], ["bb", "x"]]) === 9, "storage size counts key+value characters");
  ok(storageSize([]) === 0 && storageSize(null) === null, "empty is 0, unreadable is null");
}

/* 8 wiring: tiles, cards, tabs, health rows; save failures counted */
has(/Distinct games/, "learning glance: distinct games tile");
has(/Recorder/, "learning glance: recorder tile, named for the job it reads");
has(/Paused leagues \+ markets|Paused leagues and markets/, "learning glance: paused leagues/markets tile");
has(/Learned changes live|live learned changes/i, "learning glance: live learned changes tile");
has(/Edge buckets/, "report: edge bucket card");
has(/CLV|Against the last price/, "report: CLV card");
has(/Tracker impact/, "report: tracker impact card or honest note");
has(/Overall status/, "health: overall status light");
has(/Storage used/, "health: storage used");
has(/Save failures/, "health: save failure count");
has(/Brier/, "health: Brier");
has(/ECE|calibration error/i, "health: ECE");
has(/Win-rate drift/, "health: win-rate drift");
has(/Last learner run/, "health: last learner run");
has(/\["shadow", "Shadow"\]/, "edge lab: Shadow tab");
has(/\["lines", "Lines"\]/, "edge lab: Lines tab");
has(/Calibration score/, "edge lab: calibration score+grade");
has(/saveFailCount\+\+|saveFailCount \+= 1/, "save failures are counted, not just flagged");
has(/watchdogRows\(/, "watchdog section uses the expanded checks");

/* locked scope */
ok(!/Auto Parlay|autoParlay|parlay/i.test(src.replace(/trackerAutoParlayBtn/g, "")), "no Auto Parlay is added");
has(/draw: "Draw", score: "Correct Score"/, "only draw and correct score markets");
ok(!/moveStats[\s\S]{0,400}two\(|Lines[\s\S]{0,600}sb\.was\)/.test(src), "lines tab shows no odds value");


/* attack round: lines denominator, health unknowns, malformed shadow stats, settler label */
if (moveStats) {
  const gg = (was, now) => ({ sb: { was, w: [2000, now, 3000] } }); const m2 = moveStats([gg(3000, 3000), gg(3000, 2800), { sb: { was: "3000", w: [2000, 2800, 3000] } }, null]);
  ok(m2.moved === 1 && m2.shorter === 1 && !("known" in m2) && !("same" in m2), "only moved games are known: no denominator, no unchanged count: " + JSON.stringify(m2));
}
has(/games with a moved draw price/, "lines tab is labelled by what is actually known");
ok(!/movement today|Unchanged|m\.moved \+ " of "/.test(src), "lines tab claims no today, no unchanged, no moved-of-total");
if (healthLight) {
  ok(healthLight({ ok: true }).sev === "watch", "server ok but the rest unknown: watch, never green");
  ok(healthLight({ ok: true, wrong: 0, slateAgeMs: null, saveBad: false, pin: true }).sev === "watch", "slate age unknown: watch");
  ok(healthLight({ ok: true, wrong: null, slateAgeMs: 60000, saveBad: false, pin: true }).sev === "watch", "recorder faults unknown: watch");
  ok(healthLight({ ok: true, wrong: 0, slateAgeMs: 60000, saveBad: false }).sev === "watch", "PIN state unknown: watch");
  ok(healthLight({ ok: true, wrong: 0, slateAgeMs: 60000, pin: true }).sev === "watch", "save state unknown: watch");
  ok(/unknown|not known/i.test(healthLight({ ok: true }).why), "the unknown is named: " + healthLight({ ok: true }).why);
}
has(/wrong: s\.job && Array\.isArray\(s\.job\.wrong\) \? wrong\.length : null/, "health passes unknown recorder faults as unknown, not zero");
const stats = load("stats");
ok(!!stats, "stats helper exists");
if (stats) {
  const badStats = stats([null, "junk", { resultStatus: "win", p: "0.5", x: "3", b: "0.1" }, { resultStatus: "loss", p: NaN, x: undefined, b: Infinity }, { resultStatus: "win", p: 0.5, x: 3, b: 0.1 }, { resultStatus: "pending", p: 0.5, x: 3, b: null }]);
  ok(!/NaN|Infinity/.test(JSON.stringify(badStats)), "malformed p/x/b: no NaN or Infinity leaves stats: " + JSON.stringify(badStats));
  ok(badStats.n === 3 && badStats.w === 2, "settled win/loss still counted");
  ok(badStats.due === null, "a settled pick without a real chance: promised is unknown, not NaN or a short sum");
  ok(badStats.money === 2 && badStats.beat === 0.1 && badStats.bn === 1 && badStats.good === 1, "money/CLV use only real numbers");
  ok(JSON.stringify(stats(null)) === JSON.stringify({ n: 0, w: 0, due: 0, money: null, beat: null, bn: 0, good: 0 }), "stats(null) does not crash");
  const cleanStats = stats([{ resultStatus: "win", p: 0.4, x: 3, b: 0.1 }, { resultStatus: "loss", p: 0.6, x: 2, b: -0.1 }]);
  ok(cleanStats.due === 1 && cleanStats.money === 0.5 && cleanStats.beat === 0, "clean stats unchanged");
}
ok(!/"Settler"|armed/.test(src), "no settler tile armed by the recorder job");
has(/hourly price job/, "the recorder tile says which job it is");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
