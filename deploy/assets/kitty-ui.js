/* Shared Home, sound, and pause helpers for every Kitty Arcade game. */
(function(){
'use strict';

/* ---------- Kid-safe touch: no accidental zoom, highlighting, or long-press menus ---------- */
var SCRIPT=document.currentScript;
var IS_HOME=!!(document.getElementById('grid')&&document.querySelector('.area-nav'));
(function kidSafe(){
  var root=document.documentElement;
  root.classList.add('ka-kidsafe',IS_HOME?'ka-homepage':'ka-gamepage');
  if(!document.getElementById('ka-kidsafe-style')){
    var st=document.createElement('style');st.id='ka-kidsafe-style';
    st.textContent=
      'html.ka-kidsafe{touch-action:pan-x pan-y;-webkit-text-size-adjust:100%;text-size-adjust:100%}'+
      'html.ka-kidsafe body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}'+
      'html.ka-kidsafe *{-webkit-tap-highlight-color:transparent}'+
      'html.ka-kidsafe img,html.ka-kidsafe svg,html.ka-kidsafe canvas,html.ka-kidsafe a{-webkit-user-drag:none;-webkit-touch-callout:none}'+
      'html.ka-kidsafe input,html.ka-kidsafe textarea,html.ka-kidsafe [contenteditable]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}'+
      'html.ka-gamepage,html.ka-gamepage body{overscroll-behavior:none}'+
      '.ka-update{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:500;display:flex;align-items:center;gap:10px;'+
        'min-height:56px;padding:12px 22px;border:0;border-radius:18px;background:#7357ec;color:#fff;font:900 17px/1.2 ui-rounded,system-ui,-apple-system,"Segoe UI",sans-serif;'+
        'box-shadow:0 5px 0 #4d39af,0 12px 30px #2c294d44;cursor:pointer;max-width:calc(100vw - 24px);text-align:center}'+
      '.ka-update:active{transform:translateX(-50%) translateY(3px);box-shadow:0 2px 0 #4d39af}'+
      '.ka-update svg{width:24px;height:24px;flex:none}';
    (document.head||root).appendChild(st);
  }
  function editable(t){return !!(t&&t.closest&&t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"]'));}
  function ownGestures(t){return !!(t&&t.closest&&t.closest('canvas,[data-ka-gestures]'));}
  ['gesturestart','gesturechange','gestureend'].forEach(function(n){
    document.addEventListener(n,function(e){e.preventDefault();},{passive:false});
  });
  function multi(e){if(e.touches&&e.touches.length>1&&!ownGestures(e.target))e.preventDefault();}
  document.addEventListener('touchstart',multi,{passive:false});
  document.addEventListener('touchmove',multi,{passive:false});
  document.addEventListener('dblclick',function(e){if(!editable(e.target))e.preventDefault();},{passive:false});
  document.addEventListener('contextmenu',function(e){if(!editable(e.target))e.preventDefault();});
  document.addEventListener('selectstart',function(e){if(!editable(e.target))e.preventDefault();});
  document.addEventListener('dragstart',function(e){if(!editable(e.target))e.preventDefault();});
})();

/* ---------- New-version check: a friendly refresh button on the homepage ---------- */
var VERSION_URL=(function(){try{return new URL('../version.json',SCRIPT&&SCRIPT.src||location.href).href;}catch(e){return '/version.json';}})();
var seenVersion=null,updateReady=false,lastCheck=0;
function showUpdate(){
  if(!IS_HOME||document.getElementById('ka-update'))return;
  var b=document.createElement('button');
  b.type='button';b.id='ka-update';b.className='ka-update';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 4a8 8 0 0 1 7.7 5.8l1.5-1.5 1.4 1.4-4 4-4-4 1.4-1.4 1.7 1.7A6 6 0 1 0 18 14h2a8 8 0 1 1-8-10z"/></svg><span>New games are ready! Tap to refresh</span>';
  b.addEventListener('click',function(){location.reload();});
  document.body.appendChild(b);
}
function checkVersion(force){
  var now=Date.now();
  if(!force&&now-lastCheck<20000)return;
  lastCheck=now;
  if(!window.fetch)return;
  fetch(VERSION_URL+(VERSION_URL.indexOf('?')<0?'?':'&')+'t='+now,{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(d){
    var v=d&&d.version;if(!v)return;
    if(seenVersion===null){seenVersion=v;return;}
    if(v!==seenVersion){updateReady=true;window.__kaUpdateReady=true;showUpdate();}
  }).catch(function(){});
}
window.KittyVersion={check:function(){checkVersion(true);},ready:function(){return updateReady;},url:VERSION_URL,seen:function(){return seenVersion;}};
checkVersion(true);
document.addEventListener('visibilitychange',function(){if(!document.hidden)checkVersion(false);});
window.addEventListener('pageshow',function(e){if(e.persisted)checkVersion(true);});
window.addEventListener('focus',function(){checkVersion(false);});
setInterval(function(){if(!document.hidden)checkVersion(true);},5*60*1000);
function homeHref(){
  var here=location.pathname||'';
  var id=null;
  var map={
    'kitty-rescue':'rescue','kitty-bakery':'bakery','kitty-balloon-pop':'balloons','kitty-car-wash':'carwash','color-kitty':'color','kitty-builder':'builder','kitty-racing':'racing','kitty-maze':'maze','kitty-catch':'catch','kitty-tower':'tower',
    'kitty-memory':'memory','kitty-dressup':'dressup','kitty-feed':'feed','wheres-kitty':'wheres','kitty-claw':'claw','kitty-dash':'dash','jetpack-kitty':'jetpack',
    'classic-yarn':'yarn','classic-pong':'pong','classic-blocks':'blocks',
    'classic-invaders':'invaders','classic-maze':'mazecat','classic-parade':'parade'
  };
  Object.keys(map).forEach(function(k){if(here.indexOf(k)>=0)id=map[k];});
  var hash='';
  if(window.KittyGames&&id)hash=KittyGames.homeHash(id)||'';
  var base='../index.html';
  if(here==='/'||here==='/index.html'||/\/$/.test(here)&&!id&&here.indexOf('color-kitty')<0&&here.indexOf('wheres-kitty')<0&&here.indexOf('kitty-')<0&&here.indexOf('classic-')<0) base='index.html';
  // Color Kitty / Where's Kitty used a root-relative home link
  if(here.indexOf('color-kitty')>=0||here.indexOf('wheres-kitty')>=0){
    if(here.charAt(0)==='/'&&here.indexOf('/color-kitty')===0||here.indexOf('/wheres-kitty')===0) base='/index.html';
  }
  return base+(hash||'');
}
function upgradeHomeLinks(){
  var href=homeHref();
  var nodes=document.querySelectorAll('nav a[href], header a.back, a.ka-home, a.home-link, nav a:first-child');
  for(var i=0;i<nodes.length;i++){
    var a=nodes[i];
    var t=(a.textContent||'').replace(/\s+/g,' ').trim();
    if(t.indexOf('Kitty Arcade')<0&&!a.classList.contains('ka-home')&&!a.classList.contains('back')&&!a.classList.contains('home-link'))continue;
    if(!a.classList.contains('home-link'))a.classList.add('ka-home');
    a.href=href;
    a.textContent='\u2190 Kitty Arcade';
  }
}
function toast(html){
  var el=document.getElementById('ka-toast');
  if(!el){
    el=document.createElement('div');
    el.id='ka-toast';el.className='ka-toast';el.setAttribute('role','status');
    document.body.appendChild(el);
  }
  el.innerHTML=html;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t=setTimeout(function(){el.classList.remove('show');},2800);
}
function bindPause(opts){
  opts=opts||{};
  var btn=opts.button||document.getElementById(opts.buttonId||'pause')||document.getElementById('pauseBtn')||document.querySelector('.pausebtn,.ka-pausebtn');
  function playing(){return opts.isPlaying?!!opts.isPlaying():false;}
  function paused(){return opts.isPaused?!!opts.isPaused():false;}
  function setLabel(){
    if(!btn)return;
    if(opts.hideWhenIdle&&!playing()&&!paused())btn.hidden=true;
    else if(btn)btn.hidden=false;
    btn.textContent=paused()?'Resume':'Pause';
    btn.setAttribute('aria-pressed',paused()?'true':'false');
  }
  function doPause(){if(!playing()||paused())return;if(opts.pause)opts.pause();setLabel();}
  function doResume(){if(!paused())return;if(opts.resume)opts.resume();setLabel();}
  function toggle(){if(!playing()&&!paused())return;if(paused())doResume();else doPause();}
  if(btn&&!btn.__kaPause){
    btn.__kaPause=1;
    btn.classList.add('ka-pausebtn');
    btn.addEventListener('click',function(e){e.preventDefault();toggle();});
  }
  if(!bindPause._keys){
    bindPause._keys=1;
    document.addEventListener('keydown',function(e){
      if(e.key!=='p'&&e.key!=='P'&&e.key!=='Escape')return;
      if(e.repeat)return;
      // Let already-handled classic engines skip? They also listen; Escape/P twice could toggle twice.
      if(window.__kaSkipPauseKey)return;
      e.preventDefault();toggle();
    });
    document.addEventListener('visibilitychange',function(){if(document.hidden)doPause();});
    window.addEventListener('blur',function(){doPause();});
    window.addEventListener('pagehide',doPause);
    window.addEventListener('pageshow',function(e){if(e.persisted)doPause();});
  }
  setLabel();
  return {pause:doPause,resume:doResume,toggle:toggle,refresh:setLabel};
}
function mount(){
  upgradeHomeLinks();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);
else mount();
window.KittyUI={homeHref:homeHref,mount:mount,toast:toast,bindPause:bindPause,upgradeHomeLinks:upgradeHomeLinks};
})();
