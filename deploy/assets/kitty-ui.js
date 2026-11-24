/* Shared Home, sound, and pause helpers for every Kitty Arcade game. */
(function(){
'use strict';
function homeHref(){
  var here=location.pathname||'';
  var id=null;
  var map={
    'kitty-rescue':'rescue','kitty-bakery':'bakery','kitty-balloon-pop':'balloons','kitty-car-wash':'carwash','color-kitty':'color','kitty-builder':'builder','kitty-racing':'racing','kitty-maze':'maze','kitty-catch':'catch','kitty-tower':'tower',
    'kitty-memory':'memory','kitty-dressup':'dressup','kitty-feed':'feed','wheres-kitty':'wheres','kitty-claw':'claw',
    'classic-yarn':'yarn','classic-pong':'pong','classic-blocks':'blocks',
    'classic-invaders':'invaders','classic-maze':'mazecat','classic-parade':'parade'
  };
  Object.keys(map).forEach(function(k){if(here.indexOf(k)>=0)id=map[k];});
  var hash='';
  if(window.KittyGames&&id)hash=KittyGames.homeHash(id);
  else if(here.indexOf('classic-')>=0)hash='#classic';
  var base='../index.html';
  if(here==='/'||here==='/index.html'||/\/$/.test(here)&&here.indexOf('color-kitty')<0&&here.indexOf('wheres-kitty')<0&&here.indexOf('kitty-')<0&&here.indexOf('classic-')<0) base='index.html';
  // Color Kitty / Where's Kitty used a root-relative home link
  if(here.indexOf('color-kitty')>=0||here.indexOf('wheres-kitty')>=0){
    if(here.charAt(0)==='/'&&here.indexOf('/color-kitty')===0||here.indexOf('/wheres-kitty')===0) base='/index.html';
  }
  return base+(hash||'');
}
function upgradeHomeLinks(){
  var href=homeHref();
  var nodes=document.querySelectorAll('nav a[href], header a.back, a.ka-home, nav a:first-child');
  for(var i=0;i<nodes.length;i++){
    var a=nodes[i];
    var t=(a.textContent||'').replace(/\s+/g,' ').trim();
    if(t.indexOf('Kitty Arcade')<0&&!a.classList.contains('ka-home')&&!a.classList.contains('back'))continue;
    a.classList.add('ka-home');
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
