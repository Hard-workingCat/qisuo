export async function GET(){return Response.json({error:'此版本不提供手机号或微信登录'},{status:404,headers:{'Cache-Control':'no-store'}})}
export const POST=GET;
