"""Lightweight CI checks for committed Phase 0.6 artwork and prototype evidence."""
from pathlib import Path
from PIL import Image
import json,re,hashlib,sys

ROOT=Path('docs/evidence/phase-0.6'); errors=[];checks=[]
def require(condition,message):
    if not condition:errors.append(message)
def rgb(h):return [int(h[i:i+2],16)/255 for i in (1,3,5)]
def lum(h):
    v=[c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in rgb(h)]
    return sum(a*b for a,b in zip(v,[.2126,.7152,.0722]))
def ratio(a,b):
    x,y=sorted([lum(a),lum(b)]);return(y+.05)/(x+.05)
css=Path('tools/asset-gallery/experience/style.css').read_text(encoding='utf8')
dark=dict(re.findall(r'--([\w-]+):(#[0-9a-fA-F]{6})',re.search(r':root\{([^}]+)\}',css)[1]));light=dark|dict(re.findall(r'--([\w-]+):(#[0-9a-fA-F]{6})',re.search(r':root\[data-theme=light\]\{([^}]+)\}',css)[1]))
pairs=[('ink','canvas',4.5),('ink','surface',4.5),('muted','canvas',4.5),('muted','surface',4.5),('brand','canvas',4.5),('action','on-action',4.5),('coral','canvas',4.5),('line','surface',3),('focus','canvas',3)]
contrast=[]
for theme,tokens in [('dark',dark),('light',light)]:
    for fg,bg,target in pairs:
        measured=ratio(tokens[fg],tokens[bg]);contrast.append(dict(theme=theme,foreground=fg,background=bg,ratio=round(measured,3),threshold=target,status='PASS'if measured>=target else'FAIL'));require(measured>=target,f'{theme} {fg}/{bg} contrast below {target}: {measured}')
require('prefers-reduced-motion:reduce'in css and 'animation:none!important'in css,'Missing reduced-motion rule')
if '--contrast-only' in sys.argv:
    (ROOT/'validation').mkdir(parents=True,exist_ok=True)
    (ROOT/'validation/contrast.json').write_text(json.dumps({'status':'FAIL'if errors else'PASS','pairs':contrast,'errors':errors},indent=2)+'\n',encoding='utf8')
    print(json.dumps({'status':'FAIL'if errors else'PASS','pairs':len(contrast),'errors':errors}));sys.exit(1 if errors else 0)
require('infinite'not in css,'Unbounded animation')
require(all(key in css for key in ['--radius:','--fast:','--normal:','--slow:','--shadow:']),'Incomplete design tokens')
active=json.loads(Path('tools/asset-gallery/experience/fixtures/active.json').read_text(encoding='utf8'))
require(not any(re.search(r'correct|explanation|points',k,re.I)for k in active),'Answer key in active fixture')
require(len(active['options'])==4,'Unexpected public fixture shape')
for width in [360,390,768,1280,1920]:
    for screen in ['home','discover','host-lobby','player-lobby','host-question','player-question','reveal','leaderboard','results','creator']:
        p=ROOT/f'screenshots/{screen}-{width}-dark.png';require(p.is_file(),'Missing browser capture '+str(p))
for width in [390,1280]:
    for screen in ['home','discover','host-lobby','player-lobby','host-question','player-question','reveal','leaderboard','results','creator']:
        require((ROOT/f'screenshots/{screen}-{width}-light.png').is_file(),'Missing light capture '+screen)
journal=ROOT/'validation/visual-review.json';require(journal.is_file(),'Missing authored inspection journal')
if journal.is_file():
    review=json.loads(journal.read_text(encoding='utf8'));viewed={a['file']for p in review['passes']for a in p['entries']}
    for theme,widths in [('dark',[360,390,768,1280,1920]),('light',[390,1280])]:
        for width in widths:
            for screen in ['home','discover','host-lobby','player-lobby','host-question','player-question','reveal','leaderboard','results','creator']:
                require(f'screenshots/{screen}-{width}-{theme}.png'in viewed,'Missing documented individual inspection '+screen+str(width)+theme)
    require(review.get('independentlyVerified')is False,'Authored inspection must not claim independence')
for p in list((ROOT/'screenshots').glob('*.png'))+list((ROOT/'concepts').glob('*.png'))+list((ROOT/'contact-sheets').glob('*.png')):
    try:
        with Image.open(p,formats=['PNG'])as im:im.load();require(im.format=='PNG'and im.width>=300,'Corrupt/small review capture '+str(p))
    except Exception as e:errors.append(str(p)+': '+str(e))
for name in ['art-directions','mascot-concepts','mascot-finalists','mascot-expressions','avatars','categories','feedback','screens','before-after']:
    require((ROOT/f'contact-sheets/{name}.png').is_file(),'Missing review sheet '+name)
for doc in ['VISUAL_AUDIT','ART_DIRECTION','ART_BIBLE','MASCOT_GUIDELINES','DESIGN_SYSTEM','MOTION_GUIDELINES','ASSET_CATALOG','SCREEN_SPECIFICATIONS']:
    p=Path(f'docs/design/phase-0.6/{doc}.md');require(p.is_file()and len(p.read_text(encoding='utf8'))>400,'Missing design documentation '+doc)
browser=ROOT/'validation/browser.json';require(browser.is_file(),'Missing actual browser report')
if browser.exists():
    browser_report=json.loads(browser.read_text());require(browser_report['status']=='PASS','Browser report not passing')
    require(len(browser_report.get('sourceHashes',{}))==10,'Browser source hash coverage incomplete')
    for name,digest in browser_report.get('sourceHashes',{}).items():
        require(hashlib.sha256(Path(name).read_bytes().replace(b'\r\n',b'\n')).hexdigest()==digest,'Browser evidence is stale: '+name)
m=json.loads(Path('assets/manifest.json').read_text(encoding='utf8'));current=[a for a in m['assets']if a.get('edition')=='phase-0.6']
source=json.loads(Path('assets/source/phase-0.6/prompts.json').read_text(encoding='utf8'))
for job in source:
    p=Path(job['path']);require(p.is_file(),'Missing AI source '+str(p))
    if p.is_file():require(hashlib.sha256(p.read_bytes()).hexdigest()==job['sourceSha256'],'AI source hash changed '+str(p))
checks=['18 contrast role pairs from actual CSS tokens','finite CSS and reduced-motion override','public active fixture excludes correctness/explanation/points','50 required dark-width core captures plus optional light captures decode','nine required contact sheets','eight design documents','actual browser report','AI generation prompt/source hash provenance']
report=dict(status='FAIL'if errors else'PASS',checks=checks,contrast=contrast,currentAssetFiles=len(current),currentAssetBytes=sum(a['fileSizeBytes']for a in current),legacyAssetFiles=len(m['assets'])-len(current),reviewCaptureCount=len(list((ROOT/'screenshots').glob('*.png'))),errors=errors,limitations=['Role-pair contrast is not a full WCAG audit; manual screen-reader/color-vision/user testing remains NOT RUN','Original AI outputs require owner preference and rights review, not independent quality certification'])
(ROOT/'validation').mkdir(parents=True,exist_ok=True);(ROOT/'validation/design-validation.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8');print(json.dumps(report,indent=2));sys.exit(1 if errors else 0)
