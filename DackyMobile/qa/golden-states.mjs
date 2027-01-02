import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createNewGame,cityPlotRecord,doAction,advance,allConstructionQueues} from '../src/engine.js';
const cp=JSON.parse(readFileSync(process.env.EARNED_PATH,'utf8'));
const layout=JSON.parse(readFileSync('art-masters/imperial-masterplan/golden-layout.json','utf8')).anchors;
const original=JSON.parse(readFileSync('src/ui.js','utf8').match(/const P01_INNER_ANCHORS=Object.freeze\((\{.*?\})\);/)[1]);
assert.deepEqual(Object.keys(layout).sort(),Object.keys(original).sort());
assert.equal(cp.day,197);assert.equal(cp.state.version,4);assert.equal(cp.state.levels.citadel,12);
function snapshot(s,count){
  const plots=Object.fromEntries(Object.keys(layout).map(id=>[id,['citadel','wall'].includes(id)?{buildingId:id,level:s.levels[id]}:cityPlotRecord(s,id)]));
  assert.equal(Object.values(plots).filter(r=>r?.level>0).length,count);
  return {saveVersion:s.version,name:s.profile.name,citadel:s.levels.citadel,plots};
}
const states={fresh:snapshot(createNewGame('Triều Ca',cp.now),9),developed:snapshot(cp.state,25)};
let s=structuredClone(cp.state),at=cp.now;
for(const [plotId,buildingId] of [['','wall'],['i7','embassy'],['i8','watch'],['i6','housing'],['i9','granary']]){
  s=doAction(s,{type:plotId?'upgradePlot':'upgrade',buildingId,plotId},at);
  const job=allConstructionQueues(s).find(({queue:q})=>!q.cityId&&q.buildingId===buildingId&&(!plotId||q.plotId===plotId));
  assert.ok(job,buildingId);
  if(plotId==='i7')writeFileSync('qa/imperial-earned/works.json',JSON.stringify({state:s,now:at}));
  at=Math.ceil(job.queue.finishAt);
  s=advance(s,at).state;
}
states.filled=snapshot(s,30);
for(const [id,p] of Object.entries(states.developed.plots))if(p?.level)assert.deepEqual(p,states.filled.plots[id]);
writeFileSync('qa/imperial-earned/filled.json',JSON.stringify({state:s,now:at}));
writeFileSync('qa/golden/snapshots.json',JSON.stringify(states,null,2));
