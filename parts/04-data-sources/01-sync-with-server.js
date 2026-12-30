/* PART of index.html. Inside , piece 1 of 11. */
/* Design: The football app. It shows what the hourly job prepared and works out nothing a second way: every prediction comes from FBFormula (shared/fb-formula.js), the text the job uses too.
   The big files stand in the phone's cache, not in its small storage, which all engines share. Only the owner's own picks stand in the storage, and on the server. */
(function () {
  "use strict";
  var F = window.FBFormula, TV = window.TableView, DQ = window.DataQuality, BASE = window.ENGINE_LOCK_CFG.base, MIN = 6e4, HOUR = 36e5, DAY = 864e5, PICKS = "FB_PICKS_V1", STORE = "fb-data-v1", FRESH = 5 * MIN;
  var $ = function (id) { return document.getElementById(id); }, esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var pct = function (x, d) { return x == null || !isFinite(x) ? "NaN" : (100 * x).toFixed(d == null ? 1 : d) + "%"; }, plus = function (x, d) { return x == null || !isFinite(x) ? "NaN" : (x > 0 ? "+" : "") + pct(x, d); }, two = function (x) { return x > 1 ? Number(x).toFixed(2) : "NaN"; }, N = function (x) { return x == null || !isFinite(x) ? "NaN" : String(x); };
  var dayKey = function (t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }, clock = function (t) { return new Date(t).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }); }, date = function (t) { return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }, when = function (t) { return t > 0 ? date(t) + ", " + clock(t) : "never"; }, ago = function (t) { if (!(t > 0)) return "never"; var m = Math.max(0, Math.round((Date.now() - t) / MIN)); return m < 1 ? "just now" : m < 120 ? m + " min ago" : m < 2880 ? Math.round(m / 60) + " hours ago" : Math.round(m / 1440) + " days ago"; };
  var MARKET = { ou: "Over/Under Goals", btts: "Both Teams To Score", dc: "Double Chance / Draw No Bet", ah: "Asian Handicap", tt: "Team Total Goals" }, MK = ["ou", "btts", "dc", "ah", "tt"], log = [], S = { league: "", day: "0", id: "", ran: null, view: "picks", kind: "all", lab: "clv", trust: "paused", few: null, strong: true, apCount: 8, apLegs: [], bookLegs: [], more: 60, minGrade: "", trackMore: 200 }, data = {}, busy = {};
  function sendLog(x) { try { window.AFDB.log(x[3], x[1], x[2]); x[4] = true; } catch (_e) { /* the debug page is not there yet: replayLog sends it when it opens */ } }
  function replayLog() { log.slice().reverse().forEach(function (x) { if (!x[4]) sendLog(x); }); }
  function note(level, part, text) { if (text === undefined) { text = part || ""; part = level; level = "INFO"; } var x = [Date.now(), part, text, level, false]; log.unshift(x); log.length = Math.min(log.length, 80); sendLog(x); }
  var faultCount = 0, faultLast = "";
  function paintFault() { var b = $("headerErrorBtn"); if (!b) return; if (faultCount > 0) { b.classList.add("active"); b.textContent = "⚠️ " + faultCount; b.title = "Open debug page — " + faultCount + (faultCount === 1 ? " warning: " : " warnings, last: ") + faultLast; b.setAttribute("aria-label", "Review engine warnings (" + faultCount + "): " + faultLast); } else { b.textContent = "⚠️"; b.title = "Open debug page — engine errors"; b.setAttribute("aria-label", "Show fetch and input issues"); } }
  function fault(what, e) { faultCount++; faultLast = what + ": " + String(e && e.message || e).slice(0, 160); note("ERROR", what, String(e && e.message || e).slice(0, 160)); paintFault(); }
  /* more debugger sources: page errors, rejected promises and the connection. The header count is persistent: opening the debugger never clears it. */
  window.addEventListener("error", function (e) { if (e && e.message) fault("page error", e.message); });
  window.addEventListener("unhandledrejection", function (e) { fault("unhandled rejection", e && e.reason); });
  window.addEventListener("offline", function () { note("WARN", "connection", "offline"); });
  window.addEventListener("online", function () { note("NET", "connection", "online again"); });

  /* the ready files: from the phone's copy at once, then the newest when it changed */
  var FILES = { slate: "/fb/slate", auto: "/fb/auto", results: "/fb/results", learning: "/fb/learning", status: "/fb/status" };
  async function keep(k, text, tag) { try { await (await caches.open(STORE)).put("https://fb.local/" + k, new Response(text, { headers: { "X-Tag": tag || "" } })); } catch (_e) { /* no room: it is read again next time */ } }
  async function kept(k) { try { var r = await (await caches.open(STORE)).match("https://fb.local/" + k); return r ? { js: await r.json(), tag: r.headers.get("X-Tag") || "" } : null; } catch (_e) { return null; } }
  function pull(k, force) {
    var d = data[k] || (data[k] = { js: null, tag: "", at: 0, err: "" }); if (busy[k]) return busy[k]; if (!force && d.js && Date.now() - d.at < FRESH) return Promise.resolve(d.js);
    return (busy[k] = (async function () {
      if (!d.js) { var c = await kept(k); if (c && !d.js) { d.js = c.js; d.tag = c.tag; } }
      var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 20000);
      try { var r = await fetch(BASE + FILES[k], { headers: d.tag && d.js ? { "If-None-Match": d.tag } : {}, cache: "no-store", signal: ctl.signal }); if (r.status !== 304) { if (r.status === 404 && k !== "status") { d.err = "not made yet"; return d.js; } if (!r.ok) throw new Error("the server answered " + r.status); var text = await r.text(), js = JSON.parse(text); d.js = js; d.tag = r.headers.get("ETag") || ""; keep(k, text, d.tag); } d.at = Date.now(); d.err = ""; note("NET", "reading " + k, r.status === 304 ? "unchanged" : "updated"); }
      catch (e) { d.err = /abort/i.test(String(e && e.name)) ? "no answer in time" : String(e && e.message || e); fault("reading " + k, d.err); } finally { clearTimeout(t); }
      return d.js;
    })().finally(function () { busy[k] = null; }));
  }
  var js = function (k) { return (data[k] && data[k].js) || null; }, games = function () { return ((js("slate") || {}).games || []).filter(function (g) { return g.t > Date.now(); }); }, trust = function () { return (js("slate") || {}).trust || null; }, settings = function () { return (js("slate") || {}).settings || F.SETTINGS; }, gameOf = function (id) { return ((js("slate") || {}).games || []).find(function (g) { return g.id === id; }) || null; };
  var said = new Map(); function tell(g) { var k = g.id + "|" + (js("slate") || {}).at + "|" + Math.floor(Date.now() / MIN); if (said.has(k)) return said.get(k); if (said.size > 900) said.clear(); var p = F.predict(g, settings(), trust(), Date.now()); said.set(k, p); return p; }
  var dqOf = function (g) { return g && g.fo ? DQ.count(Math.min(g.fo[0].length, g.fo[1].length), (g.me || []).length > 0) : DQ.make("insufficient", 0); };

  /* the owner's picks */
  function cleanStored(raw) {
    var out = { rows: {}, del: {}, out: {} }, plain = function (v) { return !!v && typeof v === "object" && !Array.isArray(v); };
    if (!plain(raw)) return out;
    if (plain(raw.rows)) Object.keys(raw.rows).forEach(function (k) { var x = raw.rows[k]; if (plain(x) && ["ou","btts","dc","ah","tt"].indexOf(x.m) >= 0 && x.id != null && String(x.id) !== "" && k === String(x.id) + "|" + x.m && isFinite(Number(x.t)) && typeof x.pick === "string" && x.pick && typeof x.h === "string" && typeof x.a === "string") out.rows[k] = x; });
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
        if (!Array.isArray(b.rows) || !Array.isArray(b.deleted)) throw new Error("the server sent picks in a shape that cannot be read"); b.deleted.forEach(function (d) { if (!d || !d.sig || mine.out[d.sig]) return; var o = mine.rows[d.sig]; if (o && !((o.back || 0) > d.del)) delete mine.rows[d.sig]; mine.del[d.sig] = { sig: d.sig, t: d.t, at: d.del }; }); b.rows.forEach(function (x) { if (!x || MK.indexOf(x.m) < 0 || x.sig !== String(x.id) + "|" + x.m || typeof x.pick !== "string" || !x.pick || mine.out[x.sig]) return; delete mine.del[x.sig]; mine.rows[x.sig] = x; }); mine.at = Date.now(); return save();
      } catch (e) { note("WARN", "picks and server", String(e && e.message || e)); return false; }
    })().then(function (fine) { busy.sync = null; return fine && Object.keys(mine.out).length ? sync() : fine; }));
  } /* what was saved while a call was on its way goes with the next one, at once */
  function put(row) { row.sig = row.id + "|" + row.m; mine.rows[row.sig] = row; delete mine.del[row.sig]; mine.out[row.sig] = Date.now(); var saved = save(); sync(); return saved; }
  function gone(sig) { var x = mine.rows[sig]; if (!x) return false; delete mine.rows[sig]; mine.del[sig] = { sig: sig, t: x.t, at: Date.now() }; mine.out[sig] = Date.now(); var saved = save(); sync(); return saved; }
  /* a pick in one shape, wherever it comes from. The result is worked out from the score after ninety minutes */
  function look(x, src) { var res = ((js("results") || {}).games || {})[x.id], r = res ? (res[0] === "void" ? "void" : [res[0], res[1]]) : x.r || null, st = x.hand ? x.hand.st : F.settle(x.m, x.pick, r) || (x.st && x.st !== "pending" ? x.st : "pending"); return Object.assign({}, x, { sig: x.id + "|" + x.m, src: src, resultStatus: st, score: x.hand && x.hand.r ? x.hand.r : Array.isArray(r) ? r[0] + "-" + r[1] : "", teamA: x.h, teamB: x.a, marketName: MARKET[x.m], market: MARKET[x.m] }); }
  function picks() { var own = Object.keys(mine.rows).map(function (s) { return look(mine.rows[s], "my"); }), have = {}, a = {}; ((js("auto") || {}).picks || []).forEach(function (p) { a[p.id + "|" + p.m] = p; }); own.forEach(function (p) { have[p.sig] = 1; var q = a[p.sig]; if (q && p.b == null && q.x === p.x) p.b = q.b; }); return own.concat(((js("auto") || {}).picks || []).filter(function (p) { return !have[p.id + "|" + p.m]; }).map(function (p) { return look(p, "auto"); })).sort(function (p, q) { return q.t - p.t || (p.sig < q.sig ? -1 : 1); }); }
  window.g_tracker = { get picks() { return Object.keys(mine.rows).map(function (s) { return look(mine.rows[s], "my"); }); } };

  /* home: the day, the league, the match. The league list holds only leagues with a game on the chosen day (the owner's order for football; the other engines list all) */
  var leagueOf = function (g) { return (g.c ? g.c + " - " : "") + g.l; }, NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], dayAt = function (n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return dayKey(d.getTime()); };
