/* === FB-FORMULA BEGIN === */
/* Design: The football formula, one text for the page and for the hourly job: shared/fb-formula.js, copied into index.html as it is (tools/build.mjs).
   Five markets: over/under goals, both teams to score, double chance, Asian handicap, team total goals. Draw, correct score and winner are deleted. All count ninety minutes.
   LOCKED #48 (owner, 1 Jan 2027): odds/price are deleted from every decision — no value door, no EV, no price receipt, no closing/CLV, no price display or setting.
   Odds may only identify a line transiently and fill the Bangbet booking payload. Superbet is deleted entirely. Lines are Bangbet's only; the booking code is Bangbet's
   (max 50, the owner converts it to SportyBet). Before a market is predicted, the cached SportyBet catalogue is checked at market level: a market SportyBet does not
   list, or a stale/absent catalogue, is NO PLAY for that market only. LOCKED #49 (owner, 2 Jan 2027): main line only — the mid lines Over/Under 2.5,
   team total 1.5, Asian handicap 0.5. No alternate low line (0.5/1.5 goals etc.) is chased when the main line fails its edge, is unlisted, or is gone
   at booking: that market/leg is NO PLAY / left out. Chances come from our own ratings and last-five form only: Poisson with the low scores
   corrected (rho) and a table measured on 197,915 past games. A pick must clear a percentage edge threshold against its line/base, units shown. */
(function (root, make) { var m = make(); if (typeof module === "object" && module.exports) module.exports = m; root.FBFormula = m; })(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  var VERSION = "", MIN = 6e4, HOUR = 36e5;
  var RULE = { hours: 24, fresh: 90 };
  /* percentage edge thresholds (owner 1 Jan 2027), audited: before, one EV door (chance x price >= 1.02, <= 1.25) and grades at 2/4/6% EV or 55/65/75% chance,
     the same for every league and market; no league/market threshold existed. Now: ou = |projected total - 2.5| as % of the 2.5 line (8% = 0.20 goals);
     tt = |projected team goals - 1.5| as % of 1.5 (10% = 0.15 goals); ah = |projected goal difference| as % of projected total goals, the base
     (8% of a 2.6-goal game = 0.21 goals); btts/dc have no line, so edge is percentage points of chance above 50 (btts 5 = 55%, dc 15 = 65%).
     The same % in every league: a league with more goals clears it with more goal units, which are shown beside the %. */
  var EDGE_PCT = { ou: 8, tt: 10, ah: 8, btts: 5, dc: 15 };
  /* LOCKED #49: the main (mid) line of each lined market; the only line predicted or booked */
  var MAIN_LINES = { ou: 2.5, tt: 1.5, ah: 0.5 };
  var TABLE = [[0.96, 1.01, 0.93, 0.94, 0.95], [1.05, 1.02, 1.03, 0.97, 0.95], [0.94, 1.08, 1.14, 1.05, 0.93], [0.94, 0.97, 1.12, 1.16, 1.02], [0.88, 0.93, 0.98, 1.08, 1.12]];
  /* what the learner may move: rho, table strength, ratings mix, draw-probability calibration, and form/venue/H2H weight (0 until proven) */
  var SETTINGS = { v: 1, rho: -0.06, table: 1, draw: 0, form: 0 };
  /* a corrupt setting never arms a pick: non-finite falls back, every number clamped to its sane range */
  function cleanSettings(s) { var o = Object.assign({}, SETTINGS, s), num = function (k, a, b) { o[k] = typeof o[k] === "number" && isFinite(o[k]) ? clamp(o[k], a, b) : SETTINGS[k]; }; num("rho", -0.12, 0); num("table", 0, 1.5); num("draw", -0.06, 0.06); num("form", 0, 0.2); o.killLearner=!!o.killLearner; o.calib=(o.calib&&typeof o.calib==="object")?o.calib:{}; o.v = typeof o.v === "number" && isFinite(o.v) ? o.v : 1; return o; }
  var SOURCE = { rt: "our team ratings", form: "last-five form" }, BOOK = { bb: "Bangbet", sb: "SportyBet" };
  var N = 11, FACT = [1]; for (var q = 1; q < N; q++) FACT[q] = FACT[q - 1] * q;
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); }, sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); };
  /* prices x1000 -> fair chances that add up to one, or null when a price is missing or the book has no margin */
  function fair(prices) {
    if (!prices || !prices.length || prices.some(function (x) { return !(x > 1000); })) return null;
    var o = prices.map(function (x) { return 1000 / x; }), s = sum(o); if (s < 0.98 || s > 1.6) return null;
    var lo = 0.5, hi = 2.5; for (var i = 0; i < 50; i++) { var k = (lo + hi) / 2; if (o.reduce(function (a, b) { return a + Math.pow(b, k); }, 0) > 1) lo = k; else hi = k; }
    var f = o.map(function (x) { return Math.pow(x, (lo + hi) / 2); }), t = sum(f); return f.map(function (x) { return x / t; });
  }
  /* g[home][away] */
  function grid(H, A, table, rho) {
    var r = rho === undefined ? SETTINGS.rho : rho, l = clamp(H, 0.05, 7), m = clamp(A, 0.05, 7), p = FACT.map(function (f, i) { return Math.exp(-l) * Math.pow(l, i) / f; }), o = FACT.map(function (f, i) { return Math.exp(-m) * Math.pow(m, i) / f; }), g = p.map(function (x) { return o.map(function (y) { return x * y; }); });
    g[0][0] *= Math.max(1 - l * m * r, 0.05); g[0][1] *= Math.max(1 + l * r, 0.05); g[1][0] *= Math.max(1 + m * r, 0.05); g[1][1] *= 1 - r;
    if (table) table.forEach(function (row, h) { row.forEach(function (x, a) { g[h][a] *= x; }); });
    var s = sum(g.map(sum)); return g.map(function (row) { return row.map(function (x) { return x / s; }); });
  }
  /* [draw, home, more goals than the line] */
  function sums(g, line) { var d = 0, h = 0, o = 0; for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) { var x = g[i][j]; if (i === j) d += x; else if (i > j) h += x; if (i + j > line) o += x; } return [d, h, o]; }
  /* the two goal numbers that give the bookmaker's own home and over chance. w: fair [home, draw, away]; over: fair chance of more goals than line, or null. The draw counts a quarter as much, or fully without a goal line */
  function goals(w, line, over, rho) {
    var has = over !== null && over !== undefined && line !== null && line !== undefined, want = [w[1], w[0], has ? over : 0], W = [1, 1, has ? 1 : 0], T = 2.6, D = 0.3;
    var f = function (t, d) { return sums(grid(Math.max((t + d) / 2, 0.08), Math.max((t - d) / 2, 0.08), null, rho), has ? line : 2.5); }, S = function (x, y) { return W.reduce(function (s, v, i) { return s + v * x[i] * y[i]; }, 0); };
    for (var k = 0; k < 14; k++) {
      var z = f(T, D), a = f(T + 0.02, D).map(function (x, i) { return (x - z[i]) / 0.02; }), b = f(T, D + 0.02).map(function (x, i) { return (x - z[i]) / 0.02; }), e = want.map(function (x, i) { return x - z[i]; });
      var aa = S(a, a) + 1e-6, bb = S(b, b) + 1e-6, ab = S(a, b), ea = S(a, e), eb = S(b, e), det = aa * bb - ab * ab;
      T = clamp(T + clamp((bb * ea - ab * eb) / det, -0.8, 0.8), 0.6, 7); D = clamp(D + clamp((aa * eb - ab * ea) / det, -0.8, 0.8), 0.1 - T, T - 0.1);
    }
    return [(T + D) / 2, (T - D) / 2];
  }
  function tableOf(s) { var k = s && s.table !== undefined ? s.table : 1; return k === 1 ? TABLE : k === 0 ? null : TABLE.map(function (r) { return r.map(function (x) { return Math.pow(x, k); }); }); }
  /* home, draw, away from two goal numbers */
  function threeOf(z, s) { var x = sums(grid(z[0], z[1], tableOf(s), s ? s.rho : undefined), 2.5); return [x[1], x[0], 1 - x[1] - x[0]]; }
  /* the fair chance moved by what was learned: our ratings beside it, and the push on the draw. With the first settings nothing moves */
  function learned(w, r, s) {
    var o = w; if (r && s.mix > 0) { o = w.map(function (x, i) { return Math.pow(x, 1 - s.mix) * Math.pow(Math.max(r[i], 1e-4), s.mix); }); var t = sum(o); o = o.map(function (x) { return x / t; }); }
    if (s.draw) { var l = Math.log(o[1] / (1 - o[1])) + s.draw, d = 1 / (1 + Math.exp(-l)), k = (1 - d) / (1 - o[1]); o = [o[0] * k, d, o[2] * k]; } return o;
  }
  /* a game line between the halves (2.25, 3) gives back money, so only a half line has a plain chance */
  var halfLine = function (t) { return t && t[0] % 1 === 0.5 ? fair([t[1], t[2]]) : null; };
  /* all chances of one game, from our own model only (LOCKED #48): team ratings when known,
     else expected goals from the last five senior competitive games of each team (form and venue).
     No bookmaker price is read here. */
  function formSide(list) { var gf = 0, ga = 0, w = 0; (Array.isArray(list) ? list.slice(0, 5) : []).forEach(function (x, i) { var k = Math.pow(0.85, i); if (x && typeof x[2] === "number" && typeof x[3] === "number" && isFinite(x[2]) && isFinite(x[3])) { gf += k * x[2]; ga += k * x[3]; w += k; } }); return w ? [gf / w, ga / w] : null; }
  function formBlend(form, venue) { var f = formSide(form), v = formSide(venue); if (!f) return v; if (!v) return f; return [0.7 * f[0] + 0.3 * v[0], 0.7 * f[1] + 0.3 * v[1]]; }
  function chances(g, s) {
    s = cleanSettings(s); var rtOk = Array.isArray(g.rt) && g.rt.length >= 2 && g.rt.slice(0, 2).every(function (x) { return typeof x === "number" && isFinite(x) && x >= 0.2 && x <= 4; });
    if (rtOk) return { src: "rt", goals: g.rt.slice(0, 2), rt: threeOf(g.rt, s), solid: true, full: true };
    var h = g.fo && formBlend(g.fo[0], g.ve && g.ve[0]), a = g.fo && formBlend(g.fo[1], g.ve && g.ve[1]);
    if (!h || !a) return null;
    var z = [clamp(0.65 * ((h[0] + a[1]) / 2) + 0.35 * 1.35, 0.2, 3.5), clamp(0.65 * ((a[0] + h[1]) / 2) + 0.35 * 1.15, 0.2, 3.5)];
    return { src: "form", goals: z, rt: null, solid: false, full: true };
  }
  /* Design (owner's order of 30 December 2026: "maybe SportyBet's own is 30 minutes old and the other can use latest, that's what we will use"): the bookmakers are read at different moments. For each
     box the newest read that shows a price counts; the other one confirms it, and steps in for a box the newest does not show. A price stays with its own line, its own bookmaker (by) and its own
     moment (ats). A box that no bookmaker shows stays empty. base: what is known; add: one more read, { k, at, w, t, mk } */
  var BOXES = { btts: ["btts", ["yes", "no"]], dc: ["dc", ["1X", "X2", "12"]], "ah-": ["ah", ["home-0.5", "away+0.5"]], "ah+": ["ah", ["home+0.5", "away-0.5"]], tth: ["tt", ["home-over-1.5", "home-under-1.5"]], tta: ["tt", ["away-over-1.5", "away-under-1.5"]] };
  var on = function (x) { return typeof x === "number" && x > 1000 && isFinite(x); };
  function box(x, b) {
    if (b === "w") return Array.isArray(x.w) && x.w.length >= 3 && x.w.slice(0, 3).every(on) ? x.w.slice(0, 3) : null; if (b === "ou") return x.t && x.t[0] === 2.5 && (on(x.t[1]) || on(x.t[2])) ? x.t : null;
    var m = x.mk && x.mk[BOXES[b][0]], o = {}, n = 0; if (m) BOXES[b][1].forEach(function (k) { if (on(m[k])) { o[k] = m[k]; n++; } }); return n ? o : null;
  }
  function newest(base, add) {
    if (!add || !(add.at > 0)) return base || null; var top = Math.max(base ? base.at : 0, add.at), o = { at: top, w: [0, 0, 0] }, by = {}, ats = base ? Object.assign({}, base.ats || { sb: base.at }) : {};
    var from = function (b) { return (base && base.by && base.by[b]) || "sb"; }, when = function (b) { return ats[from(b)]; }, late = function (at) { return top - at > RULE.fresh * MIN; };
    var cat = add.k === "sb" ? { known: true, boxes: boxesOf(add), at: add.at } : sportyCatalogue({ sb: base });
    ["w", "ou"].concat(Object.keys(BOXES)).forEach(function (b) {
      var old = base ? box(base, b) : null, now = late(add.at) ? null : box(add, b), k = from(b); if (old && (late(when(b)) || k === add.k && add.at >= when(b))) old = null; /* too old beside a newer read, or gone from its own bookmaker's newer read */
      if (cat.known && cat.boxes.indexOf(b) < 0) { old = null; now = null; } /* fill-only: another bookmaker never introduces a market SportyBet did not list */
      var take = !!now && (!old || add.at >= when(b)), x = take ? now : old; if (!x) return; by[b] = take ? add.k : k;
      if (b === "w") o.w = x; else if (b === "ou") o.t = x; else { o.mk = o.mk || {}; o.mk[BOXES[b][0]] = Object.assign(o.mk[BOXES[b][0]] || {}, x); }
    });
    ats[add.k] = Math.max(ats[add.k] || 0, add.at); if (Object.keys(ats).some(function (k) { return k !== "sb"; })) { o.by = by; o.ats = ats; }
    if (cat.known) o.sporty = { at: cat.at, boxes: cat.boxes };
    /* Bangbet lines only (LOCKED #48): which boxes Bangbet showed, and when. The odds values in the
       read only identified the lines; no decision reads them. */
    if (add.k === "bb") o.bangbet = { at: add.at, boxes: boxesOf(add) }; else if (base && base.bangbet) o.bangbet = base.bangbet;
    return o;
  }
  /* which boxes Bangbet lists for this game (its lines are the only lines predicted) */
  function bangbetBoxes(g) {
    var ex = g && (g.bangbet || (g.sb && g.sb.bangbet));
    if (ex && Array.isArray(ex.boxes)) return { known: isFinite(ex.at), at: ex.at, boxes: ex.boxes.filter(function (b) { return ALL_BOXES.indexOf(b) >= 0; }) };
    var sb = g && g.sb, boxes = sb && sb.by ? ALL_BOXES.filter(function (b) { return sb.by[b] === "bb"; }) : [];
    return { known: boxes.length > 0, at: sb && sb.ats ? sb.ats.bb : null, boxes: boxes };
  }
  /* SportyBet-first (owner order 31 Dec 2026): she only plays on SportyBet. Its catalogue is
     seen first and cached; Bangbet only identifies a line inside the listed
     games/markets, never introduce one. Not listed, or a stale catalogue, is NO PLAY. */
  var ALL_BOXES = ["w", "ou", "btts", "dc", "ah-", "ah+", "tth", "tta"];
  function boxesOf(x) { return x ? ALL_BOXES.filter(function (b) { return !!box(x, b); }) : []; }
  function sportyCatalogue(g) {
    var ex = g && (g.sporty || (g.sb && g.sb.sporty)), sb = g && g.sb, boxes = null, at = null;
    if (ex && Array.isArray(ex.boxes)) { boxes = ex.boxes.filter(function (b) { return ALL_BOXES.indexOf(b) >= 0 && !(ex.absent||[]).includes(b); }); if (ex.gone) boxes=[]; at = ex.at; }
    else if (sb) { boxes = boxesOf(sb).filter(function (b) { return !sb.by || !sb.by[b] || sb.by[b] === "sb"; }); at = sb.ats && sb.ats.sb ? sb.ats.sb : sb.at; }
    var known = boxes !== null && isFinite(at);
    var outcomes=[]; (boxes||[]).forEach(function(b){ ({w:["home","draw","away"],ou:["over","under"],btts:["yes","no"],dc:["1X","X2","12"],"ah-":["home-0.5","away+0.5"],"ah+":["home+0.5","away-0.5"],tth:["home-over","home-under"],tta:["away-over","away-under"]}[b]||[]).forEach(function(o){outcomes.push(b+":"+o);}); });
    return { known: known, boxes: boxes || [], outcomes: outcomes, at: known ? at : null,
      listed: function (b) { return known && boxes.indexOf(b) >= 0; } };
  }
  /* rate-limit guard for SportyBet reads: cache first, spacing, daily budget, refusal
     backoff that stops calling until the window passes. Design budgets, not promised
     SportyBet limits (terms unverified); the worker timer enforces its own pace too. */
  function sportyGuard(opts) {
    var o = Object.assign({ dailyCap: 150, spacingMs: 600000, ttlMs: 240000, backoffMs: 900000 }, opts || {}), calls = [], lastCall = -Infinity, backoffUntil = 0, refusals = 0;
    var day = function (t) { return new Date(t).toISOString().slice(0, 10); };
    return {
      shouldCall: function (now, cacheAt) {
        if (cacheAt && now - cacheAt < o.ttlMs) return { call: false, why: "cache" };
        if (now < backoffUntil) return { call: false, why: "backoff", retryAt: backoffUntil };
        if (calls.filter(function (t) { return day(t) === day(now); }).length >= o.dailyCap) return { call: false, why: "budget" };
        if (now - lastCall < o.spacingMs) return { call: false, why: "spacing", retryAt: lastCall + o.spacingMs };
        return { call: true, why: "stale" }; },
      recordCall: function (now) { calls.push(now); lastCall = now; },
      recordRefusal: function (now) { refusals++; backoffUntil = now + Math.min(3600000, o.backoffMs * Math.pow(2, refusals - 1)); },
      recordOk: function () { refusals = 0; backoffUntil = 0; },
      state: function () { return { calls: calls.length, backoffUntil: backoffUntil, refusals: refusals }; } };
  }
  /* a game of the list with a Bangbet read that came after the list was made: its lines, identified transiently */
  function withRead(g, add) {
    if (!g || !add || !(add.at > 0) || g.sb && g.sb.ats && g.sb.ats[add.k] >= add.at) return g;
    var merged = newest(g.sb, add), bangbet = add.k === "bb" ? { at: add.at, boxes: boxesOf(add) } : (merged && merged.bangbet) || g.bangbet;
    /* price values identified the lines transiently; they do not stand in the game */
    return Object.assign({}, g, { sb: merged && { at: merged.at, by: merged.by, ats: merged.ats, sporty: merged.sporty, bangbet: bangbet }, sporty: merged && merged.sporty, bangbet: bangbet });
  }
  /* friendlies, youth and reserve teams: predicted, never played */
  var ODD = /friendl|emirates cup|joan gamper|gamper trophy|world challenge|international champions cup|champs cup|audi cup|asia trophy|teresa herrera|pre-?season|women|womens|ladies|femminile|liga f\b|premiere ligue|usl super league|kvindeligaen|\bwfc\b|\bwsl\b|\bnwsl\b|frauen|femenin|feminin|féminine|vrouwen|damallsvenskan|toppserien|\bu-?\d{1,2}\b|\bunder[ -]?\d{1,2}\b|youth|juvenil|reserve|primavera|amateurs?|\bjong\b|\bcastilla\b|\bmestalla\b|celta fortuna|\bpromesas\b|\bfabril\b|femenil|sub-?\d{1,2}\b|damen|futsal|beach soccer|esoccer|\btest\b|exhibition|legends|bilbao athletic/i;
  /* a second team by its name alone: trailing B, II or 2, also before FC */
  var SECOND = /(\s(b|ii|iii|2|c)(\s+(fc|cf|sc|ac|afc))?|\s(atletico|atletic))\s*$/i;
  function odd(g) { return !!(g.wm || g.women || g.youth) || ODD.test([g.c, g.l, g.li, g.h, g.a].join(" ")) || SECOND.test(String(g.h || "")) || SECOND.test(String(g.a || "")); }
  function grade(edgePct, needPct) { var r = needPct > 0 ? edgePct / needPct : 0; return r >= 2 ? "A" : r >= 1.5 ? "B" : r >= 1 ? "C" : ""; }
  var pct = function (x, d) { return x == null || !isFinite(x) ? "NaN" : (100 * x).toFixed(d === undefined ? 1 : d) + "%"; }, ago = function (ms) { var m = Math.round(ms / MIN); return m < 120 ? m + " minutes" : Math.round(m / 60) + " hours"; };
  /* the reasons before the edge rule, in this order; the first that fails is the answer. at: the moment that is judged */
  function gate(g, x, at) {
    if (!isFinite(g.t) || at >= g.t) return ["started", "the game has started"];
    if (odd(g) || g.wm) return ["kind", "friendlies, women, youth and reserve teams are not played"];
    if (!g.li || /^(unknown|0)$/i.test(String(g.li)) || g.leagueKnown === false) return ["unknown_league", "unknown league: NO PLAY until it is admitted in a known tier, never guessed"];
    var fn = Array.isArray(g.fn) ? g.fn.slice(0, 2) : [], fnOk = fn.length === 2 && fn.every(function (n) { return Number.isInteger(n) && n >= 4 && n <= 5; }), fnFew = fn.length !== 2 || fn.some(function (n) { return !(Number.isInteger(n) && n >= 0 && n <= 5) || (n >= 1 && n < 4); });
    if (fnFew) return ["few_form", "little-known: fewer than 4 senior competitive form games for a team, NO PLAY, never padded"];
    if (!fnOk) return ["form_unknown", "form games not known yet: NO PLAY, never padded"];
    if (g.t - at > RULE.hours * HOUR) return ["early", "more than " + RULE.hours + " hours to the start: picks are made on the last day"];
    return null;
  }
  /* the box a pick stands in, for the SportyBet catalogue check and the Bangbet line check */
  function boxOfPick(pick) { var p = String(pick); return /^(Over|Under)/.test(p) ? "ou" : /^(Yes|No)$/.test(p) ? "btts" : /^(1X|X2|12)$/.test(p) ? "dc" : /^(Home -|Away \+)/.test(p) ? "ah-" : /^(Home \+|Away -)/.test(p) ? "ah+" : /^Home/.test(p) ? "tth" : "tta"; }
  /* percentage edge of one option against its line/base, with the units (goals, or chance points for btts/dc).
     zg: projected goals [home, away]. Returns { pct, units, need } */
  function edgeOf(name, pick, chance, zg) {
    var total = zg[0] + zg[1], diff = zg[0] - zg[1], units, pct;
    if (name === "ou") { units = /^Over/.test(pick) ? total - 2.5 : 2.5 - total; pct = units / 2.5 * 100; }
    else if (name === "tt") { var own = /^Home/.test(pick) ? zg[0] : zg[1]; units = /Over/.test(pick) ? own - 1.5 : 1.5 - own; pct = units / 1.5 * 100; }
    else if (name === "ah") { units = /^Home/.test(pick) ? diff : -diff; pct = total > 0 ? units / total * 100 : 0; }
    else { units = chance - 0.5; pct = units * 100; }
    return { pct: pct, units: units, need: EDGE_PCT[name] };
  }
  var MARKETS = ["ou", "btts", "dc", "ah", "tt"];
  /* Form, venue and H2H move the goal numbers only when the learner has proven a form weight (settings.form, 0 live until then):
     recent games count more, H2H by its stored weight (older than three years less). Bounded, so it can never shout.
     Only the last five of each list count here, whatever a caller hands in. */
  function formGoals(g, z, s) {
    if (!(s.form > 0) || !g.fo) return z;
    var side = function (list) { var gf = 0, ga = 0, w = 0; (Array.isArray(list) ? list.slice(0, 5) : []).forEach(function (x, i) { var k = Math.pow(0.85, i); if (typeof x[2] === "number" && typeof x[3] === "number" && isFinite(x[2]) && isFinite(x[3])) { gf += k * x[2]; ga += k * x[3]; w += k; } }); return w ? [gf / w, ga / w] : null; };
    var blend = function (form, venue) { var f = side(form), v = side(venue); if (!f) return v; if (!v) return f; return [0.7 * f[0] + 0.3 * v[0], 0.7 * f[1] + 0.3 * v[1]]; };
    var h = blend(g.fo[0], g.ve && g.ve[0]), a = blend(g.fo[1], g.ve && g.ve[1]); if (!h || !a) return z;
    var dh = (h[0] + a[1]) / 2 - z[0], da = (a[0] + h[1]) / 2 - z[1], hw = 0, hg = 0, ag = 0;
    (Array.isArray(g.me) ? g.me.slice(0, 5) : []).forEach(function (x) { var k = typeof x[4] === "number" && isFinite(x[4]) ? x[4] : 0; if (typeof x[2] === "number" && typeof x[3] === "number" && isFinite(x[2]) && isFinite(x[3])) { hg += k * x[2]; ag += k * x[3]; hw += k; } });
    if (hw > 0) { var wgt = 0.25 * hw / (hw + 1.5); dh = (1 - wgt) * dh + wgt * ((hg / hw) - z[0]); da = (1 - wgt) * da + wgt * ((ag / hw) - z[1]); }
    var f = function (d) { return clamp(Math.exp(s.form * clamp(d, -1.5, 1.5)), 0.85, 1.18); };
    return [z[0] * f(dh), z[1] * f(da)];
  }
  function predict(g, s, trust, at) {
    at = at || Date.now(); var x = chances(g, s), stop = gate(g, x, at);
    if (!x) return { ok: false, why: stop && stop[0] !== "started" ? stop : ["no_data", "no team ratings and no last-five form for these teams, so no projection can be made"] };
    var cs = cleanSettings(s), zg = x.src === "rt" ? formGoals(g, x.goals, cs) : x.goals, gr = grid(zg[0], zg[1], tableOf(cs), cs.rho), pr = { hw: 0, dr: 0, aw: 0, over: 0, btts: 0, hOver: 0, aOver: 0 };
    for (var h = 0; h < N; h++) for (var a = 0; a < N; a++) { var q = gr[h][a]; if (h > a) pr.hw += q; else if (h === a) pr.dr += q; else pr.aw += q; if (h + a > 2.5) pr.over += q; if (h > 0 && a > 0) pr.btts += q; if (h > 1.5) pr.hOver += q; if (a > 1.5) pr.aOver += q; }
    if (cs.draw) { var dl = Math.log(pr.dr / (1 - pr.dr)) + cs.draw, dd = 1 / (1 + Math.exp(-dl)), dk = (1 - dd) / (1 - pr.dr); pr.hw *= dk; pr.aw *= dk; pr.dr = dd; }
    var opts = {
      ou: [["Over 2.5", pr.over], ["Under 2.5", 1 - pr.over]],
      btts: [["Yes", pr.btts], ["No", 1 - pr.btts]],
      /* LOCKED NOTE #45: fixed for good, do not review or change. See LOCKED-NOTES.md. */
      dc: [["1X", pr.hw + pr.dr], ["X2", pr.aw + pr.dr], ["12", pr.hw + pr.aw]],
      ah: [["Home -0.5", pr.hw], ["Away +0.5", pr.aw + pr.dr], ["Away -0.5", pr.aw], ["Home +0.5", pr.hw + pr.dr]],
      tt: [["Home Over 1.5", pr.hOver], ["Home Under 1.5", 1 - pr.hOver], ["Away Over 1.5", pr.aOver], ["Away Under 1.5", 1 - pr.aOver]]
    }, markets = {}, warn = [];
    var kill = trust && trust.kill && (trust.kill.engine || (trust.kill.markets && trust.kill.markets));
    var cat = sportyCatalogue(g), staleCat = cat.known && (cat.at > at + MIN || at - cat.at > RULE.fresh * MIN), bb = bangbetBoxes(g);
    MARKETS.forEach(function (name) {
      var list = opts[name].map(function (o) {
        var chance = o[1], c = cs.calib && cs.calib[name];
        if (c && isFinite(c.a) && isFinite(c.b) && chance > 0 && chance < 1) { var lo = Math.log(chance / (1 - chance)); chance = 1 / (1 + Math.exp(-(clamp(c.a, -0.5, 0.5) + clamp(c.b, 0.5, 1.5) * lo))); }
        var e = edgeOf(name, o[0], chance, zg), box = boxOfPick(o[0]);
        var ctxU = !g.context || g.context.neutral === "unknown" || !g.context.weather || g.context.weather.state !== "ok" || !g.context.restDays || g.context.restDays.some(function (v) { return v === null; }), sig = 0.035 + ((g.fn && Math.min(g.fn[0], g.fn[1]) < 5) ? 0.015 : 0) + (x.solid ? 0 : 0.03) + (ctxU ? 0.01 : 0); /* unknown context wider, never guessed */
        return { pick: o[0], box: box, chance: chance, win: chance, edgePct: e.pct, edgeUnits: e.units, needPct: e.need,
          listed: cat.known && !staleCat && cat.listed(box), bangbet: bb.boxes.indexOf(box) >= 0,
          chanceLo: clamp(chance - 1.2816 * sig, 0.001, 0.999), chanceHi: clamp(chance + 1.2816 * sig, 0.001, 0.999), nEff: Math.round(1 / (sig * sig)) };
      });
      var killStop = kill && (kill === true || trust.kill.engine || trust.kill.markets[name]) ? ["killed", "kill switch on: NO PLAY"] : null;
      var catStop = !cat.known ? ["sporty_absent", "the SportyBet catalogue has not been read for this game, so no market can be checked: NO PLAY"]
        : staleCat ? ["sporty_stale", "the SportyBet list is too old to trust (rate limit or no fresh read), so no pick: NO PLAY until SportyBet is read again"] : null;
      /* ah +0.5 is Double Chance again (Home +0.5 = 1X, Away +0.5 = X2), so the handicap pick is the -0.5 side */
      var passing = list.filter(function (o) { return o.listed && o.bangbet && o.edgePct >= o.needPct; })
        .sort(function (a, b) { return (name === "ah" ? (/ -0\.5$/.test(b.pick) - / -0\.5$/.test(a.pick)) : 0) || b.chance - a.chance || b.edgePct - a.edgePct; });
      var best = passing[0] || list.slice().sort(function (a, b) { return b.chance - a.chance; })[0];
      var L = trust && trust.leagues && trust.leagues[g.li];
      var m = { market: name, pick: best.pick, chance: best.chance, win: best.win, chanceLo: best.chanceLo, chanceHi: best.chanceHi, nEff: best.nEff,
        edgePct: best.edgePct, edgeUnits: best.edgeUnits, needPct: best.needPct, edge: best.edgePct, grade: "", rule: false, play: false, ap: false, why: null, options: list,
        bookable: cat.known && !staleCat ? best.listed : null,
        bookableLabel: !cat.known ? "SportyBet offer not verified" : staleCat ? "SportyBet list too old" : best.listed ? "Bookable on SportyBet" : "Not offered on SportyBet" };
      if (killStop || catStop || stop) m.why = killStop || catStop || stop;
      else if (!passing.length) {
        if (!list.some(function (o) { return o.listed; })) m.why = ["not_listed", "No pick: this market is not offered on SportyBet, and she only plays there."];
        else if (!list.some(function (o) { return o.listed && o.bangbet; })) m.why = ["no_bangbet_line", "Bangbet does not list this market, and its lines are the only lines predicted: NO PLAY this market."];
        else m.why = ["edge", "the projection is " + best.edgePct.toFixed(1) + "% past the line (" + best.edgeUnits.toFixed(2) + " units), less than the " + best.needPct + "% needed: NO PLAY"];
      } else {
        m.rule = true; m.grade = grade(best.edgePct, best.needPct) || "C"; m.ap = true;
        if (L && L.state === "paused") { m.ap = false; m.why = ["league", "this league is paused: " + (L.why || "its picks did badly")]; }
        else m.play = true;
      }
      markets[name] = m;
    });
    if (g.few) warn.push("Little is known about these teams: this projection is little more than the average of the league.");
    else if (!x.solid) warn.push("No team ratings for these teams: this projection comes from their last five games, which is weaker.");
    return { ok: true, v: VERSION, receipt: { hash: codeId([VERSION, String(cat.at), cat.boxes.join(","), bb.boxes.join(","), String(g.li || ""), (g.fn || []).join(",")]), catalogueBoxes: cat.boxes, catalogueAt: cat.at, bangbetBoxes: bb.boxes, league: g.li || null, form: g.fn || null },
      src: x.src, from: SOURCE[x.src], w: [pr.hw, pr.dr, pr.aw], goals: zg, rt: x.rt, markets: markets, list: MARKETS.map(function (k) { return markets[k]; }), warn: warn };
  }
  function altWinPush(gr, market, pick, line) { if (!isFinite(line)) return null; var win=0,push=0;
    for (var h=0;h<N;h++) for (var a=0;a<N;a++) { var q=gr[h][a], v=null;
      if (market==="ou") v=/^Over/.test(pick)?h+a-line:line-(h+a);
      else if (market==="tt") v=/Home Over/.test(pick)?h-line:/Home Under/.test(pick)?line-h:/Away Over/.test(pick)?a-line:line-a;
      else if (market==="ah") v=/^Home/.test(pick)?(h-a)+line:(a-h)+line;
      if (v===null) return null; var frac=Math.abs(v%1); if (frac===0.25||frac===0.75) { if (v>0.25) win+=q; else if (v===0.25) win+=q/2; else if (v===-0.25) push+=q/2; } else if (v>0) win+=q; else if (v===0) push+=q; }
    return [win,push]; }
  function fitCalibration(rows) { if (!Array.isArray(rows)||rows.length<100) return {a:0,b:1,n:Array.isArray(rows)?rows.length:0,state:"identity_thin"}; var a=0,b=1; for(var i=0;i<50;i++){var ga=0,gb=0;rows.forEach(function(r){var p=clamp(r.p,1e-4,1-1e-4),z=Math.log(p/(1-p)),q=1/(1+Math.exp(-(a+b*z))),e=q-r.y;ga+=e;gb+=e*z;});a-=ga/(rows.length*0.25+200);b-=gb/(rows.length*0.25+200);} return {a:clamp(a,-0.5,0.5),b:clamp(b,0.5,1.5),n:rows.length,state:"fitted"}; }
  function bangbetWanted(games) { return (games||[]).filter(function(g){return g.sporty&&Array.isArray(g.sporty.boxes)&&g.sporty.boxes.length;}); }
  function sportyBudget(cap) { var used={},day=null; return { take:function(lane,now){var d=new Date(now).toISOString().slice(0,10);if(day!==d){day=d;used={};}var total=Object.values(used).reduce(function(a,b){return a+b;},0);if(total>=(cap||150))return false;used[lane]=(used[lane]||0)+1;return true;}, state:function(){return used;} }; }
  var RETENTION={predictions:730,coverage:400,records:400};
  /* Saved-prediction correction to LOCKED #48 (owner, 1 Jan 2027): a pick saved under the
     price rule is re-evaluated under the percentage edge rule, every price field is removed,
     and the row is marked with the correction date. The original settlement (hand result,
     score, won/void, settled time) is never touched. A row that passed before and fails now
     says so in regradeWhy, so it can be investigated one by one. Where the saved row carries
     no projection (ou/tt/ah tracked rows), the edge cannot be worked out honestly from the
     chance alone: the row is marked unproven, its old EV edge is deleted, and its grade/play
     stand until a projection is known. SportyBet/Bangbet listing is only judged when the
     saved row (or its receipt) proves which boxes were listed; unknown is said, not guessed. */
  var RULE_AT = Date.UTC(2027, 0, 1, 18, 23);
  var PRICE_FIELDS = ["x", "price", "odds", "paid", "shadowPrice", "ev", "evMargin", "priceReceipt", "closingPrice", "clv", "b", "by", "fw", "ft"];
  function regradeSaved(row, opts) {
    opts = opts || {}; if (!row || typeof row !== "object") return row;
    var out = Object.assign({}, row), m = opts.market || out.m || out.market;
    var hadPrice = PRICE_FIELDS.some(function (k) { return k in out; });
    var byWas = out.by || out.k || "";
    PRICE_FIELDS.forEach(function (k) { delete out[k]; });
    var at = Number(out.at) || 0, fresh = at >= RULE_AT && !hadPrice && isFinite(Number(out.e)) && isFinite(Number(out.u));
    if (fresh && !out.correctedAt) return out; /* made under the new rule already */
    if (out.correctedAt && !hadPrice && out.regrade) return out; /* corrected once, stands */
    var now = Number(opts.now) || Date.now();
    if (out.wasGrade === undefined) out.wasGrade = out.g || "";
    if (out.wasPlay === undefined) out.wasPlay = out.play ? 1 : 0;
    if (/^(es|bb|cb|sb|superbet)$/.test(String(out.k || ""))) out.k = ""; /* fair-price source, not a decision source any more */
    var chance = isFinite(Number(out.p)) ? Number(out.p) : Number(out.chance);
    var goals = opts.goals || out.z || out.goals, edge = null;
    if (m && out.pick && isFinite(chance) && (m === "btts" || m === "dc" || (Array.isArray(goals) && goals.length >= 2 && goals.every(function (v) { return isFinite(Number(v)); }))))
      edge = edgeOf(m, out.pick, chance, Array.isArray(goals) ? goals.map(Number) : [0, 0]);
    else if (isFinite(Number(out.e)) && isFinite(Number(out.u)) && (out.correctedAt || String(out.f || "").indexOf("fb-3") === 0))
      edge = { pct: Number(out.e), units: Number(out.u), need: EDGE_PCT[m] };
    if (edge && opts.goalsSource) out.regradeGoals = opts.goalsSource;
    var box = out.pick ? boxOfPick(out.pick) : null, cat = opts.catalogueBoxes, bb = opts.bangbetBoxes;
    out.regradeCatalogue = Array.isArray(cat) ? (cat.indexOf(box) >= 0 ? "listed" : "not_listed") : "unknown_saved_row";
    if (Array.isArray(bb)) out.regradeBangbet = bb.indexOf(box) >= 0 ? "listed" : "not_listed";
    var fail = null;
    if (/superbet/i.test(String(byWas))) fail = "superbet_deleted";
    else if (out.regradeCatalogue === "not_listed") fail = "not_listed_sportybet";
    else if (out.regradeBangbet === "not_listed") fail = "no_bangbet_line";
    if (edge && isFinite(edge.pct)) {
      out.e = Math.round(edge.pct * 1e4) / 1e4; out.u = Math.round(edge.units * 1e4) / 1e4; out.need = edge.need;
      var pass = !fail && edge.pct >= edge.need - 1e-9;
      out.rulePass = pass ? 1 : 0;
      out.g = pass ? grade(edge.pct, edge.need) || "C" : "";
      out.play = pass && out.wasPlay ? 1 : 0;
      out.regrade = pass ? "pass" : "fail";
      out.regradeWhy = pass ? "" : (fail || "edge_below_" + edge.need + "pct") + (out.wasPlay || out.wasGrade ? ";passed_before_failed_now" : "");
    } else {
      delete out.e; delete out.u;
      out.rulePass = null; out.regrade = "unproven_no_projection";
      out.regradeWhy = fail || "no_projection_saved_edge_cannot_be_reworked";
      if (fail) { out.g = ""; out.play = 0; out.rulePass = 0; out.regrade = "fail"; }
    }
    if (!out.correctedAt) out.correctedAt = now;
    out.regradedAt = out.correctedAt;
    return out;
  }
  /* after ninety minutes: "win", "loss", "void" or null while nothing is known */
  function settle(market, pick, r) { if (!r) return null; if (r === "void" || r.void) return "void"; var h = r[0], a = r[1]; if (!Number.isInteger(h) || !Number.isInteger(a) || h < 0 || a < 0) return null;
    var mm; if ((mm=/^(Over|Under) (\d+(?:\.\d+)?)$/.exec(pick)) && market==="ou") { var v=mm[1]==="Over"?h+a-Number(mm[2]):Number(mm[2])-(h+a); return v>0.25?"win":v===0.25?"half-win":v===0?"push":v===-0.25?"half-loss":"loss"; }
    if ((mm=/^(Home|Away) (Over|Under) (\d+(?:\.\d+)?)$/.exec(pick)) && market==="tt") { var n=mm[1]==="Home"?h:a, v2=mm[2]==="Over"?n-Number(mm[3]):Number(mm[3])-n; return v2>0.25?"win":v2===0.25?"half-win":v2===0?"push":v2===-0.25?"half-loss":"loss"; }
    var win = null;
    if (market === "ou") win = pick === "Over 2.5" ? h + a > 2.5 : pick === "Under 2.5" ? h + a < 2.5 : null;
    else if (market === "btts") win = pick === "Yes" ? h > 0 && a > 0 : pick === "No" ? h === 0 || a === 0 : null;
    else if (market === "dc") win = pick === "1X" ? h >= a : pick === "X2" ? a >= h : pick === "12" ? h !== a : null;
    else if (market === "ah") win = pick === "Home -0.5" ? h > a : pick === "Away -0.5" ? a > h : pick === "Home +0.5" ? h >= a : pick === "Away +0.5" ? a >= h : null;
    else if (market === "tt") win = pick === "Home Over 1.5" ? h > 1.5 : pick === "Home Under 1.5" ? h < 1.5 : pick === "Away Over 1.5" ? a > 1.5 : pick === "Away Under 1.5" ? a < 1.5 : null;
    return win === null ? null : win ? "win" : "loss"; }
  /* the 60% rule of the other engines (shared/one-rule.js), on goals: the last five games of both teams and their meetings, on the market, the line and the side of the pick.
     The page asks it for Home and Auto Parlay, the hourly job for the picks it records */
  function check(raw, d, engineRule) {
    var cut = function (l) { return Array.isArray(l) ? l.slice(0, 5) : []; }, fo = [cut(raw.fo && raw.fo[0]), cut(raw.fo && raw.fo[1])], me = cut(raw.me), num = function (v) { return typeof v === "number" && isFinite(v) ? v : NaN; }, f = null, line = 0.5, side = "OVER", one = "";
    var own = function (x) { return num(x[2]); }, let_ = function (x) { return num(x[3]); }, m, pick = String(d.pick);
    if (d.market === "ou" && (m = /^(Over|Under) (\d+(?:\.\d+)?)$/.exec(pick))) { side = m[1].toUpperCase(); line = Number(m[2]); f = function (x) { return own(x) + let_(x); }; }
    else if (d.market === "btts") { side = pick === "Yes" ? "OVER" : "UNDER"; f = function (x) { return Math.min(own(x), let_(x)); }; }
    else if (d.market === "tt" && (m = /^(Home|Away) (Over|Under) (\d+(?:\.\d+)?)$/.exec(pick))) { one = m[1]; side = m[2].toUpperCase(); line = Number(m[3]); f = own; }
    else if (pick === "12") f = function (x) { return Math.abs(own(x) - let_(x)); };
    else { m = /^(1X|Home -0\.5|Home \+0\.5)$/.test(pick) ? "Home" : /^(X2|Away -0\.5|Away \+0\.5)$/.test(pick) ? "Away" : ""; if (!m) return { no: "form", h2h: null, form: null }; line = / -0\.5$/.test(pick) ? 0.5 : -0.5; one = "side " + m; f = function (x) { return own(x) - let_(x); }; }
    var turn = function (g) { return function (x) { return 0 - g(x); }; }, A = f, B = f, M = f, teams;
    if (one === "side Home") B = turn(f); else if (one === "side Away") { A = turn(f); M = turn(f); } else if (one === "Away") M = let_; /* the meetings are written from the home team's side */
    teams = one === "Home" ? { A: fo[0].map(A) } : one === "Away" ? { B: fo[1].map(B) } : { A: fo[0].map(A), B: fo[1].map(B) };
    var frm = engineRule.form(teams, line, side), c = engineRule.count(me.map(M), line, side, engineRule.MEETINGS), bad = c.decided >= 2 && c.hits < c.required;
    return { no: engineRule.agree({ status: bad ? "FAIL" : "PASS", decided: c.decided }, frm), form: frm, h2h: c.used ? { hits: c.hits, used: c.used, need: c.required, result: c.decided < 2 ? "" : bad ? "failed" : "passed" } : null };
  }
  /* LOCKED #37: the owner's own pick follows the engine like a pick of the engine does. sh: what the engine shows of the game, { ou: "Under 2.5", ah: "!Home +0.5" } ("!": not in Hard), or nothing when it does
     not know the game. The answer is the pick that counts now, or null when it dropped out. n: the pick was made in Normal */
  function follow(p, sh) { var x = sh ? sh[p.m] : p.pick; if (!x) return null; if (x.charAt(0) !== "!") return x; return p.n ? x.slice(1) : null; }
  /* SportyBet's own numbers of a pick, for a booking code, as its list writes them: 18 total (12 over, 13 under), 19 and 20 the home and the away team's total, 29 both teams to score (74 yes, 76 no),
     10 double chance (9 1X, 10 12, 11 X2), 16 handicap (1714 home, 1715 away, its line is the home team's). null for anything else */
  function book(id, market, pick) {
    var x, o = function (m, s, k) { return { eventId: "sr:match:" + id, marketId: m, specifier: s, outcomeId: k }; }; pick = String(pick);
    if (!/^\d{1,12}$/.test(String(id))) return null;
    if (market === "ou" && (x = /^(Over|Under) (\d+(?:\.\d+)?)$/.exec(pick))) return Number(x[2]) === MAIN_LINES.ou ? o("18", "total=" + MAIN_LINES.ou, x[1] === "Over" ? "12" : "13") : null; /* LOCKED #49: no alternate line */
    if (market === "tt" && (x = /^(Home|Away) (Over|Under) (\d+(?:\.\d+)?)$/.exec(pick))) return Number(x[3]) === MAIN_LINES.tt ? o(x[1] === "Home" ? "19" : "20", "total=" + MAIN_LINES.tt, x[2] === "Over" ? "12" : "13") : null;
    if (market === "btts" && /^(Yes|No)$/.test(pick)) return o("29", "", pick === "Yes" ? "74" : "76");
    if (market === "dc" && { "1X": 1, "12": 1, X2: 1 }[pick]) return o("10", "", { "1X": "9", "12": "10", X2: "11" }[pick]);
    if (market === "ah" && (x = /^(Home|Away) ([+-]\d+(?:\.\d+)?)$/.exec(pick))) { if (Math.abs(Number(x[2])) !== MAIN_LINES.ah) return null; var hv=(x[1]==="Home")?Number(x[2]):-Number(x[2]); return o("16", "hcp=" + String(hv), x[1] === "Home" ? "1714" : "1715"); }
    return null;
  }
  /* Design: every prediction carries the version of the formula that made it: a number, and a code made from the formula's own text, so no change goes unseen. The
     last word is the code of today's text, which is plain fb-1.1 (the odd-team gate grew: Jong, B, Castilla, Atletic, Amateurs, U-digit) */
  function codeId(parts) {
    var s = parts.map(function (f) { return (typeof f === "string" ? f : typeof f === "function" ? String(f) : JSON.stringify(f)).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, ""); }).join("|"), h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(36);
  }
  function plus(id, more, known) { var c = codeId(more); return c === known ? id : id + "." + c; }
  VERSION = plus("fb-3.0", [RULE, EDGE_PCT, SETTINGS, TABLE, clamp, cleanSettings, grid, sums, threeOf, chances, formSide, formBlend, String(ODD), String(SECOND), odd, grade, gate, edgeOf, boxOfPick, formGoals, predict, settle, newest, box, BOXES, sportyCatalogue, bangbetBoxes, sportyGuard, regradeSaved], "odds-deleted");
  return { VERSION: VERSION, MARKETS: MARKETS, RULE: RULE, EDGE_PCT: EDGE_PCT, MAIN_LINES: MAIN_LINES, SETTINGS: SETTINGS, SOURCE: SOURCE, TABLE: TABLE, cleanSettings: cleanSettings, fair: fair, grid: grid, sums: sums, goals: goals, threeOf: threeOf, learned: learned, chances: chances, odd: odd, grade: grade, gate: gate, edgeOf: edgeOf, predict: predict, settle: settle, book: book, check: check, follow: follow, newest: newest, shows: function (x, b) { return !!box(x, b); }, withRead: withRead, sportyCatalogue: sportyCatalogue, bangbetBoxes: bangbetBoxes, sportyGuard: sportyGuard, bangbetWanted: bangbetWanted, sportyBudget: sportyBudget, fitCalibration: fitCalibration, RETENTION: RETENTION, BOOK: BOOK, regradeSaved: regradeSaved, RULE_AT: RULE_AT };
});
/* === FB-FORMULA END === */
