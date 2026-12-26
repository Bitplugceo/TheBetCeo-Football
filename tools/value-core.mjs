/* Design: The question the recorder is here for: how often does SportyBet pay more than the fair price, and by how much? The fair chance is ESPN's (the prices of
   DraftKings), and Cloudbet's where ESPN has none, the margin taken out by powers (the way that fitted best on 111,355 past games). Only prices seen within an hour of
   each other are compared. ESPN shows no correct-score prices: its score chances come from its home, draw, away and goal line (tools/score-grid.mjs). */
import { scoreChances } from "./score-grid.mjs";
export const RULE = { chance: 0.27, value: 1.02, top: 1.25, hours: 24, fresh: 60, scoreValue: 1.05 };
const LL = (p, y) => -Math.log(Math.min(1 - 1e-6, Math.max(1e-6, y ? p : 1 - p)));
/* prices x1000 -> fair chances that add up to one, or null when a price is missing or the book has no margin */
export function fair(prices) {
  if (!prices.length || prices.some((x) => !(x > 1000))) return null; const q = prices.map((x) => 1000 / x), sum = q.reduce((a, b) => a + b, 0); if (sum < 0.98 || sum > 1.6) return null;
  let lo = 0.5, hi = 2.5; for (let i = 0; i < 50; i++) { const k = (lo + hi) / 2; if (q.reduce((a, b) => a + b ** k, 0) > 1) lo = k; else hi = k; } const f = q.map((x) => x ** ((lo + hi) / 2)), s = f.reduce((a, b) => a + b, 0); return f.map((x) => x / s);
}
export const margin = (prices) => (prices.every((x) => x > 1000) ? prices.reduce((a, x) => a + 1000 / x, 0) - 1 : null);
/* the correct-score fair chances; scores without a price get none and are left out of the sum */
export function fairScores(c, more) { const keys = c.map((_, i) => i).filter((i) => c[i] > 1000), extra = Object.values(more || {}).filter((x) => x > 1000), f = keys.length >= 15 ? fair(keys.map((i) => c[i]).concat(extra)) : null; return f && Object.fromEntries(keys.map((i, k) => [i, f[k]])); }
const looks = (b) => { let t = 0; return (b.s || []).map((d) => (t += d)); }, at = (list, min) => { let x = null; for (const v of list || []) { if (v[0] > min) break; x = v; } return x; };
/* the fair price's look that belongs to a SportyBet look: the newest one that is not older than an hour, or one at most five minutes later */
/* LOCKED NOTE #5: fixed for good, do not review or change. See LOCKED-NOTES.md. */
const beside = (own, min) => { let x = null; for (const m of own) { if (m > min + 5) break; if (m >= min - RULE.fresh) x = m; } return x; };
/* LOCKED NOTE #8: fixed for good, do not review or change. See LOCKED-NOTES.md. */
export const FAIR = ["es", "cb"];
/* what the first of the two with a price at that moment says: get(book, minute) gives its answer or null */
const first = (g, own, min, get) => { for (const k of FAIR) { if (!g[k]) continue; const m = beside(own[k], min), f = m === null ? null : get[k](g[k], m); if (f) return { k, f }; } return null; };
const ownLooks = (g) => Object.fromEntries(FAIR.filter((k) => g[k]).map((k) => [k, looks(g[k])])), three = (b, m) => { const v = at(b.w, m); return v && fair(v.slice(1, 4)); };
/* every moment at which both prices of a draw are known: { min, left (hours to the start), price, chance, value, k: whose fair price } */
export function draws(g) {
  if (!g.sb) return []; const own = ownLooks(g), out = [];
  for (const min of looks(g.sb)) { const w = at(g.sb.w, min), x = w && w[2] > 1000 ? first(g, own, min, { es: three, cb: three }) : null; if (x) out.push({ min, left: g.t / 36e5 - min / 60, price: w[2] / 1000, chance: x.f[1], value: w[2] / 1000 * x.f[1], k: x.k }); }
  return out;
}
/* ESPN's chance of every score. Without its goal line there is none: home, draw and away alone say too little about the goals */
const byGrid = (b, m) => { const w = three(b, m), t = at(b.t, m), o = t && t[1] % 1 === 0.5 ? fair2(t[2], t[3]) : null; return w && o ? scoreChances(w, t[1], o) : null; }, fair2 = (a, b) => { const f = fair([a, b]); return f && f[0]; };
const byList = (b, m) => { const v = at(b.c, m); return v && fairScores(v[1], v[2]); };
/* the last moment at which the likeliest score and SportyBet's price of it are known */
export function scores(g) {
  if (!g.sb) return null; const own = ownLooks(g);
  for (const min of looks(g.sb).reverse()) { const c = at(g.sb.c, min), x = c && first(g, own, min, { es: byGrid, cb: byList }), f = x && x.f; if (!f) continue; const best = Object.keys(f).filter((i) => Number(i) < 25).sort((a, b) => f[b] - f[a])[0], p = c[1][best]; if (p > 1000) return { min, score: Number(best), chance: f[best], price: p / 1000, value: p / 1000 * f[best], k: x.k }; }
  return null;
}
const mid = (l) => (l.length ? l.slice().sort((a, b) => a - b)[l.length >> 1] : null), mean = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null), r4 = (x) => (x === null || x === undefined ? null : Math.round(x * 1e4) / 1e4);
/* error of a mean, so nobody reads luck as profit */
const err = (l) => { if (l.length < 2) return null; const m = mean(l); return Math.sqrt(l.reduce((a, x) => a + (x - m) ** 2, 0) / (l.length - 1) / l.length); };
export function report(games, now) {
  const all = games.filter((g) => g.t < now && !g.void && g.sb && (g.es || g.cb)), R = { games: all.length, compared: 0, from: { es: 0, cb: 0 }, results: 0, good: { "0%": 0, "2%": 0, "5%": 0 }, tooGood: 0, margin: {}, leagues: {} };
  const M = { sb: [], es: [], cb: [], apart: [], sbScore: [], cbScore: [], value: [] }, bets = [], close = [], fit = { fair: [], sb: [], n: 0 }, S = { n: 0, right: 0, done: 0, value: [], bets: [] };
  for (const g of all) {
    const L = R.leagues[(g.c || "?") + " - " + (g.l || "?")] || (R.leagues[(g.c || "?") + " - " + (g.l || "?")] = { games: 0, good: 0, id: g.li, cloudbet: (g.cb && g.cb.k) || null }), d = draws(g).filter((x) => x.left <= RULE.hours), ft = g.r && g.r.ft, drawn = ft ? ft[0] === ft[1] : null; if (ft) R.results++;
    const last = (k) => ((g[k] && g[k].w) || []).filter((x) => margin(x.slice(1, 4)) !== null).pop(), a = last("sb"), end = { es: last("es"), cb: last("cb") }, b = end.es || end.cb, sc = (g.sb.c || []).slice(-1)[0], cc = ((g.cb && g.cb.c) || []).slice(-1)[0]; if (a) M.sb.push(margin(a.slice(1, 4))); for (const k of FAIR) if (end[k]) M[k].push(margin(end[k].slice(1, 4)));
    if (end.es && end.cb) { const p = fair(end.es.slice(1, 4)), q = fair(end.cb.slice(1, 4)); if (p && q) M.apart.push(Math.abs(p[1] - q[1])); }
    if (sc && sc[1].every((x) => x > 1000)) M.sbScore.push(margin(sc[1])); if (cc && cc[1].every((x) => x > 1000)) M.cbScore.push(margin(cc[1].concat(Object.values(cc[2] || {}))));
    if (ft && a && b) { const p = fair(b.slice(1, 4)), q = fair(a.slice(1, 4)); if (p && q) { fit.n++; fit.fair.push(LL(p[1], drawn)); fit.sb.push(LL(q[1], drawn)); } }
    if (d.length) { R.compared++; R.from[d[d.length - 1].k]++; L.games++; const best = Math.max(...d.filter((x) => x.value <= RULE.top).map((x) => x.value), 0); if (d.some((x) => x.value > RULE.top)) R.tooGood++; M.value.push(d[d.length - 1].value); if (best >= 1) R.good["0%"]++; if (best >= 1.02) { R.good["2%"]++; L.good++; } if (best >= 1.05) R.good["5%"]++;
      /* the pick the engine would have made: the first moment both rules hold */
      const pick = d.find((x) => x.chance >= RULE.chance && x.value >= RULE.value && x.value <= RULE.top); if (pick) { const z = end[pick.k], f = z && fair(z.slice(1, 4)); if (f) close.push(pick.price * f[1] - 1); if (ft) bets.push(drawn ? pick.price - 1 : -1); else R.open = (R.open || 0) + 1; } }
    const z = scores(g); if (z) { S.n++; S.value.push(z.value); if (ft) { const hit = z.score === ft[0] + 5 * ft[1] && ft[0] < 5 && ft[1] < 5; S.done++; if (hit) S.right++; if (z.value >= RULE.scoreValue && z.value <= RULE.top) S.bets.push(hit ? z.price - 1 : -1); } }
  }
  R.margin = { sportybet: r4(mid(M.sb)), espn: r4(mid(M.es)), cloudbet: r4(mid(M.cb)), sportybetScore: r4(mid(M.sbScore)), cloudbetScore: r4(mid(M.cbScore)) }; R.value = r4(mid(M.value)); R.apart = { n: M.apart.length, draw: r4(mid(M.apart)) };
  R.picks = { n: bets.length, won: bets.filter((x) => x > 0).length, profit: r4(mean(bets)), error: r4(err(bets)), close: r4(mean(close)), closeN: close.length }; R.fit = { n: fit.n, fair: r4(mean(fit.fair)), sportybet: r4(mean(fit.sb)) };
  R.score = { n: S.n, value: r4(mid(S.value)), right: S.done ? r4(S.right / S.done) : null, bets: S.bets.length, profit: r4(mean(S.bets)), error: r4(err(S.bets)) }; return R;
}
const pct = (x, d = 1) => (x === null || x === undefined ? "?" : (100 * x).toFixed(d) + "%");
export function text(R, days) {
  const L = Object.entries(R.leagues).filter(([, x]) => x.games).sort((a, b) => b[1].good - a[1].good || b[1].games - a[1].games), share = (n) => n + " (" + pct(R.compared ? n / R.compared : null) + ")";
  return ["## Price report, " + days + " days", "", "Finished games with SportyBet and ESPN or Cloudbet: **" + R.games + "**, with prices close enough in time to compare: **" + R.compared + "** (fair price from ESPN " + R.from.es + ", from Cloudbet " + R.from.cb + "), with a score after 90 minutes: " + R.results, "",
    "| Question | Answer |", "|---|---|", "| Games where SportyBet once paid more than fair for the draw (last 24 hours) | " + share(R.good["0%"]) + " |", "| ... 2% or more above fair | **" + share(R.good["2%"]) + "** |", "| ... 5% or more above fair | " + share(R.good["5%"]) + " |", "| Too good to be true (over 25%), left out | " + R.tooGood + " |", "| SportyBet's draw price, middle of all games | " + pct(R.value === null ? null : R.value - 1) + " against fair |",
    "| Margin on home, draw, away: SportyBet / ESPN / Cloudbet | " + pct(R.margin.sportybet) + " / " + pct(R.margin.espn) + " / " + pct(R.margin.cloudbet) + " |", "| Margin on correct score: SportyBet / Cloudbet | " + pct(R.margin.sportybetScore) + " / " + pct(R.margin.cloudbetScore) + " |",
    "| Draw picks by the rule (chance 27%+, price 2%+ above fair) | " + R.picks.n + " settled, " + R.picks.won + " won, profit " + pct(R.picks.profit) + " a bet, give or take " + pct(R.picks.error === null ? null : 2 * R.picks.error) + " |", "| Those prices against the last fair price | " + pct(R.picks.close) + " (" + R.picks.closeN + " picks) |",
    "| How far ESPN's and Cloudbet's fair draw chances lie apart | " + pct(R.apart.draw) + " (" + R.apart.n + " games) |", "| Which draw chance fits the results better (lower is better): fair price / SportyBet | " + (R.fit.fair ?? "?") + " / " + (R.fit.sportybet ?? "?") + " (" + R.fit.n + " games) |", "| Likeliest score: right / SportyBet's price against fair | " + pct(R.score.right) + " / " + pct(R.score.value === null ? null : R.score.value - 1) + " (" + R.score.n + " games) |", "",
    "Under about 300 settled picks the profit is mostly luck. The prices against the last fair price tell more, and sooner.", "", "| League | Games compared | 2%+ above fair |", "|---|---|---|", ...L.slice(0, 40).map(([k, x]) => "| " + k + " | " + x.games + " | " + x.good + " |")].join("\n");
}
