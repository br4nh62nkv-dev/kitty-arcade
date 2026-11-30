/* Pages advanced-mode function. Only the two routes in _routes.json invoke it.
 * Configuration belongs in Pages secrets; never put inboxes or tokens in static JS.
 * Pages has no native send_email binding: use the documented Email Sending REST API.
 */
const MAX_BYTES=24000;
const EMAIL=/^[^\s\u0000-\u001f\u007f@<>,;:"\\]+@[^\s\u0000-\u001f\u007f@<>,;:"\\]+\.[^\s\u0000-\u001f\u007f@<>,;:"\\]+$/;
function json(body,status=200){return Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});}
function configured(env){return typeof env.TURNSTILE_SITEKEY==='string'&&env.TURNSTILE_SITEKEY.length>10&&!!env.TURNSTILE_SECRET&&/^[a-f0-9]{32}$/.test(env.FEEDBACK_ACCOUNT_ID||'')&&!!env.FEEDBACK_EMAIL_TOKEN&&EMAIL.test(env.FEEDBACK_TO||'')&&EMAIL.test(env.FEEDBACK_FROM||'')&&!!env.TURNSTILE_HOSTNAMES;}
async function readBody(request){
 if(Number(request.headers.get('content-length'))>MAX_BYTES)throw new Error('large');
 if(!request.body)throw new Error('invalid');
 const reader=request.body.getReader(),parts=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES){await reader.cancel();throw new Error('large');}parts.push(value);}}
 finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.byteLength;}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
function valid(data){
 if(!data||typeof data!=='object'||Array.isArray(data))return false;
 if(Object.keys(data).some(k=>!['message','email','game','website','token'].includes(k)))return false;
 if(typeof data.message!=='string'||!data.message.trim()||data.message.length>4000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(data.message))return false;
 if(typeof data.email!=='string'||data.email.length>254||data.email.trim()&&!EMAIL.test(data.email.trim()))return false;
 if(typeof data.game!=='string'||data.game.length>80||/[\r\n\u0000-\u001f]/.test(data.game))return false;
 return typeof data.website==='string'&&data.website.length<=200&&typeof data.token==='string'&&data.token.length>0&&data.token.length<=2048;
}
function escapeHTML(value){return value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export async function handleFeedback(request,env,fetcher=fetch){
 const url=new URL(request.url);
 if(url.pathname!=='/api/feedback'&&url.pathname!=='/api/feedback/config')return env.ASSETS.fetch(request);
 if(url.pathname==='/api/feedback/config'){
  if(request.method!=='GET')return json({ok:false,code:'method'},405);
  return configured(env)?json({ready:true,sitekey:env.TURNSTILE_SITEKEY}):json({ready:false},503);
 }
 if(request.method!=='POST')return json({ok:false,code:'method'},405);
 if(request.headers.get('origin')!==url.origin||request.headers.get('sec-fetch-site')==='cross-site')return json({ok:false,code:'origin'},403);
 const hostnames=new Set((env.TURNSTILE_HOSTNAMES||'').split(',').map(h=>h.trim()).filter(Boolean));
 if(!configured(env)||!hostnames.has(url.hostname))return json({ok:false,code:'unavailable'},503);
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))return json({ok:false,code:'content_type'},415);
 let data;try{data=await readBody(request);}catch(error){return json({ok:false,code:error.message==='large'?'too_large':'invalid'},error.message==='large'?413:400);}
 if(!valid(data))return json({ok:false,code:'invalid'},400);
 // A filled honeypot never sends an email; don't disclose the trap to automation.
 if(data.website)return json({ok:true});
 let verified;
 try{
  const response=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',signal:AbortSignal.timeout(8000),headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:data.token})});
  if(!response.ok)throw new Error('verification');
  verified=await response.json();
 }catch(error){return json({ok:false,code:'verification'},403);}
 if(verified.success!==true||verified.action!=='feedback'||verified.hostname!==url.hostname||!hostnames.has(verified.hostname))return json({ok:false,code:'verification'},403);
 const text=['Kitty Arcade feedback','',`Game: ${data.game||'Website / no particular game'}`,`Reply email: ${data.email.trim()||'Not provided'}`,'',data.message.trim()].join('\n');
 const mail={to:env.FEEDBACK_TO,from:{address:env.FEEDBACK_FROM,name:'Kitty Arcade'},subject:'Kitty Arcade feedback',text,html:'<pre style="font-family:system-ui,sans-serif;white-space:pre-wrap">'+escapeHTML(text)+'</pre>'};
 if(data.email.trim())mail.reply_to=data.email.trim();
 try{
  const response=await fetcher(`https://api.cloudflare.com/client/v4/accounts/${env.FEEDBACK_ACCOUNT_ID}/email/sending/send`,{method:'POST',signal:AbortSignal.timeout(10000),headers:{Authorization:`Bearer ${env.FEEDBACK_EMAIL_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify(mail)});
  if(response.status===429)return json({ok:false,code:'rate_limit'},429);
  if(!response.ok)throw new Error('delivery');
  const result=await response.json(),delivery=result.result;
  if(result.success!==true||!delivery?.message_id||delivery.permanent_bounces?.includes(env.FEEDBACK_TO)||delivery.suppressed_recipients?.includes(env.FEEDBACK_TO)||!(delivery.delivered?.includes(env.FEEDBACK_TO)||delivery.queued?.includes(env.FEEDBACK_TO)))throw new Error('delivery');
  return json({ok:true});
 }catch(error){console.warn(JSON.stringify({event:'feedback_delivery_unavailable'}));return json({ok:false,code:'unavailable'},503);}
}
export default {fetch(request,env){return handleFeedback(request,env);}};
