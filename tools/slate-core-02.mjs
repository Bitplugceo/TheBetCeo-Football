/* Split part 2 of 2 of tools/slate-core.mjs (maximum-split pilot; behaviour unchanged). */
import F from "../shared/fb-formula.js";
import { r4 } from "./slate-core-01.mjs";
/* how a pick did against the last fair price: + is better than the price the market ended at */
export const marketOf = (m) => (F.MARKETS.includes(m) ? m : m.slice(1)); /* brain legs are bou/bbtts/...; plain btts is a market */
export function beat(row, m) { const x = row[m], L = row.last; if (!x || !L || !L.mk) return null; const key = marketOf(m), p = L.mk[key] && L.mk[key][x.pick]; return p > 0 ? r4(x.x * p - 1) : null; }
export const outcome = (row, m) => F.settle(marketOf(m), row[m] && row[m].pick, row.r);
