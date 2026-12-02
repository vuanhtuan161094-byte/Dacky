import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_RULES,rosterCapacity,deploymentCapacity,normalizeHeroProgress,potentialAvailable,heroIdentity,talentCost,recruitmentQuote,recruitmentOffers } from '../src/hero-rules-d01.js';
import { sourceGrowth,createSourceDuelHero } from '../src/combat/hero-progression.js';
import { distributeSquads,aggregateSquadStacks } from '../src/combat/squad-ownership.js';
import { resolveArmyBattle } from '../src/combat/army-battle.js';
import { buildSourceIndex } from '../src/combat/source-rules.js';
import { MOBILE_SOURCE_DATABASE } from '../src/mobile-source-catalog.js';
test('D01 caps and legacy progress survive level reset',()=>{
 assert.equal(HERO_RULES.levelCap,300);assert.equal(rosterCapacity({levels:{manor:19}}),100);assert.equal(deploymentCapacity({levels:{citadel:20}}),6);
 const h=normalizeHeroProgress({level:1,ascended:true,potential:{attack:50},rebirths:2});
 assert.equal(h.ascensionCount,1);assert.equal(h.highestLevel,80);assert.equal(h.potential.attack,50);assert.equal(potentialAvailable(h),370);
 const x=normalizeHeroProgress({level:300,rebirths:5,potential:{physical:100}});x.level=1;assert.equal(potentialAvailable(x),1450);
 assert.equal(talentCost({talentRank:4}),80);assert.equal(talentCost({talentRank:5}),null);
});
test('D01 all source hero identities are stable and level-300 profiles finite',()=>{
 const db=MOBILE_SOURCE_DATABASE,idx=buildSourceIndex(db),rows=db.categories['than-tien'],byId=new Map(rows.map(x=>[String(x.id),x])),talents=new Set();
 for(const p of Object.values(idx.heroes)){
  const grade=byId.get(p.id).quality,id=heroIdentity(p,grade);
  assert.deepEqual(id,heroIdentity(p,grade));assert.ok(id.coefficient>=.85&&id.coefficient<=1.25);talents.add(id.talent.id);
  const stats=createSourceDuelHero({...p,baseLevel:1,root:p.root+5,growthCoefficient:id.coefficient,ascensionCount:5},{level:300}).stats;
  assert.ok(Object.values(stats).every(Number.isFinite),p.name);
 }
 assert.equal(talents.size,rows.length);
});
test('D01 six squads preserve exact troop count',()=>{
 const party=Array.from({length:6},(_,i)=>({heroId:'h'+i,vitality:100}));
 const out=distributeSquads([{id:'u',count:601}],party);
 assert.equal(out.length,6);assert.equal(aggregateSquadStacks(out)[0].count,601);
});
test('D01 recruitment quote shares offer seed and accepts duplicate on full roster',()=>{
 const common={id:'c',mobileSourceId:'c',mobileQuality:2,wisdom:20},rare=Array.from({length:12},(_,i)=>({id:'r'+i,mobileSourceId:'r'+i,mobileQuality:4,wisdom:20})),pool=[common,...rare];
 const state={profile:{createdAt:42},levels:{altar:1,manor:1,hostel:1},heroes:[{id:'c'},...Array.from({length:9},(_,i)=>({id:'other'+i}))],stats:{heroesRecruited:1},resources:{gold:10000,jade:100},gameplay:{}};
 const offers=recruitmentOffers(state,pool,0);assert.equal(offers.length,8);assert.deepEqual(offers,recruitmentOffers(state,pool,0));
 assert.equal(recruitmentQuote(state,common,pool,0).available,true);
 assert.equal(recruitmentQuote(state,rare.find(h=>!offers.includes(h.id)),pool,0).unlocked,false);
});
const index={heroes:{h:{id:'h',name:'H',occupation:'Giáp sĩ',physical:100},e:{id:'e',name:'E',occupation:'Giáp sĩ',physical:100}},artifacts:{a:{id:'a',name:'A',status:'MAPPED',requiredLevel:1,occupation:'Mọi nghề',ownerIds:[],manaCost:10,ops:[{kind:'troopLoss',side:'enemy',ratio:.10}]},b:{id:'b',name:'B',status:'MAPPED',requiredLevel:1,occupation:'Mọi nghề',ownerIds:[],manaCost:20,ops:[{kind:'modifier',side:'own',stat:'attack',ratio:.10}]}}};
const troops={u:{id:'u',attack:10,defense:10,life:10,speed:1,lane:'front',role:'infantry'}};
function run(mana){return resolveArmyBattle({index,troops,sides:[{heroId:'h',instanceId:'h',level:100,mana,maxMana:100,vitality:1000,maxVitality:1000,equippedArtifactIds:['a','b'],ownedArtifactIds:['a','b'],combatSkills:{'Mưu lược':{level:50},'Tử chiến':{level:50},'Ban phúc':{level:50}},stacks:[{id:'u',count:300,initialCount:1000}],divineLevel:10,occupation:'Giáp sĩ'},{heroId:'e',instanceId:'e',level:100,mana:0,maxMana:0,vitality:1000,maxVitality:1000,equippedArtifactIds:[],stacks:[{id:'u',count:1000}]}],policy:{maxRounds:1,artifactCastsPerRound:2,enableTacticsV8:true},seed:1})}
test('D01 two distinct casts debit remaining MP and all learned skills trigger',()=>{
 const r=run(100),casts=r.events.filter(e=>e.type==='artifactCast'&&e.side===0);
 assert.equal(casts.length,2);assert.equal(new Set(casts.map(x=>x.artifactId)).size,2);assert.equal(r.commanders[0][0].mana,70);
 const names=r.events.filter(e=>e.type==='combatSkill').map(e=>e.name);for(const n of ['Mưu lược','Tử chiến','Ban phúc'])assert.ok(names.includes(n));
 assert.ok(r.events.some(e=>e.type==='divineSkill'));
 assert.equal(run(15).events.filter(e=>e.type==='artifactCast'&&e.side===0).length,1);
});
