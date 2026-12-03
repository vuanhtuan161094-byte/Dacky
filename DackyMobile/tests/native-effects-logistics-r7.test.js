import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareCommanders} from '../src/combat/command-v8.js';
import {resolveArtifactRound,canEquip} from '../src/combat/army-artifacts.js';
import {settleConvoys} from '../src/d06-logistics.js';
const hero={id:'h',baseLevel:1,occupation:'Mọi nghề'},a={id:'5059',name:'Quân Vạn Nhận',requiredLevel:1,occupation:'Mọi nghề',ownerIds:['other'],manaCost:1,status:'MAPPED',ops:[{kind:'setVitalityBoth',value:1}]},floor={...a,id:'8827',ops:[{kind:'floorOne'}]},index={heroes:{h:hero},artifacts:{'5059':a,'8827':floor}};
const side=(id,artifact='5059',vitality=10,troops=5)=>({heroId:'h',instanceId:id,level:1,mana:10,maxMana:10,vitality,maxVitality:10,troops,initialTroops:5,equippedArtifactIds:[artifact],artifactId:artifact});
test('D04 nonexclusive basic equip and same definition different copies',()=>{
 assert.equal(canEquip(a,hero,{level:1}).ok,true);
 const s={...side('one'),artifactCopyIds:{'5059':'copy1'},reserves:[{...side('two'),artifactCopyIds:{'5059':'copy2'}}]};
 assert.equal(prepareCommanders(s,index).length,2);
 s.reserves[0].artifactCopyIds['5059']='copy1';assert.throws(()=>prepareCommanders(s,index),/allocated twice/);
});
test('D04 HP set does not resurrect an exhausted commander',()=>{
 const r=resolveArtifactRound({index,sides:[side('one'),{...side('two','5059',0),artifactId:null}],policy:{nativeHp:true}});
 assert.equal(r.sides[0].vitality,1);assert.equal(r.sides[1].vitality,0);
});
test('D04 survival floor requires more than one living troop at cast',()=>{
 const r=resolveArtifactRound({index,sides:[side('one','8827',10,1),{...side('two'),artifactId:null}],policy:{nativeHp:true}});assert.equal(r.sides[0].flags.floorOne,false);
});
test('convoy never unloads at remote city after it has departed',()=>{
 const city={id:'c',nodeId:'c',level:1,resources:{food:2500}},q={id:'x',status:'MOVING',to:'c',resource:'food',cargo:10,unitId:'a',count:2,arriveAt:100,returnAt:200},s={cities:[city],world:{captures:['c']},resources:{food:0},army:{},d08Runtime:{convoys:{x:q}}};
 settleConvoys(s,100,()=>100);city.resources.food=0;settleConvoys(s,150,()=>100);assert.equal(city.resources.food,0);assert.equal(q.cargo,10);settleConvoys(s,200,()=>100);assert.equal(s.resources.food,10);assert.equal(s.army.a,2);settleConvoys(s,300,()=>100);assert.equal(s.army.a,2);
});
