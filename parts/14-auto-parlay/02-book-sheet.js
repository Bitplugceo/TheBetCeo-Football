/* PART of index.html. Inside , piece 10 of 11. */
  function saveBanner(on) {
    var e = $("fbSaveBanner");
    if (!e) { e = document.createElement("div"); e.id = "fbSaveBanner"; e.setAttribute("role", "alert"); e.style.cssText = "background:#7f1d1d;color:#fff;padding:10px 12px;font-size:13px;font-weight:800;line-height:1.4"; e.textContent = "⚠️ Picks could not be saved on this phone. They stay on this screen and are sent to the server, but may be lost if you close the app. Free some space, then make any change to try again."; var sum = $("trackerSummary"); if (sum && sum.parentNode) sum.parentNode.insertBefore(e, sum); else document.body.appendChild(e); }
    e.style.display = on ? "block" : "none";
  }
  function shareBackup() {
    var name = "football-backup-" + dayKey(Date.now()) + ".json", text = JSON.stringify({ engine: "football", v: 1, at: Date.now(), rows: mine.rows, del: mine.del }), fallback = function () { file(name, text, "application/json"); };
    try {
      if (navigator.share && navigator.canShare && window.File) {
        var f = new File([text], name, { type: "application/json" });
        if (navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: "TheBetCeo Football backup" }).then(function () { toast("Backup shared"); note("SUCCESS", "backup", "shared " + name); }, function (e) { if (e && e.name === "AbortError") return; note("WARN", "backup share", String(e && e.message || e)); fallback(); });
          return;
        }
      }
    } catch (e) { if (e && e.name === "AbortError") return; note("WARN", "backup share", String(e && e.message || e)); }
    fallback();
  }
  var toastT = 0; function toast(t) { var e = $("fbToast"); if (!e) { e = document.createElement("div"); e.id = "fbToast"; e.setAttribute("role", "status"); e.style.cssText = "position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 80px);transform:translateX(-50%);background:#111827;color:#fff;padding:10px 16px;border-radius:10px;font-size:13px;z-index:2147483002;max-width:86vw;text-align:center"; document.body.appendChild(e); } e.textContent = t; e.style.display = "block"; clearTimeout(toastT); toastT = setTimeout(function () { e.style.display = "none"; }, 2600); }
  var CLOSE = '<button type="button" class="row-btn" data-sheet="close">Close</button>'; function sheet(html) { $("sheetCard").innerHTML = html; $("sheet").classList.add("open"); $("sheet").setAttribute("aria-hidden", "false"); } function unsheet() { $("sheet").classList.remove("open"); $("sheet").setAttribute("aria-hidden", "true"); }

  /* a SportyBet code: only for picks that may be played. Opened in All Predictions it books exactly
     that view's slip (S.apLegs: day, leagues, min grade as chosen, so its summary is this sheet's);
     opened elsewhere it is all coming games, and says so. */
  function bookSheet(fromAp) {
    var T = (trust() || {}).markets || {}, any = MK.some(function (m) { return (T[m] || {}).state === "open"; });
    var scope = fromAp ? "From Auto Parlay: the day, leagues and min grade you chose there." : "All coming games, not the Auto Parlay filters.";
    if (!any) { S.bookLegs = []; sheet('<p class="manual-settle-title">🎟️ SportyBet code</p><p class="manual-settle-market" id="bookScope">' + scope + '</p><p class="manual-settle-market" id="slipSummary">Slip: 0 legs — shadow, no code until a market has proven itself.</p><p class="manual-settle-market">Switched off until a market has proven itself.<br><br>' + MK.map(function (m) { return MARKET[m] + ": " + ((T[m] || {}).n || 0) + " of 300 settled picks"; }).join("<br>") + "<br><br>It opens by itself when they beat the last fair price on average.</p>" + CLOSE); return; }
    var list = fromAp ? (S.apLegs || []).slice() : slipLegs(games().map(function (g) { return { g: g, p: tell(g) }; }));
    /* only Over/Under booking numbers are proven: other legs stay as themselves, left out and not tickable, never swapped */
    list = list.filter(function (x) { return x.g.t > Date.now() && x.d && x.d.rule && ((T[x.d.market] || {}).state === "open"); }); S.bookLegs = list;
    var ticked = tickFirst(list), nTick = ticked.filter(Boolean).length;
    sheet('<p class="manual-settle-title">🎟️ SportyBet code</p><p class="manual-settle-market" id="bookScope">' + scope + '</p><p class="manual-settle-market" id="slipSummary" aria-live="polite">Slip: ' + nTick + (nTick === 1 ? " leg" : " legs") + (list.length > nTick ? " ticked of " + list.length + " playable" : "") + "</p>" +
      (list.filter(function (x) { return x.d && x.d.market === "ou"; }).length > 50 ? '<p class="manual-settle-market" id="bookCap" aria-live="polite">One code holds at most 50 games. The strongest 50 bookable Over/Under legs by edge are ticked. Untick some before ticking others.</p>' : '<p class="manual-settle-market" id="bookCap" aria-live="polite"></p>') +
      (list.length ? list.map(function (x, i) {
        return '<label class="leg"><input type="checkbox" data-leg="' + i + '"' + (ticked[i] ? " checked" : "") + (x.d.market === "ou" ? "" : " disabled") + '> <span>' + esc(x.g.h + " vs " + x.g.a) + "<br><b>" + MARKET[x.d.market] + " " + nb(x.d.pick) + (x.d.market === "ou" ? "" : " (code not proven yet, left out of the code)") + "</b>" + (x.d.grade ? " · Grade " + esc(x.d.grade) : "") + " · chance " + pct(x.d.chance, 0) + "<br><small>Chosen: " + esc(x.why) + "</small></span></label>";
      }).join("") + '<button type="button" class="row-btn" data-slipcopy="sheet">Copy slip</button><button type="button" class="row-btn" data-sheet="book">Make the code</button>'
        : '<p class="manual-settle-market">' + (fromAp ? "No playable pick in this Auto Parlay view. Slip: 0 legs — shadow, no code." : "No pick may be played now. Slip: 0 legs — shadow, no code.") + "</p>") +
      '<p class="manual-settle-market" id="bookSay" aria-live="polite"></p>' + CLOSE);
  }
  async function book(b) {
    var legs = [].slice.call(document.querySelectorAll("[data-leg]")).filter(function (c) { return c.checked; }).map(function (c) { var x = S.bookLegs[c.getAttribute("data-leg")]; return { x: x, book: { eventId: "sr:match:" + x.g.id, marketId: "18", specifier: "total=2.5", outcomeId: x.d.pick === "Over 2.5" ? "12" : "13" } }; }), say = function (t) { var e = $("bookSay"); if (e) e.textContent = t; }; if (!legs.length) { say("Choose at least one game."); return; } if (legs.length > 50) { say("One code holds at most 50 games. Untick " + (legs.length - 50) + " before making the code."); return; } b.disabled = true; say("Asking SportyBet…");
    try { var r = await window.SlipBook.run(legs, { say: say, name: function (v) { return v.x.g.h + " vs " + v.x.g.a; }, send: async function (part) { if (book.last && Date.now() - book.last < 4200) await new Promise(function (f) { setTimeout(f, 4200 - (Date.now() - book.last)); }); book.last = Date.now(); var a = await fetch(BASE + "/fb/book", { signal: AbortSignal.timeout(60000), method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ selections: part.map(function (v) { return { id: v.x.g.id, m: v.x.d.market, pick: v.x.d.pick }; }) }) }), j = await a.json(); if (j.ok) return { code: j.code }; if (j.error === "not_open") { var bad = part.find(function (v) { return String(v.x.g.id) === String(j.id); }); var e2 = window.SlipBook.no("not possible now" + (bad ? " for " + bad.x.g.h + " vs " + bad.x.g.a : "") + ": " + String(j.reason).replace(/^no_play:/, "no play, ").replace(/_/g, " "), j, a.status); e2.refused = true; throw e2; } throw window.SlipBook.no(j.error || "refused", j, a.status); } }); say(""); $("bookSay").innerHTML = "Code: <b style=\"font-size:20px\">" + esc(r.code) + "</b><br>" + r.legs.length + " of " + legs.length + ' games.<br><button type="button" class="row-btn" data-copy="' + esc(r.code) + '">Copy the code</button>' + (r.out || []).map(function (o) { return "<br>Left out: " + esc(o); }).join(""); }
    catch (e) { say("No code: " + String(e && e.message || e) + "."); note("SportyBet code", String(e && e.message || e)); } finally { b.disabled = false; }
  }

  /* edge from what a stored pick actually carries: x = price, p = chance (there is no stored e) */
  function edgeOf(p) {
    if (!p || typeof p !== "object") return null;
    if (typeof p.e === "number" && isFinite(p.e)) return p.e;
    if (typeof p.x === "number" && isFinite(p.x) && p.x > 1 && typeof p.p === "number" && isFinite(p.p) && p.p > 0 && p.p < 1) return p.x * p.p + (p.voidP || 0) - 1;
    return null;
  }
