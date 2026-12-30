/* Design: Every hour the pieces the Worker put away are folded into one file per game day, together with the results after ninety minutes, which this job reads from
   Sportradar itself. The pieces are deleted only after the day files are stored; a piece that can not be read is kept, and the run ends red. It reaches the
   storage directly, so it uses none of the Worker's daily requests.
   CF_TOKEN=... CF_ACC=... R2_BUCKET=... node tools/lines-job.mjs            -> only shows what it would do
   CF_TOKEN=... CF_ACC=... R2_BUCKET=... node tools/lines-job.mjs --write    -> stores the day files and deletes the folded pieces */
import { fileURLToPath } from "url"; import path from "path";
import { PREFIX, SPORTRADAR } from "../worker/lines-sport.js"; import { STATE, PLAN } from "../worker/sporty.js"; import { STATE as ESPN } from "../worker/espn.js"; import { openStore } from "./r2-store.mjs"; import { BOOKS_PREFIX, booksHealth } from "../worker/books.js";
import { soonTell } from "../worker/aim.js"; import { packSporty, packCloudbet, packEspn, packScores, readable, newStore, loadDay, foldPiece, joinCloudbet, joinEspn, open, coverage, pieceCount, countPiece, pagePlan, dayOf } from "./lines-core.mjs";
const HOUR = 3600e3, MIN = 60e3, DAY = 864e5, RAW = PREFIX + "raw/", DAYS = PREFIX + "days/", SR = process.env.SR_BASE || "https://stats.fn.sportradar.com/sportradar/en/Etc:UTC/gismo/";
/* which days' games are asked: today's and its neighbours every hour, the week every six hours, two weeks once a day, and a day that has no file yet at once.
 */
export const scoreDays = (now, have = []) => { const h = new Date(now).getUTCHours(), all = Array.from({ length: 19 }, (_, i) => i - 3), near = h === 0 ? all : h % 6 === 0 ? all.filter((d) => d < 8) : [-1, 0, 1]; return all.filter((d) => near.includes(d) || !have.includes(dayOf(now + d * DAY))).map((d) => dayOf(now + d * DAY)); };
const ago = (t, now) => (Number(t) > 0 ? Math.round((now - t) / MIN) + " min ago" : "never");
/* what is wrong with the recorder: a list, empty when all is well. { wait } is not a fault: it waits for the owner or for the first run. SportyBet's own pauses are no
   fault before twelve hours without a page */
export function troubles(state, sb, seen, now, es) {
  const last = Math.max(0, ...Object.values((state && state.last) || {}).map(Number)), cb = (state && state.cb) || {}, out = [];
  if (!last || now - last > 3 * HOUR) out.push("the recorder stands still (Cloudbet last asked " + ago(last, now) + ")");
  else if (cb.err === "no_key" && !((Number(cb.okAt) || 0) > (Number(cb.errAt) || 0))) out.push({ wait: "CLOUDBET_API_KEY is not saved yet: only SportyBet is recorded. Save it under Settings, Secrets and variables, Actions" });
  else if (!seen.cb.pieces && (Number(cb.errAt) || 0) > (Number(cb.okAt) || 0) && now - (Number(cb.okAt) || 0) > 2 * HOUR) out.push(/40[13]/.test(cb.err) ? "Cloudbet refuses the key of this repository (" + cb.err + ")" : "Cloudbet let no read through (" + cb.err + ")");
  if (sb && sb.log && now - (Number(sb.okAt) || sb.log[sb.log.length - 1][0]) > 12 * HOUR) out.push("SportyBet gave no page for twelve hours (" + sb.err + ")");
  if (es && now - (Number(es.okAt) || 0) > 3 * HOUR) out.push("ESPN, the main fair price, gave no list for three hours (" + es.err + ")");
  if (!seen.sr.pieces) out.push("no result list was read"); return out;
}
/* the longest time without a piece of each day, so "seven days without a hole" can be checked */
export function gaps(old, times) {
  const out = Object.assign({ last: {}, days: {} }, old); for (const src of ["sb", "cb", "es"]) for (const t of times[src] || []) { const was = out.last[src]; if (was && t > was) { const d = dayOf(t), x = out.days[d] || (out.days[d] = {}); x[src] = Math.max(x[src] || 0, Math.round((t - was) / MIN)); } if (!was || t > was) out.last[src] = t; } return out;
}
async function readScores(day) {
  for (let i = 0; i < 3; i++) try { if (i) await new Promise((f) => setTimeout(f, 2000 * i)); const r = await fetch(SR + "sport_matches/" + SPORTRADAR + "/" + day + "/1", { signal: AbortSignal.timeout(30000) }), p = r.ok ? packScores(await r.json(), day, Date.now()) : null; if (p) return p; } catch (_e) { /* asked again */ } return null;
}
/* the coming games in counts, for the status page. priced and es: Cloudbet and ESPN show an open home, draw, away price. both: SportyBet does too, beside one of the two */
export function coming(st, now) {
  const o = { games: 0, all: 0, sb: 0, cb: 0, both: 0, priced: 0, es: 0 }, on = (b) => !!b && open((b.w || []).slice(-1)[0]);
  for (const games of st.days.values()) for (const g of Object.values(games)) { if (!(g.t > now) || g.void) continue; o.all++; if (!(g.sb || g.cb || g.es)) continue; const c = on(g.cb), e = on(g.es); o.games++; if (g.sb) o.sb++; if (g.cb) o.cb++; if (c) o.priced++; if (e) o.es++; if (on(g.sb) && (c || e)) o.both++; } return o;
}
const top = (o, n) => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, n).map(([k, v]) => k + " " + v).join(", ") || "none";
export async function main(store = openStore(), WRITE = process.argv.includes("--write"), now = Date.now()) {
  const keyAt = (k) => Number((/-(\d+)\.json$/.exec(k) || [])[1]) || 0, state = await store.json(PREFIX + "state.json"), sb = await store.json(STATE), es = await store.json(ESPN);
  if (!state && !sb && !es) { console.log("The server has not recorded anything yet."); return [{ wait: "the server has just been put up" }]; }
  console.log("Cloudbet: " + JSON.stringify((state && state.cb) || {}) + "\nSportyBet: " + (sb ? "last page " + ago(sb.okAt, now) + ", " + sb.totalNum + " games on " + sb.nPages + " pages, " + sb.count + " requests today, slowed down " + (sb.limited || 0) + " times, last error " + (sb.err || "none") + (sb.errAt ? " " + ago(sb.errAt, now) : "") : "not asked yet") + "\n" + soonTell(sb, now) + "\nESPN: " + (es ? "last list " + ago(es.okAt, now) + ", " + es.oks + " of " + es.tries + " answers today, last error " + (es.err || "none") + (es.errAt ? " " + ago(es.errAt, now) : "") : "not asked yet"));
  try { for (const l of booksHealth(await store.json(BOOKS_PREFIX + "meta.json"), now)) console.log("Extra bookmaker " + l); } catch (e) { console.log("The extra bookmakers could not be looked at: " + ((e && e.message) || e)); }
  const keys = (await store.list(RAW)).filter(keyAt).sort((a, b) => keyAt(a) - keyAt(b)), have = (await store.list(DAYS)).map((k) => (/(\d{4}-\d\d-\d\d)\.json\.gz$/.exec(k) || [])[1]).filter(Boolean), st = newStore(), from = dayOf((keys.length ? Math.min(now, keyAt(keys[0])) : now) - 5 * DAY), need = have.filter((d) => d >= from), done = [], times = { sb: [], cb: [], es: [] }, seen = pieceCount(), packs = [], pages = {}; let kept = 0, rows = 0;
  for (let i = 0; i < need.length; i += 8) for (const [day, f] of await Promise.all(need.slice(i, i + 8).map(async (d) => [d, await store.json(DAYS + d + ".json.gz")]))) { if (!f) throw new Error("day file " + day + " could not be read"); loadDay(st, day, f); }
  for (let i = 0; i < keys.length; i += 6) for (const [k, text] of await Promise.all(keys.slice(i, i + 6).map(async (k) => [k, await store.text(k)]))) {
    let p = null; try { p = JSON.parse(text); p = p.src === "es" ? packEspn(p.raw, p.at) : p.src === "cb" ? packCloudbet(p.raw, p.at) : packSporty(p.raw, p.page, p.at); } catch (_e) { p = null; }
    if (p) countPiece(seen, p); if (!p || !readable(p)) { kept++; continue; } rows += foldPiece(st, p); times[p.src].push(p.at); if (p.src === "sb") { packs.push({ src: "sb", page: p.page, at: p.at, g: p.g.map((g) => ({ t: g.t })) }); const L = pages[p.page] = {}; for (const g of p.g) L[g.c + " - " + g.l] = (L[g.c + " - " + g.l] || 0) + 1; } done.push(k);
  }
  for (const day of scoreDays(now, have)) { const p = await readScores(day); if (!p) { console.log("::warning::The games of " + day + " could not be read."); continue; } foldPiece(st, p); countPiece(seen, p); }
  const found = (name, j) => { const soon = j.missing.filter((g) => g.t < now + 36 * HOUR); return name + " games joined to their game now: " + j.joined + ", not found: " + j.open + ", of them within 36 hours " + soon.length + soon.slice(0, 25).map((g) => "\n  " + g.h + " - " + g.a + " (" + g.li + "), nearest: " + (g.near.join("; ") || "none")).join(""); };
  console.log("Folded " + done.length + " pieces (" + rows + " looks at a game), kept " + kept + " that could not be read. " + found("ESPN", joinEspn(st)) + "\n" + found("Cloudbet", joinCloudbet(st)));
  for (const [k, L] of Object.entries(pages)) console.log("SportyBet page " + k + ": " + top(L, 20));
  for (const [src, name] of [["sb", "SportyBet"], ["es", "ESPN"], ["cb", "Cloudbet"], ["sr", "Games and results"]]) { const c = seen[src]; console.log(name + ": " + c.pieces + " pieces, " + c.ids.size + " games, " + c.looks + " looks" + (src === "sr" ? "" : "; with 1X2 " + (c.mk.w || 0) + ", over/under 2.5 " + (c.mk.o || 0) + ", five markets " + ((c.mk.btts || 0) + (c.mk.dc || 0) + (c.mk.ah || 0) + (c.mk.tt || 0)) + "; not understood: " + top(c.odd, 8)) + (Object.keys(c.note).length ? "; left out: " + top(c.note, 8) : "")); }
  const file = (await store.json(PREFIX + "coverage.json")) || {}, cov = {}, gap = gaps(file.gaps, times), changed = [...st.changed].sort(); for (const [day, games] of st.days) if (day < dayOf(now) && Object.keys(games).length) cov[day] = coverage(games, now);
  for (const day of Object.keys(cov).sort()) { const c = cov[day], x = gap.days[day] || {}; if (c.games) console.log(day + ": " + c.games + " games, SportyBet and a fair price " + c.both + ", result " + c.score + "% (" + c.extra + " after extra time) | SportyBet " + c.sb.games + ", last price " + c.sb.lastMin + " min before the start | Cloudbet " + c.cb.games + ", last price " + c.cb.lastMin + " min, within 45 min " + c.cb.last + "% | ESPN " + c.es.games + ", last price " + c.es.lastMin + " min | longest silence: SportyBet " + (x.sb || "?") + " min, ESPN " + (x.es || "?") + " min, Cloudbet " + (x.cb || "?") + " min"); }
  if (WRITE) {
    for (let i = 0; i < changed.length; i += 6) await Promise.all(changed.slice(i, i + 6).map((day) => store.save(DAYS + day + ".json.gz", { v: 1, day, at: now, games: st.days.get(day) })));
    const all = Object.assign({}, file.days, cov), days = {}; Object.keys(all).sort().slice(-400).forEach((d) => { days[d] = all[d]; }); await store.save(PREFIX + "coverage.json", { v: 1, at: now, days, gaps: gap });
    if (packs.length) { const old = (await store.json(PLAN)) || {}; await store.save(PLAN, { v: 1, at: now, soon: Object.assign({}, old.soon, pagePlan(packs, now)) }); }
    for (let i = 0; i < done.length; i += 8) await Promise.all(done.slice(i, i + 8).map((k) => store.remove(k)));
  }
  const next = coming(st, now); console.log("Coming games: " + next.all + " in two weeks, with a price of any bookmaker " + next.games + ", SportyBet " + next.sb + ", ESPN with a price " + next.es + ", Cloudbet " + next.cb + " (with an open price " + next.priced + "), SportyBet and a fair price " + next.both + ".");
  console.log((WRITE ? "Stored " : "Would store ") + changed.length + " day files" + (WRITE ? ", deleted " + done.length + " folded pieces." : ".")); const bad = troubles(state, sb, seen, now, es); if (kept) bad.push(kept + " pieces could not be read and are kept (not understood: " + top(Object.assign({}, seen.sb.odd, seen.cb.odd, seen.es.odd), 4) + ")");
  if (WRITE) await store.save(PREFIX + "now.json", { v: 1, at: now, next, wrong: bad.map((w) => w.wait || w) }); return bad;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().then((bad) => { bad.forEach((w) => console.log(w.wait ? "::warning::Price recorder: " + w.wait : "::error::Price recorder: " + w)); process.exit(bad.some((w) => !w.wait) ? 1 : 0); }).catch((e) => { console.log("::error::Price recorder: " + ((e && e.stack) || e)); process.exit(1); });
