/* Garden maze generation and a refresh-rate-independent held-step clock. */
(function(root){'use strict';
const SIZES={beginner:5,small:9,medium:15,large:21};
function generate(n,random=Math.random){let cells=Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>({x,y,walls:[true,true,true,true],seen:false})));let stack=[cells[0][0]];cells[0][0].seen=true;while(stack.length){let a=stack[stack.length-1],options=[];for(let [dx,dy,d,opp] of [[0,-1,0,2],[1,0,1,3],[0,1,2,0],[-1,0,3,1]]){let nx=a.x+dx,ny=a.y+dy;if(nx>=0&&ny>=0&&nx<n&&ny<n&&!cells[ny][nx].seen)options.push({target:cells[ny][nx],d,opp})}if(!options.length){stack.pop();continue}let v=options[Math.floor(random()*options.length)];a.walls[v.d]=false;v.target.walls[v.opp]=false;v.target.seen=true;stack.push(v.target)}return cells}
class Repeat{
 constructor(){this.clear();}
 clear(){this.dir=null;this.time=0;this.next=.28;this.accumulator=0;}
 press(dir){if(!['up','down','left','right'].includes(dir)||this.dir===dir)return false;this.clear();this.dir=dir;return true;}
 release(dir){if(this.dir===dir)this.clear();}
 tick(dt){if(!this.dir||!Number.isFinite(dt)||dt<=0)return 0;this.accumulator+=Math.min(.1,dt);let moves=0;for(let i=0;i<12&&this.accumulator+1e-9>=1/120;i++){this.accumulator=Math.max(0,this.accumulator-1/120);this.time+=1/120;if(this.time+1e-9>=this.next){moves++;this.next+=.16;}}return moves;}
}
const api={SIZES,generate,Repeat};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MazeGarden=api;
})(typeof window!=='undefined'?window:globalThis);
