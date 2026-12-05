import {env} from 'cloudflare:workers';
import {localExperienceEnabled} from '../../local-auth';
import {getModelConfig} from '../../model-config';
import {defaultModel,encryptSecret,listModels} from '../../../lib/deepseek.mjs';
export const dynamic='force-dynamic';
function reply(data:unknown,status=200){return Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})}
export async function GET(){if(!await localExperienceEnabled())return reply({error:'模型配置仅在本地个人版开放'},404);try{const c=await getModelConfig();return reply({provider:'DeepSeek',configured:!!c.key,model:c.model,thinking:c.thinking,tested:c.tested,source:c.source})}catch(e:any){return reply({error:e.message},e.status||500)}}
export async function POST(req:Request){if(!await localExperienceEnabled())return reply({error:'模型配置仅在本地个人版开放'},404);if(req.headers.get('origin')!==new URL(req.url).origin)return reply({error:'请求来源无效'},403);try{
 if(!env.DB)return reply({error:'本机数据库未就绪'},503);
 const b=await req.json() as any;const cfg=env as unknown as Record<string,string>;
 if(b.action==='clear'){await env.DB.prepare('DELETE FROM local_model_config WHERE id=?').bind('deepseek').run();return reply({ok:true})}
 if(b.action==='save'){
 if(!cfg.QISUO_LOCAL_MASTER_KEY)return reply({error:'请通过 npm run dev:local 重新启动工作台'},503);
 const current=await getModelConfig();const key=typeof b.key==='string'&&b.key.trim()?b.key.trim():current.key;
 if(!key||key.length>512||/[\s\r\n]/.test(key))return reply({error:'请输入有效的 API Key'},400);
 const model=typeof b.model==='string'?b.model.trim():defaultModel;if(!/^[a-zA-Z0-9._:-]{1,100}$/.test(model))return reply({error:'请输入有效模型名称'},400);
 await env.DB.prepare('INSERT INTO local_model_config VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET secret=excluded.secret,model=excluded.model,thinking=excluded.thinking,tested=0').bind('deepseek',await encryptSecret(key,cfg.QISUO_LOCAL_MASTER_KEY),model,b.thinking?1:0,0).run();return reply({ok:true});
 }
 if(b.action==='models'){const c=await getModelConfig();if(!c.key)return reply({error:'请先配置 API Key'},400);return reply({models:await listModels(c.key)})}
 if(b.action==='test'){const c=await getModelConfig();if(!c.key)return reply({error:'请先保存 API Key'},400);const models=await listModels(c.key);if(!models.some((m:any)=>m.id===c.model))return reply({error:'密钥验证成功，但所选模型不可用，请从模型列表中选择',models},400);const tested=Date.now();await env.DB.prepare('UPDATE local_model_config SET tested=? WHERE id=?').bind(tested,'deepseek').run();return reply({ok:true,models,tested,message:'密钥与模型列表验证成功；实际生成以首次对话为准'})}
 return reply({error:'未知操作'},400);
 }catch(e:any){return reply({error:e.message},e.status||500)}}
