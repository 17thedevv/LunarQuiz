import assert from 'node:assert/strict';
import { writeFile, mkdir } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import os from 'node:os';
const base=process.env.POC_URL??'http://127.0.0.1:8787';
if(!['127.0.0.1','localhost'].includes(new URL(base).hostname))throw new Error('Local hosts only');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const questionDurationMs=Number(process.env.POC_QUESTION_MS??5000);
assert(questionDurationMs>=250&&questionDurationMs<=5000);
let counters, clients=[];
async function post(path){counters.http++;const r=await fetch(base+path,{method:'POST'});assert.equal(r.status,200);return r.json();}
async function connect(room,token){
  const ws=new WebSocket(`${base.replace('http','ws')}/rooms/${room}/ws`,['lq.v1',token]);
  const messages=[],waiters=[]; let terminal;
  const client={ws,messages,send(data){counters.wsSent++;ws.send(typeof data==='string'?data:JSON.stringify(data));},wait(predicate,timeout=10000,since=0){
    const match=messages.slice(since).find(predicate);if(match)return Promise.resolve(match);
    if(terminal)return Promise.reject(new Error(terminal));
    return new Promise((resolve,reject)=>{const waiter={predicate,resolve,reject};waiters.push(waiter);waiter.timer=setTimeout(()=>{waiters.splice(waiters.indexOf(waiter),1);reject(new Error('Event timeout'));},timeout);});
  },async command(type,extra={},id=crypto.randomUUID()){
    const t=performance.now(),since=messages.length;this.send({v:1,id,type,...extra}); const ack=await this.wait(m=>m.type==='ack'&&m.id===id,10000,since);
    counters.latencies.push(performance.now()-t);return ack;
  }};
  ws.addEventListener('message',event=>{
    counters.wsReceived++;const data=JSON.parse(event.data);messages.push(data);
    for(const waiter of [...waiters])if(waiter.predicate(data)){clearTimeout(waiter.timer);waiters.splice(waiters.indexOf(waiter),1);waiter.resolve(data);}
  });
  ws.addEventListener('error',()=>{terminal='WebSocket error';counters.connectionFailures++;for(const w of waiters.splice(0)){clearTimeout(w.timer);w.reject(new Error(terminal));}});
  clients.push(client);await client.wait(m=>m.type==='snapshot');return client;
}
function percentile(values,p){return [...values].sort((a,b)=>a-b)[Math.min(values.length-1,Math.ceil(values.length*p)-1)];}
const results=[];
await fetch(base+'/health').then(r=>assert.equal(r.status,200));
for(const players of [10,30,100,200])for(let trial=1;trial<=3;trial++){
  counters={http:0,wsSent:0,wsReceived:0,connectionFailures:0,latencies:[]};clients=[];
  const started=performance.now(),cpu=process.cpuUsage(),rssBefore=process.memoryUsage().rss;
  try{
    const room=await post('/rooms');const host=await connect(room.roomId,room.hostToken);
    const credentials=await Promise.all(Array.from({length:players},()=>post(`/rooms/${room.roomId}/players`)));
    const guests=await Promise.all(credentials.map(p=>connect(room.roomId,p.token)));
    assert.equal((await guests[0].command('start',{durationMs:1500})).code,'FORBIDDEN');
    guests[0].send({v:1,id:crypto.randomUUID(),type:'answer',questionId:'q1',optionId:'b',score:999999});
    assert.equal((await guests[0].wait(m=>m.type==='error')).code,'INVALID_MESSAGE');
    assert.equal((await host.command('start',{durationMs:questionDurationMs})).code,'OK');
    await Promise.all(guests.map(g=>g.wait(m=>m.type==='question')));
    for(const c of clients)assert(!c.messages.some(m=>JSON.stringify(m).includes('correctOptionId')),'Answer leaked before close');
    const ids=guests.slice(0,-1).map(()=>crypto.randomUUID());
    const acks=await Promise.all(guests.slice(0,-1).map((g,i)=>g.command('answer',{questionId:'q1',optionId:'b'},ids[i])));
    assert(acks.every(a=>a.code==='OK'),JSON.stringify(acks.map(a=>a.code)));
    assert.equal((await guests[0].command('answer',{questionId:'q1',optionId:'b'})).code,'ALREADY_ANSWERED');
    const replay=await guests[0].command('answer',{questionId:'q1',optionId:'b'},ids[0]);assert.deepEqual(replay,acks[0]);
    assert.equal((await guests[0].command('answer',{questionId:'q1',optionId:'a'},ids[0])).code,'ID_REUSE');
    for(let i=0;i<3;i++){
      guests[0].ws.close();guests[0]=await connect(room.roomId,credentials[0].token);
      const snapshot=await guests[0].wait(m=>m.type==='snapshot');assert.equal(snapshot.self.playerId,credentials[0].playerId);assert.equal(snapshot.self.answer,'b');
    }
    host.ws.close();const recoveredHost=await connect(room.roomId,room.hostToken);
    // Recovery may happen after close; a snapshot replaces missed broadcasts.
    await recoveredHost.wait(m=>m.type==='closed'||(m.type==='snapshot'&&m.phase==='QUESTION_CLOSED'));
    assert.equal((await guests.at(-1).command('answer',{questionId:'q1',optionId:'b'})).code,'LATE_ANSWER');
    for(let i=0;i<3;i++)assert.equal((await recoveredHost.command('advance')).code,'OK');
    const finished=await recoveredHost.wait(m=>m.type==='finished');
    assert.equal(finished.phase,'FINISHED');assert.equal(finished.players.length,players);
    assert.equal(finished.players.filter(p=>p.score>=500&&p.score<=1000).length,players-1);
    assert.equal(finished.players.find(p=>p.id===credentials.at(-1).playerId).score,0);
    for(const c of clients){
      const events=c.messages.filter(m=>m.seq!==undefined&&!['ack','snapshot','error'].includes(m.type));
      for(let i=1;i<events.length;i++)assert(events[i].seq>events[i-1].seq,'Broadcast sequence must strictly increase');
    }
    const expiring=await post('/rooms?ttlMs=1200');const expiryHost=await connect(expiring.roomId,expiring.hostToken);
    await expiryHost.wait(m=>m.type==='expired');
    counters.http++;assert.equal((await fetch(`${base}/rooms/${expiring.roomId}/players`,{method:'POST'})).status,410);
    const usage=process.cpuUsage(cpu);
    const result={players,trial,questionDurationMs,status:'VERIFIED',elapsedMs:performance.now()-started,...counters,
      ackLatencyMs:{samples:counters.latencies.length,p50:percentile(counters.latencies,.5),p95:percentile(counters.latencies,.95),max:Math.max(...counters.latencies)},
      acceptedAnswers:players-1,duplicateRejected:true,lateRejected:true,idempotentReplay:true,idReuseRejected:true,noEarlyAnswerLeak:true,guestHostDenied:true,forgedScoreRejected:true,broadcastSequenceVerified:true,playerReconnects:3,hostReconnects:1,expiryVerified:true,
      harnessCpuMs:(usage.user+usage.system)/1000,harnessRssBeforeBytes:rssBefore,harnessRssAfterBytes:process.memoryUsage().rss};
    results.push(result);console.log(JSON.stringify({...result,latencies:undefined}));
  }catch(error){results.push({players,trial,status:'FAILED',error:String(error),...counters});throw error;}
  finally{
    for(const c of clients)if(c.ws.readyState===WebSocket.OPEN)c.ws.close();
    await mkdir('docs/evidence/phase-0',{recursive:true});
    await writeFile('docs/evidence/phase-0/realtime-load.json',JSON.stringify({accessDate:'2026-12-15',environment:{os:os.type(),release:os.release(),arch:os.arch(),node:process.version,cpu:os.cpus()[0].model,logicalCpus:os.cpus().length,totalMemoryBytes:os.totalmem()},limitations:['Loopback on one Windows host','Single room at a time, one question, no WAN impairment','Client harness CPU/RSS are not Worker CPU/memory','No cloud deployment or forced hibernation'],results},null,2)+'\n');
  }
  await sleep(100);
}
console.log('All 12 controlled local trials passed. No cloud performance claim.');
