import test from 'node:test';
import assert from 'node:assert/strict';
import {D08_RANKS} from '../src/d08-runtime-data.js';
import {officialPromotionQuote,applyOfficialReward,normalizeOfficialRank,D08_MAX_OFFICIAL_RANK} from '../src/d08-runtime.js';
test('all canonical ranks use one D08 quote for city and eligible seals',()=>{
 for(const row of D08_RANKS){
  const s={gameplay:{official:row.requiresRank},fame:row.fame,resources:{gold:row.consumeGold}};
  const q=officialPromotionQuote(s);assert.equal(q.available,true);assert.equal(q.rank,row.rank);assert.equal(q.gold,row.consumeGold);assert.equal(q.fame,row.fame);
  assert.equal(officialPromotionQuote(s,{minimumRank:row.rank,maximumRank:row.rank}).available,true);
  assert.equal(officialPromotionQuote(s,{minimumRank:row.rank+1,maximumRank:row.rank+2}).available,false);
  s.resources.gold--;assert.equal(officialPromotionQuote(s).available,false);
  s.resources.gold++;s.fame--;assert.equal(officialPromotionQuote(s).available,false);
  applyOfficialReward(s,row.rank);assert.equal(s.gameplay.official,row.rank);
 }
});
test('Save v4 rank survives normalization and historical rewards cannot demote or exceed cap',()=>{
 const s={gameplay:{official:12},fame:999999,resources:{gold:999999}};
 assert.equal(normalizeOfficialRank(12),12);assert.equal(applyOfficialReward(s,5),12);
 assert.equal(applyOfficialReward(s,999),D08_MAX_OFFICIAL_RANK);
 assert.equal(officialPromotionQuote(s).maxed,true);assert.equal(officialPromotionQuote(s).available,false);
});
