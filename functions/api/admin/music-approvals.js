// Called only through capability-protected Worker routes.
const json=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const validId=id=>typeof id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id);
async function forward(env,route,method){
 if(!env.TC_MUSIC_ADMIN_TOKEN||env.TC_MUSIC_ADMIN_TOKEN.length<32)return json({error:"Music moderation is not configured."},503);
 try{
 const response=await fetch("https://music.theegget.com"+route,{method,headers:{Authorization:"Bearer "+env.TC_MUSIC_ADMIN_TOKEN},redirect:"manual"});
 console.log("TC Music moderation response",{method,status:response.status});
 if(response.status>=300&&response.status<400)return json({error:"TC Music returned an unexpected redirect."},502);
 return new Response(response.body,{status:response.status,headers:{"Content-Type":response.headers.get("Content-Type")||"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; sandbox"}});
 }catch(e){console.error("TC Music moderation request failed",{method,type:e.name});return json({error:"TC Music is unavailable."},503);}
}
export async function onRequestGet({request,env}){
 const q=new URL(request.url).searchParams;
 if(!q.has("id"))return forward(env,"/api/pending","GET");
 const id=q.get("id"),kind=q.get("kind");
 if(!validId(id)||!["audio","texture"].includes(kind))return json({error:"Invalid review request."},400);
 return forward(env,"/api/review/"+id+"/"+kind,"GET");
}
export async function onRequestPatch({request,env}){
 let body;try{body=await request.json()}catch{return json({error:"Invalid request."},400)}
 if(!validId(body?.id)||body?.status!=="approved")return json({error:"Invalid approval."},400);
 return forward(env,"/api/approve/"+body.id,"POST");
}
