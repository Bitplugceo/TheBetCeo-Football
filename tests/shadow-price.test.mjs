/* LOCKED #38: a prediction that is saved without a price of its own gets the price of another bookmaker at exactly the same market, line and side, with that bookmaker's name and the age of the price.
   It is for the shadow measurement only: no bookmaker is asked for it, no line and no pick changes, no phone gets it. Made-up games and prices.
   Run: node tests/shadow-price.test.mjs */
import { shadowAsks } from "../tools/engine-job.mjs"; import { shadowPrices, BOOKS_PREFIX } from "../worker/books.js"; import fs from "fs";
const now = Date.now(), H = 36e5, M = 6e4, kept = (id, p, o) => JSON.stringify(Object.assign({ v: 1, book: "bangbet", id: String(id), at: now - 12 * M, start: now + 2 * H, home: "Red Lions", away: "Blue Tigers", p }, o));
let pass = 0, fail = 0; const ok = (n, c, d) => { if (c) pass++; else { fail++; console.log("FAIL " + n + (d !== undefined ? " | " + JSON.stringify(d).slice(0, 500) : "")); } };
let asked = 0; globalThis.fetch = async () => { asked++; throw new Error("nobody is asked"); };
const files = { [BOOKS_PREFIX + "bangbet/9.json"]: kept(9, { "18|2.5": [1.85, 2.02], "10|": [1.3, 1.33, 1.9], "11|": [1.6, 2.4], "16|0.5": [1.45, 2.7], "16|-0.5": [2.6, 1.5], "20|1.5": [2.2, 1.66], "29|": [1.8, 1.95] }) }, bucket = { get: async (k) => (files[k] ? { text: async () => files[k] } : null) };
const p = (pick, o) => Object.assign({ pick, x: null, p: 0.6, why: "no_price_market" }, o), look = async (sh, o) => { const x = Object.assign({ t: now + 2 * H, h: "Red Lions", a: "Blue Tigers", sh }, o), l = shadowAsks("9", x, now); await shadowPrices(bucket, l, now); return x.sh; };
const a = await look({ ou: p("Under 2.5"), btts: p("Yes"), dc: p("X2"), ah: p("Away -0.5"), tt: p("Away Over 1.5") });
ok("total, both teams to score, double chance, handicap, team total: the right line and side", a.ou.shadowPrice.price === 2.02 && a.btts.shadowPrice.price === 1.8 && a.dc.shadowPrice.price === 1.9 && a.ah.shadowPrice.price === 2.7 && a.tt.shadowPrice.price === 2.2, a);
ok("the bookmaker and the age are noted, and SportyBet's own price stays empty", a.ou.shadowPrice.book === "bangbet" && a.ou.shadowPrice.ageMs >= 12 * M && a.ou.x === null, a.ou);
const b = await look({ dc: p("DNB Away"), ah: p("Home -0.5"), ou: p("Over 2.5", { x: 1.9, why: "old" }), btts: p("No", { x: 1.9, why: "value" }), tt: p("Home Over 1.5") });
ok("draw no bet and the home handicap", b.dc.shadowPrice.price === 2.4 && b.ah.shadowPrice.price === 2.6, b); ok("an old price of SportyBet counts as none, a fresh one is left alone", b.ou.shadowPrice.price === 1.85 && b.ou.x === 1.9 && !("shadowPrice" in b.btts), b); ok("a line nobody shows has no price, and says why", b.tt.shadowPrice.reason === "LINE_NOT_LISTED");
ok("a game that has begun is not looked at", !("shadowPrice" in (await look({ ou: p("Over 2.5") }, { t: now - M })).ou));
ok("the hourly job does it before it stores the day", (() => { const s = fs.readFileSync(new URL("../tools/engine-job.mjs", import.meta.url), "utf8"), i = s.indexOf("await shadowPrices(bucket"); return i > 0 && i < s.indexOf("for (const d of changed) await store.save(K.shadow(d)"); })());
ok("no bookmaker was asked", asked === 0, asked);
console.log(`shadow price tests: ${pass} passed, ${fail} failed`); if (fail) process.exit(1);
