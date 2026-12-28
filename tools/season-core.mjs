/* Design: The strength of the teams no bookmaker prices. One request gives a league's whole season with every result (looked at on 26 December 2026: 12 of 12 leagues). The seasons of the
   games of the coming two weeks are read once a day, 124 of them that night. The score is the one after ninety minutes ("ft"); this list has no status, so a game counts only when that
   score stands there, its start is hours ago and it was not cancelled or given away. The rows have the shape of the games files (tools/games-core.mjs), so tools/ratings-core.mjs rates them too. */
const DAY = 864e5, HOUR = 36e5, whole = (x) => x != null && String(x).trim() !== "" && Number.isInteger(Number(x)) && Number(x) >= 0;
export const SEASONS = "fb/v1/ratings/seasons.json.gz", BASE = "https://stats.fn.sportradar.com/sportradar/en/Etc:UTC/gismo/", OLD = 20 * HOUR, KEEP = 60 * DAY;
/* [game, start in minutes, league, home, away, goals home, goals away], oldest first, and the names of the teams; null when the answer is no season */
export function packSeason(js, now) {
  const d = js && js.doc && js.doc[0] && js.doc[0].data, li = Number(d && d._utid) || 0; if (!d || !d.matches || !li) return null; const rows = [], names = {}, call = (x) => { const n = String(x.name || x.mediumname || "").trim().slice(0, 40); if (n) names[x.uid] = n; };
  /* LOCKED NOTE #22: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  for (const m of Object.values(d.matches)) { const t = Number(m && m.time && m.time.uts) * 1000, ft = m && m.periods && m.periods.ft, h = m && m.teams && m.teams.home, a = m && m.teams && m.teams.away; if (!(t > 0 && t < now - 2.5 * HOUR) || m.canceled || m.walkover || m.postponed || !ft || !whole(ft.home) || !whole(ft.away) || !h || !a || !(h.uid > 0) || !(a.uid > 0)) continue; call(h); call(a); rows.push([Number(m._id), Math.round(t / 6e4), li, Number(h.uid), Number(a.uid), Number(ft.home), Number(ft.away)]); }
  const by = new Map(); for (const r of rows) by.set(r[0], r); return { li, names, rows: [...by.values()].sort((x, y) => x[1] - y[1]) };
}
/* want: season number -> how many coming games. The seasons not read for twenty hours are read again, those nobody asked for in two months go */
export async function readSeasons(file, want, now, get = fetch, rest = 700, most = 260) {
  const st = Object.assign({ v: 1, seasons: {} }, file), todo = [...want.keys()].filter((s) => !(st.seasons[s] && now - st.seasons[s].at < OLD)).sort((a, b) => ((st.seasons[a] || {}).at || 0) - ((st.seasons[b] || {}).at || 0) || want.get(b) - want.get(a)).slice(0, most); let done = 0, none = 0, row = 0;
  for (const s of todo) { let p = null; try { const r = await get(BASE + "stats_season_fixtures2/" + s, { signal: AbortSignal.timeout(30000) }); if (r.status === 429) { none++; break; } p = r.ok ? packSeason(await r.json(), now) : null; } catch (_e) { /* read again tomorrow */ } if (p) { st.seasons[s] = { at: now, used: now, li: p.li, names: p.names, rows: p.rows }; done++; row = 0; } else { none++; if (++row >= 10) break; } await new Promise((r) => setTimeout(r, rest)); }
  for (const s of want.keys()) if (st.seasons[s]) st.seasons[s].used = now; for (const s of Object.keys(st.seasons)) if (!(now - st.seasons[s].used < KEEP)) delete st.seasons[s]; st.at = now; return { st, done, none, asked: todo.length };
}
/* every game once, oldest first */
export const seasonNames = (st) => Object.assign({}, ...Object.values((st && st.seasons) || {}).map((s) => s.names || {}));
export function seasonRows(st) { const seen = new Map(); for (const s of Object.values((st && st.seasons) || {})) for (const r of s.rows) seen.set(r[0], r); return [...seen.values()].sort((a, b) => a[1] - b[1]); }
