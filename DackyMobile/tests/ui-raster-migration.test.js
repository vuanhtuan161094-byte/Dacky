import test from 'node:test';
import assert from 'node:assert/strict';
import {PREMIUM_ICON_IDS,premiumIconPath} from '../src/premium-art.js';
import {sharedRasterPath,isSharedRasterView} from '../src/ui-raster.js';
test('TRM03 39 roles, original SVG resolver unchanged',()=>{
 assert.equal(PREMIUM_ICON_IDS.length,39);
 for(const key of PREMIUM_ICON_IDS){assert.match(sharedRasterPath(key),/^\.\/assets\/(hero-raster-r1|ui-raster-r1)\/icons\/[a-z]+\.webp$/);assert.equal(premiumIconPath(key),'./assets/premium/icons/'+key+'.svg');}
 assert.equal(sharedRasterPath('not-a-real-key'),null);
 for(const [a,b] of [['jade','gem'],['mount','army'],['artifact','gem']])assert.notEqual(sharedRasterPath(a),sharedRasterPath(b));
});
test('TRM03 scope guard',()=>{
 assert.equal(isSharedRasterView('city'),false);assert.equal(isSharedRasterView('battle'),false);
 for(const v of ['heroes','inventory','army','world','pve','tech','library','quests','events','market','reports','settings']){assert.equal(isSharedRasterView(v),true);assert.equal(isSharedRasterView(v,true),false);}
});
