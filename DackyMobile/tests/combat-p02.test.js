import test from 'node:test';
import assert from 'node:assert/strict';
import {MOBILE_SOURCE_DATABASE} from '../src/mobile-source-catalog.js';
import {buildSourceIndex} from '../src/combat/source-rules.js';
import {ARTIFACT_TREES} from '../src/combat/artifact-evolution-data.js';
import {canEquip} from '../src/combat/army-artifacts.js';
import {resolveArmyBattle} from '../src/combat/army-battle.js';
import {D08_TROOPS} from '../src/d08-runtime-data.js';
import {gemMixedHitProfile} from '../src/combat/gem-d04.js';
import {p02GuardMode,P02_POLICY,p02Defense,p02Shortage,pairTrait} from '../src/combat/p02-policy.js';
import {g03Freeze} from '../src/g03-armies.js';
import {readManualBattle} from '../src/combat/manual-snapshot.js';
import {recordArtifactMastery,artifactEvolutionQuote,buyArtifactEvolution,commanderEvolution} from '../src/combat/artifact-evolution.js';
import {syncArtifactCopies,equippedCopy} from '../src/combat/artifact-copies.js';
const index=buildSourceIndex(MOBILE_SOURCE_DATABASE),ids=['5051','5053','5054','5057','5059','5060','5105','5117','8824','8825','8827','8832','8837','8838'],heroes=Object.keys(index.heroes),h=heroes[0],h2=heroes[1];
const troops=Object.fromEntries(D08_TROOPS.map(t=>[t.id,{id:t.id,mobileSourceId:t.id,attack:t.stats['Công'],defense:t.stats['Thủ'],life:t.stats['Máu'],speed:t.stats['Tốc'],role:'infantry',lane:'front'}]));
const p={nativeHp:true,equipmentSetModel:'source-v1',exactD02:true,professionModel:'restore-v1',commandGrowthModel:'strong-v2',damageScale:.24,maxRounds:2,artifactCastsPerRound:2,unknownManaCost:null,artifactManaOverrides:{'8825':200,'8827':150,'8838':150},enableSimulatedConversion:true},enabled={...p,p02Policy:P02_POLICY,p02ShortageLoss:0};
const side=(hero,id,stacks,arts=[],commands={1:{artifactId:null,artifactId2:null},2:{artifactId:null,artifactId2:null}})=>({heroId:hero,instanceId:id,level:150,vitality:1000,maxVitality:3000,mana:10000,maxMana:10000,equippedArtifactIds:arts,ownedArtifactIds:arts,roundCommands:commands,stacks,stance:'balanced',morale:80});
const s=(id,count=5000)=>({id,count}),run=(sides,policy=enabled,idx=index)=>resolveArmyBattle({index:idx,troops,sides:structuredClone(sides),seed:17,policy});
const pick=id=>heroes.find(h=>canEquip(index.artifacts[id],index.heroes[h],{level:150}).ok);
const effect=(id,tier)=>{const t=ARTIFACT_TREES.find(x=>x.id===id),e=t.branches.find(x=>x.key==='guard').nodes[tier-1].effect;return {...e,opIndex:-1,p02Guard:p02GuardMode(index.artifacts[id],e)};};
const buff={id:'p02-test-buff',name:'fixture buff',occupation:'Mọi nghề',requiredLevel:1,ownerIds:[],manaCost:1,status:'MAPPED',ops:[{kind:'modifier',side:'own',stat:'attack',ratio:.1}]},fixtureIndex={...index,artifacts:{...index.artifacts,[buff.id]:buff}};
function guardFixture(id,tier,negative=false){
 const a=side(pick(id),'player',[s(id==='8825'?'1001':'1000')],[id],{1:{artifactId:id,artifactId2:null},2:{artifactId:null,artifactId2:null}});
 a.artifactEvolution={[id]:effect(id,tier)};a.artifactCopyIds={[id]:'copy-'+id};
 const b=side(h2,'npc',[s(id==='8825'?'1000':'1001')],id==='8825'&&!negative?[buff.id]:[],{1:{artifactId:id==='8825'&&!negative?buff.id:null,artifactId2:null},2:{artifactId:null,artifactId2:null}});
 if(negative){if(id==='5053')a.vitality=a.maxVitality;else if(['5059','5105'].includes(id)){a.vitality=1;b.vitality=1;}else if(id!=='8825')a.mana=0;}
 return [a,b];
}
test('P02 exact 42 Guard nodes: compiled source, successful cast, exact round and tier',()=>{
 for(const id of ids)for(let tier=1;tier<=3;tier++){
  assert.ok(effect(id,tier).p02Guard,id);
  const result=run(guardFixture(id,tier),enabled,fixtureIndex),g=result.events.filter(e=>e.type==='artifactEvolutionGuard'&&e.artifactId===id);
  assert.equal(g.length,1,id);assert.equal(g[0].ratio,tier*.02,id);assert.equal(g[0].round,['5057','5060'].includes(id)?2:1,id);
  assert.ok(!result.events.some(e=>e.type==='artifactCanceled'&&e.artifactId===id));
 }
});
test('P02 negative Guard: no mana, zero transfer, unchanged HP, empty dispel and HOLD',()=>{
 for(const id of ['5051','5053','5057','5059','5060','5105','8825','8827'])assert.ok(!run(guardFixture(id,1,true),enabled,fixtureIndex).events.some(e=>e.type==='artifactEvolutionGuard'&&e.artifactId===id),id);
 assert.equal(effect('5056',1).p02Guard,null);
 assert.equal(p02GuardMode(index.artifacts['8906'],{kind:'conditional_guard',sourceType:'spell_seal',sequence:1,guardPct:2}),null);
 assert.ok(!run(guardFixture('5057',1),p,fixtureIndex).events.some(e=>e.type==='artifactEvolutionGuard'));
 const skipped=guardFixture('5060',1);skipped[1].equippedArtifactIds=['5057'];skipped[1].ownedArtifactIds=['5057'];skipped[1].roundCommands[1].artifactId='5057';
 assert.ok(!run(skipped).events.some(e=>e.type==='artifactEvolutionGuardScheduled'));
 const lethal=guardFixture('5057',1);lethal[0].stacks=[s('1000',1)];lethal[1].stacks=[s('1001',500000)];
 assert.ok(!run(lethal).events.some(e=>e.type==='artifactEvolutionGuardScheduled'));
});
test('P02 canonical mixed player, unchanged healthy homogeneous and NPC traversal; exact pair product',()=>{
 const clean=[side(h,'a',[s('1000')]),side(h2,'b',[s('1001')])];assert.deepEqual(run(clean),run(clean,p));
 const mix=[side(h,'a',[s('1000'),s('1002')]),side(h2,'b',[s('1001'),s('1003')])];mix[0].gemEffects=[{target:'counter_damage',attacker:'spear',defender:'cavalry',value:10},{target:'counter_crit_chance',attacker:'archer',defender:'shield',value:10}];
 const rev=structuredClone(mix);rev[0].stacks.reverse();assert.deepEqual(run(mix),run(rev));
 assert.deepEqual(run(mix).sides[1].stacks.map(t=>t.id),['1001','1003']);
 const weighted=gemMixedHitProfile([{target:'counter_damage',attacker:'spear',defender:'shield',value:10}],[{family:'Trường kích',weight:50000},{family:'Cung tiễn',weight:175000}],1,()=>.99,()=>{},pairTrait)('Đao thuẫn');assert.ok(Math.abs(weighted-(50000*1.1+175000*.99)/225000)<1e-10);
 const grouped=structuredClone(mix);grouped[0].reserves=[side(h2,'reserve',[])];grouped[0].stacks.push(s('1003',200));grouped[0].squadStacks=[[s('1000'),s('1002')],[s('1003',200)]];grouped[1].squadStacks=[grouped[1].stacks];
 const reversed=structuredClone(grouped);reversed[0].squadStacks[0].reverse();reversed[0].stacks.reverse();assert.deepEqual(run(grouped),run(reversed));
});
test('P02 signed shortage in actual hit; new G03 freeze only; existing frozen snapshot untouched',()=>{
 for(const [h,l] of [[0,0],[6,.15],[12,.3],[24,.3]])assert.ok(Math.abs(p02Shortage(h)-l)<1e-10);
 assert.ok(Math.abs(p02Defense(.2,.3)+.1)<1e-10);assert.ok(Math.abs(p02Defense(1.2,.3)-.7)<1e-10);
 const clean=[side(h,'a',[s('1000')]),side(h2,'b',[s('1001')])];
 const damage=(l,d)=>{const x=structuredClone(clean);x[0].armyDefense=d;return run(x,{...enabled,p02ShortageLoss:l,maxRounds:1}).events.find(e=>e.type==='hpDamage'&&e.side===1).amount;};
 assert.ok(damage(.3,0)>damage(.15,0)&&damage(.15,0)>damage(0,0));assert.equal(damage(.3,1.2),damage(.3,1));
 const q={battleId:'new',seed:17,troops:{'1000':5000},commanderIds:['a'],shortageHours:12};
 const build=()=>({input:{battleId:q.battleId,seed:q.seed,sides:structuredClone(clean),policy:{...p}}});g03Freeze({},q,build);
 assert.equal(q.battleInput.policy.p02Policy,P02_POLICY);assert.ok(Math.abs(q.battleInput.policy.p02ShortageLoss-.3)<1e-10);assert.ok(Math.abs(q.battleInput.sides[0].armyAttack+.3)<1e-10);
 const reload=JSON.parse(JSON.stringify(q)),old=structuredClone(q.battleInput);delete old.policy.p02Policy;delete old.policy.p02ShortageLoss;old.sides[0].armyDefense=-.3;
 const oldQ={...q,battleInput:old};g03Freeze({},oldQ,()=>{throw Error('must not rebuild')});assert.deepEqual(oldQ.battleInput,old);assert.deepEqual(readManualBattle(reload),q.battleInput);
});
test('P02 per-copy Guard purchase and mastery: day AND receipt, canceled/duplicate/cap',()=>{
 const id='5051',item={id:'item-'+id,mobileSourceId:id,type:'pháp bảo'},items=[item],hero={id:pick(id),level:150,equipment:{artifact:item.id}},state={profile:{createdAt:0},lastTickAt:29*86400000,heroes:[hero],items:[],queues:{},gameplay:{questVouchers:1000},d08Runtime:{}};
 syncArtifactCopies(state,items);const copy=equippedCopy(state,hero,item.id);copy.casts=29;
 assert.equal(artifactEvolutionQuote(state,hero,item,'guard',items,index).available,false);copy.casts=30;state.lastTickAt=28*86400000;assert.equal(artifactEvolutionQuote(state,hero,item,'guard',items,index).available,false);
 state.lastTickAt=29*86400000;const quote=buyArtifactEvolution(state,hero,item,'guard',items,index);assert.equal(state.gameplay.questVouchers,1000-quote.node.voucherCost);assert.equal(commanderEvolution(state,[id],items,index,hero)[id].p02Guard,'lockSwitch');
 const event={type:'artifactCast',side:0,round:1,castSlot:1,artifactId:id,artifactCopyId:copy.id};
 recordArtifactMastery(state,{events:[event,{...event,type:'artifactCanceled'}]},items);assert.equal(copy.casts,30);
 recordArtifactMastery(state,{events:[event,{...event,round:2}]},items);assert.equal(copy.casts,31);
 copy.casts=180;recordArtifactMastery(state,{events:[event]},items);assert.equal(copy.casts,180);
});

test('release 15.02 exact 625 directed D02 source pairs and native representative consumers',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {D02_COUNTERS}=await import('../src/combat/specialty-d02.js');
 const {counterPair,tacticalProfile}=await import('../src/combat/tactics-v6.js');
 const baseline=JSON.parse(await readFile(new URL('../docs/D02_TROOP_DESIGN_BASELINE.json',import.meta.url),'utf8'));
 const rows=baseline.matrix,ids=D08_TROOPS.map(t=>String(t.id));
 assert.equal(ids.length,25);assert.equal(new Set(ids).size,25);
 assert.equal(rows.length,625);assert.equal(Object.keys(D02_COUNTERS).length,625);
 const seen=new Set();
 for(const row of rows){
  const a=String(row.attacker),b=String(row.defender),key=a+':'+b,expected=Number(row.percent)/100;
  assert.ok(ids.includes(a)&&ids.includes(b)&&!seen.has(key),key);seen.add(key);
  assert.ok(Object.hasOwn(D02_COUNTERS,key),key);
  assert.ok(Math.abs(D02_COUNTERS[key]-expected)<1e-10,key);
  const direct=counterPair(troops[a],troops[b],{exactD02:true});
  assert.equal(direct.evidence,'D02_EXACT_MATRIX',key);
  assert.ok(Math.abs(direct.ratio-expected)<1e-10,key);
  const tactical=tacticalProfile([s(a)],[s(b)],troops,{exactD02:true});
  assert.equal(tactical.sourceCoverage,1,key);
  assert.ok(Math.abs(tactical.counter-expected)<1e-10,key);
 }
 assert.equal(seen.size,625);
 for(let i=0;i<ids.length;i++){
  const a=ids[i],b=ids[(i+7)%ids.length],o=run([side(h,'a',[s(a)]),side(h2,'b',[s(b)])],{...enabled,maxRounds:1});
  assert.ok(o.rounds[0]?.tactical,'Missing actual round '+a+':'+b);
  assert.ok(Math.abs(o.rounds[0].tactical[0].counter-D02_COUNTERS[a+':'+b])<1e-10,a+':'+b);
  assert.ok(Math.abs(o.rounds[0].tactical[1].counter-D02_COUNTERS[b+':'+a])<1e-10,b+':'+a);
 }
 console.log('RELEASE 15.02: 625 baseline/lookup/tactical pairs; 25 native round consumers; neutral entries retain owner design assumption');
});
