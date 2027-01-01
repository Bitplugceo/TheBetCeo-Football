/* LOCKED #47: football sealed, owner 31 Dec 2026. */
import F from "../shared/fb-formula.js"; import fs from "node:fs";
let p=0,f=0; const ok=(c,m,d)=>{c?p++:(f++,console.log("FAIL",m,JSON.stringify(d||"").slice(0,300)))};
const MIN=6e4,H=36e5,now=1798300000000,open={markets:Object.fromEntries(["ou","btts","dc","ah","tt"].map(m=>[m,{state:"open"}])),leagues:{}};
const mk={btts:{yes:2100,no:1700},dc:{"1X":1600,"X2":1700,"12":1500},ah:{"home-0.5":2600,"away+0.5":1500},tt:{"home-over-1.5":2300,"home-under-1.5":1600,"away-over-1.5":2700,"away-under-1.5":1450}};
const game=o=>Object.assign({t:now+5*H,c:"England",l:"Premier League",li:"17",h:"Home",a:"Away",fn:[5,5],rt:[1.9,0.9],sporty:{at:now-5*6e4,boxes:["ou","btts","dc","ah-","ah+","tth","tta"]},bangbet:{at:now-5*6e4,boxes:["ou","btts","dc","ah-","ah+","tth","tta"]},sb:{at:now-10*MIN,w:[2400,3700,3100],t:[2.5,2150,1700],mk},fair:{k:"es",at:now-12*MIN,w:[2450,3300,2950],t:[2.5,1950,1870]}},o);
ok(F.RULE.fresh===90,"freshness 90",F.RULE);
ok(F.predict(game({fn:[4,5]}),null,open,now).markets.ou.why?.[0]!=="few_form","min-4 form allowed");
ok(F.predict(game({fn:[3,5]}),null,open,now).list.every(m=>!m.play&&!m.ap),"3 form NO PLAY");
ok(F.predict(game({li:""}),null,open,now).list.every(m=>!m.play&&m.why[0]==="unknown_league"),"unknown league NO PLAY");
ok(F.predict(game({li:"unknown"}),null,open,now).list.every(m=>!m.play),"unknown li NO PLAY");
{const g=game({sporty:{at:now-100*MIN,boxes:['w','ou','btts','dc','ah-','ah+','tth','tta']}});const r=F.predict(g,null,open,now);ok(!r.markets.ou.play&&r.markets.ou.why[0]==="sporty_stale","catalogue freshness 90 (LOCKED #48)",r.markets.ou.why)}
{const p1=F.predict(game({sporty:{at:now-5*MIN,boxes:["w","ou"],absent:["ou"]}}),null,open,now);ok(p1.markets.ou.why[0]==="not_listed"&&!p1.markets.ou.ap,"absence immediate not-listed")}
{const p1=F.predict(game({sporty:{at:now-5*MIN,boxes:["w","ou"],gone:true}}),null,open,now);ok(p1.list.every(m=>m.why[0]==="not_listed"),"gone game immediate")}
ok(F.sportyCatalogue(game()).outcomes?.includes("ou:over"),"outcome-level catalogue",F.sportyCatalogue(game()));
for(const file of ["parts/09-predict/02-output-table.js","parts/01-start/02-screens.js","parts/12-learner/03-draw-lab.js"]){const s=fs.readFileSync(file,"utf8");ok(!/Price " \+|@ " \+ d\.price|pick,price,chance/.test(s),"price not shown "+file)}
const ag=fs.readFileSync("AGENTS.md","utf8");ok(!/fix for one is a fix for all|Price and edge are shown/.test(ag)&&/odds\/price are deleted/.test(ag)&&/Superbet is deleted entirely/.test(ag),"AGENTS LOCKED #48");
const slate=fs.readFileSync("tools/slate-core-01.mjs","utf8");ok(/onList = \(g, last\) => !!\(g\.sb/.test(slate),"hide Bangbet-only slate");
ok(typeof F.bangbetWanted==="function"&&F.bangbetWanted([{id:1,sporty:{boxes:["ou"]}},{id:2}]).length===1,"Bangbet only listed ids");
console.log(`batch1 ${p} passed, ${f} failed`);process.exit(f?1:0);
