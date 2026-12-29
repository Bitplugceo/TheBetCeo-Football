/* LOCKED NOTE #283 (LOCKED #283): fixed for good, see LOCKED-NOTES.md. */
/* Football inputs: source truth guards. Run: node tests/inputcheck.test.mjs */
import * as G from "../tools/games-core.mjs";
import * as Z from "../tools/season-core.mjs";
import * as P from "../tools/past-job.mjs";
import * as R from "../tools/ratings-core.mjs";
import { newStore, foldPiece, joinCloudbet } from "../tools/lines-core.mjs";
let pass=0,fail=0; const ok=(c,m)=>{if(c)pass++;else{fail++;console.log("FAIL:",m)}};
const ev=(id,st="STATUS_FULL_TIME",o={})=>({id:String(id),uid:"s:600~l:700~e:"+id,date:"2026-12-20T15:00Z",competitions:[Object.assign({status:{type:{name:st,completed:true,state:"post"}},competitors:[{homeAway:"home",score:"2",team:{id:"10",displayName:"Alpha"},statistics:[{name:"shotsOnTarget",displayValue:"5"}]},{homeAway:"away",score:"1",team:{id:"20",displayName:"Beta"},statistics:[{name:"shotsOnTarget",displayValue:"3"}]}]},o)]});
/* one malformed event must not lose the day; bad identity is left out */
{ let p=null; try{p=G.packGames({events:[null,ev(1),ev(undefined),ev(2,"STATUS_FULL_TIME",{competitors:{}})]})}catch(e){}
  ok(p&&p.rows.length===1&&p.rows[0][0]===1,"malformed/bad-id events skipped, good game kept: "+JSON.stringify(p&&p.rows)); }
/* a result later postponed is removed on re-read */
{ const files=new Map(); G.addDay(files,"2026-12-20",G.packGames({events:[ev(1)]}));
  G.addDay(files,"2026-12-20",G.packGames({events:[ev(1,"STATUS_POSTPONED")]}));
  ok(files.get("2026-12").rows.length===0,"overturned/postponed result removed"); }
/* not completed is not a result */
{ const e=ev(1); e.competitions[0].status.type.completed=false; e.competitions[0].status.type.state="in";
  ok(G.packGames({events:[e]}).rows.length===0,"in-play labelled full time is not packed"); }
/* season: awarded by association is not played form; empty answer is no season */
{ const t0=Date.UTC(2026,11,29,12), m=(id,o={})=>Object.assign({_id:id,teams:{home:{uid:1,name:"A"},away:{uid:2,name:"B"}},time:{uts:(t0-864e5)/1000},periods:{ft:{home:0,away:3}}},o);
  const js=l=>({doc:[{data:{_utid:55,matches:Object.fromEntries(l.map(x=>[x._id,x]))}}]});
  ok(Z.packSeason(js([m(1,{dbfa:true,decidedbyfa:"Decision by association"})]),t0).rows.length===0,"awarded 0-3 is not played input");
  ok(Z.packSeason(js([]),t0)===null,"empty season answer does not wipe stored season"); }
/* season refresh: a shrunk answer keeps the good copy; dead seasons do not starve others */
{ const t0=Date.UTC(2026,11,29,12), good={seasons:{9:{at:t0-864e5,used:t0,li:55,names:{1:"A"},rows:[[1,1,55,1,2,1,0]]}}};
  const empty=async()=>({ok:true,status:200,json:async()=>({doc:[{data:{_utid:55,matches:{}}}]})});
  const r=await Z.readSeasons(structuredClone(good),new Map([["9",1]]),t0,empty,0);
  ok(r.st.seasons[9].rows.length===1,"shrunk season answer keeps good rows");
  const asked=[]; const dead=async u=>{asked.push(u.split("/").pop());return{ok:false,status:500}};
  const want=new Map(Array.from({length:15},(_,i)=>[String(i+1),1]));
  let st=null; st=(await Z.readSeasons(st,want,t0,dead,0)).st; asked.length=0;
  await Z.readSeasons(st,want,t0+864e5,dead,0);
  ok(asked.some(x=>+x>10),"dead seasons rotate, later seasons get asked: "+asked.join(",")); }
/* one vote is not an identity */
ok(Object.keys(P.idsOf({100:{360:1}})).length===0,"single vote does not map a team");
/* form/meetings: sorted newest first, nothing at/after the cutoff */
{ const rows=[[1,300,7,1,2,1,0],[2,100,7,1,2,2,0],[3,200,7,2,1,0,1],[4,999,7,1,2,5,0]];
  const f=R.forms(rows,10,400).get(1); ok(JSON.stringify(f.map(x=>x[0]))==="[300,200,100]","form sorted, future excluded: "+JSON.stringify(f));
  const me=R.meetings(rows,[[1,2]],400)(1,2); ok(JSON.stringify(me.map(x=>x[0]))==="[300,200,100]","meetings sorted, future excluded"); }
/* joining: never onto a void fixture; country guard without pool country */
{ const st=newStore(), t=Date.UTC(2026,11,29,15);
  foldPiece(st,{src:"sr",at:t-36e5,g:[{i:1,t,h:["Arsenal","","",""],a:["Chelsea","","",""],hi:11,ai:12,l:"Premier League",li:17,si:9,c:"England",s:70,n:{void:70}}]});
  foldPiece(st,{src:"cb",at:t-36e5,g:[{i:77,t,h:"Arsenal",a:"Chelsea",l:"Premier League",li:"soccer-england-premier-league",m:{w:[2000,3400,3800]}}]});
  const j=joinCloudbet(st); const games=[...st.days.values()].flatMap(d=>Object.values(d));
  ok(!games.find(g=>g.void&&g.cb),"cloudbet does not join void fixture"); }
/* home/away reversal: names, ids and score stay together */
{ const st=newStore(), t=Date.UTC(2026,11,29,15);
  foldPiece(st,{src:"sr",at:t-36e5,g:[{i:1,t,h:["Arsenal","","",""],a:["Chelsea","","",""],hi:11,ai:12,l:"Premier League",li:17,si:9,c:"England",s:0,n:{wait:0}}]});
  foldPiece(st,{src:"sr",at:t+3*36e5,g:[{i:1,t,h:["Chelsea","","",""],a:["Arsenal","","",""],hi:12,ai:11,l:"Premier League",li:17,si:9,c:"England",s:100,n:{ft:[2,0]}}]});
  const g=[...st.days.values()].flatMap(d=>Object.values(d))[0];
  ok(g.h==="Chelsea"&&g.a==="Arsenal"&&g.hi===12&&g.r.ft[0]===2,"reversed fixture keeps name/id/score together: "+JSON.stringify([g.h,g.a,g.hi,g.ai,g.r])); }
/* attack: malformed re-read keeps good row; explicit postponed removes */
{ const files=new Map(); G.addDay(files,"2026-12-20",G.packGames({events:[ev(1)]}));
  G.addDay(files,"2026-12-20",G.packGames({events:[ev(1,"STATUS_FULL_TIME",{competitors:{}})]}));
  ok(files.get("2026-12").rows.length===1,"malformed re-read keeps good result"); }
ok(Object.keys(P.idsOf({1:{10:2},2:{10:2}})).length===0,"tied identity votes name nobody");
ok(Object.keys(P.idsOf({1:{}})).length===0,"empty votes do not throw");
console.log((fail?"FAIL":"PASS")+" inputcheck: "+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
