"""Read-only tracked-tree inventory. No deletions, installs or acceptance tests."""
from pathlib import Path
from collections import Counter, defaultdict
import json, re, subprocess

root = Path(subprocess.check_output(['git','rev-parse','--show-toplevel'], text=True).strip())
def git(*args):
    return subprocess.check_output(['git','-C',str(root),*args])
entries = []
for record in git('ls-tree','-r','-l','-z','HEAD').split(b'\0'):
    if not record:
        continue
    meta, name = record.split(b'\t',1)
    mode, kind, sha, size = meta.decode().split()
    if kind == 'blob':
        entries.append((name.decode('utf-8'),sha,int(size)))
paths = {p for p,_,_ in entries}
bysha = defaultdict(list)
for p,sha,size in entries:
    bysha[sha].append((p,size))
duplicates = [v for v in bysha.values() if len(v)>1]
# Static evidence only: computed import specifiers and dynamic CSS/asset references
# cannot be disproved by a text scan. Never classify these candidates as dead.
imports = re.compile(r'''(?:\b(?:import|export)\s+(?:[^;\n]*?\s+from\s*)?|\b(?:import|require)\s*\(\s*)['"]([^'"\n]+)['"]''')
code = {}
bare = defaultdict(set)
edges = defaultdict(set)
unresolved = defaultdict(set)
for p,_,size in entries:
    if not p.startswith('DackyMobile/') or Path(p).suffix not in ('.js','.mjs','.cjs'):
        continue
    source = (root/p).read_text(encoding='utf-8',errors='replace')
    code[p] = size
    for match in imports.finditer(source):
        spec = match.group(1)
        if spec.startswith('node:'):
            continue
        if spec.startswith('.'):
            dest = (root/p).parent.joinpath(spec).resolve()
            try:
                relative = dest.relative_to(root).as_posix()
            except ValueError:
                unresolved[p].add(spec)
                continue
            if relative in paths:
                edges[p].add(relative)
            else:
                unresolved[p].add(spec)
        elif not spec.startswith(('http:','https:','data:','/')):
            bare[spec].add(p)
reachable = set()
todo = ['DackyMobile/src/main.js']
while todo:
    p = todo.pop()
    if p in reachable:
        continue
    reachable.add(p)
    todo.extend(edges[p]-reachable)
css = {}
for name in ('styles.css','native-ui.css','commercial-ui.css'):
    p = 'DackyMobile/'+name
    source = (root/p).read_text(encoding='utf-8')
    # Exact repeated nontrivial lines, not a cascade-aware rule parser.
    counts = Counter(line.strip() for line in source.splitlines() if len(line.strip())>=30)
    repeats = {line:n for line,n in counts.items() if n>1}
    css[p] = {'bytes':len(source.encode()),'lines':len(source.splitlines()),
              'exactRepeatedLineGroups':len(repeats),
              'repeatedLineBytes':sum(len(line.encode())*(n-1) for line,n in repeats.items()),
              'examples':[{'line':line[:180],'count':n} for line,n in repeats.items()][:15]}
def refs(term):
    # -I ignores binaries; return filenames only. Git grep exit 1 means no match.
    result = subprocess.run(['git','-C',str(root),'grep','-I','-l','-F','-e',term,'HEAD','--'],
                            capture_output=True,text=True)
    if result.returncode not in (0,1):
        raise RuntimeError(result.stderr)
    return result.stdout.splitlines()
generated = 'DackyMobile/combat-review-dist/gameplay-coverage-p20.json'
groups = defaultdict(lambda: {'files':0,'bytes':0})
for p,_,size in entries:
    parts = p.split('/')
    key = '/'.join(parts[:2]) if parts[0]=='DackyMobile' and len(parts)>2 else parts[0]
    groups[key]['files'] += 1
    groups[key]['bytes'] += size
report = {
    'head':git('rev-parse','HEAD').decode().strip(),
    'limitations':'Static candidates only; no dynamic JS, CSS cascade, asset-ID reachability or save compatibility proof. No deletes.',
    'files':len(entries),'logicalBytes':sum(s for _,_,s in entries),'groups':dict(groups),
    'duplicateBlobGroups':len(duplicates),
    'duplicateLogicalBytes':sum((len(g)-1)*g[0][1] for g in duplicates),
    'largestDuplicateGroups':sorted(duplicates,key=lambda g:(len(g)-1)*g[0][1],reverse=True)[:20],
    'jsTracked':len(code),'staticEntryReachable':sorted(reachable),
    'srcNotReachedByStaticEntry':[p for p in sorted(code) if p.startswith('DackyMobile/src/') and p not in reachable],
    'bareImportCandidates':{k:sorted(v) for k,v in sorted(bare.items())},
    'unresolvedRelativeCandidates':{k:sorted(v) for k,v in sorted(unresolved.items())},
    'css':css,'generatedCandidate':{'path':generated,'referencesByFilename':refs('gameplay-coverage-p20.json'),
                 'referencesByDirectory':refs('combat-review-dist')},
    'capacitorTextReferences':refs('@capacitor/'),
    'largestDocsResearch':sorted([(p,s) for p,_,s in entries if p.startswith(('DackyMobile/docs/','DackyMobile/research/'))],key=lambda x:x[1],reverse=True)[:30]
}
out = root/'DackyMobile/qa/repository-inventory.json'
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('REPOSITORY_INVENTORY '+json.dumps({k:report[k] for k in ('head','files','logicalBytes','duplicateBlobGroups','duplicateLogicalBytes','jsTracked','srcNotReachedByStaticEntry','bareImportCandidates','css','generatedCandidate','capacitorTextReferences')},ensure_ascii=False))
