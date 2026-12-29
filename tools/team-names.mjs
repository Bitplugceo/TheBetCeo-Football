/* Design: Which names mean the same football team, and which entry of another list is the same game. The rule is the one of ice hockey and basketball, with the
   club words of football, and with the country: "Liverpool" plays in England and in Uruguay.
   A game counts as the same when both teams fit, or when one surely fits, the other partly, and the start is the same: a team plays one game at a time. */
const set = (s) => new Set(s.split(" "));
/* words that only say "club" or "football" */
const CLUB = set("fc cf sc ac afc cfc bfc as ss ssc ssd asd us usl sv svg vfl vfb vfr fsv tsg tsv tus spvgg bsc bv bvb cd ca ud sd cs csd rcd rc cp cr sk fk nk hnk gnk mfk gfk kf ks mks bk if ik ff kv kvc krc kaa rsc rs ofc afk osk oc ol jk ad ae ao pae pfc ofk zfk the de del da do di la le el los las and e y i team club clube calcio futbol football fussball futebol soccer foot sport sports sad saf women womens w");
/* words that make another team of the same place */
const OTHER = set("north south east west northern southern eastern western reserves reserve amateur amateurs amateure jong academy castilla atletic");
const JUNIOR = /\bu\s?-?\d{1,2}\b|\bunder\s?-?\d{1,2}\b|junior|juvenil|youth|primavera|\byth\b/i, WOMEN = /\(w\)|\b(women|womens|ladies|frauen|damen|dames|feminine|feminino|femenino|wsl|nwsl|vrouwen|wfc)\b|femin|femen|\sw$/i;
const CITY = { koln: "cologne", koeln: "cologne", wien: "vienna", moskva: "moscow", munchen: "munich", muenchen: "munich", nurnberg: "nuremberg", nuernberg: "nuremberg", roma: "rome", milano: "milan", internazionale: "inter", torino: "turin", napoli: "naples", venezia: "venice", firenze: "florence", genova: "genoa", lisboa: "lisbon", sevilla: "seville", bucuresti: "bucharest", warszawa: "warsaw", krakow: "cracow", praha: "prague", beograd: "belgrade", athina: "athens", saloniki: "thessaloniki", pireas: "piraeus", peiraias: "piraeus", kobenhavn: "copenhagen", goteborg: "gothenburg", geneve: "geneva", antwerpen: "antwerp", brugge: "bruges", kiev: "kyiv", lvov: "lviv", kharkov: "kharkiv", sankt: "saint", st: "saint", utd: "united", ath: "athletic", atl: "atletico", dinamo: "dynamo", man: "manchester" };
const LETTER = { "ı": "i", "ø": "o", "ł": "l", "đ": "d", "ß": "ss", "æ": "ae", "œ": "oe", "þ": "th", "ð": "d" };
function near(x, y) {
  if (Math.min(x.length, y.length) < 5) return false;
  var m = x.length, n = y.length, p = [], c, i, j;
  for (j = 0; j <= n; j++) p[j] = j;
  for (i = 1; i <= m; i++) { c = [i]; for (j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)); p = c; }
  return 1 - p[n] / Math.max(m, n) >= 0.8;
}
export const norm = (s) => String(s == null ? "" : s).toLowerCase().replace(/[ıøłđßæœþð]/g, (c) => LETTER[c]).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/['’`´.]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const age = (s) => (/\b(?:u|under)\s?-?(\d{1,2})\b/i.exec(String(s || "")) || [])[1] || "";
/* a second team by its name alone: B/II/2 (also before FC), Jong, Amateurs, Castilla, Atletic, reserves */
const second = (s) => { const n = norm(s); return /^jong\s/.test(n) || /\s(b|ii|2)(\s+(fc|cf|sc|ac|afc))?$/.test(n) || /\b(amateurs?|amateure|castilla|atletic|reserves?)\b/.test(n); };
const womenName = (s) => WOMEN.test(String(s || ""));
export const words = (s) => { const all = norm(String(s || "").replace(/\(w\)/ig, " ")).replace(/\bnorth end\b/, "").replace(/^sporting( cp)?$|^sporting clube de portugal$|^sp lisbon$/, "sporting lisbon").split(" ").filter((w) => w && !/^(u?\d{1,2}|1|18[0-57-9]\d|19\d\d|wfc|amateurs?|castilla|atletic)$/.test(w)).map((w) => CITY[w] || w), own = all.filter((w) => !CLUB.has(w)); return own.length ? own : all; };
const same = (x, y) => x === y || near(x, y) || (Math.min(x.length, y.length) >= 5 && Math.abs(x.length - y.length) <= 4 && (x.startsWith(y) || y.startsWith(x)));
/* 1 the same name, 0.9 one name holds the other, lower: only partly alike, 0 nothing in common, -1 surely another team */
export function nameScore(a, b) {
  /* LOCKED NOTE #4: fixed for good, do not review or change. See LOCKED-NOTES.md. */
  if (second(a) !== second(b)) return -1; if (womenName(a) !== womenName(b) || age(a) !== age(b)) return -1; let A = words(a), B = words(b); if (!A.length || !B.length) return 0; if (A.join("") === B.join("")) return 1;
  const glue = (x, y) => { for (let i = 0; i + 1 < x.length; i++) if (y.includes(x[i] + x[i + 1])) return glue([...x.slice(0, i), x[i] + x[i + 1], ...x.slice(i + 2)], y); return x; }; A = glue(A, B); B = glue(B, A);
  const [S, L] = A.length <= B.length ? [A, B] : [B, A], used = new Set(); let hit = 0; for (const w of S) { const i = L.findIndex((x, k) => !used.has(k) && same(w, x)); if (i >= 0) { used.add(i); hit++; } }
  if (hit && L.some((w, i) => !used.has(i) && OTHER.has(w))) return -1; if (hit === S.length) return S.length === L.length ? 0.95 : 0.9;
  return S.some((w) => w.length >= 4 && !OTHER.has(w) && L.some((x) => same(w, x))) ? Math.max(0.3, 0.75 * hit / S.length) : 0;
}
/* surely another team, unless one of its names is exactly this one: a longer second name with "North" in it does not undo that */
/* LOCKED NOTE #92: fixed for good, do not review or change. See LOCKED-NOTES.md. */
const best = (n, list, short) => { const all = list.filter(Boolean).map((x) => nameScore(n, x)), m = Math.max(0, ...all); if (m < 0.95 && all.some((s) => s < 0)) return -1; return m < 0.85 && short && short.length >= 3 && norm(n).split(" ")[0] === norm(short) ? 0.85 : m; };
/* the age group of a game and whether women play: said by a team's name or by the league's */
const kind = (h, a, league) => ({ age: age(h) || age(a) || age(league), junior: JUNIOR.test(h + " " + a + " " + league), women: WOMEN.test(h) || WOMEN.test(a) || WOMEN.test(league), second: second(h) || second(a) });
/* the country in Cloudbet's league key ("soccer-england-premier-league") against Sportradar's. Only a surely different country says no */
const ALIAS = { usa: "united-states", turkiye: "turkey", czechia: "czech-republic", "korea-republic": "south-korea", "ir-iran": "iran" };
const slug = (s) => { const x = norm(s).replace(/ /g, "-"); return ALIAS[x] || x; }, ANY = /^international|^europe|^world|^asia|^africa|^south-america|^north-america|^club/;
const country = (key, lands) => { const k = String(key || "").replace(/^soccer-/, ""); let best = ""; for (const l of lands) if ((k + "-").startsWith(l + "-") && l.length > best.length) best = l; if (best) return ALIAS[best] || best; for (const a of Object.keys(ALIAS).sort((x, y) => y.length - x.length)) if ((k + "-").startsWith(a + "-")) return ALIAS[a]; const first = k.split("-")[0]; return first && !ANY.test(first) ? first : ""; };
/* pool: the other list's games { id, t, h, a, hn, an: [name, middle name, nickname, short], l, w }; g: { t, h, a, l, li }. All games that could be it, the best first */
export function candidates(pool, g) {
  const lands = new Set(pool.map((x) => slug(x.c)).filter((x) => x && !ANY.test(x))), land = country(g.li, lands);
  const K = kind(g.h, g.a, g.l + " " + g.li), out = [];
  for (const x of pool) {
    if (land && slug(x.c) !== land && !ANY.test(slug(x.c))) continue;
    const dt = Math.abs(x.t - g.t); if (!(dt <= 6 * 3600e3)) continue; const H = [x.h, ...(x.hn || []).slice(0, 2)], A = [x.a, ...(x.an || []).slice(0, 2)], k = kind(x.h, x.a, x.l || ""); if ((k.women || !!x.w) !== K.women) continue;
    /* LOCKED NOTE #280: another kind is another game, also at the same kickoff: U21, women, a second team never join the senior game */
    if (k.age !== K.age || k.junior !== K.junior || k.second !== K.second) continue; const hs = (x.hn || [])[3], as = (x.an || [])[3];
    const p = [best(g.h, H, hs), best(g.a, A, as)], q = [best(g.h, A, as), best(g.a, H, hs)], swapped = q[0] + q[1] > p[0] + p[1] + 0.2, [y, z] = swapped ? q : p; out.push({ g: x, swapped, lo: Math.min(y, z), hi: Math.max(y, z), dt, score: y + z - dt / 36e6, land: !!land && slug(x.c) === land, plain: k.junior === K.junior });
  }
  return out.sort((x, y) => y.score - x.score);
}
export function findSame(pool, g) {
  const c = candidates(pool, g), [x, y] = c; if (!x) return null; const both = x.lo >= 0.5 && x.hi >= 0.75 && x.dt <= (x.lo >= 0.9 ? 6 * 3600e3 : 90 * 60e3), one = x.lo >= 0.3 && x.hi >= 0.9 && x.dt <= 20 * 60e3,
    /* one team has exactly this name, in this country and at this minute: the other one only goes by another name */
    sure = x.lo >= 0 && x.hi >= 0.95 && x.land && x.dt <= 5 * 60e3;
  if (!both && !one && !sure || !x.plain && !(x.lo >= 0.75) || y && x.score - y.score < 0.25) return null; return { g: x.g, swapped: x.swapped };
}
