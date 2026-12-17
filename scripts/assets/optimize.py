"""Lossless raster optimization and stripped export metadata; no visual resampling."""
from pathlib import Path
from PIL import Image
import json,hashlib,sys
m=Path('assets/manifest.json');data=json.loads(m.read_text(encoding='utf8'));before=0;after=0
targets=[a for a in data['assets']if a.get('edition')=='phase-0.6'] if '--refined' in sys.argv else data['assets']
for a in targets:
    p=Path(a['path']);before+=p.stat().st_size
    if a['format']=='png':
        with Image.open(p) as im:im.convert('RGBA').save(p,optimize=True)
    raw=p.read_bytes();a['fileSizeBytes']=len(raw);a['sha256']=hashlib.sha256(raw).hexdigest();after+=len(raw)
data['totalProductionBytes']=sum(a['fileSizeBytes']for a in data['assets'])
m.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
destination='docs/evidence/phase-0.6/validation/optimization.json' if '--refined' in sys.argv else 'docs/evidence/phase-0.5/optimization.json'
Path(destination).write_text(json.dumps({'method':'SVG numeric precision 3 decimals at authoring; PNG lossless RGBA re-encode, metadata omitted; no resampling','beforeBytes':before,'afterBytes':after,'savedBytes':before-after},indent=2)+'\n')
if '--refined' in sys.argv:Path('assets/source/phase-0.6/catalog.json').write_text(json.dumps(targets,indent=2)+'\n',encoding='utf8')
print(f'Lossless optimization: {before:,} -> {after:,} production bytes.')
