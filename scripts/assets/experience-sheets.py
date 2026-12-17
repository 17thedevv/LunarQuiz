"""Compact evidence sheets assembled from actual renders, never substitute for inspection."""
from PIL import Image,ImageDraw,ImageFont,ImageOps
from pathlib import Path
import json,math
ROOT=Path('docs/evidence/phase-0.6');OUT=ROOT/'contact-sheets';OUT.mkdir(parents=True,exist_ok=True)
M=[a for a in json.loads(Path('assets/manifest.json').read_text(encoding='utf8'))['assets']if a.get('edition')=='phase-0.6']
def font(n,bold=False):return ImageFont.truetype('assets/source/fonts/BeVietnamPro-'+('SemiBold'if bold else'Regular')+'.ttf',n)
def base(w,h,title,subtitle='Actual output · Phase 0.6 · Owner review'):
 im=Image.new('RGB',(w,h),'#FFF9EF');d=ImageDraw.Draw(im);d.text((24,18),title,font=font(25,True),fill='#24213D');d.text((25,57),subtitle,font=font(12),fill='#645772');return im,d
def paste(im,p,box):
 src=Image.open(p).convert('RGBA');pic=ImageOps.contain(src,(box[2],box[3]),Image.Resampling.LANCZOS);im.paste(pic,(box[0]+(box[2]-pic.width)//2,box[1]+(box[3]-pic.height)//2),pic)
def renderpath(a):return Path('assets/.render-cache/contact')/(a['id']+'.png')if a['format']=='svg'else Path(a['path'])
def library(name,items,cols=4,cw=270,ch=265):
 im,d=base(cols*cw+40,math.ceil(len(items)/cols)*ch+100,'LunarQuiz / '+name)
 for i,a in enumerate(items):
  x=20+i%cols*cw;y=95+i//cols*ch;d.rounded_rectangle((x,y,x+cw-14,y+ch-16),18,fill='#EAE1F7',outline='#C9B9DB')
  if a['id']in['brand.v2-logo-dark','brand.v2-mono-white']:d.rounded_rectangle((x+8,y+8,x+cw-22,y+ch-63),12,fill='#17162B')
  paste(im,renderpath(a),(x+10,y+8,cw-34,ch-67));label=a['id'].split('.',1)[1].replace('nomi-v2-','').replace('v2-','')
  d.text((x+12,y+ch-53),label,font=font(13,True),fill='#24213D');d.text((x+12,y+ch-32),f"{a['width']} x {a['height']} · {a['format']} · {a['fileSizeBytes']:,} B",font=font(10),fill='#645772')
 im.save(OUT/(name+'.png'),optimize=True)
for name,group in [('mascot-expressions','mascot'),('avatars','avatars'),('categories','categories'),('feedback','gameplay'),('rewards','rewards'),('states','states'),('backgrounds','backgrounds'),('brand','brand')]:
 items=[a for a in M if a['category']==group and a['subtype']!='character-reference'and (group!='brand'or a['format']=='svg')];cols=5 if group=='gameplay'else 3 if group in['categories','rewards']else 4;library(name,items,cols,220 if group=='gameplay'else 370 if group=='categories'else 270,310 if group=='categories'else 265)
im,d=base(1200,900,'Six original mascot concepts','One generated exploration sheet; six different silhouettes, not six production characters');paste(im,'design/explorations/phase-0.6/mascot-concepts.png',(15,90,1170,790));im.save(OUT/'mascot-concepts.png',optimize=True)
im,d=base(1100,680,'Two refined finalists','Moon-seed / Crescent companion · provisional crescent selection after actual viewing');paste(im,'design/explorations/phase-0.6/finalist-moon-seed.png',(25,100,500,500));paste(im,'assets/source/phase-0.6/nomi-reference.png',(575,100,500,500));d.text((120,625),'Moon-seed · retained alternative',font=font(17,True),fill='#645772');d.text((670,625),'Crescent Nomi · selected',font=font(17,True),fill='#24213D');im.save(OUT/'mascot-finalists.png',optimize=True)
im,d=base(1260,1210,'Three art directions / actual browser comparison','Shared functional content; different identity, character, palette, type treatment and composition')
palettes=json.loads(Path('design/explorations/phase-0.6/palettes.json').read_text())
for i,key in enumerate(['cozy','pop','club']):
 x=20+i*414;d.text((x,91),palettes[key]['name'],font=font(18,True),fill='#24213D');
 for j,col in enumerate(palettes[key]['palette']):d.rounded_rectangle((x+j*75,127,x+j*75+65,151),5,fill=col,outline='#A695B8')
 paste(im,ROOT/f'concepts/{key}-home.png',(x,168,390,670));paste(im,ROOT/f'concepts/{key}-host-question.png',(x,855,390,310))
im.save(OUT/'art-directions.png',optimize=True)
scenes=['home','discover','host-lobby','player-lobby','host-question','player-question','reveal','leaderboard','results','creator'];im,d=base(1240,2700,'Ten core screen compositions','First viewport overview; full-page originals are in ../screenshots for detailed inspection')
for i,scene in enumerate(scenes):
 x=20+i%2*610;y=100+i//2*515;d.text((x,y),scene,font=font(19,True),fill='#24213D');src=Image.open(ROOT/f'screenshots/{scene}-1280-dark.png').convert('RGBA');src=src.crop((0,0,src.width,min(1000,src.height)));pic=ImageOps.contain(src,(580,460));im.paste(pic,(x,y+33),pic)
im.save(OUT/'screens.png',optimize=True)
im,d=base(1240,1900,'Before / after — matched-width browser views','Same 1280px viewport; Phase 0.5 static compositions vs Phase 0.6 interactive prototypes')
for i,scene in enumerate(['home','host-lobby','player-question','results']):
 y=100+i*440;d.text((25,y),scene+' · before',font=font(17,True),fill='#645772');d.text((635,y),scene+' · after',font=font(17,True),fill='#24213D');paste(im,ROOT/f'before-after/{scene}-1280-before.png',(25,y+30,580,390));paste(im,ROOT/f'before-after/{scene}-1280-after.png',(635,y+30,580,390))
im.save(OUT/'before-after.png',optimize=True)
print('Created',len(list(OUT.glob('*.png'))),'compact review sheets from physical files.')
