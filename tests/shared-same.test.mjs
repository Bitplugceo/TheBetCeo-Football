/* The look of the page is one text in all six engines: shared/look.js and shared/look.css. Whoever changes one of them changes it in all six, and this list too (the five others keep it in their own tests/shared-same.test.mjs). */
import fs from "node:fs"; import { createHash } from "node:crypto";
const SAME = {
  "look.css": "7d63a6bc902b3bde",
  "look.js": "1f2ff7973e27e08e",
};
const page = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8"); let bad = 0;
for (const f of Object.keys(SAME)) { const t = fs.readFileSync(new URL("../shared/" + f, import.meta.url), "utf8"), h = createHash("sha256").update(t).digest("hex").slice(0, 16); if (h !== SAME[f]) { bad++; console.error("FAIL shared/" + f + " is not the text the other engines have: " + h); } if (!page.includes(t.trim())) { bad++; console.error("FAIL the page does not hold shared/" + f + " word for word"); } }
/* the tools that join, map and check are the same text too */
{ const TOOLS = { "tools/build.mjs": "99f80e7c0ba179b4", "tools/audit.mjs": "f616f3450325b723", "tests/parts.test.mjs": "710cc3c15cc87b76", "tools/locked-notes.mjs": "f7b1915fb9f60359" }; for (const [f, p] of Object.entries(TOOLS)) if (createHash("sha256").update(fs.readFileSync(new URL("../" + f, import.meta.url))).digest("hex").slice(0, 16) !== p) { bad++; console.error(`FAIL ${f} is not the text the other engines have: change it in all six, then this line in all six`); } }
console.log("shared files: " + Object.keys(SAME).length + " checked, " + bad + " failed"); process.exit(bad ? 1 : 0);
