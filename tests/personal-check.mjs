import assert from 'node:assert/strict';
const root='http://127.0.0.1:5173';
async function get(path='/api/workspace'){const r=await fetch(root+path);const text=await r.text();let parsed;try{parsed=JSON.parse(text)}catch{parsed={error:text}}return {status:r.status,body:parsed}}
async function post(body,origin=root){const r=await fetch(root+'/api/workspace',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)});const text=await r.text();let parsed;try{parsed=JSON.parse(text)}catch{parsed={error:text}}return {status:r.status,body:parsed}}
const first=await get();assert.equal(first.status,200);assert.equal(first.body.localMode,true);assert.equal(first.body.spaces.length,1);assert.equal(first.body.spaces[0].kind,'personal');
const space=first.body.space,ids=[];
try{
 const project=await post({action:'save',space,kind:'project',title:'QA 个人项目',content:'项目目标',meta:{}});assert.equal(project.status,200);ids.push(project.body.id);
 const note=await post({action:'save',space,kind:'note',title:'QA 学习笔记',content:'学习所得',meta:{projectId:project.body.id}});assert.equal(note.status,200);ids.push(note.body.id);
 const memory=await post({action:'save',space,kind:'memory',title:'QA 表达偏好',content:'先结论后解释',meta:{enabled:false}});assert.equal(memory.status,200);ids.push(memory.body.id);
 const skill=await post({action:'save',space,kind:'skill',title:'QA 学习方法',content:'归纳三个观点',meta:{source:'local-test.md',enabled:true}});assert.equal(skill.status,200);ids.push(skill.body.id);
 const creation=await post({action:'save',space,kind:'creation',title:'QA 创作草稿',content:'一段创作',meta:{projectId:project.body.id}});assert.equal(creation.status,200);ids.push(creation.body.id);
 const task=await post({action:'save',space,kind:'task',title:'QA 待办',content:'',meta:{status:'done',projectId:project.body.id}});assert.equal(task.status,200);ids.push(task.body.id);
 let records=(await get()).body.records;
 assert.equal(records.find(x=>x.id===note.body.id).meta.projectId,project.body.id);assert.equal(records.find(x=>x.id===memory.body.id).meta.enabled,false);assert.equal(records.find(x=>x.id===skill.body.id).meta.source,'local-test.md');assert.equal(records.find(x=>x.id===task.body.id).meta.status,'done');
 assert.equal((await post({action:'save',space,id:project.body.id,kind:'project',title:'QA 个人项目',content:'项目目标',meta:{status:'archived'}})).status,200);
 assert.equal((await get()).body.records.find(x=>x.id===project.body.id).meta.status,'archived');
 for(const action of ['createSpace','invite','join','removeMember'])assert.equal((await post({action,space,name:'不应创建'})).status,403);
 assert.equal((await get('/api/workspace?space=other-team')).status,403);
 assert.equal((await post({action:'save',space,kind:'note',title:'不应写入',content:'',meta:{}},'https://other.example')).status,403);
 assert.equal((await get('/api/local-auth')).status,404);
 const form=new FormData();form.set('space',space);form.set('file',new File(['personal knowledge'],'qa-personal.txt'));
 const upload=await fetch(root+'/api/workspace',{method:'POST',headers:{Origin:root},body:form});assert.equal(upload.status,200);const file=await upload.json();ids.push(file.id);
 const downloaded=await fetch(root+'/api/workspace?space='+space+'&file='+file.id);assert.equal(await downloaded.text(),'personal knowledge');
 assert.equal((await post({action:'chat',space,message:'测试'})).status,503);
 console.log('PASS: no-login personal access; project/note/creation/task/memory/Skill persistence; project linking; archive; memory disabled state; file roundtrip; team APIs disabled; cross-space and cross-origin denied; phone API unavailable; AI deferred.');
}finally{for(const id of ids)await post({action:'delete',space,id})}


