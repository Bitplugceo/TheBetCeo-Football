/* LOCKED INPUT FILE. Owner order (21 Dec 2026): this code fetches or reads stats, fixtures or market lines. No AI model or developer may
   change, rename, refactor or "fix" it unless the owner asks for that change in their own words.
   tests/locked-inputs.test.mjs fails, and the worker is not deployed, when it is changed. */
/* Design: SportyBet's list of football games: one page of 100 games every 10 minutes (the owner's order of 30 Dec 2026, the pace of the other engines), and never a second request in
   between. Only the timer comes here, and the state is written before the request, so a run that is cut off never asks twice. When SportyBet says it is too much,
   nothing is asked for 10 minutes, then 20, then 30, as in the other engines. The list has about eight pages, ordered by league and not by time. Every page is read in turn (the owner's order of 29 Dec 2026: all matches, complete): one request every ten minutes, never more often. The page with the most games starting soon goes first (sb/plan.json, written every hour by tools/lines-job.mjs), a page never read goes before all, and no page waits longer than two hours before it is due again in the turn.
   Once every page is known, every second request is aimed at the games of the next hours (the owner's order of 30 Dec 2026, worker/aim.js); it takes the place of a page and adds no request. */
import { linesPage } from "./lines.js";
import { SOON, SOON_PIECE, soonPath, soonNext, soonAnswer } from "./aim.js";
/* LOCKED NOTE #14: chosen by the owner, see LOCKED-NOTES.md. */
export const GAP_MS = 10 * 60e3, PAUSE_MIN_MS = 10 * 60e3, PAUSE_MAX_MS = 30 * 60e3, DAILY_CAP = 150, PAGE_SIZE = 100, MAX_PAGES = 20, OLD_MS = 2 * 3600e3;
export const STATE = "fb/v1/sb/state.json", PLAN = "fb/v1/sb/plan.json", BASE = "https://www.sportybet.com/api/ng/";
export const HEADERS = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36", Accept: "application/json", Referer: "https://www.sportybet.com/ng/", clientid: "web", operid: "2", platform: "web" };
export const pagePath = (page) => "factsCenter/pcUpcomingEvents?sportId=" + encodeURIComponent("sr:sport:1") + "&marketId=1,18,10,11,16,19,20,29&pageSize=" + PAGE_SIZE + "&pageNum=" + page;
export const limited = (status, text) => status === 429 || /"bizCode"\s*:\s*19411|rate limit exceeded/i.test(String(text).slice(0, 600)) || (status === 403 && /request blocked|could not be satisfied/i.test(String(text).slice(0, 4000)));
export function nextPage(st, plan, now) {
  /* LOCKED NOTE #1: chosen by the owner, see LOCKED-NOTES.md. */
  const n = Math.max(1, Math.min(MAX_PAGES, Math.max(Number(st.nPages) || 1, Math.ceil((Number(st.totalNum) || 0) / PAGE_SIZE)))), at = (p) => Number((st.tried || {})[p]) || 0, soon = (p) => Math.min(4, (Number(plan && plan.soon && plan.soon[p]) || 0) / 5), all = Array.from({ length: n }, (_, i) => i + 1);
  const rank = (p) => (!at(p) ? Infinity : now - at(p) >= OLD_MS ? 1e12 + now - at(p) : (now - at(p)) * (1 + soon(p)));
  return all.reduce((a, b) => (rank(b) > rank(a) ? b : a));
}
async function ask(path) { const r = await fetch(BASE + path, { headers: HEADERS, signal: AbortSignal.timeout(20000) }); return { status: r.status, text: await r.text() }; }
const load = async (bucket, key) => { const o = await bucket.get(key); return o ? JSON.parse(await o.text()) || {} : {}; };
export async function sportyTick(bucket, now = Date.now(), get = ask) {
  if (!bucket) return { ok: false, why: "no_store" };
  const st = await load(bucket, STATE); /* a state that can not be read stops the run: without it nobody knows when the last request was */
  if (now < (st.pausedUntil || 0)) return { ok: true, page: null, why: "paused", until: st.pausedUntil };
  if (now + 55e3 < (st.nextAt || 0)) return { ok: true, page: null, why: "not_due" };
  const day = new Date(now).toISOString().slice(0, 10); if (st.day !== day) Object.assign(st, { day, count: 0 }); if (st.count >= DAILY_CAP) return { ok: true, page: null, why: "daily_cap" };
  let plan = null; try { plan = await load(bucket, PLAN); } catch (_e) { /* the oldest page then */ }
  let page = nextPage(st, plan, now); const pages = Array.from({ length: Number(st.nPages) || 0 }, (_, i) => Number((st.tried || {})[i + 1]) || 0), soon = pages.every(Boolean) && soonNext(pages.length, st, Math.min(...pages), now); if (soon) page = SOON;
  const save = () => bucket.put(STATE, JSON.stringify(st), { httpMetadata: { contentType: "application/json" } });
  st.v = 1; st.nextAt = now + GAP_MS; st.count++; st.soonLast = soon; if (soon) st.soonAsked = now; else st.tried = Object.assign({}, st.tried, { [page]: now }); await save();
  let why = null, n = 0;
  try {
    const r = await get(soon ? soonPath(pagePath, st) : pagePath(page)), text = String(r.text || "");
    if (limited(r.status, text)) { st.pauseMs = Math.min(PAUSE_MAX_MS, st.pauseMs ? st.pauseMs * 2 : PAUSE_MIN_MS); st.pausedUntil = now + st.pauseMs; st.limited = (st.limited || 0) + 1; st.limitedAt = now; why = "rate_limit"; }
    else if (r.status !== 200) why = "http_" + r.status;
    else if (!/"bizCode"\s*:\s*10000\b/.test(text.slice(0, 400))) why = "unexpected_answer";
    else {
      st.pauseMs = 0; const total = Number((/"totalNum"\s*:\s*(\d+)/.exec(text) || [])[1]) || 0; const answer = soon ? soonAnswer(st, text, total, PAGE_SIZE, Object.values((plan && plan.soon) || {}).reduce((a, b) => a + (Number(b) || 0), 0), now) : null;
      if (answer && answer.kind === "page") { page = 1; st.tried[1] = now; } /* what came is the first page: it is kept as that */
      if (total && page !== SOON) { st.totalNum = total; st.nPages = Math.min(MAX_PAGES, Math.ceil(total / PAGE_SIZE)); for (const p of Object.keys(st.tried)) if (Number(p) > st.nPages) delete st.tried[p]; }
      n = text.length; if (text.indexOf('"eventId"') >= 0) await linesPage(bucket, { text, page: page === SOON ? SOON_PIECE : page, at: now }); else why = (page > 1 || page === SOON) && !total ? null : "no_games";
    }
  } catch (e) { why = String((e && e.message) || e).slice(0, 120); }
  if (why) { st.err = why; st.errAt = now; } else { st.okAt = now; st.oks = (st.oks || 0) + 1; }
  st.log = [[now, page, why || "ok", n]].concat(st.log || []).slice(0, 48); await save();
  return { ok: !why, page, n, why };
}
