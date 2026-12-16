import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';
const m=JSON.parse(await readFile('assets/manifest.json','utf8'));
await mkdir('assets/.render-cache/contact',{recursive:true});
for(const a of m.assets.filter(a=>a.format==='svg')){
  const width=a.subtype==='character-reference'?1600:a.category==='backgrounds'?640:a.category==='marketing'?640:a.category==='brand'?640:256;
  await writeFile(`assets/.render-cache/contact/${a.id}.png`,new Resvg(await readFile(a.path),{fitTo:{mode:'width',value:width},font:{loadSystemFonts:false}}).render().asPng());
}
console.log('Rendered all SVG masters for contact sheets without system-font dependencies.');
for(const height of [16,24,32,48,64,128])for(const dark of [false,true]){
  const source=await readFile(`assets/brand/logo-horizontal${dark?'-dark':''}.svg`);
  await writeFile(`assets/.render-cache/contact/wordmark-${height}-${dark}.png`,new Resvg(source,{fitTo:{mode:'height',value:height},font:{loadSystemFonts:false}}).render().asPng());
}
