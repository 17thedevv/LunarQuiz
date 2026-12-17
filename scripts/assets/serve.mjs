import http from 'node:http';
import { readFile,stat } from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd(),port=Number(process.env.ASSET_PORT??4175);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ogg':'audio/ogg','.ttf':'font/ttf'};
http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');let name=decodeURIComponent(url.pathname);
    if(name==='/'){res.writeHead(302,{Location:'/tools/asset-gallery/index.html'});res.end();return;}
    const file=path.resolve(root,'.'+name),relative=path.relative(root,file).replaceAll('\\','/');
    if(relative.startsWith('../')||path.isAbsolute(relative)||!['assets/','tools/asset-gallery/','docs/evidence/phase-0.5/','docs/evidence/phase-0.6/','design/explorations/'].some(p=>relative.startsWith(p))||relative.includes('.render-cache')||relative.endsWith('.py')){res.writeHead(403);res.end('Not served');return;}
    if(!(await stat(file)).isFile())throw Error('Not a file');
    const body=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]??'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; img-src 'self'; media-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'"});res.end(body);
  }catch{res.writeHead(404);res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log(`Asset review only: http://127.0.0.1:${port}/`));
