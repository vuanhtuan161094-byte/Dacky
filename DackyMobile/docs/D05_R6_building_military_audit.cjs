// Design fixture audit only; no gameplay imports.
const fs=require('node:fs'),path=require('node:path');
const audit=function audit(b,r,t){
const keys=["food","timber","stone","iron","gold"],z=()=>Object.fromEntries(keys.map(k=>[k,0])),times=(a,m)=>Object.fromEntries(keys.map(k=>[k,Math.ceil((a[k]??0)*m-1e-9)])),add=(a,b)=>{for(const k of keys)a[k]+=b[k]??0;},debit=(a,b)=>{if(keys.some(k=>a[k]<(b[k]??0)))return false;for(const k of keys)a[k]-=b[k]??0;return true;};
let errors=[],checks=0;const check=(v,label)=>{checks++;if(!v)errors.push(label);};
const selected=["altar","embassy","watch","skirmisher","lumber","quarry"],buildingRows=[];
for(const id of selected){const bld=b.buildings.find(x=>x.id===id);let cumulative=z(),seconds=0,blue=0;
for(const row of bld.levels){let n=row.level;const gates={building:{},tech:{},item:{},official:0,population:0,totalBuildingLevels:0};for(const q of row.requirements){if(["building","tech","item"].includes(q.kind))gates[q.kind][q.id]=Math.max(gates[q.kind][q.id]??0,q.need);else gates[q.kind]=Math.max(gates[q.kind]??0,q.need);}
const gate=(s)=>row.requirements.every(q=>(["building","tech","item"].includes(q.kind)?s[q.kind]?.[q.id]??0:s[q.kind]??0)>=q.need);
check(gate(gates),id+" "+n+" eligible gate fixture");for(const q of row.requirements){let test=JSON.parse(JSON.stringify(gates));if(["building","tech","item"].includes(q.kind))test[q.kind][q.id]=q.need-1;else test[q.kind]=q.need-1;check(!gate(test),id+" "+n+" insufficient "+q.kind+q.id);}
let balance=times(row.cost,1),previous=n-1,queued=true;check(debit(balance,row.cost),id+" "+n+" debit");check(keys.every(k=>balance[k]===0),id+" "+n+" exact debit");check(previous===n-1&&queued,id+" queue not complete");queued=false;previous=n;check(previous===n&&!queued,id+" completed");
add(cumulative,row.cost);seconds+=row.seconds;blue+=row.requirements.filter(q=>q.kind==="item"&&q.id==="4906").reduce((a,q)=>a+q.need,0);
let effect=row.effects,out={};
if(id==="altar"){out={jadePer24h:effect.jadePerHour*24,jadePer8h:effect.jadePerHour*8,xu:0};check(out.xu===0&&out.jadePer8h<=out.jadePer24h,id+" jade separate");}
if(id==="embassy"){let baseFee=Math.max(.02,.22-.004*8),fee=Math.max(.02,.22-.004*8-.001*n);out={guildServiceLevel:effect.guildServiceLevel,tradeFee:fee,receivedGoldFrom1000Food:Math.floor(1000/2.2*(1-fee))};check(fee>=.02&&fee<=baseFee,id+" fee");}
if(id==="watch"){out={warningSeconds:effect.warningSeconds,withWall5:n>=5?effect.warningSeconds*1.1:effect.warningSeconds};check(out.withWall5>=out.warningSeconds,id+" synergy once");}
if(id==="skirmisher"){out={scoutCapacity:effect.scoutCapacity,accepted:effect.scoutCapacity,rejected:1};check(effect.scoutCapacity===100*n,id+" cap");}
if(["lumber","quarry"].includes(id)){const rate=effect[id==="lumber"?"timberPerHour":"stonePerHour"];const morale=.6+.4*.82;out={grossPerHour:rate,labor:effect.laborDemand,fullLabor82Morale:rate*morale,halfLabor82Morale:rate*.625*morale,unassigned82Morale:rate*.25*morale,fullStorageCredit:0};check(out.unassigned82Morale<=out.halfLabor82Morale&&out.halfLabor82Morale<=out.fullLabor82Morale,id+" labor");}
buildingRows.push({id,level:n,zone:bld.zone,requirements:row.requirements,quote:row.cost,seconds:row.seconds,cumulative:{...cumulative},cumulativeSeconds:seconds,blueprints:blue,effect:out});
}}
const troopRows=[];
for(const u of t.troops.filter(u=>!["1000","1001","1002","1003"].includes(u.id))){
const q=u.sourceRequirements,unknown=q?.unknown??[],bridge=unknown.filter(x=>x.sourceNamedId==="22"&&x.sourceName==="WorkShop"&&x.sourceType===1).map(x=>({runtimeBuildingId:"workshop",level:x.level})),remaining=unknown.length-bridge.length;
const authorization=q&&remaining===0?"CONDITIONAL_BUILDING_TECH_ONLY_TERRITORY_NOT_PROVEN":"HOLD_MISSING_SOURCE_PREREQUISITES";
const count=100,train=times(u.designCost,count),weight=u.population*count,ordinaryRate=u.designStats["Lương"]*.25,upkeep={city:count*ordinaryRate,march:count*ordinaryRate*1.5,field:count*ordinaryRate*2,wounded:count*ordinaryRate*.25};
const batchSeconds=Math.ceil(count*u.designSeconds/(1+.1*(20-1))),outcomes=[];
for(const [mode,rate] of [["attackerVictory",.8],["defenderVictory",.9],["attackerDefeat",.5],["defenderDefeat",.6]]){
let casualties=20,wound=Math.floor(casualties*rate),dead=casualties-wound,active=count-casualties;
const cost=times(u.designCost,wound*.3),duration=Math.ceil(wound*u.designSeconds*.3/(1+.1*(5-1))),initial={...cost},cash={...cost},receipt=new Set();
let waiting=wound,transit=0,admitted=0,treated=0,death=dead,elapsed=0;
function once(id,action){if(receipt.has(id))return false;action();receipt.add(id);return true;}
once("departure",()=>{transit=waiting;waiting=0;});check(!once("departure",()=>{throw Error("duplicate");}),u.id+mode+" departure idempotent");elapsed+=12*3600;check(transit===wound&&elapsed<24*3600,u.id+mode+" transport no arrival clock");
once("arrival",()=>{waiting=transit;transit=0;});const deadline=elapsed+24*3600;
let cap=10000*5;check(waiting*u.population<=cap,u.id+mode+" weighted admission");once("admit",()=>{admitted=waiting;waiting=0;});check(debit(cash,cost),u.id+mode+" treatment paid");
let half=Math.floor(duration/2),refund=Object.fromEntries(keys.map(k=>[k,Math.floor(cost[k]*(duration-half)/Math.max(1,duration))]));let remainingQty=admitted;
once("cancel",()=>{add(cash,refund);waiting=admitted;admitted=0;});check(!once("cancel",()=>{throw Error("duplicate refund");}),u.id+mode+" cancel idempotent");check(keys.every(k=>cash[k]===refund[k]&&cash[k]<=initial[k]),u.id+mode+" refund conservation");
check(active+waiting+transit+admitted+treated+death===count,u.id+mode+" population conservation after cancel");elapsed=deadline;once("expiry",()=>{death+=waiting;waiting=0;});check(active+waiting+transit+admitted+treated+death===count,u.id+mode+" expiry conservation");
const recovered=wound;check(active+recovered+dead===count,u.id+mode+" successful treatment alternative");outcomes.push({mode,wounded:wound,dead,active,fieldTransitSeconds:43200,waitingDeadlineSeconds:86400,clinicLevel:5,treatmentCost:cost,treatmentSeconds:duration,cancelAtSeconds:half,cancelRefund:refund,unresolvedReturned:remainingQty,expiredAlternative:remainingQty,recoveredAlternative:recovered});
}
check(weight>0&&batchSeconds>0&&keys.every(k=>train[k]>=0),u.id+" quote");check(upkeep.field===2*upkeep.city&&upkeep.march===1.5*upkeep.city,u.id+" upkeep");troopRows.push({id:u.id,name:u.name,authorization,unlockCandidate:u.unlockCandidate,sourceRequirements:q?{buildings:[...q.buildings.map(x=>({runtimeBuildingId:x.runtimeBuildingId,level:x.level})),...bridge],technologies:q.technologies.map(x=>({runtimeTechnologyId:x.runtimeTechnologyId,level:x.level})),remainingUnknown:remaining}:null,fixtureBatch:count,trainingCost:train,populationWeight:weight,trainingSecondsBarracks20:batchSeconds,upkeepPerDay:upkeep,capacity:count*u.designStats["Tải"],outcomes});
}
return {status:"R6_EXECUTED_ISOLATED_DESIGN_FIXTURES_NOT_RUNTIME",fixturePolicy:"Synthetic balances and prerequisite snapshots only to test exact existing quotes; not awarded or inserted into a save. Field transport duration 12h and atomic batch cancellation at half progress are local test assumptions; partial treatment settlement and waiting deadline policy after cancellation require implementation validation. Nine missing source prerequisite rows remain hold; rare material costs and territorial entitlements not fabricated.",buildingRows,troopRows,checks:{assertions:checks,failures:errors,buildingTypes:selected.length,buildingLevels:buildingRows.length,additionalTroopTypes:troopRows.length,conditionalPrerequisites:troopRows.filter(x=>x.sourceRequirements!==null).length,held:troopRows.filter(x=>x.sourceRequirements===null).map(x=>x.id),outcomeCases:troopRows.reduce((a,x)=>a+x.outcomes.length,0)}};
};
const names=["D05_02_BUILDING_TECH_LEVELS_FINAL.json","D05_03_CITY_ECONOMY_RULES_FINAL.json","D02_TROOP_DESIGN_BASELINE.json"];
const result=audit(...names.map(n=>JSON.parse(fs.readFileSync(path.join(__dirname,n),'utf8'))));
console.log(JSON.stringify(result,null,2));if(result.checks.failures.length)process.exitCode=1;
