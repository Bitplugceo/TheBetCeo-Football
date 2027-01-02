/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
  function fetchT(url, opts, ms) {
    var ctl = typeof AbortController !== "undefined" ? new AbortController() : null, to = ctl ? setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || 15000) : null;
    opts = Object.assign({}, opts || {}); if (ctl) opts.signal = ctl.signal;
    return fetch(url, opts).finally(function () { if (to) clearTimeout(to); });
  }
/* LOCKED #51 (owner, 2 Jan 2027): one SportyBet booking code (max 50), booked directly
   from the Bangbet picks by their SportyBet catalogue numbers. No Bangbet code. */
/* the server checks every leg against its own newest prediction and asks SportyBet for
   the share code; the page sends only which game, market and pick, never odds */
async function postBook(accepted) {
  var got = accepted.map(function (v) { return JSON.stringify(v.book); }), want = accepted.map(function (v) { return JSON.stringify(v.game.best.book); }); if (got.join() !== want.join()) throw new Error("booking payload did not match the validated selections exactly");
  var wait = 4200 - (Date.now() - (postBook.last || 0)); if (wait > 0) await sleep(wait); postBook.last = Date.now(); /* the server takes one slip every four seconds */
  var lastErr = "", refused = false;
  try {
    var res = await fetchT(APP.base + "/fb/book", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ selections: accepted.map(function (v) { return { id: v.game.value, m: v.game.best.marketKey, pick: v.game.best.own }; }) }), cache: "no-store" }, 60000);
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
async function bookSlip(sel, btn, out, expectedKey) {
/* the running booking is remembered here, not in its button: the button is made anew when the list changes */
if (!out) return;
if (ctx.bookBusy) { out.innerHTML = '<div class="apNote">A booking is still running. Wait for its code.</div>'; return; }
if (ctx.multiBusy) { out.innerHTML = '<div class="apNote">A booking is still running. Wait for its code.</div>'; return; }
ctx.bookBusy = true;
try { return await bookSlipNow(sel, btn, out, expectedKey); } finally { ctx.bookBusy = false; var nowBk = $("apBook"); if (nowBk && nowBk !== btn) { nowBk.disabled = false; nowBk.textContent = "🎫 Book on SportyBet"; } }
}
async function bookSlipNow(sel, btn, out, expectedKey) {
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
    var booked = await bookSafe(accepted, skipped, out), code = booked.code; accepted = booked.legs;
    bkAdd(code, "SportyBet code", sortByKickoff(accepted, function (v) { return v.game; }).map(function (v) { return legLineOdds(v.game, oddsOf(booked)); }), batch, skipped, booked.moved, warnsOf(booked.legs || accepted));
    out.innerHTML = '<div class="apMuted" style="padding:4px 0">Booked on SportyBet · ' + accepted.length + " leg" + (accepted.length === 1 ? "" : "s") + (skipped.length ? " · " + skipped.length + " skipped" : "") + " · code is in Booked codes below</div>" + oddsHtmlOf(booked) + movedHtmlOf(booked.moved) + warnHtmlOf(warnsOf(booked.legs || accepted)) + skipHtmlOf(skipped);
  } catch (e) {
    out.innerHTML = '<div class="apNote" style="color:#d92d2a">Could not book on SportyBet: ' + esc(e && e.message ? e.message : e) + "</div>" + skipHtmlOf(skipped);
  } finally { if (btn) { btn.disabled = false; btn.textContent = old; } }
}

