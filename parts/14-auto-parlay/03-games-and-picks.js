/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
  /* the 60% rule of the other engines (shared/one-rule.js), on goals: the last ten games of both teams and their meetings, on the market, the line and the side of the pick. "" when they stand behind it */
  function ruleOf(raw, d) {
    var fo = raw.fo || [[], []], me = raw.me || [], num = function (v) { return typeof v === "number" && isFinite(v) ? v : NaN; }, f = null, line = 0.5, side = "OVER", one = "";
    var own = function (x) { return num(x[2]); }, let_ = function (x) { return num(x[3]); }, m, pick = String(d.pick);
    if (d.market === "ou" && (m = /^(Over|Under) (\d+(?:\.\d+)?)$/.exec(pick))) { side = m[1].toUpperCase(); line = Number(m[2]); f = function (x) { return own(x) + let_(x); }; }
    else if (d.market === "btts") { side = pick === "Yes" ? "OVER" : "UNDER"; f = function (x) { return Math.min(own(x), let_(x)); }; }
    else if (d.market === "tt" && (m = /^(Home|Away) (Over|Under) (\d+(?:\.\d+)?)$/.exec(pick))) { one = m[1]; side = m[2].toUpperCase(); line = Number(m[3]); f = own; }
    else if (pick === "12") f = function (x) { return Math.abs(own(x) - let_(x)); };
    else { m = /^(1X|DNB Home|Home -0\.5|Home \+0\.5)$/.test(pick) ? "Home" : /^(X2|DNB Away|Away -0\.5|Away \+0\.5)$/.test(pick) ? "Away" : ""; if (!m) return "form"; line = /^DNB/.test(pick) ? 0 : / -0\.5$/.test(pick) ? 0.5 : -0.5; one = "side " + m; f = function (x) { return own(x) - let_(x); }; }
    var turn = function (g) { return function (x) { return 0 - g(x); }; }, A = f, B = f, M = f, teams;
    if (one === "side Home") B = turn(f); else if (one === "side Away") { A = turn(f); M = turn(f); } else if (one === "Away") M = let_; /* the meetings are written from the home team's side */
    teams = one === "Home" ? { A: fo[0].map(A) } : one === "Away" ? { B: fo[1].map(B) } : { A: fo[0].map(A), B: fo[1].map(B) };
    var frm = engineRule.form(teams, line, side), c = engineRule.count(me.map(M), line, side, engineRule.MEETINGS);
    return engineRule.agree({ status: c.decided >= 2 && c.hits < c.required ? "FAIL" : "PASS", decided: c.decided }, frm);
  }
  /* the line of a pick: the last number of its text; a market without a line has none */
  function lineOfPick(d) { var m = /^(ou|ah|tt)$/.test(d.market) ? /([+-]?\d+(?:\.\d+)?)$/.exec(String(d.pick)) : null; return m ? m[1].replace("+", "") : null; }
  /* SportyBet's own numbers are known for Over/Under 2.5 alone (worker/book.js) */
  function bookOf(raw, d) { var m = d.market === "ou" ? /^(Over|Under) 2\.5$/.exec(d.pick) : null; return m ? { eventId: "sr:match:" + raw.id, marketId: "18", specifier: "total=2.5", outcomeId: m[1] === "Over" ? "12" : "13" } : null; }
  function finishGame(g) {
    var raw = APP.game(g.value), p = raw && raw.t > Date.now() ? APP.tell(raw) : null; g.best = null; g.alts = []; g.err = ""; g.at = Date.now();
    if (!raw) { g.status = "gone"; g.err = "Not in the match list right now"; return; } if (!p) { g.status = "gone"; g.err = "Already started"; return; }
    g.eventDate = raw.t; g.home = raw.h; g.away = raw.a; if (!p.ok) { g.status = "nodata"; g.err = String(p.why[1] || "").slice(0, 160); return; }
    var dq = APP.quality(raw), list = p.list.filter(function (d) { return d.ap && !(engineRule.hard() && ruleOf(raw, d)); });
    list.sort(function (a, b) { return (b.play ? 2 : b.rule ? 1 : 0) - (a.play ? 2 : a.rule ? 1 : 0) || b.chance - a.chance || (b.edge || 0) - (a.edge || 0); }); /* the strongest first: it carries the lock */
    g.alts = list.map(function (d, i) { return { market: APP.MARKET[d.market], marketKey: d.market, pick: d.pick, line: lineOfPick(d), side: "", projection: null, grade: d.grade, win: d.chance, edge: d.edge, lock: i === 0, dq: dq, play: d.play, book: bookOf(raw, d) }; });
    g.best = g.alts[0] || null; g.status = g.best ? "play" : "noplay";
  }
  function leagueOptions() { var n = {}, dk = dayKeyOf(S.cfg.day); APP.games().forEach(function (g) { if (APP.dayKey(g.t) === dk) n[APP.leagueOf(g)] = (n[APP.leagueOf(g)] || 0) + 1; }); return Object.keys(n).map(function (k) { return { v: k, t: k, n: n[k] }; }); }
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
