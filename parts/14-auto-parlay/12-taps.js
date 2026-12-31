/* PART of index.html. Auto Parlay: the same page as in the other five engines. */

  function emptied() { S.games = {}; ctx.tableSel = []; ctx.bookKey = ""; ctx.lastErr = ""; ["apBookOut", "apSplitOut"].forEach(function (i) { var e = $(i); if (e) e.innerHTML = ""; }); if (multiMode) setMultiMode(multiMode); /* closes its panel. A booking that is still running keeps its place until it is done */ save(); render(); }
  function clearAll() { ctx.want = false; S.cfg = freshCfg(); S.run.forgot = 0; emptied(); }
  function forgetAll() {
    if (!root.confirm("Delete ALL saved predictions? The table is empty then, and stays empty until you tap Predict or choose leagues. Your selected leagues, settings and booking codes stay. (Your tracker is not touched.)")) return;
    ctx.want = false; S.run.forgot = 1; emptied();
  }
  function openPanel() {
    var m = $("apModal"); if (!m) return;
    m.classList.add("open"); m.setAttribute("aria-hidden", "false");
    try { render(); } catch (e1) {}
    
    fillSoon();
  }
  function closePanel() {
    var m = $("apModal"); if (!m) return;
    m.classList.remove("open"); m.setAttribute("aria-hidden", "true");
    try { render(); } catch (e3) {}
  }
  function bind() {
    var hb = $("trackerAutoParlayBtn"); if (hb) hb.addEventListener("click", openPanel);
    $("apClose").addEventListener("click", closePanel);
    $("apPill").addEventListener("click", openPanel);
    $("apPill").addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPanel(); } });
    function setLegs(n) { S.cfg.legs = clampInt(n, 1, SlipMix.MAX, S.cfg.legs); S.cfg.noCap = 1; save(); render(); }
    $("apLegsMinus").addEventListener("click", function () { setLegs(SlipMix.step(S.cfg.legs, -1, (ctx.tableSel || []).length)); });
    $("apLegsPlus").addEventListener("click", function () { setLegs(SlipMix.step(S.cfg.legs, 1, (ctx.tableSel || []).length)); });
    $("apLegs").addEventListener("input", function () {
      var raw = String($("apLegs").value || "").trim();
      if (!/^\d{1,3}$/.test(raw)) return;
      var n = parseInt(raw, 10);
      if (n >= 1 && n <= SlipMix.MAX && n !== S.cfg.legs) setLegs(n);
    });
    $("apLegs").addEventListener("change", function () { setLegs(SlipMix.typed($("apLegs").value)); $("apLegs").value = SlipMix.box(S.cfg.legs); });
    function setDay(d) {
      if (ctx.running) { var st = $("apStatus"); if (st) st.textContent = "Wait until this run is finished, then change the day."; return; }
      S.cfg.day = d; save(); render();
      var modal = $("apLeagueModal");
      if (modal && modal.classList.contains("open")) {
        drawLeagues(($("apLeagueSearch") && $("apLeagueSearch").value) || "");
      }
      fillSoon();
    }
    $("apDayBtn").addEventListener("click", function (e) {
      e.stopPropagation();
      var menu = $("apDayMenu");
      menu.classList.toggle("open"); $("apDayBtn").setAttribute("aria-expanded", menu.classList.contains("open") ? "true" : "false");
    });
    $("apDayMenu").addEventListener("click", function (e) {
      var b = e.target && e.target.closest && e.target.closest("button");
      if (!b) return;
      setDay(Number(b.dataset.d) === 1 ? 1 : 0);
      $("apDayMenu").classList.remove("open"); $("apDayBtn").setAttribute("aria-expanded", "false");
    });
    document.addEventListener("click", function () {
      var menu = $("apDayMenu"); if (menu) menu.classList.remove("open"); $("apDayBtn").setAttribute("aria-expanded", "false");
    });
    $("apSettingsBtn").addEventListener("click", function () {
      var s = $("apSettings"); if (!s) return;
      s.classList.toggle("open");
      $("apSettingsBtn").classList.toggle("on", s.classList.contains("open")); $("apSettingsBtn").setAttribute("aria-expanded", s.classList.contains("open") ? "true" : "false");
    });
    function seg(id, fn) { $(id).addEventListener("click", function (e) { var b = e.target && e.target.closest && e.target.closest("button"); if (!b) return; fn(b); save(); render(); }); }
    seg("apGradeSeg", function (b) { S.cfg.minGrade = b.dataset.g; });
    seg("apRankSeg", function (b) { S.cfg.rankBy = b.dataset.r === "TIME" ? "TIME" : "WIN" ; });
    $("apSortTime").addEventListener("click", function () {
      ctx.sortTime = ctx.sortTime !== true;
      $("apSortTime").classList.toggle("on", ctx.sortTime === true);
      $("apSortTime").setAttribute("aria-pressed", ctx.sortTime === true ? "true" : "false");
      render();
    });
    $("apLeaguesBtn").addEventListener("click", openLeagues);
    $("apLeagueDone").addEventListener("click", closeLeagues);
    $("apLeagueSearch").addEventListener("input", function () { drawLeagues($("apLeagueSearch").value); });
    $("apLeagueList").addEventListener("change", function (e) { var t = e.target; if (t && t.type === "checkbox") { setLeague(t.value, t.checked); save(); $("apLeagueCount").textContent = $("apLeagueList").querySelectorAll("input").length + " shown · " + S.cfg.leagues.length + " selected"; } });
    (function bindLeagueAZ() {
      var az = $("apLeagueAZ"), list = $("apLeagueList"); if (!az || !list) return;
      var dragging = false, lastJ = "";
      function jump(L) { var h = $("apLL_" + L); if (h) { h.style.position = "static"; var top = h.offsetTop; h.style.position = ""; list.scrollTop = top; } }
      function go(y) {
        if (!az.children.length) return;
        var letters = Array.prototype.map.call(az.children, function (b) { return b.dataset.l; }), r = az.getBoundingClientRect(), i = Math.floor((y - r.top) / (r.height / letters.length)); i = Math.max(0, Math.min(letters.length - 1, i));
        var L = letters[i], k;
        if (!$("apLL_" + L)) { for (k = i; k < letters.length && !$("apLL_" + letters[k]); k++); if (k >= letters.length) for (k = i; k >= 0 && !$("apLL_" + letters[k]); k--); L = letters[k]; }
        if (L && L !== lastJ) { lastJ = L; jump(L); }
      }
      az.addEventListener("click", function (e) { var b = e.target && e.target.closest ? e.target.closest("b[data-l]") : null; if (b && !b.classList.contains("off")) jump(b.dataset.l); });
      az.addEventListener("touchstart", function (e) { var x = e.touches && e.touches[0]; if (x) { dragging = true; lastJ = ""; go(x.clientY); } }, { passive: true });
      az.addEventListener("touchmove", function (e) { var x = e.touches && e.touches[0]; if (x && dragging) go(x.clientY); }, { passive: true });
      az.addEventListener("touchend", function () { dragging = false; lastJ = ""; }, { passive: true });
      az.addEventListener("touchcancel", function () { dragging = false; lastJ = ""; }, { passive: true });
      if (window.PointerEvent) { az.addEventListener("pointerdown", function (e) { if (e.pointerType === "touch") return; dragging = true; lastJ = ""; try { az.setPointerCapture(e.pointerId); } catch (_e) {} go(e.clientY); }, { passive: true }); az.addEventListener("pointermove", function (e) { if (e.pointerType !== "touch" && dragging) go(e.clientY); }, { passive: true }); az.addEventListener("pointerup", function () { dragging = false; lastJ = ""; }, { passive: true });
 az.addEventListener("pointercancel", function () { dragging = false; lastJ = ""; }, { passive: true }); }
    })();
    $("apLeagueAll").addEventListener("click", function () {
      var boxes = $("apLeagueList").querySelectorAll("input"); if (!boxes.length) return;
      Array.prototype.forEach.call(boxes, function (cb) { cb.checked = true; setLeague(cb.value, true); }); save(); $("apLeagueCount").textContent = boxes.length + " shown · " + S.cfg.leagues.length + " selected";
    });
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
