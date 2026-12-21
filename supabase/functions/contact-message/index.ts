import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { readLimitedBody, RequestBodyTooLargeError } from "../_shared/read-limited-body.ts";

const allowedOrigins = new Set(["https://jyotshnabanerjee-arch.github.io","http://localhost:5173","http://127.0.0.1:5173"]);
const maxRequestBytes=12_000;
function cors(origin: string | null) {
  const headers: Record<string,string> = {"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
  if (origin && allowedOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}
function respond(body: unknown,status:number,headers:Record<string,string>) {
  return new Response(JSON.stringify(body),{status,headers:{...headers,"Content-Type":"application/json; charset=utf-8"}});
}
async function digest(value:string,secret:string) {
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const signature=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value));
  return Array.from(new Uint8Array(signature)).map(byte=>byte.toString(16).padStart(2,"0")).join("");
}
Deno.serve(async request=>{
  const origin=request.headers.get("origin"), headers=cors(origin);
  if(origin&&!allowedOrigins.has(origin))return respond({error:"This website origin is not allowed."},403,headers);
  if(request.method==="OPTIONS")return new Response("ok",{headers});
  if(request.method!=="POST")return respond({error:"Method not allowed."},405,headers);
  try{
    // Enforce the cap while streaming; Content-Length alone is not reliable.
    const body=await readLimitedBody(request,maxRequestBytes);
    const payload=await new Response(body).json();
    const name=typeof payload?.name==="string"?payload.name.trim():"";
    const email=typeof payload?.email==="string"?payload.email.trim().toLowerCase():"";
    const subject=typeof payload?.subject==="string"?payload.subject.trim():"";
    const message=typeof payload?.message==="string"?payload.message.trim():"";
    const website=typeof payload?.website==="string"?payload.website.trim():"";
    if(website)return respond({ok:true},200,headers);
    if(name.length<1||name.length>100||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||subject.length<3||subject.length>140||message.length<10||message.length>3000)
      return respond({error:"Please check the name, email, subject and message lengths."},400,headers);
    const url=Deno.env.get("SUPABASE_URL"), serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if(!url||!serviceKey)return respond({error:"The contact service is not configured."},503,headers);
    const ip=request.headers.get("cf-connecting-ip")||request.headers.get("x-real-ip")||request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
    const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:allowed,error:limitError}=await admin.rpc("consume_contact_rate_limit",{p_ip_hash:await digest(ip,serviceKey)});
    if(limitError)return respond({error:"The contact service is temporarily unavailable."},503,headers);
    if(allowed!==true)return respond({error:"Too many messages have been sent from this connection. Please try again later."},429,headers);
    const {error:insertError}=await admin.from("contact_messages").insert({name,email,subject,message});
    if(insertError)return respond({error:"Your message could not be saved. Please try again later."},503,headers);
    return respond({ok:true},200,headers);
  }catch(error){
    if(error instanceof RequestBodyTooLargeError)return respond({error:"The message is too large."},413,headers);
    return respond({error:"The message could not be processed. Please check the form and try again."},400,headers);
  }
});
