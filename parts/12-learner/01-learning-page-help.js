/* PART of index.html. */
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
