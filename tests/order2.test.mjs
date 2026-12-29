/* LOCKED NOTES: LOCKED NOTE #320 (LOCKED #320), LOCKED NOTE #321 (LOCKED #321) */
/* The checks for the owner's order of 29 December 2026. Each one runs the engine's own code on made-up data; nothing is fetched. */
import fs from "node:fs";
const file = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), page = file("index.html");
let good = 0, bad = 0; const same = (n, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) good++; else { bad++; console.log("  FAIL " + n + "\n    got  " + JSON.stringify(a) + "\n    want " + JSON.stringify(b)); } };
const group = async (n, f) => { try { await f(); } catch (e) { bad++; console.log("  FAIL " + n + " threw " + (e && e.stack || e)); } };
await group("games used, siren line", async () => { const { createRequire } = await import("node:module"), G = createRequire(import.meta.url)("../shared/games-used.js"); G.show({}, { sides: [{ name: "Alpha", rows: [] }], marks: { a: { all: 6 } } });
  same("the engine still knows the games, the page has no list", [/Alpha/.test(G.known()), G.label("aFTScored", 10, 10), (G.show(null), G.known())], [true, "6/10 THIS SEASON + 4 OLDER", ""]); same("no such list and no siren line on the page", [/id\s*=\s*"gamesUsed"/.test(page), /double-tap again/.test(page)], [false, false]); });
/* CHECKS */
console.log("the order of 29 December: " + good + " passed, " + bad + " failed"); process.exit(bad ? 1 : 0);
