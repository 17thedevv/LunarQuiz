import { writeFile, mkdir } from 'node:fs/promises';
// Workload assumptions, not measurements. Units: daily; decimal GB and provider billing allocation 0.128 GB.
const config={questions:10,roomSeconds:600,reconnectFraction:0.1,heartbeatSeconds:30,handlerWallSeconds:0.005,doMemoryGB:0.128};
const rows=[];
for(const sessions of [100,1000,10000])for(const players of [10,30,100,200]){
  const rooms=Math.ceil(sessions/players); // Full final room: conservatively round workload up.
  const seats=rooms*players,reconnects=rooms*Math.ceil(players*config.reconnectFraction);
  const incoming=rooms*(players*(config.questions+2+config.roomSeconds/config.heartbeatSeconds)+32);
  const alarms=rooms*(config.questions+1);
  const doHttp=rooms*(2*players+2)+reconnects; // create, join, upgrade including host
  const doRequests=doHttp+incoming/20+alarms;
  const workerRequests=rooms*(4*players+5)+reconnects; // auth/create/control, join, upgrade, analytics, results
  const broadcasts=rooms*(players+1)*(4*config.questions+4); // question/close/reveal/board and lifecycle
  const outgoing=broadcasts+incoming; // conservative one direct response per inbound message
  const doWrites=rooms*(players*(config.questions+2)*2+4*config.questions+12); // answer records & indexes, joins, receipts, alarms, cleanup
  const doReads=doWrites*2; // recovery/query allowance
  const d1Writes=rooms*(players*4+20); // results+indexes, room/game, batched analytics
  const d1Reads=rooms*(players*4+100); // indexed queries plus immutable quiz snapshot
  const hibernatingGBs=rooms*Math.min(config.roomSeconds,(players*(config.questions+2)+32+config.questions+1)*config.handlerWallSeconds)*config.doMemoryGB;
  const pinnedGBs=rooms*config.roomSeconds*config.doMemoryGB;
  const ratios={workerRequests:workerRequests/100000,doRequests:doRequests/100000,doWrites:doWrites/100000,doReads:doReads/5000000,d1Writes:d1Writes/100000,d1Reads:d1Reads/5000000,hibernatingDuration:hibernatingGBs/13000,pinnedDuration:pinnedGBs/13000};
  const monthlyDoOverage=Math.max(0,doRequests*30-1e6),monthlyDurationOverage=Math.max(0,hibernatingGBs*30-400000);
  const hypotheticalPaidUSD=5+Math.ceil(Math.max(0,workerRequests*30-1e7)/1e6)*.30+Math.ceil(monthlyDoOverage/1e6)*.15+Math.ceil(monthlyDurationOverage/1e6)*12.5;
  rows.push({sessions,players,rooms,modeledSeats:seats,workerRequests,doHttp,incoming,outgoing,alarms,reconnects,doRequests,doReads,doWrites,d1Reads,d1Writes,hibernatingGBs,pinnedGBs,quotaRatios:ratios,freeQuotaExceeded:Object.entries(ratios).filter(([k,v])=>k!=='pinnedDuration'&&v>1).map(([k])=>k),hypotheticalPaidUSD:Number(hypotheticalPaidUSD.toFixed(2))});
}
await mkdir('docs/evidence/phase-0',{recursive:true});
await writeFile('docs/evidence/phase-0/cost-scenarios.json',JSON.stringify({accessDate:'2026-12-15',status:'ASSUMPTION',config,notes:['No charges activated; Free plan denies operations at quota','Paid scenario excludes taxes, FX, CPU overages, retained storage and unrelated account use','20:1 incoming WS compute request ratio; outgoing WS unbilled','DO SQL and D1 SQL quotas are separate','Hibernation handler wall time is assumed, not measured; no perpetual timers','DO storage retention requires cleanup; deletes and indexes count as writes'],rows},null,2)+'\n');
console.table(rows.map(r=>({sessions:r.sessions,players:r.players,rooms:r.rooms,worker:r.workerRequests,doRequests:Math.ceil(r.doRequests),doWrites:r.doWrites,d1Writes:r.d1Writes,hibGBs:+r.hibernatingGBs.toFixed(1),pinnedGBs:+r.pinnedGBs.toFixed(1),exceeds:r.freeQuotaExceeded.join(',')||'none'})));
