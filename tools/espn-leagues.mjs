/* LOCKED INPUT FILE. Owner order (21 Dec 2026): this code fetches or reads stats, fixtures or market lines. No AI model or developer may
   change, rename, refactor or "fix" it unless the owner asks for that change in their own words.
   tests/locked-inputs.test.mjs fails, and the worker is not deployed, when it is changed. */
/* Design: ESPN's football leagues by number, read from ESPN's own answers on 26 December 2026: number|short name|country|name, then w for women, y for a youth league.
   In ESPN's one list of a day a game carries only the league's number. The country is written as Sportradar writes it and is empty for games between countries. A league
   that is not here is left out and named in the hourly job's log: without its name a women's or youth game could be taken for the men's. */
export const LEAGUES = new Map(`
20219|afc.asian.cup||AFC Asian Cup
3902|afc.champions||AFC Champions League Elite
2466|afc.cup||AFC Champions League Two
5662|afc.cupq||AFC Asian Cup Qualifiers
23537|afc.w.asian.cup||AFC Women's Asian Cup|w
5672|aff.championship||ASEAN Championship
745|arg.1|argentina|Argentine Liga Profesional de Fútbol
3903|arg.2|argentina|Argentine Nacional B
3904|arg.3|argentina|Argentine Primera B
4003|arg.4|argentina|Argentine Primera C
3905|arg.5|argentina|Argentine Primera D
8107|arg.copa|argentina|Copa Argentina
8346|arg.supercopa|argentina|Argentine Supercopa
19705|arg.trofeo_de_la_campeones|argentina|Argentine Trofeo de Campeones
3906|aus.1|australia|Australian A-League Men
18992|aus.w.1|australia|Australian A-League Women|w
3907|aut.1|austria|Austrian Bundesliga
5345|aut.2|austria|Austrian Division I
3901|bel.1|belgium|Belgian Pro League
20116|bel.promotion.relegation|belgium|Belgian Pro League Promotion/Relegation Playoffs
620|bol.1|bolivia|Bolivian Liga Profesional
630|bra.1|brazil|Brazilian Serie A
4007|bra.2|brazil|Brazilian Serie B
11088|bra.3|brazil|Brazilian Serie C
2265|bra.camp.carioca|brazil|Brazilian Campeonato Carioca
2272|bra.camp.gaucho|brazil|Brazilian Campeonato Gaucho
10872|bra.camp.mineiro|brazil|Brazilian Campeonato Mineiro
8207|bra.camp.paulista|brazil|Brazilian Campeonato Paulista
8306|bra.copa_do_brazil|brazil|Copa do Brasil
10951|bra.copa_do_nordeste|brazil|Copa do Nordeste
2391|caf.champions||CAF Champions League
8365|caf.championship||African Nations Championship
18000|caf.confed||CAF Confederation Cup
20220|caf.cosafa||COSAFA Cup
3908|caf.nations||Africa Cup of Nations
8315|caf.nations_qual||Africa Cup of Nations Qualifying
23523|caf.w.nations||Women's Africa Cup of Nations|w
18771|campeones.cup||Campeones Cup
640|chi.1|chile|Chilean Primera División
3909|chi.2|chile|Segunda División de Chile
8312|chi.copa_chi|chile|Copa Chile
8376|chn.1|china|Chinese Super League
19834|club.friendly||Club Friendly
650|col.1|colombia|Colombian Primera A
3910|col.2|colombia|Colombian Primera B
8313|col.copa|colombia|Copa Colombia
22947|concacaf.central.american.cup||Concacaf Central American Cup
5699|concacaf.champions||Concacaf Champions Cup
4004|concacaf.gold||Concacaf Gold Cup
19425|concacaf.leagues.cup||Leagues Cup
19267|concacaf.nations.league||Concacaf Nations League
22946|concacaf.w.champions_cup||Concacaf W Champions Cup|w
780|conmebol.america||Copa América
783|conmebol.libertadores||CONMEBOL Libertadores
8333|conmebol.recopa||CONMEBOL Recopa
5454|conmebol.sudamericana||CONMEBOL Sudamericana
4005|crc.1|costa-rica|Costa Rican Primera Division
5346|cyp.1|cyprus|Cypriot First Division
5347|cze.1|czechia|Gambrinus Liga
3913|den.1|denmark|Danish Superliga
5348|den.2|denmark|Danish  1. Division
660|ecu.1|ecuador|LigaPro Ecuador
8078|ecu.2|ecuador|Ecuador Serie B
700|eng.1|england|English Premier League
3914|eng.2|england|English League Championship
3915|eng.3|england|English League One
3916|eng.4|england|English League Two
3917|eng.5|england|English National League
5329|eng.charity|england|English FA Community Shield
3918|eng.fa|england|English FA Cup
3920|eng.league_cup|england|English Carabao Cup
18481|eng.trophy|england|English EFL Trophy
8097|eng.w.1|england|English Women's Super League|w
20226|eng.w.fa|england|English Women's FA Cup|w
23390|eng.w.league_cup|england|English WSL Players Cup|w
740|esp.1|spain|Spanish LALIGA
3921|esp.2|spain|Spanish LALIGA 2
3951|esp.copa_del_rey|spain|Spanish Copa del Rey
17929|esp.joan_gamper|spain|Trofeo Joan Gamper
8102|esp.super_cup|spain|Spanish Supercopa
20956|esp.w.1|spain|Spanish Liga F|w
5501|fifa.cwc||FIFA Club World Cup
3922|fifa.friendly||International Friendly
3923|fifa.friendly.w||Women's International Friendly|w
22902|fifa.intercontinental_cup||FIFA Intercontinental Cup
24081|fifa.w.champions_cup||FIFA Women's Champions Cup|w
606|fifa.world||FIFA World Cup
789|fifa.worldq.afc||FIFA World Cup Qualifying - AFC
790|fifa.worldq.caf||FIFA World Cup Qualifying - CAF
788|fifa.worldq.concacaf||FIFA World Cup Qualifying - Concacaf
787|fifa.worldq.conmebol||FIFA World Cup Qualifying - CONMEBOL
792|fifa.worldq.ofc||FIFA World Cup Qualifying - OFC
786|fifa.worldq.uefa||FIFA World Cup Qualifying - UEFA
795|fifa.wwc||FIFA Women's World Cup|w
5315|fin.1|finland|Finnish Veikkausliga
5353|fin.2|finland|Finnish 1. Division
710|fra.1|france|French Ligue 1
20159|fra.1.promotion.relegation|france|French Ligue 1 Promotion/Relegation Playoffs
3926|fra.2|france|French Ligue 2
3952|fra.coupe_de_france|france|Coupe de France
3953|fra.coupe_de_la_ligue|france|French Coupe de la Ligue
8357|fra.super_cup|france|French Trophee des Champions
20955|fra.w.1|france|French Première Ligue|w
11108|friendly.emirates_cup||Emirates Cup
720|ger.1|germany|German Bundesliga
3927|ger.2|germany|German 2. Bundesliga
19871|ger.2.promotion.relegation|germany|German Bundesliga 2. Promotion/Relegation Playoffs
3954|ger.dfb_pokal|germany|German Cup
8304|ger.playoff.relegation|germany|German Bundesliga Promotion/Relegation Playoff
8101|ger.super_cup|germany|German Supercup
11052|gha.1|ghana|Ghanaian Premier League
8307|global.champs_cup||International Champions Cup
21597|global.club_challenge||CONMEBOL-UEFA Club Challenge
3955|gre.1|greece|Greek Super League
3928|gua.1|guatemala|Guatemalan Liga Nacional
3929|hon.1|honduras|Honduran Liga Nacional
8339|idn.1|indonesia|Indonesian Super League
8316|ind.1|india|Indian Super League
18505|ind.2|india|Indian Football League
3930|irl.1|ireland|Irish Premier Division
10750|isr.1|israel|Israeli Premier League
730|ita.1|italy|Italian Serie A
3931|ita.2|italy|Italian Serie B
3956|ita.coppa_italia|italy|Coppa Italia
8103|ita.super_cup|italy|Italian Supercoppa
8347|jam.1|jamaica|Jamaican Premier League
750|jpn.1|japan|Japanese J.League
17931|jpn.world_challenge|japan|Japanese J.League World Challenge
11054|ken.1|kenya|Kenyan Premier League
21231|ksa.1|saudi-arabia|Saudi Pro League
22057|ksa.kings.cup|saudi-arabia|Saudi King's Cup
760|mex.1|mexico|Mexican Liga BBVA MX
3932|mex.2|mexico|Mexican Liga de Expansión MX
17893|mex.campeon|mexico|Mexican Campeon de Campeones
23541|mex.w.1|mexico|Mexican Liga BBVA MX Femenil|w
8340|mys.1|malaysia|Malaysian Super League
725|ned.1|netherlands|Dutch Eredivisie
3933|ned.2|netherlands|Dutch Keuken Kampioen Divisie
19908|ned.3|netherlands|Dutch Tweede Divisie
3957|ned.cup|netherlands|Dutch KNVB Beker
10749|ned.supercup|netherlands|Dutch Johan Cruyff Shield
19945|ned.w.1|netherlands|Dutch Vrouwen Eredivisie|w
8345|nga.1|nigeria|Nigerian Professional League
3958|nir.1|northern-ireland|Northern Irish Premiership
3960|nor.1|norway|Norwegian Eliteserien
5360|nor.2|norway|Norwegian 1. Division
3934|par.1|paraguay|Paraguayan Primera División
3935|par.2|paraguay|Segunda División de Paraguay
670|per.1|peru|Peruvian Liga 1
3936|per.2|peru|Segunda División de Perú
715|por.1|portugal|Portuguese Primeira Liga
20922|por.taca.portugal|portugal|Taca de Portugal
10747|rou.1|romania|Romanian Liga 1
3937|rsa.1|south-africa|South African Premiership
3938|rsa.2|south-africa|South African First Division
11055|rsa.mtn8|south-africa|South African MTN 8 Cup
11056|rsa.nedbank|south-africa|South African Nedbank Cup
18480|rsa.telkom_knockout|south-africa|South African Telkom Knockout Cup
3939|rus.1|russia|Russian Premier League
735|sco.1|scotland|Scottish Premiership
3940|sco.2|scotland|Scottish Championship
3941|sco.3|scotland|Scottish League One
3942|sco.4|scotland|Scottish League Two
5331|sco.challenge|scotland|Scottish League Challenge Cup
5330|sco.cis|scotland|Scottish League Cup
3959|sco.tennents|scotland|Scottish Cup
8341|sgp.1|singapore|Singaporean Premier League
3943|slv.1|el-salvador|Salvadoran Primera Division
3944|sui.1|switzerland|Swiss Super League
5363|sui.2|switzerland|Swiss Challenge League
3945|swe.1|sweden|Swedish Allsvenskan
5362|swe.2|sweden|Swedish SuperEttan
8344|tha.1|thailand|Thai League 1
3946|tur.1|turkiye|Turkish Super Lig
775|uefa.champions||UEFA Champions League
19874|uefa.champions_qual||UEFA Champions League Qualifying
781|uefa.euro||UEFA European Championship
5693|uefa.euro_u21||UEFA European Under-21 Championship|y
20114|uefa.euro_u21_qual||UEFA European Under-21 Championship Qualifying|y
776|uefa.europa||UEFA Europa League
20296|uefa.europa.conf||UEFA Conference League
20221|uefa.europa.conf_qual||UEFA Conference League Qualifying
19887|uefa.europa_qual||UEFA Europa League Qualifying
3947|uefa.euroq||UEFA European Championship Qualifying
2395|uefa.nations||UEFA Nations League
5462|uefa.super_cup||UEFA Super Cup
23088|uefa.w.nations||UEFA Women's Nations League|w
19483|uefa.wchampions||UEFA Women's Champions League|w
17915|uefa.weuro||UEFA Women's European Championship|w
11053|uga.1|uganda|Ugandan Premier League
680|uru.1|uruguay|Liga AUF Uruguaya
3948|uru.2|uruguay|Segunda División de Uruguay
770|usa.1|usa|MLS
8301|usa.nwsl|usa|NWSL|w
5337|usa.open|usa|U.S. Open Cup
4002|usa.usl.1|usa|USL Championship
19915|usa.usl.l1|usa|USL League One
23633|usa.w.usl.1|usa|USL Super League|w
3949|ven.1|venezuela|Venezuelan Primera División
3950|ven.2|venezuela|Segunda División de Venezuela
3963|wal.1|wales|Welsh Premier League
11090|zam.1|zambia|Zambian Super League
11067|zim.1|zimbabwe|Zimbabwean Premier Soccer League
`.trim().split("\n").map((x) => { const [id, key, land, name, kind] = x.split("|"); return [Number(id), { key, land, name, women: kind === "w", youth: kind === "y" }]; }));

/* senior competitive only (Diana 29 Dec): league, domestic cup, league cup, super cup, continental.
   Friendlies (incl. International Champions Cup, Emirates Cup, Gamper, World Challenge), women and youth never count. */
export const badLeague = (L) => !L || L.women || L.youth || /friendly|emirates_cup|champs_cup|gamper|world_challenge|club_challenge/.test(L.key);
export const badTeamName = (n) => { const x = String(n || "").trim().normalize("NFKD").replace(/[\u0300-\u036f]/g, ""); if (!x) return true; return /\b(jong|castilla|mestalla|celta fortuna|promesas|fabril|youth|juvenil|amateurs?|amateure|reserves?|women|womens|ladies|wfc|femenil|femeni|frauen|vrouwen|primavera|next gen|futuro|futures|akatemia|eds|vetusta|tapatio|raya2|young violets|young lions|liefering|klubi 04|tacoma defiance|real monarchs|north texas|crown legacy|betis deportivo|club nxt|sl16)\b|\(w\)|\bu-?\d{1,2}s?\b|\bunder[ -]?\d{1,2}\b|\bsub-?\d{1,2}\b|bilbao athletic$|\s(atletico|atletic)$|\s(b|ii|iii|2|c|w)(\s+(fc|cf|sc|ac|afc|team))?$|-\s?2(\s|$)/i.test(x); };
