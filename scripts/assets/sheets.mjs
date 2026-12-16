import { execFileSync } from 'node:child_process';
execFileSync(process.execPath,['scripts/assets/contact-sheets.mjs'],{stdio:'inherit'});
execFileSync('python',['scripts/assets/contact_sheets.py'],{stdio:'inherit',env:{...process.env,PYTHONUTF8:'1'}});
