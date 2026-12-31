/* PART of index.html. */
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
