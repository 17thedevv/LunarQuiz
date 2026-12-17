from PIL import Image,ImageDraw,ImageFont,ImageChops
from pathlib import Path
import json,math,shutil

M=[a for a in json.loads(Path('assets/manifest.json').read_text(encoding='utf8'))['assets'] if a.get('edition')!='phase-0.6']
OUT=Path('docs/evidence/phase-0.5/contact-sheets');OUT.mkdir(parents=True,exist_ok=True)
F='assets/source/fonts/BeVietnamPro-Regular.ttf';B='assets/source/fonts/BeVietnamPro-SemiBold.ttf'
def font(size,bold=False):return ImageFont.truetype(B if bold else F,size)
def checker(size,dark=False):
    im=Image.new('RGBA',size,'#242039' if dark else '#F5F2FC');d=ImageDraw.Draw(im)
    for y in range(0,size[1],16):
        for x in range(0,size[0],16):
            if (x//16+y//16)%2==0:d.rectangle((x,y,x+15,y+15),fill='#2C2745' if dark else '#E9E4F3')
    return im
def sheet(name,items,cols=4,cw=290,ch=300,small=False):
    rows=math.ceil(len(items)/cols);im=Image.new('RGBA',(cols*cw+64,rows*ch+146),'#F8FAFC');d=ImageDraw.Draw(im)
    d.text((32,25),'LunarQuiz / '+name.replace('-',' ').title(),font=font(27,True),fill='#252238')
    d.text((32,69),'Original assets · visual review · 2026-12-15',font=font(14),fill='#615B73')
    for i,a in enumerate(items):
        x=32+i%cols*cw;y=116+i//cols*ch;dark=a['themeCompatibility']==['dark']
        card=checker((cw-16,ch-75),dark);pic=Image.open(f"assets/.render-cache/contact/{a['id']}.png").convert('RGBA')
        pic.thumbnail((cw-48,ch-102),Image.Resampling.LANCZOS)
        card.alpha_composite(pic,((card.width-pic.width)//2,(card.height-pic.height)//2))
        if small:
            tiny=Image.open(f"assets/.render-cache/contact/{a['id']}.png").convert('RGBA');tiny.thumbnail((32,32),Image.Resampling.LANCZOS)
            # A true 32px sample, plus a circle crop beside it.
            card.alpha_composite(tiny,(8,card.height-40));mask=Image.new('L',(32,32));ImageDraw.Draw(mask).ellipse((0,0,31,31),fill=255)
            tiny=tiny.resize((32,32));tiny.putalpha(ImageChops.multiply(tiny.getchannel('A'),mask));card.alpha_composite(tiny,(50,card.height-40))
        im.alpha_composite(card,(x,y))
        label=a['id'].split('.',1)[1]
        d.text((x,y+ch-66),label,font=font(13,True),fill='#252238')
        d.text((x,y+ch-43),f"{a['width']} × {a['height']}  ·  {a['fileSizeBytes']/1024:.1f} KiB  ·  {a['phaseAvailability']}",font=font(11),fill='#615B73')
    im.convert('RGB').save(OUT/(name+'.png'),optimize=True)
    print(name,len(items),im.size)

masters=[a for a in M if a['format']=='svg']
for category in ['brand','mascot','modes','avatars','rewards','states','marketing']:
    sheet(category,[a for a in masters if a['category']==category and a['subtype']!='character-reference'],cols=4 if category not in ['modes','rewards'] else 5,small=category=='avatars')
sheet('category-squares',[a for a in masters if a['subtype']=='category-square'])
sheet('category-wide',[a for a in masters if a['subtype']=='category-wide'],cols=3,cw=380,ch=280)
sheet('category-icons',[a for a in masters if a['subtype'] in ['category-icon','category-icon-dark']],cols=4,cw=290,ch=230,small=True)
sheet('gameplay',[a for a in masters if a['category']=='gameplay'],cols=4,cw=290,ch=230,small=True)
sheet('backgrounds',[a for a in masters if a['category']=='backgrounds'],cols=3,cw=384,ch=252)
shutil.copyfile('assets/.render-cache/contact/mascot.nomi-reference-sheet.png',OUT/'mascot-reference.png')

# Native pixel sizes, without upscaling: symbol/favicon readability on both surfaces.
im=Image.new('RGB',(1180,500),'#F8FAFC');d=ImageDraw.Draw(im)
d.text((32,20),'Logo / native-size readability',font=font(27,True),fill='#252238')
for row,dark in enumerate([False,True]):
    y=90+row*200;d.rectangle((24,y,1156,y+180),fill='#121322' if dark else '#EEE8FC')
    for col,size in enumerate([16,24,32,48,64,128]):
        x=60+col*180;pic=Image.open(f'assets/brand/favicon-{size}.png').convert('RGBA');im.paste(pic,(x,y+25),pic)
        d.text((x,y+154),f'{size} px',font=font(14),fill='#F8FAFC' if dark else '#252238')
im.save(OUT/'logo-native-sizes.png',optimize=True)
im=Image.new('RGB',(1200,1410),'#F8FAFC');d=ImageDraw.Draw(im)
d.text((32,20),'Horizontal lockup / native rendered height',font=font(25,True),fill='#252238')
for row,size in enumerate([16,24,32,48,64,128]):
    y=85+row*215
    for col,dark in enumerate([False,True]):
        x=25+col*590;d.rectangle((x,y,x+565,y+195),fill='#121322' if dark else '#EEE8FC')
        pic=Image.open(f'assets/.render-cache/contact/wordmark-{size}-{str(dark).lower()}.png').convert('RGBA');im.paste(pic,(x+25,y+16),pic)
        d.text((x+25,y+166),f'{size} px high / use symbol below 32 px lockup height',font=font(12),fill='#F8FAFC' if dark else '#252238')
im.save(OUT/'wordmark-native-sizes.png',optimize=True)
