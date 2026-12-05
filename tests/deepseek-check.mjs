import assert from 'node:assert/strict';
import {complete,listModels,encryptSecret,decryptSecret} from '../lib/deepseek.mjs';
const key='test-only-key',master=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
const encrypted=await encryptSecret(key,master);assert.ok(!encrypted.includes(key));assert.equal(await decryptSecret(encrypted,master),key);await assert.rejects(()=>decryptSecret(encrypted,btoa('0'.repeat(32))),/无法解密/);
let request;
const fetcher=async(url,options)=>{request={url,options,body:options.body?JSON.parse(options.body):null};return Response.json({choices:[{message:{content:'真实接口响应格式'},finish_reason:'stop'}]})};
const result=await complete({key,model:'deepseek-flash',thinking:false},[{role:'system',content:'中文习惯'},{role:'user',content:'第一轮'},{role:'assistant',content:'已有回答'},{role:'user',content:'第二轮'}],fetcher);
assert.equal(result.answer,'真实接口响应格式');assert.equal(request.url,'https://api.deepseek.com/chat/completions');assert.equal(request.options.headers.Authorization,'Bearer '+key);assert.equal(request.body.messages.length,4);assert.equal(request.body.thinking.type,'disabled');assert.equal(request.body.max_tokens,4096);assert.ok(!('max_completion_tokens' in request.body));
assert.equal((await complete({key,model:'deepseek-v4-pro',thinking:true},[{role:'user',content:'问题'}],async()=>Response.json({choices:[{message:{content:'部分回答'},finish_reason:'length'}]}))).truncated,true);
for(const [status,pattern] of [[401,/密钥无效/],[402,/余额不足/],[429,/过于频繁/],[503,/服务繁忙/]])await assert.rejects(()=>complete({key,model:'deepseek-flash'},[],async()=>new Response('never expose upstream body: '+key,{status})),pattern);
await assert.rejects(()=>complete({key,model:'deepseek-flash'},[],async()=>{throw Error('network '+key)}),e=>!e.message.includes(key)&&/无法连接/.test(e.message));
assert.deepEqual(await listModels(key,async()=>Response.json({data:[{id:'deepseek-flash',name:'Flash'}]})),[{id:'deepseek-flash',name:'Flash'}]);
console.log('PASS: DeepSeek request format, multi-turn history, thinking options, truncation, provider errors, no secret in errors, model discovery, authenticated secret encryption.');
const root='http://127.0.0.1:5173';
let response=await fetch(root+'/api/model-config');let state=await response.json();assert.equal(response.status,200);
if(!state.configured){
 const post=body=>fetch(root+'/api/model-config',{method:'POST',headers:{'Content-Type':'application/json',Origin:root},body:JSON.stringify(body)});
 try{response=await post({action:'save',key,model:'deepseek-flash',thinking:false});assert.equal(response.status,200);state=await(await fetch(root+'/api/model-config')).json();assert.equal(state.configured,true);assert.ok(!JSON.stringify(state).includes(key));const work=await(await fetch(root+'/api/workspace')).json();assert.equal(work.aiReady,true);assert.equal(work.aiProvider,'DeepSeek');assert.ok(!JSON.stringify(work).includes(key));}finally{await post({action:'clear'})}
 console.log('PASS: local settings save/read/remove, key never returned, workspace configuration status.');
}else console.log('Skipped settings mutation: an existing user key is configured.');
