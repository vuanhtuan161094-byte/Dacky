import test from 'node:test';
import assert from 'node:assert/strict';
import {endgameRewardFocus,focusedGearCandidates,g01CategoryWeights,effectiveGateQuality} from '../src/g01-pve-reward.js';
import {getEndgameBattles} from '../src/pve-campaign.js';
import {G01_POLICY} from '../src/g01-pve-reward-data.js';
test('E01 all 25 Bosses and all 5 Buzhou gates have stable local focus',()=>{
 const nodes=getEndgameBattles().filter(n=>n.kind==='Boss'||n.buzhouFloor);
 assert.equal(nodes.length,30);
 assert.equal(new Set(nodes.map(n=>endgameRewardFocus(n)?.id)).size,30);
 assert.equal(new Set(nodes.filter(n=>n.kind==='Boss').map(n=>{const x=endgameRewardFocus(n);return x.slot+'|'+x.stat})).size,25);
 assert.equal(endgameRewardFocus({id:'advanced:26'}),null);
 assert.equal(endgameRewardFocus({id:'elfland:1'}),null);
});
test('E01 focus prefers actual stat and slot but falls back within passed legal quality pool',()=>{
 const a={g:{slot:'Vũ Khí',sourceStats:[{target:'personal.physicalAttack.flat',value:20}]}};
 const b={g:{slot:'Vũ Khí',sourceStats:[]}},c={g:{slot:'Giáp',sourceStats:[]}};
 const focus=endgameRewardFocus({id:'advanced:1'});
 assert.deepEqual(focusedGearCandidates([a,b,c],focus),[a]);
 assert.deepEqual(focusedGearCandidates([b,c],focus),[b]);
 assert.deepEqual(focusedGearCandidates([c],focus),[c]);
 assert.deepEqual(focusedGearCandidates([],focus),[]);
});
test('Hoan Hi relative repeat mountain benefit is bounded, strongest participant only, no Boss change',()=>{
 for(const [bonus,expected] of [[0,75],[.05,78.75],[.10,82.5],[.15,86.25],[.30,97.5],[.35,100]]){
  const weights=g01CategoryWeights('mountain',false,[{dropBonus:bonus},{dropBonus:0}]);
  assert.ok(Math.abs(weights.slice(0,3).reduce((a,b)=>a+b,0)-expected)<1e-8);
  assert.ok(Math.abs(weights.reduce((a,b)=>a+b,0)-100)<1e-8);
 }
 assert.deepEqual(g01CategoryWeights('mountain',true,[{dropBonus:.3}]),G01_POLICY.category.mountainFirst);
 assert.deepEqual(g01CategoryWeights('boss',false,[{dropBonus:.3}]),G01_POLICY.category.bossRepeat);
 assert.deepEqual(g01CategoryWeights('mountain',false,[{dropBonus:99}]),G01_POLICY.category.mountainRepeat);
 assert.deepEqual(g01CategoryWeights('mountain',false,[{dropBonus:.3},{dropBonus:.3}]),g01CategoryWeights('mountain',false,[{dropBonus:.3}]));
});
test('gate preview never promises quality above participating level tier',()=>{
 assert.deepEqual(effectiveGateQuality([0,0,0,0,100],[75,25,0,0,0]),[0,100,0,0,0]);
 assert.deepEqual(effectiveGateQuality([0,0,0,50,50],[0,0,10,25,65]),[0,0,0,50,50]);
});
