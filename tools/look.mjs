/* Design: One look at the sources, started by hand. It stores nothing and prints names, numbers and counts, never a price or a key. Every market number,
   status number and name in worker/lines-sport.js was read with it, none was guessed.
   CLOUDBET_API_KEY=... node tools/look.mjs [sporty] [soon] [cloudbet] [radar] [leagues] [shape] [ways] [past] [season] */
const rest = (ms) => new Promise((r) => setTimeout(r, ms)), what = process.argv.slice(2), on = (k) => !what.length || what.includes(k), top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => k + " " + v).join("; ");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
async function get(url, headers = {}) { const r = await fetch(url, { headers: Object.assign({ Accept: "application/json" }, headers), signal: AbortSignal.timeout(30000) }), text = await r.text(); let js = null; try { js = JSON.parse(text); } catch (_e) { /* shown as it came */ } return { status: r.status, size: text.length, js, head: text.replace(/\s+/g, " ").slice(0, 160) }; }

/* one page of SportyBet's coming football games, a single request */
async function sporty() {
  const r = await get("https://www.sportybet.com/api/ng/factsCenter/pcUpcomingEvents?sportId=sr%3Asport%3A1&marketId=1,18,10,11,16,19,20,29&pageSize=100&pageNum=1", { "User-Agent": UA, Referer: "https://www.sportybet.com/ng/", clientid: "web", operid: "2", platform: "web" });
  console.log("status " + r.status + ", " + r.size + " characters, bizCode " + (r.js && r.js.bizCode)); const d = r.js && r.js.data, tours = Array.isArray(d) ? d : (d && d.tournaments) || []; if (!tours.length) { console.log(r.head); return; }
  const evs = tours.flatMap((t) => (t.events || []).map((e) => [t, e])), M = {}, seen = {}, starts = evs.map(([, e]) => Number(e.estimateStartTime)).filter((x) => x > 0);
  console.log("totalNum " + d.totalNum + ", games on the page " + evs.length + ", tournaments " + tours.length + "; starts " + new Date(Math.min(...starts)).toISOString() + " to " + new Date(Math.max(...starts)).toISOString() + ", in time order " + starts.every((x, i) => !i || x >= starts[i - 1]));
  for (const t of tours) console.log("  " + t.id + " | " + t.categoryName + " - " + t.name + " | " + (t.events || []).length);
  for (const [, e] of evs) for (const m of e.markets || []) { const k = m.id + " " + (m.desc || m.name); if (!seen[k + e.eventId]) { seen[k + e.eventId] = 1; M[k] = (M[k] || 0) + 1; } }
  console.log("markets, games with each: " + top(M, 30)); const shown = new Set();
  for (const [t, e] of evs) for (const m of e.markets || []) { if (shown.has(String(m.id))) continue; shown.add(String(m.id)); console.log("  market " + m.id + " \"" + (m.desc || m.name) + "\" specifier \"" + (m.specifier || "") + "\" status " + m.status + " favourite " + m.favourite + ", fields " + Object.keys(m).join(",") + "\n    outcomes: " + (m.outcomes || []).map((o) => o.id + "=" + o.desc).join(", ") + "\n    outcome fields: " + Object.keys((m.outcomes || [{}])[0] || {}).join(",") + " (" + t.name + ")"); }
  console.log("game fields: " + Object.keys(evs[0][1]).join(",")); console.log("game id example " + evs[0][1].eventId + ", team id " + evs[0][1].homeTeamId);
}

/* can SportyBet be asked for the games of the next hours only? One single request */
async function soon() {
  for (const more of ["&todayGames=true&timeline=12"]) {
    const r = await get("https://www.sportybet.com/api/ng/factsCenter/pcUpcomingEvents?sportId=sr%3Asport%3A1&marketId=1,18,10,11,16,19,20,29&pageSize=100&pageNum=1" + more, { "User-Agent": UA, Referer: "https://www.sportybet.com/ng/", clientid: "web", operid: "2", platform: "web" }), d = r.js && r.js.data, tours = (d && d.tournaments) || [], t = tours.flatMap((x) => (x.events || []).map((e) => Number(e.estimateStartTime)));
    console.log(more + ": status " + r.status + ", bizCode " + (r.js && r.js.bizCode) + ", " + r.size + " characters, totalNum " + (d && d.totalNum) + ", games " + t.length + ", tournaments " + tours.length + (t.length ? ", starts " + new Date(Math.min(...t)).toISOString() + " to " + new Date(Math.max(...t)).toISOString() + ", asked at " + new Date().toISOString() : "; " + r.head));
  }
}

/* Cloudbet's own football list */
async function cloudbet() {
  const key = String(process.env.CLOUDBET_API_KEY || "").trim(); if (!key) { console.log("CLOUDBET_API_KEY is not saved in this repository yet: Cloudbet was not asked."); return; }
  const B = "https://sports-api.cloudbet.com/pub/v2/odds", ask = async (p) => { await rest(700); const r = await get(B + p, { "X-API-Key": key }); if (r.status !== 200) console.log("Cloudbet answered " + r.status + " to " + p.split("?")[0]); return r; };
  const S = await ask("/sports/soccer"), comps = ((S.js && S.js.categories) || []).flatMap((c) => (c.competitions || []).map((x) => ({ k: x.key, n: c.name + " - " + x.name, c: Number(x.eventCount) || 0 }))).filter((x) => x.c > 0).sort((a, b) => b.c - a.c);
  console.log(comps.length + " competitions with games, " + comps.reduce((s, x) => s + x.c, 0) + " entries"); if (what.includes("leagues")) comps.forEach((x) => console.log("  " + x.k + " | " + x.n + " | " + x.c)); if (!comps.length) return;
  const now = Math.floor(Date.now() / 1000), names = ["match_odds", "total_goals", "both_teams_to_score", "draw_no_bet", "asian_handicap", "double_chance"];
  /* the same game asked in three ways */
  if (what.includes("ways")) {
    const state = (e) => Object.entries((e && e.markets) || {}).filter(([k]) => /match_odds$|total_goals$/.test(k)).map(([k, m]) => { const x = Object.values(m.submarkets || {}).flatMap((y) => y.selections || []); return k + " " + x.filter((y) => y.status === "SELECTION_ENABLED" && Number(y.price) > 1).length + " of " + x.length + " open"; }).join(", ") || "no markets";
    for (const k of ["soccer-england-premier-league", "soccer-england-championship"]) { const c = await ask("/competitions/" + k + "?markets=soccer.match_odds&markets=soccer.total_goals"), e = ((c.js && c.js.events) || []).filter((x) => x.home && x.away).sort((x, y) => String(x.cutoffTime).localeCompare(String(y.cutoffTime)))[0]; if (!e) continue; const one = await ask("/events/" + e.id); console.log(k + ", first game at " + e.cutoffTime + " | by competition: " + state(e) + " | by game: " + state(one.js) + " | game status " + (one.js && one.js.status)); }
    return;
  }
  for (const [a, b] of [[0, 6], [6, 24], [24, 48], [48, 96]]) {
    const r = await ask("/events?sport=soccer&from=" + (now + a * 3600) + "&to=" + (now + b * 3600) + names.map((m) => "&markets=soccer." + m).join("")), evs = ((r.js && r.js.competitions) || []).flatMap((c) => (c.events || []).map((e) => [c, e])), M = {}, st = {};
    for (const [, e] of evs) { st[e.status] = (st[e.status] || 0) + 1; for (const k of Object.keys(e.markets || {})) M[k] = (M[k] || 0) + 1; }
    /* does this key see prices? Only counted, never shown */
    const c = {}; for (const [, e] of evs) { const box = (e.markets || {})["soccer.match_odds"], one = Object.values((box && box.submarkets) || {}).flatMap((x) => x.selections || []); if (one.length) { const k = (one.every((x) => x.status === "SELECTION_ENABLED") ? "open" : "closed") + (one.every((x) => Number(x.price) > 1) ? " with prices" : " without prices"); c[k] = (c[k] || 0) + 1; } } const by = {}; for (const [q, e] of evs) { const box = (e.markets || {})["soccer.match_odds"], one = Object.values((box && box.submarkets) || {}).flatMap((x) => x.selections || []); if (!one.length) continue; const k = one.every((x) => x.status === "SELECTION_ENABLED" && Number(x.price) > 1); (by[q.key] = by[q.key] || [0, 0])[k ? 0 : 1]++; }
    console.log("  competitions, open/closed: " + Object.entries(by).sort((x, y) => y[1][0] - x[1][0]).map(([k, v]) => k.replace("soccer-", "") + " " + v.join("/")).join(", ")); console.log("hours " + a + " to " + b + ", 1X2: " + top(c, 6));
    console.log("hours " + a + " to " + b + ": " + r.size + " characters, " + evs.length + " games, status " + top(st, 5) + "; games with each market: " + top(M, 12)); if (a !== 6 || !what.includes("shape")) continue;
    for (const k of names) { const hit = evs.find(([, e]) => e.markets && e.markets["soccer." + k]); if (!hit) { console.log("  soccer." + k + ": none"); continue; }
      for (const [sub, box] of Object.entries(hit[1].markets["soccer." + k].submarkets || {})) console.log("  soccer." + k + " [" + sub + "] of " + hit[0].name + ": " + (box.selections || []).map((s) => s.outcome + "(" + s.params + ")" + (s.probability ? "" : " no chance") + " " + s.status).slice(0, 40).join(", ") + "; fields " + Object.keys((box.selections || [{}])[0] || {}).join(",")); }
  }
}

/* Sportradar's list of games: every game that did not end in the ordinary way is shown, so it is clear which score is the one after ninety minutes */
async function radar() {
  const B = "https://stats.fn.sportradar.com/sportradar/en/Etc:UTC/gismo/sport_matches/1/", day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), status = {}, periods = {};
  for (const d of [day(-3), day(-2), day(-1), day(0)]) {
    const r = await get(B + d + "/1"), data = r.js && r.js.doc && r.js.doc[0] && r.js.doc[0].data, cats = (data && data.sport && data.sport.realcategories) || [], all = cats.flatMap((c) => (c.tournaments || []).flatMap((t) => (t.matches || []).map((m) => [c, t, m])));
    console.log(d + ": status " + r.status + ", " + r.size + " characters, " + all.length + " games in " + new Set(all.map(([, t]) => t._utid)).size + " tournaments" + (all.length ? "" : "; " + r.head)); await rest(800);
    for (const [c, t, m] of all) { const s = m.status || {}, k = s._id + " " + s.name, p = Object.keys(m.periods || {}).join("+") || "none"; status[k] = (status[k] || 0) + 1; periods[k + ": " + p] = (periods[k + ": " + p] || 0) + 1;
      if (![0, 100].includes(s._id)) console.log("  " + c.name + " - " + t.name + " (" + t._utid + ") | " + m.teams.home.name + " - " + m.teams.away.name + " | status " + JSON.stringify(s) + " | result " + JSON.stringify(m.result) + " | periods " + JSON.stringify(m.periods) + " | matchstatus " + m.matchstatus); }
    if (d === day(-1) && all[0]) console.log("  game fields: " + Object.keys(all[0][2]).join(","));
  }
  console.log("status: " + top(status, 30)); console.log("periods by status: " + top(periods, 40));
}
/* does the list of games reach back for years? The team ratings need the past; asked only by its name */
async function past() {
  const { packScores } = await import("./lines-core.mjs"); if (!what.includes("past")) return;
  for (const d of ["2021-08-28", "2022-10-15", "2023-05-06", "2024-11-30", "2026-06-20", "2026-12-20"]) {
    const t = Date.now(), r = await get("https://stats.fn.sportradar.com/sportradar/en/Etc:UTC/gismo/sport_matches/1/" + d + "/1"), p = packScores(r.js, d, Date.now()), g = (p && p.g) || []; await rest(900);
    console.log(d + ": status " + r.status + ", " + r.size + " characters in " + (Date.now() - t - 900) + " ms, " + g.length + " games, with a score after ninety minutes " + g.filter((x) => x.n.ft).length + ", with both team numbers " + g.filter((x) => x.hi && x.ai).length + ", with a league number " + g.filter((x) => x.li).length + ", leagues " + new Set(g.map((x) => x.li)).size + (g.length ? "" : "; " + r.head));
  }
}
/* how many games stand on the coming days, and does one request give a league's whole season? It would rate the teams of every league; asked only by its name */
async function season() {
  if (!what.includes("season")) return; const { packScores } = await import("./lines-core.mjs"), B = "https://stats.fn.sportradar.com/sportradar/en/Etc:UTC/gismo/", day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), sea = new Map(), n0 = {};
  for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 10, 14]) { const r = await get(B + "sport_matches/1/" + day(k) + "/1"), p = packScores(r.js, day(k), Date.now()), g = (p && p.g) || []; for (const x of g) { if (x.si) sea.set(x.si, x.c + " - " + x.l); else n0[x.l] = 1; } console.log(day(k) + ": status " + r.status + ", " + g.length + " games, leagues " + new Set(g.map((x) => x.li)).size + ", with a season number " + g.filter((x) => x.si).length); await rest(900); }
  console.log("seasons in all: " + sea.size); const l = [...sea]; let shown = 0;
  for (let i = 0; i < 12; i++) { const [si, name] = l[Math.floor(i * l.length / 12)], t = Date.now(), r = await get(B + "stats_season_fixtures2/" + si), d = r.js && r.js.doc && r.js.doc[0] && r.js.doc[0].data, m = Object.values((d && d.matches) || {}), st = {}; for (const x of m) { const k = (x.status && x.status._id) + ""; st[k] = (st[k] || 0) + 1; }
    console.log(name + " (" + si + "): status " + r.status + ", " + r.size + " characters in " + (Date.now() - t) + " ms, " + m.length + " games, status " + top(st, 6) + ", with periods.ft " + m.filter((x) => x.periods && x.periods.ft).length + ", with result " + m.filter((x) => x.result && x.result.home != null).length + ", keys " + Object.keys(d || {}).join(",") + (m.length ? "" : "; " + r.head)); const one = m.find((x) => x.result && x.result.home != null); if (one && shown++ < 2) console.log("  one: " + JSON.stringify(one).slice(0, 1500)); await rest(900); }
}
for (const [k, f] of [["past", past], ["season", season], ["sporty", sporty], ["soon", soon], ["cloudbet", cloudbet], ["radar", radar]]) if (on(k)) { console.log("\n## " + k); try { await f(); } catch (e) { console.log(k + " could not be read: " + ((e && e.message) || e) + ((e && e.cause && " (" + (e.cause.code || e.cause.message) + ")") || "")); } }
