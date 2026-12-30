/* The scripts and styles of the finished page, one by one, as the phone gets them. */
import fs from "node:fs";
export const PAGE = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const one = (tag, mark) => { const hit = [...PAGE.matchAll(new RegExp("<" + tag + "\\b[^>]*>\\n([\\s\\S]*?)\\n</" + tag + ">", "g"))].map((m) => m[1]).filter((s) => s.includes(mark)); if (hit.length !== 1) throw new Error(hit.length + " " + tag + "s hold " + mark); return hit[0]; };
export const SCREENS = one("script", "AFDB = "), APP = one("script", "function drawHome("), /* Auto Parlay is its own script, as in the other engines */ PARLAY = one("script", "FB_AUTOPARLAY_V1"), OWN = "/* only football's own;";
const css = one("style", OWN); export const LOOK = css.slice(0, css.indexOf(OWN)), OWN_LOOK = css.slice(css.indexOf(OWN));
