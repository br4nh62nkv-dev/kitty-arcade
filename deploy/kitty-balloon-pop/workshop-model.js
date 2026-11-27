/* A no-pressure making activity. Designs and animation stay in memory. */
(function(root){
'use strict';
const COLORS=['blue','pink','yellow','teal','purple','orange'],SHAPES=['round','heart','star'],PATTERNS=['plain','dots','paw','stripe'];
class Workshop{
 constructor(){this.color='pink';this.shape='heart';this.pattern='paw';this.paused=false;this.made=0;this.popped=0;this.reset();}
 reset(){this.air=0;this.phase='making';this.held=false;this.heldTime=0;this.time=0;this.flight=0;this.burst=0;}
 choose(kind,value){if(this.paused||this.phase!=='making'||!['color','shape','pattern'].includes(kind)||!({color:COLORS,shape:SHAPES,pattern:PATTERNS}[kind]||[]).includes(value))return false;this[kind]=value;return true;}
 start(){if(this.paused||this.phase!=='making')return false;this.held=true;this.heldTime=0;return true;}
 stop(tap=false){if(tap&&this.held&&this.heldTime<.18)this.tap();this.held=false;}
 tap(){if(this.paused||this.phase!=='making')return false;this.air=Math.min(1,this.air+.14);return true;}
 release(){if(this.paused||this.phase!=='making'||this.air<.3)return false;this.stop();this.phase='floating';this.flight=0;this.made++;return true;}
 pop(){if(this.paused||this.phase!=='floating')return false;this.phase='popped';this.burst=1;this.popped++;return true;}
 advance(seconds,reduced=false){if(this.paused||!Number.isFinite(seconds)||seconds<=0)return;const dt=Math.min(.05,seconds);this.time+=dt;if(this.held){this.air=Math.min(1,this.air+dt*.38);this.heldTime+=dt;}if(this.phase==='floating'&&!reduced)this.flight+=dt;this.burst=Math.max(0,this.burst-dt*1.5);}
 snapshot(){return {color:this.color,shape:this.shape,pattern:this.pattern,air:this.air,phase:this.phase,held:this.held,time:this.time,flight:this.flight,burst:this.burst,made:this.made,popped:this.popped,paused:this.paused};}
}
const api={COLORS,SHAPES,PATTERNS,Workshop};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BalloonWorkshop=api;
})(typeof window!=='undefined'?window:globalThis);
