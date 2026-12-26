/* Design: Fair chances of every score from the prices of home, draw, away and one goal line, for a bookmaker that shows no correct-score prices (ESPN). Two goal numbers
   are looked for that give the bookmaker's own home and over chance; the draw counts a quarter as much, or fully without a goal line. The grid is Poisson with the low
   scores corrected (rho -0.06) and the table below, measured on 197,915 past games (football plan, part 5). It is built for the report and makes no pick. */
const N = 11, RHO = -0.06, FACT = Array.from({ length: N }, (_, i) => { let f = 1; for (let k = 2; k <= i; k++) f *= k; return f; }), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const TABLE = [[0.96, 1.01, 0.93, 0.94, 0.95], [1.05, 1.02, 1.03, 0.97, 0.95], [0.94, 1.08, 1.14, 1.05, 0.93], [0.94, 0.97, 1.12, 1.16, 1.02], [0.88, 0.93, 0.98, 1.08, 1.12]];
/* g[home][away] */
export function grid(H, A, table) {
  const l = clamp(H, 0.05, 7), m = clamp(A, 0.05, 7), p = FACT.map((f, i) => Math.exp(-l) * l ** i / f), q = FACT.map((f, i) => Math.exp(-m) * m ** i / f), g = p.map((x) => q.map((y) => x * y));
  g[0][0] *= Math.max(1 - l * m * RHO, 0.05); g[0][1] *= Math.max(1 + l * RHO, 0.05); g[1][0] *= Math.max(1 + m * RHO, 0.05); g[1][1] *= 1 - RHO;
  if (table) table.forEach((r, h) => r.forEach((x, a) => { g[h][a] *= x; })); const s = g.flat().reduce((a, b) => a + b, 0); return g.map((r) => r.map((x) => x / s));
}
/* [draw, home, more goals than the line] */
function sums(g, line) { let d = 0, h = 0, o = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = g[i][j]; if (i === j) d += x; else if (i > j) h += x; if (i + j > line) o += x; } return [d, h, o]; }
/* w: fair [home, draw, away]; over: fair chance of more goals than line, or null */
export function goals(w, line = null, over = null) {
  const has = over !== null && line !== null, want = [w[1], w[0], has ? over : 0], W = [has ? 0.25 : 1, 1, has ? 1 : 0], f = (T, D) => sums(grid(Math.max((T + D) / 2, 0.08), Math.max((T - D) / 2, 0.08)), has ? line : 2.5); let T = 2.6, D = 0.3;
  for (let k = 0; k < 14; k++) {
    const z = f(T, D), a = f(T + 0.02, D).map((x, i) => (x - z[i]) / 0.02), b = f(T, D + 0.02).map((x, i) => (x - z[i]) / 0.02), e = want.map((x, i) => x - z[i]), S = (x, y) => W.reduce((s, v, i) => s + v * x[i] * y[i], 0), aa = S(a, a) + 1e-6, bb = S(b, b) + 1e-6, ab = S(a, b), ea = S(a, e), eb = S(b, e), det = aa * bb - ab * ab;
    T = clamp(T + clamp((bb * ea - ab * eb) / det, -0.8, 0.8), 0.6, 7); D = clamp(D + clamp((aa * eb - ab * ea) / det, -0.8, 0.8), 0.1 - T, T - 0.1);
  }
  return [(T + D) / 2, (T - D) / 2];
}
/* the 25 scores 0:0 1:0 ... 4:4 in the order of the day files, then every other score together */
export function scoreChances(w, line, over) { const g = grid(...goals(w, line, over), TABLE), c = Array.from({ length: 25 }, (_, i) => g[i % 5][Math.floor(i / 5)]); return c.concat(1 - c.reduce((a, b) => a + b, 0)); }
