import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createNewGame,migrateSave,advance,doAction,quoteCityPlot,cityPlotRecord,productionPerHour,cityPlotIds,cityPlotChoices,CITY_REPEATABLE,storageCapacity} from '../src/engine.js';
import {g03Orders} from '../src/g03-ledger.js';
import {HEROES,ITEMS,BUILDINGS,TECHNOLOGIES,TROOPS,MOBILE_SOURCE_DATABASE} from '../src/catalog.js';
import {createCombatRuntime} from '../src/combat/runtime-v7.js';
import {artifactVfxProfile} from '../src/battle-command-ui.js';
import {HERO_RULES,deploymentCapacity,BASE_ATTRIBUTES} from '../src/hero-rules-d01.js';
import {capitalPopulationCapacity} from '../src/d05-runtime.js';
import {ARTIFACT_SLOTS,BAG_GROUPS,bagGroup} from '../src/source-v4.js';
import {ITEM_VISUAL_FAMILIES,itemVisualFamily} from '../src/item-visual.js';
import {equipmentSlot,itemUseRule,mountEligibilityReason} from '../src/gameplay-p15.js';
import {inventorySlots,gearBagCopies} from '../src/inventory-d04.js';
import {d04Gear,gearNeed} from '../src/d04-runtime.js';
import {gemRow} from '../src/combat/gem-d04.js';
import {quoteGearGemSocket,quoteItemPurchase,quoteArtifactPurchase,earnedItemQuotes,xuShopQuotes} from '../src/engine.js';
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
// Isolated real-engine Overkill visual receipt: identical combat input to the
// owner-approved overkill test, scaled to demonstrate a seven-digit damage label.
// Not a production save or a reward/economy grant.
const overkillRt=createCombatRuntime({database:MOBILE_SOURCE_DATABASE,troopRows:TROOPS,allowSimulatedLife:true});
const overkillIds=Object.keys(overkillRt.troops);
const overkillHero=(heroId,instanceId)=>({heroId,instanceId,level:150,vitality:1000,maxVitality:1000,mana:0,maxMana:1000,equippedArtifactIds:[]});
const overkillResult=overkillRt.army({battleId:'qa-overkill-visual',seed:17,policy:{maxRounds:2,damageScale:10,nativeHp:true},sides:[
 {...overkillHero('na-tra','hero-02'),stacks:[{id:overkillIds[0],count:1000000}]},
 {...overkillHero('ba-trung','qa-enemy'),stacks:[{id:overkillIds[1],count:1}]}
]});
const overkillHit=overkillResult.events.find(e=>e.type==='hpDamage'&&e.targetSide===1&&e.rawDamage>e.amount);
if(!overkillHit||overkillHit.rawDamage<1000000)throw Error('QA expected real seven-digit uncapped DMG');
const overkillSave=createNewGame('Nghiệm thu Overkill',raw.lastTickAt);
overkillSave.settings.effects=true;
overkillSave.reports=[{id:1,type:'army',at:raw.lastTickAt,target:'Dã địa · nghiệm thu Overkill',targetKind:'Dã địa',victory:overkillResult.victory,rounds:overkillResult.rounds.map(r=>({...r,ownDamage:r.incoming[1],enemyDamage:r.incoming[0],ownHpDamage:r.hpIncoming?.[1],enemyHpDamage:r.hpIncoming?.[0],ownMorale:80})),events:overkillResult.events,troopsSent:{[overkillIds[0]]:1000000},dead:{},wounded:{},loot:{},combatBattleId:'qa-overkill-visual',evidence:'ISOLATED_REAL_ENGINE_QA'}];
overkillSave.nextReportId=2;
await writeFile('qa/perf-evidence/overkill-battle.json',JSON.stringify({save:overkillSave,hit:overkillHit}));
// Deliberately isolated presentation-only receipts covering all nine artist
// animations in the real game replay. Actual troop/hero snapshots from the
// combat engine. No settlement, reward, save grant, or fabricated gameplay claim.
const previewBase=overkillRt.army({battleId:'qa-vfx-stage',seed:17,policy:{maxRounds:1,damageScale:.002,nativeHp:true},sides:[
 {...overkillHero('na-tra','hero-02'),stacks:[{id:overkillIds[0],count:300}]},
 {...overkillHero('ba-trung','qa-enemy'),stacks:[{id:overkillIds[1],count:300}]}
]}).rounds[0];
const candidate=ITEMS.find(i=>i.type==='pháp bảo'&&i.mobileSourceId!=null&&overkillRt.index.artifacts[String(i.mobileSourceId)]?.status==='MAPPED'&&['strike','boost'].includes(artifactVfxProfile(i.mobileSourceId).family));
if(!candidate)throw Error('No mapped artifact for isolated VFX preview');
const cases=[
 ['ef_parts_hit01',{type:'hpDamage',side:0,targetSide:1,amount:240,casualties:0}],
 ['ef_parts_hit02',{...overkillHit,seq:1}],
 ['ef_lightning02',{type:'hpDamage',side:0,targetSide:1,amount:800,critical:true,casualties:0}],
 ['ef_fire03',{type:'wallHit',side:0,amount:300,hp:700,maxHp:1000}],
 ['ef_holy01',{type:'troopDelta',side:0,actual:5}],
 ...[['ef_wind02','metal'],['ef_wind03','wind'],['ef_fire02','fire'],['ef_ice02','water']].map(([name,element])=>[name,{type:'artifactCast',side:0,artifactId:String(candidate.mobileSourceId),name:candidate.name,manaCost:25,castSlot:1},element])
];
const gallery=structuredClone(overkillSave);
gallery.reports=[{id:1,type:'army',at:raw.lastTickAt,target:'QA mỹ thuật · trình diễn riêng',targetKind:'Dã địa',victory:true,rounds:cases.map(([name,event,element],i)=>{
 const round=structuredClone(previewBase);
 if(element){const h=HEROES.find(x=>x.element===element);if(!h)throw Error('No native '+element+' hero for VFX preview');round.sides[0].heroId=h.id;}
 return {...round,round:i+1,events:[{...event,seq:i+1}],wall:event.type==='wallHit'?{hp:700,maxHp:1000,armor:0}:null,ownDamage:0,enemyDamage:0,ownMorale:80};
}),dead:{},wounded:{},loot:{},troopsSent:{},evidence:'ISOLATED_PRESENTATION_ONLY_QA',combatBattleId:'qa-artist-vfx'}];
await writeFile('qa/perf-evidence/artist-vfx-gallery.json',JSON.stringify({save:gallery,names:cases.map(x=>x[0])}));




// Isolated review fixture. Every occupied page-II plot is constructed by
// the real engine and clock, not injected plot records. Never shipped as a save.
let district=createNewGame('Nội thành II · nghiệm thu',raw.lastTickAt);
district.levels.citadel=30;district.levels.storehouse=20;district.levels.government=2;district.levels.training=1;district.levels.workshop=5; // disclosed prepared G04 blueprint fixture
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

// P03-C: isolated FULL visual fixture. Inventory and advancement are seeded for QA;
// every equipped slot passes the real equip action, not a synthetic UI card.
let visual=createNewGame('QA Bảo vật đầy túi',raw.lastTickAt);
visual.levels.citadel=30;visual.levels.manor=20;visual.levels.storehouse=30;visual.levels.foundry=30;visual.levels.market=10;
Object.assign(visual.resources,{food:100000,iron:100000,stone:100000,timber:100000,gold:100000,jade:5000});
visual.settings.effects=true;visual.settings.reducedMotion=false;
visual.heroes[0].level=100;visual.heroes[0].highestLevel=100;
for(const id of ['hero-02','hero-04'])if(HEROES.some(h=>h.id===id)&&!visual.heroes.some(h=>h.id===id))visual.heroes.push({id,level:100,highestLevel:100,xp:0,skillLevel:1,affinity:0,assigned:false,equipment:{}});
visual.d08Runtime.xu=300;visual.gameplay.questVouchers=10000;
const grade=i=>({'Phàm':1,'Lục':2,'Lam':3,'Tím':4,'Cam':5,'Đỏ':6,'Kim':7,'Thần':8})[i?.mobileQuality]||Math.min(6,i?.tier||1);
const gearSlots=['helmet','armor','belt','boots','gloves','mount','weapon','relic','relic2'];
const eligible=(i,h)=>!d08Item(i.mobileSourceId)?.hold&&(i.mobileRequiredLevel||0)<=h.level&&(!i.mobileOccupation||i.mobileOccupation==='Mọi nghề'||i.mobileOccupation===HEROES.find(d=>d.id===h.id)?.mobileOccupation)&&!mountEligibilityReason(i,h);
const byGear=ITEMS.filter(i=>['vũ khí','giáp'].includes(i.type)&&i.mobileSourceId);
const byArtifact=ITEMS.filter(i=>i.type==='pháp bảo'&&i.mobileSourceId&&!i.mobileOwner);
const plans=[];
for(const h of visual.heroes){
 const list=[];
 for(const [j,slot] of gearSlots.entries()){
  const pool=byGear.filter(i=>equipmentSlot(i)===slot&&eligible(i,h)).sort((a,b)=>Number(!!d04Gear(b.mobileSourceId)?.local)-Number(!!d04Gear(a.mobileSourceId)?.local)||grade(b)-grade(a));
  const item=pool[0];if(!item)throw Error('FULL gear fixture missing '+h.id+' '+slot);
  list.push({slot,itemId:item.id,rank:[20,15,12,10,8,5,18,3,0][j]});
 }
 const artifacts=byArtifact.filter(i=>eligible(i,h)).sort((a,b)=>grade(b)-grade(a));
 if(artifacts.length<ARTIFACT_SLOTS.length)throw Error('FULL artifact fixture insufficient');
 for(const [j,slot] of ARTIFACT_SLOTS.entries())list.push({slot,itemId:artifacts[j].id,rank:0});
 for(const p of list){visual.items.push(p.itemId);plans.push({...p,heroId:h.id});}
}
visual=migrateSave(visual,visual.lastTickAt);
for(const p of plans)visual=doAction(visual,{type:'equip',heroId:p.heroId,itemId:p.itemId,slot:p.slot},visual.lastTickAt);
const gemPool=ITEMS.filter(i=>gemRow(i.mobileSourceId)&&!d08Item(i.mobileSourceId)?.hold);
const equipped=[];
for(const p of plans){
 const h=visual.heroes.find(h=>h.id===p.heroId),item=ITEMS.find(i=>i.id===p.itemId),local=d04Gear(item.mobileSourceId)?.local;
 if(h.equipment[p.slot]!==item.id)throw Error('FULL actual equip failed '+p.slot);
 if(local&&p.rank>0){
  h.gearEnhancements??={};const up=h.gearEnhancements[item.id]??={rank:0,stars:0,gems:[],pity:{}};
  up.rank=Math.min(p.rank,local.enhancementCap);up.stars=0;up.gems=[];
  while(up.stars<local.starCap){const need=gearNeed(d04Gear(item.mobileSourceId),up,'star');if(!need||need.maxed||up.rank<need.minEnhancement)break;up.stars++;}
  for(const g of gemPool){
   if(up.gems.length>=3)break;
   const added=!visual.items.includes(g.id);if(added)visual.items.push(g.id);
   const quote=quoteGearGemSocket(visual,h.id,item.id,g.id,false);
   if(quote?.available)up.gems.push(g.id);
   if(added)visual.items.splice(visual.items.indexOf(g.id),1);
  }
  h.combatDurability??={};h.combatDurability[item.id]=p.rank===3?67:100;
 }
 equipped.push({...p,progress:structuredClone(h.gearEnhancements?.[item.id]||null),grade:grade(item)});
}
visual=migrateSave(visual,visual.lastTickAt);
// Page one deliberately covers rank, stars, sockets, source grades and all slots.
// Fill the remaining 500-slot bag with actual distinct catalog definitions.
const first=equipped.filter(x=>x.heroId===visual.heroes[0].id&&gearSlots.includes(x.slot)),priority=[];
for(const row of first)priority.push(row.itemId);
for(let k=1;k<=8;k++){
 const item=ITEMS.find(i=>grade(i)===k&&i.mobileSourceId&&!d08Item(i.mobileSourceId)?.hold&&i.type!=='pháp bảo'&&!priority.includes(i.id));
 if(item)priority.push(item.id);
}
// Reserve real definitions for every existing bag group and visual family.
// Keep HOLD definitions distinct; if no active representative exists, display the actual held item only.
const available=ITEMS.filter(i=>i.mobileSourceId&&!d08Item(i.mobileSourceId)?.hold);
const matrixVisual=ITEMS.find(i=>String(i.mobileSourceId)==='95130');
if(!matrixVisual||itemVisualFamily(matrixVisual)!=='artifact')throw Error('Ảo Hóa 95130 must not be potion');
const byId=new Map(ITEMS.map(i=>[i.id,i])),familyRepresentatives={},bagRepresentatives={};
const choose=(predicate)=>available.find(predicate)||ITEMS.find(predicate);
for(const [key] of BAG_GROUPS.filter(([key])=>key!=='all')){
 const i=choose(i=>bagGroup(i)===key);if(!i)throw Error('Missing real bag group '+key);
 bagRepresentatives[key]=i.id;priority.push(i.id);
}
for(const key of Object.keys(ITEM_VISUAL_FAMILIES)){
 const i=key==='potion'?(available.find(i=>itemVisualFamily(i)==='potion')||ITEMS.find(i=>i.name==='Tụ Khí Đan'&&itemVisualFamily(i)==='potion')||choose(i=>itemVisualFamily(i)===key)):choose(i=>itemVisualFamily(i)===key);if(!i)throw Error('Missing real visual family '+key);
 familyRepresentatives[key]={id:i.id,name:i.name,hold:!!d08Item(i.mobileSourceId)?.hold};priority.push(i.id);
}
for(const i of gemPool.slice(0,6))priority.push(i.id);
visual.items=[...new Set([...priority,...visual.items])];
const unique=new Set(visual.items),families=Object.keys(ITEM_VISUAL_FAMILIES);
const pools=families.map(k=>available.filter(i=>itemVisualFamily(i)===k));
let depth=0;
while(unique.size<500&&pools.some(p=>depth<p.length)){
 for(const pool of pools){if(unique.size>=500)break;const i=pool[depth];if(i&&!unique.has(i.id)){visual.items.push(i.id);unique.add(i.id);}}
 depth++;
}
for(const i of ITEMS){if(unique.size>=500)break;if(!unique.has(i.id)&&!d08Item(i.mobileSourceId)?.hold){visual.items.push(i.id);unique.add(i.id);}}
if(inventorySlots(visual)!==500)throw Error('FULL fixture must fill 500 actual slots');
visual=migrateSave(visual,visual.lastTickAt);
for(const row of first){
 const copy=gearBagCopies(visual,row.itemId)[0];if(copy&&row.progress){copy.progress=structuredClone(row.progress);copy.durability=visual.heroes[0].combatDurability?.[row.itemId]??100;}
}
const high=first.filter(x=>x.progress?.rank>=10&&x.progress?.stars&&x.progress?.gems?.length).sort((a,b)=>b.progress.rank-a.progress.rank)[0];
if(!high)throw Error('FULL fixture missing high rank, stars and compatible gems');
const groupCounts=Object.fromEntries(BAG_GROUPS.filter(([k])=>k!=='all').map(([k])=>[k,visual.items.filter(id=>bagGroup(byId.get(id))===k).length]));
const familyCounts=Object.fromEntries(Object.keys(ITEM_VISUAL_FAMILIES).map(k=>[k,visual.items.filter(id=>itemVisualFamily(byId.get(id))===k).length]));
if(Object.values(groupCounts).some(n=>!n)||Object.values(familyCounts).some(n=>!n))throw Error('Missing group after migration');
const manifest={kind:'isolated seeded progression, actual equip consumers; not earned or shipped',groupCounts,familyCounts,familyRepresentatives,bagRepresentatives,slots:inventorySlots(visual),unique:new Set(visual.items).size,heroes:visual.heroes.length,equipped,high,grades:[...new Set(visual.items.map(id=>grade(ITEMS.find(i=>i.id===id))))].sort((a,b)=>a-b),version:visual.version};
await writeFile('qa/perf-evidence/equipment-full.json',JSON.stringify(visual));
await writeFile('qa/perf-evidence/equipment-full-receipt.json',JSON.stringify(manifest,null,2));
console.log('EQUIPMENT_FULL_FIXTURE '+JSON.stringify({slots:manifest.slots,unique:manifest.unique,heroes:manifest.heroes,equipped:equipped.length,high,grades:manifest.grades,save:manifest.version}));

// A separate prepared save leaves capacity for actual UI purchases; full 500-slot fixture stays unchanged.
// All five actions are first validated through exact engine quotes, then independently repeated by Chromium.
let purchase=structuredClone(visual);
purchase.items=purchase.items.slice(0,450);
purchase=migrateSave(purchase,purchase.lastTickAt);
purchase.levels.market=10;purchase.d08Runtime.xu=300;purchase.gameplay.questVouchers=10000;
const purchaseStart=structuredClone(purchase),transactions=[];
const plan=(kind,item,action,query,qty=1)=>{
 if(!item)throw Error('No legal '+kind+' purchase candidate');
 const before=purchase.items.filter(id=>id===item.id).length;
 const wallet={xu:purchase.d08Runtime.xu,vouchers:purchase.gameplay.questVouchers};
 purchase=doAction(purchase,action,purchase.lastTickAt);
 const after=purchase.items.filter(id=>id===item.id).length;
 if(after-before!==qty)throw Error('Unexpected '+kind+' delivery '+item.id+' '+before+' -> '+after);
 transactions.push({kind,itemId:item.id,name:item.name,action,query,qty,delta:after-before,xuSpent:wallet.xu-purchase.d08Runtime.xu,vouchersSpent:wallet.vouchers-purchase.gameplay.questVouchers});
};
const consumable=ITEMS.find(i=>i.type==='vật phẩm'&&!i.legacySourceId&&String(i.mobileSourceId)!=='4906'&&(!i.mobileSourceId||i.mobileAvailableAtMerchant&&i.useEffect)&&quoteItemPurchase(purchase,i.id,1)?.available);
plan('merchant',consumable,{type:'buyItem',itemId:consumable?.id,count:1},consumable?.id);
const equippedIds=new Set(purchase.heroes.flatMap(h=>Object.values(h.equipment||{})));
const forgeItem=ITEMS.find(i=>i.type!=='vật phẩm'&&!i.mobileSourceId&&!purchase.items.includes(i.id)&&!equippedIds.has(i.id)&&purchase.resources.iron>=24*i.tier&&purchase.resources.gold>=55*i.tier&&purchase.resources.stone>=9*i.tier&&(i.tier<4||purchase.resources.jade>=1));
plan('forge',forgeItem,{type:'forge',itemId:forgeItem?.id},forgeItem?.id);
const artifactOffer=ITEMS.find(i=>i.type==='pháp bảo'&&i.mobileSourceId&&!i.mobileOwner&&(i.mobileRequiredLevel||1)<=100&&quoteArtifactPurchase(purchase,i.id)?.available);
plan('artifact',artifactOffer,{type:'buyArtifact',itemId:artifactOffer?.id},artifactOffer?.id);
const earned=earnedItemQuotes(purchase,purchase.lastTickAt).find(q=>q.available);
plan('earned',earned?.item,{type:'buyEarnedItem',sourceId:earned?.row.id},earned?.row.id,earned?.row.offer.qty);
const xu=xuShopQuotes(purchase,purchase.lastTickAt).find(q=>q?.available);
plan('xu',xu?.item,{type:'buyXu',skuId:xu?.sku.skuId},xu?.sku.skuId,xu?.sku.quantity);
await writeFile('qa/perf-evidence/equipment-purchase.json',JSON.stringify(purchaseStart));
await writeFile('qa/perf-evidence/equipment-purchase-plan.json',JSON.stringify({kind:'prepared QA only, legal engine transactions and independent actual UI purchase',slots:inventorySlots(purchaseStart),transactions},null,2));
console.log('ITEM_VISUAL_FIXTURE '+JSON.stringify({groups:groupCounts,families:familyCounts,purchases:transactions}));


// FINAL UI acceptance: one isolated full-options Save, in addition to the real earned route.
// Seed advancement explicitly; equip every added hero using the actual engine.
// Copy the real G01 battle report only as an identified visual sample, not a new earned victory.
let fullOptions=structuredClone(visual);
fullOptions.profile.name='QA cuối game đầy đủ';
for(const b of BUILDINGS)fullOptions.levels[b.id]=b.maxLevel;
for(const t of TECHNOLOGIES)fullOptions.technologies[t.id]=t.maxLevel;
fullOptions.items=fullOptions.items.slice(0,440);
fullOptions=migrateSave(fullOptions,fullOptions.lastTickAt);
const plotFill={};
for(const zone of ['inner','outer']){
 let index=0;
 for(const id of cityPlotIds(zone)){
  if(cityPlotRecord(fullOptions,id))continue;
  const options=cityPlotChoices(fullOptions,id).filter(k=>CITY_REPEATABLE.includes(k));
  const type=options[index++%options.length],b=BUILDINGS.find(b=>b.id===type);
  if(!b)throw Error('Full-options missing legal plot choice '+id);
  fullOptions.cityPlots[id]={buildingId:type,level:b.maxLevel};
 }
 plotFill[zone]=cityPlotIds(zone).length;
}
const maxHero=h=>{Object.assign(h,{level:HERO_RULES.levelCap,highestLevel:HERO_RULES.levelCap,xp:0,affinity:100,skillLevel:10,ascensionCount:5,ascended:true,deified:true,rebirths:HERO_RULES.rebirthCap,divineLevel:HERO_RULES.divineCap,talentRank:5,specialtyXp:7500,shards:100,assigned:false});h.potential=Object.fromEntries(BASE_ATTRIBUTES.map(k=>[k,Math.floor((HERO_RULES.levelCap*5+HERO_RULES.rebirthCap*10)/BASE_ATTRIBUTES.length)]));delete h.combatVitality;delete h.combatMana;return h;};
fullOptions.heroes.forEach(maxHero);
const newPlans=[],targetHeroes=deploymentCapacity(fullOptions),candidates=[...raw.heroes.map(h=>HEROES.find(d=>d.id===h.id)).filter(Boolean),...HEROES.filter(d=>d.mobileSourceId)];
for(const def of candidates){
 if(fullOptions.heroes.length>=targetHeroes)break;
 if(fullOptions.heroes.some(h=>h.id===def.id))continue;
 const h=maxHero({id:def.id,equipment:{}}),selected=gearSlots.map(slot=>byGear.find(i=>equipmentSlot(i)===slot&&eligible(i,h)));
 const arts=byArtifact.filter(i=>eligible(i,h)).slice(0,ARTIFACT_SLOTS.length);
 if(selected.some(i=>!i)||arts.length!==ARTIFACT_SLOTS.length)continue;
 fullOptions.heroes.push(h);
 for(const [j,slot] of gearSlots.entries())newPlans.push({heroId:h.id,slot,itemId:selected[j].id});
 for(const [j,slot] of ARTIFACT_SLOTS.entries())newPlans.push({heroId:h.id,slot,itemId:arts[j].id});
}
if(fullOptions.heroes.length!==targetHeroes)throw Error('Full-options compatible heroes '+fullOptions.heroes.length+'/'+targetHeroes);
for(const p of newPlans)fullOptions.items.push(p.itemId);
fullOptions.population=Math.min(250000,capitalPopulationCapacity(fullOptions));
fullOptions.morale=100;
fullOptions.army=Object.fromEntries(TROOPS.filter(t=>t.mobileSourceId).map(t=>[t.id,500]));
fullOptions.wounded=Object.fromEntries(TROOPS.filter(t=>t.mobileSourceId).map(t=>[t.id,25]));
for(const k of Object.keys(fullOptions.resources))fullOptions.resources[k]=storageCapacity(fullOptions,k);
fullOptions.world.storyStage=24;fullOptions.world.towerFloor=9998;fullOptions.world.buzhouFloor=4;fullOptions.world.campaignComplete=true;
fullOptions=migrateSave(fullOptions,fullOptions.lastTickAt);
for(const p of newPlans)fullOptions=doAction(fullOptions,{type:'equip',...p},fullOptions.lastTickAt);
for(const h of [...fullOptions.heroes])if(!h.assigned)fullOptions=doAction(fullOptions,{type:'assignHero',heroId:h.id},fullOptions.lastTickAt);
const fullBagIds=new Set(fullOptions.items);
for(const id of [...visual.items,...available.map(i=>i.id)]){
 if(fullBagIds.size>=500)break;
 if(!fullBagIds.has(id)){fullBagIds.add(id);fullOptions.items.push(id);}
}
const actualReport=JSON.parse(await readFile('qa/g01-evidence/reward-visual-save.json','utf8')).reports[0];
if(!actualReport)throw Error('Expected real G01 report for endgame visual fixture');
fullOptions.reports=[structuredClone(actualReport)];fullOptions.nextReportId=(Number(actualReport.id)||1)+1;
// Maximum simultaneous orders and a stationed commander with real troops. No production save changes.
const stationed=fullOptions.heroes[0],dispatchTargets=g03Orders(raw).map(q=>q.nodeId);
if(dispatchTargets.length!==5)throw Error('Expected five proven targets from G03 fixture');
fullOptions=doAction(fullOptions,{type:'setSourceTroops',heroId:stationed.id,troopId:'troop-02',count:250},fullOptions.lastTickAt);
for(const [i,nodeId] of dispatchTargets.entries()){
 const commander=fullOptions.heroes[i+1];
 fullOptions=doAction(fullOptions,{type:'march',nodeId,commanderIds:[commander.id],troops:{'troop-03':80},combatMode:'manual'},fullOptions.lastTickAt);
}
if(g03Orders(fullOptions).length!==5||fullOptions.heroes.find(h=>h.id===stationed.id)?.sourceSquad?.['troop-02']!==250)throw Error('Full-options formation or march consumer mismatch');
fullOptions=migrateSave(fullOptions,fullOptions.lastTickAt);
const allPlotIds=[...cityPlotIds('inner'),...cityPlotIds('outer')];
const receiptFull={kind:'prepared maximum-capacity UI fixture; actual equip/assign consumers; imported G01 report; not earned or shipped',save:fullOptions.version,buildings:BUILDINGS.length,maxBuildings:BUILDINGS.filter(b=>fullOptions.levels[b.id]===b.maxLevel).length,plots:allPlotIds.length,occupiedPlots:allPlotIds.filter(id=>cityPlotRecord(fullOptions,id)?.level>0).length,maxPlots:allPlotIds.filter(id=>{const p=cityPlotRecord(fullOptions,id);return p&&p.level===BUILDINGS.find(b=>b.id===p.buildingId)?.maxLevel;}).length,technologies:TECHNOLOGIES.length,maxTechnologies:TECHNOLOGIES.filter(t=>fullOptions.technologies[t.id]===t.maxLevel).length,heroLevel:HERO_RULES.levelCap,heroes:fullOptions.heroes.map(h=>({id:h.id,level:h.level,assigned:h.assigned,equipped:[...gearSlots,...ARTIFACT_SLOTS].filter(slot=>!!h.equipment?.[slot]).length})),bag:inventorySlots(fullOptions),troopTypes:Object.keys(fullOptions.army).filter(id=>fullOptions.army[id]>0).length,reserve:Object.values(fullOptions.army).reduce((n,v)=>n+v,0),wounded:Object.values(fullOptions.wounded).reduce((n,v)=>n+v,0),activeArmies:g03Orders(fullOptions).length,stationedFormation:{heroId:stationed.id,troops:250},reportId:actualReport.id,reportOrigin:'G01 actual battle receipt'};
if(receiptFull.maxBuildings!==receiptFull.buildings||receiptFull.maxPlots!==receiptFull.plots||receiptFull.maxTechnologies!==receiptFull.technologies||receiptFull.bag!==500||receiptFull.heroes.length!==targetHeroes||receiptFull.heroes.some(h=>h.level!==HERO_RULES.levelCap||!h.assigned||h.equipped!==gearSlots.length+ARTIFACT_SLOTS.length))throw Error('Full-options fixture mismatch '+JSON.stringify(receiptFull));
await writeFile('qa/perf-evidence/full-options.json',JSON.stringify(fullOptions));
await writeFile('qa/perf-evidence/full-options-receipt.json',JSON.stringify(receiptFull,null,2));
console.log('FULL_OPTIONS_FIXTURE '+JSON.stringify(receiptFull));
