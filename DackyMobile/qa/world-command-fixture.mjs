import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createNewGame,doAction,unlockedChapter,migrateSave,advance} from '../src/engine.js';
import {HEROES,ITEMS,IMMORTAL_MOUNTAINS} from '../src/catalog.js';
import {g03Orders,g03Slots} from '../src/g03-ledger.js';
import {farmBudget} from '../src/auto-farm-policy.js';
import {getMountainBattles,pveLock} from '../src/pve-campaign.js';
import {suggestFarmMountain} from '../src/farm-experience.js';
import {TERRITORY_HOME,territoryFind,validateTerritoryOrder,territorySite,territoryAt} from '../src/territory-r5.js';
import {militaryPreview} from '../src/world-command.js';
if(process.env.DACKY_WORLD_COMMAND_SCOPE==='territory-warning'){
 // Prepared QA account past protection; current G02 city inventories remain
 // exactly those created by the engine. Select a legal target using the real
 // reserve quote before asking advance() to emit a warning. Never insert a threat.
 const {G02_SOURCE,quoteG02Reserve,g02Conservation}=await import('../src/g02-factions.js');
 const T=Date.now(),day=86400000;
 let s=createNewGame('QA cảnh báo lãnh thổ',T-8*day);
 s.levels.citadel=8;s.lastTickAt=T;s.world.territoryNextThreatAt=T+1000;
 s.world.g02.nextAt=T+6*3600000;
 s=migrateSave(s,T);
 const bySource=new Map(G02_SOURCE.map(c=>[c.id,c]));
 const cities=Object.values(s.world.g02.cities);
 let n=null,admission=null;
 outer:for(const city of cities){
  const origin=bySource.get(String(city.sourceId));if(!origin)continue;
  for(const radius of [1,2,3,5,8]){
   for(const [dx,dy] of [[radius,0],[-radius,0],[0,radius],[0,-radius],[radius,radius],[-radius,-radius]]){
    const site=territoryAt(origin.x+dx,origin.y+dy,s);
    if(!site?.territoryGenerated||site.specialMountain||site.landmarkReserved||site.mapTerrain==='water'||!site.level)continue;
    const target={x:site.mapCol,y:site.mapRow};
    const nearest=cities.filter(c=>!s.world.captures.includes(c.id)).sort((a,b)=>{const x=bySource.get(String(a.sourceId)),y=bySource.get(String(b.sourceId));return Math.hypot(x.x-target.x,x.y-target.y)-Math.hypot(y.x-target.x,y.y-target.y)||a.id.localeCompare(b.id);}).slice(0,6);
    for(const c of nearest){const quote=quoteG02Reserve(s,c,target,s.world.territoryEpoch,T+1000);if(!quote)continue;n=site;admission={city:c.id,count:Object.values(quote.force).reduce((a,b)=>a+b,0),food:quote.food,duration:quote.duration};break outer;}
   }
  }
 }
 assert.ok(n&&admission,'No current G02 city can legally reserve troops and food for warning; inspect source economy rather than synthesize threat');
 // A disposable, already-owned undefended land, as an admission fixture only.
 // The warning itself, NPC troop/food debit, route, ETA and conservation are native.
 s.world.territory[n.id]={owned:true,scouted:true,ownerVersion:1,garrison:{},terrain:n.mapTerrain,level:n.level,guardCount:n.enemy.formation[0].count,supplyFood:1000};
 assert.equal(s.world.territoryThreat,null);
 assert.ok(g02Conservation(s).balanced);
 s=advance(s,T+1000).state;
 assert.equal(s.world.territoryThreat?.nodeId,n.id,'No actual engine warning after valid G02 reserve quote');
 assert.equal(s.world.territoryThreat.g02Origin,admission.city);
 assert.ok(s.world.territoryThreat.finishAt>s.lastTickAt);
 assert.ok(g02Conservation(s).balanced,'Native NPC ledger conservation');
 console.log('G02 WARNING ADMISSION '+JSON.stringify(admission));
 await mkdir('qa/world-command-evidence',{recursive:true});
 await writeFile('qa/world-command-evidence/fixture.json',JSON.stringify({state:s,target:n.id,coords:[n.mapCol,n.mapRow],name:n.name,threat:s.world.territoryThreat,fixture:'Prepared owned land, actual NPC warning after protection'}));
 console.log('TERRITORY WARNING FIXTURE '+JSON.stringify({node:n.id,coords:[n.mapCol,n.mapRow],threat:s.world.territoryThreat}));
 process.exit(0);
}
let s=createNewGame('WC nghiệm thu',Date.now());
const h=s.heroes[0],unit=Object.keys(s.army).find(id=>s.army[id]>0);
s=doAction(s,{type:'setSourceTroops',heroId:h.id,troopId:unit,count:s.army[unit]},s.lastTickAt);
const n=territoryFind('flat',1,TERRITORY_HOME.x,TERRITORY_HOME.y,null,s,site=>{try{validateTerritoryOrder(s,site.id,'raid',s.lastTickAt,unlockedChapter(s));militaryPreview(s,{type:'march',nodeId:site.id,territoryOrder:'raid',originCityId:'capital',commanderIds:[h.id],sourceOwned:true,combatMode:'squad-auto'});return true}catch{return false}});
if(!n)throw Error('No legal starter land');
await mkdir('qa/world-command-evidence',{recursive:true});
await writeFile('qa/world-command-evidence/fixture.json',JSON.stringify({state:s,target:n.id,heroId:h.id,unit,count:s.heroes[0].sourceSquad[unit]}));

// Prepared disposable QA save: one cleared floor, ten earlier attempts and two
// high-level heroes. Only actual new replay battles are counted by the browser.
let t=createNewGame('MIL R7 nghiệm thu',Date.now()),th=t.heroes[0],def=HEROES.find(x=>x.id!==th.id&&x.mobileSourceId);
t.levels.citadel=5;th.level=300;th.highestLevel=300;
t.heroes.push({id:def.id,level:300,highestLevel:300,xp:0,assigned:false,equipment:{weapon:null,armor:null,artifact:null},skillLevel:1,affinity:0});
t.world.towerFloor=1;t.resources.gold=0;t.resources.food=0;t.d08Runtime.tower={day:Math.floor(t.lastTickAt/86400000),used:6};
t=migrateSave(t,t.lastTickAt);
await writeFile('qa/world-command-evidence/mil-r7-tower-fixture.json',JSON.stringify(t));

// AMD-R2 real dispatch fixture, no manufactured victory or reward.
const ms=suggestFarmMountain(s,unlockedChapter(s));if(!ms)throw Error('No AMD mountain fixture target');
const md={type:'march',nodeId:ms.node.id,originCityId:'capital',commanderIds:[h.id],sourceOwned:true,combatMode:'squad-auto'};
militaryPreview(s,md);
await writeFile('qa/world-command-evidence/amd-mountain-fixture.json',JSON.stringify({state:s,sourceId:ms.location.ElflandID,nodeId:ms.node.id,heroId:h.id}));

// AMD-R2 advanced disposable QA fixture: two distinct source squads and
// pre-existing same-day clears/used ordinary budget, never a player-save gift.
// All subsequent reset consumption and dispatches are real engine actions.
let a=migrateSave(structuredClone(s),s.lastTickAt);
a.levels.citadel=8;
const second=HEROES.find(x=>x.id!==h.id&&x.mobileSourceId);
a.heroes.push({id:second.id,level:3,highestLevel:3,xp:0,assigned:false,equipment:{weapon:null,armor:null,artifact:null},skillLevel:1,affinity:0});
a=migrateSave(a,a.lastTickAt);
const act=(x,type,data)=>doAction(x,{type,...data},x.lastTickAt);
a=act(a,'setSourceTroops',{heroId:h.id,troopId:unit,count:1});
a=act(a,'setSourceTroops',{heroId:second.id,troopId:unit,count:1});
const source=ms.location.ElflandID,cleared=getMountainBattles(source).slice(0,4);
assert.equal(cleared.length,4);
const day=Math.floor(a.lastTickAt/86400000);
for(const n of cleared){a.world.pveWins[n.id]=true;a.world.pveLastClearDay[n.id]=day;}
a.d08Runtime.amdR2.ordinary=12;
const key=ITEMS.find(i=>String(i.mobileSourceId)==='4408'),mountain=IMMORTAL_MOUNTAINS.find(m=>Number(m.legacySourceId)===Number(source));
assert.ok(key&&mountain);
a.items.push(key.id,key.id);
a=migrateSave(a,a.lastTickAt);
assert.equal(g03Slots(a),2);assert.equal(farmBudget(a).ordinary,0);
// Preflight on a disposable copy, not the browser fixture.
let trial=act(a,'useItem',{itemId:key.id,mountainId:mountain.id});
assert.equal(farmBudget(trial).extra,4);
for(const [index,id] of [h.id,second.id].entries()){
 const draft={nodeId:cleared[index].id,originCityId:'capital',commanderIds:[id],sourceOwned:true,combatMode:'squad-auto'};
 militaryPreview(trial,{type:'march',...draft});
 trial=act(trial,'march',draft);
}
assert.equal(g03Orders(trial).length,2);assert.equal(farmBudget(trial).extra,2);
await writeFile('qa/world-command-evidence/amd-parallel-fixture.json',JSON.stringify({state:a,sourceId:source,heroIds:[h.id,second.id],keyId:key.id,eligible:cleared.map(n=>n.id),unit}));
