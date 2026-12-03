import test from 'node:test';import assert from 'node:assert/strict';
import {MOBILE_SOURCE_DATABASE} from '../src/mobile-source-catalog.js';
import {buildSourceIndex} from '../src/combat/source-rules.js';
import {expandedArtifact,expandedIds} from '../src/combat/artifact-expanded.js';
import {resolveArtifactRound} from '../src/combat/army-artifacts.js';
const index=buildSourceIndex(MOBILE_SOURCE_DATABASE);
test('three alternatives replace base operations only for exact linked owners',()=>{
 for(const id of expandedIds){const a=index.artifacts[id],h=a.ownerIds[0];assert.ok(expandedArtifact(a,h,false).expandedEvidence,id);assert.equal(expandedArtifact(a,h,true),a);assert.equal(expandedArtifact(a,'unlinked',false),a);}
});
test('Bút Lưu Hương restores only actual enemy casualties capped by own missing troops',()=>{
 const a=index.artifacts['95905'],h=a.ownerIds[0],side=(heroId,artifactId,troops)=>({heroId,level:108,mana:10000,maxMana:10000,vitality:1000,maxVitality:1000,troops,initialTroops:100,artifactId,equippedArtifactIds:artifactId?[artifactId]:[]});
 const r=resolveArtifactRound({index:{...index,artifacts:{...index.artifacts,'95905':expandedArtifact(a,h,false)}},sides:[side(h,'95905',95),side('na-tra',null,100)],policy:{nativeHp:true}});assert.equal(r.sides[0].troops,100);assert.equal(r.sides[1].troops,90);assert.equal(r.events.find(e=>e.type==='absorbedRecovery').amount,5);
});
