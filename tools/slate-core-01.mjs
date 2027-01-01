/* Split part 1 of 2 of tools/slate-core.mjs (maximum-split pilot; behaviour unchanged). */
import { mkList } from "./lines-core.mjs";
import F from "../shared/fb-formula.js";
import { expect } from "./ratings-core.mjs";
import { findSame } from "./team-names.mjs"; import { altFromBooks, contextOf } from "./supply-core.mjs"; const MIN = 6e4, HOUR = 36e5, DAY = 864e5;
import "../shared/one-rule.js";
/* Design: From the day files to predictions. Every game of the coming two weeks gets a prediction for the five markets, also without any price: then from the ratings.
   A pick is a prediction whose percentage edge threshold holds. It is stored the first time that happens on the last day before the start, with the chance, edge, formula and the
   time, and never changes afterwards: in shadow until its market has proven itself. What the prediction said at the last look before the start is kept too, for every game. */
export const AHEAD = 15 * DAY; export const r4 = (x) => (x === null || x === undefined ? null : Math.round(x * 1e4) / 1e4), minuteAt = (list, min) => { let x = null; for (const v of list || []) { if (v[0] > min) break; x = v; } return x; };
export const looks = (b) => { let t = 0; return ((b && b.s) || []).map((d) => (t += d)); }, lastLook = (b, min) => { let x = null; for (const m of looks(b)) { if (m > min) break; x = m; } return x; };
/* what was known about a game at a moment, in the shape the formula reads. books: which fair prices may be used */
export function snapshot(id, g, at, extra = {}) {
  const min = extra.min ?? Math.floor(at / MIN), take = (b) => { const m = b ? lastLook(b, min) : null; return m === null ? null : { b, m }; }, sb = take(g.sb), bb = take(g.bb), o = { id, t: g.t, c: g.c || "", l: g.l || "", li: String(g.li ?? ""), h: g.h || "", a: g.a || "" }; if (g.w) o.wm = 1; const raw = extra.forms && extra.forms(g, id), cut = (l) => (Array.isArray(l) ? l.slice(0, 5) : l), ff = raw ? { fo: raw.fo ? raw.fo.map(cut) : raw.fo, ve: raw.ve ? raw.ve.map(cut) : raw.ve, me: cut(raw.me) } : raw; o.fn = ff && ff.fo ? ff.fo.map((x) => x.length) : extra.fn || [0, 0]; o.fnKnown = !!(extra.fn || (ff && ff.fo && ff.fo[0] && ff.fo[0].length && ff.fo[1] && ff.fo[1].length)); /* empty side is unknown, not proven few; last five only */ if (ff) { o.fo = ff.fo; o.ve = ff.ve; o.me = ff.me; } if (g.void) o.void = 1;
  /* the prices that can be played: of SportyBet and Bangbet the newest read counts for each box (newest in shared/fb-formula.js) */
  const read = (k, x) => { const b = x.b, w = minuteAt(b.w, x.m), t = minuteAt(b.o, x.m), r = { k, at: x.m * MIN, w: w ? w.slice(1, 4) : [0, 0, 0] };
    /* five-market prices only from a look within the fresh hour of this snapshot, never a stale leftover */
    const mkE = minuteAt(mkList(b), x.m), mk = mkE && x.m - mkE[0] <= F.RULE.fresh && mkE[1] && Object.keys(mkE[1]).length ? mkE[1] : null; if (mk) r.mk = mk;
    if (t && t[1] > 1000 && t[2] > 1000) r.t = [2.5, t[1], t[2]]; return r; };
  if (sb) o.sb = F.newest(null, read("sb", sb)); if (bb) o.sb = F.newest(o.sb, read("bb", bb));
o.context = contextOf(Object.assign({}, g, o));
  /* LOCKED #48: odds only identified lines transiently. What stands in the snapshot is which boxes
     SportyBet lists and which lines Bangbet lists, and when — no price value. */
  if (o.sb) { o.sporty = o.sb.sporty || null; o.bangbet = o.sb.bangbet || null; o.sb = { at: o.sb.at, by: o.sb.by, ats: o.sb.ats, sporty: o.sb.sporty, bangbet: o.sb.bangbet }; } const rt = extra.rate && extra.rate(g); if (rt) { o.rt = rt.slice(0, 2).map(r4); if (rt[2]) o.few = 1; } return o;
}
/* the expected goals of a game by our ratings: ids gives ESPN's team number for Sportradar's. A team ESPN does not know is rated from its season (S, Sportradar's own numbers).
   Third number 1: too little is known of one of them, so it is little more than the league's average.
   LOCKED NOTE #3: chosen by the owner, see LOCKED-NOTES.md. */
export const rater = (R, ids, S) => (g) => { const h = R && ids && ids[g.hi], a = R && ids && ids[g.ai], x = h && a && h !== a ? expect(R, h, a, null) : null; if (x) return x; if (!S || !(g.hi > 0) || !(g.ai > 0) || g.hi === g.ai) return S ? guess(S, g) : null; const li = Number(g.li), y = expect(S, Number(g.hi), Number(g.ai), li); return y || guess(S, g); };
export const guess = (S, g) => { const L = S.leagues.get(Number(g.li)) || [1.25, 1.2], t = (k) => S.teams.get(Number(k)) || [1, 1], h = t(g.hi), a = t(g.ai); return [L[0] * L[1] * h[0] * a[1], L[0] * a[0] * h[1], 1]; };
/* first and last SportyBet draw price of the day, so the page can show that it moved */
export const moved = (g) => { const l = ((g.sb && g.sb.w) || []).filter((x) => x[2] > 1000); return l.length > 1 && l[0][2] !== l[l.length - 1][2] ? l[0][2] : null; };
/* a game that only ESPN lists has no country, just a key like soccer-wales-cymru-championship-north: the country is read from it, with the names the other games use.
 */
export const slug = (x) => String(x || "").normalize("NFKD").toLowerCase().replace(/[^a-z0-9 -]/g, "").trim().replace(/[ -]+/g, "-");
export function lands(days) { const m = new Map([["international", "International"]]); for (const games of days.values()) for (const g of Object.values(games)) if (g.c && !m.has(slug(g.c))) m.set(slug(g.c), g.c); return [...m].sort((a, b) => b[0].length - a[0].length); }
export function landOf(g, L) {
  if (g.c || !/^soccer-/.test(g.li)) return g.c || ""; const k = String(g.li).slice(7), hit = L.find(([s]) => s && (k === s || k.startsWith(s + "-"))); if (hit) return hit[1];
  const n = slug(g.l), i = n ? k.indexOf("-" + n) : -1, s = i > 0 ? k.slice(0, i) : k.split("-")[0]; return s.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}
/* LOCKED NOTE #40: chosen by the owner, see LOCKED-NOTES.md. A game stands in the list of its day only when SportyBet or Bangbet has it on its own fixture list. A game that only ESPN or the results feed
   knows is left out, and so is one that the bookmaker took off its list: not seen for a day while that bookmaker's list was read on. */
export const OFF_LIST = DAY;
export function fixtures(days) { const last = {}; for (const games of days.values()) for (const g of Object.values(games)) for (const k of ["sb", "bb"]) if (g[k] && g[k].seen > (last[k] || 0)) last[k] = g[k].seen; return last; }
export const onList = (g, last) => !!(g.sb && !((last.sb || 0) - (g.sb.seen || 0) > OFF_LIST)); /* SportyBet-listed only: Bangbet-only games hidden, Bangbet fetched only for listed ids */
export function slate(days, now, rate, forms) {
  const last = fixtures(days), L = lands(days), waiting = (id) => /^(cb|es)/.test(id);
  /* one game once: the same number in two day files, and an es copy of a game another list already carries, stand once. cb: only the bookmaker that was taken out listed it */
  const byId = new Map(); for (const games of days.values()) for (const [id, g] of Object.entries(games)) if (g.t > now && g.t <= now + AHEAD && !g.void && g.h && g.a && !id.startsWith("cb") && onList(g, last)) byId.set(id, g);
  const entries = [...byId], own = entries.filter(([id]) => !waiting(id)).map(([id, g]) => Object.assign({}, g, { id }));
  const out = []; for (const [id, g] of entries) {
    if (waiting(id) && findSame(own, g)) continue;
    const o = snapshot(id, g, now, { rate }); o.c = landOf(g, L); const m = moved(g); if (m && o.sb && (!o.sb.by || o.sb.by.w === "sb")) o.sb.was = m; const raw = forms && forms(g, id), cut = (l) => (Array.isArray(l) ? l.slice(0, 5) : l), f = raw ? { fo: raw.fo ? raw.fo.map(cut) : raw.fo, ve: raw.ve ? raw.ve.map(cut) : raw.ve, me: cut(raw.me) } : raw; if (f) Object.assign(o, f); o.fn = f && f.fo ? f.fo.map((x) => x.length) : [0, 0]; o.context = contextOf(Object.assign({}, g, o)); out.push(o);
  } return out.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
}
/* Owner's order of 30 December 2026 (football like basketball): the background run is always Hard. A pick that the meetings or the last five games are against is still recorded and settled, so the
   learner sees it, but it carries the word and the page does not list it under Tracked Picks */
export const against = (g, d) => F.check(g, d, globalThis.engineRule).no || undefined;
/* LOCKED #37: what Auto Parlay shows of a game at this moment, with the same rule as the page (picksOf in parts/09-predict). It stands beside the picks of the price rule, which alone teach the learner:
   a new pick of a market takes the place of the old one, one that drops out leaves, and what was shown at the last look before the start stays and is settled. no: Hard does not show it */
export function shownOf(s, p, was, at) {
  if (was && at >= s.t) return was; /* frozen at start: stale catalogue after kickoff never erases a shown pick */
  const o = {}; if (p.ok) for (const d of p.list) { if (!d.ap || (d.why && d.why[0] === "league")) continue; const old = was && was[d.market];
    o[d.market] = Object.assign({ at: old && old.pick === d.pick ? old.at : at, pick: d.pick, g: d.grade, play: d.play, why: d.why && d.why[0], no: against(s, d) }, small(p, d)); }
  return o;
}
export const small = (p, m) => ({ p: r4(m.chance), k: p.src, e: r4(m.edgePct), u: r4(m.edgeUnits) }); /* no price receipt (LOCKED #48) */
/* one game of the record: ou/btts/dc/ah/tt are the picks (or missing), p what the prediction said at the last look before the start */
export function record(row, id, g, now, ctx) {
  const o = row || { t: g.t, h: g.h, a: g.a, l: g.l || "", c: g.c || "", li: String(g.li ?? "") }, started = now >= g.t, at = Math.min(now, g.t - 1), say = (when) => F.predict(snapshot(id, g, when, ctx), ctx.settings, ctx.trust, when);
  o.h = g.h || o.h; o.a = g.a || o.a; o.l = g.l || o.l; o.c = g.c || o.c; o.li = String(g.li ?? o.li ?? ""); if (g.w) o.wm = 1; else delete o.wm; if (!started || !o.end) o.t = g.t;
  delete o.d; delete o.s; delete o.bd; delete o.bs; if (o.end && g.t > now) { delete o.end; delete o.last; } /* postponed: judged again at the new start */
  const PICKS = { ou: /^(Over|Under) \d+(\.\d+)?$/, btts: /^(Yes|No)$/, dc: /^(1X|X2|12)$/, ah: /^(Home|Away) [+-]\d+(\.\d+)?$/, tt: /^(Home|Away) (Over|Under) \d+(\.\d+)?$/ }; for (const m of F.MARKETS) { for (const k of [m, "b" + m]) if (o[k] && !(PICKS[m].test(o[k].pick) && o[k].p > 0 && o[k].p < 1)) delete o[k]; if (o.sh && o.sh[m] && !PICKS[m].test(o.sh[m].pick)) delete o.sh[m]; if (o.p && o.p.mk && o.p.mk[m] && !PICKS[m].test(o.p.mk[m].pick)) delete o.p.mk[m]; } /* deleted markets are deleted, also from old rows; settled records in store are untouched */
  { const s0 = snapshot(id, g, at, ctx);
    /* a pick made before the inputs were corrected does not survive: proven kind, or proven fewer than 5 form games.
       Unknown form (source missing) never deletes; missing prices never mask it; ended rows too. */
    if (F.odd(s0) || (s0.fo && s0.fn.some((n) => n > 0 && !(Number.isInteger(n) && n >= 4 && n <= 5))) || (s0.fnKnown && s0.fn.some((n) => !(Number.isInteger(n) && n >= 4 && n <= 5)))) for (const m of F.MARKETS) { delete o[m]; delete o["b" + m]; if (o.sh) delete o.sh[m]; } }
  delete o.last; /* closing price / CLV deleted (LOCKED #48) */
  if (!o.end) {
    const s = snapshot(id, g, at, ctx), p = F.predict(s, ctx.settings, ctx.trust, at);
    if (p.ok) o.p = { at: Math.round(at / MIN), k: p.src, w: p.w.map(r4), z: p.goals.map(r4), mk: Object.fromEntries(p.list.map((m) => [m.market, { pick: m.pick, p: r4(m.chance), e: r4(m.edgePct), u: r4(m.edgeUnits), why: m.why && m.why[0] }])), few: s.few, rt: p.rt ? p.rt.map(r4) : null, z2: s.rt && !s.few ? s.rt.slice(0,2).map(r4) : null, fo: s.fo || null, ve: s.ve || null, me: s.me || null, fn: s.fn || null };
    if (p.ok && p.receipt && !o.evidence) o.evidence = Object.assign({}, p.receipt, { settingsV: ctx.settings && ctx.settings.v !== undefined ? ctx.settings.v : 1, at, altLines: s.alt ? s.alt.length : 0, context: s.context ? { restDays: s.context.restDays, neutral: s.context.neutral, weather: s.context.weather.state, injuries: s.context.injuries } : null }); /* frozen first receipt, no price */
    o.sh = started && o.sh ? o.sh : shownOf(s, p, o.sh, at);
    /* every look since the last two runs, so a good price between two runs is not lost. The first that holds is the pick */
    const need = () => ["ou","btts","dc","ah","tt"].some((m) => !o[m] || (ctx.candidate && !o["b" + m])) && !g.void;
    if (need()) for (const m of [...new Set(looks(g.sb).concat(looks(g.bb), Math.floor(at / MIN)))].sort((a, b) => a - b)) { const when = m * MIN; if (when < now - 130 * MIN || when > at) continue; const snap = snapshot(id, g, when, ctx), q = F.predict(snap, ctx.settings, ctx.trust, when); if (!q.ok) continue;
      for (const mk of q.list) if (!o[mk.market] && mk.rule) o[mk.market] = Object.assign({ at: when, pick: mk.pick, g: mk.grade, play: mk.play, f: F.VERSION, sv: ctx.settings && ctx.settings.v !== undefined ? ctx.settings.v : 1, why: mk.why && mk.why[0], no: against(snap, mk) }, small(q, mk));
      if (ctx.candidate) { const bq = F.predict(snap, ctx.candidate, ctx.trust, when); if (bq.ok) for (const mk of bq.list) if (!o["b" + mk.market] && mk.rule) o["b" + mk.market] = Object.assign({ at: when, pick: mk.pick, g: mk.grade, play: 0, brain: 1 }, small(bq, mk)); } }
    if (started) o.end = 1;
  }
  /* Saved-prediction correction (LOCKED #48): shadow, shown, brain and last-look rows saved
     under the price rule are re-evaluated on the percentage edge from the saved projection,
     price fields are removed and the correction date is marked. The score/settlement below
     is worked out exactly as before and is never changed by the correction. */
  { const goals = o.p && Array.isArray(o.p.z) ? o.p.z : null, cat = o.evidence && o.evidence.catalogueBoxes, bb = o.evidence && o.evidence.bangbetBoxes;
    if (o.p) { delete o.p.fw; delete o.p.ft; }
    for (const m of F.MARKETS) {
      for (const k of [m, "b" + m]) if (o[k]) o[k] = F.regradeSaved(o[k], { market: m, goals, now, catalogueBoxes: cat, bangbetBoxes: bb });
      if (o.sh && o.sh[m]) o.sh[m] = F.regradeSaved(o.sh[m], { market: m, goals, now, catalogueBoxes: cat, bangbetBoxes: bb });
      if (o.p && o.p.mk && o.p.mk[m]) { const was = o.p.mk[m], r = F.regradeSaved(Object.assign({ at: (o.p.at || 0) * MIN, play: was.why ? 0 : 1 }, was), { market: m, goals, now, catalogueBoxes: cat, bangbetBoxes: bb });
        r.why = r.regrade === "fail" ? String(r.regradeWhy || "edge").split(";")[0] : (["edge", "price", "old", "shadow", "value"].includes(was.why) ? null : was.why || null);
        o.p.mk[m] = r; }
    } }
  /* the score after ninety minutes only (tools/ninety.mjs) */
  if (g.void) { o.r = "void"; } else if (g.r && g.r.ft) o.r = g.r.ft.slice(0, 2); else if (o.r) delete o.r; return o;
}
/* closing price / CLV deleted (LOCKED #48): nothing here reads a last price. */
