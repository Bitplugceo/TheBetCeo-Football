/* Supply wiring: alt ladder, calibration producer, no-key free fetch, evidence/closing, context. Owner: fix everything, SportyBet-listed only fill, price never shown, last-5/min4, free, live-immediately, unknown wider, budgets/backoff, placeholders labelled, no invented keys/endpoints. */
import F from "../shared/fb-formula.js"; import fs from "node:fs";
let p=0,f=0; const ok=(c,m,d)=>{c?p++:(f++,console.log("FAIL",m,JSON.stringify(d||"").slice(0,400)))};
const MIN=6e4,H=36e5,now=1798300000000,open={markets:Object.fromEntries(["ou","btts","dc","ah","tt"].map(m=>[m,{state:"open"}])),leagues:{}};
const mk={btts:{yes:2100,no:1700},dc:{"1X":1600,"X2":1700,"12":1500},ah:{"home-0.5":2600,"away+0.5":1500},tt:{"home-over-1.5":2300,"home-under-1.5":1600,"away-over-1.5":2700,"away-under-1.5":1450}};
// 1 alt ladder snapshot: stored sb.ol/bb.ol -> g.alt, SportyBet-listed lines only, Bangbet fills inside list, stale excluded
const slate=await import("../tools/slate-core.mjs");
const min=Math.floor(now/MIN);
const g={t:now+5*H,c:"England",l:"Premier League",li:"17",h:"Home",a:"Away",
 sb:{seen:now,s:[min-10],w:[[min-10,2400,3700,3100]],o:[[min-10,2150,1700]],mk:[[min-10,mk]],ol:[min-10,[[2.5,2150,1700],[3,3400,1300],[3.5,5200,1150]]]},
 bb:{seen:now,s:[min-5],w:[[min-5,2450,3600,3000]],o:[[min-5,2100,1750]],mk:[[min-5,mk]],ol:[min-5,[[3,3600,1250],[4.5,9000,1020]]]},
 es:{seen:now,s:[min-12],w:[[min-12,2450,3300,2950]],t:[[min-12,2.5,1950,1870]]}};
const snap=slate.snapshot("1",g,now,{fn:[5,5]});
ok(Array.isArray(snap.alt)&&snap.alt.some(a=>a.pick==="Over 3"&&a.sporty===true),"snapshot populates g.alt from stored ladder",snap.alt);
ok(snap.alt.every(a=>a.line!==4.5),"Bangbet-only line never introduced (fill only)",snap.alt);
ok(snap.alt.find(a=>a.pick==="Over 3")?.by==="bb"&&snap.alt.find(a=>a.pick==="Over 3")?.price===3.6,"Bangbet fills SportyBet-listed line at newest price",snap.alt);
const pred=F.predict(snap,null,open,now);
ok(pred.markets.ou.options.some(o=>o.pick==="Over 3"&&o.push>0),"alt option reaches predict with push",pred.markets.ou.options.map(o=>o.pick));
ok(snap.altSupply?.ah==="placeholder_not_stored"&&snap.altSupply?.tt==="placeholder_not_stored","AH/TT alt placeholder labelled (not stored, not invented)",snap.altSupply);
const stale=slate.snapshot("1",{...g,sb:{...g.sb,ol:[min-200,[[3,3400,1300]]]},bb:null},now,{fn:[5,5]});
ok(!stale.alt?.some(a=>a.line===3),"stale ladder excluded",stale.alt);
// alt pick survives record whitelist
const rec=slate.record(null,"1",g,now,{settings:null,trust:open,fn:[5,5]});
ok(rec.p&&rec.evidence?.hash&&!("price" in rec.evidence),"evidence receipt persisted on record, no price",rec.evidence);
ok(rec.evidence?.catalogueAt>0&&rec.evidence?.settingsV!==undefined,"evidence carries catalogue time + settings version",rec.evidence);
// 2 calibration fitted rows producer
const supply=await import("../tools/supply-core.mjs");
const rows=[]; for(let i=0;i<400;i++){const win=i%5<3;rows.push({t:now-400*H+i*H,li:"17",fn:[5,5],r:win?[2,1]:[0,1],ou:{pick:"Over 2.5",p:0.8,x:1.4,won:win}});}
const cal=supply.calibrationSettings(rows);
ok(cal.report.ou.n===400&&cal.calib.ou&&cal.report.ou.state==="fitted","calibration producer fits per-market rows",cal.report);
ok(cal.calib.ou.a<0,"overconfident rows calibrate down",cal.calib.ou);
const thin=supply.calibrationSettings(rows.slice(0,20));
ok(!thin.calib.ou&&thin.report.ou.state==="identity_thin","thin calibration identity labelled",thin.report);
const past=fs.readFileSync("tools/past-job.mjs","utf8"); ok(/calibrationSettings/.test(past),"calibration producer scheduled in past-job (learner)");
// 3 free-source live fetch, no-key only
const src=await import("../tools/free-sources.mjs");
let calls=[]; const fakeFetch=async(url,opts)=>{calls.push([url,opts]);return{ok:true,status:200,headers:{get:()=>null},json:async()=>({properties:{timeseries:[{time:new Date(now+5*H).toISOString(),data:{instant:{details:{air_temperature:8,wind_speed:6}},next_1_hours:{details:{precipitation_amount:1.2}}}}]}})};};
const met=await src.fetchFree("met-norway",{lat:51.5,lon:-0.12,at:now+5*H},{fetchImpl:fakeFetch,now,state:{}});
ok(met.state==="ok"&&met.weather.tempC===8&&met.weather.windMs===6&&calls.length===1&&/api\.met\.no\/weatherapi\/locationforecast\/2\.0\/compact/.test(calls[0][0]),"MET Norway no-key live fetch + parse",met);
ok(calls[0][1].headers["User-Agent"]&&!/api[_-]?key/i.test(calls[0][0]),"MET identifying UA, no key invented",calls[0]);
calls=[]; const keyed=await src.fetchFree("odds-api",{},{fetchImpl:fakeFetch,now,state:{}});
ok(keyed.state==="no_key"&&calls.length===0,"keyed source never fetched without key",keyed);
const unk=await src.fetchFree("nope",{},{fetchImpl:fakeFetch,now,state:{}});
ok(unk.state==="unknown"&&calls.length===0,"unknown source placeholder, no invented endpoint",unk);
const st={}; const r429=async()=>({ok:false,status:429,headers:{get:()=>null},json:async()=>({})});
const b1=await src.fetchFree("met-norway",{lat:1,lon:2,at:now},{fetchImpl:r429,now,state:st});
let called=0; const b2=await src.fetchFree("met-norway",{lat:1,lon:2,at:now},{fetchImpl:async()=>{called++;return r429();},now:now+MIN,state:st});
ok(b1.state==="backoff"&&b2.state==="backoff"&&called===0&&b2.retryAt>now,"429 backoff stops calling",[b1,b2]);
const capState={met:{day:new Date(now).toISOString().slice(0,10),calls:src.adapter("met-norway").dailyCap}};
const capped=await src.fetchFree("met-norway",{lat:1,lon:2,at:now},{fetchImpl:fakeFetch,now,state:capState});
ok(capped.state==="budget","daily budget cap enforced",capped);
// 4 evidence/closing persistence + scheduling
const sm=Math.floor((now-2*H)/MIN)-30, shift=(b)=>({...b,s:[sm],w:b.w?.map(x=>[sm,...x.slice(1)]),o:b.o?.map(x=>[sm,...x.slice(1)]),t:b.t?.map(x=>[sm,...x.slice(1)]),mk:b.mk?.map(x=>[sm,x[1]]),ol:b.ol?[sm,b.ol[1]]:undefined}); const started={...g,t:now-2*H,sb:shift(g.sb),bb:shift(g.bb),es:shift(g.es)}; const rec2=slate.record(null,"1",started,now,{settings:{v:7},trust:open,fn:[5,5]});
ok(rec2.last?.mk&&rec2.last.at>0&&rec2.last.k&&rec2.last.settingsV===7&&rec2.last.frozen===true,"closing frozen with time/book/settings version",rec2.last);
const eng=fs.readFileSync("tools/engine-job.mjs","utf8");
ok(/supply/.test(eng)&&/K\.supply/.test(eng),"engine-job persists supply state on existing clock schedule");
ok(supply.pruneEvidence([{t:now-800*864e5},{t:now}],now).length===1,"retention prune by RETENTION cap");
// 5 context inputs: rest/congestion from last-5 form, neutral/weather/injuries unknown labelled + wider
const fo=[[[Math.floor((now-3*24*H)/MIN),1,2,0],[Math.floor((now-10*24*H)/MIN),1,1,1]],[[Math.floor((now-6*24*H)/MIN),0,1,2]]];
const ctx=supply.contextOf({t:now+5*H,fo,fn:[5,5]});
ok(ctx.restDays[0]===3&&ctx.restDays[1]===6,"rest days from last-5 form dates",ctx);
ok(ctx.neutral==="unknown"&&ctx.weather.state==="unknown"&&ctx.injuries==="placeholder_not_checked","unknown context labelled, injuries placeholder (no manual work)",ctx);
const base={t:now+5*H,li:"17",h:"Home",a:"Away",fn:[5,5],sb:{at:now-10*MIN,w:[2400,3700,3100],t:[2.5,2150,1700],mk},fair:{k:"es",at:now-12*MIN,w:[2450,3300,2950],t:[2.5,1950,1870]}};
const known=F.predict({...base,context:{restDays:[4,4],neutral:false,weather:{state:"ok"}}},null,open,now);
const unknown=F.predict({...base,context:ctx},null,open,now);
ok((unknown.markets.ou.chanceHi-unknown.markets.ou.chanceLo)>(known.markets.ou.chanceHi-known.markets.ou.chanceLo),"unknown context widens interval",[known.markets.ou.nEff,unknown.markets.ou.nEff]);
ok(snap.context&&snap.context.restDays,"snapshot carries context inputs",snap.context);
console.log(`supply-wiring ${p} passed, ${f} failed`);process.exit(f?1:0);
