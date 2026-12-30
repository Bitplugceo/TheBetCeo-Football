/* LOCKED INPUT FILE. Owner order (21 Dec 2026): this code fetches or reads stats, fixtures or market lines. No AI model or developer may
   change, rename, refactor or "fix" it unless the owner asks for that change in their own words.
   tests/locked-inputs.test.mjs fails, and the worker is not deployed, when it is changed. */
/* Design: What the recorder has to know about football. Every number and name here was read from the bookmaker's own answer on 25 December 2026
   (tools/look.mjs). Bangbet has the same numbers as SportyBet (worker/bb-lines.js).
     SportyBet (Sportradar's numbers): 1 home, draw, away    18 over/under goals    10 double chance    11 draw no bet    16 Asian handicap    19/20 team totals    29 both teams to score. All count ninety minutes. */
export const PREFIX = "fb/v1/lines/", SPORTRADAR = 1;
export const BLOCKED = /simulated|\bsrl\b|virtual|\besoccer\b|e-?football|esport|cyber|\(e\)/i;
export const SPORTY = { result: "1", total: "18" }, SPORTY_IDS = { home: "1", draw: "2", away: "3", over: "12", under: "13" };
/* how a game can end (status in Sportradar's list): after ninety minutes, after extra time, after penalties. Void: cancelled, broken off, given away. 60 is postponed: the game comes back */
export const ENDED = [100, 110, 120], EXTRA = [110, 120], VOID = [70, 80, 90, 91, 92, 93];
