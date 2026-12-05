import {env} from 'cloudflare:workers';
import {localExperienceEnabled} from './local-auth';
import {defaultModel,decryptSecret} from '../lib/deepseek.mjs';
export async function getModelConfig(){
 const cfg=env as unknown as Record<string,string>;
 if(await localExperienceEnabled()&&env.DB){const row=await env.DB.prepare('SELECT * FROM local_model_config WHERE id=?').bind('deepseek').first<{secret:string;model:string;thinking:number;tested:number}>();if(row){if(!cfg.QISUO_LOCAL_MASTER_KEY)throw Object.assign(new Error('请通过 npm run dev:local 重新启动工作台'),{status:503});return {key:await decryptSecret(row.secret,cfg.QISUO_LOCAL_MASTER_KEY),model:row.model,thinking:!!row.thinking,tested:row.tested,source:'local'};}}
 return {key:cfg.DEEPSEEK_API_KEY||'',model:cfg.DEEPSEEK_MODEL||defaultModel,thinking:cfg.DEEPSEEK_THINKING==='true',tested:0,source:'environment'};
}
