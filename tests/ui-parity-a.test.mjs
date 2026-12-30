/* Football UI parity with basketball (builder A): live OS dark/light, theme metas, versioned
   icon/manifest/service-worker hrefs, service-worker update flow, the 7-column All Predictions
   table (Time, League, Match, Market, Pick, Grade, Win% - draw and correct score only, no odds,
   no Auto Parlay), small-phone toolbar/learning grids and reduced-motion alert. */
import { LOOK, OWN_LOOK } from "./page-text.mjs";
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath } from "node:url";
import { build } from "../tools/build.mjs";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
let pass = 0, fail = 0;
const ok = (name, cond, detail) => { if (cond) pass++; else { fail++; console.log("FAIL " + name + (detail ? " | " + detail : "")); } };
const page = build(), head = page.slice(0, page.indexOf("</head>"));
const look = LOOK, appCss = OWN_LOOK, manifest = JSON.parse(read("manifest.json"));

/* theme metas: one colour for the app, light and dark, like basketball */
ok("theme-color default", /<meta name="theme-color" content="#e41827">/.test(head));
ok("theme-color light", /<meta name="theme-color" media="\(prefers-color-scheme: light\)" content="#e41827">/.test(head));
ok("theme-color dark", /<meta name="theme-color" media="\(prefers-color-scheme: dark\)" content="#e41827">/.test(head));
ok("mobile-web-app-capable", /<meta name="mobile-web-app-capable" content="yes">/.test(head));
ok("apple-mobile-web-app-capable kept", /<meta name="apple-mobile-web-app-capable" content="yes">/.test(head));

/* versioned hrefs so a phone never keeps an old icon, manifest or service worker */
ok("apple-touch-icon versioned", /href="apple-touch-icon\.png\?v=[^"]+"/.test(head));
ok("icon versioned", /href="icons\/app-192\.png\?v=[^"]+"/.test(head));
ok("manifest href versioned", /<link rel="manifest" href="manifest\.json\?v=[^"]+">/.test(head));
ok("manifest background is the app colour", manifest.background_color === "#e41827", manifest.background_color);
ok("manifest theme is the app colour", manifest.theme_color === "#e41827", manifest.theme_color);
ok("manifest icons versioned and present", manifest.icons.length >= 2 && manifest.icons.every((i) => /\?v=.+/.test(i.src) && fs.existsSync(path.join(root, i.src.split("?")[0]))), JSON.stringify(manifest.icons));

/* the head scripts, run for real against a fake phone */
const scripts = [...head.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const themeScript = scripts.find((s) => s.includes("prefers-color-scheme: dark") && s.includes("dark-mode"));
ok("head carries the theme script", !!themeScript);
if (themeScript) {
  const classes = () => { const set = new Set(); return { set, classList: { add: (c) => set.add(c), remove: (c) => set.delete(c), toggle: (c, on) => { if (on) set.add(c); else set.delete(c); }, contains: (c) => set.has(c) } }; };
  const htmlEl = classes(), bodyEl = classes(); let mqChange = null, domReady = null;
  const mq = { matches: true, addEventListener: (t, f) => { if (t === "change") mqChange = f; }, addListener: (f) => { mqChange = f; } };
  const sandbox = { navigator: { userAgent: "test", platform: "test", maxTouchPoints: 0 },
    document: { documentElement: htmlEl, body: bodyEl, querySelector: () => null, addEventListener: (t, f) => { if (t === "DOMContentLoaded") domReady = f; } },
    window: null };
  sandbox.window = { matchMedia: () => mq };
  vm.runInNewContext(themeScript, sandbox);
  if (domReady) domReady();
  ok("dark OS at open turns dark-mode on", htmlEl.set.has("dark-mode") && bodyEl.set.has("dark-mode"));
  ok("live OS change listener is registered", typeof mqChange === "function");
  if (mqChange) {
    mq.matches = false; mqChange();
    ok("OS turning light turns dark-mode off live", !htmlEl.set.has("dark-mode") && !bodyEl.set.has("dark-mode"));
    mq.matches = true; mqChange();
    ok("OS turning dark turns dark-mode back on live", htmlEl.set.has("dark-mode") && bodyEl.set.has("dark-mode"));
  }
}

/* service worker parity, in the build head: version query, update button, throttled check */
const swScript = scripts.find((s) => s.includes("serviceWorker") && s.includes("controllerchange"));
ok("head carries the service-worker script", !!swScript);
ok("no bare unversioned service-worker registration left", !/serviceWorker\.register\("sw-app\.js"\)/.test(page));
if (swScript) {
  let loadFn = null, ctlFn = null, registered = "", updates = 0, waited = 0;
  const made = [];
  const reg = { scope: "https://x.test/", waiting: { postMessage: (m) => { if (m && m.type === "SKIP_WAITING") waited++; } },
    update: async () => { updates++; return reg; } };
  const bodyEl = { appendChild: (el) => made.push(el) };
  const sandbox = { location: { protocol: "https:", reload: () => {} },
    navigator: { serviceWorker: { controller: null, addEventListener: (t, f) => { if (t === "controllerchange") ctlFn = f; },
      register: async (url) => { registered = url; return reg; } } },
    document: { body: bodyEl, getElementById: (id) => made.find((e) => e.id === id) || null,
      createElement: () => ({ style: {}, onclick: null }), addEventListener: () => {} },
    window: null, setTimeout, clearTimeout, Promise, Date, console };
  sandbox.window = { addEventListener: (t, f) => { if (t === "load") loadFn = f; }, location: sandbox.location };
  vm.runInNewContext(swScript, sandbox);
  ok("registration waits for load", typeof loadFn === "function");
  if (loadFn) loadFn();
  await new Promise((r) => setTimeout(r, 20));
  ok("service worker registered with a version query", /^sw-app\.js\?v=.+/.test(registered), registered);
  ok("first update check runs and wakes a waiting worker", updates === 1 && waited >= 1, updates + "/" + waited);
  if (typeof sandbox.window.__fbSwCheckUpdate === "function") {
    await sandbox.window.__fbSwCheckUpdate();
    ok("update check is throttled inside five minutes", updates === 1, String(updates));
  } else ok("throttled update check is exposed", false);
  ok("controllerchange listener is registered", typeof ctlFn === "function");
  if (ctlFn) {
    ctlFn(); /* first controller: not an update, no button */
    ok("first controller shows no update button", made.length === 0);
    ctlFn(); /* a real update took over */
    ok("update ready button appears", made.length === 1 && /update ready/i.test(made[0].textContent || ""), JSON.stringify(made.map((e) => e.textContent)));
    ctlFn();
    ok("update button is never doubled", made.length === 1);
  }
  ok("update check also runs when the app comes back", /visibilitychange/.test(swScript) && /pageshow/.test(swScript));
  ok("throttle window is five minutes", /300000/.test(swScript));
}

/* All Predictions table: seven columns, Pick (5th) bold, no 8th column rule */
const widthOf = (css, n) => { const m = new RegExp("nth-child\\(" + n + "\\)[^}]*\\{width:(\\d+(?:\\.\\d+)?)%\\}").exec(css); return m ? Number(m[1]) : null; };
const lookWidths = [1, 2, 3, 4, 5, 6, 7].map((n) => widthOf(look, n));
ok("look.css gives all seven columns a width", lookWidths.every((w) => w !== null), JSON.stringify(lookWidths));
ok("look.css seven widths add to 100", lookWidths.reduce((a, b) => a + (b || 0), 0) === 100, JSON.stringify(lookWidths));
ok("look.css has no 8th AP column", !/:is\(#apAllTbl,#apSpecTbl\)[^{]*nth-child\(8\)/.test(look));
ok("look.css bolds Pick, the 5th column", /:is\(#apAllTbl,#apSpecTbl\) td:nth-child\(5\)\{font-weight:900\}/.test(look));
ok("look.css no longer bolds Grade as if it were Pick", !/:is\(#apAllTbl,#apSpecTbl\) td:nth-child\(6\)\{font-weight:900\}/.test(look));
const appWidths = [1, 2, 3, 4, 5, 6, 7].map((n) => { const m = new RegExp("#apAllTbl\\.apFull :is\\(th, td\\):nth-child\\(" + n + "\\) \\{ width: (\\d+(?:\\.\\d+)?)%; \\}").exec(appCss); return m ? Number(m[1]) : null; });
ok("app.css seven widths add to 100", appWidths.every((w) => w !== null) && appWidths.reduce((a, b) => a + b, 0) === 100, JSON.stringify(appWidths));
ok("app.css widths match look.css", JSON.stringify(appWidths) === JSON.stringify(lookWidths), JSON.stringify(appWidths) + " vs " + JSON.stringify(lookWidths));
ok("app.css bolds Pick too", /#apAllTbl\.apFull td:nth-child\(5\) \{ font-weight: 900; \}/.test(appCss));

/* small phones: AP toolbar at 440 and 380, learning grid at 420, like basketball */
ok("440px AP toolbar", /@media \(max-width:440px\)\{#apToolbar\{gap:6px;padding:10px 8px\}#apToolbar \.apTool\{padding:8px 8px\}/.test(look));
ok("380px AP toolbar", /@media \(max-width:380px\)\{#apToolbar \.apTool\{padding:7px 6px;font-size:11px;gap:4px\}#apToolbar\{gap:5px\}\}/.test(look));
ok("420px learning grid", /@media\(max-width:420px\)\{\.bbom \.grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\);gap:8px\}/.test(look));
ok("420px learning glance grid cannot overflow", /@media\(max-width:420px\)\{[^}]*#bbLearnGlance \.bbg-g\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\);gap:8px\}/.test(look) || /#bbLearnGlance \.bbg-g\{[^}]*minmax\(0,1fr\)/.test(look));

/* reduced motion: the engine alert stops pulsing */
ok("reduced-motion turns the alert animation off",
  /@media \(prefers-reduced-motion: reduce\) \{[^}]*body\.engine-alert \.app-header[^}]*body\.engine-alert \.section[^}]*animation: none !important; \}/.test(look));

/* locked football rules stay: no odds shown, no Auto Parlay in what this builder owns */
ok("no Auto Parlay added", !/Auto Parlay/.test(read("parts/ORDER-index.html") + appCss + read("manifest.json")));
ok("manifest still names football", manifest.name === "TheBetCeo ⚽" && manifest.short_name === "TheBetCeo ⚽");

console.log((fail ? "FAIL" : "PASS") + " ui-parity-a: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
