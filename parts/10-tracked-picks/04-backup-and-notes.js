/* PART of index.html. */
  function saveBanner(on) {
    var e = $("fbSaveBanner");
    if (!e) { e = document.createElement("div"); e.id = "fbSaveBanner"; e.setAttribute("role", "alert"); e.style.cssText = "background:#7f1d1d;color:#fff;padding:10px 12px;font-size:13px;font-weight:800;line-height:1.4"; e.textContent = "⚠️ Picks could not be saved on this phone. They stay on this screen and are sent to the server, but may be lost if you close the app. Free some space, then make any change to try again."; var sum = $("trackerSummary"); if (sum && sum.parentNode) sum.parentNode.insertBefore(e, sum); else document.body.appendChild(e); }
    e.style.display = on ? "block" : "none";
  }
  function shareBackup() {
    var name = "football-backup-" + dayKey(Date.now()) + ".json", text = JSON.stringify({ engine: "football", v: 1, at: Date.now(), rows: mine.rows, del: mine.del }), fallback = function () { file(name, text, "application/json"); };
    try {
      if (navigator.share && navigator.canShare && window.File) {
        var f = new File([text], name, { type: "application/json" });
        if (navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: "TheBetCeo Football backup" }).then(function () { toast("Backup shared"); note("SUCCESS", "backup", "shared " + name); }, function (e) { if (e && e.name === "AbortError") return; note("WARN", "backup share", String(e && e.message || e)); fallback(); });
          return;
        }
      }
    } catch (e) { if (e && e.name === "AbortError") return; note("WARN", "backup share", String(e && e.message || e)); }
    fallback();
  }
  var toastT = 0; function toast(t) { var e = $("fbToast"); if (!e) { e = document.createElement("div"); e.id = "fbToast"; e.setAttribute("role", "status"); e.style.cssText = "position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 80px);transform:translateX(-50%);background:#111827;color:#fff;padding:10px 16px;border-radius:10px;font-size:13px;z-index:2147483002;max-width:86vw;text-align:center"; document.body.appendChild(e); } e.textContent = t; e.style.display = "block"; clearTimeout(toastT); toastT = setTimeout(function () { e.style.display = "none"; }, 2600); }
  var CLOSE = '<button type="button" class="row-btn" data-sheet="close">Close</button>'; function sheet(html) { $("sheetCard").innerHTML = html; $("sheet").classList.add("open"); $("sheet").setAttribute("aria-hidden", "false"); } function unsheet() { $("sheet").classList.remove("open"); $("sheet").setAttribute("aria-hidden", "true"); }
