(function(root){'use strict';
const SH={I:[[0,1],[1,1],[2,1],[3,1]],O:[[1,0],[2,0],[1,1],[2,1]],T:[[1,0],[0,1],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
const KEY='kittyClassic_blocks_puzzles_v1';
const PUZZLES=[
 {id:'first-row',name:'My first row',hint:'Move the long piece over the gap, then Drop. There is no clock.',holes:[[19,[3,4,5,6]]],pieces:['I'],goal:1},
 {id:'two-squares',name:'Two cozy rows',hint:'The square fills two rows at once. Line up the glowing outline.',holes:[[18,[4,5]],[19,[4,5]]],pieces:['O'],goal:2},
 {id:'turn-tall',name:'Turn it tall',hint:'Turn the long piece upright to fill the tall space.',holes:[[16,[5]],[17,[5]],[18,[5]],[19,[5]]],pieces:['I'],goal:4},
 {id:'two-wings',name:'Two little wings',hint:'Fill both ends with the two long pieces. Undo can help.',holes:[[19,[0,1,2,3,6,7,8,9]]],pieces:['I','I'],goal:1},
 {id:'little-t',name:'Little T',hint:'Fit the three feet in the bottom gap, with one block above.',holes:[[18,[3,4,5]],[19,[3,4,5]]],pieces:['T'],goal:1},
 {id:'corner-l',name:'Cozy corner',hint:'The tall corner sits on the right. Follow the glowing outline.',holes:[[18,[3,4,5]],[19,[3,4,5]]],pieces:['L'],goal:1},
 {id:'little-zig',name:'A little zigzag',hint:'The green step fits into the two staggered spaces.',holes:[[18,[3,4,5]],[19,[3,4]]],pieces:['S'],goal:1},
 {id:'two-windows',name:'Two windows',hint:'Fill each window with a square. Take your time.',holes:[[18,[1,2,6,7]],[19,[1,2,6,7]]],pieces:['O','O'],goal:2},
 {id:'corner-j',name:'Another corner',hint:'This time the tall corner belongs on the left.',holes:[[18,[3,4,5]],[19,[3,4,5]]],pieces:['J'],goal:1},
 {id:'hold-a-friend',name:'Hold a friend',hint:'Hold the T for later. The long piece in Next fits this row.',holes:[[19,[3,4,5,6]]],pieces:['T','I','O'],goal:1}
];
const clone=o=>JSON.parse(JSON.stringify(o));const make=t=>({t,c:SH[t].map(p=>p.slice()),x:3,y:-1});
class Game{
 constructor(id=PUZZLES[0].id){this.puzzle=PUZZLES.find(p=>p.id===id)||PUZZLES[0];this.grid=Array.from({length:20},()=>Array(10).fill(null));for(const[y,holes]of this.puzzle.holes)for(let x=0;x<10;x++)if(!holes.includes(x))this.grid[y][x]=['I','O','T','S','Z','J','L'][(x+y)%7];this.queue=this.puzzle.pieces.slice();this.cur=make(this.queue.shift());this.held=null;this.canHold=true;this.lines=0;this.score=0;this.status='play';this.history=[];this.lastRows=[];}
 cells(p=this.cur,c=p.c){return c.map(q=>[q[0]+p.x,q[1]+p.y]);}
 fits(p,c=p.c){return this.cells(p,c).every(([x,y])=>x>=0&&x<10&&y<20&&(y<0||!this.grid[y][x]));}
 move(dx){if(this.status!=='play'||![-1,1].includes(dx))return false;const p={...this.cur,x:this.cur.x+dx};if(!this.fits(p))return false;this.cur=p;return true;}
 rotate(){if(this.status!=='play'||this.cur.t==='O')return false;const n=this.cur.t==='I'?3:2,c=this.cur.c.map(q=>[n-q[1],q[0]]);for(const dx of [0,-1,1,-2,2]){const p={...this.cur,c,x:this.cur.x+dx};if(this.fits(p)){this.cur=p;return true;}}return false;}
 ghost(){let p=clone(this.cur);while(this.fits({...p,y:p.y+1}))p.y++;return p;}
 remember(){this.history.push(this.snapshot());if(this.history.length>30)this.history.shift();}
 down(){if(this.status!=='play')return false;const p={...this.cur,y:this.cur.y+1};if(this.fits(p)){this.cur=p;return true;}this.drop();return false;}
 drop(){if(this.status!=='play')return false;this.remember();this.cur=this.ghost();if(this.cells().some(([x,y])=>y<0)){this.status='retry';return true;}for(const[x,y]of this.cells())this.grid[y][x]=this.cur.t;const rows=[];for(let y=0;y<20;y++)if(this.grid[y].every(Boolean))rows.push(y);for(const y of rows){this.grid.splice(y,1);this.grid.unshift(Array(10).fill(null));}this.lastRows=rows;this.lines+=rows.length;this.score+=rows.length*100;if(this.lines>=this.puzzle.goal)this.status='won';else if(!this.queue.length)this.status='retry';else this.cur=make(this.queue.shift());this.canHold=true;return true;}
 hold(){if(this.status!=='play'||!this.canHold||!this.held&&!this.queue.length)return false;this.remember();const old=this.cur.t;if(this.held)this.cur=make(this.held);else this.cur=make(this.queue.shift());this.held=old;this.canHold=false;return true;}
 undo(){if(!this.history.length)return false;const s=this.history.pop();for(const k of ['grid','cur','queue','held','canHold','lines','score','status','lastRows'])this[k]=clone(s[k]);return true;}
 snapshot(){return clone({id:this.puzzle.id,grid:this.grid,cur:this.cur,queue:this.queue,held:this.held,canHold:this.canHold,lines:this.lines,score:this.score,status:this.status,lastRows:this.lastRows});}
}
const api={SH,KEY,PUZZLES,Game,make};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BlockPuzzles=api;
})(typeof window!=='undefined'?window:globalThis);
