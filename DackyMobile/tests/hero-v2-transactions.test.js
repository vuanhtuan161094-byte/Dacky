import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import {ITEMS} from '../src/catalog.js';
import {potentialAvailable} from '../src/hero-rules-d01.js';
import {experienceForLevel} from '../src/simulated-world.js';
const at=1796832000000;
const item=sid=>{const i=ITEMS.find(x=>String(x.mobileSourceId)===sid&&x.type==='vật phẩm');assert.ok(i,sid);return i.id;};
function fixture(level=100){let s=E.createNewGame('HERO V2 prepared boundary fixture',at);Object.assign(s.levels,{storehouse:30,granary:30,foundry:1,market:1});s.resources.gold=500000;s.heroes[0].assigned=false;s.heroes[0].level=level;s.heroes[0].highestLevel=level;return E.migrateSave(s,at);}
let seq=0;
const action=(s,type,extra={})=>E.doAction(s,{type,heroId:s.heroes[0].id,commandId:'hero-v2-transaction-'+(++seq),...extra},at);
test('multi-attribute draft is pure, exact ledger and duplicate command guard; malformed V2 rejected',()=>{let s=fixture(100),h=s.heroes[0];const before=JSON.stringify(s),draft={physical:300,vitality:200},q=E.quotePotentialDraft(s,h.id,draft);assert.equal(JSON.stringify(s),before);s=action(s,'allocatePotential',{draft,quoteRevision:q.revision});assert.equal(s.heroes[0].potential.physical,300);assert.equal(s.heroes[0].potential.vitality,200);assert.equal(potentialAvailable(s.heroes[0]),q.remaining);assert.equal(E.heroCombatDetails(s.heroes[0],s).stats.attack,q.after.attack);const reload=E.migrateSave(JSON.parse(JSON.stringify(s)),at);assert.deepEqual(reload.heroes[0].v2AllocationLedger,s.heroes[0].v2AllocationLedger);assert.throws(()=>action(s,'allocatePotential',{draft:{physical:1},quoteRevision:q.revision}),/Trạng thái/);const malformed=structuredClone(s);malformed.heroes[0].potential.physical++;assert.throws(()=>E.migrateSave(malformed,at),/Sổ tiềm năng không khớp/);});
test('typed ascension consumes correct order once, then existing Xu deification quote and actual debit',()=>{let s=fixture(100);s.items.push(item('4724'));assert.equal(E.quoteHeroEvolution(s,s.heroes[0].id,'ascend').available,false);s.items.push(item('4725'));const q=E.quoteHeroEvolution(s,s.heroes[0].id,'ascend');assert.ok(q.available,q.reason);const gold=s.resources.gold;s=action(s,'ascendHero',{quoteRevision:q.revision});assert.equal(s.resources.gold,gold-q.gold);assert.equal(s.heroes[0].level,1);assert.equal(s.heroes[0].ascensionCount,1);assert.equal(s.heroes[0].ascensionRetained.arcane,q.after.retained.arcane);assert.equal(s.items.filter(id=>id===item('4725')).length,0);assert.ok(s.items.includes(item('4724')));s.d08Runtime.xu=80;const sku=E.quoteXuPurchase(s,'xu-8747',at);assert.ok(sku?.available);s=action(s,'buyXu',{skuId:'xu-8747'});assert.equal(s.d08Runtime.xu,0);assert.ok(s.items.includes(item('8747')));const d=E.quoteHeroEvolution(s,s.heroes[0].id,'deify');assert.ok(d.available,d.reason);s=action(s,'deifyHero',{quoteRevision:d.revision});assert.equal(s.heroes[0].divineLevel,1);assert.equal(s.items.includes(item('8747')),false);assert.equal(s.heroes[0].v2EvolutionReceipts.length,2);});
test('full reset preserves >10m XP, allocations and skill, deliberate resume',()=>{let s=fixture(100);s=action(s,'allocatePotential',{draft:{physical:10}});s.heroes[0].skillLevel=7;s.items.push(...Array(10).fill(item('4920')));const pool=Array.from({length:99},(_,i)=>experienceForLevel(i+1)).reduce((a,b)=>a+b,0);assert.ok(pool>10_000_000);s=action(s,'useItem',{itemId:item('4920')});assert.equal(s.heroes[0].level,1);assert.equal(s.heroes[0].xp,pool);assert.equal(s.heroes[0].skillLevel,7);assert.equal(s.heroes[0].potential.physical,10);s=E.migrateSave(JSON.parse(JSON.stringify(s)),at);assert.equal(s.heroes[0].xp,pool);s=action(s,'reinvestHeroXp');assert.equal(s.heroes[0].level,100);assert.equal(s.heroes[0].xp,0);});

test('4951 returns only current-level allocation, retains earlier allocations and total XP',()=>{
 let s=fixture(3),h=s.heroes[0],total=potentialAvailable(h);
 assert.ok(total>0);s=action(s,'allocatePotential',{draft:{physical:total}});
 h=s.heroes[0];const current=h.v2AllocationLedger.filter(r=>r.bucket==='level:3').reduce((n,r)=>n+r.points,0);
 assert.ok(current>0&&current<total);const xp=h.xp;s.items.push(item('4951'));
 s=action(s,'useItem',{itemId:item('4951')});h=s.heroes[0];
 assert.equal(h.level,2);assert.equal(h.xp,xp+experienceForLevel(2));assert.equal(h.potential.physical,total-current);
 assert.equal(h.v2AllocationLedger.some(r=>r.bucket==='level:3'),false);assert.equal(s.items.includes(item('4951')),false);
 assert.deepEqual(E.migrateSave(JSON.parse(JSON.stringify(s)),at).heroes[0].v2AllocationLedger,h.v2AllocationLedger);
});
test('8742 requires deification, retains accumulated progression and consumes exact items',()=>{
 let s=fixture(100);s.items.push(item('8742'));
 assert.throws(()=>action(s,'useItem',{itemId:item('8742')}),/Phong thần/);
 s.items.push(item('4725'));s=action(s,'ascendHero',{quoteRevision:E.quoteHeroEvolution(s,s.heroes[0].id,'ascend').revision});
 s.d08Runtime.xu=80;s=action(s,'buyXu',{skuId:'xu-8747'});s=action(s,'deifyHero',{quoteRevision:E.quoteHeroEvolution(s,s.heroes[0].id,'deify').revision});
 // Prepared XP, not an earned grant. Actual level-up and reset use the canonical action.
 s.heroes[0].xp=experienceForLevel(1);s=action(s,'reinvestHeroXp');
 const h=s.heroes[0],level=h.level,allocated=structuredClone(h.potential),skill=h.skillLevel,divine=h.divineLevel,remaining=h.xp;
 assert.equal(level,2);assert.ok(h.deified);
 s=action(s,'useItem',{itemId:item('8742')});const after=s.heroes[0];
 assert.equal(after.level,1);assert.equal(after.xp,remaining+experienceForLevel(1));assert.deepEqual(after.potential,allocated);
 assert.equal(after.skillLevel,skill);assert.equal(after.divineLevel,divine);assert.equal(after.deified,true);assert.equal(s.items.includes(item('8742')),false);
});


test('prepared V2 rebirth and divine transactions match canonical quote and gold ledger',()=>{
 let s=fixture(59),h=s.heroes[0];
 Object.assign(h,{ascended:true,ascensionCount:1,deified:true,divineLevel:1});
 s=E.migrateSave(s,at);h=s.heroes[0];
 const q=E.quoteHeroEvolution(s,h.id,'rebirth'),gold=s.resources.gold,rootBonus=h.rootBonus||0,rebirths=h.rebirths||0;
 assert.ok(q.available,q.reason);
 s=action(s,'rebirthHero',{quoteRevision:q.revision});h=s.heroes[0];
 assert.equal(s.resources.gold,gold-q.gold);assert.equal(h.level,1);assert.equal(h.rebirths,rebirths+1);assert.equal(h.rootBonus,rootBonus+2);assert.equal(potentialAvailable(h),q.after.potential);
 const rb=h.v2EvolutionReceipts.at(-1);assert.equal(rb.kind,'rebirth');assert.equal(rb.gold,q.gold);assert.deepEqual(rb.after,q.after);
 const d=E.quoteHeroEvolution(s,h.id,'divine'),dg=s.resources.gold,dl=h.divineLevel;
 assert.ok(d.available,d.reason);
 s=action(s,'trainDivine',{quoteRevision:d.revision});h=s.heroes[0];
 assert.equal(h.divineLevel,dl+1);assert.equal(s.resources.gold,dg-d.gold);
 const dr=h.v2EvolutionReceipts.at(-1);assert.equal(dr.kind,'divine');assert.equal(dr.gold,d.gold);assert.deepEqual(dr.after,d.after);
 const re=E.migrateSave(JSON.parse(JSON.stringify(s)),at);assert.equal(re.version,4);assert.equal(re.heroes[0].rebirths,h.rebirths);assert.equal(re.heroes[0].divineLevel,h.divineLevel);assert.deepEqual(re.heroes[0].v2EvolutionReceipts,h.v2EvolutionReceipts);
});
