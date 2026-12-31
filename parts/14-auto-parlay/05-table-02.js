/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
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
