/* Design: The learner. It may move the formula's numbers only (F.SETTINGS): rho, table strength, ratings mix, draw-probability
   calibration, and the form/venue/H2H weight (0 until proven here). A change is looked for on the older 60% of the settled games and tested on the newer 40%, which the search never saw. It is taken only when it is
   better in both halves of those, by more than twice the error of the difference. One change at a time, and at least 200 new games between two changes. */
import F from "../shared/fb-formula.js"; export const LEARN = { min: 800, again: 200, steps: { rho: [-0.12, -0.09, -0.03, 0, -0.06], table: [0, 0.5, 1.5, 1], mix: [0.1, 0.2, 0.3], draw: [-0.06, -0.03, 0.03, 0.06, 0], form: [0.05, 0.1, 0.2, 0] } };
const LL = (p) => -Math.log(Math.max(1e-6, p)), mean = (l) => l.reduce((a, b) => a + b, 0) / l.length, r5 = (x) => Math.round(x * 1e5) / 1e5;
/* how surprised a setting is by one result, over the five markets' own outcomes:
   home/draw/away (double chance, DNB, handicap), over 2.5, both scored, each team over 1.5 */
export function loss(x, s) { if (x.odd || (Array.isArray(x.fn) && x.fn.some((n) => !(Number.isInteger(n) && n >= 5 && n <= 10)))) return null;
  const p = F.predict({ t: (x.t || 0) + 36e5, h: "H", a: "A", l: "", c: "", li: "", fn: [10, 10], fo: x.fo || null, ve: x.ve || null, me: x.me || null,
    fair: { k: "es", at: x.t || 0, w: x.fw, t: x.ft }, rt: Array.isArray(x.z2) && x.z2.length === 2 ? x.z2 : null }, s, null, x.t || 0);
  if (!p.ok) return null; const [h, a] = x.r, opt = (m, pick) => p.markets[m].options.find((o) => o.pick === pick).chance;
  return LL(p.w[h > a ? 0 : h === a ? 1 : 2]) + LL(h + a > 2.5 ? opt("ou", "Over 2.5") : opt("ou", "Under 2.5"))
    + LL(h > 0 && a > 0 ? opt("btts", "Yes") : opt("btts", "No"))
    + LL(h > 1.5 ? opt("tt", "Home Over 1.5") : opt("tt", "Home Under 1.5"))
    + LL(a > 1.5 ? opt("tt", "Away Over 1.5") : opt("tt", "Away Under 1.5"));
}
const compare = (rows, a, b) => { const d = rows.map((x) => { const u = loss(x, a), v = loss(x, b); return u === null || v === null ? null : u - v; }).filter((x) => x !== null), m = mean(d), e = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, d.length - 1) / d.length); return { n: d.length, gain: r5(m), err: r5(e) }; };
/* rows: settled games with a fair price and a goal line, oldest first. state = { settings, at, seen, log } */
export function learn(rows, state, now) {
  const st = Object.assign({ settings: F.SETTINGS, seen: 0, log: [] }, state), cur = F.cleanSettings(st.settings), use = rows.filter((x) => Array.isArray(x.r) && (x.k === "es" || x.k === "cb") && x.fw && x.ft && x.ft[0] % 1 === 0.5), out = { v: 1, at: now, settings: cur, seen: st.seen, games: use.length, need: LEARN.min, log: st.log.slice(0, 60), tried: [] };
  /* LOCKED NOTE #276: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  /* Brain shadow: a frozen candidate changes no live pick. Only games after the freeze judge it. */
  if (st.candidate && st.candidate.settings && (st.candidate.baseV||1)===(cur.v||1) && Number.isFinite(st.candidate.frozenAt) && st.candidate.frozenAt > 0 && st.candidate.frozenAt <= now) { const c = st.candidate, next = F.cleanSettings(Object.assign({}, cur, { [c.k]: c.to })), fwd = use.filter((x) => x.t > c.frozenAt), half = fwd.length >> 1;
    out.candidate = c; out.brain = { state: "TESTING", k: c.k, from: c.from, to: c.to, frozenAt: c.frozenAt, games: fwd.length, need: 400 };
    if (fwd.length >= 200) { const all = compare(fwd, cur, next); out.brain.gain = all.gain; out.brain.err = all.err;
      if (all.gain < -2 * all.err) { delete out.candidate; out.brain.state = "REJECTED"; out.seen = use.length; out.log.unshift({ at: now, k: c.k, from: c.from, to: c.to, gain: all.gain, err: all.err, games: fwd.length, brain: "rejected" }); out.say = "brain shadow rejected " + c.k + " " + c.to + " on " + fwd.length + " forward games; live settings unchanged"; return out; }
      if (fwd.length >= 400) { const a = compare(fwd.slice(0, half), cur, next), b = compare(fwd.slice(half), cur, next);
        if (a.gain > 0 && b.gain > 0 && all.gain > 2 * all.err) { delete out.candidate; out.settings = Object.assign({}, next, { v: (cur.v || 1) + 1 }); out.brain.state = "PROVEN"; out.seen = use.length; out.log.unshift({ at: now, k: c.k, from: c.from, to: c.to, gain: all.gain, err: all.err, games: fwd.length, v: out.settings.v, brain: "proven" }); out.say = "brain shadow proved " + c.k + " from " + c.from + " to " + c.to + " on " + fwd.length + " forward games; now live"; return out; } } }
    if (fwd.length >= 800) { delete out.candidate; out.brain.state = "REJECTED"; out.seen = use.length; out.say = "brain shadow expired unproven after " + fwd.length + " forward games; live settings unchanged"; return out; }
    out.say = "brain shadow testing " + c.k + " " + c.from + " to " + c.to + ": " + fwd.length + " of 400 forward games; it changes no pick you see"; return out; }
  if (use.length < LEARN.min) { out.say = "waiting: " + use.length + " of " + LEARN.min + " settled games with a fair price and a goal line"; return out; } if (st.seen && use.length - st.seen < LEARN.again) { out.say = "waiting for " + (LEARN.again - use.length + st.seen) + " more games after the last look"; out.tried = st.tried || []; return out; }
  const cut = Math.floor(use.length * 0.6), old = use.slice(0, cut), test = use.slice(cut), half = test.length >> 1, found = []; out.seen = use.length;
  for (const [k, l] of Object.entries(LEARN.steps)) for (const v of l) { if (v === cur[k]) continue; if (k === "mix" && (old.filter((x) => x.z2).length < old.length * 0.5 || test.filter((x) => x.z2).length < test.length * 0.5)) continue; if (k === "form" && (old.filter((x) => x.fo).length < old.length * 0.5 || test.filter((x) => x.fo).length < test.length * 0.5)) continue; const next = Object.assign({}, cur, { [k]: v }); found.push(Object.assign({ k, to: v, next }, compare(old, cur, next))); }
  if (cur.mix) found.push(Object.assign({ k: "mix", to: 0, next: Object.assign({}, cur, { mix: 0 }) }, compare(old, cur, Object.assign({}, cur, { mix: 0 }))));
  found.sort((a, b) => b.gain - a.gain); out.tried = found.slice(0, 8).map((x) => ({ k: x.k, to: x.to, gain: x.gain, err: x.err })); const best = found[0]; if (!best || !(best.gain > 0)) { out.say = "nothing is better than what is used now"; return out; }
  /* LOCKED NOTE #15: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  const all = compare(test, cur, best.next), a = compare(test.slice(0, half), cur, best.next), b = compare(test.slice(half), cur, best.next), yes = a.gain > 0 && b.gain > 0 && all.gain > 2 * all.err; out.test = { k: best.k, to: best.to, all, a, b, yes };
  if (yes) { out.candidate = { settings: best.next, k: best.k, from: cur[best.k], to: best.to, frozenAt: now, baseV: cur.v || 1, holdout: all }; out.brain = { state: "TESTING", k: best.k, from: cur[best.k], to: best.to, frozenAt: now, games: 0, need: 400 }; out.say = "brain shadow frozen: " + best.k + " " + cur[best.k] + " to " + best.to + " tests beside the live engine and changes no pick you see"; } else out.say = "the best idea (" + best.k + " " + best.to + ") did not hold on the newer games, so nothing was changed"; return out;
}
