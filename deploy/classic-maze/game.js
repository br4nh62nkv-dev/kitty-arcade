(function(){
var MAPS=[
  [
   "###################",
   "#........#........#",
   "#O##.###.#.###.##O#",
   "#.................#",
   "#.##.#.#####.#.##.#",
   "#....#...#...#....#",
   "####.###.#.###.####",
   "   #.#.......#.#   ",
   "####.#.##-##.#.####",
   "    ...#GGG#...    ",
   "####.#.#####.#.####",
   "   #.#.......#.#   ",
   "####.#.#####.#.####",
   "#........#........#",
   "#.##.###.#.###.##.#",
   "#O.#.....C.....#.O#",
   "##.#.#.#####.#.#.##",
   "#....#...#...#....#",
   "#.######.#.######.#",
   "#.................#",
   "###################"
  ],[
   "###################",
   "#......#...#......#",
   "#O####.#.#.#.####O#",
   "#..............#..#",
   "#.###.#####.###.#.#",
   "#.#.....#.....#...#",
   "####.##.#.#.##.####",
   "   #.#.......#.#   ",
   "####.#.##-##.#.####",
   "    ...#GGG#...    ",
   "####.#.#####.#.####",
   "   #.#.......#.#   ",
   "####.##.#.#.##.####",
   "#.#...............#",
   "#.###.#.###.#.##.##",
   "#O....#..C..#....O#",
   "##.##.#####.##.#.##",
   "#....#.......#....#",
   "#.####.#.#.#.####.#",
   "#.................#",
   "###################"
  ],[
   "###################",
   "#.#.............#.#",
   "#O#.###.#.#.###.#O#",
   "#.....#.....#.....#",
   "###.#.###.###.#.###",
   "#...#.........#...#",
   "####...#.#.#...####",
   "   #.#.......#.#   ",
   "####.#.##-##.#.####",
   "    ...#GGG#...    ",
   "####.#.#####.#.####",
   "   #.#.......#.#   ",
   "####...#.#.#...####",
   "#...#.........#...#",
   "###.#.###.###.#.###",
   "#O....#..C..#....O#",
   "#.###.......###.#.#",
   "#.....###.###.....#",
   "#.##....#....##.#.#",
   "#.................#",
   "###################"
  ],[
   "###################",
   "#........#........#",
   "#O#.####.#.####.#O#",
   "#.#.............#.#",
   "#.###.#.#.#.#.###.#",
   "#.....#.....#.....#",
   "######.#.#.#.######",
   "   #.#.......#.#   ",
   "####.#.##-##.#.####",
   "    ...#GGG#...    ",
   "####.#.#####.#.####",
   "   #.#.......#.#   ",
   "######.#.#.#.######",
   "#.....#.....#.....#",
   "#.###.#.###.#.###.#",
   "#O#......C......#O#",
   "#.#.###########.#.#",
   "#.......#.........#",
   "#.###.#.#.#.#.###.#",
   "#.................#",
   "###################"
  ]
];
var lessonMode=false,lessonChoice='fish',lesson=null,lessonRecord=false;
var MAP=MAPS[0];
var T=18,C=19,R=21,OY=22,W=C*T,H=R*T+OY,A,grid,cat,dogs,left,lives,lvl,power,combo,msgT,deadT;
var DIRS={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
var DC=['#b5793f','#5b5560','#e0c79a'];
function wall(x,y){if(x<0||x>=C)return false;if(y<0||y>=R)return true;var ch=grid[y][x];return ch==='#'||ch==='-';}
function wallFor(x,y,dog){x=(x+C)%C;if(dog&&grid[y]&&grid[y][x]==='-')return !(dog.home||dog.eaten);return wall(x,y);}
function load(){MAP=MAPS[(lvl-1)%MAPS.length];grid=MAP.map(function(r){return r.split('');});left=0;grid.forEach(function(r){r.forEach(function(ch){if(ch==='.'||ch==='O')left++;});});}
function place(){cat={x:9,y:15,d:[0,0],nd:[-1,0],t:0};
  dogs=[{x:9,y:7,d:[-1,0],home:false,wait:0},{x:8,y:9,d:[1,0],home:true,wait:3},{x:10,y:9,d:[-1,0],home:true,wait:6}].map(function(d,i){d.t=0;d.col=DC[i];d.eaten=false;d.i=i;return d;});
  power=0;deadT=0;msgT=1.5;}
function reset(){if(lessonMode&&window.MazeLessons){lesson=new MazeLessons.Game(lessonChoice);lessonRecord=false;return;}lesson=null;lives=3;lvl=1;load();place();}
function catSpeed(){return 5;}function dogSpeed(d){return d.eaten?10:(power>0?2.8:Math.min(4.7,3.6+lvl*0.3));}
function canGo(v){return (v[0]||v[1])&&!wall((cat.x+v[0]+C)%C,cat.y+v[1]);}
function stepCat(dt){
  if(cat.d[0]||cat.d[1]){
    if((cat.nd[0]||cat.nd[1])&&cat.nd[0]===-cat.d[0]&&cat.nd[1]===-cat.d[1]){cat.x=(cat.x+cat.d[0]+C)%C;cat.y+=cat.d[1];cat.t=1-cat.t;cat.d=cat.nd.slice();}
    cat.t+=dt*catSpeed();if(cat.t<1)return;
    cat.t-=1;cat.x=(cat.x+cat.d[0]+C)%C;cat.y+=cat.d[1];var c0=cat;eat();if(cat!==c0)return;
  }else cat.t=0;
  if(canGo(cat.nd))cat.d=cat.nd.slice();else if(!canGo(cat.d)){cat.d=[0,0];cat.t=0;}
}
function eat(){var ch=grid[cat.y][cat.x];if(ch==='.'){grid[cat.y][cat.x]=' ';left--;A.add(10);if(left%2)A.sfx('tick');}
  else if(ch==='O'){grid[cat.y][cat.x]=' ';left--;A.add(50);power=7-Math.min(lvl,4);combo=200;A.sfx('sparkle');dogs.forEach(function(d){if(!d.home&&!d.eaten)d.d=[-d.d[0],-d.d[1]];});}
  if(left<=0){lvl++;A.add(500);A.sfx('fanfare');load();place();A.hud();}}
function chooseDir(d){
  var opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(function(v){if(v[0]===-d.d[0]&&v[1]===-d.d[1]&&(d.d[0]||d.d[1]))return false;return !wallFor(d.x+v[0],d.y+v[1],d);});
  if(!opts.length)opts=[[-d.d[0],-d.d[1]]];
  var tx,ty;if(d.eaten){tx=9;ty=9;}else if(power>0){tx=cat.x;ty=cat.y;
    opts.sort(function(a,b){return dist(d.x+b[0],d.y+b[1],tx,ty)-dist(d.x+a[0],d.y+a[1],tx,ty);});if(Math.random()<0.4)return opts[Math.floor(Math.random()*opts.length)];return opts[0];}
  else{tx=cat.x;ty=cat.y;if(d.i===1){tx+=cat.d[0]*4;ty+=cat.d[1]*4;}if(d.i===2&&dist(d.x,d.y,cat.x,cat.y)<36){tx=0;ty=R;}}
  if(!d.eaten&&Math.random()<0.12)return opts[Math.floor(Math.random()*opts.length)];
  opts.sort(function(a,b){return dist(d.x+a[0],d.y+a[1],tx,ty)-dist(d.x+b[0],d.y+b[1],tx,ty);});return opts[0];}
function dist(a,b,c,e){return (a-c)*(a-c)+(b-e)*(b-e);}
function stepDog(d,dt){
  if(d.home&&d.wait>0){d.wait-=dt;return;}
  d.t+=dt*dogSpeed(d);
  while(d.t>=1){d.t-=1;d.x=(d.x+d.d[0]+C)%C;d.y+=d.d[1];
    if(d.home&&d.y<=7)d.home=false;
    if(d.eaten&&d.x===9&&d.y===9){d.eaten=false;d.home=true;d.wait=1;}
    if(d.home)d.d=d.x<9?[1,0]:d.x>9?[-1,0]:[0,-1];else d.d=chooseDir(d);}
}
function update(dt){
  if(lesson){for(var key in DIRS)if(A.keys[key])lesson.turn(DIRS[key]);lesson.advance(dt);for(const event of lesson.drain()){if(event==='treat')A.sfx('tick');else if(event==='fish')A.sfx('sparkle');else if(event==='chase')A.sfx('good');else if(event==='bump')A.sfx('step');}if(lesson.score!==A.score){lessonRecord=MazeActivities.best().add(lesson.score)||lessonRecord;A.score=lesson.score;A.hud();}if(lesson.phase==='won')endLesson();return;}
  if(msgT>0){msgT-=dt;return;}
  if(deadT>0){deadT-=dt;if(deadT<=0){if(lives<=0){A.over('The dogs caught you');return;}place();}return;}
  for(var k in DIRS)if(A.keys[k])cat.nd=DIRS[k];
  if(power>0)power-=dt;
  stepCat(dt);dogs.forEach(function(d){stepDog(d,dt);});
  var cx=pos(cat).x,cy=pos(cat).y;
  dogs.forEach(function(d){var p=pos(d);if(Math.abs(p.x-cx)<T*0.7&&Math.abs(p.y-cy)<T*0.7&&!d.eaten){
    if(power>0&&!d.home){d.eaten=true;A.add(combo);combo*=2;A.sfx('good');}
    else if(!d.home||d.wait<=0){if(deadT<=0){lives--;deadT=1.6;A.sfx('oops');A.hud();}}}});
}
function pos(o){var t=Math.min(1,o.t||0);return {x:(o.x+o.d[0]*t)*T+T/2,y:(o.y+o.d[1]*t)*T+T/2+OY};}
function dog(c,x,y,col,scared,eaten,blink){c.save();c.translate(x,y);
  if(!eaten){c.fillStyle=scared?(blink?'#fff':'#5b7cff'):col;
    c.beginPath();c.ellipse(-7,-1,3.5,6,0.3,0,7);c.ellipse(7,-1,3.5,6,-0.3,0,7);c.fill();
    c.beginPath();c.arc(0,0,7.5,0,7);c.fill();c.fillStyle=scared?'#dfe6ff':'#f3e3cc';c.beginPath();c.ellipse(0,3.5,4.5,3.5,0,0,7);c.fill();}
  c.fillStyle='#fff';c.beginPath();c.arc(-3,-2,2.4,0,7);c.arc(3,-2,2.4,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(-3,-2,1.2,0,7);c.arc(3,-2,1.2,0,7);c.fill();
  if(!eaten){c.beginPath();c.arc(0,2,1.8,0,7);c.fill();}c.restore();}
function fish(c,x,y,s){c.save();c.translate(x,y);c.fillStyle='#ffb86b';c.beginPath();c.ellipse(-1,0,s,s*0.6,0,0,7);c.fill();c.beginPath();c.moveTo(s-2,0);c.lineTo(s+4,-s*0.6);c.lineTo(s+4,s*0.6);c.closePath();c.fill();c.fillStyle='#2a2140';c.beginPath();c.arc(-s*0.5,-1,1.3,0,7);c.fill();c.restore();}
function draw(c){if(lesson&&window.MazeLessonArt){MazeLessonArt.practice(c,lesson,dog);return;}c.fillStyle='#1a1638';c.fillRect(0,0,W,H);
  for(var y=0;y<R;y++)for(var x=0;x<C;x++){var ch=grid[y][x],X=x*T,Y=y*T+OY;
    if(ch==='#'&&window.MazeLessonArt){MazeLessonArt.wall(c,X,Y,T);}else if(ch==='#'){c.fillStyle='#6f5bd6';KRR(c,X+1,Y+1,T-2,T-2,5);c.fill();c.fillStyle='#8f7cf0';c.fillRect(X+4,Y+3,T-8,3);}
    else if(ch==='-'){c.fillStyle='#ffb3c8';c.fillRect(X,Y+T/2-2,T,4);}
    else if(ch==='.'){c.fillStyle='#ffe27d';c.beginPath();c.arc(X+T/2,Y+T/2,2.6,0,7);c.fill();}
    else if(ch==='O'){fish(c,X+T/2-1,Y+T/2,5+Math.sin(A.t*6)*0.8);}}
  c.fillStyle='#fff';c.font='bold 13px system-ui';c.textAlign='left';c.fillText('Level '+lvl,6,15);
  for(var i=0;i<lives;i++)KCat(c,W-14-i*20,12,6.5,'#f6a04d');
  if(power>0){c.fillStyle='#7cc8ff';c.fillRect(W/2-50,6,100*Math.min(1,power/6),8);}
  dogs.forEach(function(d){var p=pos(d);if(power>0&&!d.eaten&&!d.home){c.strokeStyle='#b4f1df';c.lineWidth=1.3;c.beginPath();c.arc(p.x,p.y,9,0,7);c.stroke();}dog(c,p.x,p.y,d.col,power>0&&!d.eaten,d.eaten,power>0&&power<1.5&&(!window.MazeLessonArt||!MazeLessonArt.reduced())&&Math.floor(A.t*6)%2);});
  var p=pos(cat);if(!(deadT>0&&(!window.MazeLessonArt||!MazeLessonArt.reduced())&&Math.floor(deadT*8)%2))KCat(c,p.x,p.y,7.5,'#f6a04d',{stripes:'#d97a28',look:cat.d[0]});
  if(A.state==='play'&&msgT>0){c.fillStyle='#ffe27d';c.font='bold 16px system-ui';c.textAlign='center';c.fillText('Ready!',W/2,11*T+OY+13);}
}
A=new Arcade({id:'maze',title:'Maze Cat',w:W,h:H,maxPixels:2000000,help:'Eat every treat in the maze while the dogs chase you. Grab a fish to make the dogs scared, then chase them for big points. Each level is a new maze.',
  reset:reset,update:update,draw:draw,info:function(){if(lesson)return 'Practice · Bites '+lesson.left+(lesson.power>0?' · Fish power':'');return 'Lvl <b>'+lvl+'</b> Lives <b>'+lives+'</b>';},key:function(k){if(DIRS[k]){if(lesson)lesson.turn(DIRS[k]);else cat.nd=DIRS[k];}}});

function endLesson(title){if(A.state!=='play'||!lesson)return;if(lesson.phase==='won')MazeActivities.progress().add(lesson.id);if(window.KittyStickers&&lesson.score>0){KittyStickers.award('mazecat-first');if(lessonRecord)KittyStickers.award('mazecat-best');}const buttons=[{label:'Play Again',fn:()=>{A.start();A.canvas.focus({preventScroll:true});}},{label:'Standard',fn:()=>A.startScreen()}];if(lesson.phase==='won'){const i=MazeLessons.LESSONS.findIndex(l=>l.id===lesson.id),next=MazeLessons.LESSONS[(i+1)%MazeLessons.LESSONS.length];buttons.push({label:'Next little maze',fn:()=>{lessonChoice=next.id;lessonMode=true;A.start();A.canvas.focus({preventScroll:true});}});}ClassicActivities.finish(A,title||'A lovely little adventure!',buttons);}
if(window.MazeActivities){const oldBest=A.best,oldOver=A.over,oldMenu=A.startScreen;
 A.best=function(){return lessonMode?MazeActivities.best().value:oldBest();};A.over=function(msg){if(lessonMode)endLesson(msg);else oldOver(msg);};
 A.startScreen=function(){if(lessonMode){lessonMode=false;lesson=null;A.score=0;reset();}oldMenu();const button=document.createElement('button');button.type='button';button.textContent='Practice';button.dataset.activityAction='';button.onclick=()=>document.getElementById('mazePracticeOpen').click();document.querySelector('#overlay .row').append(button);};
 MazeActivities.install({A,start:id=>{lessonChoice=id;lessonMode=true;A.start();},state:()=>({mode:lessonMode?'practice':'standard',state:A.state,score:A.score,...(lesson?lesson.snapshot():{level:lvl,lives,power,left,cat:JSON.parse(JSON.stringify(cat)),dogs:JSON.parse(JSON.stringify(dogs)),grid:grid.map(r=>r.slice())})})});A.startScreen();
}

var s0=null;
A.canvas.addEventListener('pointerdown',function(e){if(A.state!=='play')return;s0=A.pt(e);A.canvas.setPointerCapture&&A.canvas.setPointerCapture(e.pointerId);});
A.canvas.addEventListener('pointermove',function(e){if(!s0)return;var p=A.pt(e),dx=p.x-s0.x,dy=p.y-s0.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))>14){const v=Math.abs(dx)>Math.abs(dy)?[dx>0?1:-1,0]:[0,dy>0?1:-1];if(lesson)lesson.turn(v);else cat.nd=v;s0=p;}});
['pointerup','pointercancel'].forEach(function(ev){A.canvas.addEventListener(ev,function(){s0=null;});});
window.addEventListener('blur',()=>{s0=null;});document.addEventListener('visibilitychange',()=>{if(document.hidden){s0=null;A.keys={};}});
window.__kittyMazeCat={maps:function(){return MAPS.length;},level:function(){return lvl;},mapIndex:function(){return (lvl-1)%MAPS.length;},preview:function(i){lvl=(i%MAPS.length)+1;load();place();if(A&&A.hud)A.hud();}};
})();
