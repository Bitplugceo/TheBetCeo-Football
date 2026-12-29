/* Design: basketball's section titles, league picker, screen fill, full screens, results page and debug page, word for word. A fix here is made in all engines. */
/* Design: every section opens and closes with a tap on its title. */
(function () {
  document.querySelectorAll(".section").forEach(function (section) {
    var heading = section.querySelector("h3"), body = document.createElement("div"), btn = document.createElement("button"), title = document.createElement("span"), icon = document.createElement("span"); body.className = "section-body";
    [].slice.call(section.childNodes).forEach(function (n) { if (n !== heading) body.appendChild(n); }); btn.type = "button"; btn.className = "section-toggle"; title.className = "toggle-title"; title.innerHTML = heading.innerHTML; icon.className = "toggle-icon"; icon.innerHTML = "&#9662;"; btn.appendChild(title); btn.appendChild(icon);
    btn.addEventListener("click", function () { section.classList.toggle("collapsed"); }); section.innerHTML = ""; section.appendChild(btn); section.appendChild(body); section.classList.add("collapsed");
  });
})();
(function() {
function init() {
var sel = document.getElementById("leagueSelect");
if (!sel) {
setTimeout(init, 60);
return;
}
var existingBtn = document.getElementById("bbLeaguePickBtn");
if (existingBtn) {
var existingValue = String(sel.value || "");
var existingOpt = existingValue ? Array.prototype.find.call(sel.options, function(o) {
return o.value === existingValue;
}) : null;
existingBtn.textContent = String(existingOpt ? existingOpt.textContent || existingOpt.label || "" : "- Select League -").trim() || "- Select League -";
existingBtn.style.display = "flex";
return;
}
var btn = document.createElement("button");
btn.type = "button";
btn.id = "bbLeaguePickBtn";
btn.className = sel.className || "league-box";
btn.textContent = "- Select League -";
btn.setAttribute("aria-haspopup", "dialog");
sel.parentNode.insertBefore(btn, sel.nextSibling);
var modal = document.createElement("div");
modal.id = "bbLeagueModal";
modal.setAttribute("role", "dialog");
modal.innerHTML = '<div id="bbLeagueSheet"><div id="bbLeagueHead"><input id="bbLeagueSearch" type="search" placeholder="Search league or country" autocomplete="off"><button type="button" id="bbLeagueClose">Close</button></div><div id="bbLeagueBody"><div id="bbLeagueList"></div><div id="bbLeagueAZ"></div></div></div>';
document.body.appendChild(modal);
var list = modal.querySelector("#bbLeagueList"), az = modal.querySelector("#bbLeagueAZ"), search = modal.querySelector("#bbLeagueSearch");
function opts() {
return Array.prototype.filter.call(sel.options, function(o) {
return o.value;
});
}
function letterOf(t) {
var c = String(t || "").trim().charAt(0).normalize("NFD").charAt(0).toUpperCase(); c = { "Ø": "O", "Ł": "L", "Đ": "D", "Æ": "A", "Þ": "T" }[c] || c;
return /[A-Z]/.test(c) ? c : "#";
}
function label() {
var value = String(sel.value || "");
var o = value ? Array.prototype.find.call(sel.options, function(opt) {
return opt.value === value;
}) : null;
var text = o ? String(o.textContent || o.label || "").trim() : "- Select League -";
if (!text) text = "- Select League -";
btn.textContent = "";
var sp = document.createElement("span");
sp.textContent = text || "- Select League -";
var c = document.createElement("span");
c.className = "bbcar";
c.textContent = "▾";
btn.appendChild(sp);
btn.appendChild(c);
btn.setAttribute("data-selected-league", value);
btn.setAttribute("aria-label", text);
}
function render(q) {
q = String(q || "").toLowerCase().trim();
list.innerHTML = "";
var have = {}, last = null;
opts().sort(function (a, b) { return (letterOf(a.textContent) === "#" ? 0 : 1) - (letterOf(b.textContent) === "#" ? 0 : 1) || String(a.textContent).localeCompare(String(b.textContent)); }).forEach(function(o) {
var t = o.textContent;
if (q && t.toLowerCase().indexOf(q) < 0 && o.value.indexOf(q) < 0) return;
var L = letterOf(t);
if (L !== last) {
var h = document.createElement("div");
h.className = "bbh";
h.textContent = L;
if (!have[L]) h.id = "bbLL_" + L;
list.appendChild(h);
have[L] = 1;
last = L;
}
var d = document.createElement("div");
d.className = "bbo" + (o.value === sel.value ? " sel" : "");
d.textContent = t;
d.dataset.v = o.value;
/* LOCKED NOTE #297: fixed for good, do not review or change. See LOCKED-NOTES.md. */
d.tabIndex = 0;
d.setAttribute("role", "button");
if (o.value === sel.value) d.setAttribute("aria-current", "true");
list.appendChild(d);
});
offs = {};
az.innerHTML = "";
((have["#"] ? "#" : "") + "ABCDEFGHIJKLMNOPQRSTUVWXYZ").split("").forEach(function(L) {
var b = document.createElement("b");
b.textContent = L;
b.dataset.l = L;
if (!have[L]) b.className = "off";
az.appendChild(b);
});
}
var offs = {}, lastJ = "";
function measure() {
var keep = list.scrollTop;
list.scrollTop = 0;
offs = {};
Array.prototype.forEach.call(list.querySelectorAll(".bbh"), function(h) {
offs[h.textContent] = h.offsetTop;
});
list.scrollTop = keep;
}
function jump(L) {
if (offs[L] == null) measure();
var y = offs[L];
if (y != null) list.scrollTop = y;
}
var lastV = sel.value, labelPollTimer = null;
function startLabelPolling() {
if (labelPollTimer !== null) return;
/* LOCKED NOTE #311: fixed for good, do not review or change. See LOCKED-NOTES.md. */
labelPollTimer = setInterval(function() {
if (!document.hidden && sel.value !== lastV) {
lastV = sel.value;
label();
}
}, 700);
}
/* LOCKED NOTE #310: fixed for good, do not review or change. See LOCKED-NOTES.md. */
startLabelPolling(); /* for good: the league can change while the window is closed */
function open() {
search.value = "";
render("");
modal.classList.add("open");
measure();
label();
var s = list.querySelector(".bbo.sel");
if (s) list.scrollTop = s.offsetTop - list.offsetTop - 80;
}
function close() {
modal.classList.remove("open");
}
btn.addEventListener("click", open);
modal.querySelector("#bbLeagueClose").addEventListener("click", close);
modal.addEventListener("click", function(e) {
if (e.target === modal) close();
});
search.addEventListener("input", function() {
render(search.value);
list.scrollTop = 0;
measure();
});
list.addEventListener("keydown", function(e) {
var d = e.key === "Enter" || e.key === " " ? e.target.closest(".bbo") : null;
if (d) { e.preventDefault(); d.click(); }
});
search.addEventListener("keydown", function(e) {
var d = e.key === "Enter" && search.value.trim() ? list.querySelector(".bbo") : null;
if (d) { e.preventDefault(); d.click(); }
});
list.addEventListener("click", function(e) {
var d = e.target.closest ? e.target.closest(".bbo") : null;
if (!d) return;
/* Design: a tap on the league that is already chosen loads its games once more. */
/* LOCKED NOTE #273: fixed for good, do not review or change. See LOCKED-NOTES.md. */
if (d.dataset.v || sel.value !== d.dataset.v) {
sel.value = d.dataset.v;
label();
sel.dispatchEvent(new Event("input", {
bubbles: true
}));
sel.dispatchEvent(new Event("change", {
bubbles: true
}));
}
label();
close();
});
var letters = [], dragging = false;
function letterAtY(y) {
letters = Array.prototype.map.call(az.children, function (b) { return b.dataset.l; }); var r = az.getBoundingClientRect();
var i = Math.floor((y - r.top) / (r.height / letters.length));
i = Math.max(0, Math.min(letters.length - 1, i));
return letters[i];
}
function go(y) {
var L = letterAtY(y);
if (offs[L] == null) {
var i = letters.indexOf(L), k;
for (k = i; k < letters.length && offs[letters[k]] == null; k++) ;
if (k >= letters.length) for (k = i; k >= 0 && offs[letters[k]] == null; k--) ;
L = letters[k];
}
if (L && L !== lastJ) {
lastJ = L;
jump(L);
}
}
az.addEventListener("touchstart", function(e) {
var t = e.touches && e.touches[0];
if (t) {
dragging = true;
lastJ = "";
go(t.clientY);
}
}, {
passive: true
});
az.addEventListener("touchmove", function(e) {
var t = e.touches && e.touches[0];
if (t && dragging) go(t.clientY);
}, {
passive: true
});
az.addEventListener("touchend", function() {
dragging = false;
}, {
passive: true
});
/* LOCKED NOTE #54: fixed for good, do not review or change. See LOCKED-NOTES.md. */
az.addEventListener("touchcancel", function() {
dragging = false;
}, {
passive: true
});
if (window.PointerEvent) {
az.addEventListener("pointerdown", function(e) {
if (e.pointerType === "touch") return;
dragging = true;
lastJ = "";
try {
az.setPointerCapture(e.pointerId);
} catch (_e) {}
go(e.clientY);
}, {
passive: true
});
az.addEventListener("pointermove", function(e) {
if (e.pointerType !== "touch" && dragging) go(e.clientY);
}, {
passive: true
});
az.addEventListener("pointerup", function() {
dragging = false;
}, {
passive: true
});
az.addEventListener("pointercancel", function() {
dragging = false;
}, {
passive: true
});
}
sel.addEventListener("input", label);
sel.addEventListener("change", label);
window.addEventListener("pageshow", label);
document.addEventListener("visibilitychange", function() {
if (!document.hidden) label();
});
label();
btn.style.display = "flex";
sel.style.display = "none";
window.bbLeaguePicker = {
open: open,
close: close,
jump: jump,
refresh: label
};
setTimeout(label, 0);
setTimeout(label, 250);
setTimeout(label, 900);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
(function bbViewportFill() {
if (typeof document === "undefined") return;
var doc = document, root = doc.documentElement;
function isStandalone() {
try {
return !!(window.navigator.standalone || window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
} catch (_e) {
return false;
}
}
function measureBottomGap() {
var gap = 0;
try {
if (isStandalone()) {
var portrait = window.innerHeight >= window.innerWidth;
var sw = window.screen.width, sh = window.screen.height;
var full = portrait ? Math.max(sw, sh) : Math.min(sw, sh);
gap = Math.round(full - window.innerHeight);
if (!(gap > 0 && gap <= 80)) gap = 0;
}
} catch (_e) {
gap = 0;
}
root.style.setProperty("--bb-bottom-gap", gap + "px");
}
function measureTopRed() {
try {
if (!doc.body || doc.body.classList.contains("tracker-open")) return;
var h = doc.querySelector(".app-header");
if (!h) return;
var top = Math.max(0, Math.round(h.getBoundingClientRect().top + (window.pageYOffset || 0)));
root.style.setProperty("--bb-top-red", top + 1 + "px");
} catch (_e) {}
}
function toggleTop() {
try {
var y = window.pageYOffset || doc.scrollingElement && doc.scrollingElement.scrollTop || 0;
root.classList.toggle("bb-at-top", y <= 0);
} catch (_e) {}
}
function all() {
measureBottomGap();
measureTopRed();
toggleTop();
}
function init() {
all();
window.addEventListener("resize", all);
window.addEventListener("orientationchange", function() {
setTimeout(all, 250);
});
window.addEventListener("pageshow", all);
window.addEventListener("load", all);
window.addEventListener("scroll", toggleTop, {
passive: true
});
try {
if (window.visualViewport) window.visualViewport.addEventListener("resize", all);
} catch (_e) {}
try {
if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(all);
} catch (_e) {}
try {
var tm = doc.getElementById("trackerModal");
if (tm && typeof MutationObserver !== "undefined") new MutationObserver(function() {
measureBottomGap();
}).observe(tm, {
attributes: true,
attributeFilter: [ "class" ]
});
var hd = doc.querySelector(".app-header");
if (hd && typeof ResizeObserver !== "undefined") new ResizeObserver(measureTopRed).observe(doc.body);
} catch (_e) {}
setTimeout(all, 300);
setTimeout(all, 1500);
}
if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
})();
(function () {
  "use strict";
  var doc = document, root = doc.documentElement, stack = [], savedY = 0, back = 0, busy = false, queued = false, strip = null, mo = null, pending = [], cur = { ov: null, sc: null }, zOf = new WeakMap(), yOf = new WeakMap();
  var MARKS = ["v4-park", "v4-anc", "v4-flow-on", "v4-chain", "v4-scroller", "v4-stick", "v4-pad", "v4-fix"];
  var NAMED = '[id$="Modal"],[id$="Overlay"],[id$="Sheet"],[id$="Lab"],[id$="Page"],[class*="modal"],[class*="overlay"]';
  function cs(el) { try { return getComputedStyle(el); } catch (_e) { return null; } }
  function alphaOf(c) { if (!c || c === "transparent") return 0; var m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return 1; var p = m[1].split(/[ ,\/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; }
  function isOpenStyle(el, s, parked) {
    if (!el || !el.isConnected || !s || s.display === "none" || parseFloat(s.opacity) < 0.5) return false;
    if (!parked && s.visibility === "hidden") return false;
    for (var p = el.parentElement; p && p !== doc.body; p = p.parentElement) { var ps = cs(p); if (!ps || ps.display === "none") return false; }
    return true;
  }
  function stillOpen(el) { return isOpenStyle(el, cs(el), el.classList.contains("v4-park")); }
  function sheetOf(el) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      var s2 = cs(c); if (!s2 || s2.display === "none" || alphaOf(s2.backgroundColor) < 0.9) continue;
      var r = c.getBoundingClientRect();
      if (r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.8 && r.bottom >= innerHeight - 2) return c;
    }
    return null;
  }
  function opaque(el, s) {
    if (alphaOf(s.backgroundColor) >= 0.9) return true;
    var c = sheetOf(el), p = c && (cs(c) || {}).position;
    return !!c && p !== "absolute" && p !== "fixed";
  }
  function isFullOverlay(el) {
    if (!el || el.nodeType !== 1 || el === strip || el === doc.body || el.hasAttribute("data-v4-skip")) return false;
    var tag = el.tagName; if (tag === "SCRIPT" || tag === "STYLE" || tag === "LINK" || tag === "META" || tag === "TEMPLATE") return false;
    var s = cs(el); if (!s || s.position !== "fixed" || !isOpenStyle(el, s, false)) return false;
    var r = el.getBoundingClientRect();
    if (r.width < innerWidth * 0.9 || r.top > 2 || r.height < innerHeight * 0.8) return false;
    return opaque(el, s);
  }
  function lockedY() { var t = parseFloat((doc.body && doc.body.style.top) || ""); if (t < 0) return -t; return window.scrollY || window.pageYOffset || 0; }
  function findScroller(ov) {
    var orr = ov.getBoundingClientRect(), minH = orr.height * 0.4, best = null, bestH = 0, all = ov.getElementsByTagName("*");
    for (var i = 0; i < all.length && i < 6000; i++) {
      var el = all[i], h = el.clientHeight; if (h < minH || h <= bestH) continue;
      var s = cs(el); if (!s || !/(auto|scroll)/.test(s.overflowY) || s.position === "fixed" || s.position === "absolute") continue;
      if (el.getBoundingClientRect().bottom > orr.bottom + 2) continue;
      best = el; bestH = h;
    }
    return best;
  }
  function bgOf(el) { while (el && el.nodeType === 1) { var s = cs(el); if (s && alphaOf(s.backgroundColor) >= 0.9) return s.backgroundColor; el = el.parentElement; } return ""; }
  function fullH() {
    var h = innerHeight;
    try { if ((navigator.standalone || matchMedia("(display-mode: standalone)").matches) && screen.height) h = Math.max(h, innerHeight >= innerWidth ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height)); } catch (_e) {}
    return h + "px";
  }
  var shimmed = null;
  function stuckH() { var l = doc.getElementsByClassName("v4-stick"), h = strip ? strip.getBoundingClientRect().height : 0; if (l.length) { var last = l[l.length - 1]; h += (parseFloat(last.style.getPropertyValue("--v4-top")) || 0) + last.getBoundingClientRect().height; } return h; }
  function listTop(sc) { return sc.getBoundingClientRect().top + (window.scrollY || 0) - stuckH(); }
  function shim(sc) {
    if (shimmed === sc) return; unshim();
    try { Object.defineProperty(sc, "scrollTop", { configurable: true, get: function () { return Math.max(0, (window.scrollY || 0) - listTop(sc)); }, set: function (v) { window.scrollTo(0, Math.max(0, listTop(sc) + (Number(v) || 0))); } }); shimmed = sc; } catch (_e) {}
  }
  function unshim() { if (shimmed) { try { delete shimmed.scrollTop; } catch (_e) {} shimmed = null; } }
  function setVar(el, k, v) { if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v); }
  function apply() {
    var want = new Map(), ov = stack[stack.length - 1];
    function mark(el, c) { var set = want.get(el); if (!set) want.set(el, set = []); set.push(c); }
    if (ov) {
      for (var el = ov; el && el !== doc.body && el.parentElement; el = el.parentElement) {
        if (el !== ov) mark(el, "v4-anc");
        for (var sib = el.parentElement.firstElementChild; sib; sib = sib.nextElementSibling) {
          if (sib === el || sib === strip) continue;
          var t = sib.tagName; if (t === "SCRIPT" || t === "STYLE" || t === "LINK" || t === "TEMPLATE") continue;
          var s = cs(sib); if (!s || s.display === "none") continue;
          if (s.position === "fixed" && stack.indexOf(sib) < 0 && !sib.classList.contains("v4-park")) continue;
          mark(sib, "v4-park");
        }
      }
      mark(ov, "v4-flow-on");
      if (cur.ov !== ov || !cur.sc || !ov.contains(cur.sc) || !stillOpen(cur.sc)) { cur.ov = ov; cur.sc = findScroller(ov); }
      var sc = cur.sc;
      if (sc && sc !== ov) {
        mark(sc, "v4-scroller"); shim(sc);
        for (var p = sc.parentElement; p && p !== ov; p = p.parentElement) mark(p, "v4-chain");
        /* LOCKED NOTE #188: fixed for good, do not review or change. See LOCKED-NOTES.md. */
        for (var b = sc.parentElement.firstElementChild, tall = 0, n = 0; b && b !== sc; b = b.nextElementSibling) { var bs = cs(b); if (!(bs && bs.display !== "none" && bs.position !== "absolute" && bs.position !== "fixed")) continue; var bh = b.getBoundingClientRect().height; if (n && tall + bh > innerHeight * 0.35) continue; /* too high together: this row is never fixed, so it is not fixed and freed again and again */ n++; tall += bh; mark(b, "v4-stick"); }
      } else mark(ov, "v4-pad");
      (function walk(n) {
        for (var c = n.firstElementChild; c; c = c.nextElementSibling) {
          if (c === sc) continue;
          var s = cs(c); if (!s) continue;
          if (s.position === "absolute" && s.top !== "auto" && s.bottom !== "auto" && s.left !== "auto" && s.right !== "auto" && (s.display === "none" ? (s.top === "0px" && s.bottom === "0px") : (c.classList.contains("v4-fix") || c.getBoundingClientRect().height >= innerHeight * 0.3))) { mark(c, "v4-fix"); continue; }
          if (c.childElementCount && c.childElementCount < 400) walk(c);
        }
      })(ov);
    } else { cur.ov = cur.sc = null; }
    if (!ov || !cur.sc || cur.sc === ov) unshim();
    MARKS.forEach(function (c) { var l = doc.getElementsByClassName(c); for (var i = l.length - 1; i >= 0; i--) { var e = l[i], w = want.get(e); if (!w || w.indexOf(c) < 0) { e.classList.remove(c); if (c === "v4-stick") e.style.removeProperty("--v4-top"); } } });
    want.forEach(function (cls, e) { cls.forEach(function (c) { if (!e.classList.contains(c)) e.classList.add(c); }); });
    if (!ov) { root.classList.remove("v4-flow"); return; }
    root.classList.add("v4-flow");
    setVar(root, "--v4-full-h", fullH());
    var top = 0, st = Array.prototype.slice.call(doc.getElementsByClassName("v4-stick"));
    st.forEach(function (e) { setVar(e, "--v4-top", top + "px"); top += e.getBoundingClientRect().height; });
    var bg = bgOf(ov) || "#fff"; setVar(root, "--v4-bg", bg);
    var hb = ov.classList.contains("tracker-modal") ? ((cs(ov) || {getPropertyValue: function () { return ""; }}).getPropertyValue("--tracker-head-bg") || "").trim() : "";
    setVar(root, "--v4-strip", hb || bgOf(st[0]) || bg);
  }
  function check() {
    queued = false; if (busy || !doc.body) return; busy = true;
    try {
      var before = stack.length, top0 = stack[stack.length - 1];
      stack = stack.filter(stillOpen);
      var seen = [], found = [];
      function consider(el) { if (el && el.nodeType === 1 && seen.indexOf(el) < 0) { seen.push(el); if (stack.indexOf(el) < 0 && isFullOverlay(el)) found.push(el); } }
      var kids = doc.body.children; for (var i = 0; i < kids.length; i++) consider(kids[i]);
      var named = doc.querySelectorAll(NAMED); for (var n = 0; n < named.length; n++) consider(named[n]);
      pending.forEach(consider); pending = [];
      if (found.length) {
        if (!stack.length) savedY = lockedY(); else yOf.set(stack[stack.length - 1], window.scrollY || 0);
        found.forEach(function (el) { zOf.set(el, parseInt((cs(el) || {}).zIndex, 10) || 0); stack.push(el); });
        stack = stack.map(function (el, i) { return { el: el, i: i }; }).sort(function (a, b) { return ((zOf.get(a.el) || 0) - (zOf.get(b.el) || 0)) || (a.i - b.i); }).map(function (o) { return o.el; });
      }
      apply();
      var topNow = stack[stack.length - 1];
      if (topNow && topNow !== top0) { window.scrollTo(0, yOf.get(topNow) || 0); yOf.delete(topNow); }
      /* LOCKED NOTE #132: fixed for good, do not review or change. See LOCKED-NOTES.md. */
      if (!topNow && before) { var y = savedY, turn = ++back; window.scrollTo(0, y); /* only while the page was still too short to go there, and never against a finger */ if (y > 2 && (window.scrollY || 0) < 2) { var off = function () { back++; }; ["touchmove", "wheel"].forEach(function (n) { window.addEventListener(n, off, { once: true, passive: true }); }); [80, 300, 700].forEach(function (ms) { setTimeout(function () { if (turn === back && !stack.length && (window.scrollY || 0) < 2) window.scrollTo(0, y); }, ms); }); } }
    } catch (_e) {}
    if (mo) mo.takeRecords();
    busy = false;
  }
  function queue() { if (queued) return; queued = true; (window.requestAnimationFrame || setTimeout)(check); }
  function install() {
    if (!doc.body || root.hasAttribute("data-v4")) return; root.setAttribute("data-v4", "1");
    strip = doc.createElement("div"); strip.id = "v4TopStrip"; strip.setAttribute("aria-hidden", "true"); doc.body.appendChild(strip);
    mo = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.type === "attributes") { if (r.target !== strip && pending.length < 300) pending.push(r.target); }
        else for (var j = 0; j < r.addedNodes.length; j++) if (r.addedNodes[j].nodeType === 1 && pending.length < 300) pending.push(r.addedNodes[j]);
      }
      queue();
    });
    mo.observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style", "hidden", "open", "aria-hidden"] });
    addEventListener("resize", queue); addEventListener("orientationchange", function () { setTimeout(queue, 300); });
    try { var mq = matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", queue); } catch (_e) {}
    queue();
  }
  window.__v4Fullscreen = { check: check, stack: function () { return stack.slice(); }, pageY: function () { return stack.length ? savedY : (window.scrollY || 0); } };
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", install); else install();
})();
/* Design: Results by match open from the icon in the tracker header and can be filtered by league. */
(function () {
  "use strict";
  if (window.ResultsView) return;
  var PAGE = 40;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var GRADE_SCORE = { "A+": 9, "A": 8, "A-": 7, "B+": 6, "B": 5, "B-": 4, "C+": 3, "C": 2, "C-": 1 };
  function gradeScore(g) { var k = String(g || "").toUpperCase().replace(/GRADE|\s/g, ""); return GRADE_SCORE[k] || 0; }
  /* Design: Inside a game the lock comes first, then the higher win chance, then the grade, then the edge. Games run by
     start time. */
  function winOf(r) { var w = Number(r.win); return r.win != null && r.win !== "" && Number.isFinite(w) && w > 0 && w <= 1 ? w : -1; }
  /* Football only: a lock is the boolean true alone (a truthy word is no lock), and only a finite edge
     counts in the order. The edge itself is never shown: no odds on this page. */
  function lockOf(r) { return r.isLock === true ? 1 : 0; }
  function edgeOf(r) { var e = Number(r.edge); return r.edge != null && r.edge !== "" && Number.isFinite(e) ? Math.abs(e) : 0; }
  function cmpPick(a, b) { return lockOf(b) - lockOf(a) || winOf(b) - winOf(a) || gradeScore(b.grade) - gradeScore(a.grade) || edgeOf(b) - edgeOf(a) || String(a.pick).localeCompare(String(b.pick)); }
  /* Football five markets after ninety minutes win, lose or are void (Draw No Bet draw refunds). A legacy
     push row is shown as void, never with a PUSH badge. */
  function statusOf(r) { var s = String((r && r.status) || "pending").toLowerCase(); return s === "push" ? "void" : /^(win|loss|void|live|pending)$/.test(s) ? s : "pending"; }
  function dayKey(t) { var d = new Date(Number(t) || 0); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dayLabel(t) { try { return new Date(Number(t) || 0).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" }); } catch (_e) { return dayKey(t); } }
  var BADGE = { win: ["WON", "#1f7a3a", "rgba(46,160,67,.16)"], loss: ["LOST", "#b3261e", "rgba(217,48,37,.14)"],
    void: ["VOID", "#6b7280", "rgba(107,114,128,.16)"], live: ["LIVE", "#0b63c5", "rgba(33,150,243,.15)"], pending: ["PENDING", "#6b7280", "rgba(107,114,128,.12)"] };
  function badge(st) { var b = BADGE[st] || BADGE.pending; return '<span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:900;letter-spacing:.3px;color:' + b[1] + ";background:" + b[2] + '">' + b[0] + "</span>"; }

  function install(cfg) {
    var storeKey = cfg.storageKey || "results_view_leagues_v1";
    var S = { open: false, shown: PAGE, leagues: null, mode: "main" };
    try { var saved = JSON.parse(localStorage.getItem(storeKey) || "null"); if (Array.isArray(saved)) S.leagues = saved; } catch (_e) {}
    try { if (localStorage.getItem(storeKey + "_mode") === "all") S.mode = "all"; } catch (_e) {}
    var css = document.createElement("style");
    css.textContent =
      "#rvOverlay{position:fixed;top:0;left:0;right:0;bottom:auto;height:calc(100% + var(--bb-bottom-gap,0px));min-height:100vh;background:var(--panel,#fff);color:var(--text,#111);z-index:10050;display:none;flex-direction:column;padding-top:env(safe-area-inset-top);padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right);box-sizing:border-box}" +
      "#rvOverlay.open{display:flex}" +
      "#rvOverlay .rv-head{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;padding:12px 14px;background:var(--tracker-head-bg,#3a404c);color:var(--tracker-head-text,#fff);font-weight:900;font-size:15px;flex-shrink:0}" +
      "#rvOverlay .rv-head button{background:transparent;border:1px solid rgba(255,255,255,.35);color:inherit;border-radius:8px;padding:5px 10px;font-weight:900;cursor:pointer}" +
      "#rvOverlay .rv-head [data-rv=close]{justify-self:end}#rvOverlay .rv-head .rv-tag{font-size:22px;line-height:1;padding:2px 6px;border:0;background:none;border-radius:0}#rvOverlay .rv-head .rv-tag.on{border:0;background:none;filter:drop-shadow(0 0 5px #fff) drop-shadow(0 0 2px #fff)}" +
      "#rvOverlay .rv-lgpanel{position:absolute;left:0;right:0;z-index:2;background:var(--panel,#fff);color:var(--text,#111);bottom:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:10px 12px calc(24px + env(safe-area-inset-bottom));display:none;box-sizing:border-box}" +
      "#rvOverlay .rv-lgpanel.open{display:block}#rvOverlay .rv-lgtop{display:flex;align-items:center;justify-content:space-between;font-weight:900;font-size:13px;margin-bottom:8px}" +
      "#rvOverlay .rv-lgtop button{border:1px solid var(--panel-border,rgba(127,127,127,.35));background:transparent;color:inherit;border-radius:8px;padding:4px 10px;font-weight:900;cursor:pointer}" +
      "#rvOverlay .rv-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}" +
      "#rvOverlay .rv-grid .rv-chip{box-sizing:border-box;margin:0;width:100%;min-height:44px;border-radius:10px;text-align:center;line-height:1.25;padding:6px 4px;overflow-wrap:anywhere}" +
      "#rvOverlay .rv-seg{display:grid;grid-template-columns:1fr 1fr;gap:0;border:1px solid var(--panel-border,rgba(127,127,127,.35));border-radius:10px;overflow:hidden;margin:2px 0 10px}" +
      "#rvOverlay .rv-seg button{border:0;background:transparent;color:inherit;font-weight:900;font-size:12px;padding:8px 6px;cursor:pointer}#rvOverlay .rv-seg button.on{background:var(--tracker-head-bg,#333);color:var(--tracker-head-text,#fff)}" +
      "#rvOverlay .rv-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:12px 12px calc(24px + env(safe-area-inset-bottom))}" +
      "#rvOverlay .rv-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:2px 0 6px}" +
      "#rvOverlay .rv-card{background:var(--panel-soft,rgba(127,127,127,.1));border:1px solid var(--panel-border,rgba(127,127,127,.2));border-radius:10px;padding:5px 10px}" +
      "#rvOverlay .rv-card span{display:block;font-size:10.5px;color:var(--muted,#666);font-weight:700}#rvOverlay .rv-card b{display:block;font-size:18px;font-weight:900;line-height:1.15}" +
      "#rvOverlay .rv-sub{font-size:11px;color:var(--muted,#666);margin:0 0 10px}" +
      "#rvOverlay .rv-chip{font-size:11px;font-weight:800;padding:5px 10px;border-radius:999px;border:1px solid var(--panel-border,rgba(127,127,127,.35));background:transparent;color:inherit;cursor:pointer}" +
      "#rvOverlay .rv-chip.on{background:var(--tracker-head-bg,#333);color:var(--tracker-head-text,#fff);border-color:var(--tracker-head-bg,#333)}" +
      "#rvOverlay table{width:100%;border-collapse:collapse;font-size:13px}#rvOverlay th{text-align:left;font-size:12px;font-weight:900;padding:8px 6px;border-bottom:1px solid var(--panel-border,rgba(127,127,127,.3))}" +
      "#rvOverlay td{padding:9px 6px;vertical-align:top;border-bottom:1px solid var(--panel-border,rgba(127,127,127,.12))}" +
      "#rvOverlay tr.rv-main td{font-weight:800}#rvOverlay tr.rv-bk td:first-child{color:var(--muted,#777);font-weight:600}#rvOverlay .rv-lg{display:block;font-size:10px;font-weight:700;color:var(--muted,#777);text-transform:uppercase;margin-top:2px}" +
      "#rvOverlay .rv-more{display:block;margin:14px auto 0;font-weight:900;padding:9px 16px;border-radius:10px;border:1px solid var(--panel-border,#999);background:transparent;color:inherit;cursor:pointer}" +
      "#rvOverlay .rv-empty{padding:24px 6px;text-align:center;color:var(--muted,#777);font-weight:700}";
    document.head.appendChild(css);
    var ov = document.createElement("div");
    ov.id = "rvOverlay"; ov.setAttribute("aria-hidden", "true"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Results");
    ov.innerHTML = '<div class="rv-head"><span>Results</span><button type="button" class="rv-tag" data-rv="ftoggle" aria-label="Choose leagues" title="Choose leagues">🏷️</button><button type="button" data-rv="close" aria-label="Close results">✕</button></div><div class="rv-lgpanel" id="rvLgPanel"></div><div class="rv-body" id="rvBody"></div>';
    document.body.appendChild(ov);

    function allRows() {
      var rows = [];
      try { rows = cfg.rows() || []; } catch (e) { rows = []; try { console.warn("results view rows", e); } catch (_e) {} }
      return rows.filter(function (r) { return r && r.matchKey && r.pick; }).map(function (r) { var s = statusOf(r); return s === r.status ? r : Object.assign({}, r, { status: s }); });
    }
    /* Design: a match that two sources spell in two ways stands once: the same league, the same start, and on both sides every word of the shorter name is in the longer one */
    /* LOCKED NOTE #336: fixed for good, do not review or change. See LOCKED-NOTES.md. */
    function oneEach(list) {
      var words = function (s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter(function (w) { return w.length > 3; }); }, twin = function (x, y) { var a = words(x), b = words(y), s = a.length <= b.length ? a : b, l = s === a ? b : a; return s.length > 0 && s.every(function (w) { return l.indexOf(w) >= 0; }); }, out = [];
      list.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (g) {
        var n = g.match.split(" vs "), same = null; for (var i = out.length - 1; i >= 0 && g.t - out[i].t <= 9e5; i--) { var m = out[i].match.split(" vs "); if (g.t > 0 && out[i].league === g.league && out[i].match !== g.match && n.length === 2 && m.length === 2 && twin(n[0], m[0]) && twin(n[1], m[1])) { same = out[i]; break; } }
        if (same) g.picks.forEach(function (p) { if (!same.picks.some(function (q) { return q.pick === p.pick; })) same.picks.push(p); }); else out.push(g);
      });
      return out;
    }
    function build(rows) {
      var by = new Map();
      rows.forEach(function (r) { var g = by.get(r.matchKey); if (!g) { g = { key: r.matchKey, t: Number(r.t) || 0, league: r.league || "", leagueLabel: r.leagueLabel || r.league || "", match: r.match || "", picks: [] }; by.set(r.matchKey, g); } g.picks.push(r); if ((Number(r.t) || 0) > g.t) g.t = Number(r.t) || 0; });
      var games = oneEach(Array.from(by.values()));
      games.forEach(function (g) { g.picks.sort(cmpPick); });
      games.sort(function (a, b) { return a.t - b.t || winOf(b.picks[0]) - winOf(a.picks[0]) || String(a.match).localeCompare(String(b.match)); });
      return games;
    }
    /* Design: Today's games only; Main picks / All picks switch; the label icon opens the league list. */
    /* new text goes in only when it is another text, and the button that was in use stays in use */
    function put(el, h) {
      /* LOCKED NOTE #110: fixed for good, do not review or change. See LOCKED-NOTES.md. */
      if (el.__h === h) return; var names = ["data-rv", "data-m", "data-lg"], a = document.activeElement, k = a && el.contains(a) && a.getAttribute("data-rv") ? names.map(function (n) { return a.getAttribute(n); }) : null;
      el.__h = h; el.innerHTML = h;
      var b = k && Array.prototype.filter.call(el.querySelectorAll("[data-rv]"), function (x) { return names.every(function (n, i) { return x.getAttribute(n) === k[i]; }); })[0]; if (b) b.focus({ preventScroll: true });
    }
    function render() {
      var body = document.getElementById("rvBody"), panel = document.getElementById("rvLgPanel"); if (!body) return;
      var today = dayKey(Date.now());
      var games = build(allRows()).filter(function (g) { return g.t > 0 && dayKey(g.t) === today; });
      var lgCount = {}, lgLabel = {};
      games.forEach(function (g) { lgCount[g.league] = (lgCount[g.league] || 0) + 1; lgLabel[g.league] = g.leagueLabel; });
      var lgs = Object.keys(lgCount).sort(function (a, b) { return String(lgLabel[a]).localeCompare(String(lgLabel[b])); });
      /* LOCKED NOTE #56: fixed for good, do not review or change. See LOCKED-NOTES.md. */
      var sel = Array.isArray(S.leagues) ? S.leagues.slice() : []; /* a league you chose stays chosen on a day without its games */
      var useSel = sel.length > 0, selSet = new Set(sel), all = S.mode === "all";
      var shownGames = useSel ? games.filter(function (g) { return selSet.has(g.league); }) : games;
      var c = { win: 0, loss: 0, pending: 0, void: 0 };
      shownGames.forEach(function (g) { (all ? g.picks : g.picks.slice(0, 1)).forEach(function (p) { var k = p.status === "live" ? "pending" : p.status; c[k] = (c[k] || 0) + 1; }); });
      var dec = c.win + c.loss, hit = dec ? Math.round(100 * c.win / dec) : null;
      var tag = ov.querySelector(".rv-tag"); if (tag) tag.classList.toggle("on", useSel);
      if (panel) {
        panel.style.top = ((ov.querySelector(".rv-head") || {}).offsetHeight || 52) + "px";
        panel.classList.toggle("open", !!S.filterOpen);
        put(panel, S.filterOpen ? '<div class="rv-lgtop"><span>Leagues today' + (useSel ? " · " + sel.length + " selected" : "") + '</span><button type="button" data-rv="fclose" aria-label="Close leagues">✕</button></div>' +
          (lgs.length ? '<div class="rv-grid"><button type="button" class="rv-chip' + (useSel ? "" : " on") + '" data-rv="all">All leagues (' + games.length + ")</button>" +
            lgs.map(function (k) { return '<button type="button" class="rv-chip' + (selSet.has(k) ? " on" : "") + '" data-rv="lg" data-lg="' + esc(encodeURIComponent(k)) + '">' + esc(lgLabel[k]) + " (" + lgCount[k] + ")</button>"; }).join("") + "</div>"
            : '<div class="rv-empty">No games today yet.</div>') : "");

      }
      var html = '<div class="rv-seg"><button type="button" data-rv="mode" data-m="main" class="' + (all ? "" : "on") + '">Main picks</button><button type="button" data-rv="mode" data-m="all" class="' + (all ? "on" : "") + '">All picks</button></div>';
      html += '<div class="rv-cards"><div class="rv-card"><span>Won</span><b style="color:#1f7a3a">' + c.win + '</b></div><div class="rv-card"><span>Lost</span><b style="color:#b3261e">' + c.loss + '</b></div><div class="rv-card"><span>Pending</span><b>' + c.pending + "</b></div></div>";
      html += '<div class="rv-sub">Today, ' + esc(dayLabel(Date.now())) + " · " + (all ? "all picks" : "main picks") + ": " + (hit == null ? "none settled yet" : hit + "% won of " + dec + " settled") + (c.void ? " · " + c.void + " void" : "") +
        " · " + shownGames.length + (shownGames.length === 1 ? " game" : " games") + (useSel ? " in " + (sel.length === 1 ? esc(lgLabel[sel[0]] || sel[0]) : sel.length + " leagues") : "") + "</div>";
      if (!shownGames.length) { put(body, html + '<div class="rv-empty">No tracked games today' + (useSel ? " in the selected leagues" : "") + ".</div>"); return; }
      /* LOCKED NOTE #52: fixed for good, do not review or change. See LOCKED-NOTES.md. */
      html += "<table><thead><tr><th>Match</th><th>Pick</th><th>Actual result</th><th>Result</th></tr></thead><tbody>";
      shownGames.slice(0, S.shown).forEach(function (g, gi) {
        (all ? g.picks : g.picks.slice(0, 1)).forEach(function (p, i) {
          html += '<tr class="' + (i ? "rv-bk" : "rv-main") + '"><td>' + (i ? "Backup" : "#" + (gi + 1) + " " + esc(g.match) + (useSel && sel.length === 1 ? "" : '<span class="rv-lg">' + esc(g.leagueLabel) + "</span>")) + "</td><td>" + esc(p.pick) + (lockOf(p) ? ' <span class="lock">🔒</span>' : "") + "</td><td>" + esc(!p.actual || /^(—|–|-|NaN)$/.test(p.actual) ? "NaN" : p.actual) + "</td><td>" + badge(p.status) + "</td></tr>";
        });
      });
      html += "</tbody></table>";
      if (shownGames.length > S.shown) html += '<button type="button" class="rv-more" data-rv="more">Show more (' + (shownGames.length - S.shown) + (shownGames.length - S.shown === 1 ? " game" : " games") + " left)</button>";
      put(body, html);
    }
    function save() { try { localStorage.setItem(storeKey, JSON.stringify(S.leagues || [])); } catch (_e) {} }
    ov.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-rv]") : null; if (!b) return;
      var act = b.getAttribute("data-rv");
      if (act === "close") return close();
      if (act === "ftoggle") S.filterOpen = !S.filterOpen;
      else if (act === "fclose") S.filterOpen = false;
      /* LOCKED NOTE #134: fixed for good, do not review or change. See LOCKED-NOTES.md. */
      else if (act === "mode") { S.mode = b.getAttribute("data-m") === "all" ? "all" : "main"; S.shown = PAGE; try { localStorage.setItem(storeKey + "_mode", S.mode); } catch (_e) {} }
      else if (act === "all") { S.leagues = []; save(); S.shown = PAGE; }
      else if (act === "lg") { var k = decodeURIComponent(b.getAttribute("data-lg") || ""); var cur = new Set(S.leagues || []); if (cur.has(k)) cur.delete(k); else cur.add(k); S.leagues = Array.from(cur); save(); S.shown = PAGE; }
      else if (act === "more") S.shown += PAGE;
      render();
    });
    var timer = null;
    var from = null;
    /* LOCKED NOTE #111: fixed for good, do not review or change. See LOCKED-NOTES.md. */
    function open() { if (!S.open) from = document.activeElement; S.open = true; S.shown = PAGE; ov.classList.add("open"); ov.setAttribute("aria-hidden", "false"); render(); var x = ov.querySelector("[data-rv=close]"); if (x) x.focus({ preventScroll: true }); if (!timer) timer = setInterval(function () { if (S.open && !document.hidden) render(); }, 10000); }
    function close() { if (S.open && from && from.focus) from.focus({ preventScroll: true }); from = null; S.open = false; S.filterOpen = false; ov.classList.remove("open"); ov.setAttribute("aria-hidden", "true"); if (timer) { clearInterval(timer); timer = null; } }
    function addButton() {
      var host = document.querySelector(cfg.headSelector || "#trackerModal .tracker-head-actions");
      if (!host || document.getElementById("trackerResultsBtn")) return !!host;
      var btn = document.createElement("button");
      btn.type = "button"; btn.id = "trackerResultsBtn"; btn.className = "tracker-insights-btn"; btn.title = "Results by match (filter by league)"; btn.setAttribute("aria-label", "Results"); btn.textContent = "📊";
      btn.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); open(); });
      host.insertBefore(btn, host.firstChild);
      return true;
    }
    if (!addButton()) document.addEventListener("DOMContentLoaded", addButton);
    document.addEventListener("keydown", function (e) { if (S.open && e.key === "Escape") close(); });
    window.ResultsView = { open: open, close: close, render: render, _build: function () { return build(allRows()); } };
    return window.ResultsView;
  }
  window.installResultsView = install;
})();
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
function log(level, section, msg, data) {
const entry = {
ts: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }),
level: level,
section: section || "CORE",
msg: msg,
data: data !== undefined ? data : null
};
_log.unshift(entry);
if (_log.length > LOG_LIMIT) _log = _log.slice(0, LOG_LIMIT);
if (_isOpen) _render();
}
function clear() {
_log = [];
_render();
}
function toggleFilter() {
const levels = [ "ALL", "ERROR", "WARN" ];
_currentLogLevel = levels[(levels.indexOf(_currentLogLevel) + 1) % levels.length];
_showOnlyErrors = _currentLogLevel !== "ALL";
_render();
}
function copy(btnEl) {
const visibleLogs = _log.filter(e => _currentLogLevel === "ALL" || e.level === _currentLogLevel || _currentLogLevel === "ERROR" && e.level === "VERDICT" || _currentLogLevel === "WARN" && (e.level === "ERROR" || e.level === "VERDICT"));
const textArr = visibleLogs.slice().reverse().map(e => {
let line = "[" + e.ts + "] [" + e.level + "] [" + e.section + "] " + e.msg;
if (e.data !== null) {
try {
line += " | " + JSON.stringify(e.data);
} catch (x) {
line += " | " + String(e.data);
}
}
return line;
});
const text = textArr.join(String.fromCharCode(10, 10));
const finish = ok => {
if (!ok) log("WARN", "AFDB", "Clipboard blocked — log not copied");
if (btnEl && !btnEl.isConnected) btnEl = [ ...document.querySelectorAll("#afdbPanel button") ].find(b => (b.getAttribute("onclick") || "").includes("AFDB.copy")) || btnEl;
if (btnEl) {
const origText = "📋 Copy Log";
btnEl.innerHTML = ok ? "✅ COPIED!" : "❌ FAIL";
setTimeout(() => {
if (btnEl) btnEl.innerHTML = origText;
}, 1500);
}
};
copyTextToClipboard(text, finish);
}
function _render() {
const panel = document.getElementById("afdbPanel");
if (!panel) return;
const visibleLogs = _log.filter(e => _currentLogLevel === "ALL" || e.level === _currentLogLevel || _currentLogLevel === "ERROR" && e.level === "VERDICT" || _currentLogLevel === "WARN" && (e.level === "ERROR" || e.level === "VERDICT"));
const logRows = visibleLogs.map(e => {
const def = LEVELS[e.level] || LEVELS.INFO;
const icon = ICONS[e.level] || "•";
let dataHtml = "";
if (e.data !== null) {
let ds;
try {
ds = typeof e.data === "object" ? JSON.stringify(e.data, null, 2) : String(e.data);
} catch (x) {
ds = String(e.data);
}
dataHtml = '<pre style="color:#888;font-size:9px;margin:4px 0 0 0;padding:6px;background:#070707;border-left:2px solid #222;white-space:pre-wrap;word-break:break-all;">' + esc(ds) + "</pre>";
}
return '<div style="padding:8px;border-bottom:1px solid #151515;"><div style="display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap;"><span style="color:#555;font-size:9px;min-width:65px;flex-shrink:0;">' + esc(e.ts) + '</span><span style="color:' + def.color + ';font-size:10px;font-weight:900;min-width:75px;flex-shrink:0;">' + icon + " " + esc(e.level) + '</span><span style="color:#777;font-size:9px;min-width:80px;flex-shrink:0;">[' + esc(e.section) + ']</span><span style="color:' + def.color + ';font-size:11px;font-weight:700;flex:1;white-space:pre-wrap;">' + esc(e.msg) + "</span></div>" + dataHtml + "</div>";
}).join("");
const headerBtns = '<button onclick="AFDB.copy(this)" style="background:#111;border:1px solid #333;color:#49d45f;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;border-radius:4px;">📋 Copy Log</button><button onclick="AFDB.clear()" style="background:#111;border:1px solid #333;color:#ff5c61;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;border-radius:4px;">🗑️ Clear</button><button onclick="triggerTrackerMilitaryRaid()" style="background:#2a0608;border:1px solid #d91f26;color:#fff;padding:6px 12px;font-size:11px;font-weight:900;cursor:pointer;border-radius:4px;box-shadow:0 0 8px rgba(217,31,38,0.4);">🚨 MILITARY RAID</button><button onclick="window.openVisualReportFromDebug()" style="background:#111;border:1px solid #333;color:#d4af37;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;border-radius:4px;">📊 Tracker Report</button><button onclick="AFDB.close()" style="background:#111;border:1px solid #555;color:#ccc;padding:6px 12px;font-size:11px;font-weight:900;cursor:pointer;border-radius:4px;">✕ Close</button>';
/* LOCKED NOTE #160: fixed for good, do not review or change. See LOCKED-NOTES.md. */
const emptyMsg = _log.length ? "No entries at this level." : "No log entries yet. Run a fetch.";
const filterLabel = `🎯 LEVEL: ${_currentLogLevel}`;
const wasAt = panel.children[1] ? panel.children[1].scrollTop : 0, wasHigh = panel.children[1] ? panel.children[1].scrollHeight : 0;
/* LOCKED NOTE #146: fixed for good, do not review or change. See LOCKED-NOTES.md. */
panel.innerHTML = '<div style="background:#080808;border-bottom:1px solid #222;padding:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;flex-shrink:0;position:relative;">' + usageBadgeHtml() + '<div style="display:flex;align-items:center;gap:6px;"><button type="button" id="appNotifyBtn" title="Notifications" aria-label="Notifications" onclick="window.appNotifyPanel&&window.appNotifyPanel()" style="background:none;border:0;font-size:18px;padding:0 2px;cursor:pointer;line-height:1;">\ud83d\udd14</button><div style="color:#d4af37;font-size:14px;font-weight:900;letter-spacing:1px;">🔬 AUTO-FETCH DEBUG BRAIN (FB)</div></div><div style="display:flex;gap:8px;flex-wrap:wrap;">' + headerBtns + "</div></div>" +  '<div style="display:flex;flex-direction:column;flex:1;overflow-y:auto;background:#0a0a0a;"><div style="flex:1;"><div style="padding:10px 12px;background:#111;color:#d4af37;font-size:11px;font-weight:900;text-transform:uppercase;position:sticky;top:0;z-index:10;border-bottom:1px solid #222;display:flex;justify-content:space-between;align-items:center;"><span>📡 FETCH & ENGINE LOGS</span><button onclick="AFDB.toggleFilter()" style="background:none;border:none;color:#4ea9ff;font-size:14px;font-weight:bold;cursor:pointer;">' + filterLabel + '</button></div><div style="padding-bottom:15px;">' + (logRows || '<div style="color:#555;font-size:12px;text-align:center;padding:30px;font-weight:bold;">' + emptyMsg + "</div>") + "</div></div></div>";
/* LOCKED NOTE #140: fixed for good, do not review or change. See LOCKED-NOTES.md. */
if (wasAt && panel.children[1]) panel.children[1].scrollTop = wasAt + Math.max(0, panel.children[1].scrollHeight - wasHigh); /* new lines come in at the top: the line that is being read stays in its place */
}
function open() {
_isOpen = true;
const ov = document.getElementById("afdbOverlay");
if (ov) {
ov.style.display = "flex";
_render();
refreshUsage();
}
}
function close() {
_isOpen = false;
if (_usageTimer) { clearTimeout(_usageTimer); _usageTimer = null; }
const ov = document.getElementById("afdbOverlay");
if (ov) ov.style.display = "none";
}
return {
log: log,
clear: clear,
copy: copy,
toggleFilter: toggleFilter,
open: open,
close: close,
usageBadgeHtml: usageBadgeHtml,
refreshUsage: refreshUsage,
get isOpen() {
return _isOpen;
},
get logs() {
return _log;
}
};
}();
window.AFDB = AFDB;
/* Design: every box of the Learning page carries a ℹ️ at its top right, as in basketball. It opens
   an information card with that box's own title and words; it changes nothing. The Learning page
   itself is drawn by app.js and redrawn often, so the buttons are put back after every redraw.
   Home and game loading are untouched: only .fb-learn boxes are decorated. */
(function () {
  "use strict";
  if (window.fbInfo) return;
  var overlay = null, titleEl = null, bodyEl = null, closeBtn = null, trigger = null, queued = false;
  function textOf(el) { return String((el && el.textContent) || "").replace(/\s+/g, " ").trim(); }
  function style() {
    if (document.getElementById("fbInfoStyle")) return;
    var css = document.createElement("style"); css.id = "fbInfoStyle";
    css.textContent =
      ".fb-learn details.sec,.fb-learn .hero,.fb-learn .bbg-t{position:relative}" +
      ".fb-learn .fb-info-btn{position:absolute;z-index:6;top:6px;right:6px;display:flex;align-items:center;justify-content:center;width:20px;height:20px;min-width:20px;padding:0;margin:0;background:#151f2e;color:#55d6ff;border:1px solid #39485d;font:10px/1 system-ui,-apple-system,sans-serif;box-shadow:none;border-radius:0;cursor:pointer}" +
      ".fb-learn .sec-summary{padding-right:36px}" +
      "#fbInfoOverlay{display:none;position:fixed;inset:0;z-index:20000;align-items:center;justify-content:center;padding:12px;background:rgba(3,8,15,.82);box-sizing:border-box}" +
      "#fbInfoOverlay.open{display:flex}" +
      "#fbInfoOverlay .fb-info-card{position:relative;width:min(620px,100%);max-height:min(82dvh,760px);display:flex;flex-direction:column;overflow:hidden;background:#101824;color:#eaf0f8;border:1px solid #314256;border-top:2px solid #55d6ff;box-shadow:0 12px 36px rgba(0,0,0,.42);font:14px/1.5 system-ui,-apple-system,sans-serif}" +
      "#fbInfoOverlay .fb-info-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:14px 14px 10px;border-bottom:1px solid #2a3749;flex-shrink:0;background:#131d2a}" +
      "#fbInfoOverlay .fb-info-head h3{font-size:17px;line-height:1.3;margin:0;color:#f4f8ff;padding-right:4px}" +
      "#fbInfoOverlay .fb-info-close{flex:0 0 auto;margin:0;padding:6px 9px;background:#1b2939;color:#eaf0f8;border:1px solid #39485d;font-size:12px;cursor:pointer}" +
      "#fbInfoOverlay .fb-info-body{padding:12px 16px 16px;overflow:auto;overscroll-behavior:contain;font-size:13px;line-height:1.55;color:#d9e3ef}" +
      "#fbInfoOverlay .fb-info-body p{margin:0 0 10px}";
    (document.head || document.documentElement).appendChild(css);
  }
  function build() {
    if (overlay) return overlay;
    style();
    overlay = document.createElement("div"); overlay.id = "fbInfoOverlay"; overlay.setAttribute("aria-hidden", "true");
    var card = document.createElement("section"); card.className = "fb-info-card"; card.setAttribute("role", "dialog"); card.setAttribute("aria-modal", "true"); card.setAttribute("aria-labelledby", "fbInfoTitle");
    var head = document.createElement("div"); head.className = "fb-info-head";
    titleEl = document.createElement("h3"); titleEl.id = "fbInfoTitle"; titleEl.textContent = "Information";
    closeBtn = document.createElement("button"); closeBtn.type = "button"; closeBtn.className = "fb-info-close"; closeBtn.textContent = "Close ✕";
    closeBtn.addEventListener("click", close);
    head.appendChild(titleEl); head.appendChild(closeBtn);
    bodyEl = document.createElement("div"); bodyEl.className = "fb-info-body"; bodyEl.id = "fbInfoBody";
    card.appendChild(head); card.appendChild(bodyEl); overlay.appendChild(card);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    document.body.appendChild(overlay);
    return overlay;
  }
  function show(title, body, from) {
    build();
    trigger = from || document.activeElement;
    titleEl.textContent = String(title || "Information");
    bodyEl.textContent = "";
    String(body || "").split(/\n+/).filter(Boolean).forEach(function (line) { var p = document.createElement("p"); p.textContent = line; bodyEl.appendChild(p); });
    overlay.classList.add("open"); overlay.setAttribute("aria-hidden", "false");
    if (closeBtn && closeBtn.focus) closeBtn.focus();
  }
  function close() {
    if (!overlay) return;
    overlay.classList.remove("open"); overlay.setAttribute("aria-hidden", "true");
    if (trigger && trigger.isConnected !== false && trigger.focus) { try { trigger.focus(); } catch (_e) {} }
    trigger = null;
  }
  function decorate(scope) {
    var root = scope || document;
    if (!root || !root.querySelectorAll) return 0;
    style();
    var boxes = root.querySelectorAll(".fb-learn details.sec, .fb-learn .hero, .fb-learn .bbg-t"), added = 0;
    Array.prototype.forEach.call(boxes, function (box) {
      if (!box || box.__fbInfoBtn || (box.querySelector && box.querySelector(".fb-info-btn"))) return;
      var title = textOf(box.querySelector && (box.querySelector(".sec-title") || box.querySelector("h2") || box.querySelector("span"))) || "Section information";
      title = title.slice(0, 110);
      var desc = textOf(box.querySelector && (box.querySelector(".muted") || box.querySelector("i"))).slice(0, 650);
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "fb-info-btn"; btn.textContent = "ℹ️";
      btn.setAttribute("aria-label", "Information about " + title);
      btn.setAttribute("title", "Information about " + title);
      btn.addEventListener("click", function (e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        show(title + " — information",
          (desc || "This box presents learning information for “" + title + "”.") + "\n" +
          "Use the displayed counts and state together. These diagnostics are descriptive; they do not guarantee future prediction outcomes. Opening this help does not change engine settings or stored results. Five markets only: Over/Under goals, Both Teams To Score, Double Chance / Draw No Bet, Asian Handicap, Team total goals.",
          btn);
      });
      box.__fbInfoBtn = btn;
      var summary = box.querySelector && box.querySelector("summary");
      if (summary) summary.appendChild(btn); else if (box.firstChild) box.insertBefore(btn, box.firstChild); else box.appendChild(btn);
      added++;
    });
    return added;
  }
  function queue() {
    if (queued) return; queued = true;
    (window.requestAnimationFrame || setTimeout)(function () { queued = false; if (document.querySelector && document.querySelector(".fb-learn")) decorate(document); });
  }
  function install() {
    if (!document.body) return;
    decorate(document);
    if (typeof MutationObserver !== "undefined") new MutationObserver(queue).observe(document.body, { subtree: true, childList: true });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && overlay && overlay.classList.contains("open")) close(); });
  }
  window.fbInfo = { show: show, close: close, decorate: decorate };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install); else install();
})();
