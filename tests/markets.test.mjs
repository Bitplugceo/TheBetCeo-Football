/* Five markets, input rules, Auto Parlay. Run: node tests/markets.test.mjs */
import F from "../shared/fb-formula.js";
import * as R from "../tools/ratings-core.mjs";
import * as G from "../tools/games-core.mjs";
let pass=0,fail=0; const ok=(c,m)=>{if(c)pass++;else{fail++;console.log("FAIL:",m)}};
const now=1798300000000;
const game=(o={})=>Object.assign({id:"1",t:now+5*36e5,c:"England",l:"Premier League",li:"17",h:"Home FC",a:"Away FC",fn:[5,5],rt:[1.9,0.9],sporty:{at:now-5*6e4,boxes:["ou","btts","dc","ah-","ah+","tth","tta"]},bangbet:{at:now-5*6e4,boxes:["ou","btts","dc","ah-","ah+","tth","tta"]},
 sb:{at:now-10*6e4,w:[2400,3700,3100],t:[2.5,2100,1800],mk:{btts:{yes:1900,no:1900},dc:{"1X":1500,"X2":1600,"12":1400},ah:{"home-0.5":2400,"away+0.5":1600},tt:{"home-over-1.5":2200,"home-under-1.5":1700,"away-over-1.5":2600,"away-under-1.5":1500}}},
 fair:{k:"es",at:now-12*6e4,w:[2450,3300,2950],t:[2.5,1950,1870]}},o);
const open={markets:Object.fromEntries(["ou","btts","dc","ah","tt"].map(m=>[m,{state:"open"}])),leagues:{}};
{ const p=F.predict(game(),F.SETTINGS,open,now);
  ok(p.ok&&p.markets&&Object.keys(p.markets).join()==="ou,btts,dc,ah,tt","five markets only: "+JSON.stringify(p.markets&&Object.keys(p.markets)));
  ok(!p.draw&&!p.score,"draw and correct score deleted");
  for(const m of Object.values(p.markets||{})) ok(m.chance>0&&m.chance<1&&m.pick&&!("price" in m)&&"edgePct" in m&&"edgeUnits" in m,m.market+" chance/pick/%edge/units, no price "+JSON.stringify(m));
  ok(p.markets.ou.pick.match(/Over|Under/)&&p.markets.btts.pick.match(/Yes|No/),"ou/btts picks");
  const few=F.predict(game({fn:[3,5]}),F.SETTINGS,open,now);
  ok(Object.values(few.markets).every(m=>!m.play&&!m.rule&&m.why[0]==="few_form"),"<4 form NO PLAY honest");
  eqSettle(); }
function eqSettle(){
  const cases=[["ou","Over 2.5",[2,1],"win"],["ou","Under 2.5",[2,1],"loss"],["btts","Yes",[1,1],"win"],["btts","No",[1,0],"win"],
   ["dc","1X",[1,1],"win"],["dc","X2",[2,0],"loss"],["dc","12",[1,1],"loss"],["dc","X2",[1,1],"win"],
   ["ah","Home -0.5",[1,0],"win"],["ah","Away +0.5",[1,1],"win"],["tt","Home Over 1.5",[2,0],"win"],["tt","Away Under 1.5",[2,1],"win"]];
  for(const [m,pick,r,w] of cases) ok(F.settle(m,pick,r)===w,`settle ${m} ${pick} ${r}=${w} got ${F.settle(m,pick,r)}`);
}
/* venue last5 looking further; H2H weight recent > old */
{ const rows=[]; for(let i=0;i<15;i++) rows.push([i+1,1000+i*100,7,1,2,1,0]);
  for(let i=0;i<15;i++) rows.push([100+i,5000+i*100,7,2,1,0,1]);
  const v=R.venueForms(rows,5,99999).get(1);
  ok(v[0].length===5&&v[1].length===5&&v[0][0][0]>v[0][4][0],"venue last5 home/away newest first "+JSON.stringify(v));
  const me=R.meetings([[1,1000,7,1,2,1,0],[2,1000+4*365*1440,7,1,2,2,0]],[[1,2]],1000+5*365*1440)(1,2);
  ok(me.length===2&&me[0][4]>me[1][4],"H2H recent weighted more, >3y less: "+JSON.stringify(me)); }
/* senior competitive only in ESPN pack: friendly/women/youth excluded */
{ const ev=(id,li)=>({id:String(id),uid:`s:600~l:${li}~e:${id}`,date:"2026-12-20T15:00Z",competitions:[{status:{type:{name:"STATUS_FULL_TIME",completed:true,state:"post"}},competitors:[{homeAway:"home",score:"2",team:{id:"10",displayName:"Alpha"}},{homeAway:"away",score:"1",team:{id:"20",displayName:"Beta"}}]}]});
  const p=G.packGames({events:[ev(1,700),ev(2,19834),ev(3,18992),ev(4,5693)]});
  ok(p.rows.length===1&&p.rows[0][2]===700,"friendly/women/youth excluded, league kept: "+JSON.stringify(p.rows)); }
console.log((fail?"FAIL":"PASS")+" markets: "+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
