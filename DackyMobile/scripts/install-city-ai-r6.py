"""Install the exact, previously rendered R6 city masters. No image generation."""
from pathlib import Path
import json, hashlib, sys
root=Path(__file__).resolve().parents[1]
src=root/'art-masters/city-ai-r6'
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
manifest=json.loads((src/'manifest.json').read_text(encoding='utf-8'))
assert manifest['revision']=='CITY AI R6' and len(manifest['assets'])==30
assert len({a['id'] for a in manifest['assets']})==30
for a in manifest['assets']:
    f=src/(a['id']+'.webp')
    data=f.read_bytes()
    assert len(data)==a['bytes'] and hashlib.sha256(data).hexdigest()==a['sha256'],a['id']
    assert data[:4]==b'RIFF' and data[8:12]==b'WEBP',a['id']
    (out/f.name).write_bytes(data)
# Only remove obsolete generated R5 tier files from the output directory.
for p in out.glob('*-r5-t[1-4].webp'):
    p.unlink()
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
evidence=root/'qa/perf-evidence'
evidence.mkdir(parents=True,exist_ok=True)
(evidence/'city-art-r6-receipt.json').write_text(json.dumps(dict(manifest,status='PASS',count=30,buildingSprites=27,grounds=3),indent=2)+'\n',encoding='utf-8')
print('CITY AI R6: verified and installed all 30 exact owner-selected masters.')
