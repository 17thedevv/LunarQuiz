import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { Resvg } from '@resvg/resvg-js';

const spec=JSON.parse(await readFile('assets/.render-cache/manifest-spec.json','utf8'));
for(const entry of spec.assets.filter(a=>a.format==='png')){
  const source=await readFile(entry.source);
  const rendered=new Resvg(source,{fitTo:{mode:'width',value:entry.width},font:{loadSystemFonts:false}}).render();
  await writeFile(entry.path,rendered.asPng());
}
await mkdir('docs/evidence/phase-0.5/directions',{recursive:true});
for(const dir of await readdir('design/explorations')){
  let source;try{source=await readFile(`design/explorations/${dir}/moodboard.svg`);}catch(error){if(error.code==='ENOENT')continue;throw error;}
  await writeFile(`docs/evidence/phase-0.5/directions/${dir}.png`,new Resvg(source,{font:{loadSystemFonts:false}}).render().asPng());
}
const optional=['assets/.render-cache/audio-spec.json','assets/.render-cache/effects-spec.json'];
for(const file of optional){try{spec.assets.push(...JSON.parse(await readFile(file,'utf8')));}catch(e){if(e.code!=='ENOENT')throw e;}}
for(const entry of spec.assets){
  const data=await readFile(entry.path);entry.fileSizeBytes=data.length;entry.sha256=createHash('sha256').update(data).digest('hex');
}
spec.assets.sort((a,b)=>a.id.localeCompare(b.id));
spec.assetCount=spec.assets.length;spec.totalProductionBytes=spec.assets.reduce((n,a)=>n+a.fileSizeBytes,0);
spec.provenanceDate='2026-12-15';
await writeFile('assets/manifest.json',JSON.stringify(spec,null,2)+'\n');
console.log(JSON.stringify({assets:spec.assetCount,productionBytes:spec.totalProductionBytes},null,2));
