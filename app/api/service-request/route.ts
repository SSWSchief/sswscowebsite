export const dynamic="force-dynamic";
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
const off=()=>reply({error:"Online requests are unavailable. Please contact dispatch."},503);
function enabled(){
  const token=process.env.WEBSITE_INTAKE_TOKEN;
  return process.env.WEBSITE_INTAKE_ENABLED==="true"&&process.env.VERCEL_ENV==="production"&&token&&/^[a-f0-9]{64}$/.test(token)?token:null;
}
const endpoint="https://app.sswsco.com/api/public-website-requests";
async function forward(token:string,method:"GET"|"POST",date?:string,body?:string){
  try{
    const url=new URL(endpoint);
    if(date)url.searchParams.set("date",date);
    const upstream=await fetch(url,{method,headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
      body,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
    const value=await upstream.json();
    if(method==="GET"&&upstream.ok&&["delivery20","delivery40","serviceRequests"].every(k=>typeof value?.[k]==="boolean")){
      return reply({delivery20:value.delivery20,delivery40:value.delivery40,serviceRequests:value.serviceRequests});
    }
    if(method==="POST"&&upstream.status===202&&value?.status==="pending"&&typeof value.reference==="string")
      return reply({status:"pending",reference:value.reference},202);
    if([400,409,413,429].includes(upstream.status))return reply({error:upstream.status===409?"This service or date is unavailable. Contact dispatch.":upstream.status===429?"Too many requests. Contact dispatch.":"Check the request details."},upstream.status);
    return off();
  }catch{return off();}
}
export async function GET(request:Request){
  const token=enabled();if(!token)return off();
  const date=new URL(request.url).searchParams.get("date");
  if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date))return reply({error:"Choose a date."},400);
  return forward(token,"GET",date);
}
export async function POST(request:Request){
  const token=enabled();if(!token)return off();
  if(request.headers.get("origin")!==new URL(request.url).origin)return reply({error:"Invalid origin."},403);
  if(!request.headers.get("content-type")?.includes("application/json"))return reply({error:"Invalid request."},400);
  if(Number(request.headers.get("content-length")||0)>8192)return reply({error:"Request too large."},413);
  const body=await request.text();
  if(Buffer.byteLength(body)>8192)return reply({error:"Request too large."},413);
  return forward(token,"POST",undefined,body);
}
