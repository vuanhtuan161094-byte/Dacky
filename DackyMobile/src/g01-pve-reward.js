import {endlessProgress,endlessReward} from './combat/endgame-r6.js';
import {bagFits,copiesOf} from './inventory-d04.js';
// LOCAL G01 reward settlement only. No changes to combat, encounter or source loot.
import {G01_POLICY as P} from './g01-pve-reward-data.js';
import {ITEMS,HEROES} from './catalog.js';
import {d04Gear} from './d04-runtime.js';
import {d08Item} from './d08-content-runtime.js';
import {PVE_TROOPS} from './pve-campaign.js';
import {equipmentSlot,mountEligibilityReason} from './gameplay-p15.js';
import {actualHuntSetBonus} from './e02-equipment-plan.js';
const bySource=new Map(ITEMS.filter(i=>i.mobileSourceId!=null).map(i=>[String(i.mobileSourceId),i]));
const byId=new Map(ITEMS.map(i=>[i.id,i]));
const gearIds=new Set(P.gearIds),artifactIds=new Set(P.artifactIds),matIds=new Set(P.materialIds);
const allowed=new Set([...gearIds,...artifactIds,...matIds]);
const pop=new Map(PVE_TROOPS.map(t=>[t.id,t.population]));
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const int=n=>Math.max(0,Math.floor(Number(n)||0));
const dayOf=now=>Math.floor(now/86400000);
const own=(o,k)=>Object.hasOwn(o,k);
const count=(s,id)=>s.items.filter(x=>x===id).length;
const gearItem=id=>{const i=byId.get(id);return !!i&&gearIds.has(String(i.mobileSourceId));};
const category=node=>node?.endlessKind??(node?.id?.startsWith('elfland:')?'mountain':node?.id?.startsWith('advanced:')?'boss':node?.buzhouFloor?'buzhou':null);
// E01 local endgame targeting: only prefer candidates already in the legal G01
// quality/level/occupation pool. Never join Legacy equipment IDs to Mobile IDs.
const E01_SLOTS=[
 {label:'Vũ khí',slots:['Vũ Khí']},
 {label:'Mũ / Giáp',slots:['Mũ','Giáp']},
 {label:'Tay / Đai / Giày',slots:['Tay','Đai','Giày']},
 {label:'Cổ Khí',slots:['Cổ Khí']},
 {label:'Cấm Khí / Ngựa',slots:['Cấm Khí','Ngựa']}
];
const E01_STATS=[
 {label:'Công kích',target:'personal.physicalAttack.flat'},
 {label:'Phòng thủ',target:'personal.defense.flat'},
 {label:'Vũ lực',target:'hero.dungVu.flat'},
 {label:'Đạo pháp',target:'hero.daoPhap.flat'},
 {label:'Thể lực',target:'hero.theLuc.flat'}
];
export function endgameRewardFocus(node){
 const id=String(node?.id||''),boss=/^advanced:(\d+)$/.exec(id);
 if(boss){
  const n=Number(boss[1]);if(n<1||n>25)return null;
  const slot=E01_SLOTS[(n-1)%5],stat=E01_STATS[Math.floor((n-1)/5)];
  return {id,slot:slot.label,slots:[...slot.slots],stat:stat.label,target:stat.target};
 }
 const gate=Number(node?.buzhouFloor);
 if(id==='buzhou:'+gate&&Number.isInteger(gate)&&gate>=1&&gate<=5){
  const slot=E01_SLOTS[gate-1],stat=E01_STATS[gate-1];
  return {id,slot:slot.label,slots:[...slot.slots],stat:stat.label,target:stat.target};
 }
 return null;
}
export function focusedGearCandidates(choices,focus){
 if(!focus)return choices;
 const slots=choices.filter(x=>focus.slots.includes(x.g.slot));
 if(!slots.length)return choices;
 const matches=slots.filter(x=>(x.g.sourceStats||[]).some(t=>t.target===focus.target&&Number(t.value)>0));
 return matches.length?matches:slots;
}
// Relative chance of ANY G01 item on a repeat mountain win. No quality or
// daily-cap changes. An old dispatch without this snapshot receives base odds.
export function g01CategoryWeights(kind,first,party=[]){
 const base=P.category[kind+(first?'First':'Repeat')];
 if(!base)return null;
 const bonus=kind==='mountain'&&!first?Math.max(0,...party.map(h=>[.05,.10,.15,.30,.35].includes(h.dropBonus)?h.dropBonus:0)):0;
 if(!bonus)return [...base];
 const total=base.slice(0,3).reduce((a,b)=>a+b,0),scale=Math.min(1+bonus,100/total);
 const result=base.slice(0,3).map(w=>Math.round(w*scale*1e10)/1e10);
 if(scale===100/total)result[2]=Math.round((100-result[0]-result[1])*1e10)/1e10;
 const none=scale===100/total?0:Math.max(0,Math.round((100-result.reduce((n,w)=>n+w,0))*1e10)/1e10);
 return [...result,none];
}
export function effectiveGateQuality(gate,tier){
 const maxQ=tier.reduce((v,n,i)=>n>0?i:v,0),weights=tier.map(()=>0);
 gate.forEach((w,i)=>{weights[Math.min(i,maxQ)]+=w});
 return weights;
}
const fresh=()=>({version:P.version,daily:{day:-1,mountain:0,boss:0,nodes:{}},first:{},receipts:{},boundBag:{},boundEquipped:{}});
function ledger(s){const d=s.d08Runtime??={};return d.g01Loot??=fresh();}
const readLedger=s=>s.d08Runtime?.g01Loot||fresh();
const validRow=x=>x&&allowed.has(String(x.sourceId))&&bySource.get(String(x.sourceId))?.id===x.itemId&&!d08Item(x.sourceId)?.hold&&Number.isSafeInteger(x.qty)&&x.qty>=1&&x.qty<=8&&x.bound===gearIds.has(String(x.sourceId));
export function normalizeLocalPveLoot(s){
 const raw=s.d08Runtime?.g01Loot;if(!raw)return s;
 const r=ledger(s);r.version=P.version;r.first=dict(r.first);r.receipts=dict(r.receipts);
 const d=dict(r.daily);r.daily={day:Number.isSafeInteger(d.day)?d.day:-1,mountain:Math.min(P.daily.mountain,int(d.mountain)),boss:Math.min(P.daily.boss,int(d.boss)),nodes:dict(d.nodes)};
 const bag={};for(const [id,n] of Object.entries(dict(r.boundBag)))if(gearItem(id)){const v=Math.min(count(s,id),int(n));if(v)bag[id]=v;}r.boundBag=bag;
 const eq={};for(const h of s.heroes||[]){const old=dict(r.boundEquipped?.[h.id]),slots={};for(const [slot,id] of Object.entries(h.equipment||{}))if(id&&gearItem(id)&&old[slot]===id)slots[slot]=id;if(Object.keys(slots).length)eq[h.id]=slots;}r.boundEquipped=eq;
 return s;
}
export function g01BoundBagCount(s,id){return Math.min(count(s,id),int(readLedger(s).boundBag?.[id]));}
export function g01UnboundBagCount(s,id){return count(s,id)-g01BoundBagCount(s,id);}
export function g01BoundEquipment(s,heroId,slot,id){return readLedger(s).boundEquipped?.[heroId]?.[slot]===id&&!!id;}
export function moveG01BindingOnEquip(s,hero,slot,itemId,selectedBound=null){
 if(!s.d08Runtime?.g01Loot&&!gearItem(itemId))return;
 const r=ledger(s),slots=r.boundEquipped[hero.id]??={},old=hero.equipment?.[slot],incoming=selectedBound===null?g01BoundBagCount(s,itemId)>0:selectedBound;
 // The legacy bag stores fungible definition IDs. Equip a bound copy first,
 // sell only an unbound copy; maintain exact quantities and the equipped slot.
 if(incoming){const n=int(r.boundBag[itemId])-1;if(n)r.boundBag[itemId]=n;else delete r.boundBag[itemId];}
 if(old&&slots[slot]===old)r.boundBag[old]=int(r.boundBag[old])+1;
 delete slots[slot];if(incoming)slots[slot]=itemId;
}
export function g01RewardContext(s,node,commanderIds,allocation=null){
 const kind=category(node);if(!kind)return null;
 const population=kind==='mountain'?(node.enemy?.formation||[]).reduce((a,x)=>a+int(x.count)*(Number(pop.get(x.unitId))||1),0):null;
 const band=kind==='mountain'?P.bands.find(b=>b.popMax===null||population<=b.popMax):null;
 const difficulty=Math.max(1,int(node.level),band?.hi||0);
 const party=(commanderIds||[]).map((id,i)=>{
  const h=s.heroes.find(x=>x.id===id),def=HEROES.find(x=>x.id===id);
  if(!h||!def||h.combatVitality===0||allocation&&!(allocation[i]||[]).some(t=>Number(t.count)>0))return null;
  return {id,level:Math.max(1,int(h.level)),occupation:def.mobileOccupation||null,...(kind==='mountain'?{dropBonus:actualHuntSetBonus(h)}:{}),...(h.deified?{deified:true}:{}),...(h.ascended||h.ascensionCount>0?{ascended:true}:{})};
 }).filter(Boolean);
 return {version:P.version,nodeId:node.id,kind,difficulty,population,party,...(node.endlessTier?{endlessTier:node.endlessTier}:{}),...(kind==='boss'?{endgameRoute:bossEndgameRoute(s,node)}:{})};
}
// E03 local repeat-Boss gear only. Original encounter, first clear, artifact
// and material tiers remain untouched; use already-earned distinct clears.
export function bossEndgameRoute(s,node){
 const n=Number(/^advanced:(\d+)$/.exec(String(node?.id||''))?.[1]);
 if(!Number.isInteger(n)||n<16||n>25)return null;
 const tier=n<=19?{min:81,max:90,requiredWins:10}:n<=22?{min:91,max:100,requiredWins:15}:{min:101,max:108,requiredWins:20};
 const wins=Object.entries(s.world?.pveWins||{}).filter(([id,v])=>v===true&&/^advanced:(?:[1-9]|1\d|2[0-5])$/.test(id)).length;
 return {...tier,wins,priorClear:s.world?.pveWins?.[node.id]===true};
}
export function endgameGearBand(ctx,first){
 const route=ctx.endgameRoute;
 if(first||ctx.kind!=='boss'||!route?.priorClear||route.wins<route.requiredWins)return null;
 const max=Math.min(route.max,Math.max(0,...ctx.party.map(h=>h.level)));
 return max>=route.min?{min:route.min,max}:null;
}
function levelFor(ctx){return Math.min(150,ctx.difficulty,Math.max(0,...ctx.party.map(h=>h.level)));}
const tierFor=L=>P.bands.find(b=>L<=b.hi)||P.bands.at(-1);
function dailyView(s,now){const r=readLedger(s),day=dayOf(now);return r.daily?.day===day?r.daily:{day,mountain:0,boss:0,nodes:{}};}
function pendingCounts(r){let ordinary=0,buzhou=0;for(const x of Object.values(r.receipts||{}))if(x?.status==='PENDING'){if(x.kind==='buzhou')buzhou++;else ordinary++;}return {ordinary,buzhou};}
export function g01RewardBudget(s,now=s.lastTickAt){const d=dailyView(s,now),pending=pendingCounts(readLedger(s));return {day:d.day,mountain:Math.max(0,P.daily.mountain-int(d.mountain)),boss:Math.max(0,P.daily.boss-int(d.boss)),pending};}
export function g01LootPreview(s,node,commanderIds,now=s.lastTickAt){
 const ctx=g01RewardContext(s,node,commanderIds);if(!ctx)return null;const L=levelFor(ctx),r=readLedger(s),b=g01RewardBudget(s,now),first=!own(r.first,node.id);
 const gate=P.buzhou.find(x=>x.gate===(node.buzhouFloor??(node.endlessKind==='buzhou'?5:null))),tier=tierFor(Math.max(1,L));
 return {kind:ctx.kind,level:L,difficulty:ctx.difficulty,population:ctx.population,first,remaining:ctx.kind==='buzhou'?null:b[ctx.kind],pendingFull:ctx.kind==='buzhou'?b.pending.buzhou>=P.pendingBuzhou:b.pending.ordinary>=P.pendingOrdinary,alreadyToday:own(dailyView(s,now).nodes||{},node.id),category:gate?null:g01CategoryWeights(ctx.kind,first,ctx.party),quality:gate?effectiveGateQuality(gate.quality,tier.quality):tier.quality,focus:endgameRewardFocus(node),endgameRoute:ctx.endgameRoute??null,endgameBand:endgameGearBand(ctx,first),gateBonus:gate?gate.bonus.map(([id,qty])=>itemRow(id,qty)):[]};
}
function rng(key){let x=2166136261;for(const c of key){x^=c.charCodeAt(0);x=Math.imul(x,16777619)>>>0;}x=x||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
function weighted(weights,random){let n=random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<weights.length;i++){n-=weights[i];if(n<0)return i;}return weights.length-1;}
const eligible=(i,party,lv)=>party.some(h=>h.level>=lv&&(!i.mobileOccupation||i.mobileOccupation==='Mọi nghề'||h.occupation===i.mobileOccupation)&&!mountEligibilityReason(i,h));
function owned(s,r){const set=new Set([...s.items,...(s.d08Runtime?.itemEscrow||[]),...s.heroes.flatMap(h=>Object.values(h.equipment||{}))]);for(const rec of Object.values(r.receipts))if(rec?.status==='PENDING')for(const x of rec.items||[])set.add(x.itemId);return set;}
function itemRow(id,qty=1){const i=bySource.get(String(id));if(!i)throw Error('G01 thiếu định nghĩa Mobile '+id);return {sourceId:String(id),itemId:i.id,name:i.name,qty,bound:gearIds.has(String(id)),quality:gearIds.has(String(id))?d04Gear(id)?.sourceQuality:i.mobileQuality||null,level:gearIds.has(String(id))?d04Gear(id)?.sourceLevel:i.mobileRequiredLevel||null};}
function gearPool(ctx,L,has,min=1){const hi=Math.min(L,P.gearCap),lo=Math.max(min,hi-P.window);return P.gearIds.map(id=>({id,g:d04Gear(id),i:bySource.get(id)})).filter(({g,i,id})=>g&&i&&g.sourceLevel>=lo&&g.sourceLevel<=hi&&Number(i.mobileRequiredLevel||1)===g.sourceLevel&&equipmentSlot(i)&&!d08Item(id)?.hold&&!has.has(i.id)&&eligible(i,ctx.party,g.sourceLevel));}
function artifactPool(ctx,L,has){const hi=Math.min(L,P.artifactCap),lo=Math.max(1,hi-P.window);return P.artifactIds.map(id=>bySource.get(id)).filter(i=>i&&i.type==='pháp bảo'&&!i.mobileOwner&&!d08Item(i.mobileSourceId)?.hold&&!has.has(i.id)&&Number(i.mobileRequiredLevel||1)>=lo&&Number(i.mobileRequiredLevel||1)<=hi&&eligible(i,ctx.party,Number(i.mobileRequiredLevel||1)));}
function selectReward(s,ctx,battleId,first,buzhouGate){
 const r=ledger(s),L=levelFor(ctx);if(L<1)return null;
 const tier=tierFor(L),random=rng(P.version+'|'+battleId),has=owned(s,r),gate=P.buzhou.find(b=>b.gate===buzhouGate),categoryWeights=gate?null:g01CategoryWeights(ctx.kind,first,ctx.party),cat=gate?'gear':P.category.order[weighted(categoryWeights,random)];
 const focus=endgameRewardFocus({id:ctx.nodeId,buzhouFloor:buzhouGate});
 let chosen=cat,selected=null,qualityIndex=null,gearBand=null,actualQualityWeights=gate?.quality||tier.quality;
 if(chosen==='artifact'){const pool=artifactPool(ctx,L,has);if(pool.length){selected=itemRow(String(pool[Math.floor(random()*pool.length)].mobileSourceId));}else chosen='gear';}
 if(chosen==='gear'){
  const high=endgameGearBand(ctx,first);
  const chooseGear=(pool,weights,limitTier,highBand=false)=>{
   const maxQ=limitTier.quality.reduce((v,n,i)=>n>0?i:v,0);
   qualityIndex=Math.min(maxQ,weighted(weights,random));
   for(let k=qualityIndex;k>=0;k--){
    const legal=pool.filter(x=>x.g.sourceQuality===P.quality[k]);
    // A 25% unfiltered path in the same quality lets every eligible
    // high-level exact ID remain obtainable despite slot/stat preference.
    const choices=highBand&&legal.length&&random()>=.75?legal:focusedGearCandidates(legal,focus);
    if(choices.length)return itemRow(choices[Math.floor(random()*choices.length)].id);
   }
   return null;
  };
  if(high){
   const pool=gearPool(ctx,high.max,has,high.min),t=tierFor(high.max);
   if(pool.length){selected=chooseGear(pool,t.quality,t,true);if(selected){gearBand=high;actualQualityWeights=t.quality;}}
  }
  if(!selected){actualQualityWeights=gate?.quality||tier.quality;selected=chooseGear(gearPool(ctx,L,has),actualQualityWeights,tier);}
  if(!selected)chosen='material';
 }
 if(chosen==='material')selected=itemRow(tier.mat[weighted(tier.mat.map(x=>x[1]),random)][0]);
 const items=selected?[selected]:[];
 if(gate)for(const [id,n] of gate.bonus){const found=items.find(x=>x.sourceId===id);if(found)found.qty+=n;else items.push(itemRow(id,n));}
 if(!items.every(validRow))throw Error('G01 phần thưởng không còn hợp lệ trong danh mục đã chốt');
 return {level:L,difficulty:ctx.difficulty,population:ctx.population,party:ctx.party,first,category:cat,resolvedCategory:chosen,categoryWeights,qualityWeights:actualQualityWeights,qualityIndex,items,...(gearBand?{endgameBand:gearBand,gearLevel:gearBand.max}:{}),...(focus?{focus:focus.id}:{})};
}
function deliver(s,rec,now){
 const r=ledger(s),baseItems=rec.endlessBaseDelivered?[]:rec.items,need=baseItems.reduce((n,x)=>n+x.qty,0);
 if(!baseItems.every(validRow))throw Error('G01 vật phẩm đang bảo lưu vì định nghĩa không hợp lệ');
 if(!bagFits(s,baseItems.flatMap(x=>copiesOf(x.itemId,x.qty))))throw Error('Túi đồ chưa đủ '+need+' chỗ trống; phần thưởng được giữ nguyên');
 for(const x of baseItems){for(let n=0;n<x.qty;n++)s.items.push(x.itemId);if(x.bound)r.boundBag[x.itemId]=int(r.boundBag[x.itemId])+x.qty;}
 if(rec.endlessTier){rec.endlessBaseDelivered=true;const x=rec.endlessBonus;if(!validRow(x)||x.sourceId!=='95603'||!Number.isSafeInteger(rec.endlessRemaining)||rec.endlessRemaining<0||rec.endlessRemaining>endlessReward(rec.endlessTier).qty)throw Error('INVALID_ENDLESS_REWARD');let n=Math.min(64,rec.endlessRemaining);while(n&&!bagFits(s,copiesOf(x.itemId,n)))n=Math.floor(n/2);if(n){s.items.push(...copiesOf(x.itemId,n));rec.endlessRemaining-=n;}rec.status=rec.endlessRemaining?'PENDING':'DELIVERED';if(!rec.endlessRemaining)rec.claimedAt=now;return;}
 rec.status=need?'DELIVERED':'NONE';rec.claimedAt=now;
}
// Called exclusively by finishProductMarch AFTER an actual completed victorious
// V13 settlement. The caller never invokes this on intermediate Buzhou waves.
export function settleLocalPveLoot(s,node,q,battle,now){
 const kind=category(node),ctx=q?.g01RewardContext,id=q?.battleId;
 if(!kind||!battle?.victory||!id||!ctx||ctx.version!==P.version||ctx.nodeId!==node.id||ctx.kind!==kind)return null;
 if(!s.combatReceipts?.includes(id)||s.reports?.[0]?.combatBattleId!==id||s.reports[0].victory!==true)return null;
 if(node.endlessKind){if(ctx.endlessTier!==node.endlessTier||endlessProgress(s,node.endlessKind)!==node.endlessTier)return null;}else if(kind==='buzhou'&&(!s.world.pveWins?.[node.id]||s.world.buzhouFloor<node.buzhouFloor))return null;
 const r=ledger(s);if(own(r.receipts,id))return r.receipts[id];
 // Exclude commanders who never actually entered the fight. Use dispatch
 // levels rather than XP earned by this victory or the account roster maximum.
 const participants=new Set((battle.commanders?.[0]||[]).map(c=>c.instanceId));
 const engaged=new Set([...((battle.rounds||[]).map(x=>x.sides?.[0]?.instanceId)),...(battle.events||[]).filter(e=>e.side===0||e.side===undefined).map(e=>e.sideSquadId)]);
 const party=ctx.party.filter(h=>participants.has(h.id)&&engaged.has(h.id));
 if(!party.length)return {version:P.version,status:'SKIPPED',reason:'NO_PARTICIPATING_COMMANDER',kind};
 const first=!own(r.first,node.id),day=dayOf(now),pending=pendingCounts(r),skip=reason=>({version:P.version,status:'SKIPPED',reason,kind,nodeId:node.id,battleId:id});
 if(kind==='buzhou'){
  if(!first)return skip('ALREADY_CLEARED');
  if(pending.buzhou>=P.pendingBuzhou)return skip('PENDING_LIMIT');
 }else{
  if(pending.ordinary>=P.pendingOrdinary)return skip('PENDING_LIMIT');
  if(r.daily.day!==day)r.daily={day,mountain:0,boss:0,nodes:{}};
  if(r.daily[kind]>=P.daily[kind])return skip('DAILY_LIMIT');
  if(own(r.daily.nodes,node.id))return skip('NODE_DAILY_LIMIT');
 }
 const reward=selectReward(s,{...ctx,party},id,first,node.buzhouFloor??(node.endlessKind==='buzhou'?5:null));
 if(!reward)return skip('NO_ELIGIBLE_PARTY');
 const rec={version:P.version,battleId:id,nodeId:node.id,kind,at:now,day,status:'PENDING',...reward,...(node.endlessTier?{endlessTier:node.endlessTier,endlessBonus:itemRow(endlessReward(node.endlessTier).sourceId,1),endlessRemaining:endlessReward(node.endlessTier).qty,endlessTotal:endlessReward(node.endlessTier).qty}: {})};
 r.receipts[id]=rec;r.first[node.id]??=id;
 if(kind!=='buzhou'){r.daily[kind]++;r.daily.nodes[node.id]=id;}
 const need=rec.items.reduce((n,x)=>n+x.qty,0);if(bagFits(s,rec.items.flatMap(x=>copiesOf(x.itemId,x.qty))))deliver(s,rec,now);
 return rec;
}
export function g01PendingRewards(s){return Object.values(readLedger(s).receipts||{}).filter(x=>x?.status==='PENDING').sort((a,b)=>a.at-b.at);}
export function claimLocalPveLoot(s,battleId,now){
 const r=ledger(s),rec=own(r.receipts,battleId)?r.receipts[battleId]:null;
 if(!rec||rec.version!==P.version||rec.status!=='PENDING'||rec.battleId!==battleId||!s.combatReceipts?.includes(battleId))throw Error('Không có phần thưởng PvE đang bảo lưu');
 deliver(s,rec,now);
 const report=s.reports.find(x=>x.combatBattleId===battleId);if(report)report.localLoot=rec;
 return rec;
}

// Only used after a separately authorized, atomic exact-ID rare chest exchange.
// Reuse the existing bound gear ledger; never reroll or modify prior battle receipts.
export function grantBoundG01Gear(s,id){
 if(!gearItem(id)||d08Item(byId.get(id)?.mobileSourceId)?.hold||!bagFits(s,[id]))throw Error('Trang bị không hợp lệ hoặc túi đồ đầy');
 const r=ledger(s);s.items.push(id);r.boundBag[id]=int(r.boundBag[id])+1;
}
