/* PART of index.html. */
const AFDB = function() {
const LOG_LIMIT = 600;
let _log = [];
let _isOpen = false;
let _showOnlyErrors = false;
let _currentLogLevel = "ALL";
/* Design: Today's Cloudflare count is a tiny "N/100k" at the top right of the debug page, as in
   basketball. Until the worker's own /usage/v1 answers with a real count it stays "…/100k":
   no number is invented here. */
let _usage = null, _usageAt = 0, _usageTimer = null;
function usageFmt(n) { n = Number(n) || 0; return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n); }
function usageBadgeHtml() {
const u = _usage, good = !!(u && u.ok && Number.isFinite(Number(u.used)) && Number(u.used) >= 0 && Number(u.cap) > 0);
const txt = good ? usageFmt(u.used) + "/" + usageFmt(u.cap) : "…/100k";
const pct = good ? Number(u.used) / Number(u.cap) : 0, col = pct >= 0.9 ? "#ff5c61" : pct >= 0.7 ? "#ffcf73" : "#7d8590";
return '<span id="bbUsageBadge" title="Cloudflare worker requests today (the whole account this engine runs on, UTC day)" style="position:absolute;top:3px;right:8px;font-size:9px;font-weight:800;color:' + col + ';letter-spacing:.3px;">' + txt + "</span>";
}
async function refreshUsage() {
if (_usageTimer) clearTimeout(_usageTimer);
_usageTimer = _isOpen ? setTimeout(function () { if (_isOpen) refreshUsage(); }, 5 * 60e3) : null;
if (_usage && Date.now() - _usageAt < 60e3) return _usage;
_usageAt = Date.now();
try {
const base = window.ENGINE_LOCK_CFG && window.ENGINE_LOCK_CFG.base;
if (!base || typeof fetch !== "function") return _usage;
const r = await fetch(base + "/usage/v1", { signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined, cache: "no-store" });
const j = await r.json();
if (j && j.ok && Number.isFinite(Number(j.used)) && Number(j.used) >= 0 && Number(j.cap) > 0) _usage = j;
} catch (_e) { /* the placeholder stays: an unreadable count is no count */ }
const el = document.getElementById("bbUsageBadge");
if (el) el.outerHTML = usageBadgeHtml();
return _usage;
}
const LEVELS = {
BOOT: {
color: "#7aa6ff"
},
NET: {
color: "#4ea9ff"
},
FETCH: {
color: "#49d45f"
},
FILL: {
color: "#2aff9e"
},
PICK: {
color: "#d4af37"
},
H2H: {
color: "#c678dd"
},
SUCCESS: {
color: "#49d45f"
},
WARN: {
color: "#ffcf73"
},
ERROR: {
color: "#ff5c61"
},
INFO: {
color: "#aaa"
},
ENGINE: {
color: "#d4af37"
},
TRACKER: {
color: "#4ea9ff"
},
VERDICT: {
color: "#49d45f"
}
};
const ICONS = {
BOOT: "⚙️",
NET: "🌐",
FETCH: "📡",
FILL: "✏️",
PICK: "📌",
H2H: "🔄",
SUCCESS: "✅",
WARN: "⚠️",
ERROR: "❌",
INFO: "ℹ️",
ENGINE: "⚙️",
TRACKER: "📊",
VERDICT: "🎖️"
};
function esc(s) {
if (typeof escapeHtml === "function") return escapeHtml(s);
if (typeof safeText === "function") return safeText(s);
return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
