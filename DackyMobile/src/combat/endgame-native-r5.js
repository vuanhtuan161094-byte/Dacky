// Same compiler used by CI51756946623 and CI51758801591. Lazy cache only immutable native NPC templates.
import {createNpcParityCore} from './npc-build-parity-core.js';
import {R5_DESIGN,R5_REGISTRY,r5Spec,r5UnitId,R5_REVISION} from './endgame-r6.js';
const designs=new Map(R5_DESIGN.encounters.map(x=>[x.key,x]));
const bands=new Map(R5_DESIGN.bands.map(x=>[x.key,x]));
let service;const cache=new Map();
export function nativeR5Builds(id,waveIndex=0,consumers){
 const spec=r5Spec(id,waveIndex);if(!spec)return null;
 if(!cache.has(spec.key)){
  service??=createNpcParityCore(R5_REGISTRY,consumers);
  const design=designs.get(spec.key);
  const builds=design.squads.map(s=>{const m=spec.mapping.squads.find(x=>x.slot===s.slot),measured=spec.row.roster.find(x=>x.slot===s.slot);
   const b=service.compile(s,m,R5_DESIGN.gearProfiles[s.gearProfile],bands.get(design.band));
   if(b.legalCount!==measured.count||b.pop!==measured.pop||b.artifacts.length!==4)throw Error('R5_NATIVE_DRIFT:'+spec.key+':'+s.slot);
   return b;
  });cache.set(spec.key,builds);
 }
 return {spec,builds:structuredClone(cache.get(spec.key))};
}
export function nativeR5Side(id,waveIndex=0,consumers){
 const x=nativeR5Builds(id,waveIndex,consumers);if(!x)return null;
 const {spec,builds}=x;
 const side=service.side(builds);
 const commanders=[side,...side.reserves].map((c,i)=>({...c,loadoutEvidence:R5_REVISION,equipmentSourceIds:builds[i].gear.map(g=>g.sourceId),npcGear:builds[i].gear}));
 const map=t=>({...t,id:r5UnitId(t.id)});
 const tier=spec.endless?.tier??0;
 return {...commanders[0],reserves:commanders.slice(1),stacks:side.stacks.map(map),squadStacks:side.squadStacks.map(g=>g.map(map)),endlessTier:tier};
}
