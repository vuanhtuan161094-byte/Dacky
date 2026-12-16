// HERO MECHANICS V2: shared pure policy, staged until coordinated save/combat/UI activation.
// Registry rows are passed by canonical ID; no separate roster or item supply.
const attrs=["physical","arcane","strategy","vitality","spirit"],allocAttrs=["physical","arcane","strategy","vitality","spirit","attack","magic","defense"];
function n(v){if(v===undefined||v===null)return 0;if(!Number.isSafeInteger(v)||v<0)throw Error('Invalid V2 integer');return v}
function effectiveRoot(row,h){return n(row.sourceBase.root)+n(h.rootBonus)+n(h.sourceRootBonus)+Object.values(h.mobileRootBonuses??{}).reduce((a,b)=>a+n(b),0)}
function potentialRate(root){return 5+Math.min(4,Math.max(0,Math.floor((n(root)-30)/10)))}
function naturalCycle(row,h){const rates={'Giáp sĩ':[3,1,1,9,4],'Đạo sĩ':[1,3,1,5,8],'Chân nhân':[1,1,3,7,6]}[row.occupation];if(!rates)throw Error('Unknown profession');const asc=n(h.ascensionCount),level=n(h.level);if(asc>5||level<1||level>300)throw Error('Invalid V2 progression');const origin=asc||n(h.rebirths)||h.v2FullReset?1:row.sourceLevel;const delta=Math.max(0,level-origin),factor=effectiveRoot(row,h)/30*(1+.10*asc);return Object.fromEntries(attrs.map((k,i)=>[k,Math.round(delta*rates[i]*factor)]))}
function naturalAttributes(row,h){const growth=naturalCycle(row,h);return Object.fromEntries(attrs.map(k=>[k,n(row.sourceBase[k])+n(h.ascensionRetained?.[k])+growth[k]]))}
function entitlementBuckets(row,h){const high=Math.max(n(h.highestLevel),n(h.level));const rebirths=n(h.rebirths);if(high<1||high>300||rebirths>5)throw Error('Invalid entitlement');const rate=potentialRate(effectiveRoot(row,h));const rows=Array.from({length:high},(_,i)=>({id:'level:'+String(i+1),capacity:rate}));for(let i=1;i<=rebirths;i++)rows.push({id:'rebirth:'+i,capacity:20});for(const [i,g] of (h.mobilePotentialBonuses??[]).entries()){if(g.sourceId!=='8957'||n(g.points)<1||g.points>3)throw Error('Invalid gift');rows.push({id:'gift:'+(g.receiptId??'legacy:'+i),capacity:g.points})}if(n(h.v2MigrationCredit))rows.push({id:'migration',capacity:h.v2MigrationCredit});if(new Set(rows.map(x=>x.id)).size!==rows.length)throw Error('Duplicate entitlement receipt');return rows}
function potentialBudget(row,h){return entitlementBuckets(row,h).reduce((sum,b)=>sum+b.capacity,0)}
function potentialUsed(h){return allocAttrs.reduce((sum,k)=>sum+n(h.potential?.[k]),0)}
function allocateBuckets(row,h,draft,ledger=[]){const buckets=entitlementBuckets(row,h),available=new Map(buckets.map(b=>[b.id,b.capacity])),next=ledger.map(x=>({...x}));for(const x of next){if(!available.has(x.bucket)||!allocAttrs.includes(x.stat)||!n(x.points))throw Error('Invalid allocation receipt');const left=available.get(x.bucket)-x.points;if(left<0)throw Error('Overdrawn allocation bucket');available.set(x.bucket,left)}for(const k of Object.keys(draft))if(!allocAttrs.includes(k))throw Error('Invalid attribute');for(const k of allocAttrs){let remaining=n(draft[k]);for(const b of buckets){if(!remaining)break;const points=Math.min(remaining,available.get(b.id));if(points){next.push({bucket:b.id,stat:k,points});available.set(b.id,available.get(b.id)-points);remaining-=points}}if(remaining)throw Error('Insufficient potential')}return next}
function migratedPotential(row,h){const clone={...h,v2MigrationCredit:0};const credit=Math.max(0,potentialUsed(h)-potentialBudget(row,clone));clone.v2MigrationCredit=credit;return {credit,ledger:allocateBuckets(row,clone,h.potential??{}).map(x=>({...x,evidence:'MIGRATED'}))}}
function ascensionInheritance(row,h){const primary={'Giáp sĩ':'physical','Đạo sĩ':'arcane','Chân nhân':'strategy'}[row.occupation];if(!primary)throw Error('Unknown profession');return {stat:primary,points:Math.round(.5*naturalCycle(row,h)[primary])}}
function typedOrder(row,h,kind){if(kind==='ascend')return row.sourceGrade>=3?'4725':'4724';if(kind==='deify')return effectiveRoot(row,h)<45?'8746':'8747';throw Error('Unknown evolution')}
function preserveDeficit(oldMax,oldCurrent,newMax,keepZero=false){n(oldMax);n(oldCurrent);n(newMax);if(keepZero&&oldCurrent===0)return 0;return Math.max(0,newMax-Math.max(0,oldMax-oldCurrent))}
function signatureManaCost(row,rank,artifactId,paidCost){if(paidCost===null||paidCost===undefined)return null;n(paidCost);const t=row.talent.secondary;if(!paidCost||t.type!=='signatureManaDiscount'||!t.artifactSourceIds.includes(String(artifactId)))return paidCost;return Math.max(1,Math.ceil(paidCost*(100-Math.min(5,Math.max(1,n(rank))))/100))}
function matchedTalentMultiplier(row,rank,family,stat){const t=row.talent.secondary;return t.type==='matchedTroopTalent'&&t.families.includes(family)&&t.stat===stat?1+.005*Math.min(5,Math.max(1,n(rank))):1}
function itemHoldReason(id){return ({'8954':'Tiên Duyên: chưa xác minh đúng ID chúa công thần tiên.','8741':'Đan Ngưng Thần: chưa xác minh consumer kỹ năng bị động.'})[String(id)]??''}
export {effectiveRoot,potentialRate,naturalCycle,naturalAttributes,entitlementBuckets,potentialBudget,potentialUsed,allocateBuckets,migratedPotential,ascensionInheritance,typedOrder,preserveDeficit,signatureManaCost,matchedTalentMultiplier,itemHoldReason};

// Revision 2 profession milestones. Legacy snapshots keep previous rules.
export function divineV2(occupation,level,round,ratio,sealed=false){
 const out={attack:1,incoming:1,mana:0,hp:0};if(sealed||!['Giáp sĩ','Đạo sĩ','Chân nhân'].includes(occupation))return out;
 if(level>=5&&round===1)out.incoming=occupation==='Giáp sĩ'?.88:occupation==='Đạo sĩ'?.92:.90;
 if(level>=10&&round===1)out.attack=occupation==='Đạo sĩ'?1.12:1.08;
 if(level>=15&&round===3){out.mana=occupation==='Đạo sĩ'?.08:.05;out.hp=occupation==='Chân nhân'?.05:0;}
 if(level>=20&&ratio<.35){if(occupation==='Giáp sĩ')out.attack*=1.12;if(occupation==='Chân nhân')out.incoming*=.90;}
 return out;
}
export function troopTalentFactor(commander,family,stat){
 const t=commander?.heroV2Talent;return commander?.heroMechanicsRevision===2&&commander.vitality>0&&t?.type==='matchedTroopTalent'&&t.stat===stat&&t.families.includes(family)?1+Math.min(.025,Math.max(0,t.rank*.005)):1;
}
export function paidSignatureCost(commander,id,paid){
 const t=commander?.heroV2Talent;return paid==null||paid===0||commander?.heroMechanicsRevision!==2||commander.vitality<=0||t?.type!=='signatureManaDiscount'||!t.artifactSourceIds.includes(String(id))?paid:Math.max(1,Math.ceil(paid*(100-Math.min(5,Math.max(1,t.rank)))/100));
}
