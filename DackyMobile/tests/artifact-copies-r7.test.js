import test from 'node:test';import assert from 'node:assert/strict';import {syncArtifactCopies,equipArtifactCopy,unequipArtifactCopy,equippedCopy,sellArtifactCopy} from '../src/combat/artifact-copies.js';
const items=[{id:'a',type:'pháp bảo',mobileSourceId:'1'}];const state=()=>({items:['a','a'],heroes:[{id:'h1',equipment:{}},{id:'h2',equipment:{}}],d08Runtime:{}});
test('two copies retain distinct progress across equip, swap, save reload and unequip',()=>{
 let s=state();let r=syncArtifactCopies(s,items);let first=r.bag.a[0],second=r.bag.a[1];let [h1,h2]=s.heroes;
 equipArtifactCopy(s,h1,'artifact','a',items);h1.equipment.artifact='a';s.items.shift();r=syncArtifactCopies(s,items);r.records[first].casts=50;
 equipArtifactCopy(s,h2,'artifact','a',items);h2.equipment.artifact='a';s.items.shift();syncArtifactCopies(s,items);
 assert.equal(equippedCopy(s,h2,'a').id,second);assert.equal(equippedCopy(s,h2,'a').casts,0);
 unequipArtifactCopy(s,h1,'artifact',items);s.items.push('a');h1.equipment.artifact=null;s=JSON.parse(JSON.stringify(s));r=syncArtifactCopies(s,items);assert.equal(r.bag.a[0],first);assert.equal(r.records[first].casts,50);assert.throws(()=>sellArtifactCopy(s,'a',items));
});
test('ambiguous legacy evolution is escrowed, not duplicated',()=>{let s=state();s.d08Runtime.artifactEvolution={'1':{casts:50,tier:1,branch:'insight',ambiguous:true}};const r=syncArtifactCopies(s,items);assert.equal(r.legacyEscrow['legacy:1'].casts,50);assert.equal(Object.values(r.records).reduce((n,p)=>n+p.casts,0),0);});
