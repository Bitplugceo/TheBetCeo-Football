/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
function legName(g) { return (g && g.home) + " vs " + (g && g.away); }
/* used in a random code: under the number of SportyBet, or under its own while that is not known yet */
function usedAlready(g) { return !!(g && (RND.used[bookIdOf(g)] || RND.used[g.key])); }
function bookIdOf(g) { var k = g && g.best && g.best.book; return String((k && k.eventId) || (g && g.key) || ""); }
function movedHtmlOf(moved) { return moved && moved.length ? '<div class="apMuted" style="padding:6px 0">Booked on the line of now: ' + moved.map(esc).join(" · ") + "</div>" : ""; }
function skipHtmlOf(skipped) { return skipped.length ? '<div class="apMuted" style="padding:6px 0">Not booked (skipped): ' + skipped.map(esc).join(" · ") + "</div>" : ""; }
/* a match that stands twice in the slip is booked once: SportyBet refuses a slip with two legs of one match */
function onceEach(list, skipped) {
  var seen = Object.create(null); return list.filter(function (g) {
    var k = g && g.best && g.best.book, id = String(k && k.eventId || g && g.value || "").trim().replace(/^sr:match:/i, ""); if (!/\d$/.test(id)) return true;
    if (seen[id]) { skipped.push(legName(g) + " (stands twice in the slip)"); return false; } seen[id] = 1; return true;
  });
}
function preflightLegs(snapshot) {
  var candidates = [], skipped = [];
  snapshot.forEach(function (g) {
    var b = g && g.best, k = b && b.book, name = legName(g);
    if (!k || !k.eventId || !k.marketId || k.specifier == null || !k.outcomeId) skipped.push(name + " (" + b.market + ": SportyBet's number of this market is not known)");
    else if (hasStarted(g)) skipped.push(name + " (already started)");
    else candidates.push(g);
  });
  return { candidates: onceEach(candidates, skipped), skipped: skipped };
}
/* each leg against the newest prediction, like basketball: every pick of the table can be booked. A game that has started, or a pick that changed or fell away meanwhile, is told, never booked */
async function validateLegs(candidates, skipped) {
  if (APP.now) await APP.now(candidates.map(function (g) { return g.value; })); /* the Bangbet lines of this moment */
  var why = await APP.fresh(), accepted = []; if (why) { candidates.forEach(function (g) { skipped.push(legName(g) + " (the newest lines could not be read: " + why + ")"); }); return []; }
  candidates.forEach(function (g) {
    var raw = APP.game(g.value), p = raw && raw.t > Date.now() ? APP.tell(raw) : null, m = g.best.marketKey, d = p && p.ok ? p.list.filter(function (x) { return x.market === m; })[0] : null, k = g.best.book, no = "";
    if (!p) no = "already started"; else if (!d || !d.ap || APP.against(raw, d)) no = "no play now"; else if (d.pick !== g.best.own) no = "another pick by now, tap Predict";
    if (no) skipped.push(legName(g) + " (" + no + ")"); else accepted.push({ ok: true, game: g, sure: true, warn: [], others: function () { return []; }, book: { eventId: k.eventId, marketId: k.marketId, specifier: k.specifier, outcomeId: k.outcomeId } });
  }); return accepted;
}
/* the warnings of the games that are on the code, and of no others */
function warnsOf(legs) { return (legs || []).filter(function (v) { return v && v.warn && v.warn.length; }).map(function (v) { return legName(v.game) + ": " + v.warn.join("; "); }); }
function warnHtmlOf(w) { return w && w.length ? '<div class="apMuted" style="padding:6px 0">Booked with a change (check these in the code): ' + w.map(esc).join(" · ") + "</div>" : ""; }
/* LOCKED #48: the booking code is Bangbet's only (max 50 legs; the owner converts it to SportyBet).
   Bangbet names each leg it does not take; that leg is left out and named, the others are booked.
   Odds enter only the Bangbet payload, transiently, as Bangbet itself writes them. */
async function bookSafe(accepted, skipped, say) {
  if (accepted.length > 50) throw new Error("one Bangbet code holds at most 50 games. Use Split into codes");
  try {
    var r = await root.BangBook.make(accepted, { sport: 1, name: function (v) { return legName(v.game); } });
    (r.out || []).forEach(function (t) { skipped.push(t); });
    if (!r.legs.length) throw new Error("Bangbet left out every game; nothing is on a code");
    return { code: r.code, legs: r.legs, moved: r.moved || [], checked: r.checked };
  } catch (e) { (e && e.out || []).forEach(function (t) { skipped.push(t); }); throw e; }
}
