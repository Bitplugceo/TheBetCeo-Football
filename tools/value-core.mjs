/* Design: The question the recorder is here for: how often does SportyBet pay more than the fair price in the five markets
   (Over/Under goals, Both Teams To Score, Double Chance / Draw No Bet, Asian Handicap, Team total goals), and by how much?
   The fair chance is ESPN's (DraftKings), Cloudbet's where ESPN has none, margin out by powers, then the goal grid.
   Only prices seen within an hour of each other are compared. Draw and correct score are deleted. */
import F from "../shared/fb-formula.js"; import { mkList } from "./lines-core.mjs"; export const { RULE, fair } = F;
const looks = (b) => { let t = 0; return (b.s || []).map((d) => (t += d)); }, at = (list, min) => { let x = null; for (const v of list || []) { if (v[0] > min) break; x = v; } return x; };
/* the fair price's look that belongs to a SportyBet look: the newest one that is not older than an hour, or one at most five minutes later */
/* LOCKED NOTE #5: fixed for good, do not review or change. See LOCKED-NOTES.md. */
const beside = (own, min) => { let x = null; for (const m of own) { if (m > min + 5) break; if (m >= min - RULE.fresh) x = m; } return x; };
/* LOCKED NOTE #8: fixed for good, do not review or change. See LOCKED-NOTES.md. */
export const FAIR = ["es", "cb"];
export const margin = (prices) => (prices.every((x) => x > 1000) ? prices.reduce((a, x) => a + 1000 / x, 0) - 1 : null);
const ownLooks = (g) => Object.fromEntries(FAIR.filter((k) => g[k]).map((k) => [k, looks(g[k])]));
/* every moment both prices are known: the five markets' best option by edge at that moment */
export function moments(g, settings) {
  if (!g.sb) return []; const own = ownLooks(g), out = [];
  for (const min of looks(g.sb)) {
    const w = at(g.sb.w, min); if (!w) continue;
    const cands = [];
    for (const k of FAIR) { if (!g[k]) continue; const m = beside(own[k] || [], min); if (m === null) continue;
      const fw = at(g[k].w, m); if (!fw || !fair(fw.slice(1, 4))) continue;
      const t = k === "es" ? at(g[k].t, m) : at(g[k].o, m), tt = t && t[1] > 0 && (k === "es" ? t[2] > 1000 && t[3] > 1000 : t[1] > 1000 && t[2] > 1000) ? (k === "es" ? t.slice(1, 4) : [2.5, t[1], t[2]]) : null;
      cands.push({ k, at: m * 6e4, w: fw.slice(1, 4), t: tt }); }
    const fairBook = cands.find((f) => f.t && f.t[0] % 1 === 0.5) || cands[0] || null;
    if (!fairBook) continue;
    const o = at(g.sb.o, min), mkE = at(mkList(g.sb), min);
    const snap = { t: g.t, h: g.h, a: g.a, l: g.l, c: g.c, li: String(g.li ?? ""), fn: [10, 10],
      sb: { at: min * 6e4, w: w.slice(1, 4), t: o ? [2.5, o[1], o[2]] : null, mk: mkE && min - mkE[0] <= RULE.fresh ? mkE[1] : null }, fair: fairBook };
    const p = F.predict(snap, settings || F.SETTINGS, null, min * 6e4); if (!p.ok) continue;
    out.push({ min, left: g.t / 36e5 - min / 60, k: fairBook.k, markets: p.list.map((m) => ({ market: m.market, pick: m.pick, chance: m.chance, price: m.price, edge: m.edge, rule: m.rule, voidP: m.voidP || 0, fairChance: m.options.find((x) => x.pick === m.pick)?.fairChance })) });
  }
  return out;
}
const mid = (l) => (l.length ? l.slice().sort((a, b) => a - b)[l.length >> 1] : null), mean = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null), r4 = (x) => (x === null || x === undefined ? null : Math.round(x * 1e4) / 1e4);
const err = (l) => { if (l.length < 2) return null; const m = mean(l); return Math.sqrt(l.reduce((a, x) => a + (x - m) ** 2, 0) / (l.length - 1) / l.length); };
export function report(games0, now, settings) { const seen = new Set(), games = (games0 || []).filter((g) => { if (!g.id) return true; if (seen.has(g.id)) return false; seen.add(g.id); return true; });
  const all = games.filter((g) => g.t < now && !g.void && g.sb && (g.es || g.cb));
  const R = { games: all.length, compared: 0, from: { es: 0, cb: 0 }, results: 0, good: { "0%": 0, "2%": 0, "5%": 0 }, tooGood: 0, margin: {}, leagues: {}, markets: {} };
  const M = { sb: [], es: [], cb: [], apart: [], value: [] }, bets = [], close = [];
  for (const name of F.MARKETS) R.markets[name] = { compared: 0, good2: 0, picks: 0, won: 0, profit: null };
  const marketBets = Object.fromEntries(F.MARKETS.map((m) => [m, []]));
  for (const g of all) {
    const L = R.leagues[(g.c || "?") + " - " + (g.l || "?")] || (R.leagues[(g.c || "?") + " - " + (g.l || "?")] = { games: 0, good: 0, id: g.li, cloudbet: (g.cb && g.cb.k) || null });
    const ms = moments(g, settings).filter((x) => x.left <= RULE.hours && x.left >= 0), ft = g.r && g.r.ft; if (ft) R.results++;
    const last = (k) => ((g[k] && g[k].w) || []).filter((x) => margin(x.slice(1, 4)) !== null).pop(), a = last("sb"), end = { es: last("es"), cb: last("cb") };
    if (a) M.sb.push(margin(a.slice(1, 4))); for (const k of FAIR) if (end[k]) M[k].push(margin(end[k].slice(1, 4)));
    if (end.es && end.cb) { const p = fair(end.es.slice(1, 4)), q = fair(end.cb.slice(1, 4)); if (p && q) M.apart.push(Math.abs(p[0] - q[0])); }
    if (!ms.length) continue;
    R.compared++; R.from[ms[ms.length - 1].k]++; L.games++;
    let gameBest = -1, gameTooGood = false;
    for (const name of F.MARKETS) {
      const opts = ms.flatMap((x) => x.markets.filter((m) => m.market === name && m.edge !== null));
      if (!opts.length) continue; R.markets[name].compared++;
      if (opts.some((o) => o.edge > RULE.top - 1)) gameTooGood = true;
      const best = Math.max(...opts.filter((o) => o.edge <= RULE.top - 1).map((o) => o.edge), -1);
      if (best >= 0.02) R.markets[name].good2++;
      gameBest = Math.max(gameBest, best);
      /* the pick the engine would have made in this market: first moment the edge rule holds */
      const pick = ms.map((x) => x.markets.find((m) => m.market === name)).find((m) => m && m.rule);
      if (pick) { R.markets[name].picks++;
        const lastFair = ms[ms.length - 1].markets.find((m) => m.market === name && m.pick === pick.pick);
        if (lastFair && lastFair.fairChance) close.push((1 - (lastFair.voidP ?? pick.voidP ?? 0)) * (pick.price * lastFair.fairChance - 1));
        if (ft) { const st = F.settle(name, pick.pick, ft); if (st) { const v = st === "void" ? 0 : st === "win" ? pick.price - 1 : -1; bets.push(v); marketBets[name].push(v); if (st === "win") R.markets[name].won++; } }
        else R.open = (R.open || 0) + 1; }
    }
    if (gameTooGood) R.tooGood++;
    if (gameBest >= 0) R.good["0%"]++; if (gameBest >= 0.02) { R.good["2%"]++; L.good++; } if (gameBest >= 0.05) R.good["5%"]++;
    if (gameBest > -1) M.value.push(1 + gameBest);
  }
  for (const name of F.MARKETS) R.markets[name].profit = r4(mean(marketBets[name]));
  R.margin = { sportybet: r4(mid(M.sb)), espn: r4(mid(M.es)), cloudbet: r4(mid(M.cb)) }; R.value = r4(mid(M.value)); R.apart = { n: M.apart.length, home: r4(mid(M.apart)) };
  R.picks = { n: bets.length, won: bets.filter((x) => x > 0).length, profit: r4(mean(bets)), error: r4(err(bets)), close: r4(mean(close)), closeN: close.length };
  return R;
}
const pct = (x, d = 1) => (x === null || x === undefined ? "?" : (100 * x).toFixed(d) + "%");
export function text(R, days) {
  const L = Object.entries(R.leagues).filter(([, x]) => x.games).sort((a, b) => b[1].good - a[1].good || b[1].games - a[1].games), share = (n) => n + " (" + pct(R.compared ? n / R.compared : null) + ")";
  const names = { ou: "Over/Under goals", btts: "Both Teams To Score", dc: "Double Chance / Draw No Bet", ah: "Asian Handicap", tt: "Team total goals" };
  return ["## Price report, " + days + " days", "", "Finished games with SportyBet and ESPN or Cloudbet: **" + R.games + "**, with prices close enough in time to compare: **" + R.compared + "** (fair price from ESPN " + R.from.es + ", from Cloudbet " + R.from.cb + "), with a score after 90 minutes: " + R.results, "",
    "| Question | Answer |", "|---|---|", "| Games where SportyBet once paid more than fair in a five market (last 24 hours) | " + share(R.good["0%"]) + " |", "| ... 2% or more above fair | **" + share(R.good["2%"]) + "** |", "| ... 5% or more above fair | " + share(R.good["5%"]) + " |", "| Too good to be true (over 25%), left out | " + R.tooGood + " |",
    "| Margin on home, draw, away: SportyBet / ESPN / Cloudbet | " + pct(R.margin.sportybet) + " / " + pct(R.margin.espn) + " / " + pct(R.margin.cloudbet) + " |",
    "| Five-market price-rule picks (2%+ above fair; form not in this report) | " + R.picks.n + " settled, " + R.picks.won + " won, profit " + pct(R.picks.profit) + " a bet, give or take " + pct(R.picks.error === null ? null : 2 * R.picks.error) + " |", "| Those prices against the last fair price | " + pct(R.picks.close) + " (" + R.picks.closeN + " picks) |",
    "| How far ESPN's and Cloudbet's fair home chances lie apart | " + pct(R.apart.home) + " (" + R.apart.n + " games) |", "",
    "| Market | Compared | 2%+ above fair | Picks | Won | Profit a bet |", "|---|---|---|---|---|---|",
    ...F.MARKETS.map((m) => "| " + names[m] + " | " + R.markets[m].compared + " | " + R.markets[m].good2 + " | " + R.markets[m].picks + " | " + R.markets[m].won + " | " + pct(R.markets[m].profit) + " |"), "",
    "Under about 300 settled picks the profit is mostly luck. The prices against the last fair price tell more, and sooner.", "", "| League | Games compared | 2%+ above fair |", "|---|---|---|", ...L.slice(0, 40).map(([k, x]) => "| " + k + " | " + x.games + " | " + x.good + " |")].join("\n");
}
