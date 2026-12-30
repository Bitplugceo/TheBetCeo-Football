/* Design: Bangbet's answer for one football game (worker/books.js) in the words of this engine, for the hourly job (tools/lines-core.mjs) and for a game that is opened (/fb/now). Prices x1000.
   Its numbers are SportyBet's: 1 home, draw, away    18 over/under goals    10 double chance (1X, 12, X2)    11 draw no bet    16 handicap, its line is the home team's    19, 20 team totals    29 both score */
const P = (x) => (typeof x === "number" && x > 1 && Number.isFinite(x) ? Math.round(x * 1000) : 0);
export function boxesOf(prices) {
  const p = prices && typeof prices === "object" ? prices : {}, row = (k, n) => (Array.isArray(p[k]) && p[k].length === n ? p[k].map(P) : null), out = { mk: {} }, two = (box, k, names) => { const r = row(k, 2); if (r) out.mk[box] = Object.assign(out.mk[box] || {}, { [names[0]]: r[0], [names[1]]: r[1] }); };
  const w = row("1|", 3); if (w) out.w = w;
  const ol = Object.keys(p).filter((k) => /^18\|\d+(\.\d+)?$/.test(k)).map((k) => [Number(k.slice(3)), ...(row(k, 2) || [0, 0])]).sort((a, b) => a[0] - b[0]); if (ol.length) out.ol = ol;
  const t = ol.find((x) => x[0] === 2.5 && x[1] && x[2]); if (t) out.t = t;
  const dc = row("10|", 3); if (dc) out.mk.dc = { "1X": dc[0], 12: dc[1], X2: dc[2] };
  two("btts", "29|", ["yes", "no"]); two("dnb", "11|", ["home", "away"]); two("ah", "16|-0.5", ["home-0.5", "away+0.5"]); two("ah", "16|0.5", ["home+0.5", "away-0.5"]);
  two("tt", "19|1.5", ["home-over-1.5", "home-under-1.5"]); two("tt", "20|1.5", ["away-over-1.5", "away-under-1.5"]); return out;
}
/* one kept answer as the formula reads it (newest, withRead in shared/fb-formula.js), or null when it names the two teams the other way round */
export function readOf(kept, game) { if (!kept || !(kept.at > 0) || (game && game.h && kept.home === game.a && kept.away === game.h)) return null; const b = boxesOf(kept.p); return { k: "bb", at: kept.at, w: b.w, t: b.t, mk: b.mk }; }
