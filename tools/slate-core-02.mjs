/* Split part 2 of 2 of tools/slate-core.mjs (maximum-split pilot; behaviour unchanged). */
import F from "../shared/fb-formula.js";
import { r4 } from "./slate-core-01.mjs";
/* CLV/closing deleted (LOCKED #48): no beat-the-close measure stands here. */
export const marketOf = (m) => (F.MARKETS.includes(m) ? m : m.slice(1));
export const outcome = (row, m) => F.settle(marketOf(m), row[m] && row[m].pick, row.r);
