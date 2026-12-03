// Exact expanded alternative variants from D04 R3. No extra simultaneous ordinary cast.
const variants={
 '95901':{hero:'ba-trung',ops:[{kind:'battleAttack',ratio:.18},{kind:'battleGuard',ratio:.15},{kind:'troopLoss',side:'enemy',ratio:.10}]},
 '95903':{hero:'hung-dao-vuong',ops:[{kind:'troopLoss',side:'enemy',ratio:.16},{kind:'battleSeal',side:'enemy'}]},
 '95905':{hero:'ho-xuan-huong',ops:[{kind:'troopLoss',side:'enemy',ratio:.10},{kind:'recoverEnemyLoss',side:'own'}]}
};
export function expandedArtifact(a,heroId,used){
 const row=variants[a?.id];return row&&row.hero===heroId&&a.ownerIds.includes(heroId)&&!used?{...a,ops:row.ops,expandedEvidence:'D04_R3_ACTIVE_SCOPE_ALTERNATIVE'}:a;
}
export const expandedIds=Object.keys(variants);
