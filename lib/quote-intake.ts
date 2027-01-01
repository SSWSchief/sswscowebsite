const reply=(error:string,status:number)=>Response.json({error},{status,headers:{"Cache-Control":"no-store"}});
const failure=(response:Response)=>({ok:false as const,response});
const unavailable=()=>failure(reply("Quote intake unavailable. Please call dispatch.",503));
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function forwardWebsiteQuote(request:Request){
 const token=process.env.WEBSITE_INTAKE_TOKEN;
 if(process.env.VERCEL_ENV!=="production"||process.env.WEBSITE_INTAKE_ENABLED!=="true"||!token||!/^[a-f0-9]{64}$/.test(token))return unavailable();
 const origin=request.headers.get("origin");
 if(!origin||!["https://sswsco.com","https://www.sswsco.com"].includes(origin))return failure(reply("Same-site request required.",403));
 if(!request.headers.get("content-type")?.includes("application/json"))return failure(reply("Invalid quote.",400));
 try{
  if(Number(request.headers.get("content-length")||0)>8192)return failure(reply("Quote too large.",413));
  const body=await request.text();if(Buffer.byteLength(body)>8192)return failure(reply("Quote too large.",413));
  let raw:Record<string,unknown>;try{raw=JSON.parse(body)}catch{return failure(reply("Invalid quote.",400))}
  if(!raw||typeof raw!=="object"||Array.isArray(raw)||typeof raw.id!=="string"||!uuid.test(raw.id))return failure(reply("Invalid quote reference.",400));
  const fields={name:120,company:120,phone:25,email:254,address:250,projectType:100,dumpsterSize:20,deliveryDate:10,details:1200,formType:20};
  const data={} as Record<keyof typeof fields,string>;
  for(const [k,max] of Object.entries(fields)){const key=k as keyof typeof fields;const val=raw[key]??"";if(typeof val!=="string"||val.trim().length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(val))return failure(reply("Check quote details.",400));data[key]=val.trim();}
  if(!data.name||!data.phone||!["general","commercial","residential"].includes(data.formType))return failure(reply("Name, phone and project type required.",400));
  const res=await fetch("https://app.sswsco.com/api/public-website-quotes",{method:"POST",headers:{"Authorization":"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({...data,id:raw.id}),redirect:"error",cache:"no-store",signal:AbortSignal.timeout(10000)});
  if(!res.ok)return failure(reply("Quote could not be accepted. Check your information or call dispatch.",[400,409,429].includes(res.status)?res.status:503));
  const saved=await res.json();
  if(saved.status!=="pending"||saved.reference!==raw.id||typeof saved.created!=="boolean")return unavailable();
  return {ok:true as const,data,reference:saved.reference as string,created:saved.created as boolean};
 }catch{return unavailable()}
}
