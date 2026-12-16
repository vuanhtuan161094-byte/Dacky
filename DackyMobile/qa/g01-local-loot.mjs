import {IMMORTAL_MOUNTAINS} from '../src/catalog.js';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import * as E from '../src/engine.js';
import {ITEMS,HEROES,TROOPS,BUILDINGS,MOBILE_SOURCE_DATABASE} from '../src/catalog.js';
import {d04Gear} from '../src/d04-runtime.js';
import {mountMarchBonus} from '../src/combat/gem-d04.js';
import {d08Item} from '../src/d08-content-runtime.js';
import {buildSourceIndex} from '../src/combat/source-rules.js';
import {equipmentSlot,mountEligibilityReason} from '../src/gameplay-p15.js';
import {getPveEncounter,rollPveLoot,resolvePveLootItem} from '../src/pve-campaign.js';
import {G01_POLICY as P} from '../src/g01-pve-reward-data.js';
import {g01BoundBagCount,g01BoundEquipment,g01UnboundBagCount,g01PendingRewards,g01RewardBudget} from '../src/g01-pve-reward.js';
const idHash=a=>createHash('sha256').update([...a].sort().join(',')).digest('hex');
const bySource=id=>ITEMS.find(i=>String(i.mobileSourceId)===String(id));
const idx=buildSourceIndex(MOBILE_SOURCE_DATABASE),all=[...P.gearIds,...P.artifactIds,...P.materialIds];
assert.equal(new Set(all).size,629);
for(const [key,rows,n] of [['gear',P.gearIds,534],['artifact',P.artifactIds,85],['material',P.materialIds,10]]){assert.equal(rows.length,n);assert.equal(idHash(rows),P.idHashes[key]);for(const id of rows)assert.ok(bySource(id)&&!d08Item(id)?.hold,id);}
for(const id of P.gearIds)assert.ok(d04Gear(id)&&equipmentSlot(bySource(id)),id);
for(const id of P.artifactIds){const i=bySource(id);assert.equal(idx.artifacts[id]?.status,'MAPPED',id);assert.ok(!i.mobileOwner&&i.type==='pháp bảo',id);}
for(const b of P.bands){assert.equal(b.quality.reduce((a,n)=>a+n,0),100);assert.equal(b.mat.reduce((a,x)=>a+x[1],0),100);}
for(const k of ['mountainFirst','mountainRepeat','bossFirst','bossRepeat'])assert.equal(P.category[k].reduce((a,n)=>a+n,0),100);
assert.equal(resolvePveLootItem('9003'),null);
const target=getPveEncounter('elfland:496:3'),troop=TROOPS.find(t=>String(t.mobileSourceId)==='1000'),route=[];
assert.equal(rollPveLoot(target,123),null);
const start=1796608365920;
function fixture(at=start,{full=false,army=30000}={}){
 let s=E.createNewGame('G01 QA mid-game fixture',at);s.heroes[0].level=40;s.heroes[0].highestLevel=40;s.army[troop.id]=army;s.levels.granary=30;s.resources.food=1000000; // Explicit midgame G03 ration fixture; no player runtime gift.
 s.world.pveWins={};for(let p=target.previousId;p;p=getPveEncounter(p).previousId)s.world.pveWins[p]=true;
 // D04: 499 distinct-copy slots + one consumable stack, not 500 units in one stack.
 if(full)s.items=Array(499).fill('item-01').concat('item-13');
 return E.migrateSave(s,at);
}
function action(s,type,data={},now=s.lastTickAt){return E.doAction(s,{type,...data,commandId:'g01-'+type+'-'+(route.length++)},now);}
function fight(s){const count=Math.min(s.army[troop.id],E.marchTroopCapacity(s,troop.id));assert.ok(count>0);s=action(s,'march',{nodeId:target.id,troopId:troop.id,count,combatMode:'squad-auto'});const ctx=s.queues.march.g01RewardContext;assert.equal(ctx.party[0].level,40);assert.equal(ctx.party[0].id,'hero-01');const battleId=s.queues.march.battleId,at=Math.ceil(s.queues.march.finishAt);s=E.advance(s,at).state;const report=s.reports.find(x=>x.combatBattleId===battleId);assert.ok(report);return {s,report,battleId};}
function home(s){if(s.queues.march?.phase==='RETURNING')s=E.advance(s,Math.ceil(s.queues.march.finishAt)).state;assert.ok(!s.queues.march);return s;}
// Targeted gate regression; test-only fixtures never enter the earned campaign.
for(const [id,owner,name,stage] of [["8807","hero-01","Khương Tử Nha","deified"],["8808","hero-16","Thân Công Báo","deified"],["8809","hero-14","Triệu Công Minh","ascended"],["8810","hero-06","Đặng Thiền Ngọc","level"],["8811","hero-162","Sùng Hắc Hổ","level"],["8812","hero-15","Văn Trọng","level"],["8813","hero-107","Hoàng Thiên Tường","level"],["8814","hero-244","Thái Vân Tiên Tử","level"],["8815","hero-145","Kim Tra","level"],["8816","hero-151","Mộc Tra","level"],["8817","hero-05","Lôi Chấn Tử","deified"],["8818","hero-04","Hoàng Phi Hổ","deified"],["8819","hero-49","Vân Tiêu Tiên Tử","deified"],["8820","hero-02","Na Tra","deified"],["8944","hero-43","Khổng Tuyên","deified"],["8946","hero-488","Lý Tịnh","deified"],["8947","hero-07","Long Cát Công Chúa","deified"]]){
 const mount=bySource(id);assert.ok(mount.mobileDescription.includes('chuyên thuộc tọa kỵ: '+name));
 assert.match(mountEligibilityReason(mount,{id:'hero-227'}),/chuyên thuộc/);
 assert.equal(mountEligibilityReason(mount,{id:owner,deified:true,ascended:true}),'');
 if(stage!=='level')assert.ok(mountEligibilityReason(mount,{id:owner}));
}
for(const id of ['8947','8944']){
 const test=fixture();test.items.push(bySource(id).id);
 assert.throws(()=>action(test,'equip',{heroId:'hero-01',itemId:bySource(id).id,slot:'mount'}),/chuyên thuộc/);
}
// CI75: the old 30000 stock is not a legal single-commander dispatch anymore.
const legal=fixture(),legalCap=E.marchTroopCapacity(legal,troop.id);
// HERO V2: source strategy 20, root 45, origin 1, Dao strategy rate 1.
assert.equal(legalCap,1000+300*40+30*(20+Math.round((40-1)*(45/30))));
assert.throws(()=>action(legal,'march',{nodeId:target.id,troopId:troop.id,count:legalCap+1,combatMode:'squad-auto'}),/thống suất/i);
// A previous spear replenishment must not silently invalidate an explicit shield-only squad.
const shield=TROOPS.find(t=>String(t.mobileSourceId)==='1001'),changeType=fixture();
changeType.army[shield.id]=1000;changeType.gameplay.r4.replenish[changeType.heroes[0].id]=true;changeType.gameplay.r4.lastSquads[changeType.heroes[0].id]={[troop.id]:1000};
const changed=action(changeType,'march',{nodeId:target.id,troopId:shield.id,count:1000,replenish:true,combatMode:'squad-auto'});
assert.deepEqual(changed.queues.march.squadAllocation,[[{id:shield.id,count:1000}]]);
// Restore route serial so prior deterministic loot/mount acceptance remains unchanged.
route.length=0;
// Use the original deterministic victory seeds below; no loot RNG change.
let {s,report,battleId}=fight(fixture());
assert.ok(report.victory,'Real V13 victory required');assert.equal(report.sourceLoot.granted,0);assert.equal(report.sourceLoot.evidence,'HOLD_LEGACY_SELECTOR');
const reward=report.localLoot;assert.equal(reward.status,'DELIVERED');assert.equal(reward.category,'gear');assert.equal(reward.items.length,1);
const item=reward.items[0],def=ITEMS.find(i=>i.id===item.itemId),slot=equipmentSlot(def);
assert.ok(P.gearIds.includes(item.sourceId)&&item.bound);assert.ok(s.items.includes(item.itemId));assert.equal(g01BoundBagCount(s,item.itemId),1);assert.equal(g01UnboundBagCount(s,item.itemId),0);assert.equal(E.quoteItemSale(s,item.itemId),null);
const receiptBefore=JSON.stringify(s.d08Runtime.g01Loot.receipts[battleId]);s=home(s);
const before=E.heroCombatDetails(s.heroes[0],s),beforeMount=mountMarchBonus(s.heroes[0],ITEMS,d04Gear),beforeEquip=structuredClone(s);s=action(s,'equip',{heroId:'hero-01',itemId:item.itemId,slot});
assert.equal(s.heroes[0].equipment[slot],item.itemId);assert.ok(g01BoundEquipment(s,'hero-01',slot,item.itemId));assert.equal(g01BoundBagCount(s,item.itemId),0);
const after=E.heroCombatDetails(s.heroes[0],s),afterMount=mountMarchBonus(s.heroes[0],ITEMS,d04Gear);
assert.equal(item.sourceId,'8995','Approved deterministic reward seed');
assert.equal(afterMount-beforeMount,.05,'Mount must affect the actual movement consumer');
const nextNode='elfland:496:4',travel=x=>{const n=action(x,'march',{nodeId:nextNode,troopId:troop.id,count:1000,combatMode:'squad-auto'});return n.queues.march.finishAt-n.queues.march.startAt;};
const travelBefore=travel(beforeEquip),travelAfter=travel(s);assert.ok(travelAfter<travelBefore,'Real route must shorten after equipping mount');
console.log('G01 MOUNT USE '+JSON.stringify({sourceId:item.sourceId,mountBonus:afterMount,travelBefore,travelAfter}));
s=E.migrateSave(JSON.parse(JSON.stringify(s)),s.lastTickAt);assert.equal(s.version,4);assert.ok(g01BoundEquipment(s,'hero-01',slot,item.itemId));assert.equal(JSON.stringify(s.d08Runtime.g01Loot.receipts[battleId]),receiptBefore);
assert.throws(()=>action(s,'claimG01Reward',{battleId}),'Delivered award cannot be claimed twice');
// Full bag branch: real battle, exact selection retained, claim blocked until
// space is made by an ordinary use. Different account has the same seed only
// to assert identical deterministic selected ID, not to inject a reward.
let full=fight(fixture(start,{full:true}));assert.ok(full.report.victory);assert.equal(full.report.localLoot.status,'PENDING');assert.deepEqual(full.report.localLoot.items,reward.items);
let f=home(full.s);assert.equal(g01PendingRewards(f).length,1);
assert.throws(()=>action(f,'claimG01Reward',{battleId:full.battleId}));
// Free the bag slot using an actual item consumer; never modify the pending selection.
f=action(f,'useItem',{itemId:'item-13',heroId:'hero-01'});assert.equal(f.items.length,499);
f=action(f,'claimG01Reward',{battleId:full.battleId});assert.equal(f.items.length,500);assert.equal(g01BoundBagCount(f,item.itemId),1);assert.equal(g01PendingRewards(f).length,0);
assert.throws(()=>action(f,'claimG01Reward',{battleId:full.battleId}));
const loss=fight(fixture(start+1,{army:1}));assert.equal(loss.report.victory,false);assert.equal(loss.report.localLoot,undefined);assert.equal(g01RewardBudget(loss.s).mountain,6);
const old=fixture(start+2);old.items.push(item.itemId);const migrated=E.migrateSave(old,old.lastTickAt);assert.equal(g01UnboundBagCount(migrated,item.itemId),1);assert.equal(g01BoundBagCount(migrated,item.itemId),0);
// Second genuine battle: deterministic approved seed yields sellable D04 belt.
let second=fight(fixture(start+9));assert.ok(second.report.victory);
const belt=second.report.localLoot.items[0];assert.equal(belt.sourceId,'7102');assert.equal(d08Item(belt.sourceId).sale.gold,1000);assert.equal(belt.bound,true);
let dup=home(second.s);assert.equal(E.quoteItemSale(dup,belt.itemId),null);
assert.throws(()=>action(dup,'sellItem',{itemId:belt.itemId}),'Bound gear cannot be sold');
// Inject one separately owned copy only as an explicit mixed-origin migration
// fixture; the first bound copy was obtained from a genuine victory.
dup.items.push(belt.itemId);dup=E.migrateSave(dup,dup.lastTickAt);
assert.equal(g01UnboundBagCount(dup,belt.itemId),1);assert.equal(g01BoundBagCount(dup,belt.itemId),1);
assert.equal(E.quoteItemSale(dup,belt.itemId).gold,1000);
const gold=dup.resources.gold;assert.ok(gold+1000<=E.storageCapacity(dup,'gold'));dup=action(dup,'sellItem',{itemId:belt.itemId});
assert.equal(dup.resources.gold,gold+1000);assert.equal(g01UnboundBagCount(dup,belt.itemId),0);assert.equal(g01BoundBagCount(dup,belt.itemId),1);assert.equal(E.quoteItemSale(dup,belt.itemId),null);
const beltBefore=E.heroCombatDetails(dup.heroes[0],dup);dup=action(dup,'equip',{heroId:'hero-01',itemId:belt.itemId,slot:'belt'});const beltAfter=E.heroCombatDetails(dup.heroes[0],dup);
assert.notDeepEqual(beltAfter,beltBefore,'Belt has a real combat consumer');assert.ok(g01BoundEquipment(dup,'hero-01','belt',belt.itemId));
// Replacing a bound equipped item must return its binding to the bag.
const replacement=bySource('7106');dup.items.push(replacement.id);dup=E.migrateSave(dup,dup.lastTickAt);dup=action(dup,'equip',{heroId:'hero-01',itemId:replacement.id,slot:'belt'});
assert.equal(g01BoundBagCount(dup,belt.itemId),1);assert.equal(E.quoteItemSale(dup,belt.itemId),null);
dup=E.migrateSave(JSON.parse(JSON.stringify(dup)),dup.lastTickAt);assert.equal(g01BoundBagCount(dup,belt.itemId),1);
// A genuine victory when the account's daily budget is already spent.
let capped=fixture(start+11);capped.d08Runtime.g01Loot={version:P.version,first:{},receipts:{},daily:{day:Math.floor(start/86400000),mountain:6,boss:0,nodes:{}},boundBag:{},boundEquipped:{}};
// The fixture's arrival can cross midnight; seed the cap for the actual
// settlement UTC day after legally issuing the march, not its dispatch day.
capped=action(capped,'march',{nodeId:target.id,troopId:troop.id,count:Math.min(capped.army[troop.id],E.marchTroopCapacity(capped,troop.id)),combatMode:'squad-auto'});
const capId=capped.queues.march.battleId,capAt=Math.ceil(capped.queues.march.finishAt);
capped.d08Runtime.g01Loot.daily.day=Math.floor(capAt/86400000);capped=E.advance(capped,capAt).state;const capReport=capped.reports.find(x=>x.combatBattleId===capId);
assert.equal(capReport.victory,true);assert.equal(capReport.localLoot.reason,'DAILY_LIMIT');assert.equal(capped.d08Runtime.g01Loot.first[target.id],undefined);assert.equal(Object.keys(capped.d08Runtime.g01Loot.receipts).length,0);
// One isolated storage regression, using a real tower battle (not campaign save).
let tower=E.createNewGame('Tower capacity regression',start);
tower.levels.citadel=5;tower.levels.granary=10;tower.levels.storehouse=5;
tower.heroes[0].level=100;tower.heroes[0].highestLevel=100;tower.heroes[0].assigned=true;
const towerGoldCap=E.storageCapacity(tower,'gold'),towerFoodCap=E.storageCapacity(tower,'food');
tower.resources.gold=towerGoldCap-20;tower.resources.food=towerFoodCap-10;
tower=E.migrateSave(tower,start);
tower=E.doAction(tower,{type:'allocatePotential',heroId:tower.heroes[0].id,draft:{physical:300,vitality:200},commandId:'tower-allocate-fixture'},start);
tower=E.doAction(tower,{type:'duel',mode:'tower',commandId:'tower-regression'},start);
assert.equal(tower.reports[0].victory,true);assert.deepEqual(tower.reports[0].loot,{gold:20,food:10});
assert.deepEqual(E.towerPendingTotals(tower),{gold:48,food:32});
tower=E.migrateSave(JSON.parse(JSON.stringify(tower)),start);
assert.deepEqual(E.towerPendingTotals(tower),{gold:48,food:32});
assert.throws(()=>E.doAction(tower,{type:'claimTowerReward',commandId:'tower-full'},start));
const frozenTowerReport=JSON.stringify(tower.reports[0]);
// Free R2 cultivation no longer spends resources. Use a real eligible construction instead.
const spend=BUILDINGS.find(b=>{const q=E.quoteBuilding(tower,b.id);return q&&!q.locked&&!q.maxed&&(q.cost.gold||0)>=48&&(q.cost.food||0)>=32&&Object.entries(q.cost).every(([k,v])=>(tower.resources[k]||0)>=v);});
assert.ok(spend,'An unlocked real construction must free both storage resources');
tower=E.doAction(tower,{type:'upgrade',buildingId:spend.id,commandId:'tower-spend'},start);
const beforeTowerClaim={...tower.resources},towerClaim={type:'claimTowerReward',commandId:'tower-claim'};
tower=E.doAction(tower,towerClaim,start);
assert.equal(tower.resources.gold-beforeTowerClaim.gold,48);assert.equal(tower.resources.food-beforeTowerClaim.food,32);
assert.deepEqual(E.towerPendingTotals(tower),{gold:0,food:0});
assert.deepEqual(E.doAction(tower,towerClaim,start).resources,tower.resources);
assert.throws(()=>E.doAction(tower,{type:'claimTowerReward',commandId:'tower-duplicate'},start));
assert.equal(JSON.stringify(tower.reports[0]),frozenTowerReport);assert.equal(tower.version,4);
console.log('TOWER STORAGE PASS: actual victory, 48 gold and 32 food held and claimed once');
// TPE01: same account, same day, real second battle after return.
let replay=home(E.migrateSave(JSON.parse(JSON.stringify(second.s)),second.s.lastTickAt));
const replayBefore={day:replay.world.pveLastClearDay[target.id],budget:g01RewardBudget(replay).mountain,receipts:Object.keys(replay.d08Runtime.g01Loot.receipts).length,first:replay.d08Runtime.g01Loot.first[target.id],escrow:(replay.d08Runtime.lootEscrow||[]).length,hl:replay.heroes[0].militaryEnergy,battles:replay.stats.battles};
assert.equal(replayBefore.budget,5);
const replayCount=Math.min(replay.army[troop.id],E.marchTroopCapacity(replay,troop.id));assert.ok(replayCount>0);
const repeatAction={nodeId:target.id,troopId:troop.id,count:replayCount,combatMode:'squad-auto'};
assert.throws(()=>E.doAction(replay,{type:'march',...repeatAction},replay.lastTickAt),/Khóa Thời Gian/);
const resetKey=ITEMS.find(i=>String(i.mobileSourceId)==='4408');assert.ok(resetKey);replay.items.push(resetKey.id);
const resetMountain=IMMORTAL_MOUNTAINS.find(m=>Number(m.legacySourceId)===Number(target.id.split(':')[1]));assert.ok(resetMountain);
const keyCount=replay.items.filter(id=>id===resetKey.id).length;replay=action(replay,'useItem',{itemId:resetKey.id,mountainId:resetMountain.id});assert.equal(replay.items.filter(id=>id===resetKey.id).length,keyCount-1);
replay=action(replay,'march',repeatAction);
assert.equal(replay.heroes[0].militaryEnergy,replayBefore.hl);
const replayId=replay.queues.march.battleId,replayAt=Math.ceil(replay.queues.march.finishAt);
assert.equal(Math.floor(replayAt/86400000),replayBefore.day,'fixture must remain in the same UTC day');
replay=E.advance(replay,replayAt).state;
const replayReport=replay.reports.find(r=>r.combatBattleId===replayId);
assert.equal(replayReport.victory,true,'second real win required');
assert.equal(replayReport.localLoot.reason,'NODE_DAILY_LIMIT');
assert.notEqual(replayReport.sourceLoot?.skippedReason,'SOURCE_NODE_DAILY_LIMIT');
assert.equal(replay.stats.battles,replayBefore.battles+1);
assert.equal(g01RewardBudget(replay).mountain,replayBefore.budget);
assert.equal(Object.keys(replay.d08Runtime.g01Loot.receipts).length,replayBefore.receipts);
assert.equal(replay.d08Runtime.g01Loot.first[target.id],replayBefore.first);
assert.ok((replay.d08Runtime.lootEscrow||[]).length>=replayBefore.escrow);
assert.equal(replay.world.pveWins[target.id],true);
assert.equal(replay.version,4);
const mountainReplayEvidence={status:'REAL_RESET_SAME_DAY_WIN',nodeId:target.id,battleId:replayId,day:replayBefore.day,g01BudgetBefore:replayBefore.budget,g01BudgetAfter:g01RewardBudget(replay).mountain,g01:replayReport.localLoot.reason,source:replayReport.sourceLoot?.skippedReason||'RESET_SOURCE_EVALUATED',hl:replay.heroes[0].militaryEnergy};

const result={status:'PASS',mountainReplay:mountainReplayEvidence,towerStorage:'REAL_WIN_RESOURCE_SPECIFIC_CAPACITY_SAVE4_SINGLE_CLAIM',head:process.env.GITHUB_SHA||'local',d02LegalCap:legalCap,replenishTypeSwitch:'PASS',pool:629,target:target.id,fixture:'Prepared level40/30000 reserve stock, D02 legal dispatch 15430, prior unlocks and G03 food stock, real combat/commands; mixed-origin and cap setup explicitly fixtures',victory:report.victory,rounds:report.rounds.length,battleId,reward,equipped:{itemId:item.itemId,slot,mountBonus:afterMount,travelBefore,travelAfter,bound:true},belt:{sourceId:belt.sourceId,name:belt.name,battleId:second.battleId,bound:true,consumerChanged:true,unboundSaleGold:1000,bindingReturnedOnReplace:true},fullBag:'PENDING_EXACT_THEN_REAL_USE_AND_CLAIM',loss:'NO_REWARD',dailyCap:'REAL_WIN_NO_LOOT_FIRST_UNCONSUMED',save:4,oldCopy:'UNBOUND',budget:g01RewardBudget(s),legacy:report.sourceLoot};
await mkdir('qa/g01-evidence',{recursive:true});await writeFile('qa/g01-evidence/loot-playthrough.json',JSON.stringify(result,null,2));console.log('G01 REAL LOOT '+JSON.stringify(result));

// Actual deterministic G01 victory receipt for the independent loot visual review.
await writeFile('qa/g01-evidence/reward-visual-save.json',JSON.stringify(home(structuredClone(second.s))));
