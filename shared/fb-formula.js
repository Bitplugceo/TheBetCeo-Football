/* === FB-FORMULA BEGIN === */
/* Design: The football formula, one text for the page and for the hourly job: shared/fb-formula.js, copied into index.html as it is (tools/build.mjs).
   Two markets: draw, and correct score. Both count ninety minutes. The chances come from the fair price of a second bookmaker (ESPN shows DraftKings, then Cloudbet) with
   the margin taken out by powers. Without one they come from our own team ratings, and without those from SportyBet's own price; then the game is predicted too, but never
   played. From home, draw, away and the goal line two goal numbers are found, and from them the chance of every score: Poisson with the low scores corrected (rho) and a
   table measured on 197,915 past games. SportyBet's price is then held against our chance. */
(function (root, make) { var m = make(); if (typeof module === "object" && module.exports) module.exports = m; root.FBFormula = m; })(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  var VERSION = "", MIN = 6e4, HOUR = 36e5;
  var RULE = { chance: 0.27, value: 1.02, top: 1.25, hours: 24, fresh: 60, scoreValue: 1.05 }, GRADES = [["A", 0.06], ["B", 0.04], ["C", 0.02]];
  var TABLE = [[0.96, 1.01, 0.93, 0.94, 0.95], [1.05, 1.02, 1.03, 0.97, 0.95], [0.94, 1.08, 1.14, 1.05, 0.93], [0.94, 0.97, 1.12, 1.16, 1.02], [0.88, 0.93, 0.98, 1.08, 1.12]];
  /* what the learner may move: rho, how strongly the table counts, how much our ratings count beside the fair price, and a small push on the draw */
  var SETTINGS = { v: 1, rho: -0.06, table: 1, mix: 0, draw: 0 };
  var SOURCE = { es: "ESPN (DraftKings)", cb: "Cloudbet", rt: "our team ratings", sb: "SportyBet's own price" };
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
    var has = over !== null && over !== undefined && line !== null && line !== undefined, want = [w[1], w[0], has ? over : 0], W = [has ? 0.25 : 1, 1, has ? 1 : 0], T = 2.6, D = 0.3;
    var f = function (t, d) { return sums(grid(Math.max((t + d) / 2, 0.08), Math.max((t - d) / 2, 0.08), null, rho), has ? line : 2.5); }, S = function (x, y) { return W.reduce(function (s, v, i) { return s + v * x[i] * y[i]; }, 0); };
    for (var k = 0; k < 14; k++) {
      var z = f(T, D), a = f(T + 0.02, D).map(function (x, i) { return (x - z[i]) / 0.02; }), b = f(T, D + 0.02).map(function (x, i) { return (x - z[i]) / 0.02; }), e = want.map(function (x, i) { return x - z[i]; });
      var aa = S(a, a) + 1e-6, bb = S(b, b) + 1e-6, ab = S(a, b), ea = S(a, e), eb = S(b, e), det = aa * bb - ab * ab;
      T = clamp(T + clamp((bb * ea - ab * eb) / det, -0.8, 0.8), 0.6, 7); D = clamp(D + clamp((aa * eb - ab * ea) / det, -0.8, 0.8), 0.1 - T, T - 0.1);
    }
    return [(T + D) / 2, (T - D) / 2];
  }
  function tableOf(s) { var k = s && s.table !== undefined ? s.table : 1; return k === 1 ? TABLE : k === 0 ? null : TABLE.map(function (r) { return r.map(function (x) { return Math.pow(x, k); }); }); }
  /* the 25 scores 0:0 1:0 ... 4:4 in the order of the day files, then every other score together */
  function cells(g) { var c = []; for (var i = 0; i < 25; i++) c.push(g[i % 5][Math.floor(i / 5)]); return c.concat(1 - sum(c)); }
  function scoreChances(w, line, over, s) { var r = s ? s.rho : undefined, z = goals(w, line, over, r); return cells(grid(z[0], z[1], tableOf(s), r)); }
  var scoreName = function (i) { return i === 25 ? "Any other score" : (i % 5) + "-" + Math.floor(i / 5); };
  /* LOCKED NOTE #9: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  function scoreIndex(h, a) { return h < 5 && a < 5 ? h + 5 * a : 25; }
  /* fair chances of a bookmaker that shows correct-score prices itself; null for a score without a price */
  function fairScores(c, more) {
    var keys = [], extra = []; (c || []).forEach(function (x, i) { if (x > 1000) keys.push(i); }); Object.keys(more || {}).forEach(function (k) { if (more[k] > 1000) extra.push(more[k]); });
    var f = keys.length >= 15 ? fair(keys.map(function (i) { return c[i]; }).concat(extra)) : null; if (!f) return null; var out = {}; keys.forEach(function (i, k) { out[i] = f[k]; }); return out;
  }
  /* home, draw, away from two goal numbers */
  function threeOf(z, s) { var x = sums(grid(z[0], z[1], tableOf(s), s ? s.rho : undefined), 2.5); return [x[1], x[0], 1 - x[1] - x[0]]; }
  /* the fair chance moved by what was learned: our ratings beside it, and the push on the draw. With the first settings nothing moves */
  function learned(w, r, s) {
    var o = w; if (r && s.mix > 0) { o = w.map(function (x, i) { return Math.pow(x, 1 - s.mix) * Math.pow(Math.max(r[i], 1e-4), s.mix); }); var t = sum(o); o = o.map(function (x) { return x / t; }); }
    if (s.draw) { var l = Math.log(o[1] / (1 - o[1])) + s.draw, d = 1 / (1 + Math.exp(-l)), k = (1 - d) / (1 - o[1]); o = [o[0] * k, d, o[2] * k]; } return o;
  }
  /* a game line between the halves (2.25, 3) gives back money, so only a half line has a plain chance */
  var halfLine = function (t) { return t && t[0] % 1 === 0.5 ? fair([t[1], t[2]]) : null; };
  /* all chances of one game. g.fair = { k, at, w: [prices], t: [line, over, under], c: [26 prices], cx }, g.rt = [home goals, away goals] */
  function chances(g, s) {
    s = Object.assign({}, SETTINGS, s); var rt = g.rt ? threeOf(g.rt, s) : null, f = g.fair && fair((g.fair.w || []).slice(0, 3)), src = f ? g.fair.k : null, line = f ? g.fair.t : null, w = f;
    if (!w && rt) { w = rt; src = "rt"; } if (!w && g.sb && (w = fair((g.sb.w || []).slice(0, 3)))) { src = "sb"; line = g.sb.t; } if (!w) return null;
    var o = src === "rt" ? null : halfLine(line), use = src === "rt" ? w : learned(w, rt, s), z = src === "rt" ? g.rt : goals(use, o ? line[0] : null, o ? o[0] : null, s.rho), c = cells(grid(z[0], z[1], tableOf(s), s.rho)), own = src === "cb" ? fairScores(g.fair.c, g.fair.cx) : null;
    if (own) c = c.map(function (x, i) { return own[i] === undefined ? 0 : own[i]; });
    return { src: src, w: use, goals: z, line: o ? line[0] : null, c: c, rt: rt, solid: src === "es" || src === "cb", full: src === "rt" || !!own || !!o };
  }
  /* friendlies, youth and reserve teams: predicted, never played */
  var ODD = /friendl|\bu-?\d{1,2}\b|\bunder[ -]?\d{1,2}\b|youth|junior|reserve|primavera|academy|\bii\b|amateurs?|\bjong\b|\bcastilla\b|\batletic\b|\btest\b|exhibition|legends/i;
  /* a second team by its name alone: trailing B, II or 2, also before FC */
  var SECOND = /\s(b|ii|2)(\s+(fc|cf|sc|ac|afc))?\s*$/i;
  function odd(g) { return ODD.test([g.c, g.l, g.h, g.a].join(" ")) || SECOND.test(String(g.h || "")) || SECOND.test(String(g.a || "")); }
  function grade(edge) { for (var i = 0; i < GRADES.length; i++) if (edge >= GRADES[i][1] - 1e-9) return GRADES[i][0]; return ""; }
  var pct = function (x, d) { return x == null || !isFinite(x) ? "NaN" : (100 * x).toFixed(d === undefined ? 1 : d) + "%"; }, ago = function (ms) { var m = Math.round(ms / MIN); return m < 120 ? m + " minutes" : Math.round(m / 60) + " hours"; };
  /* the reasons before the price rule, in this order; the first that fails is the answer. null: the prices may be compared. at: the moment that is judged */
  function gate(g, x, at) {
    if (at >= g.t) return ["started", "the game has started"];
    if (!g.sb || !g.sb.w) return ["no_price", "SportyBet has shown no price for this game yet"];
    if (odd(g)) return ["kind", "friendlies, youth and reserve teams are not played"];
    if (at - g.sb.at > RULE.fresh * MIN) return ["old", "SportyBet's price is " + ago(at - g.sb.at) + " old, at most " + RULE.fresh + " minutes count"];
    /* LOCKED NOTE #10: fixed for good, do not review or change. See LOCKED-NOTES.md. */
    if (!x || !x.solid) return ["no_fair", "no second bookmaker shows a price, so there is nothing to hold SportyBet's price against"];
    if (Math.abs(g.fair.at - g.sb.at) > RULE.fresh * MIN) return ["apart", "the two prices are more than an hour apart"];
    if (g.t - at > RULE.hours * HOUR) return ["early", "more than " + RULE.hours + " hours to the start: picks are made on the last day"];
    return null;
  }
  /* the rule itself: null when the price is good enough */
  function rule(market, chance, price) {
    var v = chance * price, need = market === "draw" ? RULE.value : RULE.scoreValue; if (!(price > 1)) return ["closed", "SportyBet has this bet closed now"];
    if (market === "draw" && chance < RULE.chance) return ["chance", "draw chance " + pct(chance) + ", at least " + pct(RULE.chance, 0) + " is needed"];
    if (v > RULE.top) return ["too_good", "the price is " + pct(v - 1) + " above fair: more likely a mistake than a gift"];
    if (v < need) return ["value", "SportyBet pays " + price.toFixed(2) + ", at least " + (need / chance).toFixed(2) + " is needed"]; return null;
  }
  /* trust = { markets: { draw: { state }, score: { state } }, leagues: { "li": { state, why } } }. rule true: the price rule holds, so it is a pick; play: it may be played */
  function market(name, g, x, chance, price, stop, trust) {
    var T = (trust && trust.markets && trust.markets[name]) || { state: "shadow" }, L = trust && trust.leagues && trust.leagues[g.li], edge = price > 1 && chance > 0 ? price * chance - 1 : null, o = { market: name, chance: chance, price: price > 1 ? price : null, fair: chance > 0 ? 1 / chance : null, edge: edge, grade: "", rule: false, play: false, why: null };
    o.why = stop || rule(name, chance, price); if (o.why) return o; o.rule = true; o.grade = grade(edge);
    if (L && L.state === "paused") o.why = ["league", "this league is paused: " + (L.why || "its picks did badly") + ". The pick is kept in shadow"];
    else if (T.state !== "open") o.why = ["shadow", "in shadow: this market is played only after it has proven itself (" + (T.n || 0) + " of " + (T.need || 300) + " settled picks)"]; else o.play = true;
    return o;
  }
  function predict(g, s, trust, at) {
    at = at || Date.now(); var x = chances(g, s), stop = gate(g, x, at); if (!x) return { ok: false, why: stop && stop[0] !== "started" ? stop : ["no_data", "no price and no past games of these teams"] };
    var P = function (v) { return v > 1000 ? v / 1000 : null; }, c = (g.sb && g.sb.c) || [], order = x.c.slice(0, 25).map(function (p, i) { return i; }).sort(function (a, b) { return x.c[b] - x.c[a] || a - b; }), best = order[0], d = market("draw", g, x, x.w[1], P(g.sb && g.sb.w && g.sb.w[1]) || 0, stop, trust), noScore = !stop && !x.full ? ["no_line", "no goal line to build the scores from"] : stop, z = market("score", g, x, x.c[best], P(c[best]) || 0, noScore, trust), warn = [];
    d.pick = "DRAW"; z.pick = scoreName(best); z.i = best;
    var top = order.slice(0, 5).map(function (i) { return { i: i, name: scoreName(i), chance: x.c[i], price: P(c[i]) }; });
    if (x.rt && x.solid) { var gap = x.rt[1] - x.w[1]; if (Math.abs(gap) > 0.06) warn.push("Our own ratings see the draw at " + pct(x.rt[1]) + ", the bookmaker at " + pct(x.w[1]) + "."); var ht = Math.max(Math.abs(x.rt[0] - x.w[0]), Math.abs(x.rt[2] - x.w[2])); if (ht > 0.15) warn.push("The bookmaker sees one team much stronger or weaker than our ratings do: an injury, a rested team or news we do not know."); }
    if (d.rule && z.rule && best % 6 === 0) warn.push("Draw and " + scoreName(best) + " in one game are nearly the same bet. Play one of them.");
    if (!x.solid) warn.push(x.src === "rt" ? (g.few ? "No bookmaker's price and few past games of these teams: this prediction is little more than the average of the league." : "No bookmaker's fair price: this prediction comes from our own team ratings, which are weaker.") : "Only SportyBet has a price: this prediction repeats its opinion without its margin.");
    return { ok: true, v: VERSION, src: x.src, from: SOURCE[x.src], w: x.w, goals: x.goals, line: x.line, c: x.c, rt: x.rt, draw: d, score: z, top: top, warn: warn };
  }
  /* after ninety minutes: "win", "loss", "void" or null while nothing is known */
  function settle(market, pick, r) { if (!r) return null; if (r === "void" || r.void) return "void"; var h = Number(r[0]), a = Number(r[1]); if (!(h >= 0) || !(a >= 0)) return null; return (market === "draw" ? h === a : scoreName(scoreIndex(h, a)) === pick) ? "win" : "loss"; }
  /* Design: every prediction carries the version of the formula that made it: a number, and a code made from the formula's own text, so no change goes unseen. The
     last word is the code of today's text, which is plain fb-1.1 (the odd-team gate grew: Jong, B, Castilla, Atletic, Amateurs, U-digit) */
  function codeId(parts) {
    var s = parts.map(function (f) { return (typeof f === "string" ? f : typeof f === "function" ? String(f) : JSON.stringify(f)).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, ""); }).join("|"), h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(36);
  }
  function plus(id, more, known) { var c = codeId(more); return c === known ? id : id + "." + c; }
  /* LOCKED NOTE #47: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  VERSION = plus("fb-1.1", [RULE, GRADES, SETTINGS, TABLE, clamp, fair, grid, sums, goals, tableOf, cells, scoreChances, scoreIndex, fairScores, threeOf, learned, halfLine, chances, String(ODD), String(SECOND), odd, grade, gate, rule, market, predict, settle], "18f9hza");
  return { VERSION: VERSION, RULE: RULE, GRADES: GRADES, SETTINGS: SETTINGS, SOURCE: SOURCE, TABLE: TABLE, fair: fair, grid: grid, sums: sums, goals: goals, scoreChances: scoreChances, fairScores: fairScores, cells: cells, tableOf: tableOf, threeOf: threeOf, learned: learned, chances: chances, scoreName: scoreName, scoreIndex: scoreIndex, odd: odd, grade: grade, gate: gate, rule: rule, predict: predict, settle: settle };
});
/* === FB-FORMULA END === */
