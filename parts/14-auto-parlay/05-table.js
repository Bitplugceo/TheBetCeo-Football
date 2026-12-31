/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
  function dirOfCand(c) {
    var m = /^(OVER|UNDER)\b/i.exec(String(c && c.pick || "").trim());
    return m ? m[1].toUpperCase() : "";
  }
  function candKey(c) {
    var b = c && c.book || {};
    return String(c && c.marketKey || "") + "|" + String(c && c.pick || "") + "|" + String(c && c.line) + "|" +
      [b.eventId, b.marketId, b.specifier, b.outcomeId].map(function (x) { return String(x == null ? "" : x).trim(); }).join("|");
  }


  function pickLabel(b) { return String(b && b.pick || "").trim(); }
  function marketLabel(b) { return String(b && b.market || ""); }
  function fmtPct(x) { return (x * 100 < 10 ? (x * 100).toFixed(1) : String(Math.round(x * 100))) + "%"; }

  function lineOf(b) { return b && b.line != null && b.line !== "" ? String(b.line) : "NaN"; }
  function renderAllGames(dk, c) {
    var wrap = $("apAllWrap"); if (!wrap) return;
    var all = scopeGames(dk).slice();
    if (!all.length) { ctx.tableSel = []; wrap.innerHTML = '<div class="apEmpty">' + (!S.cfg.leagues.length ? "Choose a league. Its ready games stand here at once." : S.run.forgot ? "All predictions are forgotten. Tap Predict to analyse the games again." : ctx.filling || ctx.running ? "Looking for ready games…" : "No ready games for " + (S.cfg.day ? "tomorrow" : "today") + " in the chosen leagues. Tap Predict to check them.") + '</div>'; return; }

    function candidates(g) {
      var src = [];
      function addCandidate(v) {
        if (!v) return;
        var c = v.c && typeof v.c === "object" ? Object.assign({}, v.c) :
          (v.pick && typeof v === "object" ? Object.assign({}, v) : null);
        if (!c) return;
        if (!fin(c.win) && fin(v.p)) c.win = Number(v.p);
        var legacyGrade = String(c.grade || c.confidenceDisplay || c.confidence || c.confidenceGrade || "").trim();
        var normalizedLegacyGrade = String(legacyGrade).trim().toUpperCase();
        if (/^(?:A|B|C|D)[+-]?$/i.test(legacyGrade)) {
          c.grade = normalizedLegacyGrade; c.confidence = normalizedLegacyGrade;
          c.confidenceDisplay = normalizedLegacyGrade; c.confidenceGrade = normalizedLegacyGrade;
        }
        var pick = String(c.pick || "").trim();
        if (!pick || /^NO PLAY$/i.test(pick) || /^LEAN\b/i.test(pick) || !fin(c.win)) return;
        src.push(c);
      }
      if (Array.isArray(g.alts)) g.alts.forEach(addCandidate);
      addCandidate(g.best);
      var seen = {};
      src = src.filter(function (x) {
        if (gradeRank(x.grade) < gradeRank(S.cfg.minGrade || "C")) return false;
        var k = String(x.marketKey || "") + "|" + String(x.pick || "") + "|" + String(x.line == null ? "" : x.line);
        if (seen[k]) return false; seen[k] = 1; return true;
      });
      return src.sort(function (a, b) {
        return (Number(!!b.lock) - Number(!!a.lock))
          || (Number(b.win) - Number(a.win))
          || (gradeRank(b.grade) - gradeRank(a.grade));
      });
    }

    function apHasBook(x) { var k = x && x.book; return !!(k && k.eventId && k.marketId && k.outcomeId); }
    var groups = all.map(function (g) {
      var picks = g && g.status === "play" ? candidates(g) : [];
      var main = picks.filter(function (x) { return !!x.lock; })[0] || picks.filter(apHasBook)[0] || picks[0] || null;
      return { g: g, picks: picks, main: main, backups: main ? picks.filter(function (x) { return x !== main; }) : [] };
    }).filter(function (gr) { return !!gr.main; });

    groups.sort(function (a, b) {
      var al = !!(a.main && a.main.lock), bl = !!(b.main && b.main.lock);
      if (al !== bl && !(ctx.sortTime === true || S.cfg.rankBy === "TIME")) return al ? -1 : 1; /* Kickoff: by the start alone. Strongest: the LOCK games first, then by the chance */
      var ap = a.main && fin(a.main.win) ? Number(a.main.win) : -1;
      var bp = b.main && fin(b.main.win) ? Number(b.main.win) : -1;
      if (ctx.sortTime === true || S.cfg.rankBy === "TIME") return (startMs(a.g) || 9e15) - (startMs(b.g) || 9e15) || (bp - ap);
      return (bp - ap) || ((startMs(a.g) || 9e15) - (startMs(b.g) || 9e15));
    });

    /* LOCKED NOTE #39: chosen by the owner, see LOCKED-NOTES.md. */
    groups = SlipMix.table(groups, S.cfg.legs, ctx.sortTime === true || S.cfg.rankBy === "TIME"); var evOut = groups.filter(function (gr) { return gr.off; }).length;
    ctx.tableSel = groups.filter(function (gr) { return !gr.off; }).map(function (gr) {
      var lockPick = gr.main; /* the pick that carries the lock in the table goes into the parlay */
      var cal = { p: fin(lockPick.win) ? Number(lockPick.win) : 0, raw: fin(lockPick.win) ? Number(lockPick.win) : 0,
        lg: String(gr.g.league || ""),
        dir: dirOfCand(lockPick), ck: candKey(lockPick) };
      return Object.assign({}, gr.g, { best: lockPick, cal: cal });
    });

    function liveStatusRows() {
      if (ctx.fullView === true) return [];
      return all.filter(function (g) {
        return g && ["pending", "error", "nodata", "noline", "gone"].indexOf(g.status) >= 0 && (ctx.running || g.status !== "pending"); /* what failed stays in the table with its reason when the run is over */
      }).map(function (g) {
        var st = g.status === "pending" ? "PENDING" : g.status === "error" ? "ERROR" : g.status === "noline" ? "NO LINES — SKIPPED" : g.status === "gone" ? "DROPPED" : "NO DATA";
        return '<tr class="apStatusRow"><td>' + esc(fmtTime(g)) + '</td><td>' + esc(TableView.shown(g.leagueLabel || g.league)) + '</td><td>'
          + esc((g.home || '?') + ' vs ' + (g.away || '?')) + '</td><td colspan="4" style="opacity:.65">' + st
          + (g.err ? ' · ' + esc(g.err) : '') + '</td><td>NaN</td></tr>';
      });
    }
    ctx.shown = groups.length; var hid = all.filter(function (g) { return g.hid; }).length;
    var liveRows = liveStatusRows();
    if (!groups.length && !liveRows.length) {
      ctx.tableSel = [];
      wrap.innerHTML = '<div class="apEmpty">No picks available.' + (hid ? " " + hid + " game" + (hid === 1 ? "" : "s") + " left out" + (engineRule.hard() ? " in Hard" : "") + ": the meetings or the last five games are against the pick, or the league is paused." : "") + '</div>';
      return;
    }

    /* the lock of the game; when a setting hides that pick, the pick that is shown first carries it */
    function isLocked(b, g) { var gr = groups.filter(function (x) { return x.g === g; })[0]; if (!gr) return false; var real = gr.picks.filter(function (x) { return x.lock; })[0]; return real ? b === real : b === gr.main && [].concat(g.alts || [], g.best || []).some(function (x) { return x && !!(x.lock || x.c && x.c.lock); }); } /* a game without a lock shows none */
    function row(it, g, isBackup, rank, pickCount) {
      var b = it;
      var match = APP.link(g);
      if (!isBackup && ctx.fullView !== true && Number(pickCount) > 1) {
        match += '<span class="apMk">' + Number(pickCount) + ' markets qualified</span>';
      }
      var first = isBackup
        ? '<td>↳ Backup<br>' + esc(fmtTime(g)) + '</td><td>' + esc(TableView.shown(g.leagueLabel || g.league)) + '</td><td>' + APP.link(g) + '</td>'
        : '<td>' + (rank ? '<b>#' + Number(rank) + '</b><br>' : '') + esc(fmtTime(g)) + '</td><td>' + esc(TableView.shown(g.leagueLabel || g.league)) + '</td><td>' + match + '</td>';
      return '<tr' + (isBackup ? ' class="apSub"' : (b.lock ? ' class="apTop apMain"' : ' class="apMain"')) + '>'
        + first
        + '<td>' + esc(marketLabel(b, g)) + '</td>'
        + '<td>' + esc(lineOf(b)) + '</td>'
        + '<td>' + esc(pickLabel(b)) + (isLocked(b, g) ? ' <span class="lock">🔒</span>' : "") + (b.lineNote ? '<div class="line-note" style="font-size:9px;font-weight:600;opacity:.75;white-space:normal">' + esc(b.lineNote) + '</div>' : '') + '</td>'
        + '<td>' + esc(TableView.shown(b.grade)) + DataQuality.html(b) + '</td>'
        + '<td class="apWin">' + (fin(b.win) ? Math.round(Number(b.win) * 100) + '%' : 'NaN') + '</td></tr>';
    }

    /* a long day is drawn sixty games at a time, so the phone stays quick; all of them stay in the slip and its codes */
    if (ctx.showAllDk !== dk) ctx.showAllRows = false; ctx.showAllDk = dk; var some = ctx.fullView !== true && ctx.showAllRows !== true && groups.length > 60 ? groups.slice(0, 60) : groups;
    var rows = [], capNote = some.length < groups.length ? '<div class="apMuted" style="padding:0 12px 8px;font-size:12px;line-height:1.35">Showing first ' + some.length + " of " + groups.length + ' games &middot; <a href="#" id="apShowAll" style="color:inherit;text-decoration:underline">Show all ' + groups.length + "</a></div>" : "";
    some.forEach(function (gr, i) {
      rows.push(row(gr.main, gr.g, false, i + 1, new Set(gr.picks.map(function(p) { return String(p && p.marketKey || ""); })).size));
      if (ctx.fullView === true) {
        gr.backups.forEach(function (b) { rows.push(row(b, gr.g, true, 0, 0)); });
      }
    });
    if (ctx.fullView !== true && liveRows.length) rows.push.apply(rows, liveRows);
    var countHead = (ctx.fullView !== true && groups.length) ? '<div class="apSectionTitle">Qualifying plays · ' + groups.length + " · Selected legs · " + slipSel().length + " (" + (ctx.sortTime === true || S.cfg.rankBy === "TIME" ? "TIME" : "WIN") + SlipMix.said(evOut) + ")" + slipSel().filter(function (g) { return g.best && g.best.trial === true; }).map(function (g) { return " · one leg from a market on probation: " + esc(g.best.market); }).join("") + "</div>" : '';
    wrap.innerHTML = countHead + capNote + '<div class="apTblWrap"><table id="apAllTbl"' + (ctx.fullView === true ? ' class="apFull"' : '') + '><thead><tr>'
      + '<th>Time</th><th>League</th><th>Match</th><th>Market</th><th>Line</th><th>Pick</th><th>Grade</th><th>Win%</th>'
      + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
    var more = $("apShowAll"); if (more) more.addEventListener("click", function (e) { e.preventDefault(); ctx.showAllRows = true; render(); });
  }
