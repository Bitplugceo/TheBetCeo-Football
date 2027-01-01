import { APP } from "./page-text.mjs";
import F from "../shared/fb-formula.js"; import fs from "fs";
let pass=0,fail=0; const ok=(c,m)=>{if(c)pass++;else{fail++;console.log("FAIL:",m)}};
const now=1798510000000, shadow={markets:Object.fromEntries(["ou","btts","dc","ah","tt"].map(m=>[m,{state:"shadow",n:0,need:300}])),leagues:{}};
// LOCKED #48: no prices at all; own ratings + Bangbet lines + SportyBet catalogue decide
const g={id:"1",t:now+5*36e5,c:"Egypt",l:"Premier League",li:"1",h:"Wadi Degla",a:"Asyut Petroleum",fn:[5,5],rt:[1.9,0.9],sporty:{at:now-5*6e4,boxes:["ou","btts","dc","ah-","ah+","tth","tta"]},bangbet:{at:now-5*6e4,boxes:["ou","btts","dc","ah-","ah+","tth","tta"]},sporty:{at:now-10*6e4,boxes:['w','ou','btts','dc','ah-','ah+','tth','tta']},sb:{at:now-100*6e4,w:[2400,3700,3100],t:[2.5,2500,1600]},fair:{k:"es",at:now-10*6e4,w:[2450,3300,2950],t:[2.5,2600,1550]}};
const p=F.predict(g,F.SETTINGS,shadow,now);
ok(p.ok,"predict ok");
ok(p.list.some(m=>m.ap&&/^[ABC]$/.test(m.grade)&&!("price" in m)),"AP leg with grade, no price: "+JSON.stringify(p.list.map(m=>[m.market,m.pick,m.chance,m.edgePct,m.why&&m.why[0],m.grade,m.ap,m.rule,m.play])));
ok(p.list.some(m=>m.play),"threshold picks PLAY; shadow/graduation deleted (LOCKED #48)");
ok(p.list.filter(m=>m.ap).every(m=>m.grade),"AP legs graded, not NaN");
// no Bangbet lines: no AP leg invented
const g2=JSON.parse(JSON.stringify(g)); delete g2.bangbet; delete g2.sb; const p2=F.predict(g2,F.SETTINGS,shadow,now);
ok(p2.list.every(m=>!m.ap&&m.why[0]==="no_bangbet_line"),"no Bangbet line, no invented AP leg");
// few form: no AP
const g3=JSON.parse(JSON.stringify(g)); g3.fn=[3,5]; const p3=F.predict(g3,F.SETTINGS,shadow,now);
ok(p3.list.every(m=>!m.ap),"few form no AP leg");
const g4=JSON.parse(JSON.stringify(g)); g4.fn=[0,0]; const p4=F.predict(g4,F.SETTINGS,shadow,now);
ok(p4.list.every(m=>!m.ap&&!m.rule&&!m.play),"unknown form: NO PLAY, never rule/play "+JSON.stringify(p4.list.map(m=>[m.why&&m.why[0],m.grade,m.ap])));
const g5=JSON.parse(JSON.stringify(g)); g5.sb={at:now-6e4,t:[2.5,10000,10000],w:[1100,9000,9000]}; ok(F.predict(g5,F.SETTINGS,shadow,now).list.some(m=>m.ap),"wild odds values change nothing (LOCKED #48)");
const g6=JSON.parse(JSON.stringify(g)); g6.sporty.at=now-100*6e4; ok(F.predict(g6,F.SETTINGS,shadow,now).list.every(m=>!m.ap&&m.why[0]==="sporty_stale"),"stale SportyBet catalogue no AP leg");
const app=APP;
ok(/d\.ap/.test(app),"app chooses ap legs");
console.log((fail?"FAIL":"PASS")+" apnow: "+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
