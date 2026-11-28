/* Optional activity helpers. Existing Arcade options and storage stay in control. */
(function(root){'use strict';
const MAX=1000000,storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
function readBest(raw){if(raw===null)return {value:0,protected:false};if(typeof raw!=='string'||!/^\d{1,7}$/.test(raw)||Number(raw)>MAX)return {value:0,protected:true};return {value:Number(raw),protected:false};}
class Best{
 constructor(key,io=storage){this.key=key;this.io=io;this.value=0;this.protected=false;this.blocked=false;try{Object.assign(this,readBest(io.getItem(key)));}catch(e){this.blocked=true;}}
 add(score){if(!Number.isSafeInteger(score)||score<0||score>MAX)return false;let improved=score>this.value&&!this.protected;let known=false;this.value=Math.max(this.value,score);if(this.protected)return false;try{const saved=readBest(this.io.getItem(this.key));if(saved.protected){this.protected=true;return false;}known=true;improved=improved&&score>saved.value;this.value=Math.max(this.value,saved.value);if(this.value>saved.value)this.io.setItem(this.key,String(this.value));this.blocked=false;}catch(e){this.blocked=true;if(!known)improved=false;}return improved;}
 snapshot(){return {value:this.value,protected:this.protected,blocked:this.blocked};}
}
class Yard{
 constructor(key,io=storage){this.key=key;this.io=io;this.theme='garden';this.protected=false;this.blocked=false;try{const r=this.read(io.getItem(key));this.theme=r.theme;this.protected=r.protected;}catch(e){this.blocked=true;}}
 read(raw){if(raw===null)return {theme:'garden',protected:false};try{if(typeof raw!=='string'||raw.length>512)throw Error();const s=JSON.parse(raw);if(!s||s.version!==1||!['garden','party'].includes(s.theme)||Object.keys(s).some(k=>!['version','theme'].includes(k)))throw Error();return {theme:s.theme,protected:false};}catch(e){return {theme:'garden',protected:true};}}
 set(theme){if(!['garden','party'].includes(theme))return false;this.theme=theme;if(this.protected)return true;try{if(this.read(this.io.getItem(this.key)).protected){this.protected=true;return true;}this.io.setItem(this.key,JSON.stringify({version:1,theme}));this.blocked=false;}catch(e){this.blocked=true;}return true;}
 snapshot(){return {theme:this.theme,protected:this.protected,blocked:this.blocked};}
}
function dialog({A,id,button,onOpen}){const d=document.getElementById(id),trigger=document.getElementById(button);let playing=false;A.canvas.tabIndex=0;
 trigger.onclick=()=>{playing=A.state==='play';if(playing)A.pause();A.keys={};onOpen();d.showModal();};
 d.addEventListener('close',()=>{(A.state==='play'?A.canvas:document.getElementById(A.state==='paused'?'pause':button)).focus({preventScroll:true});});
 window.addEventListener('keydown',e=>{if(d.open||e.target.closest?.('#'+button)&&[' ','Enter'].includes(e.key))e.stopImmediatePropagation();},true);
 return {close(resume=false){d.close();if(resume&&playing)A.resume();if(A.state==='play')A.canvas.focus({preventScroll:true});},play(fn){d.close();A.keys={};fn();A.canvas.focus({preventScroll:true});},open:()=>d.open};
}
function markButtons(){document.querySelectorAll('#overlay button').forEach(b=>b.dataset.activityAction='');}
function finish(A,title,buttons,detail=''){if(A.state!=='play')return;A.state='over';A.keys={};document.getElementById('pause').textContent='Pause';A.hud();A.sfx(A.score?'fanfare':'good');const ov=document.getElementById('overlay');ov.replaceChildren();const h=document.createElement('h2'),p=document.createElement('p'),row=document.createElement('div');h.textContent=title;p.textContent='Score '+A.score+' · Best '+A.best()+(detail?' · '+detail:'');row.className='row';for(const item of buttons){const b=document.createElement('button');b.type='button';b.textContent=item.label;b.onclick=item.fn;row.append(b);}ov.append(h,p,row);ov.classList.remove('hidden');markButtons();row.firstElementChild.focus({preventScroll:true});}
if(typeof window!=='undefined')window.addEventListener('keydown',e=>{if(e.target.closest?.('[data-activity-action]')&&[' ','Enter'].includes(e.key))e.stopImmediatePropagation();},true);
const api={MAX,Best,Yard,readBest,dialog,finish,markButtons};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ClassicActivities=api;
})(typeof window!=='undefined'?window:globalThis);
