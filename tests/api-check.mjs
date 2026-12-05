import assert from 'node:assert/strict';
const root='http://127.0.0.1:8787';
const headers=(id,email=id+'@test.example')=>({'oai-authenticated-user-id':id,'oai-authenticated-user-email':email,'Content-Type':'application/json',Origin:root});
async function read(user,space){const r=await fetch(root+'/api/workspace'+(space?'?space='+space:''),{headers:headers(user)});return {status:r.status,...await r.json()}}
async function act(user,body){const r=await fetch(root+'/api/workspace',{method:'POST',headers:headers(user),body:JSON.stringify(body)});return {status:r.status,...await r.json()}}
const a='qa_owner',b='qa_viewer',c='qa_outsider';
const home=await read(a);assert.equal(home.status,200);const space=home.space;
const note=await act(a,{action:'save',space,kind:'note',title:'测试笔记',content:'仅个人可见',meta:{}});assert.equal(note.status,200);
assert.equal((await read(c,space)).status,403);
const team=await act(a,{action:'createSpace',name:'QA 临时团队'});assert.equal(team.status,200);
const invitation=await act(a,{action:'invite',space:team.id,email:b+'@test.example',role:'viewer'});assert.equal(invitation.status,200);
const token=new URL(invitation.url).searchParams.get('invite');
assert.equal((await act(c,{action:'join',token})).status,403);
assert.equal((await act(b,{action:'join',token})).status,200);
assert.equal((await act(b,{action:'join',token})).status,400);
assert.equal((await read(b,team.id)).status,200);
assert.equal((await act(b,{action:'save',space:team.id,kind:'note',title:'禁止写入',content:'',meta:{}})).status,403);
assert.equal((await act(a,{action:'save',space:team.id,id:note.id,kind:'note',title:'越界',content:'',meta:{}})).status,404);
const skill=await act(a,{action:'save',space,kind:'skill',title:'整理方法',content:'先摘要，后要点',meta:{enabled:true}});assert.equal(skill.status,200);
const archived=await act(a,{action:'save',space,id:note.id,kind:'note',title:'测试笔记',content:'仅个人可见',meta:{status:'archived'}});assert.equal(archived.status,200);
assert.equal((await read(a,space)).records.find(x=>x.id===note.id).meta.status,'archived');
const f=new FormData();f.set('space',space);f.set('file',new File(['hello knowledge'],'test.txt',{type:'text/plain'}));
const upload=await fetch(root+'/api/workspace',{method:'POST',headers:{'oai-authenticated-user-id':a,'oai-authenticated-user-email':a+'@test.example',Origin:root},body:f});assert.equal(upload.status,200);const file=await upload.json();
const downloaded=await fetch(root+'/api/workspace?space='+space+'&file='+file.id,{headers:headers(a)});assert.equal(await downloaded.text(),'hello knowledge');
assert.equal((await act(a,{action:'chat',space,message:'测试消息'})).status,503);
assert.equal((await act(a,{action:'save',space,kind:'tool',title:'错误地址',content:'',meta:{url:'javascript:alert(1)'}})).status,400);
for(const id of [note.id,skill.id,file.id])assert.equal((await act(a,{action:'delete',space,id})).status,200);
console.log('PASS: save/read/archive, personal isolation, cross-space denial, viewer permissions, email-bound single-use invitation, Skill persistence, upload/download, unsafe URL rejection, missing-model response.');

