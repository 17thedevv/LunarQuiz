"""Rebuild original direction treatments; generated PNG concepts stay immutable."""
from pathlib import Path
import json
from art import *
p=Path('design/explorations/phase-0.6');p.mkdir(parents=True,exist_ok=True)
p.joinpath('pop-logo.svg').write_text(svg(poly([(10,12),(100,12),(122,67),(84,116),(20,102)],'#E2FC6D')+poly([(45,38),(85,64),(45,90)],'#17162B')+txt('LUNARQUIZ',143,87,49,'#FFF7E8',tracking=-2),520,128,'Lunar Pop original bolt/play treatment'),encoding='utf8')
p.joinpath('club-logo.svg').write_text(svg(circle(65,63,43,'none','#E7C99B',3)+path('M81 25C28 28 26 95 81 100C55 88 48 47 81 25Z','#B7DFCD')+txt('LunarQuiz',133,87,53,'#FFF7E8',tracking=1),520,128,'Celestial Club original crescent seal treatment'),encoding='utf8')
p.joinpath('palettes.json').write_text(json.dumps({'cozy':{'name':'Cozy Cosmic Arcade','palette':['#17162B','#B7A2FF','#B8F28B','#FF927C','#FFF7E8'],'type':'Be Vietnam Pro 600; sentence case, generous rounded headline','character':'assets/source/phase-0.6/nomi-reference.png'},'pop':{'name':'Lunar Pop','palette':['#15151A','#F7B3D2','#E2FC6D','#FF927C','#FFF7E8'],'type':'Be Vietnam Pro 600; tight uppercase display, angular mark','character':'design/explorations/phase-0.6/pop-star.png'},'club':{'name':'Celestial Club','palette':['#12262B','#E7C99B','#B7DFCD','#28474B','#FFF7E8'],'type':'Be Vietnam Pro 400/600; restrained display spacing and seal','character':'design/explorations/phase-0.6/finalist-moon-seed.png'}},indent=2)+'\n',encoding='utf8')
