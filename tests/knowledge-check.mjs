import assert from 'node:assert/strict';
import {knowledgeStatus,knowledgeContext} from '../lib/knowledge-context.mjs';
const rows=[{id:'n1',kind:'note',title:'通用知识',content:'正文',meta:{status:'active'}},{id:'n2',kind:'note',title:'仅归档PDF',content:'',meta:{fileName:'example.pdf',status:'active',projectId:'p1'}},{id:'n3',kind:'note',title:'其他项目',content:'不该进入',meta:{projectId:'p2'}},{id:'n4',kind:'note',title:'已归档',content:'正文',meta:{status:'archived'}}];
assert.deepEqual({...knowledgeStatus(rows,'p1'),notes:[]},{total:4,inScope:2,readable:1,unreadable:1,excluded:2,notes:[]});
assert.match(knowledgeContext([]).text,/当前知识库为空/);assert.match(knowledgeContext(rows,'p1').text,/仅有条目信息/);assert.ok(!knowledgeContext(rows,'p1').text.includes('[其他项目]'));
console.log('PASS: empty knowledge base, readable vs stored-only status, archive and project scope, global notes retained.');
const root='http://127.0.0.1:5173';
const post=async b=>{const r=await fetch(root+'/api/workspace',{method:'POST',headers:{Origin:root,'Content-Type':'application/json'},body:JSON.stringify(b)});return {status:r.status,data:await r.json()}};
const work=await(await fetch(root+'/api/workspace')).json();
const cleanup=[];
try{
 if(!work.aiReady){console.log('Live checks skipped: model not configured.');process.exit(0)}
 if(!work.records.some(x=>x.kind==='note')){
 const empty=await post({action:'chat',space:work.space,message:'你能看到我的知识库吗？请根据服务端提供的知识库状态，用一句话准确回答。'});assert.equal(empty.status,200,empty.data.error);cleanup.push(empty.data.id);assert.equal(empty.data.knowledge.total,0);assert.match(empty.data.messages.at(-1).content,/为空|还没|未添加|没有添加|尚未/);console.log('Verified empty state: '+empty.data.messages.at(-1).content);
 }
 const p=await post({action:'save',space:work.space,kind:'project',title:'QA 知识读取验证',content:'仅用于本次验证',meta:{}});assert.equal(p.status,200);cleanup.push(p.data.id);
 const note=await post({action:'save',space:work.space,kind:'note',title:'QA 知识读取口令',content:'这条资料用于验证知识库读取。校验口令是：栖所青柠734。',meta:{projectId:p.data.id}});assert.equal(note.status,200);cleanup.push(note.data.id);
 const answer=await post({action:'chat',space:work.space,projectId:p.data.id,message:'请根据知识库中《QA 知识读取口令》回答校验口令是什么，并注明资料标题。'});assert.equal(answer.status,200,answer.data.error);cleanup.push(answer.data.id);assert.ok(answer.data.sources.some(s=>s.id===note.data.id));assert.equal(answer.data.knowledge.readable,1);assert.match(answer.data.messages.at(-1).content,/栖所青柠734/);console.log('Verified knowledge read: '+answer.data.messages.at(-1).content);console.log('PASS: live empty-state wording, uploaded-note context, source receipt and factual recall.');
}finally{for(const id of cleanup.reverse())await post({action:'delete',space:work.space,id})}
