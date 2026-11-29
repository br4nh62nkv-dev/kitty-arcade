/* Optional authored building ideas. Original construction, physics and saves stay independent. */
(function(root){
  'use strict';
  const M=typeof module!=='undefined'&&module.exports?require('./model.js'):root.IsoBuilder;
  const KEY='kittyarcade-kitty-builder-missions-v1';
  const piece=(id,type,x,y,rot=0)=>({id:'i'+id,type,x,y,rot,z:0});
  const flower=piece(80,'flowers',7,2),tree=piece(81,'tree',8,5);
  const definitions=[
    {id:'lookout',title:'Little treehouse',subtitle:'Build a way up',instruction:'Add a ramp so your kitty can visit the raised deck.',hint:'The ramp’s flag touches the deck. Its paw stays on the grass.',parts:[piece(1,'platform',3,4),flower,tree],spots:[piece(90,'ramp',2,4)],goals:[{owner:'i1',part:0}],needs:{ramps:1},target:{x:3.5,y:4.5,z:1},color:'#d5eee1'},
    {id:'bridge',title:'Cross the gap',subtitle:'Join two little ledges',instruction:'Add a bridge between the two blocks.',hint:'Bridge dots touch the two blocks. Turn the bridge to face across the gap.',parts:[piece(1,'block',2,4),piece(2,'block',5,4),piece(3,'ramp',1,4),flower,tree],spots:[piece(90,'bridge',3,4)],goals:[{owner:'i2',part:0}],needs:{ramps:1,bridges:2},target:{x:5.5,y:4.5,z:1},color:'#dcdafa'},
    {id:'bounce',title:'A bouncy hello',subtitle:'Make room for a bounce',instruction:'Put a trampoline on the star’s diamond.',hint:'The star is on the grass. Put the Bounce piece there, with clear space above it.',parts:[flower,tree],spots:[piece(90,'trampoline',3,4)],goals:[{type:'trampoline',x:3,y:4,rot:0,part:0}],needs:{bounces:1},target:{x:3.5,y:4.5,z:0},color:'#fbe2ef'},
    {id:'slide',title:'Slide surprise',subtitle:'Up, then whee!',instruction:'Put the slide’s ladder on the star.',hint:'The ladder starts at the star. Follow the arrow on the slide preview, and leave both landings clear.',parts:[flower,tree],spots:[piece(90,'slide',3,4)],goals:[{type:'slide',x:3,y:4,part:0}],needs:{slides:1},target:{x:3.5,y:4.5,z:0},color:'#ffe8bf'},
    {id:'parade',title:'Playground parade',subtitle:'Bring your ideas together',instruction:'Add a ramp and bridge. Your kitty will cross, slide and come home.',hint:'First join the gate to the left block with a ramp. Then bridge the gap between the blocks.',parts:[piece(1,'block',2,4),piece(2,'block',5,4),piece(4,'slide',7,5,1),flower,piece(81,'tree',9,3)],spots:[piece(90,'ramp',1,4),piece(91,'bridge',3,4)],goals:[{owner:'i2',part:0},{owner:'i4',part:0},{ground:true,x:8,y:7}],needs:{ramps:1,bridges:2,slides:1},target:{x:8.5,y:7.5,z:0},color:'#ddf0ef'}
  ];
  const get=id=>M.clone(definitions.find(d=>d.id===id)||null);
  const all=()=>M.clone(definitions);
  const solved=id=>{const d=get(id);return d?M.clone(d.parts.concat(d.spots)):[];};
  function validate(id,objects){
    const d=get(id);if(!d)return 'Choose a building idea.';
    const error=M.validate(objects);if(error)return error;
    if(d.parts.some(p=>{const q=objects.find(q=>q.id===p.id);return !q||Object.entries(p).some(([k,v])=>q[k]!==v);}))return 'This piece belongs to the idea. Move a piece you added.';
    const added=objects.filter(p=>!d.parts.some(q=>q.id===p.id));
    if(added.some(p=>M.base(p)!==0||!d.spots.some(q=>q.type===p.type)))return 'Try one of the pieces shown for this idea.';
    if(d.spots.some(s=>added.filter(p=>p.type===s.type).length>d.spots.filter(p=>p.type===s.type).length))return 'Move your piece, or put it away to try a new spot.';
    return '';
  }
  function assess(id,objects){
    const d=get(id),error=validate(id,objects);if(error)return {ready:false,message:error,path:[],goals:[]};
    const graph=M.buildGraph(objects),goals=[];let from=M.startId(),path=[from];
    for(const goal of d.goals){
      const node=[...graph.nodes.values()].find(n=>goal.ground?n.type==='ground'&&n.x===goal.x&&n.y===goal.y:goal.owner?n.owner===goal.owner&&n.part===goal.part:n.type===goal.type&&n.x===goal.x&&n.y===goal.y&&(goal.rot===undefined||n.rot===goal.rot)&&n.part===goal.part);
      const section=node?M.plan(graph,from,node.id):[];
      if(!section.length)return {ready:false,message:d.hint,path:[],goals:[]};
      path.push(...section.slice(1));goals.push(node.id);from=section.at(-1);
    }
    const home=M.route(graph,from,M.startId());
    if(!home.length)return {ready:false,message:'Leave a clear path back to the gate.',path:[],goals:[]};
    path.push(...home.slice(1));
    const types=new Set(path.map(id=>graph.nodes.get(id)?.type));
    if(Object.keys(d.needs).some(k=>!types.has({ramps:'ramp',bridges:'bridge',slides:'slide',bounces:'trampoline'}[k])))return {ready:false,message:d.hint,path:[],goals:[]};
    return {ready:true,message:'Ready for a little adventure!',path,goals};
  }
  class Trial extends M.Simulation{
    constructor(id,objects,kitty='pip'){
      super(objects);this.kind='mission';this.ideaId=id;this.kitty=kitty==='mochi'?'mochi':'pip';this.cat.coat=this.kitty;this.completed=false;this.visited=[];
      const checked=assess(id,objects);this.ready=checked.ready;this.goals=checked.goals;this.path=checked.ready?checked.path:[this.current];this.index=0;this.cat.state=checked.ready?'walk':'idle';
    }
    choose(){this.path=[this.current];this.index=0;this.cat.state='idle';}
    visit(node){if(this.goals.includes(node.id)&&!this.visited.includes(node.id))this.visited.push(node.id);}
    step(dt){if(!this.completed)super.step(dt*(this.kitty==='mochi'?.82:1));}
    arrive(){
      const needs=get(this.ideaId).needs;
      this.completed=this.ready&&this.current===M.startId()&&this.goals.every(id=>this.visited.includes(id))&&Object.entries(needs).every(([k,n])=>this.metrics[k]>=n);
      this.cat.state=this.completed?'dance':'idle';if(this.completed)this.emit('missionDone',this.ideaId);
    }
    snapshot(){return {...super.snapshot(),kind:this.kind,ideaId:this.ideaId,kitty:this.kitty,ready:this.ready,completed:this.completed,visited:M.clone(this.visited),goals:M.clone(this.goals)};}
  }
  function readBook(raw){
    if(raw===null)return {status:'new',done:[]};
    try{
      if(typeof raw!=='string'||raw.length>4096)throw Error();const v=JSON.parse(raw);
      if(v&&Number.isInteger(v.version)&&v.version>1)return {status:'future',done:[]};
      if(!v||v.version!==1||!Array.isArray(v.done)||v.done.length>5||Object.keys(v).sort().join()!=='done,version'||v.done.some(id=>!get(id))||new Set(v.done).size!==v.done.length)throw Error();
      return {status:'loaded',done:v.done.slice()};
    }catch(e){return {status:'invalid',done:[]};}
  }
  function book(storage){try{return readBook(storage.getItem(KEY));}catch(e){return {status:'blocked',done:[]};}}
  function award(id,storage){
    if(!get(id))return false;const record=book(storage);if(record.done.includes(id))return true;
    if(!['new','loaded'].includes(record.status))return false;
    try{storage.setItem(KEY,JSON.stringify({version:1,done:record.done.concat(id)}));return true;}catch(e){return false;}
  }
  const api={KEY,all,get,solved,validate,assess,Trial,readBook,book,award};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BuilderMissions=api;
})(typeof window!=='undefined'?window:globalThis);
