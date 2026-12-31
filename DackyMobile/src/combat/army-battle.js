import {divineV2,troopTalentFactor} from '../hero-mechanics-v2.js';
import {evolveCast,guardResolved} from './artifact-evolution.js';
import {p02Enabled,p02Defense,compareCode,familyRank,pairTrait,p02GuardMode,p02GuardSuccess} from './p02-policy.js';
import {exclusiveCast,exclusiveQuote} from './artifact-exclusive.js';
import {expandedArtifact} from './artifact-expanded.js';
import {gemArmyMultiplier,shieldGemChance,gemMixedHitProfile} from './gem-d04.js';
import {shieldSetReflection,offlineSiegeAttack,offlineCityDefense,offlineShieldPetrify,offlineFateSeal} from '../e02-equipment-plan.js';
import {specialtyMultiplier,combatTroopFamily} from './specialty-d02.js';
import {d08Troop} from '../d08-runtime.js';
import { canEquip, artifactManaCost, resolveArtifactRound, resolveArtifactStrikes } from './army-artifacts.js';
import { tacticalProfile, specialPassiveModifiers } from './tactics-v6.js';
import { prepareCommanders, commanderSnapshot, commanderChoice, chooseStance, TACTICAL_STANCES, createWall, hitWall, applyCommanderFatigue } from './command-v8.js';
import { commanderDuel } from './battle-session-v10.js';
import { aggregateSquadStacks, validateSquadAllocation, squadView } from './squad-ownership.js';
const int=(n,label)=>{if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid '+label);return n};
const sum=s=>s.reduce((n,x)=>n+x.count,0),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const rngFor=seed=>{let x=Number(seed)>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}};
export const ARMY_POLICY=Object.freeze({maxRounds:6,damageScale:.20,heroCommandScale:.0005,unknownManaCost:120,enableSimulatedConversion:true,evidence:'SIMULATED'});
export function normalizeArmyStacks(stacks,troops){
 if(!Array.isArray(stacks)||!stacks.length||stacks.length>100)throw Error('Invalid stacks');const ids=new Set();
 return stacks.map(s=>{const id=String(s.id),t=troops[id];if(!t||ids.has(id))throw Error('Unknown or duplicate troop '+id);ids.add(id);
  const initial=int(s.initialCount??s.count,'initial count'),count=int(s.count,'count');
  if(count>initial)throw Error('Count exceeds cap');
  for(const k of ['attack','defense','life','speed'])if(!Number.isFinite(t[k])||t[k]<0||(k==='life'&&t[k]<1))throw Error('Missing troop stat '+id+'.'+k);
  return {id,count,initialCount:initial,attack:t.attack,defense:t.defense,life:t.life,speed:t.speed};
 });
}
export function allocateTroopDelta(stacks,delta,canonical=false){
 if(!Number.isSafeInteger(delta))throw Error('Invalid delta');
 const out=stacks.map(s=>({...s})),sign=Math.sign(delta),weights=out.map(s=>sign<0?s.count:s.initialCount-s.count),cap=weights.reduce((a,b)=>a+b,0),target=Math.min(Math.abs(delta),cap);
 if(!target||!cap)return out;
 const parts=weights.map((w,i)=>({i,n:Math.floor(target*w/cap),fraction:target*w/cap-Math.floor(target*w/cap),id:out[i].id}));
 let remaining=target-parts.reduce((n,p)=>n+p.n,0);
 for(const p of parts.slice().sort((a,b)=>b.fraction-a.fraction||(canonical?compareCode(a.id,b.id):a.id.localeCompare(b.id))))if(remaining>0&&p.n<weights[p.i]){p.n++;remaining--}
 for(const p of parts)out[p.i].count+=sign*p.n;return out;
}
export function chooseArmyArtifact(index,side,enemy,policy=ARMY_POLICY,castUsed=null,expandedUsed=null){
 const hero=index.heroes[side.heroId];if(!hero||!side.troops||!enemy.troops)return null;
 const choices=(side.equippedArtifactIds||[]).map(String) .map(id=>index.artifacts[id]).map(a=>{if(!policy.nativeHp)return a;if(!a||policy.professionModel!=='restore-v1'||!castUsed)return exclusiveQuote(a,side.heroId);const key=String(side.instanceId??side.heroId)+':'+a.id;return expandedArtifact(exclusiveCast(a,evolveCast(a,side.artifactEvolution?.[a.id],!castUsed.has(key)),side.heroId),side.heroId,expandedUsed?.has(key));}) .filter(a=>a?.status==='MAPPED'&&(!policy.nativeHp||a.id!=='8906'||policy.offlineBalanceV1===true)&&canEquip(a,hero,{level:side.level,ownedArtifactIds:side.ownedArtifactIds}).ok&&(artifactManaCost(a,policy,side)??Infinity)<=side.mana);
 const score=a=>a.ops.reduce((n,o)=>{
  if(o.condition==='enemyAtLeastTwiceOwn'&&enemy.troops<2*side.troops)return n;
  if(o.condition==='equippedCompanion'&&(side.heroId!==o.heroId||!side.equippedArtifactIds.includes(o.artifactId)||!canEquip(index.artifacts[o.artifactId],hero,{level:side.level,ownedArtifactIds:side.ownedArtifactIds}).ok))return n;
  if(o.kind==='troopRecover')return n+Math.min(side.initialTroops-side.troops,side.troops*o.ratio)/Math.max(1,side.initialTroops)*5;
  if(o.kind==='troopLoss')return n+o.ratio*3;
  if(o.kind==='modifier')return n+Math.abs(o.ratio)*1.5*(policy.enableTacticsV10&&o.stat==='defense'&&side.troops<enemy.troops?1.3:1);
  if(o.kind==='cancelArtifact'){const threat=(enemy.equippedArtifactIds||[]).some(id=>{const x=index.artifacts[id];return x?.status==='MAPPED'&&canEquip(x,index.heroes[enemy.heroId],{level:enemy.level,ownedArtifactIds:enemy.ownedArtifactIds}).ok&&(artifactManaCost(x,policy,enemy)??Infinity)<=enemy.mana;});return n+(threat?.8:.05);}
  if(o.kind==='blockAttack'||o.kind==='floorOne')return n+(side.troops<enemy.troops*.5?1:.08);
  if(o.kind==='sealPassive'&&a.id==='8906'&&policy.offlineBalanceV1===true)return n+.45;
  if(o.kind==='reflectLethal')return n+(side.troops<enemy.troops*.3?.9:-1);
  if(o.kind==='convert')return n-.4;if(o.kind==='skipAttack')return n-.3;
  if(o.kind==='setVitalityBoth')return n+(side.vitality<enemy.vitality*.5?.5:-.5);
  return n+.05;
 },0)-((artifactManaCost(a,policy,side)??0)/Math.max(1,side.maxMana))*.3;
 const ranked=choices.map(a=>({id:a.id,score:score(a)})).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 return ranked[0]?.score>0?ranked[0].id:null;
}
export function resolveArmyBattle({index,troops,sides,seed=1,policy={},siege=null}){
 const cfg={...ARMY_POLICY,...policy};
 if(!Array.isArray(sides)||sides.length!==2||!Number.isInteger(cfg.maxRounds)||cfg.maxRounds<1||cfg.maxRounds>100||!Number.isFinite(cfg.damageScale)||cfg.damageScale<=0||cfg.damageScale>10||!Number.isFinite(cfg.heroCommandScale)||cfg.heroCommandScale<0||cfg.heroCommandScale>1)throw Error('Invalid army policy');
 const govDefense=cfg.defenderSide===0&&cfg.nativeHp&&sides[0].squadStacks&&cfg.govDefense?cfg.govDefense:null;
 const p02=p02Enabled(cfg),canonical=(stacks,i)=>p02&&i===0&&stacks.length>1?stacks.slice().sort((a,b)=>compareCode(a.id,b.id)):stacks;
 const allocateFor=(i,stacks,delta)=>allocateTroopDelta(stacks,delta,p02&&i===0&&stacks.length>1);
 let army=sides.map((s,i)=>({...s,equippedArtifactIds:[...(s.equippedArtifactIds||[])],stacks:canonical(normalizeArmyStacks(s.stacks,troops),i)}));
 const squadMode=sides.some(s=>s.squadStacks!==undefined);
 const advanced=squadMode||cfg.enableTacticsV10===true||cfg.enableTacticsV8===true||Boolean(siege)||sides.some(s=>s.reserves?.length||s.switchPlan||s.stance);
 const rosters=advanced?sides.map(s=>prepareCommanders(s,index)):null,active=[0,0],wall=createWall(siege);
 const groups=squadMode?sides.map((s,i)=>validateSquadAllocation(s.stacks,s.squadStacks,rosters[i].length).map(g=>g.length?canonical(normalizeArmyStacks(g,troops),i):[])):null;
 // Result echo must agree with the canonical local squad traversal, never mutate the frozen input.
 if(p02&&squadMode&&sides[0].squadStacks.some(g=>g.length>1))army[0].squadStacks=sides[0].squadStacks.map(g=>canonical(g,0));
 const viable=(i,j)=>(cfg.nativeHp||rosters[i][j].vitality>0)&&sum(groups[i][j])>0;
 const selectSquad=(i,j)=>{const c=rosters[i][j];army[i]={...army[i],legacyPassiveName:null,legacyDuelPassiveIds:[],ownedArtifactIds:undefined,switchLocked:false,equipmentSet:null,heroMechanicsRevision:1,heroV2Talent:null,...c,stacks:groups[i][j]};active[i]=j;};
 if(squadMode)for(let i=0;i<2;i++){const j=rosters[i].findIndex((_,k)=>viable(i,k));selectSquad(i,j<0?0:j);}
 const allStacks=i=>squadMode?aggregateSquadStacks(groups[i]):army[i].stacks;
 const total=i=>sum(allStacks(i));
 const challengeUsed=[false,false],revived=new Set(),deployedSets=new Set();
 const passiveNames=sides.map(s=>s.legacyPassiveName??null);
 const initial=army.map((s,i)=>total(i)),random=rngFor(seed),rounds=[],events=[];
 const summary=s=>({...s,troops:sum(s.stacks),initialTroops:s.stacks.reduce((n,t)=>n+t.initialCount,0)});
 const nativeRound=()=>cfg.nativeHp===true;
 let retreated=null;const breachLoss=[{},{}],castMasteryUsed=new Set(),expandedUsed=new Set(),persistent=new Map();
 const stateKey=i=>String(army[i].instanceId??army[i].heroId)+':'+i;
 const nextGuard=new Map();
 const status=i=>{const key=stateKey(i);if(!persistent.has(key))persistent.set(key,{attack:0,guard:0,seal:false});return persistent.get(key);};
 const multiplier=(side,t,stat)=>cfg.exactD02?specialtyMultiplier(side,troops[t.id])*troopTalentFactor(side,combatTroopFamily(troops[t.id]),stat):1;
 const tier=Number(sides[1].endlessTier??0);if(!Number.isSafeInteger(tier)||tier<0||tier>Math.floor((Number.MAX_SAFE_INTEGER/1e9-1)*10))throw Error('INVALID_ENDLESS_TIER');
 const baseStat=(t,key)=>{const m={attack:'Công',defense:'Thủ',life:'Máu',speed:'Tốc'},base=(cfg.exactD02&&!troops[t.id]?.npcParity?d08Troop(troops[t.id]?.mobileSourceId)?.stats?.[m[key]]:null)??t[key];return tier&&key!=='speed'&&String(t.id).startsWith('legacy-npc-r5-')?base*(1+tier/10):base;};
 const speed=side=>{const v=side.stacks.filter(t=>t.count>0).map(t=>baseStat(t,'speed')*multiplier(side,t));return v.length?Math.min(...v):0;};
 // Versioned snapshots store final command ratios; soft-v1 and strong-v2 consume them unchanged.
 const commandRatio=(value,knee)=>{
  if(!cfg.nativeHp||!['soft-v1','strong-v2'].includes(cfg.commandGrowthModel))return clamp(value,0,knee);
  if(!Number.isFinite(value))throw Error('Invalid command ratio');
  return Math.max(0,value);
 };
 const profession=(side,key)=>cfg.nativeHp&&cfg.professionModel==='restore-v1'&&side.vitality>0?(side.profession?.[key]||0):0;
 const useSets=cfg.nativeHp&&cfg.equipmentSetModel==='source-v1';
 const offline=useSets&&cfg.offlineBalanceV1===true;
 const setRatio=(side,key)=>useSets&&side.vitality>0?Math.max(0,Number(side.equipmentSet?.[key])||0):0;
 const power=(side,other,mods,tactical,passive,enemyPassive,stances=['balanced','balanced'],opening=false)=>{
  const own=side.stacks,enemy=other.stacks,total=sum(own),enemyTotal=sum(enemy);
  const avgDef=enemy.reduce((n,t)=>n+baseStat(t,'defense')*multiplier(other,t,'defense')*t.count,0)/Math.max(1,enemyTotal),avgLife=enemy.reduce((n,t)=>n+baseStat(t,'life')*multiplier(other,t,'life')*t.count,0)/Math.max(1,enemyTotal);
  const hero=index.heroes[side.heroId],command=1+commandRatio(cfg.nativeHp&&!side.vitality?0:side.commandAttack??(hero?.physical??0)*cfg.heroCommandScale,1);
  const defense=Math.max(0,avgDef*(1+mods[1].defense+enemyPassive.defense+commandRatio(cfg.nativeHp&&!other.vitality?0:other.commandDefense??0,.3)+((govDefense&&other===army[0])?clamp(other.vitality>0?Number(govDefense.guard?.[other.instanceId])||0:0,0,.15)-clamp(Number(govDefense.shortage)||0,0,.30):(p02&&other===army[0])?p02Defense(other.armyDefense,cfg.p02ShortageLoss):clamp(other.armyDefense??0,0,1))+profession(other,'armyDefense'))*TACTICAL_STANCES[stances[1]].defense*(1+setRatio(other,'armyDefense'))*(offline&&other.vitality>0?offlineCityDefense(other.equipmentSet,other===army[1],Boolean(siege)):1)),attack=own.reduce((n,t)=>n+baseStat(t,'attack')*multiplier(side,t,'attack')*t.count*(1+(opening&&combatTroopFamily(troops[t.id])==='Cung tiễn'?setRatio(side,'archerOpening'):0)),0)*(1+setRatio(side,'armyAttack'))*Math.max(.05,1+mods[0].attack+passive.attack)*command*(1+profession(side,'armyAttack'))*Math.max(.05,1+clamp(side.armyAttack??0,-.5,1)+(cfg.nativeHp?0:clamp(side.armyMorale??0,0,.2)))*(cfg.nativeHp?(Number(side.morale??80)<=80?.5+.5*clamp(side.morale??80,0,100)/80:1+.2*(clamp(side.morale??80,0,100)-80)/20):1)*(cfg.exactD02?Math.max(0,1+tactical.counter):Math.max(.05,1+tactical.counter+tactical.formation))*TACTICAL_STANCES[stances[0]].attack;
  if(nativeRound())return total&&enemyTotal&&attack>0?Math.max(1,attack*100/(100+defense)*cfg.damageScale*(.9+random()*.2)):0;
  return total&&enemyTotal?Math.min(enemyTotal,Math.max(cfg.enableBalanceV12&&attack>0?1:0,Math.floor(attack/(Math.max(1,avgLife*(1+clamp(other.armyLife??0,0,1)))+defense)*cfg.damageScale*(.9+random()*.2)))):0;
 };
 const presentationSides=()=>army.map((s,i)=>({heroId:s.heroId,activeMatrix:s.activeMatrix??null,instanceId:advanced?rosters[i][active[i]].instanceId:s.instanceId,troops:sum(s.stacks),mana:s.mana,vitality:s.vitality,maxMana:s.maxMana,maxVitality:s.maxVitality,level:s.level,equippedArtifactIds:[...(s.equippedArtifactIds||[])],stacks:s.stacks.map(t=>({id:t.id,count:t.count,partialDamage:t.partialDamage??0})),switchLocked:s.switchLocked,...(govDefense&&i===0?{governorGuard:s.vitality>0?clamp(Number(govDefense.guard?.[s.instanceId])||0,0,.15):0,governorShortage:clamp(Number(govDefense.shortage)||0,0,.30)}:{}),...(squadMode?{squads:squadView(groups[i],rosters[i],active[i]),activeSquadId:rosters[i][active[i]].instanceId,totalTroops:total(i)}:{})}));
 for(let round=1;round<=cfg.maxRounds&&(squadMode?rosters.every((r,i)=>r.some((_,j)=>viable(i,j))):army.every(s=>sum(s.stacks)>0));round++){
  const initialSides=squadMode?presentationSides():null;
  const switched=[false,false],roundEvents=[],log=(type,side,data={})=>roundEvents.push({round,type,side,...data});
  if(advanced)for(let i=0;i<2;i++){
   const s=army[i],candidateRoster=squadMode?rosters[i].map((c,j)=>viable(i,j)?c:{...c,vitality:0}):rosters[i];
   const forced=squadMode&&!viable(i,active[i])?candidateRoster.findIndex((c,j)=>viable(i,j)):-1;
   const c=forced>=0?{next:forced,reason:'SQUAD_DEFEATED'}:commanderChoice({side:s,roster:candidateRoster,active:active[i],round,index,enemy:army[1-i],plan:sides[i].switchPlan,mode:sides[i].commanderMode??'ordered',policy:cfg});
   if(c.next!==active[i]){if(cfg.nativeHp&&forced<0)switched[i]=true;const old=rosters[i][active[i]];active[i]=c.next;const next=rosters[i][active[i]];if(squadMode)selectSquad(i,c.next);else army[i]={...s,legacyPassiveName:null,legacyDuelPassiveIds:[],ownedArtifactIds:undefined,equipmentSet:null,heroMechanicsRevision:1,heroV2Talent:null,...next};log('commanderSwitch',i,{from:old.heroId,to:next.heroId,instanceId:next.instanceId,reason:c.reason,...(squadMode?{fromSquadId:old.instanceId,toSquadId:next.instanceId}:{})});}
   else if(sides[i].switchPlan?.[round]!==undefined&&c.reason!=='MANUAL')log('switchRejected',i,{reason:c.reason});
  }
  const opening=army.map((s,i)=>{const key=i+':'+String(s.instanceId??s.heroId);if(!sum(s.stacks)||deployedSets.has(key))return false;deployedSets.add(key);return true;});
  const before=army.map(s=>sum(s.stacks)),beforeStacks=army.map(s=>Object.fromEntries(s.stacks.map(t=>[t.id,t.count]))),breaching=!!wall?.hp;
  const commands=sides.map(s=>s.roundCommands?.[round]??{});
  const inputs=army.map(summary);for(let i=0;i<2;i++){
   const c=commands[i];inputs[i].artifactId=Object.hasOwn(c,'artifactId')?c.artifactId:chooseArmyArtifact(index,inputs[i],inputs[1-i],cfg);
   if(nativeRound()||switched[i]||cfg.enableTacticsV10&&c.challenge&&!challengeUsed[i])inputs[i].artifactId=null;
  }
  let prep=resolveArtifactRound({index,sides:inputs,round,policy:cfg});
  // D01: two simultaneous cast slots, resolved in order. Cancellation is slot-local.
  // Only a distinct equipped artifact may use slot two; actual remaining mana is used.
  if(!nativeRound()&&cfg.artifactCastsPerRound===2){
   const second=inputs.map((input,i)=>({...input,...prep.sides[i],artifactId:null}));
   for(let i=0;i<2;i++){
    const c=commands[i],u=second[i],first=inputs[i].artifactId;
    if(switched[i]||cfg.enableTacticsV10&&c.challenge&&!challengeUsed[i]||!u.vitality||!u.troops||(cfg.stopCastsOnElimination&&!second[1-i].troops)||u.flags.spellSuppressed||u.flags.dispelSpells)continue;
    const available=(u.equippedArtifactIds||[]).filter(id=>String(id)!==String(first));
    if(Object.hasOwn(c,'artifactId2'))u.artifactId=available.includes(String(c.artifactId2))?String(c.artifactId2):null;
    else if(c.artifactId!==null)u.artifactId=chooseArmyArtifact(index,{...u,equippedArtifactIds:available},second[1-i],cfg);
   }
   if(second.some(u=>u.artifactId)){
    const next=resolveArtifactRound({index,sides:second,round,policy:cfg});
    const combined=next.sides.map((u,i)=>{const p=prep.sides[i],flags={...p.flags,...u.flags};for(const k of Object.keys(p.flags))if(typeof p.flags[k]==='boolean')flags[k]=p.flags[k]||u.flags[k];flags.sealedPassives=[...new Set([...p.flags.sealedPassives,...u.flags.sealedPassives])];return {...u,modifiers:Object.fromEntries(['attack','defense'].map(k=>[k,clamp(p.modifiers[k]+u.modifiers[k],cfg.modifierMin??-.95,cfg.modifierMax??3)])),flags};});
    prep={...next,sides:combined,events:[...prep.events.map(e=>({...e,castSlot:1})),...next.events.map(e=>({...e,castSlot:2}))].map((e,j)=>({...e,seq:j+1}))};
   }
  }
  army=army.map((s,i)=>({...s,...prep.sides[i],stacks:allocateFor(i,s.stacks,prep.sides[i].troops-sum(s.stacks))}));
  if(!nativeRound()&&cfg.enableTacticsV10){
   const challenger=commands.findIndex((c,i)=>c.challenge&&!challengeUsed[i]);
   if(challenger>=0){
    if(army.some(s=>!s.vitality||!sum(s.stacks))||prep.sides.some(s=>s.flags.spellSuppressed||s.flags.dispelSpells))log('duelRejected',challenger,{reason:'EXHAUSTED_OR_SPELL_SUPPRESSED'});
    else {challengeUsed[challenger]=true;const d=commanderDuel({index,sides:army,seed,round});
     for(let i=0;i<2;i++){Object.assign(army[i],d.resources[i]);Object.assign(prep.sides[i],d.resources[i]);}
     log('commanderDuel',challenger,{winner:d.winner,events:d.events,resources:d.resources,evidence:d.evidence});
    }
   }
  }
  const tactical=army.map((s,i)=>tacticalProfile(s.stacks,army[1-i].stacks,troops,{exactD02:cfg.exactD02}));
  const passives=army.map((s,i)=>specialPassiveModifiers({name:advanced?rosters[i][active[i]].legacyPassiveName:passiveNames[i],stacks:s.stacks,dict:troops,enabled:cfg.enableSimulatedLegacyPassives===true}));
  const stances=army.map((s,i)=>advanced?chooseStance({requested:commands[i].stance??sides[i].stance??'auto',own:sum(s.stacks),enemy:sum(army[1-i].stacks),tactical:tactical[i],wall,side:i}):'balanced');
  if(advanced)for(let i=0;i<2;i++)log('stance',i,{stance:stances[i]});
  const skillAttack=[1,1],skillDefense=[1,1],hpIncoming=[0,0];
  const incoming=nativeRound()?[0,0]:[power(army[1],army[0],[prep.sides[1].modifiers,prep.sides[0].modifiers],tactical[1],passives[1],passives[0],[stances[1],stances[0]]),power(army[0],army[1],[prep.sides[0].modifiers,prep.sides[1].modifiers],tactical[0],passives[0],passives[1],stances)];
  const skillLevel=(a,name)=>Math.min(50,Math.max(0,Number(a.combatSkills?.[name]?.level??(a.activeCombatSkill===name?a.activeCombatSkillLevel:0))||0));
  for(let i=0;i<2;i++){
   const a=army[i],own=sum(a.stacks),enemy=sum(army[1-i].stacks),base=a.stacks.reduce((n,t)=>n+t.initialCount,0),enemyBase=army[1-i].stacks.reduce((n,t)=>n+t.initialCount,0);
   if(!own||!a.vitality)continue;
   let totalAttack=1,totalDefense=1;
   for(const name of ['Truy kích','Tử chiến','Mưu lược','Né chiêu']){
    const lv=skillLevel(a,name);if(!lv)continue;let attack=1,defense=1;
    if(name==='Truy kích'&&enemy<enemyBase*.75)attack+=Math.min(.40,.04+lv*.008);
    if(name==='Tử chiến'&&own<base*.35)attack+=Math.min(.50,.06+lv*.012);
    if(name==='Mưu lược'){attack+=lv*.004;defense-=lv*.003;}
    if(name==='Né chiêu'&&random()<Math.min(.30,.04+lv*.006))defense=.35;
    totalAttack*=attack;totalDefense*=defense;
    if(attack!==1||defense!==1)log('combatSkill',i,{name,level:lv,attack,defense,evidence:'SIMULATED_LOCAL_POLICY'});
   }
   const divine=nativeRound()&&status(i).seal?0:Math.min(20,Number(a.divineLevel)||0);
   if(a.heroMechanicsRevision===2){const b=divineV2(a.occupation,divine,round,own/Math.max(1,base),status(i).seal);totalAttack*=b.attack;totalDefense*=b.incoming;const mana=Math.min(a.maxMana-a.mana,Math.floor(a.maxMana*b.mana)),hp=Math.min(a.maxVitality-a.vitality,Math.floor(a.maxVitality*b.hp));a.mana+=mana;a.vitality+=hp;prep.sides[i].mana=a.mana;prep.sides[i].vitality=a.vitality;if(b.attack!==1||b.incoming!==1||b.mana||b.hp)log('divineSkill',i,{name:'Thần thông · '+a.occupation,attack:b.attack,incoming:b.incoming,mana,hp,evidence:'OWNER_HERO_V2'});}else{
   if(divine>=5&&round===1){totalDefense*=a.occupation==='Giáp sĩ'?.88:.92;log('divineSkill',i,{name:'Hộ Thần',level:5,evidence:'SIMULATED_LOCAL_POLICY'});}
   if(divine>=10&&round===1){totalAttack*=a.occupation==='Đạo sĩ'?1.12:1.08;log('divineSkill',i,{name:'Thần Uy',level:10,evidence:'SIMULATED_LOCAL_POLICY'});}
   if(divine>=15&&round===3){const restored=Math.min(a.maxMana-a.mana,Math.floor(a.maxMana*(a.occupation==='Đạo sĩ'?.08:.05)));a.mana+=restored;prep.sides[i].mana=a.mana;log('divineSkill',i,{name:'Hồi Nguyên',level:15,mana:restored,evidence:'SIMULATED_LOCAL_POLICY'});}
   if(divine>=20&&own<base*.35){totalAttack*=a.occupation==='Giáp sĩ'?1.12:1.08;log('divineSkill',i,{name:'Phong Thần Quyết',level:20,evidence:'SIMULATED_LOCAL_POLICY'});}
   }
   skillAttack[i]=Math.min(1.8,totalAttack);skillDefense[i]=Math.max(.25,totalDefense);incoming[1-i]=Math.floor(incoming[1-i]*skillAttack[i]);incoming[i]=Math.floor(incoming[i]*skillDefense[i]);
  }
  if(!nativeRound()&&wall?.hp>0){const rawDamage=switched[0]||prep.sides[0].flags.skipAttack||!army[0].vitality&&!cfg.nativeHp?0:hitWall(wall,army[0].stacks.map(t=>({...t,attack:baseStat(t,'attack')*multiplier(army[0],t,'attack')})),troops,stances[0],null,true),damage=Math.min(wall.hp,rawDamage);wall.hp-=damage;incoming[1]=0;log('wallHit',0,{amount:damage,...(rawDamage>damage?{rawDamage}:{}),hp:wall.hp,maxHp:wall.maxHp});if(!wall.hp)log('wallBreached',0);}
  if(advanced)for(let i=0;i<2;i++)if(!army[i].vitality){if(!cfg.nativeHp)incoming[1-i]=0;log('commanderExhausted',i);}
  let settled;
  if(nativeRound()){
   const speeds=army.map(speed),order=speeds[0]===speeds[1]?(random()<.5?[0,1]:[1,0]):speeds[0]>speeds[1]?[0,1]:[1,0];
   let phase=prep;const evolutionGuard=[0,0],p02Guard=[0,0],pendingGuard=[null,null];
   if(p02){for(const [key,v] of nextGuard)if(v.round<round)nextGuard.delete(key);const v=nextGuard.get(stateKey(0));if(v?.round===round&&sum(army[0].stacks)&&army[0].vitality){p02Guard[0]=v.ratio;log('artifactEvolutionGuard',0,{artifactId:v.id,ratio:v.ratio,scope:'NEXT_ROUND',instanceId:army[0].instanceId});nextGuard.delete(stateKey(0));}}
   const clearGuard=i=>{p02Guard[i]=0;pendingGuard[i]=null;nextGuard.delete(stateKey(i));};
   const scheduleGuard=(i,mode)=>{const v=pendingGuard[i];if(!p02||!v||v.mode!==mode||v.key!==stateKey(i)||!sum(army[i].stacks)||!army[i].vitality)return;pendingGuard[i]=null;const old=nextGuard.get(v.key);if(!old||old.round!==round+1||old.ratio<v.ratio)nextGuard.set(v.key,{round:round+1,ratio:v.ratio,id:v.id});log('artifactEvolutionGuardScheduled',i,{artifactId:v.id,ratio:v.ratio,roundActive:round+1,instanceId:army[i].instanceId});};
   const modifierGroups=[{attack:[0,0],defense:[0,0]},{attack:[0,0],defense:[0,0]}];
   const mergeCast=(next)=>{
    const combined=next.sides.map((u,i)=>{
     const p=phase.sides[i],flags={...p.flags,...u.flags};
     for(const k of Object.keys(p.flags))if(typeof p.flags[k]==='boolean')flags[k]=p.flags[k]||u.flags[k];
     flags.sealedPassives=[...new Set([...p.flags.sealedPassives,...u.flags.sealedPassives])];
     const modifiers={};for(const k of ['attack','defense']){const b=u.modifiers[k],g=modifierGroups[i][k];if(b>0)g[0]=Math.max(g[0],b);if(b<0)g[1]=Math.min(g[1],b);modifiers[k]=clamp(g[0]+g[1],cfg.modifierMin??-.95,cfg.modifierMax??3);}
     return {...u,modifiers,flags};
    });
    // D04 R3 8825: own negative / enemy positive dispellable effects only.
    for(const ev of next.events.filter(e=>e.type==='dispelSpells')){
     const i=ev.side,j=1-i;
     status(i).seal=false;status(j).attack=0;status(j).guard=0;
     for(const k of ['attack','defense']){modifierGroups[i][k][1]=0;modifierGroups[j][k][0]=0;combined[i].modifiers[k]=modifierGroups[i][k][0];combined[j].modifiers[k]=modifierGroups[j][k][1];}
     Object.assign(combined[i].flags,{spellSuppressed:false,spellAbsorbed:false,artifactAbsorb:false,artifactSuppressed:false,dispelSpells:false,sealedPassives:[]});
     Object.assign(combined[j].flags,{blockAttack:false,reflectLethal:false,floorOne:false,dispelSpells:false});
     evolutionGuard[j]=0;if(p02)clearGuard(j);
    }
    // A sequential cancel prevents the next eligible enemy cast, never rewrites a completed one.
    for(const ev of next.events){if(ev.type==='cancelArtifactIntent')combined[ev.targetSide].flags.artifactSuppressed=true;if(ev.type==='artifactAbsorbIntent')combined[ev.targetSide].flags.artifactAbsorb=true;}
    army=army.map((u,i)=>({...u,...combined[i],stacks:allocateFor(i,u.stacks,combined[i].troops-sum(u.stacks)).map(t=>t.count? t:{...t,partialDamage:0})}));
    phase={...next,sides:combined,events:[]};
    if(p02)for(let i=0;i<2;i++)if(!sum(army[i].stacks)||!army[i].vitality)clearGuard(i);
   };
   const cast=(i,id,slot)=>{
    const j=1-i;if(!id||!sum(army[i].stacks)||!sum(army[j].stacks)||!army[i].vitality)return false;
    const flags=phase.sides[i].flags;
    if(flags.artifactSuppressed||status(i).seal||(String(id)==='8906'&&!offline)){log('artifactRejected',i,{artifactId:id,reason:'ROUND_SUPPRESSED',castSlot:slot});return false;}
    const castInputs=army.map((u,k)=>({...summary(u),priorFlags:phase.sides[k].flags,artifactId:k===i?id:null}));
    const artifact=index.artifacts[String(id)],effect=army[i].artifactEvolution?.[String(id)],key=String(army[i].instanceId??army[i].heroId)+':'+id,first=!castMasteryUsed.has(key);
    const normal=exclusiveCast(artifact,evolveCast(artifact,effect,first),army[i].heroId),evolved=expandedArtifact(normal,army[i].heroId,expandedUsed.has(key)),localIndex=evolved!==artifact?{...index,artifacts:{...index.artifacts,[String(id)]:evolved}}:index;
    // 8909 absorbs the first eligible committed artifact, not a rejected attempt.
    if(flags.artifactAbsorb&&evolved){
     const bare={...evolved,ops:[]},paid=resolveArtifactRound({index:{...localIndex,artifacts:{...localIndex.artifacts,[String(id)]:bare}},sides:castInputs,round,policy:cfg});
     if(paid.events.some(e=>e.type==='artifactCast'&&e.side===i)){
      for(const ev of paid.events)roundEvents.push({...ev,castSlot:slot,artifactCopyId:army[i].artifactCopyIds?.[String(id)]??null});
      log('artifactCanceled',i,{artifactId:id,castSlot:slot,by:'8909'});
      // A committed cast paid MP even when its effect was absorbed. The existing
      // first-cast discount is consumed; mastery and successful effects are not.
      // Old frozen inputs lack the marker and retain their original replay.
      if(cfg.artifactPaidFirstCastV1===true)castMasteryUsed.add(key);
      const own=castInputs[j],enemy=castInputs[i],requested=evolved.ops.filter(o=>o.kind==='troopRecover'&&o.side==='own').reduce((n,o)=>n+Math.floor(enemy.initialTroops*o.ratio),0),recovery=Math.min(requested,enemy.initialTroops-enemy.troops,own.initialTroops-own.troops);
      if(recovery>0){paid.sides[j].troops+=recovery;log('absorbedRecovery',j,{amount:recovery,artifactId:'8909'});}
      flags.artifactAbsorb=false;mergeCast(paid);return false;
     }
    }
    const prior=phase.sides.map(u=>({...u.flags}));
    const newMode=p02&&i===0&&effect?.p02Guard===p02GuardMode(evolved,effect)?effect.p02Guard:null;
    const dispelBefore=newMode==='dispelSpells'&&(status(i).seal||status(j).attack>0||status(j).guard>0||evolutionGuard[j]>0||p02Guard[j]>0||['attack','defense'].some(k=>modifierGroups[i][k][1]<0||modifierGroups[j][k][0]>0)||['spellSuppressed','spellAbsorbed','artifactAbsorb','artifactSuppressed'].some(k=>prior[i][k])||prior[i].sealedPassives?.length>0||['blockAttack','reflectLethal','floorOne'].some(k=>prior[j][k]));
    const next=resolveArtifactRound({index:localIndex,sides:castInputs,round,policy:cfg});
    const actual=next.events.some(e=>e.type==='artifactCast'&&e.side===i);
    for(const ev of next.events)roundEvents.push({...ev,castSlot:slot,...(ev.type==='artifactCast'?{artifactCopyId:army[i].artifactCopyIds?.[String(id)]??null}:{}),...(ev.type==='artifactCast'&&actual&&effect&&evolved!==artifact?{evolution:effect.kind,...(effect.kind==='first_cast_mana_discount'?{manaEvidence:'D04_EVOLUTION'}:{})}:{}),...(ev.type==='artifactCast'&&evolved?.exclusiveEvidence?{exclusiveEvidence:evolved.exclusiveEvidence}:{}),...(ev.type==='artifactCast'&&evolved?.expandedEvidence?{variant:'EXPANDED',expandedEvidence:evolved.expandedEvidence}:{})});
    if(actual){castMasteryUsed.add(key);if(!evolved?.expandedEvidence&&guardResolved(effect,evolved,next.events,i,castInputs,next.sides)){evolutionGuard[i]=Math.max(evolutionGuard[i],effect.guardPct/100);log('artifactEvolutionGuard',i,{artifactId:id,ratio:evolutionGuard[i]});}}
    if(actual&&evolved?.expandedEvidence)expandedUsed.add(key);
    for(const ev of next.events){if(ev.type==='battleAttack')status(ev.side).attack=Math.max(status(ev.side).attack,ev.ratio);if(ev.type==='battleGuard')status(ev.side).guard=Math.max(status(ev.side).guard,ev.ratio);if(ev.type==='battleSeal')status(ev.targetSide).seal=true;}
    mergeCast(next);
    if(newMode&&actual&&!evolved?.expandedEvidence&&p02GuardSuccess(newMode,next.events,i,castInputs,phase.sides,prior,!!dispelBefore)){
     const ratio=effect.guardPct/100;
     if(['reflectLethal','blockAttack'].includes(newMode))pendingGuard[i]={key:stateKey(i),mode:newMode,ratio,id:String(id)};
     else{p02Guard[i]=Math.max(p02Guard[i],ratio);log('artifactEvolutionGuard',i,{artifactId:String(id),ratio,scope:'SAME_ROUND',instanceId:army[i].instanceId});}
    }
    return actual;
   };
   const hit=(i,scale=1,kind='hpDamage')=>{
    const j=1-i,a=army[i],b=army[j];
    if(!sum(a.stacks)||!sum(b.stacks)||phase.sides[i].flags.skipAttack)return;
    if(phase.sides[j].flags.blockAttack){if(p02&&kind==='hpDamage'&&scale>0&&a.stacks.some(t=>t.count>0&&baseStat(t,'attack')>0)&&pendingGuard[j]?.mode==='blockAttack'){log('p02NormalHitBlocked',j,{attackerSide:i,artifactId:pendingGuard[j].id});scheduleGuard(j,'blockAttack');}return;}
    const tt=tacticalProfile(a.stacks,b.stacks,troops,{exactD02:cfg.exactD02});
    const mods=(k)=>({...phase.sides[k].modifiers,attack:Math.max(modifierGroups[k].attack[0],status(k).attack)+modifierGroups[k].attack[1]});
    let requested=power(a,b,[mods(i),mods(j)],tt,passives[i],passives[j],[stances[i],stances[j]],opening[i])*skillAttack[i]*skillDefense[j]*(1-(p02&&kind==='hpDamage'?Math.max(evolutionGuard[j],status(j).guard,p02Guard[j]):Math.max(evolutionGuard[j],status(j).guard)))*scale*(offline?offlineFateSeal(phase.sides[i].flags):1);
    if(requested<=0)return;
    const family=combatTroopFamily(troops[a.stacks.find(t=>t.count>0)?.id]);
    const targetFamily=combatTroopFamily(troops[b.stacks.find(t=>t.count>0)?.id]);
    const emitGem=(id,kind)=>log('gemProc',i,{gemId:id,kind});
    // Old manual snapshots retain the old rule; new source-v1 snapshots
    // weight every live attacking family and match each actual target stack.
    let gemAgainst=()=>1;
    if(useSets){
     const weights=new Map();
     for(const t of a.stacks){const f=combatTroopFamily(troops[t.id]);const w=baseStat(t,'attack')*multiplier(a,t,'attack')*t.count*(1+(opening[i]&&f==='Cung tiễn'?setRatio(a,'archerOpening'):0));weights.set(f,(weights.get(f)||0)+w);}
     const mixed=p02&&i===0&&a.stacks.length>1;
     const parts=[...weights].map(([family,weight])=>({family,weight}));if(mixed)parts.sort((x,y)=>familyRank(x.family)-familyRank(y.family));
     gemAgainst=gemMixedHitProfile(a.gemEffects||[],parts,round,random,emitGem,mixed?pairTrait:null);
    }else requested*=gemArmyMultiplier(a.gemEffects||[],b.gemEffects||[],family,targetFamily,round,random,emitGem);
    let remaining=requested,damage=0,casualties=0,lastTrait=0;const applied=[];
    // Legacy mixed squads preserve every troop ID. Resolve damage in saved stack
    // order within that squad, without spilling into any reserve squad.
    const floor=phase.sides[j].flags.floorOne?1:0,lossCap=Math.max(0,sum(b.stacks)-floor);
    for(const t of b.stacks){
     if(!t.count||remaining<=0){applied.push(t);continue;}
     const targetFamily=combatTroopFamily(troops[t.id]);
     const blockChance=shieldGemChance(b.gemEffects||[],targetFamily,round),blocked=blockChance>0&&random()<blockChance;if(blocked)log('gemBlock',j,{troopId:t.id,chance:blockChance,mitigation:.10,evidence:'LOCAL_EXISTING_SHIELD_MITIGATION'});
     const stone=offline&&b.vitality>0?offlineShieldPetrify(b.equipmentSet,targetFamily,random):1;
     if(stone<1)log('equipmentPetrify',j,{targetSide:i,troopId:t.id,mitigation:1-stone,evidence:'OFFLINE_BALANCE_V1'});
     const trait=stone*(p02&&i===0&&a.stacks.length>1?gemAgainst(targetFamily)*(blocked?.9:1):gemAgainst(targetFamily)*(blocked?.9:1)*(family==='Cung tiễn'&&round===1?1.1:1)*(targetFamily==='Đao thuẫn'&&family==='Cung tiễn'?.9:1)*(targetFamily==='Trường kích'&&family==='Kỵ binh'&&round===1?.9:1));
     lastTrait=trait;
     const life=Math.max(1,baseStat(t,'life')*multiplier(b,t,'life')*(1+clamp(b.armyLife??0,0,1)+profession(b,'armyLife')));
     const prior=clamp(Number(t.partialDamage)||0,0,1-1e-9)*life;
     const hitHp=Math.min(t.count*life-prior,remaining*trait,Math.max(0,(lossCap-casualties+1)*life-prior-1e-8));
     const lost=Math.max(0,Math.min(t.count,lossCap-casualties,Math.floor((prior+hitHp)/life+1e-9)));
     const n=t.count-lost,fraction=n?clamp((prior+hitHp-lost*life)/life,0,1-1e-9):0;
     applied.push({...t,count:n,partialDamage:fraction});damage+=hitHp;casualties+=lost;remaining=Math.max(0,remaining-hitHp/trait);
    }
    const strike=[0,0];strike[j]=casualties;
    const next=resolveArtifactStrikes({...phase,events:[],phase:'ARTIFACT_RESOLVED'},strike);
    const actual=Math.max(0,sum(b.stacks)-next.sides[j].troops);
    if(useSets&&b.vitality>0&&actual>0){
     const shieldLost=Math.min(actual,b.stacks.reduce((n,t,k)=>n+(combatTroopFamily(troops[t.id])==='Đao thuẫn'?Math.max(0,t.count-applied[k].count):0),0));
     const reflect=shieldSetReflection(b.equipmentSet,shieldLost,random),floor=next.sides[i].flags.floorOne&&next.sides[i].troops>0?1:0,loss=Math.min(reflect,Math.max(0,next.sides[i].troops-floor));
     if(loss>0){next.sides[i].troops-=loss;if(!next.sides[i].troops)next.sides[i].switchLocked=false;log('equipmentReflect',j,{targetSide:i,amount:loss,shieldLost,evidence:'D04_R3_ACTUAL_LOSS_NONRECURSIVE'});}
    }
    const reflectedLoss=Math.max(0,sum(a.stacks)-next.sides[i].troops);
    army=army.map((u,k)=>({...u,...next.sides[k],stacks:k===j&&actual===casualties?applied:allocateFor(k,u.stacks,next.sides[k].troops-sum(u.stacks)).map(t=>t.count?t:{...t,partialDamage:0})}));
    incoming[j]+=actual;incoming[i]+=reflectedLoss;hpIncoming[j]+=damage;
    if(p02){for(let k=0;k<2;k++)if(!sum(army[k].stacks)||!army[k].vitality)clearGuard(k);if(kind==='hpDamage'&&damage>0)scheduleGuard(j,'reflectLethal');}
    // Preserve unused damage budget at the final actually evaluated target's mitigation; no extra target, RNG or casualty.
    const rawDamage=damage+(Number.isFinite(remaining)&&Number.isFinite(lastTrait)?Math.max(0,remaining)*Math.max(0,lastTrait):0);
    log(kind,i,{targetSide:j,amount:damage,...(rawDamage>damage+1e-7?{rawDamage}:{}),casualties:actual,stackDamage:applied.map(t=>({id:t.id,count:t.count,partialDamage:t.partialDamage??0}))});
    roundEvents.push(...next.events.filter(e=>e.type!=='strikeLoss'||e.actual>0));
    phase={...next,events:[]};
   };
   log('initiative',order[0],{order,speeds});
   const retreat=commands.findIndex(c=>c.retreat===true);
   if(retreat>=0){
    if(sides[retreat].retreatAllowed===true&&!army[retreat].switchLocked){
     retreated=retreat;log('retreat',retreat,{reason:'LEGAL_RETURN_ROUTE'});
     const pursuer=1-retreat,family=combatTroopFamily(troops[army[pursuer].stacks.find(t=>t.count>0)?.id]);
     if(speeds[pursuer]>speeds[retreat])hit(pursuer,.5*(family==='Kỵ binh'?1.1:1),'pursuit');
    }else log('retreatRejected',retreat,{reason:army[retreat].switchLocked?'SWITCH_LOCKED':'NO_VERIFIED_RETURN_ROUTE'});
   }
   if(retreated===null)for(const i of order){
    const j=1-i,c=commands[i];
    if(switched[i]||!sum(army[i].stacks)||!sum(army[j].stacks))continue;
    if(cfg.enableTacticsV10&&c.challenge&&!challengeUsed[i]&&army.every(u=>u.vitality>0)){
     challengeUsed[i]=true;const d=commanderDuel({index,sides:army.map((u,k)=>({...u,spellSealed:phase.sides[k].flags.spellSuppressed,spellAbsorbed:phase.sides[k].flags.spellAbsorbed,divineLevel:status(k).seal?0:u.divineLevel})),seed,round});
     for(let k=0;k<2;k++){Object.assign(army[k],d.resources[k]);Object.assign(phase.sides[k],d.resources[k]);}
     log('commanderDuel',i,{winner:d.winner,events:d.events,resources:d.resources,evidence:d.evidence});
    }else if(army[i].vitality){
     const input=summary(army[i]),enemy=summary(army[j]);
     const first=Object.hasOwn(c,'artifactId')?c.artifactId:chooseArmyArtifact(index,input,enemy,cfg,castMasteryUsed,expandedUsed);
     cast(i,first,1);
     if(cfg.artifactCastsPerRound===2&&first!==null&&sum(army[j].stacks)&&sum(army[i].stacks)&&army[i].vitality){
      const available=(army[i].equippedArtifactIds||[]).filter(id=>String(id)!==String(first));
      const second=Object.hasOwn(c,'artifactId2')?available.includes(String(c.artifactId2))?String(c.artifactId2):null:chooseArmyArtifact(index,{...summary(army[i]),equippedArtifactIds:available},summary(army[j]),cfg,castMasteryUsed,expandedUsed);
      cast(i,second,2);
     }
    }
    if(!sum(army[i].stacks)||!sum(army[j].stacks)||phase.sides[i].flags.skipAttack)continue;
    if(i===0&&breaching){
     const effectiveWall={...wall,armor:wall.armor*(1-Math.min(1,setRatio(army[0],'wallPierce')))};
     const rawDamage=hitWall(effectiveWall,army[0].stacks.map(t=>({...t,attack:baseStat(t,'attack')*multiplier(army[0],t,'attack')*(1+setRatio(army[0],'armyAttack'))*(offline&&army[0].vitality>0?offlineSiegeAttack(army[0].equipmentSet):1)*(offline?offlineFateSeal(phase.sides[0].flags):1)})),troops,stances[0],cfg,true),damage=Math.min(wall.hp,rawDamage);
     wall.hp-=damage;log('wallHit',0,{amount:damage,...(rawDamage>damage?{rawDamage}:{}),hp:wall.hp,maxHp:wall.maxHp});if(!wall.hp)log('wallBreached',0);
    }else hit(i);
   }
   settled={...phase,events:[]};
  }else{
   settled=resolveArtifactStrikes(prep,incoming);
   army=army.map((s,i)=>({...s,...settled.sides[i],stacks:allocateFor(i,s.stacks,settled.sides[i].troops-sum(s.stacks))}));
  }
  const lossBeforeRecovery=army.map((a,i)=>Math.max(0,before[i]-sum(a.stacks)));
  for(let i=0;i<2;i++){const a=army[i],base=a.stacks.reduce((n,t)=>n+t.initialCount,0),n=sum(a.stacks),key=a.instanceId??i;if(!a.vitality||retreated!==null)continue;
   const name=n>0?'Ban phúc':'Trùng sinh',lv=skillLevel(a,name);if(!lv)continue;
   let recovery=0;if(n>0)recovery=Math.floor(base*Math.min(.035,.005+lv*.0006));
   else if(!revived.has(key)){revived.add(key);recovery=Math.floor(base*Math.min(.18,.04+lv*.003));}
   recovery=Math.min(base-n,Math.floor(recovery*(1-(army[1-i].troopRecoverySuppression||0))));
   if(recovery>0){a.stacks=allocateFor(i,a.stacks,recovery);log('combatSkill',i,{name,level:lv,recovery,evidence:'SIMULATED_LOCAL_POLICY'});}
  }
  if(advanced)for(let i=0;i<2;i++){
   const c={...rosters[i][active[i]],...commanderSnapshot(army[i]),switchLocked:!!army[i].switchLocked&&sum(army[i].stacks)>0},f=applyCommanderFatigue(c,lossBeforeRecovery[i],(squadMode?army[i].stacks.reduce((n,t)=>n+t.initialCount,0):initial[i]));
   const {damage,...snapshot}=f;rosters[i][active[i]]=snapshot;army[i].vitality=snapshot.vitality;if(damage)log('commanderFatigue',i,{amount:damage,vitality:snapshot.vitality});
  }
  if(breaching)for(let i=0;i<2;i++)for(const t of army[i].stacks){const lost=Math.max(0,(beforeStacks[i][t.id]??0)-t.count);breachLoss[i][t.id]=(breachLoss[i][t.id]??0)+lost;}
  if(squadMode)for(let i=0;i<2;i++)groups[i][active[i]]=army[i].stacks;
  const prior=roundEvents.filter(e=>['commanderSwitch','switchRejected'].includes(e.type)),after=roundEvents.filter(e=>!prior.includes(e));
  const ev=(nativeRound()?roundEvents:[...prior,...settled.events.filter(e=>e.type!=='strikeLoss'),...after.filter(e=>e.type!=='commanderFatigue'),...settled.events.filter(e=>e.type==='strikeLoss'),...after.filter(e=>e.type==='commanderFatigue')]).map((e,j)=>({...e,seq:events.length+j+1,...(squadMode&&(e.side===0||e.side===1)?{sideSquadId:rosters[e.side][active[e.side]].instanceId,opposingSquadId:rosters[1-e.side][active[1-e.side]].instanceId}:{})}));events.push(...ev);
  rounds.push({round,incoming,...(nativeRound()?{hpIncoming}:{}),tactical,passives,stances,wall:wall?{...wall}:null,events:ev,...(initialSides?{initialSides}:{}),sides:presentationSides()});
  if(retreated!==null)break;
 }
 const ratios=army.map((s,i)=>total(i)/Math.max(1,initial[i]));
 const ready=squadMode?rosters.map((r,i)=>r.some((_,j)=>viable(i,j))):null;
 const defender=cfg.defenderSide===0?0:1;
 const winner=retreated!==null?1-retreated:cfg.nativeHp&&!squadMode?(wall?.hp>0?defender:total(0)>0&&total(1)===0?0:total(1)>0&&total(0)===0?1:defender):squadMode?(wall?.hp>0?1:ready[0]===ready[1]?(cfg.defenderWinsTimeout&&ready.every(Boolean)?defender:null):ready[0]?0:1):(wall?.hp>0?1:ratios[0]===ratios[1]?null:ratios[0]>ratios[1]?0:1);
 return {winner,victory:winner===0,wall,commanders:rosters,activeCommanderIndices:advanced?active:null,rounds,events,sides:army.map((s,i)=>squadMode?{...summary(s),troops:total(i),initialTroops:initial[i],stacks:allStacks(i),squads:squadView(groups[i],rosters[i],active[i]),activeSquadId:rosters[i][active[i]].instanceId}:summary(s)),losses:army.map((s,i)=>initial[i]-total(i)),...(squadMode?{squadMode:true,termination:retreated!==null?'RETREAT':ready.every(Boolean)?'ROUND_LIMIT':'SQUAD_END'}:{}),...(retreated!==null?{termination:'RETREAT',retreated}:{}),breachLoss,evidence:'MIXED',formulaEvidence:cfg.nativeHp?'D03_NATIVE_WITH_LOCAL_COMPATIBILITY':'SIMULATED',settlementIntents:events.filter(e=>e.type==='settlementIntent'),challengeUsed};
}
