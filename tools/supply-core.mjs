/* Design: Supply wiring (owner: fix everything, free only, live-immediately). The pieces the
   formula already knew how to read but nothing supplied: alternate ladder -> g.alt,
   calibration fitted rows -> settings.calib, context inputs (rest/congestion from the
   last-5 form already stored; neutral/weather/injuries labelled unknown/placeholder
   when not supplied, never guessed), evidence retention. SportyBet-listed only:
   Bangbet fills a price inside the SportyBet list, never introduces a line. Price is
   carried for the rule only, never shown (receipts carry no price). */
import F from "../shared/fb-formula.js";
const MIN = 6e4, DAY = 864e5;
/* stored ladder: book.ol = [minute, [[line, over x1000, under x1000], ...]] (lines-core).
   Only lines SportyBet listed (fresh within RULE.fresh of the snapshot) become g.alt;
   for each, the newest fresh price of SportyBet/Bangbet fills it. AH/TT alternate
   lines are not stored by the recorder, so they stay a labelled placeholder. */
export function altFromBooks(g, at) {
  const min = Math.floor(at / MIN), fresh = (b) => b && Array.isArray(b.ol) && b.ol[0] <= min && min - b.ol[0] <= F.RULE.fresh ? b.ol : null;
  const sb = fresh(g && g.sb), bb = fresh(g && g.bb), out = [];
  if (sb) for (const [line, over, under] of sb[1] || []) {
    if (!isFinite(line) || line === 2.5) continue; /* 2.5 is the main line, already an option */
    const fill = bb && (bb[1] || []).find((x) => x[0] === line), useBb = fill && bb[0] > sb[0];
    const o = useBb ? fill[1] : over, u = useBb ? fill[2] : under, by = useBb ? "bb" : "sb", when = (useBb ? bb[0] : sb[0]) * MIN;
    if (o > 1000) out.push({ market: "ou", pick: "Over " + line, line, price: o / 1000, by, at: when, sporty: true });
    if (u > 1000) out.push({ market: "ou", pick: "Under " + line, line, price: u / 1000, by, at: when, sporty: true });
  }
  return { alt: out, altSupply: { ou: sb ? "ladder_wired" : "placeholder_no_fresh_sportybet_ladder", ah: "placeholder_not_stored", tt: "placeholder_not_stored" } };
}
/* context from what is already stored: form entries [minute, ...] last-5 only.
   Unknown stays unknown (wider interval in predict), never padded or guessed. */
export function contextOf(g) {
  const fo = g && Array.isArray(g.fo) ? g.fo.map((l) => (Array.isArray(l) ? l.slice(0, 5) : [])) : [[], []];
  const rest = fo.map((l) => { const t0 = l[0] && l[0][0]; return isFinite(t0) && isFinite(g.t) && g.t / MIN > t0 ? Math.round((g.t / MIN - t0) / 1440) : null; });
  const cong = fo.map((l) => isFinite(g.t) ? l.filter((x) => isFinite(x[0]) && g.t / MIN - x[0] <= 14 * 1440).length : null);
  return { restDays: rest, congestion14: cong, congestionCapped: "last5_only",
    neutral: g && g.neutral === true ? true : g && g.neutral === false ? false : "unknown",
    weather: g && g.weather && g.weather.state === "ok" ? g.weather : { state: "unknown", why: "no venue coordinates stored; MET fetch wired, not guessed" },
    injuries: "placeholder_not_checked" /* no manual work, no free lawful breadth source: absent, wider */ };
}
/* calibration fitted rows producer: settled record rows (compact shape) -> per-market
   Platt rows {p,y}. Only settled, non-void legs with known min-4 form count; fit on
   the older 70%, kept only if it does not worsen log-loss on the newer 30%. */
export function calibrationRows(rows) {
  const out = Object.fromEntries(F.MARKETS.map((m) => [m, []]));
  for (const r of [...(rows || [])].sort((a, b) => a.t - b.t)) {
    if (!Array.isArray(r.r)) continue;
    if (Array.isArray(r.fn) && r.fn.some((n) => !(Number.isInteger(n) && n >= 4 && n <= 5))) continue; /* last-5/min4 */
    for (const m of F.MARKETS) { const leg = r[m]; if (leg && leg.p > 0 && leg.p < 1 && !leg.void && typeof leg.won === "boolean") out[m].push({ p: leg.p, y: leg.won ? 1 : 0, t: r.t }); }
  }
  return out;
}
const ll = (rows, c) => rows.reduce((s, r) => { const z = Math.log(r.p / (1 - r.p)), q = 1 / (1 + Math.exp(-(c.a + c.b * z))); return s - Math.log(Math.max(1e-6, r.y ? q : 1 - q)); }, 0) / Math.max(1, rows.length);
export function calibrationSettings(rows) {
  const by = calibrationRows(rows), calib = {}, report = {};
  for (const m of F.MARKETS) {
    const l = by[m], cut = Math.floor(l.length * 0.7), fit = F.fitCalibration(l.slice(0, cut)), test = l.slice(cut);
    if (fit.state !== "fitted" || test.length < 30) { report[m] = { n: l.length, state: "identity_thin" }; continue; }
    if (ll(test, fit) > ll(test, { a: 0, b: 1 })) { report[m] = { n: l.length, state: "identity_rejected_holdout" }; continue; }
    calib[m] = { a: fit.a, b: fit.b }; report[m] = { n: l.length, state: "fitted", a: fit.a, b: fit.b };
  }
  return { calib, report, state: Object.keys(calib).length ? "fitted_some" : "identity_thin", note: "rows are settled price-rule legs only (selection-biased, labelled); holdout-gated" };
}
export const pruneEvidence = (rows, now) => (rows || []).filter((r) => r && isFinite(r.t) && now - r.t <= F.RETENTION.predictions * DAY);
export const supplyState = (games, settings, freeState, now) => ({ v: 1, at: now, schedule: "engine-job on the existing clock (hourly + every-ten); calibration in past-job learner (daily)",
  alt: { games: games.filter((g) => g.alt && g.alt.length).length, lines: games.reduce((s, g) => s + (g.alt ? g.alt.length : 0), 0), ah: "placeholder_not_stored", tt: "placeholder_not_stored" },
  calibration: settings && settings.calib && Object.keys(settings.calib).length ? { state: "fitted_some", markets: Object.keys(settings.calib) } : { state: "identity_thin" },
  context: { restKnown: games.filter((g) => g.context && g.context.restDays.some((x) => x !== null)).length, weatherOk: games.filter((g) => g.context && g.context.weather.state === "ok").length, weather: "unknown_without_venue_coords", injuries: "placeholder_not_checked", neutral: "unknown_unless_supplied" },
  freeSources: freeState || {}, retention: F.RETENTION });
