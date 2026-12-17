import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Resvg} from '@resvg/resvg-js';
const manifest=JSON.parse(await readFile('assets/manifest.json','utf8'));
for(const [name,sourceId,width,opaque]of [['favicon-16','brand.v2-symbol',16,false],['favicon-32','brand.v2-symbol',32,false],['favicon-64','brand.v2-symbol',64,false],['social-1200','brand.v2-social',1200,true]]){
 const parent=manifest.assets.find(a=>a.id===sourceId);let source=await readFile(parent.path,'utf8');
 if(sourceId==='brand.v2-symbol')source=source.replace(/(<svg[^>]*>)/,'$1<rect width="256" height="256" rx="48" fill="#17162B"/>');
 const raw=new Resvg(source,{font:{loadSystemFonts:false},fitTo:{mode:'width',value:width}}).render().asPng();const path=`assets/brand/v2-${name}.png`;await writeFile(path,raw);
 const a={...parent,id:'brand.v2-'+name,path,format:'png',width,height:Math.round(width*parent.height/parent.width),description:'Compatibility export '+name,accessibilityDescription:'LunarQuiz '+name,transparentBackground:!opaque,source:parent.path,creationMethod:'Deterministic resvg export from original vector master; dark favicon plate for browser compatibility',derivedFrom:sourceId,fileSizeBytes:raw.length,sha256:createHash('sha256').update(raw).digest('hex'),subtype:'compatibility-export'};
 manifest.assets=manifest.assets.filter(x=>x.id!==a.id);manifest.assets.push(a);
}
manifest.assetCount=manifest.assets.length;manifest.totalProductionBytes=manifest.assets.reduce((n,a)=>n+a.fileSizeBytes,0);
manifest.artDirection='Cozy Cosmic Arcade — Phase 0.6 provisional; Phase 0.5 legacy retained';manifest.mascot='Nomi v2 — crescent companion';manifest.assetLicense='Per-file licenseStatus governs; authored-vector notice and AI owner-review provenance in assets/LICENSE.txt';manifest.generatedBy='scripts/assets/build.mjs; original generators and preserved image_gen sources';
await writeFile('assets/manifest.json',JSON.stringify(manifest,null,2)+'\n');await writeFile('assets/source/phase-0.6/catalog.json',JSON.stringify(manifest.assets.filter(a=>a.edition==='phase-0.6'),null,2)+'\n');
console.log('Refined compatibility exports and manifest finalized.');
