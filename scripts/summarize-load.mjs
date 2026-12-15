import { readFile,writeFile } from 'node:fs/promises';
const data=JSON.parse(await readFile('docs/evidence/phase-0/realtime-load.json','utf8'));
const quantile=(a,p)=>[...a].sort((x,y)=>x-y)[Math.ceil(a.length*p)-1];
const summary=[10,30,100,200].map(players=>{
  const trials=data.results.filter(r=>r.players===players),good=trials.filter(r=>r.status==='VERIFIED'),samples=good.flatMap(r=>r.latencies);
  return {players,trials:trials.length,passed:good.length,failed:trials.length-good.length,connectionFailures:trials.reduce((n,r)=>n+r.connectionFailures,0),ackSamples:samples.length,p50Ms:quantile(samples,.5),p95Ms:quantile(samples,.95),maxMs:Math.max(...samples),wsSent:good.reduce((n,r)=>n+r.wsSent,0),wsReceived:good.reduce((n,r)=>n+r.wsReceived,0),http:good.reduce((n,r)=>n+r.http,0),acceptedAnswers:good.reduce((n,r)=>n+r.acceptedAnswers,0),harnessRssMaxBytes:Math.max(...good.map(r=>r.harnessRssAfterBytes)),harnessCpuTotalMs:good.reduce((n,r)=>n+r.harnessCpuMs,0)};
});
await writeFile('docs/evidence/phase-0/realtime-summary.json',JSON.stringify({accessDate:'2026-12-15',aggregation:'pooled ACK samples per room size across three trials',summary},null,2)+'\n');
console.table(summary);
if(summary.some(r=>r.passed!==3))process.exitCode=1;
