// PF05 isolated QA inputs. Real engine preflight; browser independently repeats each action.
// Seed only eligibility/materials; never count preflight as visible evidence or earned progress.
import {mkdirSync,writeFileSync} from 'node:fs';
import {createNewGame,migrateSave,doAction,advance,storageCapacity,quoteGearEnhancement,quoteGearGemSocket,quoteGearGemRemoval,quoteArtifactEvolution} from '../src/engine.js';
import {HEROES,ITEMS,BUILDINGS,TROOPS} from '../src/catalog.js';
import {HERO_RULES} from '../src/hero-rules-d01.js';
import {ascensionItem,matrixCatalog} from '../src/live-source-p1.js';
import {ARTIFACT_SLOTS,HERO_TITLES} from '../src/source-v4.js';
import {equipmentSlot,mountEligibilityReason} from '../src/gameplay-p15.js';
import {d04Gear,gearNeed} from '../src/d04-runtime.js';
import {d08Item} from '../src/d08-content-runtime.js';
import {gemRow} from '../src/combat/gem-d04.js';
import {equippedCopy} from '../src/combat/artifact-copies.js';
import {ARTIFACT_TREES} from '../src/combat/artifact-evolution-data.js';
const OUT='qa/pf05-vfx-evidence',t=Date.UTC(2026,11,10,12);
mkdirSync(OUT+'/fixtures',{recursive:true});
const manifest={baseline:'525368b5b685b800cd2c8b24f02f32aee0cb159e',head:process.env.GITHUB_SHA,kind:'isolated prepared Save v4; actual UI must independently execute',cases:[]};
const H=s=>s.heroes[0],copy=structuredClone;
function seed(label,configure=()=>{}){
 let s=createNewGame('PF05 '+label,t);for(const b of BUILDINGS)s.levels[b.id]=b.maxLevel;
 const h=H(s);h.level=100;h.highestLevel=100;h.xp=0;h.assigned=false;h.sourceSquad={};h.shards=100;h.talentRank=1;h.potential={};h.combatSkillPoints=10000000;
 s.settings.effects=true;s.settings.reducedMotion=false;
 s.gameplay.questVouchers=1000000;
 configure(s,h);s=migrateSave(s,t);
 for(const k of Object.keys(s.resources))s.resources[k]=k==='jade'?5000:storageCapacity(s,k);
 return s;
}
const act=(s,a,at=s.lastTickAt)=>doAction(copy(s),{...a,heroId:H(s).id},at);
const add=(s,id,n=1)=>{if(!id)throw Error('Missing real item definition');for(let i=0;i<n;i++)s.items.push(id)};
const progress=(s,id)=>H(s).gearEnhancements?.[id]||{rank:0,stars:0,gems:[]};
const gearPage=(s,id)=>Object.entries(H(s).equipment||{}).filter(([,x])=>x).sort(([a],[b])=>Number(ARTIFACT_SLOTS.includes(a))-Number(ARTIFACT_SLOTS.includes(b))).findIndex(([,x])=>x===id);
const eligible=(i,h)=>!d08Item(i.mobileSourceId)?.hold&&(i.mobileRequiredLevel||0)<=h.level&&(!i.mobileOccupation||i.mobileOccupation==='Mọi nghề'||i.mobileOccupation===HEROES.find(d=>d.id===h.id)?.mobileOccupation)&&!mountEligibilityReason(i,h);
function equip(s,i,slot){add(s,i.id);return act(migrateSave(s,s.lastTickAt),{type:'equip',itemId:i.id,slot})}
function snapshot(s,a){const h=H(s),p=s.d08Runtime?.heroProgressionR2,u=progress(s,a.itemId);
 switch(a.type){
 case 'enhanceGear':return {rank:u.rank||0};
 case 'socketGearGem':case 'removeGearGem':return {gems:u.gems||[]};
 case 'finishCultivation':case 'cancelCultivation':return {room:!!p?.rooms?.[h.id],kind:p?.last?.[h.id]?.kind||null,serial:p?.last?.[h.id]?.serial||null,finished:!!p?.last?.[h.id]?.finished,xp:p?.last?.[h.id]?.xp||0};
 case 'advanceCombatSkill':return {advanced:!!h.combatSkills?.[a.skill]?.advanced,points:h.combatSkillPoints};
 case 'upgradeTalent':return {rank:h.talentRank,shards:h.shards};
 case 'allocatePotential':return {value:h.potential?.[a.stat]||0};
 case 'ascendHero':return {count:h.ascensionCount,level:h.level};
 case 'deifyHero':return {deified:!!h.deified,divine:h.divineLevel};
 case 'rebirthHero':return {count:h.rebirths||0,level:h.level,root:h.rootBonus||0};
 case 'trainDivine':return {divine:h.divineLevel};
 case 'evolveArtifact':{const p=equippedCopy(s,h,a.itemId);return {copyId:p?.id,tier:p?.tier||0,branch:p?.branch||null,vouchers:s.gameplay.questVouchers}}
 case 'useMatrix':case 'switchMatrix':return {matrices:h.matrices||[],active:h.activeMatrix||null};
 case 'claimHeroTitle':return {id:h.sourceTitle?.id||null,received:s.gameplay.v4.titleReceipts.includes(a.titleId)};
 case 'setSourceTroops':return {count:h.sourceSquad?.[a.troopId]||0,reserve:s.army[a.troopId]||0};
 default:throw Error('Unknown '+a.type)
 }}
function register(name,kind,tab,prepare){
 try{
  const {s,action,extra={}}=prepare(),a={...action,heroId:H(s).id};
  const before=snapshot(s,a),next=name==='finishCultivation'?advance(copy(s),s.d08Runtime.heroProgressionR2.rooms[H(s).id].finishAt+1000).state:act(s,{...a,type:name==='useMatrix'?'useItem':a.type});
  const after=snapshot(next,a);
  if(JSON.stringify(before)===JSON.stringify(after))throw Error('No real preflight transition');
  if(name==='enhanceGear'&&!(after.rank>before.rank))throw Error('Preflight enhancement did not succeed');
  if(name==='socketGearGem'&&!after.gems.includes(a.gemId))throw Error('Preflight socket did not succeed');
  if(name==='removeGearGem'&&after.gems.includes(a.gemId))throw Error('Preflight removal did not succeed');
  if(['finishCultivation','cancelCultivation'].includes(name)&&(!before.room||after.room||after.kind!=='cultivation'||!after.xp||after.finished!==(name==='finishCultivation')))throw Error('Preflight cultivation receipt mismatch');
  const row={name,kind,tab,action:a,extra,before,expected:after,fixture:'fixtures/'+name+'.json',prepare:'READY'};
  writeFileSync(OUT+'/'+row.fixture,JSON.stringify(s));manifest.cases.push(row);
 }catch(e){manifest.cases.push({name,kind,tab,prepare:'FAIL_PREPARE',error:String(e),trace:e.stack});}
 console.log('PF05_PREPARE '+JSON.stringify(manifest.cases.at(-1)));
}
function gearCandidates(label,fn){
 const s=seed(label),h=H(s);
 for(const i of ITEMS.filter(i=>['vũ khí','giáp'].includes(i.type)&&d04Gear(i.mobileSourceId)?.local&&eligible(i,h)&&!ARTIFACT_SLOTS.includes(equipmentSlot(i)))){
  try{const slot=equipmentSlot(i);if(!slot)continue;const v=equip(copy(s),i,slot);if(H(v).equipment[slot]!==i.id)continue;const out=fn(v,i);if(out)return out}catch{}
 }
 throw Error('No legal equipped gear candidate found for '+label);
}
register('enhanceGear','forge','gear',()=>gearCandidates('enhance',(s,i)=>{
 const id=i.id,h=H(s),need=gearNeed(d04Gear(i.mobileSourceId),progress(s,id),'enhance');
 if(!need?.material||need.maxed)return null;const material=ITEMS.find(x=>String(x.mobileSourceId)===String(need.material[0]));if(!material)return null;
 add(s,material.id,need.material[1]);s=migrateSave(s,t);const q=quoteGearEnhancement(s,h.id,id);if(!q?.available)return null;
 const action={type:'enhanceGear',itemId:id};if(progress(act(s,action),id).rank<=progress(s,id).rank)return null;
 return {s,action,extra:{gearPage:gearPage(s,id),item:i.name}};
}));
function socketPlan(label,remove){
 return gearCandidates(label,(s,i)=>{
  const id=i.id,row=d04Gear(i.mobileSourceId),h=H(s);
  h.gearEnhancements??={};h.gearEnhancements[id]={rank:Math.min(10,row.local.enhancementCap),stars:0,gems:[],pity:{}};
  s=migrateSave(s,t);
  for(const gem of ITEMS.filter(i=>gemRow(i.mobileSourceId)&&!d08Item(i.mobileSourceId)?.hold)){
   try{
    let z=copy(s);add(z,gem.id);z=migrateSave(z,t);const q=quoteGearGemSocket(z,H(z).id,id,gem.id,true);if(!q?.available)continue;
    const action={type:'socketGearGem',itemId:id,gemId:gem.id,replace:true},after=act(z,action);
    if(!progress(after,id).gems.includes(gem.id))continue;
    if(!remove)return {s:z,action,extra:{gearPage:gearPage(z,id),item:i.name,gem:gem.name}};
    if(!quoteGearGemRemoval(after,H(after).id,id,gem.id)?.available)continue;
    return {s:after,action:{type:'removeGearGem',itemId:id,gemId:gem.id},extra:{gearPage:gearPage(after,id),item:i.name,gem:gem.name}};
   }catch{}
  }
  return null;
 });
}
register('socketGearGem','crystal-in','gear',()=>socketPlan('socket',false));
register('removeGearGem','crystal-out','gear',()=>socketPlan('remove',true));
function roomPlan(finish){
 let s=seed(finish?'finish':'cancel',(s,h)=>{h.level=20;h.highestLevel=20;h.xp=0;});
 s=act(s,{type:'startCultivation',hours:2,floor:0,boost:false});
 const room=s.d08Runtime.heroProgressionR2.rooms[H(s).id];
 s=advance(s,finish?room.finishAt-120000:room.startAt+600000).state;
 return {s,action:{type:finish?'finishCultivation':'cancelCultivation'},extra:{growth:'cultivation'}};
}
register('finishCultivation','essence','growth',()=>roomPlan(true));
register('cancelCultivation','essence','growth',()=>roomPlan(false));
register('advanceCombatSkill','seal','skills',()=>{
 const s=seed('advance skill',(s,h)=>{h.combatSkills={'Truy kích':{level:1,advanced:false}};h.activeCombatSkill='Truy kích'});
 return {s,action:{type:'advanceCombatSkill',skill:'Truy kích'}};
});
register('upgradeTalent','lotus','growth',()=>({s:seed('talent'),action:{type:'upgradeTalent'},extra:{growth:'potential'}}));
register('allocatePotential','essence','growth',()=>({s:seed('potential'),action:{type:'allocatePotential',stat:'physical',count:1},extra:{growth:'potential'}}));
register('ascendHero','ascension','growth',()=>({s:seed('ascend',(s,h)=>{h.level=HERO_RULES.ascensionGates[0];h.highestLevel=h.level;add(s,ascensionItem(ITEMS)?.id)}),action:{type:'ascendHero'},extra:{growth:'path'}}));
register('deifyHero','ascension','growth',()=>({s:seed('deify',(s,h)=>{h.ascended=true;h.ascensionCount=1;h.deified=false;h.divineLevel=0}),action:{type:'deifyHero'},extra:{growth:'path'}}));
register('rebirthHero','lotus','growth',()=>({s:seed('rebirth',(s,h)=>{h.ascended=true;h.ascensionCount=1;h.level=59;h.highestLevel=59;h.rebirths=0}),action:{type:'rebirthHero'},extra:{growth:'path'}}));
register('trainDivine','seal','growth',()=>({s:seed('divine',(s,h)=>{h.ascended=true;h.ascensionCount=1;h.deified=true;h.divineLevel=1}),action:{type:'trainDivine'},extra:{growth:'path'}}));
register('evolveArtifact','seal','artifacts',()=>{
 const base=seed('artifact',(s,h)=>{s.profile.createdAt=t-365*86400000;h.level=300;h.highestLevel=300;h.ascended=true;h.ascensionCount=5});
 for(const tree of ARTIFACT_TREES.filter(x=>!x.held)){
  for(const i of ITEMS.filter(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)===String(tree.id)&&eligible(i,H(base)))){
   try{
    const s=equip(copy(base),i,ARTIFACT_SLOTS[0]),p=equippedCopy(s,H(s),i.id);if(!p)continue;
    p.casts=180;
    for(const b of tree.branches){const q=quoteArtifactEvolution(s,H(s),i,b.key);if(q?.available)return {s,action:{type:'evolveArtifact',itemId:i.id,branch:b.key},extra:{item:i.name,seededCastEligibility:180,seededAccountDays:365}}}
   }catch{}
  }
 }
 throw Error('No supported, non-HOLD artifact evolution candidate');
});
function matrices(s,n){
 const result=[];
 for(const i of matrixCatalog(ITEMS).slice(0,6)){
  try{const z=copy(s);add(z,i.id);const ready=migrateSave(z,t),next=act(ready,{type:'useItem',itemId:i.id});if(H(next).matrices?.includes(i.id)){result.push({ready,next,item:i});s=next;if(result.length===n)return result}}catch{}
 }
 throw Error('No '+n+' real matrix unlock candidates');
}
register('useMatrix','matrix','matrix',()=>{const [v]=matrices(seed('matrix open'),1);return {s:v.ready,action:{type:'useMatrix',itemId:v.item.id},extra:{item:v.item.name}}});
register('switchMatrix','matrix','matrix',()=>{const [a,b]=matrices(seed('matrix switch'),2),s=b.next;return {s,action:{type:'switchMatrix',itemId:a.item.id},extra:{item:a.item.name}}});
register('claimHeroTitle','award','titles',()=>{
 const def=HERO_TITLES[0],s=seed('title',(s,h)=>{delete h.sourceTitle;s.gameplay.v4??={};s.gameplay.v4.titleReceipts=[];if(def.stat==='spins'){s.gameplay.liveProduct.totalSpins=def.goal}else{s.stats[def.stat]=def.goal}});
 return {s,action:{type:'claimHeroTitle',titleId:def.id},extra:{title:def.name,seededEligibility:def.goal}};
});
register('setSourceTroops','ranks','formation',()=>{
 const unit=TROOPS.find(x=>String(x.mobileSourceId)==='1000'),s=seed('troops',(s,h)=>{s.army[unit.id]=100;h.sourceSquad={}});
 return {s,action:{type:'setSourceTroops',troopId:unit.id,count:10},extra:{unit:unit.name}};
});
writeFileSync(OUT+'/manifest.json',JSON.stringify(manifest,null,2));console.log('PF05_FIXTURE_TOTAL '+JSON.stringify({ready:manifest.cases.filter(c=>c.prepare==='READY').length,total:manifest.cases.length}));
