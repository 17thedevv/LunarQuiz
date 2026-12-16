"""Deterministic SVG masters and manifest specification; run at repository root."""
import json, hashlib, re
from pathlib import Path
from art import *

ROOT=Path('.'); ASSETS=ROOT/'assets'; EVIDENCE=ROOT/'docs/evidence/phase-0.5'
entries=[]
def write(rel,data):
    if str(rel).endswith('.svg'):
        data=re.sub(r'-?\d+\.\d+',lambda m: n(float(m[0])),data)
    p=ROOT/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(data,encoding='utf-8',newline='\n')
def asset(id,category,body,w=256,h=256,description='',themes=None,phase='P0',transparent=True,subtype='illustration',extra=None):
    rel=f'assets/{category}/{id}.svg'
    write(rel,svg(body,w,h,id.replace('-',' ').title(),description))
    function={'brand':'branding','mascot':'mascots','categories':'categories','marketing':'marketing'}.get(category,'collections')
    record=dict(id=f'{category}.{id}',path=rel,category=category,description=description or id.replace('-',' '),format='svg',width=w,height=h,themeCompatibility=themes or ['dark','light'],accessibilityDescription=description or id.replace('-',' '),creationMethod='Original authored SVG geometry and composition; scripts/assets/generate.py and art.py',source=f'scripts/assets/generate.py::{function}',licenseStatus='LicenseRef-LunarQuiz-Original',licensePath='assets/LICENSE.txt',productionReadiness='READY_FOR_OWNER_REVIEW',phaseAvailability=phase,transparentBackground=transparent,subtype=subtype)
    if subtype.startswith('outlined-') or category=='marketing' or subtype=='character-reference':
        record.update(creationMethod='Original composition/symbols with lettering outlined from Be Vietnam Pro; no external font dependency',fontSource=['assets/source/fonts/BeVietnamPro-Regular.ttf','assets/source/fonts/BeVietnamPro-SemiBold.ttf'],fontSourceLicense='assets/source/fonts/OFL.txt')
    if extra:record.update(extra)
    entries.append(record);return record

def explorations():
    palettes={
        'lunar-minimal':['#121322','#8B5CF6','#22D3EE','#FBBF24','#F8FAFC'],
        'cosmic-arcade':['#151326','#A6FA43','#FC6B83','#8B5CF6','#F8FAFC'],
        'cozy-galaxy':['#2B2539','#C8B3E8','#EBC49A','#95C9B6','#FFF8EC']}
    for idx,(key,colors) in enumerate(palettes.items()):
        bg,primary,accent,gold,white=colors; letter='ABC'[idx];title=['Lunar Minimal','Cosmic Arcade','Cozy Galaxy'][idx]
        logo=symbol(primary,accent) if idx==0 else (poly([(18,18),(107,18),(120,63),(85,114),(24,101),(7,52)],primary)+poly([(53,33),(88,62),(53,91)],bg)+path('M17 120L115 7',stroke=accent,sw=7) if idx==1 else path(MOON,primary)+star(203,71,27,accent))
        char=mascot() if idx==0 else (avatar('robot').replace(P['lilac'],primary).replace(P['gold'],accent).replace(P['cyan'],white) if idx==1 else ellipse(128,147,89,75,primary)+ellipse(128,210,65,13,'#BDA6DB')+ellipse(78,81,26,39,primary)+ellipse(177,81,26,39,primary)+face(128,143,'happy')+star(195,57,24,accent)+ellipse(76,161,9,5,gold)+ellipse(179,161,9,5,gold))
        sample=controller() if idx==1 else food() if idx==2 else book()
        if idx:sample=sample.replace(P['purple'],primary).replace(P['lilac'],primary).replace(P['cyan'],accent).replace(P['gold'],gold)
        env=background('homepage','dark',1000,420).replace(P['space'],bg)
        if idx==1:env+=path('M0 360L190 240L380 360L590 220L1000 355V420H0Z','#29223E')+''.join(line(x,290,x+70,240,accent,5) for x in [80,370,710])
        if idx==2:env+=path('M0 320Q250 170 500 320Q740 420 1000 265V420H0Z','#40314C')+ellipse(850,70,56,56,gold)
        board=rect(0,0,1600,1220,bg,0)+txt(f'{letter} / ART DIRECTION',72,80,20,accent,tracking=2)+txt(title,72,155,65,white)+txt(['Quiet geometry. A bright social spark.','Fast silhouettes. Big competitive energy.','Soft company. A slower, warmer orbit.'][idx],74,205,23,'#D0C9DF',weight='Regular')
        board+=rect(72,251,450,330,'#FFFFFF',24)+group(logo,103,289,1.4 if idx==0 else .82 if idx==2 else 1.1)+txt('LunarQuiz',103,530,45,P['ink'])
        board+=rect(550,251,450,330,'#F1ECF7',24)+group(char,634,263,1.07)
        board+=rect(1028,251,500,330,'#F1ECF7',24)+group(sample,1076,282,.94)+group(star(128,128,82,primary,5),1320,310,.5)
        board+=txt('IDENTITY',90,625,17,accent,tracking=2)+txt('CHARACTER',566,625,17,accent,tracking=2)+txt('CATEGORY LANGUAGE',1044,625,17,accent,tracking=2)
        for j,color in enumerate(colors):board+=rect(72+j*94,664,76,55,color,10,'#4B425D',1)+txt(color,72+j*94,741,12,white)
        board+=txt('Be Vietnam Pro',600,705,34,white,weight='Regular' if idx==2 else 'SemiBold')+txt('Chơi cùng bạn bè · Play together',601,749,20,'#D0C9DF',weight='Regular')
        board+=f'<svg x="72" y="793" width="1456" height="340" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice" overflow="hidden">{env}</svg>'+group(char,1196,805,1.12)+txt('GAMEPLAY ENVIRONMENT / MOODBOARD',91,1164,15,white,tracking=1)
        base=f'design/explorations/{key}'
        write(f'{base}/moodboard.svg',svg(board,1600,1220,f'{title} original moodboard'))
        write(f'{base}/logo-concept.svg',svg(logo,256,256,f'{title} logo concept'))
        write(f'{base}/mascot-concept.svg',svg(char,256,256,f'{title} mascot concept'))
        write(f'{base}/category-sample.svg',svg(sample,256,256,f'{title} category sample'))
        write(f'{base}/environment.svg',svg(env,1000,420,f'{title} environment sample'))
        write(f'{base}/palette.json',json.dumps(dict(direction=title,colors=colors,typography='Be Vietnam Pro — '+('600 compact' if idx==1 else '400 spacious' if idx==2 else '600 / 400')),indent=2)+'\n')

def branding():
    mark=symbol();word,w=text('LunarQuiz',156,91,65,P['ink'],tracking=-1.4)
    width=round(156+w+12)
    asset('logo-horizontal','brand',group(mark,5,7,.83)+word,width,128,'LunarQuiz horizontal wordmark with open lunar Q and cyan spark.',subtype='outlined-logo')
    asset('logo-horizontal-dark','brand',group(mark,5,7,.83)+word.replace(P['ink'],P['white']),width,128,'Light LunarQuiz wordmark for dark backgrounds.',themes=['dark'],subtype='outlined-logo')
    asset('logo-vertical','brand',group(mark,106,12,1.1)+txt('LunarQuiz',24,226,53,P['ink'],tracking=-1),348,256,'Stacked LunarQuiz identity for light backgrounds.',themes=['light'],subtype='outlined-logo')
    asset('brand-symbol','brand',symbol(),128,128,'An open lunar Q with a small cyan discovery spark.',subtype='symbol')
    asset('wordmark','brand',txt('LunarQuiz',4,88,78,P['ink'],tracking=-1.5),round(text('LunarQuiz',0,0,78,tracking=-1.5)[1]+10),116,'Outlined LunarQuiz lettering; no font dependency.',themes=['light'],subtype='outlined-wordmark')
    asset('logo-monochrome','brand',group(symbol(P['ink'],P['ink']),5,7,.83)+word,width,128,'Single-color LunarQuiz logo for one-ink printing.',themes=['light'],subtype='outlined-logo')
    asset('logo-monochrome-white','brand',group(symbol(P['white'],P['white']),5,7,.83)+word.replace(P['ink'],P['white']),width,128,'Single-color white LunarQuiz identity.',themes=['dark'],subtype='outlined-logo')
    asset('logo-light-background','brand',group(symbol(P['purple'],P['teal']),5,7,.83)+word,width,128,'LunarQuiz logo with deeper cyan accent for pale surfaces.',themes=['light'],subtype='outlined-logo')
    asset('favicon','brand',rect(0,0,128,128,P['space'],28)+group(symbol(P['lilac'],P['cyan']),8,8,.87),128,128,'Small-size LunarQuiz app mark on a deep-space tile.',subtype='favicon')
    asset('application-icon','brand',rect(0,0,512,512,P['space'],112)+circle(256,256,197,'#242039')+group(symbol(P['lilac'],P['cyan']),79,73,2.75),512,512,'Square application icon; lunar Q and cyan spark.',subtype='app-icon')
    asset('social-profile','brand',circle(256,256,256,P['purple'])+circle(256,256,219,P['space'])+group(symbol(P['white'],P['gold']),88,82,2.6),512,512,'Circle-compatible social profile icon with a gold discovery spark.',subtype='profile-icon')

MOODS=['idle','happy','thinking','confused','excited','celebration','sad','sleeping','waving','surprised','victory','encouragement']
def mascots():
    for mood in MOODS:asset(f'nomi-{mood}','mascot',mascot(mood),256,256,f'Nomi, the crescent lunar scout, {mood}. Same lavender crescent, gold scarf and dark boots.',subtype='mascot-expression')
    body=rect(0,0,1600,1040,P['paper'],0)+txt('Nomi / lunar scout',64,83,47)+txt('Character reference · v1.0 · original LunarQuiz artwork',67,125,19,P['teal'],weight='Regular')
    body+=group(mascot(),74,190,1.8)+group(mascot(side=True),490,190,1.8)
    body+=txt('FRONT / STANDARD',89,714,18,P['ink'],tracking=1)+txt('SIDE / SILHOUETTE',509,714,18,P['ink'],tracking=1)
    body+=line(72,758,920,758,'#D5CBE8',2)+txt('Crescent body · 2 eyes · gold scarf · 2 boots · orbit spark',74,815,20,P['ink'],weight='Regular')
    body+=txt('256 × 256 master | eyes 30 units apart | stroke 5 units',74,854,18,P['muted'],weight='Regular')
    for j,(label,col) in enumerate([('LILAC',P['lilac']),('PURPLE',P['purple']),('GOLD',P['gold']),('INK',P['ink']),('CORAL',P['coral'])]):body+=rect(73+j*162,901,130,53,col,12)+txt(label,73+j*162,982,13,P['ink'])+txt(col,73+j*162,1008,13,P['muted'])
    for i,mood in enumerate(['happy','thinking','confused','sad','surprised','sleeping']):
        x=1040+(i%2)*244;y=181+(i//2)*253
        body+=group(mascot(mood),x,y,.82)+txt(mood.title(),x+26,y+224,16)
    asset('nomi-reference-sheet','mascot',body,1600,1040,'Nomi character sheet: front, side, proportions, palette and six facial expressions.',transparent=False,subtype='character-reference')

def categories():
    for name,draw in CATEGORY_DRAW.items():
        desc=f'Original {name.replace("-"," ")} illustration; no franchise or licensed character.'
        asset(f'{name}-square','categories',illustration(draw()),512,512,desc,transparent=False,subtype='category-square')
        asset(f'{name}-wide','categories',illustration(draw(),wide=True),800,450,desc+' Wide composition keeps the left area free for HTML labels.',transparent=False,subtype='category-wide')
        icon=group(draw(),0,0,.375)
        asset(f'{name}-icon','categories',icon,96,96,f'{name.replace("-"," ").title()} category icon for light surfaces.',themes=['light'],subtype='category-icon')
        asset(f'{name}-icon-dark','categories',rect(0,0,96,96,P['paper'],16)+icon,96,96,f'{name.replace("-"," ").title()} category icon on a pale badge plate for dark surfaces.',themes=['dark'],subtype='category-icon-dark')

MODES=['solo-play','live-quiz','create-quiz','daily-challenge','survival','team-battle','challenge-friend','higher-lower','guess-it','ranking']
AVATARS=['moon','sun','planet','comet','astronaut','robot','alien','space-cat','satellite','star','meteor','nebula','rocket','space-explorer','lunar-creature','cosmic-guardian']
STATES=['empty-quiz-library','no-search-results','no-available-rooms','waiting-for-players','loading','lost-connection','server-unavailable','quiz-not-found','expired-room','generic-error','successful-publication']
SCENES=['homepage','quiz-discovery','solo-gameplay','live-lobby','active-question','answer-reveal','leaderboard','final-results','victory-celebration']
def collections():
    for name in MODES:asset(name,'modes',mode(name),256,256,f'{name.replace("-"," ").title()} mode concept.',phase='P0' if name in MODES[:3] else 'DEFERRED',subtype='mode-illustration',extra={'reuses':['rewards.three-position-podium']} if name=='ranking' else None)
    colors=['#EEE8FC','#FFF2CA','#E4F8FA','#FCE6EB']
    for i,name in enumerate(AVATARS):asset(name,'avatars',rect(0,0,256,256,colors[i%4],0)+avatar(name),256,256,f'{name.replace("-"," ").title()} player avatar with its own silhouette. Keep within a circular crop.',transparent=False,subtype='avatar')
    for name in GAMEPLAY:
        phase='DEFERRED' if name in ['combo','score-multiplier','winning-streak','personal-best','new-record'] else 'P0'
        asset(name,'gameplay',gameplay(name),96,96,f'{name.replace("-"," ").title()}; pair with an accessible HTML status label.',themes=['light'],phase=phase,subtype='status-icon')
        asset(name+'-dark','gameplay',rect(0,0,96,96,P['paper'],16)+gameplay(name),96,96,f'{name.replace("-"," ").title()} on a pale badge plate for dark surfaces; pair with a visible text label.',themes=['dark'],phase=phase,subtype='status-icon-dark')
    asset('gold-trophy','rewards',trophy(),256,256,'Gold trophy with a discovery spark.',subtype='reward')
    for rank,label in enumerate(['first','second','third'],1):asset(f'{label}-place-medal','rewards',medal(rank),256,256,f'{label.title()}-place medal; rank is encoded in shape and numeral.',subtype='reward')
    asset('three-position-podium','rewards',podium(),256,256,'Three-position podium, with the winner in the center.',subtype='reward')
    for name in ['badge-template','perfect-score','daily-streak','quiz-master','first-host','first-quiz-created','explorer','team-champion']:asset(name,'rewards',badge(name),256,256,f'{name.replace("-"," ").title()} badge from the shared faceted reward family.',phase='DEFERRED',subtype='badge-template' if name=='badge-template' else 'achievement')
    families={'orbital':SCENES[:4],'crater':SCENES[4:7],'festival':SCENES[7:]}
    for family,scenes in families.items():
        sample={'orbital':'homepage','crater':'answer-reveal','festival':'final-results'}[family]
        for theme in ['dark','light']:asset(f'{family}-{theme}','backgrounds',background(sample,theme),1600,900,f'{family.title()} {theme} environment; quiet crop-safe center for {", ".join(scenes)}. Decorative.',themes=[theme],transparent=False,subtype='environment',extra={'backgroundFamily':family,'usageScenes':scenes,'safeArea':{'x':.22,'y':.18,'width':.56,'height':.64},'decorative':True})
    # Remove only named generated scene files from the earlier local draft; no recursive cleanup.
    for scene in SCENES:
        for theme in ['dark','light']:(ASSETS/'backgrounds'/f'{scene}-{theme}.svg').unlink(missing_ok=True)
    for name in STATES:asset(name,'states',state(name),256,256,f'{name.replace("-"," ").title()}. Decorative illustration; convey the same state in visible text.',phase='DEFERRED' if name=='successful-publication' else 'P0',subtype='state-illustration',extra={'decorative':True})

def marketing():
    specs=[('open-graph',1200,630,['Good questions.','Great company.'],'Play. Create. Connect.','live-quiz'),('social-square-banner',1080,1080,['Bring your','people together.'],'Quiz nights, in a new orbit.','solo-play'),('website-launch-banner',1600,600,['A new orbit','for quiz nights.'],'Play. Create. Connect.','solo-play'),('live-quiz-thumbnail',1280,720,['One room.','All your people.'],'Live Quiz · proposed product preview','live-quiz'),('quiz-creator-thumbnail',1280,720,['Make it','yours.'],'Quiz Creator · proposed product preview','create-quiz'),('quiz-thumbnail-template',1280,720,['Your next','quiz night.'],'Reusable thumbnail · replace copy from source','general-knowledge')]
    for name,w,h,lines,sub,art in specs:
        body=background('homepage','dark',w,h)+group(symbol(P['lilac'],P['cyan']),w*.055,h*.075,.48)+txt('LunarQuiz',w*.12,h*.075+46,31,P['white'])
        title_size=72 if w<1400 else 84
        if name=='social-square-banner':
            body+=txt(lines[0],64,260,76,P['white'])+txt(lines[1],64,355,76,P['white'])+txt(sub,68,420,25,P['lilac'],weight='Regular')+group(mascot('waving'),365,498,1.85)
        else:
            y=h*.43
            body+=txt(lines[0],w*.058,y,title_size,P['white'],tracking=-2)+txt(lines[1],w*.058,y+title_size*1.17,title_size,P['white'],tracking=-2)+txt(sub,w*.06,y+title_size*1.17+61,23,P['lilac'],weight='Regular')
            drawing=CATEGORY_DRAW[art]() if art in CATEGORY_DRAW else mode(art)
            body+=circle(w*.80,h*.53,h*.33,'#29223F')+group(drawing,w*.80-h*.28,h*.53-h*.28,h*.56/256)
        body+=rect(w*.058,h-74,342,34,'#29223F',17)+txt('IN DEVELOPMENT · VISUAL PREVIEW',w*.073,h-51,13,P['white'],tracking=.65)
        asset(name,'marketing',body,w,h,'LunarQuiz '+name.replace('-',' ')+'. Clearly labeled in development; no launched-product claim.',transparent=False,subtype='marketing-template' if 'template' in name else 'marketing')

def main():
    explorations();branding();mascots();categories();collections();marketing()
    # Explicit raster exports only for interoperable branding, stickers and social previews.
    exports=[]
    for item in entries:
        sizes=[]
        if item['id']=='brand.favicon':sizes=[16,24,32,48,64,128]
        elif item['id'] in ['brand.application-icon','brand.social-profile']:sizes=[512]
        elif item['id'] in ['brand.logo-horizontal','brand.logo-horizontal-dark']:sizes=[1024]
        elif item['id']=='brand.logo-vertical':sizes=[512]
        elif item['category']=='mascot' and item['subtype']=='mascot-expression':sizes=[512]
        elif item['category']=='marketing':sizes=[item['width']]
        for size in sizes:
            export=item.copy();export.update(id=item['id']+f'.png-{size}',path=item['path'].replace('.svg',f'-{size}.png'),format='png',width=size,height=round(size*item['height']/item['width']),derivedFrom=item['id'],creationMethod='resvg lossless raster export from original SVG master',source=item['path'])
            exports.append(export)
    scene_map={scene:{theme:f'backgrounds.{"orbital" if scene in SCENES[:4] else "festival" if scene in SCENES[-2:] else "crater"}-{theme}' for theme in ['dark','light']} for scene in SCENES}
    write('assets/.render-cache/manifest-spec.json',json.dumps({'schemaVersion':1,'artDirection':'Lunar Minimal / Orbit & Spark','mascot':'Nomi — lunar scout','assetLicense':'LicenseRef-LunarQuiz-Original','generatedBy':'scripts/assets/generate.py + render.mjs','backgroundSceneMap':scene_map,'assets':entries+exports},indent=2,ensure_ascii=False)+'\n')
    print(f'Generated {len(entries)} SVG masters and {len(exports)} planned raster derivatives; three original art directions.')
if __name__=='__main__':main()
