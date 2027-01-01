/* LOCKED #48: closing-price comparison deleted. The free result files of football-data.co.uk stay only as
   results for calibration; their price columns are parsed for shape but never compared or used in a decision. */
export const DIVS = { E0: "England", E1: "England", E2: "England", E3: "England", EC: "England", SC0: "Scotland", SC1: "Scotland", SC2: "Scotland", SC3: "Scotland", D1: "Germany", D2: "Germany", I1: "Italy", I2: "Italy", SP1: "Spain", SP2: "Spain", F1: "France", F2: "France", N1: "Netherlands", B1: "Belgium", P1: "Portugal", T1: "Turkey", G1: "Greece" }, LATE_MS = 3 * 3600e3;
/* the folder of a season: July 2026 to June 2027 is 2627 */
export const season = (ms) => { const d = new Date(ms), y = d.getUTCFullYear() - (d.getUTCMonth() < 6 ? 1 : 0); return String(y % 100).padStart(2, "0") + String((y + 1) % 100).padStart(2, "0"); };
/* the file's times are British: summer time is one hour ahead of UTC */
export function british(date, time) { const [d, m, y] = String(date).split("/").map(Number), [h, i] = String(time || "").split(":").map(Number); if (!(y > 2000) || !(h >= 0)) return NaN; const t = Date.UTC(y, m - 1, d, h, i || 0), shown = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", hourCycle: "h23" }).format(t)); return t - ((shown - new Date(t).getUTCHours() + 24) % 24) * 36e5; }
export function parse(csv, land) {
  const rows = String(csv).replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean).map((r) => r.split(",")), at = (k) => rows[0].indexOf(k), P = (r, ks) => { const x = ks.map((k) => Math.round(1000 * Number(r[at(k)]))); return x.every((v) => v > 1000) ? x : null; }; if (!rows.length || at("HomeTeam") < 0 || at("FTHG") < 0) return [];
  return rows.slice(1).map((r) => ({ t: british(r[at("Date")], r[at("Time")]), h: r[at("HomeTeam")], a: r[at("AwayTeam")], l: "", li: "soccer-" + land.toLowerCase() + "-x", ft: [r[at("FTHG")], r[at("FTAG")]].every((x) => /^\d{1,2}$/.test(String(x).trim())) ? [Number(r[at("FTHG")]), Number(r[at("FTAG")])] : null, ex: P(r, ["BFECH", "BFECD", "BFECA"]), ou: P(r, ["AvgC>2.5", "AvgC<2.5"]), avg: P(r, ["AvgCH", "AvgCD", "AvgCA"]) })).filter((x) => x.t > 0 && x.ft && (x.ex || x.avg));
}
export async function readFiles(now, get = (u) => fetch(u, { signal: AbortSignal.timeout(20000) })) {
  const rows = []; let files = 0; for (const seas of [season(now), season(now - 365.25 * 864e5)]) for (const [d, land] of Object.entries(DIVS)) try { const r = await get("https://www.football-data.co.uk/mmz4281/" + seas + "/" + d + ".csv"); if (!r.ok) continue; const x = parse(await r.text(), land); if (x.length) { files++; rows.push(...x); } } catch (_e) { /* that league waits a week */ } return { rows, files };
}
