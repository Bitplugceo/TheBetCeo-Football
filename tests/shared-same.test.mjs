/* The look of the page is one text in all six engines: shared/look.js and shared/look.css. Whoever changes one of them changes it in all six, and this list too (the five others keep it in their own tests/shared-same.test.mjs). */
import fs from "node:fs"; import { createHash } from "node:crypto";
const SAME = {
  "look.css": "a377520f96eeb9c8",
  "look.js": "870fe0a33107801d",
};
const page = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8"); let bad = 0;
for (const f of Object.keys(SAME)) { const t = fs.readFileSync(new URL("../shared/" + f, import.meta.url), "utf8"), h = createHash("sha256").update(t).digest("hex").slice(0, 16); if (h !== SAME[f]) { bad++; console.error("FAIL shared/" + f + " is not the text the other engines have: " + h); } if (!page.includes(t.trim())) { bad++; console.error("FAIL the page does not hold shared/" + f + " word for word"); } }
console.log("shared files: " + Object.keys(SAME).length + " checked, " + bad + " failed"); process.exit(bad ? 1 : 0);
