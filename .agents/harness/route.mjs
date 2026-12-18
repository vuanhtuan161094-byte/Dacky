import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {enrich,select} from './routing-policy.mjs';
import {runControl} from './control.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..');
const args=process.argv.slice(2);
if(['--recover','--context','--evaluate','--verify-receipt','--read-range','--checkpoint'].includes(args[0])){try{const result=runControl(root,args);console.log(JSON.stringify(result,null,2));if(result.eligible===false||result.blockers?.length)process.exitCode=1}catch(e){console.error(e.message);process.exitCode=1}if(process.exitCode)process.exit(process.exitCode);process.exit(0)}
const auto=args[0]==='--auto';
const discover=args[0]==='--discover';
if(discover||auto)args.shift();
const task=args.join(' ').trim();
if(!task||task.length>2000){console.error('Usage: node .agents/harness/route.mjs [--discover] "task" (max 2000 chars)');process.exit(2)}
const local=JSON.parse(fs.readFileSync(path.join(here,'catalog.json'),'utf8'));
const query=enrich(task,local);
const vendor=path.join(here,'vendor/skillradar/scripts/skillradar.mjs');
function match(external){
const registry=path.join(here,external?'vendor/skillradar/data/registry.json':'catalog.json');
const env={SKILLRADAR_OFFLINE:'1',SKILLRADAR_BASE_URL:'',SKILLRADAR_PROJECT_CONTEXT:'0',SKILLRADAR_REGISTRY_PATH:registry};
if(process.env.SystemRoot)env.SystemRoot=process.env.SystemRoot;
const run=spawnSync(process.execPath,[vendor,'match',query],{cwd:root,env,encoding:'utf8',maxBuffer:4*1024*1024,timeout:15000,shell:false});
if(run.error||run.status!==0){console.error(run.error?.message||run.stderr||'SkillRadar failed');process.exit(1)}
return select(JSON.parse(run.stdout),local,external);
}
let external=discover,selected=match(external);
if(auto&&!selected.length){external=true;selected=match(true)}
console.log(JSON.stringify({mode:external?'offline discovery only':'local reference routing',engine:'SkillRadar 2.1',task,selected,capabilityGap:external||!selected.length,automaticFallback:auto&&external,policy:'Read only; no skill execution or installation; project rules prevail.'},null,2));
