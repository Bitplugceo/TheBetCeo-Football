/* PART of index.html. */
  /* the owner's picks */
  function cleanStored(raw) {
    var VALIDPICKS = { ou: ["Over 2.5", "Under 2.5"], btts: ["Yes", "No"], dc: ["1X", "X2", "12"], ah: ["Home -0.5", "Away -0.5", "Home +0.5", "Away +0.5"], tt: ["Home Over 1.5", "Home Under 1.5", "Away Over 1.5", "Away Under 1.5"] };
    var out = { rows: {}, del: {}, out: {} }, plain = function (v) { return !!v && typeof v === "object" && !Array.isArray(v); };
    if (!plain(raw)) return out;
    if (plain(raw.rows)) Object.keys(raw.rows).forEach(function (k) { var x = raw.rows[k]; if (plain(x) && ["ou","btts","dc","ah","tt"].indexOf(x.m) >= 0 && x.id != null && String(x.id) !== "" && k === String(x.id) + "|" + x.m && isFinite(Number(x.t)) && VALIDPICKS[x.m].indexOf(x.pick) >= 0 && typeof x.h === "string" && typeof x.a === "string") { /* LOCKED #48: saved picks are corrected on load, price fields removed, settlement (hand/score) preserved, and queued so the server copy is corrected too */ var y = (typeof F !== "undefined" && F.regradeSaved) ? F.regradeSaved(x, { market: x.m }) : x; out.rows[k] = y; if (y.correctedAt && !x.correctedAt) out.out[k] = (plain(raw.out) && typeof raw.out[k] === "number" && isFinite(raw.out[k])) ? raw.out[k] : Date.now(); } });
    if (plain(raw.del)) Object.keys(raw.del).forEach(function (k) { var x = raw.del[k]; if (plain(x) && x.sig === k && isFinite(Number(x.t))) out.del[k] = x; });
    if (plain(raw.out)) Object.keys(raw.out).forEach(function (k) { if (typeof raw.out[k] === "number" && isFinite(raw.out[k]) && (out.rows[k] || out.del[k])) out.out[k] = raw.out[k]; });
    if (typeof raw.at === "number" && isFinite(raw.at)) out.at = raw.at;
    return out;
  }
  var mine = { rows: {}, del: {}, out: {} }; try { mine = cleanStored(JSON.parse(localStorage.getItem(PICKS) || "{}")); } catch (_e) { /* an unreadable copy: the server has them */ }
  var saveBad = false, saveFailCount = 0;
  function save() {
    var old = Date.now() - 60 * DAY; ["rows", "del"].forEach(function (k) { Object.keys(mine[k] || {}).forEach(function (s) { if (!mine[k][s] || !(mine[k][s].t > old)) delete mine[k][s]; }); });
    try { localStorage.setItem(PICKS, JSON.stringify(mine)); if (saveBad) { saveBad = false; saveBanner(false); note("SUCCESS", "saving the picks", "saved on this phone again"); } return true; }
    catch (e) { saveFailCount++; if (!saveBad) { saveBad = true; fault("saving the picks", e); toast("⚠️ Picks could not be saved on this phone. See the warning in Tracked Picks."); } saveBanner(true); return false; }
  }
  async function sync() {
    if (busy.sync) return busy.sync; return (busy.sync = (async function () {
      try {
        var out = Object.keys(mine.out), add = out.filter(function (s) { return mine.rows[s]; }).map(function (s) { return mine.rows[s]; }), del = out.filter(function (s) { return mine.del[s]; }).map(function (s) { return mine.del[s]; }), was = Object.assign({}, mine.out);
        if (add.length || del.length) { var r = await fetch(BASE + "/fb/picks", { signal: AbortSignal.timeout(15000), method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ picks: add.slice(0, 200), deleted: del.slice(0, 200) }) }), a = await r.json(); if (!r.ok || !a.ok) throw new Error(a.error || "the server answered " + r.status); add.slice(0, 200).concat(del.slice(0, 200)).forEach(function (x) { if (mine.out[x.sig] === was[x.sig]) delete mine.out[x.sig]; }); }
        var g = await fetch(BASE + "/fb/picks", { signal: AbortSignal.timeout(15000), cache: "no-store" }), b = await g.json(); if (!g.ok || !b.ok) throw new Error(b.error || "the server answered " + g.status);
        if (!Array.isArray(b.rows) || !Array.isArray(b.deleted)) throw new Error("the server sent picks in a shape that cannot be read"); b.deleted.forEach(function (d) { if (!d || !d.sig || mine.out[d.sig]) return; var o = mine.rows[d.sig]; if (o && !((o.back || 0) > d.del)) delete mine.rows[d.sig]; mine.del[d.sig] = { sig: d.sig, t: d.t, at: d.del }; }); b.rows.forEach(function (x) { if (!x || MK.indexOf(x.m) < 0 || x.sig !== String(x.id) + "|" + x.m || VALIDPICKS[x.m].indexOf(x.pick) < 0 || mine.out[x.sig]) return; delete mine.del[x.sig]; mine.rows[x.sig] = F.regradeSaved ? F.regradeSaved(x, { market: x.m }) : x; }); mine.at = Date.now(); return save();
      } catch (e) { note("WARN", "picks and server", String(e && e.message || e)); return false; }
    })().then(function (fine) { busy.sync = null; return fine && Object.keys(mine.out).length ? sync() : fine; }));
  } /* what was saved while a call was on its way goes with the next one, at once */
  function put(row) { row.sig = row.id + "|" + row.m; mine.rows[row.sig] = row; delete mine.del[row.sig]; mine.out[row.sig] = Date.now(); var saved = save(); sync(); return saved; }
  function gone(sig) { var x = mine.rows[sig]; if (!x) return false; delete mine.rows[sig]; mine.del[sig] = { sig: sig, t: x.t, at: Date.now() }; mine.out[sig] = Date.now(); var saved = save(); sync(); return saved; }
  /* a pick in one shape, wherever it comes from. The result is worked out from the score after ninety minutes */
  function look(x, src) { var res = ((js("results") || {}).games || {})[x.id], r = res ? (res[0] === "void" ? "void" : [res[0], res[1]]) : x.r || null, st = x.hand ? x.hand.st : F.settle(x.m, x.pick, r) || (x.st && x.st !== "pending" ? x.st : "pending"); return Object.assign({}, x, { sig: x.id + "|" + x.m, src: src, resultStatus: st, score: x.hand && x.hand.r ? x.hand.r : Array.isArray(r) ? r[0] + "-" + r[1] : "", teamA: x.h, teamB: x.a, marketName: MARKET[x.m], market: MARKET[x.m] }); }
  /* LOCKED #37: the owner's own picks as they stand now. They follow the engine: another pick of the market takes the place, one that dropped out is not shown. A result typed in by hand stands */
  function ownPicks() {
    var raw = {}, shown = (js("results") || {}).shown || {}; ((js("auto") || {}).picks || []).forEach(function (p) { raw[p.id + "|" + p.m] = p; });
    return Object.keys(mine.rows).map(function (s) {
      var p = mine.rows[s], pick = p.hand ? p.pick : F.follow(p, shown[p.id]), q = raw[s]; if (!pick) return null;
      return look(pick === p.pick ? p : Object.assign({}, p, { pick: pick }, q && q.pick === pick ? { x: q.x, p: q.p, e: q.e, g: q.g, k: q.k, at: q.at, play: q.play, b: q.b } : {}), "my");
    }).filter(Boolean);
  }
  function picks() { var auto = ((js("auto") || {}).picks || []).filter(function (p) { return !p.no && VALIDPICKS[p.m] && VALIDPICKS[p.m].indexOf(p.pick) >= 0; }); /* no: Auto Parlay does not show it (any more), so it is the learner's alone */ var own = ownPicks(), have = {}, a = {}; auto.forEach(function (p) { a[p.id + "|" + p.m] = p; }); own.forEach(function (p) { have[p.sig] = 1; var q = a[p.sig]; if (q && p.b == null && q.x === p.x) p.b = q.b; }); return own.concat(auto.filter(function (p) { return !have[p.id + "|" + p.m]; }).map(function (p) { return look(p, "auto"); })).sort(function (p, q) { return q.t - p.t || (p.sig < q.sig ? -1 : 1); }); }
  window.g_tracker = { get picks() { return ownPicks(); } };
