/* PART of index.html. */
  /* the ready files: from the phone's copy at once, then the newest when it changed */
  var FILES = { slate: "/fb/slate", auto: "/fb/auto", results: "/fb/results", learning: "/fb/learning", status: "/fb/status" };
  async function keep(k, text, tag) { try { await (await caches.open(STORE)).put("https://fb.local/" + k, new Response(text, { headers: { "X-Tag": tag || "" } })); } catch (_e) { /* no room: it is read again next time */ } }
  async function kept(k) { try { var r = await (await caches.open(STORE)).match("https://fb.local/" + k); return r ? { js: await r.json(), tag: r.headers.get("X-Tag") || "" } : null; } catch (_e) { return null; } }
  function pull(k, force) {
    var d = data[k] || (data[k] = { js: null, tag: "", at: 0, err: "" }); if (busy[k]) return busy[k]; if (!force && d.js && Date.now() - d.at < FRESH) return Promise.resolve(d.js);
    return (busy[k] = (async function () {
      if (!d.js) { var c = await kept(k); if (c && !d.js) { d.js = k === "slate" ? readAgain(c.js) : c.js; d.tag = c.tag; } }
      var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 20000);
      try { var r = await fetch(BASE + FILES[k], { headers: d.tag && d.js ? { "If-None-Match": d.tag } : {}, cache: "no-store", signal: ctl.signal }); if (r.status !== 304) { if (r.status === 404 && k !== "status") { d.err = "not made yet"; return d.js; } if (!r.ok) throw new Error("the server answered " + r.status); var text = await r.text(), js = JSON.parse(text); d.js = k === "slate" ? readAgain(js) : js; d.tag = r.headers.get("ETag") || ""; keep(k, text, d.tag); } d.at = Date.now(); d.err = ""; note("NET", "reading " + k, r.status === 304 ? "unchanged" : "updated"); }
      catch (e) { d.err = /abort/i.test(String(e && e.name)) ? "no answer in time" : String(e && e.message || e); fault("reading " + k, d.err); } finally { clearTimeout(t); }
      return d.js;
    })().finally(function () { busy[k] = null; }));
  }
  var js = function (k) { return (data[k] && data[k].js) || null; }, games = function () { return ((js("slate") || {}).games || []).filter(function (g) { return g.t > Date.now(); }); }, trust = function () { return applyManualRelease((js("slate") || {}).trust || null); }, settings = function () { return (js("slate") || {}).settings || F.SETTINGS; }, gameOf = function (id) { return ((js("slate") || {}).games || []).find(function (g) { return g.id === id; }) || null; };
  var said = new Map(); function tell(g) { var k = g.id + "|" + (js("slate") || {}).at + "|" + Math.floor(Date.now() / MIN); if (said.has(k)) return said.get(k); if (said.size > 900) said.clear(); var p = F.predict(g, settings(), trust(), Date.now()); said.set(k, p); return p; }
  var dqOf = function (g) { return g && g.fo ? DQ.count(Math.min(g.fo[0].length, g.fo[1].length), (g.me || []).length > 0) : DQ.make("insufficient", 0); };

  /* Owner 2 Jan 2027: manual Release button (Learning page) for a paused league/market.
     The release is kept on this phone with its moment; a league paused before that
     moment stands released (a later pause, with a newer since, pauses it again), a
     released market stands on probation, and a released kill switch is lifted.
     Shadow learning/settlement continue; auto-pause can re-trigger on new evidence. */
  var RELEASE_KEY = "FB_MANUAL_RELEASE_V1";
  function manualRelease() { try { var x = JSON.parse(localStorage.getItem(RELEASE_KEY) || "{}"); return x && typeof x === "object" ? { leagues: x.leagues || {}, markets: x.markets || {} } : { leagues: {}, markets: {} }; } catch (_e) { return { leagues: {}, markets: {} }; } }
  function manualReleasedLeagues() { var r = manualRelease(), t = (js("slate") || {}).trust || {}, out = []; Object.keys(r.leagues).forEach(function (li) { var L = t.leagues && t.leagues[li]; if (L && L.state === "paused" && Number(r.leagues[li]) > (Number(L.since) || 0)) out.push(String(li)); }); return out; }
  function releaseScope(kind, id) { var r = manualRelease(); if (kind === "league") r.leagues[String(id)] = Date.now(); else if (kind === "market") r.markets[String(id)] = Date.now(); else return false; try { localStorage.setItem(RELEASE_KEY, JSON.stringify(r)); } catch (_e) {} return true; }
  function applyManualRelease(t) {
    if (!t || typeof t !== "object") return t;
    var r = manualRelease(); if (!Object.keys(r.leagues).length && !Object.keys(r.markets).length) return t;
    var out = Object.assign({}, t);
    if (t.leagues) { out.leagues = Object.assign({}, t.leagues); Object.keys(r.leagues).forEach(function (li) { var L = out.leagues[li]; if (L && L.state === "paused" && Number(r.leagues[li]) > (Number(L.since) || 0)) out.leagues[li] = Object.assign({}, L, { state: "ok", why: "", releasedAt: Number(r.leagues[li]) }); }); }
    if (t.markets) { out.markets = Object.assign({}, t.markets); Object.keys(r.markets).forEach(function (m) { var M = out.markets[m]; if (M && !/^(open|probation)$/.test(M.state)) out.markets[m] = Object.assign({}, M, { state: "probation", releasedAt: Number(r.markets[m]) }); }); }
    if (t.kill && t.kill.markets) { var km = Object.assign({}, t.kill.markets); Object.keys(r.markets).forEach(function (m) { delete km[m]; }); out.kill = Object.assign({}, t.kill, { markets: km }); }
    return out;
  }
