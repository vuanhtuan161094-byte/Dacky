// R6 encounter policy. Pure, lazy, deterministic, no player-power inputs.
import {ENDGAME_CURVE_R5} from './endgame-curve-r5.js';
import {R5_DESIGN,R5_REGISTRY} from './endgame-native-data.js';
const measured=new Map(ENDGAME_CURVE_R5.encounters.map(e=>[e.key,e]));
const maps=new Map(R5_REGISTRY.encounters.map(e=>[e.key,e]));
export const R5_REVISION='R5_R6_NATIVE_V1';
export const r5UnitId=id=>String(id).replace(/^legacy-npc-/, 'legacy-npc-r5-');
export const endlessKey=(kind,tier)=>'endless:'+kind+':'+tier;
export function endlessTier(id){
 const m=/^endless:(boss|buzhou):([1-9]\d*)$/.exec(String(id));if(!m)return null;
 const tier=Number(m[2]);if(!Number.isSafeInteger(tier)||String(tier)!==m[2]||tier>Math.floor((Number.MAX_SAFE_INTEGER/1e9-1)*10))return null;
 return {kind:m[1],tier,template:m[1]==='boss'?'advanced:25':'buzhou:5:5',scale:1+tier/10};
}
export function endlessProgress(s,kind){const n=s.world?.endlessProgress?.[kind];return Number.isSafeInteger(n)&&n>=0&&(n===0||endlessTier(endlessKey(kind,n)))?n:0;}
export function endlessUnlocked(s,kind){return kind==='boss'?Array.from({length:25},(_,i)=>'advanced:'+(i+1)).every(k=>s.world?.pveWins?.[k]===true):s.world?.pveWins?.['buzhou:5']===true;}
export function endlessNext(s,kind){const id=endlessKey(kind,endlessProgress(s,kind)+1);return endlessUnlocked(s,kind)&&endlessTier(id)?id:null;}
export function r5Spec(id,waveIndex=0){
 const x=endlessTier(id),key=x?.template??(/^buzhou:[1-5]$/.test(id)?id+':'+(waveIndex+1):id);
 const row=measured.get(key);if(!row)return null;
 const mapping=maps.get(key);
 if(!mapping||mapping.squads.length!==row.roster.length)throw Error('R5_MAPPING');
 return {key,row,mapping,endless:x};
}
export function r5Formation(id,waveIndex=0){const spec=r5Spec(id,waveIndex);return spec?spec.row.roster.map(t=>{const m=spec.mapping.squads.find(s=>s.slot===t.slot);if(!m)throw Error('R5_SLOT');return {unitId:r5UnitId(m.unitId),count:t.count,commander:m.canonicalName,heroLevel:m.levelCandidate,npcKey:m.instanceKey};}):null;}
export function r5TroopRows(legacy){return R5_REGISTRY.troops.map(t=>{const raw=legacy.find(x=>x.id===t.runtimeId);if(!raw)throw Error('R5_TROOP:'+t.runtimeId);return {...raw,id:r5UnitId(raw.id),npcParity:true,parityFamily:t.family,...(t.canonicalMobileSourceId?{mobileSourceId:t.canonicalMobileSourceId}:{})};});}
export function endlessReward(tier){if(!Number.isSafeInteger(tier)||tier<1)throw Error('INVALID_ENDLESS_TIER');return {sourceId:'95603',qty:tier+2};}
export function recordEndlessWin(s,id){const x=endlessTier(id);if(!x)return false;const old=endlessProgress(s,x.kind);if(x.tier!==old+1||!endlessUnlocked(s,x.kind))return false;s.world.endlessProgress={...s.world.endlessProgress,[x.kind]:x.tier};return true;}
export {R5_DESIGN,R5_REGISTRY};
