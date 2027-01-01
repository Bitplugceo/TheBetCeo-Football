/* Design: What may be played. The first measure is the price: a pick was good when SportyBet paid more than the last fair price before the start. It tells after about a
   hundred picks what the money tells after thousands. A market is played only after it has proven itself with real profit, by the rules of
   tools/graduation-core.mjs, and closes by itself when that stops. A league is paused when its fair chances were clearly wrong, when its picks keep losing to the last price or clearly lose
   money, or when its results are missing. It is still predicted, its picks run in shadow and are settled, and it is released as soon as they do well again. */
import { G, MARKETS, market as graduate } from "./graduation-core.mjs"; export const RULES = { need: G.first, days: G.days, league: { fit: 150, z: 2.6, back: 60, backZ: 1.3, picks: 25, money: 60, again: 15, seen: 20, results: 0.8 } }; const DAY = 864e5, R = RULES.league;
const mean = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null), err = (l) => { if (l.length < 2) return null; const m = mean(l); return Math.sqrt(l.reduce((a, x) => a + (x - m) ** 2, 0) / (l.length - 1) / l.length); }, r4 = (x) => (x === null || x === undefined || !Number.isFinite(x) ? null : Math.round(x * 1e4) / 1e4);
/* the numbers of a list of picks: { p: chance, won }. Price fields are deleted (LOCKED #48):
   corrected rows carry no price, so money/beat are null for them, never NaN and never invented. */
export function numbers(all) { const list = (all || []).filter((x) => x && !x.void); /* a void refunds: not a loss, not settled */ const b = list.map((x) => x.b).filter((x) => x !== null && x !== undefined && Number.isFinite(x)), priced = list.filter((x) => Number.isFinite(x.x) && x.x > 1), money = priced.map((x) => (x.won ? x.x - 1 : -1)); return { n: list.length, won: list.filter((x) => x.won).length, due: r4(list.reduce((s, x) => s + (x.pc ?? x.p ?? 0), 0)), money: money.length ? r4(mean(money)) : null, moneyErr: money.length ? r4(err(money)) : null, beatN: b.length, beat: r4(mean(b)), beatErr: r4(err(b)), better: b.filter((x) => x > 0).length }; }
const clearly = (m, e, z = 1.28) => m !== null && e !== null && m + z * e < 0;
/* how far the draws that came lie from the draws that were promised, in standard errors */
export function fitZ(rows) { let d = 0, v = 0; for (const x of rows) { const p = x.w[1]; d += (x.r[0] === x.r[1] ? 1 : 0) - p; v += p * (1 - p); } return v > 0 ? d / Math.sqrt(v) : 0; }
/* rows: the settled games of the last year, oldest first (tools/engine-job.mjs, "compact") */
export function judge(rows, prev, now) {
  const old = prev || {}, log = (old.log || []).slice(), tell = (o) => log.unshift(Object.assign({ at: now }, o)), use = rows.filter((x) => x.t > now - RULES.days * DAY && x.t <= now), done = use.filter((x) => Array.isArray(x.r)), markets = {}, leagues = {}, was = (li) => { const x = (old.leagues && old.leagues[li]) || {}; return x.since > now ? Object.assign({}, x, { since: now }) : x; } /* never a moment that is still to come */;
  const reports = []; for (const m of MARKETS) { const j = graduate(m, rows, old.markets && old.markets[m], now); markets[m] = Object.assign({}, { due: r4(j.m.n ? use.filter((x) => x[m] && x[m].s === 1 && Array.isArray(x.r) && !x[m].void).reduce((a, x) => a + (x[m].pc ?? x[m].p), 0) : null) }, j.m); for (const r of j.reports) { reports.push(r); if (r.from !== r.to) tell({ market: m, from: r.from, to: r.to, why: r.why }); } }
  const by = new Map(); for (const x of use) { if (!by.has(x.li)) by.set(x.li, []); by.get(x.li).push(x); }
  for (const li of new Set([...by.keys(), ...Object.keys(old.leagues || {}).filter((k) => old.leagues[k].state === "paused")])) {
    /* a league that was released is judged by what came after its pause: the old picks can not pause it a second time */
    const p = was(li), list = (by.get(li) || []).filter((x) => x.t > (p.state === "paused" ? 0 : p.from || 0)), over = list.filter((x) => x.r !== "void" && x.t < now - 0.5 * DAY), ok = list.filter((x) => Array.isArray(x.r)), fit = ok.filter((x) => x.k && x.k !== "rt" && x.k !== "sb"), picks = (l) => l.flatMap((x) => ["ou","btts","dc","ah","tt"].map((m) => x[m]).filter(Boolean)), z = fitZ(fit.slice(-400)), s = numbers(picks(ok)), recent = over.filter((x) => x.t > now - 30 * DAY), share = recent.length ? recent.filter((x) => Array.isArray(x.r)).length / recent.length : null; let state = p.state || "ok", from = p.from || 0, kind = p.kind || null, why = p.why || "";
    if (state !== "paused") {
      kind = fit.length >= R.fit && Math.abs(z) > R.z ? "fit" : s.beatN >= Math.max(R.picks, s.n * 0.6) && clearly(s.beat, s.beatErr) ? "price" : s.n >= R.money && clearly(s.money, s.moneyErr, 2) ? "money" : recent.length >= R.seen && share < R.results ? "data" : null;
      if (kind) { state = "paused"; why = { fit: "draws come " + (z > 0 ? "more" : "less") + " often than the fair price says, over " + Math.min(400, fit.length) + " games", price: "its picks lose to the last price by " + (100 * -s.beat).toFixed(1) + "% on average", money: "its " + s.n + " picks clearly lost money", data: "only " + Math.round(100 * share) + "% of its last " + recent.length + " games have a result" }[kind]; tell({ li, name: (list[0] || {}).lg || p.name, from: "ok", to: state, why }); }
      else why = "";
    } else {
      /* only what came after the pause can release it */
      const after = ok.filter((x) => x.t > (p.since || 0)), a = numbers(picks(after)), f = after.filter((x) => x.k && x.k !== "rt" && x.k !== "sb"), fresh = over.filter((x) => x.t > (p.since || 0));
      const back = kind === "fit" ? f.length >= R.back && Math.abs(fitZ(f)) < R.backZ : kind === "data" ? fresh.length >= R.seen && fresh.slice(-R.seen).filter((x) => Array.isArray(x.r)).length / R.seen >= 0.95 : a.n >= R.again && a.beatN >= Math.max(10, a.n * 0.6) && a.beat !== null && a.beat > 0 && a.money >= 0;
      if (back) { state = "ok"; from = p.since || 0; tell({ li, name: (list[0] || {}).lg || p.name, from: "paused", to: "ok", why: "doing well again in shadow" }); why = ""; kind = null; }
    }
    leagues[li] = { name: (list[list.length - 1] || {}).lg || p.name || "", state, kind, why, from, since: state !== (p.state || "ok") ? now : p.since || 0, games: ok.length, fair: fit.length, z: r4(z), draws: ok.filter((x) => x.r[0] === x.r[1]).length, due: r4(ok.reduce((n, x) => n + x.w[1], 0)), share: r4(share), picks: s.n, won: s.won, money: s.money, beat: s.beat };
  }
  return { v: 1, at: now, rules: RULES, games: done.length, markets, leagues, reports, log: log.slice(0, 200) };
}
