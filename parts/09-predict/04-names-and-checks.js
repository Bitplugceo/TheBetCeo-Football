/* PART of index.html. */
  /* Owner's order of 30 Dec 2026: "let football output table match basketball too". The words of the other five engines, at one place: FT Total, a team's own total, FT Handicap, capitals.
     h and a are the names the page shows: "Team A" and "Team B" on Home, the teams themselves in Tracked Picks and Auto Parlay. The pick itself stays as the formula wrote it. */
  function marketName(m, pick, h, a) {
    pick = String(pick || ""); if (m === "ou") return "FT Total"; if (m === "tt") return (/^Home\b/.test(pick) ? h : a) + " Total"; if (m === "ah") return "FT Handicap";
    return m === "dc" ? (/^DNB\b/.test(pick) ? "Draw No Bet" : "Double Chance") : MARKET[m] || String(m || "NaN");
  }
  function pickName(m, pick, h, a) {
    pick = String(pick || ""); var x = /\b(Over|Under) (\d+(?:\.\d+)?)$/.exec(pick); if (x) return (x[1] + " " + x[2]).toUpperCase();
    if ((x = /^(Home|Away) ([+-]\d+(?:\.\d+)?)$/.exec(pick))) return TV.team(x[1] === "Home" ? h : a, Number(x[2])); if ((x = /^DNB (Home|Away)$/.exec(pick))) return x[1] === "Home" ? h : a; return pick.toUpperCase();
  }
  /* the 60% rule of the other engines on a pick of the formula: { no, form, h2h } */
  function checkOf(raw, d) { return F.check(raw, d, engineRule); }
  /* why a prediction with a price and a grade is not shown as a pick, or "": the league is paused, or (in Hard) the meetings or the last five games are against it */
  function against(raw, d) {
    if (d.why && d.why[0] === "league") return d.why[1]; if (!engineRule.hard()) return ""; var c = checkOf(raw, d); if (!c.no) return "";
    return c.no === "meetings" ? "the meetings are against the pick" : c.form && c.form.status === "FAIL" ? "the last five games are against the pick" : "the last five games of these teams are not known well enough";
  }
  /* the picks of a game, the strongest first: that one carries the lock, on Home and in Auto Parlay */
  function picksOf(raw, p) { return p.list.filter(function (d) { return d.ap && !against(raw, d); }).sort(function (a, b) { return (b.play ? 2 : b.rule ? 1 : 0) - (a.play ? 2 : a.rule ? 1 : 0) || b.chance - a.chance || (b.edge || 0) - (a.edge || 0); }); }
