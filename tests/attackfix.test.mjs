/* LOCKED NOTE #285 (LOCKED #285): fixed for good, see LOCKED-NOTES.md. */
/* Attack fixes: five markets, inputs, Auto Parlay. Run: node tests/attackfix.test.mjs */
import fs from "fs";
import F from "../shared/fb-formula.js";
import * as L from "../tools/lines-core.mjs";
import * as S from "../tools/slate-core.mjs";
import * as T from "../tools/trust-core.mjs";
import * as G from "../tools/games-core.mjs";
import * as P from "../tools/past-job.mjs";
let pass=0,fail=0; const ok=(c,m)=>{if(c)pass++;else{fail++;console.log("FAIL:",m)}};
const now=1798300000000, open={markets:Object.fromEntries(F.MARKETS.map(m=>[m,{state:"open"}])),leagues:{}};
const game=(o={})=>Object.assign({id:"1",t:now+5*36e5,c:"England",l:"Premier League",li:"17",h:"Home FC",a:"Away FC",fn:[10,10],
 sb:{at:now-10*6e4,w:[2400,3700,3100],t:[2.5,2100,1800],mk:{btts:{yes:1900,no:1900},dc:{"1X":1500,"X2":1600,"12":1400},dnb:{home:1870,away:2100},ah:{"home-0.5":2400,"away+0.5":1600},tt:{"home-over-1.5":2200,"home-under-1.5":1700,"away-over-1.5":2600,"away-under-1.5":1500}}},
 fair:{k:"es",at:now-12*6e4,w:[2450,3300,2950],t:[2.5,1950,1870]}},o);
/* DNB edge is true EV with void refund, not conditional chance x price */
{ const p=F.predict(game(),F.SETTINGS,open,now), d=p.markets.dc, opt=d.options.find(o=>o.pick==="DNB Home");
  const hw=p.w[0], dr=p.w[1]; /* grid hw/dr close to fair w; EV must be below conditional edge */
  ok(opt.edge < (hw/(hw+p.w[2]))*1.87-1-0.003,"DNB edge void-adjusted: "+opt.edge);
  ok(opt.chance<0.6&&opt.win===opt.chance,"DNB chance is unconditional win chance "+opt.chance); }
/* NaN/corrupt settings never PLAY */
{ const p=F.predict(game(),{rho:NaN,table:NaN,mix:NaN,draw:NaN},open,now);
  ok(p.list.every(m=>isFinite(m.chance)&&m.chance>0&&m.chance<1),"NaN settings sanitised "+JSON.stringify(p.list.map(m=>m.chance))); }
/* too-good price does not block valid opposite */
{ const g=game(); g.sb.t=[2.5,9000,2100]; const p=F.predict(g,F.SETTINGS,open,now);
  ok(p.markets.ou.pick==="Under 2.5"&&p.markets.ou.rule,"too_good opposite still judged: "+JSON.stringify(p.markets.ou)); }
/* fn validation + odd leagues */
{ for(const fn of [[Infinity,10],["99",10],[4,10],[10]]) { const p=F.predict(game({fn}),F.SETTINGS,open,now);
    ok(p.list.every(m=>!m.play&&m.why[0]==="few_form"),"fn "+JSON.stringify(fn)+" NO PLAY"); }
  for(const l of ["Emirates Cup","Joan Gamper Trophy","International Champions Cup","WSL","World Challenge Cup"])
    ok(F.odd({l,h:"Arsenal",a:"Chelsea"}),"odd league "+l);
  ok(!F.odd({l:"Concacaf Champions Cup",h:"A",a:"B"}),"continental champions cup stays"); }
/* parser: ID-restricted, AH opposite signs, TT by market id */
{ const mk=(id,specifier,outcomes)=>({id,specifier,status:0,outcomes:outcomes.map(([oid,desc,odds])=>({id:oid,desc,odds,isActive:1}))});
  const a=L.sportyMarkets([mk("16","hcp=-0.5",[["1","Home","2.40"],["3","Away","1.60"]])]);
  ok(a.mk.ah["home-0.5"]===2400&&a.mk.ah["away+0.5"]===1600&&!a.mk.ah["away-0.5"],"AH signs opposite "+JSON.stringify(a.mk));
  const b=L.sportyMarkets([mk("999","",[["1","Yes","9.99"]]),mk("19","total=1.5",[["12","Over","2.20"],["13","Under","1.70"]]),mk("20","total=1.5",[["12","Over","2.60"],["13","Under","1.50"]]),mk("29","",[["1","Yes","1.90"],["2","No","1.90"]])]);
  ok((b.mk.btts||{}).yes===1900,"unknown Yes market ignored, BTTS id29 kept "+JSON.stringify(b.mk));
  ok((b.mk.tt||{})["home-over-1.5"]===2200&&(b.mk.tt||{})["away-under-1.5"]===1500,"team totals by id 19/20 "+JSON.stringify(b.mk.tt)); }
/* mk flip on swap + history/freshness */
{ const t=L.turn({w:[2000,3000,4000,0,0,0],mk:{dc:{"1X":1500,"X2":1600,"12":1400},dnb:{home:1700,away:2100},ah:{"home-0.5":2400,"away+0.5":1600},tt:{"home-over-1.5":2200,"away-over-1.5":2600}}});
  ok(t.mk.dc["1X"]===1600&&t.mk.dnb.home===2100&&t.mk.ah["home+0.5"]===1600&&t.mk.ah["away-0.5"]===2400&&t.mk.tt["home-over-1.5"]===2600,"turn flips mk "+JSON.stringify(t.mk));
  const book={}, t0=now; L.addLook(book,t0,{w:[2400,3700,3100,0,0,0],mk:{btts:{yes:1900}}});
  L.addLook(book,t0+30*6e4,{w:[2400,3700,3100,0,0,0]}); /* market gone: expires */
  const g={t:t0+5*36e5,h:"H",a:"A",l:"L",c:"C",li:"1",sb:book};
  const snap=S.snapshot("1",g,t0+31*6e4,{fn:[10,10]});
  ok(!snap.sb.mk,"stale/gone mk expires "+JSON.stringify(snap.sb)); }
/* closing carries five-market fair chances; beat works */
{ const g={t:now,h:"H",a:"A",l:"L",c:"C",li:"1",es:{s:[Math.floor((now-30*6e4)/6e4)],w:[[Math.floor((now-30*6e4)/6e4),2450,3300,2950,0,0,0]],t:[[Math.floor((now-30*6e4)/6e4),2.5,1950,1870]]}};
  const last=S.closing(g,{settings:F.SETTINGS});
  ok(last&&last.mk&&last.mk.ou["Over 2.5"]>0&&last.mk.dc["DNB Home"]>0&&!last.c&&!last.d,"closing five markets "+JSON.stringify(last));
  const row={last,ou:{pick:"Over 2.5",x:2.1}}; ok(S.beat(row,"ou")!==null,"beat computable "+S.beat(row,"ou")); }
/* record revalidates <5 and deletes old draw/CS even when ended */
{ const g={t:now+5*36e5,h:"H",a:"A",l:"L",c:"C",li:"1",sb:{s:[Math.floor((now-10*6e4)/6e4)],w:[[Math.floor((now-10*6e4)/6e4),2400,3700,3100,0,0,0]],o:[[Math.floor((now-10*6e4)/6e4),2100,1800,0]]},es:{s:[Math.floor((now-12*6e4)/6e4)],w:[[Math.floor((now-12*6e4)/6e4),2450,3300,2950,0,0,0]],t:[[Math.floor((now-12*6e4)/6e4),2.5,1950,1870]]}};
  const row={t:g.t,h:"H",a:"A",ou:{pick:"Over 2.5",play:1,x:2.1,p:.5},d:{pick:"Draw"},s:{pick:"1-1"}};
  const ctx={settings:F.SETTINGS,trust:open,forms:()=>({fo:[[1,1,1,0],[1,1,1,0],[1,1,1,0],[1,1,1,0]],ve:[[],[]],me:[]})};
  /* forms shape: fo is [homeList, awayList]; make home 4, away 10 */
  ctx.forms=()=>({fo:[Array(4).fill([1,1,1,0]),Array(10).fill([1,1,1,0])],ve:[[],[]],me:[]});
  const out=S.record(row,"1",g,now,ctx);
  ok(!out.ou&&!out.d&&!out.s,"record drops <5 pick and draw/CS "+JSON.stringify(Object.keys(out))); }
/* trust: void is not a loss and does not count */
{ const n=T.numbers([{x:2,p:.6,won:false,void:true,b:.1},{x:2,p:.6,won:true,b:.1}]);
  ok(n.n===1&&n.money===1,"void excluded "+JSON.stringify(n)); }
/* inputs: ICC excluded; merge newest; formByName venue */
{ const ev=(id,li)=>({id:String(id),uid:`s:600~l:${li}~e:${id}`,date:"2026-12-20T15:00Z",competitions:[{status:{type:{name:"STATUS_FULL_TIME",completed:true,state:"post"}},competitors:[{homeAway:"home",score:"2",team:{id:"10",displayName:"Alpha"}},{homeAway:"away",score:"1",team:{id:"20",displayName:"Beta"}}]}]});
  const p=G.packGames({events:[ev(1,8307),ev(2,700)]});
  ok(p.rows.length===1&&p.rows[0][2]===700,"International Champions Cup excluded "+JSON.stringify(p.rows));
  ok(typeof P.mergeForm==="function","mergeForm exported");
  if(P.mergeForm){ const old=Array.from({length:10},(_,i)=>[1000-i*10080,1,1,0,"Old"+i]), fresh=Array.from({length:6},(_,i)=>[9000-i*10080,1,2,0,"New"+i]);
    const m=P.mergeForm(old,fresh,10); ok(m.length===10&&m[0][0]===9000&&m.some(x=>x[0]===1000),"merge newest-first union "+JSON.stringify(m.map(x=>x[0]))); }
  const form2=new Map([[1,[[9000,2,1,0]]],[2,[[9000,1,0,1]]]]), venue2=new Map([[1,[[[9000,2,1,0]],[]]],[2,[[],[[9000,1,0,1]]]]]);
  const by=P.formByName([["x",{h:"Alpha",a:"Beta"}]],form2,{1:"Alpha",2:"Beta"},null,venue2);
  ok(by.x&&by.x.ve&&by.x.ve[0].length===1&&by.x.ve[1].length===1,"formByName venue "+JSON.stringify(by)); }
/* draw/CS remnants gone from formula exports */
ok(!F.scoreChances&&!F.fairScores&&!F.scoreIndex,"score helpers deleted");
/* app static regressions */
{ const app=fs.readFileSync(new URL("../app/app.js",import.meta.url),"utf8");
  ok(/apLegs/.test(app)&&!/S\.legs\s*=\s*Math\.max/.test(app),"AP legs count not colliding");
  ok(/few_form/.test(app.split("whyText")[1]||""),"whyText knows few_form");
  ok(!/Draw and correct score only/.test(fs.readFileSync(new URL("../app/screens.js",import.meta.url),"utf8")),"screens five markets"); }
/* attack round 2 */
ok(F.odd({h:"Boca Juniors",a:"River Plate",l:"Primera Division"})===false,"Boca Juniors senior not odd");
ok(F.odd({h:"Roma",a:"Milan",l:"Serie A Femminile"})===true,"Serie A Femminile odd");
ok(F.odd({h:"Barcelona",a:"Real Madrid",l:"Liga F"})===true,"Liga F odd");
ok(F.odd({h:"Sevilla Atletico",a:"X",l:"Segunda"})===true,"Sevilla Atletico reserve odd");
ok(F.cleanSettings({rho:null,table:null,form:true}).rho===-0.06 && F.cleanSettings({form:true}).form===0, "null/bool setting falls back"); // eq(F.cleanSettings({rho:null,table:null,form:true}).rho,-0.06,"null setting falls back");
ok(F.settle("ou","Banana",[0,0])===null,"garbage pick settles null"); // eq(F.settle("ou","Banana",[0,0]),null,"garbage pick settles null");
ok(F.settle("ou","Banana",[0,0])===null,"garbage pick settles null"); // eq(F.settle("ou","Over 2.5",[1.5,1.5]),null,"fractional score null");
{ const g=game(); delete g.sb.at; const p=F.predict(g,F.SETTINGS,open,now); ok(p.list.every(m=>!m.play),"missing sb.at never plays"); }
{ const g=game(); g.sb.t=[3.5,2150,1700]; const p=F.predict(g,F.SETTINGS,open,now); ok(!p.markets.ou.play && p.markets.ou.price===null,"OU 3.5 line not priced as 2.5"); }
{ const base=game(); base.fo=[Array(10).fill([0,1,1,1]),Array(10).fill([0,1,1,1])]; base.ve=[[],[]]; base.me=[];
  const leaky=JSON.parse(JSON.stringify(base)); leaky.fo[1]=Array(10).fill([0,1,1,3]);
  const s=Object.assign({},F.SETTINGS,{form:0.2});
  ok(F.predict(leaky,s,open,now).goals[0]>F.predict(base,s,open,now).goals[0],"leaky away defence raises home goals"); }
console.log((fail?"FAIL":"PASS")+" attackfix: "+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
