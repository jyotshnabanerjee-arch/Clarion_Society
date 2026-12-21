import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { validateBytes } from "./validation.ts";
import { readLimitedBody, RequestBodyTooLargeError } from "../_shared/read-limited-body.ts";

const allowedOrigins = new Set(["https://jyotshnabanerjee-arch.github.io","http://localhost:5173","http://127.0.0.1:5173"]);
const maxBytes=20*1024*1024;
const maxRequestBytes=maxBytes+1024*1024;
function cors(origin:string|null) {
  const headers:Record<string,string>={"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
  if(origin&&allowedOrigins.has(origin))headers["Access-Control-Allow-Origin"]=origin;
  return headers;
}
function respond(body:unknown,status:number,headers:Record<string,string>) {
  return new Response(JSON.stringify(body),{status,headers:{...headers,"Content-Type":"application/json; charset=utf-8"}});
}
Deno.serve(async request=>{
  const origin=request.headers.get("origin"),headers=cors(origin);
  if(origin&&!allowedOrigins.has(origin))return respond({error:"This website origin is not allowed."},403,headers);
  if(request.method==="OPTIONS")return new Response("ok",{headers});
  if(request.method!=="POST")return respond({error:"Method not allowed."},405,headers);
  const authorization=request.headers.get("Authorization"),url=Deno.env.get("SUPABASE_URL"),anonKey=Deno.env.get("SUPABASE_ANON_KEY")||Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  if(!authorization?.startsWith("Bearer ")||!url||!anonKey)return respond({error:"Sign in with an authorised editor or founder account."},401,headers);
  try{
    const serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if(!serviceKey)return respond({error:"The secure upload service is not configured."},503,headers);
    const authClient=createClient(url,anonKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const accessToken=authorization.slice(7);
    const {data:userData,error:userError}=await authClient.auth.getUser(accessToken);
    if(userError||!userData.user)return respond({error:"Your session could not be verified. Sign in again."},401,headers);
    const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:profile,error:profileError}=await admin.from("profiles").select("role").eq("id",userData.user.id).single();
    if(profileError||!["editor","founder"].includes(profile?.role))return respond({error:"Only authorised editors and founders can upload Library resources."},403,headers);

    // Enforce the cap while streaming, before multipart parsing can allocate an unbounded body.
    const requestBytes=await readLimitedBody(request,maxRequestBytes);
    const contentType=request.headers.get("content-type")||"";
    const normalizedContentType=contentType.toLowerCase();
    if(!normalizedContentType.startsWith("multipart/form-data;")||!normalizedContentType.includes("boundary="))return respond({error:"The upload request must use multipart form data."},400,headers);
    const form=await new Response(requestBytes,{headers:{"Content-Type":contentType}}).formData(),file=form.get("file");
    if(!(file instanceof File))return respond({error:"Choose a document file first."},400,headers);
    if(file.size<1||file.size>maxBytes||file.name.length>180)return respond({error:"The file must be non-empty, no larger than 20 MB, and have a filename of 180 characters or fewer."},400,headers);
    const extension=file.name.split(".").pop()?.toLowerCase()||"";
    const mimeByExtension:Record<string,string>={pdf:"application/pdf",doc:"application/msword",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",txt:"text/plain"};
    const mimeType=mimeByExtension[extension];
    if(!mimeType)return respond({error:"Only PDF, DOC, DOCX and TXT files are accepted."},400,headers);
    const bytes=new Uint8Array(await file.arrayBuffer());
    if(!validateBytes(bytes,extension))return respond({error:"The file contents do not match the selected document format."},400,headers);
    const title=String(form.get("title")||"").trim(),description=String(form.get("description")||"").trim(),category=String(form.get("category")||"").trim(),resourceType=String(form.get("resource_type")||"other").trim(),jurisdiction=String(form.get("jurisdiction")||"").trim(),sourceUrl=String(form.get("source_url")||"").trim();
    const allowedCategories=["Constitutional Law","Criminal Law","Civil Law","International Law","Human Rights","Public Policy","Legal Education","Other"];
    const allowedJurisdictions=["India","United Kingdom","International","Comparative","Other"];
    if(title.length<2||title.length>140||description.length>600||!allowedCategories.includes(category)||!allowedJurisdictions.includes(jurisdiction)||!["judgment","legislation","article","report","guide","other"].includes(resourceType))
      return respond({error:"Please check the resource title, description, subject, type and jurisdiction."},400,headers);
    if(sourceUrl){if(sourceUrl.length>2048)return respond({error:'The source URL is too long.'},400,headers);try{const parsed=new URL(sourceUrl);if(!["http:","https:"].includes(parsed.protocol))throw new Error("Invalid protocol");}catch{return respond({error:"The source URL must be a valid HTTP or HTTPS address."},400,headers);}}
    const safeName=file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g,"-").replace(/^-+|-+$/g,"").slice(-100)||"resource";
    const storagePath=userData.user.id+"/"+crypto.randomUUID()+"-"+safeName;
    const {error:uploadError}=await admin.storage.from("clarion-library").upload(storagePath,file,{contentType:mimeType,upsert:false});
    if(uploadError)return respond({error:"The document could not be uploaded. Please try again."},400,headers);
    const {data:resource,error:insertError}=await admin.from("library_resources").insert({
      title,description,category,resource_type:resourceType,jurisdiction,source_url:sourceUrl||null,
      file_name:file.name,mime_type:mimeType,file_size:file.size,storage_path:storagePath,status:"draft",created_by:userData.user.id,
    }).select("id,title,status,content_version").single();
    if(insertError){await admin.storage.from("clarion-library").remove([storagePath]);return respond({error:"The document uploaded but its catalogue record could not be saved. Please try again."},400,headers);}
    return respond({ok:true,resource},201,headers);
  }catch(error){
    if(error instanceof RequestBodyTooLargeError)return respond({error:"The upload request is too large. The document limit is 20 MB."},413,headers);
    return respond({error:"The upload could not be processed. Please check the file and try again."},400,headers);
  }
});
