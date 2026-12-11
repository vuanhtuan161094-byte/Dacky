import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createNewGame} from '../src/engine.js';
import {HEROES,ITEMS,TROOPS,MOBILE_SOURCE_DATABASE} from '../src/catalog.js';
import {createCombatRuntime} from '../src/combat/runtime-v7.js';
import {artifactVfxProfile} from '../src/battle-command-ui.js';
const raw=JSON.parse(await readFile('qa/g03-evidence/five-armies.json','utf8'));
await mkdir('qa/perf-evidence',{recursive:true});
// Isolated real-engine Overkill visual receipt: identical combat input to the
// owner-approved overkill test, scaled to demonstrate a seven-digit damage label.
// Not a production save or a reward/economy grant.
const overkillRt=createCombatRuntime({database:MOBILE_SOURCE_DATABASE,troopRows:TROOPS,allowSimulatedLife:true});
const overkillIds=Object.keys(overkillRt.troops);
const overkillHero=(heroId,instanceId)=>({heroId,instanceId,level:150,vitality:1000,maxVitality:1000,mana:0,maxMana:1000,equippedArtifactIds:[]});
const overkillResult=overkillRt.army({battleId:'qa-overkill-visual',seed:17,policy:{maxRounds:2,damageScale:10,nativeHp:true},sides:[
 {...overkillHero('na-tra','hero-02'),stacks:[{id:overkillIds[0],count:1000000}]},
 {...overkillHero('ba-trung','qa-enemy'),stacks:[{id:overkillIds[1],count:1}]}
]});
const overkillHit=overkillResult.events.find(e=>e.type==='hpDamage'&&e.targetSide===1&&e.rawDamage>e.amount);
if(!overkillHit||overkillHit.rawDamage<1000000)throw Error('QA expected real seven-digit uncapped DMG');
const overkillSave=createNewGame('Nghiệm thu Overkill',raw.lastTickAt);
overkillSave.settings.effects=true;
overkillSave.reports=[{id:1,type:'army',at:raw.lastTickAt,target:'Dã địa · nghiệm thu Overkill',targetKind:'Dã địa',victory:overkillResult.victory,rounds:overkillResult.rounds.map(r=>({...r,ownDamage:r.incoming[1],enemyDamage:r.incoming[0],ownHpDamage:r.hpIncoming?.[1],enemyHpDamage:r.hpIncoming?.[0],ownMorale:80})),events:overkillResult.events,troopsSent:{[overkillIds[0]]:1000000},dead:{},wounded:{},loot:{},combatBattleId:'qa-overkill-visual',evidence:'ISOLATED_REAL_ENGINE_QA'}];
overkillSave.nextReportId=2;
await writeFile('qa/perf-evidence/overkill-battle.json',JSON.stringify({save:overkillSave,hit:overkillHit}));
// Deliberately isolated presentation-only receipts covering all eight direct
// animations in the real game replay. Actual troop/hero snapshots from the
// combat engine. No settlement, reward, save grant, or fabricated gameplay claim.
const previewBase=overkillRt.army({battleId:'qa-vfx-stage',seed:17,policy:{maxRounds:1,damageScale:.002,nativeHp:true},sides:[
 {...overkillHero('na-tra','hero-02'),stacks:[{id:overkillIds[0],count:300}]},
 {...overkillHero('ba-trung','qa-enemy'),stacks:[{id:overkillIds[1],count:300}]}
]}).rounds[0];
const vfxCandidate=ITEMS.find(i=>i.mobileSourceId!=null&&overkillRt.index.artifacts[String(i.mobileSourceId)]?.status==='MAPPED'&&['strike','boost'].includes(artifactVfxProfile(i.mobileSourceId).family)&&!['5061','5040'].includes(String(i.mobileSourceId)));
if(!vfxCandidate)throw Error('No mapped artifact for isolated VFX preview');
const cast=(side)=>({type:'artifactCast',side,artifactId:String(vfxCandidate.mobileSourceId),name:vfxCandidate.name,manaCost:25,castSlot:1});
const artifactCast=(id,side=0)=>{const item=ITEMS.find(i=>String(i.mobileSourceId)===id);if(!item||overkillRt.index.artifacts[id]?.status!=='MAPPED')throw Error('Missing native artifact '+id);return {type:'artifactCast',side,artifactId:id,name:item.name,manaCost:25,castSlot:1};};
// Isolated visual receipts only; no new gameplay events or rewards.
// Isolated native replay visual cases: five energy materials + four matching
// authored atlas motifs. These are not earned combat or a new skill contract.
const cases=[
 ['energy-contact',{type:'hpDamage',side:0,targetSide:1,amount:240,casualties:0}],
 ['energy-gold',artifactCast('5061')],
 ['energy-sword',cast(0),'wind'],
 ['energy-fire',cast(0),'fire'],
 ['energy-lightning',artifactCast('5040')],
 ['ice_impact_02',cast(0),'water'],
 ['rock_impact_01',{type:'wallHit',side:0,amount:300,hp:700,maxHp:1000}],
 ['dark_impact_02',{type:'battleSeal',side:0,targetSide:1}],
 ['light_shield_01',{type:'battleGuard',side:0,ratio:.1}]
];
const gallery=structuredClone(overkillSave);
gallery.reports=[{id:1,type:'army',at:raw.lastTickAt,target:'QA mỹ thuật · trình diễn riêng',targetKind:'Dã địa',victory:true,rounds:cases.map(([name,event,element],i)=>{
 const round=structuredClone(previewBase);
 if(element){const h=HEROES.find(x=>x.element===element);if(!h)throw Error('No native '+element+' hero for VFX preview');round.sides[event.side].heroId=h.id;}
 return {...round,round:i+1,events:[{...event,seq:i+1}],wall:event.type==='wallHit'?{hp:700,maxHp:1000,armor:0}:null,ownDamage:0,enemyDamage:0,ownMorale:80};
}),dead:{},wounded:{},loot:{},troopsSent:{},evidence:'ISOLATED_PRESENTATION_ONLY_QA',combatBattleId:'qa-artist-vfx'}];
await writeFile('qa/perf-evidence/artist-vfx-gallery.json',JSON.stringify({save:gallery,names:cases.map(x=>x[0])}));




