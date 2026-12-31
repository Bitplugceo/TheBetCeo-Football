/* Free-source adapters (owner: free only, no invented keys/endpoints). Live fetch is
   no-key only: MET Norway locationforecast (documented, CC BY, identifying UA required).
   Keyed sources stay disabled no_key until Diana signs up free; unknown names are a
   labelled placeholder and are never fetched. Budgets/backoff/cache are design caps,
   not promised provider limits. */
const SOURCES = { "football-data": { dailyCap: 144, state: "free_tier_labelled", terms: "free tier, verify terms" }, "api-football": { dailyCap: 100, state: "no_key", terms: "free 100/day reported" }, "odds-api": { monthlyCap: 500, state: "no_key", terms: "free 500 credits/month reported" }, "met-norway": { dailyCap: 240, state: "free", terms: "CC BY, identifying UA", ttlMs: 6 * 36e5, spacingMs: 1000 } };
export const adapter = (name) => ({ name, ...(SOURCES[name] || { state: "unknown", placeholder: true }) });
export const parseFootballData = (j) => (j?.matches || []).filter((m) => m.homeTeam?.name && m.awayTeam?.name).map((m) => ({ id: m.id, t: Date.parse(m.utcDate), h: m.homeTeam.name, a: m.awayTeam.name }));
export const parseOddsApi = (j) => Array.isArray(j) ? j.filter((x) => x.home_team && x.away_team).map((x) => ({ id: x.id, t: Date.parse(x.commence_time), h: x.home_team, a: x.away_team, books: (x.bookmakers || []).map((b) => b.key) })) : [];
export function parseMet(j, at) {
  const ts = j?.properties?.timeseries; if (!Array.isArray(ts) || !ts.length) return null;
  const row = ts.reduce((best, x) => Math.abs(Date.parse(x.time) - at) < Math.abs(Date.parse(best.time) - at) ? x : best, ts[0]);
  const d = row.data?.instant?.details || {}, p = row.data?.next_1_hours?.details?.precipitation_amount;
  if (!isFinite(d.air_temperature)) return null;
  return { state: "ok", source: "met-norway", at: Date.parse(row.time), tempC: d.air_temperature, windMs: isFinite(d.wind_speed) ? d.wind_speed : null, precipMm: isFinite(p) ? p : null };
}
/* state is caller-persisted (engine-job supply file): {met:{day,calls,lastAt,backoffUntil,refusals,cache}} */
export async function fetchFree(name, params = {}, opts = {}) {
  const a = adapter(name), now = opts.now ?? Date.now(), state = opts.state || (opts.state = {});
  if (a.state === "no_key") return { state: "no_key", source: name, why: "free key not supplied; never invented, never fetched" };
  if (name !== "met-norway") return { state: a.state === "unknown" ? "unknown" : "placeholder_not_wired", source: name, why: "no verified no-key endpoint wired; placeholder labelled" };
  const { lat, lon, at } = params;
  if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return { state: "unknown", source: name, why: "no venue coordinates; weather unknown, not guessed" };
  const st = state.met || (state.met = { day: "", calls: 0, lastAt: 0, backoffUntil: 0, refusals: 0, cache: {} });
  const day = new Date(now).toISOString().slice(0, 10); if (st.day !== day) { st.day = day; st.calls = 0; }
  const key = lat.toFixed(2) + "," + lon.toFixed(2), hit = st.cache && st.cache[key];
  if (hit && now - hit.at < a.ttlMs) return { state: "ok", source: name, cached: true, weather: parseMet(hit.body, at || now) };
  if (now < st.backoffUntil) return { state: "backoff", source: name, retryAt: st.backoffUntil };
  if (st.calls >= a.dailyCap) return { state: "budget", source: name, why: "design daily cap reached" };
  if (now - st.lastAt < a.spacingMs) return { state: "spacing", source: name, retryAt: st.lastAt + a.spacingMs };
  const get = opts.fetchImpl || fetch; st.calls++; st.lastAt = now;
  let r; try { r = await get("https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=" + lat + "&lon=" + lon, { headers: { "User-Agent": "TheBetCeo-Football/1.0 (personal prediction engine)" }, signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined }); }
  catch (e) { st.refusals = (st.refusals || 0) + 1; st.backoffUntil = now + Math.min(36e5, 15 * 6e4 * 2 ** (st.refusals - 1)); return { state: "backoff", source: name, retryAt: st.backoffUntil, why: String(e && e.message || e).slice(0, 120) }; }
  if (!r.ok) { st.refusals = (st.refusals || 0) + 1; const ra = Number(r.headers && r.headers.get && r.headers.get("retry-after")); st.backoffUntil = now + (ra > 0 ? ra * 1000 : Math.min(36e5, 15 * 6e4 * 2 ** (st.refusals - 1))); return { state: "backoff", source: name, status: r.status, retryAt: st.backoffUntil }; }
  const body = await r.json(); st.refusals = 0; st.backoffUntil = 0; (st.cache || (st.cache = {}))[key] = { at: now, body };
  const weather = parseMet(body, at || now);
  return weather ? { state: "ok", source: name, weather } : { state: "unknown", source: name, why: "MET answer had no usable forecast at kickoff" };
}
