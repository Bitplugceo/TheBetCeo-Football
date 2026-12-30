/* Design: what books.js has to know about football (soccer). The numbers are SportyBet's own (Sportradar's), all count ninety minutes:
     1 home, draw, away    18 over/under goals    10 double chance    11 draw no bet    16 Asian handicap    19, 20 team totals    29 both teams to score
   Superbet sends 3.5 megabytes for one game, more than this Worker may read, so it is not asked here */
const OU = ["12", "13"], HA = ["1714", "1715"];
export const PREFIX = "fb/v1/books/", SPORT = 1, PER_RUN = 6, BLOCKED = /simulated|\bsrl\b|virtual|\besoccer\b|e-?football|esport|cyber|\(e\)/i;
/* how many hours ahead the timer reads, and after how many minutes a game that starts later than in 6 hours is read again. A game that is opened, played or booked is read at that moment */
export const AHEAD_H = 25, FAR_MIN = 180;
export const MARKETS = { 1: [["1", "2", "3"], null], 10: [["9", "10", "11"], null], 11: [["4", "5"], null], 18: [OU, "total"], 19: [OU, "total"], 20: [OU, "total"], 16: [HA, "hcp"], 29: [["74", "76"], null] };
export const FULL = 8, FEW = [];
export const SUPER = null;
