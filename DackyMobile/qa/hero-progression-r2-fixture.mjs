import {mkdirSync,writeFileSync} from 'node:fs';
import {createNewGame,migrateSave,doAction,heroCombatDetails} from '../src/engine.js';
import {equipmentSlot,itemUseRule} from '../src/gameplay-p15.js';
import {ITEMS,TROOPS} from '../src/catalog.js';
import {matrixCatalog} from '../src/live-source-p1.js';
import {bagGroup,BAG_GROUPS} from '../src/source-v4.js';
import {D08_ITEM_ROWS} from '../src/d08-content-data.js';
import {D08_ACTIVE_ITEM_ROWS,d08Item} from '../src/d08-content-runtime.js';
import {inventorySlots,bagFits} from '../src/inventory-d04.js';
import {grantBoundG01Gear,g01BoundBagCount} from '../src/g01-pve-reward.js';
import {G01_POLICY} from '../src/g01-pve-reward-data.js';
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
 mkdirSync('qa/hero-progression-r2-evidence',{recursive:true});
 const ids=new Set(ITEMS.map(i=>i.id)),source=new Map();
 for(const item of ITEMS){if(!item.mobileSourceId)continue;const id=String(item.mobileSourceId);if(!source.has(id))source.set(id,[]);source.get(id).push(item.id);}
 const registry=new Set(D08_ACTIVE_ITEM_ROWS.map(i=>String(i.id)));
 const missing=[...registry].filter(id=>!source.has(id)),duplicateSource=[...source].filter(([id,rows])=>rows.length>1).map(([id,rows])=>({id,rows}));
 const audit={rawRows:D08_ITEM_ROWS.length,activeRows:D08_ACTIVE_ITEM_ROWS.length,uniqueRegistry:registry.size,rawHold:D08_ITEM_ROWS.filter(i=>i.hold).length,activeHold:D08_ACTIVE_ITEM_ROWS.filter(i=>i.hold).length,catalogRows:ITEMS.length,uniqueCatalog:ids.size,mapped:registry.size-missing.length,missing,duplicateSource,sourceOutsideRegistry:[...source.keys()].filter(id=>!registry.has(id)).length};
 audit.head=process.env.GITHUB_SHA||null;
 writeFileSync('qa/hero-progression-r2-evidence/registry-audit.json',JSON.stringify(audit,null,2));
 if(audit.rawRows!==2036||audit.uniqueRegistry!==audit.rawRows||audit.activeRows!==audit.rawRows||audit.uniqueCatalog!==audit.catalogRows||audit.missing.length||audit.duplicateSource.length||audit.sourceOutsideRegistry)throw Error('Registry reconciliation mismatch; see registry-audit.json');
 const actual=ITEMS.filter(i=>i.mobileSourceId&&i.name&&i.mobileImage);
 const groups=BAG_GROUPS.filter(([id])=>id!=='all').map(([group])=>{
  const item=actual.find(i=>bagGroup(i)===group&&(group==='gear'?['vũ khí','giáp'].includes(i.type)&&G01_POLICY.gearIds.includes(String(i.mobileSourceId)):group==='artifact'?i.type==='pháp bảo':i.type==='vật phẩm')&&!d08Item(i.mobileSourceId)?.hold);
  if(!item)throw Error('Missing actual group '+group);
  return {group,id:item.id,name:item.name,type:item.type,count:['gear','artifact','chest'].includes(group)?3:1};
 });
 const gear=groups.find(x=>x.group==='gear'),artifact=groups.find(x=>x.group==='artifact'),chest=groups.find(x=>x.group==='chest');
 const filler=actual.find(i=>['vũ khí','giáp'].includes(i.type)&&i.id!==gear.id);
 if(!filler)throw Error('Missing gear filler');
 s.items=groups.flatMap(x=>Array(x.count-(x.group==='gear'?1:0)).fill(x.id));
 // Use the real G01 grant helper to initialize the optional ledger and protect exactly one ordinary copy.
 grantBoundG01Gear(s,gear.id);
 s.items.push(...Array(500-inventorySlots(s)).fill(filler.id));
 inventoryFixture={groups,gear:gear.id,artifact:artifact.id,chest:chest.id,filler:filler.id,audit};
}
let useFixture=null;
if(process.env.DACKY_PLAYER_SCOPE==='09.03'){
 const bySource=id=>ITEMS.find(i=>String(i.mobileSourceId)===id&&!d08Item(id)?.hold);
 const cases=[['restore','4224'],['xp','4301'],['ticket','4404'],['resource','8721'],['speed','4004']].map(([kind,id])=>{const item=bySource(id);if(!item)throw Error('Missing consumable '+id);return {kind,id:item.id,name:item.name};});
 s.items=cases.map(x=>x.id);s.world.storyStage=Math.max(3,s.world.storyStage||0);s.gameplay.fieldTripBonus=0;
 h.combatVitality=1;h.combatUpdatedAt=t;
 const prepared=migrateSave(structuredClone(s),t),counts=items=>Object.fromEntries([...new Set(items)].map(id=>[id,items.filter(x=>x===id).length]));
 let chest=null;
 for(const item of ITEMS.filter(i=>i.useEffect?.kind==='mobileChest'&&i.mobileOpening?.mode==='all'&&!i.mobileOpening.requiredKey&&i.mobileOpening.rewards?.length&&!d08Item(i.mobileSourceId)?.hold)){
  try{const trial=migrateSave({...structuredClone(prepared),items:[...prepared.items,item.id]},t),done=doAction(trial,{type:'useItem',itemId:item.id},t);
   const before=counts(trial.items),after=counts(done.items),gains=Object.fromEntries(Object.entries(after).filter(([id,n])=>n>(before[id]||0)).map(([id,n])=>[id,n-(before[id]||0)]));
   if(!done.items.includes(item.id)&&Object.keys(gains).length){chest={kind:'chest',id:item.id,name:item.name,gains};break}
  }catch(e){}
 }
 if(!chest)throw Error('No deterministic usable source chest');
 const locked=ITEMS.find(i=>i.useEffect?.kind==='mobileChest'&&i.mobileOpening?.requiredKey&&i.mobileOpening.rewards?.length&&!d08Item(i.mobileSourceId)?.hold&&!s.items.includes(ITEMS.find(k=>k.name===i.mobileOpening.requiredKey)?.id));
 if(!locked)throw Error('Missing keyed source chest');
 cases.push(chest,{kind:'lockedChest',id:locked.id,name:locked.name,key:locked.mobileOpening.requiredKey});
 s.items.push(chest.id,locked.id);
 useFixture={cases};
}
const out=migrateSave(s,t);mkdirSync('qa/hero-progression-r2-evidence',{recursive:true});
if(useFixture){
 const cases=useFixture.cases,hero=out.heroes[0],restore=heroCombatDetails(hero,out).commander;
 useFixture.maxVitality=restore.maxVitality;
 if(!(hero.combatVitality<restore.maxVitality))throw Error('Prepared hero must need restoration');
 let trial=structuredClone(out);
 for(const row of cases.filter(x=>['restore','xp','ticket','resource','chest'].includes(x.kind))){
  const next=doAction(trial,{type:'useItem',itemId:row.id,heroId:hero.id},t);
  if(next.items.filter(i=>i===row.id).length!==trial.items.filter(i=>i===row.id).length-1)throw Error('Source transaction did not consume one '+row.id);
  if(row.kind==='xp'){const after=next.heroes[0];row.expected={level:after.level,xp:after.xp};}
  if(row.kind==='resource')row.expected={goldGain:next.resources.gold-trial.resources.gold};
  trial=next;
 }
 writeFileSync('qa/hero-progression-r2-evidence/09.03-fixture.json',JSON.stringify(useFixture));
}
if(inventoryFixture){
 const gear=out.d08Runtime.gearCopies,artifact=out.d08Runtime.artifactCopies;
 const gearIds=gear.bag[inventoryFixture.gear],artifactIds=artifact.bag[inventoryFixture.artifact];
 if(gearIds.length!==3||artifactIds.length!==3)throw Error('Missing exact duplicate copies');
 // Prepared invested copies mimic player property; G01 binding was granted via the existing helper before migration.
 const unbound=gearIds.filter(id=>!gear.records[id].bound);
 if(g01BoundBagCount(out,inventoryFixture.gear)!==1||unbound.length!==2)throw Error('Prepared G01 binding not preserved');
 gear.records[unbound[0]].progress.rank=1;gear.records[unbound[1]].progress.stars=1;
 for(const [i,id] of artifactIds.entries())artifact.records[id].casts=i+1;
 const newItem=ITEMS.find(i=>i.type==='vật phẩm'&&!out.items.includes(i.id)&&String(i.mobileSourceId)==='4912')||ITEMS.find(i=>i.type==='vật phẩm'&&!out.items.includes(i.id));
 const limits={used:inventorySlots(out),canAddNew:bagFits(out,[newItem.id]),canAddStack:bagFits(out,[inventoryFixture.chest]),canAddCopy:bagFits(out,[inventoryFixture.gear]),canReplaceCopy:bagFits(out,[inventoryFixture.gear],[inventoryFixture.filler])};
 writeFileSync('qa/hero-progression-r2-evidence/capacity-audit.json',JSON.stringify(limits,null,2));
 if(limits.used!==500||limits.canAddNew||!limits.canAddStack||limits.canAddCopy||!limits.canReplaceCopy)throw Error('Full bag boundary mismatch '+JSON.stringify(limits));
 inventoryFixture.limits=limits;
 writeFileSync('qa/hero-progression-r2-evidence/09.02-fixture.json',JSON.stringify(inventoryFixture));
}
if(process.env.DACKY_PLAYER_SCOPE==='09.01'){
 const meta=[...new Set(out.items)].map(id=>{const item=ITEMS.find(i=>i.id===id);if(!item)throw Error('Missing item '+id);return {id,name:item.name,group:bagGroup(item),count:out.items.filter(x=>x===id).length};});
 writeFileSync('qa/hero-progression-r2-evidence/09.01-fixture.json',JSON.stringify(meta));
}
if(gearFixture)writeFileSync('qa/hero-progression-r2-evidence/08.05-fixture.json',JSON.stringify(gearFixture));
if(formationFixture)writeFileSync('qa/hero-progression-r2-evidence/08.06-fixture.json',JSON.stringify(formationFixture));
writeFileSync('qa/hero-progression-r2-evidence/fixture.json',JSON.stringify(out));