/* Design: How strong each team attacks and defends, from every finished game of five years (tools/games-core.mjs). A game loses half its weight every 500 days. Goals count
   60%, shots on target 40%, turned into goals by the league's own rate. Every team is pulled to the average with the weight of two goals, so a new team starts in the middle (2 was better than 1, 4 and 8 in four unseen half years, 51,880 games).
   Expected goals of the home team = league x home side x its attack x the other's defence (1 is average, a low defence is good). All leagues are worked out together: cup games
   join them. On past games the bookmaker's price is clearly better, so the ratings explain, warn, and predict only where no price is. */
import G from "../shared/games-used.js"; const recent = (l, until) => G.recent(l, Number.isFinite(until) ? until * 6e4 : Math.max(0, ...l.map((x) => x[0])) * 6e4 + 1, (x) => x[0] * 6e4); /* this season and the last one, the newest first */
export const HALF = 500, PRIOR = 2, SHOTS = 0.4, MIN_GAMES = 5; const DAY = 1440;
/* rows as in the games files, start in minutes; only games before the minute "until" count */
export function fit(rows, until, opt = {}, from = null) {
  /* LOCKED NOTE #14: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  const half = opt.half || HALF, prior = opt.prior || PRIOR, mix = opt.shots === undefined ? SHOTS : opt.shots, use = rows.filter((r) => r[1] < until && r[1] > until - 5 * 366 * DAY), T = new Map(), L = new Map(), num = (m, k) => { let i = m.get(k); if (i === undefined) m.set(k, i = m.size); return i; };
  const n = use.length, H = new Int32Array(n), A = new Int32Array(n), G = new Int32Array(n), W = new Float64Array(n), yh = new Float64Array(n), ya = new Float64Array(n), conv = new Map(); let all = [0, 0];
  for (const r of use) if (r.length > 7) { const c = conv.get(r[2]) || [0, 0]; c[0] += r[5] + r[6]; c[1] += r[7] + r[8]; conv.set(r[2], c); all[0] += r[5] + r[6]; all[1] += r[7] + r[8]; } const base = all[1] ? all[0] / all[1] : 0.3, rate = (l) => { const c = conv.get(l) || [0, 0]; return (c[0] + 300 * base) / (c[1] + 300); };
  use.forEach((r, i) => { H[i] = num(T, r[3]); A[i] = num(T, r[4]); G[i] = num(L, r[2]); W[i] = 0.5 ** ((until - r[1]) / DAY / half); const s = r.length > 7 ? rate(r[2]) : 0; yh[i] = s ? (1 - mix) * r[5] + mix * s * r[7] : r[5]; ya[i] = s ? (1 - mix) * r[6] + mix * s * r[8] : r[6]; });
  const t = T.size, l = L.size, att = new Float64Array(t).fill(1), def = new Float64Array(t).fill(1), lg = new Float64Array(l).fill(1.25), hm = new Float64Array(l).fill(1.2), cnt = new Float64Array(t);
  if (from) { for (const [k, i] of T) { const x = from.teams.get(k); if (x) { att[i] = x[0]; def[i] = x[1]; } } for (const [k, i] of L) { const x = from.leagues.get(k); if (x) { lg[i] = x[0]; hm[i] = x[1]; } } }
  for (let i = 0; i < n; i++) { cnt[H[i]] += W[i]; cnt[A[i]] += W[i]; }
  for (let it = 0; it < (from ? 8 : 25); it++) {
    for (const part of [0, 1, 2, 3]) {
      const size = part < 2 ? t : l, y = new Float64Array(size), e = new Float64Array(size);
      for (let i = 0; i < n; i++) { const a = H[i], b = A[i], g = G[i], w = W[i], mh = lg[g] * hm[g] * att[a] * def[b] * w, ma = lg[g] * att[b] * def[a] * w, u = yh[i] * w, v = ya[i] * w;
        if (part === 0) { y[a] += u; e[a] += mh; y[b] += v; e[b] += ma; } else if (part === 1) { y[b] += u; e[b] += mh; y[a] += v; e[a] += ma; } else if (part === 2) { y[g] += u + v; e[g] += mh + ma; } else { y[g] += u; e[g] += mh; } }
      if (part < 2) { const x = part ? def : att; for (let i = 0; i < t; i++) x[i] = (y[i] + prior) / (e[i] / x[i] + prior); } else { const x = part === 2 ? lg : hm, mid = part === 2 ? 1.25 : 1.2; for (let i = 0; i < l; i++) x[i] = (y[i] + 20 * mid) / (e[i] / x[i] + 20); }
    }
  }
  const last = new Map(); for (const r of use) { last.set(r[3], r[2]); last.set(r[4], r[2]); }
  const teams = new Map(), leagues = new Map(); for (const [k, i] of T) teams.set(k, [att[i], def[i], cnt[i], last.get(k)]); for (const [k, i] of L) leagues.set(k, [lg[i], hm[i]]); return { teams, leagues, games: n };
}
/* expected goals [home, away], or null while a team has too few games. Without a known league the home team's last one counts */
export function expect(R, home, away, league) { const h = R.teams.get(home), a = R.teams.get(away); if (!h || !a || h[2] < MIN_GAMES * 0.6 || a[2] < MIN_GAMES * 0.6) return null; const L = R.leagues.get(league) || R.leagues.get(h[3]) || [1.25, 1.2]; return [L[0] * L[1] * h[0] * a[1], L[0] * a[0] * h[1]]; }
const r3 = (x) => Math.round(x * 1000) / 1000;
export const pack = (R) => ({ teams: Object.fromEntries([...R.teams].filter(([, x]) => x[2] >= 0.5).map(([k, x]) => [k, [r3(x[0]), r3(x[1]), r3(x[2]), x[3]]])), leagues: Object.fromEntries([...R.leagues].map(([k, x]) => [k, x.map(r3)])), games: R.games });
export const unpack = (f) => ({ teams: new Map(Object.entries(f.teams).map(([k, x]) => [Number(k), x])), leagues: new Map(Object.entries(f.leagues).map(([k, x]) => [Number(k), x])), games: f.games });
const dedup = (rows) => { const seen = new Set(), out = []; for (const r of rows || []) { const k = [r[1], r[3], r[4], r[5], r[6]].join("|"); if (!seen.has(k)) { seen.add(k); out.push(r); } } return out; };
/* the newest ten games of a team, newest first: [start, against, home?, goals for, goals against] */
export function forms(rows, n = 10, until = Infinity) { const by = new Map(), add = (k, x) => { const l = by.get(k) || []; l.push(x); by.set(k, l); }; for (const r of dedup(rows)) { if (!(r[1] < until) || r[3] === r[4]) continue; add(r[3], [r[1], r[4], 1, r[5], r[6]]); add(r[4], [r[1], r[3], 0, r[6], r[5]]); } for (const [k, l] of by) by.set(k, recent(l, until).slice(0, n)); return by; }
/* the newest ten meetings of two teams, seen from the first: [start, home?, goals of the first, goals of the second] */
export function meetings(rows, pairs, until = Infinity) { const want = new Map(pairs.map(([a, b]) => [Math.min(a, b) + "-" + Math.max(a, b), []])); for (const r of dedup(rows)) { if (!(r[1] < until) || r[3] === r[4]) continue; const l = want.get(Math.min(r[3], r[4]) + "-" + Math.max(r[3], r[4])); if (l) l.push(r); } return (a, b) => (want.get(Math.min(a, b) + "-" + Math.max(a, b)) || []).sort((x, y) => y[1] - x[1]).slice(0, 10).map((r) => [...(r[3] === a ? [r[1], 1, r[5], r[6]] : [r[1], 0, r[6], r[5]]), h2hWeight(r[1], until === Infinity ? r[1] : until)]); }

/* venue form: last 5 at home and last 5 away, looking further back than the last 10 */
export function venueForms(rows, n = 5, until = Infinity) { const by = new Map(), add = (k, home, x) => { const l = by.get(k) || [[], []]; l[home ? 0 : 1].push(x); by.set(k, l); };
  for (const r of dedup(rows)) { if (!(r[1] < until) || r[3] === r[4]) continue; add(r[3], 1, [r[1], r[4], 1, r[5], r[6]]); add(r[4], 0, [r[1], r[3], 0, r[6], r[5]]); }
  for (const [k, l] of by) by.set(k, l.map((x) => recent(x, until).slice(0, n))); return by; }
/* H2H weight: recent counts more, older than three years counts less (half-life two years) */
export const h2hWeight = (startMin, untilMin) => Math.round(1000 * 0.5 ** (Math.max(0, untilMin - startMin) / (365.25 * 1440) / 2)) / 1000;
