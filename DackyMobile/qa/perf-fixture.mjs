import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createNewGame,migrateSave,advance,doAction,quoteCityPlot,cityPlotRecord,productionPerHour} from '../src/engine.js';
import {g03Orders} from '../src/g03-ledger.js';
import {HEROES,ITEMS} from '../src/catalog.js';
import {ARTIFACT_SLOTS} from '../src/source-v4.js';
import {equipmentSlot,itemUseRule} from '../src/gameplay-p15.js';
import {matrixCatalog,matrixStats} from '../src/live-source-p1.js';
import {d08Item} from '../src/d08-content-runtime.js';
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
// Add a disclosed idle hero review fixture to the same isolated context.
// Inventory is provisioned only for acceptance; all equip/activation consumers
// are real doAction calls. No free items or state edits in the shipped game.
district.heroes[0].level=40;district.heroes[0].assigned=false;
const heroId=district.heroes[0].id,occupation=HEROES.find(h=>h.id===heroId)?.mobileOccupation;
const allowed=item=>item&&!d08Item(item.mobileSourceId)?.hold&&(item.mobileRequiredLevel||0)<=40&&(!item.mobileOccupation||item.mobileOccupation==='Mọi nghề'||item.mobileOccupation===occupation);
const weapons=ITEMS.filter(i=>allowed(i)&&i.mobileEquipmentSlot==='Vũ Khí'&&i.type!=='vật phẩm'&&i.type!=='pháp bảo'&&equipmentSlot(i)==='weapon');
const artifact=ITEMS.find(i=>allowed(i)&&i.type==='pháp bảo'&&i.mobileSourceId&&district.items.includes(i.id))||ITEMS.find(i=>allowed(i)&&i.type==='pháp bảo'&&i.mobileSourceId);
const matrix=matrixCatalog(ITEMS).slice(0,6).find(i=>allowed(i)&&i.type==='vật phẩm'&&(i.useEffect??itemUseRule(i))?.kind==='matrix');
if(weapons.length<2||!artifact||!matrix)throw Error('P02 review fixture needs compatible real source items');
const [current,candidate]=weapons.slice(0,2);
for(const i of [current,candidate,artifact,matrix])if(!district.items.includes(i.id))district.items.push(i.id);
district=migrateSave(district,district.lastTickAt);
district=doAction(district,{type:'equip',heroId,itemId:current.id},district.lastTickAt);
const checkArtifact=doAction(structuredClone(district),{type:'equip',heroId,itemId:artifact.id,slot:ARTIFACT_SLOTS[0]},district.lastTickAt);
if(checkArtifact.heroes.find(h=>h.id===heroId).equipment[ARTIFACT_SLOTS[0]]!==artifact.id)throw Error('P02 artifact fixture did not equip');
const checkMatrix=doAction(structuredClone(district),{type:'useItem',heroId,itemId:matrix.id},district.lastTickAt);
if(checkMatrix.heroes.find(h=>h.id===heroId).activeMatrix!==matrix.id)throw Error('P02 matrix fixture did not activate');
await writeFile('qa/perf-evidence/hero-review-items.json',JSON.stringify({kind:'isolated seeded inventory, actual pointer actions',heroId,current:current.id,candidate:candidate.id,artifact:artifact.id,slot:ARTIFACT_SLOTS[0],matrix:matrix.id,matrixBefore:matrixStats(district.heroes.find(h=>h.id===heroId),ITEMS),matrixExpected:matrixStats(checkMatrix.heroes.find(h=>h.id===heroId),ITEMS)},null,2));
await writeFile('qa/perf-evidence/district-review.json',JSON.stringify(district));
await writeFile('qa/perf-evidence/district-receipt.json',JSON.stringify({kind:'isolated engine-action fixture',built,production:productionPerHour(district),save:district.version},null,2));
