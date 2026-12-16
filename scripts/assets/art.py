"""Original LunarQuiz vector vocabulary. All paths are authored for this project."""
from __future__ import annotations
import html, math
from functools import lru_cache
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

P = dict(ink='#252238', space='#121322', purple='#8B5CF6', lilac='#C4B5FD',
         cyan='#22D3EE', teal='#0E7490', gold='#FBBF24', cream='#FFF3D6',
         white='#F8FAFC', coral='#FB8A96', green='#86EFAC', paper='#F5F2FC', muted='#A9A5C1')
def n(v): return f'{v:.3f}'.rstrip('0').rstrip('.') if isinstance(v,float) else str(v)
def attrs(**kw): return ' '.join(f'{k.replace("_","-")}="{html.escape(n(v),quote=True)}"' for k,v in kw.items() if v is not None)
def el(tag, **kw): return f'<{tag} {attrs(**kw)}/>'
def path(d, fill='none', stroke=None, sw=6, **kw): return el('path',d=d,fill=fill,stroke=stroke,stroke_width=sw if stroke else None,stroke_linecap='round' if stroke else None,stroke_linejoin='round' if stroke else None,**kw)
def circle(x,y,r,fill,stroke=None,sw=6): return el('circle',cx=x,cy=y,r=r,fill=fill,stroke=stroke,stroke_width=sw if stroke else None)
def ellipse(x,y,rx,ry,fill,stroke=None,sw=6): return el('ellipse',cx=x,cy=y,rx=rx,ry=ry,fill=fill,stroke=stroke,stroke_width=sw if stroke else None)
def rect(x,y,w,h,fill,rx=12,stroke=None,sw=6): return el('rect',x=x,y=y,width=w,height=h,rx=rx,fill=fill,stroke=stroke,stroke_width=sw if stroke else None)
def line(x1,y1,x2,y2,color=None,sw=6): return el('line',x1=x1,y1=y1,x2=x2,y2=y2,stroke=color or P['ink'],stroke_width=sw,stroke_linecap='round')
def group(body,x=0,y=0,s=1,rotate=0): return f'<g transform="translate({n(x)} {n(y)}) scale({n(s)}) rotate({n(rotate)})">{body}</g>'
def poly(points,fill,stroke=None,sw=6): return el('polygon',points=' '.join(f'{n(x)},{n(y)}' for x,y in points),fill=fill,stroke=stroke,stroke_width=sw if stroke else None,stroke_linejoin='round')
def star(x,y,r=14,fill=None,points=4,inner=.42,rotate=-90):
    pts=[]
    for i in range(points*2):
        a=math.radians(rotate+i*180/points); radius=r if i%2==0 else r*inner
        pts.append((x+math.cos(a)*radius,y+math.sin(a)*radius))
    return poly(pts,fill or P['gold'])
def svg(body,w=256,h=256,title='',desc='',bg=None):
    header=f'<title>{html.escape(title)}</title><desc>{html.escape(desc or title)}</desc>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img">{header}{rect(0,0,w,h,bg,0) if bg else ""}{body}</svg>\n'

@lru_cache
def font(weight='SemiBold'):
    f=TTFont(Path('assets/source/fonts')/f'BeVietnamPro-{weight}.ttf')
    return f,f.getGlyphSet(),f.getBestCmap(),f['head'].unitsPerEm
def text(value,x,y,size,fill=None,weight='SemiBold',tracking=0):
    f,glyphs,cmap,upm=font(weight); scale=size/upm; cursor=x; shapes=[]
    for ch in value:
        name=cmap.get(ord(ch))
        if name is None: raise ValueError(f'Unsupported glyph: {ch!r}')
        pen=SVGPathPen(glyphs); tp=TransformPen(pen,(scale,0,0,-scale,cursor,y)); glyphs[name].draw(tp)
        d=pen.getCommands()
        if d: shapes.append(path(d,fill or P['ink']))
        cursor+=f['hmtx'].metrics[name][0]*scale+tracking
    return ''.join(shapes),cursor-x
def txt(*args,**kwargs): return text(*args,**kwargs)[0]

def symbol(color=None,accent=None):
    c=color or P['purple']; a=accent or P['cyan']
    return path('M91 28A42 42 0 1 0 93 90',stroke=c,sw=18)+path('M78 82L106 110',stroke=c,sw=18)+star(104,28,16,a)
def face(x=95,y=106,mood='idle',color=None):
    c=color or P['ink']; out=''
    if mood in ['happy','celebration','victory','encouragement']:
        out+=path(f'M{x-24} {y}q8-12 16 0M{x+6} {y}q8-12 16 0',stroke=c,sw=5)
    elif mood=='sleeping': out+=path(f'M{x-24} {y}q8 7 16 0M{x+6} {y}q8 7 16 0',stroke=c,sw=5)
    else:
        out+=ellipse(x-16,y,4.2,7,c)+ellipse(x+14,y,4.2,7,c)
        if mood=='confused': out+=line(x-24,y-15,x-10,y-19,c,4)+line(x+8,y-19,x+23,y-14,c,4)
        if mood=='sad': out+=line(x-24,y-13,x-10,y-19,c,4)+line(x+8,y-19,x+23,y-13,c,4)
    if mood in ['surprised','excited']: out+=ellipse(x,y+22,7,10,c)
    elif mood=='sad': out+=path(f'M{x-8} {y+25}q8-9 16 0',stroke=c,sw=4)
    elif mood=='confused': out+=path(f'M{x-7} {y+23}l7-3 7 3',stroke=c,sw=4)
    elif mood in ['thinking','sleeping']: out+=line(x-4,y+23,x+5,y+23,c,4)
    else: out+=path(f'M{x-9} {y+20}q9 12 18 0',stroke=c,sw=4)
    return out

MOON='M174 36C151 44 132 68 132 98C132 135 160 163 195 161C177 190 141 207 107 195C68 182 43 147 46 108C49 66 86 32 128 30C146 29 163 31 174 36Z'
def mascot(mood='idle',side=False):
    c=P; out=''
    out+=ellipse(82,196,19,9,c['ink'])+ellipse(131,201,20,9,c['ink'])
    left_raised=mood in ['celebration','excited']
    out+=path('M65 137Q30 108 37 84' if left_raised else 'M65 137Q43 139 34 157',stroke=c['ink'],sw=8)
    raised=mood in ['waving','excited','celebration','victory']
    if mood not in ['thinking','encouragement']:
        out+=path('M153 165Q187 183 211 154' if not raised else 'M157 161Q188 136 196 101',stroke=c['ink'],sw=8)
        out+=circle(211 if not raised else 196,154 if not raised else 101,11,c['cream'],c['ink'],4)
    out+=circle(37 if left_raised else 34,84 if left_raised else 157,10,c['cream'],c['ink'],4)
    out+=path(MOON,c['lilac'],c['ink'],5)
    out+=path('M52 133Q70 172 112 182Q152 190 180 175Q145 207 107 195Q67 179 52 144Z',c['purple'])
    out+=circle(103,52,7,'#DED4FF')+circle(67,115,4,'#A895DE')+circle(79,154,6,'#A895DE')
    if side:
        out+=ellipse(119,103,4,7,c['ink'])+path('M118 123q6 5 10-2',stroke=c['ink'],sw=4)
    else: out+=face(96,104,mood)+ellipse(66,119,6,3.5,c['coral'])+ellipse(126,119,6,3.5,c['coral'])
    out+=path('M74 151Q100 164 126 157L143 175L125 177L118 166Q91 172 73 159Z',c['gold'],c['ink'],3)
    out+=star(205,52,17,c['gold'])+line(189,54,176,59,c['gold'],3)
    if mood=='thinking': out+=path('M153 165Q137 147 117 139',stroke=c['ink'],sw=8)+circle(117,139,9,c['cream'],c['ink'],3)+circle(215,89,4,c['cyan'])+circle(230,75,6,c['cyan'])
    if mood=='confused': out+=circle(213,87,4,c['cyan'])+circle(233,96,4,c['purple'])
    if mood in ['celebration','victory','excited']:
        out+=star(31,47,10,c['cyan'])+star(225,135,10,c['purple'])+line(22,109,16,121,c['gold'],5)+line(232,190,240,198,c['cyan'],5)
    if mood=='victory': out+=star(198,86,20,c['gold'],5)+line(199,102,199,122,c['ink'],4)
    if mood=='encouragement': out+=path('M153 165Q186 164 194 141',stroke=c['ink'],sw=8)+path('M188 142v-17q0-8 8-7l4 17h12q8 0 6 9l-4 14h-24Z',c['cream'],c['ink'],4)
    if mood=='sleeping': out+=star(225,91,7,c['cyan'])+star(239,65,5,c['lilac'])
    if mood=='surprised': out+=line(207,14,207,23,c['gold'],4)+line(227,28,235,22,c['gold'],4)
    return out

def book():
    c=P;return path('M44 70Q88 58 128 82Q168 58 212 70V191Q169 179 128 202Q87 179 44 191Z',c['white'],c['ink'])+path('M128 82V202',stroke=c['ink'])+path('M61 92Q88 86 110 98M61 115Q88 109 110 121M146 101Q169 90 193 94M146 125Q170 114 193 118',stroke=c['lilac'],sw=7)+star(178,49,25,c['gold'])
def controller():
    c=P;return path('M78 85H178Q201 85 208 109L225 168Q230 194 207 196Q194 197 178 174H78Q62 197 49 196Q25 194 31 168L48 109Q55 85 78 85Z',c['lilac'],c['ink'])+line(61,130,98,130,c['ink'],9)+line(80,111,80,149,c['ink'],9)+circle(176,120,9,c['gold'],c['ink'],3)+circle(195,141,9,c['cyan'],c['ink'],3)+path('M127 86V65Q128 43 154 43',stroke=c['ink'])+line(115,160,139,160,c['purple'],5)
def anime():
    c=P;return poly([(128,28),(147,58),(184,44),(187,82),(225,91),(206,125),(229,160),(190,176),(183,214),(146,201),(128,230),(107,200),(71,214),(67,176),(28,162),(49,126),(29,94),(67,80),(71,44),(107,59)],c['lilac'],c['ink'],5)+path('M64 105Q93 73 114 108L93 126ZM142 108Q165 73 194 105L165 126Z',c['white'],c['ink'],5)+ellipse(94,105,7,13,c['purple'])+ellipse(165,105,7,13,c['purple'])+star(128,161,25,c['gold'],4)+line(68,149,53,157,c['ink'],4)+line(188,149,204,157,c['ink'],4)
def football():
    c=P;return circle(128,128,86,c['white'],c['ink'])+poly([(128,91),(164,116),(151,157),(105,157),(92,116)],c['ink'])+path('M128 91V45M164 116L206 103M151 157L176 193M105 157L78 193M92 116L49 103',stroke=c['ink'],sw=6)+path('M76 61L76 82L50 91M180 61L180 82L206 91M204 166L183 167L176 193M52 166L74 167L78 193',stroke=c['ink'],sw=7)
def chip():
    c=P;out=rect(66,66,124,124,c['lilac'],22,c['ink'])+rect(91,91,74,74,c['ink'],12)+star(128,128,24,c['cyan'])
    for p in [86,114,142,170]:out+=line(p,42,p,63,c['ink'],7)+line(p,193,p,215,c['ink'],7)+line(42,p,63,p,c['ink'],7)+line(193,p,215,p,c['ink'],7)
    return out
def flask():
    c=P;return path('M100 38H155V58H146V112L200 191Q215 218 184 219H69Q39 219 54 191L109 112V58H100Z',c['white'],c['ink'])+path('M86 158L64 193Q54 207 73 207H182Q200 207 190 193L166 158Q127 176 86 158Z',c['cyan'])+circle(118,178,8,c['white'])+circle(150,193,6,c['white'])+circle(187,82,15,c['gold'],c['ink'],4)+circle(70,101,8,c['lilac'],c['ink'],3)+line(70,48,70,68,c['purple'],4)+line(60,58,80,58,c['purple'],4)
def rocket():
    c=P;return path('M105 161L91 201L113 193L127 222L142 194L164 203L151 163',c['gold'],c['ink'],5)+path('M90 102Q62 118 61 166L94 151M166 102Q194 120 195 166L161 151',c['purple'],c['ink'],5)+path('M128 27Q78 64 88 144L103 168H153L169 144Q179 65 128 27Z',c['white'],c['ink'])+path('M104 49Q128 25 128 27Q151 47 157 66H98Z',c['lilac'])+circle(128,102,23,c['cyan'],c['ink'],5)+circle(122,97,7,c['white'])+line(112,147,145,147,c['ink'],5)
def animal():
    c=P;return path('M55 83L43 30L103 59Q127 48 154 59L214 30L201 86Q231 138 193 182L128 225L63 182Q28 142 55 83Z',c['coral'],c['ink'])+poly([(57,54),(69,95),(89,75)],c['cream'])+poly([(199,54),(185,95),(168,75)],c['cream'])+path('M50 130Q86 128 128 174Q170 128 207 130Q202 173 128 215Q54 173 50 130Z',c['cream'])+ellipse(90,122,5,9,c['ink'])+ellipse(166,122,5,9,c['ink'])+poly([(113,161),(143,161),(128,176)],c['ink'])+path('M128 174v13m0-1q-10 13-21 2m21-2q10 13 21 2',stroke=c['ink'],sw=4)
def globe():
    c=P;return circle(128,121,82,c['cyan'],c['ink'])+path('M63 66L103 72L112 94L89 115L93 142L61 135L47 118M171 54L153 79L168 96L191 96L205 116L187 134L169 121L150 143L153 177L135 198',c['lilac'],c['ink'],4)+path('M44 181Q101 232 175 199',stroke=c['purple'],sw=9)+line(128,207,128,229,c['ink'],7)+line(96,231,160,231,c['ink'],7)
def history():
    c=P;return path('M39 77L128 32L217 77Z',c['lilac'],c['ink'])+rect(42,80,172,22,c['white'],4,c['ink'],5)+rect(45,196,166,21,c['white'],4,c['ink'],5)+rect(34,220,189,13,c['gold'],4,c['ink'],4)+''.join(rect(x,107,25,85,c['cream'],6,c['ink'],5)+line(x+12,118,x+12,178,c['gold'],4) for x in [59,116,173])+star(128,66,12,c['gold'])
def food():
    c=P;return ellipse(128,131,91,20,c['cream'],c['ink'],5)+path('M38 132Q51 211 128 218Q206 211 218 132Z',c['lilac'],c['ink'])+path('M72 139Q94 182 128 191Q170 181 186 139',stroke=c['purple'],sw=5)+line(148,118,205,41,c['ink'],7)+line(164,127,229,62,c['ink'],7)+path('M79 103q-18-15 0-30q18-15 0-30M120 103q-18-15 0-30q18-15 0-30',stroke=c['coral'],sw=6)+star(57,57,11,c['gold'])
def entertainment():
    c=P;return rect(42,95,172,124,c['lilac'],12,c['ink'])+group(rect(0,0,177,40,c['ink'],7)+''.join(poly([(x+9,2),(x+31,2),(x+10,38),(x-12,38)],c['cream']) for x in [24,69,114,159]),35,71,1,-13)+poly([(110,123),(110,191),(164,157)],c['white'],c['ink'],4)+star(207,49,17,c['gold'])

CATEGORY_DRAW={'general-knowledge':book,'gaming':controller,'anime':anime,'football':football,'technology':chip,'science':flask,'space':rocket,'animals':animal,'geography':globe,'history':history,'food':food,'entertainment':entertainment}
def accent_decor(color=None):return star(33,45,10,color or P['gold'])+circle(223,207,6,P['cyan'])+path('M28 202q-8-32 3-51',stroke=P['lilac'],sw=4)
def illustration(body,wide=False,bg=None):
    if wide:return rect(0,0,800,450,bg or P['paper'],0)+ellipse(627,236,137,132,'#E7DEFD')+group(body,470,85,1.12)+star(439,80,19,P['gold'])+circle(749,364,13,P['cyan'])+path('M25 390Q210 340 359 410',stroke='#E3DBF6',sw=4)
    return rect(0,0,512,512,bg or P['paper'],0)+ellipse(256,266,190,182,'#E7DEFD')+group(body,46,42,1.64)+group(accent_decor(),34,38,1.75)

def user(x=0,y=0,color=None):return group(circle(32,23,18,color or P['lilac'],P['ink'],4)+path('M4 86V70Q4 45 32 45Q60 45 60 70V86Z',color or P['lilac'],P['ink'],4),x,y)
def mode(kind):
    c=P
    if kind=='solo-play':return group(mascot(),17,10,.84)+star(201,203,19,c['cyan'])
    if kind=='live-quiz':return line(128,104,63,179,c['ink'],5)+line(128,104,193,179,c['ink'],5)+line(63,179,193,179,c['ink'],5)+circle(128,85,53,c['purple'],c['ink'],5)+poly([(115,61),(115,108),(150,85)],c['white'])+user(31,154,c['cyan'])+user(163,154,c['gold'])
    if kind=='create-quiz':return rect(48,39,140,180,c['white'],18,c['ink'])+''.join(line(70,y,139,y,c['lilac'],7) for y in [79,110,141])+group(path('M0 0H26V125L13 146L0 125Z',c['gold'],c['ink'],5)+path('M0 110H26M4 132L13 146L22 132',stroke=c['ink'],sw=4),198,60,1,32)
    if kind=='daily-challenge':return rect(41,57,174,163,c['white'],20,c['ink'])+rect(42,59,171,43,c['purple'],15)+line(81,39,81,76,c['ink'],9)+line(175,39,175,76,c['ink'],9)+star(128,157,43,c['gold'],5)+line(75,111,181,111,c['ink'],4)
    if kind=='survival':return path('M128 28L210 67V126Q208 194 128 230Q49 193 46 126V67Z',c['lilac'],c['ink'])+path('M128 87C84 52 62 116 128 168C194 116 171 52 128 87Z',c['coral'],c['ink'],5)+star(191,45,20,c['gold'])
    if kind=='team-battle':return user(39,100,c['cyan'])+user(90,64,c['purple'])+user(154,100,c['gold'])+path('M37 218Q127 245 222 218',stroke=c['ink'],sw=6)+star(126,34,16,c['gold'])
    if kind=='challenge-friend':return group(controller(),1,6,.68,-8)+group(controller(),99,103,.60,8)+path('M166 47Q216 56 216 99M84 212Q35 211 35 175',stroke=c['cyan'],sw=8)+poly([(203,92),(220,108),(229,85)],c['cyan'])
    if kind=='higher-lower':return rect(48,145,43,76,c['lilac'],10,c['ink'],4)+rect(106,100,43,121,c['purple'],10,c['ink'],4)+rect(164,55,43,166,c['cyan'],10,c['ink'],4)+path('M49 100V37L27 59M49 37L70 59M221 143V210L200 188M221 210L241 188',stroke=c['ink'],sw=7)
    if kind=='guess-it':return circle(111,111,68,c['lilac'],c['ink'],8)+path('M162 164L212 214',stroke=c['ink'],sw=20)+star(109,107,36,c['gold'],4)+circle(92,89,8,c['white'])
    if kind=='ranking':return podium()
    raise ValueError(kind)

def avatar(kind):
    c=P;face_bits=face(128,131,'idle');out=''
    if kind=='moon':out=circle(128,127,75,c['lilac'],c['ink'],5)+circle(91,85,12,'#A895DE')+circle(168,166,16,'#A895DE')+face_bits
    elif kind=='sun':
        out=''.join(group(line(128,26,128,44,c['gold'],12),0,0,1,a) if False else line(128+math.cos(math.radians(a))*88,128+math.sin(math.radians(a))*88,128+math.cos(math.radians(a))*104,128+math.sin(math.radians(a))*104,c['gold'],11) for a in range(0,360,45))+circle(128,128,65,c['gold'],c['ink'],5)+face_bits
    elif kind=='planet':out=circle(128,128,65,c['purple'],c['ink'],5)+ellipse(128,128,104,24,'none',c['cyan'],13)+face(128,124,color=c['white'])
    elif kind=='comet':out=path('M53 158L184 40L166 91L221 78L190 129L227 132L147 197Z',c['cyan'],c['ink'],5)+circle(101,162,48,c['cream'],c['ink'],5)+face(103,157)
    elif kind=='astronaut':out=rect(66,161,124,60,c['lilac'],24,c['ink'],5)+circle(128,112,83,c['white'],c['ink'],5)+rect(65,82,126,77,c['ink'],32)+face(128,112,color=c['cyan'])+rect(99,191,58,17,c['gold'],6)
    elif kind=='robot':out=line(128,47,128,28,c['ink'],6)+circle(128,27,9,c['gold'])+rect(55,58,146,135,c['lilac'],28,c['ink'],6)+rect(74,84,108,72,c['ink'],16)+face(128,112,color=c['cyan'])+rect(94,201,68,18,c['cyan'],6)+rect(38,103,16,52,c['gold'],5)+rect(201,103,16,52,c['gold'],5)
    elif kind=='alien':out=path('M70 91L51 38Q93 33 101 70Q128 57 155 70Q163 33 205 38L186 91Q219 142 181 183L128 213L75 183Q37 142 70 91Z',c['cyan'],c['ink'],5)+ellipse(94,123,13,21,c['ink'])+ellipse(162,123,13,21,c['ink'])+path('M116 165q12 12 24 0',stroke=c['ink'],sw=5)
    elif kind=='space-cat':out=path('M55 99L55 38L108 72Q128 67 151 73L203 38V105Q225 163 178 194L128 216L77 193Q31 162 55 99Z',c['cream'],c['ink'],5)+poly([(68,59),(71,96),(95,80)],c['coral'])+poly([(190,59),(186,96),(164,80)],c['coral'])+face_bits+line(70,151,39,146,c['ink'],4)+line(70,161,42,168,c['ink'],4)+line(186,151,216,146,c['ink'],4)+line(186,161,214,168,c['ink'],4)
    elif kind=='satellite':out=rect(91,85,74,89,c['cream'],12,c['ink'],5)+rect(21,95,58,66,c['purple'],5,c['ink'],4)+rect(177,95,58,66,c['purple'],5,c['ink'],4)+line(35,96,35,158,c['lilac'],3)+line(62,96,62,158,c['lilac'],3)+line(191,96,191,158,c['lilac'],3)+line(218,96,218,158,c['lilac'],3)+path('M115 85L101 52M100 53Q127 35 151 53',stroke=c['ink'],sw=5)+face(128,119)
    elif kind=='star':out=star(128,131,105,c['gold'],5,.55)+face(128,130)
    elif kind=='meteor':out=poly([(55,96),(79,50),(133,33),(190,64),(218,120),(196,182),(136,217),(78,198),(35,145)],c['coral'],c['ink'],5)+circle(86,93,14,'#E96D81')+circle(175,164,18,'#E96D81')+face(130,126)
    elif kind=='nebula':out=path('M56 178Q19 161 41 125Q21 86 61 75Q73 28 116 56Q155 24 176 70Q227 65 218 109Q254 140 217 170Q220 216 174 207Q138 239 110 208Q64 225 56 178Z',c['purple'],c['ink'],5)+face(129,130,color=c['white'])+star(62,144,11,c['cyan'])
    elif kind=='rocket':out=group(rocket(),30,18,.78)+face(128,107)
    elif kind=='space-explorer':out=path('M43 174Q36 66 128 32Q221 66 213 174L187 215H68Z',c['teal'],c['ink'],5)+ellipse(128,128,66,70,c['cream'],c['ink'],5)+face_bits+star(185,192,16,c['gold'])
    elif kind=='lunar-creature':out=group(mascot(),20,3,.91)
    elif kind=='cosmic-guardian':out=poly([(128,28),(204,67),(219,133),(187,204),(128,229),(68,202),(37,133),(52,67)],c['lilac'],c['ink'],5)+path('M67 101L128 123L190 101L176 162L128 181L80 162Z',c['ink'])+path('M80 122L108 132M148 132L177 122',stroke=c['cyan'],sw=7)+star(128,65,19,c['gold'])
    else:raise ValueError(kind)
    return group(out,17,17,.87)

def podium():
    c=P;return rect(29,143,66,83,c['lilac'],7,c['ink'],5)+rect(95,93,66,133,c['gold'],7,c['ink'],5)+rect(161,166,66,60,c['cyan'],7,c['ink'],5)+star(128,49,30,c['gold'],5)+path('M121 126L131 117V154M50 168Q67 152 73 169Q75 179 53 190H76M183 185Q207 179 202 192Q213 210 184 208',stroke=c['ink'],sw=5)
def trophy():
    c=P;return path('M74 58H40V99Q40 142 91 146M182 58H216V99Q216 142 165 146',stroke=c['ink'],sw=9)+path('M74 37H182V111Q182 164 128 171Q74 164 74 111Z',c['gold'],c['ink'],6)+path('M91 52H106V116Q106 142 123 150',stroke=c['cream'],sw=10)+line(128,171,128,205,c['ink'],10)+rect(82,205,92,23,c['lilac'],6,c['ink'],5)+star(143,89,24,c['cream'],5)
def medal(rank):
    c=P;metal=[c['gold'],'#CBD5E1','#E5A078'][rank-1]
    out=path('M74 25L128 61L182 25V107L153 142H103L74 107Z',c['purple'],c['ink'],5)+path('M91 36V107M165 36V107',stroke=c['lilac'],sw=6)+circle(128,155,68,metal,c['ink'],5)+circle(128,155,49,'none',c['cream'],4)
    digit={1:'M115 142L130 130V180M116 180H144',2:'M108 140Q111 122 132 130Q157 139 111 177H149',3:'M110 131Q153 123 143 147Q161 177 110 180M126 151H139'}[rank]
    return out+path(digit,stroke=c['ink'],sw=8)
def badge(kind):
    c=P;out=path('M128 27L197 65L214 138L175 210L128 232L80 210L42 138L59 65Z',c['lilac'],c['ink'],5)+path('M128 45L182 77L194 135L160 195L128 211L97 195L62 135L75 77Z',c['white'])
    mark={'badge-template':star(128,128,45,'none',5),'perfect-score':path('M85 132L115 161L173 100',stroke=c['purple'],sw=15),'daily-streak':path('M131 73Q172 126 156 159Q137 194 107 170Q78 145 108 111Q107 148 124 146Q144 140 131 73Z',c['gold'],c['ink'],4),'quiz-master':star(128,128,52,c['gold'],5),'first-host':group(mode('live-quiz'),60,59,.53),'first-quiz-created':group(mode('create-quiz'),60,59,.53),'explorer':circle(128,130,45,c['cyan'],c['ink'],5)+poly([(142,96),(151,150),(108,164),(115,116)],c['purple'],c['ink'],3),'team-champion':group(mode('team-battle'),61,58,.53)}[kind]
    if kind=='badge-template':mark=circle(128,128,44,'none',c['muted'],4)+path('M128 98V158M98 128H158',stroke=c['muted'],sw=4)
    return out+mark

GAMEPLAY=['countdown-timer','correct-answer','incorrect-answer','answer-submitted','time-expired','combo','score-multiplier','winning-streak','personal-best','new-record','question-transition','player-ready','player-disconnected','room-locked','room-full','game-completed']
def gameplay(kind):
    c=P;st=c['ink'];out=''
    if kind=='countdown-timer':out=circle(48,52,31,c['lilac'],st,5)+line(48,52,48,31,st,5)+line(48,52,63,60,st,5)+line(39,10,57,10,st,5)+line(48,11,48,20,st,5)
    elif kind=='correct-answer':out=circle(48,48,34,c['green'],st,5)+path('M30 48L42 61L67 34',stroke=st,sw=6)
    elif kind=='incorrect-answer':out=circle(48,48,34,c['coral'],st,5)+path('M35 35L61 61M61 35L35 61',stroke=st,sw=6)
    elif kind=='answer-submitted':out=rect(18,21,59,62,c['lilac'],11,st,5)+path('M31 50L42 61L63 39',stroke=st,sw=5)+path('M34 19V12H61V19',stroke=st,sw=5)
    elif kind=='time-expired':out=path('M25 14H71M25 82H71M30 16Q30 38 48 48Q66 58 66 80M66 16Q66 38 48 48Q30 58 30 80',stroke=st,sw=5)+path('M35 71L48 58L61 71Z',c['gold'])+path('M36 25H60L48 38Z',c['lilac'])
    elif kind=='combo':out=star(48,48,35,c['purple'],4)+star(74,21,11,c['gold'])+star(22,76,9,c['cyan'])
    elif kind=='score-multiplier':out=rect(11,22,74,53,c['gold'],14,st,5)+path('M24 39L36 57M36 39L24 57M49 39Q60 29 69 40Q72 46 51 60H71',stroke=st,sw=5)
    elif kind=='winning-streak':out=star(48,34,25,c['gold'],5)+star(21,68,18,c['lilac'],5)+star(75,68,18,c['cyan'],5)
    elif kind=='personal-best':out=path('M22 83V16H72L58 33L72 49H24',c['lilac'],st,5)+star(43,33,11,c['gold'],5)
    elif kind=='new-record':out=star(48,48,43,c['gold'],8,.7)+poly([(48,24),(68,48),(48,72),(28,48)],c['purple'])
    elif kind=='question-transition':out=path('M15 32H77L63 18M77 32L63 46M81 65H19L33 51M19 65L33 79',stroke=c['purple'],sw=6)
    elif kind=='player-ready':out=circle(34,29,16,c['lilac'],st,4)+path('M11 77V65Q11 46 34 46Q52 46 55 59',c['lilac'],st,4)+path('M53 70L65 82L85 58',stroke=c['teal'],sw=7)
    elif kind=='player-disconnected':out=path('M21 13V33M40 13V33M15 34H46V48Q46 64 29 64V83M66 32H80V61H65M57 48H81',stroke=st,sw=5)+path('M49 21L41 44L56 48L46 75',stroke=c['coral'],sw=6)
    elif kind=='room-locked':out=rect(20,41,56,43,c['lilac'],10,st,5)+path('M31 40V28Q31 8 48 8Q65 8 65 28V40',stroke=st,sw=5)+circle(48,60,5,st)+line(48,64,48,72,st,5)
    elif kind=='room-full':out=group(user(0,0,c['lilac']),8,12,.66)+group(user(0,0,c['cyan']),44,12,.66)+line(20,85,78,85,st,6)
    elif kind=='game-completed':out=path('M21 85V15M22 16H77L65 34L77 53H22',c['lilac'],st,5)+path('M34 33L43 42L58 25',stroke=st,sw=5)
    else:raise ValueError(kind)
    return out

def state(kind):
    c=P;main=''
    if kind=='empty-quiz-library':main=group(book(),15,26,.83)+circle(196,55,27,c['white'],c['ink'],4)+path('M184 55H208M196 43V67',stroke=c['purple'],sw=5)
    elif kind=='no-search-results':main=circle(105,101,57,c['paper'],c['ink'],7)+path('M149 147L197 195',stroke=c['purple'],sw=17)+path('M86 100H125',stroke=c['muted'],sw=6)+star(198,62,12,c['gold'])
    elif kind=='no-available-rooms':main=rect(55,45,146,169,c['lilac'],20,c['ink'],5)+rect(85,78,85,136,c['white'],9,c['ink'],5)+circle(151,144,6,c['gold'])+path('M43 215H216',stroke=c['ink'],sw=5)
    elif kind=='waiting-for-players':main=user(31,90,c['lilac'])+user(164,90,c['cyan'])+path('M98 143H153',stroke=c['muted'],sw=5)+circle(111,143,3,c['purple'])+circle(136,143,3,c['purple'])+star(128,67,24,c['gold'])
    elif kind=='loading':main=path('M184 63A79 79 0 1 0 202 148',stroke=c['lilac'],sw=17)+circle(185,62,14,c['purple'])+star(128,128,33,c['gold'])
    elif kind=='lost-connection':main=group(gameplay('player-disconnected'),29,29,2)+star(202,64,14,c['gold'])
    elif kind=='server-unavailable':main=rect(57,50,143,53,c['lilac'],11,c['ink'],5)+rect(57,113,143,53,c['lilac'],11,c['ink'],5)+circle(80,76,7,c['cyan'])+circle(80,139,7,c['coral'])+line(104,78,175,78,c['ink'],5)+line(104,140,175,140,c['ink'],5)+path('M102 210L128 173L154 210Z',c['gold'],c['ink'],4)
    elif kind=='quiz-not-found':main=path('M68 34H151L193 77V220H68Z',c['white'],c['ink'],5)+path('M151 34V77H192',c['lilac'],c['ink'],5)+circle(128,140,37,c['paper'],c['muted'],4)+path('M110 140H146',stroke=c['muted'],sw=5)
    elif kind=='expired-room':main=group(gameplay('time-expired'),31,14,2)+star(204,197,17,c['lilac'])
    elif kind=='generic-error':main=path('M128 40L224 206H32Z',c['cream'],c['ink'],5)+line(128,102,128,148,c['purple'],12)+circle(128,175,7,c['purple'])+star(212,60,12,c['cyan'])
    elif kind=='successful-publication':main=path('M32 110L224 38L156 223L119 145Z',c['lilac'],c['ink'],5)+path('M119 145L224 38M119 145L102 196L144 175',stroke=c['ink'],sw=5)+circle(62,194,29,c['green'],c['ink'],4)+path('M47 193L58 204L78 183',stroke=c['ink'],sw=5)
    else:raise ValueError(kind)
    return main

def background(scene='homepage',theme='dark',w=1600,h=900):
    c=P;dark=theme=='dark';base=c['space'] if dark else '#F8F7FC';quiet='#202036' if dark else '#EEEBF7';quiet2='#29263F' if dark else '#E1DCF2';dots='#5A526F' if dark else '#C2B9D8';out=rect(0,0,w,h,base,0)
    out+=ellipse(w*.96,h*.02,w*.24,h*.43,quiet)+ellipse(w*.03,h*1.1,w*.34,h*.25,quiet)
    out+=path(f'M{w*.68} 0Q{w*.79} {h*.26} {w} {h*.24}',stroke=quiet2,sw=3)
    positions=[(.06,.14,3),(.20,.08,2),(.89,.45,3),(.95,.67,2),(.10,.75,3),(.80,.90,2)]
    if scene=='active-question':positions=positions[:3]
    for x,y,r in positions:out+=circle(w*x,h*y,r,dots)
    if scene in ['homepage','quiz-discovery','live-lobby']:out+=group(symbol(quiet2,quiet2),w*.83,h*.68,1.35)
    if scene in ['solo-gameplay','answer-reveal','leaderboard']:out+=path(f'M0 {h*.93}Q{w*.15} {h*.78} {w*.30} {h}M{w*.81} {h}Q{w*.97} {h*.76} {w} {h*.78}',stroke=quiet2,sw=7)
    if scene in ['final-results','victory-celebration']:
        for x,y,r in [(.08,.24,16),(.92,.21,12),(.13,.79,12),(.87,.81,16)]:out+=star(w*x,h*y,r,c['gold'] if dark else '#D5A530')
        out+=path(f'M0 {h*.5}Q{w*.11} {h*.45} {w*.08} {h*.25}M{w} {h*.72}Q{w*.87} {h*.6} {w*.96} {h*.4}',stroke=quiet2,sw=5)
    return out
