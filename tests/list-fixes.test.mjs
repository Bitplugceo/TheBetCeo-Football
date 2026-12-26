/* Checks for the fixes made from the owner's list of 2,475 issues ("Audit issue N" in LOCKED-NOTES.md). Made-up data only, nothing is sent anywhere. */
/* LOCKED NOTE #56 (LOCKED #56): issue 421, the leagues you chose in Results. */
/* LOCKED NOTE #55 (LOCKED #55): issue 418, a result that was called too early. */
/* LOCKED NOTE #54 (LOCKED #54): issue 383, the league list: search and letters. */
/* LOCKED NOTE #53 (LOCKED #53): issue 347, a late job that could not be started. */
/* LOCKED NOTE #52 (LOCKED #52): issue 342, the last column in Results. */
/* LOCKED NOTE #51 (LOCKED #51): issue 315, a pick that goes to a whole line. */
/* LOCKED NOTE #50 (LOCKED #50): issue 314, a slip of games that were all refused before. */
/* LOCKED NOTE #49 (LOCKED #49): issue 307, a new key for notifications. */
/* LOCKED NOTE #48 (LOCKED #48): issue 278, the line under the title of the PIN screen. */
/* LOCKED NOTE #47 (LOCKED #47): issue 277, the number of the formula. */
/* LOCKED NOTE #46 (LOCKED #46): issue 275, the look at the server after a deploy. */
/* LOCKED NOTE #45 (LOCKED #45): issue 274, a raid whose first repair still runs. */
/* LOCKED NOTE #44 (LOCKED #44): issue 268, the recorder that cannot read its own notes. */
/* LOCKED NOTE #43 (LOCKED #43): issue 225, a day without games. */
/* LOCKED NOTE #42 (LOCKED #42): issue 217, the notification part of the page. */
/* LOCKED NOTE #41 (LOCKED #41): issue 208, requests of the server that hang. */
/* LOCKED NOTE #40 (LOCKED #40): issue 207, a damaged push file. */
/* LOCKED NOTE #39 (LOCKED #39): issue 1, no zoom on a tap. */
/* LOCKED NOTE #38 (LOCKED #38): issue 13, the battery of Engine Health. */
/* LOCKED NOTE #37 (LOCKED #37): issue 12, the big table on a phone. */
import fs from "node:fs";
const file = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const html = file("index.html");
let good = 0, bad = 0;
const ok = (what, cond) => { cond ? good++ : bad++; if (!cond) console.log("FAIL " + what); };
const same = (what, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want); ok(what + (a === b ? "" : " (got " + a + ", wanted " + b + ")"), a === b); };
/* the text of a function as it stands in the page (n: the how-manieth of that name) */
function text(name, n = 0) {
  const re = new RegExp("(?:async\\s+)?function\\s+" + name + "\\s*\\(", "g"); let m; for (let i = 0; i <= n; i++) m = re.exec(html);
  if (!m) throw new Error("no function " + name);
  for (let i = html.indexOf("}", m.index); i > 0; i = html.indexOf("}", i + 1)) { const t = html.slice(m.index, i + 1); try { new Function("return (" + t + "\n)"); return t; } catch (_e) { if (i - m.index > 90000) break; } }
  throw new Error("no end of function " + name);
}
/* the functions, with stand-ins for what they use */
function use(names, stand = {}) { return new Function(...Object.keys(stand), names.map((n) => text(n)).join("\n") + "\nreturn {" + names.join(",") + "};")(...Object.values(stand)); }
/* a page with boxes that are made when they are asked for */
function boxes(start = {}) { const m = new Map(); const el = (id) => { if (!m.has(id)) m.set(id, { id, value: start[id] ?? "", textContent: "", innerHTML: "", style: {}, dataset: {}, isConnected: true, classList: { add() {}, remove() {}, toggle() {} }, parentElement: { style: {} }, children: [], appendChild(c) { this.children.push(c); }, addEventListener() {}, remove() { m.delete(id); } }); return m.get(id); }; return { getElementById: el, createElement: () => ({ dataset: {}, style: {}, addEventListener() {} }), querySelectorAll: () => [], body: { classList: { add() {}, remove() {} } }, all: m }; }
const has = (t, f = html) => f.includes(t);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const there = (f) => fs.existsSync(new URL("../" + f, import.meta.url));
/* functions of another file, with stand-ins for what they use */
function part(f, names, stand = {}) { const w = file(f), cut = (n) => { const m = new RegExp("(?:async )?function " + n.replace(/\$/g, "\\$") + "\\(").exec(w); if (!m) throw new Error("no function " + n + " in " + f); for (let i = w.indexOf("}", m.index); i > 0 && i < m.index + 60000; i = w.indexOf("}", i + 1)) { const t = w.slice(m.index, i + 1); try { new Function("return (" + t + "\n)"); return t; } catch (_e) { /* go on */ } } throw new Error("no end of " + n); }; return new Function(...Object.keys(stand), names.map(cut).join("\n") + "\nreturn {" + names.join(",") + "};")(...Object.values(stand)); }

/* the battery is an inline element: without "block" its width is ignored; the big table is small on a phone */
{ const css = file("app/look.css");
  ok("the battery fill is a block", /\.engine-battery-fill \{\s*display: block;/.test(css));
  const at = css.indexOf(".tracker-analytics-table.tracker-gods-eye-table {"); ok("the phone size of the big table wins over the common one", at > 0 && /max-width: 560px/.test(css.slice(css.lastIndexOf("@media", at), at)) && /font-size: 8\.5px/.test(css.slice(at, at + 200))); }
ok("no zoom on a tap", /<meta[^>]*maximum-scale=1/.test(html));

/* ---- the push file: what is damaged is kept aside, and only what can be used is read */
{ const f = there("worker/push.js") ? "worker/push.js" : "new-worker.js", load = async (t) => { const d = await part(f, ["pushLoad"], { pushBucket: () => ({ get: async () => ({ etag: "1", text: async () => t }) }), PUSH_STATE_KEY: "k" }).pushLoad({}); return [d.subs.length, !!d.raw]; }, S = '{"endpoint":"https://x"}';
  same("a damaged list of phones", [await load('{"subs":"text"}'), await load('{"subs":[null,5,' + S + ']}'), await load("[1]"), await load("{"), await load('{"subs":[' + S + ']}')], [[0, true], [1, false], [0, true], [0, true], [1, false]]);
  ok("a phone's service that hangs is given up after 10 seconds", /fetch\(sub\.endpoint, \{ method: "POST", signal: AbortSignal\.timeout\(10000\)/.test(file(f)));
  const w = ["new-worker.js", "worker/af-worker.js", "worker/tennis-worker.js", "worker/bz-worker.js", "worker/fb-worker.js"].find(there); ok("and so is the page's own source", /signal: AbortSignal\.timeout\(15000\), cf: \{ cacheTtl: 20/.test(file(w))); }
/* the notification part of the page has a time limit */
{ const at = html.indexOf('"/push-v1/" + path'), a = html.lastIndexOf("async function api(path, body) {", at), t = html.slice(a, html.indexOf("\n  }\n", a) + 4); let stopped = false;
  const api = new Function("W", "setTimeout", "clearTimeout", "fetch", t + "\nreturn api;")("https://x", (fn, ms) => setTimeout(fn, ms / 1000), clearTimeout, (_u, o) => new Promise((_r, no) => o.signal.addEventListener("abort", () => { stopped = true; no(new Error("stopped")); })));
  same("a connection that hangs is given up", [await Promise.race([api("status"), wait(600).then(() => "still waiting")]), stopped], [{ ok: false, error: "network" }, true]); }
/* the raid: a first repair that still runs is named, and no second raid starts on top of it */
{ const src = file("shared/raid.js"), el = { style: {}, parentNode: null, getBoundingClientRect: () => ({}) }; const win = {}; let done; const free = new Promise((r) => { done = r; });
  new Function("window", "document", "navigator", "setTimeout", "requestAnimationFrame", src)(win, { getElementById: () => null, querySelector: () => null, createElement: () => el }, { onLine: true }, (f, ms) => setTimeout(f, ms / 100), (f) => f());
  const cfg = { log() {}, open: () => [], jobs: [["job", async () => 1]], last: [], first: [["repair", () => free]], after: [] }; let one = null; try { one = await win.engineRaid.run(cfg); } catch (e) { one = { late: String(e.message) }; }
  const two = await win.engineRaid.run(cfg); done(); await wait(30); const three = await win.engineRaid.run(Object.assign({}, cfg, { first: [] })); same("a raid whose first repair still runs", [one && one.late, two, !!three], [["repair"], null, true]); }
/* the line recorder's own notes */
{ const f = there("worker/lines.js") ? "../worker/lines.js" : "../worker/bb-line-history.js", M = await import(f); const go = async (get) => { const wrote = []; const b = { get, put: async (k, v) => { wrote.push([k, v]); } }; let r; try { r = M.linesTick ? await M.linesTick({}, b, Date.UTC(2026, 11, 20, 12), async () => ({ text: "{}" })) : await M.lhTick({ BRAIN_BUCKET: b }, { cloudbet: async () => ({ text: "{}" }), scores: async () => null, sportradar: async () => null }, Date.UTC(2026, 11, 20, 12)); } catch (e) { r = { why: "threw " + e.message }; } const s = wrote.find((x) => /state/.test(x[0])), st = s && JSON.parse(s[1]), box = st && Object.values(st).find((x) => x && x.tries !== undefined); return [r.why === "notes_not_read", wrote.length > 0, box ? box.tries : null]; };
  same("notes that could not be read once are not started again from zero", await go(async () => { throw new Error("down"); }), [true, false, null]);
  same("notes that are no notes are started again", [await go(async () => ({ text: async () => "5" })), await go(async () => ({ text: async () => '{"cb":{"day":"2026-12-20"},"sr":{"day":"2026-12-20"},"last":7}' }))], [[false, true, 1], [false, true, 1]]); }

ok("a server that answers with an error after it was put online is seen", /curl -fsS --retry 8[^\n]*exit 1; \}/.test(file(".github/workflows/deploy-fb-worker.yml")));

/* issues 277 to 315 */
const bare = html.replace(/\/\* LOCKED NOTE #\d+[^*]*\*\/\s*/g, "");
/* a change of any number or function of the formula makes a new version, also of those that were left out */
{ const F = { af: ["shared/af-formula.js", "ID", [["t: [0.295, 0.199]", "t: [0.3, 0.199]"], ["ncaaf: { ft: 1 }", "ncaaf: { ft: 1, h1: 1 }"]]], bz: ["shared/bz-formula.js", "ID", [["d: [0.2, 0.1]", "d: [0.2, 0.15]"], ["mlb: { ft: 1, h1: 1", "mlb: { ft: 0, h1: 1"]]],
    ih: ["shared/ih-formula.js", "ID", [["HONEST_FROM = 0.525", "HONEST_FROM = 0.53"], ["MAX_GOALS = 16", "MAX_GOALS = 12"]]], bb: ["shared/bb-evidence-engine.js", "FORMULA_ID", [["MAX_SHIFT = 12", "MAX_SHIFT = 9"]]], fb: ["shared/fb-formula.js", "VERSION", [["value: 1.02", "value: 1.03"], ["draw: 0 }", "draw: 0.01 }"]]] };
  for (const [f, key, changes] of Object.values(F)) { if (!there(f)) continue; const t = file(f), id = (s) => { const m = { exports: {} }; new Function("module", "window", "self", "globalThis", s)(m, undefined, undefined, {}); return m.exports[key]; };
    const now = id(t); ok("the formula of today keeps the number under which it learnt: " + now, /^(2\.1pua62d|1\.1mzr45t|2\.1b5fta7|4\.xht58b|fb-1\.0)$/.test(now));
    for (const [a, b] of changes) { ok("the text to change is there: " + a, t.split(a).length === 2); ok("another " + a + " is another formula", id(t.replace(a, b)) !== now); } } }
/* the PIN screen says that the server is not there only while it is not there */
if (there("tools/engine-lock.client.js")) for (const t of [file("tools/engine-lock.client.js"), html.slice(html.indexOf("function pinLen()"))]) { const cut = (n) => { const m = new RegExp("function " + n + "\\(").exec(t); if (!m) return ""; for (let i = t.indexOf("}", m.index); i > 0 && i < m.index + 4000; i = t.indexOf("}", i + 1)) { const s = t.slice(m.index, i + 1); try { new Function("return (" + s + ")"); return s; } catch (_e) {} } return ""; };
  const cls = new Set(["hidden"]), s = { textContent: "" }, o = { classList: { contains: (c) => cls.has(c), add: (c) => cls.add(c), remove: (c) => cls.delete(c) }, querySelector: () => s }, d = { getElementById: (id) => (id === "engineLockOverlay" ? o : null) };
  const L = new Function("document", "overlay", "clearTok", "var pendingShow = null;" + ["show", "hide", "plain", "sub"].map(cut).join("\n") + "return { show: show, hide: hide, sub: sub };")(d, () => o, () => {});
  L.show(""); L.sub("Enter PIN to unlock (lock server not reachable)"); L.hide(); L.show(""); same("the next PIN screen is a plain one", s.textContent, "Enter PIN to unlock"); }
/* a phone that lost its note of the notification key signs up anew */
{ const src = there("app/phone.html") ? file("app/phone.html") : html, at = src.indexOf("  async function ensurePush("), end = src.indexOf("  function picks()", at) > 0 ? src.indexOf("  function picks()", at) : src.indexOf("\n  }\n", at) + 4; let code = src.slice(at, end); for (let e = code.lastIndexOf("}"); e > 0; e = code.lastIndexOf("}", e - 1)) { const s = code.slice(0, e + 1); try { new Function("return (" + s.trim() + ")"); code = s; break; } catch (_e) {} }
  const run = async (had, note) => { const did = []; let sub = { endpoint: "https://p/1", options: had === undefined ? undefined : { applicationServerKey: Uint8Array.from(had).buffer }, unsubscribe: async () => { did.push("off"); sub = null; }, toJSON: () => ({}) };
    const reg = { pushManager: { getSubscription: async () => sub, subscribe: async () => { if (sub) throw new Error("another key"); did.push("on"); return sub = { endpoint: "https://p/2", toJSON: () => ({}) }; } } }, push = { on: false, err: "" };
    const f = new Function("swReg", "saved", "push", "api", "keyBytes", "cfg", "SUBKEY", "localStorage", "window", "redraw", "return (" + code.trim() + ")")(async () => reg, () => note, push, async (p) => (p === "key" ? { key: "AQID" } : { ok: true }), () => Uint8Array.from([1, 2, 3]), () => ({}), "K", { setItem() {} }, {}, null);
    await f(true); return [did.join(" "), push.on]; };
  same("the key changed and the note is gone: signed up anew", await run([9, 9], null), ["off on", true]); same("the same key: nothing is touched", await run([1, 2, 3], null), ["", true]); same("a browser that does not tell, and no note: signed up anew", await run(undefined, null), ["off on", true]); same("a browser that does not tell, our note is right", await run(undefined, { key: "AQID" }), ["", true]); }
/* a slip of games that were all refused before names them */
{ const m = { exports: {} }; new Function("module", "window", "self", "globalThis", file("shared/slip-book.js"))(m, undefined, undefined, {}); const S = m.exports && m.exports.run ? m.exports : (() => { const w = {}; new Function("window", "self", "globalThis", file("shared/slip-book.js")).call(w, w, w, w); return w.SlipBook; })();
  const leg = { n: "Home v Away", book: { eventId: "sr:match:1", marketId: "225", specifier: "total=44.5", outcomeId: "12" } }, no = async () => { const e = new Error("refused"); e.refused = true; throw e; }, o = { send: no, name: (v) => v.n };
  await S.run([leg], o).catch(() => {}); let out = null; await S.run([leg], o).catch((e) => { out = e.out; }); ok("the games that were refused before are named", Array.isArray(out) && out.length === 1 && out[0].startsWith("Home v Away"));
  const g = { best: { marketKey: "ft", pick: "OVER 44.5", line: 44.5, side: "OVER", projection: 50, push: 0, pushProbability: 0, pPush: 0, book: leg.book } }, h = S.shift(g, { line: 44, from: 44.5, book: {} }), k = S.shift(g, { line: 43.5, from: 44.5, book: {} });
  same("a pick that went to a whole line can give the money back, and it is said", [h.best.pPush, S.moved([{ game: h }], () => "G")], [null, ["G: OVER 44.5 → OVER 44 (money back when it lands exactly on it)"]]); same("on another half line it can not", [k.best.pPush, S.moved([{ game: k }], () => "G")], [0, ["G: OVER 44.5 → OVER 43.5"]]); }
/* split and shuffle */
if (html.includes("function multiBegin()")) { const mk = (mode, val) => { const B = {}, el = (id) => B[id] || (B[id] = { value: "", textContent: "", innerHTML: "", disabled: false, style: {}, classList: { toggle() {} }, setAttribute() {} }), ctx = { tableSel: [1] }; el("apMultiN").value = val;
    const f = new Function("$", "ctx", "RND", "makeSlipSnapshot", "slipSnapshotKey", "bindCopyBox", "updateMultiHint", "rndSave", "var multiMode = " + JSON.stringify(mode) + ";" + ["multiKey", "multiN", "setMultiN", "setMultiMode", "multiBegin", "multiGoText", "multiEnd"].map((n) => (html.includes("function " + n + "(") ? text(n) : "")).join("\n") + "return { begin: multiBegin, end: multiEnd, mode: setMultiMode, n: multiN };")(el, ctx, { splitN: 8, randN: 3 }, () => [1], () => "k", () => {}, () => {}, () => {}); return Object.assign(f, { B, ctx }); };
  { const M = mk("split", "8"); M.B.apMultiGo = Object.assign(M.B.apMultiGo || {}, { textContent: "✂️ Split & book", classList: { toggle() {} } }); const m = M.begin(); M.mode("rand"); M.end(m); same("after a booking the button names what it will do", M.B.apMultiGo.textContent, "🔀 Shuffle & book"); }
  { const M = mk("split", "8"); M.ctx.bookBusy = true; const r = M.begin(); ok("a tap while another booking runs is answered", r === null && /still running/.test((M.B.apSplitOut || {}).innerHTML || "")); }
  same("an empty box keeps the number it had", [mk("split", "").n(), mk("rand", "").n(), mk("split", "5").n()], [8, 3, 5]);
  const sp = text("runSplit"); ok("the time range is that of the games on the code", /ch = booked\.legs; range = times\(ch\);/.test(sp)); }
/* the screen stays on after a quick pause and start */
if (html.includes("function acquireWake()")) { const give = [], nav = { wakeLock: { request: () => new Promise((r) => give.push(r)) } }, ctx = {}, f = new Function("navigator", "ctx", "var _wakeP = null, _wakeTurn = 0, _wakeGen = 0;" + text("acquireWake") + "\n" + text("releaseWake") + "return { on: acquireWake, off: releaseWake };")(nav, ctx), lock = () => ({ release() { this.gone = 1; }, addEventListener() {} });
  f.on(); f.off(); f.on(); give.forEach((r) => r(lock())); await wait(5); ok("the second start has its own lock", give.length === 2 && !!ctx.wake && !ctx.wake.gone); }
/* the second storage gets new tries with every save */
if (/_idbTries/.test(html)) ok("a new save gives the second storage new tries", /_idbLatest = json;\s*_idbDirty = true;\s*_idbTries = 0;/.test(bare));

/* issues 325 to 422 */
{ const src = there("app/screens.js") ? file("app/screens.js") : html; ok("Results names its last column Result", src.includes("<th>Actual result</th><th>Result</th>") && !src.includes("<th>Actual result</th><th>Grade</th>"));
  ok("a league that was chosen stays chosen on a day without its games", /var sel = Array\.isArray\(S\.leagues\) \? S\.leagues\.slice\(\) : \[\];/.test(src)); 
  ok("a finger that is taken off by the phone lets the letters go", (src.match(/az\.addEventListener\("touchcancel"/g) || []).length === (src.match(/az\.addEventListener\("touchend"/g) || []).length && (src.match(/az\.addEventListener\("pointercancel"/g) || []).length === (src.match(/az\.addEventListener\("pointerup"/g) || []).length && src.includes('"pointercancel"'));
  ok("a search in the league list begins at the top", /render\(search\.value\);\s*list\.scrollTop = 0;\s*measure\(\);/.test(src)); }
{ const y = file(".github/workflows/clock.yml").replace(/^ *# LOCKED NOTE.*\n/gm, ""); ok("a late job that could not be started makes the clock red", /- name: Start every job that is late\n\s+id: late\n/.test(y) && /- name: Show a part that failed\n\s+if: steps\.late\.outcome == 'failure' \|\| /.test(y)); }
if (there(".github/workflows/backtest.yml")) { const y = file(".github/workflows/backtest.yml"), part = (k) => y.slice(y.indexOf("\n      " + k + ":\n")).split(/\n      \w+:\n|\n\w/)[1] || "", list = (k) => JSON.parse((/options: (\[.*\])/.exec(y.slice(y.indexOf("\n      " + k + ":\n"))) || [0, "[]"])[1]);
  const used = new Set([...y.matchAll(/WHAT == '(\w+)'/g)].map((m) => m[1]).concat([...y.matchAll(/fromJSON\('(\[[^']*\])'\), env\.WHAT/g)].flatMap((m) => JSON.parse(m[1])), [...y.matchAll(/"\$WHAT" = "(\w+)"/g)].map((m) => m[1])));
  ok("the parts of the backtest are a list to choose from, and none is forgotten", used.size > 4 && [...used].every((x) => list("what").includes(x)) && list("what").includes("daily")); same("so is dry or write", list("mode").sort(), ["dry", "write"]);
  const J = there("tools/clock-jobs.mjs") ? file("tools/clock-jobs.mjs") : file("tools/clock.mjs"), i = /"backtest\.yml": \{[^}]*inputs: \{ what: "(\w+)", mode: "(\w+)" \}/.exec(J); ok("the clock asks for names of the list", !!i && list("what").includes(i[1]) && list("mode").includes(i[2])); }
/* a tap on a match while the engine works on another one */
if (there("shared/match-open.js")) { const said = [], loads = [], el = { style: {}, setAttribute() {}, set textContent(v) { said.push(v); } }, root = { document: { getElementById: () => el, addEventListener() {} } }, m = { exports: {} }; new Function("module", "window", "setTimeout", "clearTimeout", file("shared/match-open.js"))(m, root, (f, ms) => { if (ms < 1000) queueMicrotask(f); return 1; }, () => {});
  m.exports.start({ leave: () => false, busy: () => true, load: async () => { loads.push(1); }, run: async () => { loads.push("run"); } }); const r = await m.exports.open({ league: "x", id: "1", home: "A", away: "B", start: Date.now() + 9e6 }); same("no second run beside the one that is working", [r, loads.length, /still working on another match/.test(said[said.length - 1])], [false, 0, true]); }
/* the booking codes */
if (html.includes("function bkSave()")) { const L = {}, mk = (full) => new Function("root", "BK", "RND", "BK_KEY", "RND_KEY", "codesLost", text("bkSave") + text("rndSave") + text("codesLostHtml") + "return { bk: bkSave, rnd: rndSave, html: codesLostHtml };")({ localStorage: { setItem() { if (full) throw new Error("full"); } } }, {}, {}, "a", "b", {});
  const f = mk(true); same("nothing to say before", f.html(), ""); f.bk(); ok("codes that could not be saved are told", /could not save the codes/.test(f.html())); const g = mk(true); g.rnd(); ok("random codes too", /could not save the codes/.test(g.html())); const h = mk(false); h.bk(); h.rnd(); same("saved codes: nothing", h.html(), "");
  ok("it stands above both lists", (html.match(/el\.innerHTML = codesLostHtml\(\) \+ html;/g) || []).length === 2); ok("the left-out games of a code that failed do not go under the next code", /\} catch \(e\) \{\s*(?:failed\+\+;\s*)?told = skipped\.length;/.test(text("runSplit").replace(/\/\* LOCKED NOTE[^*]*\*\/\s*/g, "")));
  const fo = text("forgetAll"); ok("forgetting the predictions keeps the booking codes, and says so", !/(rnd|bk)Reset\(\)/.test(fo) && /settings and booking codes stay/.test(fo)); ok("clearing the slip keeps them too", !/(rnd|bk)Reset\(\)/.test(text("clearAll", [...html.matchAll(/function\s+clearAll\s*\(/g)].length - 1))); }
/* a result that was called too early */
{ const src = there("app/phone.html") ? file("app/phone.html") : html, cut = (at) => { for (let e = src.indexOf("}", at); e > 0 && e < at + 6000; e = src.indexOf("}", e + 1)) { const s = src.slice(at, e + 1); try { new Function("return (" + s + ")"); return s; } catch (_e) {} } return ""; }, all = [...src.matchAll(/function\s+settledWatch\s*\(/g)].map((m) => cut(m.index)); let on = 0;
  for (const code of all) for (const pushOn of [false, true]) { const told = [], P = [{ s: "pending", settledBy: "worker", resultStatus: "pending" }], set = (v) => { P[0].s = P[0].resultStatus = v; w(); }, w = new Function("push", "picks", "active", "sigOf", "keyOf", "statusOf", "show", "notify", "pickLabel", "matchLabel", "P", "watchItem", "var seen = null, statusSeen = null; return (" + code + ")")({ on: pushOn }, () => P, () => P, () => "k", () => "k", (p) => p.s, (_k, t) => told.push(t), (_k, t) => told.push(t), () => "OVER 40", () => "A v B", "x", () => false);
    w(); set("win"); set("loss"); w(); if (!told.length) continue; on++; same("the win and its correction are told once each", told.map((t) => t.replace(/ .*/, "") + (/LOSS/.test(t) ? "L" : "W")), ["✅W", "Corrected:L"]); if (!there("app/phone.html")) { P[0].settledBy = "manual"; set("win"); same("your own correction is not told to you", told.length, 2); } }
  ok("there is a watch that knows a correction", on >= all.length); }
/* another day while the ready games are filled in */
if (html.includes("var fillTurn = 0;")) { const src = text("fillReady"), S = { run: {}, cfg: { day: 0, leagues: ["a"] }, games: {} }, ctx = {}; let turns = 0, soon = 0;
  const env = { S, ctx, root: {}, $: () => ({ classList: { contains: () => true } }), dayKeyOf: (d) => "d" + d, engineRule: { tag: () => "H" }, fillTurn: 0, discover: async () => { if (!turns++) S.cfg.day = 1; }, scopeGames: () => [], sleep: () => Promise.resolve(), fillSoon: () => { soon++; }, save() {}, render() {}, Object, Date, Number, Promise };
  const f = new Function("env", "with (new Proxy(env, { has: (t, k) => typeof k === 'string', get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k] : (() => Promise.resolve())) })) { return (" + src + "); }")(env); await f(); same("the new day is filled too", soon, 1); await f(); same("and without a change nothing runs again", soon, 1); }
console.log(good + " passed, " + bad + " failed"); process.exit(bad ? 1 : 0);
