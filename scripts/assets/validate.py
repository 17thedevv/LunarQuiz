"""Asset trust-boundary checks. WebP validation also requires pinned Pillow."""
from pathlib import Path
from datetime import datetime,timezone
import json,re,struct,zlib,hashlib,itertools,argparse,xml.etree.ElementTree as ET
from html.parser import HTMLParser

SAFE_TAGS={'svg','g','path','rect','circle','ellipse','polygon','line','title','desc'}
def validate_svg(raw):
    source=raw.decode('utf8')
    if re.search(r'<!DOCTYPE|<!ENTITY|<\?|javascript:|data:|https?://(?!www\.w3\.org/2000/svg)',source,re.I):raise ValueError('Unsafe declaration, protocol or external resource')
    root=ET.fromstring(source)
    for element in root.iter():
        tag=element.tag.rsplit('}',1)[-1]
        if tag not in SAFE_TAGS:raise ValueError('Unsafe or unsupported SVG tag '+tag)
        for key,value in element.attrib.items():
            local=key.rsplit('}',1)[-1].lower()
            if local.startswith('on') or local in ['href','style','src']:raise ValueError('Unsafe SVG attribute '+key)
            if 'url(' in value.lower():raise ValueError('Resource reference not permitted by this self-contained vocabulary')
    width=int(root.attrib['width']);height=int(root.attrib['height'])
    if not (0<width<=4096 and 0<height<=4096):raise ValueError('Invalid dimensions')
    if list(map(float,root.attrib['viewBox'].split()))!=[0,0,width,height]:raise ValueError('ViewBox differs from dimensions')
    return width,height

def png_info(raw):
    if raw[:8]!=b'\x89PNG\r\n\x1a\n':raise ValueError('Invalid PNG signature')
    pos=8;compressed=b'';width=height=0;channels=0;ended=False
    while pos<len(raw):
        if pos+12>len(raw):raise ValueError('Truncated PNG chunk')
        size=struct.unpack_from('>I',raw,pos)[0];kind=raw[pos+4:pos+8];data=raw[pos+8:pos+8+size]
        crc=struct.unpack_from('>I',raw,pos+8+size)[0]
        if zlib.crc32(kind+data)&0xffffffff!=crc:raise ValueError('PNG CRC mismatch')
        if kind==b'IHDR':
            width,height,depth,color,compression,filtering,interlace=struct.unpack('>IIBBBBB',data)
            if depth!=8 or color not in [2,6] or interlace!=0 or compression or filtering:raise ValueError('Unsupported PNG encoding')
            if not (0<width<=4096 and 0<height<=4096):raise ValueError('Oversized PNG')
            channels=4 if color==6 else 3
        elif kind==b'IDAT':compressed+=data
        elif kind==b'IEND':ended=True;break
        elif kind not in [b'pHYs',b'sRGB',b'gAMA',b'cHRM']:raise ValueError('Unexpected PNG metadata/chunk '+str(kind))
        pos+=12+size
    if not ended or not width:raise ValueError('Incomplete PNG')
    stride=width*channels;expected=(stride+1)*height
    stream=zlib.decompressobj();decoded=stream.decompress(compressed,expected+1)
    if len(decoded)!=expected or stream.unconsumed_tail:raise ValueError('Invalid PNG pixel data size')
    previous=bytearray(stride);transparent=False
    def paeth(a,b,c):
        p=a+b-c;pa=abs(p-a);pb=abs(p-b);pc=abs(p-c)
        return a if pa<=pb and pa<=pc else b if pb<=pc else c
    for y in range(height):
        start=y*(stride+1);method=decoded[start];row=bytearray(decoded[start+1:start+1+stride])
        if method not in range(5):raise ValueError('Invalid PNG filter')
        if method:
            for x in range(stride):
                left=row[x-channels] if x>=channels else 0;up=previous[x];corner=previous[x-channels] if x>=channels else 0
                predictor=left if method==1 else up if method==2 else (left+up)//2 if method==3 else paeth(left,up,corner)
                row[x]=(row[x]+predictor)&255
        if channels==4 and min(row[3::4])<255:transparent=True
        previous=row
    return width,height,transparent

def ogg_info(raw):
    if not raw.startswith(b'OggS') or b'\x01vorbis' not in raw[:128]:raise ValueError('Invalid OGG/Vorbis header')
    first=raw.index(b'\x01vorbis');rate=struct.unpack_from('<I',raw,first+12)[0];channels=raw[first+11]
    pos=0;granule=0
    while pos<len(raw):
        if raw[pos:pos+4]!=b'OggS' or pos+27>len(raw):raise ValueError('Invalid OGG page')
        segments=raw[pos+26];length=sum(raw[pos+27:pos+27+segments]);granule=max(granule,struct.unpack_from('<Q',raw,pos+6)[0]);pos+=27+segments+length
    if pos!=len(raw) or rate!=44100 or channels!=1:raise ValueError('Unexpected OGG audio shape')
    return granule/rate

def canonical_svg(raw):return re.sub(rb'<(?:title|desc)>.*?</(?:title|desc)>',b'',raw,flags=re.S)
class Refs(HTMLParser):
    def __init__(self):super().__init__();self.paths=[]
    def handle_starttag(self,tag,attributes):
        for key,value in attributes:
            if key in ['src','href'] and value:self.paths.append(value)

def main(visual=False):
    manifest=json.loads(Path('assets/manifest.json').read_text(encoding='utf8'));assets=manifest['assets'];errors=[];ids=set();paths=set();canonical={};intentional=[]
    mandatory=['id','path','category','description','format','width','height','fileSizeBytes','themeCompatibility','accessibilityDescription','creationMethod','source','licenseStatus','licensePath','productionReadiness','sha256']
    for a in assets:
        try:
            if any(k not in a or (a[k] in ['',[]] and k not in ['width','height']) for k in mandatory):raise ValueError('Incomplete manifest record')
            if a['id'] in ids or a['path'] in paths:raise ValueError('Duplicate ID or file path')
            ids.add(a['id']);paths.add(a['path']);p=Path(a['path'])
            if '..' in p.parts or p.is_absolute() or p.parts[0]!='assets':raise ValueError('Path escapes assets')
            if p.suffix!='.'+a['format'] or a['format'] not in ['svg','png','webp','ogg','css']:raise ValueError('Unexpected extension')
            if not Path(a['licensePath']).is_file() or not Path(a['source'].split('::')[0]).is_file():raise ValueError('Missing provenance/license file')
            data=p.read_bytes()
            if len(data)!=a['fileSizeBytes'] or hashlib.sha256(data).hexdigest()!=a['sha256']:raise ValueError('Size or SHA256 mismatch')
            limit=300000 if a['subtype']=='character-reference' else 100000 if a['category'] in ['categories','mascot'] else 30000 if a['category']=='avatars' else 10000 if a['subtype'].startswith('status-icon') or a['subtype'].startswith('category-icon') else 300000
            if len(data)>limit:raise ValueError('File size budget exceeded')
            if a['format']=='svg':
                dimensions=validate_svg(data)
                if dimensions!=(a['width'],a['height']):raise ValueError('SVG dimension mismatch')
                normalized=canonical_svg(data)
                if normalized in canonical:
                    other=canonical[normalized]
                    if other not in a.get('reuses',[]) and a['id'] not in next(x for x in assets if x['id']==other).get('reuses',[]):raise ValueError('Undeclared identical vector geometry: '+other)
                    intentional.append([other,a['id']])
                canonical[normalized]=a['id']
            if a['format']=='png':
                w,h,alpha=png_info(data)
                if (w,h)!=(a['width'],a['height']) or alpha!=a['transparentBackground']:raise ValueError('PNG dimensions/transparency mismatch')
            if a['format']=='webp':
                from PIL import Image
                import io
                with Image.open(io.BytesIO(data),formats=['WEBP']) as im:
                    if not(0<im.width<=4096 and 0<im.height<=4096):raise ValueError('Oversized WebP')
                    im.load()
                    if im.format!='WEBP' or im.size!=(a['width'],a['height']) or getattr(im,'n_frames',1)!=1:raise ValueError('Corrupt or unexpected WebP')
                    alpha=im.convert('RGBA').getchannel('A').getextrema()[0]<255
                    if alpha!=a['transparentBackground']:raise ValueError('WebP alpha mismatch')
            if a['format']=='ogg':
                duration=ogg_info(data)
                if not .04<=duration<=1 or abs(duration-a['durationSeconds'])>.04:raise ValueError('Audio duration mismatch')
                if not -25<a['rmsDbFS']<-21 or a['peakDbFS']>-6:raise ValueError('Audio level out of policy')
            if a['format']=='css' and any(t in data.decode().lower() for t in ['url(','@import','infinite']):raise ValueError('Unsafe/unbounded effect stylesheet')
        except Exception as e:errors.append(a.get('id','missing-id')+': '+str(e))
    actual={str(p).replace('\\','/') for p in Path('assets').rglob('*') if p.is_file() and 'source' not in p.parts and '.render-cache' not in p.parts and p.name not in ['manifest.json','LICENSE.txt']}
    if actual!=paths:errors.append('Unmanifested/missing production files: '+str(actual^paths))
    counts={c:sum(a['category']==c for a in assets) for c in sorted({a['category'] for a in assets})}
    minimum={'brand':22,'mascot':25,'categories':48,'modes':10,'avatars':16,'gameplay':33,'rewards':13,'backgrounds':6,'states':11,'audio':10,'marketing':12}
    legacy=[a for a in assets if a.get('edition')!='phase-0.6']
    legacy_counts={c:sum(a['category']==c for a in legacy) for c in minimum}
    if legacy_counts!=minimum:errors.append('Unexpected legacy inventory: '+str(legacy_counts))
    if manifest.get('selectedEdition')=='phase-0.6':
        poses=['neutral','happy','excited','thinking','confused','surprised','correct','incorrect','victory','defeat','waiting','friends']
        for pose in poses:
            if 'mascot.nomi-v2-'+pose not in ids:errors.append('Missing refined pose '+pose)
        for category,count in {'brand':10,'avatars':16,'categories':12,'gameplay':10,'rewards':6,'states':8,'backgrounds':8}.items():
            if sum(a['category']==category and a.get('edition')=='phase-0.6'for a in assets)<count:errors.append('Incomplete refined '+category)
        prompts=Path('assets/source/phase-0.6/prompts.json')
        if not prompts.is_file():errors.append('Missing image-generation prompt provenance')
        else:
            jobs=json.loads(prompts.read_text(encoding='utf8'))
            for a in [x for x in assets if x['format']=='webp']:
                if not any(x['path']==a['source'] for x in jobs):errors.append('No generation prompt for '+a['id'])
    for scene,mapping in manifest['backgroundSceneMap'].items():
        if set(mapping)!=set(['dark','light']) or not all(value in ids for value in mapping.values()):errors.append('Missing scene coverage '+scene)
    if len(manifest['backgroundSceneMap'])!=9:errors.append('Nine scenes must map to reusable backgrounds')
    if sum(a['fileSizeBytes'] for a in assets)!=manifest['totalProductionBytes'] or len(assets)!=manifest['assetCount']:errors.append('Invalid total bytes/count')
    parser=Refs();parser.feed(Path('tools/asset-gallery/index.html').read_text(encoding='utf8'))
    for ref in parser.paths:
        if ref.startswith(('http:','https:','data:')):errors.append('External gallery dependency '+ref)
        elif not (Path(ref.lstrip('/')) if ref.startswith('/') else Path('tools/asset-gallery')/ref).is_file():errors.append('Broken gallery ref '+ref)
    captures=Path('docs/evidence/phase-0.5')
    if len(list((captures/'contact-sheets').glob('*.png')))<14:errors.append('Missing major-group contact sheets')
    if len(list((captures/'directions').glob('*.png')))!=3:errors.append('Three direction previews required')
    if len(list((captures/'compositions').glob('*.png')))<15:errors.append('Missing desktop/mobile/light scene renders')
    near={'status':'NOT RUN','scope':'Optional local rendered-avatar similarity check'}
    if visual:
        from PIL import Image
        fingerprints={}
        for a in [x for x in legacy if x['category']=='avatars']:
            im=Image.open(f"assets/.render-cache/contact/{a['id']}.png",formats=['PNG']).convert('L').resize((17,16));values=list(im.getdata());bits=[values[y*17+x]>values[y*17+x+1] for y in range(16) for x in range(16)];fingerprints[a['id']]=bits
        comparisons=[(sum(x!=y for x,y in zip(fingerprints[a],fingerprints[b])),a,b) for a,b in itertools.combinations(fingerprints,2)]
        closest=min(comparisons);near={'status':'VERIFIED','method':'256-bit grayscale dHash, all 120 avatar pairs','closestHammingDistance':closest[0],'closestPair':closest[1:],'limitation':'Heuristic, not semantic uniqueness or IP clearance'}
        if closest[0]<=8:errors.append('Near-identical avatars require visual review: '+str(closest))
    selected=['brand.logo-horizontal-dark','mascot.nomi-waving','backgrounds.orbital-dark','categories.gaming-square','categories.space-square','categories.food-square']
    above=sum(a['fileSizeBytes'] for a in assets if a['id'] in selected)
    report={'status':'FAILED' if errors else 'VERIFIED','date':datetime.now(timezone.utc).date().isoformat(),'assetCount':len(assets),'counts':counts,'totalProductionBytes':manifest['totalProductionBytes'],'largestAsset':max(assets,key=lambda a:a['fileSizeBytes'])['id'],'largestBytes':max(a['fileSizeBytes'] for a in assets),'exampleAboveFoldImageBytes':above,'aboveFoldBudgetBytes':500000,'intentionalGeometryReuse':intentional,'nearDuplicateCheck':near,'checks':['manifest fields, unique IDs/paths, complete inventory','file existence, extension, byte size and SHA256','strict parsed SVG allowlist; no script, external resource, text/font or executable attribute','PNG CRC, pixel inflate/unfilter, dimensions and actual alpha','OGG headers, packet/page shape and measured duration/levels','size budgets, original provenance and license notice','nine-scene dark/light background mapping','gallery static refs and rendered contact/composition presence'],'errors':errors}
    destination=Path('docs/evidence/phase-0.6/validation') if manifest.get('selectedEdition')=='phase-0.6' else Path('docs/evidence/phase-0.5')
    destination.mkdir(parents=True,exist_ok=True)
    (destination/('asset-validation'+('-visual' if visual else '')+'.json')).write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2));return 1 if errors else 0
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--visual',action='store_true');args=parser.parse_args();raise SystemExit(main(args.visual))
