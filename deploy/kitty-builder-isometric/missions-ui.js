/* Pictured, optional ideas; browser progress is separate from every garden. */
(function(){
  'use strict';
  class Ideas{
    constructor(actions){
      this.actions=actions;this.kitty='pip';this.session=new Set();this.saved=true;this.state='';
      const $=id=>document.getElementById(id);this.$=$;
      $('buildIdeas').onclick=()=>this.open();$('missionIdeas').onclick=()=>this.open();
      $('closeIdeas').onclick=()=>$('buildIdeasDialog').close();
      $('missionHint').onclick=()=>actions.hint();$('missionReset').onclick=()=>actions.reset();$('missionExit').onclick=()=>actions.exit();
      for(const b of document.querySelectorAll('[data-idea-kitty]')){
        const id=b.dataset.ideaKitty;b.innerHTML=IsoArt.friendIcon(id)+'<span>'+ (id==='pip'?'Pip':'Mochi')+'</span>';
        b.onclick=()=>{this.kitty=id;for(const button of document.querySelectorAll('[data-idea-kitty]'))button.setAttribute('aria-pressed',String(button===b));};
      }
      for(const idea of BuilderMissions.all()){
        const b=document.createElement('button');b.type='button';b.className='idea-card';b.dataset.idea=idea.id;b.style.setProperty('--idea-color',idea.color);
        const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');b.appendChild(canvas);
        const copy=document.createElement('span');copy.className='idea-copy';const title=document.createElement('strong');title.textContent=idea.title;const note=document.createElement('span');note.textContent=idea.subtitle;const done=document.createElement('small');done.className='idea-done';copy.append(title,note,done);b.appendChild(copy);
        b.onclick=()=>{if(actions.start(idea.id,this.kitty))$('buildIdeasDialog').close();};$('ideaCards').appendChild(b);
      }
    }
    record(){try{return BuilderMissions.book(localStorage);}catch(e){return {status:'blocked',done:[]};}}
    open(){
      this.actions.beforeOpen();const record=this.record();
      for(const b of document.querySelectorAll('[data-idea]')){
        const done=record.done.includes(b.dataset.idea)||this.session.has(b.dataset.idea);b.querySelector('.idea-done').textContent=done?'Made it!':'Let’s build';
      }
      this.$('ideasNotice').textContent=!this.saved||!['loaded','new'].includes(record.status)?'You can play every idea. This browser cannot keep new completed cards.':'Every idea is open. Take your time, try again, and make it your way.';
      this.$('buildIdeasDialog').showModal();
      requestAnimationFrame(()=>{for(const b of document.querySelectorAll('[data-idea]')){const objects=BuilderMissions.solved(b.dataset.idea),r=new IsoArt.Renderer(b.querySelector('canvas'));r.resize();r.frameGarden(objects);r.draw(objects,null,{allFloors:true,level:0,reduced:true,valid:true});}});
    }
    finish(id){this.session.add(id);try{this.saved=BuilderMissions.award(id,localStorage);}catch(e){this.saved=false;}}
    sync(mission,sim){
      this.$('missionBar').hidden=!mission;if(!mission){this.state='';return;}
      const idea=BuilderMissions.get(mission.id),ready=!sim&&this.actions.ready().ready,preview=!sim&&this.actions.preview(),key=[mission.id,mission.kitty,!!sim,sim?.completed,sim?.paused,ready,preview].join(':');
      if(key===this.state)return;this.state=key;this.$('missionTitle').textContent=idea.title;
      this.$('missionMessage').textContent=sim?.completed?'You did it! Your kitty is safely home.':sim?sim.paused?'Taking a little break.':(mission.kitty==='mochi'?'Mochi':'Pip')+' is trying your creation…':preview?idea.hint:ready?'Ready! Let your kitty try it.':idea.instruction;
      this.$('missionHint').disabled=!!sim;this.$('missionReset').disabled=!!sim;this.$('missionIdeas').disabled=!!sim&&!sim.completed;this.$('missionIdeas').textContent=sim?.completed?'More ideas':'Ideas';
    }
  }
  window.BuilderIdeas=Ideas;
})();
