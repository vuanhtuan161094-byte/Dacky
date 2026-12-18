import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {summarizeChecklist,inspectReceipt,evaluateCandidate,contextBudget} from './control-policy.mjs';

export function runControl(root,args){
 const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',timeout:10000,maxBuffer:1024*1024}).trim();
 const safe=p=>typeof p==='string'&&/^[A-Za-z0-9._/-]+$/.test(p)&&!p.startsWith('/')&&!p.split('/').some(x=>x==='..'||x==='.'||x==='');
 const meta=(p,requireTracked=true)=>{
   if(!safe(p))return {path:p,tracked:false,regular:false,bytes:0};
   try{
     const absolute=path.resolve(root,p),stat=fs.lstatSync(absolute);
     const real=fs.realpathSync(absolute),realRoot=fs.realpathSync(root);
     if(real!==path.resolve(realRoot,p)||!real.startsWith(realRoot+path.sep)||!stat.isFile()||stat.isSymbolicLink())return {path:p,tracked:false,regular:false,bytes:0};
     if(requireTracked)git('ls-files','--error-unmatch','--',p);
     return {path:p,tracked:true,regular:true,bytes:stat.size};
   }catch{return {path:p,tracked:false,regular:false,bytes:0}}
 };
 const read=(p,limit=131072)=>{const m=meta(p);if(!m.regular||!m.tracked||m.bytes>limit)throw Error('Unsafe/untracked/oversize input: '+p);return fs.readFileSync(path.resolve(root,p),'utf8')};
 const readJson=(p,limit)=>{const m=meta(p,false);if(!m.regular||m.bytes>limit||!p.endsWith('.json'))throw Error('Unsafe/oversize JSON input: '+p);return JSON.parse(fs.readFileSync(path.resolve(root,p),'utf8'))};
 const progressPath='DackyMobile/PROGRESS.md';
 const begin='<!-- HARNESS_CHECKPOINT_BEGIN -->',end='<!-- HARNESS_CHECKPOINT_END -->';
 const checkpointPattern=/<!-- HARNESS_CHECKPOINT_BEGIN -->\n```json\n([\s\S]*?)\n```\n<!-- HARNESS_CHECKPOINT_END -->/g;
 const readCheckpoint=()=>{
   const raw=read(progressPath,16384),blocks=[...raw.matchAll(checkpointPattern)];
   if(!blocks.length&&!raw.includes(begin)&&!raw.includes(end))return null;
   if(blocks.length!==1)throw Error('malformed checkpoint');
   const cp=JSON.parse(blocks[0][1]);
   if(cp.schema!==1||!/^[a-f0-9]{40}$/.test(cp.baseHead)||!Array.isArray(cp.watched)||cp.watched.length>12)throw Error('invalid checkpoint');
   let ancestor=true;
   try{git('merge-base','--is-ancestor',cp.baseHead,'HEAD')}catch{ancestor=false}
   const stale=cp.watched.filter(w=>{try{return !safe(w.path)||!meta(w.path).tracked||git('rev-parse','HEAD:'+w.path)!==w.blob||git('hash-object','--',w.path)!==w.blob}catch{return true}}).map(w=>w.path);
   return {...cp,valid:ancestor&&!stale.length,stale};
 };
 const [command,...rest]=args;
 if(command==='--recover'&&!rest.length){
   const queue='DackyMobile/docs/PLAYER_ACCEPTANCE_CHECKLIST.md',release='DackyMobile/docs/CURRENT_RELEASE.md',rules='DackyMobile/DECISIONS.md';
   const progress=summarizeChecklist(read(queue)),releaseText=read(release),decisionText=read(rules);
   const branch=git('branch','--show-current'),head=git('rev-parse','HEAD'),dirty=!!git('status','--porcelain','--untracked-files=no');
   const current=branch==='review/dacky-premium-visual-rebuild',checkpoint=readCheckpoint();
   return {mode:'recovery',head,branch,dirty,canonicalBranch:current,progress,checkpoint,authority:[queue,release,rules,progressPath],readFiles:4,readBytes:[queue,release,rules,progressPath].reduce((n,p)=>n+meta(p).bytes,0),releaseUpdated:releaseText.match(/^Updated .*$/m)?.[0]||null,recordedCI:[...releaseText.matchAll(/^- CI\d+ exact-scope.*$/gm)].at(-1)?.[0]||null,lockIndex:decisionText.split('\n').find(l=>l.includes('Effective owner decisions'))||null,blockers:[...(!current?['not canonical branch']:[]),...(dirty?['tracked working tree changed; review diff']:[]),...(!progress.consistent?['inconsistent queue; stop']:[]),...(checkpoint&&!checkpoint.valid?['checkpoint stale; revalidate watched paths']:[])],remoteStatus:'not queried; verify latest GitHub HEAD/CI before mutation'};
 }
 if(command==='--context'&&rest.length&&rest.length<=20)return {mode:'context manifest',...contextBudget(rest.map(p=>meta(p))),policy:'Metadata only. Read approved files on demand; for deferred paths request a bounded diff/line range; checkpoint in existing canonical ledger before proceeding.'};
 if(command==='--evaluate'&&(rest.length===1||rest.length===2)){const data=readJson(rest[0],32768),candidate=rest.length===2?data.evaluations?.[rest[1]]:data;return {mode:'admission gate',...evaluateCandidate(candidate),policy:'Evidence and flags are reviewer inputs, not automatically verified. Never installs or executes candidates.'}};
 if(command==='--verify-receipt'&&rest.length===3&&/^[a-f0-9]{40}$/.test(rest[1])&&rest[2].length<=120)return {mode:'receipt gate',...inspectReceipt(readJson(rest[0],262144),rest[1],rest[2]),policy:'Exact head/scope and error fields only; still inspect task-specific assertions and visuals before accepting.'};
 if(command==='--read-range'&&rest.length===3){
   const [p,a,b]=rest,start=Number(a),stop=Number(b),m=meta(p);
   if(!m.regular||!m.tracked||! /\.(md|json|mjs|cjs|js|ts|css|html|py|ya?ml|txt)$/i.test(p)||!Number.isSafeInteger(start)||!Number.isSafeInteger(stop)||start<1||stop<start||stop-start>199)throw Error('invalid tracked text range');
   const fd=fs.openSync(path.resolve(root,p),'r');
   try{
     const buf=Buffer.alloc(Math.min(m.bytes,2*1024*1024));let n=0;
     while(n<buf.length){const got=fs.readSync(fd,buf,n,buf.length-n,null);if(!got)break;n+=got}
     const raw=buf.subarray(0,n);if(raw.includes(0))throw Error('binary input');
     const lines=raw.toString('utf8').split('\n');
     if(n<m.bytes&&stop>=lines.length)throw Error('range beyond scan cap; use git diff or indexed lines');
     if(start>lines.length)throw Error('range beyond file');
     const content=lines.slice(start-1,stop).join('\n');
     if(Buffer.byteLength(content)>16384)throw Error('range exceeds 16 KiB; narrow it');
     return {mode:'bounded read',path:p,start,stop:Math.min(stop,lines.length),bytes:Buffer.byteLength(content),content};
   }finally{fs.closeSync(fd)}
 }
 if(command==='--checkpoint'&&rest.length===1){
   const input=readJson(rest[0],8192),head=git('rev-parse','HEAD');
   const short=(x,max)=>typeof x==='string'&&x.trim()&&x.length<=max&&!/[\r\n<>]/.test(x);
   if(input.baseHead!==head||git('branch','--show-current')!=='review/dacky-premium-visual-rebuild'||git('status','--porcelain','--untracked-files=no'))throw Error('checkpoint requires exact clean canonical checkout');
   if(!short(input.scope,160)||!short(input.nextAction,500)||!Array.isArray(input.evidence)||input.evidence.length>8||!input.evidence.every(x=>short(x,400)&&/^https:\/\/github\.com\/vuanhtuan161094-byte\/Dacky\/(actions\/runs|commit|blob)\//.test(x))||!Array.isArray(input.blockers)||input.blockers.length>8||!input.blockers.every(x=>short(x,300))||!Array.isArray(input.watch)||!input.watch.length||input.watch.length>12||!input.watch.every(p=>p!==progressPath&&meta(p).tracked))throw Error('invalid checkpoint input');
   const cp={schema:1,baseHead:head,scope:input.scope,nextAction:input.nextAction,evidence:input.evidence,blockers:input.blockers,watched:[...new Set(input.watch)].map(p=>({path:p,blob:git('rev-parse','HEAD:'+p)}))};
   const raw=read(progressPath,16384);
   readCheckpoint();
   const clean=raw.replace(checkpointPattern,'').trimEnd();
   const next=clean+'\n\n'+begin+'\n```json\n'+JSON.stringify(cp,null,2)+'\n```\n'+end+'\n';
   if(Buffer.byteLength(next)>16384)throw Error('checkpoint exceeds cap');
   const target=path.resolve(root,progressPath),tmp=target+'.tmp-'+process.pid;
   fs.writeFileSync(tmp,next,{flag:'wx'});
   try{fs.renameSync(tmp,target)}catch(e){fs.unlinkSync(tmp);throw e}
   return {mode:'checkpoint saved',path:progressPath,checkpoint:cp,policy:'Review and commit the existing ledger; never force-push. No independent queue.'};
 }
 throw Error('Usage: route.mjs --recover | --context <tracked text paths, max 20> | --evaluate <candidate.json> | --verify-receipt <receipt.json> <full SHA> <scope> | --read-range <path> <start> <end> | --checkpoint <input.json>');
}
