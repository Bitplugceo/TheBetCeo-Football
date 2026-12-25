/* Design: The weekly price report. It reads every finished day file, writes the totals to the run's own page and stores them. It prints no single price.
   CF_TOKEN=... CF_ACC=... R2_BUCKET=... node tools/report.mjs [--write] */
import fs from "fs"; import { PREFIX } from "../worker/lines-sport.js"; import { openStore } from "./r2-store.mjs"; import { report, text } from "./value-core.mjs"; import { dayOf } from "./lines-core.mjs";
const store = openStore(), now = Date.now(), days = (await store.list(PREFIX + "days/")).filter((k) => /\d{4}-\d\d-\d\d\.json\.gz$/.test(k) && k.slice(-18, -8) <= dayOf(now)).sort(), games = [];
for (let i = 0; i < days.length; i += 8) for (const f of await Promise.all(days.slice(i, i + 8).map((k) => store.json(k)))) { if (!f) throw new Error("a day file could not be read"); games.push(...Object.values(f.games || {})); }
const R = report(games, now), out = text(R, days.length); console.log(out); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + "\n");
if (process.argv.includes("--write")) await store.save(PREFIX + "report/" + dayOf(now) + ".json", Object.assign({ v: 1, at: now, days: days.length }, R));
