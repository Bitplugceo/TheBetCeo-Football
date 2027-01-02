/* LOCKED #51 (owner, 2 Jan 2027): Bangbet picks are translated to SportyBet and booked
   there directly — one SportyBet booking code only (max 50), no Bangbet code and no
   converter. It never places a bet: it asks SportyBet for a share code, and the owner
   decides. The selections are SportyBet's own catalogue numbers (eventId of its list,
   marketId/specifier/outcomeId of the main line only, LOCKED #49); the server checks
   each leg against its own newest prediction first (market listed on SportyBet,
   LOCKED #48, lined by Bangbet, percentage edge passed), never what the page says.
   Odds are booking display only: the Bangbet odds of each leg are handed back beside
   the code to be shown, and decide nothing, are stored nowhere. One request at a
   time, at least four seconds apart, at most sixty a day, and none while SportyBet
   asked us to wait, also when it was the recorder that was told so. */
import { getJson, update } from "./store.js"; import { STATE } from "./sporty.js"; import F from "../shared/fb-formula.js"; import { booksRead } from "./books.js"; import { readOf } from "./bb-lines.js"; import { bookNote } from "./book-log.js";
export const MAX = 50, GAP = 4000, DAILY = 60; const API = "https://www.sportybet.com/api/ng/orders/share";
const HEAD = { "Content-Type": "application/json", Accept: "application/json", clientid: "web", operid: "2", platform: "web", "User-Agent": "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Mobile Safari/537.36" };
/* [{ id, m, pick }]: a pick of one of the five markets, written as the formula writes it; its SportyBet catalogue numbers come from the formula too, main line only */
export function legs(list) { if (!Array.isArray(list) || !list.length || list.length > MAX) return { error: "selections_must_be_1_to_" + MAX }; const out = [], seen = new Set(); for (const x of list) { const id = String((x && x.id) || ""), m = x && x.m, pick = String((x && x.pick) || ""); if (!/^\d{1,12}$/.test(id) || !F.MARKETS.includes(m) || !pick) return { error: "selection_malformed" }; if (seen.has(id)) return { error: "one_pick_a_game" }; seen.add(id); const sel = F.book(id, m, pick); if (!sel) return { error: "market_not_bookable_yet" }; out.push({ id, m, pick, sel }); } return { legs: out }; }
/* why a leg may not be booked, or null. A stale stored slate is cut to the last five first, as on the page, and fn is counted again from the cut form */
export function stop(leg, slate, trust, now, read, released) { const kept = slate && (slate.games || []).find((x) => String(x.id) === leg.id), g = kept && F.withRead(kept, readOf(read, kept)); if (!g) return "game_unknown"; const cut = (l) => (Array.isArray(l) ? l.slice(0, 5) : l), fo = Array.isArray(g.fo) ? g.fo.map(cut) : g.fo, game = Object.assign({}, g, { fo, ve: Array.isArray(g.ve) ? g.ve.map(cut) : g.ve, me: cut(g.me) }, Array.isArray(fo) ? { fn: fo.map((l) => (Array.isArray(l) ? l.length : 0)) } : {}); if (game.t <= now) return "started"; const p = F.predict(game, slate.settings, trust, now), x = p.ok ? p.markets[leg.m] : null; if (x && x.why && x.why[0] === "league") { /* owner manual Release (2 Jan 2027): the page sends the leagues she released; that pause alone is lifted, every other check stands */ if (Array.isArray(released) && released.map(String).includes(String(game.li))) { /* released: fall through to the pick check below with ap restored */ x.ap = true; } else return "league_paused"; } if (!x || !x.ap) return "no_play:" + ((x && x.why && x.why[0]) || "no_prediction"); return x.pick === leg.pick ? null : "another_pick_now"; }
/* LOCKED #51: the Bangbet odds of a leg, for display beside the code only. The kept
   Bangbet answer writes them by SportyBet market number and line (worker/bb-lines.js);
   main line only, so the key is fixed. null when Bangbet showed none: never guessed. */
export function displayOdds(leg, kept) {
  const p = kept && kept.p; if (!p || typeof p !== "object") return null;
  const at = (k, i) => { const r = p[k], v = Array.isArray(r) ? Number(r[i]) : NaN; return v > 1 && isFinite(v) ? v : null; }, pick = leg.pick;
  if (leg.m === "ou") return at("18|2.5", /^Over/.test(pick) ? 0 : 1);
  if (leg.m === "btts") return at("29|", pick === "Yes" ? 0 : 1);
  if (leg.m === "dc") return at("10|", { "1X": 0, "12": 1, "X2": 2 }[pick]);
  if (leg.m === "tt") return at((/^Home/.test(pick) ? "19" : "20") + "|1.5", /Over/.test(pick) ? 0 : 1);
  if (leg.m === "ah") return pick === "Home -0.5" ? at("16|-0.5", 0) : pick === "Away +0.5" ? at("16|-0.5", 1) : pick === "Away -0.5" ? at("16|0.5", 1) : pick === "Home +0.5" ? at("16|0.5", 0) : null;
  return null;
}
async function lane(env, now) { let why = null; const rec = await env.FB_BUCKET.get(STATE).then(async (o) => (o ? JSON.parse(await o.text()) : null)).catch(() => null); await update(env, "book/state.json", { day: "", n: 0, next: 0, pause: 0 }, (s) => { const day = new Date(now).toISOString().slice(0, 10); if (s.day !== day) { s.day = day; s.n = 0; } const until = Math.max(Number(s.pause) || 0, Number(rec && rec.pausedUntil) || 0); why = until > now ? { reason: "gate_paused", retryAt: until } : s.next > now ? { reason: "gate_busy", retryAt: s.next } : s.n >= DAILY || (Number(rec && rec.count) || 0) + s.n >= 150 ? { reason: "gate_cap" } /* one SportyBet budget: recorder+booking+manual share 150/day */ : null; if (why) return false; s.n++; s.next = now + GAP; return s; }); return why; }
export async function bookPost(request, env, now = Date.now(), get = fetch) {
  let body = null; try { body = JSON.parse((await request.text()).slice(0, 20000)); } catch (_e) { return { status: 400, body: { ok: false, error: "bad_json" } }; } const L = legs(body && body.selections); if (L.error) return { status: 400, body: { ok: false, error: L.error } };
  const [slate, trust] = await Promise.all(["slate/slate.json", "trust/trust.json"].map((k) => getJson(env, k, null).then((x) => x.value))); /* Bangbet's read of these games that came after the list was made counts here as it does on the page */
  const reads = await Promise.all(L.legs.map((l) => booksRead({ BRAIN_BUCKET: env.FB_BUCKET }, l.id, now).then((k) => k.find((x) => x.book === "bangbet")).catch(() => null)));
  for (const [i, l] of L.legs.entries()) { const why = stop(l, slate, trust, now, reads[i], Array.isArray(body && body.released) ? body.released.slice(0, 500) : []); if (why) return { status: 403, body: { ok: false, error: "not_open", reason: why, id: l.id, m: l.m } }; }
  const wait = await lane(env, now); if (wait) return { status: 429, body: Object.assign({ ok: false, error: "rate_limited" }, wait) };
  const note = (answer) => bookNote(env.FB_BUCKET, "fb/v1/book/log.json", L.legs.map((l) => ({ marketId: l.sel.marketId, own: true })), answer, now);
  let r, js = null; try { r = await get(API, { method: "POST", headers: HEAD, body: JSON.stringify({ selections: L.legs.map((l) => l.sel) }), signal: AbortSignal.timeout(20000) }); js = JSON.parse(await r.text()); } catch (_e) { /* said below */ }
  if (!r || !js) { if (r && (r.status === 429 || r.status === 403)) await update(env, "book/state.json", {}, (s) => { s.pause = now + 6e5; return s; }); const out = r && (r.status === 429 || r.status === 403) ? { status: 429, body: { ok: false, error: "rate_limited", retryAt: now + 6e5 } } : { status: 502, body: { ok: false, error: "sportybet_not_reached" } }; await note(out.body); return out; }
  const biz = Number(js.bizCode); if (biz === 19411 || r.status === 429 || r.status === 403 || biz !== 10000 && /too many (requests|attempts)|rate.?limit|too frequent|slow down/.test(String(js.message || "").toLowerCase())) { await update(env, "book/state.json", {}, (s) => { s.pause = now + 6e5; return s; }); const out = { status: 429, body: { ok: false, error: "rate_limited", bizCode: biz, retryAt: now + 6e5 } }; await note(out.body); return out; }
  if (biz === 10000 && js.data && typeof js.data.shareCode === "string" && js.data.shareCode.trim()) {
    const odds = L.legs.map((l, i) => ({ id: l.id, odds: displayOdds(l, reads[i]) }));
    const totalOdds = odds.every((o) => o.odds) ? Math.round(odds.reduce((a, o) => a * o.odds, 1) * 100) / 100 : null;
    const out = { status: 200, body: { ok: true, code: js.data.shareCode.trim(), url: [js.data.shareURL, js.data.shareUrl].find((x) => typeof x === "string" && x) || "", odds, totalOdds } };
    await note({ ok: true, bizCode: biz }); return out;
  }
  const out = { status: 422, body: { ok: false, error: String(js.message || "refused").slice(0, 160), reason: "upstream_rejected", bizCode: Number.isFinite(biz) ? biz : null } }; await note(out.body); return out;
}
