// Read-only inspection of actual runtime quotes, definitions and reward selectors.
import {mkdir,writeFile} from 'node:fs/promises';
import * as E from '../src/engine.js';
import * as C from '../src/catalog.js';
import * as D from '../src/d08-content-data.js';
import {d08Item} from '../src/d08-content-runtime.js';
import {heroSummonSource} from '../src/d08-hero-runtime.js';
import * as G from '../src/gameplay-p15.js';
import * as F from '../src/d04-runtime.js';
import * as A from '../src/combat/army-artifacts.js';
import * as P from '../src/combat/product-v13.js';
import * as R from '../src/combat/source-rules.js';
import * as L from '../src/legacy-elfland-catalog.js';
import * as V from '../src/pve-campaign.js';
import * as Q from '../src/d06-encounter-data.js';
const now=1796608365918,s=E.createNewGame('G01 read-only quote audit',now),idx=R.buildSourceIndex(C.MOBILE_SOURCE_DATABASE);
const count=(rows,key)=>Object.fromEntries(Object.entries(rows.reduce((a,x)=>{const k=key(x);a[k]=(a[k]||0)+1;return a},{})).sort((a,b)=>b[1]-a[1]));
const byId=new Map(C.ITEMS.filter(x=>x.mobileSourceId!=null).map(x=>[String(x.mobileSourceId),x]));
const rows=D.D08_ITEM_ROWS.map(r=>{const i=byId.get(r.id),q=i&&E.quoteEarnedItem(s,r.id,now),use=i&&(i.useEffect??G.itemUseRule(i)),a=idx.artifacts[r.id],gear=F.d04Gear(r.id),merchant=i&&E.quoteItemPurchase(s,i.id),market=i&&E.quoteArtifactPurchase(s,i.id);return {id:r.id,name:r.name,consumer:r.consumer,route:r.route,hold:r.hold??null,effectiveHold:d08Item(r.id)?.hold??heroSummonSource(r.id)?.hold??null,effectiveOffer:!!d08Item(r.id)?.offer,summonEntries:heroSummonSource(r.id)?.entries.length??0,exists:!!i,runtimeId:i?.id??null,kind:i?.type??null,offer:!!r.offer,earnedQuote:!!q,earnedAvailable:!!q?.available,merchantQuote:!!merchant,artifactMarket:!!market,useKind:use?.kind??null,gearDefinition:!!gear,artifactStatus:a?.status??null,artifactCost:a?A.artifactManaCost(a,P.PRODUCT_POLICY):null,chestRewardRows:i?.mobileOpening?.rewards?.length??0,sale:!!r.sale,xuSkus:r.xuSkus};});
const mountains=L.LEGACY_ELFLAND_LOCATIONS.flatMap(l=>V.getMountainBattles(l.ElflandID));
const mrows=mountains.map(m=>{const a=m.lootRuleCandidates||[],aud=a.length===1?Q.D06_LOOT_AUDIT.find(x=>x[0]==='legacy-mountain'&&x[1]===a[0].sourceRowIndex):null;return {id:m.id,name:m.name,level:m.level,candidates:a.length,validRoll:!!aud&&!aud[8]?.length&&!aud[9]?.length,sourceIds:[...new Set(a.flatMap(x=>x.entries.map(e=>String(e.sourceItemId))))],resourceKeys:Object.keys(m.loot)};});
const summary={definitions:rows.length,uniqueDefinitions:new Set(rows.map(r=>r.id)).size,runtimeFound:rows.filter(r=>r.exists).length,held:rows.filter(r=>r.hold).length,offers:rows.filter(r=>r.offer&&!r.hold).length,earnedQuotes:rows.filter(r=>r.earnedQuote).length,earnedAvailableFresh:rows.filter(r=>r.earnedAvailable).length,merchantQuotes:rows.filter(r=>r.merchantQuote).length,artifactMarketQuotes:rows.filter(r=>r.artifactMarket).length,typedUseRows:rows.filter(r=>r.useKind).length,useKinds:count(rows.filter(r=>r.useKind),r=>r.useKind),gearDefinitions:rows.filter(r=>r.gearDefinition).length,mappedArtifacts:rows.filter(r=>r.artifactStatus==='MAPPED').length,artifactStatuses:count(rows.filter(r=>r.consumer==='hero.artifact'),r=>r.artifactStatus||'MISSING'),chests:{total:rows.filter(r=>r.consumer==='reward.chest').length,withOpeningRows:rows.filter(r=>r.consumer==='reward.chest'&&r.chestRewardRows>0).length,withoutOpeningRows:rows.filter(r=>r.consumer==='reward.chest'&&!r.chestRewardRows).length},unsupportedOffers:count(rows.filter(r=>r.offer&&!r.hold&&!r.earnedQuote),r=>r.consumer),earnedByConsumer:count(rows.filter(r=>r.earnedQuote),r=>r.consumer),mountains:{locations:L.LEGACY_ELFLAND_LOCATIONS.length,floors:mrows.length,hasSource:mrows.filter(r=>r.candidates).length,noSource:mrows.filter(r=>!r.candidates).length,validRoll:mrows.filter(r=>r.validRoll).length,ambiguousOrInvalid:mrows.filter(r=>r.candidates&&!r.validRoll).length,candidateCounts:count(mrows,r=>String(r.candidates)),uniqueLegacyItemIds:new Set(mrows.flatMap(x=>x.sourceIds)).size,resourceKeys:count(mrows,x=>x.resourceKeys.join(',')||'EMPTY')},endgame:count(V.getEndgameBattles(),n=>n.kind)};
// Effective classification separates original metadata, owner overrides,
 // unsupported shop quotes and direct/typed use. Not exhaustive transaction proof.
for(const r of rows)r.shopDisposition=r.effectiveHold?'HOLD':r.earnedQuote?'QUOTE':r.effectiveOffer?'NO_EARNED_QUOTE':'NO_OFFER';
summary.effectiveShop=count(rows,r=>r.shopDisposition);
summary.summons={supported:rows.filter(r=>r.summonEntries>0).length,conflicts:rows.filter(r=>['6080','6503'].includes(r.id)).map(r=>({id:r.id,hold:r.effectiveHold}))};
summary.remainingOffersByConsumer=count(rows.filter(r=>r.shopDisposition==='NO_EARNED_QUOTE'),r=>r.consumer);
await mkdir('qa/g01-evidence',{recursive:true});
await writeFile('qa/g01-evidence/item-consumer-audit.json',JSON.stringify({head:process.env.GITHUB_SHA||null,method:'Read-only actual runtime quotes, metadata and selectors; not ownership/action execution',summary,rows,mountains:mrows},null,2));
console.log('G01 AUDIT '+JSON.stringify(summary));
