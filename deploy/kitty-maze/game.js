(()=>{'use strict';
const SFX=n=>{if(window.KittySFX)KittySFX.play(n);};const atlas=new Image();atlas.src='../assets/kitty-celebrations-v4.png';const ATLAS_COL=[2,1,0,1,3,2];let dancer=null;
function celebrateWin(){const cv=document.getElementById('cele'),r=cv.getBoundingClientRect();if(dancer)dancer.stop();if(window.KittyCelebrate)dancer=KittyCelebrate.celebrate({canvas:cv,around:cv,atlas,col:ATLAS_COL[furIndex]||2,width:r.width||300,height:r.height||190}).dancer;}
function stopCele(){if(dancer)dancer.stop();if(window.KittyCelebrate)KittyCelebrate.stop();}
const M=MazeGarden,sizes=M.SIZES, fur=[{name:'Orange',color:'#f2a044'},{name:'Gray',color:'#a0a6b3'},{name:'Black',color:'#454252'},{name:'White',color:'#f8f8f5'},{name:'Brown',color:'#a87654'},{name:'Cream',color:'#edcf95'}];
let size='small',furIndex=0,paused=false,grid=[],player={x:0,y:0},steps=0,won=false,optimal=0,hintPath=[],hintTimer=0;
const c=document.getElementById('maze'),ctx=c.getContext('2d'),colorChoices=document.getElementById('colorChoices');
const repeat=new M.Repeat(),held=new Map(),garden=document.createElement('canvas');let gardenGrid=null,drawPosition={x:0,y:0},fromPosition={x:0,y:0},animationStart=0,lastFrame=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)');window.__kaSkipPauseKey=true;
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
function catSVG(color){return `<svg class="cat-preview" viewBox="0 0 40 40" aria-hidden="true"><path d="M7 17 7 4 17 11 23 11 33 4 33 17" fill="${color}" stroke="#5a4b50" stroke-width="1.5" stroke-linejoin="round"/><rect x="5" y="11" width="30" height="25" rx="13" fill="${color}" stroke="#5a4b50" stroke-width="1.4"/><circle cx="14" cy="23" r="2.3" fill="#343044"/><circle cx="26" cy="23" r="2.3" fill="#343044"/><path d="m18 29 2 2 2-2" stroke="#8d596a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M11 29 3 27 M29 29 37 27" stroke="#73606b" stroke-width="1"/></svg>`}
fur.forEach((f,i)=>{const b=document.createElement('button');b.className='cat-option'+(i===furIndex?' active':'');b.title=f.name;b.setAttribute('aria-label',f.name+' cat');b.setAttribute('aria-pressed',String(i===furIndex));b.innerHTML=catSVG(f.color);b.onclick=()=>{furIndex=i;document.querySelectorAll('.cat-option').forEach((x,j)=>{x.classList.toggle('active',j===i);x.setAttribute('aria-pressed',String(j===i))});draw()};colorChoices.appendChild(b)});
document.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{size=b.dataset.size;document.querySelectorAll('[data-size]').forEach(x=>x.classList.toggle('active',x===b));showBest();});
// Randomized depth-first search creates a fully connected, loop-free maze.
const generate=M.generate;
function shortest(){let n=grid.length,q=[[0,0,0]],visited=new Set(['0,0']);for(let i=0;i<q.length;i++){let [x,y,d]=q[i];if(x===n-1&&y===n-1)return d;for(const [dx,dy,k] of [[0,-1,0],[1,0,1],[0,1,2],[-1,0,3]]){let xx=x+dx,yy=y+dy,key=xx+','+yy;if(!grid[y][x].walls[k]&&!visited.has(key)){visited.add(key);q.push([xx,yy,d+1])}}}return 0}
function pathFrom(sx,sy){
  const n=grid.length,prev={},q=[[sx,sy]],seen=new Set([sx+','+sy]);
  const dirs=[[0,-1,0,'up'],[1,0,1,'right'],[0,1,2,'down'],[-1,0,3,'left']];
  for(let i=0;i<q.length;i++){
    const [x,y]=q[i];
    if(x===n-1&&y===n-1){
      const cells=[];let key=(n-1)+','+(n-1);
      while(key!==sx+','+sy){const p=prev[key];cells.unshift({x:+key.split(',')[0],y:+key.split(',')[1],dir:p[1]});key=p[0];}
      return cells;
    }
    for(const [dx,dy,k,d] of dirs){
      const xx=x+dx,yy=y+dy,key=xx+','+yy;
      if(xx>=0&&yy>=0&&xx<n&&yy<n&&!grid[y][x].walls[k]&&!seen.has(key)){seen.add(key);prev[key]=[x+','+y,d];q.push([xx,yy]);}
    }
  }
  return [];
}
function bestKey(){return 'kittyMaze_best_'+size;}
function loadBest(){try{const v=localStorage.getItem(bestKey());return v==null?null:+v;}catch(e){return null;}}
function loadEfficiency(){try{const v=localStorage.getItem('kittyMaze_efficiency_'+size);if(v===null)return null;const n=Number(v);return Number.isInteger(n)&&n>=0&&n<=100?n:null;}catch(e){return null;}}
function showBest(){
  const b=loadBest(), efficiency=loadEfficiency(),label=b==null?'none yet':(b+' step'+(b===1?'':"s"));
  const s=document.getElementById('setupBest');if(s)s.textContent='Best route: '+(efficiency==null?'none yet':efficiency+'%')+' · Fewest steps: '+label;
  const p=document.getElementById('bestSteps');if(p)p.textContent='Best route: '+(efficiency==null?'—':efficiency+'%');
}
function saveBest(){
  const b=loadBest();const better=b==null||steps<b;
  if(better){try{localStorage.setItem(bestKey(),String(steps));}catch(e){}}
  const efficiency=steps?Math.floor(100*optimal/steps):100,previous=loadEfficiency();
  if(previous==null||efficiency>previous){try{localStorage.setItem('kittyMaze_efficiency_'+size,String(efficiency));}catch(e){}}
  showBest();return better;
}
function showHint(){
  if(won||!grid.length)return;
  hintPath=pathFrom(player.x,player.y).slice(0,2);
  clearTimeout(hintTimer);
  hintTimer=setTimeout(()=>{hintPath=[];draw();},1600);
  draw();
  if(window.KittySFX)KittySFX.play('click');
}

function showSetup(){clearHeld();paused=false;document.getElementById('pauseModal').classList.remove('show');document.querySelector('.app').inert=false;document.getElementById('pauseMaze').disabled=true;document.querySelector('.app').classList.remove('is-playing');document.querySelector('.app').classList.add('is-setup');}
function showPlaying(){document.getElementById('pauseMaze').disabled=false;document.querySelector('.app').classList.remove('is-setup');document.querySelector('.app').classList.add('is-playing');requestAnimationFrame(()=>{draw();});}
function start(){clearHeld();paused=false;document.querySelector('.app').inert=false;document.getElementById('pauseModal').classList.remove('show');stopCele();hintPath=[];clearTimeout(hintTimer);grid=generate(sizes[size]);player={x:0,y:0};drawPosition={...player};fromPosition={...player};gardenGrid=null;steps=0;won=false;optimal=shortest();document.getElementById('winModal').classList.remove('show');document.getElementById('mazeName').textContent=(size==='beginner'?'Little':size[0].toUpperCase()+size.slice(1))+' Maze';showBest();update();showPlaying();draw()}
function update(){document.getElementById('steps').textContent='· '+steps+' step'+(steps===1?'':'s');document.getElementById('goalLabel').textContent=won?'Fish found!':'Find the fish'}
function paintGarden(ctx,n,cell,logical){ctx.fillStyle='#fff4db';ctx.fillRect(0,0,logical,logical);
for(let y=0;y<n;y++)for(let x=0;x<n;x++){let px=x*cell,py=y*cell;if((x+y)%2===0){ctx.fillStyle='#f8eacb';ctx.fillRect(px,py,cell,cell)}if(x===0&&y===0){ctx.fillStyle='#e4f4e5';ctx.fillRect(px+3,py+3,cell-6,cell-6)}if(x===n-1&&y===n-1){ctx.fillStyle='#fff0b9';ctx.fillRect(px+3,py+3,cell-6,cell-6)}}
ctx.strokeStyle='#36794f';ctx.lineWidth=Math.max(4,Math.min(18,cell*.16));ctx.shadowColor='#254c3f50';ctx.shadowBlur=3;ctx.shadowOffsetY=3;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();for(let y=0;y<n;y++)for(let x=0;x<n;x++){let w=grid[y][x].walls,px=x*cell,py=y*cell;if(w[0]){ctx.moveTo(px,py);ctx.lineTo(px+cell,py)}if(w[3]){ctx.moveTo(px,py);ctx.lineTo(px,py+cell)}if(x===n-1&&w[1]){ctx.moveTo(px+cell,py);ctx.lineTo(px+cell,py+cell)}if(y===n-1&&w[2]){ctx.moveTo(px,py+cell);ctx.lineTo(px+cell,py+cell)}}ctx.stroke();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='#74b974';ctx.lineWidth=Math.max(1.5,Math.min(3,cell*.04));ctx.stroke();

for(let y=0;y<n;y++)for(let x=0;x<n;x++){const walls=grid[y][x].walls,count=Math.max(3,Math.ceil(cell/12)),r=Math.min(6,cell*.09);for(let i=1;i<count;i++){ctx.fillStyle=['#4d9c5c','#72b56a','#91c87a'][i%3];if(walls[0]){ctx.beginPath();ctx.ellipse((x+i/count)*cell,y*cell+(i%2?1:-2),r,r*.6,-.3,0,7);ctx.fill();}if(walls[3]){ctx.beginPath();ctx.ellipse(x*cell+(i%2?1:-2),(y+i/count)*cell,r*.6,r,.3,0,7);ctx.fill();}}}

}
function draw(){if(!grid.length)return;const n=grid.length,logical=600,cell=logical/n,dpr=Math.min(window.devicePixelRatio||1,2);if(c.width!==logical*dpr)c.width=logical*dpr;if(c.height!==logical*dpr)c.height=logical*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,logical,logical);if(gardenGrid!==grid||garden.width!==c.width){garden.width=c.width;garden.height=c.height;const g=garden.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);paintGarden(g,n,cell,logical);gardenGrid=grid;}ctx.drawImage(garden,0,0,logical,logical);

if(hintPath.length){
  hintPath.forEach((h,i)=>{
    ctx.fillStyle=i===0?'#ffe27dcc':'#ffe27d88';
    const pad=cell*0.18;
    ctx.beginPath();ctx.roundRect?ctx.roundRect(h.x*cell+pad,h.y*cell+pad,cell-pad*2,cell-pad*2,6):ctx.rect(h.x*cell+pad,h.y*cell+pad,cell-pad*2,cell-pad*2);
    ctx.fill();
    ctx.fillStyle='#5b4cbb';ctx.font='bold '+Math.floor(cell*0.45)+'px ui-rounded,system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText({up:'↑',right:'→',down:'↓',left:'←'}[h.dir],h.x*cell+cell/2,h.y*cell+cell/2);
  });
}
// Render a stylized fish and a cat directly on canvas, keeping them crisp at every size.
const fishX=(n-.5)*cell,fishY=(n-.5)*cell;ctx.save();ctx.translate(fishX,fishY);let scale=cell/50;ctx.scale(scale,scale);ctx.fillStyle='#3eabd6';ctx.beginPath();ctx.ellipse(1,0,14,9,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(-23,-11);ctx.lineTo(-23,11);ctx.closePath();ctx.fill();ctx.fillStyle='white';ctx.beginPath();ctx.arc(8,-3,3,0,Math.PI*2);ctx.fill();ctx.fillStyle='#243550';ctx.beginPath();ctx.arc(9,-3,1.5,0,Math.PI*2);ctx.fill();ctx.restore();
const px=(drawPosition.x+.5)*cell,py=(drawPosition.y+.5)*cell;ctx.fillStyle='#245b3830';ctx.beginPath();ctx.ellipse(px+cell*.03,py+cell*.3,cell*.32,cell*.095,0,0,7);ctx.fill();ctx.save();ctx.translate(px,py);ctx.scale(cell/50,cell/50);const coat=ctx.createLinearGradient(-15,-20,18,18);const rgb=parseInt(fur[furIndex].color.slice(1),16),light='rgb('+[rgb>>16,(rgb>>8)&255,rgb&255].map(v=>Math.round(v+(255-v)*.3)).join(',')+')';coat.addColorStop(0,light);coat.addColorStop(.55,fur[furIndex].color);coat.addColorStop(1,fur[furIndex].color);ctx.fillStyle=coat;ctx.strokeStyle='#5d4a57';ctx.lineWidth=1.4;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-16,-9);ctx.lineTo(-17,-22);ctx.lineTo(-5,-15);ctx.lineTo(5,-15);ctx.lineTo(17,-22);ctx.lineTo(16,-9);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(0,2,19,18,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#343044';for(let ex of [-7,7]){ctx.beginPath();ctx.arc(ex,1,2.5,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#db8594';ctx.beginPath();ctx.moveTo(-3,9);ctx.lineTo(3,9);ctx.lineTo(0,12);ctx.closePath();ctx.fill();ctx.strokeStyle='#6b5a67';ctx.lineWidth=1;for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(s*7,11);ctx.lineTo(s*19,9);ctx.moveTo(s*7,14);ctx.lineTo(s*19,16);ctx.stroke()}ctx.restore()}
function move(dir){if(paused||won||!grid.length||!document.querySelector('.app').classList.contains('is-playing'))return;const data={up:[0,-1,0],right:[1,0,1],down:[0,1,2],left:[-1,0,3]}[dir];if(!data||grid[player.y][player.x].walls[data[2]]){SFX('tap');return}fromPosition={...drawPosition};player.x+=data[0];player.y+=data[1];animationStart=performance.now();if(reduced.matches)drawPosition={...player};steps++;SFX('step');if(player.x===grid.length-1&&player.y===grid.length-1){won=true;clearHeld();drawPosition={...player};document.getElementById('pauseMaze').disabled=true;document.querySelector('.app').inert=true;hintPath=[];const nb=saveBest();if(window.KittyStickers){KittyStickers.award('maze-first-win');if(nb)KittyStickers.award('maze-new-best');}document.getElementById('winText').textContent=`Your kitty found the fish in ${steps} steps! ${Math.floor(100*optimal/steps)}% route efficiency.${steps===optimal?' That was the shortest path!':''}${nb?' New fewest-step best!':''}`;document.getElementById('winModal').classList.add('show');celebrateWin();document.getElementById('replay').focus({preventScroll:true});}update();draw()}
function clearHeld(){repeat.clear();held.clear();document.querySelectorAll('.arrow.on').forEach(b=>b.classList.remove('on'));swipeStart=null;}
function pauseMaze(value=true){if(won||!grid.length||!document.querySelector('.app').classList.contains('is-playing'))return;clearHeld();paused=value;document.getElementById('pauseModal').classList.toggle('show',paused);document.querySelector('.app').inert=paused;if(paused)document.getElementById('resumeMaze').focus({preventScroll:true});else document.getElementById('pauseMaze').focus({preventScroll:true});}
document.getElementById('pauseMaze').onclick=()=>pauseMaze();document.getElementById('resumeMaze').onclick=()=>pauseMaze(false);document.getElementById('pauseSetup').onclick=showSetup;
document.querySelectorAll('[data-dir]').forEach(b=>{
 b.addEventListener('pointerdown',e=>{if(e.button!==0||paused||won)return;e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.dir);b.classList.add('on');if(repeat.press(b.dataset.dir))move(b.dataset.dir);});
 const release=e=>{held.delete(e.pointerId);b.classList.remove('on');repeat.release(b.dataset.dir);};for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,release);
 b.addEventListener('click',e=>{e.preventDefault();if(e.detail===0)move(b.dataset.dir);});
});
let swipeStart=null;
c.addEventListener('touchstart',e=>{if(e.touches.length!==1){swipeStart=null;return;}const t=e.changedTouches[0];swipeStart={x:t.clientX,y:t.clientY};},{passive:true});
c.addEventListener('touchend',e=>{if(!swipeStart)return;const t=e.changedTouches[0],dx=t.clientX-swipeStart.x,dy=t.clientY-swipeStart.y;swipeStart=null;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));},{passive:true});c.addEventListener('touchcancel',()=>{swipeStart=null;});
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat&&repeat.press(e.key.slice(5).toLowerCase()))move(e.key.slice(5).toLowerCase());}if(['p','P','Escape'].includes(e.key)&&!e.repeat){e.preventDefault();pauseMaze(!paused);}if(e.key==='Tab'){const modal=document.querySelector('.modal-back.show');if(modal){const buttons=[...modal.querySelectorAll('button')],first=buttons[0],last=buttons.at(-1);if(!modal.contains(document.activeElement)||(!e.shiftKey&&document.activeElement===last)){e.preventDefault();first.focus();}else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}}}});
window.addEventListener('keyup',e=>{if(e.key.startsWith('Arrow'))repeat.release(e.key.slice(5).toLowerCase());});window.addEventListener('blur',()=>pauseMaze());document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseMaze();});
function animate(now){const dt=lastFrame?Math.min(.1,(now-lastFrame)/1000):0;lastFrame=now;if(!paused&&!won&&document.querySelector('.app').classList.contains('is-playing')&&!document.hidden){const direction=repeat.dir;for(let i=0,n=repeat.tick(dt);i<n;i++)move(direction);const t=reduced.matches?1:Math.min(1,(now-animationStart)/115),smooth=t*t*(3-2*t);const x=fromPosition.x+(player.x-fromPosition.x)*smooth,y=fromPosition.y+(player.y-fromPosition.y)*smooth;if(x!==drawPosition.x||y!==drawPosition.y){drawPosition={x,y};draw();}}requestAnimationFrame(animate);}requestAnimationFrame(animate);
document.getElementById('hintBtn').onclick=showHint;document.getElementById('newGame').onclick=start;showBest();document.getElementById('openSetup').onclick=()=>{stopCele();document.getElementById('winModal').classList.remove('show');showSetup();};document.getElementById('reset').onclick=()=>{clearHeld();document.querySelector('.app').inert=false;paused=false;document.getElementById('pauseMaze').disabled=false;stopCele();hintPath=[];player={x:0,y:0};drawPosition={...player};fromPosition={...player};steps=0;won=false;document.getElementById('winModal').classList.remove('show');update();draw()};document.getElementById('replay').onclick=()=>document.getElementById('reset').click();document.getElementById('next').onclick=start;showSetup();
// test hook for automated checks: walks the shortest path to the fish
window.addEventListener('resize',()=>{if(grid.length)draw();});
window.__kittyMaze={snapshot:()=>({size,grid:grid.map(row=>row.map(q=>({x:q.x,y:q.y,walls:q.walls.slice()}))),player:{...player},steps,won,paused,optimal,held:repeat.dir,bitmap:{width:c.width,height:c.height}}),isPlaying:()=>document.querySelector('.app').classList.contains('is-playing'),openSetup:()=>document.getElementById('openSetup').click(),start,showHint,pathFrom,loadBest,getSteps:()=>steps,getSize:()=>size,getHint:()=>hintPath.slice(),solve(){const n=grid.length,prev={},q=[[0,0]],seen=new Set(['0,0']);for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy,k,d] of [[0,-1,0,'up'],[1,0,1,'right'],[0,1,2,'down'],[-1,0,3,'left']]){const xx=x+dx,yy=y+dy,key=xx+','+yy;if(!grid[y][x].walls[k]&&!seen.has(key)){seen.add(key);prev[key]=[x+','+y,d];q.push([xx,yy])}}}const path=[];let key=(n-1)+','+(n-1);while(key!=='0,0'){path.unshift(prev[key][1]);key=prev[key][0]}player={x:0,y:0};steps=0;won=false;path.forEach(d=>move(d));return path.length}};
})();
