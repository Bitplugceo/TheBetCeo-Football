/* Design: The picks of the owner's phones, so every phone shows the same. One file a month. A pick is stored as it was before the start and never changed after it; made again before
   the start only a pick whose price rule failed since gives way. The result is not written into it: it is worked out from the scores after ninety minutes (results.json, made every
   hour), so a corrected score corrects the pick. A result typed in by hand stands above it. A deleted pick stays deleted on every phone. */
import F from "../shared/fb-formula.js"; import { getJson, putJson, update, hasStore, PREFIX } from "./store.js"; import { pushItemOf } from "./push.js";
const DAY = 864e5, monthOf = (ms) => new Date(ms).toISOString().slice(0, 7), key = (user, m) => "mine/" + user + "/" + m + ".json", num = (v, a, b) => (typeof v === "number" && v >= a && v <= b ? v : null), txt = (v, n) => String(v == null ? "" : v).slice(0, n);
export async function userOf(request) { const k = String(request.headers.get("X-FB-Key") || "").trim(); if (!k) return "default"; const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("fb-picks|" + k)); return [...new Uint8Array(h)].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join(""); }
export function cleanPick(p, now) {
  if (!p || typeof p !== "object" || !/^\d{1,12}$/.test(String(p.id)) || !["ou","btts","dc","ah","tt"].includes(p.m)) return null; const t = typeof p.t === "number" ? p.t : NaN, at = typeof p.at === "number" ? p.at : NaN; if (!(t > now - 40 * DAY && t < now + 40 * DAY) || !(at > 0 && at < t && at <= now + 6e4)) return null;
  const PICKS = { ou: ["Over 2.5", "Under 2.5"], btts: ["Yes", "No"], dc: ["1X", "X2", "12"], ah: ["Home -0.5", "Away -0.5", "Home +0.5", "Away +0.5"], tt: ["Home Over 1.5", "Home Under 1.5", "Away Over 1.5", "Away Under 1.5"] };
  const pick = PICKS[p.m].includes(String(p.pick)) ? String(p.pick) : null, c = num(p.p, 0.0001, 0.9999); if (!pick || !c) return null;
  const hand = p.hand && /^(win|loss|void)$/.test(p.hand.st) && typeof p.hand.at === "number" && p.hand.at >= t ? { st: p.hand.st, r: /^\d{1,2}-\d{1,2}$/.test(p.hand.r) && p.hand.r.split("-").every((x) => Number(x) <= 30) ? p.hand.r : null, at: Math.min(p.hand.at, now) } : null; if (p.hand && !hand) return null;
  /* LOCKED #48 saved-prediction correction: no price is required or kept. An old row (price
     field, or made before the new rule) is re-evaluated and marked; the hand settlement stands. */
  const base = { sig: p.id + "|" + p.m, id: String(p.id), t, m: p.m, pick, p: c, e: num(p.e, -1000, 1000), u: num(p.u, -100, 100), k: /^(rt|form)$/.test(p.k) ? p.k : "", g: /^[ABC]$/.test(p.g) ? p.g : "", play: p.play === true || p.play === 1, h: txt(p.h, 60), a: txt(p.a, 60), l: txt(p.l, 80), c: txt(p.c, 40), li: txt(p.li, 20), f: txt(p.f, 30), at, hand, handAt: Math.min(Number(p.handAt) || 0, now), n: p.n === 1 ? 1 : undefined, back: Math.min(Number(p.back) || 0, now),
    correctedAt: num(p.correctedAt, 1, now + 6e4) || undefined, regradedAt: num(p.regradedAt, 1, now + 6e4) || undefined, regrade: txt(p.regrade, 40) || undefined, regradeWhy: txt(p.regradeWhy, 120) || undefined, rulePass: p.rulePass === 0 || p.rulePass === 1 ? p.rulePass : undefined, wasGrade: /^[ABC]$/.test(p.wasGrade || "") ? p.wasGrade : undefined, wasPlay: p.wasPlay === 0 || p.wasPlay === 1 ? p.wasPlay : undefined };
  if (p.x !== undefined || p.price !== undefined || at < F.RULE_AT) return F.regradeSaved(Object.assign(base, p.x !== undefined ? { x: p.x } : {}, p.by ? { by: txt(p.by, 20) } : {}), { market: p.m, now });
  return base;
}
export async function picksPost(request, env, now = Date.now()) {
  let body = null; try { const t = await request.text(); if (t.length > 4e5) return { status: 413, body: { ok: false, error: "too_large" } }; body = JSON.parse(t); } catch (_e) { return { status: 400, body: { ok: false, error: "bad_json" } }; }
  const add = Array.isArray(body && body.picks) ? body.picks.slice(0, 200) : [], del = Array.isArray(body && body.deleted) ? body.deleted.slice(0, 200) : []; if (!add.length && !del.length) return { status: 400, body: { ok: false, error: "picks_or_deleted_required" } };
  const user = await userOf(request), by = new Map(), at = (m) => { if (!by.has(m)) by.set(m, { add: [], del: [] }); return by.get(m); }; let refused = 0, added = 0, changed = 0, kept = 0, deleted = 0;
  for (const p of add) { const c = cleanPick(p, now); if (c) at(monthOf(c.t)).add.push(c); else refused++; } for (const d of del) { if (d && /^\d{1,12}\|(ou|btts|dc|ah|tt|draw|score)$/.test(d.sig) && Number(d.t) > 0 && Number(d.t) < now + 60 * DAY && Number(d.at) > 0) at(monthOf(Number(d.t))).del.push({ ...d, at: Math.min(Number(d.at), now) /* a phone whose clock is ahead */ }); else refused++; }
  for (const [m, w] of by) { const was = [added, changed, kept, deleted]; await update(env, key(user, m), { v: 1, rows: {} }, (doc) => {
    [added, changed, kept, deleted] = was; const R = doc.rows || (doc.rows = {}); let touched = false;
    for (const c of w.add) { const ex = R[c.sig], back = c.back; delete c.back;
      if (ex && ex.del) { if (!(back > ex.del) && !(c.at > ex.del)) { kept++; continue; } R[c.sig] = c; added++; touched = true; }
      else if (!ex) { R[c.sig] = c; added++; touched = true; }
      else if (c.correctedAt && !ex.correctedAt && ex.pick === c.pick && ex.at === c.at) { R[c.sig] = Object.assign({}, c, { hand: ex.hand || c.hand, handAt: Math.max(ex.handAt || 0, c.handAt || 0) }); changed++; touched = true; }
      else if (JSON.stringify(ex.hand || null) !== JSON.stringify(c.hand || null) && ex.at === c.at && (c.hand ? c.hand.at : c.handAt || 0) >= Math.max(ex.hand ? ex.hand.at : 0, ex.handAt || 0)) { ex.hand = c.hand; ex.handAt = c.hand ? c.hand.at : c.handAt || 0; changed++; touched = true; }
      /* a result typed in by hand reaches the stored pick also when that one was made on another phone: the score that was typed decides it */
      else if (!c.hand && c.handAt && c.handAt >= Math.max(ex.hand ? ex.hand.at : 0, ex.handAt || 0)) { ex.hand = null; ex.handAt = c.handAt; changed++; touched = true; } else if (c.hand && !(Math.max(ex.hand ? ex.hand.at : 0, ex.handAt || 0) >= c.hand.at) && (c.hand.st === "void" || c.hand.r || c.pick === ex.pick)) { const st = c.hand.st === "void" || c.pick === ex.pick ? c.hand.st : F.settle(ex.m, ex.pick, c.hand.r.split("-").map(Number)); if (st) { ex.hand = { ...c.hand, st }; ex.handAt = c.hand.at; changed++; touched = true; } else kept++; } else kept++; }
    for (const d of w.del) { const ex = R[d.sig]; if (ex && (ex.del >= Number(d.at) || !ex.del && ex.at > Number(d.at))) continue; R[d.sig] = { sig: d.sig, del: Number(d.at), t: Number(d.t) }; deleted++; touched = true; }
    return touched ? doc : false; }); }
  if (by.size) { const u = (await getJson(env, "mine/users.json", { users: {} })).value; if (!(u.users && u.users[user] > now - DAY)) await update(env, "mine/users.json", { users: {} }, (x) => { x.users = x.users || {}; x.users[user] = now; return x; }); }
  return { status: 200, body: { ok: true, added, changed, kept, deleted, refused } };
}
/* a game moved to another month leaves its pick in two files: a deletion counts first, unless the pick was made again after it, then a result typed in by hand, then the later file */
const newer = (a, b) => (a.del || b.del ? (a.del && b.del ? a.del >= b.del : a.del ? !(b.at > a.del) : a.at > b.del) : Math.max(a.hand ? a.hand.at : 0, a.handAt || 0) >= Math.max(b.hand ? b.hand.at : 0, b.handAt || 0));
export async function picksGet(request, env, now = Date.now()) {
  const user = await userOf(request), months = (() => { const out = [], d = new Date(now - 60 * DAY); d.setUTCDate(1); while (d.getTime() <= now + 40 * DAY) { out.push(monthOf(d.getTime())); d.setUTCMonth(d.getUTCMonth() + 1); } return out; })(), rows = [], deleted = [], one = new Map(); for (const doc of await Promise.all(months.map((m) => getJson(env, key(user, m), null)))) { if (doc.unreadable) return { status: 503, body: { ok: false, error: "store_corrupt" } }; for (const r of Object.values((doc.value && doc.value.rows) || {})) { const ex = one.get(r.sig); if (!ex || newer(r, ex)) one.set(r.sig, r); } }
  for (const r of one.values()) (r.del ? deleted : rows).push(r.del ? r : (cleanPick(r, now) || r)); /* old saved rows are corrected on read; the phone saves and syncs them back */
  return { status: 200, body: { ok: true, at: now, rows: rows.filter((r) => ["ou","btts","dc","ah","tt"].includes(r.m) && ({ ou: ["Over 2.5", "Under 2.5"], btts: ["Yes", "No"], dc: ["1X", "X2", "12"], ah: ["Home -0.5", "Away -0.5", "Home +0.5", "Away +0.5"], tt: ["Home Over 1.5", "Home Under 1.5", "Away Over 1.5", "Away Under 1.5"] }[r.m] || []).includes(r.pick) && r.t > now - 35 * DAY), deleted } };
}
/* tells the phones what was settled, of the owner's own picks and, since the owner's order of 30 December 2026 (LOCKED #37), of every pick of the engine in Tracked Picks, as the other engines do: only when the hourly job wrote new results. told keeps what was said once */
export async function settleTick(env, now) {
  if (!hasStore(env)) return { ok: false }; const head = env.FB_BUCKET.head ? await env.FB_BUCKET.head(PREFIX + "slate/results.json") : null, st = (await getJson(env, "mine/told.json", { seen: "", told: {} })).value; if (!head || head.etag === st.seen) return { ok: true, same: true };
  const doc = (await getJson(env, "slate/results.json", null)).value || {}, res = doc.games || {}, shown = doc.shown || {}, users = Object.keys(((await getJson(env, "mine/users.json", { users: {} })).value || {}).users || {}).slice(0, 30), notify = [], told = Object.assign({}, st.told), own = new Set(), said = new Set(); /* told is kept across looks: a pick that leaves and re-enters the window is never told twice */
  for (const user of users) for (const m of new Set([monthOf(now - 3 * DAY), monthOf(now)])) for (const r of Object.values(((await getJson(env, key(user, m), null)).value || {}).rows || {})) {
    own.add(r.id + "|" + r.m); if (r.del || r.hand || !(r.t < now && r.t > now - 4 * DAY)) continue; const x = res[r.id], pick = F.follow(r, shown[r.id]), o = x && pick && F.settle(r.m, pick, x[0] === "void" ? "void" : x), k = user + "|" + r.sig; if (!o) continue; told[k] = o;
    if (st.seen && st.told[k] !== o && !said.has(r.sig + "|" + o)) { said.add(r.sig + "|" + o); notify.push(Object.assign(pushItemOf({ pick: pick, homeTeam: r.h, awayTeam: r.a }, o, null), x[0] === "void" ? {} : { sc: x[0] + "-" + x[1] })); } }
  /* auto: 1 since the engine's own picks are told; the first look only writes down what is settled already */
  const auto = ((await getJson(env, "slate/picks.json", null)).value || {}).picks;
  for (const p of Array.isArray(auto) ? auto : []) {
    if (!p || p.no || own.has(p.id + "|" + p.m) || !/^(win|loss|push|void)$/.test(p.st) || !(p.t < now && p.t > now - 4 * DAY)) continue; const k = "auto|" + p.id + "|" + p.m, x = p.r || res[p.id]; told[k] = p.st;
    if (st.auto && st.told[k] !== p.st && !said.has(p.id + "|" + p.m + "|" + p.st)) { said.add(p.id + "|" + p.m + "|" + p.st); notify.push(Object.assign(pushItemOf({ pick: p.pick, homeTeam: p.h, awayTeam: p.a }, p.st, null), Array.isArray(x) && x[0] !== "void" ? { sc: x[0] + "-" + x[1] } : {})); }
  }
  await putJson(env, "mine/told.json", { seen: head.etag, auto: 1, told: Object.fromEntries(Object.entries(told).slice(-5000)) }); return { ok: true, notify, users: users.length };
}
