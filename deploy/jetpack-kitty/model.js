/* Jetpack Kitty game rules. Pure logic with no drawing, so it can be tested in Node.
   Units are logical pixels on a 270 x 480 playfield and seconds. */
(function(root){
'use strict';

var W=270, H=480;
var GOAL=15;
var KITTY_X=62;            // kitty centre, fixed on screen
var FLOOR_Y=384;           // rooftops: kitty bumps here
var HIT={l:-14,r:15,t:-15,b:18}; // generous hitbox around the kitty centre (sprite is 64x64)

// Shapes measured from the art atlas (see tools/jetpack_kitty_art/build_art.py).
var POST_W=54, BOX_W=44;
var HANG_POLE=[20,34], STAND_POLE=[18,36], PLAT_H=31, STAND_PLAT_H=26;

var TUNING={
  kids:  {hearts:3, gravity:520, boost:-190, maxFall:240, speed:58, speedStep:1.2, speedMax:92,  gap:172, gapStep:1.5, gapMin:142, spacing:150, drift:60, invuln:1.6},
  grown: {hearts:1, gravity:640, boost:-215, maxFall:300, speed:74, speedStep:1.5, speedMax:112, gap:150, gapStep:1.2, gapMin:132, spacing:140, drift:80, invuln:0}
};

function rng(seed){
  var a=(seed>>>0)||1;
  return function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
}

function create(opts){
  opts=opts||{};
  var mode=opts.mode==='endless'?'endless':'goal';
  var grown=!!opts.grown;
  var T=grown?TUNING.grown:TUNING.kids;
  var rand=rng(opts.seed==null?(Date.now()&0xffffffff):opts.seed);
  var s={
    W:W,H:H,GOAL:GOAL,KITTY_X:KITTY_X,FLOOR_Y:FLOOR_Y,
    mode:mode,grown:grown,tuning:T,
    phase:'ready',        // ready -> flying -> (crashing -> over) | (landing -> won)
    t:0,phaseT:0,
    kitty:{x:KITTY_X,y:236,vy:0,tilt:0,boostT:0,bumpT:0,invuln:0},
    hearts:T.hearts,maxHearts:T.hearts,
    passed:0,fish:0,score:0,
    scroll:0,speed:T.speed,
    obstacles:[],bed:null,
    nextKind:0,lastCenter:236,spawned:0
  };

  function curGap(){return Math.max(T.gapMin,T.gap-T.gapStep*(mode==='endless'?s.passed:Math.min(s.passed,4)));}
  function curSpeed(){
    var n=mode==='endless'?s.passed:Math.min(s.passed,GOAL)*0.5; // goal mode only speeds up a little
    return Math.min(T.speedMax,T.speed+T.speedStep*n);
  }

  function spawn(x){
    var gap=curGap();
    var c;
    if(s.spawned===0)c=236;
    else{
      c=s.lastCenter+(rand()*2-1)*T.drift;
      var lo=60+gap/2, hi=FLOOR_Y-14-gap/2;
      c=Math.max(lo,Math.min(hi,c));
    }
    s.lastCenter=c;
    var kind=(s.spawned%3===2)?'box':'post';
    var w=kind==='box'?BOX_W:POST_W;
    var o={x:x,w:w,kind:kind,gapTop:Math.round(c-gap/2),gapBot:Math.round(c+gap/2),passed:false,id:s.spawned,fish:null};
    // A fish treat in a little over half the gaps (never in the very first one).
    if(s.spawned>0&&rand()<0.58){
      o.fish={x:x+w/2,y:Math.round(c+(rand()*2-1)*Math.min(40,gap/2-30)),taken:false,bob:rand()*6.28};
    }
    s.obstacles.push(o);
    s.spawned++;
  }

  function rects(o){
    // Solid parts only. Dangling yarn toys are decoration and never bump.
    var r=[];
    if(o.kind==='box'){
      r.push([o.x+2,-999,o.x+o.w-2,o.gapTop]);
      r.push([o.x+2,o.gapBot,o.x+o.w-2,999]);
    }else{
      r.push([o.x+HANG_POLE[0],-999,o.x+HANG_POLE[1],o.gapTop-PLAT_H]);
      r.push([o.x+2,o.gapTop-PLAT_H+4,o.x+o.w-2,o.gapTop]);
      r.push([o.x+2,o.gapBot+2,o.x+o.w-2,o.gapBot+STAND_PLAT_H]);
      r.push([o.x+STAND_POLE[0],o.gapBot+STAND_PLAT_H,o.x+STAND_POLE[1],999]);
    }
    return r;
  }

  function hits(k){
    var l=k.x+HIT.l,rr=k.x+HIT.r,t=k.y+HIT.t,b=k.y+HIT.b;
    for(var i=0;i<s.obstacles.length;i++){
      var rs=rects(s.obstacles[i]);
      for(var j=0;j<rs.length;j++){var q=rs[j];if(rr>q[0]&&l<q[2]&&b>q[1]&&t<q[3])return true;}
    }
    return false;
  }

  function bump(ev,fromFloor){
    var k=s.kitty;
    if(k.invuln>0||s.phase!=='flying')return;
    s.hearts=Math.max(0,s.hearts-1);
    k.bumpT=0.55;
    ev.push({type:'bump',hearts:s.hearts});
    if(s.hearts<=0){
      s.phase='crashing';s.phaseT=0;k.vy=fromFloor?-120:-60;
      return;
    }
    k.invuln=T.invuln;
    k.vy=fromFloor?-230:Math.min(k.vy,-120);
  }

  function boost(){
    var ev=[];
    if(s.phase==='ready'){s.phase='flying';s.phaseT=0;}
    if(s.phase!=='flying')return ev;
    s.kitty.vy=T.boost;s.kitty.boostT=0.28;
    ev.push({type:'boost'});
    return ev;
  }

  function step(dt){
    var ev=[],k=s.kitty;
    s.t+=dt;s.phaseT+=dt;
    k.boostT=Math.max(0,k.boostT-dt);k.bumpT=Math.max(0,k.bumpT-dt);k.invuln=Math.max(0,k.invuln-dt);
    if(s.phase==='ready'){
      // Hover gently until the first tap: kitty never starts falling on its own.
      k.y=236+Math.sin(s.t*3)*6;k.vy=0;k.tilt=0;
      s.scroll+=dt*20;
      return ev;
    }
    if(s.phase==='won'||s.phase==='over')return ev;

    if(s.phase==='landing'){
      var b=s.bed,tx=b.x+b.w/2,ty=b.y-6;
      var f=Math.min(1,dt*3);
      k.x+=(tx-k.x)*f;k.y+=(ty-k.y)*f;k.vy=0;k.tilt*=0.9;
      if(s.phaseT>1.3){s.phase='won';s.phaseT=0;ev.push({type:'win',fish:s.fish});}
      return ev;
    }

    // Physics
    k.vy=Math.min(T.maxFall,k.vy+T.gravity*dt);
    k.y+=k.vy*dt;
    k.tilt=Math.max(-0.35,Math.min(0.5,k.vy/520));
    if(k.y+HIT.t<4){k.y=4-HIT.t;if(k.vy<0)k.vy=0;}

    if(s.phase==='crashing'){
      if(k.y+HIT.b>FLOOR_Y){k.y=FLOOR_Y-HIT.b;k.vy=0;}
      if(s.phaseT>1.0){s.phase='over';s.phaseT=0;ev.push({type:'over',score:s.score,passed:s.passed,fish:s.fish});}
      return ev;
    }

    // Scroll the world
    s.speed=curSpeed();
    var dx=s.speed*dt;
    s.scroll+=dx;
    for(var i=0;i<s.obstacles.length;i++){var o=s.obstacles[i];o.x-=dx;if(o.fish)o.fish.x-=dx;}
    if(s.bed)s.bed.x-=dx;
    while(s.obstacles.length&&s.obstacles[0].x+s.obstacles[0].w<-20)s.obstacles.shift();

    var goalDone=mode==='goal'&&s.spawned>=GOAL;
    var last=s.obstacles[s.obstacles.length-1];
    if(!goalDone&&(!last||last.x<W-T.spacing))spawn(last?last.x+T.spacing:W+30);
    if(mode==='goal'&&goalDone&&!s.bed&&last&&last.x<W-T.spacing){
      // The cozy bed waits on top of a short cat tree after the 15th gap.
      s.bed={x:last.x+T.spacing+10,y:300,w:57,h:38};
    }

    // Passing gaps and grabbing treats
    for(i=0;i<s.obstacles.length;i++){
      o=s.obstacles[i];
      if(!o.passed&&o.x+o.w<k.x+HIT.l){
        o.passed=true;s.passed++;s.score++;
        ev.push({type:'pass',passed:s.passed});
      }
      var fsh=o.fish;
      if(fsh&&!fsh.taken){
        var ddx=fsh.x-k.x,ddy=fsh.y-(k.y+2);
        if(ddx*ddx+ddy*ddy<22*22){fsh.taken=true;s.fish++;s.score+=2;ev.push({type:'fish',fish:s.fish});}
      }
    }

    // Bumps
    if(k.y+HIT.b>FLOOR_Y){
      k.y=FLOOR_Y-HIT.b;
      if(k.invuln>0)k.vy=Math.min(k.vy,-160);else bump(ev,true);
    }else if(hits(k))bump(ev,false);

    // Arrive at the bed
    if(s.bed&&s.phase==='flying'&&s.bed.x+s.bed.w/2<=k.x+70){s.phase='landing';s.phaseT=0;k.invuln=0;ev.push({type:'land'});}
    return ev;
  }

  return {
    state:s,boost:boost,step:step,rects:rects,
    // Test helpers: used by automated checks only.
    _test:{
      setPassed:function(n){s.passed=n;s.score=n;s.spawned=Math.max(s.spawned,n);},
      clear:function(){s.obstacles=[];},
      forceBump:function(){var ev=[];s.kitty.invuln=0;bump(ev,false);return ev;},
      rng:rand
    }
  };
}

var api={create:create,TUNING:TUNING,GOAL:GOAL,W:W,H:H,FLOOR_Y:FLOOR_Y,KITTY_X:KITTY_X,HIT:HIT};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.JetpackModel=api;
})(this);
