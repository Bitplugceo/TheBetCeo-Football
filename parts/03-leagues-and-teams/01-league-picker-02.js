/* PART of index.html. */
var d = document.createElement("div");
d.className = "bbo" + (o.value === sel.value ? " sel" : "");
d.textContent = t;
d.dataset.v = o.value;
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
labelPollTimer = setInterval(function() {
if (!document.hidden && sel.value !== lastV) {
lastV = sel.value;
label();
}
}, 700);
}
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
/* LOCKED NOTE #10: chosen by the owner, see LOCKED-NOTES.md. */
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
