/* PART of index.html. */
  /* edge from what a stored pick actually carries: x = price, p = chance (there is no stored e) */
  function edgeOf(p) {
    if (!p || typeof p !== "object") return null;
    if (typeof p.e === "number" && isFinite(p.e)) return p.e;
    if (typeof p.x === "number" && isFinite(p.x) && p.x > 1 && typeof p.p === "number" && isFinite(p.p) && p.p > 0 && p.p < 1) return p.x * p.p + (p.voidP || 0) - 1;
    return null;
  }
