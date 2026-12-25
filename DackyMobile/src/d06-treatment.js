import {d08Level,d08Troop} from './d08-runtime.js';
import {woundWaitingEligible} from './p03-logistics.js';
const DAY=86400000;
const count=n=>Math.max(0,Math.floor(Number(n)||0));
const sum=(xs)=>xs.reduce((a,b)=>a+b,0);
const rows=s=>{const r=s.d08Runtime??={};r.treatment??={serial:0,batches:[],dead:0,recovered:0};return r.treatment;};
const unit=(troops,id)=>d08Troop(troops.find(x=>x.id===id)?.mobileSourceId);
const pop=(troops,id)=>unit(troops,id)?.population||1;
const newId=r=>'wound:'+ (++r.serial);
function sites(s){
 const list=[{id:'primary',level:s.levels?.clinic||0},...Object.entries(s.cityPlots||{}).filter(([,p])=>p.buildingId==='clinic').map(([id,p])=>({id,level:p.level}))];
 return list.flatMap(p=>{const d=d08Level('building','clinic',p.level)?.lockedEffectOverride;return d?[{...p,capacity:d.admissionPopulationCapacity,productivity:d.productivity}]:[];});
}
const order=(a,b)=>(a.deadline??Infinity)-(b.deadline??Infinity)||a.arrivedAt-b.arrivedAt||a.id.localeCompare(b.id,undefined,{numeric:true});
function removeWound(s,id,n){if((s.wounded[id]||0)<n)throw Error('WOUND_LEDGER_MISMATCH');s.wounded[id]-=n;if(!s.wounded[id])delete s.wounded[id];}
// Save v4: aggregate remains the canonical total (including admitted patients).
// Adopt only untracked wounds; never duplicate existing treatment cohorts.
export function registerWounds(s,troops,at){
 const r=rows(s),tracked={};
 for(const b of r.batches)tracked[b.unitId]=(tracked[b.unitId]||0)+b.count;
 for(const [id,n] of Object.entries(s.wounded||{})){const extra=count(n)-(tracked[id]||0);if(extra<0)throw Error('WOUND_LEDGER_MISMATCH');if(extra)r.batches.push({id:newId(r),unitId:id,count:extra,arrivedAt:at,deadline:null,status:'WAITING'});}
 for(const [id,n] of Object.entries(tracked))if(n>count(s.wounded?.[id]))throw Error('WOUND_LEDGER_MISMATCH');
 return r;
}
export function treatmentSummary(s){
 const bs=s.d08Runtime?.treatment?.batches||[];
 return {capacity:sum(sites(s).map(p=>p.capacity)),waiting:sum(bs.filter(b=>b.status==='WAITING').map(b=>b.count)),admitted:sum(bs.filter(b=>b.status==='ADMITTED').map(b=>b.count)),nextAt:Math.min(Infinity,...bs.filter(b=>b.status==='ADMITTED').map(b=>b.finishAt)),batches:bs.filter(b=>b.status==='ADMITTED')};
}
function costFor(u,n){return Object.fromEntries(Object.entries(u.cost).map(([k,v])=>[k,Math.ceil(v*n*.3)]));}
function affordable(s,u,n){let lo=0,hi=n;while(lo<hi){const m=Math.ceil((lo+hi)/2);if(Object.entries(costFor(u,m)).every(([k,v])=>(s.resources[k]||0)>=v))lo=m;else hi=m-1;}return lo;}
function refund(s,b,now){const fraction=Math.max(0,Math.min(1,(b.finishAt-now)/Math.max(1,b.finishAt-b.startAt)));for(const [k,v] of Object.entries(b.cost||{}))s.resources[k]=(s.resources[k]||0)+Math.floor(v*fraction);}
function waitAgain(s,b,now){refund(s,b,now);delete b.siteId;delete b.startAt;delete b.finishAt;delete b.cost;b.status='WAITING';b.deferUntil=now+1;}
export function cancelTreatment(s,id,now){
 const r=rows(s),b=r.batches.find(x=>x.id===id&&x.status==='ADMITTED');
 if(!b||now>=b.finishAt)throw Error('Không có đợt điều trị đang hoạt động');
 waitAgain(s,b,now);
 if(b.deadline!==null&&b.deadline<=now){removeWound(s,b.unitId,b.count);r.dead+=b.count;r.batches=r.batches.filter(x=>x!==b);}
}
function stepTreatment(s,troops,now,{admit=true,maxCount=Infinity}={}){
 const r=registerWounds(s,troops,now),clinics=sites(s),used={};
 // Finish paid treatment even after an offline absence; the production cap is unrelated.
 for(const b of r.batches.filter(b=>b.status==='ADMITTED').sort((a,b)=>a.finishAt-b.finishAt)){
  const site=clinics.find(x=>x.id===b.siteId),weight=b.count*pop(troops,b.unitId);
  if(!site||(used[site.id]||0)+weight>site.capacity){waitAgain(s,b,now);continue;}
  if(b.finishAt<=now){removeWound(s,b.unitId,b.count);s.army[b.unitId]=(s.army[b.unitId]||0)+b.count;r.recovered+=b.count;b.status='DONE';}
  else used[site.id]=(used[site.id]||0)+weight;
 }
 for(const b of r.batches)if(b.status==='WAITING'&&b.deadline!==null&&b.deadline<=now){removeWound(s,b.unitId,b.count);r.dead+=b.count;b.status='DEAD';}
 r.batches=r.batches.filter(b=>!['DONE','DEAD'].includes(b.status));
 // Shared FIFO by original deadline, then arrival. No rare material is recharged.
 for(const b of r.batches.filter(b=>b.status==='WAITING'&&b.arrivedAt<=now&&(b.availableAt??b.arrivedAt)<=now).sort(order)){
  const u=unit(troops,b.unitId);if(!u||!admit||b.deferUntil>now)continue;
  for(const site of clinics){
   const room=Math.floor((site.capacity-(used[site.id]||0))/u.population);
   const n=affordable(s,u,Math.min(b.count,room,maxCount));if(!n)continue;
   const cost=costFor(u,n);for(const [k,v] of Object.entries(cost))s.resources[k]-=v;
   const finishAt=now+Math.max(1,Math.ceil(u.baseSeconds*n*.3*1000/site.productivity));
   r.batches.push({...b,id:newId(r),count:n,status:'ADMITTED',siteId:site.id,startAt:now,finishAt,cost});
   b.count-=n;used[site.id]=(used[site.id]||0)+n*u.population;maxCount-=n;if(!b.count||maxCount<=0)break;
  }
 }
 r.batches=r.batches.filter(b=>b.count>0);
 // Start overflow clock only for patients without a physical bed, not merely
 // because the account cannot pay. Split partial cohorts without resetting deadlines.
 const free=clinics.map(p=>Math.max(0,p.capacity-(used[p.id]||0)));
 for(const b of r.batches.filter(b=>b.status==='WAITING'&&b.arrivedAt<=now&&(b.availableAt??b.arrivedAt)<=now).sort(order)){
  const weight=pop(troops,b.unitId);let fit=0;for(let i=0;i<free.length&&fit<b.count;i++){const n=Math.min(b.count-fit,Math.floor(free[i]/weight));fit+=n;free[i]-=n*weight;}
  if(b.deadline!==null||fit===b.count)continue;
  const deadline=b.arrivedAt+DAY;
  if(fit){const overflow={...b,id:newId(r),count:b.count-fit,deadline};b.count=fit;r.batches.push(overflow);}
  else b.deadline=deadline;
 }
 for(const b of r.batches)if(b.status==='WAITING'&&b.deadline!==null&&b.deadline<=now){removeWound(s,b.unitId,b.count);r.dead+=b.count;b.status='DEAD';}
 r.batches=r.batches.filter(b=>b.status!=='DEAD');
 return treatmentSummary(s);
}

// Reconcile already-paid completions chronologically, before overflow deadlines.
// Do not replay production or issue any simulated resource award.
export function tickTreatment(s,troops,now,options={}){
 registerWounds(s,troops,now);
 if(options.maxCount===undefined&&options.admit!==false){
  for(;;){
   const next=treatmentSummary(s).nextAt;
   if(!Number.isFinite(next)||next>=now)break;
   stepTreatment(s,troops,next,options);
   if(treatmentSummary(s).nextAt<=next)throw Error('TREATMENT_CLOCK_STALLED');
  }
 }
 return stepTreatment(s,troops,now,options);
}

// Move only waiting patients. The aggregate at the capital excludes patients on a convoy or in a satellite.
export function takeWaitingWounds(s,troops,unitId,n,at){
 const r=registerWounds(s,troops,at),eligible=r.batches.filter(b=>b.unitId===unitId&&b.status==='WAITING'&&woundWaitingEligible(b,at)).sort(order);
 if(!Number.isSafeInteger(n)||n<1||sum(eligible.map(b=>b.count))<n)throw Error('Không đủ thương binh đang chờ');
 const cargo=[];let left=n;
 for(const b of eligible){const take=Math.min(left,b.count);if(take){cargo.push({unitId,count:take,arrivedAt:b.arrivedAt,deadline:b.deadline});b.count-=take;left-=take;}if(!left)break;}
 r.batches=r.batches.filter(b=>b.count>0);removeWound(s,unitId,n);return cargo;
}
export function receiveWaitingWounds(s,troops,cargo,at){
 const r=registerWounds(s,troops,at);
 for(const b of cargo){if(!Number.isSafeInteger(b.count)||b.count<1)throw Error('INVALID_WOUND_CARGO');if(b.deadline!==null&&b.deadline<=at){r.dead+=b.count;continue;}
  s.wounded[b.unitId]=(s.wounded[b.unitId]||0)+b.count;r.batches.push({id:newId(r),unitId:b.unitId,count:b.count,arrivedAt:b.arrivedAt??at,availableAt:at,deadline:b.deadline??null,status:'WAITING'});
 }
}

// Read-only next admission quote, using the same treatment consumer and resource costs.
// Clone only treatment, reserve, wounds and resources; never mutate the live account.
export function quoteTreatmentAdmission(s,troops,now,maxCount=Infinity){
 const before=treatmentSummary(s),waiting=Object.values(s.wounded||{}).reduce((n,v)=>n+count(v),0)-before.admitted;
 if(!waiting)return {count:0,reason:'Không có thương binh chờ điều trị.'};
 if(!before.capacity)return {count:0,reason:'Cần xây Hồi Xuân Đường.'};
 const copy={...s,army:{...s.army},wounded:{...s.wounded},resources:{...s.resources},d08Runtime:{...s.d08Runtime,treatment:structuredClone(s.d08Runtime?.treatment||{serial:0,batches:[],dead:0,recovered:0})}};
 const result=stepTreatment(copy,troops,now,{maxCount});
 const oldIds=new Set(before.batches.map(b=>b.id));const admitted=result.batches.filter(b=>!oldIds.has(b.id));
 const n=sum(admitted.map(b=>b.count));return {count:n,reason:n?'': 'Chưa có giường trống, thương binh chưa về thành hoặc tài nguyên chưa đủ.'};
}
