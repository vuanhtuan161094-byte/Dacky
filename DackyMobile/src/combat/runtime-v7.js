import { resolveArmyBattle } from './army-battle.js';
import { troopDictionary,classifyCasualties } from './tactics-v6.js';
import { buildSourceIndex } from './source-rules.js';
import { resolveLegacyDuel } from './legacy-duel.js';
import { createBattleSession } from './battle-session-v10.js';
export function createCombatRuntime({database,troopRows,allowSimulatedLife=false}){
 const index=buildSourceIndex(database),troops=troopDictionary(troopRows,{allowSimulatedLife});
 function army({battleId,sides,seed=1,policy={},woundedRatio=.35,siege=null}){
  if(typeof battleId!=='string'||!battleId)throw Error('Missing battle ID');
  // Snapshot count is the only recoverable cap. Previous wounded are not combat reinforcements.
  const clean=sides.map(s=>({...s,stacks:s.stacks.map(t=>({...t,initialCount:t.count}))}));
  const result=resolveArmyBattle({index,troops,sides:clean,seed,policy,siege});
  const settlement=clean.map((s,i)=>{
   if(!policy.nativeHp)return classifyCasualties(s.stacks,result.sides[i].stacks,woundedRatio);
   const won=result.winner===i,eliminated=result.sides[i].troops===0;
   // D08 reconciled outcome/defender/full defeat rates. Phase-specific breach
   // casualties and retreat are not yet classified independently.
   const ratio=Math.max(0,Math.min(.95,(won?.8:.5)+(i===1?.1:0)-(eliminated?.2:0)-(result.retreated===i?.1:0)));
   const settled=classifyCasualties(s.stacks,result.sides[i].stacks,ratio);
   if(i===0)for(const t of s.stacks){
    const lost=t.count-(settled.remaining[t.id]??0),breach=Math.min(lost,result.breachLoss?.[i]?.[t.id]??0);
    settled.wounded[t.id]=Math.floor((lost-breach)*ratio)+Math.floor(breach*Math.max(0,ratio-.1));
    settled.dead[t.id]=lost-settled.wounded[t.id];
   }
   return settled;
  });
  return {...result,battleId,settlement,dead:settlement[0].dead,wounded:settlement[0].wounded,requiresAtomicSettlement:true};
 }
 function duel(input){return resolveLegacyDuel(input)}
 return {index,troops,army,duel,session:input=>createBattleSession({army},input)};
}
// This helper is pure. Luna must persist receipt, hero resources, casualties and rewards in one transaction.
export function claimBattleReceipt(save,battleId){
 if(typeof battleId!=='string'||!battleId)throw Error('Missing battle ID');
 if((save.combatReceipts??[]).includes(battleId))return {ok:false,reason:'ALREADY_SETTLED',save};
 return {ok:true,save:{...save,combatReceipts:[...(save.combatReceipts??[]),battleId]}};
}
