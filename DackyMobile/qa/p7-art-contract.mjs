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

// Item/library art R1: full catalog classification, source priority and no false
// legacy art. No gameplay behavior changes or additional test suite.
import {ITEMS,HEROES,MOBILE_SOURCE_DATABASE} from '../src/catalog.js';
import {itemArtBinding} from '../src/item-art-r1.js';
import {LOCAL_ITEM_SPRITES} from '../src/item-art-r1-data.js';
import {premiumHeroPortrait} from '../src/premium-art.js';
import {readFileSync as readItemArtSource} from 'node:fs';
const itemArtCounts={};
for(const item of ITEMS){
 const a=itemArtBinding(item);
 assert.ok(a,'unbound catalog item '+item.id+' '+item.name);
 itemArtCounts[a.kind]=(itemArtCounts[a.kind]||0)+1;
 if(item.mobileImage)assert.equal(a.path,item.mobileImage);
 if(item.legacySourceId){assert.equal(a.kind,'LEGACY_UNKNOWN');assert.equal(a.path,null);}
 else assert.ok(a.path,'missing active art '+item.id);
}
assert.equal(Object.keys(LOCAL_ITEM_SPRITES).length,36);
assert.equal(ITEMS.length,4333);
assert.equal(itemArtCounts.MOBILE_SOURCE,1959);
assert.equal(itemArtCounts.APPROVED_ORIGINAL,77);
assert.equal(itemArtCounts.LOCAL_FORM_VARIANT,1986);
assert.equal(itemArtCounts.LEGACY_UNKNOWN,250);
for(const [id,key] of [['item-01','jade-sword'],['item-02','mountain-saber'],['item-13','lingzhi']])assert.equal(itemArtBinding(ITEMS.find(x=>x.id===id)).key,key);
assert.equal(itemArtBinding(ITEMS.find(x=>x.id==='item-09')).key,'5019');
const sourceHeroes=new Map(HEROES.filter(x=>x.mobileSourceId).map(x=>[String(x.mobileSourceId),x]));
for(const row of MOBILE_SOURCE_DATABASE.categories['than-tien']){const h=sourceHeroes.get(String(row.sourceId??row.id));assert.ok(h&&premiumHeroPortrait(h,'avatar'),'hero binding '+row.id);}
const presentation=readItemArtSource(new URL('../src/ui.js',import.meta.url),'utf8');
for(const snippet of ["const image=libraryArt(category,record)","library:premiumIconPath('library')","itemArt(item,'premium-artifact-icon','artifact')","itemArt(item,'premium-cast-icon',kind)"])assert.ok(presentation.includes(snippet),snippet);
console.log('ITEM_ART_R1 '+JSON.stringify({items:ITEMS.length,sprites:36,counts:itemArtCounts,sourceHeroes:sourceHeroes.size}));

// R6: retain old P7 source checks above; verify the actual new build input independently.
const r6=JSON.parse(readFileSync('art-masters/city-ai-r6/manifest.json','utf8'));
assert.equal(r6.revision,'CITY AI R6');assert.equal(r6.assets.length,30);assert.equal(new Set(r6.assets.map(x=>x.sha256)).size,30);
assert.deepEqual(r6.assets.map(x=>x.id).sort(),[...PREMIUM_BUILDING_IDS,'inner-city-ground','inner-city-2-ground','outer-city-ground'].sort());
for(const a of r6.assets){const bytes=readFileSync('art-masters/city-ai-r6/'+a.id+'.webp');assert.equal(bytes.length,a.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256);}
assert.ok(presentation.includes('city-asset-r4 city-ai-r6'));assert.ok(!presentation.includes("'-r5-t'+tier"));
console.log('CITY AI R6 CONTRACT PASS: 27 sprites and 3 terrain masters, exact hashes');
