import { headers } from 'next/headers';
declare const __QISUO_LOCAL_EXPERIENCE__: boolean;
// Replaced with false at production build time. Only local loopback requests are eligible.
export async function localExperienceEnabled(){
 if(typeof __QISUO_LOCAL_EXPERIENCE__==='undefined'||!__QISUO_LOCAL_EXPERIENCE__)return false;
 const h=await headers();try{return ['127.0.0.1','localhost','[::1]'].includes(new URL('http://'+h.get('host')).hostname)}catch{return false}
}
export async function getLocalUser(){
 if(!await localExperienceEnabled())return null;
 // Keep the original preview identity so existing local personal records remain accessible.
 return {userId:'local_seedy',displayName:'我的工作台',email:'seedy@sites.test',fullName:null};
}
