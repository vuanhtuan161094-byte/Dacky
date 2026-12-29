import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {SET_MILESTONES,sourceEquipmentSets,sourceSetEffects,offlineSiegeAttack,offlineCityDefense,offlineShieldPetrify} from '../src/e02-equipment-plan.js';
import {createNewGame,migrateSave,doAction,advance,quoteResearch,heroCombatDetails,quoteGearEnhancement,quoteGearStar,quoteGearGemSocket,quoteGearGemRemoval,gemRecipeQuotes} from '../src/engine.js';
import {equipmentSlot,itemUseRule} from '../src/gameplay-p15.js';
import {ITEMS,TROOPS,HEROES,MOBILE_SOURCE_DATABASE,WORLD_NODES} from '../src/catalog.js';
import {buildSourceIndex} from '../src/combat/source-rules.js';
import {artifactManaCost,canEquip,resolveArtifactRound} from '../src/combat/army-artifacts.js';
import {PRODUCT_POLICY} from '../src/combat/product-v13.js';
import {ARTIFACT_TREES} from '../src/combat/artifact-evolution-data.js';
import {matrixCatalog} from '../src/live-source-p1.js';
import {bagGroup,BAG_GROUPS} from '../src/source-v4.js';
import {D08_ITEM_ROWS} from '../src/d08-content-data.js';
import {D08_ACTIVE_ITEM_ROWS,d08Item} from '../src/d08-content-runtime.js';
import {inventorySlots,bagFits} from '../src/inventory-d04.js';
import {unitCell,cellInset} from '../src/factory-r2.js';
import {D08_TROOPS} from '../src/d08-runtime-data.js';
import {archivedProductItem} from '../src/product-scope.js';
import {quoteItemPurchase,quoteItemSale,quoteEarnedItem,quoteArtifactPurchase,quoteTrainingOrder} from '../src/engine.js';
import {grantBoundG01Gear,g01BoundBagCount} from '../src/g01-pve-reward.js';
import {G01_POLICY} from '../src/g01-pve-reward-data.js';
import {tickTreatment} from '../src/d06-treatment.js';
import {trainingSites,unlockedChapter,storageCapacity} from '../src/engine.js';
import {TERRITORY_HOME,territoryFind,territoryShrines,territoryView,validateTerritoryOrder} from '../src/territory-r5.js';
import {map02Layout} from '../src/map02-renderer.js';
const t=Date.UTC(2026,11,10,0),s=createNewGame('QA Hero R2',t);
if(process.env.DACKY_PLAYER_SCOPE==='11.01'&&execFileSync('git',['log','-1','--format=%B'],{encoding:'utf8'}).includes('[endgame-final]')){
 s.levels.citadel=8;s.levels.granary=8;s.heroes[0].level=40;s.heroes[0].highestLevel=40;s.heroes[0].assigned=true;s.heroes[0].combatVitality=null;s.heroes[0].combatMana=null;
 s.resources.food=5000;s.resources.gold=5000;s.world.towerFloor=0;
 mkdirSync('qa/hero-progression-r2-evidence',{recursive:true});
 writeFileSync('qa/hero-progression-r2-evidence/fixture.json',JSON.stringify(migrateSave(s,t)));
 process.exit(0);
}
if(process.env.DACKY_PLAYER_SCOPE==='11.01'&&execFileSync('git',['log','-1','--format=%B'],{encoding:'utf8'}).includes('[library22]')){
 const {BUILDINGS,TECHNOLOGIES}=await import('../src/catalog.js');
 const {D08_COUNTS}=await import('../src/d08-runtime-data.js');
 const {D08_HERO_ROWS,D08_ITEM_ROWS}=await import('../src/d08-content-data.js');
 const summarize=(rows,key)=>{const ids=rows.map(r=>r[key]).filter(x=>x!=null).map(String),unique=new Set(ids);return {rows:rows.length,identified:ids.length,unique:unique.size,duplicateIds:[...unique].filter(id=>ids.filter(x=>x===id).length>1)}};
 const bindings={'than-tien':[HEROES,'mobileSourceId'],'binh-chung':[TROOPS,'mobileSourceId'],'phap-bao':[ITEMS,'mobileSourceId'],'vat-pham':[ITEMS,'mobileSourceId'],'cong-trinh':[BUILDINGS,'mobileSourceId'],'khoa-ky':[TECHNOLOGIES,'mobileSourceId'],'danh-thanh':[WORLD_NODES,'mobileCityId']};
 const coverage=Object.fromEntries(Object.entries(bindings).map(([cat,[runtime,key]])=>{const raw=MOBILE_SOURCE_DATABASE.categories[cat]||[],known=new Set(runtime.filter(x=>x[key]!=null||cat==='cong-trinh').map(x=>String(x[key]??x.id))),sourceIds=raw.map(x=>String(x.sourceId??x.id)),ids=cat==='cong-trinh'?[...sourceIds,...[...known].filter(x=>!sourceIds.includes(x))]:sourceIds;return [cat,{count:ids.length,sourceCount:raw.length,unique:new Set(ids).size,mapped:ids.filter(x=>known.has(x)).length,unmapped:ids.filter(x=>!known.has(x)),sampleId:ids[0]}];}));
 const audit={coverage,canonical:{heroes:summarize(D08_HERO_ROWS,'id'),troops:summarize(D08_TROOPS,'id'),technology:summarize(TECHNOLOGIES,'id'),buildings:summarize(BUILDINGS,'id'),items:summarize(D08_ITEM_ROWS,'id'),strongpoints:D08_COUNTS.world.strongpoints},held:D08_ACTIVE_ITEM_ROWS.filter(r=>r.hold||archivedProductItem(r.id)).map(r=>({id:r.id,held:Boolean(r.hold),archived:archivedProductItem(r.id)})),scope:'Identity coverage only; existing D01-D08 evidence retained.'};
 mkdirSync('qa/hero-progression-r2-evidence',{recursive:true});
 writeFileSync('qa/hero-progression-r2-evidence/fixture.json',JSON.stringify(migrateSave(s,t)));
 writeFileSync('qa/hero-progression-r2-evidence/22-library-fixture.json',JSON.stringify(audit,null,2));
 console.log('LIBRARY22 '+JSON.stringify(audit.canonical));process.exit(0);
}
if(process.env.DACKY_PLAYER_SCOPE==='11.01'&&execFileSync('git',['log','-1','--format=%B'],{encoding:'utf8'}).includes('[event20]')){
 s.levels.citadel=8;s.levels.manor=5;
 for(const k of ['food','timber','stone','iron','gold'])s.resources[k]=100;
 s.items.push(...ITEMS.filter(i=>i.type==='pháp bảo'&&i.mobileSourceId&&!archivedProductItem(i.mobileSourceId)).slice(0,3).map(i=>i.id));
 let prepared=migrateSave(s,t);
 prepared.stats.upgrades=10;
 prepared.stats.victories=(prepared.gameplay.r4.weeklyBase?.victories||0)+5;
 const {LIVE_EVENTS,eventQuote}=await import('../src/live-source-p1.js');
 const {collectionCounts,refreshProduct}=await import('../src/live-product-p2.js');
 refreshProduct(prepared,t,ITEMS);
 const daily=LIVE_EVENTS.find(e=>e.id==='qua_moi_ngay'),q=eventQuote(prepared,daily,t);
 if(!q.available||collectionCounts(prepared).artifacts<3)throw Error('Event fixture unavailable');
 const actions=[{type:'claimLiveEvent',eventId:daily.id},{type:'claimTitle',titleId:'builder'},{type:'claimCollection',collection:'artifacts',milestone:3},{type:'claimWeekly',mission:'battle'}];
 let trial=structuredClone(prepared);
 for(const action of actions){trial=doAction(trial,action,t);let rejected=false;try{doAction(trial,action,t)}catch{rejected=true}if(!rejected)throw Error('Duplicate claim '+action.type);}
 for(const action of [{type:'claimLiveEvent',eventId:'sale_11_11'},{type:'claimLiveEvent',eventId:'black_friday'},{type:'claimVipGift'},{type:'claimOnlineGift',minutes:5}]){let rejected=false;try{doAction(trial,action,t)}catch{rejected=true}if(!rejected)throw Error('Unretired action '+action.type);}
 mkdirSync('qa/hero-progression-r2-evidence',{recursive:true});
 writeFileSync('qa/hero-progression-r2-evidence/fixture.json',JSON.stringify(prepared));
 writeFileSync('qa/hero-progression-r2-evidence/20-event-fixture.json',JSON.stringify({receipt:q.receipt,actions,dailyRewards:q.rewards}));
 console.log('EVENT20 real prepared claims, duplicate and retired guards: '+JSON.stringify(actions));
 process.exit(0);
}
if(process.env.DACKY_PLAYER_SCOPE==='11.01'&&execFileSync('git',['log','-1','--format=%B'],{encoding:'utf8'}).includes('[market19]')){
 s.levels.citadel=8;s.levels.market=1;s.levels.manor=5;s.levels.government=1;
 s.heroes[0].level=150;s.heroes[0].highestLevel=150;s.gameplay.questVouchers=500;
 const {quoteCityTrade}=await import('../src/engine.js');
 const prepared=migrateSave(s,t);
 for(const k of ['food','timber','stone','iron','gold'])prepared.resources[k]=Math.min(4000,Math.floor(storageCapacity(prepared,k)/2));
 const q=quoteCityTrade(prepared,'capital','food','timber',100,t,true);
 if(!q.ready)throw Error('Market fixture invalid '+JSON.stringify(q));
 const result=doAction(structuredClone(prepared),{type:'trade',cityId:'capital',from:'food',to:'timber',amount:100},t);
 if(result.resources.food!==prepared.resources.food-100||result.resources.timber!==prepared.resources.timber+q.received)throw Error('Trade quote and settlement differ');
 mkdirSync('qa/hero-progression-r2-evidence',{recursive:true});
 writeFileSync('qa/hero-progression-r2-evidence/fixture.json',JSON.stringify(prepared));
 writeFileSync('qa/hero-progression-r2-evidence/19-market-fixture.json',JSON.stringify({received:q.received,fee:q.fee,amount:100,max:q.max,remaining:q.remaining}));
 process.exit(0);
}
if(process.env.DACKY_PLAYER_SCOPE==='11.01'&&execFileSync('git',['log','-1','--format=%B'],{encoding:'utf8'}).includes('[technology18]')){
 // Isolated legal academy fixture, not a fresh-account progression claim.
 s.levels.citadel=8;s.levels.academy=1;s.levels.government=1;
 s.technologies['tech-04']=30;
 let prepared=migrateSave(s,t);
 for(const k of ['food','timber','stone','iron','gold'])prepared.resources[k]=Math.min(5000,storageCapacity(prepared,k));
 const id='tech-06',q=quoteResearch(prepared,id),before=storageCapacity(prepared,'food');
 if(!q.requirementSatisfied||q.maxed||q.level!==1||Object.entries(q.cost).some(([k,v])=>prepared.resources[k]<v))throw Error('Academy fixture not legal '+JSON.stringify(q));
 const trial=doAction(prepared,{type:'research',techId:id},t);
 if(trial.queues.research?.techId!==id)throw Error('Research receipt missing');
 const completed=advance(trial,trial.queues.research.finishAt+1).state;
 const after=storageCapacity(completed,'food');
 if(completed.technologies[id]!==1||completed.queues.research||after<=before)throw Error('Storage consumer mismatch');
 mkdirSync('qa/hero-progression-r2-evidence',{recursive:true});
 writeFileSync('qa/hero-progression-r2-evidence/fixture.json',JSON.stringify(prepared));
 writeFileSync('qa/hero-progression-r2-evidence/18-research-fixture.json',JSON.stringify({id,cost:q.cost,before,after,max:'tech-04',duration:trial.queues.research.finishAt-t}));
 console.log('TECH18 actual research consumer fixture '+JSON.stringify({id,before,after,cost:q.cost}));
 process.exit(0);
}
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
 // CI391 already proved restore, XP, ticket, resource and no-speed-target.
 // Retest only changed chest quantity projection and the missing positive key transaction.
 const bySource=id=>ITEMS.find(i=>String(i.mobileSourceId)===id&&!d08Item(id)?.hold);
 const sourceGains=rows=>Object.fromEntries(rows.map(([id,count])=>{const item=bySource(id);if(!item)throw Error('Missing source reward '+id);return [item.id,count]}));
 const chest=bySource('6051'),locked=bySource('6175'),keyed=bySource('6185'),key=bySource('4679');
 if(!chest||!locked||!keyed||!key)throw Error('Missing exact chest fixtures');
 // Independent oracle from original source rows, not inferred from the Engine result.
 const cases=[
  {kind:'chest',id:chest.id,name:chest.name,gains:sourceGains([['4709',3],['4708',8],['4707',6],['4706',4],['4704',6],['4705',8],['4703',4],['4702',8],['4701',5]])},
  {kind:'lockedChest',id:locked.id,name:locked.name,key:locked.mobileOpening.requiredKey},
  {kind:'keyedChest',id:keyed.id,name:keyed.name,keyId:key.id,gains:sourceGains([['4001',5],['4002',1]])}
 ];
 s.items=[chest.id,locked.id,keyed.id,key.id];
 useFixture={cases,prior:'CI391 exact c25946e, prior non-chest transactions PASS'};
}
let forgeFixture=null;
if(process.env.DACKY_PLAYER_SCOPE==='09.04'){
 const item=id=>{const v=ITEMS.find(i=>String(i.mobileSourceId)===id);if(!v)throw Error('Missing source item '+id);return v;};
 const gear=item('7232'),material=item('4713'),star=item('95601'),gem=item('7650'),guard=item('4714'),gemInput=item('7614'),gemOutput=item('7618');
 h.level=150;h.highestLevel=150;h.equipment.helmet=gear.id;h.gearEnhancements={[gear.id]:{rank:4,stars:0,gems:[],pity:{}}};h.combatDurability={[gear.id]:80};
 s.levels.foundry=5;Object.assign(s.resources,{gold:100000,iron:10000,stone:10000,jade:100});
 s.items=[material.id,star.id,gem.id,guard.id,gemInput.id,gemInput.id,gemInput.id];
 const forge=ITEMS.find(i=>i.type!=='vật phẩm'&&!i.mobileSourceId&&!Object.values(h.equipment).includes(i.id)&&!s.items.includes(i.id));
 if(!forge)throw Error('Missing existing local forge recipe');
 forgeFixture={gear:gear.id,material:material.id,star:star.id,gem:gem.id,guard:guard.id,gemInput:gemInput.id,gemOutput:gemOutput.id,recipe:'gem-upgrade-7614-7618',forge:forge.id,forgeName:forge.name};
}
let setFixture=null;
if(process.env.DACKY_PLAYER_SCOPE==='09.05'){
 const audit=JSON.parse(readFileSync('docs/D04_02_EQUIPMENT_SET_SOURCE_AUDIT.json','utf8')),sets=[],offline=[];
 for(const src of audit.sets){
  const def=SET_MILESTONES.find(x=>x.name===src.name);
  if(!def||def.milestones.length!==3||src.members.length!==6)throw Error('Set coverage '+src.name);
  const members=src.members.map(x=>{const item=ITEMS.find(i=>String(i.mobileSourceId)===x.id&&i.mobileEquipmentSlot===x.slot);if(!item)throw Error('Missing set member '+x.id);return {id:item.id,slot:equipmentSlot(item),name:item.name};});
  if(new Set(members.map(x=>x.slot)).size!==6)throw Error('Duplicate slots '+src.name);
  for(const [ix,n] of [2,4,6].entries()){
   const m=def.milestones[ix],actual=sourceEquipmentSets({level:1000,equipment:Object.fromEntries(members.slice(0,n).map(x=>[x.slot,x.id]))});
   if(m.pieces!==n||m.source!==src.sourceMilestones[ix]||actual.length!==1||actual[0].sourceName!==src.name||actual[0].count!==n)throw Error('Source threshold mismatch '+src.name+' '+n);
   if(m.evidence==='OFFLINE_BALANCE_V1'){
    const e=sourceSetEffects([{sourceName:src.name,count:n}]),key=m.keys[0];
    const expected=Math.min(key==='siegeAttack'?.30:.35,def.milestones.filter(x=>x.pieces<=n&&x.keys.includes(key)).reduce((sum,x)=>sum+x.value,0));
    if(Math.abs(e[key]-expected)>1e-9)throw Error('Offline projection '+src.name);
    if(key==='siegeAttack'&&offlineSiegeAttack(e)!==1+expected||key==='cityDefense'&&(offlineCityDefense(e,true,true)!==1+expected||offlineCityDefense(e,false,true)!==1)||key==='shieldPetrify'&&(offlineShieldPetrify(e,'Đao thuẫn',()=>0)!==.7||offlineShieldPetrify(e,'Đao thuẫn',()=>expected)!==1||offlineShieldPetrify(e,'Cung tiễn',()=>0)!==1))throw Error('Offline consumer mismatch '+src.name);
    offline.push({name:src.name,pieces:n,key,effective:expected});
   }
  }
  sets.push({name:src.name,members});
 }
 if(sets.length!==43||offline.length!==18)throw Error('Set counts mismatch');
 h.level=150;h.highestLevel=150;const demo=sets.find(x=>x.name==='Bộ Phục Hy');
 h.equipment={[demo.members[0].slot]:demo.members[0].id};s.items=demo.members.slice(1).map(x=>x.id);
 setFixture={sets,offline,demo,thresholds:129,source:'D04_02_EQUIPMENT_SET_SOURCE_AUDIT',scope:'membership and source milestones, 18 offline typed helper checks; not 18 full battles'};
}
let artifactFixture=null;
if(process.env.DACKY_PLAYER_SCOPE==='09.06'){
 const index=buildSourceIndex(MOBILE_SOURCE_DATABASE),rows=Object.values(index.artifacts);
 const meta=rows.map(a=>{const i=ITEMS.find(x=>x.type==='pháp bảo'&&String(x.mobileSourceId)===a.id);if(!i||a.status!=='MAPPED')throw Error('Unmapped artifact '+a.id);return {source:a.id,id:i.id,name:a.name,mp:artifactManaCost(a,PRODUCT_POLICY),level:a.requiredLevel,occupation:a.occupation,held:!!ARTIFACT_TREES.find(t=>String(t.id)===a.id)?.held};});
 if(meta.length!==151||new Set(meta.map(a=>a.id)).size!==151)throw Error('Artifact coverage mismatch');
 const a=index.artifacts['8906'],caster=Object.values(index.heroes).find(hero=>canEquip(a,hero,{level:150}).ok),enemy=Object.values(index.heroes).find(hero=>hero.id!==caster.id);
 const side=(hero,id,mp)=>({heroId:hero.id,level:150,mana:mp,maxMana:1000,vitality:1000,maxVitality:1000,troops:100,initialTroops:100,artifactId:id,equippedArtifactIds:id?[id]:[]});
 const cast=resolveArtifactRound({index,sides:[side(caster,'8906',250),side(enemy,null,1000)],policy:PRODUCT_POLICY});
 const reject=resolveArtifactRound({index,sides:[side(caster,'8906',249),side(enemy,null,1000)],policy:PRODUCT_POLICY});
 const event=cast.events.find(e=>e.type==='artifactCast'&&e.artifactId==='8906'),seal=cast.events.find(e=>e.type==='sealPassive');
 if(event?.manaCost!==250||!seal||cast.sides[0].mana!==0||!reject.events.some(e=>e.type==='artifactRejected'&&e.reason==='MANA'))throw Error('8906 actual cast mismatch');
 h.level=150;h.highestLevel=150;
 const ordinary=meta.find(x=>x.source==='5001'),ordinaryItem=ITEMS.find(x=>x.id===ordinary.id);
 s.items=[ordinary.id];if(d08Item(ordinary.source)?.hold)throw Error('Ordinary artifact held');
 artifactFixture={meta,ordinary,cast:{event,seal,remainingMP:cast.sides[0].mana,insufficientMPRejected:true},sourceMP:a.manaCost,baseMP:artifactManaCost(a,PRODUCT_POLICY)};
}
let tradeFixture=null;
if(process.env.DACKY_PLAYER_SCOPE==='09.07'){
 const find=id=>{const i=ITEMS.find(x=>String(x.mobileSourceId)===id);if(!i)throw Error('Missing source '+id);return i};
 const buy=find('4912'),exchange=find('7501'),archived=find('4915'),loot=find('7232'),artifact=find('5001');
 h.level=150;h.highestLevel=150;s.levels.market=1;s.gameplay.questVouchers=500;
 s.resources.gold=4000;s.resources.food=4000;
 s.items=[archived.id,buy.id,buy.id,buy.id,buy.id];
 const battleId='qa-09.07-existing-receipt';s.combatReceipts=[...(s.combatReceipts||[]),battleId];
 s.d08Runtime??={};s.d08Runtime.g01Loot={version:G01_POLICY.version,daily:{day:-1,mountain:0,boss:0,nodes:{}},first:{},boundBag:{},boundEquipped:{},receipts:{[battleId]:{version:G01_POLICY.version,battleId,nodeId:'elfland:1',kind:'mountain',at:t,day:Math.floor(t/86400000),status:'PENDING',items:[{itemId:loot.id,sourceId:'7232',name:loot.name,qty:1,bound:true}]}}};
 tradeFixture={buy:{id:buy.id,name:buy.name},exchange:{id:exchange.id,name:exchange.name,source:'7501'},archived:{id:archived.id,name:archived.name},loot:{id:loot.id,name:loot.name,battleId},artifact:{id:artifact.id,name:artifact.name}};
}
let troopFixture=null;
if(['10.01','10.02'].includes(process.env.DACKY_PLAYER_SCOPE)){
 const families={'Đao thuẫn':'shield','Trường kích':'spear','Cung tiễn':'archer','Kỵ binh':'cavalry'};
 const rows=D08_TROOPS.map(d=>{
  const t=TROOPS.find(t=>String(t.mobileSourceId)===d.id),cell=unitCell(d.id);
  if(!t||t.name!==d.name||!cell||!families[d.family])throw Error('Missing exact source unit '+d.id);
  const attack=unitCell(d.id,true);if(!attack||attack.path!==cell.path||attack.col!==cell.col+1||attack.row!==cell.row)throw Error('Missing exact attack pose '+d.id);
  return {id:t.id,source:d.id,name:t.name,family:families[d.family],cell:[cell.col,cell.row,cell.cols,cell.rows].join(','),sheet:cell.path,inset:cellInset(cell),attack:[attack.col,attack.row,attack.cols,attack.rows].join(','),stats:d.stats,population:d.population,counters:t.mobileCounterRows||[],batch:d.requirements?.rare?.batch||1};
 });
 const keys=new Set(rows.map(x=>x.sheet+'|'+x.cell)),counts=Object.fromEntries(Object.values(families).map(k=>[k,rows.filter(x=>x.family===k).length]));
 if(rows.length!==25||new Set(rows.map(x=>x.id)).size!==25||keys.size!==25||counts.shield!==6||counts.spear!==6||counts.archer!==6||counts.cavalry!==7)throw Error('Troop identity mismatch '+JSON.stringify(counts));
 troopFixture={rows,counts,artSheets:[...new Set(rows.map(x=>x.sheet))],scope:'Exact existing idle atlas identity in army catalog; no attack or combat acceptance'};
}
if(process.env.DACKY_PLAYER_SCOPE==='10.03'){
 s.levels.barracks=Math.max(1,s.levels.barracks||0);s.levels.clinic=1;s.cityPlots={...s.cityPlots,i2:{buildingId:'barracks',level:1}};
 s.wounded={...s.wounded,[unit.id]:20};
 const named=WORLD_NODES.find(n=>n.mobileCityId&&n.chapter===1&&n.mobileWallLevel>0);if(!named)throw Error('Missing owned-city fixture node');
 s.world.captures.push(named.id);s.world.territory[named.id]={owned:true,scouted:true,garrison:{},ownerVersion:1};s.cities.push({id:named.id,nodeId:named.id,name:named.name,level:8,population:2000,resources:{food:1000,timber:0,stone:0,iron:0,gold:1000,jade:0},army:{[unit.id]:37},morale:82,taxRate:20,clinicLevel:1,buildings:{granary:8}});
}
if(process.env.DACKY_PLAYER_SCOPE==='11.01'){
 // Isolated discovery account, not earned progression; never touches player saves.
 s.levels.citadel=8;h.level=100;h.highestLevel=100;
 s.army[unit.id]=30000;
 for(const k of ['food','gold','timber','stone','iron'])s.resources[k]=100000;
}
const scopeCommit=execFileSync('git',['log','-1','--format=%B'],{encoding:'utf8'});const march13=process.env.DACKY_PLAYER_SCOPE==='11.01'&&scopeCommit.includes('[march13]');
const dispatch12=process.env.DACKY_PLAYER_SCOPE==='11.01'&&(scopeCommit.includes('[dispatch12]')||scopeCommit.includes('[logistics16]')||march13);
let dispatchFixture=null;
if(dispatch12){
 // Prepared, isolated canonical IDs, not earned account progression.
 const defs=HEROES.filter(d=>d.id!==h.id&&d.mobileSourceId).slice(0,3);
 if(defs.length!==3)throw Error('Missing canonical commanders for dispatch fixture');
 for(const [i,def] of defs.entries())s.heroes.push({id:def.id,level:100,highestLevel:100,xp:0,assigned:false,equipment:{weapon:null,armor:null,artifact:null},skillLevel:1,affinity:0,sourceSquad:i===1?{[unit.id]:3}:{}});
 const named=WORLD_NODES.find(n=>n.mobileCityId&&n.chapter===1&&n.mobileWallLevel>0);
 if(!named)throw Error('Missing alternate city fixture node');
 s.world.captures.push(named.id);s.world.territory[named.id]={owned:true,scouted:true,garrison:{},ownerVersion:1};
 s.cities.push({id:named.id,nodeId:named.id,name:named.name,level:8,population:2000,resources:{food:1000,timber:0,stone:0,iron:0,gold:1000,jade:0},army:{[unit.id]:37},morale:82,taxRate:20,clinicLevel:1,buildings:{granary:8}});
 dispatchFixture={capital:[h.id,defs[0].id],paired:defs[1].id,alternate:defs[2].id,city:named.id,unit:unit.id};
}
const out=migrateSave(s,t);mkdirSync('qa/hero-progression-r2-evidence',{recursive:true});
if(dispatchFixture){out.d08Runtime.g03.heroStation[dispatchFixture.alternate]=dispatchFixture.city;writeFileSync('qa/hero-progression-r2-evidence/12-dispatch-fixture.json',JSON.stringify(dispatchFixture));}
if(process.env.DACKY_PLAYER_SCOPE==='10.03'){
 const sites=trainingSites(out),q=quoteTrainingOrder(out,unit.id,5,sites[0]?.id,t);
 if(sites.length<2||!q?.ready)throw Error('Prepared military quote unavailable '+JSON.stringify({sites,q}));
 const treatment=tickTreatment(out,TROOPS,t);
 if(!treatment.admitted)throw Error('Prepared treatment unavailable');
 writeFileSync('qa/hero-progression-r2-evidence/10.03-fixture.json',JSON.stringify({unit:unit.id,sites:sites.map(x=>x.id),cost:q.cost,count:5,initialArmy:out.army[unit.id]||0,admitted:treatment.admitted,satellite:out.cities.find(c=>!c.isCapital)?.name,satelliteCount:37}));
}
if(troopFixture){if(process.env.DACKY_PLAYER_SCOPE==='10.02')for(const row of troopFixture.rows){const q=quoteTrainingOrder(out,row.id,row.batch,null);row.locked=Boolean(q?.locked);}writeFileSync('qa/hero-progression-r2-evidence/10.01-fixture.json',JSON.stringify(troopFixture));}
if(tradeFixture){
 const x=tradeFixture,b=quoteItemPurchase(out,x.buy.id,1),e=quoteEarnedItem(out,x.exchange.source,t),a=quoteArtifactPurchase(out,x.artifact.id);
 if(!b?.available||!e?.available||!a?.available)throw Error('Prepared trade quote unavailable '+JSON.stringify({b,e,a}));
 x.buy.cost=b.cost;x.exchange.cost=e.row.offer.vouchers;x.exchange.qty=e.row.offer.qty;x.artifact.cost=a.cost;
 let trial=doAction(structuredClone(out),{type:'buyItem',itemId:x.buy.id,count:1},t);
 const sale=quoteItemSale(trial,x.buy.id);if(!sale)throw Error('Prepared sale unavailable');
 x.buy.sale=sale.gold;trial=doAction(trial,{type:'sellItem',itemId:x.buy.id},t);
 const full=structuredClone(out),filler=ITEMS.find(i=>i.type!=='vật phẩm'&&i.id!==x.loot.id&&!i.mobileSourceId);
 while(inventorySlots(full)<500)full.items.push(filler.id);
 const rejects=(state,action)=>{try{doAction(structuredClone(state),action,t);return false}catch{return true}};
 x.fullClaimRejected=rejects(full,{type:'claimG01Reward',battleId:x.loot.battleId});
 const claimed=doAction(structuredClone(out),{type:'claimG01Reward',battleId:x.loot.battleId},t);
 x.repeatClaimRejected=rejects(claimed,{type:'claimG01Reward',battleId:x.loot.battleId});
 x.boundClaim=g01BoundBagCount(claimed,x.loot.id)===1;
 x.archivedPurchaseRejected=quoteItemPurchase(out,x.archived.id,1)===null;
 if(!x.fullClaimRejected||!x.repeatClaimRejected||!x.boundClaim||!x.archivedPurchaseRejected)throw Error('Trade boundary mismatch '+JSON.stringify(x));
 writeFileSync('qa/hero-progression-r2-evidence/09.07-fixture.json',JSON.stringify(x));
}
if(artifactFixture)writeFileSync('qa/hero-progression-r2-evidence/09.06-fixture.json',JSON.stringify(artifactFixture));
if(setFixture)writeFileSync('qa/hero-progression-r2-evidence/09.05-fixture.json',JSON.stringify(setFixture));
if(forgeFixture){
 const x=forgeFixture,hero=out.heroes[0],q=quoteGearEnhancement(out,hero.id,x.gear),beforeStar=quoteGearStar(out,hero.id,x.gear);
 if(!q?.available||q.nextRank!==5||q.failureChance!==0||beforeStar?.available)throw Error('Forge fixture gate mismatch '+JSON.stringify({q,beforeStar}));
 const after=doAction(structuredClone(out),{type:'enhanceGear',heroId:hero.id,itemId:x.gear},t);
 const star=quoteGearStar(after,hero.id,x.gear),socket=quoteGearGemSocket(after,hero.id,x.gear,x.gem,true);
 const recipe=gemRecipeQuotes(out).find(q=>q.id===x.recipe);
 if(!star?.available||!socket?.available||!recipe?.available)throw Error('Forge fixture unavailable '+JSON.stringify({star,socket,recipe}));
 x.enhanceCost=q.cost;x.starCost=star.cost;x.enhanceMaterial=q.material;x.starMaterial=star.material;x.gemGold=socket.cost?.gold||0;
 const capped=structuredClone(out);capped.heroes[0].gearEnhancements[x.gear].rank=20;
 const shortage=structuredClone(out);shortage.items=shortage.items.filter(id=>id!==x.material);
 x.boundaries={maxed:quoteGearEnhancement(capped,hero.id,x.gear)?.maxed===true,missingMaterial:quoteGearEnhancement(shortage,hero.id,x.gear)?.available===false,starBeforeRank5:!beforeStar?.available};
 if(!Object.values(x.boundaries).every(Boolean))throw Error('Forge source boundary mismatch');
 writeFileSync('qa/hero-progression-r2-evidence/09.04-fixture.json',JSON.stringify(x));
 if(process.env.DACKY_R5_EXPORT==='1'){
  // Existing native quote fixture, rank 4 and after actual +5 oracle action.
  mkdirSync('qa/release-source',{recursive:true});
  const reviewState=process.env.DACKY_TOTAL_NATIVE_ART==='1'?out:after;
  writeFileSync('qa/release-source/r5-forge.json',JSON.stringify({case:'forge',now:reviewState.lastTickAt,state:reviewState,audit:{hero:hero.id,gear:x.gear,enhance:quoteGearEnhancement(after,hero.id,x.gear),star,socket,repairDurability:after.heroes[0].combatDurability?.[x.gear],boundaries:x.boundaries},provenance:'Existing 09.04 verified prepared fixture; actual +5 oracle, no player mutation'}));
 }
}
if(useFixture){
 const counts=items=>Object.fromEntries([...new Set(items)].map(id=>[id,items.filter(x=>x===id).length]));
 for(const row of useFixture.cases){
  if(row.kind==='lockedChest'){
   let rejected=false;try{doAction(structuredClone(out),{type:'useItem',itemId:row.id},t)}catch(e){rejected=true}
   if(!rejected)throw Error('Missing key must reject');
   continue;
  }
  const trial=structuredClone(out),done=doAction(trial,{type:'useItem',itemId:row.id},t),before=counts(trial.items),after=counts(done.items);
  const gains=Object.fromEntries(Object.entries(after).filter(([id,n])=>n>(before[id]||0)).map(([id,n])=>[id,n-(before[id]||0)]));
  if(Object.keys(gains).length!==Object.keys(row.gains).length||Object.entries(row.gains).some(([id,n])=>gains[id]!==n))throw Error('Source quantity mismatch '+row.id+' '+JSON.stringify(gains));
  const expectedRemoved={[row.id]:1,...(row.keyId?{[row.keyId]:1}:{})},removed=Object.fromEntries(Object.entries(before).filter(([id,n])=>n>(after[id]||0)).map(([id,n])=>[id,n-(after[id]||0)]));
  if(Object.keys(removed).length!==Object.keys(expectedRemoved).length||Object.entries(expectedRemoved).some(([id,n])=>removed[id]!==n))throw Error('Unexpected chest debit '+row.id+' '+JSON.stringify(removed));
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
if(process.env.DACKY_PLAYER_SCOPE==='11.01'){
 // Leave room for actual raid cargo; CI409's artificially full store granted 0.
 out.resources.food=Math.min(1000,Math.floor(storageCapacity(out,'food')/3));
 if(storageCapacity(out,'food')-out.resources.food<100)throw Error('Discovery fixture lacks loot headroom');
 const find=(kind,accept)=>territoryFind(kind,1,TERRITORY_HOME.x,TERRITORY_HOME.y,null,out,accept);
 const legal=(n,mode)=>{try{validateTerritoryOrder(out,n.id,mode,t,unlockedChapter(out));return true}catch{return false}};
 const raid=find('flat',n=>legal(n,'raid'));
 const capture=find('flat',n=>n.id!==raid?.id&&legal(n,'capture'));
 const cooling=find('flat',n=>n.id!==raid?.id&&n.id!==capture?.id&&legal(n,'raid'));
 const owned=find('flat',n=>![raid?.id,capture?.id,cooling?.id].includes(n.id)&&legal(n,'capture'));
 if(!raid||!capture||!cooling||!owned)throw Error('Missing legal discovery targets');
 const record=n=>({terrain:n.mapTerrain,level:n.level,guardCount:n.enemy.formation[0].count,scouted:true,garrison:{}});
 out.world.territory[cooling.id]={...record(cooling),owned:false,raidAt:t,stock:0};
 out.world.territory[owned.id]={...record(owned),owned:true,ownerVersion:1,garrison:{[unit.id]:10},supplyFood:1000};
 const nodes=map02Layout(WORLD_NODES),shrines=territoryShrines(out);
 const compact=n=>({id:n.id,col:n.mapCol,row:n.mapRow,name:n.name,level:n.level,kind:n.mapTerrain,source:n.legacySourceId??n.mobileCityId??null});
 writeFileSync('qa/hero-progression-r2-evidence/11-discovery-fixture.json',JSON.stringify({raid:compact(raid),capture:compact(capture),cooling:compact(cooling),owned:compact(owned),raidIntel:{guard:raid.enemy.formation.reduce((n,x)=>n+x.count,0),stock:territoryView(out,raid,t).stock},cities:nodes.filter(n=>n.mobileCityId).map(compact),shrines:shrines.map(compact),unit:unit.id,hero:h.id}));
}
let outputState=out;
if(march13){
 const f=dispatchFixture;
 outputState=doAction(outputState,{type:'march',nodeId:'node-009',originCityId:'capital',commanderIds:f.capital,troops:{[f.unit]:4},combatMode:'squad'},t);
 outputState=doAction(outputState,{type:'march',nodeId:'node-002',originCityId:f.city,commanderIds:[f.alternate],troops:{[f.unit]:1},combatMode:'squad'},t);
 const orders=Object.values(outputState.d08Runtime.g03.active);
 if(orders.length!==2||orders.some(q=>q.phase!=='MOVING'||!q.route?.cells?.length))throw Error('Prepared marching orders invalid');
 writeFileSync('qa/hero-progression-r2-evidence/13-march-fixture.json',JSON.stringify({orders:orders.map(q=>({armyId:q.armyId,nodeId:q.nodeId,originCityId:q.originCityId,commanderIds:q.commanderIds,route:q.route,finishAt:q.finishAt})),unit:f.unit}));
}
writeFileSync('qa/hero-progression-r2-evidence/fixture.json',JSON.stringify(outputState));