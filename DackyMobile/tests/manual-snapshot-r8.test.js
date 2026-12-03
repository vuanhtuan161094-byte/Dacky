import test from 'node:test';import assert from 'node:assert/strict';
import {freezeManualBattle,readManualBattle} from '../src/combat/manual-snapshot.js';
test('Save v4 manual snapshot freezes inputs, returns copies, rejects mismatch',()=>{
 const q={battleId:'m',seed:1,troops:{a:4},commanderIds:['h']},state={morale:80};
 const build=(s)=>({input:{battleId:'m',seed:1,policy:{nativeHp:true},sides:[{instanceId:'h',morale:s.morale,stacks:[{id:'a',count:4}]},{}]}});
 const a=freezeManualBattle(state,q,build);a.sides[0].morale=1;state.morale=20;
 assert.equal(freezeManualBattle(state,q,build).sides[0].morale,80);
 const save=JSON.parse(JSON.stringify(q));assert.equal(readManualBattle(save).sides[0].morale,80);save.troops.a=5;assert.throws(()=>readManualBattle(save),/TROOP_MISMATCH/);
});
