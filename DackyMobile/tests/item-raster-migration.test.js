import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ITEMS} from '../src/catalog.js';
import {itemArtBinding} from '../src/item-art-r1.js';
import {ITEM_RASTER_IDS,itemRasterCandidate,itemRasterPath,scopedItemRasterPath,itemRasterView} from '../src/item-raster.js';
const manifest=JSON.parse(readFileSync(new URL('../assets/item-raster-r1/manifest.json',import.meta.url),'utf8'));
test('TRM04 exact 69 source IDs, names, quality and offline bytes; no source image override',()=>{
 assert.equal(manifest.assets.length,69);assert.equal(new Set(ITEM_RASTER_IDS).size,69);assert.equal(manifest.held.length,8);
 for(const r of manifest.assets){
  const item=ITEMS.find(x=>String(x.mobileSourceId)===r.id);
  assert.ok(item,'Missing actual catalog ID '+r.id);
  assert.equal(item.name,r.name,r.id);assert.equal(String(item.mobileQuality??'').trim(),r.quality,r.id);
  const art=itemArtBinding(item);
  assert.equal(itemRasterCandidate(item,art),r.id,'Exact binding '+r.id);
  assert.equal(itemRasterPath(r.id),r.path);
  assert.equal(scopedItemRasterPath(item,art,'inventory'),r.path);
  assert.equal(scopedItemRasterPath(item,art,'library'),r.path);
  assert.equal(scopedItemRasterPath(item,art,'city'),null);
  assert.equal(scopedItemRasterPath(item,art,'inventory',true),null);
  assert.equal(itemRasterCandidate({...item,mobileImage:'original.jpg'},art),null);
  assert.equal(itemRasterCandidate({...item,name:item.name+' mismatch'},art),null);
  assert.equal(itemRasterCandidate({...item,mobileQuality:'UNKNOWN'},art),null);
  const bytes=readFileSync(new URL('../'+r.path.slice(2),import.meta.url));
  assert.equal(bytes.length,r.size);assert.equal(createHash('sha256').update(bytes).digest('hex'),r.sha256);
 }
 for(const r of manifest.held)assert.equal(itemRasterPath(r.id),null);
 for(const v of ['city','world','army','pve','reports','settings','battle'])assert.equal(itemRasterView(v),false);
});
