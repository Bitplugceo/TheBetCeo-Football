/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
  /* the line of a pick: the last number of its text; a market without a line has none */
  function lineOfPick(d) { var m = /^(ou|ah|tt)$/.test(d.market) ? /([+-]?\d+(?:\.\d+)?)$/.exec(String(d.pick)) : null; return m ? m[1].replace("+", "") : null; }
  /* SportyBet's own numbers of the pick (shared/fb-formula.js, the server uses the same) */
  function bookOf(raw, d) { return root.FBFormula.book(raw.id, d.market, d.pick); }
  function finishGame(g) {
    var raw = APP.game(g.value), p = raw && raw.t > Date.now() ? APP.tell(raw) : null; g.best = null; g.alts = []; g.err = ""; g.at = Date.now();
    if (!raw) { g.status = "gone"; g.err = "Not in the match list right now"; return; } if (!p) { g.status = "gone"; g.err = "Already started"; return; }
    g.eventDate = raw.t; g.home = raw.h; g.away = raw.a; if (!p.ok) { g.status = "nodata"; g.err = String(p.why[1] || "").slice(0, 160); return; }
    var dq = APP.quality(raw), list = APP.picksOf(raw, p); g.hid = p.list.some(function (d) { return d.ap; }) && !list.length;
    g.alts = list.map(function (d, i) { return { market: APP.marketName(d.market, d.pick, raw.h, raw.a), marketKey: d.market, own: d.pick, pick: APP.pickName(d.market, d.pick, raw.h, raw.a), line: lineOfPick(d), side: "", projection: null, grade: d.grade, win: d.chance, paid: d.price > 1 ? d.price : undefined, pPush: d.voidP || 0, evp: d.voidP > 0 && d.voidP < 1 ? d.chance / (1 - d.voidP) : d.chance, edge: d.edge, lock: i === 0, dq: dq, play: d.play, trial: (((APP.trust() || {}).markets || {})[d.market] || {}).state === "probation", rank: d.play ? 2 : d.rule ? 1 : 0, book: bookOf(raw, d) }; });
    g.best = g.alts[0] || null; g.status = g.best ? "play" : "noplay";
  }
  /* the leagues of the chosen day, with the number of games and of those that are predicted */
  function leagueOptions() {
    var n = {}, r = {}, dk = dayKeyOf(S.cfg.day); APP.games().forEach(function (g) { if (APP.dayKey(g.t) !== dk) return; var l = APP.leagueOf(g); n[l] = (n[l] || 0) + 1; if (readyGame(g)) r[l] = (r[l] || 0) + 1; });
    return Object.keys(n).map(function (k) { return { v: k, t: k, n: n[k], ready: r[k] || 0 }; });
  }
  var _ready = typeof WeakMap === "function" ? new WeakMap() : null;
  function readyGame(g) { if (_ready && _ready.has(g)) return _ready.get(g); var p = APP.tell(g), ok = !!(p && p.ok); if (_ready) _ready.set(g, ok); return ok; }
  function leagueLabel(v) { return v; }
  /* the games of the chosen leagues on the chosen day, straight from the list of the engine */
  function discover(dk) {
    var want = {}, on = {}; S.cfg.leagues.forEach(function (l) { want[l] = 1; });
    APP.games().forEach(function (x) { var l = APP.leagueOf(x), k = String(x.id); if (!want[l] || APP.dayKey(x.t) !== dk) return; on[k] = 1; if (!S.games[k]) S.games[k] = { key: k, league: l, leagueLabel: l, value: k, home: x.h, away: x.a, eventDate: x.t, dayKey: dk, status: "pending", at: 0 }; });
    Object.keys(S.games).forEach(function (k) { var g = S.games[k]; if (!on[k] && (g.dayKey !== dk || !want[g.league] || !hasStarted(g))) delete S.games[k]; });
  }
  function scopeGames(dk) { return Object.keys(S.games).map(function (k) { return S.games[k]; }).filter(function (g) { return g.dayKey === dk && S.cfg.leagues.indexOf(g.league) >= 0; }); }
  function pendingFor(dk) { return scopeGames(dk).filter(function (g) { return g.status === "pending"; }).sort(function (a, b) { return S.cfg.leagues.indexOf(a.league) - S.cfg.leagues.indexOf(b.league) || startMs(a) - startMs(b); }); }
  /* Design: a chosen league fills the table by itself with what is ready. The engine predicts every coming game by itself, so every game of the league stands here at once. */
  function fillReady() {
    if (!S || S.run.forgot || ctx.running || !$("apModal").classList.contains("open")) return 0;
    var dk = dayKeyOf(S.cfg.day); discover(dk); var l = scopeGames(dk); l.forEach(finishGame); render(); return l.length;
  }
  function fillSoon() { try { fillReady(); } catch (e) { ctx.lastErr = String(e && e.message || e); render(); } }
