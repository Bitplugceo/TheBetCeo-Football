/* PART of index.html. */
  /* the fields of the match, filled by the engine. Only the names can be typed: the first letters find the match */
  function put1(id, v) { $(id).value = v || ""; }
  /* Market Lines, as in the other engines: the line the prediction is made on, and only when a bookmaker shows a price for it now */
  function lines(g) {
    var p = g && tell(g), M = p && p.ok && p.markets, has = function (m, side) { return !!M && M[m].options.some(function (o) { return o.price > 1 && (!side || o.pick.indexOf(side) === 0); }); }, ah = !has("ah") ? "" : M.ah.price > 1 ? M.ah.pick : M.ah.options.filter(function (o) { return o.price > 1; })[0].pick;
    var v = { ftMarket: has("ou") ? "2.5" : "", hcpMarket: !ah ? "" : /^(Home -|Away \+)/.test(ah) ? "-0.5" : "0.5", teamAMarket: has("tt", "Home") ? "1.5" : "", teamBMarket: has("tt", "Away") ? "1.5" : "" }, n = 0; Object.keys(v).forEach(function (k) { put1(k, v[k]); if (v[k]) n++; });
    $("mAutoTag").style.display = n ? "inline" : "none"; $("marketAutoStatus").textContent = !g ? "" : n ? "Lines: " + linesFrom(g) : "Market lines: NaN — no bookmaker shows a price for this match yet.";
  }
  function fill() {
    var g = S.id && gameOf(S.id), fo = (g && g.fo) || [[], []], ve = (g && g.ve) || [[], []], me = (g && g.me) || [], col = function (l, i) { return l.map(function (x) { return x[i]; }).join(","); };
    if (g || !S.id && S.filled) { $("teamAName").value = g ? g.h : ""; $("teamBName").value = g ? g.a : ""; } S.filled = !!g;
    [["aFTScored", fo[0], 2], ["aFTAllowed", fo[0], 3], ["aFTScoredHome", ve[0], 2], ["aFTAllowedHome", ve[0], 3], ["bFTScored", fo[1], 2], ["bFTAllowed", fo[1], 3], ["bFTScoredAway", ve[1], 2], ["bFTAllowedAway", ve[1], 3], ["aFTH2H", me, 2], ["bFTH2H", me, 3]].forEach(function (x) { put1(x[0], col(x[1], x[2])); var n = x[1].length, e = document.querySelector('[data-count-for="' + x[0] + '"]'); e.innerHTML = !g ? (/H2H/.test(x[0]) ? "NaN" : /Home|Away/.test(x[0]) ? "(Last 5)" : "(Last 10)") : /H2H/.test(x[0]) ? n + " USED" : /Home|Away/.test(x[0]) ? n + "/5" : n >= 10 ? "10/10 VERIFIED" : '<span class="l10-count-short">' + n + "</span>/10 INCOMPLETE"; });
    lines(g);
    [["aAutoTag", fo[0].length], ["bAutoTag", fo[1].length], ["h2hAutoTag", me.length]].forEach(function (x) { $(x[0]).style.display = x[1] ? "inline" : "none"; }); if (!g) { status(""); return; }
    /* LOCKED NOTE #12: no Games used list in football. AP/output parity. */
    status("✅ Auto-filled: " + fo[0].length + " and " + fo[1].length + " past games, " + me.length + (me.length === 1 ? " meeting." : " meetings.") + (!fo[0].length || !fo[1].length ? " No past games are known for " + [!fo[0].length ? g.h : "", !fo[1].length ? g.a : ""].filter(Boolean).join(" and ") + " yet, so the boxes stand at NaN." : g.few ? " Little is known about these teams." : ""), "ok");
  }
  function say(t) { status(t, "err"); toast(t); }
