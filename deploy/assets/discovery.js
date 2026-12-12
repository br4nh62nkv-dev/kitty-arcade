/* Home-only discovery: no external requests, accounts, timestamps or game writes. */
(function(){
  'use strict';
  const M=window.KittyDiscoveryModel,dialog=document.getElementById('playChooser');
  if(!M||!dialog||!window.KittyGames)return;
  const $=id=>document.getElementById(id),games=KittyGames.all();
  let storage;try{storage=window.localStorage;}catch(e){storage=null;}
  const recent=M.recentStore(storage),picker=M.picker(games,()=>recent.read());
  let topic='all',selected=null,previousOverflow='',opener=null;
  function announce(text){$('announcement').textContent=text;}
  function refresh(){
    const classic=document.body.dataset.view==='classic';
    $('chooseGame').hidden=classic||typeof dialog.showModal!=='function'||!picker.count('all');
    const filter=document.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter||'all';
    const searching=!!$('gameSearch').value.trim();
    const picks=recent.read().map(id=>games.find(g=>g.id===id)).filter(g=>g&&((g.category||g.cat)==='classic')===classic&&(filter==='all'||(g.category||g.cat)===filter)).slice(0,3);
    $('recentGames').hidden=!picks.length||searching;
    $('recentList').replaceChildren();
    for(const game of picks){
      const a=document.createElement('a');a.className='recent-pick';a.href=game.url;a.dataset.gameId=game.id;a.setAttribute('aria-label','Play '+game.name+' again');
      const img=document.createElement('img');img.src=game.cover;img.alt='';img.width=96;img.height=72;img.decoding='async';
      const words=document.createElement('span'),label=document.createElement('span'),name=document.createElement('strong');
      label.className='recent-label';label.textContent='Play again';name.textContent=game.name;words.append(label,name);a.append(img,words);$('recentList').append(a);
    }
    $('recentHint').textContent=recent.isPersistent()?'A little shortcut back to the fun.':'Your picks for this visit.';
  }
  function remember(id){if(!games.some(g=>g.id===id))return;recent.remember(id);}
  function suggest(want){
    topic=want;selected=picker.next(topic);
    dialog.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===topic)));
    if(!selected){$('choosePlay').hidden=true;$('chooseAgain').disabled=true;$('chooseName').textContent='Try another kind of play';return;}
    $('chooseCover').src=selected.cover;$('chooseCover').alt=selected.alt||selected.name;
    $('chooseName').textContent=selected.name;$('chooseDescription').textContent=selected.description||gameHint(selected.id);
    $('choosePlay').hidden=false;$('choosePlay').href=selected.url;$('choosePlay').dataset.gameId=selected.id;
    $('choosePlay').setAttribute('aria-label','Play '+selected.name);
    $('chooseAgain').disabled=picker.count(topic)<2;
  }
  function gameHint(id){return {color:'Make a colorful masterpiece.',wheres:'Find the hidden kitties.',dressup:'Create a look for your kitty.',memory:'Find the matching pictures.',maze:'Follow a path to the fish.',racing:'Ready, set, meow!',tower:'Stack up to the stars.',claw:'Pick up a cuddly prize.',catch:'Meet the fish in Pip’s pond.'}[id]||'A new kitty adventure is ready.';}
  $('chooseGame').addEventListener('click',()=>{
    const active=document.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter;
    suggest(['create','puzzles','action'].includes(active)?active:'all');
    opener=$('chooseGame');previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();
    if(window.KittySFX)KittySFX.play('click');
  });
  $('chooseClose').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  dialog.addEventListener('keydown',e=>{
    if(e.key!=='Tab')return;
    const items=[...dialog.querySelectorAll('button:not(:disabled),a[href]')].filter(el=>el.getClientRects().length);
    const first=items[0],last=items[items.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  });
  dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;if(opener?.isConnected)opener.focus({preventScroll:true});});
  dialog.querySelectorAll('[data-topic]').forEach(b=>b.addEventListener('click',()=>{suggest(b.dataset.topic);if(window.KittySFX)KittySFX.play('click');}));
  $('chooseAgain').addEventListener('click',()=>{suggest(topic);if(window.KittySFX)KittySFX.play('click');});
  $('clearRecent').addEventListener('click',()=>{recent.clear();refresh();$('chooseGame').hidden?document.querySelector('[data-area][aria-current="page"]').focus():$('chooseGame').focus();announce('Recent picks cleared. Your game progress and favorites are still here.');});
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-game-id]');if(a&&!e.defaultPrevented&&e.button===0)remember(a.dataset.gameId);});
  document.addEventListener('auxclick',e=>{const a=e.target.closest('a[data-game-id]');if(a&&!e.defaultPrevented&&e.button===1)remember(a.dataset.gameId);});
  window.addEventListener('pageshow',()=>{if(dialog.open)dialog.close();refresh();});
  window.addEventListener('storage',e=>{if(e.key===M.KEY)refresh();});
  window.addEventListener('focus',refresh);
  window.KittyDiscovery={remember,refresh};refresh();
})();
