/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
  function fetchT(url, opts, ms) {
    var ctl = typeof AbortController !== "undefined" ? new AbortController() : null, to = ctl ? setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || 15000) : null;
    opts = Object.assign({}, opts || {}); if (ctl) opts.signal = ctl.signal;
    return fetch(url, opts).finally(function () { if (to) clearTimeout(to); });
  }
/* LOCKED #51/#52 (owner, 2 Jan 2027): single tap books one SportyBet code (max 50)
   directly from the Bangbet picks by their SportyBet catalogue numbers, and only
   SportyBet's own code shows; double-tapping the same button books a Bangbet code
   only instead. No Bangbet backup beside a SportyBet code, no converter. */
/* the server checks every leg against its own newest prediction and asks SportyBet for
   the share code; the page sends only which game, market and pick, never odds */
async function postBook(accepted) {
  var got = accepted.map(function (v) { return JSON.stringify(v.book); }), want = accepted.map(function (v) { return JSON.stringify(v.game.best.book); }); if (got.join() !== want.join()) throw new Error("booking payload did not match the validated selections exactly");
  var wait = 4200 - (Date.now() - (postBook.last || 0)); if (wait > 0) await sleep(wait); postBook.last = Date.now(); /* the server takes one slip every four seconds */
  var lastErr = "", refused = false;
  try {
    var res = await fetchT(APP.base + "/fb/book", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ selections: accepted.map(function (v) { return { id: v.game.value, m: v.game.best.marketKey, pick: v.game.best.own }; }), released: (typeof manualReleasedLeagues === "function" ? manualReleasedLeagues() : []) }), cache: "no-store" }, 60000);
    var js = await res.json().catch(function () { return null; });
    if (res.ok && js && js.ok && js.code) return { code: String(js.code), odds: Array.isArray(js.odds) ? js.odds : [], totalOdds: js.totalOdds > 1 ? js.totalOdds : null, url: typeof js.url === "string" ? js.url : "" };
    if (js && js.error === "not_open") { var bad = accepted.filter(function (v) { return String(v.game.value) === String(js.id); })[0]; refused = true; lastErr = "not possible now" + (bad ? " for " + legName(bad.game) : "") + ": " + String(js.reason || "").replace(/^no_play:/, "no play, ").replace(/_/g, " "); }
    else { refused = root.SlipBook.refused(js, res.status); lastErr = root.SlipBook.why(js, res.status); }
  } catch (e) { lastErr = e && e.message ? e.message : String(e); }
  var err = new Error(lastErr || "booking failed"); err.refused = refused; throw err;
}
function sortByKickoff(items, gameOf) {
  return items.map(function (x, i) { var t = startMs(gameOf(x)); return { x: x, i: i, t: isFinite(t) ? t : 9e15 }; })
    .sort(function (a, b) { return (a.t - b.t) || (a.i - b.i); }).map(function (o) { return o.x; });
}
function splitIsCorrect(chunks, total, n) {
  var count = 0, prev = -1, seen = {};
  for (var c = 0; c < chunks.length; c++) {
    if (!chunks[c].length || chunks[c].length > n || (c < chunks.length - 1 && chunks[c].length !== n)) return false;
    for (var j = 0; j < chunks[c].length; j++) {
      var g = chunks[c][j].game, t = startMs(g), id = bookIdOf(g) + "|" + (g.best && g.best.book ? g.best.book.marketId + "|" + g.best.book.specifier + "|" + g.best.book.outcomeId : "");
      t = isFinite(t) ? t : 9e15;
      if (t < prev || seen[id]) return false;
      seen[id] = 1; prev = t; count++;
    }
  }
  return count === total;
}
function legLine(g) { return fmtTime(g) + " · " + legName(g) + " — " + marketLabel(g.best, g) + " " + pickLabel(g.best); }
function bindCopyBox(el) {
  if (!el || el._bbCopyBound) return; el._bbCopyBound = true;
  el.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-copy]") : null; if (!b) return;
    var code = b.getAttribute("data-copy"), label = "📋 Copy code";
    copyText(code, function (ok) { b.textContent = ok ? "✅ Copied" : "Copy not available"; clearTimeout(b._back); b._back = setTimeout(function () { b.textContent = label; }, 1800); });
  });
}
async function bookSlip(sel, btn, out, expectedKey, mode) {
/* the running booking is remembered here, not in its button: the button is made anew when the list changes */
if (!out) return;
if (ctx.bookBusy) { out.innerHTML = '<div class="apNote">A booking is still running. Wait for its code.</div>'; return; }
if (ctx.multiBusy) { out.innerHTML = '<div class="apNote">A booking is still running. Wait for its code.</div>'; return; }
ctx.bookBusy = true;
try { return await bookSlipNow(sel, btn, out, expectedKey, mode); } finally { ctx.bookBusy = false; var nowBk = $("apBook"); if (nowBk && nowBk !== btn) { nowBk.disabled = false; nowBk.textContent = "🎫 Book on SportyBet"; } }
}
async function bookSlipNow(sel, btn, out, expectedKey, mode) {
  var bangbetOnly = mode === "bangbet"; /* single tap SportyBet only, double tap Bangbet only (owner 2 Jan 2027) */
  if (!out) return;
  var snapshot = Object.freeze((Array.isArray(sel) ? sel : []).slice());
  var snapshotKey = expectedKey || slipSnapshotKey(snapshot);
  if (slipSnapshotKey(makeSlipSnapshot(slipSel())) !== snapshotKey) {
    out.innerHTML = '<div class="apNote">The displayed slip changed before validation. Review it and tap Book again; nothing was submitted.</div>'; return;
  }
  bindCopyBox(out);
  var old = btn ? btn.textContent : ""; if (btn) { btn.disabled = true; btn.textContent = "Validating live lines…"; }
  var pf = preflightLegs(snapshot), skipped = pf.skipped;
  if (!pf.candidates.length) {
    out.innerHTML = '<div class="apNote">Nothing to book: none of the ' + snapshot.length + ' displayed games has a complete, not-started selection.</div>' + skipHtmlOf(skipped);
    if (btn) { btn.disabled = false; btn.textContent = old; }
    return;
  }
  var bang = null, batch = "";
  out.innerHTML = '<div class="apMuted">Checking each leg against the newest lines…</div>';
  try {
    var accepted = await validateLegs(pf.candidates, skipped);
    if (slipSnapshotKey(makeSlipSnapshot(slipSel())) !== snapshotKey) {
      out.innerHTML = '<div class="apNote">The displayed slip changed while validation was running. Review it and tap Book again; nothing was submitted.</div>';
      return;
    }
    if (!accepted.length) {
      out.innerHTML = '<div class="apNote">Nothing booked: no displayed game passed the live check.</div>' + skipHtmlOf(skipped);
      return;
    }
    btn && (btn.textContent = "Booking " + accepted.length + " valid leg" + (accepted.length === 1 ? "" : "s") + "…");
    batch = "b" + Date.now() + "_" + (++bkBatchSeq);
    if (bangbetOnly) {
      var bang = await bangCode(accepted, "Bangbet code", batch);
      out.innerHTML = '<div class="apMuted" style="padding:4px 0">Booked on Bangbet · code is in Booked codes below</div>' + bangHtml(bang) + skipHtmlOf(skipped);
      return;
    }
    var booked = await bookSafe(accepted, skipped, out), code = booked.code; accepted = booked.legs;
    bkAdd(code, "SportyBet code", sortByKickoff(accepted, function (v) { return v.game; }).map(function (v) { return legLineOdds(v.game, oddsOf(booked)); }), batch, skipped, booked.moved, warnsOf(booked.legs || accepted));
    out.innerHTML = '<div class="apMuted" style="padding:4px 0">Booked on SportyBet · ' + accepted.length + " leg" + (accepted.length === 1 ? "" : "s") + (skipped.length ? " · " + skipped.length + " skipped" : "") + " · code is in Booked codes below</div>" + oddsHtmlOf(booked) + movedHtmlOf(booked.moved) + warnHtmlOf(warnsOf(booked.legs || accepted)) + skipHtmlOf(skipped);
  } catch (e) {
    out.innerHTML = '<div class="apNote" style="color:#d92d2a">Could not book on ' + (bangbetOnly ? "Bangbet" : "SportyBet") + ": " + esc(e && e.message ? e.message : e) + "</div>" + skipHtmlOf(skipped);
  } finally { if (btn) { btn.disabled = false; btn.textContent = old; } }
}


/* Owner 2 Jan 2027 (LOCKED #52): a Bangbet code is made only when Diana double-taps
   Book on SportyBet; a single tap shows SportyBet's own code alone. Football is
   sr:sport:1 (worker/books-sport.js SPORT = 1). Exact main line only (LOCKED #49,
   shared/slip-bangbet.js). Returns the words for the text above the code. */
async function bangCode(legs, label, batch) {
  try {
    var r = await root.BangBook.make(legs, { sport: 1, name: function (v) { return legName(v.game); } });
    bkAdd(r.code, label, sortByKickoff(r.legs, function (v) { return v.game; }).map(function (v) { return legLine(v.game); }), batch, r.out, r.moved, warnsOf(r.legs));
    return "Bangbet code holds " + r.legs.length + " of " + legs.length + " games · code is in Booked codes below"; /* code shown once only, in Booked codes */
  } catch (e) { return "No Bangbet code: " + String(e && e.message || e) + (e && e.out && e.out.length ? " · " + e.out.slice(0, 5).join(" · ") : ""); }
}
function bangHtml(t) { return t ? '<div class="apMuted" data-bang="1" style="padding:2px 0">' + esc(t) + "</div>" : ""; }

/* Header odds before booking (owner 2 Jan 2027), football sr:sport:1: product of the
   legs' Bangbet odds of now, read six games at a time. Display only, never a decision;
   null when any leg has no odds, so no odds are ever invented. Nothing is booked. */
async function slipQuoteOdds(list) {
  if (!list || !list.length || list.length > 50 || !root.BangBook) return null;
  var idOf = function (v) { return (/(\d{1,12})$/.exec(String(v == null ? "" : v)) || [])[1] || ""; };
  var ids = list.map(function (v) { return idOf(v.book && v.book.eventId); });
  if (ids.some(function (v) { return !v; })) return null;
  var uniq = ids.filter(function (v, i) { return ids.indexOf(v) === i; }), read = {}, next = 0;
  await Promise.all(Array.from({ length: Math.min(6, uniq.length) }, async function () {
    while (next < uniq.length) {
      var n = uniq[next++];
      try {
        var r = await root.fetch("https://bet-api.bangbet.com/api/bet/match/odds", { method: "POST", credentials: "omit", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ sportId: "sr:sport:1", matchId: "sr:match:" + n, producer: 3 }) });
        var js = await r.json().catch(function () { return null; }), d = js && js.data;
        read[n] = d && idOf(d.betradarId || d.id) === n ? root.BangBook.lines(js) : null;
      } catch (_e) { read[n] = null; }
    }
  }));
  var total = 1;
  for (var i = 0; i < list.length; i++) {
    var rows = read[ids[i]], hit = rows && root.BangBook.find(rows, list[i].book);
    if (!hit || hit.why || !(Number(hit.odds) > 1)) return null;
    total *= Number(hit.odds);
  }
  return total > 1 ? total : null;
}
