import test from 'node:test';import assert from 'node:assert/strict';
import {resolveArmyBattle} from '../src/combat/army-battle.js';
const heroes={a:{id:'a',occupation:'Mọi nghề',baseLevel:1},b:{id:'b',occupation:'Mọi nghề',baseLevel:1}};
const artifact=(id,ops)=>({id,name:id,occupation:'Mọi nghề',requiredLevel:1,ownerIds:[],manaCost:10,status:'MAPPED',ops});
const index={heroes,artifacts:{'8909':artifact('8909',[{kind:'cancelArtifact'},{kind:'troopLoss',side:'enemy',ratio:.12}]),'x':artifact('x',[{kind:'modifier',side:'own',stat:'attack',ratio:.5}]),'y':artifact('y',[{kind:'modifier',side:'own',stat:'defense',ratio:.5}])}};
const troops={a:{id:'a',attack:10,defense:10,life:100,speed:20,role:'infantry',lane:'front'},b:{id:'b',attack:10,defense:10,life:100,speed:10,role:'infantry',lane:'front'}};
const side=(id,ids,cmd)=>({heroId:id,level:1,vitality:100,maxVitality:100,mana:100,maxMana:100,equippedArtifactIds:ids,roundCommands:{1:cmd},stacks:[{id,count:100}]});
test('8909 absorbs first committed artifact only, second distinct cast remains legal',()=>{
 const r=resolveArmyBattle({index,troops,sides:[side('a',['8909'],{artifactId:'8909',artifactId2:null}),side('b',['x','y'],{artifactId:'x',artifactId2:'y'})],policy:{nativeHp:true,maxRounds:1,artifactCastsPerRound:2}});
 assert.ok(r.events.some(e=>e.type==='artifactCanceled'&&e.artifactId==='x'&&e.by==='8909'));
 assert.ok(!r.events.some(e=>e.type==='modifier'&&e.artifactId==='x'));
 assert.ok(r.events.some(e=>e.type==='modifier'&&e.artifactId==='y'));
 assert.equal(r.sides[1].mana,80);
});

test('artifact closure absorbed paid first cast consumes discount only in new frozen policy',()=>{
 const make=()=>{const a=side('a',['8909'],{artifactId:'8909',artifactId2:null}),b=side('b',['x'],{artifactId:'x',artifactId2:null});a.roundCommands[2]={artifactId:null,artifactId2:null};b.roundCommands[2]={artifactId:'x',artifactId2:null};b.artifactEvolution={x:{kind:'first_cast_mana_discount',localMana:7}};return [a,b];};
 const run=flag=>resolveArmyBattle({index,troops,sides:make(),policy:{nativeHp:true,maxRounds:2,artifactCastsPerRound:2,...(flag?{artifactPaidFirstCastV1:true}:{})}});
 const old=run(false),next=run(true);
 const paid=r=>r.events.filter(e=>e.type==='artifactCast'&&e.side===1&&e.artifactId==='x').map(e=>e.manaCost);
 assert.deepEqual(paid(old),[7,7]);assert.deepEqual(paid(next),[7,10]);assert.equal(next.events.filter(e=>e.type==='artifactCanceled'&&e.artifactId==='x').length,1);
 assert.equal(next.events.filter(e=>e.type==='modifier'&&e.artifactId==='x').length,1);assert.equal(next.sides[1].mana,83);
});
