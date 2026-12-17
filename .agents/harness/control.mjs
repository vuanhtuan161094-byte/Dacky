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
     if(!real.startsWith(realRoot+path.sep)||!stat.isFile()||stat.isSymbolicLink())return {path:p,tracked:false,regular:false,bytes:0};
     if(requireTracked)git('ls-files','--error-unmatch','--',p);
     return {path:p,tracked:true,regular:true,bytes:stat.size};
   }catch{return {path:p,tracked:false,regular:false,bytes:0}}
 };
 const read=(p,limit=131072)=>{const m=meta(p);if(!m.regular||!m.tracked||m.bytes>limit)throw Error('Unsafe/untracked/oversize input: '+p);return fs.readFileSync(path.resolve(root,p),'utf8')};
 const readJson=(p,limit)=>{const m=meta(p,false);if(!m.regular||m.bytes>limit||!p.endsWith('.json'))throw Error('Unsafe/oversize JSON input: '+p);return JSON.parse(fs.readFileSync(path.resolve(root,p),'utf8'))};
 const [command,...rest]=args;
 if(command==='--recover'&&!rest.length){
   const queue='DackyMobile/docs/PLAYER_ACCEPTANCE_CHECKLIST.md',release='DackyMobile/docs/CURRENT_RELEASE.md',rules='DackyMobile/DECISIONS.md';
   const progress=summarizeChecklist(read(queue)),releaseText=read(release),decisionText=read(rules);
   const branch=git('branch','--show-current'),head=git('rev-parse','HEAD'),dirty=!!git('status','--porcelain','--untracked-files=no');
   const current=branch==='review/dacky-premium-visual-rebuild';
   return {mode:'recovery',head,branch,dirty,canonicalBranch:current,progress,authority:[queue,release,rules],readFiles:3,readBytes:[queue,release,rules].reduce((n,p)=>n+meta(p).bytes,0),releaseUpdated:releaseText.match(/^Updated .*$/m)?.[0]||null,recordedCI:[...releaseText.matchAll(/^- CI\d+ exact-scope.*$/gm)].at(-1)?.[0]||null,lockIndex:decisionText.split('\n').find(l=>l.includes('Effective owner decisions'))||null,blockers:[...(!current?['not canonical branch']:[]),...(dirty?['tracked working tree changed; review diff']:[]),...(!progress.consistent?['inconsistent queue; stop']:[])],remoteStatus:'not queried; verify latest GitHub HEAD/CI before mutation'};
 }
 if(command==='--context'&&rest.length&&rest.length<=20)return {mode:'context manifest',...contextBudget(rest.map(meta)),policy:'Metadata only. Read approved files on demand; for deferred paths request a bounded diff/line range; checkpoint in existing canonical ledger before proceeding.'};
 if(command==='--evaluate'&&rest.length===1)return {mode:'admission gate',...evaluateCandidate(readJson(rest[0],16384)),policy:'Evidence and flags are reviewer inputs, not automatically verified. Never installs or executes candidates.'};
 if(command==='--verify-receipt'&&rest.length===3&&/^[a-f0-9]{40}$/.test(rest[1])&&rest[2].length<=120)return {mode:'receipt gate',...inspectReceipt(readJson(rest[0],262144),rest[1],rest[2]),policy:'Exact head/scope and error fields only; still inspect task-specific assertions and visuals before accepting.'};
 throw Error('Usage: route.mjs --recover | --context <tracked text paths, max 20> | --evaluate <candidate.json> | --verify-receipt <receipt.json> <full SHA> <scope>');
}
