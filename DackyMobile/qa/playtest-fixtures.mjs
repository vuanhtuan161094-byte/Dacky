import {createNewGame,migrateSave,storageCapacity,quoteGearGemSocket,quoteArtifactEvolution} from '../src/engine.js';
import {HEROES,ITEMS,TROOPS,WORLD_NODES} from '../src/catalog.js';
import {itemUseRule} from '../src/gameplay-p15.js';
import {ascensionItem,matrixCatalog} from '../src/live-source-p1.js';
import {ARTIFACT_SLOTS} from '../src/source-v4.js';
import {writeFile,mkdir} from 'node:fs/promises';
import {D07_CHAPTERS,d07ChapterOpen,recordD07} from '../src/d07-runtime.js';
const now=Date.UTC(2026,10,28,9);
let s=createNewGame('QA advanced',now);
for(const k of Object.keys(s.levels))s.levels[k]=10;
s.levels.citadel=20;s.levels.storehouse=30;s.cityPlots=Object.fromEntries(Array.from({length:8},(_,i)=>['i'+(i+1),{buildingId:'storehouse',level:30}]));s.levels.manor=10;s.levels.foundry=10;
for(const k of Object.keys(s.technologies))s.technologies[k]=5;
s.gameplay.official=16;s.fame=28900;s.population=10000;s.world.storyStage=24;s.world.guildLevel=1;
const h=s.heroes[0], others=HEROES.filter(x=>x.id!==h.id&&x.mobileSourceId).slice(0,3);
h.level=80;h.assigned=false;h.combatSkillPoints=100000;
s.heroes.push(...others.map((x,i)=>({id:x.id,level:i?30:80,xp:0,assigned:i===0,equipment:{},skillLevel:1,affinity:10,combatSkillPoints:50000})));
const city=WORLD_NODES.find(x=>x.kind==='Danh thành'&&x.id!=='node-001');s.world.captures=[city.id];s.cities.push({id:city.id,nodeId:city.id,name:city.name,level:3,population:500,isCapital:false,resources:{food:100000,timber:100000,stone:100000,iron:100000,gold:100000,jade:0}});
s.army={[TROOPS.find(t=>t.id==='troop-14')?.id??Object.keys(s.army)[0]]:100000};s.wounded={[Object.keys(s.army)[0]]:50};
s.stats={...s.stats,upgrades:30,heroesRecruited:5,victories:25,battles:30,duels:20,citiesCaptured:7,troopsTrained:1500,tradeCount:5};
s.items.push(ascensionItem(ITEMS).id,...matrixCatalog(ITEMS).slice(0,2).map(i=>i.id),...['4001','4221','6440','7671','95601','4912'].map(id=>ITEMS.find(i=>String(i.mobileSourceId)===id)?.id).filter(Boolean));
s=migrateSave(s,now);for(const k of Object.keys(s.resources))s.resources[k]=k==='jade'?5000:Math.floor(storageCapacity(s)*.9);
s.gameplay.r4.onlineSeconds=299;s.gameplay.r4.weeklyBase={};s.gameplay.r4.monthlyBase={};s.gameplay.r4.guildBase=0;
s.gameplay.liveProduct.tokens=10;s.gameplay.liveProduct.totalSpins=20;s.gameplay.liveProduct.travelDue=now+600000;
const dest='qa/playtest';await mkdir(dest,{recursive:true});
await writeFile(dest+'/advanced.json',JSON.stringify(s));
console.log('QA fixture only: '+JSON.stringify({now,hero:h.id,city:city.id,army:s.army,resources:s.resources,items:s.items}));

const p2=structuredClone(s),ph=p2.heroes[0];
const gear=ITEMS.find(i=>String(i.mobileSourceId)==='7232'),stone=ITEMS.find(i=>String(i.mobileSourceId)==='4713');
if(!gear||!stone)throw Error('Missing D04 exact fixture IDs');
ph.level=59;ph.ascended=true;ph.assigned=false;ph.equipment={...ph.equipment,helmet:gear.id};ph.combatDurability={[gear.id]:60};
ph.gearEnhancements={[gear.id]:{rank:4,stars:0,gems:[]}};p2.items.push(stone.id,ITEMS.find(i=>String(i.mobileSourceId)==='4906').id);
const candidate=ITEMS.find(i=>{if(i.type!=='vật phẩm')return false;p2.items.push(i.id);const ok=quoteGearGemSocket(p2,ph.id,gear.id,i.id)?.available;p2.items.pop();return ok;});
if(!candidate)throw Error('No compatible gem fixture');
p2.items.push(candidate.id,candidate.id);
const exchange=ITEMS.find(i=>itemUseRule(i)?.exchangeTroopSourceId);
const voucher=ITEMS.find(i=>itemUseRule(i)?.kind==='flagVoucher');
const cosmetic=ITEMS.find(i=>itemUseRule(i)?.kind==='cosmeticUnlock');
for(const i of [exchange,voucher,cosmetic])if(i)p2.items.push(i.id);
p2.gameplay.questVouchers=3000;p2.morale=65;
p2.gameplay.liveProduct.travelDue=0;p2.gameplay.liveProduct.starterDay=2;p2.gameplay.liveProduct.starterLast=-1;
p2.gameplay.liveProduct.warBase=0;p2.gameplay.liveProduct.registered=true;
await writeFile(dest+'/advanced-p2.json',JSON.stringify(p2));
await writeFile(dest+'/p2-meta.json',JSON.stringify({gear:gear.id,gem:candidate.id,exchange:exchange?.id,flag:voucher?.id,cosmetic:cosmetic?.id,city:city.id,boss:WORLD_NODES.find(n=>n.isBoss)?.id,uncaptured:WORLD_NODES.find(n=>n.kind==='Danh thành'&&n.id!==city.id)?.id}));
// Dedicated disposable visual fixture: only equip a catalog artifact with a real evolution definition.
// Never synthesize cast receipts, branch unlocks, battle outcomes, or player-save changes.
const visual=structuredClone(p2);const vh=visual.heroes[0],slot=ARTIFACT_SLOTS.find(k=>!vh.equipment[k]);
let artifact=null;
if(slot){for(const item of ITEMS.filter(i=>i.type==='pháp bảo'&&i.mobileSourceId)){
  vh.equipment[slot]=item.id;
  if(['insight','guard'].some(branch=>quoteArtifactEvolution(visual,vh,item,branch)?.name)){artifact=item;break;}
  delete vh.equipment[slot];
}}
// One equipped copy on the actual assigned commander. No duplicate equipment identity.
if(artifact&&slot){vh.equipment[slot]=artifact.id;for(const hero of visual.heroes)hero.assigned=hero===vh;}
await writeFile(dest+'/visual-product.json',JSON.stringify(visual));
await writeFile(dest+'/visual-meta.json',JSON.stringify({artifact:artifact?.id||null,hero:vh.id,gear:gear.id,gem:candidate.id,city:city.id,uncaptured:WORLD_NODES.filter(n=>n.kind==='Danh thành'&&n.mobileCityId&&!visual.world.captures.includes(n.id)&&Number.isInteger(Number(n.mobileWallLevel??n.wallLevel))&&Number(n.mobileWallLevel??n.wallLevel)>0).sort((a,b)=>a.chapter-b.chapter||a.level-b.level)[0]?.id}));

// QA-only historical preconditions for the independent final-boss browser action.
// No production save, reward, victory report or boss completion is generated here.
const boss=structuredClone(p2);boss.heroes[0].highestLevel=100;
for(const ch of D07_CHAPTERS.slice(0,7))for(const t of ch.tasks.filter(t=>t.required))for(const o of t.objectives){
 if(o.kind==='building')boss.levels[o.id]=Math.max(boss.levels[o.id]||0,o.need);
 if(o.kind==='technology')boss.technologies[o.id]=Math.max(boss.technologies[o.id]||0,o.need);
 if(o.kind==='event')recordD07(boss,o.event,{count:o.count||1,level:o.minTargetLevel||1,...(o.unitId?{unitId:o.unitId}:{}),...(o.minSquads?{squads:o.minSquads}:{}),...(o.floor?{floor:o.floor}:{}),...(o.bossId?{bossId:o.bossId}:{})});
}
if(!d07ChapterOpen(boss,7))throw Error('QA final-boss prerequisites incomplete');
await writeFile(dest+'/boss-ready.json',JSON.stringify(boss));
