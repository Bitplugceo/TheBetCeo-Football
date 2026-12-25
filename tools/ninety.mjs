/* LOCKED INPUT FILE. Owner order (21 Dec 2026): this code fetches or reads stats, fixtures or market lines. No AI model or developer may
   change, rename, refactor or "fix" it unless the owner asks for that change in their own words.
   tests/locked-inputs.test.mjs fails, and the worker is not deployed, when it is changed. */
/* Design: The score that counts. Every football bet here is on ninety minutes, but the lists give the final score, extra time and penalties included. Sportradar keeps
   the ninety minutes apart ("ft"). Without it, a game that went into extra time has no result here: a wrong score is worse than none. */
import { ENDED, EXTRA, VOID } from "../worker/lines-sport.js";
const whole = (x) => x != null && String(x).trim() !== "" && Number.isInteger(Number(x)) && Number(x) >= 0, pair = (x) => (x && whole(x.home) && whole(x.away) ? [Number(x.home), Number(x.away)] : null);
/* { void } | { ft: [home, away], ht, end, extra } | { wait: why } */
export function ninety(m) {
  const s = m && m.status && m.status._id != null ? Number(m.status._id) : null, p = (m && m.periods) || {}, ft = pair(p.ft), end = pair(m && m.result);
  if (VOID.includes(s)) return { void: s }; if (!ENDED.includes(s)) return { wait: s };
  /* LOCKED NOTE #1: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  if (EXTRA.includes(s)) return ft ? { ft, ht: pair(p.p1) || undefined, end: end || undefined, extra: s } : { wait: s };
  return ft || end ? { ft: ft || end, ht: pair(p.p1) || undefined } : { wait: s };
}
