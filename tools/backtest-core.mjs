/* Design: The formula on past seasons. football-data.co.uk has 22 leagues with the closing average of many bookmakers and one big bookmaker's own price. The average gives the fair
   chance as ESPN's price does here every day; the one bookmaker's price stands in for SportyBet's, whose old prices nobody has. It measures whether the five markets' promised chances come true and what the edge rule would have earned on Over/Under. It changes nothing by itself. */
import F from "../shared/fb-formula.js"; import { DIVS, season, british } from "./market.mjs"; import { loss, LEARN } from "./learn-core.mjs"; const DAY = 864e5, r4 = (x) => (Number.isFinite(x) ? Math.round(x * 1e4) / 1e4 : null);
export function parseCsv(csv, div) {
  const rows = String(csv).replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean).map((r) => r.split(",")), at = (k) => (rows[0] || []).indexOf(k), P = (r, ks) => { const x = ks.map((k) => (at(k) < 0 ? 0 : Math.round(1000 * Number(r[at(k)])))); return x.every((v) => v > 1000) ? x : null; }; if (!rows.length || at("FTHG") < 0) return [];
  return rows.slice(1).map((r) => { const t = british(r[at("Date")], at("Time") < 0 ? "15:00" : r[at("Time")]), h = r[at("FTHG")], a = r[at("FTAG")], o = P(r, ["AvgC>2.5", "AvgC<2.5"]); return { t, li: div, k: "es", r: h === "" || a === "" || h === undefined ? null : [Number(h), Number(a)], fw: P(r, ["AvgCH", "AvgCD", "AvgCA"]), ft: o ? [2.5, o[0], o[1]] : null, one: P(r, ["B365C>2.5", "B365C<2.5"]), top: P(r, ["MaxC>2.5", "MaxC<2.5"]) }; }).filter((x) => x.t > 0 && x.r && x.r.every(Number.isInteger) && x.fw && x.ft);
}
const money = (l) => { const n = l.length, m = n ? l.reduce((a, b) => a + b, 0) / n : null; return { n, won: l.filter((x) => x > 0).length, money: r4(m), err: n > 1 ? r4(Math.sqrt(l.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1) / n)) : null }; };
export function backtest(rows, now) {
  const by = {}, steps = [[0, 0.3], [0.3, 0.4], [0.4, 0.45], [0.45, 0.5], [0.5, 0.55], [0.55, 0.65], [0.65, 1]].map((x) => [...x, 0, 0, 0]), one = [], top = [], all = { n: 0, draws: 0, due: 0 }, table = [0, 0], S = F.SETTINGS;
  for (const x of rows) {
    const p = F.predict({ t: x.t + 36e5, h: "H", a: "A", l: "", c: "", li: "", fn: [10, 10], fair: { k: "es", at: x.t, w: x.fw, t: x.ft } }, S, null, x.t); if (!p.ok) continue;
    const over = x.r[0] + x.r[1] > 2.5, y = season(x.t), o = by[y] || (by[y] = { n: 0, draws: 0, due: 0 });
    const oc = p.markets.ou.options.find((z) => z.pick === "Over 2.5").chance;
    for (const z of [o, all]) { z.n++; if (over) z.draws++; z.due += oc; }
    const b = steps.find((s2) => oc >= s2[0] && oc < s2[1]); if (b) { b[2]++; if (over) b[3]++; b[4] += oc; }
    table[1] += loss(x, S) || 0; table[0] += loss(x, Object.assign({}, S, { table: 0 })) || 0;
    for (const [list, prices] of [[one, x.one], [top, x.top]]) if (prices) { const sides = [["Over 2.5", oc, prices[0] / 1000], ["Under 2.5", 1 - oc, prices[1] / 1000]].filter(([pick, chance, price]) => !F.rule("ou", chance, price, chance * price - 1)).sort((a, b) => b[1] * b[2] - a[1] * a[2]); const best = sides[0]; if (best) list.push(F.settle("ou", best[0], x.r) === "win" ? best[2] - 1 : -1); } /* one pick a game, like the engine */
  }
  const tidy = (z) => Object.assign(z, { due: r4(z.due) }); Object.values(by).forEach(tidy); tidy(all); steps.forEach((s) => { s[4] = r4(s[4]); });
  /* would the learner's ideas have helped? Chosen on the older seasons, tested on the newest year */
  const cut = Math.max(0, ...rows.map((x) => x.t)) - 365 * DAY, pick = (l, n) => l.filter((_, i) => i % Math.max(1, Math.ceil(l.length / n)) === 0), old = pick(rows.filter((x) => x.t < cut), 6000), fresh = pick(rows.filter((x) => x.t >= cut), 6000), gain = (l, s) => l.reduce((a, x) => a + loss(x, S) - loss(x, s), 0) / Math.max(1, l.length), ideas = [];
  if (old.length > 500 && fresh.length > 500) for (const [k, l] of Object.entries(LEARN.steps)) if (k !== "mix" && k !== "form") /* backtest rows carry no form inputs */ for (const v of l) ideas.push({ k, to: v, s: Object.assign({}, S, { [k]: v }) }); ideas.forEach((i) => { i.old = r4(gain(old, i.s)); }); ideas.sort((a, b) => b.old - a.old); const idea = ideas[0]; if (idea) { idea.fresh = r4(gain(fresh, idea.s)); delete idea.s; }
  return { v: 1, at: now, f: F.VERSION, games: all.n, all, seasons: by, steps, one: money(one), top: money(top), table: all.n ? { without: r4(table[0] / all.n), with: r4(table[1] / all.n) } : null, idea: idea || null };
}
export async function readSeasons(now, years = 5, get = (u) => fetch(u, { signal: AbortSignal.timeout(20000) })) { const rows = []; let files = 0; const seasons = [...new Set(Array.from({ length: years }, (_, y) => season(Date.UTC(new Date(now).getUTCFullYear() - y, 8, 1))))]; for (const s of seasons) { for (const d of Object.keys(DIVS)) try { const r = await get("https://www.football-data.co.uk/mmz4281/" + s + "/" + d + ".csv"); if (!r.ok) continue; const x = parseCsv(await r.text(), d); if (x.length) { files++; rows.push(...x); } } catch (_e) { /* that file is missing this week */ } } return { rows: rows.sort((a, b) => a.t - b.t), files }; }
