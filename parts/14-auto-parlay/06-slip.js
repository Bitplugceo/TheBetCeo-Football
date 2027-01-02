/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
  function makeSlipSnapshot(sel) {
    return Object.freeze((Array.isArray(sel) ? sel : []).map(function (g) {
      g = g || {}; var b = g.best || {}, k = b.book || {};
      var bk = Object.freeze({ eventId: String(k.eventId || ""), marketId: String(k.marketId || ""), specifier: k.specifier == null ? null : String(k.specifier), outcomeId: String(k.outcomeId || "") });
      var best = Object.freeze({ evp: Number(b.evp != null ? b.evp : b.pAdj != null ? b.pAdj : b.win), market: b.market, marketKey: String(b.marketKey || ""), pick: String(b.pick || ""), own: String(b.own || ""), side: String(b.side || ""), line: b.line, reach: b.reach, dq: b.dq || null, grade: b.grade, win: b.win, projection: b.projection == null ? null : b.projection, book: bk });
      return Object.freeze({ key: String(g.key || ""), value: String(g.value || ""), league: String(g.league || ""), leagueLabel: String(g.leagueLabel || g.league || ""), home: String(g.home || ""), away: String(g.away || ""), eventDate: String(g.eventDate || ""), best: best });
    }));
  }
  function slipSnapshotKey(sel) {
    return JSON.stringify((Array.isArray(sel) ? sel : []).map(function (g) {
      var b = g && g.best || {}, k = b.book || {};
      return [String(g && g.key || ""), String(g && g.home || ""), String(g && g.away || ""), String(g && g.eventDate || ""), String(b.marketKey || ""), String(b.pick || ""), String(b.line == null ? "" : b.line), String(k.eventId || ""), String(k.marketId || ""), String(k.specifier || ""), String(k.outcomeId || ""), String(b.market || ""), String(b.side || ""), String(b.grade || ""), b.win == null ? "" : Number(b.win).toFixed(4), String(b.reach == null ? "" : JSON.stringify(b.reach)), String(b.projection == null ? "" : b.projection)];
    }));
  }

  /* the slip holds as many games as "Parlay legs" says, from the top of the table; the split and random codes keep all of them */
function slipSel() { return (Array.isArray(ctx.tableSel) ? ctx.tableSel : []).slice(0, S.cfg.legs); }
function renderBook() {
    var bar = $("apBookBar"), out = $("apBookOut"), sum = $("apBookSum"); if (!bar) return;
    var sel = slipSel();
    var snapshot = makeSlipSnapshot(sel), key = slipSnapshotKey(snapshot);
    if (ctx.bookKey !== key) { ctx.bookKey = key; if (out) out.innerHTML = ""; var so = $("apSplitOut"); if (so) so.innerHTML = ""; }
    renderMultiTools((ctx.tableSel || []).length);
    var anyPlay = false;
    try { anyPlay = ctx.shown > 0 && scopeGames(dayKeyOf(S.cfg.day)).some(function (g) { return g && g.status === "play" && (g.best || (Array.isArray(g.alts) && g.alts.length)); }); } catch (_e) { anyPlay = false; }
    var layout = "sportybet-single-double-bangbet-v3|" + (sel.length ? "slip" : "none") + "|" + (anyPlay ? "t" : "-");
    if (bar.dataset.h !== layout) {
      bar.dataset.h = layout;
      var toggle = anyPlay ? '<button type="button" class="apTool" id="apAllToggle" title="All predictions and backups" aria-label="All predictions and backups" aria-pressed="false"><span>☰</span><small>C</small></button>' : "";
      bar.innerHTML = (sel.length ? '<button type="button" class="apTool pri" id="apBook">🎫 Book on SportyBet</button>' + toggle + '<button type="button" class="apTool" id="apCopySlip">📋 Copy slip</button>' : toggle);
    }
    var tg = $("apAllToggle");
    if (tg) {
      var onNow = ctx.fullView === true;
      tg.className = "apTool" + (onNow ? " on" : "");
      tg.setAttribute("aria-pressed", onNow ? "true" : "false");
      tg.onclick = function () { ctx.fullView = ctx.fullView !== true; render(); };
    }
    if (!sel.length) { if (sum) sum.textContent = ""; return; }
    /* Owner 2 Jan 2027: header exactly 'Slip · 3 Legs · Odds 5.29' — odds before
       booking, Bangbet leg odds, display only; omitted when missing, never invented. */
    if (ctx.slipOddsKey !== key) {
      ctx.slipOddsKey = key; ctx.slipOdds = null;
      try {
        var quoteLegs = snapshot.map(function (g) { return { game: g, book: g.best && g.best.book }; });
        if (typeof slipQuoteOdds === "function" && quoteLegs.every(function (v) { return v.book && v.book.eventId && v.book.marketId && v.book.outcomeId; })) {
          slipQuoteOdds(quoteLegs).then(function (odds) { if (ctx.slipOddsKey === key && Number(odds) > 1) { ctx.slipOdds = Number(odds); renderBook(); } }).catch(function () {});
        }
      } catch (_e) {}
    }
    var slipOddsNow = Number(ctx.slipOdds) > 1 ? Number(ctx.slipOdds) : null;
    if (sum) sum.textContent = "Slip · " + snapshot.length + " Leg" + (snapshot.length === 1 ? "" : "s") + (slipOddsNow ? " · Odds " + slipOddsNow.toFixed(2) : "");
    var bk = $("apBook");
    if (bk && ctx.bookBusy && !bk.disabled) { bk.disabled = true; bk.textContent = "Checking the legs…"; } /* made anew while a booking runs */
    if (bk) bk.onclick = function () {
      /* Owner 2 Jan 2027 (LOCKED #52): single tap = SportyBet only; double tap same button = Bangbet only. */
      if (ctx.bookTapTimer && ctx.bookTapKey === key) {
        clearTimeout(ctx.bookTapTimer); ctx.bookTapTimer = null; ctx.bookTapKey = "";
        bookSlip(snapshot, bk, $("apBookOut"), key, "bangbet");
        return;
      }
      ctx.bookTapKey = key;
      ctx.bookTapTimer = setTimeout(function () {
        ctx.bookTapTimer = null; ctx.bookTapKey = "";
        bookSlip(snapshot, $("apBook") || bk, $("apBookOut"), key, "sportybet");
      }, 350);
    };
    var cp = $("apCopySlip");
    if (cp) cp.onclick = function () { copyText(parlayText(sel, dayKeyOf(S.cfg.day)), function (ok) { cp.textContent = ok ? "✅ Copied" : "Copy not available"; clearTimeout(cp._back); cp._back = setTimeout(function () { cp.textContent = "📋 Copy slip"; }, 1800); /* only the newest tap turns the words back */ }); };
  }
  function slipStats(sel) { var combined = 1, raw = 1; sel.forEach(function (g) { var c = g.cal || { p: g.best.win, raw: g.best.win }; combined *= c.p; raw *= c.raw; }); return { combined: combined, raw: raw }; }
  function parlayText(sel, dk) {
    var st = slipStats(sel), lines = [];
    lines.push("AUTO PARLAY · " + (S && S.cfg && S.cfg.day === 1 ? "Tomorrow" : "Today") + " · " + sel.length + " leg" + (sel.length === 1 ? "" : "s"));
    sel.forEach(function (g, i) {
      var b = g.best;
      lines.push((i + 1) + ". " + fmtTime(g) + " · " + TableView.shown(g.leagueLabel || g.league) + " · " + TableView.shown(g.home) + " vs " + TableView.shown(g.away));
      lines.push("   " + marketLabel(b, g) + ": " + pickLabel(b) + " · " + (TableView.shown(b.grade) !== "NaN" ? "grade " + TableView.shown(b.grade) + " · " : "grade NaN · ") + (fin(b.win) ? Math.round(Number(b.win) * 100) + "%" : "NaN"));
    });
    lines.push("Conditional all-legs win probability (pushes excluded) ≈ " + fmtPct(st.combined) + " (independence assumed; raw " + fmtPct(st.raw) + ")");
    return lines.join("\n");
  }
