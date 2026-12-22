import {mkdirSync,writeFileSync} from 'node:fs';
import {createNewGame,migrateSave,doAction} from '../src/engine.js';
import {equipmentSlot} from '../src/gameplay-p15.js';
import {ITEMS,TROOPS} from '../src/catalog.js';
import {matrixCatalog} from '../src/live-source-p1.js';
import {bagGroup,BAG_GROUPS} from '../src/source-v4.js';
import {D08_ITEM_ROWS} from '../src/d08-content-data.js';
import {D08_ACTIVE_ITEM_ROWS,d08Item} from '../src/d08-content-runtime.js';
import {inventorySlots,bagFits} from '../src/inventory-d04.js';
const t=Date.UTC(2026,11,10,0),s=createNewGame('QA Hero R2',t);
s.levels.manor=5;s.levels.government=1;s.levels.citadel=8;
const h=s.heroes[0];h.assigned=false;h.sourceSquad={};h.level=20;h.xp=0;
const unit=TROOPS.find(x=>String(x.mobileSourceId)==='1000');s.army[unit.id]=100;
for(const id of ['4405','4716','4717','4723','8955','8956','4718','4719','4721','4722']){const i=ITEMS.find(x=>String(x.mobileSourceId)===id);if(i)s.items.push(i.id);}
if(process.env.DACKY_PLAYER_SCOPE==='08.04'){
 h.combatSkillPoints=60000;
 const matrices=matrixCatalog(ITEMS).filter(i=>i.type==='vật phẩm').slice(0,2);if(matrices.length!==2)throw Error('Missing matrix materials');
 for(const i of matrices)s.items.push(i.id);
}
let gearFixture=null,formationFixture=null;
if(process.env.DACKY_PLAYER_SCOPE==='08.06'){
 const other=TROOPS.find(x=>String(x.mobileSourceId)==='1001');if(!unit||!other)throw Error('Missing source units');
 s.army[unit.id]=20000;s.army[other.id]=20000;formationFixture=[unit.id,other.id];
}
if(process.env.DACKY_PLAYER_SCOPE==='08.05'){
 h.level=100;h.highestLevel=100;
 const base=migrateSave(structuredClone(s),t),chosen=[];
 for(const [type,slot] of [['giáp','helmet'],['pháp bảo','artifact']]){
  let found=null;
  for(const item of ITEMS.filter(i=>i.type===type&&equipmentSlot(i)===slot&&i.mobileSourceId)){
   try{let trial=structuredClone(base);trial.items.push(item.id);trial=migrateSave(trial,t);trial=doAction(trial,{type:'equip',heroId:h.id,itemId:item.id,slot},t);
    if(trial.heroes[0].equipment[slot]===item.id){found=item;break;}
   }catch(e){}
  }
  if(!found)throw Error('No compatible actual item for '+slot);
  s.items.push(found.id,found.id);chosen.push({slot,id:found.id,name:found.name});
 }
 gearFixture=chosen;
}
if(process.env.DACKY_PLAYER_SCOPE==='09.01'){
 const source=ITEMS.filter(i=>i.mobileSourceId&&i.name&&i.mobileImage);
 const rows=[...new Map(source.map(i=>[i.id,i])).values()];
 const chest=rows.find(i=>bagGroup(i)==='chest');
 if(!chest||rows.length<60)throw Error('Missing source inventory fixture');
 const selected=[chest,...rows.filter(i=>i.id!==chest.id)].slice(0,60);
 s.items=[...selected.map(i=>i.id),chest.id,chest.id];
}
let inventoryFixture=null;
if(process.env.DACKY_PLAYER_SCOPE==='09.02'){
 const actual=ITEMS.filter(i=>i.mobileSourceId&&i.name&&i.mobileImage);
 const groups=BAG_GROUPS.filter(([id])=>id!=='all').map(([group])=>{
  const item=actual.find(i=>bagGroup(i)===group&&(group==='gear'?['vũ khí','giáp'].includes(i.type):group==='artifact'?i.type==='pháp bảo':i.type==='vật phẩm')&&!d08Item(i.mobileSourceId)?.hold);
  if(!item)throw Error('Missing actual group '+group);
  return {group,id:item.id,name:item.name,type:item.type,count:['gear','artifact','chest'].includes(group)?3:1};
 });
 const gear=groups.find(x=>x.group==='gear'),artifact=groups.find(x=>x.group==='artifact'),chest=groups.find(x=>x.group==='chest');
 const filler=actual.find(i=>['vũ khí','giáp'].includes(i.type)&&i.id!==gear.id);
 if(!filler)throw Error('Missing gear filler');
 s.items=groups.flatMap(x=>Array(x.count).fill(x.id));
 s.items.push(...Array(500-inventorySlots(s)).fill(filler.id));
 inventoryFixture={groups,gear:gear.id,artifact:artifact.id,chest:chest.id,filler:filler.id};
}
const out=migrateSave(s,t);mkdirSync('qa/hero-progression-r2-evidence',{recursive:true});
if(inventoryFixture){
 const gear=out.d08Runtime.gearCopies,artifact=out.d08Runtime.artifactCopies;
 const gearIds=gear.bag[inventoryFixture.gear],artifactIds=artifact.bag[inventoryFixture.artifact];
 if(gearIds.length!==3||artifactIds.length!==3)throw Error('Missing exact duplicate copies');
 // Prepared protected copies mimic already-invested player property; no transactions performed by fixture.
 out.d08Runtime.g01Loot.boundBag[inventoryFixture.gear]=1;gear.records[gearIds[0]].bound=true;
 gear.records[gearIds[1]].progress.rank=1;gear.records[gearIds[2]].progress.stars=1;
 for(const [i,id] of artifactIds.entries())artifact.records[id].casts=i+1;
 const ids=new Set(ITEMS.map(i=>i.id)),source=new Map();
 for(const item of ITEMS){if(!item.mobileSourceId)continue;const id=String(item.mobileSourceId);if(!source.has(id))source.set(id,[]);source.get(id).push(item.id);}
 const registry=new Set(D08_ACTIVE_ITEM_ROWS.map(i=>String(i.id)));
 const missing=[...registry].filter(id=>!source.has(id)),duplicateSource=[...source].filter(([id,rows])=>rows.length>1).map(([id,rows])=>({id,rows}));
 const newItem=ITEMS.find(i=>i.type==='vật phẩm'&&!out.items.includes(i.id)&&String(i.mobileSourceId)==='4912')||ITEMS.find(i=>i.type==='vật phẩm'&&!out.items.includes(i.id));
 const audit={rawRows:D08_ITEM_ROWS.length,activeRows:D08_ACTIVE_ITEM_ROWS.length,uniqueRegistry:registry.size,rawHold:D08_ITEM_ROWS.filter(i=>i.hold).length,activeHold:D08_ACTIVE_ITEM_ROWS.filter(i=>i.hold).length,catalogRows:ITEMS.length,uniqueCatalog:ids.size,mapped:registry.size-missing.length,missing,duplicateSource,sourceOutsideRegistry:[...source.keys()].filter(id=>!registry.has(id)).length};
 const limits={used:inventorySlots(out),canAddNew:bagFits(out,[newItem.id]),canAddStack:bagFits(out,[inventoryFixture.chest]),canAddCopy:bagFits(out,[inventoryFixture.gear]),canReplaceCopy:bagFits(out,[inventoryFixture.gear],[inventoryFixture.filler])};
 if(limits.used!==500||limits.canAddNew||!limits.canAddStack||limits.canAddCopy||!limits.canReplaceCopy)throw Error('Full bag boundary mismatch '+JSON.stringify(limits));
 inventoryFixture.audit=audit;inventoryFixture.limits=limits;
 writeFileSync('qa/hero-progression-r2-evidence/09.02-fixture.json',JSON.stringify(inventoryFixture));
}
if(process.env.DACKY_PLAYER_SCOPE==='09.01'){
 const meta=[...new Set(out.items)].map(id=>{const item=ITEMS.find(i=>i.id===id);if(!item)throw Error('Missing item '+id);return {id,name:item.name,group:bagGroup(item),count:out.items.filter(x=>x===id).length};});
 writeFileSync('qa/hero-progression-r2-evidence/09.01-fixture.json',JSON.stringify(meta));
}
if(gearFixture)writeFileSync('qa/hero-progression-r2-evidence/08.05-fixture.json',JSON.stringify(gearFixture));
if(formationFixture)writeFileSync('qa/hero-progression-r2-evidence/08.06-fixture.json',JSON.stringify(formationFixture));
writeFileSync('qa/hero-progression-r2-evidence/fixture.json',JSON.stringify(out));