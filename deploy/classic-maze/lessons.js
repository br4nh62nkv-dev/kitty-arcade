/* Small independent practice mazes. Standard's four maps and score key are untouched. */
(function(root){'use strict';
const KEY='kittyClassic_maze_lessons_v1',BEST='kittyClassic_maze_best_practice',STEP=1/120;
const LESSONS=[
 {id:'fish',name:'Meet the fish',hint:'Use the arrows or swipe. Collect the golden bites and try a fish.',dogSpeed:0,map:['###########','#    O    #','# ### ### #','#   . .   #','### # # ###','#  .   .  #','# ### ### #','#   .C.   #','# ### ### #','#    .    #','###########']},
 {id:'friendly',name:'A friendly chase',hint:'Fish turn the puppy blue. Blue puppies can be chased. Bumps keep your treats.',dogSpeed:1.25,map:['###########','#...O.....#','#.###.###.#','#...#.#...#','###.#.#.###','#...D.....#','#.###.###.#','#....C....#','#.###.###.#','#.....O...#','###########']},
 {id:'twisty',name:'Twisty paths',hint:'Try the little turns. A fish helps you pass the puppy safely.',dogSpeed:1.6,map:['###########','#O..#....O#','#.#.#.###.#','#.#...#...#','#.###.#.#.#','#...D...#.#','###.###.#.#','#...#C....#','#.###.###.#','#.........#','###########']}
];
const DIRECTIONS=[[1,0],[0,1],[-1,0],[0,-1]],actor=p=>({x:p.x,y:p.y,d:[0,0],nd:[0,0],t:0});
class Game{
 constructor(id='fish'){this.lesson=LESSONS.find(l=>l.id===id)||LESSONS[0];this.id=this.lesson.id;this.grid=this.lesson.map.map(row=>row.split(''));this.spawn={x:5,y:7};this.dogSpawn=null;this.left=0;for(let y=0;y<11;y++)for(let x=0;x<11;x++){const s=this.grid[y][x];if(s==='C'){this.spawn={x,y};this.grid[y][x]=' ';}if(s==='D'){this.dogSpawn={x,y};this.grid[y][x]=' ';}if(s==='.'||s==='O')this.left++;}this.cat=actor(this.spawn);this.dog=this.dogSpawn?{...actor(this.dogSpawn),eaten:false,returnT:0}:null;this.score=0;this.phase='play';this.power=0;this.inv=0;this.rest=0;this.ready=.55;this.hits=0;this.chases=0;this.acc=0;this.time=0;this.turns=0;this.events=[];}
 open(x,y){return x>=0&&x<11&&y>=0&&y<11&&this.grid[y][x]!=='#';}
 fits(a,d){return this.open(a.x+d[0],a.y+d[1]);}
 turn(d){if(!d||Math.abs(d[0])+Math.abs(d[1])!==1)return false;this.cat.nd=d.slice();return true;}
 pos(a){return {x:a.x+a.d[0]*Math.min(1,a.t),y:a.y+a.d[1]*Math.min(1,a.t)};}
 distances(x,y){const out=Array.from({length:11},()=>Array(11).fill(Infinity)),q=[[x,y]];out[y][x]=0;for(let i=0;i<q.length;i++){const [cx,cy]=q[i];for(const[dx,dy]of DIRECTIONS){const nx=cx+dx,ny=cy+dy;if(this.open(nx,ny)&&out[ny][nx]===Infinity){out[ny][nx]=out[cy][cx]+1;q.push([nx,ny]);}}}return out;}
 chooseDog(){const dog=this.dog,dist=this.distances(this.cat.x,this.cat.y);let opts=DIRECTIONS.filter(d=>this.fits(dog,d));if(opts.length>1)opts=opts.filter(d=>d[0]!==-dog.d[0]||d[1]!==-dog.d[1]);this.turns++;opts.sort((a,b)=>{const av=dist[dog.y+a[1]][dog.x+a[0]],bv=dist[dog.y+b[1]][dog.x+b[0]];return (this.power>0?bv-av:av-bv)||((DIRECTIONS.indexOf(a)+this.turns)%4-(DIRECTIONS.indexOf(b)+this.turns)%4);});return (opts[0]||[0,0]).slice();}
 eat(){const v=this.grid[this.cat.y][this.cat.x];if(v!=='.'&&v!=='O')return;this.grid[this.cat.y][this.cat.x]=' ';this.left--;this.score=Math.min(1000000,this.score+(v==='O'?50:10));if(v==='O'){this.power=10;this.events.push('fish');}else this.events.push('treat');if(!this.left){this.phase='won';this.events.push('won');}}
 tick(dt){if(this.phase!=='play')return;this.time+=dt;if(this.ready>0){this.ready=Math.max(0,this.ready-dt);return;}this.power=Math.max(0,this.power-dt);this.inv=Math.max(0,this.inv-dt);if(this.rest>0){this.rest=Math.max(0,this.rest-dt);return;}
  const cat=this.cat;if(cat.t<1e-8&&this.fits(cat,cat.nd))cat.d=cat.nd.slice();if(cat.d[0]||cat.d[1]){cat.t+=dt*3;if(cat.t+1e-10>=1){cat.t=Math.max(0,cat.t-1);cat.x+=cat.d[0];cat.y+=cat.d[1];this.eat();if(this.fits(cat,cat.nd))cat.d=cat.nd.slice();else if(!this.fits(cat,cat.d)){cat.d=[0,0];cat.t=0;}}}
  if(this.phase!=='play')return;const dog=this.dog;if(!dog)return;if(dog.eaten){dog.returnT-=dt;if(dog.returnT<=0){this.dog={...actor(this.dogSpawn),eaten:false,returnT:0};this.inv=Math.max(this.inv,.7);}return;}
  if(dog.t<1e-8)dog.d=this.chooseDog();dog.t+=dt*this.lesson.dogSpeed;if(dog.t+1e-10>=1){dog.t=Math.max(0,dog.t-1);dog.x+=dog.d[0];dog.y+=dog.d[1];dog.d=this.chooseDog();}
  const c=this.pos(cat),p=this.pos(dog);if(Math.hypot(c.x-p.x,c.y-p.y)<.65){if(this.power>0){dog.eaten=true;dog.returnT=2.5;dog.d=[0,0];this.score=Math.min(1000000,this.score+100);this.chases++;this.events.push('chase');}else if(this.inv<=0){this.hits++;this.cat=actor(this.spawn);this.dog={...actor(this.dogSpawn),eaten:false,returnT:0};this.inv=2;this.rest=.6;this.events.push('bump');}}
 }
 advance(dt){if(this.phase!=='play'||!Number.isFinite(dt)||dt<=0)return;this.acc+=Math.min(.1,dt);let n=0;while(this.acc+1e-10>=STEP&&n++<12){this.acc-=STEP;this.tick(STEP);if(this.phase!=='play'){this.acc=0;break;}}if(n>12)this.acc=0;}
 drain(){return this.events.splice(0);}
 snapshot(){return JSON.parse(JSON.stringify({id:this.id,phase:this.phase,grid:this.grid,cat:this.cat,dog:this.dog,left:this.left,score:this.score,power:this.power,inv:this.inv,rest:this.rest,ready:this.ready,hits:this.hits,chases:this.chases,time:this.time}));}
}
const api={LESSONS,KEY,BEST,STEP,DIRECTIONS,Game};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MazeLessons=api;
})(typeof window!=='undefined'?window:globalThis);
