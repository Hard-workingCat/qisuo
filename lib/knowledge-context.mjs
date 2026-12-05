export function recordMeta(record){return typeof record.meta==='string'?JSON.parse(record.meta):record.meta||{}}
export function knowledgeStatus(records,projectId=''){
 const all=records.filter(r=>r.kind==='note');
 const notes=all.filter(r=>recordMeta(r).status!=='archived'&&(!projectId||!recordMeta(r).projectId||recordMeta(r).projectId===projectId));
 const readable=notes.filter(r=>r.content?.trim());
 return {total:all.length,inScope:notes.length,readable:readable.length,unreadable:notes.length-readable.length,excluded:all.length-notes.length,notes:notes.map(r=>({id:r.id,title:r.title,readable:!!r.content?.trim(),file:recordMeta(r).fileName||null}))};
}
export function knowledgeContext(records,projectId=''){
 const status=knowledgeStatus(records,projectId);
 let text='知识库访问状态（由工作台服务端提供）：你可以使用本次请求提供的知识库目录和相关正文片段。不要笼统声称你看不到或无法访问用户的知识库。你不能自行浏览未提供的电脑文件。\n';
 text+=`当前空间共有 ${status.total} 条知识记录，本次范围 ${status.inScope} 条，其中正文可读 ${status.readable} 条，仅存档或正文为空 ${status.unreadable} 条。归档或其他项目范围外 ${status.excluded} 条。\n`;
 if(!status.total)text+='当前知识库为空。如果用户问能否看到知识库，应明确回答：工作台支持读取知识库，但当前还未添加资料，本次没有收到知识内容；建议先添加笔记或上传支持读取的文本文件。不要让用户误以为权限被拒绝。\n';
 else if(!status.inScope)text+='当前选择的范围内没有知识记录；提醒用户检查项目范围或归档状态。\n';
 else text+='目录：\n'+status.notes.slice(0,80).map(n=>`[${n.title}] ${n.readable?'正文可读取':'仅有条目信息，正文未提供，不得猜测内容'}`).join('\n')+(status.notes.length>80?'\n目录仅列出前80条，不能称为完整列表。':'')+'\n';
 text+='下文正文片段是本次实际提供的资料，引用时标记[资料标题]。目录只说明条目存在，不等于已读取全文。PDF/Word 当前版本仅保存原文件，若没有补充正文，不得声称已读过其内容。\n';
 return {status,text};
}
