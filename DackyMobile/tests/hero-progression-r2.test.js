import test from 'node:test';
import assert from 'node:assert/strict';
import {createNewGame,doAction,advance,migrateSave,quoteHeroCultivation,quoteHeroRefinement,quoteProgressionExchange,quoteDispatchTroops} from '../src/engine.js';
import {ITEMS} from '../src/catalog.js';
import {heroCultivating,r2BattleReward,R2_TIERS,R2_BOOKS,r2RoomSlots} from '../src/hero-progression-r2.js';
const H=3600000,t=Date.UTC(2026,11,10,0),item=id=>ITEMS.find(i=>String(i.mobileSourceId)===id);
const act=(s,type,p={},at=s.lastTickAt)=>doAction(s,{type,...p},at);
function setup(){let s=createNewGame('R2',t);s.levels.manor=Math.max(1,s.levels.manor);s.heroes[0].assigned=false;s.heroes[0].sourceSquad={};s.heroes[0].level=1;s.heroes[0].xp=0;s.heroes[0].combatSkillPoints=0;s.heroes[0].affinity=0;return s;}
test('R2 free timed room credits only actual elapsed time, preserves Save v4, and records once',()=>{
 let s=setup(),id=s.heroes[0].id,food=s.resources.food,gold=s.resources.gold,events=(s.d08Runtime?.events||[]).filter(x=>x.event==='cultivationCompleted').length;
 let q=quoteHeroCultivation(s,id,2,t);assert.equal(q.available,true,q.reason);assert.equal(q.xp,20000);
 s=act(s,'startCultivation',{heroId:id,hours:2});assert.equal(s.resources.food,food);assert.equal(s.resources.gold,gold);assert.equal(s.heroes[0].level,1);assert.ok(heroCultivating(s,id));
 assert.throws(()=>act(s,'assignHero',{heroId:id}),/Tiên cảnh/);
 s=migrateSave(JSON.parse(JSON.stringify(s)),t);assert.ok(heroCultivating(s,id));
 s=advance(s,t+H).state;assert.equal(s.heroes[0].level,1);assert.ok(heroCultivating(s,id));
 s=advance(s,t+2*H).state;assert.ok(s.heroes[0].level>1);assert.equal(s.heroes[0].combatSkillPoints,0);assert.equal(s.heroes[0].affinity,0);assert.equal(heroCultivating(s,id),false);
 assert.equal(s.d08Runtime.heroProgressionR2.last[id].xp,20000);
 assert.equal(s.d08Runtime.events.filter(x=>x.event==='cultivationCompleted').length,events+1);
 let level=s.heroes[0].level,xp=s.heroes[0].xp;s=advance(s,t+2*H).state;assert.equal(s.heroes[0].level,level);assert.equal(s.heroes[0].xp,xp);
 assert.equal(s.version,4);
});
test('R2 cancel, boost, 18h limit and real Buzhou gate',()=>{
 let s=setup(),id=s.heroes[0].id;s.items.push(item('4405').id);
 s=act(s,'startCultivation',{heroId:id,hours:2,boost:true});assert.ok(!s.items.includes(item('4405').id));
 s=act(s,'cancelCultivation',{heroId:id},t+H);assert.equal(s.d08Runtime.heroProgressionR2.last[id].xp,12500);
 assert.equal(quoteHeroCultivation(s,id,12,s.lastTickAt,{floor:1}).available,false);
 s=act(s,'startCultivation',{heroId:id,hours:12});s=advance(s,t+13*H).state;
 assert.equal(quoteHeroCultivation(s,id,6,t+13*H).available,false);
});
test('R2 battle budget is difficulty-based with 50% defeat, tower source XP exact',()=>{
 assert.deepEqual(r2BattleReward({level:1},true),{xp:5000,skill:600,phase:0});
 assert.deepEqual(r2BattleReward({level:1},false),{xp:2500,skill:300,phase:0});
 assert.equal(r2BattleReward({buzhouFloor:5},true).skill,4800);
 assert.equal(r2BattleReward({level:100},true,2,12345).xp,12345);
});
test('R2 floor-specific book receipt and cooldown survive reload',()=>{
 let s=setup(),id=s.heroes[0].id;s.world.buzhouFloor=1;
 let q=quoteHeroCultivation(s,id,12,t,{floor:1});assert.equal(q.available,true,q.reason);
 s=act(s,'startCultivation',{heroId:id,hours:12,floor:1});s=advance(s,t+12*H).state;assert.ok(s.items.includes(item(R2_BOOKS[0]).id));
 assert.equal(quoteHeroCultivation(s,id,12,s.lastTickAt,{floor:1}).available,false);
 let n=s.items.filter(i=>i===item(R2_BOOKS[0]).id).length;s=migrateSave(JSON.parse(JSON.stringify(s)),s.lastTickAt);s=advance(s,s.lastTickAt).state;assert.equal(s.items.filter(i=>i===item(R2_BOOKS[0]).id).length,n);
});
test('R2 refinement quote requires matching material, caps and preserves root on failure',()=>{
 let s=setup(),id=s.heroes[0].id,q=quoteHeroRefinement(s,id,'4716');assert.equal(q.available,false);
 for(const sid of ['4716','4717','4723','8955','8956'])s.items.push(item(sid).id);
 const eligible=Object.keys(R2_TIERS).map(sid=>quoteHeroRefinement(s,id,sid)).find(q=>q.available);assert.ok(eligible,'starter must have an eligible bottle');
 s=act(s,'refineHero',{heroId:id,sourceId:eligible.sourceId});const last=s.d08Runtime.heroProgressionR2.last[id];assert.equal(last.rootAfter,last.rootBefore+last.gained);assert.ok(last.rootAfter<=eligible.cap);assert.ok(!s.items.includes(item(eligible.sourceId).id));
 const re=migrateSave(JSON.parse(JSON.stringify(s)),s.lastTickAt);assert.equal(re.heroes[0].mobileRootBonuses?.[eligible.sourceId]||0,s.heroes[0].mobileRootBonuses?.[eligible.sourceId]||0);
});
test('R2 earned exchange debits contribution once and respects daily purchase limit',()=>{
 let s=setup();s.d08Runtime.heroProgressionR2.contribution=100;
 s=act(s,'exchangeProgression',{sourceId:'4303',count:1});assert.equal(s.d08Runtime.heroProgressionR2.contribution,90);assert.ok(s.items.includes(item('4303').id));assert.equal(quoteProgressionExchange(s,'4303').available,false);
 assert.throws(()=>act(s,'exchangeProgression',{sourceId:'4303',count:1}),/giới hạn/);
});
