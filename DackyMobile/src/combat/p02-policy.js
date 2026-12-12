// FTD P02 / CC-D01, CC-D02, DB-D01/03/04. Existing frozen policy object only.
// No migration: absence of this exact marker means original battle behavior.
export const P02_POLICY='player-native-p02-v1';
export const p02Enabled=p=>p?.nativeHp===true&&p.equipmentSetModel==='source-v1'&&p.p02Policy===P02_POLICY;
export const p02Shortage=h=>.30*Math.max(0,Math.min(12,Number(h)||0))/12;
export const p02Defense=(d,loss)=>Math.max(0,Math.min(1,d||0))-Math.max(0,Math.min(.30,loss||0));
export const compareCode=(a,b)=>a<b?-1:a>b?1:0;
const familyOrder=['Trường kích','Đao thuẫn','Cung tiễn','Kỵ binh'];
export const familyRank=f=>{const i=familyOrder.indexOf(f);return i<0?4:i;};
export const pairTrait=(a,b,round)=>(a==='Cung tiễn'&&round===1?1.1:1)*(b==='Đao thuẫn'&&a==='Cung tiễn'?.9:1)*(b==='Trường kích'&&a==='Kỵ binh'&&round===1?.9:1);
export function freezePlayerPolicy(input,h){
 const loss=p02Shortage(h),a=input.sides[0];
 a.armyAttack=(a.armyAttack||0)-loss;
 if(input.policy?.nativeHp===true&&input.policy.equipmentSetModel==='source-v1'){
  // Retain Dpre. Old snapshots store only the old summed value and are never reconstructed.
  input.policy={...input.policy,p02Policy:P02_POLICY,p02ShortageLoss:loss};
 }else a.armyDefense=(a.armyDefense||0)-loss;
 return input;
}
// Only these approved exact source IDs, not names or a generic non-percent fallback.
const approved=Object.freeze({
 '5051':['swap_lock','lockSwitch'],
 '5053':['convert_mp_hp','convert'],
 '5054':['convert_hp_mp','convert'],
 '5057':['forfeit_normal_attack','reflectLethal'],
 '5059':['set_hp','setVitalityBoth'],
 '5060':['guard','blockAttack'],
 '5105':['set_hp','setVitalityBoth'],
 '5117':['spell_seal','silenceSpell'],
 '8824':['spell_seal','silenceSpell'],
 '8825':['dispel','dispelSpells'],
 '8827':['survival_floor','floorOne'],
 '8832':['spell_seal','silenceSpell'],
 '8837':['spell_seal','silenceSpell'],
 '8838':['survival_floor','floorOne']
});
export function p02GuardMode(artifact,e){
 const id=String(artifact?.id),spec=approved[id];
 if(!spec||artifact.status!=='MAPPED'||e?.kind!=='conditional_guard'||e.sourceType!==spec[0]||e.sequence!==1||![2,4,6].includes(e.guardPct))return null;
 const ops=artifact.ops.filter(o=>o.kind===spec[1]);if(ops.length!==1)return null;const op=ops[0];
 if(id==='5053'&&(op.from!=='mana'||op.to!=='vitality'))return null;
 if(id==='5054'&&(op.from!=='vitality'||op.to!=='mana'))return null;
 if(spec[1]==='setVitalityBoth'&&op.value!==1)return null;
 if(['5057','5060'].includes(id)&&artifact.ops.filter(o=>o.kind==='skipAttack').length!==1)return null;
 return spec[1];
}
export function p02GuardSuccess(mode,events,i,before,after,prior,dispelRemoved){
 const j=1-i,b=before[i],a=after[i],enemy=before[j],enemyAfter=after[j];
 if(!mode||!b?.troops||!a?.troops||!a.vitality||!events.some(e=>e.type==='artifactCast'&&e.side===i)||events.some(e=>e.type==='artifactCanceled'&&e.side===i))return false;
 const event=type=>events.some(e=>e.type===type&&e.side===i);
 if(mode==='lockSwitch')return enemy.troops>0&&!enemy.switchLocked&&enemyAfter.switchLocked&&event('switchLock');
 if(mode==='convert')return events.some(e=>e.type==='convert'&&e.side===i&&e.spend>0&&e.gain>0);
 if(mode==='setVitalityBoth')return event('setVitality')&&before.some((x,k)=>x.vitality>0&&x.vitality!==after[k].vitality);
 if(mode==='silenceSpell')return enemy.vitality>0&&!prior[j].spellSuppressed&&enemyAfter.flags.spellSuppressed&&event('silenceSpell');
 if(mode==='dispelSpells')return event('dispelSpells')&&dispelRemoved;
 if(mode==='floorOne')return b.troops>1&&!prior[i].floorOne&&a.flags.floorOne&&event('floorOne');
 if(mode==='reflectLethal')return !prior[i].reflectLethal&&a.flags.reflectLethal&&a.flags.skipAttack&&event('reflectLethal');
 if(mode==='blockAttack')return !prior[i].blockAttack&&a.flags.blockAttack&&a.flags.skipAttack&&event('blockAttack');
 return false;
}
