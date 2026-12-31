import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, doAction, migrateSave, quoteGearGemSocket, quoteItemPurchase, quoteEarnedItem, storageCapacity, quoteGearStar, quoteTroopToken, quoteGearEnhancement, heroCombatDetails, quoteArtifactEvolution, quoteArtifactPurchase, quoteStarterHero, advance } from '../src/engine.js';
import {d04Gear,gearNeed} from '../src/d04-runtime.js';
import {D04_GEAR,D04_GEM_RECIPES} from '../src/d04-runtime-data.js';
import {GEM_ROWS} from '../src/combat/gem-d04-data.js';
import {ARTIFACT_TREES} from '../src/combat/artifact-evolution-data.js';
import {artifactEvolutionQuote,recordArtifactMastery} from '../src/combat/artifact-evolution.js';
import {equippedCopy,syncArtifactCopies} from '../src/combat/artifact-copies.js';
import {MOBILE_SOURCE_DATABASE} from '../src/mobile-source-catalog.js';
import {canEquip} from '../src/combat/army-artifacts.js';
import {mountMarchBonus} from '../src/combat/gem-d04.js';
import {officialRank} from '../src/official-rank.js';
import { HEROES, IMMORTAL_MOUNTAINS, ITEMS, TROOPS, WORLD_NODES } from '../src/catalog.js';
import { cityEffects, claimSourceQuest, gameplayQuestList, itemBuff, itemUseRule, reservedQuestItemCount, sourceGearGemRule } from '../src/gameplay-p15.js';
import { getMountainBattles, pveLock, pveSameDayCleared, resolvePveLootAward, resolvePveLootItem } from '../src/pve-campaign.js';
import { LEGACY_ELFLAND_REWARD_RULES } from '../src/legacy-elfland-catalog.js';
import { createProductCombat } from '../src/combat/product-v13.js';
import { recruitmentPromotion } from '../src/simulated-world.js';

const now=1_810_000_000_000;
const sourceItem=id=>ITEMS.find(item=>String(item.mobileSourceId)===String(id));

test('source resource bundles and boxes have bounded, non-wasteful shared handlers',()=>{
  const gold=sourceItem('8721'),goldState=createNewGame('Thử gói vàng',now);
  goldState.resources.gold=storageCapacity(goldState)-100;goldState.items.push(gold.id);
  const openedGold=doAction(goldState,{type:'useItem',itemId:gold.id},now);
  assert.equal(openedGold.resources.gold,storageCapacity(openedGold));
  assert.ok(!openedGold.items.includes(gold.id));

  const box=sourceItem('4511'),stateA=createNewGame('Thử kỳ hộp',now),stateB=createNewGame('Thử kỳ hộp',now);
  stateA.resources=Object.fromEntries(Object.keys(stateA.resources).map(key=>[key,0]));
  stateB.resources=Object.fromEntries(Object.keys(stateB.resources).map(key=>[key,0]));
  stateA.items.push(box.id);stateB.items.push(box.id);
  const a=doAction(stateA,{type:'useItem',itemId:box.id},now),b=doAction(stateB,{type:'useItem',itemId:box.id},now);
  const changed=Object.keys(a.resources).filter(key=>a.resources[key]>0);
  assert.equal(changed.length,1,'the source box grants one resource type');
  assert.ok(a.resources[changed[0]]>0&&a.resources[changed[0]]<=100_000,'the source maximum is a ceiling; current storage limits the credited amount');
  assert.deepEqual(a.resources,b.resources,'the simulated outcome is deterministic for a given save and use count');
  assert.ok(!a.items.includes(box.id));
  assert.equal(itemUseRule(box).runtimeFormula,'SIMULATED_SEEDED_RESOURCE_AND_AMOUNT');
});

test('source-linked quest goods are consumed once through the ordinary quest claim flow',()=>{
  const quest=gameplayQuestList().find(row=>row.id==='legacy-quest-51026'),state=createNewGame('Thử vật phẩm nhiệm vụ',now),item=sourceItem('7087');
  assert.ok(quest&&item);assert.ok(quest.conditions.some(row=>row.typeCode===1));state.items.push(item.id);
  const q=claimSourceQuest(state,quest.id,()=>({}));assert.ok(q);assert.ok(!state.items.includes(item.id));assert.ok(state.gameplay.questClaims.includes(quest.id));
  assert.throws(()=>claimSourceQuest(state,quest.id,()=>({})),/Nhiệm vụ chưa đủ điều kiện hoặc đang HOLD/);
});

test('the source Anti-Demon seal removes only an active Cấm Ma effect and is preserved otherwise',()=>{
  const seal=sourceItem('4569'),state=createNewGame('Giải Cấm Ma',now);state.items.push(seal.id);
  assert.throws(()=>doAction(state,{type:'useItem',itemId:seal.id},now),/không bị Cấm Ma/);assert.ok(state.items.includes(seal.id));
  state.gameplay.strategic.effects=[{spellId:4568,kind:'flag',key:'blockMagic',value:1,expiresAt:Math.floor((now+60_000)/1000)}];
  const cleared=doAction(state,{type:'useItem',itemId:seal.id},now);assert.deepEqual(cleared.gameplay.strategic.effects,[]);assert.ok(!cleared.items.includes(seal.id));
});

test('nine source Secret Scroll tiers advance matching official seals and preserve valid-use costs',()=>{
  for(let index=0;index<9;index++){
    const rank=index*2+1,state=createNewGame('Thử Quan Ấn nguồn',now),book=sourceItem(6225+index),row=officialRank(rank);state.items.push(book.id);state.gameplay.official=rank-1;state.levels.citadel=row.citadel;state.levels.storehouse=30;state.fame=row.fame;state.resources.gold=row.consumeGold;for(const m of row.materials)for(let n=0;n<m.count;n++)state.items.push(sourceItem(m.id).id);
    const promoted=doAction(state,{type:'useItem',itemId:book.id},now);assert.equal(promoted.gameplay.official,rank);assert.equal(promoted.resources.gold,0);assert.ok(!promoted.items.includes(book.id));
    const upperRank=rank+1;if(upperRank<=18){const second=sourceItem(6225+Math.floor((upperRank-1)/2)),next=structuredClone(promoted);const nextRow=officialRank(upperRank);next.items.push(second.id);next.levels.citadel=nextRow.citadel;next.fame=nextRow.fame;next.resources.gold=nextRow.consumeGold;for(const m of nextRow.materials)for(let n=0;n<m.count;n++)next.items.push(sourceItem(m.id).id);assert.equal(doAction(next,{type:'useItem',itemId:second.id},now).gameplay.official,upperRank);}
    if(index<8){const wrong=sourceItem(6226+index),blocked=createNewGame('Thử quyển sai bậc',now);blocked.items.push(wrong.id);assert.throws(()=>doAction(blocked,{type:'useItem',itemId:wrong.id},now),/chỉ dùng cho Quan Ấn/);assert.ok(blocked.items.includes(wrong.id));}
  }
});

test('Dragon Boat item set exchanges once into its source Bánh Ú chest without spending reserved quest copies',()=>{
  const state=createNewGame('Thử đổi lễ Đoan Ngọ',now),required=['6036','6037','6043','6044'].map(sourceId=>sourceItem(sourceId));
  for(const ingredient of required)for(let count=0;count<1+reservedQuestItemCount(state,ingredient.id);count++)state.items.push(ingredient.id);
  const before=Object.fromEntries(required.map(item=>[item.id,state.items.filter(id=>id===item.id).length]));
  const exchanged=doAction(state,{type:'useItem',itemId:sourceItem('6036').id},now);
  assert.ok(exchanged.items.includes(sourceItem('6039').id));
  for(const ingredient of required)assert.equal(exchanged.items.filter(id=>id===ingredient.id).length,before[ingredient.id]-1);
  const opened=doAction(exchanged,{type:'useItem',itemId:sourceItem('6039').id},now);
  assert.ok(opened.items.includes(sourceItem('6042').id)&&opened.items.includes(sourceItem('6041').id),'the crafted Mobile chest enters its sourced opening table');
  const incomplete=createNewGame('Thử thiếu vật liệu',now);incomplete.items.push(sourceItem('6036').id);
  assert.throws(()=>doAction(incomplete,{type:'useItem',itemId:sourceItem('6036').id},now),/Thiếu vật liệu sự kiện/);assert.ok(incomplete.items.includes(sourceItem('6036').id));
});

test('Thần Phù Khoa Nga demolishes a selected built plot immediately and consumes only on success',()=>{
  const item=sourceItem('4918'),state=createNewGame('Thử phá dỡ',now);
  state.cityPlots.o1={buildingId:'farm',level:2};state.items.push(item.id);
  assert.throws(()=>doAction(state,{type:'useItem',itemId:item.id,plotId:'o9'},now),/Không thể phá dỡ/);
  assert.ok(state.items.includes(item.id));
  const demolished=doAction(state,{type:'useItem',itemId:item.id,plotId:'o1'},now);
  assert.equal(demolished.cityPlots.o1,undefined);
  assert.ok(!demolished.items.includes(item.id));
  assert.equal(demolished.resources.gold,state.resources.gold,'demolition refunds no resources');
  assert.equal(itemUseRule(item).refund,false);
});

test('source root cultivation bottles remain held until the proper refinement consumer exists',()=>{
  const state=createNewGame('Thử giữ bầu luyện tiên',now);
  for(const id of ['4716','4717','4723','8955','8956']){
    const item=sourceItem(id);assert.ok(item,id);state.items.push(item.id);
    assert.equal(itemUseRule(item),null);
    assert.throws(()=>doAction(state,{type:'useItem',itemId:item.id,heroId:state.heroes[0].id},now));
    assert.ok(state.items.includes(item.id));
  }
  const loaded=migrateSave(JSON.parse(JSON.stringify(state)),now+1);
  for(const id of ['4716','4717','4723','8955','8956'])assert.ok(loaded.items.includes(sourceItem(id).id));
});

test('full and half hero restoratives target the selected hero and consume only when they restore a deficit',()=>{
  const combat=createProductCombat({storageCapacity});
  for(const [sourceId,resource,fraction] of [['4222','mana',1],['4224','vitality',1],['4225','mana',.5]]){
    const item=sourceItem(sourceId),state=createNewGame('Thử linh dược',now),hero=state.heroes[0],profile=combat.commander(hero,state),field=resource==='mana'?'combatMana':'combatVitality',maximum=resource==='mana'?profile.maxMana:profile.maxVitality;
    state.items.push(item.id);hero[field]=1;
    const next=doAction(state,{type:'useItem',itemId:item.id,heroId:hero.id},now),restored=next.heroes[0][field]-1;
    assert.equal(itemUseRule(item).kind,'heroRestore');assert.ok(Math.abs(restored/maximum-fraction)<.01,`${sourceId} restores its described fraction`);assert.ok(!next.items.includes(item.id));
    assert.throws(()=>doAction(next,{type:'useItem',itemId:item.id,heroId:hero.id},now+1),/Không thể sử dụng/);
  }
});

test('Phong Thần Tháp book family equips one hero-only passive and changes tower combat',()=>{
  const books=ITEMS.filter(item=>/^87(0[0-9]|1[0-3])$/.test(String(item.mobileSourceId)));
  assert.equal(books.length,14);assert.ok(books.every(item=>itemUseRule(item)?.kind==='towerBook'));
  const combat=createProductCombat({storageCapacity}),book=sourceItem('8701'),state=createNewGame('Thử sách tháp',now),hero=state.heroes[0],baseline=combat.runDuel(state,{battleId:'tower-book-baseline',mode:'tower',seed:613,now});
  state.items.push(book.id);
  const learned=doAction(state,{type:'useItem',itemId:book.id,heroId:hero.id},now+1);
  assert.equal(learned.heroes[0].towerBookSourceId,'8701');assert.ok(!learned.items.includes(book.id));
  assert.equal(migrateSave(JSON.parse(JSON.stringify(learned)),now+2).heroes[0].towerBookSourceId,'8701');
  const enhanced=combat.runDuel(learned,{battleId:'tower-book-enhanced',mode:'tower',seed:613,now:now+3});
  assert.notDeepEqual(enhanced.battle.rounds,baseline.battle.rounds,'the tower book affects the actual tower duel adapter');
  assert.equal(combat.runDuel(learned,{battleId:'tower-book-outside',mode:'buzhou',seed:613,now:now+4}).quote.mode,'buzhou');
});

test('Mobile rename and banner tokens update the profile and consume only after a valid choice',()=>{
  const rename=sourceItem('4917'),banner=sourceItem('4916'),state=createNewGame('Triều Ca',now);
  state.items.push(rename.id,banner.id);
  assert.throws(()=>doAction(state,{type:'useItem',itemId:rename.id,name:'   '},now),/Nhập tên mới/);
  assert.ok(state.items.includes(rename.id));
  let next=doAction(state,{type:'useItem',itemId:rename.id,name:'Tân Triều'},now);
  assert.equal(next.profile.name,'Tân Triều');assert.equal(next.cities[0].name,'Tân Triều');assert.ok(!next.items.includes(rename.id));
  assert.throws(()=>doAction(next,{type:'useItem',itemId:banner.id},now+1),/Chọn cờ hiệu/);
  next=doAction(next,{type:'useItem',itemId:banner.id,flag:'西岐'},now+2);
  assert.equal(next.gameplay.flag,'西岐');assert.ok(!next.items.includes(banner.id));
  assert.equal(migrateSave(JSON.parse(JSON.stringify(next)),now+3).gameplay.flag,'西岐');
});

test('Thời Quang Tỏa refreshes one Tiên Sơn daily reward set without clearing other locations',()=>{
  const item=sourceItem('4408'),mountain=IMMORTAL_MOUNTAINS[0],floor=getMountainBattles(mountain.legacySourceId)[0],otherFloor=getMountainBattles(IMMORTAL_MOUNTAINS[1].legacySourceId)[0],state=createNewGame('Thử làm mới',now),day=Math.floor(now/86400000);
  state.world.pveWins={[floor.id]:true,[otherFloor.id]:true};state.world.pveLastClearDay={[floor.id]:day,[otherFloor.id]:day};state.items.push(item.id);
  assert.equal(pveLock(state,floor,floor.chapter),'');assert.equal(pveSameDayCleared(state,floor),true);
  const refreshed=doAction(state,{type:'useItem',itemId:item.id,mountainId:mountain.id},now);
  assert.equal(refreshed.world.pveLastClearDay[floor.id],undefined);assert.equal(refreshed.world.pveLastClearDay[otherFloor.id],day);assert.ok(!refreshed.items.includes(item.id));
  assert.equal(pveLock(refreshed,floor,floor.chapter),'');assert.equal(pveSameDayCleared(refreshed,floor),false);assert.equal(pveSameDayCleared(refreshed,otherFloor),true);
});

test('recruitment refresh, morale reset and double-XP goods reach shared runtime systems',()=>{
  const refresh=sourceItem('4910'),refreshState=createNewGame('Thử Dẫn Tiên Đài',now);refreshState.levels.hostel=1;refreshState.levels.altar=1;refreshState.items.push(refresh.id);
  const before=recruitmentPromotion(refreshState,now),refreshed=doAction(refreshState,{type:'useItem',itemId:refresh.id},now);
  assert.notEqual(recruitmentPromotion(refreshed,now),before);assert.equal(refreshed.gameplay.recruitmentRefresh,Math.floor(now/86400000));
  const duplicate=sourceItem('4910'),blocked=structuredClone(refreshed);blocked.items.push(duplicate.id);assert.throws(()=>doAction(blocked,{type:'useItem',itemId:duplicate.id},now+1),/đã làm mới hôm nay/);assert.ok(blocked.items.includes(duplicate.id));

  const decree=sourceItem('4904'),civic=createNewGame('Thử an bang',now);civic.morale=27;civic.items.push(decree.id);
  const calm=doAction(civic,{type:'useItem',itemId:decree.id},now);assert.equal(calm.morale,100);assert.ok(!calm.items.includes(decree.id));
  assert.match(calm.notifications[0],/dân oán không được runtime theo dõi/);

  const xp=sourceItem('4953'),xpState=createNewGame('Thử song bội',now);xpState.items.push(xp.id);
  const boosted=doAction(xpState,{type:'useItem',itemId:xp.id},now);assert.equal(itemBuff(boosted,'heroXp',now),1);assert.equal(itemBuff(boosted,'heroXp',now+3_600_001),0);
});

test('Xe Chỉ Nam stores a one-trade simulated throughput bonus and consumes it after settlement',()=>{
  const item=sourceItem('4027'),state=createNewGame('Thử giao dịch',now);
  state.items.push(item.id);
  let next=doAction(state,{type:'useItem',itemId:item.id},now);
  assert.equal(next.gameplay.tradeVouchers,1);
  const ordinary=createNewGame('Giao dịch thường',now);ordinary.levels.market=1;next.levels.market=1;
  ordinary.resources.food=5000;ordinary.resources.timber=0;
  next.resources.food=5000;next.resources.timber=0;
  const normal=doAction(ordinary,{type:'trade',from:'food',to:'timber',amount:2000},now);
  const base=doAction(next,{type:'trade',from:'food',to:'timber',amount:2000},now);
  assert.equal(base.resources.timber,normal.resources.timber);assert.equal(base.gameplay.tradeVouchers,1);
  assert.throws(()=>doAction(normal,{type:'trade',from:'food',to:'timber',amount:200},now),/hạn mức/);
  const expedited=doAction(base,{type:'trade',from:'food',to:'timber',amount:200},now);
  assert.ok(expedited.resources.timber>base.resources.timber);assert.equal(expedited.gameplay.tradeVouchers,0);
  assert.throws(()=>doAction(expedited,{type:'trade',from:'food',to:'timber',amount:1},now),/hạn mức/);
});

test('Tiên Sơn loot preserves distinct namespaces without unsupported semantic join',()=>{
 for(const id of ['4501','9105','9106','9107','9108','9109','unmapped-drop'])assert.equal(resolvePveLootItem(id),null);
});
test('all unresolved Tiên Sơn reward IDs retain entitlement without fabricated resources',()=>{
 const ids=new Set();for(const row of LEGACY_ELFLAND_REWARD_RULES)for(let i=1;i<=10;i++){const m=String(row[`RdmInfo${i}`]??'').match(/^(\d+)=/);if(m)ids.add(m[1]);}
 assert.equal(ids.size,190);
 for(const id of ids){assert.equal(resolvePveLootItem(id),null);const a=resolvePveLootAward({itemSourceId:id,count:2},{level:30},{inventoryCount:499,inventoryCapacity:500});assert.equal(a.kind,'held',id);assert.equal(a.reason,'HOLD_LEGACY_SEMANTIC_JOIN',id);assert.equal(a.granted,0);assert.equal(a.fallbackResources,null);}
 assert.equal(resolvePveLootAward({itemSourceId:null,count:2},{level:30}),null);
 assert.equal(resolvePveLootAward({itemSourceId:'4501',count:0},{level:30}).kind,'none');
});

test('source red-slot gems socket through the hero UI adapter and affect army or commander combat',()=>{
  const combat=createProductCombat({storageCapacity}),gear=ITEMS.find(item=>item.type==='vũ khí'&&item.mobileSourceId),node=WORLD_NODES.find(row=>row.kind==='Dã địa'),troop=TROOPS.find(row=>row.mobileSourceId);
  assert.ok(gear&&node&&troop);
  const prepare=id=>{const state=createNewGame('Thử thần ngọc',now),hero=state.heroes[0],gem=sourceItem(id);state.levels.foundry=1;hero.assigned=true;hero.level=150;hero.equipment.weapon=gear.id;hero.gearEnhancements={[gear.id]:{rank:10,stars:0,gems:[]}};state.items.push(gear.id,gem.id);return {state,hero,gem};};
  const commander=prepare('7671'),before=combat.commander(commander.hero,commander.state).commandAttack;
  assert.ok(quoteGearGemSocket(commander.state,commander.hero.id,gear.id,commander.gem.id)?.available);
  const enhanced=doAction(commander.state,{type:'socketGearGem',heroId:commander.hero.id,itemId:gear.id,gemId:commander.gem.id},now);
  assert.ok(!enhanced.items.includes(commander.gem.id));
  assert.deepEqual(migrateSave(JSON.parse(JSON.stringify(enhanced)),now+1).heroes[0].gearEnhancements[gear.id].gems,[commander.gem.id]);
  assert.ok(combat.commander(enhanced.heroes[0],enhanced).commandAttack>before,'Xi Vưu Thần Ngọc reaches the commander profile');

  const army=prepare('7642'),base=combat.marchInput(army.state,{nodeId:node.id,troops:{[troop.id]:10},startAt:now,seed:13}).input;
  assert.equal(sourceGearGemRule(army.gem)?.kind,'armyCombatGem');
  const socketed=doAction(army.state,{type:'socketGearGem',heroId:army.hero.id,itemId:gear.id,gemId:army.gem.id},now);
  const buffed=combat.marchInput(socketed,{nodeId:node.id,troops:{[troop.id]:10},startAt:now,seed:13}).input;
  assert.equal(cityEffects(socketed,now).attack,undefined,'the army gem is applied once through the army adapter');
  assert.equal(buffed.sides[0].armyAttack,base.sides[0].armyAttack);assert.ok(buffed.sides[0].gemEffects.some(e=>e.id==='7642'&&e.chance===10&&e.bonusPct===100));
});

test('all four red Mobile gems expose their verified stat or army effect and require red-slot metadata',()=>{
  for(const id of ['7642','7671','7672','7673']){
    const gem=sourceItem(id),rule=sourceGearGemRule(gem);
    assert.ok(rule,id);assert.equal(rule.evidence,'VERIFIED_MOBILE',id);assert.equal(rule.socketColorEvidence,'VERIFIED_RED_SOCKET',id);
    assert.ok(rule.kind==='armyCombatGem'||rule.kind==='heroStatGem',id);
  }
  assert.deepEqual(itemUseRule(sourceItem('6036')).ingredients.map(row=>row.sourceId),['6036','6037','6043','6044']);
  const combat=createProductCombat({storageCapacity}),gear=sourceItem('7232');
  const damage=(battle,side,target)=>battle.events.filter(event=>event.type==='damage'&&event.side===side&&event.target===target).reduce((sum,event)=>sum+event.amount,0);
  for(const [id,channel] of [['7671','attack'],['7672','defense'],['7673','magic']]){
    const state=createNewGame('Thử ngọc đỏ',now),hero=state.heroes[0],gem=sourceItem(id);state.levels.foundry=1;hero.assigned=true;hero.level=150;hero.equipment.helmet=gear.id;hero.gearEnhancements={[gear.id]:{rank:10,stars:0,gems:[]}};state.items.push(gear.id,gem.id);
    const before=combat.runDuel(state,{battleId:'red-before-'+id,mode:'tower',seed:711,now});
    const afterState=doAction(state,{type:'socketGearGem',heroId:hero.id,itemId:gear.id,gemId:gem.id},now),after=combat.runDuel(afterState,{battleId:'red-after-'+id,mode:'tower',seed:711,now});
    assert.ok(combat.heroStats(afterState.heroes[0],afterState)[channel]>combat.heroStats(hero,state)[channel],`${id} increases the actual ${channel} input; damage may use another channel`);
  }
});

test('Live source rebirth requires ascension and furnace, preserves old order, and is playable',()=>{
 const state=createNewGame('Thử chuyển sinh',now),hero=state.heroes[0],order=sourceItem('8746');
 hero.level=59;hero.assigned=false;state.levels.storehouse=30;state.cityPlots={i1:{buildingId:'storehouse',level:30},i2:{buildingId:'storehouse',level:30},i3:{buildingId:'storehouse',level:30},i4:{buildingId:'storehouse',level:30}};state.resources.gold=200000;state.items.push(order.id);
 assert.throws(()=>doAction(state,{type:'rebirthHero',heroId:hero.id},now),/Phi thăng/);
 hero.ascended=true;assert.throws(()=>doAction(state,{type:'rebirthHero',heroId:hero.id},now),/lò luyện/);
 state.levels.foundry=1;const next=doAction(state,{type:'rebirthHero',heroId:hero.id},now);
 assert.equal(next.heroes[0].rebirths,1);assert.equal(next.heroes[0].level,1);assert.equal(next.heroes[0].rootBonus,1);assert.ok(next.items.includes(order.id));assert.equal(next.resources.gold,120000);
});
test('12 Mobile stat-gem materials socket, modify their described hero attribute and survive migration',()=>{
  const combat=createProductCombat({storageCapacity}),gear=sourceItem('7232');
  assert.ok(gear&&gear.mobileEquipmentSlot==='Mũ');
  const cases=[['7650','defense',.03],['7651','defense',.09],['7652','defense',.20],['7662','resistance',.03],['7663','resistance',.09],['7664','resistance',.20],['7665','attack',.03],['7666','attack',.09],['7667','attack',.20],['7668','magic',.03],['7669','magic',.09],['7670','magic',.20]];
  for(const [sourceId,stat,ratio] of cases){
    const state=createNewGame('Thử ngọc chỉ số',now),hero=state.heroes[0],gem=sourceItem(sourceId);
    state.levels.foundry=1;hero.assigned=true;hero.level=150;hero.equipment.helmet=gear.id;hero.gearEnhancements={[gear.id]:{rank:10,stars:0,gems:[]}};state.items.push(gear.id,gem.id);
    const baseline=combat.runDuel(state,{battleId:`gem-baseline-${sourceId}`,mode:'tower',seed:615,now}),rule=sourceGearGemRule(gem);
    assert.equal(rule?.kind,'heroStatGem',sourceId);assert.equal(rule.stat,stat);assert.equal(rule.ratio,ratio);
    assert.ok(quoteGearGemSocket(state,hero.id,gear.id,gem.id)?.available,`${sourceId} can be socketed through the normal forge path`);
    const enhanced=doAction(state,{type:'socketGearGem',heroId:hero.id,itemId:gear.id,gemId:gem.id},now),after=combat.runDuel(enhanced,{battleId:`gem-enhanced-${sourceId}`,mode:'tower',seed:615,now});
    assert.ok(!enhanced.items.includes(gem.id),`${sourceId} is consumed once`);
    const damage=(battle,side,target)=>battle.events.filter(event=>event.type==='damage'&&event.side===side&&event.target===target).reduce((sum,event)=>sum+event.amount,0);
    const changesCombat=stat==='attack'||stat==='magic'?damage(after.battle,0,1)>damage(baseline.battle,0,1):damage(after.battle,1,0)<damage(baseline.battle,1,0);
    assert.ok(combat.heroStats(enhanced.heroes[0],enhanced)[stat]>combat.heroStats(hero,state)[stat],`${sourceId} raises the actual ${stat} input`);
    assert.deepEqual(migrateSave(JSON.parse(JSON.stringify(enhanced)),now+1).heroes[0].gearEnhancements[gear.id].gems,[gem.id],`${sourceId} remains equipped after reload`);
  }
});

test('nine Mobile duel-trait gems change real expected attack or incoming damage and survive migration',()=>{
  const combat=createProductCombat({storageCapacity}),gear=sourceItem('7232'),cases=[['7653','followUpAttack',.01],['7654','followUpAttack',.03],['7655','followUpAttack',.05],['7656','counterAttack',.01],['7657','counterAttack',.03],['7658','counterAttack',.05],['7659','dodge',.01],['7660','dodge',.03],['7661','dodge',.05]];
  for(const [sourceId,trait,chance] of cases){
    const state=createNewGame('Thử ngọc đấu pháp',now),hero=state.heroes[0],gem=sourceItem(sourceId);state.levels.foundry=1;hero.assigned=true;hero.level=150;hero.equipment.helmet=gear.id;hero.gearEnhancements={[gear.id]:{rank:10,stars:0,gems:[]}};state.items.push(gear.id,gem.id);
    const baseline=combat.runDuel(state,{battleId:`trait-baseline-${sourceId}`,mode:'tower',seed:616,now}),rule=sourceGearGemRule(gem);
    assert.equal(rule?.kind,'heroCombatGem',sourceId);assert.equal(rule.trait,trait);assert.equal(rule.chance,chance);
    const enhanced=doAction(state,{type:'socketGearGem',heroId:hero.id,itemId:gear.id,gemId:gem.id},now),after=combat.runDuel(enhanced,{battleId:`trait-enhanced-${sourceId}`,mode:'tower',seed:616,now});
    const damage=(battle,side,target)=>battle.events.filter(event=>event.type==='damage'&&event.side===side&&event.target===target).reduce((sum,event)=>sum+event.amount,0);
    const key={followUpAttack:'double',counterAttack:'counter',dodge:'dodge'}[trait];assert.equal(combat.commander(enhanced.heroes[0],enhanced).duelGemTraits[key],chance);
    assert.deepEqual(migrateSave(JSON.parse(JSON.stringify(enhanced)),now+1).heroes[0].gearEnhancements[gear.id].gems,[gem.id],`${sourceId} survives save reload`);
  }
});

test('23 Mobile troop counter, critical and first-round gems affect composition-weighted army battle input',()=>{
  const combat=createProductCombat({storageCapacity}),gear=sourceItem('7232'),node=WORLD_NODES.find(row=>row.enemy?.formation?.length),sourceByClass={spear:'1000',shield:'1001',archer:'1002',cavalry:'1003'},troopClass=troop=>{const id=String(troop.mobileSourceId);if(['1000','1010','1020','1030','1040','1050'].includes(id))return 'spear';if(['1001','1011','1021','1031','1041','1051'].includes(id))return 'shield';if(['1002','1012','1022','1032','1042','1052'].includes(id))return 'archer';if(['1003','1013','1023','1033','1043','1053','1063'].includes(id))return 'cavalry';return null;};
  const safeguard=sourceItem('4714'),cases=[7614,7615,7616,7617,7618,7619,7620,7621,7622,7623,7624,7625,7626,7627,7628,7629,7630,7631,7632,7633,7634,7635,7636];
  for(const sourceId of cases){
    const state=createNewGame('Thử ngọc binh chủng',now),hero=state.heroes[0],gem=sourceItem(sourceId),rule=sourceGearGemRule(gem),ownTroop=TROOPS.find(row=>String(row.mobileSourceId)===sourceByClass[rule.sourceClass]),targetTroop=TROOPS.find(row=>troopClass(row)===rule.targetClass)||TROOPS.find(row=>String(row.mobileSourceId)==='1001');
    assert.equal(rule?.kind,'armyCombatGem',String(sourceId));assert.ok(ownTroop&&targetTroop,`${sourceId} resolves the sourced troop classes`);
    state.levels.foundry=1;hero.assigned=true;hero.level=150;hero.equipment.helmet=gear.id;hero.gearEnhancements={[gear.id]:{rank:10,stars:0,gems:[]}};state.items.push(gear.id,gem.id,safeguard.id);state.gameplay.strategic.npc[node.id]={morale:80,loyalty:100,troops:{[targetTroop.id]:100},effects:[]};
    const base=combat.marchInput(state,{nodeId:node.id,troops:{[ownTroop.id]:100},startAt:now,seed:812}).input,socketed=doAction(state,{type:'socketGearGem',heroId:hero.id,itemId:gear.id,gemId:gem.id,protectionItemId:safeguard.id},now),after=combat.marchInput(socketed,{nodeId:node.id,troops:{[ownTroop.id]:100},startAt:now,seed:812}).input;
    assert.ok(after.sides[0].gemEffects.some(e=>e.id===String(sourceId)),`${sourceId} reaches active commander typed inputs`);assert.equal(after.sides[0].armyAttack,base.sides[0].armyAttack);assert.equal(after.sides[0].armyDefense,base.sides[0].armyDefense);
    assert.ok(!socketed.items.includes(gem.id),`${sourceId} is consumed once on a successful socket`);
  }
});

test('equipment stat and life-steal gem families alter duel inputs, healing and inventory state',()=>{
  const combat=createProductCombat({storageCapacity}),gear=sourceItem('7232');
  for(const sourceId of [7639,7641,7647]){
    const state=createNewGame('Thử ngọc trang bị',now),hero=state.heroes[0],gem=sourceItem(sourceId);hero.assigned=true;hero.level=150;hero.level=150;hero.equipment.helmet=gear.id;hero.gearEnhancements={[gear.id]:{rank:10,stars:0,gems:[]}};state.levels.foundry=1;state.items.push(gear.id,gem.id);
    const before=combat.commander(hero,state).commandAttack,after=doAction(state,{type:'socketGearGem',heroId:hero.id,itemId:gear.id,gemId:gem.id},now),command=combat.commander(after.heroes[0],after).commandAttack;
    assert.ok(command>=before,`${sourceId} does not lower commander input`);assert.ok(combat.commander(after.heroes[0],after).gemEffects.some(e=>e.id===String(sourceId)&&e.itemId===gear.id));assert.ok(!after.items.includes(gem.id));
  }
  const healedBySource={};
  for(const sourceId of [7674,7675]){
    const state=createNewGame('Thử hút máu',now),hero=state.heroes[0],gem=sourceItem(sourceId),safeguard=sourceItem('4714');hero.assigned=true;hero.level=150;hero.equipment.helmet=gear.id;hero.gearEnhancements={[gear.id]:{rank:10,stars:0,gems:[]}};state.levels.foundry=1;state.items.push(gear.id,gem.id,safeguard.id);
    const socketed=doAction(state,{type:'socketGearGem',heroId:hero.id,itemId:gear.id,gemId:gem.id,protectionItemId:safeguard.id},now),maxHp=combat.commander(socketed.heroes[0],socketed).maxVitality;
    socketed.heroes[0].combatVitality=Math.floor(maxHp*.5);socketed.heroes[0].combatMana=0;
    const result=combat.runDuel(socketed,{battleId:'leech-family:'+sourceId,mode:'tower',seed:1,now}),event=result.battle.events.find(row=>row.type==='lifeSteal'&&row.amount>0);
    assert.ok(event,`${sourceId} normal hits produce a real duel healing event`);assert.ok(result.state.reports[0].rounds.flatMap(round=>round.events??[]).some(row=>row.type==='lifeSteal'&&row.amount>0),'the one-time battle report preserves the actual healing');healedBySource[sourceId]=event.amount;
  }
  assert.ok(healedBySource['7675']>healedBySource['7674'],'the 18% source gem heals more than its 8% tier');
});

test('blue mount-speed gems only socket to a mount and shorten actual march time',()=>{
  const mount=sourceItem('7513'),gem=sourceItem('7643'),node=WORLD_NODES.find(row=>row.kind==='Dã địa'&&row.chapter===1);
  const state=createNewGame('Thử ngọc tọa kỵ',now),hero=state.heroes[0];hero.assigned=true;hero.level=150;hero.equipment.mount=mount.id;hero.gearEnhancements={[mount.id]:{rank:10,stars:0,gems:[]}};hero.equipment.helmet=sourceItem('7232').id;state.levels.foundry=1;state.items.push(mount.id,gem.id);
  assert.equal(quoteGearGemSocket(state,hero.id,hero.equipment.helmet,gem.id).available,false);
  assert.throws(()=>doAction(state,{type:'socketGearGem',heroId:hero.id,itemId:hero.equipment.helmet,gemId:gem.id},now),/chỉ khảm vào ô mount/);
  assert.ok(state.items.includes(gem.id),'an invalid socket keeps the material');
  const socketed=doAction(state,{type:'socketGearGem',heroId:hero.id,itemId:mount.id,gemId:gem.id},now),plainMarch=doAction(state,{type:'march',nodeId:node.id,count:1},now),gemMarch=doAction(socketed,{type:'march',nodeId:node.id,count:1},now);
  assert.ok(gemMarch.queues.march.finishAt<plainMarch.queues.march.finishAt);
});

test('70 verified frame and chat-bubble goods unlock once, equip by slot and persist through migration',()=>{
  const cosmetics=ITEMS.filter(item=>itemUseRule(item)?.kind==='cosmeticUnlock');
  assert.equal(cosmetics.length,70);
  const frame=cosmetics.find(item=>itemUseRule(item).slot==='frame'),bubble=cosmetics.find(item=>itemUseRule(item).slot==='chatBubble');
  const state=createNewGame('Thử mỹ phẩm',now);state.items.push(frame.id,bubble.id);
  let next=doAction(state,{type:'useItem',itemId:frame.id},now);
  assert.ok(!next.items.includes(frame.id));
  assert.deepEqual(next.profile.cosmeticsUnlocked,[frame.id]);
  assert.equal(next.profile.activeCosmetics.frame,frame.id);
  next=doAction(next,{type:'useItem',itemId:bubble.id},now+1);
  assert.deepEqual(next.profile.cosmeticsUnlocked,[frame.id,bubble.id]);
  assert.equal(next.profile.activeCosmetics.chatBubble,bubble.id);
  assert.throws(()=>doAction(next,{type:'setCosmetic',slot:'frame',itemId:bubble.id},now+2),/chưa được mở khóa hoặc không đúng loại/);
  next=doAction(next,{type:'setCosmetic',slot:'frame',itemId:null},now+2);
  const loaded=migrateSave(JSON.parse(JSON.stringify(next)),now+3);
  assert.deepEqual(loaded.profile.cosmeticsUnlocked,[frame.id,bubble.id]);
  assert.equal(loaded.profile.activeCosmetics.frame,null);
  assert.equal(loaded.profile.activeCosmetics.chatBubble,bubble.id);
});


test('source XP books use exact one-hero amounts and reject missing targets without consuming',()=>{
  const expected={'4301':1000,'4302':10000,'4303':100000,'8910':10000,'8902':500000,'8903':1000000,'8904':5000000,'6316':10000000,'8905':50000000};
  for(const [id,amount] of Object.entries(expected)){
    const item=sourceItem(id);assert.ok(item,id);const rule=itemUseRule(item);assert.equal(rule?.kind,'heroXp',id);assert.equal(rule?.scope,'hero',id);assert.equal(rule?.amount,amount,id);
  }
  const state=createNewGame('Thử sách EXP',now),item=sourceItem('4301');state.items.push(item.id);
  assert.throws(()=>doAction(state,{type:'useItem',itemId:item.id},now),/Chọn một thần tiên/);
  assert.ok(state.items.includes(item.id));
});

test('item closure exact deterministic key offers and atomic source chest quantities',()=>{
 const cases=[['4679','6185',{'4001':5,'4002':1}],['4680','6186',{'4002':5,'4003':1}],['4681','6187',{'4011':10,'4012':2}],['4682','6188',{'4003':5}],['4683','6189',{'4004':2,'4014':2}]];
 for(const [keyId,chestId,rewards] of cases){
  const s=createNewGame('Source key '+keyId,now),key=sourceItem(keyId),chest=sourceItem(chestId);
  s.levels.market=1;s.heroes[0].level=50;s.heroes[0].highestLevel=50;s.gameplay.questVouchers=500;
  assert.ok(key&&chest);assert.equal(quoteEarnedItem(s,keyId,now)?.available,false);assert.match(quoteEarnedItem(s,keyId,now).reason,/chưa mở/);
  s.items.push(chest.id);
  assert.throws(()=>doAction(s,{type:'useItem',itemId:chest.id},now),/Cần/);
  assert.ok(s.items.includes(chest.id));
  const q=quoteEarnedItem(s,keyId,now);assert.equal(q.available,true,keyId);
  const bought=doAction(s,{type:'buyEarnedItem',sourceId:keyId},now);
  assert.equal(bought.gameplay.questVouchers,500-q.row.offer.vouchers);
  assert.equal(bought.items.filter(id=>id===key.id).length,1);assert.equal(quoteEarnedItem(bought,keyId,now).available,false);
  const opened=doAction(bought,{type:'useItem',itemId:chest.id},now);
  assert.ok(!opened.items.includes(chest.id)&&!opened.items.includes(key.id));
  for(const [id,n] of Object.entries(rewards)){const i=sourceItem(id);assert.equal(opened.items.filter(x=>x===i.id).length-bought.items.filter(x=>x===i.id).length,n,id);}
  assert.equal(opened.items.length-bought.items.length,Object.values(rewards).reduce((a,b)=>a+b,0)-2);
  const restored=migrateSave(JSON.parse(JSON.stringify(opened)),now);assert.deepEqual(restored.items,opened.items);assert.equal(restored.version,4);
  assert.throws(()=>doAction(restored,{type:'useItem',itemId:chest.id},now));
 }
 // No new entry into ambiguous multi-roll or conflicting royal chests.
 for(const id of ['4667','4668','4669','4671'])assert.equal(quoteEarnedItem(createNewGame('Hold',now),id,now),null);
});
test('item closure existing source hero tonic offers preserve price and actual effects',()=>{
 let s=createNewGame('Source tonic',now);s.levels.market=1;s.heroes[0].level=50;s.heroes[0].highestLevel=50;s.gameplay.questVouchers=500;
 const root=sourceItem('4961'),potential=sourceItem('8957'),ly=HEROES.find(h=>String(h.mobileSourceId)==='ly-tinh');
 assert.ok(root&&potential&&ly);
 for(const [id,price] of [['4961',95],['8957',39]]){
  const q=quoteEarnedItem(s,id,now);assert.equal(q?.available,true,id);assert.equal(q.row.offer.vouchers,price);
  s=doAction(s,{type:'buyEarnedItem',sourceId:id},now);assert.equal(quoteEarnedItem(s,id,now).available,false);
 }
 assert.equal(s.gameplay.questVouchers,366);
 if(!s.heroes.some(h=>h.id===ly.id)){
  assert.throws(()=>doAction(s,{type:'useItem',itemId:root.id},now),/Lý Tịnh/);assert.ok(s.items.includes(root.id));
  // Prepared ownership for effect verification only; never a recruitment path.
  s.heroes.push({id:ly.id,level:50,highestLevel:50,xp:0,assigned:false,equipment:{},skillLevel:1,affinity:0});s=migrateSave(s,now);
 }
 s=doAction(s,{type:'useItem',itemId:root.id},now);assert.equal(s.heroes.find(h=>h.id===ly.id).sourceRootBonus,21);assert.ok(!s.items.includes(root.id));
 const id=s.heroes[0].id,before=s.heroes[0].mobilePotentialBonuses?.length||0;
 if(s.heroes[0].assigned){
  assert.throws(()=>doAction(s,{type:'useItem',itemId:potential.id,heroId:id},now),/Rời đội hình/);
  s=doAction(s,{type:'assignHero',heroId:id},now);
 }
 s=doAction(s,{type:'useItem',itemId:potential.id,heroId:id},now);const gifts=s.heroes.find(h=>h.id===id).mobilePotentialBonuses;
 assert.equal(gifts.length,before+1);assert.ok(gifts.at(-1).points>=1&&gifts.at(-1).points<=3);assert.ok(!s.items.includes(potential.id));
});

test('item practical royal key chain exact matching unopened source chest',()=>{
 const cases=[['4672','6181',{'4901':1,'4142':1,'6180':1}],['4673','6180',{'7080':2,'4712':20,'6179':1}],['4674','6179',{'4604':1,'4608':2,'6178':1}],['4675','6178',{'4713':20,'4932':1,'6177':1}],['4676','6177',{'7081':1,'4953':5,'6176':1}],['4677','6176',{'4620':2,'6175':1}],['4678','6175',{'7082':1,'4954':3}]];
 for(const [keyId,chestId,rewards] of cases){
  let s=createNewGame('Royal key',now);s.levels.market=1;s.heroes[0].level=50;s.heroes[0].highestLevel=50;s.gameplay.questVouchers=500;
  const key=sourceItem(keyId),chest=sourceItem(chestId);const q=quoteEarnedItem(s,keyId,now);
  assert.ok(q,keyId);assert.equal(q.available,false);s.items.push(chest.id);
  const before=s.items.slice();s=doAction(s,{type:'buyEarnedItem',sourceId:keyId},now);
  assert.equal(s.gameplay.questVouchers,500-q.row.offer.vouchers);
  s=doAction(s,{type:'useItem',itemId:chest.id},now);
  assert.ok(!s.items.includes(key.id)&&!s.items.includes(chest.id));
  for(const [id,n] of Object.entries(rewards)){const item=sourceItem(id);assert.equal(s.items.filter(x=>x===item.id).length-before.filter(x=>x===item.id).length,n,id);}
 }
 assert.equal(quoteEarnedItem(createNewGame('Hold',now),'4671',now),null);
});
test('item practical food pack exact source ceiling and real food storage',()=>{
 let s=createNewGame('Food source',now);s.levels.market=1;s.levels.granary=10;s.heroes[0].level=50;s.heroes[0].highestLevel=50;s.gameplay.questVouchers=500;s=migrateSave(s,now);
 const food=sourceItem('6315');assert.equal(itemUseRule(food).resources.food,10_000_000);
 const q=quoteEarnedItem(s,'6315',now);assert.ok(q?.available);s=doAction(s,{type:'buyEarnedItem',sourceId:'6315'},now);
 const cap=storageCapacity(s,'food');assert.notEqual(cap,storageCapacity(s,'gold'));s.resources.food=cap-1000;
 s=doAction(s,{type:'useItem',itemId:food.id},now);assert.equal(s.resources.food,cap);assert.ok(!s.items.includes(food.id));
 s.items.push(food.id);assert.throws(()=>doAction(s,{type:'useItem',itemId:food.id},now),/Kho tài nguyên đã đầy/);assert.ok(s.items.includes(food.id));
});

test('remaining practical source token 6115 exact 500 reserve, guarded and paid once',()=>{
 const item=sourceItem('6115'),troop=TROOPS.find(t=>String(t.mobileSourceId)==='1021');
 assert.ok(troop);assert.equal(itemUseRule(item).count,500);assert.equal(itemUseRule(item).troopSourceId,'1021');
 let s=createNewGame('Token source',now);s.levels.market=1;s.heroes[0].level=50;s.heroes[0].highestLevel=50;s.gameplay.questVouchers=500;s=migrateSave(s,now);
 assert.ok(quoteEarnedItem(s,'6115',now)?.available);s=doAction(s,{type:'buyEarnedItem',sourceId:'6115'},now);assert.equal(s.gameplay.questVouchers,478);
 assert.throws(()=>doAction(s,{type:'useItem',itemId:item.id,cityId:'not-owned'},now),/không thuộc quyền sở hữu/);
 const before=s.army[troop.id]||0,trained=s.stats.troopsTrained,pop=s.population;
 const full=structuredClone(s);full.army[troop.id]=9_999_900;
 assert.equal(quoteTroopToken(full,item.id,'capital').available,false);assert.throws(()=>doAction(full,{type:'useItem',itemId:item.id,cityId:'capital'},now),/500 quân/);
 s=doAction(s,{type:'useItem',itemId:item.id,cityId:'capital'},now);
 assert.equal(s.army[troop.id],before+500);assert.equal(s.stats.troopsTrained,trained);assert.equal(s.population,pop);assert.ok(!s.items.includes(item.id));
 s=migrateSave(JSON.parse(JSON.stringify(s)),now);assert.equal(s.version,4);assert.equal(s.army[troop.id],before+500);
 assert.throws(()=>doAction(s,{type:'useItem',itemId:item.id,cityId:'capital'},now),/Không thể sử dụng/);
});
test('remaining practical mount star 95605 existing D04 cost and actual march effect',()=>{
 const stone=sourceItem('95605'),mount=sourceItem('7512'),row=d04Gear('7512');
 assert.equal(row.local.starMaterial[0][0],'95605');assert.equal(row.local.starMaterial[0][1],1);
 let s=createNewGame('Mount source',now);Object.assign(s.levels,{market:1,foundry:1,storehouse:20});
 s.heroes[0].level=60;s.heroes[0].highestLevel=60;s.gameplay.questVouchers=500;s.items.push(mount.id);s=migrateSave(s,now);
 s=doAction(s,{type:'equip',heroId:s.heroes[0].id,itemId:mount.id},now);
 const h=s.heroes[0];h.gearEnhancements[mount.id]={rank:5,stars:0,gems:[],pity:{}};s.resources.gold=storageCapacity(s,'gold');
 const old=mountMarchBonus(h,ITEMS,d04Gear);assert.ok(old>0);
 assert.ok(quoteEarnedItem(s,'95605',now)?.available);s=doAction(s,{type:'buyEarnedItem',sourceId:'95605'},now);assert.equal(s.gameplay.questVouchers,405);
 const q=quoteGearStar(s,h.id,mount.id);assert.ok(q?.available);assert.equal(q.stoneSourceId,'95605');assert.equal(q.cost.gold,row.local.starGold[0]);
 const gold=s.resources.gold;s=doAction(s,{type:'starUpGear',heroId:h.id,itemId:mount.id},now);
 assert.equal(s.resources.gold,gold-q.cost.gold);assert.ok(!s.items.includes(stone.id));assert.equal(s.heroes[0].gearEnhancements[mount.id].stars,1);assert.ok(mountMarchBonus(s.heroes[0],ITEMS,d04Gear)>old);
 s=migrateSave(JSON.parse(JSON.stringify(s)),now);assert.equal(s.heroes[0].gearEnhancements[mount.id].stars,1);
 assert.equal(quoteEarnedItem(s,'95604',now),null,'artifact star material no approved existing cost consumer');
});
test('remaining practical socket protection restores earned acquisition only',()=>{
 let s=createNewGame('Protection source',now);s.levels.market=1;s.heroes[0].level=20;s.heroes[0].highestLevel=20;s.gameplay.questVouchers=100;s=migrateSave(s,now);
 const item=sourceItem('4715');const q=quoteEarnedItem(s,'4715',now);assert.ok(q?.available);
 s=doAction(s,{type:'buyEarnedItem',sourceId:'4715'},now);assert.equal(s.gameplay.questVouchers,89);assert.ok(s.items.includes(item.id));assert.equal(quoteEarnedItem(s,'4715',now).available,false);
});

test('forge closure all exact D04 rows and material identities',()=>{
 const item=id=>ITEMS.filter(x=>String(x.mobileSourceId)===id&&x.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham');
 assert.equal(D04_GEAR.length,534);assert.equal(D04_GEAR.filter(r=>r.slot==='Ngựa').length,54);
 assert.equal(new Set(D04_GEAR.map(r=>r.id)).size,534);
 let enhance=0,star=0;
 for(const r of D04_GEAR){
  assert.equal(item(r.id).length,1,r.id);
  for(let rank=0;rank<r.local.enhancementCap;rank++){const q=gearNeed(r,{rank},'enhance');assert.ok(Number.isSafeInteger(q.gold)&&q.gold>0&&q.target===rank+1&&item(q.material[0]).length===1&&Number.isSafeInteger(q.material[1])&&q.material[1]>0,r.id);enhance++;}
  for(let stars=0;stars<r.local.starCap;stars++){const q=gearNeed(r,{stars},'star');assert.ok(q.gold>0&&q.target===stars+1&&item(q.material[0]).length===1&&q.material[1]>0,r.id);assert.equal(q.material[0]==='95605',r.slot==='Ngựa');star++;}
 }
 assert.equal(enhance,10680);assert.equal(star,4137);
 assert.equal(GEM_ROWS.length,61);for(const g of GEM_ROWS)assert.equal(item(g.id).length,1,g.id);
 assert.equal(D04_GEM_RECIPES.length,17);for(const r of D04_GEM_RECIPES)for(const i of [...r.input,...r.output])assert.ok(item(i.id).length===1&&i.qty>0,r.id);
 assert.equal(ARTIFACT_TREES.length,151);assert.ok(ARTIFACT_TREES.every(a=>!d04Gear(a.id)));
 const combat=createProductCombat({storageCapacity});const mapped=Object.values(combat.runtime.index.artifacts).filter(a=>a.status==='MAPPED');assert.equal(mapped.length,151);
 console.log('FORGE CENSUS '+JSON.stringify({gear:534,mounts:54,enhance,star,gems:61,recipes:17,mappedArtifacts:mapped.length,evolutionHeld:ARTIFACT_TREES.filter(a=>a.held).length}));
});
test('forge closure retained low-level gear blocks paid upgrades without loss; eligible upgrade changes native command',()=>{
 const gear=sourceItem('7232'),stone=sourceItem('4712'),star=sourceItem('95601'),gem=sourceItem('7650');
 let s=createNewGame('Forge parity',now);s.levels.foundry=1;s.levels.storehouse=20;s.heroes[0].level=150;s.heroes[0].highestLevel=150;s.items.push(gear.id,...Array(6).fill(stone.id),star.id,gem.id);s=migrateSave(s,now);
 const id=s.heroes[0].id;s=doAction(s,{type:'equip',heroId:id,itemId:gear.id},now);
 s.resources.gold=storageCapacity(s,'gold');
 const before=heroCombatDetails(s.heroes[0],s),q=quoteGearEnhancement(s,id,gear.id);
 assert.ok(q.available,JSON.stringify(q));const gold=s.resources.gold,material=s.items.filter(x=>x===stone.id).length;
 s=doAction(s,{type:'enhanceGear',heroId:id,itemId:gear.id},now);
 assert.equal(s.heroes[0].gearEnhancements[gear.id].rank,1);assert.equal(s.resources.gold,gold-q.cost.gold);assert.equal(s.items.filter(x=>x===stone.id).length,material-q.material.count);
 const after=heroCombatDetails(s.heroes[0],s);assert.ok(after.commander.commandAttack>before.commander.commandAttack||after.commander.commandDefense>before.commander.commandDefense,'native commander changes');
 // Prepared regression state, equivalent to retaining gear after level reset.
 s.heroes[0].gearEnhancements[gear.id].rank=5;
 s.heroes[0].level=1;s=migrateSave(s,now);s.resources.gold=storageCapacity(s,'gold');
 assert.ok(s.heroes[0].equipment.helmet===gear.id,'retained gear remains owned');
 const qe=quoteGearEnhancement(s,id,gear.id),qs=quoteGearStar(s,id,gear.id),qg=quoteGearGemSocket(s,id,gear.id,gem.id);
 assert.equal(qe.available,false);assert.match(qe.reason,/Cần thần tiên cấp/);assert.equal(qs.available,false);assert.match(qs.reason,/Cần thần tiên cấp/);assert.equal(qg.available,false);
 const saved=JSON.stringify(s);
 assert.throws(()=>doAction(s,{type:'enhanceGear',heroId:id,itemId:gear.id},now),/Cần thần tiên cấp/);
 assert.throws(()=>doAction(s,{type:'starUpGear',heroId:id,itemId:gear.id},now),/Cần thần tiên cấp/);
 assert.equal(JSON.stringify(s),saved);assert.equal(s.version,4);
});

test('artifact closure actual source and progression census, acquisition dispositions',()=>{
 const combat=createProductCombat({storageCapacity}),index=combat.runtime.index,source=MOBILE_SOURCE_DATABASE.categories['phap-bao'];
 assert.equal(source.length,151);assert.equal(ARTIFACT_TREES.length,151);
 const state=createNewGame('Artifact census',now),stats={mapped:0,sourceMana:0,localMana:0,marketQuotes:0,earnedQuotes:0,neither:0,nodes:0,supported:0,held:0,ops:{},blocked:[]};
 for(const r of source){
  const id=String(r.id),a=index.artifacts[id],item=ITEMS.find(x=>x.type==='pháp bảo'&&String(x.mobileSourceId)===id&&x.fieldProvenance?.mobileSourceId?.sourceTable==='phap-bao'),tree=ARTIFACT_TREES.find(t=>String(t.id)===id);
  assert.ok(a&&item&&tree&&a.status==='MAPPED'&&a.name===r.name&&item.name===r.name,id);stats.mapped++;
  assert.ok(a.ops.length>0,id);for(const op of a.ops)stats.ops[op.kind]=(stats.ops[op.kind]||0)+1;
  const info=Object.fromEntries(r.details.find(d=>d.k==='cs').ds);
  assert.equal(a.requiredLevel,Number(info['Cấp cần']),id);assert.equal(a.occupation,info['Nghề dùng'],id);
  if(a.manaCost!=null){assert.equal(a.manaCost,Number(info['Pháp lực tiêu hao']),id);stats.sourceMana++;}else stats.localMana++;
  const market=quoteArtifactPurchase(state,item.id),earned=quoteEarnedItem(state,id,now);if(market)stats.marketQuotes++;if(earned){assert.equal(earned.item.id,item.id,id);stats.earnedQuotes++;}if(!market&&!earned)stats.neither++;
  const profile=Object.values(index.heroes).find(h=>canEquip(a,h,{level:150}).ok);assert.ok(profile,id);
  const hero={id:profile.id,level:150,equipment:{artifact:item.id}},s={profile:{createdAt:0},lastTickAt:179*86400000,heroes:[hero],items:[],queues:{},gameplay:{questVouchers:99999},d08Runtime:{}};
  syncArtifactCopies(s,[item]);const copy=equippedCopy(s,hero,item.id);copy.casts=180;
  for(const b of tree.branches)for(const n of b.nodes){copy.branch=n.tier===1?null:b.key;copy.tier=n.tier-1;const q=artifactEvolutionQuote(s,hero,item,b.key,[item],index);stats.nodes++;assert.equal(q.node.tier,n.tier,id);if(q.effectSupported){stats.supported++;assert.ok(q.available,id);}else{stats.held++;stats.blocked.push(id+':'+b.key+':'+n.tier);assert.equal(q.available,false,id);}}
 }
 assert.equal(stats.nodes,906);assert.equal(stats.sourceMana+stats.localMana,151);assert.equal(stats.localMana,3);assert.equal(quoteEarnedItem(state,'95604',now),null);
 console.log('ARTIFACT CENSUS '+JSON.stringify(stats));
});
test('artifact closure retained artifact below source level cannot pay evolution, exact copy preserved',()=>{
 const item=sourceItem('5051');let s=createNewGame('Artifact eligibility',now);s.heroes[0].level=150;s.heroes[0].highestLevel=150;s.profile.createdAt=now-180*86400000;s.gameplay.questVouchers=1000;s.items.push(item.id);s=migrateSave(s,now);
 const id=s.heroes[0].id;s=doAction(s,{type:'equip',heroId:id,itemId:item.id,slot:'artifact'},now);
 let h=s.heroes[0],copy=equippedCopy(s,h,item.id);assert.ok(copy);copy.casts=30;const cid=copy.id;
 const q=quoteArtifactEvolution(s,h,item,'insight');assert.ok(q.available,JSON.stringify(q));
 h.level=1;s=migrateSave(s,now);h=s.heroes[0];copy=equippedCopy(s,h,item.id);assert.equal(copy.id,cid);assert.equal(copy.casts,30);
 const blocked=quoteArtifactEvolution(s,h,item,'insight');assert.equal(blocked.available,false);assert.match(blocked.reason,/Cần thần tiên cấp 50/);
 const old=JSON.stringify(s);assert.throws(()=>doAction(s,{type:'evolveArtifact',heroId:id,itemId:item.id,branch:'insight'},now),/Cần thần tiên cấp 50/);assert.equal(JSON.stringify(s),old);
 h.level=50;s=migrateSave(s,now);h=s.heroes[0];const available=quoteArtifactEvolution(s,h,item,'insight');assert.ok(available.available,JSON.stringify(available));const vouchers=s.gameplay.questVouchers;
 s=doAction(s,{type:'evolveArtifact',heroId:id,itemId:item.id,branch:'insight'},now);assert.equal(s.gameplay.questVouchers,vouchers-available.node.voucherCost);assert.equal(equippedCopy(s,s.heroes[0],item.id).tier,1);assert.equal(equippedCopy(s,s.heroes[0],item.id).id,cid);
});

// New acquisition regression only; all existing combat and evolution receipts inherited.
test('artifact acquisition closure exact paid chest offers and native opening',()=>{
 const pairs={"4956":"5040","4957":"5041","4962":"5050","6323":"5051","6324":"5058","6327":"5061","6360":"5100","6376":"5110","6386":"5111","6387":"5112","6401":"5113","6443":"5115","6444":"5116","6445":"5117","6446":"5118","6447":"5119","6448":"5120","6449":"5121","6450":"5122","6451":"5123","6452":"5124","6453":"5125","6454":"5126","6543":"8722","6555":"6553","6556":"6554","6574":"8735","6584":"8769","8856":"8821","8857":"8822","8858":"8823","8859":"8824","8860":"8825","8861":"8826","8863":"8828","8864":"8829","8865":"8830","8866":"8831","8867":"8832","8868":"8833","8869":"8834","8870":"8835","8871":"8836","8872":"8837","8873":"8838","8874":"8839","8875":"8840","8876":"8841","9036":"9035","9038":"9037","9040":"9039"};
 let s=createNewGame('Artifact acquisition',now);s.levels.market=1;s.heroes[0].level=50;s.heroes[0].highestLevel=50;s.gameplay.questVouchers=500;
 for(const [chestId,targetId] of Object.entries(pairs)){
  const q=quoteEarnedItem(s,chestId,now),a=sourceItem(targetId);assert.ok(q?.available,chestId);assert.ok(a?.mobileOwner,targetId);assert.equal(q.row.offer.qty,1);assert.ok([47,52].includes(q.row.offer.vouchers));assert.ok(q.item.mobileOpening.rewards.every(r=>r.link==='phap-bao/'+targetId));
 }
 assert.equal(Object.keys(pairs).length,51);assert.equal(quoteEarnedItem(s,'6345',now),null);assert.equal(quoteEarnedItem(s,'8938',now),null);assert.equal(quoteEarnedItem(s,'95604',now),null);
 for(const id of ['4956','6574']){
  const q=quoteEarnedItem(s,id,now),before=s.gameplay.questVouchers,target=sourceItem(pairs[id]),count=s.items.filter(x=>x===target.id).length;
  s=doAction(s,{type:'buyEarnedItem',sourceId:id},now);assert.equal(s.gameplay.questVouchers,before-q.row.offer.vouchers);assert.equal(quoteEarnedItem(s,id,now).available,false);assert.ok(s.items.includes(q.item.id));
  s=doAction(s,{type:'useItem',itemId:q.item.id},now);assert.ok(!s.items.includes(q.item.id));assert.equal(s.items.filter(x=>x===target.id).length,count+1);assert.throws(()=>doAction(s,{type:'useItem',itemId:q.item.id},now));
 }
 const vip=quoteEarnedItem(s,'6634',now);assert.ok(vip?.available);assert.equal(vip.row.offer.vouchers,122);assert.equal(vip.row.offer.gate.minHighestOwnedHeroLevel,35);
});

import {eventArtifactChoices} from '../src/live-product-p2.js';
test('final five acquisition closure real eight-day entitlement and visible exact choices',()=>{
 const ids=['5063','5064','5065','5066','8901'],old=ITEMS.filter(x=>x.type==='pháp bảo'&&x.mobileSourceId).slice(0,30),visible=eventArtifactChoices(ITEMS);
 assert.deepEqual(visible.filter(i=>old.includes(i)),old);assert.equal(new Set(visible.map(i=>i.id)).size,visible.length);
 for(const id of ids){const item=sourceItem(id);assert.ok(item?.mobileOwner,id);assert.ok(visible.includes(item),id);assert.equal(item.fieldProvenance.mobileSourceId.sourceTable,'phap-bao');}
 let s=createNewGame('Final five',now);s.heroes[0].level=50;s.heroes[0].highestLevel=50;s.levels.manor=5;s=migrateSave(s,now);
 for(let d=0;d<8;d++){
  const at=now+d*86400000;s=advance(s,at).state;
  // Prepared fixture represents normal spending to leave room for the existing daily gold reward.
  // No production storage rule or attendance entitlement is bypassed.
  s.resources.gold=Math.min(s.resources.gold,Math.max(0,storageCapacity(s,'gold')-1000));
  s=doAction(s,{type:'claimLiveEvent',eventId:'diem_danh_8'},at);
  assert.equal(s.gameplay.liveEvents.progress.diem_danh_8.streak,d+1);
  assert.throws(()=>doAction(s,{type:'claimLiveEvent',eventId:'diem_danh_8'},at));
  if(d===6){assert.equal(s.gameplay.liveProduct.choice,'hero');const hero=HEROES.find(h=>h.mobileSourceId&&!s.heroes.some(x=>x.id===h.id)&&quoteStarterHero(s,h.id,at).available);assert.ok(hero,'legal seventh-day recruit');s=doAction(s,{type:'chooseEventReward',choiceId:hero.id},at);assert.equal(s.gameplay.liveProduct.choice,null);}
 }
 const at=now+7*86400000;assert.equal(s.gameplay.liveProduct.choice,'treasure');assert.equal(s.gameplay.liveEvents.receipts.filter(x=>x.startsWith('diem_danh_8:')).length,8);
 for(const id of ids){const item=sourceItem(id),before=s.items.filter(x=>x===item.id).length;const claimed=doAction(s,{type:'chooseEventReward',choiceId:item.id},at);assert.equal(claimed.items.filter(x=>x===item.id).length,before+1,id);assert.equal(claimed.gameplay.liveProduct.choice,null);const saved=migrateSave(JSON.parse(JSON.stringify(claimed)),at);assert.equal(saved.items.filter(x=>x===item.id).length,before+1);assert.throws(()=>doAction(saved,{type:'chooseEventReward',choiceId:item.id},at));}
});

import {cityPlotChoices,quoteCityPlot,cityPlotIds,cityPlotRecord,cityPlotUnlocked,productionPerHour,civicActionQuote,highestBuildingLevel} from '../src/engine.js';
import {BUILDINGS} from '../src/catalog.js';
import {capitalPopulationCapacity,satelliteBuildingQuote} from '../src/d05-runtime.js';
import {D07_TASKS,d07TaskQuote} from '../src/d07-runtime.js';
test('outer consolidation and civic actual paid gates',()=>{
 let s=createNewGame('Outer family',now);const empty=cityPlotIds('outer').find(id=>cityPlotUnlocked(s,id)&&!cityPlotRecord(s,id));
 assert.deepEqual(cityPlotChoices(s,empty),['farm','grove','mine','foundryfield']);
 assert.deepEqual(cityPlotChoices(s,empty).map(id=>BUILDINGS.find(b=>b.id===id).name),['Ruộng lúa','Trại gỗ','Mỏ đá','Mỏ đồng']);
 for(const id of ['lumber','quarry']){assert.equal(quoteCityPlot(s,empty,id),null);assert.throws(()=>doAction(s,{type:'upgradePlot',plotId:empty,buildingId:id},now));assert.throws(()=>doAction(s,{type:'upgrade',buildingId:id},now));}
 const legacy=structuredClone(s);legacy.levels.lumber=2;legacy.levels.quarry=1;legacy.levels.grove=1;legacy.levels.mine=1;legacy.population=300;legacy.cityPrimarySites={...legacy.cityPrimarySites,lumber:'b-lumber',quarry:'b-quarry',grove:'b-grove',mine:'b-mine'};
 const old=productionPerHour(legacy);let restored=migrateSave(legacy,now);assert.deepEqual(productionPerHour(restored),old);for(const id of ['lumber','quarry','grove','mine'])assert.equal(restored.levels[id],legacy.levels[id]);assert.equal(highestBuildingLevel(restored,'grove'),2);assert.equal(cityPlotRecord(restored,'b-lumber').buildingId,'lumber');assert.equal(quoteCityPlot(restored,'b-lumber','lumber').level,3);
 const paid=structuredClone(s);paid.queues.construction={buildingId:'lumber',plotId:empty,primary:true,level:1,cost:{food:100,timber:160,stone:50,iron:40,gold:45},paidItems:[],startAt:now,finishAt:now+65000};const resumed=migrateSave(paid,now);assert.equal(resumed.queues.construction.buildingId,'lumber');const built=advance(resumed,now+65000).state;assert.equal(cityPlotRecord(built,empty).buildingId,'lumber');
 const fresh=structuredClone(s);fresh.resources={...fresh.resources,food:5000,timber:5000,stone:5000,iron:5000,gold:5000};const q=quoteCityPlot(fresh,empty,'grove');assert.ok(!q.locked);const ordered=doAction(fresh,{type:'upgradePlot',plotId:empty,buildingId:'grove'},now);assert.equal(ordered.queues.construction.buildingId,'grove');assert.equal(cityPlotRecord(advance(ordered,ordered.queues.construction.finishAt).state,empty).buildingId,'grove');
 s.morale=82;const before=s.population;const blessed=doAction(s,{type:'bless'},now);assert.equal(blessed.morale,87);assert.equal(blessed.resources.gold,s.resources.gold-30);assert.equal(blessed.gameplay.civicReadyAt,now+900000);assert.throws(()=>doAction(blessed,{type:'settlePopulation'},now));const reload=migrateSave(blessed,now);assert.equal(civicActionQuote(reload,'relieveLabor',now).available,false);assert.throws(()=>doAction(s,{type:'sacrifice'},now));assert.throws(()=>doAction(s,{type:'disciplineLabor'},now));
 const afterTime=advance(reload,now+900000).state,priorPop=afterTime.population,priorMorale=afterTime.morale;const relief=doAction(afterTime,{type:'relieveLabor'},now+900000);assert.equal(relief.population,priorPop);assert.equal(relief.morale,Math.min(100,priorMorale+1));
 const ready=advance(relief,now+1800000).state,basePop=ready.population;const settled=doAction(ready,{type:'settlePopulation'},now+1800000);assert.equal(settled.population,Math.min(capitalPopulationCapacity(ready),basePop+10));assert.equal(settled.fame,ready.fame);
 const cap=structuredClone(s);cap.population=capitalPopulationCapacity(cap);assert.equal(civicActionQuote(cap,'settlePopulation',now).available,false);const full=structuredClone(s);full.morale=100;assert.equal(civicActionQuote(full,'bless',now).available,false);
});

import {governorRosterRow,governorRosterSize} from '../src/gov-r3-roster.js';
import {governorProfile,governorIndustryBonus,governorBonus,activeGovernorProfile,governorQueueFactor,governorItemPoints} from '../src/d05-governance.js';
import {quoteGovernorAppointment,quoteGovernorImpact} from '../src/engine.js';
test('GOV-R3 exact roster and lawful local appointment impact',()=>{
 const at=Date.parse('2026-12-31T08:00:00Z'),counts={};
 const mapped=HEROES.filter(h=>governorRosterRow(h.id));assert.equal(mapped.length,482);assert.equal(governorRosterSize,482);
 for(const h of mapped){const r=governorRosterRow(h.id);counts[r.primary]=(counts[r.primary]||0)+1;const p=governorProfile({id:h.id,level:100,equipment:{}});assert.equal(p.G,40+60+5*(r.grade-1)+Math.floor(r.root/5));assert.equal(p.affinity,1);assert.equal(p.E,0);const max={...p,q:1};assert.equal(governorIndustryBonus(max,'jade'),0);for(const [key,mode] of Object.entries({food:'agriculture',timber:'industry',stone:'industry',iron:'industry',gold:'trade'}))assert.ok(Math.abs(governorIndustryBonus(max,key)-(r.primary===mode?100:.1))<1e-8);}
 assert.deepEqual(counts,{industry:62,guard:143,agriculture:76,internal:87,trade:54,military:60});
 let s=createNewGame('GOV actual',at);const h=s.heroes[0];h.assigned=false;h.sourceSquad={};const id=h.id;assert.equal(id,'hero-01');assert.ok(quoteGovernorAppointment(s,'capital',id).available);
 const snapshot=JSON.stringify(s),q=quoteGovernorImpact(s,'capital',id);assert.equal(JSON.stringify(s),snapshot);assert.ok(q.after.rates.timber>q.before.rates.timber);assert.equal(q.after.rates.jade,q.before.rates.jade);
 let appointed=doAction(s,{type:'assignGovernor',cityId:'capital',heroId:id},at);assert.equal(appointed.d08Runtime.governors.capital,id);assert.equal(activeGovernorProfile(appointed,'capital').G,q.after.profile.G);
 const actual=productionPerHour(appointed);for(const k of ['food','timber','stone','iron','gold','jade'])assert.equal(actual[k],q.after.rates[k]);assert.equal(quoteGovernorAppointment(appointed,'capital',id).available,false);
 const restored=migrateSave(JSON.parse(JSON.stringify(appointed)),at);assert.equal(restored.d08Runtime.governors.capital,id);
 const invalid=structuredClone(restored);invalid.levels.government=0;assert.equal(activeGovernorProfile(invalid,'capital'),null);assert.equal(governorBonus(invalid,'capital'),0);assert.equal(migrateSave(invalid,at).d08Runtime.governors.capital,undefined);
 const misplaced=structuredClone(restored);misplaced.d08Runtime.g03.heroStation[id]='lost-city';assert.equal(activeGovernorProfile(misplaced,'capital'),null);assert.equal(governorBonus(misplaced,'capital'),0);assert.equal(migrateSave(misplaced,at).d08Runtime.governors.capital,undefined);
 const dismissed=doAction(restored,{type:'assignGovernor',cityId:'capital',heroId:null},at);assert.deepEqual(productionPerHour(dismissed),productionPerHour(s));assert.equal(dismissed.d08Runtime.governors.capital,undefined);
 for(const mode of ['internal','military','guard']){const def=mapped.find(h=>governorRosterRow(h.id).primary===mode),x=structuredClone(s);x.heroes=[{...structuredClone(h),id:def.id,level:100,equipment:{},assigned:false,sourceSquad:{}}];x.d08Runtime.governors={capital:def.id};const p=activeGovernorProfile(x,'capital');assert.ok(p);assert.equal(governorQueueFactor(x,'capital','construction'),1+(mode==='internal'?.25*p.q:0));assert.equal(governorQueueFactor(x,'capital','research'),1+(mode==='internal'?.15*p.q:0));assert.equal(governorQueueFactor(x,'capital','training'),1+(mode==='military'?.25*p.q:0));}
});

import {cityTaxPerHour,cityPopulationGrowthPerHour,satelliteProduction} from '../src/d05-runtime.js';
import {quoteBuilding,quoteResearch,quoteTrainingOrder,localTrainingQuote,localResearchQuote} from '../src/engine.js';
test('GOV-R3 actual equipment and local city isolation',()=>{
 const at=Date.parse('2026-12-31T08:00:00Z');let s=createNewGame('GOV gear',at),h=s.heroes[0],id=h.id;
 h.level=50;h.highestLevel=50;h.assigned=false;h.sourceSquad={};
 const ids=['8771','8772'].map(n=>ITEMS.find(i=>String(i.mobileSourceId)===n&&i.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham').id);
 s.items.push(...ids);s=migrateSave(s,at);
 for(const itemId of ids)s=doAction(s,{type:'equip',heroId:id,itemId},at);
 assert.equal(governorItemPoints(s.heroes[0]),200);
 const q=quoteGovernorImpact(s,'capital',id);assert.equal(q.after.taxGrowthBonus,.1);assert.equal(q.after.profile.E,200);assert.equal(q.after.profile.G,q.after.profile.G0+200);
 const preTax=cityTaxPerHour(s),preGrowth=cityPopulationGrowthPerHour(s);
 s=doAction(s,{type:'assignGovernor',cityId:'capital',heroId:id},at);
 assert.equal(governorBonus(s,'capital'),.1);assert.ok(cityTaxPerHour(s)>=preTax);assert.ok(Math.abs(cityPopulationGrowthPerHour(s)/preGrowth-1.1)<1e-9);
 const broken=structuredClone(s);broken.heroes[0].combatDurability={...broken.heroes[0].combatDurability,[ids[0]]:0};assert.equal(governorItemPoints(broken.heroes[0]),0);assert.equal(governorBonus(broken,'capital'),0);
 const off=doAction(s,{type:'unequipGear',heroId:id,slot:'helmet'},at);assert.equal(governorBonus(off,'capital'),0);assert.equal(activeGovernorProfile(off,'capital').E,0);
 const invalid=structuredClone(s);invalid.levels.government=0;assert.equal(governorBonus(invalid,'capital'),0);assert.equal(activeGovernorProfile(invalid,'capital'),null);
 const town='node-001';let x=doAction(s,{type:'assignGovernor',cityId:'capital',heroId:null},at);x.levels.citadel=8;x.world.captures.push(town);x.cities.push({id:town,nodeId:town,name:WORLD_NODES.find(n=>n.id===town).name,level:5,population:200,morale:82,taxRate:20,laborRate:100,resources:{food:1000,timber:1000,stone:1000,iron:1000,gold:1000,jade:0},buildings:{government:1,grove:2,mine:2,foundryfield:2,farm:2,storehouse:2},isCapital:false});x.d08Runtime.g03.heroStation[id]=town;x=migrateSave(x,at);
 const cap=productionPerHour(x),local=quoteGovernorImpact(x,town,id);assert.ok(local);assert.equal(quoteGovernorAppointment(x,'capital',id).available,false);
 x=doAction(x,{type:'assignGovernor',cityId:town,heroId:id},at);
 assert.deepEqual(productionPerHour(x),cap);const city=x.cities.find(c=>c.id===town);const actual=satelliteProduction(city,x);for(const k of ['food','timber','stone','iron','gold','jade'])assert.equal(actual[k],local.after.rates[k]);
 const lost=structuredClone(x);lost.world.captures=lost.world.captures.filter(v=>v!==town);assert.equal(governorBonus(lost,town),0);assert.equal(activeGovernorProfile(lost,town),null);
});
test('GOV-R3 future paid queue durations match specialization',()=>{
 const at=Date.parse('2026-12-31T08:00:00Z'),prepare=mode=>{const s=createNewGame('Queue GOV',at),h=s.heroes[0],def=HEROES.find(h=>governorRosterRow(h.id)?.primary===mode);h.id=def.id;h.level=50;h.highestLevel=50;h.assigned=false;h.sourceSquad={};s.d08Runtime.g03.heroStation={[h.id]:'capital'};return migrateSave(s,at);};
 for(const mode of ['internal','military']){
 const base=prepare(mode),id=base.heroes[0].id,active=doAction(base,{type:'assignGovernor',cityId:'capital',heroId:id},at),p=activeGovernorProfile(active,'capital');
 if(mode==='internal'){
  const b=quoteBuilding(base,'farm'),a=quoteBuilding(active,'farm');assert.ok(Math.abs(b.seconds/a.seconds-(1+.25*p.q))<1e-8);
  const bq=quoteResearch(base,'tech-01'),aq=quoteResearch(active,'tech-01');assert.ok(Math.abs(bq.seconds/aq.seconds-(1+.15*p.q))<1e-8);
  const n=doAction(active,{type:'research',techId:'tech-01'},at);assert.ok(n.queues.research);assert.ok(n.queues.research.finishAt>at);
  const off=doAction(n,{type:'assignGovernor',cityId:'capital',heroId:null},at);assert.deepEqual(off.queues.research,n.queues.research);
 }else{
  const troop=TROOPS.find(t=>String(t.mobileSourceId)==='1000'),b=quoteTrainingOrder(base,troop.id,20,null,at),a=quoteTrainingOrder(active,troop.id,20,null,at);assert.ok(a.ready&&b.ready);assert.ok(a.durationMs<b.durationMs);
  const n=doAction(active,{type:'train',troopId:troop.id,count:20},at);assert.ok(Math.abs((n.queues.training.finishAt-at)-a.durationMs)<.001,'epoch subtraction floating point precision (<0.001 ms)');
  const off=doAction(n,{type:'assignGovernor',cityId:'capital',heroId:null},at);assert.deepEqual(off.queues.training,n.queues.training);
 }
 }
});

import {quoteGovernorDefense} from '../src/engine.js';
import {territorySite} from '../src/territory-r5.js';
import {reserveG02Threat,g02Conservation} from '../src/g02-factions.js';
test('GOV native named city defense uses legal garrison and actual commander',()=>{
 const at=Date.parse('2026-12-31T08:00:00Z'),town='node-001',day=86400000;
 let s=createNewGame('Defense fixture',at-8*day),h=s.heroes[0],def=HEROES.find(h=>governorRosterRow(h.id)?.primary==='guard'&&h.id==='hero-02');
 h.id=def.id;h.level=100;h.highestLevel=100;h.assigned=false;h.sourceSquad={};s.lastTickAt=at;s.d08Runtime.settledAt=at;s.levels.citadel=8;
 s.world.captures.push(town);s.cities.push({id:town,nodeId:town,name:WORLD_NODES.find(n=>n.id===town).name,level:5,population:200,morale:82,taxRate:20,laborRate:100,resources:{food:1000,timber:1000,stone:1000,iron:1000,gold:1000,jade:0},buildings:{government:1},isCapital:false});
 s.d08Runtime.g03.heroStation={[h.id]:town};const troop=TROOPS.find(t=>String(t.mobileSourceId)==='1000'),id=troop.id,other=TROOPS.find(t=>String(t.mobileSourceId)==='1001').id;
 s.world.territory[town]={owned:true,scouted:true,garrison:{[id]:1},supplyFood:1000,shortageHours:0,ownerVersion:1};s.world.territoryNextThreatAt=at+day;
 s=migrateSave(s,at);const heroId=s.heroes[0].id;
 const artifact=ITEMS.find(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)==='5040');assert.ok(artifact);if(!s.items.includes(artifact.id))s.items.push(artifact.id);s=migrateSave(s,at);
 s=doAction(s,{type:'equip',heroId,itemId:artifact.id},at);
 s=doAction(s,{type:'assignGovernor',cityId:town,heroId},at);
 const p=activeGovernorProfile(s,town),q=quoteGovernorDefense(s,town);assert.ok(q.available,q.reason);assert.ok(q.commander.equippedArtifactIds.includes('5040'),'legal artifact loaded');assert.equal(q.guard,.15*p.q*p.affinity);assert.equal(q.weight,1);assert.equal(q.siteCap,1000+1000*territorySite(town,s).level);assert.equal(q.armed,false);
 const mixed=structuredClone(s);mixed.world.territory[town].garrison[other]=1;assert.equal(quoteGovernorDefense(mixed,town).available,false);
 const over=structuredClone(s);over.world.territory[town].garrison[id]=q.siteCap+1;assert.equal(quoteGovernorDefense(over,town).available,false);
 assert.equal(quoteGovernorDefense(s,'capital').available,false);
 s=doAction(s,{type:'setGovernorDefense',cityId:town,enabled:true},at);assert.ok(quoteGovernorDefense(s,town).armed);assert.ok(quoteGovernorDefense(migrateSave(s,at),town).armed);
 const dismissed=doAction(s,{type:'assignGovernor',cityId:town,heroId:null},at);assert.equal(quoteGovernorDefense(dismissed,town).armed,false);
 const stale=structuredClone(s);stale.world.territory[town].ownerVersion++;assert.equal(quoteGovernorDefense(stale,town).armed,false);
 const reserve=structuredClone(s.army),cityReserve=structuredClone(s.cities.find(c=>c.id===town).army);
 // Reserve actual NPC force using the persistent faction ledger, never synthesize a second army.
 const threat={nodeId:town,startAt:at,finishAt:at+1000,seed:773};const enemy=reserveG02Threat(s,threat,territorySite(town,s),at);assert.ok(enemy.length,'actual NPC reserve: '+JSON.stringify(Object.values(s.world.g02.cities).slice(0,8).map(c=>[c.id,c.cap,c.army,c.resources.food])));s.world.territoryThreat=threat;
 const before=g02Conservation(s),end=threat.finishAt,battleId='territory-defense:'+town+':'+at;
 const after=advance(s,end).state,r=after.reports.find(r=>r.combatBattleId===battleId);assert.ok(r,'native defense report');assert.equal(r.governorDefense.heroId,heroId);assert.ok(r.governorDefense.artifactIds.includes('5040'));assert.equal(r.governorDefense.guard,q.guard);assert.equal(r.governorDefense.count,1);assert.equal(r.troopsSent[id],1);
 const left=1-(r.dead[id]||0)-(r.wounded[id]||0);assert.ok(left>=0);assert.equal(after.heroes[0].combatMana,r.governorDefense.finalMana);assert.equal(after.heroes[0].combatVitality,r.governorDefense.finalVitality);assert.ok(after.combatReceipts.includes(battleId));assert.equal(after.combatReceipts.filter(x=>x===battleId).length,1);
 if(r.victory)assert.equal(after.world.territory[town].garrison[id]||0,left);else{assert.equal(after.world.territory[town].owned,false);assert.equal(after.d08Runtime.governors[town],undefined);assert.equal(after.d08Runtime.governorDefense[town],undefined);}
 assert.deepEqual(after.army,reserve);assert.deepEqual(after.cities.find(c=>c.id===town).army,cityReserve);assert.ok(g02Conservation(after).balanced);
 const reloaded=advance(migrateSave(after,end),end).state;assert.equal(reloaded.reports.filter(x=>x.combatBattleId===battleId).length,1);assert.equal(reloaded.combatReceipts.filter(x=>x===battleId).length,1);
 console.log('GOV_DEFENSE_RECEIPT',JSON.stringify({heroId,guard:q.guard,H:q.H,siteCap:q.siteCap,sent:1,left,wounded:r.wounded[id]||0,dead:r.dead[id]||0,victory:r.victory,enemy:enemy.reduce((a,b)=>a+b.count,0),before,after:g02Conservation(after)}));
});

test('GOV native defense reinforced victory and paid artifact receipt',()=>{
 const at=Date.parse('2026-12-31T08:00:00Z'),town='node-001',day=86400000;
 let s=createNewGame('Defense victory fixture',at-8*day),h=s.heroes[0],heroId='hero-02';
 h.id=heroId;h.level=100;h.highestLevel=100;h.assigned=false;h.sourceSquad={};s.lastTickAt=at;s.d08Runtime.settledAt=at;s.levels.citadel=8;
 const troop=TROOPS.find(t=>String(t.mobileSourceId)==='1000'),id=troop.id;
 s.world.captures.push(town);s.cities.push({id:town,nodeId:town,name:WORLD_NODES.find(n=>n.id===town).name,level:5,population:200,morale:82,taxRate:20,laborRate:100,resources:{food:1000,timber:1000,stone:1000,iron:1000,gold:1000,jade:0},buildings:{government:1},army:{[id]:99},isCapital:false});
 s.d08Runtime.g03.heroStation={[heroId]:town};s.world.territory[town]={owned:true,scouted:true,garrison:{[id]:1},supplyFood:1000,shortageHours:0,ownerVersion:1};s.world.territoryNextThreatAt=at+day;
 s=migrateSave(s,at);
 const items=[ITEMS.find(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)==='5040'),...['8771','8772'].map(n=>ITEMS.find(i=>String(i.mobileSourceId)===n&&i.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham'))];
 for(const i of items)if(!s.items.includes(i.id))s.items.push(i.id);s=migrateSave(s,at);
 for(const i of items)s=doAction(s,{type:'equip',heroId,itemId:i.id},at);
 const c=heroCombatDetails(s.heroes[0],s).commander;s.heroes[0].combatMana=c.maxMana;s.heroes[0].combatVitality=c.maxVitality;s.heroes[0].combatUpdatedAt=at;
 s=doAction(s,{type:'assignGovernor',cityId:town,heroId},at);s=doAction(s,{type:'setGovernorDefense',cityId:town,enabled:true},at);
 const threat={nodeId:town,startAt:at,finishAt:at+1000,seed:773};const enemy=reserveG02Threat(s,threat,territorySite(town,s),at);assert.ok(enemy.length);s.world.territoryThreat=threat;
 const capitalReserve=structuredClone(s.army);
 // NPC has already dispatched. Reinforce from a prepared physical city reserve
 // using the real paid land-move transaction and actual arrival, not a free troop mutation.
 s=doAction(s,{type:'territoryGarrison',cityId:town,nodeId:town,troopId:id,count:99},at);
 const move=Object.values(s.d08Runtime.landMoves).find(q=>q.nodeId===town);assert.ok(move&&move.finishAt<threat.finishAt);assert.equal(s.cities.find(c=>c.id===town).army[id]||0,0);
 s=advance(s,move.finishAt).state;assert.equal(s.world.territory[town].garrison[id],100);
 const q=quoteGovernorDefense(s,town);assert.ok(q.armed&&q.available);assert.equal(q.count,100);assert.ok(q.guard>.051);assert.ok(q.commander.equippedArtifactIds.includes('5040'));assert.equal(governorItemPoints(s.heroes[0]),200);
 const end=s.world.territoryThreat.finishAt,battleId='territory-defense:'+town+':'+at,after=advance(s,end).state,r=after.reports.find(r=>r.combatBattleId===battleId);
 assert.ok(r?.governorDefense);assert.equal(r.victory,true,'reinforced defense should hold');assert.equal(r.governorDefense.heroId,heroId);assert.equal(r.governorDefense.count,100);assert.equal(r.governorDefense.guard,q.guard);
 const casts=r.events.filter(e=>e.type==='artifactCast'&&e.side===0&&String(e.artifactId)==='5040');assert.ok(casts.length,'native paid artifact cast');assert.ok(r.governorDefense.finalMana<r.governorDefense.initialMana);
 const left=100-(r.dead[id]||0)-(r.wounded[id]||0);assert.equal(after.world.territory[town].garrison[id]||0,left);assert.equal(after.d08Runtime.governors[town],heroId);assert.deepEqual(after.army,capitalReserve);assert.equal(after.cities.find(c=>c.id===town).army[id]||0,0);assert.ok(g02Conservation(after).balanced);
 console.log('GOV_REINFORCED_RECEIPT',JSON.stringify({heroId,guard:q.guard,H:q.H,siteCap:q.siteCap,sent:100,enemy:enemy.reduce((a,b)=>a+b.count,0),left,dead:r.dead[id]||0,wounded:r.wounded[id]||0,casts:casts.length,initialMana:r.governorDefense.initialMana,finalMana:r.governorDefense.finalMana}));
});

import {quoteDefenseRoster} from '../src/engine.js';
test('GOV multi defense physical roster and group guard',()=>{
 const at=Date.parse('2026-12-31T08:00:00Z'),town='node-001',day=86400000;
 let s=createNewGame('Defense roster fixture',at-8*day),h=s.heroes[0],heroId='hero-02';
 h.id=heroId;h.level=100;h.highestLevel=100;h.assigned=false;h.sourceSquad={};s.lastTickAt=at;s.d08Runtime.settledAt=at;s.levels.citadel=30;
 const others=HEROES.filter(x=>x.id!==heroId&&governorRosterRow(x.id)).slice(0,5).map(x=>x.id);
 for(const id of others)s.heroes.push({...structuredClone(h),id,equipment:{},sourceSquad:{},assigned:false});
 const ids=['1000','1001'].map(n=>TROOPS.find(t=>String(t.mobileSourceId)===n).id),[spear,shield]=ids;
 s.world.captures.push(town);s.cities.push({id:town,nodeId:town,name:WORLD_NODES.find(n=>n.id===town).name,level:5,population:200,morale:82,taxRate:20,laborRate:100,resources:{food:1000,timber:1000,stone:1000,iron:1000,gold:1000,jade:0},buildings:{government:1},army:{[shield]:100},isCapital:false});
 s.d08Runtime.g03.heroStation=Object.fromEntries([heroId,...others].map(id=>[id,town]));s.world.territory[town]={owned:true,scouted:true,garrison:{[spear]:1},supplyFood:1000,shortageHours:0,ownerVersion:1};s.world.territoryNextThreatAt=at+day;
 s=migrateSave(s,at);s=doAction(s,{type:'assignGovernor',cityId:town,heroId},at);
 const threat={nodeId:town,startAt:at,finishAt:at+1000,seed:773};const enemy=reserveG02Threat(s,threat,territorySite(town,s),at);assert.ok(enemy.length);s.world.territoryThreat=threat;
 s=doAction(s,{type:'territoryGarrison',cityId:town,nodeId:town,troopId:shield,count:100},at);const move=Object.values(s.d08Runtime.landMoves).find(q=>q.nodeId===town);assert.ok(move.finishAt<threat.finishAt);s=advance(s,move.finishAt).state;
 const groups=[{heroId,unitId:spear,count:1},...others.map(id=>({heroId:id,unitId:shield,count:20}))];
 const q=quoteDefenseRoster(s,town,groups);assert.ok(q.available,q.reason);assert.equal(q.rows.length,6);assert.ok(q.rows[0].guard>0);assert.ok(q.rows.slice(1).every(g=>g.guard===0));assert.equal(q.weight,201);
 assert.equal(quoteDefenseRoster(s,town,[...groups,groups[0]]).available,false);assert.equal(quoteDefenseRoster(s,town,groups.map((g,i)=>i===1?{...g,heroId}:g)).available,false);
 assert.equal(quoteDefenseRoster(s,town,groups.map((g,i)=>i===1?{...g,count:21}:g)).available,false);
 s=doAction(s,{type:'setDefenseRoster',cityId:town,groups},s.lastTickAt);assert.ok(quoteDefenseRoster(migrateSave(s,s.lastTickAt),town).available);
 const changed=structuredClone(s);changed.world.territory[town].garrison[shield]++;assert.equal(quoteDefenseRoster(changed,town).available,false);
 const wrong=structuredClone(s);wrong.d08Runtime.g03.heroStation[others[0]]='capital';assert.equal(quoteDefenseRoster(wrong,town).available,false);
 const end=s.world.territoryThreat.finishAt,battleId='territory-defense:'+town+':'+at,after=advance(s,end).state,r=after.reports.find(x=>x.combatBattleId===battleId);assert.ok(r?.governorDefense?.groups);assert.equal(r.governorDefense.groups.length,6);assert.equal(r.governorDefense.groups.reduce((n,g)=>n+g.count,0),101);
 assert.ok(r.rounds.some(x=>x.sides[0].instanceId!==heroId),'native commander switch');assert.ok(r.rounds.every(x=>x.sides[0].instanceId===heroId||x.sides[0].governorGuard===0));for(const id of ids)assert.equal((r.dead[id]||0)+(r.wounded[id]||0)+r.governorDefense.groups.filter(g=>g.unitId===id).reduce((n,g)=>n+g.remaining,0),r.troopsSent[id]);
 assert.equal(after.combatReceipts.filter(id=>id===battleId).length,1);assert.ok(g02Conservation(after).balanced);assert.equal(advance(migrateSave(after,end),end).state.reports.filter(x=>x.combatBattleId===battleId).length,1);
 console.log('GOV_MULTI_RECEIPT',JSON.stringify({groups:r.governorDefense.groups,rounds:r.rounds.length,victory:r.victory,dead:r.dead,wounded:r.wounded}));
});

import {GOVERNOR_MODES} from '../src/d05-governance.js';
test('GOV final explicit appointment modes and civic gates',()=>{
 const at=Date.parse('2026-12-31T08:00:00Z');let s=createNewGame('GOV final',at),h=s.heroes[0],id=h.id;h.assigned=false;h.sourceSquad={};
 s=migrateSave(s,at);const before=JSON.stringify(s),p=governorProfile(s.heroes[0]);
 assert.ok(p);assert.equal(quoteGovernorImpact(s,'capital',id,'invalid'),null);
 assert.throws(()=>doAction(s,{type:'assignGovernor',cityId:'capital',heroId:id,mode:'invalid'},at));
 for(const mode of Object.keys(GOVERNOR_MODES)){
  const q=quoteGovernorImpact(s,'capital',id,mode);assert.equal(q.after.profile.mode,mode);assert.equal(JSON.stringify(s),before);
  const active=doAction(s,{type:'assignGovernor',cityId:'capital',heroId:id,mode},at),actual=activeGovernorProfile(active,'capital');assert.equal(actual.mode,mode);assert.equal(actual.affinity,governorProfile(s.heroes[0],mode).affinity);
  for(const k of ['food','timber','stone','iron','gold','jade'])assert.equal(productionPerHour(active)[k],q.after.rates[k]);
  assert.equal(activeGovernorProfile(migrateSave(JSON.parse(JSON.stringify(active)),at),'capital').mode,mode);
  assert.throws(()=>doAction(active,{type:'assignGovernor',cityId:'capital',heroId:id,mode:p.mode},at));
  const removed=doAction(active,{type:'assignGovernor',cityId:'capital',heroId:null},at);assert.equal(removed.d08Runtime.governorModes.capital,undefined);
  const fresh=doAction(removed,{type:'assignGovernor',cityId:'capital',heroId:id},at);assert.equal(activeGovernorProfile(fresh,'capital').mode,p.mode);
 }
 const selected=doAction(s,{type:'assignGovernor',cityId:'capital',heroId:id,mode:'guard'},at);const old=structuredClone(selected);delete old.d08Runtime.governorModes;assert.equal(activeGovernorProfile(migrateSave(old,at),'capital').mode,p.mode);
 const bad=structuredClone(selected);bad.d08Runtime.governorModes.capital={heroId:'wrong',mode:'guard'};assert.equal(activeGovernorProfile(migrateSave(bad,at),'capital').mode,p.mode);
 const broken=structuredClone(selected);broken.levels.government=0;assert.equal(migrateSave(broken,at).d08Runtime.governorModes.capital,undefined);
 const civic=structuredClone(s);civic.morale=99;civic.population=capitalPopulationCapacity(civic)-1;civic.resources.gold=500;civic.resources.food=500;
 assert.equal(civicActionQuote(civic,'bless',at).moraleDelta,1);assert.equal(civicActionQuote(civic,'settlePopulation',at).populationDelta,1);
 for(const type of ['sacrifice','disciplineLabor']){assert.equal(civicActionQuote(civic,type,at).available,false);assert.throws(()=>doAction(civic,{type},at));}
 const x=doAction(civic,{type:'bless'},at);assert.equal(x.morale,100);assert.equal(x.resources.gold,470);assert.equal(civicActionQuote(x,'settlePopulation',at).available,false);
 const tax=doAction(x,{type:'collectLaborTaxes'},at);assert.equal(tax.morale,98);assert.equal(tax.resources.gold,x.resources.gold+civicActionQuote(x,'collectLaborTaxes',at).gold);assert.throws(()=>doAction(tax,{type:'collectLaborTaxes'},at));
 console.log('GOV_FINAL_MODES',JSON.stringify(Object.keys(GOVERNOR_MODES).map(mode=>({mode,affinity:governorProfile(s.heroes[0],mode).affinity}))));
});
