/* LOCKED NOTE #43 (LOCKED #43): fixed for good, see LOCKED-NOTES.md. */
/* The look of the page is one text in all six engines: shared/look.js and shared/look.css. Whoever changes one of them changes it in all six, and this list too (the five others keep it in their own tests/shared-same.test.mjs). */
import fs from "node:fs"; import { createHash } from "node:crypto";
const SAME = {
  "learner-honest.js": "115604bde57808b3",
  "look.css": "32478d97c03f0c09",
  "look.js": "e0dd49b824183bdc",
  "match-list.js": "4da663fccb807356",
  "data-quality.js": "94f367516d0b32d1",
  "one-rule.js": "7f70465b1ecba475",
  "push-all.js": "542b988a6f60b6cb",
  "raid.js": "0892f5dbef2e2fa6",
  "slip-bangbet.js": "e00b5ee60c0b718e", /* LOCKED #51: in the page file but never used; booking is SportyBet only */
  "slip-mix.js": "7ec0a28605d15ed9", /* LOCKED #48 football-only: EV deleted, ranked by chance; other engines untouched */
  "slip-book.js": "d69115d4630dfaf0", /* LOCKED #48/#49/#51 football-only */
  "table-view.js": "7b47a3bc29ece8cc",
};
const page = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8"); let bad = 0;
for (const f of Object.keys(SAME)) { const t = fs.readFileSync(new URL("../shared/" + f, import.meta.url), "utf8"), h = createHash("sha256").update(t).digest("hex").slice(0, 16); if (h !== SAME[f]) { bad++; console.error("FAIL shared/" + f + " is not the text the other engines have: " + h); } if (!page.includes(t.trim())) { bad++; console.error("FAIL the page does not hold shared/" + f + " word for word"); } }
/* the tools that join, map and check are the same text too */
{ const TOOLS = { "tools/build.mjs": "dadcb899bf01f1d2", "tools/audit.mjs": "8c0fa12e9b56448d", "tests/parts.test.mjs": "7779e68493adac6d", "tools/locked-notes.mjs": "0477b49fedd8d0e8" }; for (const [f, p] of Object.entries(TOOLS)) if (createHash("sha256").update(fs.readFileSync(new URL("../" + f, import.meta.url))).digest("hex").slice(0, 16) !== p) { bad++; console.error(`FAIL ${f} is not the text the other engines have: change it in all six, then this line in all six`); } }
console.log("shared files: " + Object.keys(SAME).length + " checked, " + bad + " failed"); process.exit(bad ? 1 : 0);
