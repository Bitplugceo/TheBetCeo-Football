/* PART of index.html. */
  /* Design (owner's order of 30 December 2026: "maybe SportyBet's own is 30 minutes old and the other can use latest, that's what we will use"): the list in memory answers at once; a game that is opened,
     run or booked is also asked for at Bangbet at that moment, through our own server and at most once a minute. For each box the newest read counts (withRead in shared/fb-formula.js), and a list that
     comes later does not put an older price back */
  var live = {}; /* game: { t: when it was asked for, read: what came, p: the question on its way } */
  function readAgain(slate) { if (slate && Array.isArray(slate.games)) slate.games = slate.games.map(function (g) { if (g) { var cut = function (l) { return Array.isArray(l) ? l.slice(0, 5) : l; }; if (g.fo) g.fo = g.fo.map(cut); if (g.ve) g.ve = g.ve.map(cut); if (g.me) g.me = cut(g.me); if (g.fo) g.fn = g.fo.map(function (l) { return l.length; }); } var x = g && live[g.id]; return x && x.read ? F.withRead(g, x.read) : g; }); said.clear(); return slate; } /* last five only, also from an old stored slate */
  /* true when a newer price came */
  function priceNow(id) {
    id = String(id || ""); if (!/^\d{1,12}$/.test(id)) return Promise.resolve(false); var x = live[id] || (live[id] = { t: 0, read: null, p: null }); if (x.p) return x.p; if (Date.now() - x.t < MIN) return Promise.resolve(false);
    x.t = Date.now(); return (x.p = fetch(BASE + "/fb/now?id=" + id, { cache: "no-store", signal: AbortSignal.timeout(12000) }).then(function (r) { if (!r.ok) throw new Error("the server answered " + r.status); return r.json(); }).then(function (d) {
      var g = gameOf(id), was = g && g.sb && g.sb.ats && g.sb.ats.bb; if (!g || !d || !d.read || !(d.read.at > (was || 0)) || d.h && d.h === g.a && d.a === g.h) return false; x.read = d.read; readAgain(js("slate")); note("NET", "prices of this moment", g.h + " vs " + g.a); return true;
    }).catch(function (e) { note("NET", "prices of this moment", "no answer: " + String(e && e.message || e).slice(0, 120)); return false; }).then(function (v) { x.p = null; return v; }));
  }
  /* the games of a slip, six at a time */
  async function pricesNow(ids) { for (var i = 0; i < ids.length; i += 6) await Promise.all(ids.slice(i, i + 6).map(priceNow)); }
  /* whose prices a game stands on, and how old the newest read is */
  function linesFrom(g) { var s = g && g.sb; if (!s) return ""; var by = s.by ? Object.keys(s.by).map(function (k) { return s.by[k]; }) : ["sb"], names = ["bb", "sb"].filter(function (k) { return by.indexOf(k) >= 0; }).map(function (k) { return F.BOOK[k]; }), m = Math.max(0, Math.round((Date.now() - s.at) / MIN)); return names.length ? names.join(" and ") + ", " + (m ? "read " + m + " min ago" : "read just now") : ""; }
