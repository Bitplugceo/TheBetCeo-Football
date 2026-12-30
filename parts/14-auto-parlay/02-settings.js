/* PART of index.html. Auto Parlay: the same page as in the other five engines. */
(function (root) {
  "use strict";
  var LS_KEY = "FB_AUTOPARLAY_V1";
  var S = null;
  var ctx = { want: false, running: false, wake: null, loadedKey: "", lastErr: "", fullView: false, sortTime: false, multiBusy: false, valOk: {} };
  root.__apRunning = function () { return !!ctx.running; };

  function $(id) { return document.getElementById(id); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fin(x) { return (typeof x === "number" && isFinite(x)) || (typeof x === "string" && x.trim() !== "" && isFinite(Number(x))); }
  function clampInt(v, lo, hi, d) { var n = parseInt(v, 10); if (!isFinite(n)) return d; return Math.max(lo, Math.min(hi, n)); }

  var APP = root.FBApp; /* the app itself: the games, the predictions and the chances come from there, nothing is worked out a second way */
  function dayKeyOf(offset) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset); return APP.dayKey(d.getTime()); }
  function startMs(g) { var t = Number(g && g.eventDate) || Date.parse(g && g.eventDate || ""); return isFinite(t) && t > 0 ? t : NaN; }
  function hasStarted(g) { var t = startMs(g); return isFinite(t) && t <= Date.now(); }
  function fmtTime(g) {
    var t = startMs(g); if (!isFinite(t)) return "NaN";
    var d = new Date(t), h = d.getHours(), m = String(d.getMinutes()).padStart(2, "0");
    return (h % 12 || 12) + ":" + m + (h >= 12 ? " PM" : " AM");
  }

  function freshCfg() { return { legs: 8, day: 0, leagues: [], minGrade: "C", rankBy: "WIN", ev: "OFF" }; }
  /* Only what was chosen is saved. The predictions themselves stand in the engine's own files and are always the newest. */
  function load() {
    var s = null, was = {}; try { s = JSON.parse(localStorage.getItem(LS_KEY) || "null"); } catch (e) { s = null; }
    if (s && typeof s === "object" && s.cfg && typeof s.cfg === "object") was = s.cfg;
    var c = Object.assign(freshCfg(), was);
    if (s && !(s.v >= 2)) c.minGrade = "C"; /* saved while the page began at B: it begins at C, like basketball */
    return { v: 2, games: {}, run: { active: false, forgot: s && s.forgot ? 1 : 0 }, cfg: { legs: clampInt(c.legs, 1, 50, 8), day: c.day === 1 ? 1 : 0, minGrade: ["C", "B", "A"].indexOf(c.minGrade) >= 0 ? c.minGrade : "C", rankBy: c.rankBy === "TIME" ? "TIME" : "WIN", ev: SlipMix.level(c.ev),
      leagues: (Array.isArray(c.leagues) ? c.leagues : []).filter(function (v, i, a) { return typeof v === "string" && v && a.indexOf(v) === i; }) } };
  }
  function save() { var full = "Could not save memory (storage full?)"; try { localStorage.setItem(LS_KEY, JSON.stringify({ v: 2, cfg: S.cfg, forgot: S.run.forgot ? 1 : 0 })); if (ctx.lastErr === full) ctx.lastErr = ""; } catch (e) { ctx.lastErr = full; } }
  document.addEventListener("engine-mode", function () { if (!S) return; Object.keys(S.games).forEach(function (k) { if (S.games[k].status !== "pending") finishGame(S.games[k]); }); render(); });

  var GRADE_RANK = { "A+": 9, "A": 8, "A-": 7, "B+": 6, "B": 5, "B-": 4, "C+": 3, "C": 2, "C-": 1, "D": 1 };
  function gradeRank(g) { var k = String(g || "").trim().toUpperCase(); return GRADE_RANK[k] != null ? GRADE_RANK[k] : (/^A[+-]?$/.test(k) ? 8 : /^B[+-]?$/.test(k) ? 5 : /^C[+-]?$/.test(k) ? 2 : 0); }
