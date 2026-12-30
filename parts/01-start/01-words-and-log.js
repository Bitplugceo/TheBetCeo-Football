/* PART of index.html. */
/* Design: The football app. It shows what the hourly job prepared and works out nothing a second way: every prediction comes from FBFormula (shared/fb-formula.js), the text the job uses too.
   The big files stand in the phone's cache, not in its small storage, which all engines share. Only the owner's own picks stand in the storage, and on the server. */
(function () {
  "use strict";
  var F = window.FBFormula, TV = window.TableView, DQ = window.DataQuality, BASE = window.ENGINE_LOCK_CFG.base, MIN = 6e4, HOUR = 36e5, DAY = 864e5, PICKS = "FB_PICKS_V1", STORE = "fb-data-v1", FRESH = 5 * MIN;
  var $ = function (id) { return document.getElementById(id); }, esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var pct = function (x, d) { return x == null || !isFinite(x) ? "NaN" : (100 * x).toFixed(d == null ? 1 : d) + "%"; }, plus = function (x, d) { return x == null || !isFinite(x) ? "NaN" : (x > 0 ? "+" : "") + pct(x, d); }, two = function (x) { return x > 1 ? Number(x).toFixed(2) : "NaN"; }, N = function (x) { return x == null || !isFinite(x) ? "NaN" : String(x); };
  var dayKey = function (t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }, clock = function (t) { return new Date(t).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }); }, date = function (t) { return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }, when = function (t) { return t > 0 ? date(t) + ", " + clock(t) : "never"; }, ago = function (t) { if (!(t > 0)) return "never"; var m = Math.max(0, Math.round((Date.now() - t) / MIN)); return m < 1 ? "just now" : m < 120 ? m + " min ago" : m < 2880 ? Math.round(m / 60) + " hours ago" : Math.round(m / 1440) + " days ago"; };
  var MARKET = { ou: "Over/Under Goals", btts: "Both Teams To Score", dc: "Double Chance / Draw No Bet", ah: "Asian Handicap", tt: "Team Total Goals" }, MK = ["ou", "btts", "dc", "ah", "tt"], log = [], S = { league: "", day: "0", id: "", ran: null, view: "picks", kind: "all", lab: "clv", trust: "paused", trackMore: 200 }, data = {}, busy = {};
  function sendLog(x) { try { window.AFDB.log(x[3], x[1], x[2]); x[4] = true; } catch (_e) { /* the debug page is not there yet: replayLog sends it when it opens */ } }
  function replayLog() { log.slice().reverse().forEach(function (x) { if (!x[4]) sendLog(x); }); }
  function note(level, part, text) { if (text === undefined) { text = part || ""; part = level; level = "INFO"; } var x = [Date.now(), part, text, level, false]; log.unshift(x); log.length = Math.min(log.length, 80); sendLog(x); }
  var faultCount = 0, faultLast = "";
  function paintFault() { var b = $("headerErrorBtn"); if (!b) return; if (faultCount > 0) { b.classList.add("active"); b.textContent = "⚠️"; b.title = "Open debug page — " + faultCount + (faultCount === 1 ? " warning: " : " warnings, last: ") + faultLast; b.setAttribute("aria-label", "Review engine warnings (" + faultCount + "): " + faultLast); } else { b.textContent = "⚠️"; b.title = "Open debug page — engine errors"; b.setAttribute("aria-label", "Show fetch and input issues"); } }
  function fault(what, e) { faultCount++; faultLast = what + ": " + String(e && e.message || e).slice(0, 160); note("ERROR", what, String(e && e.message || e).slice(0, 160)); paintFault(); }
  /* more debugger sources: page errors, rejected promises and the connection. The header count is persistent: opening the debugger never clears it. */
  window.addEventListener("error", function (e) { if (e && e.message) fault("page error", e.message); });
  window.addEventListener("unhandledrejection", function (e) { fault("unhandled rejection", e && e.reason); });
  window.addEventListener("offline", function () { note("WARN", "connection", "offline"); });
  window.addEventListener("online", function () { note("NET", "connection", "online again"); });
