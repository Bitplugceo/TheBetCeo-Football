/* Design: The football server. Today it is only the price recorder: every five minutes one read of Cloudbet when one is due, and every thirty minutes one page of
   SportyBet, and one read of ESPN when one is due. It puts all away unread (worker/lines.js, worker/espn.js); tools/lines-job.mjs takes them apart every hour. It has no app, no prediction and no booking. */
import { linesTick } from "./lines.js"; import { PREFIX } from "./lines-sport.js"; import { sportyTick, STATE } from "./sporty.js"; import { espnTick, STATE as ESPN } from "./espn.js"; import { usageRoute, backgroundAllowed } from "./usage.js";
export const BUILD = "fb-recorder-1.1.0";
const json = (body, status) => new Response(JSON.stringify(body), { status: status || 200, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
const file = async (env, key) => { try { const o = await env.FB_BUCKET.get(key); return o ? JSON.parse(await o.text()) : null; } catch (_e) { return null; } };
/* times and counts only, never a price */
async function health(env) {
  const store = !!(env && env.FB_BUCKET), c = store ? await file(env, PREFIX + "state.json") : null, s = store ? await file(env, STATE) : null, e = store ? await file(env, ESPN) : null, cb = (c && c.cb) || {};
  return { ok: true, build: BUILD, sport: "Football", store, cloudbetKey: !!String((env && env.CLOUDBET_API_KEY) || "").trim(),
    cloudbet: { okAt: cb.okAt || null, tries: cb.tries || 0, oks: cb.oks || 0, err: cb.err || null, errAt: cb.errAt || null }, sportybet: s ? { okAt: s.okAt || null, games: s.totalNum || 0, pages: s.nPages || 0, today: s.count || 0, limited: s.limited || 0, pausedUntil: s.pausedUntil || null, err: s.err || null, errAt: s.errAt || null } : null,
    espn: e ? { okAt: e.okAt || null, tries: e.tries || 0, oks: e.oks || 0, pausedUntil: e.pausedUntil || null, err: e.err || null, errAt: e.errAt || null } : null };
}
/* what the status page (index.html) shows: counts and times, never a price */
async function status(env) {
  const h = await health(env); if (!h.store) return h; const list = env.FB_BUCKET.list ? await env.FB_BUCKET.list({ prefix: PREFIX + "report/" }).catch(() => null) : null, last = ((list && list.objects) || []).map((o) => o.key).sort().pop();
  const [now, cov, rep] = await Promise.all([file(env, PREFIX + "now.json"), file(env, PREFIX + "coverage.json"), last ? file(env, last) : null]), days = (cov && cov.days) || {}, gaps = (cov && cov.gaps && cov.gaps.days) || {}, keys = Object.keys(days).sort();
  return Object.assign(h, { at: Date.now(), job: now, since: keys[0] || null, recorded: keys.length, games: keys.reduce((n, d) => n + (days[d].games || 0), 0), days: keys.slice(-10).reverse().map((d) => ({ day: d, games: days[d].games, both: days[d].both, score: days[d].score, silence: gaps[d] || null })), report: rep });
}
export default {
  async fetch(request, env) {
    const p = new URL(request.url).pathname; if (request.method !== "GET") return json({ ok: false, error: "method_not_allowed" }, 405);
    try { if (p === "/health") return json(await health(env)); if (p === "/fb/status") return json(await status(env)); if (p === "/usage/v1") return usageRoute(env, json); return json({ ok: false, error: "not_found" }, 404); } catch (e) { return json({ ok: false, error: "worker_exception", detail: String((e && e.message) || e).slice(0, 160) }, 500); }
  },
  async scheduled(event, env, ctx) {
    const at = (event && event.scheduledTime) || Date.now(); if (!(env && env.FB_BUCKET)) { console.log("no storage"); return; }
    const bg = await backgroundAllowed(env); if (!bg.ok) { console.log("background paused: " + bg.used + " requests used today"); return; }
    /* the three work on their own: a fault of one never stops the others */
    const run = (name, p) => ctx.waitUntil(p.then((r) => { if (r.task || r.page) console.log(name, JSON.stringify(r)); }).catch((e) => console.log(name + " failed", String((e && e.message) || e))));
    run("cloudbet", linesTick(env, env.FB_BUCKET, at)); run("sportybet", sportyTick(env.FB_BUCKET, at)); run("espn", espnTick(env.FB_BUCKET, at));
  },
};
