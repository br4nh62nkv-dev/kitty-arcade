(()=>{
const $=id=>document.getElementById(id);
const FACES=['cat-orange','cat-black','cat-white','cat-calico','yarn','fish','mouse','milk','bow','paw','bell','box'];
const LABELS={'cat-orange':'orange kitty','cat-black':'black kitty','cat-white':'white kitty','cat-calico':'calico kitty',yarn:'ball of yarn',fish:'blue fish',mouse:'toy mouse',milk:'bowl of milk',bow:'pink bow',paw:'paw print',bell:'bell collar',box:'kitty in a box'};
FACES.forEach(f=>{const i=new Image();i.src='assets/'+f+'.webp';});
let deck="original",assisted=false,misses=0,pending=[],timer=0,lastTick=0;
let pairs=6,cards=[],flipped=[],matches=0,moves=0,lock=false,round=0;
function memBestKey(p){return MemoryDecks.bestKey(deck,p||pairs,assisted);}
function loadMemBest(p){try{const v=localStorage.getItem(memBestKey(p));return MemoryDecks.readBest(v);}catch(e){return null;}}
function saveMemBest(){const cur=loadMemBest(pairs),nb=cur==null||moves<cur;if(nb){try{localStorage.setItem(memBestKey(pairs),String(moves));}catch(e){}}return nb;}
const board=$('board');
const atlas=new Image();atlas.src='../assets/kitty-celebrations-v4.png';
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function cols(n){return n<=8?4:n<=12?(innerWidth>innerHeight&&innerWidth>700?6:4):(innerWidth>innerHeight&&innerWidth>700?5:4);}
function layout(){
  const n=cards.length;if(!n)return;
  const gap=n>12?7:9;
  // Fit every card on screen (no scrolling), as large as the screen allows.
  const top=board.getBoundingClientRect().top;
  const frame=getComputedStyle(board),body=getComputedStyle(document.body);
  const borders=parseFloat(frame.borderTopWidth)+parseFloat(frame.borderBottomWidth);
  const availH=Math.max(90,window.innerHeight-top-borders-parseFloat(body.paddingBottom));
  const viewportWidth=window.innerWidth-parseFloat(body.paddingLeft)-parseFloat(body.paddingRight);
  const availW=Math.max(120,Math.min(viewportWidth,document.querySelector('.app').clientWidth)-10);
  const maxCell=Math.min(380,Math.max(130,Math.round(window.innerHeight/3)));
  let best=null;
  for(let c=2;c<=Math.min(n,10);c++){
    const r=Math.ceil(n/c),waste=r*c-n;if(waste>=c)continue;
    const cell=Math.floor(Math.min((availW-gap*(c-1))/c,(availH-gap*(r-1))/r,maxCell));
    const score=cell*(waste?0.85:1);
    if(!best||score>best.score)best={c,cell,score};
  }
  const c=best.c,cell=Math.max(44,best.cell);
  board.style.gap=gap+'px';
  board.style.gridTemplateColumns=`repeat(${c},${cell}px)`;
  board.style.width=(cell*c+gap*(c-1))+'px';
}
window.addEventListener('resize',layout);
// WebKit may deliver window resize after the responsive header has reflowed.
// Observe the actual layout as well, including split-view and browser chrome changes.
if(window.ResizeObserver)new ResizeObserver(layout).observe(document.querySelector('.app'));
if(window.visualViewport)window.visualViewport.addEventListener('resize',layout);
function newGame(p){
  round++;pending=[];cancelAnimationFrame(timer);timer=0;lastTick=0;assisted=$("firstLook").checked;misses=0;
  pairs=p||pairs;matches=0;moves=0;flipped=[];lock=false;
  $('matches').textContent=0;$('moves').textContent=0;$('total').textContent=pairs;
  $('win').classList.remove('show');$('pick').classList.remove('show');board.inert=false;
  const chosen=shuffle(MemoryDecks.decks[deck].faces.map(f=>f.id)).slice(0,pairs);
  cards=shuffle([...chosen,...chosen]).map((f,i)=>({id:i,face:f,flipped:false,matched:false}));
  board.innerHTML='';
  cards.forEach((card,i)=>{
    const el=document.createElement('button');
    el.className='card';el.setAttribute('aria-label','Hidden card');
    el.innerHTML=`<div class="in"><div class="face back"></div><div class="face front">${MemoryDecks.picture(card.face)}</div></div>`;
    el.onclick=()=>flip(i,el);
    board.appendChild(el);
  });
  document.body.dataset.deckSkin=deck;layout();updateHint();
  if(assisted){lock=true;board.querySelectorAll('.card').forEach(el=>el.classList.add('preview'));$('memoryNote').textContent='A little look… then find the pairs!';later(()=>{board.querySelectorAll('.card').forEach(el=>el.classList.remove('preview'));lock=false;updateHint();},2500);}
}
const SFX=n=>{if(window.KittySFX)KittySFX.play(n);};let dancer=null;
function flip(i,el){
  if(document.hidden||$('pick').classList.contains('show')||$('win').classList.contains('show')||lock||cards[i].flipped||cards[i].matched)return;
  cards[i].flipped=true;el.classList.add('flipped');el.setAttribute('aria-label',MemoryDecks.face(cards[i].face).label);
  SFX('flip');
  flipped.push({i,el});
  updateHint();
  if(flipped.length===2){
    lock=true;moves++;$('moves').textContent=moves;
    const [a,b]=flipped;
    if(cards[a.i].face===cards[b.i].face){
      cards[a.i].matched=cards[b.i].matched=true;
      a.el.classList.add('matched');b.el.classList.add('matched');
      misses=0;matches++;$('matches').textContent=matches;
      const r=round;
      setTimeout(()=>{if(r===round)SFX('match')},180);
      flipped=[];lock=false;
      updateHint();if(matches===pairs)later(()=>{if(r===round)showWin()},700);
    }else{
      const r=round;
      setTimeout(()=>{if(r===round)SFX('oops')},500);
      misses++;updateHint();later(()=>{
        if(r!==round)return;
        a.el.classList.remove('flipped');b.el.classList.remove('flipped');
        a.el.setAttribute('aria-label','Hidden card');b.el.setAttribute('aria-label','Hidden card');
        cards[a.i].flipped=cards[b.i].flipped=false;
        flipped=[];lock=false;updateHint();
      },900);
    }
  }
}
function later(fn,ms){pending.push({fn,remaining:ms,round});tickSoon();}
function tickSoon(){if(!timer&&!document.hidden&&pending.length)timer=requestAnimationFrame(tick);}
function tick(now){timer=0;const dt=lastTick?Math.min(100,now-lastTick):0;lastTick=now;const ready=[];pending=pending.filter(t=>{if(t.round!==round)return false;t.remaining-=dt;if(t.remaining<=0){ready.push(t);return false;}return true;});ready.forEach(t=>t.fn());if(!pending.length)lastTick=0;tickSoon();}
function updateHint(){const available=misses>=2&&!lock&&flipped.length===0&&matches<pairs;$('hintPair').disabled=!available;$('hintPair').title=available?'See one pair, then find it yourself':'A little peek appears after two missed pairs';$('memoryNote').textContent=assisted?'A little help · your usual best stays safe.':available?'Need a hand? Try a little peek.':'Find two pictures that match.';}
$('hintPair').onclick=()=>{if($('hintPair').disabled)return;const card=cards.find(c=>!c.matched),indices=cards.map((c,i)=>c.face===card.face?i:-1).filter(i=>i>=0);assisted=true;lock=true;indices.forEach(i=>board.children[i].classList.add('preview'));updateHint();$('memoryNote').textContent='Here is one pair. Remember where they are!';later(()=>{indices.forEach(i=>board.children[i].classList.remove('preview'));lock=false;misses=0;updateHint();},1800);};
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(timer);timer=0;lastTick=0;if(!document.hidden)tickSoon();});
Object.entries(MemoryDecks.decks).forEach(([id,d])=>{const b=document.createElement('button');b.type='button';b.dataset.deck=id;b.setAttribute('aria-pressed',String(id===deck));b.innerHTML=MemoryDecks.picture(d.faces[0].id)+'<span>'+d.name+'</span>';b.onclick=()=>{deck=id;assisted=$('firstLook').checked;document.querySelectorAll('[data-deck]').forEach(el=>{if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(el.dataset.deck===deck));});paintLevelBests();SFX('tap');};$('deckPicker').append(b);});
$('firstLook').onchange=()=>{assisted=$('firstLook').checked;paintLevelBests();};
function stopCele(){if(dancer)dancer.stop();if(window.KittyCelebrate)KittyCelebrate.stop();}
function showWin(){
  const nb=saveMemBest();
  if(window.KittyStickers){KittyStickers.award('memory-first-win');if(nb)KittyStickers.award('memory-new-best');}
  const best=loadMemBest(pairs);
  $('winText').textContent=`You found all ${pairs} pairs in ${moves} moves!`+(nb?' New best!':' Best: '+best+'.')+(assisted?' With a little help.':'')+(deck==='original'?'':' '+MemoryDecks.decks[deck].name+' deck.');
  $('win').classList.add('show');board.inert=true;
  const cv=$('cele'),r=cv.getBoundingClientRect();
  if(dancer)dancer.stop();
  if(window.KittyCelebrate)dancer=KittyCelebrate.celebrate({canvas:cv,around:cv,atlas,col:Math.floor(Math.random()*4),width:r.width||300,height:r.height||200}).dancer;
}
function showPicker(){stopCele();assisted=$("firstLook").checked;round++;pending=[];cancelAnimationFrame(timer);timer=0;lastTick=0;paintLevelBests();$('win').classList.remove('show');$('pick').classList.add('show');board.inert=true;}
document.querySelectorAll('.lvl').forEach(b=>b.onclick=()=>newGame(+b.dataset.pairs));
$('again').onclick=()=>{stopCele();newGame();};
$('change').onclick=showPicker;
$('level').onclick=showPicker;
function paintLevelBests(){document.querySelectorAll('.lvl').forEach(b=>{const p=+b.dataset.pairs,best=loadMemBest(p);let tag=b.querySelector('.best');if(!tag){tag=document.createElement('span');tag.className='best';tag.style.cssText='display:block;font-size:11px;opacity:.85';b.appendChild(tag);}tag.textContent=best==null?'No best yet':'Best: '+best+' moves';});}
paintLevelBests();
window.addEventListener('kitty-sticker',paintLevelBests);
window.__kittyMemory={newGame,getRound:()=>round,getMatches:()=>matches,getLock:()=>lock,getFlipped:()=>flipped.slice(),getCards:()=>cards,flip:(i)=>{const el=board.children[i];if(el)el.click()},loadBest:loadMemBest,getMoves:()=>moves,getPairs:()=>pairs,state:()=>({deck,assisted,misses,pending:pending.length,preview:!!board.querySelector(".preview"),bestKey:memBestKey(pairs)})};
})();
