"""Record exact selected inventory and preservation against the reviewed baseline."""
from pathlib import Path
from collections import Counter
from datetime import datetime,timezone
import hashlib,json,subprocess,platform,sys
from importlib.metadata import version

OUT=Path('docs/evidence/phase-0.6/validation');OUT.mkdir(parents=True,exist_ok=True)
if '--committed'in sys.argv:
    revision=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
    manifest=json.loads(subprocess.check_output(['git','show',revision+':assets/manifest.json']))
    mismatches=[]
    for a in manifest['assets']:
        raw=subprocess.check_output(['git','show',revision+':'+a['path']])
        if len(raw)!=a['fileSizeBytes']or hashlib.sha256(raw).hexdigest()!=a['sha256']:mismatches.append(a['path'])
    result=dict(status='FAIL'if mismatches else'PASS',revision=revision,filesChecked=len(manifest['assets']),mismatches=mismatches,scope='Actual committed Git blobs compared with committed manifest byte sizes and SHA256, independent of working-copy line endings')
    (OUT/'committed-artifacts.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf8');print(json.dumps(result));sys.exit(1 if mismatches else 0)
baseline='07dd389c02697c865f795a39fd31807384de6897'
old=json.loads(subprocess.check_output(['git','show',baseline+':assets/manifest.json']))
now=json.loads(Path('assets/manifest.json').read_text(encoding='utf8'))
selected=[a for a in now['assets']if a.get('edition')=='phase-0.6']
changed=[a['path']for a in old['assets']if hashlib.sha256(Path(a['path']).read_bytes()).hexdigest()!=a['sha256']]
preserved=dict(status='FAIL'if changed else'PASS',baseline=baseline,filesChecked=len(old['assets']),changed=changed,scope='Actual exported file bytes compared with reviewed Phase 0.5 manifest; metadata may gain edition tags')
(OUT/'legacy-preservation.json').write_text(json.dumps(preserved,indent=2)+'\n',encoding='utf8')
report=dict(runAtUtc=datetime.now(timezone.utc).isoformat(),baseline=baseline,selectedFiles=len(selected),selectedBytes=sum(a['fileSizeBytes']for a in selected),selectedCategories=dict(sorted(Counter(a['category']for a in selected).items())),selectedFormats=dict(sorted(Counter(a['format']for a in selected).items())),allFiles=len(now['assets']),allBytes=sum(a['fileSizeBytes']for a in now['assets']),imageGenerationCalls=len(json.loads(Path('assets/source/phase-0.6/prompts.json').read_text(encoding='utf8'))),python=platform.python_version(),pythonPackages={name:version(name)for name in ['Pillow','fonttools','numpy','imageio-ffmpeg']},excludedFromProductionCount=['original AI PNG sources','alternate and rejected concepts','review evidence PNGs','font masters','render cache'],scope='Physical files listed by production manifest, not conceptual variants or generated source boards')
(OUT/'inventory.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
print(json.dumps(report,indent=2));raise SystemExit(1 if changed else 0)
