/* Builder C: football UI parity in app/screens.js only (info overlay, AFDB usage badge,
   ResultsView lock/edge ordering, no PUSH in football). Made-up data, stub DOM, no network. */
import fs from "fs";
import vm from "vm";
let bad = 0;
const ok = (name, cond, extra) => { console.log((cond ? "ok   " : "FAIL ") + name + (cond || extra === undefined ? "" : " :: " + extra)); if (!cond) bad++; };

class El {
  constructor(tag) {
    this.tagName = String(tag || "div").toUpperCase(); this.children = []; this.style = { setProperty() {}, removeProperty() {}, getPropertyValue: () => "" };
    this.attrs = {}; this.listeners = {}; this.textContent = ""; this.innerHTML = ""; this.className = ""; this.id = ""; this.parentNode = null;
    const set = new Set();
    this.classList = { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c), toggle: (c, on) => { if (on === undefined ? !set.has(c) : on) set.add(c); else set.delete(c); } };
    this._set = set;
  }
  appendChild(c) { c.parentNode = this; this.children.push(c); return c; }
  insertBefore(c) { return this.appendChild(c); }
  setAttribute(k, v) { this.attrs[k] = String(v); if (k === "id") this.id = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  hasAttribute(k) { return k in this.attrs; }
  removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(k, f) { (this.listeners[k] = this.listeners[k] || []).push(f); }
  querySelector(sel) { return this._q && sel in this._q ? this._q[sel] : null; }
  querySelectorAll() { return []; }
  focus() { this.focused = true; }
  closest() { return null; }
}
const byId = {};
const docListeners = {};
const documentStub = {
  readyState: "complete", hidden: false, activeElement: null,
  documentElement: new El("html"), head: new El("head"), body: new El("body"),
  createElement: (t) => new El(t),
  querySelectorAll: () => [], querySelector: () => null,
  getElementById: (id) => byId[id] || null,
  addEventListener: (k, f) => { (docListeners[k] = docListeners[k] || []).push(f); },
};
documentStub.documentElement.style = { setProperty() {}, removeProperty() {}, getPropertyValue: () => "" };
let fetched = "";
const sandbox = {
  console, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
  document: documentStub, localStorage: { getItem: (k) => (/_mode$/.test(k) ? "all" : null), setItem() {} },
  navigator: {}, location: { protocol: "https:" }, innerWidth: 390, innerHeight: 800,
  addEventListener() {}, getComputedStyle: () => ({ display: "block", opacity: "1", position: "static", backgroundColor: "rgb(255,255,255)", visibility: "visible", overflowY: "visible" }),
  fetch: async (url) => { fetched = String(url); return { ok: true, json: async () => ({ ok: true, used: 12345, cap: 100000 }) }; },
  AbortSignal: { timeout: () => undefined },
  MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } },
};
sandbox.window = sandbox; sandbox.self = sandbox;
sandbox.ENGINE_LOCK_CFG = { base: "https://example.invalid" };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(new URL("../app/screens.js", import.meta.url), "utf8"), sandbox, { filename: "screens.js" });

/* --- ℹ️ info overlay (basketball Learning page parity) --- */
ok("info overlay API exists", !!(sandbox.fbInfo && sandbox.fbInfo.decorate && sandbox.fbInfo.show && sandbox.fbInfo.close));
if (sandbox.fbInfo) {
  const sec = new El("details"); sec.className = "sec";
  const title = new El("span"); title.textContent = "What is live now";
  const muted = new El("div"); muted.textContent = "Draw is in shadow.";
  const summary = new El("summary");
  sec._q = { ".sec-title": title, ".muted": muted, summary, ".fb-info-btn": null };
  const scope = { querySelectorAll: () => [sec] };
  sandbox.fbInfo.decorate(scope);
  const btn = summary.children.find((c) => c.className === "fb-info-btn");
  ok("ℹ️ button added to a learning section", !!btn && btn.textContent.includes("ℹ️"), JSON.stringify(summary.children.map((c) => c.className)));
  ok("ℹ️ button is labelled for the section", !!btn && /What is live now/.test(btn.getAttribute("aria-label") || ""));
  sandbox.fbInfo.decorate(scope); // second pass must not duplicate (app.js redraws the page)
  ok("ℹ️ button is not duplicated on redraw", summary.children.filter((c) => c.className === "fb-info-btn").length === 1);
  let stopped = false;
  if (btn && btn.listeners.click) btn.listeners.click[0]({ preventDefault() {}, stopPropagation() { stopped = true; } });
  const ov = documentStub.body.children.find((c) => c.id === "fbInfoOverlay");
  ok("info overlay opens from ℹ️ without toggling the section", !!ov && ov.classList.contains("open") && stopped);
  const flat = [];
  (function walk(e) { flat.push(e.textContent || ""); (e.children || []).forEach(walk); })(ov || new El("div"));
  ok("info overlay shows the section title and its own text", flat.join(" ").includes("What is live now") && flat.join(" ").includes("Draw is in shadow."), flat.join(" | "));
  sandbox.fbInfo.close();
  ok("info overlay closes", !!ov && !ov.classList.contains("open") && ov.getAttribute("aria-hidden") === "true");
}

/* --- AFDB usage badge: placeholder first, real count only from /usage/v1 --- */
ok("AFDB usage badge exists", !!(sandbox.AFDB && sandbox.AFDB.usageBadgeHtml && sandbox.AFDB.refreshUsage));
if (sandbox.AFDB && sandbox.AFDB.usageBadgeHtml) {
  ok("usage badge starts as a placeholder, no invented number", sandbox.AFDB.usageBadgeHtml().includes("…/100k"), sandbox.AFDB.usageBadgeHtml());
  await sandbox.AFDB.refreshUsage();
  ok("usage badge reads the worker usage route", fetched.endsWith("/usage/v1"), fetched);
  ok("usage badge shows the real count", sandbox.AFDB.usageBadgeHtml().includes("12k/100k"), sandbox.AFDB.usageBadgeHtml());
  const panel = new El("div"); byId.afdbPanel = panel; byId.afdbOverlay = new El("div");
  sandbox.AFDB.open();
  ok("usage badge is in the AFDB header", panel.innerHTML.includes('id="bbUsageBadge"') && panel.innerHTML.includes("12k/100k"));
  sandbox.AFDB.close();
}

/* --- ResultsView: lock first, then win chance, grade, finite edge; no PUSH in football --- */
const now = Date.now();
const row = (pick, extra) => Object.assign({ matchKey: "g1", t: now, league: "L", leagueLabel: "L", match: "A vs B", pick, actual: "1 - 1", status: "win", grade: "B", edge: 0.01, isLock: false, win: 0.5 }, extra);
const rows = [
  row("Draw", { win: 0.6, edge: 0.2 }),
  row("Correct Score 1-1", { win: 0.1, isLock: true, edge: 0 }),
  row("Correct Score 2-2", { win: 0.6, edge: Infinity, status: "push" }),
  row("Correct Score 0-0", { win: 0.6, edge: 0.05, isLock: "false" }),
];
sandbox.installResultsView({ storageKey: "t", rows: () => rows });
const built = sandbox.ResultsView._build();
const order = built[0].picks.map((p) => p.pick);
ok("lock pick comes first in Results", order[0] === "Correct Score 1-1", order.join(","));
ok("a truthy string is not a lock and a non-finite edge does not win the tiebreak",
  order.indexOf("Draw") < order.indexOf("Correct Score 0-0") && order.indexOf("Correct Score 0-0") < order.indexOf("Correct Score 2-2"), order.join(","));
const body = new El("div"); byId.rvBody = body; byId.rvLgPanel = new El("div");
sandbox.ResultsView.render();
ok("Results shows 🔒 only for the real lock", (body.innerHTML.match(/🔒/g) || []).length === 1);
ok("football Results never shows a PUSH badge or push count", !/PUSH|push/.test(body.innerHTML), body.innerHTML.slice(0, 400));
ok("a legacy push row is shown as VOID, not invented as a win/loss", body.innerHTML.includes("VOID"));

console.log(bad ? bad + " FAILED" : "ALL PASS");
process.exit(bad ? 1 : 0);
