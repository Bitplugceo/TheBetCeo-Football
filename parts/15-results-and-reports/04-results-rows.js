/* PART of index.html. */
  /* the results page: today's picks; "All picks" shows every five-market prediction too */
  function resultRows() {
    var all = false, st = function (p) { return p.resultStatus !== "pending" ? p.resultStatus : live(p) ? "live" : "pending"; }; try { all = localStorage.getItem("fb_results_leagues_v1_mode") === "all"; } catch (_e) { /* the main picks */ }
    var row = function (p, text) { var l = (p.c ? p.c + " - " : "") + p.l; return { matchKey: String(p.id), t: p.t, league: l, leagueLabel: l, match: p.h + " vs " + p.a, pick: text, actual: p.score ? "FT : " + p.score.replace("-", " - ") + "" : "", status: st(p), grade: p.g || "", edge: edgeOf(p), isLock: false, win: p.p }; };
    var today = picks().filter(function (p) { return dayKey(p.t) === dayAt(0); }), seenGame = {};
    today.forEach(function (p) { seenGame[String(p.id)] = 1; });
    return today.map(function (p) { return row(p, marketName(p.m, p.pick, p.h, p.a) + " · " + pickName(p.m, p.pick, p.h, p.a)); }).concat(!all ? [] : ((js("auto") || {}).said || []).filter(function (x) {
      if (dayKey(x.t) !== dayAt(0) || seenGame[String(x.id)]) return false; seenGame[String(x.id)] = 1; return true;
    }).map(function (x) { var mk = x.mk && x.mk.ou; return row(look({ id: x.id, m: "ou", pick: mk ? mk.pick : "Over 2.5", t: x.t, h: x.h, a: x.a, l: x.l, c: x.c, p: mk && mk.p, r: x.r }, "said"), "Predicted - FT Total" + (mk ? " · " + pickName("ou", mk.pick) : "")); }));
  }
  window.installResultsView({ storageKey: "fb_results_leagues_v1", rows: resultRows });
