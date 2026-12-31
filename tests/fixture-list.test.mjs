/* LOCKED #40: the games of a day come from SportyBet's or Bangbet's own fixture list, and from nowhere else. */
import { slate, onList, fixtures, OFF_LIST } from "../tools/slate-core.mjs";
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) pass++; else { fail++; console.log("  FAIL " + n + (x === undefined ? "" : " " + JSON.stringify(x))); } };
const HOUR = 36e5, DAY = 24 * HOUR, now = Date.UTC(2026, 11, 30, 12), g = (h, t, x) => Object.assign({ t: now + t, h, a: "Away " + h, hi: 1, ai: 2, li: 5, l: "League", c: "Land" }, x), seen = (ago) => ({ seen: now - ago, s: [Math.round((now - ago) / 6e4)], n: 1 });
const day = { 1: g("Sporty", 3 * HOUR, { sb: seen(5 * 6e4) }), 2: g("Bang", 4 * HOUR, { bb: seen(3 * 6e4) }), 3: g("Results", 5 * HOUR, {}), es4: g("Espn", 6 * HOUR, { es: seen(6e4) }), 5: g("Gone", 7 * HOUR, { sb: seen(30 * HOUR) }), 6: g("GoneOne", 8 * HOUR, { sb: seen(40 * HOUR), bb: seen(HOUR) }), 7: g("Late", 9 * HOUR, { sb: seen(20 * HOUR) }) };
const ids = (d) => slate(new Map([["d", d]]), now, null, null).map((x) => x.id).join();
ok("only SportyBet-listed games (Bangbet-only hidden) are in the list", ids(day) === "1,7", ids(day)); ok("Bangbet-only listing does not keep a game", !onList(day[6], fixtures(new Map([["d", day]]))));
ok("a game that was not seen for a day while the list was read on is off the list", !onList(day[5], { sb: now })); ok("when a bookmaker answers nobody, none of its games is lost for it", onList(day[5], { sb: now - 30 * HOUR })); ok("a day is a day", OFF_LIST === DAY);
ok("the time of the newest list counts: a game moved to another day stands on that day alone", (() => { const l = slate(new Map([["a", { 9: g("Moved", 40 * HOUR, { sb: seen(6e4) }) }]]), now, null, null); return l.length === 1 && l[0].t === now + 40 * HOUR; })());
console.log("fixture list: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
