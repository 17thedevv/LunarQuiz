"""Run bounded local review gates and preserve their actual output and exit codes."""
from pathlib import Path
from datetime import datetime,timezone
import subprocess,json,sys,platform

out=Path('docs/evidence/phase-0.6/validation');(out/'commands').mkdir(parents=True,exist_ok=True)
decoder='"'+str(Path('assets/.render-cache/validation-env/Scripts/python.exe'))+'"'
checks=[('validator-tests','pnpm assets:test'),('assets','pnpm assets:validate'),('patched-assets',decoder+' scripts/assets/validate.py'),('patched-experience',decoder+' scripts/assets/experience-validate.py'),('contrast','python scripts/assets/contrast.py'),('legacy-gallery','node scripts/assets/gallery-test.mjs --phase06'),('typecheck','pnpm typecheck'),('unit-tests','pnpm test'),('costs','pnpm costs'),('docs','pnpm check:docs'),('diff','git diff --check')]
report=dict(startedAtUtc=datetime.now(timezone.utc).isoformat(),platform=platform.platform(),status='RUNNING',commands=[],limitations=['Local environment only; actual remote CI recorded separately','Realtime PoC load harness not rerun because realtime inputs unchanged','Existing generation Pillow 11.2.1 retained; isolated validation uses Pillow 13.0.0'])
if '--retry-failed'in sys.argv or '--refresh-artifacts'in sys.argv:
    previous=json.loads((out/'local-checks.json').read_text(encoding='utf8'))
    attempt=1
    while(out/f'local-checks-attempt-{attempt:02}.json').exists():attempt+=1
    attempt_name=f'local-checks-attempt-{attempt:02}.json'
    (out/attempt_name).write_text(json.dumps(previous,indent=2)+'\n',encoding='utf8')
    failed={Path(c['output']).stem for c in previous['commands']if c['exitCode']}
    if '--refresh-artifacts'in sys.argv:failed|={'assets','patched-assets','patched-experience'}
    for name in failed:
        p=out/f'commands/{name}.txt';(out/f'commands/{name}-attempt-{attempt:02}.txt').write_bytes(p.read_bytes())
    checks=[c for c in checks if c[0]in failed|{'docs','diff'}]
    report['commands']=previous['commands'];report['retryOf']=attempt_name
def save():
    (out/'local-checks.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
save()
for name,command in checks:
    result=subprocess.run(command,shell=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    text=result.stdout.decode('utf8',errors='replace').replace('\r\n','\n')
    text='\n'.join(line.rstrip(' \t\r')for line in text.split('\n')).rstrip()+'\n'
    (out/f'commands/{name}.txt').write_text(text,encoding='utf8',newline='\n')
    report['commands']=[c for c in report['commands']if c['output']!=f'commands/{name}.txt']
    report['commands'].append(dict(command=command,status='PASS'if result.returncode==0 else'FAIL',exitCode=result.returncode,output=f'commands/{name}.txt'))
    save();print(name+': '+str(result.returncode),flush=True)
report['status']='FAIL'if any(c['exitCode']for c in report['commands'])else'PASS';report['finishedAtUtc']=datetime.now(timezone.utc).isoformat();save();sys.exit(1 if report['status']=='FAIL'else 0)
