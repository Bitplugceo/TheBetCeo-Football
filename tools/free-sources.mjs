/* Free-source adapters (owner: free only, no invented keys). Keyed sources stay disabled no_key until Diana signs up free. */
const SOURCES={"football-data":{dailyCap:144,state:"free_tier_labelled",terms:"free tier, verify terms"},"api-football":{dailyCap:100,state:"no_key",terms:"free 100/day reported"},"odds-api":{monthlyCap:500,state:"no_key",terms:"free 500 credits/month reported"},"met-norway":{dailyCap:240,state:"free",terms:"CC BY, identifying UA"}};
export const adapter=(name)=>({name,...(SOURCES[name]||{state:"unknown"})});
export const parseFootballData=(j)=>(j?.matches||[]).filter(m=>m.homeTeam?.name&&m.awayTeam?.name).map(m=>({id:m.id,t:Date.parse(m.utcDate),h:m.homeTeam.name,a:m.awayTeam.name}));
export const parseOddsApi=(j)=>Array.isArray(j)?j.filter(x=>x.home_team&&x.away_team).map(x=>({id:x.id,t:Date.parse(x.commence_time),h:x.home_team,a:x.away_team,books:(x.bookmakers||[]).map(b=>b.key)})):[];
