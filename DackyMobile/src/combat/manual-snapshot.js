// Freeze native battle inputs when a manual army reaches its destination.
// Stored in Save v4 only until settlement; commands remain deterministic replay.
export function freezeManualBattle(state,q,build){
 if(!q.battleInput)q.battleInput=JSON.parse(JSON.stringify(build(state,q).input));
 return readManualBattle(q);
}
export function readManualBattle(q){
 const input=q.battleInput;if(!input)return null;
 if(input.battleId!==q.battleId||input.seed!==q.seed||!Array.isArray(input.sides)||input.sides.length!==2||!input.policy?.nativeHp)throw Error('INVALID_BATTLE_SNAPSHOT');
 const sent=Object.fromEntries(input.sides[0].stacks.map(t=>[t.id,t.count]));
 const ids=Object.keys(q.troops||{});
 if(Object.keys(sent).length!==ids.length||ids.some(id=>sent[id]!==q.troops[id]))throw Error('BATTLE_SNAPSHOT_TROOP_MISMATCH');
 const commanders=[input.sides[0],...(input.sides[0].reserves||[])].map(c=>c.instanceId);
 if(q.commanderIds&&(commanders.length!==q.commanderIds.length||commanders.some((id,i)=>id!==q.commanderIds[i])))throw Error('BATTLE_SNAPSHOT_COMMANDER_MISMATCH');
 return JSON.parse(JSON.stringify(input));
}
