"""Lossless raster optimization and stripped export metadata; no visual resampling."""
from pathlib import Path
from PIL import Image
import json,hashlib
m=Path('assets/manifest.json');data=json.loads(m.read_text(encoding='utf8'));before=0;after=0
for a in data['assets']:
    p=Path(a['path']);before+=p.stat().st_size
    if a['format']=='png':
        with Image.open(p) as im:im.convert('RGBA').save(p,optimize=True)
    raw=p.read_bytes();a['fileSizeBytes']=len(raw);a['sha256']=hashlib.sha256(raw).hexdigest();after+=len(raw)
data['totalProductionBytes']=after
m.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
Path('docs/evidence/phase-0.5/optimization.json').write_text(json.dumps({'method':'SVG numeric precision 3 decimals at authoring; PNG lossless RGBA re-encode, metadata omitted; no resampling','beforeBytes':before,'afterBytes':after,'savedBytes':before-after},indent=2)+'\n')
print(f'Lossless optimization: {before:,} -> {after:,} production bytes.')
