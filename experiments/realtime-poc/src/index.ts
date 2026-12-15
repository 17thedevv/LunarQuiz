// Disposable local feasibility code. Not a production authentication implementation.
import { DurableObject } from 'cloudflare:workers';
import { Hono } from 'hono';
import { z } from 'zod';
import { score } from './engine';
type Env = { ROOMS: DurableObjectNamespace<Room> };
type Player = { token: string; score: number; answer?: string; receipt?: object };
type State = { phase: string; seq: number; expiresAt: number; hostToken: string; players: Record<string,Player>; openedAt?: number; deadline?: number; receipts: Record<string, {fingerprint:string; response:object}> };
type Attachment = { role: 'host'|'player'; playerId?: string; token: string; generation: string };
const command = z.discriminatedUnion('type',[
  z.object({v:z.literal(1),id:z.string().uuid(),type:z.literal('start'),durationMs:z.number().int().min(250).max(5000)}).strict(),
  z.object({v:z.literal(1),id:z.string().uuid(),type:z.literal('answer'),questionId:z.literal('q1'),optionId:z.enum(['a','b','c','d'])}).strict(),
  z.object({v:z.literal(1),id:z.string().uuid(),type:z.literal('advance')}).strict(),
  z.object({v:z.literal(1),id:z.string().uuid(),type:z.literal('sync')}).strict()
]);
const app=new Hono<{Bindings:Env}>();
app.use('*',async(c,next)=>{
  if (!['127.0.0.1','localhost'].includes(new URL(c.req.url).hostname)) return c.text('Local-only experiment',403);
  await next();
});
app.get('/health',c=>c.json({ok:true,localOnly:true}));
app.post('/rooms',async c=>{
  const id=crypto.randomUUID();
  return c.env.ROOMS.get(c.env.ROOMS.idFromName(id)).fetch(new Request(`http://room/init${new URL(c.req.url).search}`,{method:'POST',headers:{'X-Room-Id':id}}));
});
app.all('/rooms/:id/:action',c=>c.env.ROOMS.get(c.env.ROOMS.idFromName(c.req.param('id'))).fetch(c.req.raw));
export default app;

export class Room extends DurableObject<Env> {
  state!:State;
  constructor(ctx:DurableObjectState,env:Env){
    super(ctx,env);
    ctx.blockConcurrencyWhile(async()=>{ const saved=await ctx.storage.get<State>('state'); if(saved) this.state=saved; });
  }
  async save(){ await this.ctx.storage.put('state',this.state); }
  send(ws:WebSocket,data:object){try{ws.send(JSON.stringify(data));}catch{/* offline peer; state remains authoritative */}}
  emit(type:string,payload:object={}){ this.state.seq++; const event={...payload,v:1,type,seq:this.state.seq,serverTime:Date.now()}; for(const ws of this.ctx.getWebSockets()) this.send(ws,event); }
  publicState(){
    const s=this.state;
    return {phase:s.phase,seq:s.seq,expiresAt:s.expiresAt,deadline:s.deadline,players:Object.entries(s.players).map(([id,p])=>({id,score:['REVEAL','LEADERBOARD','FINISHED'].includes(s.phase)?p.score:undefined})),question:s.openedAt?{id:'q1',prompt:'2 + 2 = ?',options:[{id:'a',text:'3'},{id:'b',text:'4'},{id:'c',text:'5'},{id:'d',text:'6'}]}:undefined,...(['REVEAL','LEADERBOARD','FINISHED'].includes(s.phase)?{correctOptionId:'b'}:{})};
  }
  async fetch(request:Request){
    const url=new URL(request.url);
    if(url.pathname==='/init' && request.method==='POST'){
      if(this.state) return new Response('Exists',{status:409});
      const ttl=Number(url.searchParams.get('ttlMs')??60000);
      if(!Number.isInteger(ttl)||ttl<1000||ttl>120000) return new Response('Invalid ttl',{status:400});
      this.state={phase:'CREATED',seq:0,expiresAt:Date.now()+ttl,hostToken:crypto.randomUUID(),players:{},receipts:{}};
      this.state.phase='LOBBY'; await this.save(); await this.ctx.storage.setAlarm(this.state.expiresAt);
      return Response.json({roomId:request.headers.get('X-Room-Id'),hostToken:this.state.hostToken,expiresAt:this.state.expiresAt});
    }
    if(!this.state) return new Response('Not found',{status:404});
    await this.tick();
    if(this.state.phase==='EXPIRED') return new Response('Expired',{status:410});
    if(url.pathname.endsWith('/players')&&request.method==='POST'){
      if(this.state.phase!=='LOBBY') return new Response('Started',{status:409});
      if(Object.keys(this.state.players).length>=200) return new Response('Full',{status:409});
      const playerId=crypto.randomUUID(), token=crypto.randomUUID(); this.state.players[playerId]={token,score:0};
      this.emit('lobby',{players:Object.keys(this.state.players).length}); await this.save();
      return Response.json({playerId,token});
    }
    if(url.pathname.endsWith('/ws')&&request.headers.get('Upgrade')?.toLowerCase()==='websocket'){
      const protocols=request.headers.get('Sec-WebSocket-Protocol')?.split(',').map(s=>s.trim())??[];
      const token=protocols[1];
      let identity:Attachment|undefined;
      if(token&&token===this.state.hostToken) identity={role:'host',token,generation:crypto.randomUUID()};
      else {const entry=Object.entries(this.state.players).find(([,p])=>p.token===token); if(entry) identity={role:'player',playerId:entry[0],token,generation:crypto.randomUUID()};}
      if(!identity||protocols[0]!=='lq.v1') return new Response('Unauthorized',{status:401});
      for(const old of this.ctx.getWebSockets()){ if((old.deserializeAttachment() as Attachment)?.token===token) old.close(4001,'Replaced'); }
      const pair=new WebSocketPair(); this.ctx.acceptWebSocket(pair[1]); pair[1].serializeAttachment(identity);
      this.send(pair[1],{v:1,type:'snapshot',serverTime:Date.now(),...this.publicState(),self:identity.playerId?{playerId:identity.playerId,answer:this.state.players[identity.playerId].answer}:undefined});
      return new Response(null,{status:101,webSocket:pair[0],headers:{'Sec-WebSocket-Protocol':'lq.v1'}});
    }
    return new Response('Not found',{status:404});
  }
  async tick(){
    const now=Date.now();
    if(now>=this.state.expiresAt&&this.state.phase!=='EXPIRED'){
      this.state.phase='EXPIRED'; this.emit('expired'); await this.save();
      for(const ws of this.ctx.getWebSockets()) ws.close(4000,'Expired');
    }else if(this.state.phase==='QUESTION_ACTIVE'&&now>=this.state.deadline!){
      this.state.phase='QUESTION_CLOSED'; this.emit('closed'); await this.save(); await this.ctx.storage.setAlarm(this.state.expiresAt);
    }
  }
  async alarm(){await this.ctx.blockConcurrencyWhile(async()=>{await this.tick();});}
  async webSocketMessage(ws:WebSocket,raw:string|ArrayBuffer){
    await this.ctx.blockConcurrencyWhile(async()=>{
      await this.tick();
      if(this.state.phase==='EXPIRED') return;
      const identity=ws.deserializeAttachment() as Attachment;
      // A replaced socket must never issue commands during its closing handshake.
      if(this.ctx.getWebSockets().some(other=>other!==ws&&(other.deserializeAttachment() as Attachment)?.token===identity.token&&(other.deserializeAttachment() as Attachment)?.generation!==identity.generation&&other.readyState===1)){
        this.send(ws,{type:'error',code:'STALE_CONNECTION'}); return;
      }
      if(typeof raw!=='string'||new TextEncoder().encode(raw).length>4096){ws.close(1009,'Message too large');return;}
      let parsed:unknown; try{parsed=JSON.parse(raw);}catch{this.send(ws,{type:'error',code:'INVALID_JSON'});return;}
      const checked=command.safeParse(parsed); if(!checked.success){this.send(ws,{type:'error',code:'INVALID_MESSAGE'});return;}
      const msg=checked.data,key=`${identity.token}:${msg.id}`,fingerprint=JSON.stringify(msg);
      const cached=this.state.receipts[key];
      if(cached){this.send(ws,cached.fingerprint===fingerprint?cached.response:{type:'ack',id:msg.id,code:'ID_REUSE'});return;}
      let code='OK';
      if(msg.type==='sync'){this.send(ws,{type:'snapshot',...this.publicState()});return;}
      if(msg.type==='start'){
        if(identity.role!=='host') code='FORBIDDEN';
        else if(this.state.phase!=='LOBBY') code='INVALID_STATE';
        else {this.state.phase='STARTING';this.emit('starting');this.state.phase='QUESTION_ACTIVE';this.state.openedAt=Date.now();this.state.deadline=this.state.openedAt+msg.durationMs;this.emit('question',{question:this.publicState().question,deadline:this.state.deadline});await this.ctx.storage.setAlarm(Math.min(this.state.deadline,this.state.expiresAt));}
      }else if(msg.type==='answer'){
        if(identity.role!=='player') code='FORBIDDEN';
        else if(this.state.phase!=='QUESTION_ACTIVE'||Date.now()>=this.state.deadline!) code='LATE_ANSWER';
        else {const player=this.state.players[identity.playerId!];
          if(player.answer) code='ALREADY_ANSWERED';
          else {player.answer=msg.optionId;player.score=score(msg.optionId==='b',Date.now(),this.state.openedAt!,this.state.deadline!);}
        }
      }else if(msg.type==='advance'){
        if(identity.role!=='host') code='FORBIDDEN';
        else {const next:Record<string,string>={QUESTION_CLOSED:'REVEAL',REVEAL:'LEADERBOARD',LEADERBOARD:'FINISHED'};const phase=next[this.state.phase];if(!phase) code='INVALID_STATE';else {this.state.phase=phase;this.emit(phase.toLowerCase(),this.publicState());}}
      }
      const ack={v:1,type:'ack',id:msg.id,code,seq:this.state.seq};
      this.state.receipts[key]={fingerprint,response:ack};
      if(Object.keys(this.state.receipts).length>2000) delete this.state.receipts[Object.keys(this.state.receipts)[0]];
      await this.save(); this.send(ws,ack);
    });
  }
  async webSocketClose(ws:WebSocket,code:number){if(code===1006||code===1005||code===1015)ws.close();else ws.close(code);}
}
