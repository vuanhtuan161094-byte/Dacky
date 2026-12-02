import test from 'node:test';
import assert from 'node:assert/strict';
import {applyCommanderFatigue} from '../src/combat/command-v8.js';

test('D01-05 fatigue uses level and troop losses, not maximum HP',()=>{
 const low={level:100,vitality:2000,maxVitality:2000};
 const high={level:100,vitality:10000,maxVitality:10000};
 assert.equal(applyCommanderFatigue(low,500,1000).damage,420);
 assert.equal(applyCommanderFatigue(high,500,1000).damage,420);
 assert.equal(applyCommanderFatigue(high,0,1000).damage,0);
});
test('D01-05 fatigue is bounded by remaining HP and dispatched count',()=>{
 assert.equal(applyCommanderFatigue({level:300,vitality:50,maxVitality:10000},1000,1000).vitality,0);
 assert.equal(applyCommanderFatigue({level:100,vitality:10000,maxVitality:10000},2000,1000).damage,840);
});
