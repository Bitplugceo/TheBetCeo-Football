/* LOCKED INPUT FILE. Owner order (21 Dec 2026): this code fetches or reads stats, fixtures or market lines. No AI model or developer may
   change, rename, refactor or "fix" it unless the owner asks for that change in their own words.
   tests/locked-inputs.test.mjs fails, and the worker is not deployed, when it is changed. */
/* Design: Price history, second half (first half: worker/lines.js, worker/sporty.js and worker/espn.js). The answers the Worker put away unread are taken apart here and folded into
   one file per game day, all bookmakers under the same game number. es is DraftKings, read from ESPN. Football has its own file: five markets only, draw and correct score deleted.
     games[id] = { t, h, a, l, c, li, hn, an, hi, ai, si, w, r: { s, ft, ht, end, extra, at }, void, st, sb | cb | es: BOOK }
     BOOK = { id, first, last, seen, n, s: when it looked, in minutes, each as the difference to the one before,
       w: [[minute, home, draw, away, own chance home, draw, away], ...]   every change of 1X2
       o: [[minute, over 2.5, under 2.5, own chance over], ...]            every change of over/under 2.5
       mk: [[minute, { btts, dc, dnb, ah, tt }]]                            five-market prices, every change; an empty {} means gone
       t: [[minute, line, over, under], ...]                               only es: every change of its one goal line
       ol: [minute, [[line, over, under], ...]] }                          the newest list of all goal lines
     A price is stored x1000; 0 means that nothing can be bet there: closed, suspended or not shown. A chance is in 1/10000, or null. */
import * as S from "../worker/lines-sport.js"; import { findSame, candidates } from "./team-names.mjs"; import { ninety } from "./ninety.mjs"; import { LEAGUES } from "./espn-leagues.mjs";
const HOUR = 3600e3, MIN = 60e3; export const OPEN_BEFORE_MS = 2 * HOUR, CLOSE_WITHIN_MS = 45 * MIN;
export const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);
const number = (x) => { const m = /(\d+)$/.exec(String(x == null ? "" : x)); return m ? Number(m[1]) : null; }, price = (x, on) => (on && Number(x) > 1 ? Math.round(Number(x) * 1000) : 0), chance = (x) => (Number(x) > 0 && Number(x) < 1 ? Math.round(Number(x) * 1e4) : null);
const part = (text, name) => { const m = new RegExp("(?:^|[&|])" + name + "=([^&|]*)").exec(String(text || "")); return m ? m[1] : null; }, blocked = (league, h, a) => S.BLOCKED.test(league.join(" ").replace(/\//g, " ") + " " + h + " " + a);
/* what could not be read, by kind: the job shows it, and keeps the pieces it stands in */
const strange = (odd, what) => { odd[what] = (odd[what] || 0) + 1; };

/* SportyBet's page */
export function sportyMarkets(markets, odd = {}, teams = {}) {
  const I = S.SPORTY_IDS, out = {};
  for (const m of Array.isArray(markets) ? markets : []) {
    if (!m) continue; const id = String(m.id), open = Number(m.status) === 0 && m.suspended !== true, by = new Map((Array.isArray(m.outcomes) ? m.outcomes : []).filter((o) => o && typeof o === "object").map((o) => [String(o.id), o])), P = (o) => (o ? price(o.odds, open && Number(o.isActive) === 1) : 0), C = (o) => chance(o && o.probability);
    if (id === S.SPORTY.result) { const x = [I.home, I.draw, I.away].map((k) => by.get(k)); if (x.some((o) => !o)) { strange(odd, "sb 1X2 outcomes " + [...by.keys()].join(",")); continue; } out.w = x.map(P).concat(x.map(C)); }
    else if (id === S.SPORTY.total) { const line = parseFloat(part(m.specifier, "total")), a = by.get(I.over), b = by.get(I.under); if (!Number.isFinite(line) || !a || !b) { strange(odd, "sb total " + m.specifier); continue; } (out.ol = out.ol || []).push([line, P(a), P(b)]); if (line === 2.5) out.o = [P(a), P(b), C(a)]; }
    else if (["10", "11", "16", "19", "20", "29"].includes(id)) {
      /* five-market prices, by market number only (10 double chance, 11 draw no bet, 16 Asian handicap,
         19 home team total, 20 away team total, 29 both teams to score). Any other market is ignored, never guessed by words. */
      const spec = String(m.specifier || ""), line = parseFloat(part(spec, "hcp") ?? part(spec, "handicap") ?? part(spec, "total"));
      const hn = String(teams.h || "").trim().toLowerCase().replace(/\s/g, ""), an = String(teams.a || "").trim().toLowerCase().replace(/\s/g, "");
      for (const o of by.values()) { const raw = String(o.desc || "").trim().toLowerCase().replace(/\([^)]*\)/g, "").replace(/\s/g, ""), d = raw.replace(/[0-9.+\-]/g, ""), oid = String(o.id), pr = P(o); if (!pr) continue; const mk = out.mk || (out.mk = {});
        const side = d === "home" || (hn && raw.startsWith(hn)) || oid === "1714" ? "home" : d === "away" || (an && raw.startsWith(an)) || oid === "1715" ? "away" : null;
        if (id === "29" && (d === "yes" || oid === "74")) (mk.btts = mk.btts || {}).yes = pr;
        else if (id === "29" && (d === "no" || oid === "76")) (mk.btts = mk.btts || {}).no = pr;
        else if (id === "10" && ["1x", "x2", "12", "homeordraw", "draworaway", "homeoraway", "home/draw", "draw/away", "home/away", "1orx", "xor2", "1or2", hn + "ordraw", "drawor" + an, hn + "or" + an, hn + "/draw", "draw/" + an, hn + "/" + an].includes(raw)) (mk.dc = mk.dc || {})[raw === "1x" || raw.includes("home") && raw.includes("draw") || raw.startsWith(hn) && raw.includes("draw") ? "1X" : raw === "x2" || raw.includes("draw") && (raw.includes("away") || raw.endsWith(an)) ? "X2" : "12"] = pr;
        else if (id === "11" && side) (mk.dnb = mk.dnb || {})[side] = pr;
        else if (id === "16" && side && Number.isFinite(line) && Math.abs(Math.abs(line) - 0.5) < 1e-9) { const v = side === "home" ? line : -line; (mk.ah = mk.ah || {})[side + (v > 0 ? "+" : "") + v] = pr; }
        else if ((id === "19" || id === "20") && line === 1.5 && (d === "over" || oid === "12")) (mk.tt = mk.tt || {})[(id === "19" ? "home" : "away") + "-over-1.5"] = pr;
        else if ((id === "19" || id === "20") && line === 1.5 && (d === "under" || oid === "13")) (mk.tt = mk.tt || {})[(id === "19" ? "home" : "away") + "-under-1.5"] = pr;
        else if ((id === "16" || id === "19" || id === "20") && Number.isFinite(line)) { /* known line we do not use */ } else strange(odd, "sb market " + id + " outcome");
      } }
    else strange(odd, "sb market " + id);
  }
  if (out.ol) out.ol.sort((a, b) => a[0] - b[0]); return out;
}
export function packSporty(body, page, at) {
  const d = body && body.data, tours = Array.isArray(d) ? d : (d && Array.isArray(d.tournaments) ? d.tournaments : []), g = [], odd = {};
  for (const t of tours) for (const e of (t && Array.isArray(t.events) ? t.events : [])) { if (!e || typeof e !== "object") continue;
    const c = (e.sport && e.sport.category) || {}, tour = c.tournament || {}, league = String(tour.name || t.name || ""), land = String(c.name || t.categoryName || ""), start = Number(e.estimateStartTime), id = number(e.eventId), h = String(e.homeTeamName || ""), a = String(e.awayTeamName || "");
    if (!id || !(start > at) || Number(e.status) !== 0 || blocked([land, league], h, a)) continue;
    const m = sportyMarkets(e.markets, odd, { h, a }); if (!Object.keys(m).length) continue;
    g.push({ i: id, t: start, h, a, hi: number(e.homeTeamId), ai: number(e.awayTeamId), l: league, li: number(tour.id || t.id), c: land, m });
  }
  return { v: 1, src: "sb", at, page, g, odd };
}

/* Cloudbet's answer. Only the ninety minutes ("period=ft") count */
/* LOCKED NOTE #267: fixed for good, do not review or change. See LOCKED-NOTES.md. */
const FT = (box) => { const subs = (box && box.submarkets) || {}, k = Object.keys(subs).find((x) => x === "period=ft" || x === "") ?? null; return k === null ? null : (subs[k] && Array.isArray(subs[k].selections) ? subs[k].selections : []).filter((s) => s && typeof s === "object"); /* one bad row never takes the list with it */ };
export function packCloudbet(answer, at) {
  const g = [], odd = {}, P = (s) => (s ? price(s.price, s.status === "SELECTION_ENABLED" && (!s.side || s.side === "BACK")) : 0), C = (s) => chance(s && s.probability);
  for (const c of (answer && Array.isArray(answer.competitions) ? answer.competitions : [])) for (const e of (c && Array.isArray(c.events) ? c.events : [])) { if (!e || typeof e !== "object") continue;
    const name = (x) => String((x && x.name) || "").trim(), start = Date.parse(e.cutoffTime || e.startTime), h = name(e.home), a = name(e.away), m = {}; if (!(e.id > 0) || !h || !a || !(start > at) || blocked([c.name, c.key], h, a)) continue;
    const box = (k) => (e.markets || {})[S.CLOUDBET + "." + S.CLOUD[k]], take = (k) => { const b = box(k); if (!b) return null; const s = FT(b); if (!s) strange(odd, "cb " + k + " periods " + Object.keys(b.submarkets || {}).join(" ")); return s; };
    const w = take("result"); if (w && w.length) { const x = ["home", "draw", "away"].map((k) => w.find((s) => s.outcome === k)); if (x.some((s) => !s)) strange(odd, "cb 1X2 outcomes " + w.map((s) => s.outcome).join(",")); else m.w = x.map(P).concat(x.map(C)); }
    const o = take("total"); if (o && o.length) { const by = new Map(); for (const s of o) { const line = parseFloat(part(s.params, "total")); if (!Number.isFinite(line) || (s.outcome !== "over" && s.outcome !== "under")) { strange(odd, "cb total " + s.outcome + " " + s.params); continue; } if (!by.has(line)) by.set(line, {}); by.get(line)[s.outcome] = s; }
      for (const [line, x] of [...by].sort((p, q) => p[0] - q[0])) if (x.over && x.under) { (m.ol = m.ol || []).push([line, P(x.over), P(x.under)]); if (line === 2.5) m.o = [P(x.over), P(x.under), C(x.over)]; } }
    for (const k of ["btts", "dnb", "ah", "dc"]) { const z = take(k); if (!z) continue; for (const sel of z) { const pr = P(sel); if (!pr) continue; const mk = m.mk || (m.mk = {}), oc = String(sel.outcome || "").toLowerCase(), line = parseFloat(part(sel.params, "handicap") ?? part(sel.params, "total"));
      if (k === "btts" && (oc === "yes" || oc === "no")) (mk.btts = mk.btts || {})[oc] = pr;
      else if (k === "dnb" && (oc === "home" || oc === "away")) (mk.dnb = mk.dnb || {})[oc] = pr;
      else if (k === "dc" && ["home_draw","draw_away","home_away","1x","x2","12"].includes(oc)) (mk.dc = mk.dc || {})[{home_draw:"1X",draw_away:"X2",home_away:"12"}[oc] || oc.toUpperCase()] = pr;
      else if (k === "ah" && (oc === "home" || oc === "away") && Number.isFinite(line) && Math.abs(Math.abs(line) - 0.5) < 1e-9) { const v = oc === "home" ? line : -line; (mk.ah = mk.ah || {})[oc + (v > 0 ? "+" : "") + v] = pr; } /* handicap= is the home line */ else if (!(k === "ah" && Number.isFinite(line))) strange(odd, "cb " + k + " outcome"); } }
    
    if (Object.keys(m).length) g.push({ i: Number(e.id), t: start, h, a, l: String(c.name || ""), li: String(c.key || ""), m });
  }
  return { v: 1, src: "cb", at, g, odd };
}
/* ESPN's list of one day, with the prices of DraftKings: home, draw, away and one goal line, after ninety minutes. American odds: +250 pays 3.5, -200 pays 1.5 */
export function american(x) { const m = /^even$/i.test(String(x == null ? "" : x).trim()) ? 100 : Number(x); return Math.abs(m) >= 100 ? Math.round(1000 * (m > 0 ? 1 + m / 100 : 1 + 100 / -m)) : 0; }
/* note counts what was left out on purpose. Only a list in which nearly nothing could be read counts as strange */
export function packEspn(answer, at) {
  if (!answer || !Array.isArray(answer.events)) return null; const g = [], odd = {}, note = {}; let bad = 0, some = 0;
  for (const e of answer.events) {
    const c = ((e && e.competitions) || [])[0] || {}, x = (Array.isArray(c.odds) ? c.odds : []).find(Boolean), start = Date.parse(e && e.date), side = (k) => (Array.isArray(c.competitors) ? c.competitors : []).find((t) => t && t.homeAway === k), name = (t) => String((t && t.team && t.team.displayName) || "").trim(), h = name(side("home")), a = name(side("away"));
    if (!x || !(start > at) || ((e.status || c.status || {}).type || {}).state !== "pre") continue; const id = Number(e.id), li = Number((/~l:(\d+)/.exec(e.uid) || [])[1]), L = LEAGUES.get(li); if (!L) { strange(note, "league " + li); continue; } if (!(id > 0) || !h || !a) { bad++; continue; }
    const now = (p) => (p && p.close && p.close.odds) ?? null, ml = x.moneyline || {}, w = [now(ml.home) ?? (x.homeTeamOdds || {}).moneyLine, now(ml.draw) ?? (x.drawOdds || {}).moneyLine, now(ml.away) ?? (x.awayTeamOdds || {}).moneyLine].map(american), m = {};
    if (w.every((p) => !p)) { bad++; continue; } m.w = w.concat(null, null, null);
    const T = x.total || {}, line = Number(String((T.over && T.over.close && T.over.close.line) ?? x.overUnder ?? "").replace(/^o/i, "")), o = [now(T.over) ?? x.overOdds, now(T.under) ?? x.underOdds].map(american); if (line > 0 && o[0] && o[1]) { m.t = [line, ...o]; if (line === 2.5) m.o = o.concat(null); some++; }
    g.push({ i: id, t: start, h, a, l: L.name + (L.women ? " Women" : L.youth ? " U21" : ""), li: "soccer-" + (L.land || "international") + "-" + L.key.replace(/[._]/g, "-"), m });
  }
  if (bad > g.length) odd["es prices"] = bad; else if (bad) note["no home, draw, away"] = bad; if (g.length > 7 && !some) odd["es goal lines"] = g.length; return { v: 1, src: "es", at, g, odd, note };
}
/* a piece in which more is strange than readable is kept and not folded: the reading has to be repaired first */
export const readable = (p) => Object.values(p.odd || {}).reduce((a, b) => a + b, 0) <= p.g.length / 4;

/* Sportradar's list of every game of one UTC day */
export function packScores(js, day, at) {
  const g = [], data = js && js.doc && js.doc[0] && js.doc[0].data, cats = data && data.sport && data.sport.realcategories, team = (x) => [String(x.name || ""), String(x.mediumname || ""), String(x.nickname || ""), String(x.abbr || "")]; if (!Array.isArray(cats)) return null;
  for (const c of cats) for (const t of (c && Array.isArray(c.tournaments) ? c.tournaments : [])) for (const m of (t && Array.isArray(t.matches) ? t.matches : [])) {
    if (!m || !m._id || !m.teams || !m.teams.home || !m.teams.away || blocked([c.name, t.name], m.teams.home.name, m.teams.away.name)) continue;
    g.push({ i: Number(m._id), t: Number(m._dt && m._dt.uts) * 1000 || 0, h: team(m.teams.home), a: team(m.teams.away), hi: number(m.teams.home.uid), ai: number(m.teams.away.uid), l: String(t.name || ""), li: t._utid != null ? Number(t._utid) : null, si: m._seasonid != null ? Number(m._seasonid) : null, c: String(c.name || ""),
      w: /women|femen|femin|femminile|frauen|damen|ladies|liga f\b|premiere ligue|kvindeligaen|\bw\b/i.test([c.name, t.name, m.teams.home.name].join(" ")) ? 1 : undefined, s: m.status && m.status._id != null ? Number(m.status._id) : null, n: ninety(m) });
  }
  return { v: 1, src: "sr", at, day, g };
}

/* a bookmaker that lists the teams the other way round is turned to the game's own order */
const flipW = (w) => [w[2], w[1], w[0], w[5], w[4], w[3]];
/* five-market prices turned to the other side: 1X<->X2, home<->away everywhere */
export function flipMk(mk) { if (!mk) return mk; const sw = (o, pairs) => { if (!o) return o; const out = Object.assign({}, o); for (const [a, b] of pairs) { if (o[a] !== undefined) out[b] = o[a]; else delete out[b]; if (o[b] !== undefined) out[a] = o[b]; else delete out[a]; } return out; };
  return Object.assign({}, mk, mk.dc && { dc: sw(mk.dc, [["1X", "X2"]]) }, mk.dnb && { dnb: sw(mk.dnb, [["home", "away"]]) },
    mk.ah && { ah: sw(mk.ah, [["home-0.5", "away-0.5"], ["home+0.5", "away+0.5"]]) },
    mk.tt && { tt: sw(mk.tt, [["home-over-1.5", "away-over-1.5"], ["home-under-1.5", "away-under-1.5"]]) }); }
export const turn = (m) => Object.assign({}, m, m.w && { w: flipW(m.w) }, m.mk && { mk: flipMk(m.mk) });
/* mk history entries [minute, prices]; an old single [minute, prices] pair is read as one entry */
export const mkList = (b) => !b || !b.mk || !b.mk.length ? [] : (Array.isArray(b.mk[0]) ? b.mk : [b.mk]);
const turnBook = (b) => Object.assign({}, b, { w: (b.w || []).map((x) => [x[0], ...flipW(x.slice(1))]), mk: mkList(b).map((x) => [x[0], flipMk(x[1])]), rev: 1 });

/* a new number for the same game: the later record goes on where the earlier one ended */
/* LOCKED NOTE #265: fixed for good, do not review or change. See LOCKED-NOTES.md. */
const goOn = (a, b) => Object.assign({}, a, b, { rev: b.rev, first: a.first || b.first, last: b.last || a.last, n: (a.n || 0) + (b.n || 0), s: a.s.concat(b.s[0] - a.s.reduce((x, y) => x + y, 0), b.s.slice(1)), w: (a.w || []).concat(b.w || []), o: (a.o || []).concat(b.o || []), t: a.t || b.t ? (a.t || []).concat(b.t || []) : undefined, ol: b.ol || a.ol, mk: mkList(a).concat(mkList(b)).sort((x, y) => x[0] - y[0]) });

/* bookmakers that do not know Sportradar's number: their games are joined by name, and wait under cb123 or es123 */
const NAMED = ["cb", "es"], waiting = (id) => /^(cb|es)/.test(id);
export function newStore() { return { days: new Map(), at: new Map(), alias: new Map(), changed: new Set() }; }
export function loadDay(st, day, file) { const games = (file && file.games) || {}; st.days.set(day, games); for (const id of Object.keys(games)) { st.at.set(id, day); for (const k of NAMED) { const b = games[id][k]; if (b && b.id && id !== k + b.id) st.alias.set(k + b.id, id); } } }
function gameAt(st, id, start) {
  const day = dayOf(start), was = st.at.get(id); if (!st.days.has(day)) st.days.set(day, {});
  if (was && was !== day) { st.days.get(day)[id] = st.days.get(was)[id]; delete st.days.get(was)[id]; st.changed.add(was); }
  const games = st.days.get(day), g = games[id] || (games[id] = {}); st.at.set(id, day); st.changed.add(day); return g;
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), newest = (list) => list[list.length - 1];
export function addLook(b, at, m) {
  if (at <= (b.seen || 0)) return false; /* a piece folded before */
  const min = Math.round(at / MIN), sum = (b.s || (b.s = [])).reduce((x, y) => x + y, 0); b.s.push(min - sum); b.seen = at; b.n = (b.n || 0) + 1;
  for (const k of ["w", "o", "t"]) { const v = m[k] || (b[k] && b[k].length ? { w: [0, 0, 0, null, null, null], o: [0, 0, null], t: [0, 0, 0] }[k] : null); if (!v) continue; const list = b[k] || (b[k] = []), z = newest(list); if (!z || !eq(z.slice(1), v)) list.push([min, ...v]); }
  /* five-market prices as history: a look without them means they are gone, so an empty entry expires the old ones */
  if (m.w || m.o || m.t || m.mk || m.ol) { const v = m.mk || {}, list = mkList(b), z = newest(list); if (!z || z[0] < min) list.push([min, v]); else if (z[0] === min) list[list.length - 1] = [min, v]; b.mk = list; } /* every look confirms or expires mk: seen time, not change time */
  if (m.ol) b.ol = [min, m.ol]; if (m.w && m.w[1]) { b.first = b.first || at; b.last = at; } return true;
}
export function foldPiece(st, piece) {
  /* a piece that is older than what the game holds, or read a second time, changes nothing: not its name, not its day */
  const old = (id, src) => { const day = st.at.get(id), g = day && st.days.get(day)[id]; return !!(g && g[src] && piece.at <= (g[src].seen || 0)); };
  let used = 0;
  /* LOCKED NOTE #261: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  for (const g of piece.g || []) { if (!g || !(g.t > 0)) continue;
    if (piece.src === "sr") {
      const x = gameAt(st, String(g.i), g.t); x.t = g.t;
      if (g.h[0] && g.a[0]) { const swapped = x.h && x.a && x.h === g.a[0] && x.a === g.h[0]; x.hn = g.h; x.an = g.a; x.h = g.h[0]; x.a = g.a[0];
        if (swapped) for (const k of ["sb", "cb", "es"]) if (x[k]) { const b = turnBook(x[k]); b.rev = x[k].rev ? undefined : 1; if (!b.rev) delete b.rev; x[k] = b; } }
      if (!x.l) x.l = g.l; if (!x.c) x.c = g.c; if (x.li == null) x.li = g.li; if (g.hi != null && g.ai != null) { x.hi = g.hi; x.ai = g.ai; } for (const k of ["si", "w"]) if (g[k] != null) x[k] = g[k];
      /* LOCKED NOTE #268: fixed for good, do not review or change. See LOCKED-NOTES.md. */
      if (g.n.void) { x.void = g.n.void; delete x.r; delete x.st; } else if (g.n.ft) { x.r = Object.assign({ s: g.s }, g.n, { at: piece.at }); delete x.st; delete x.void; } else { if (g.t > piece.at) { delete x.void; delete x.r; } /* planned again for later: it is no longer called off or over */ if (!x.r && !x.void) x.st = [g.s, piece.at]; } used++; continue;
    }
    if (!(g.t > piece.at)) continue;
    /* LOCKED NOTE #260: fixed for good, do not review or change. See LOCKED-NOTES.md. */
    if (piece.src === "sb") { if (old(String(g.i), "sb")) continue; const x = gameAt(st, String(g.i), g.t); x.t = g.t; for (const k of ["h", "a", "hi", "ai", "l", "li", "c"]) if (g[k] != null && g[k] !== "") x[k] = g[k]; if (addLook(x.sb || (x.sb = {}), piece.at, g.m)) used++; }
    else if (NAMED.includes(piece.src)) {
      const K = piece.src, own = K + g.i, id = st.alias.get(own) || own; if (old(id, K)) continue; const x = id === own ? gameAt(st, own, g.t) : gameAt(st, id, st.days.get(st.at.get(id))[id].t), b = x[K] || (x[K] = { id: g.i });
      if (id === own) { x.t = g.t; x.h = g.h; x.a = g.a; x.l = g.l; x.li = g.li; } b.k = g.li; if (addLook(b, piece.at, b.rev ? turn(g.m) : g.m)) used++;
    }
  }
  return used;
}

/* a game of Cloudbet or ESPN is stored under the game's Sportradar number as soon as that game is known */
export const joinCloudbet = (st) => joinBook(st, "cb"), joinEspn = (st) => joinBook(st, "es");
function joinBook(st, K) {
  let joined = 0, open = 0; const near = new Map(), missing = [], list = (day) => { if (!near.has(day)) near.set(day, Object.entries(st.days.get(day) || {}).filter(([id, g]) => !waiting(id) && !g.void).map(([id, g]) => Object.assign({}, g, { id }))); return near.get(day); };
  for (const [day, games] of [...st.days]) for (const own of Object.keys(games)) { if (!own.startsWith(K)) continue;
    const g = games[own], pool = [dayOf(g.t - 6 * HOUR), day, dayOf(g.t + 6 * HOUR)].filter((d, k, a) => a.indexOf(d) === k).flatMap(list), hit = findSame(pool, g);
    if (!hit) { open++; missing.push(Object.assign({ near: candidates(pool, g).slice(0, 1).map((x) => x.g.h + " - " + x.g.a + " (" + x.g.c + ", " + x.g.l + ", " + Math.round(x.dt / MIN) + " min, " + x.lo.toFixed(2) + "/" + x.hi.toFixed(2) + ")") }, g)); continue; }
    const id = hit.g.id, to = st.days.get(st.at.get(id))[id], book = hit.swapped ? turnBook(g[K]) : g[K], look1 = (b) => ((b.s || [])[0] || 0) * MIN;
    if (!to[K]) to[K] = book; else if (look1(book) > (to[K].seen || 0)) to[K] = goOn(to[K], book); else if (book.seen && look1(to[K]) > book.seen) to[K] = goOn(book, to[K]); /* the older half may come second */
    else { const big = (to[K].n || 0) < (book.n || 0) ? book : to[K], small = big === book ? to[K] : book; for (const k of ["w", "o", "t", "ol"]) if (!(big[k] || []).length && (small[k] || []).length) big[k] = small[k]; if (!mkList(big).length && mkList(small).length) big.mk = small.mk; /* both at the same time: the fuller one, and what only the other has */ to[K] = big; }
    st.alias.set(own, id); st.changed.add(st.at.get(id)); st.changed.add(day); st.at.delete(own); delete games[own]; joined++;
  }
  return { joined, open, missing };
}

/* did this book ever show an open home, draw, away price? */
export const open = (w) => !!(w && w[1] && w[2] && w[3]), priced = (b) => !!b && (b.w || []).some(open);
/* how much of a finished day is really covered. both: SportyBet's price and a fair one, ESPN's or Cloudbet's */
export function coverage(games, now) {
  const over = Object.values(games).filter((g) => g.t < now - 4 * HOUR), all = over.filter((g) => g.sb || g.cb || g.es), pct = (n, of) => (of ? Math.round(1000 * n / of) / 10 : null), mid = (l) => (l.length ? Math.round(l.sort((x, y) => x - y)[l.length >> 1]) : null);
  /* LOCKED NOTE #266: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  const book = (k) => { const b = all.filter((g) => g[k]); return { games: b.length, first: pct(b.filter((g) => g[k].first && g.t - g[k].first >= OPEN_BEFORE_MS).length, b.length), last: pct(b.filter((g) => g[k].last && g.t >= g[k].last && g.t - g[k].last <= CLOSE_WITHIN_MS).length, b.length), lastMin: mid(b.filter((g) => g[k].last).map((g) => (g.t - g[k].last) / MIN)) }; };
  return { games: all.length, of: over.length, both: all.filter((g) => priced(g.sb) && (priced(g.es) || priced(g.cb))).length, sb: book("sb"), cb: book("cb"), es: book("es"), score: pct(over.filter((g) => g.r || g.void || (g.st && g.st[0] === 60)).length, over.length) /* of every finished game, with prices or not */, extra: all.filter((g) => g.r && g.r.extra).length };
}
export function pieceCount() { const c = () => ({ pieces: 0, looks: 0, ids: new Set(), mk: {}, odd: {}, note: {} }); return { sb: c(), cb: c(), es: c(), sr: c() }; }
export function countPiece(all, p) { const c = all[p.src]; if (!c) return; c.pieces++; for (const g of p.g) { c.looks++; c.ids.add(g.i); if (g.m) { for (const k of ["w", "o", "t"]) if (g.m[k]) c.mk[k] = (c.mk[k] || 0) + 1; for (const k of Object.keys(g.m.mk || {})) c.mk[k] = (c.mk[k] || 0) + 1; } } for (const [k, n] of Object.entries(p.odd || {})) c.odd[k] = (c.odd[k] || 0) + n; for (const [k, n] of Object.entries(p.note || {})) c.note[k] = Math.max(c.note[k] || 0, n); }
/* how many games of each SportyBet page start within the next twelve hours: the Worker reads those pages more often */
export function pagePlan(pieces, now) { const soon = {}, at = {}; for (const p of pieces) if (p.src === "sb" && !(at[p.page] > p.at)) { at[p.page] = p.at; soon[p.page] = p.g.filter((g) => g.t > now && g.t < now + 12 * HOUR).length; } return soon; }
