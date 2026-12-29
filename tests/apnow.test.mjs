/* LOCKED NOTE #287 (LOCKED #287): fixed for good, see LOCKED-NOTES.md. */
import F from "../shared/fb-formula.js"; import fs from "fs";
let pass=0,fail=0; const ok=(c,m)=>{if(c)pass++;else{fail++;console.log("FAIL:",m)}};
const now=1798510000000, shadow={markets:Object.fromEntries(["ou","btts","dc","ah","tt"].map(m=>[m,{state:"shadow",n:0,need:300}])),leagues:{}};
// live-like: sb price 5h old (rotation+clock sleep), no mk prices yet, fair apart, edge may be <2%
const g={id:"1",t:now+5*36e5,c:"Egypt",l:"Premier League",li:"1",h:"Wadi Degla",a:"Asyut Petroleum",fn:[10,10],sb:{at:now-300*6e4,w:[2400,3700,3100],t:[2.5,2500,1600]},fair:{k:"es",at:now-10*6e4,w:[2450,3300,2950],t:[2.5,2600,1550]}};
const p=F.predict(g,F.SETTINGS,shadow,now);
ok(p.ok,"predict ok");
ok(p.list.some(m=>m.ap&&/^[ABC]$/.test(m.grade)&&m.price>1),"priced shadow AP leg with grade despite stale/no-mk: "+JSON.stringify(p.list.map(m=>[m.market,m.pick,m.chance,m.price,m.edge,m.why&&m.why[0],m.grade,m.ap,m.rule,m.play])));
ok(p.list.every(m=>!m.play),"never PLAY in shadow");
ok(p.list.filter(m=>m.ap).every(m=>m.grade),"AP legs graded, not NaN");
// no price at all: no AP leg invented
const g2=JSON.parse(JSON.stringify(g)); delete g2.sb; const p2=F.predict(g2,F.SETTINGS,shadow,now);
ok(!p2.ok||p2.list.every(m=>!m.ap),"no price, no invented AP leg");
// few form: no AP
const g3=JSON.parse(JSON.stringify(g)); g3.fn=[3,10]; const p3=F.predict(g3,F.SETTINGS,shadow,now);
ok(p3.list.every(m=>!m.ap),"few form no AP leg");
const g4=JSON.parse(JSON.stringify(g)); g4.fn=[0,0]; const p4=F.predict(g4,F.SETTINGS,shadow,now);
ok(p4.list.some(m=>m.ap&&m.grade&&!m.rule&&!m.play),"unknown form: graded SHADOW AP leg, never rule/play "+JSON.stringify(p4.list.map(m=>[m.why&&m.why[0],m.grade,m.ap])));
const g5=JSON.parse(JSON.stringify(g)); g5.sb.t=[2.5,10000,10000]; ok(F.predict(g5,F.SETTINGS,shadow,now).list.every(m=>!m.ap),"too-good stale price no AP leg");
const g6=JSON.parse(JSON.stringify(g)); g6.sb.at=now+864e5; ok(F.predict(g6,F.SETTINGS,shadow,now).list.every(m=>!m.ap),"future price no AP leg");
const app=fs.readFileSync(new URL("../app/app.js",import.meta.url),"utf8");
ok(/d\.ap/.test(app),"app chooses ap legs");
console.log((fail?"FAIL":"PASS")+" apnow: "+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
