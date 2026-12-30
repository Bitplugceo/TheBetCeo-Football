/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
  function setLeague(v, on) {
    v = String(v == null ? "" : v); if (!v) return;
    if (!Array.isArray(S.cfg.leagues)) S.cfg.leagues = [];
    var i = S.cfg.leagues.indexOf(v);
    if (on && i < 0) S.cfg.leagues.push(v);
    else if (!on && i >= 0) S.cfg.leagues = S.cfg.leagues.filter(function (x) { return x !== v; });
  }
  function openLeagues() {
    var m = $("apLeagueModal"), q = $("apLeagueSearch");
    ctx.leaguesWere = S.cfg.leagues.slice().sort().join("|"); q.value = "";
    m.classList.add("open"); m.setAttribute("aria-hidden", "false");
    drawLeagues("");
  }
  function closeLeagues() {
    var m = $("apLeagueModal");
    m.classList.remove("open"); m.setAttribute("aria-hidden", "true");
    S.cfg.leagues = S.cfg.leagues.filter(function (v, i, a) { return a.indexOf(v) === i; });
    if (ctx.leaguesWere !== S.cfg.leagues.slice().sort().join("|")) S.run.forgot = 0; /* looking at the list without a change does not fill a table that was emptied */ save(); render(); fillSoon();
  }
  /* the letter a league stands under: a letter with an accent goes with its own letter */
  function apLetter(t) { var c = String(t || "").trim().charAt(0).normalize("NFD").charAt(0).toUpperCase(); c = { "Ø": "O", "Ł": "L", "Đ": "D", "Æ": "A", "Þ": "T" }[c] || c; return /^[A-Z]$/.test(c) ? c : "#"; }
  function drawLeagues(q) {
    q = String(q || "").toLowerCase().trim();
    var list = $("apLeagueList"), az = $("apLeagueAZ"); if (!list) return;
    list.innerHTML = ""; if (az) az.innerHTML = "";
    var all = leagueOptions().filter(function (l) { return !q || l.t.toLowerCase().indexOf(q) >= 0 || l.v.toLowerCase().indexOf(q) >= 0; });
    var collator; try { collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" }); } catch (_e) { collator = null; }
    all.sort(function (a, b) { var na = apLetter(a.t) === "#", nb = apLetter(b.t) === "#"; if (na !== nb) return na ? -1 : 1; /* numbers and signs stand together, first */ return collator ? collator.compare(a.t, b.t) : a.t.localeCompare(b.t); });
    var have = {}, last = null;
    all.forEach(function (l) {
      var letter = apLetter(l.t);
      if (letter !== last) { var h = document.createElement("div"); h.className = "aplh"; h.textContent = letter; if (!have[letter]) h.id = "apLL_" + letter; list.appendChild(h); have[letter] = 1; last = letter; }
      var n = l.n, lab = document.createElement("label"), cb = document.createElement("input");
      cb.type = "checkbox"; cb.value = l.v; cb.checked = S.cfg.leagues.indexOf(l.v) >= 0; lab.appendChild(cb);
      lab.appendChild(document.createTextNode(l.t + (n > 0 ? "  ·  " + n + " game" + (n === 1 ? "" : "s") + (l.ready ? "  ·  ⚡ " + l.ready + " ready" : "") : ""))); list.appendChild(lab);
    });
    if (!all.length) list.innerHTML = '<div class="apMuted" style="padding:18px 8px">' + (q ? "No leagues match your search." : "No league has a game that has not started on this day.") + "</div>";
    if (az) ((have["#"] ? "#" : "") + "ABCDEFGHIJKLMNOPQRSTUVWXYZ").split("").forEach(function (L) { var z = document.createElement("b"); z.textContent = L; z.dataset.l = L; if (!have[L]) z.className = "off"; az.appendChild(z); });
    var countEl = $("apLeagueCount"); if (countEl) countEl.textContent = all.length + " shown · " + S.cfg.leagues.length + " selected";
  }
