import test from 'node:test';import assert from 'node:assert/strict';
import {MOBILE_SOURCE_DATABASE} from '../src/mobile-source-catalog.js';
import {buildSourceIndex} from '../src/combat/source-rules.js';
import {exclusiveCast} from '../src/combat/artifact-exclusive.js';
import {EXCLUSIVE_ROWS} from '../src/combat/artifact-exclusive-data.js';
import {resolveArtifactRound} from '../src/combat/army-artifacts.js';
const index=buildSourceIndex(MOBILE_SOURCE_DATABASE);
test('D04 R3 every numeric exclusive row maps to exactly one operation or cost',()=>{
 for(const r of EXCLUSIVE_ROWS){const a=index.artifacts[r.id];assert.ok(a,r.id);const v=exclusiveCast(a,a,r.owners[0]);assert.ok(v.exclusiveEvidence,r.id);assert.equal(exclusiveCast(a,a,'unlinked'),a,r.id);if(r.component){assert.ok(v.ops.some(o=>Math.abs(o.ratio-r.rule.value/100)<1e-8),r.id);}else assert.equal(v.manaCost,r.rule.value,r.id);}
});
test('D04 conversion cap uses maximum MP and survival floor protects explicit troop loss',()=>{
 const h='na-tra',owner=index.artifacts['5053'].ownerIds[0]||h,side=(id,artifactId,extra={})=>({heroId:id,level:108,troops:100,initialTroops:100,vitality:100,maxVitality:1000,mana:400,maxMana:1000,artifactId,equippedArtifactIds:artifactId?[artifactId]:[],...extra});
 const a=index.artifacts['5053'];const out=resolveArtifactRound({index,sides:[side(owner,'5053'),side(h,null)],policy:{nativeHp:true,enableSimulatedConversion:true}});
 const e=out.events.find(e=>e.type==='convert');assert.equal(e.spend,Math.min(400-a.manaCost,250,900));
 const loss={...index.artifacts['5001'],ops:[{kind:'troopLoss',side:'enemy',ratio:1}]};
 const r=resolveArtifactRound({index:{...index,artifacts:{...index.artifacts,'5001':loss}},sides:[side(h,'5001'),side(h,null,{priorFlags:{floorOne:true}})],policy:{nativeHp:true}});assert.equal(r.sides[1].troops,1);
});
