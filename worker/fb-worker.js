/* Design: The football server. Every five minutes it reads one page of SportyBet when one is due, ESPN and the soonest games of Bangbet, and puts the answers away (worker/lines.js, espn.js,
   sporty.js, books.js). The heavy work is done on GitHub every hour (tools/lines-job.mjs, tools/engine-job.mjs) and once a day (tools/past-job.mjs); the server hands out their ready files as they
   are stored, keeps the owner's own picks, sends the notifications and makes SportyBet codes once a market is open. Everything but the counts is behind the PIN. */
import { linesBooks } from "./lines.js"; import { booksLast, booksMeta, booksNow } from "./books.js"; import { readOf } from "./bb-lines.js"; import { PREFIX } from "./lines-sport.js"; import { sportyTick, STATE } from "./sporty.js"; import { espnTick, STATE as ESPN } from "./espn.js"; import { usageRoute, backgroundAllowed } from "./usage.js";
import { createEngineLock } from "./engine-lock.js"; import { pushRoute, pushRenew, pushRetry, pushSettled } from "./push.js"; import { picksGet, picksPost, settleTick } from "./picks.js"; import { bookPost } from "./book.js";
export const BUILD = "fb-engine-1.0.0"; const LOCK = createEngineLock({ pinVars: ["FB_ENGINE_PIN"], salt: "fb", bucket: (env) => env && env.FB_BUCKET }), PUSH = { engine: "fb", name: "Football", subject: "https://bitplugceo.github.io/TheBetCeo-Football/" };
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, If-None-Match, X-FB-Key, X-Engine-Proxy-Token", "Access-Control-Expose-Headers": "ETag" };
/* the ready files, by the address they are asked at */
export const FILES = { "/fb/slate": "slate/slate.json", "/fb/auto": "slate/picks.json", "/fb/results": "slate/results.json", "/fb/learning": "slate/learning.json", "/fb/trust": "trust/trust.json" };
async function ready(request, env, key) {
  const o = env.FB_BUCKET ? await env.FB_BUCKET.get("fb/v1/" + key) : null; if (!o) return json({ ok: false, error: "not_made_yet" }, 404); const tag = '"' + o.etag + '"', H = Object.assign({}, CORS, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-cache", ETag: tag });
  if (request.headers.get("If-None-Match") === tag) { try { await o.body.cancel(); } catch (_e) { /* nothing to stop */ } return new Response(null, { status: 304, headers: H }); } return new Response(o.body, { headers: H });
}
const json = (body, status) => new Response(JSON.stringify(body), { status: status || 200, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, CORS) });
const file = async (env, key) => { try { const o = await env.FB_BUCKET.get(key); return o ? JSON.parse(await o.text()) : null; } catch (_e) { return null; } };
/* times and counts only, never a price */
async function health(env) {
  const store = !!(env && env.FB_BUCKET), m = store ? await booksMeta({ BRAIN_BUCKET: env.FB_BUCKET }) : null, s = store ? await file(env, STATE) : null, e = store ? await file(env, ESPN) : null, bb = (m && m.bangbet) || {};
  return { ok: true, build: BUILD, sport: "Football", store, pin: LOCK.configured(env),
    bangbet: { okAt: bb.okAt || null, games: Object.keys(bb.games || {}).length, reads: bb.reads || 0, failed: bb.failed || 0, pausedUntil: bb.pausedUntil || null, err: bb.err || null, errAt: bb.errAt || null }, sportybet: s ? { okAt: s.okAt || null, games: s.totalNum || 0, pages: s.nPages || 0, today: s.count || 0, limited: s.limited || 0, pausedUntil: s.pausedUntil || null, err: s.err || null, errAt: s.errAt || null } : null,
    espn: e ? { okAt: e.okAt || null, tries: e.tries || 0, oks: e.oks || 0, pausedUntil: e.pausedUntil || null, err: e.err || null, errAt: e.errAt || null } : null };
}
/* what the status page (index.html) shows: counts and times, never a price */
async function status(env) {
  const h = await health(env); if (!h.store) return h; const list = env.FB_BUCKET.list ? await env.FB_BUCKET.list({ prefix: PREFIX + "report/" }).catch(() => null) : null, last = ((list && list.objects) || []).map((o) => o.key).sort().pop();
  const [now, cov, rep] = await Promise.all([file(env, PREFIX + "now.json"), file(env, PREFIX + "coverage.json"), last ? file(env, last) : null]), days = (cov && cov.days) || {}, gaps = (cov && cov.gaps && cov.gaps.days) || {}, keys = Object.keys(days).sort();
  return Object.assign(h, { at: Date.now(), job: now, since: keys[0] || null, recorded: keys.length, games: keys.reduce((n, d) => n + (days[d].games || 0), 0), days: keys.slice(-10).reverse().map((d) => ({ day: d, games: days[d].games, both: days[d].both, score: days[d].score, silence: gaps[d] || null })), report: rep });
}
/* Design (owner's order of 30 December 2026: the latest line counts): a game that is opened, played or booked is asked for at Bangbet at that moment. A read younger than a minute is good enough;
   when nobody answers, the kept one of the last 90 minutes counts, with its own time */
async function now1(env, id) {
  if (!/^\d{1,12}$/.test(String(id || ""))) return { ok: false, error: "bad_id" }; const k = (await booksNow({ BRAIN_BUCKET: env.FB_BUCKET }, { fetch: (u, o) => fetch(u, Object.assign({ signal: AbortSignal.timeout(8000) }, o)) }, id)).find((x) => x.book === "bangbet");
  return { ok: true, id, at: Date.now(), read: k ? readOf(k) : null, h: k ? k.home : "", a: k ? k.away : "" };
}
/* in a browser only the engines' own pages may read the answers; the public copy of the app stays open to all */
const OWN_PAGE = /^https:\/\/(([a-z0-9-]+\.)?thebetceo-(basketball|ice-hockey|american-football|tennis|baseball|football)\.pages\.dev|bitplugceo\.github\.io)$|^http:\/\/127\.0\.0\.1(:\d+)?$/; /* 127.0.0.1: the hourly robots open the page on their own machine */
export function ownPagesOnly(request, res) {
  const from = request.headers.get("Origin");
  if (!from || res.headers.get("Access-Control-Allow-Origin") !== "*") return res;
  const own = OWN_PAGE.test(from) || from === new URL(request.url).origin;
  const put = (r) => { if (own) r.headers.set("Access-Control-Allow-Origin", from); else r.headers.delete("Access-Control-Allow-Origin"); r.headers.append("Vary", "Origin"); return r; };
  try { return put(res); } catch (_e) { return put(new Response(res.body, res)); } /* an answer of another server can not be changed itself */
}
export default {
  async fetch(request, env, ctx) { const res = await engine.fetch(request, env, ctx); return new URL(request.url).pathname.startsWith("/app-mirror/") ? res : ownPagesOnly(request, res); },
  scheduled: (event, env, ctx) => engine.scheduled(event, env, ctx),
};
const engine = {
  async fetch(request, env) {
    try {
      let url = new URL(request.url); if (url.pathname.startsWith("/app-mirror/")) return await appMirrorRoute(request, url, "/TheBetCeo-Football/"); if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
      const lock = await LOCK.route(request, env, url); if (lock) return lock; const read = request.method === "GET", body = (r) => json(r.body, r.status);
      /* counts and times only, so the state of the recorder can be looked at without the PIN */
      if (read && url.pathname === "/health") return json(await health(env)); if (read && url.pathname === "/fb/status") return json(await status(env));
      const rn = await pushRenew(request, url, env); if (rn) return rn; /* a phone with a new address: tells it with the app closed, proves itself with its old one */
      const g = await LOCK.gate(request, env, url); if (g.response) return g.response; request = g.request; url = g.url; const p = url.pathname, push = await pushRoute(request, url, env, PUSH); if (push) return push;
      if (p === "/fb/picks" && request.method === "POST") return body(await picksPost(request, env)); if (p === "/fb/book" && request.method === "POST") return LOCK.configured(env) ? body(await bookPost(request, env)) : json({ ok: false, error: "pin_not_set" }, 403); if (!read) return json({ ok: false, error: "method_not_allowed" }, 405);
      if (p === "/fb/picks") return body(await picksGet(request, env)); if (p === "/fb/now") return json(await now1(env, url.searchParams.get("id"))); if (p === "/usage/v1") return usageRoute(env, json); if (Object.prototype.hasOwnProperty.call(FILES, p)) return await ready(request, env, FILES[p]); return json({ ok: false, error: "not_found" }, 404);
    } catch (e) { return json({ ok: false, error: "worker_exception", detail: String((e && e.message) || e).slice(0, 160) }, 500); }
  },
  async scheduled(event, env, ctx) {
    /* Design: Bangbet is read after everything else of this run (worker/books.js) */
    const last = booksLast(ctx); ctx = last.ctx;
    const at = (event && event.scheduledTime) || Date.now(); if (!(env && env.FB_BUCKET)) { console.log("no storage"); return; }
    const bg = await backgroundAllowed(env); if (!bg.ok) { console.log("background paused: " + bg.used + " requests used today"); return; }
    /* they work on their own: a fault of one never stops the others */
    const run = (name, p) => ctx.waitUntil(p.then((r) => { if (r.task || r.page) console.log(name, JSON.stringify(r)); }).catch((e) => console.log(name + " failed", String((e && e.message) || e))));
    run("push again", pushRetry(env, PUSH).then((r) => (r ? { task: "push", tried: r.tried, sent: r.sent, error: r.error } : {})));
    run("sportybet", sportyTick(env.FB_BUCKET, at)); run("espn", espnTick(env.FB_BUCKET, at));
    if (new Date(at).getUTCMinutes() % 10 < 5) run("settle", settleTick(env, at).then(async (r) => { const n = r.notify || []; if (n.length) await pushSettled(env, PUSH, n); return n.length ? { task: "settled", n: n.length } : {}; }));
    try { last.run(env.FB_BUCKET, at, (got) => linesBooks(env.FB_BUCKET, got, at)); } catch (_b) {}
  },
};

/* Design: The page is also served by this worker, so the Home Screen app updates without a VPN. */
const APP_MIRROR_ORIGIN = "https://bitplugceo.github.io";
const APP_MIRROR_TYPES = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", json: "application/json", webmanifest: "application/manifest+json", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", svg: "image/svg+xml", css: "text/css; charset=utf-8" };
async function appMirrorRoute(request, url, repoPath) {
  if (!url.pathname.startsWith("/app-mirror/")) return null;
  const H = { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store", "X-App-Mirror": "1" };
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: Object.assign({ "Access-Control-Allow-Methods": "GET", "Access-Control-Allow-Headers": "*" }, H) });
  if (request.method !== "GET") return new Response("method not allowed", { status: 405, headers: H });
  let rel = null; try { rel = decodeURIComponent(url.pathname.slice("/app-mirror/".length)); } catch (_e) { return new Response("bad path", { status: 400, headers: H }); }
  if (!/^[A-Za-z0-9._\/-]{0,200}$/.test(rel) || rel.indexOf("..") >= 0 || rel.indexOf("//") >= 0) return new Response("bad path", { status: 400, headers: H });
  const file = rel === "" || rel.endsWith("/") ? rel + "index.html" : rel;
  const ext = (/\.([a-z0-9]+)$/i.exec(file) || [])[1] || "";
  if (!Object.prototype.hasOwnProperty.call(APP_MIRROR_TYPES, ext.toLowerCase())) return new Response("not served", { status: 404, headers: H });
  let r;
  try { r = await fetch(APP_MIRROR_ORIGIN + repoPath + file, { signal: AbortSignal.timeout(15000), cf: { cacheTtl: 20, cacheEverything: true } }); }
  catch (_e) { return new Response("github unreachable", { status: 502, headers: H }); }
  if (!r.ok) return new Response("github " + r.status, { status: r.status === 404 ? 404 : 502, headers: H });
  const tag = String(r.headers.get("ETag") || "").replace(/^W\//, "");
  if (tag && url.searchParams.get("have") === tag) { try { await r.body.cancel(); } catch (_c) {} return new Response(null, { status: 204, headers: H }); }
  H["X-App-Tag"] = tag; H["Access-Control-Expose-Headers"] = "X-App-Tag";
  return new Response(r.body, { status: 200, headers: Object.assign({ "Content-Type": APP_MIRROR_TYPES[ext.toLowerCase()] }, H) });
}
