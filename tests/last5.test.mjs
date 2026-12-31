/* LOCKED #41: form, venue and meetings are the last five only (owner, 31 Dec 2026). */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import * as R from "../tools/ratings-core.mjs"; import * as P from "../tools/past-job.mjs"; import * as S from "../tools/slate-core.mjs";
import { loss } from "../tools/learn-core.mjs"; import { RULES } from "../tools/trust-core.mjs"; import F from "../shared/fb-formula.js"; import DQ from "../shared/data-quality.js";
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("  FAIL " + m); } };
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
/* 14 recent games for team 1 (home) v team 2, newest last in the rows */
const rows = Array.from({ length: 14 }, (_, i) => [i, 100000 + i * 10080, 7, 1, 2, i % 3, 1]);
ok(R.forms(rows).get(1).length === 5 && R.forms(rows, 99).get(1).length === 5, "form is capped at five even when more is asked");
ok(R.forms(rows).get(1)[0][0] === 100000 + 13 * 10080, "form is newest first");
ok(R.venueForms(rows, 99).get(1)[0].length === 5 && R.venueForms(rows, 99).get(2)[1].length === 5, "venue is capped at five");
ok(R.meetings(rows, [[1, 2]])(1, 2).length === 5, "meetings are capped at five");
const many = Array.from({ length: 9 }, (_, i) => [9000 - i * 10080, 1, 2, 0]);
ok(P.mergeForm(many, [], 99).length === 5 && P.mergeForm(many, []).length === 5, "merged form is capped at five");
/* a stale stored slate with longer lists is cut before the formula, the rule and the page see it */
const stale = { fo: [many, many], ve: [many, many], me: many };
const snap = S.snapshot("1", { t: 9999999999999, h: "H", a: "A" }, Date.now(), { forms: () => stale });
ok(snap.fo.every((l) => l.length === 5) && snap.ve.every((l) => l.length === 5) && snap.me.length === 5 && snap.fn.join() === "5,5", "snapshot cuts stale lists to five: " + JSON.stringify(snap.fn));
ok(loss({ fn: [6, 5], fo: [many, many], ve: [[], []], me: many, r: [2, 1] }, F.SETTINGS) === null, "learner refuses a record counted over more than five");
ok(F.MARKETS.join() === "ou,btts,dc,ah,tt" && RULES.need === 300, "five markets and shadow 300 stand");
/* DQ gate/presentation follow last five: five is full, four is thin, nothing above five is demanded */
ok(DQ.count(5, 1).join() === "full,1" && DQ.level({ dq: DQ.count(5, 1) }) === "HIGH", "DQ five plus meetings is HIGH");
ok(DQ.count(5, 0).join() === "full,0" && DQ.level({ dq: DQ.count(5, 0) }) === "MEDIUM", "DQ five without meetings is MEDIUM");
ok(DQ.count(4, 1).join() === "thin,1" && DQ.level({ dq: DQ.count(4, 1) }) === "MEDIUM" && DQ.count(4, 0).join() === "thin,0", "DQ four is thin");
ok(DQ.count(3, 1).join() === "insufficient,1" && DQ.count(5, 1, 8).join() === "full,1", "DQ three is insufficient and a wider ask is capped at five");
ok(/5 for each/.test(DQ.why(DQ.count(5, 1))) && /4 \(few\)/.test(DQ.why(DQ.count(4, 1))), "DQ words say five and four");
/* no trace of the old window anywhere, shared/ included */
const T = "t" + "en", badText = new RegExp("last[ _-]?" + "1" + "0|last " + T + "|\\bl" + "1" + "0\\b|fn: \\[" + "1" + "0, ?" + "1" + "0\\]|>= 5 && n <= " + "1" + "0|up to " + "1" + "0 H2H|split.*length === " + "1" + "0|ei" + "ght or more|full " + "[|][|] " + "8", "i");
const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => { const f = d ? d + "/" + e.name : e.name; return e.isDirectory() ? (e.name === ".git" ? [] : walk(f)) : [f]; });
const hits = walk("").filter((f) => /\.(m?js|html|css|md|json|ya?ml|txt)$/.test(f) && f !== "index.html" && !f.startsWith("worker/fb-worker") && badText.test(fs.readFileSync(path.join(root, f), "utf8")));
ok(!hits.length, "no old-window trace anywhere: " + hits.join(", "));
console.log((bad ? "FAIL" : "PASS") + " last5: " + bad + " failed"); process.exit(bad ? 1 : 0);
