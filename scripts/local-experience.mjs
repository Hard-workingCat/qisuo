import {spawn} from 'node:child_process';
import fs from 'node:fs';
import {randomBytes} from 'node:crypto';
fs.mkdirSync('.sites-runtime',{recursive:true});
const keyPath='.sites-runtime/model-master.key';
if(!fs.existsSync(keyPath))fs.writeFileSync(keyPath,randomBytes(32).toString('base64'),{mode:0o600,flag:'wx'});
const child=spawn(process.execPath,['scripts/run-framework.mjs','dev'],{stdio:'inherit',env:{...process.env,QISUO_LOCAL_EXPERIENCE:'1'}});
child.on('exit',code=>process.exit(code??1));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal));
