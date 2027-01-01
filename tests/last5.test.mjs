/* LOCKED #43: form, venue and meetings are the last five only (owner, 31 Dec 2026). */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import * as R from "../tools/ratings-core.mjs"; import * as P from "../tools/past-job.mjs"; import * as S from "../tools/slate-core.mjs";
import { loss } from "../tools/learn-core.mjs"; import { RULES } from "../tools/trust-core.mjs"; import F from "../shared/fb-formula.js"; import DQ from "../shared/data-quality.js";
import "../shared/one-rule.js"; import { stop } from "../worker/book.js"; const ER = globalThis.engineRule;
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
ok(F.MARKETS.join() === "ou,btts,dc,ah,tt" && RULES.need === 500, "five markets and the real-profit 500 stand");
/* DQ gate/presentation follow last five: five is full, four is thin, nothing above five is demanded */
ok(DQ.count(5, 1).join() === "full,1" && DQ.level({ dq: DQ.count(5, 1) }) === "HIGH", "DQ five plus meetings is HIGH");
ok(DQ.count(5, 0).join() === "full,0" && DQ.level({ dq: DQ.count(5, 0) }) === "MEDIUM", "DQ five without meetings is MEDIUM");
ok(DQ.count(4, 1).join() === "thin,1" && DQ.level({ dq: DQ.count(4, 1) }) === "MEDIUM" && DQ.count(4, 0).join() === "thin,0", "DQ four is thin");
ok(DQ.count(3, 1).join() === "insufficient,1" && DQ.count(5, 1, 8).join() === "full,1", "DQ three is insufficient and a wider ask is capped at five");
ok(/5 for each/.test(DQ.why(DQ.count(5, 1))) && /4 \(few\)/.test(DQ.why(DQ.count(4, 1))), "DQ words say five and four");
/* the shared rule itself: nothing beyond five deciding games is asked or counted, however wide a caller asks */
ok(Number.isNaN(ER.need(6)) && ER.need(5) === 3 && ER.count([3, 3, 3, 3, 3, 0, 0, 0, 0], 2.5, "OVER", 9).used === 5, "one-rule need and count stop at five");
/* the formula itself caps fo, ve and me at five: older games behind the five move nothing, even with a proven form weight */
const NOW = Date.now(), MIN = 6e4, HOUR = 36e5;
const fiveRows = Array.from({ length: 5 }, (_, i) => [i, 1, 2, 1, 1]), tailRows = Array.from({ length: 4 }, (_, i) => [9 + i, 1, 9, 0, 1]), nineRows = fiveRows.concat(tailRows);
const gameOf = (rows, fn) => ({ id: "71", t: NOW + 5 * HOUR, c: "England", l: "Premier League", li: "17", h: "A", a: "B", fn, fo: [rows, rows], ve: [rows, rows], me: rows, rt: [1.9, 0.9], sporty: { at: NOW - 5 * MIN, boxes: ["ou","btts","dc","ah-","ah+","tth","tta"] }, bangbet: { at: NOW - 5 * MIN, boxes: ["ou","btts","dc","ah-","ah+","tth","tta"] }, sb: { at: NOW - 5 * MIN, w: [2400, 3700, 3100], t: [2.5, 2150, 1700] }, fair: { k: "es", at: NOW - 5 * MIN, w: [2450, 3300, 2950], t: [2.5, 1950, 1870] } });
const formSettings = Object.assign({}, F.SETTINGS, { form: 0.2 });
ok(JSON.stringify(F.predict(gameOf(nineRows, [5, 5]), formSettings, null, NOW).goals) === JSON.stringify(F.predict(gameOf(fiveRows, [5, 5]), formSettings, null, NOW).goals), "formula fo/ve/me beyond five move no goal number");
ok(JSON.stringify(F.check(gameOf(nineRows, [5, 5]), { market: "ou", pick: "Over 2.5" }, ER)) === JSON.stringify(F.check(gameOf(fiveRows, [5, 5]), { market: "ou", pick: "Over 2.5" }, ER)), "formula check fo/me beyond five count for nothing");
/* booking on the server cuts a stale stored slate the same way the page does, fn counted again from the cut form */
ok(stop({ id: "71", m: "ou", pick: "Over 2.5" }, { games: [gameOf(nineRows, [9, 9])], settings: F.SETTINGS }, { markets: { ou: { state: "shadow" } }, leagues: {} }, NOW, null) === null, "worker book cuts stale fo/ve/me and fn to five");
/* no trace of the old window anywhere, shared/ included */
const T = "t" + "en", badText = new RegExp("last[ _-]?" + "1" + "0|last " + T + "|\\bl" + "1" + "0\\b|fn: \\[" + "1" + "0, ?" + "1" + "0\\]|>= 5 && n <= " + "1" + "0|up to " + "1" + "0 H2H|split.*length === " + "1" + "0|ei" + "ght or more|full " + "[|][|] " + "8", "i");
const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => { const f = d ? d + "/" + e.name : e.name; return e.isDirectory() ? (e.name === ".git" ? [] : walk(f)) : [f]; });
const hits = walk("").filter((f) => /\.(m?js|html|css|md|json|ya?ml|txt)$/.test(f) && f !== "index.html" && !f.startsWith("worker/fb-worker") && badText.test(fs.readFileSync(path.join(root, f), "utf8")));
ok(!hits.length, "no old-window trace anywhere: " + hits.join(", "));
console.log((bad ? "FAIL" : "PASS") + " last5: " + bad + " failed"); process.exit(bad ? 1 : 0);
