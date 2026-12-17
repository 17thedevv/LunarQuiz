"""Phase 0.6 authored vector scenes and raster export catalog; never overwrites legacy art."""
from pathlib import Path
import json,hashlib,sys
from PIL import Image
from art import *

OUT=Path('assets/source/phase-0.6'); OUT.mkdir(parents=True,exist_ok=True)
entries=[]
INK='#24213D'; LILAC='#B7A2FF'; MINT='#B8F28B'; CORAL='#FF927C'; CREAM='#FFF7E8'; BLUE='#83D9E5'
def record(name,category,rel,w,h,description,source,method,alpha=True,phase='P0',subtype='illustration'):
    p=Path(rel); raw=p.read_bytes()
    a=dict(id=f'{category}.{name}',path=rel,category=category,format=p.suffix[1:],width=w,height=h,description=description,accessibilityDescription=description,themeCompatibility=['dark','light'],source=source,creationMethod=method,licenseStatus='LicenseRef-LunarQuiz-Original' if 'image_gen' not in method else 'AI-generated-project-artwork-owner-review',licensePath='assets/LICENSE.txt',productionReadiness='READY_FOR_OWNER_REVIEW',phaseAvailability=phase,transparentBackground=alpha,subtype=subtype,edition='phase-0.6',fileSizeBytes=len(raw),sha256=hashlib.sha256(raw).hexdigest())
    if category=='brand': a.update(fontSource=['assets/source/fonts/BeVietnamPro-SemiBold.ttf'],fontSourceLicense='assets/source/fonts/OFL.txt')
    entries.append(a)
def vector(name,category,body,w=256,h=256,description='',alpha=True,phase='P0',subtype='illustration'):
    name='v2-'+name; rel=f'assets/{category}/{name}.svg';Path(rel).parent.mkdir(parents=True,exist_ok=True)
    Path(rel).write_text(svg(body,w,h,name,description),encoding='utf8',newline='\n')
    record(name,category,rel,w,h,description or name,'scripts/assets/refine.py','Original authored SVG scene using project-owned geometry; lettering outlined from Be Vietnam Pro when present',alpha,phase,subtype)
    return rel
def mark(color=LILAC,accent=MINT):
    return path('M99 27C79 9 44 14 27 37C7 64 17 101 45 112C64 120 84 116 98 104',stroke=color,sw=18)+path('M76 87L111 115',stroke=color,sw=18)+star(104,29,16,accent)
def plate(subject,color=LILAC):
    return ellipse(131,223,91,13,INK)+rect(25,26,208,200,INK,51)+rect(20,16,208,200,color,51,INK,5)+ellipse(124,145,84,69,'#FFF7E8')+group(subject,0,-4)+star(213,35,14,MINT)+circle(35,184,6,CORAL)

def branding():
    for theme,fg in [('dark',CREAM),('light',INK)]:
        vector('logo-'+theme,'brand',group(mark(),0,0,.78)+txt('LunarQuiz',116,77,55,fg,tracking=-1.8),460,108,'LunarQuiz refined orbit-Q horizontal logo for '+theme+' surfaces.',subtype='outlined-logo')
    vector('symbol','brand',group(mark(),37,34,1.45),256,256,'Open orbit-Q with a mint discovery spark.')
    for key,color in [('ink',INK),('white',CREAM)]:vector('mono-'+key,'brand',group(mark(color,color),37,34,1.45),256,256,'Single-color orbit-Q '+key+'.')
    vector('primary','brand',group(mark(),96,9,1.1)+txt('LunarQuiz',26,215,46,INK,tracking=-1.5),300,256,'Primary stacked identity.',subtype='outlined-logo')
    vector('social','brand',rect(0,0,1200,630,'#17162B',0)+ellipse(1040,500,430,460,'#30264E')+txt('LunarQuiz',72,156,98,CREAM,tracking=-3)+txt('Vào phòng. Bắt sóng. Chơi cùng nhau.',76,241,32,LILAC)+group(mark(),756,313,1.8)+txt('PHASE 0.6 / VISUAL PROTOTYPE',76,560,19,MINT),1200,630,'Social sharing art explicitly labeled visual prototype.',False,subtype='outlined-marketing')

def collections():
    subjects={'general-knowledge':book(),'gaming':controller(),'movies':rect(46,65,165,135,CREAM,15,INK,7)+rect(44,45,168,50,CORAL,7,INK,7)+''.join(line(x,48,x+22,91,CREAM,12)for x in [55,105,155]),'anime-manga':anime(),'music':path('M93 175V62L188 43V153',stroke=INK,sw=10)+ellipse(72,180,24,17,LILAC,INK,6)+ellipse(167,158,24,17,CORAL,INK,6)+line(94,91,186,72,INK,10),'sports':football(),'science':flask(),'geography':globe(),'history':history(),'technology':chip(),'food':food(),'entertainment':entertainment()}
    for i,(name,subject)in enumerate(subjects.items()):
        colors=[LILAC,MINT,CORAL,BLUE];col=colors[i%4]
        body=rect(0,0,512,384,['#D8CCFF','#D8F3B8','#FFD4C7','#C1EEF0'][i%4],0)+ellipse(420,310,194,150,colors[(i+1)%4])+path('M0 310Q120 220 260 320T512 290V384H0Z','#FFF7E8')+group(subject,138,40,1.04)+star(91,89,25,CREAM)+star(423,74,16,INK)+circle(82,245,9,col)+line(400,165,421,145,INK,5)+line(419,187,443,182,INK,5)
        vector(name,'categories',body,512,384,'Original '+name.replace('-',' ')+' layered sticker scene; no franchise artwork.',False)
    names=['moon','sun','planet','comet','astronaut','robot','alien','space-cat','satellite','star','meteor','nebula','rocket','space-explorer','lunar-creature','cosmic-guardian']
    for i,name in enumerate(names):
        col=[LILAC,MINT,CORAL,BLUE][i%4]; art=avatar(name)
        art=art.replace(P['purple'],LILAC).replace(P['cyan'],BLUE).replace(P['gold'],'#F4BB61')
        body=rect(0,0,256,256,['#E7DEFF','#E3F7CC','#FFE2D8','#D8F4F4'][i%4],0)+ellipse(132,216,62,9,'#B3A3D3')+group(art,20,14,.84)+star(37,40,15,col)+circle(220,47,5,INK)+circle(48,211,5,col)
        vector(name,'avatars',body,256,256,'Original '+name.replace('-',' ')+' avatar with individual silhouette and shared sticker depth.',False)
    feedback={'correct':gameplay('correct-answer'),'incorrect':gameplay('incorrect-answer'),'streak':gameplay('winning-streak'),'countdown':gameplay('countdown-timer'),'time-expired':gameplay('time-expired'),'personal-record':gameplay('personal-best'),'level-up':star(128,123,77,LILAC,5)+path('M128 158V91M103 116L128 91L153 116',stroke=INK,sw=10),'victory':trophy(),'elimination':gameplay('player-disconnected'),'match-complete':gameplay('game-completed')}
    for name,subject in feedback.items():
        if name not in ['victory','level-up']:subject=group(subject,28,22,2)
        vector(name,'gameplay',plate(subject,MINT if name=='correct' else CORAL if name in ['incorrect','time-expired'] else LILAC),description=name.replace('-',' ')+' feedback; always pair with visible text.',phase='DEFERRED' if name in ['level-up','elimination'] else 'P0')
    for name,subject in [('trophy',trophy()),('gold',medal(1)),('silver',medal(2)),('bronze',medal(3)),('achievement',badge('quiz-master')),('streak',badge('daily-streak'))]:vector(name,'rewards',plate(subject,CREAM),description=name+' reward illustration; no virtual-economy entitlement.')
    states={'empty-library':'empty-quiz-library','no-results':'no-search-results','room-not-found':'quiz-not-found','waiting':'waiting-for-players','disconnected':'lost-connection','loading':'loading','error':'generic-error','created':'successful-publication'}
    for name,old in states.items():vector(name,'states',plate(state(old),CREAM),description=name.replace('-',' ')+' state illustration; recovery action belongs in live text.')
    for i,scene in enumerate(['cosmic','lobby','gameplay','victory']):
        for theme in ['dark','light']:
            canvas='#17162B' if theme=='dark' else '#FFF9EF';ring='#2C2546' if theme=='dark' else '#EEE3FC'
            body=rect(0,0,1600,900,canvas,0)+ellipse(1560,30,500,405,ring)+ellipse(-250,920,570,290,ring)
            for x,y,r in [(90,110,5),(1400,730,7),(1480,370,4),(270,790,5)]:body+=star(x,y,r,LILAC)
            body+=path(f'M1280 {130+i*38}Q1480 260 1610 75',stroke=MINT if theme=='dark' else '#73A767',sw=3)+circle(1440,160+i*40,25,[CORAL,LILAC,MINT,BLUE][i])
            vector(scene+'-'+theme,'backgrounds',body,1600,900,scene+' environment, '+theme+'; center reserved for live content.',False)

POSES=['neutral','happy','excited','thinking','confused','surprised','correct','incorrect','victory','defeat','waiting','friends']
def raster_exports():
    for pose in POSES:
        source=OUT/f'nomi-{pose}.png'
        if not source.exists():continue
        im=Image.open(source).convert('RGBA'); bbox=im.getchannel('A').getbbox()
        if not bbox:raise ValueError('Empty alpha '+str(source))
        # Export framing only; no painting, recoloring or creative raster editing.
        art=im.crop(bbox);art.thumbnail((448,448),Image.Resampling.LANCZOS);canvas=Image.new('RGBA',(512,512));canvas.alpha_composite(art,((512-art.width)//2,(512-art.height)//2))
        dest=Path(f'assets/mascot/nomi-v2-{pose}.webp');canvas.save(dest,'WEBP',quality=88,method=6)
        record('nomi-v2-'+pose,'mascot',str(dest).replace('\\','/'),512,512,'Nomi v2 '+pose+'; same crescent, mint scarf, gold star and two padded limbs per side.',str(source).replace('\\','/'),'Built-in image_gen with shared character reference; alpha-preserving resize and WebP export')
    model=OUT/'nomi-model-sheet.png'
    if model.exists():
        im=Image.open(model).convert('RGB');im.thumbnail((1600,1000),Image.Resampling.LANCZOS);dest=Path('assets/mascot/nomi-v2-model-sheet.webp');im.save(dest,'WEBP',quality=88,method=6)
        record('nomi-v2-model-sheet','mascot',str(dest).replace('\\','/'),im.width,im.height,'Nomi v2 front, side, back and three-quarter reference with palette and proportion guide.',str(model).replace('\\','/'),'Built-in image_gen with shared character reference; proportional reference-sheet WebP export',False,subtype='character-reference')

def finalize():
    manifest=json.loads(Path('assets/manifest.json').read_text(encoding='utf8'))
    legacy=[a for a in manifest['assets'] if a.get('edition')!='phase-0.6']
    for a in legacy:a['edition']='phase-0.5';a['runtimeUse']='legacy-review-or-explicit-reuse'
    manifest['assets']=legacy+entries;manifest['assetCount']=len(manifest['assets']);manifest['totalProductionBytes']=sum(a['fileSizeBytes']for a in manifest['assets']);manifest['selectedEdition']='phase-0.6';manifest['legacyAssetCount']=len(legacy)
    Path('assets/manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf8')
    (OUT/'catalog.json').write_text(json.dumps(entries,indent=2)+'\n',encoding='utf8')
    print(json.dumps({'legacyFiles':len(legacy),'refinedFiles':len(entries),'refinedBytes':sum(a['fileSizeBytes']for a in entries),'mascotPoses':sum(a['category']=='mascot'for a in entries)}))
if __name__=='__main__':branding();collections();raster_exports();finalize()
