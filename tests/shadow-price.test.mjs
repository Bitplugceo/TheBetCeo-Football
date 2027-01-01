/* LOCKED #48: shadow price deleted. No price is fetched or kept for a pick. */
import fs from "fs";
let pass = 0, fail = 0; const ok = (n, c) => { if (c) pass++; else { fail++; console.log("FAIL " + n); } };
const job = fs.readFileSync(new URL("../tools/engine-job.mjs", import.meta.url), "utf8");
const books = fs.readFileSync(new URL("../worker/books-03.js", import.meta.url), "utf8");
ok("no shadowAsks in the hourly job", !/shadowAsks|shadowPrices|shadowPrice/.test(job));
ok("no shadow price in the worker", !/export function shadowPrice|export async function shadowPrices|shadowTell/.test(books));
console.log(`shadow price tests: ${pass} passed, ${fail} failed`); if (fail) process.exit(1);
