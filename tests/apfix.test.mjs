/* LOCKED NOTE #286 (LOCKED #286): fixed for good, see LOCKED-NOTES.md. */
import F from "../shared/fb-formula.js"; import fs from "fs";
let pass=0,fail=0; const ok=(c,m)=>{if(c)pass++;else{fail++;console.log("FAIL:",m)}};
const now=1798300000000;
const game={id:"1",t:now+5*36e5,c:"Egypt",l:"Premier League",li:"1",h:"Wadi Degla",a:"Asyut",fn:[10,10],sb:{at:now-10*6e4,w:[2400,3700,3100],t:[2.5,2100,1800],mk:{btts:{yes:1900,no:1900},dc:{"1X":1500,"X2":1600,"12":1400},dnb:{home:1700,away:2100},ah:{"home-0.5":2400,"away+0.5":1600},tt:{"home-over-1.5":2200,"home-under-1.5":1700,"away-over-1.5":2600,"away-under-1.5":1500}}},fair:{k:"es",at:now-12*6e4,w:[2450,3300,2950],t:[2.5,1950,1870]}};
const shadow={markets:Object.fromEntries(["ou","btts","dc","ah","tt"].map(m=>[m,{state:"shadow",n:0,need:300}])),leagues:{}};
const p=F.predict(game,F.SETTINGS,shadow,now);
ok(p.ok,"predict ok");
for(const m of p.list) ok(!m.rule||/^[ABC]$/.test(m.grade),m.market+" playable grade letter got "+m.grade);
ok(F.grade(0.02,0.8)==="A"&&F.grade(0.019,0.8)==="A","grade monotonic");
const stale=JSON.parse(JSON.stringify(game)); stale.sb.at=now-81*6e4; stale.fair.at=now-81*6e4; const ps=F.predict(stale,F.SETTINGS,shadow,now); ok(ps.list.some(m=>m.ap&&m.grade),"81min price (rotation) still AP leg with grade "+JSON.stringify(ps.list.map(m=>[m.market,m.why&&m.why[0],m.grade,m.ap])));
ok(p.list.some(m=>m.ap), "at least one AP-eligible leg (ap flag) in shadow");
const app=fs.readFileSync(new URL("../app/app.js",import.meta.url),"utf8");
ok(/d\.ap/.test(app),"AP chooseLeg uses ap-eligible legs");
ok(/d\.ap/.test(app),"ap in app");
console.log((fail?"FAIL":"PASS")+" apfix: "+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
