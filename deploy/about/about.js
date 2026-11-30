(function(){
'use strict';
const form=document.getElementById('feedbackForm'),fields=document.getElementById('feedbackFields');
const send=document.getElementById('sendFeedback'),status=document.getElementById('formStatus'),retry=document.getElementById('retryFeedback');
const message=document.getElementById('message'),email=document.getElementById('replyEmail');
let widget,token='',busy=false,loading=false,ready=false,script;
for(const game of window.KITTY_GAMES||[]){const option=document.createElement('option');option.value=game.name;option.textContent=game.name;document.getElementById('game').appendChild(option);}
function say(text,state){status.textContent=text;status.dataset.state=state||'';}
function update(){send.disabled=busy||!ready||!token;fields.disabled=busy;form.setAttribute('aria-busy',String(busy));send.querySelector('span').textContent=busy?'Sending…':'Send message';}
function unavailable(){ready=false;token='';update();say('Feedback is temporarily unavailable. Please try again later. Anything you’ve written is still here.','error');retry.hidden=false;}
async function request(url,options){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);try{const response=await fetch(url,{...options,signal:controller.signal,cache:'no-store',credentials:'same-origin'});const data=await response.json();return {response,data};}finally{clearTimeout(timer);}}
function resetToken(){token='';if(widget!==undefined&&window.turnstile){try{window.turnstile.reset(widget);}catch(e){ready=false;retry.hidden=false;}}update();}
async function connect(){
 if(loading||busy)return;loading=true;retry.hidden=true;ready=false;token='';update();say('Getting the message box ready…');
 try{
  const {response,data}=await request('/api/feedback/config');
  if(!response.ok||data.ready!==true||typeof data.sitekey!=='string')throw new Error('unavailable');
  await new Promise((resolve,reject)=>{
   if(window.turnstile){resolve();return;}
   if(script)script.remove();
   script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;
   const timer=setTimeout(()=>reject(new Error('verification unavailable')),15000);
   script.onload=()=>{clearTimeout(timer);window.turnstile?resolve():reject(new Error('verification unavailable'));};script.onerror=()=>{clearTimeout(timer);reject(new Error('verification unavailable'));};document.head.appendChild(script);
  });
  if(widget!==undefined){window.turnstile.remove(widget);widget=undefined;}
  ready=true;
  widget=window.turnstile.render('#verification',{sitekey:data.sitekey,action:'feedback',size:'flexible',theme:'light',appearance:'interaction-only',callback(value){token=value;update();if(!status.dataset.state)say('Ready when you are.');},'expired-callback'(){token='';update();if(!status.dataset.state)say('Please finish the quick spam check before sending.');},'error-callback'(){token='';ready=false;update();say('The spam check couldn’t load. Your message is still here. Please try again.','error');retry.hidden=false;return true;}});
  if(!token)say('Please finish the spam check before sending.');
 }catch(e){unavailable();}finally{loading=false;}
}
message.addEventListener('input',()=>message.setCustomValidity(''));email.addEventListener('input',()=>email.setCustomValidity(''));
retry.addEventListener('click',connect);
form.addEventListener('submit',async event=>{
 event.preventDefault();if(busy)return;
 message.setCustomValidity(message.value.trim()?'':'Please write a message first.');
 email.setCustomValidity(email.value.trim()&&!/^[^\s@<>,;:"\\]+@[^\s@<>,;:"\\]+\.[^\s@<>,;:"\\]+$/.test(email.value.trim())?'Please enter a complete email address, or leave it empty.':'');
 if(!form.reportValidity())return;
 if(!ready||!token){say('Please finish the spam check before sending.','error');return;}
 const payload={message:message.value.trim(),email:email.value.trim(),game:document.getElementById('game').value,website:document.getElementById('website').value,token};
 busy=true;update();say('Sending your message…');
 try{
  const {response,data}=await request('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  if(response.ok&&data.ok===true){form.reset();say('Thanks! Your message is on its way. We’re glad you stopped by.','success');}
  else{say(data.code==='verification'?'The spam check needs another try. Your message is still here.':data.code==='rate_limit'?'The message box is busy. Please wait a little and try again. Your message is still here.':'We couldn’t send your message. Everything you wrote is still here. Please try again.','error');}
 }catch(e){say('We couldn’t confirm that your message was sent. Everything you wrote is still here. Please check your connection before trying again.','error');}
 finally{busy=false;resetToken();}
});
connect();
})();
