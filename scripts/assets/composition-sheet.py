from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
font=ImageFont.truetype('assets/source/fonts/BeVietnamPro-Regular.ttf',13)
out=Image.new('RGB',(1720,1640),'#F8FAFC');d=ImageDraw.Draw(out)
d.text((28,22),'LunarQuiz / Actual browser compositions / desktop, mobile and light theme',font=ImageFont.truetype('assets/source/fonts/BeVietnamPro-SemiBold.ttf',22),fill='#252238')
for row,variant in enumerate(['desktop','mobile','light']):
    for col,scene in enumerate(['home','lobby','question','leaderboard','results']):
        p=Path(f'docs/evidence/phase-0.5/compositions/{scene}-{variant}.png');im=Image.open(p).convert('RGB');im.thumbnail((320,440),Image.Resampling.LANCZOS)
        x=28+col*340;y=80+row*510;out.paste(im,(x+(320-im.width)//2,y));d.text((x,y+450),f'{scene} / {variant}',font=font,fill='#252238');d.text((x,y+474),p.name,font=font,fill='#625A76')
out.save('docs/evidence/phase-0.5/contact-sheets/compositions.png',optimize=True)
