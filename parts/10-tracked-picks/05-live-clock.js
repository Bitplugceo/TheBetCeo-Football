/* PART of index.html. */
  /* the live score and the clock of Tracked Picks, as in basketball. The number of a football game is Sportradar's own, so the phone asks Sportradar for that one game (the feed basketball asks too): once a
     minute, only for open picks whose game has begun, and only while Tracked Picks is open. It settles nothing: that is the server's work, with the score after ninety minutes */
  var LIVE = new Map(), LIVE_FEED = "https://stats.fn.sportradar.com/sportradar/en/Etc:UTC/gismo/match_info/", LIVE_OLD = 10 * MIN, liveAsk = { at: 0, turn: 0, bad: false };
  /* one answer in one shape, or null when it says nothing sure. st: pre, live, end or off (put off, broken off). per: 1, 2, HALF, ET or PEN. secs: played by the clock, or null */
  function liveRow(m, now) {
    if (!m || typeof m !== "object") return null;
    var s = m.status || {}, id = s._id == null || s._id === "" ? NaN : Number(s._id), name = String(s.name || ""), num = function (v) { return v != null && String(v).trim() !== "" && Number.isInteger(Number(v)) && Number(v) >= 0 ? Number(v) : null; }, two = function (x) { var h = x ? num(x.home) : null, a = x ? num(x.away) : null; return h == null || a == null ? null : [h, a]; }, P = m.periods || {}, ti = m.timeinfo || {};
    var out = { st: "live", per: null, secs: null, run: ti.running !== false && ti.running !== "false", at: now, score: two(m.result), rows: [] }, p1 = two(P.p1), ft = two(P.ft);
    if (m.postponed || m.cancelled || m.canceled || m.abandoned || m.walkover || [60, 70, 80, 90, 91, 92, 93].indexOf(id) >= 0 || /postpon|cancel|abandon|walkover|interrupt|suspend|delay/i.test(name)) { out.st = "off"; return out; }
    if ([100, 110, 120].indexOf(id) >= 0 || /\bended\b|\bfinished\b|^after |^final$/i.test(name) || String(m.matchstatus || "") === "result") { out.st = "end"; if (ft) out.score = ft; else if (id === 110 || id === 120) out.score = null; if (p1 && out.score) out.rows = halves(p1, out.score); return out; } /* the bets are on ninety minutes */
    if (id === 0 || /not started|scheduled/i.test(name)) { out.st = "pre"; return out; }
    if (id === 31 || /^half ?time$|^pause$|^break$/i.test(name)) out.per = "HALF"; else if (id === 50 || /penalt/i.test(name)) out.per = "PEN"; else if ([32, 33, 41, 42].indexOf(id) >= 0 || /extra|overtime/i.test(name)) out.per = "ET"; else if (id === 6 || /1st half|first half/i.test(name)) out.per = 1; else if (id === 7 || /2nd half|second half/i.test(name)) out.per = 2; else if (String(m.matchstatus || "") !== "live") return null;
    if (out.per === 1 || out.per === 2) {
      var from = out.per === 1 ? 0 : 2700, played = num(ti.played), began = num(m.ptime);
      if (played == null && began != null) played = from + Math.max(0, Math.round(now / 1000 - began)); else if (played != null && played < from) played += from; /* a count that begins again with the half */
      if (played != null && played <= from + 2700 + 1800) out.secs = played;
    }
    if (out.score) out.rows = out.per === 1 ? [out.score.slice()] : out.per === "HALF" ? [p1 || out.score.slice()] : p1 ? halves(p1, out.per === 2 ? out.score : ft) : [];
    return out;
  }
  /* the goals of each half; a half that does not add up is left out */
  function halves(p1, all) { var q = all && [all[0] - p1[0], all[1] - p1[1]]; return q && q[0] >= 0 && q[1] >= 0 ? [p1, q] : [p1]; }
  /* what the clock says now: it runs on between two answers and stands when the game does. After 45 and 90 it says 45+2' as on a scoreboard */
  function liveClock(i, now) {
    if (i.per === "HALF" || i.per === "ET" || i.per === "PEN") return i.per; if (i.per == null) return ""; var name = i.per + "H"; if (i.secs == null) return name;
    var s = i.secs + (i.run ? Math.min(120, Math.max(0, Math.floor((now - i.at) / 1000))) : 0), end = i.per * 2700; if (s >= end) return name + " " + end / 60 + "+" + (Math.floor((s - end) / 60) + 1) + "'"; return name + " " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  /* what is known of a game; an answer that is too old counts no more, but a game that has ended stays ended */
  function liveOf(id) { var i = LIVE.get(String(id)); return i && (i.st === "end" || Date.now() - i.at < LIVE_OLD) ? i : null; }
  function liveBlock(p) {
    var i = liveOf(p.id); if (!i || i.st !== "live" && i.st !== "end" || i.st === "end" && !i.score) return "";
    return '<div style="color:var(--muted);font-size:8px;font-weight:900;line-height:1.0;letter-spacing:0.3px;margin-bottom:1px;">' + (i.st === "end" ? "WAITING" : "LIVE") + '</div><div style="font-size:12px;font-weight:900;line-height:1.2;margin-bottom:2px;color:var(--tracker-strong);">' + (i.score ? i.score[0] + " : " + i.score[1] : "") + '</div><div style="font-size:6px;font-weight:800;line-height:1.1;margin-bottom:1px;color:var(--muted);white-space:nowrap;"><span style="font-size:5px;">⏰</span><span data-live-clk="' + esc(p.id) + '"> ' + (i.st === "end" ? "FT" : esc(liveClock(i, Date.now()))) + "</span></div>" +
      i.rows.map(function (x, k) { return '<div style="font-size:7px;font-weight:900;line-height:1.25;color:var(--text);white-space:nowrap;letter-spacing:0;">' + (k + 1) + 'H<span style="display:inline-block;min-width:13px;text-align:right;">' + x[0] + '</span>:<span style="display:inline-block;min-width:13px;">' + x[1] + "</span></div>"; }).join("");
  }
  /* the games to ask for: an open pick, begun (or about to), not known to have ended */
  function liveWanted(list, now) { var seen = {}; return list.filter(function (p) { var id = String(p.id), i = LIVE.get(id); if (seen[id] || !/^\d{6,10}$/.test(id) || p.resultStatus !== "pending" || !(now >= p.t - 5 * MIN && now < p.t + 240 * MIN) || i && i.st === "end") return false; seen[id] = 1; return true; }).map(function (p) { return String(p.id); }); }
  async function livePull() {
    var mine = ++liveAsk.turn, now = Date.now(), ids = liveWanted(picks(), now), before = liveFace(), bad = 0, next = 0; liveAsk.at = now; if (!ids.length) return true;
    var one = async function () { while (next < ids.length) { var id = ids[next++]; try { var r = await fetch(LIVE_FEED + id, { signal: AbortSignal.timeout(10000) }), j = await r.json(), d = j && j.doc && j.doc[0], m = d && d.data && (d.data.match || d.data); if (!r.ok || !m || d.event === "exception" || String(m._id) !== id) throw new Error("no answer for game " + id); if (mine !== liveAsk.turn) return; var row = liveRow(m, Date.now()); if (row) LIVE.set(id, row); else LIVE.delete(id); } catch (_e) { bad++; } } };
    await Promise.all([one(), one(), one(), one(), one()]); if (mine !== liveAsk.turn) return true; /* a newer look has taken over */
    if ((bad === ids.length) !== liveAsk.bad) { liveAsk.bad = !liveAsk.bad; note(liveAsk.bad ? "WARN" : "SUCCESS", "live scores", liveAsk.bad ? "Sportradar did not answer for " + bad + " of " + ids.length + " games" : "Sportradar answers again"); }
    if (liveFace() !== before && isOpen() && S.view === "picks") drawPicks(); return bad < ids.length;
  }
  function liveFace() { return JSON.stringify([...LIVE].map(function (x) { var i = liveOf(x[0]); return i ? [x[0], i.st, i.per, i.score, i.rows, i.secs == null] : 0; })); }
  /* each second: the clock runs; each minute: a new look. Nothing while the page is not on the screen */
  function liveTick() {
    if (document.visibilityState === "hidden" || !isOpen() || S.view !== "picks") return; if (Date.now() - liveAsk.at >= MIN) livePull();
    [].forEach.call(document.querySelectorAll("[data-live-clk]"), function (e) { var i = liveOf(e.getAttribute("data-live-clk")), t = i && i.st === "live" ? " " + liveClock(i, Date.now()) : ""; if (t && e.textContent !== t) e.textContent = t; });
  }
  setInterval(liveTick, 1000);
