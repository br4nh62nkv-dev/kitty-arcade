/* Kitty Arcade sound effects. Every sound is synthesized with Web Audio (no audio files, no licenses needed).
   Usage: KittySFX.play('good'). Mute setting is shared by all games via localStorage. */
(function(){
  'use strict';
  var KEY='kittyArcadeMuted';
  var ctx=null,master=null,unlocked=false,last={},listeners=[];
  var muted=false;
  try{muted=localStorage.getItem(KEY)==='1';}catch(e){}
  var script=document.currentScript;
  var autoTap=!(script&&script.getAttribute('data-autotap')==='off');

  function ensure(){
    if(ctx)return ctx;
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    try{ctx=new AC();master=ctx.createGain();master.gain.value=0.32;
      var comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;
      master.connect(comp);comp.connect(ctx.destination);}catch(e){ctx=null;}
    return ctx;
  }
  function unlock(){
    var c=ensure();if(!c)return;
    if((c.state==='suspended'||c.state==='interrupted')&&c.resume)c.resume().catch(function(){});
    if(!unlocked){try{var b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0);}catch(e){}unlocked=true;}
  }
  ['pointerdown','touchstart','touchend','mousedown','keydown','click'].forEach(function(ev){
    window.addEventListener(ev,unlock,{capture:true,passive:true});
  });

  // ---- tiny synth helpers ----
  function env(g,t,a,peak,d){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);}
  function tone(o){ // {type,f,f2,t,a,d,vol,filter}
    var c=ctx,t=c.currentTime+(o.at||0),osc=c.createOscillator(),g=c.createGain(),node=osc;
    osc.type=o.type||'sine';osc.frequency.setValueAtTime(o.f,t);
    if(o.f2)osc.frequency.exponentialRampToValueAtTime(o.f2,t+(o.glide||o.d||0.1));
    if(o.filter){var fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.filter;osc.connect(fl);node=fl;}
    node.connect(g);g.connect(master);env(g,t,o.a||0.005,o.vol||0.2,o.d||0.12);
    osc.start(t);osc.stop(t+(o.a||0.005)+(o.d||0.12)+0.05);
    return osc;
  }
  var noiseBuf=null;
  function noise(o){ // {at,d,vol,type,freq,freq2,q}
    var c=ctx,t=c.currentTime+(o.at||0);
    if(!noiseBuf){noiseBuf=c.createBuffer(1,c.sampleRate*1,c.sampleRate);var d=noiseBuf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
    var s=c.createBufferSource();s.buffer=noiseBuf;
    var f=c.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.freq||1200,t);if(o.freq2)f.frequency.exponentialRampToValueAtTime(o.freq2,t+o.d);f.Q.value=o.q||1;
    var g=c.createGain();s.connect(f);f.connect(g);g.connect(master);env(g,t,o.a||0.004,o.vol||0.2,o.d||0.15);
    s.start(t,Math.random()*0.5);s.stop(t+(o.a||0.004)+o.d+0.05);
  }
  var NOTES={C5:523.25,D5:587.33,E5:659.25,G5:783.99,A5:880,C6:1046.5,E6:1318.5,G6:1568};

  var SOUNDS={
    tap:function(){tone({type:'sine',f:700,f2:520,d:0.07,vol:0.14});},
    click:function(){tone({type:'triangle',f:900,f2:700,d:0.05,vol:0.12});},
    flip:function(){noise({type:'bandpass',freq:2600,freq2:1200,q:0.8,d:0.08,vol:0.22});tone({type:'sine',f:420,f2:640,d:0.07,vol:0.06,at:0.01});},
    good:function(){tone({type:'triangle',f:NOTES.A5,d:0.12,vol:0.18});tone({type:'triangle',f:NOTES.E6,d:0.2,vol:0.16,at:0.09});tone({type:'sine',f:NOTES.A5*3,d:0.15,vol:0.03,at:0.09});},
    match:function(){[NOTES.C5,NOTES.E5,NOTES.G5].forEach(function(f,i){tone({type:'triangle',f:f*1.5,d:0.16,vol:0.15,at:i*0.07});});},
    oops:function(){tone({type:'triangle',f:392,f2:262,glide:0.25,d:0.28,vol:0.16,filter:1200});tone({type:'sine',f:196,f2:147,glide:0.25,d:0.26,vol:0.08,at:0.02});},
    tick:function(){tone({type:'square',f:1100,d:0.035,vol:0.05,filter:2500});},
    tickFinal:function(){tone({type:'square',f:1480,d:0.06,vol:0.07,filter:3000});tone({type:'sine',f:740,d:0.08,vol:0.06});},
    step:function(){tone({type:'sine',f:520,f2:600,d:0.04,vol:0.05});},
    meow:function(){ // a cute chirpy "mrr-ow"
      var c=ctx,t=c.currentTime;
      [0,0.22].forEach(function(off,k){
        var o=c.createOscillator(),f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();
        o.type='sawtooth';var b=k?620:540;
        o.frequency.setValueAtTime(b,t+off);o.frequency.exponentialRampToValueAtTime(b*1.55,t+off+0.09);o.frequency.exponentialRampToValueAtTime(b*1.05,t+off+(k?0.32:0.18));
        lfo.frequency.value=28;lg.gain.value=b*0.02;lfo.connect(lg);lg.connect(o.frequency);
        f1.type='bandpass';f1.frequency.setValueAtTime(900,t+off);f1.frequency.linearRampToValueAtTime(1600,t+off+0.1);f1.Q.value=3;
        f2.type='lowpass';f2.frequency.value=3200;
        o.connect(f1);f1.connect(f2);f2.connect(g);g.connect(master);
        var d=k?0.32:0.17;env(g,t+off,0.02,0.22,d);
        o.start(t+off);lfo.start(t+off);o.stop(t+off+d+0.08);lfo.stop(t+off+d+0.08);
      });
    },
    fanfare:function(){
      var seq=[NOTES.C5,NOTES.E5,NOTES.G5,NOTES.C6];
      seq.forEach(function(f,i){tone({type:'triangle',f:f,d:0.13,vol:0.17,at:i*0.11});tone({type:'square',f:f,d:0.1,vol:0.025,at:i*0.11,filter:2200});});
      [NOTES.C5,NOTES.E5,NOTES.G5,NOTES.C6].forEach(function(f){tone({type:'triangle',f:f,a:0.02,d:0.7,vol:0.09,at:0.48});});
      tone({type:'sine',f:NOTES.G6,d:0.3,vol:0.04,at:0.5});
    },
    whoosh:function(){noise({type:'bandpass',freq:500,freq2:2800,q:1.2,a:0.05,d:0.45,vol:0.06});},
    pop:function(){
      noise({type:'bandpass',freq:700+Math.random()*900,freq2:250,q:0.7,d:0.35,vol:0.22});
      tone({type:'sine',f:150,f2:55,d:0.18,vol:0.16});
      noise({type:'highpass',freq:5000,d:0.25,vol:0.05,at:0.05});
    },
    sparkle:function(){for(var i=0;i<4;i++)tone({type:'sine',f:1800+Math.random()*1400,d:0.09,vol:0.04,at:i*0.06});}
  };
  var GAP={pop:0.12,tick:0.05,tap:0.04,flip:0.04,sparkle:0.15};

  function play(name){
    if(muted||!SOUNDS[name])return;
    var c=ensure();if(!c)return;
    if(c.state==='suspended'||c.state==='interrupted'){if(c.resume)c.resume().catch(function(){});}
    var now=c.currentTime,gap=GAP[name]||0.03;
    if(last[name]&&now-last[name]<gap)return;last[name]=now;
    try{SOUNDS[name]();}catch(e){}
  }
  function setMuted(m){
    muted=!!m;try{localStorage.setItem(KEY,muted?'1':'0');}catch(e){}
    if(!muted){unlock();}
    listeners.forEach(function(fn){try{fn(muted);}catch(e){}});
    syncButtons();
  }
  window.addEventListener('storage',function(e){if(e.key===KEY){muted=e.newValue==='1';listeners.forEach(function(fn){fn(muted);});syncButtons();}});

  // A page restored from Back/Forward cache can have missed storage events.
  window.addEventListener('pageshow',function(e){if(!e.persisted)return;
    try{muted=localStorage.getItem(KEY)==='1';}catch(err){}
    listeners.forEach(function(fn){try{fn(muted);}catch(err){}});syncButtons();
  });

  // ---- shared mute button (drawn SVG speaker + text label) ----
  var ICON_ON='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  var ICON_OFF='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/></svg>';
  function syncButtons(){
    var bs=document.querySelectorAll('[data-sfx-toggle]');
    for(var i=0;i<bs.length;i++){var b=bs[i];
      b.innerHTML=(muted?ICON_OFF:ICON_ON)+'<span class="sfx-label">'+(muted?'Sound off':'Sound on')+'</span>';
      b.setAttribute('aria-pressed',String(!muted));b.setAttribute('aria-label',muted?'Sound is off. Tap to turn sound on':'Sound is on. Tap to turn sound off');
      b.classList.toggle('is-muted',muted);}
  }
  function injectCSS(){
    if(document.getElementById('sfx-css'))return;
    var s=document.createElement('style');s.id='sfx-css';
    s.textContent='[data-sfx-toggle]{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 14px;border-radius:15px;background:#fff;color:#3b3570;border:2px solid #e4eaf5;box-shadow:0 3px 12px #10243c22;font:800 14px ui-rounded,system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}[data-sfx-toggle].is-muted{color:#8a86a3;background:#f4f3fa}[data-sfx-toggle]:active{transform:translateY(2px)}[data-sfx-toggle] svg{flex:none}';
    document.head.appendChild(s);
  }
  function wire(){
    injectCSS();
    var bs=document.querySelectorAll('[data-sfx-toggle]');
    for(var i=0;i<bs.length;i++){if(bs[i].__sfx)continue;bs[i].__sfx=1;bs[i].setAttribute('data-nosfx','');
      bs[i].addEventListener('click',function(e){e.preventDefault();setMuted(!muted);if(!muted)play('click');});}
    syncButtons();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();

  // Gentle click sound on buttons and links (games can opt out with data-nosfx on an element or a parent).
  if(autoTap)document.addEventListener('click',function(e){
    var el=e.target&&e.target.closest&&e.target.closest('button,a,[role=button]');
    if(!el||el.closest('[data-nosfx]'))return;play('tap');
  },true);

  window.KittySFX={play:play,isMuted:function(){return muted;},setMuted:setMuted,toggle:function(){setMuted(!muted);},
    onChange:function(fn){listeners.push(fn);},wire:wire,unlock:unlock,sounds:Object.keys(SOUNDS),
    _state:function(){return {ctx:ctx?ctx.state:'none',muted:muted,unlocked:unlocked};}};
})();
