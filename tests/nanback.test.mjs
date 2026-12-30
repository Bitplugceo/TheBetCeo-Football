/* Owner order (football): no "Games used" list, "NaN" is the missing-value word, the proven fetch faults, AP/output parity.
   Run: node tests/nanback.test.mjs */
import { APP, PAGE, PARLAY } from "./page-text.mjs";
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url"; import { createRequire } from "module";
import F from "../shared/fb-formula.js"; import * as G from "../tools/games-core.mjs"; import * as S from "../tools/slate-core.mjs";
import { findSame, nameScore } from "../tools/team-names.mjs"; import { LEAGUES } from "../tools/espn-leagues.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
let pass = 0, fail = 0; const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log("  FAIL " + m + (x === undefined ? "" : " — " + JSON.stringify(x))); } },
  eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });
const TV = createRequire(import.meta.url)("../shared/table-view.js");

/* LOCKED #12: 1: Games used UI gone from football page, shared file kept */
{ const app = APP, build = read("parts/ORDER-index.html"), page = read("index.html");
  ok(!/GamesUsed|G\.show/.test(app), "app.js does not call GamesUsed");
  ok(!/games-used/.test(build), "the page does not hold games-used");
  ok(fs.existsSync(path.join(ROOT, "shared/games-used.js")), "shared/games-used.js kept for the other engines");
  ok(!/gamesUsed|GamesUsed/.test(page), "built page has no Games used list"); }

/* LOCKED #13 LOCKED #11: 2: NaN everywhere a value is missing; old dashes still read as missing */
{ eq([TV.num(null), TV.num("x"), TV.edge(null), TV.margin(null, "A", "B"), TV.shown(""), TV.shown("—"), TV.shown("–"), TV.shown("-"), TV.shown("NaN"), TV.shown("2.5")],
    ["NaN", "NaN", "NaN", "NaN", "NaN", "NaN", "NaN", "NaN", "NaN", "2.5"], "table-view missing word is NaN, old dash read as missing");
  const w = TV.why({ grade: "", noPlay: "NO PLAY — x.", required: "" });
  ok(w.includes("Required: NaN"), "why required missing is NaN", w); ok(TV.why({ grade: "" })[0] === "Grade: NO PLAY" && w[0] === "Grade: NO PLAY — x" && TV.why({ grade: "x" })[0] === "Grade: NaN" && APP.includes('TV.why({ grade: d.shown ? d.grade : "",'), "football why grade missing is NaN", w);
  const w2 = TV.why({ grade: "Z", chance: 0.3, required: "—" });
  ok(w2[0].startsWith("Grade: NaN") && w2.includes("Required: NaN"), "why bad grade and dash required are NaN", w2);
  const src = PAGE;
  ok(!/"—"|"–"|>—</.test(src.replace(/[ab] !== "—"/g, "")), "no dash placeholder left in display sources");
  ok(/a !== "—"[^)]*a !== "NaN"/.test(PAGE), "phone sentinel accepts old dash and NaN"); }

/* 3a: kind detection is a hard exclusion, also at the same kickoff */
{ const t = Date.UTC(2026, 11, 26, 15), pool = (h, a, o = {}) => [Object.assign({ id: 1, t, h, a, hn: [h, h], an: [a, a], c: "England", l: "Premier League" }, o)],
    g = (h, a, l = "Premier League", li = "soccer-england-premier-league") => ({ t, h, a, l, li }), hit = (p, x) => { const r = findSame(p, x); return r && r.g.id; };
  eq([hit(pool("Arsenal", "Chelsea"), g("Arsenal U21", "Chelsea U21")),
      hit(pool("Arsenal", "Chelsea"), g("Arsenal WFC", "Chelsea WFC")),
      hit(pool("Real Madrid", "Sevilla", { c: "Spain" }), g("Real Madrid B FC", "Sevilla", "Primera", "soccer-spain-primera")),
      hit(pool("Bayern", "Mainz", { c: "Germany" }), g("Bayern II", "Mainz", "Bundesliga", "soccer-germany-bundesliga")),
      hit(pool("Bayern", "Mainz", { c: "Germany" }), g("Bayern 2 FC", "Mainz", "Bundesliga", "soccer-germany-bundesliga")),
      hit(pool("Ajax", "PSV", { c: "Netherlands" }), g("Ajax Amateurs", "PSV", "Eredivisie", "soccer-netherlands-eredivisie")),
      hit(pool("Real Madrid", "Sevilla", { c: "Spain" }), g("Castilla", "Sevilla", "Primera", "soccer-spain-primera")),
      hit(pool("Barcelona", "Sevilla", { c: "Spain" }), g("Barca Atletic", "Sevilla", "Primera", "soccer-spain-primera")),
      hit(pool("Arsenal U21", "Chelsea U21"), g("Arsenal U21", "Chelsea U21")),
      hit(pool("Arsenal WFC", "Chelsea WFC"), g("Arsenal WFC", "Chelsea WFC")),
      hit(pool("Arsenal", "Chelsea"), g("Arsenal", "Chelsea"))],
    [null, null, null, null, null, null, null, null, 1, 1, 1], "U21/WFC/B FC/II/2/Amateurs/Castilla/Atletic never join the senior game at the same kickoff, their own kind still joins");
  ok(nameScore("Arsenal U21", "Arsenal") < 0 && nameScore("Arsenal WFC", "Arsenal") < 0 && nameScore("Real Madrid B FC", "Real Madrid") < 0, "nameScore kind mismatch is surely another team"); }

/* 3b: formula ODD gate */
{ const odd = (h, a = "Chelsea", l = "Premier League") => F.odd({ c: "England", l, h, a });
  eq([odd("Jong Ajax"), odd("Real Madrid B"), odd("Real Madrid B FC"), odd("Castilla"), odd("Arsenal U21"), odd("Arsenal U9"), odd("Barca Atletic"), odd("Ajax Amateurs"), odd("Arsenal"), odd("Atletico Madrid"), odd("Brighton")],
    [true, true, true, true, true, true, true, true, false, false, false], "ODD gate: jong/b/castilla/u-digit/atletic/amateurs never played, seniors untouched"); }

/* 3c: dedup packGames/addDay/past rows, AET period-aware cutoff, shots dropped after extra time */
{ const ev = (id, st, hs, as, details) => ({ id: String(id), uid: "s:600~l:700~e:" + id, date: "2026-12-20T15:00Z", competitions: [{ status: { type: { name: st } }, details,
      competitors: [{ homeAway: "home", score: String(hs), team: { id: "10", displayName: "Alpha" }, statistics: [{ name: "shotsOnTarget", displayValue: "5" }] },
                    { homeAway: "away", score: String(as), team: { id: "20", displayName: "Beta" }, statistics: [{ name: "shotsOnTarget", displayValue: "3" }] }] }] }),
    goal = (team, value, period, disp) => ({ scoringPlay: true, clock: { value, displayValue: disp }, period: period ? { number: period } : undefined, team: { id: String(team) } });
  /* 90+3 stoppage goal (period 2, clock past 5400) counts; 105' extra-time goal (period 3) does not; shots include extra time so they go */
  const cup = [goal(10, 1380, 1, "23'"), goal(20, 5580, 2, "90'+3'"), goal(10, 6300, 3, "105'")];
  const p = G.packGames({ events: [ev(1, "STATUS_FINAL_AET", 2, 1, cup), ev(1, "STATUS_FINAL_AET", 2, 1, cup), ev(2, "STATUS_FULL_TIME", 1, 0), ev(2, "STATUS_FULL_TIME", 1, 0)] });
  eq(p.rows.map((r) => [r[0], r[5], r[6], r.length]), [[1, 1, 1, 7], [2, 1, 0, 9]], "AET: stoppage goal counts, extra-time goal and shots do not; a game listed twice stands once");
  const files = new Map(); G.addDay(files, "2026-12-20", { rows: [[1, 100, 7, 10, 20, 1, 1], [1, 100, 7, 10, 20, 1, 1], [2, 101, 7, 10, 20, 0, 0]], teams: {} });
  G.addDay(files, "2026-12-20", { rows: [[2, 101, 7, 10, 20, 0, 0], [3, 102, 7, 10, 20, 2, 2]], teams: {} });
  eq(files.get("2026-12").rows.map((r) => r[0]), [1, 2, 3], "addDay dedups inside the day and against what stands");
  eq(typeof G.dedupRows, "function", "past rows have one dedup");
  if (G.dedupRows) eq(G.dedupRows([[1, 5], [2, 6], [1, 5], [3, 7]]).map((r) => r[0]), [1, 2, 3], "dedupRows keeps each past game once"); }

/* 3d: slate duplicate es; cb: only the bookmaker that was taken out listed it */
{ const t0 = Date.UTC(2026, 11, 26, 12), t = t0 + 3 * 36e5,
    day = { 501: { t, h: "Arsenal", a: "Chelsea", c: "England", l: "Premier League", li: 17, sb: { seen: t0, s: [Math.round(t0 / 6e4)] } },
            cb9: { t, h: "Arsenal", a: "Chelsea FC", c: "", l: "Premier League", li: "soccer-england-premier-league" },
            es9: { t, h: "Arsenal", a: "Chelsea", c: "England", l: "English Premier League", li: "soccer-england-eng-1" },
            cb10: { t, h: "Liverpool", a: "Everton", c: "", l: "Premier League", li: "soccer-england-premier-league" },
            es10: { t, h: "Liverpool", a: "Everton", c: "England", l: "English Premier League", li: "soccer-england-eng-1" } },
    out = S.slate(new Map([["d", day], ["d2", { 501: day[501] }]]), t0, null);
  eq(out.map((g) => g.id).sort(), ["501"], "slate: a game that only ESPN has is not in the list (LOCKED #40), an es copy stands once, a cb one not at all, same id in two day files once"); }

/* 3e: Jamaica league known; season name-match form for unjoined games */
{ ok(LEAGUES.has(8347) && /jamaica/i.test(LEAGUES.get(8347).land + LEAGUES.get(8347).name), "ESPN Jamaica league 8347 is in the list", LEAGUES.get(8347));
  const P = await import("../tools/past-job.mjs");
  eq(typeof P.formByName, "function", "past-job can fill form by season team names");
  if (P.formByName) {
    const form2 = new Map([[11, [[100, 12, 1, 2, 1]]], [12, [[100, 11, 0, 1, 2]]]]), names = { 11: "Waterhouse", 12: "Arnett Gardens" },
      met = (a, b) => [[90, 1, 1, 1]];
    const got = P.formByName([["cb1", { h: "Waterhouse FC", a: "Arnett Gardens", t: 1 }], ["cb2", { h: "Unknown", a: "Arnett Gardens", t: 1 }]], form2, names, met);
    ok(got.cb1 && got.cb1.fo[0].length === 1 && got.cb1.fo[1].length === 1 && got.cb1.me.length === 1 && !got.cb2, "unjoined game gets season form by name, unknown team gets none", got);
  } }

/* 4: AP/output parity in the built page sources */
{ const app = APP;
  ok(/↳/.test(PARLAY) && /apWin/.test(PARLAY) && /conf-/.test(app), "AP subrow repeats with ↳, Win% cell is apWin, grade carries conf class");
  ok(/p\.list\.forEach/.test(app) && /p\.list\.filter/.test(PARLAY) && /AUTO PARLAY/.test(PARLAY), "five markets in output and Auto Parlay");
  ok(/#\s*" \+ \(i \+ 1\)|rank/.test(app), "AP rows carry their rank number");
  ok(/required: "edge " \+/.test(app) && /edge: edgeText\(d\)/.test(app) && TV.why({ grade: "B", required: "edge 2%", edge: "3" }).some((x) => x === "Required: edge 2%"), "why box shows edge and Required");
  ok(/apFooter/.test(PAGE) && /apSeg|fb-seg/.test(app + PAGE), "AP footer slip and segmented settings controls stand"); }

console.log((fail ? "FAIL" : "PASS") + " nanback: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
