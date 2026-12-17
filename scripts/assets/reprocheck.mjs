import { readFile,writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const before=JSON.parse(await readFile('assets/manifest.json','utf8'));
execFileSync(process.execPath,['scripts/assets/build.mjs'],{stdio:'inherit'});
const after=JSON.parse(await readFile('assets/manifest.json','utf8'));
const changes=after.assets.filter(a=>before.assets.find(b=>b.id===a.id)?.sha256!==a.sha256).map(a=>a.id);
const report={date:new Date().toISOString().slice(0,10),status:changes.length||before.assets.length!==after.assets.length?'FAILED':'VERIFIED',assetCount:after.assets.length,changedAssetHashes:changes,scope:'Repeat build on this Windows environment with pinned Node renderer, committed font masters and recorded Python/ffmpeg versions; not a cross-platform bitwise guarantee'};
const destination=before.selectedEdition==='phase-0.6'?'docs/evidence/phase-0.6/validation/reproducibility.json':'docs/evidence/phase-0.5/reproducibility.json';report.runAtUtc=new Date().toISOString();await writeFile(destination,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));if(report.status==='FAILED')process.exitCode=1;
