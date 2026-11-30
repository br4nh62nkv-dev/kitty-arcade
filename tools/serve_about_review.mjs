// Local-only review server: all email and Siteverify calls are simulated.
// It never reads real credentials or contacts an external email service.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Readable} from 'node:stream';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../deploy');
const source=await fs.readFile(path.join(root,'_worker.js'),'utf8');
const {handleFeedback}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const messages=[],used=new Set();
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon'};
async function asset(request){
 let name=decodeURIComponent(new URL(request.url).pathname);if(name.endsWith('/'))name+='index.html';
 const target=path.resolve(root,'.'+name);
 if(!target.startsWith(root+path.sep)||['_worker.js','_routes.json','_headers'].includes(path.basename(target)))return new Response('Not found',{status:404});
 try{return new Response(await fs.readFile(target),{headers:{'Content-Type':types[path.extname(target)]||'application/octet-stream'}});}catch{return new Response('Not found',{status:404});}
}
async function mockFetch(url,options){
 if(url==='https://challenges.cloudflare.com/turnstile/v0/siteverify'){
  const token=new URLSearchParams(options.body).get('response');
  const ok=token?.startsWith('review-')&&!used.has(token);used.add(token);
  return Response.json({success:ok,action:'feedback',hostname:'127.0.0.1'});
 }
 if(url==='https://api.cloudflare.com/client/v4/accounts/00000000000000000000000000000000/email/sending/send'){
  const mail=JSON.parse(options.body);messages.push(mail);
  return Response.json({success:true,result:{message_id:'local-'+messages.length,queued:[mail.to],delivered:[],permanent_bounces:[],suppressed_recipients:[]}});
 }
 throw new Error('External request forbidden in local review');
}
const server=http.createServer(async(req,res)=>{
 try{
  const url='http://'+req.headers.host+req.url;
  if(req.url==='/__review__/messages'){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(messages));return;}
  const options={method:req.method,headers:req.headers};
  if(!['GET','HEAD'].includes(req.method)){options.body=Readable.toWeb(req);options.duplex='half';}
  const request=new Request(url,options);
  const env={TURNSTILE_SITEKEY:'1x00000000000000000000AA',TURNSTILE_SECRET:'review-secret',TURNSTILE_HOSTNAMES:'127.0.0.1',FEEDBACK_ACCOUNT_ID:'00000000000000000000000000000000',FEEDBACK_EMAIL_TOKEN:'review-email-token',FEEDBACK_TO:'owner@example.test',FEEDBACK_FROM:'feedback@example.test',ASSETS:{fetch:asset}};
  const response=await handleFeedback(request,env,mockFetch);
  res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500);res.end('Local review error');}
});
server.listen(Number(process.env.KITTY_REVIEW_PORT||0),'127.0.0.1',()=>console.log(JSON.stringify({url:`http://127.0.0.1:${server.address().port}`,mode:'local-only; email is simulated'})));
