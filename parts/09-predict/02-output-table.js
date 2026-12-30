/* PART of index.html. */
  /* what the engine says of a game: the five-market pick itself, with price and edge. */
  var isPick = function (d) { return !!(d.play || d.rule || d.ap); };
  /* the line of a pick, for the Line column: the number at the end of its text. A market without a line has none */
  function lineIn(m, pick) { var n = /^(ou|ah|tt)$/.test(m) ? /([+-]?\d+(?:\.\d+)?)$/.exec(String(pick)) : null; return n ? n[1].replace("+", "") : "NaN"; }
  /* the column Projection: goals for a total, the side for a handicap, the chance for a market without a number */
  function projected(d, p) {
    var pick = String(d.pick), G = p.goals; if (d.market === "ou") return TV.num(G[0] + G[1]); if (d.market === "tt") return TV.num(/^Home\b/.test(pick) ? G[0] : G[1]);
    return d.market === "ah" ? TV.side(/^Home\b/.test(pick), !d.shown) : pct(d.chance, 0);
  }
  var NEED = 100 * (F.RULE.value - 1), cap = function (t) { t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); };
  function edgeText(d) { return d.edge == null ? "NaN" : TV.edge(100 * d.edge, NEED); }
  function whyText(g, d, p) {
    var c = checkOf(g, d), why = d.no || (d.why && d.why[0] !== "shadow" && d.why[0] !== "league" ? d.why[1] : ""), goals = d.market === "ou" || d.market === "tt";
    return TV.why({ grade: d.shown ? d.grade : "", noPlay: d.shown ? "" : cap(why || "there is no price for it"), chance: d.chance, h2h: c.h2h, form: c.form, games: "games", projection: goals ? projected(d, p) : "", line: goals || d.market === "ah" ? lineIn(d.market, d.pick) : "", edge: edgeText(d), unit: "%",
      required: "edge " + TV.edge(NEED) + "% to " + TV.edge(100 * (F.RULE.top - 1)) + "%", more: [d.shown && why ? cap(why) : "", "Price " + (d.price ? d.price.toFixed(2) + " at " + d.book + ", read " + Math.max(0, Math.round((Date.now() - d.quoteAt) / MIN)) + " min ago" : "NaN") + " · fair price " + (d.fair ? d.fair.toFixed(2) : "NaN"),
        "Home win " + pct(p.w[0], 0) + ", draw " + pct(p.w[1], 0) + ", away win " + pct(p.w[2], 0), d.voidP ? "A draw gives the stake back (" + pct(d.voidP, 0) + "); the edge counts that" : "", "Expected goals " + p.goals[0].toFixed(1) + " - " + p.goals[1].toFixed(1)] });
  }
  /* the same table as in the other five engines: Pick, Projection, Edge, Model Grade, Prediction; the reason stands behind a tap on the prediction */
  function drawOut() {
    var t = $("results"), p = S.ran && S.ran.p, g = S.ran && S.ran.g; t.innerHTML = ""; if (!p) { t.style.display = "none"; return; } t.innerHTML = "<tr><th>Pick</th><th>Projection</th><th>Edge</th><th>Model Grade</th><th>Prediction</th></tr>"; t.style.display = "table";
    var line = function (text, color) { var c = t.insertRow().insertCell(); c.colSpan = 5; c.className = "bb-odd-line"; c.textContent = text; c.style.cssText = "text-align:left;white-space:normal;padding:6px 9px;color:" + color + ";font-size:11px;"; }; if (!p.ok) { line("⚠ No prediction: " + p.why[1] + ".", "#d98a00"); return; }
    var lock = picksOf(g, p)[0];
    p.list.forEach(function (one) {
      var no = isPick(one) ? against(g, one) : "", d = Object.assign({}, one, { no: no, shown: isPick(one) && !!one.grade && !no }), r = t.insertRow(), td = function (x, c) { var e = r.insertCell(); e.textContent = x; if (c) e.className = c; return e; };
      td(marketName(d.market, d.pick, "Team A", "Team B")); td(projected(d, p)); td(edgeText(d)); td(d.shown ? d.grade : "NaN", d.shown ? "conf-" + d.grade.toLowerCase() : "conf-none");
      var pick = String(d.pick), e = td("", !d.shown ? "pred-noplay" : d.market === "ah" || /^DNB/.test(pick) ? (/Home/.test(pick) ? "pred-home" : "pred-away") : /Under|^No$/.test(pick) ? "pred-under" : "pred-over"); e.setAttribute("data-mk", d.market); e.style.cssText = "white-space:nowrap;font-size:11px" + (d.shown ? "" : ";opacity:0.85");
      var box = document.createElement("div"), s = document.createElement("span"), w = document.createElement("details"), facts = whyText(g, d, p); box.style.display = "inline-block"; s.style.cursor = "pointer";
      s.textContent = d.shown ? pickName(d.market, d.pick, g.h, g.a) : "NO PLAY ⓘ"; if (d.shown && one === lock) s.insertAdjacentHTML("beforeend", ' <span class="lock">🔒</span>'); if (!d.shown) e.title = facts[0].replace(/^Grade: NO PLAY — /, "");
      w.className = "why-pick-details"; w.innerHTML = "<summary>ℹ️ " + (d.shown ? "Why this pick" : "Why NO PLAY") + '</summary><div class="why-pick-body"><ul class="why-pick-list">' + facts.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>"; TV.toggle(s, w); box.appendChild(s); box.appendChild(w); e.appendChild(box);
    });
    p.warn.forEach(function (w) { line("⚠ " + w, "#d98a00"); }); if (S.ran.kept) line(S.ran.kept, "var(--muted)");
  }
  document.addEventListener("engine-mode", function () { if (S.ran) drawOut(); }); /* Hard and Normal count on Home too */
