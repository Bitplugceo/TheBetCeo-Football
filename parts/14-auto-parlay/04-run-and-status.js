/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
  var _wakeTurn = 0, _wakeP = null;
  function acquireWake() {
    if (!navigator.wakeLock || ctx.wake) return Promise.resolve();
    if (_wakeP) return _wakeP;
    var turn = _wakeTurn, own = _wakeP = navigator.wakeLock.request("screen").then(function (w) {
      if (_wakeP === own) _wakeP = null;
      if (turn !== _wakeTurn) { try { w.release(); } catch (e) {} return; }
      ctx.wake = w; w.addEventListener && w.addEventListener("release", function () { if (ctx.wake === w) ctx.wake = null; });
    }, function () { if (_wakeP === own) _wakeP = null; });
    return own;
  }
  function releaseWake() { _wakeTurn++; _wakeP = null; try { if (ctx.wake) ctx.wake.release(); } catch (e) {} ctx.wake = null; }

  /* Predict reads the prices of now (at most once a minute) and goes over the games again, league by league. */
  async function runLoop() {
    if (ctx.running) return; ctx.running = true; ctx.want = true; S.run.forgot = 0; ctx.lastErr = "";
    var dk = dayKeyOf(S.cfg.day), again = pendingFor(dk).length > 0; save(); render(); acquireWake();
    try {
      var why = await APP.fresh(); if (why) ctx.lastErr = "The newest prices could not be read (" + why + "), tap Predict again";
      if (ctx.want) { discover(dk); if (!again) scopeGames(dk).forEach(function (g) { g.status = "pending"; }); render(); }
      for (var i = 0; ctx.want; i++) { var g = pendingFor(dk)[0]; if (!g) break; finishGame(g); if (i % 10 === 9) { render(); await sleep(0); } }
    } finally {
      var finished = ctx.want; ctx.running = false; ctx.want = false; if (S.run.forgot) S.games = {}; save(); releaseWake(); render();
      if (finished && root.fbApDone) { var c = counts(dk); root.fbApDone(c.total ? c.play + " play" + (c.play === 1 ? "" : "s") + " found from " + c.total + " games" : ctx.lastErr || "No games found " + (S.cfg.day ? "tomorrow" : "today") + " in the chosen leagues"); }
    }
  }
  function pauseRun() { ctx.want = false; S.run.active = false; save(); render(); }

  function counts(dk) {
    var c = { total: 0, play: 0, noplay: 0, nodata: 0, error: 0, pending: 0, gone: 0 };
    scopeGames(dk).forEach(function (g) { c.total++; if (c[g.status] != null) c[g.status]++; });
    return c;
  }
  function render() {
    if (!$("apModal")) return;
    var dk = dayKeyOf(S.cfg.day), c = counts(dk), running = ctx.running;
    if (document.activeElement !== $("apLegs")) $("apLegs").value = S.cfg.legs;

    var dayBtn = $("apDayBtn");
    if (dayBtn) dayBtn.textContent = (S.cfg.day === 0 ? "Today" : "Tomorrow") + " ▾";
    var dayMenu = $("apDayMenu");
    if (dayMenu) {
      Array.prototype.forEach.call(dayMenu.querySelectorAll("button"), function (b) {
        b.className = Number(b.dataset.d) === S.cfg.day ? "on" : ""; b.setAttribute("aria-pressed", b.className === "on" ? "true" : "false");
      });
    }

    function markSeg(id, pred) {
      var el = $(id); if (!el) return;
      Array.prototype.forEach.call(el.children, function (b) { b.className = pred(b) ? "on" : ""; b.setAttribute("aria-pressed", b.className === "on" ? "true" : "false"); });
    }
    markSeg("apGradeSeg", function (b) { return b.dataset.g === S.cfg.minGrade; });
    markSeg("apRankSeg", function (b) { return b.dataset.r === (S.cfg.rankBy || "WIN"); });
    markSeg("apEvSeg", function (b) { return b.dataset.e === SlipMix.level(S.cfg.ev); });
    var sortBtn = $("apSortTime"); if (sortBtn) { sortBtn.classList.toggle("on", ctx.sortTime === true); sortBtn.setAttribute("aria-pressed", ctx.sortTime === true ? "true" : "false"); }

    $("apLeaguesBtn").textContent = S.cfg.leagues.length ? "Leagues (" + S.cfg.leagues.length + ")" : "Leagues";
    $("apStart").disabled = running || !S.cfg.leagues.length;
    $("apPause").disabled = !running || !ctx.want;
    $("apStart").textContent = running ? ctx.want ? "Running…" : "Pausing…" : (c.pending ? "▶ Resume" : "▶ Predict");

    var done = c.total - c.pending, pct = c.total ? Math.round(done / c.total * 100) : (running ? 2 : 0);
    var status = $("apStatus");
    if (status) {
      if (running && c.total) {
        status.innerHTML = "<b>" + pct + "%</b> · " + done + "/" + c.total + " processed · ✅ " + c.play + " play · ⛔ " + c.noplay + " no play"
          + (c.pending ? " · ⏳ " + c.pending + " left" : "")
          + (c.nodata ? " · ⚠ " + c.nodata + " no data" : "") + (c.gone ? " · " + c.gone + " dropped" : "")
          + (c.error ? " · ❌ " + c.error + " failed" : "") + (ctx.lastErr ? " · ⚠ " + esc(ctx.lastErr) : "");
      } else if (running && !c.total) {
        status.innerHTML = "<b>…</b> Discovering games in selected leagues…";
      } else if (c.total) {
        status.innerHTML = "<b>" + pct + "%</b> · " + done + "/" + c.total + " processed · ✅ " + c.play + " play · ⛔ " + c.noplay + " no play"
          + (c.nodata ? " · ⚠ " + c.nodata + " no data" : "") + (c.gone ? " · " + c.gone + " dropped" : "")
          + (c.error ? " · ❌ " + c.error + " failed" : "") + (ctx.lastErr ? " · ⚠ " + esc(ctx.lastErr) : "")
          ;
      } else if (ctx.lastErr) {
        status.textContent = "Error: " + ctx.lastErr;
      } else {
        status.textContent = S.cfg.leagues.length ? "Ready — tap Predict to scan selected leagues." : "Choose leagues and tap Predict.";
      }
    }
    var bar = $("apBar") && $("apBar").querySelector("i");
    if (bar) {
      bar.style.width = Math.max(running && !c.total ? 4 : 0, pct) + "%";
      bar.style.opacity = running || c.total ? "1" : "0.35";
    }

    var pill = $("apPill");
    if (pill) {
      var open = $("apModal").classList.contains("open");
      pill.className = running && !open ? "show" : "";
      pill.textContent = "🎯 Auto Parlay · " + done + "/" + c.total;
    }

    renderAllGames(dk, c);
    try { renderBook(); } catch (eBk) {}
  }

