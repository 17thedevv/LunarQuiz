import { readFile,readdir,stat } from 'node:fs/promises';
import path from 'node:path';
const required=['README.md','AGENTS.md','docs/PRD.md','docs/ARCHITECTURE.md','docs/SECURITY.md','docs/BUSINESS_MODEL.md','docs/DESIGN_SYSTEM.md','docs/ROADMAP.md','docs/TEST_STRATEGY.md','docs/RISK_REGISTER.md','docs/DECISIONS.md',...['QUIZ_ENGINE','REALTIME_PROTOCOL','DATABASE','USER_EXPERIENCE'].map(x=>`docs/specifications/${x}.md`),...['MARKET_VALIDATION','INFRASTRUCTURE_COST','REALTIME_FEASIBILITY','STACK_VALIDATION'].map(x=>`docs/research/${x}.md`),...['EVIDENCE_INDEX','FINAL_REPORT','BASELINE'].map(x=>`docs/evidence/phase-0/${x}.md`)];
let failures=[];
for(const file of required){try{const text=await readFile(file,'utf8');if(text.trim().length<600)failures.push(`${file}: insufficient meaningful content`);}catch{failures.push(`${file}: missing`);}}
async function walk(dir){let out=[];for(const entry of await readdir(dir,{withFileTypes:true})){if(['.git','node_modules','.wrangler','dist','.render-cache','.screenshots','__pycache__'].includes(entry.name))continue;const item=path.join(dir,entry.name);if(entry.isDirectory())out.push(...await walk(item));else out.push(item);}return out;}
const files=await walk('.');
const secrets=[/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/gh[pousr]_[A-Za-z0-9]{36,}/,/github_pat_[A-Za-z0-9_]{50,}/,/AKIA[0-9A-Z]{16}/,/\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\b/];
let markdown=0;
for(const file of files){
  if(['.png','.webp','.ogg','.ttf','.pyc'].includes(path.extname(file)))continue;
  const text=await readFile(file,'utf8');
  if(secrets.some(rx=>rx.test(text)))failures.push(`${file}: possible credential pattern`);
  if(file.endsWith('.md')){
    markdown++;
    for(const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)){
      const target=match[1].split('#')[0];if(!target||/^https?:/.test(target))continue;
      try{await stat(path.resolve(path.dirname(file),target));}catch{failures.push(`${file}: broken local link ${target}`);}
    }
  }
}
const arch=await readFile('docs/ARCHITECTURE.md','utf8');if((arch.match(/```mermaid/g)??[]).length<6)failures.push('Architecture needs six Mermaid diagrams');
if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}else console.log(`PASS: ${required.length} required documents; ${markdown} Markdown files; local links; six architecture diagrams; credential patterns across ${files.length} proposed artifacts. Pattern scan is not exhaustive; manual review still required.`);
