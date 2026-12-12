import test from 'node:test';
import assert from 'node:assert/strict';
import {createNewGame,doAction,productionPerHour,quoteBuilding,quoteResearch,quoteTrainingOrder,localTrainingQuote} from '../src/engine.js';
import {governorRosterRow,governorRosterSize} from '../src/gov-r3-roster.js';
import {governorProfile,activeGovernorProfile,governorIndustryBonus,governorProductionFactor,governorQueueFactor,GOV_R3_EFFECTIVE_AT} from '../src/d05-governance.js';
import {satelliteProduction,satelliteBuildingQuote} from '../src/d05-runtime.js';
import {TROOPS} from '../src/catalog.js';
const now=1800000000000,near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+' vs '+b);
function fixture(id){const s=createNewGame('GOV-R3',now),h={...s.heroes[0],id,level:150,assigned:false,sourceSquad:{},equipment:{},ascended:false,ascensionCount:0,rebirths:0,deified:false};s.heroes=[h];s.levels.government=1;s.d08Runtime.g03.heroStation={[id]:'capital'};s.d08Runtime.governors={};return s;}
test('GOV-R3 roster and exact 10000% cap with no jade or off-specialty inflation',()=>{
 assert.equal(governorRosterSize,482);assert.equal(governorRosterRow('hero-01').primary,'industry');assert.equal(governorRosterRow('hero-05').primary,'agriculture');assert.equal(governorRosterRow('missing'),null);
 for(const q of [0,.1,.25,.5,.75,1]){near(governorIndustryBonus({mode:'agriculture',q,affinity:1},'food'),100*q);near(governorIndustryBonus({mode:'agriculture',q,affinity:1},'iron'),.1*q);assert.equal(governorIndustryBonus({mode:'agriculture',q,affinity:1},'jade'),0);}
 near(governorIndustryBonus({mode:'agriculture',q:1,affinity:.85},'food'),85.015);near(governorIndustryBonus({mode:'agriculture',q:1,affinity:.7},'food'),70.03);
});
test('GOV-R3 capital industry term only, actual local eligibility, legacy activation boundary',()=>{
 const s=fixture('hero-05'),h=s.heroes[0],industry={food:10000,timber:10000,stone:10000,iron:10000,gold:10000,jade:1},zero={food:0,timber:0,stone:0,iron:0,gold:0,jade:0},base=productionPerHour(s,industry),baseFixed=productionPerHour(s,zero);
 s.d08Runtime.governors.capital=h.id;const p=activeGovernorProfile(s,'capital');assert.ok(p);near(p.q,Math.min(1,(40+90+5+6)/350));
 const out=productionPerHour(s,industry);for(const k of Object.keys(industry))near(out[k]-baseFixed[k],(base[k]-baseFixed[k])*(1+governorIndustryBonus(p,k)));
 s.lastTickAt=GOV_R3_EFFECTIVE_AT-1;assert.equal(governorProductionFactor(s,'capital','food'),1);s.lastTickAt=now;s.d08Runtime.g03.heroStation[h.id]='node-002';assert.equal(governorProductionFactor(s,'capital','food'),1);
});
test('GOV-R3 satellite industry independent of capital and no NPC factor',()=>{
 const s=fixture('hero-01'),h=s.heroes[0],c={id:'node-002',nodeId:'node-002',level:5,population:1000,morale:82,taxRate:20,resources:{food:5000,timber:5000,stone:5000,iron:5000,gold:5000,jade:0},buildings:{government:1},isCapital:false};s.cities.push(c);s.world.captures.push(c.nodeId);s.d08Runtime.g03.heroStation[h.id]=c.id;
 const industry={food:10000,timber:10000,stone:10000,iron:10000,gold:10000,jade:1},zero={food:0,timber:0,stone:0,iron:0,gold:0,jade:0},base=satelliteProduction(c,s,industry),fixed=satelliteProduction(c,s,zero);
 s.d08Runtime.governors[c.id]=h.id;const p=activeGovernorProfile(s,c.id);assert.ok(p);const out=satelliteProduction(c,s,industry);for(const k of Object.keys(industry))near(out[k]-fixed[k],(base[k]-fixed[k])*(1+governorIndustryBonus(p,k)));assert.equal(governorProductionFactor(s,'capital','iron'),1);s.world.captures=[];assert.equal(governorProductionFactor(s,c.id,'iron'),1);
});
test('GOV-R3 existing new-order quotes only, internal and military specialization',()=>{
 const s=fixture('hero-11'),h=s.heroes[0];const b=quoteBuilding(s,'farm'),r=quoteResearch(s,'tech-01');s.d08Runtime.governors.capital=h.id;const p=activeGovernorProfile(s,'capital');assert.equal(p.mode,'internal');near(quoteBuilding(s,'farm').seconds,b.seconds/(1+.25*p.q));near(quoteResearch(s,'tech-01').seconds,r.seconds/(1+.15*p.q));assert.deepEqual(quoteBuilding(s,'farm').cost,b.cost);assert.equal(governorQueueFactor(s,'capital','training'),1);
 const m=fixture('hero-24'),t=TROOPS.find(t=>String(t.mobileSourceId)==='1000'),mq=quoteTrainingOrder(m,t.id,100);m.d08Runtime.governors.capital=m.heroes[0].id;const mp=activeGovernorProfile(m,'capital');assert.equal(mp.mode,'military');const after=quoteTrainingOrder(m,t.id,100);assert.ok(after.durationMs<=mq.durationMs);assert.deepEqual(after.cost,mq.cost);assert.equal(after.populationCost,mq.populationCost);
});
