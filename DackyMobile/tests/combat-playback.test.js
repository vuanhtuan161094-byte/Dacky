import {test} from 'node:test';
import assert from 'node:assert/strict';
import {battleProjection,battleTimeline,reportOpening} from '../src/battle-presentation.js';

const side=(id,count)=>({instanceId:id,troops:count,stacks:[{id:'unit',count}],vitality:100,mana:40});
test('replay starts before contact, consumes seq once and can seek backwards without settlement',()=>{
 const sides=[side('ally',17),side('enemy',5)];
 const events=[
  {seq:6,type:'hpDamage',side:0,targetSide:1,amount:38,casualties:2,stackDamage:sides[1].stacks},
  {seq:4,type:'hpDamage',side:1,targetSide:0,amount:16,casualties:1,stackDamage:sides[0].stacks},
  {seq:5,type:'strikeLoss',side:0,actual:1,remaining:17},
  {seq:7,type:'strikeLoss',side:1,actual:2,remaining:5}
 ];
 const round={events,sides},original=structuredClone(round);
 const timeline=battleTimeline(events);
 const states=battleProjection(reportOpening({},round),sides,events,timeline);
 const counts=t=>states.findLast(s=>s.at<=t).sides.map(s=>s.troops);
 const times=timeline.map(s=>s.start+s.duration*s.impact);
 assert.deepEqual(timeline.map(s=>s.event.seq),[4,5,6,7]);
 assert.deepEqual(counts(times[0]-1),[18,7]);
 assert.deepEqual(counts(times[0]),[17,7]);
 assert.deepEqual(counts(times[1]),[17,7]);
 assert.deepEqual(counts(times[2]),[17,5]);
 assert.deepEqual(counts(times[3]),[17,5]);
 assert.deepEqual(states.at(-1).sides,sides);
 assert.deepEqual(counts(0),[18,7]);
 assert.deepEqual(round,original);
});
test('reserve becomes active before mana debit, then duel and recovery',()=>{
 const first=side('a',9),reserve=side('b',6);
 const opening=[{...first,squads:[{...first,status:'active'},{...reserve,status:'reserve'}],totalTroops:15},side('c',8)];
 const events=[{type:'commanderSwitch',side:0,toSquadId:'b'},{type:'artifactCast',side:0,manaCost:14},
  {type:'commanderDuel',side:1,resources:[{mana:25,vitality:70},{mana:22,vitality:55}]},
  {type:'troopDelta',side:0,actual:-3,remaining:3},{type:'absorbedRecovery',side:0,amount:2}];
 const timeline=battleTimeline(events),states=battleProjection(opening,[],events,timeline);
 const at=i=>states.findLast(x=>x.at<=timeline[i].start+timeline[i].duration*.7).sides[0];
 assert.equal(at(0).instanceId,'b');assert.equal(at(1).mana,26);
 assert.equal(at(2).vitality,70);assert.equal(at(3).totalTroops,12);
 assert.equal(at(4).squads[1].troops,5);assert.equal(opening[0].squads[1].mana,40);
});
test('old multi-stack report without opening distribution uses summary only',()=>{
 const row=side('a',5);row.stacks=[{id:'A',count:3},{id:'B',count:2}];
 assert.equal(reportOpening({},{sides:[row,side('b',8)],events:[{type:'strikeLoss',side:0,actual:3}]}),null);
});
test('all 25 D02 IDs retain their approved shared master binding',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {TROOPS}=await import('../src/catalog.js');
 const {d08Troop}=await import('../src/d08-runtime.js');
 const {battleTroopMaster,BATTLE_TROOP_MASTER_ART}=await import('../src/visual-art-catalog.js');
 const {bindings}=JSON.parse(await readFile(new URL('../scripts/combat-atlas.json',import.meta.url)));
 const rows=TROOPS.filter(t=>d08Troop(t.mobileSourceId));
 assert.equal(rows.length,25);
 assert.equal(Object.keys(bindings).length,25);
 for(const t of rows){
  const [id,role]=bindings[t.mobileSourceId];
  assert.equal(id,t.id);
  assert.equal(BATTLE_TROOP_MASTER_ART[role],battleTroopMaster(t));
 }
});

test('each non-spear D02 role resolves both teams and a non-flashing hit sequence',async()=>{
 const {hdTroopFrame,formationArt}=await import('../src/troop-art-r121.js');
 const {BATTLE_TROOP_MASTER_ART}=await import('../src/visual-art-catalog.js');
 assert.deepEqual(Object.keys(formationArt).sort(),['archer','cavalry','shield']);
 for(const [role,families] of Object.entries(formationArt)){
  for(const [side,family] of families.entries()){
   for(const action of ['stand','run','attack','injured1']){
    const frame=hdTroopFrame(BATTLE_TROOP_MASTER_ART[role],action,side);
    assert.equal(frame.family,family);
    assert.ok(frame.path.endsWith(family+'-'+action+'.png'));
    assert.ok(frame.frames>1&&frame.anchorX>0&&frame.anchorX<frame.width&&frame.anchorY<=frame.height);
    if(action==='injured1')assert.ok(frame.indices.every(i=>i>=5&&i<12));
   }
  }
 }
});


test('formation advance keeps relative rank/lane offsets, never chases a single unit',async()=>{
 const {formationAdvance}=await import('../src/battle-canvas.js');
 const units=[{side:0,line:0,x:400,y:200},{side:0,line:0,x:320,y:300},{side:0,line:1,x:240,y:400},{side:1,line:0,x:800,y:300},{side:1,line:0,x:880,y:200}];
 const dx=formationAdvance(units,0,1,1280,false,1);
 assert.ok(dx>0);assert.equal(formationAdvance(units,0,1,1280,false,0),0);
 assert.equal(formationAdvance(units,1,0,1280,false,1),-dx);
 assert.equal(formationAdvance(units,0,1,1280,false,.5),dx*.5);
 assert.equal((units[0].x+dx)-(units[1].x+dx),units[0].x-units[1].x);
 assert.equal(formationAdvance(units.filter(u=>u.side===0),0,1,1280,false,1),0);
});
