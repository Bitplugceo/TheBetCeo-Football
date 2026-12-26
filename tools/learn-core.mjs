/* Design: The learner. It may move four numbers of the formula only (F.SETTINGS): rho, how strongly the score table counts, how much our ratings count beside the fair price,
   and a push on the draw. A change is looked for on the older 60% of the settled games and tested on the newer 40%, which the search never saw. It is taken only when it is
   better in both halves of those, by more than twice the error of the difference. One change at a time, and at least 200 new games between two changes. */
import F from "../shared/fb-formula.js"; export const LEARN = { min: 800, again: 200, steps: { rho: [-0.12, -0.09, -0.03, 0], table: [0, 0.5, 1.5], mix: [0.1, 0.2, 0.3], draw: [-0.06, -0.03, 0.03, 0.06] } };
const LL = (p) => -Math.log(Math.max(1e-6, p)), mean = (l) => l.reduce((a, b) => a + b, 0) / l.length, r5 = (x) => Math.round(x * 1e5) / 1e5;
/* how surprised a setting is by one result: the draw and the score together */
export function loss(x, s) { const c = F.chances({ fair: { k: "es", w: x.fw, t: x.ft }, rt: x.z2 || null }, s); if (!c) return null; const drawn = x.r[0] === x.r[1]; return LL(drawn ? c.w[1] : 1 - c.w[1]) + LL(c.c[F.scoreIndex(x.r[0], x.r[1])]); }
const compare = (rows, a, b) => { const d = rows.map((x) => loss(x, a) - loss(x, b)), m = mean(d), e = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, d.length - 1) / d.length); return { n: d.length, gain: r5(m), err: r5(e) }; };
/* rows: settled games with a fair price and a goal line, oldest first. state = { settings, at, seen, log } */
export function learn(rows, state, now) {
  const st = Object.assign({ settings: F.SETTINGS, seen: 0, log: [] }, state), cur = Object.assign({}, F.SETTINGS, st.settings), use = rows.filter((x) => Array.isArray(x.r) && (x.k === "es" || x.k === "cb") && x.fw && x.ft && x.ft[0] % 1 === 0.5), out = { v: 1, at: now, settings: cur, seen: st.seen, games: use.length, need: LEARN.min, log: st.log.slice(0, 60), tried: [] };
  if (use.length < LEARN.min) { out.say = "waiting: " + use.length + " of " + LEARN.min + " settled games with a fair price and a goal line"; return out; } if (st.seen && use.length - st.seen < LEARN.again) { out.say = "waiting for " + (LEARN.again - use.length + st.seen) + " more games after the last look"; out.tried = st.tried || []; return out; }
  const cut = Math.floor(use.length * 0.6), old = use.slice(0, cut), test = use.slice(cut), half = test.length >> 1, found = []; out.seen = use.length;
  for (const [k, l] of Object.entries(LEARN.steps)) for (const v of l) { if (v === cur[k]) continue; if (k === "mix" && old.filter((x) => x.z2).length < old.length * 0.5) continue; const next = Object.assign({}, cur, { [k]: v }); found.push(Object.assign({ k, to: v, next }, compare(old, cur, next))); }
  if (cur.mix) found.push(Object.assign({ k: "mix", to: 0, next: Object.assign({}, cur, { mix: 0 }) }, compare(old, cur, Object.assign({}, cur, { mix: 0 }))));
  found.sort((a, b) => b.gain - a.gain); out.tried = found.slice(0, 8).map((x) => ({ k: x.k, to: x.to, gain: x.gain, err: x.err })); const best = found[0]; if (!best || !(best.gain > 0)) { out.say = "nothing is better than what is used now"; return out; }
  /* LOCKED NOTE #15: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  const all = compare(test, cur, best.next), a = compare(test.slice(0, half), cur, best.next), b = compare(test.slice(half), cur, best.next), yes = a.gain > 0 && b.gain > 0 && all.gain > 2 * all.err; out.test = { k: best.k, to: best.to, all, a, b, yes };
  if (yes) { out.settings = Object.assign({}, best.next, { v: (cur.v || 1) + 1 }); out.log.unshift({ at: now, k: best.k, from: cur[best.k], to: best.to, gain: all.gain, err: all.err, games: test.length, v: out.settings.v }); out.say = "changed " + best.k + " from " + cur[best.k] + " to " + best.to; } else out.say = "the best idea (" + best.k + " " + best.to + ") did not hold on the newer games, so nothing was changed"; return out;
}
