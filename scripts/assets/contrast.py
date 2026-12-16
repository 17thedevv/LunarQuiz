"""Measured role pairs; this is not a full WCAG audit of an unbuilt product."""
from pathlib import Path
import json
def luminance(color):
    values=[int(color[i:i+2],16)/255 for i in [1,3,5]]
    r,g,b=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in values]
    return .2126*r+.7152*g+.0722*b
def ratio(a,b):
    high,low=sorted([luminance(a),luminance(b)],reverse=True);return (high+.05)/(low+.05)
pairs=[('dark body','#F8FAFC','#121322',4.5),('dark muted','#BBB5CE','#1B1B2D',4.5),('dark primary label','#252238','#C4B5FD',4.5),('light body','#252238','#F8F7FC',4.5),('light muted','#625A76','#FFFFFF',4.5),('light primary label','#FFFFFF','#6D28D9',4.5),('correct glyph','#252238','#86EFAC',3),('incorrect glyph','#252238','#FB8A96',3),('dark focus','#22D3EE','#121322',3),('light focus','#1D4ED8','#FFFFFF',3)]
result=[{'role':role,'foreground':a,'background':b,'ratio':round(ratio(a,b),3),'minimum':minimum,'passed':ratio(a,b)>=minimum} for role,a,b,minimum in pairs]
report={'date':'2026-12-16','status':'VERIFIED' if all(r['passed'] for r in result) else 'FAILED','method':'WCAG relative luminance sRGB formula; no threshold rounding before comparison','pairs':result,'limitations':['Not a full accessibility audit','Bright cyan/gold are decorative accents, not body text on white','Logo and art contrast depends on placement; dark icon plates preserve internal detail']}
Path('docs/evidence/phase-0.5/contrast.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2));raise SystemExit(0 if report['status']=='VERIFIED' else 1)
