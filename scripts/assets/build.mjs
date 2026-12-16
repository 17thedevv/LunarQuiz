import { execFileSync } from 'node:child_process';
const run=(command,args)=>execFileSync(command,args,{stdio:'inherit',env:{...process.env,PYTHONUTF8:'1'}});
run('python',['scripts/assets/generate.py']);
run('python',['scripts/assets/audio.py']);
run(process.execPath,['scripts/assets/render.mjs']);
run('python',['scripts/assets/optimize.py']);
