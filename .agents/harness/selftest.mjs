import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const cli='.agents/harness/route.mjs', head=git('rev-parse','HEAD');
const run=(args,code=0)=>{const r=spawnSync(process.execPath,[cli,...args],{cwd:root,encoding:'utf8',timeout:30000,maxBuffer:1024*1024});assert.equal(r.status,code,r.stderr+' '+r.stdout);return JSON.parse(r.stdout)};
const tests=[];
const test=(name,fn)=>{fn();tests.push(name);console.log('HARNESS_CHECK_PASS '+name)};
const lock=JSON.parse(fs.readFileSync(path.join(root,'.agents/harness/sources.lock.json'),'utf8'));
const progress='DackyMobile/PROGRESS.md', input='.agents/harness/.selftest-checkpoint-'+process.pid+'.json', untracked='.agents/harness/.selftest-untracked-'+process.pid+'.md';
assert.equal(git('status','--porcelain','--untracked-files=no'),'');
try {
 test('pinned vendor exact blobs',()=>{const v=lock.external.find(x=>x.repo==='changchangidea-oss/SkillRadar');for(const item of v.files){const rel=item.path.replace('packages/codex-plugin/','');assert.equal(git('hash-object','--','.agents/harness/vendor/skillradar/'+rel),item.gitBlob)}});
 test('real checkout recovery',()=>{const q=run(['--recover']);assert.equal(q.head,head);assert(q.progress.consistent);assert(q.canonicalBranch);});
 test('actual game task route via Node spawn',()=>{const q=run(['--auto','nghiệm thu runtime Chromium 02.04']);assert(q.selected.some(s=>s.id==='web-game-playtest'));assert(q.selected.length<=3);assert.equal(q.automaticFallback,false);});
 test('actual offline candidate discovery via Node spawn',()=>{const q=run(['--discover','JavaScript browser game accessibility']);assert(q.selected.length>0&&q.selected.length<=3);assert(q.selected.every(s=>s.status==='REVIEW_REQUIRED'));});
 test('actual candidate admission HOLD',()=>{const q=run(['--evaluate','.agents/harness/sources.lock.json','verification-before-completion']);assert.equal(q.decision,'HOLD');assert(q.errors.includes('compatibility not demonstrated'));assert.equal(q.autoInstall,false);});
 test('untracked first entry blocked, big registry deferred',()=>{fs.writeFileSync(path.join(root,untracked),'not tracked',{flag:'wx'});const q=run(['--context',untracked,'.agents/harness/vendor/skillradar/data/registry.json','AGENTS.md']);assert(q.deferred.some(x=>x.path===untracked));assert(q.deferred.some(x=>x.path.includes('registry.json')));assert(q.allowed.some(x=>x.path==='AGENTS.md'));});
 test('actual bounded read',()=>{const q=run(['--read-range','DackyMobile/docs/PLAYER_ACCEPTANCE_CHECKLIST.md','1','12']);const expected=fs.readFileSync(path.join(root,'DackyMobile/docs/PLAYER_ACCEPTANCE_CHECKLIST.md'),'utf8').split('\n').slice(0,12).join('\n');assert.equal(q.content,expected);assert.equal(q.bytes,Buffer.byteLength(expected));assert(q.bytes<=16384);});
 test('checkpoint roundtrip in ephemeral CI checkout',()=>{const before=run(['--recover']);fs.writeFileSync(path.join(root,input),JSON.stringify({baseHead:head,scope:'CI selftest only',nextAction:'Restore original checkpoint after test',evidence:[],blockers:[],watch:['DackyMobile/docs/PLAYER_ACCEPTANCE_CHECKLIST.md']}),{flag:'wx'});const saved=run(['--checkpoint',input]);assert.equal(saved.path,progress);const recovered=run(['--recover'],1);assert(recovered.checkpoint.valid);assert.equal(recovered.checkpoint.scope,'CI selftest only');assert.equal(recovered.progress.next?.id,before.progress.next?.id);assert(recovered.dirty);});
} finally {
 for(const f of [input,untracked]){const p=path.join(root,f);if(fs.existsSync(p))fs.unlinkSync(p)}
 if(git('status','--porcelain','--',progress))git('restore','--',progress);
}
assert.equal(git('status','--porcelain','--untracked-files=no'),'');
console.log('HARNESS_RESULT '+JSON.stringify({head,node:process.version,status:'PASS',tests,scope:'exact GitHub checkout; no game build or runtime replay'}));
