(function(){
var COLS=10,ROWS=20,S=24,W=360,H=480,A,grid,cur,next,lines,lvl,dropT,flash=[],held=null,canHold=true,diff="normal",das={};
var SH={I:[[0,1],[1,1],[2,1],[3,1]],O:[[1,0],[2,0],[1,1],[2,1]],T:[[1,0],[0,1],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
var CL={I:'#7cc8ff',O:'#ffe27d',T:'#b79cff',S:'#7ee0b5',Z:'#ff8fab',J:'#6f8cff',L:'#ffb86b'};
var puzzle=null,puzzleChoice='first-row';var bag=[];
function rnd(){if(!bag.length){bag='IOTSZJL'.split('');for(var i=bag.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=bag[i];bag[i]=bag[j];bag[j]=t;}}var t=bag.pop();return {t:t,c:SH[t].map(function(p){return p.slice();}),x:3,y:0};}
function cells(p,c){c=c||p.c;return c.map(function(q){return [q[0]+p.x,q[1]+p.y];});}
function fits(p,c){return cells(p,c).every(function(q){return q[0]>=0&&q[0]<COLS&&q[1]<ROWS&&(q[1]<0||!grid[q[1]][q[0]]);});}
function rot(p){if(puzzle){if(puzzle.rotate())A.sfx('flip');syncPuzzle();return;}if(p.t==='O')return;var n=p.t==='I'?3:2;var c=p.c.map(function(q){return [n-q[1],q[0]];});
  if(p.t!=='I'){c=c.map(function(q){return [q[0],q[1]];});}
  var kicks=[0,-1,1,-2,2];for(var i=0;i<kicks.length;i++){var t={x:p.x+kicks[i],y:p.y};if(fits(t,c)){p.c=c;p.x=t.x;A.sfx('flip');return;}}}
function move(dx){if(puzzle){var ok=puzzle.move(dx);syncPuzzle();return ok;}var t={x:cur.x+dx,y:cur.y};if(fits(t,cur.c)){cur.x+=dx;return true;}return false;}
function down(){if(puzzle){var ok=puzzle.down();syncPuzzle();endPuzzle();return false;}var t={x:cur.x,y:cur.y+1};if(fits(t,cur.c)){cur.y++;return true;}lock();return false;}
function hard(){if(puzzle){puzzle.drop();syncPuzzle();endPuzzle();return;}var n=0;while(fits({x:cur.x,y:cur.y+1},cur.c)){cur.y++;n++;}A.add(n*2);lock();}
function speed(){return diff==="easy"?Math.max(0.16,1.15*Math.pow(0.92,lvl-1)):Math.max(0.07,0.8*Math.pow(0.85,lvl-1));}
function lock(){var over=false;cells(cur).forEach(function(q){if(q[1]<0)over=true;else grid[q[1]][q[0]]=cur.t;});
  if(over){A.over('Blocks reached the top');return;}
  var cleared=[];for(var y=0;y<ROWS;y++)if(grid[y].every(Boolean))cleared.push(y);
  if(cleared.length){cleared.forEach(function(y){grid.splice(y,1);grid.unshift(new Array(COLS).fill(null));});
    lines+=cleared.length;A.add([0,100,300,500,800][cleared.length]*lvl);flash=[cleared,0.25];
    var nl=Math.floor(lines/10)+1;if(nl>lvl){lvl=nl;A.sfx('sparkle');}else A.sfx('match');}else A.sfx('step');
  cur=next;cur.y=-1;next=rnd();canHold=true;dropT=0;A.hud();if(!fits(cur,cur.c))A.over('Blocks reached the top');}
function holdPiece(){
  if(puzzle){if(puzzle.hold())A.sfx('flip');syncPuzzle();return;}
  if(!canHold||A.state!=='play')return;
  var swap=held;held={t:cur.t,c:SH[cur.t].map(function(p){return p.slice();}),x:3,y:0};
  if(swap){cur=swap;cur.x=3;cur.y=-1;if(!fits(cur,cur.c)){cur.x=2;if(!fits(cur,cur.c))cur.x=4;}}
  else{cur=next;cur.y=-1;next=rnd();}
  canHold=false;A.sfx('flip');
}
function reset(d){if(d==='puzzles'&&window.BlockPuzzles){puzzle=new BlockPuzzles.Game(puzzleChoice);diff=d;dropT=0;flash=[];syncPuzzle();document.querySelector('.hint').textContent=puzzle.puzzle.hint;return;}puzzle=null;if(typeof document!=='undefined')document.querySelector('.hint').textContent='Swipe to move, tap to turn, swipe down quickly to drop. Hold saves a piece. Keys: arrows, Space, C. P to pause.';diff=d||"normal";grid=[];for(var y=0;y<ROWS;y++)grid.push(new Array(COLS).fill(null));bag=[];cur=rnd();cur.y=-1;next=rnd();held=null;canHold=true;lines=0;lvl=1;dropT=0;flash=[];}
function update(dt){if(puzzle){if(flash[1]>0)flash[1]-=dt;['ArrowLeft','ArrowRight','ArrowDown'].forEach(function(k){if(A.keys[k]){das[k]=(das[k]||0)+dt;while(das[k]>.2){das[k]-=.09;if(k==='ArrowDown')down();else move(k==='ArrowLeft'?-1:1);if(A.state!=='play')break;}}else das[k]=0;});return;}
  ['ArrowLeft','ArrowRight','ArrowDown'].forEach(function(k){if(A.keys[k]){das[k]=(das[k]||0)+dt;var first=k==='ArrowDown'?0.05:0.17,rep=k==='ArrowDown'?0.04:0.05;
      while(das[k]>first){das[k]-=rep;if(k==='ArrowDown'){if(down())A.add(1);}else move(k==='ArrowLeft'?-1:1);if(A.state!=='play')return;}}else das[k]=0;});
  if(A.state!=='play')return;
  dropT+=dt;if(dropT>=speed()){dropT=0;down();}
  if(flash[1]>0)flash[1]-=dt;
}
function block(c,x,y,s,t,ghost){var col=CL[t];if(window.ClassicCabinet)return ClassicCabinet.tile(c,x,y,s,col,ghost,t);
  if(ghost){c.strokeStyle=col;c.lineWidth=2;KRR(c,x+2,y+2,s-4,s-4,5);c.stroke();return;}
  KRR(c,x+1,y+3,s-2,s-4,5);c.fillStyle=col;c.fill();
  c.beginPath();c.moveTo(x+2,y+6);c.lineTo(x+5,y);c.lineTo(x+9,y+4);c.moveTo(x+s-2,y+6);c.lineTo(x+s-5,y);c.lineTo(x+s-9,y+4);c.fill();
  c.fillStyle='#2a2140';c.fillRect(x+s*0.3,y+s*0.42,2.5,3.5);c.fillRect(x+s*0.62,y+s*0.42,2.5,3.5);
  c.fillStyle='#ff7aa2';c.fillRect(x+s/2-1.5,y+s*0.62,3,2);}
function draw(c){c.fillStyle='#2c2552';c.fillRect(0,0,W,H);if(window.ClassicCabinet)ClassicCabinet.bg(c,'blocks');
  c.fillStyle='#343653';for(var y=0;y<ROWS;y++)for(var x=0;x<COLS;x++)if((x+y)%2)c.fillRect(x*S,y*S,S,S);
  for(y=0;y<ROWS;y++)for(x=0;x<COLS;x++)if(grid[y][x])block(c,x*S,y*S,S,grid[y][x]);
  if(A.state!=='start'){var g={x:cur.x,y:cur.y};while(fits({x:g.x,y:g.y+1},cur.c))g.y++;
    cells(g,cur.c).forEach(function(q){if(q[1]>=0)block(c,q[0]*S,q[1]*S,S,cur.t,true);});
    cells(cur).forEach(function(q){if(q[1]>=0)block(c,q[0]*S,q[1]*S,S,cur.t);});}
  if(flash[1]>0&&(!window.ClassicCabinet||!ClassicCabinet.reduced())){c.fillStyle='rgba(255,255,255,'+flash[1]*3+')';c.fillRect(0,0,COLS*S,H);}
  var px=COLS*S;c.fillStyle='#211c47';c.fillRect(px,0,W-px,H);
  c.fillStyle='#ffe27d';c.font='bold 14px system-ui';c.textAlign='center';var cx=px+(W-px)/2;
  c.fillText(puzzle&&!puzzle.queue.length?'LAST PIECE':'NEXT',cx,26);KRR(c,px+12,36,W-px-24,74,10);c.fillStyle='#3a3168';c.fill();
  if(!puzzle||puzzle.queue.length){
  var mnx=9,mxx=0,mny=9,mxy=0;next.c.forEach(function(q){mnx=Math.min(mnx,q[0]);mxx=Math.max(mxx,q[0]);mny=Math.min(mny,q[1]);mxy=Math.max(mxy,q[1]);});
  var s=20,ox=cx-(mxx-mnx+1)*s/2,oy=73-(mxy-mny+1)*s/2;next.c.forEach(function(q){block(c,ox+(q[0]-mnx)*s,oy+(q[1]-mny)*s,s,next.t);});
  }else{c.fillStyle='#e4dcf4';c.font='bold 11px system-ui';c.fillText('Take your time',cx,78);}
  c.fillStyle='#ffe27d';c.font='bold 14px system-ui';c.fillText(canHold?'HOLD':'HELD',cx,128);KRR(c,px+12,136,W-px-24,58,10);c.fillStyle='#3a3168';c.fill();
  if(held){var hnx=9,hxx=0,hny=9,hxy=0;held.c.forEach(function(q){hnx=Math.min(hnx,q[0]);hxx=Math.max(hxx,q[0]);hny=Math.min(hny,q[1]);hxy=Math.max(hxy,q[1]);});var hs=16,hox=cx-(hxx-hnx+1)*hs/2,hoy=165-(hxy-hny+1)*hs/2;held.c.forEach(function(q){block(c,hox+(q[0]-hnx)*hs,hoy+(q[1]-hny)*hs,hs,held.t);});}
  c.fillStyle='#ffe27d';c.font='bold 14px system-ui';c.fillText('LINES',cx,214);c.fillText(puzzle?'GOAL':'LEVEL',cx,270);
  c.fillStyle='#fff';c.font='bold 26px system-ui';c.fillText(lines,cx,244);c.fillText(puzzle?puzzle.puzzle.goal:lvl,cx,300);
  KCat(c,cx,H-48,26,'#f6a04d',{stripes:'#d97a28',look:(cur.x-4)/3});
}
function syncPuzzle(){grid=puzzle.grid;cur=puzzle.cur;next=BlockPuzzles.make(puzzle.queue[0]||'O');held=puzzle.held?BlockPuzzles.make(puzzle.held):null;canHold=puzzle.canHold;lines=puzzle.lines;lvl=1;A&&(A.score=puzzle.score);A?.hud();}
function endPuzzle(){if(puzzle.lastRows.length)flash=[puzzle.lastRows.slice(),.25];if(puzzle.status==='play')return;if(puzzle.status==='won')BlockPuzzleUI.progress().add(puzzle.puzzle.id);A.over(puzzle.status==='won'?'Lovely rows, made by you!':'Try another little plan');if(puzzle.status==='won'){const i=BlockPuzzles.PUZZLES.findIndex(p=>p.id===puzzleChoice),p=BlockPuzzles.PUZZLES[(i+1)%BlockPuzzles.PUZZLES.length],button=document.createElement('button');button.type='button';button.textContent='Next puzzle';button.onclick=()=>{puzzleChoice=p.id;A.opt='puzzles';A.start();};document.querySelector('#overlay .row').append(button);}else{const undo=document.createElement('button');undo.type='button';undo.textContent='Undo last piece';undo.onclick=undoPuzzle;document.querySelector('#overlay .row').append(undo);}}
function undoPuzzle(){if(!puzzle||!['play','over'].includes(A.state)||!puzzle.undo())return;A.state='play';document.getElementById('overlay').classList.add('hidden');document.getElementById('pause').textContent='Pause';flash=[];syncPuzzle();A.sfx('flip');}
A=new Arcade({id:'blocks',title:'Kitty Blocks',w:W,h:H,legacyOpt:'normal',maxPixels:2000000,options:[{label:'Normal',value:'normal'},{label:'Easy',value:'easy'},{label:'Puzzles',value:'puzzles'}],
  help:'Stack the falling kitty blocks and fill whole rows to clear them. Every 10 lines the blocks fall faster. Press C or Hold to save one piece and swap it later. Easy falls more slowly. Each level keeps its own high score. Open Puzzles for untimed row plans, with Undo (Z).',
  reset:reset,update:update,draw:draw,info:function(){if(puzzle)return 'Rows '+lines+'/'+puzzle.puzzle.goal+' <button type="button" id="puzzleUndo"'+(!puzzle.history.length?' disabled':'')+'>Undo</button>';return (diff==='easy'?'Easy':'Normal')+' · Lvl <b>'+lvl+'</b>';},
  key:function(k){if(puzzle&&k==='z'){undoPuzzle();return;}if(k==='ArrowLeft')move(-1);else if(k==='ArrowRight')move(1);else if(k==='ArrowUp'||k==='x'||k==='w')rot(cur);
    else if(k==='ArrowDown'){if(down())A.add(1);}else if(k===' ')hard();else if(k==='c'||k==='C'||k==='Shift')holdPiece();das[k]=0;}});
if(window.ClassicLibrary)ClassicLibrary.guardScore(A,'puzzles','kittyClassic_blocks_best_puzzles');
if(window.BlockPuzzleUI)BlockPuzzleUI.install({A,start:id=>{puzzleChoice=id;A.opt='puzzles';A.start();},undo:undoPuzzle,state:()=>puzzle?{...puzzle.snapshot(),history:puzzle.history.length}:null});
window.KittyBlocks={snapshot:()=>({mode:diff,state:A.state,score:A.score,lines,lvl,grid:grid.map(r=>r.slice()),cur:JSON.parse(JSON.stringify(cur)),next:puzzle&&!puzzle.queue.length?null:JSON.parse(JSON.stringify(next)),held:held&&JSON.parse(JSON.stringify(held)),canHold,bitmap:A.canvas.width*A.canvas.height})};
// touch: swipe sideways moves one column per step, tap rotates, quick swipe down hard-drops, slow drag down soft-drops
var t0=null;
A.canvas.addEventListener('pointerdown',function(e){if(A.state!=='play')return;var p=A.pt(e);t0={x:p.x,y:p.y,sx:p.x,sy:p.y,time:performance.now(),moved:false};A.canvas.setPointerCapture&&A.canvas.setPointerCapture(e.pointerId);});
A.canvas.addEventListener('pointermove',function(e){if(!t0||A.state!=='play')return;var p=A.pt(e);
  while(p.x-t0.x>S){move(1);t0.x+=S;t0.moved=true;}while(t0.x-p.x>S){move(-1);t0.x-=S;t0.moved=true;}
  while(p.y-t0.y>S){if(down())A.add(1);t0.y+=S;t0.moved=true;if(A.state!=='play')break;}});
A.canvas.addEventListener('pointerup',function(e){if(!t0||A.state!=='play'){t0=null;return;}var p=A.pt(e),dt=performance.now()-t0.time,dy=p.y-t0.sy,dx=p.x-t0.sx;
  if(dy>60&&dt<250&&Math.abs(dy)>Math.abs(dx)*1.5)hard();else if(!t0.moved&&Math.abs(dx)<12&&Math.abs(dy)<12)rot(cur);t0=null;});
A.canvas.addEventListener('pointercancel',function(){t0=null;});
})();
