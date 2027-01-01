/* LOCKED #48: price report/value/closing deleted. Team names and the clock jobs stay. */
import { findSame } from "../tools/team-names.mjs"; import * as K from "../tools/market.mjs"; import { late } from "../tools/clock.mjs"; import { JOBS } from "../tools/clock-jobs.mjs"; import fs from "fs";
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL:", m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ": " + JSON.stringify(a));
ok(!fs.existsSync(new URL("../tools/value-core.mjs", import.meta.url)), "value-core deleted");
ok(!("closeReport" in K) && !("attach" in K) && !("closeText" in K), "closing comparison deleted");
eq([K.season(Date.UTC(2026, 11, 26)), K.season(Date.UTC(2027, 6, 1))], ["2627", "2728"], "season folder for results files");
/* the names. Checked by hand on 1,289 real games of two sources (18 leagues, autumn 2025): 1,284 joined, none wrong */
{ const x = (id, h, a, c, t = 0, o = {}) => Object.assign({ id, t, h, a, hn: [h, h], an: [a, a], c, l: "League" }, o), G = (h, a, li, t = 0) => ({ t, h, a, l: "L", li }), hit = (pool, g) => { const r = findSame(pool, g); return r && r.g.id; };
  const pool = [x(1, "Manchester United", "Everton", "England"), x(2, "Manchester City", "Fulham", "England"), x(3, "Bayern München", "Mainz 05", "Germany"), x(4, "Liverpool FC", "Danubio", "Uruguay"), x(5, "Chelsea", "Arsenal", "England", 0, { w: 1, l: "WSL Women" }), x(6, "Jong Ajax", "Den Bosch", "Netherlands"), x(7, "Inter", "Roma", "Italy")];
  eq([hit(pool, G("Man United", "Everton FC", "soccer-england-premier-league")), hit(pool, G("Man City", "Fulham FC", "soccer-england-premier-league")), hit(pool, G("Bayern Munich", "FSV Mainz", "soccer-germany-bundesliga")), hit(pool, G("Inter Milano", "AS Roma", "soccer-italy-serie-a"))], [1, 2, 3, 7], "the same clubs");
  eq([hit(pool, G("Liverpool", "Dagenham", "soccer-england-premier-league")), hit(pool, G("Chelsea", "Arsenal", "soccer-england-premier-league")), hit(pool, G("Ajax", "Den Bosch", "soccer-netherlands-eredivisie")), hit(pool, G("Manchester United U21", "Everton U21", "soccer-england-premier-league-2", 36e5))], [null, null, null, null], "another country, the women, the second team, the juniors are not the same"); }

{ const now = Date.UTC(2026, 11, 26, 12), run = (h, c = "success") => ({ created_at: new Date(now - h * 36e5).toISOString(), status: "completed", conclusion: c }); eq([late(JOBS["report.yml"], [run(160)], now), late(JOBS["report.yml"], [run(169)], now), late(JOBS["clock.yml"], [run(1)], now), late(JOBS["clock.yml"], [run(2)], now)], [false, true, false, true], "the clock's jobs"); }
console.log((fail ? "FAIL" : "PASS") + " value: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
