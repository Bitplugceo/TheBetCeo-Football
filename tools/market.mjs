/* Design: A second fair price, from outside. Cloudbet shows most football games without a price (seen on 25 December 2026: 29 of 222 open) and ESPN's are one bookmaker's, so the report also uses
   the free result files of football-data.co.uk: 22 leagues, each game with the closing prices of the Betfair Exchange and the average of about seven bookmakers.
   They come after the game, so they measure and never pick. A game is taken only when the teams, the start and the score after ninety minutes all agree. */
import { findSame } from "./team-names.mjs"; import { fair, RULE } from "./value-core.mjs";
export const DIVS = { E0: "England", E1: "England", E2: "England", E3: "England", EC: "England", SC0: "Scotland", SC1: "Scotland", SC2: "Scotland", SC3: "Scotland", D1: "Germany", D2: "Germany", I1: "Italy", I2: "Italy", SP1: "Spain", SP2: "Spain", F1: "France", F2: "France", N1: "Netherlands", B1: "Belgium", P1: "Portugal", T1: "Turkey", G1: "Greece" }, LATE_MS = 3 * 3600e3;
/* the folder of a season: July 2026 to June 2027 is 2627 */
export const season = (ms) => { const d = new Date(ms), y = d.getUTCFullYear() - (d.getUTCMonth() < 6 ? 1 : 0); return String(y % 100).padStart(2, "0") + String((y + 1) % 100).padStart(2, "0"); };
/* the file's times are British: summer time is one hour ahead of UTC */
export function british(date, time) { const [d, m, y] = String(date).split("/").map(Number), [h, i] = String(time || "").split(":").map(Number); if (!(y > 2000) || !(h >= 0)) return NaN; const t = Date.UTC(y, m - 1, d, h, i || 0), shown = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", hourCycle: "h23" }).format(t)); return t - ((shown - new Date(t).getUTCHours() + 24) % 24) * 36e5; }
export function parse(csv, land) {
  const rows = String(csv).replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean).map((r) => r.split(",")), at = (k) => rows[0].indexOf(k), P = (r, ks) => { const x = ks.map((k) => Math.round(1000 * Number(r[at(k)]))); return x.every((v) => v > 1000) ? x : null; }; if (!rows.length || at("HomeTeam") < 0 || at("FTHG") < 0) return [];
  return rows.slice(1).map((r) => ({ t: british(r[at("Date")], r[at("Time")]), h: r[at("HomeTeam")], a: r[at("AwayTeam")], l: "", li: "soccer-" + land.toLowerCase() + "-x", ft: [r[at("FTHG")], r[at("FTAG")]].every((x) => /^\d{1,2}$/.test(String(x).trim())) ? [Number(r[at("FTHG")]), Number(r[at("FTAG")])] : null, ex: P(r, ["BFECH", "BFECD", "BFECA"]), ou: P(r, ["AvgC>2.5", "AvgC<2.5"]), avg: P(r, ["AvgCH", "AvgCD", "AvgCA"]) })).filter((x) => x.t > 0 && x.ft && (x.ex || x.avg));
}
/* puts the closing prices to the recorder's own games: g.mk. Returns how many were found */
export function attach(games, rows) {
  const pool = games.filter((g) => g.sb && g.r && g.r.ft).map((g, i) => Object.assign({}, g, { id: i, own: g, c: /^t(urkey|urkiye|ürkiye)$/i.test(g.c || "") ? "Turkey" : g.c })), day = (t) => Math.floor(t / 864e5), by = new Map(); for (const g of pool) for (const d of [-1, 0, 1]) { const k = day(g.t) + d; if (!by.has(k)) by.set(k, []); by.get(k).push(g); }
  /* LOCKED NOTE #6: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  let found = 0, other = 0; for (const x of rows) { const hit = findSame(by.get(day(x.t)) || [], x); if (!hit) continue; const ft = hit.g.own.r.ft; if (hit.swapped || ft[0] !== x.ft[0] || ft[1] !== x.ft[1]) { other++; continue; } hit.g.own.mk = { ex: x.ex, avg: x.avg, ou: x.ou }; found++; } return { found, other };
}
/* SportyBet's last Over 2.5 price, not older than three hours at the start, against the closing average */
export function closeReport(games) {
  const out = { games: 0, good: { "0%": 0, "2%": 0, "5%": 0 }, tooGood: 0, value: null, old: 0, n: 0, won: 0, profit: null, error: null }, V = [], bets = [];
  for (const g of games) { if (!g.mk || !g.sb || !(g.r && g.r.ft)) continue; const entries = (g.sb.o || []).filter((x) => x[0] * 6e4 <= g.t), w = entries.filter((x) => x[1] > 1000).pop(), closed = entries.length && !(entries[entries.length - 1][1] > 1000); if (!w || closed) continue; const seenAt = Math.max(w[0] * 6e4, Math.min(g.sb.last || 0, g.t)); if (g.t - seenAt > LATE_MS) { out.old++; continue; }
    const f = fair(g.mk.ou || []); if (!f) continue; const v = w[1] / 1000 * f[0], over = g.r.ft[0] + g.r.ft[1] > 2.5; out.games++; if (v > RULE.top) { out.tooGood++; continue; } V.push(v); if (v >= 1) out.good["0%"]++; if (v >= 1.02) out.good["2%"]++; if (v >= 1.05) out.good["5%"]++; if (v >= RULE.value) { bets.push(over ? w[1] / 1000 - 1 : -1); if (over) out.won++; } }
  out.n = bets.length; if (V.length) out.value = V.sort((a, b) => a - b)[V.length >> 1]; if (bets.length) { const m = bets.reduce((a, b) => a + b, 0) / bets.length; out.profit = m; if (bets.length > 1) out.error = Math.sqrt(bets.reduce((a, x) => a + (x - m) ** 2, 0) / (bets.length - 1) / bets.length); } return out;
}
const pct = (x) => (x === null || x === undefined ? "?" : (100 * x).toFixed(1) + "%");
export function closeText(C, files, hit) {
  const s = (n) => n + " (" + pct(C.games ? n / C.games : null) + ")"; return ["", "## The same question against the closing prices of the market", "", "Files read: " + files + " of " + (Object.keys(DIVS).length * 2) + ", games found: " + hit.found + (hit.other ? " (" + hit.other + " left out: another score)" : "") + ". SportyBet's last price was at most three hours old in **" + C.games + "** games, older in " + C.old + ".", "", "| Question | Answer |", "|---|---|",
    "| SportyBet's Over 2.5 price above the fair closing price | " + s(C.good["0%"]) + " |", "| ... 2% or more | **" + s(C.good["2%"]) + "** |", "| ... 5% or more | " + s(C.good["5%"]) + " |", "| Too good to be true (over 25%), left out | " + C.tooGood + " |", "| SportyBet's Over 2.5 price, middle of all games | " + pct(C.value === null ? null : C.value - 1) + " against fair |", "| Over 2.5 at 2%+ above closing fair | " + C.n + " games, " + C.won + " won, profit " + pct(C.profit) + " a bet, give or take " + pct(C.error === null ? null : 2 * C.error) + " |"].join("\n");
}
export async function readFiles(now, get = (u) => fetch(u, { signal: AbortSignal.timeout(20000) })) {
  const rows = []; let files = 0; for (const seas of [season(now), season(now - 365.25 * 864e5)]) for (const [d, land] of Object.entries(DIVS)) try { const r = await get("https://www.football-data.co.uk/mmz4281/" + seas + "/" + d + ".csv"); if (!r.ok) continue; const x = parse(await r.text(), land); if (x.length) { files++; rows.push(...x); } } catch (_e) { /* that league waits a week */ } return { rows, files };
}
