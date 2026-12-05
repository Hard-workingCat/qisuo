import assert from 'node:assert/strict';
import {selectChatModel,modelIdentity,appendChatMessages,chatHistory} from '../lib/chat-contract.mjs';
assert.equal(selectChatModel('model-b',{requestedModel:'model-a'},'model-default'),'model-b');
assert.equal(selectChatModel(undefined,{requestedModel:'model-a'},'model-default'),'model-a');
assert.equal(selectChatModel(undefined,null,'model-default'),'model-default');
assert.throws(()=>selectChatModel('bad model',null,'model-default'),/模型名称无效/);
assert.match(modelIdentity('model-b'),/DeepSeek.*model-b/s);
const history=chatHistory({model:'old-model',messages:[{role:'user',content:'之前的问题'},{role:'assistant',content:'之前的回答'}]});
const next=appendChatMessages(history,'现在的问题',{answer:'现在的回答',model:'provider-model-b'},'model-b');
assert.equal(history.length,2);assert.equal(next[1].model,'old-model');assert.equal(next[3].model,'provider-model-b');assert.equal(next[3].requestedModel,'model-b');
assert.equal(chatHistory({messages:[{role:'assistant',content:'旧回答'}]})[0].model,null);
console.log('PASS: explicit model selection, previous-session/default fallback, invalid model rejection, runtime identity, per-reply model history, legacy model backfill.');
const root='http://127.0.0.1:5173';
const post=async body=>{const r=await fetch(root+'/api/workspace',{method:'POST',headers:{'Content-Type':'application/json',Origin:root},body:JSON.stringify(body)});return {status:r.status,data:await r.json()}};
const workspace=await(await fetch(root+'/api/workspace')).json();
let chatId,projectId;
try{
 const project=await post({action:'save',space:workspace.space,kind:'project',title:'QA 会话身份验证',content:'仅用于本次验证',meta:{}});assert.equal(project.status,200);projectId=project.data.id;
 if(workspace.aiReady){
 const modelsReply=await fetch(root+'/api/model-config',{method:'POST',headers:{'Content-Type':'application/json',Origin:root},body:JSON.stringify({action:'models'})});assert.equal(modelsReply.status,200);const models=(await modelsReply.json()).models;assert.ok(models.length>0);
 const result=await post({action:'chat',space:workspace.space,projectId,model:workspace.aiModel,message:'请只用一句话回答：工作台服务端告诉你，本次调用的模型供应商和请求模型标识分别是什么？'});
 assert.equal(result.status,200,result.data.error);chatId=result.data.id;
 assert.equal(result.data.requestedModel,workspace.aiModel);assert.match(result.data.messages.at(-1).content,/DeepSeek/i);assert.ok(result.data.messages.at(-1).content.includes(workspace.aiModel));assert.ok(result.data.messages.at(-1).model);
 console.log('PASS: live model discovery, selected model sent, model identity answered, per-reply model saved.');
 console.log('Verified answer: '+result.data.messages.at(-1).content);
 }
 if(chatId){const removed=await post({action:'delete',space:workspace.space,id:chatId});assert.equal(removed.status,200);const current=await(await fetch(root+'/api/workspace')).json();assert.ok(!current.records.some(x=>x.id===chatId));assert.ok(current.records.some(x=>x.id===projectId));chatId=null;console.log('PASS: test conversation deleted; project retained.');}
}finally{if(chatId)await post({action:'delete',space:workspace.space,id:chatId});if(projectId)await post({action:'delete',space:workspace.space,id:projectId})}
