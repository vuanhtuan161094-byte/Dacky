export function summarizeChecklist(markdown) {
  const rows=[...markdown.matchAll(/^- \[([ xX])\] (\d{2}\.\d{2}) — (.+)$/gm)].map(m=>({id:m[2],accepted:m[1].toLowerCase()==='x',description:m[3]}));
  const declared=markdown.match(/Current pointer: \*\*(\d{2}\.\d{2})\*\*/)?.[1]||null;
  const first=rows.find(x=>!x.accepted)||null;
  const unique=new Set(rows.map(x=>x.id));
  return {total:rows.length,accepted:rows.filter(x=>x.accepted).length,next:first,declared,consistent:rows.length>0&&unique.size===rows.length&&declared===(first?.id||null)};
}

export function inspectReceipt(q,expectedHead,expectedScope) {
  const fields=['errors','networkAttempts','localDependencies','failedRequests'];
  const reasons=[];
  if(q?.head!==expectedHead)reasons.push('head mismatch');
  if(q?.scope!==expectedScope)reasons.push('scope mismatch');
  if(q?.status!=='PASS')reasons.push('receipt not PASS');
  if(fields.some(k=>!Array.isArray(q?.[k])||q[k].length))reasons.push('runtime errors, network attempts or missing fields');
  return {eligible:!reasons.length,reasons};
}

export function evaluateCandidate(c) {
  const limits={fit:25,effectiveness:20,integration:15,context:15,maintenance:10,securityLicense:10,reuse:5};
  const errors=[];
  const nonempty=x=>typeof x==='string'&&x.trim().length>0;
  if(!nonempty(c?.source)||!/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/.test(c.source))errors.push('exact GitHub repository URL required');
  if(!/^[a-f0-9]{40}$/.test(c?.commit||''))errors.push('full pinned SHA required');
  if(!nonempty(c?.license)||!nonempty(c?.licenseEvidence)||c?.licenseVerified!==true)errors.push('license not verified');
  if(!nonempty(c?.securityEvidence)||c?.securityReviewed!==true)errors.push('security not reviewed');
  if(!nonempty(c?.compatibilityEvidence)||c?.compatible!==true)errors.push('compatibility not demonstrated');
  if(!Array.isArray(c?.dependencies)||c?.dependenciesReviewed!==true)errors.push('dependency review missing');
  if(!nonempty(c?.trialEvidence)||c?.trialPassed!==true)errors.push('real trial not verified');
  if(c?.rejectedPreviously===true&&!nonempty(c?.changedTechnicalBasis))errors.push('previously rejected: no changed technical basis');
  let score=0;
  for(const [key,max] of Object.entries(limits)){
    const item=c?.criteria?.[key];
    if(!Number.isInteger(item?.score)||item.score<0||item.score>max||!nonempty(item?.evidence)){errors.push('missing/invalid evidence: '+key);continue;}
    score+=item.score;
  }
  return {score:errors.length?null:score,decision:errors.length?'HOLD':score>=85?'ELIGIBLE_FOR_MANUAL_ADMISSION':score>=70?'CONTROLLED_TRIAL':score>=50?'REFERENCE_ONLY':'REJECT',errors,autoInstall:false};
}

export function contextBudget(entries,maxTotal=49152,maxFile=32768){
  let used=0;
  const allowed=[],deferred=[];
  for(const e of entries){
    const valid=typeof e.path==='string'&&/^[A-Za-z0-9._/-]+$/.test(e.path)&&!e.path.startsWith('/')&&!e.path.split('/').some(p=>p==='..'||p==='.'||p==='')&&/\.(md|json|mjs|cjs|js|ts|css|html|py|ya?ml|txt)$/i.test(e.path);
    if(!valid||e.tracked!==true||e.regular!==true||!Number.isSafeInteger(e.bytes)||e.bytes<0){deferred.push({path:e.path,reason:'not a tracked regular text path'});continue}
    if(allowed.some(x=>x.path===e.path))continue;
    if(e.bytes>maxFile||used+e.bytes>maxTotal){deferred.push({path:e.path,reason:'byte budget; use exact line range or diff'});continue}
    used+=e.bytes;allowed.push({path:e.path,bytes:e.bytes});
  }
  return {allowed,deferred,bytes:used,maxTotal,maxFile,checkpointRequired:deferred.some(x=>x.reason.startsWith('byte budget'))};
}
