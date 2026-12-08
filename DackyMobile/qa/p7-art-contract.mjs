// Presentation contract. Exact source art paths, 27 role-specific plans, unchanged P5 entries.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {PREMIUM_BUILDING_IDS,P7_ARCHITECTURE,buildingArchitecture,buildingUpgradeArt} from '../src/premium-art.js';
assert.equal(PREMIUM_BUILDING_IDS.length,27);
assert.equal(Object.keys(P7_ARCHITECTURE).length,27);
for(const id of PREMIUM_BUILDING_IDS){
 for(const [level,stage] of [[1,0],[5,1],[10,2],[20,3],[30,4]]){
  const rows=buildingArchitecture(id,level);
  assert.equal(rows.length,stage,id+' '+level);
  for(const row of rows){assert.ok(PREMIUM_BUILDING_IDS.includes(row.id));assert.ok(existsSync(row.path),row.path);}
  const ornament=buildingUpgradeArt(id,level);
  if(stage)assert.ok(ornament&&existsSync(ornament),id+' ornament');else assert.equal(ornament,null);
 }
}
const old=JSON.parse(execFileSync('git',['show','498471308ce1359b1ed250a9b3cf1204d2b37c99:DackyMobile/assets/premium/manifest.json'],{encoding:'utf8'}));
const now=JSON.parse(readFileSync('assets/premium/manifest.json','utf8'));
assert.equal(old.assets.length,126);
for(const row of old.assets){assert.ok(now.assets.some(a=>JSON.stringify(a)===JSON.stringify(row)),row.id);assert.ok(existsSync(row.path),row.path);}
const refined=JSON.parse(readFileSync('assets/city-refinement/manifest.json','utf8')).assets;
const citySprites=refined.filter(a=>PREMIUM_BUILDING_IDS.includes(a.id));
assert.equal(citySprites.length,27);
assert.equal(new Set(citySprites.map(a=>a.id)).size,27);
for(const a of citySprites){
 assert.ok(existsSync(a.path),a.path);
 if(a.sha256){const bytes=readFileSync(a.path);assert.equal(bytes.length,a.bytes,a.path);assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256,a.path);}
}
const ground=refined.find(a=>a.id==='inner-city-2-ground');
assert.ok(ground&&existsSync(ground.path));
assert.equal(createHash('sha256').update(readFileSync(ground.path)).digest('hex'),ground.sha256);
console.log('P7 art contract PASS: 27 x 5 appearances; 126 original entries retained; 27 refined city sprites and separate second district ground.');
