// Verify every approved mapping against current canonical catalog, not a mock registry.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {HEROES} from '../src/catalog.js';
import {heroStaticBinding,premiumHeroPortrait,premiumHeroPresentation,HERO_STATIC_IDS,HERO_STATIC_SUBSTITUTES,HERO_STATIC_CLASS} from '../src/premium-art.js';
const registry=JSON.parse(readFileSync('assets/hero-static-r1/registry.json','utf8'));
const lock=JSON.parse(readFileSync('assets/hero-static-r1/source-lock.json','utf8'));
const expected=Object.fromEntries(registry.substituteBindings.map(r=>[r.heroId,r.assetKey]));
assert.deepEqual(HERO_STATIC_SUBSTITUTES,expected);
assert.deepEqual([...HERO_STATIC_IDS],registry.assets.filter(a=>!a.assetKey.startsWith('class-')).map(a=>a.assetKey));
assert.equal(registry.assets.length,32);assert.equal(lock.files.length,65);
const roster=HEROES.filter(h=>h.mobileSourceId),counts={direct:0,substitute:0,classFallback:0},seen=new Set();
assert.equal(roster.length,482);
for(const h of roster){
 const id=String(h.mobileSourceId);assert.ok(!seen.has(id),id);seen.add(id);
 const kind=HERO_STATIC_IDS.has(id)?'direct':Object.hasOwn(expected,id)?'substitute':'classFallback';
 const key=kind==='direct'?id:kind==='substitute'?expected[id]:HERO_STATIC_CLASS[h.mobileOccupation];
 assert.ok(key,'Missing approved binding '+id);
 const row=registry.assets.find(a=>a.assetKey===key);assert.ok(row,id);
 const presentation=premiumHeroPresentation(h);
 for(const variant of ['full','avatar']){
  if(presentation){
   assert.equal(heroStaticBinding(h,variant),null);
   assert.equal(premiumHeroPortrait(h,variant),variant==='avatar'?(presentation.avatarPath||presentation.path):presentation.path);
   continue;
  }
  const binding=heroStaticBinding(h,variant);
  assert.deepEqual(binding,{sourceId:id,key,kind,variant,path:row[variant]});
  assert.equal(premiumHeroPortrait(h,variant),row[variant]);
  const relative=row[variant].slice(2);
  assert.ok(lock.files.some(f=>f.path==='DackyMobile/'+relative),relative);
 }
 counts[kind]++;
}
assert.deepEqual(counts,{direct:29,substitute:7,classFallback:446});
for(const f of lock.files){
 const bytes=readFileSync(f.path.replace(/^DackyMobile\//,''));
 assert.equal(bytes.length,f.bytes,f.path);assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256,f.path);
}
const ownerPortraits=JSON.parse(readFileSync('assets/hero-refinement/manifest.json','utf8')).assets.filter(a=>a.objectId==='hero-01');
assert.equal(ownerPortraits.length,2);
const kh=HEROES.find(h=>h.id==='hero-01');
for(const variant of ['full','avatar']){
 const path=premiumHeroPortrait(kh,variant);
 assert.equal(path,'./assets/hero-refinement/khuong-tu-nha'+(variant==='avatar'?'-avatar':'')+'.webp');
 const row=ownerPortraits.find(a=>'./'+a.path===path),bytes=readFileSync(path);
 assert.ok(row);assert.equal(bytes.length,row.bytes);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256);
}
console.log('HERO STATIC FINAL CONTRACT PASS '+JSON.stringify({counts,sourceHeroes:roster.length,webp:64,registry:1,archiveSHA256:lock.archiveSHA256}));
