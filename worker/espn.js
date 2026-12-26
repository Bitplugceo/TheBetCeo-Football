/* LOCKED INPUT FILE. Owner order (21 Dec 2026): this code fetches or reads stats, fixtures or market lines. No AI model or developer may
   change, rename, refactor or "fix" it unless the owner asks for that change in their own words.
   tests/locked-inputs.test.mjs fails, and the worker is not deployed, when it is changed. */
/* Design: ESPN's open list of football games, with the prices of DraftKings: the main fair price (the owner's order of 26 Dec 2026). One request gives every league of
   one day; a request over several days is refused. ESPN's day is New York's. The games of today are read every quarter of an hour, tomorrow's every half hour, so a
   price of the same hour stands beside every SportyBet page. The answer is put away unread, as bytes, because on a Saturday it has four million characters;
   tools/lines-job.mjs takes it apart every hour. At most one request a run. When ESPN says it is too much, nothing is asked for an hour. */
import { PREFIX } from "./lines-sport.js";
const MIN = 60e3, JSON_TYPE = { httpMetadata: { contentType: "application/json" } };
/* a slot: [days from today, every minutes, minutes the slot ends early] */
export const DAYS = { today: [0, 15, 5], tomorrow: [1, 30, 5], third: [2, 240, 5], fourth: [3, 480, 5] };
export const STATE = "fb/v1/es/state.json", BASE = "https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard?limit=1000&dates=", PAUSE_MS = 60 * MIN;
/* New York's date, so many days on, as 20261226 */
export function espnDay(now, days = 0) { const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(now).split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10).replace(/-/g, ""); }
export function espnNext(last, now) {
  const slot = (t, k) => Math.floor((t + DAYS[k][2] * MIN) / (DAYS[k][1] * MIN)), at = (k) => Number((last || {})[k]) || 0, due = Object.keys(DAYS).filter((k) => slot(now, k) > slot(at(k), k));
  return due.sort((a, b) => (now - at(b)) / DAYS[b][1] - (now - at(a)) / DAYS[a][1])[0] || null;
}
async function ask(day) { const r = await fetch(BASE + day, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(20000) }); return { status: r.status, bytes: new Uint8Array(await r.arrayBuffer()) }; }
export async function espnTick(bucket, now = Date.now(), get = ask) {
  if (!bucket) return { ok: false, why: "no_store" };
  const o = await bucket.get(STATE), st = o ? JSON.parse(await o.text()) || {} : {}; if (now < (st.pausedUntil || 0)) return { ok: true, task: null, why: "paused" };
  const task = espnNext(st.last, now); if (!task) return { ok: true, task: null, why: "not_due" };
  const today = new Date(now).toISOString().slice(0, 10), day = espnDay(now, DAYS[task][0]), save = () => bucket.put(STATE, JSON.stringify(st), JSON_TYPE); if (st.day !== today) Object.assign(st, { day: today, tries: 0, oks: 0 });
  /* written before the request: a run that is cut off is not repeated at once */
  st.last = Object.assign({}, st.last, { [task]: now }); st.tries++; await save(); let why = null, n = 0;
  try {
    const r = await get(day), b = r.bytes; if (r.status === 429 || r.status === 403) st.pausedUntil = now + PAUSE_MS;
    if (r.status !== 200) why = "http_" + r.status; else if (!b || b[0] !== 123 || b[b.length - 1] !== 125) why = "unexpected_answer";
    else { n = b.length; const head = new TextEncoder().encode('{"v":1,"src":"es","at":' + now + ',"day":"' + day + '","raw":'), all = new Uint8Array(head.length + n + 1); all.set(head); all.set(b, head.length); all[all.length - 1] = 125; await bucket.put(PREFIX + "raw/es-" + now + ".json", all, JSON_TYPE); }
  } catch (e) { why = String((e && e.message) || e).slice(0, 120); }
  if (why) { st.err = why; st.errAt = now; } else { st.okAt = now; st.oks++; } await save(); return { ok: !why, task, n, why };
}
