import {ARTIFACT_TREES} from './artifact-evolution-data.js';
import {p02GuardMode} from './p02-policy.js';
import {syncArtifactCopies,equippedCopy} from './artifact-copies.js';
const byId=new Map(ARTIFACT_TREES.map(t=>[String(t.id),t]));
const types={troop_restore:'troopRecover',troop_loss:'troopLoss',attack_modifier:'modifier',defense_modifier:'modifier',attack_modifier_conditional:'modifier'};
const countOwned=(s,id,items)=>{
 const ids=new Set(items.filter(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)===String(id)).map(i=>i.id));
 return (s.items||[]).filter(x=>ids.has(x)).length+(s.heroes||[]).reduce((n,h)=>n+Object.values(h.equipment||{}).filter(x=>ids.has(x)).length,0);
};
export function normalizeArtifactProgress(s,items){
 const r=s.d08Runtime??={};const ledger=r.artifactEvolution&&typeof r.artifactEvolution==='object'&&!Array.isArray(r.artifactEvolution)?r.artifactEvolution:{};
 for(const [id,v] of Object.entries(ledger)){
  const t=byId.get(id),count=countOwned(s,id,items);
  if(!t||!v||typeof v!=='object'||!count){delete ledger[id];continue;}
  v.casts=Math.min(180,Math.max(0,Math.floor(Number(v.casts)||0)));
  v.ambiguous=v.ambiguous===true||count>1;
  const branch=t.branches.find(b=>b.key===v.branch);v.branch=branch?.key??null;v.tier=branch?Math.max(0,Math.min(3,Math.floor(Number(v.tier)||0))):0;
 }
 r.artifactEvolution=ledger;syncArtifactCopies(s,items);return s;
}
function exactOp(artifact,source){
 if(!artifact||!source||source.unit!=='percent'||!types[source.type])return -1;
 const hits=artifact.ops.map((o,i)=>({o,i})).filter(({o})=>o.kind===types[source.type]&&o.side===(source.target==='own_active'?'own':'enemy')&&Math.abs(o.ratio-Number(source.value)/100)<1e-8&&(!source.type.includes('modifier')||o.stat===(source.type==='defense_modifier'?'defense':'attack'))&&(!source.type.endsWith('_conditional')||!!o.condition));
 return hits.length===1?hits[0].i:-1;
}
function supported(t,node,artifact){
 if(!node||!artifact||artifact.status!=='MAPPED'||t.held)return false;
 const e=node.effect,source=[t.sourcePrimary,t.sourceSecondary].find(x=>x?.sequence===e.sequence);
 if(e.kind==='first_cast_mana_discount')return Number.isSafeInteger(e.localMana)&&e.localMana>=0;
 if(e.kind==='conditional_guard'&&p02GuardMode(artifact,e))return true;
 if(e.kind==='replace_source_component_magnitude'||e.kind==='conditional_guard')return exactOp(artifact,source)>=0;
 return false;
}
export function artifactEvolutionQuote(s,hero,item,branchKey,items,index){
 const id=String(item?.mobileSourceId),t=byId.get(id),p=equippedCopy(s,hero,item?.id)??{casts:0,tier:0,branch:null};
 const branch=t?.branches.find(b=>b.key===branchKey),node=branch?.nodes.find(n=>n.tier===(p.tier||0)+1),artifact=index?.artifacts?.[id];
 const equipped=!!hero&&!!item&&Object.values(hero.equipment||{}).includes(item.id);
 const count=countOwned(s,id,items),day=Math.max(0,Math.floor((s.lastTickAt-s.profile.createdAt)/86400000)+1);
 const effectSupported=!!t&&supported(t,node,artifact);
 const available=equipped&&!!p.id&&!s.queues?.march&&(!p.branch||p.branch===branchKey)&&effectSupported&&day>=node.minimumAccountDay&&(p.casts||0)>=node.validCastReceipts&&(s.gameplay?.questVouchers||0)>=node.voucherCost;
 const guardMode=p02GuardMode(artifact,node?.effect);
 return {id,branch:branch?.key,name:branch?.name,tier:p.tier||0,casts:p.casts||0,day,node,effectSupported,available,held:!!t?.held||!p.id,copyId:p.id??null,...(guardMode?{guardMode,guardTiming:['reflectLethal','blockAttack'].includes(guardMode)?'NEXT_ROUND':'SAME_ROUND'}:{})};
}
export function buyArtifactEvolution(s,hero,item,branchKey,items,index){
 normalizeArtifactProgress(s,items);const q=artifactEvolutionQuote(s,hero,item,branchKey,items,index);
 if(!q.available)throw Error('Pháp bảo chưa đủ điều kiện tiến hóa hoặc định danh instance chưa rõ');
 s.gameplay.questVouchers-=q.node.voucherCost;
 const p=s.d08Runtime.artifactCopies.records[q.copyId];p.branch=branchKey;p.tier=q.node.tier;
 return q;
}
export function commanderEvolution(s,ids,items,index,hero){
 const out={};if(!s)return out;
 for(const id of ids){const item=items.find(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)===String(id)&&Object.values(hero?.equipment||{}).includes(i.id)),p=equippedCopy(s,hero,item?.id),t=byId.get(id);if(!p?.tier||!t)continue;
  const node=t.branches.find(b=>b.key===p.branch)?.nodes.find(n=>n.tier===p.tier),artifact=index.artifacts[id];
  if(!supported(t,node,artifact))continue;const source=[t.sourcePrimary,t.sourceSecondary].find(x=>x?.sequence===node.effect.sequence);
  const mode=p02GuardMode(artifact,node.effect);
  out[id]={...node.effect,opIndex:exactOp(artifact,source),...(mode?{p02Guard:mode}:{})};
 }
 return out;
}
export function evolveCast(artifact,e,first){
 if(!e||!artifact)return artifact;
 if(e.kind==='replace_source_component_magnitude'&&e.opIndex>=0)return {...artifact,ops:artifact.ops.map((o,i)=>i===e.opIndex?{...o,ratio:e.localValue/100}:o)};
 if(e.kind==='first_cast_mana_discount'&&first)return {...artifact,manaCost:e.localMana};
 return artifact;
}
export function guardResolved(e,artifact,events,side,before,after){
 if(e?.kind!=='conditional_guard'||e.opIndex<0||!after[side]?.troops)return false;
 const op=artifact.ops[e.opIndex],target=op.side==='enemy'?1-side:side;
 if(op.kind==='modifier')return events.some(x=>x.type==='modifier'&&x.side===side&&x.targetSide===target&&x.stat===op.stat&&Math.abs(x.ratio-op.ratio)<1e-8&&x.ratio!==0);
 if(op.kind==='troopLoss')return after[target].troops<before[target].troops;
 if(op.kind==='troopRecover')return after[target].troops>before[target].troops;
 return false;
}
export function recordArtifactMastery(s,battle,items){
 normalizeArtifactProgress(s,items);const ledger=s.d08Runtime.artifactCopies.records,seen=new Set();
 for(const e of battle.events||[]){
  if(e.type!=='artifactCast'||e.side!==0||!e.artifactId)continue;const id=String(e.artifactId),t=byId.get(id);
  if(!t||t.held)continue;
  if((battle.events||[]).some(x=>x.type==='artifactCanceled'&&x.side===0&&x.round===e.round&&x.castSlot===e.castSlot&&String(x.artifactId)===id))continue;
  const p=ledger[e.artifactCopyId];if(!p||seen.has(p.id))continue;
  seen.add(p.id);p.casts=Math.min(180,p.casts+1);
 }
}
