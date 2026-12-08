import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createNewGame,migrateSave,advance,doAction,quoteCityPlot,cityPlotRecord,productionPerHour} from '../src/engine.js';
import {g03Orders} from '../src/g03-ledger.js';
const raw=JSON.parse(await readFile('qa/g03-evidence/five-armies.json','utf8'));
let s=migrateSave(raw,raw.lastTickAt);
s=advance(s,Math.max(...g03Orders(s).map(q=>q.finishAt))).state;
const q=g03Orders(s).find(q=>q.arrivedAt&&q.combatMode==='manual'&&!q.phase);
if(!q)throw Error('No real manual battle');
s=doAction(s,{type:'selectArmy',armyId:q.armyId},s.lastTickAt);
await mkdir('qa/perf-evidence',{recursive:true});
await writeFile('qa/perf-evidence/manual-battle.json',JSON.stringify(s));


// Isolated review fixture. Every occupied page-II plot is constructed by
// the real engine and clock, not injected plot records. Never shipped as a save.
let district=createNewGame('Nội thành II · nghiệm thu',raw.lastTickAt);
district.levels.citadel=30;district.levels.storehouse=20;district.levels.government=2;district.levels.training=1;
for(const key of Object.keys(district.resources))district.resources[key]=15000;
district.resources.jade=5000;
const built=[];
for(const [plotId,buildingId] of [['i10','housing'],['i11','market'],['i17','storehouse'],['i18','housing'],['i24','market'],['i25','storehouse']]){
 const quote=quoteCityPlot(district,plotId,buildingId);
 if(!quote||quote.locked||quote.maxed)throw Error('District fixture quote '+plotId);
 district=doAction(district,{type:'upgradePlot',plotId,buildingId},district.lastTickAt);
 const queue=district.queues.construction;if(queue?.plotId!==plotId)throw Error('District fixture queue '+plotId);
 district=advance(district,queue.finishAt).state;
 if(cityPlotRecord(district,plotId)?.level!==1)throw Error('District fixture completion '+plotId);
 built.push({plotId,buildingId,level:1});
}
await writeFile('qa/perf-evidence/district-review.json',JSON.stringify(district));
await writeFile('qa/perf-evidence/district-receipt.json',JSON.stringify({kind:'isolated engine-action fixture',built,production:productionPerHour(district),save:district.version},null,2));
