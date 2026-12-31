/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
    $("apLeagueNone").addEventListener("click", function () {
Array.prototype.forEach.call($("apLeagueList").querySelectorAll("input[value]"), function(cb) {
cb.checked = false;
setLeague(cb.value, false);
}); save(); $("apLeagueCount").textContent = $("apLeagueList").querySelectorAll("input").length + " shown · 0 selected";
    });
    $("apStart").addEventListener("click", function () { runLoop().catch(function (e) { ctx.lastErr = String(e && e.message || e); render(); }); });
    $("apPause").addEventListener("click", pauseRun);
    bindMulti();
    $("apClear").addEventListener("click", clearAll);
    $("apForget").addEventListener("click", forgetAll);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && ctx.running) acquireWake(); });
  }
  function init() {
    if (!$("apModal") || S) return;
    S = load();
    bind(); render();
  }
  root.BBAutoParlay = { open: openPanel, close: closePanel, fill: fillSoon, running: function () { return !!ctx.running; }, parlayText: parlayText, _t: { state: function () { return S; }, ctx: ctx, runLoop: runLoop, clearAll: clearAll, forgetAll: forgetAll, ruleOf: function (g, d) { return APP.check(g, d).no; }, lineOfPick: lineOfPick, bookOf: bookOf, validateLegs: validateLegs, preflightLegs: preflightLegs } };
  init();
})(window);
