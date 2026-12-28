/* Design: The past. Every finished game of ESPN's day lists, five years back: the score after ninety minutes and the shots on target. One request is one day with all
   leagues. The teams' strength (tools/ratings-core.mjs), the last ten games and the past meetings come from it. One file a month:
     { v: 1, month, days: { "2026-12-26": number of games }, teams: { number: name }, rows: [[game, start in minutes, league, home, away, goals, goals, shots, shots], ...] }
   A game that went into extra time counts with its goals up to the ninetieth minute, read from the goal minutes; when those do not add up to the final score it is left out. */
export const BASE = "https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard?limit=1000&dates=", DAY = 864e5, YEARS = 5;
export const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10), GAMES = "fb/v1/games/", fileOf = (day) => GAMES + day.slice(0, 7) + ".json.gz";
const whole = (x) => (x != null && /^\d{1,2}$/.test(String(x).trim()) ? Number(x) : null);
/* each past game once, by its number: the last copy read wins */
export function dedupRows(rows) { const by = new Map(); for (const r of rows || []) if (r && r[0] != null) by.set(r[0], r); return [...by.values()].sort((x, y) => x[1] - y[1] || x[0] - y[0]); }
export function packGames(answer) {
  if (!answer || !Array.isArray(answer.events)) return null; const rows = [], teams = {}; let over = 0, out = 0;
  for (const e of answer.events) {
    const c = ((e && e.competitions) || [])[0] || {}, st = ((c.status || e.status || {}).type || {}).name, side = (k) => (c.competitors || []).find((t) => t && t.homeAway === k) || {}, h = side("home"), a = side("away"), hi = Number((h.team || {}).id), ai = Number((a.team || {}).id), t = Date.parse(e.date), li = Number((/~l:(\d+)/.exec(e.uid) || [])[1]);
    if (!/^STATUS_(FULL_TIME|FINAL|FINAL_AET|FINAL_PEN)$/.test(st || "")) continue; over++; let g = [whole(h.score), whole(a.score)]; if (!(hi > 0) || !(ai > 0) || !(t > 0) || g.some((x) => x === null)) { out++; continue; }
    const extra = /AET|PEN/.test(st);
    if (extra) { const all = (c.details || []).filter((d) => d && d.scoringPlay && !d.shootout), n = (l) => [hi, ai].map((id) => l.filter((d) => Number((d.team || {}).id) === id).length), sum = n(all); if (sum[0] !== g[0] || sum[1] !== g[1]) { out++; continue; }
      /* ninety minutes by period: a 90+ stoppage goal in period 2 counts, an extra-time goal in period 3 or 4 does not. Without a period, the shown minute decides, then the clock */
      const inNinety = (d) => { const per = Number((d.period || {}).number); if (per >= 1) return per <= 2; const shown = /^(\d+)/.exec(String((d.clock || {}).displayValue || "")); return shown ? Number(shown[1]) <= 90 : Number((d.clock || {}).value) <= 5400; };
      g = n(all.filter(inNinety)); }
    /* shots on target count the whole game, extra time included: after extra time they are left out, they are not ninety minutes */
    const shots = [h, a].map((s) => whole(((s.statistics || []).find((x) => x && x.name === "shotsOnTarget") || {}).displayValue)), ok = !extra && shots.every((x) => x !== null) && shots[0] + shots[1] > 0;
    rows.push([Number(e.id), Math.round(t / 6e4), li || 0, hi, ai, g[0], g[1]].concat(ok ? shots : [])); teams[hi] = String(h.team.displayName || ""); teams[ai] = String(a.team.displayName || "");
  }
  return { rows: dedupRows(rows), teams, over, out };
}
export function addDay(files, day, p) {
  const f = files.get(day.slice(0, 7)) || { v: 1, month: day.slice(0, 7), days: {}, teams: {}, rows: [] }, fresh = dedupRows(p.rows), own = new Set(fresh.map((r) => r[0])); f.rows = dedupRows(f.rows.filter((r) => !own.has(r[0])).concat(fresh)); Object.assign(f.teams, p.teams); f.days[day] = fresh.length; files.set(f.month, f); return f;
}
/* the days still to read, newest first; the last three days are always read again, because a late result comes late */
export function missing(files, now) { const out = []; for (let i = 0; i < YEARS * 365 + 1; i++) { const d = dayOf(now - i * DAY), f = files.get(d.slice(0, 7)); if (i < 3 || !f || f.days[d] === undefined) out.push(d); } return out; }
export async function readDay(day, get = fetch) { for (let i = 0; i < 3; i++) try { if (i) await new Promise((f) => setTimeout(f, 3000 * i)); const r = await get(BASE + day.replace(/-/g, ""), { signal: AbortSignal.timeout(30000) }); if (r.status === 429 || r.status === 403) return { stop: r.status }; const p = r.ok ? packGames(await r.json()) : null; if (p) return p; } catch (_e) { /* asked again */ } return null; }
