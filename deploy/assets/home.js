/* Registry-driven homepage. Favorites keep their existing IDs and storage format. */
(function(){
'use strict';
const GAMES=window.KittyGames?KittyGames.all():(window.KITTY_GAMES||[]);
const KEY='kittyarcade-favorites';
const $=id=>document.getElementById(id);
const GROUPS=[
  {id:'create',title:'Create & play',hint:'Color, dress up, and discover something new.',icon:'create',tint:'#eee5ff',ink:'#7a49b4'},
  {id:'puzzles',title:'Puzzles & discovery',hint:'Match pictures and find your way.',icon:'puzzle',tint:'#fff0c8',ink:'#8e6518'},
  {id:'action',title:'Action & adventure',hint:'Race, catch, and play!',icon:'action',tint:'#d8f5e9',ink:'#12694f'},
  {id:'classic',title:'Classic Arcade',hint:'Retro favorites for older kids & grown-ups.',icon:'classic'}
];
// Display hints only: names, IDs, addresses, covers, and categories come from games.js.
const HINTS={color:'Make a colorful masterpiece',dressup:'Dress your kitty, your way',feed:'Treat your hungry friend',wheres:'Find the hidden kitties',
  maze:'Follow a path to the fish',memory:'Find the matching pairs',racing:'Ready, set, meow!',catch:'Catch a little fishy fun',claw:'Pick up a cuddly prize',tower:'Stack up to the stars',
  yarn:'Bounce, break & collect',pong:'Keep the rally going',blocks:'A little stacking strategy',invaders:'Guard the kitty kitchen',mazecat:'Explore, munch & escape',parade:'Grow your kitten parade'};
let filter='all',query='',persistence=true,searchOpen=false;
function parseFavorites(raw){try{const data=JSON.parse(raw);return Array.isArray(data)?[...new Set(data.filter(id=>typeof id==='string'))]:[];}catch(e){return [];}}
function readFavorites(fallback=[]){try{return parseFavorites(localStorage.getItem(KEY));}catch(e){persistence=false;return fallback;}}
let favorites=readFavorites();
function icon(name){const el=document.createElementNS('http://www.w3.org/2000/svg','svg');el.setAttribute('class','icon');el.setAttribute('aria-hidden','true');const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','#icon-'+name);el.appendChild(use);return el;}
function sound(name){if(window.KittySFX)KittySFX.play(name);}
function normalized(text){return String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
function matches(game){
  if(filter!=='all'&&(game.category||game.cat)!==filter)return false;
  const words=normalized(query).split(' ').filter(Boolean);
  const haystack=normalized(game.name+' '+(game.category||game.cat)+' '+(HINTS[game.id]||''));
  return words.every(word=>haystack.includes(word));
}
function visibleGames(){return GAMES.filter(matches);}
function updateHearts(){
  document.querySelectorAll('.heart').forEach(btn=>{
    const game=GAMES.find(g=>g.id===btn.closest('[data-id]').dataset.id);if(!game)return;
    const on=favorites.includes(game.id);btn.setAttribute('aria-pressed',String(on));
    btn.setAttribute('aria-label',(on?'Remove ':'Add ')+game.name+(on?' from':' to')+' favorites');
  });
}
function toggleFavorite(game,fromFavorite,wasFocused){
  // Preserve unknown IDs too (for example a new game not yet in this checkout).
  if(persistence)favorites=readFavorites(favorites);
  if(favorites.includes(game.id))favorites=favorites.filter(id=>id!==game.id);else favorites.push(game.id);
  try{localStorage.setItem(KEY,JSON.stringify(favorites));persistence=true;}catch(e){persistence=false;}
  const on=favorites.includes(game.id);updateHearts();renderFavorites();
  $('announcement').textContent=game.name+(on?' added to':' removed from')+' favorites.'+(!persistence&&on?' Kept for this visit.':'');
  if(fromFavorite&&wasFocused){
    const copy=[...$('grid').querySelectorAll('.game')].find(el=>el.dataset.id===game.id);
    if(copy)copy.querySelector('.heart').focus({preventScroll:true});
  }
  sound(on?'good':'click');
}
function card(game,lazy=false,favoriteCopy=false){
  const el=document.createElement('article');el.className='game';el.dataset.id=game.id;el.dataset.cat=game.category||game.cat;
  const a=document.createElement('a');a.href=game.url||game.href;a.setAttribute('aria-label','Open '+game.name);
  const art=document.createElement('div');art.className='art';
  const img=document.createElement('img');img.src=game.cover;img.alt=game.alt||game.name;img.width=800;img.height=600;img.decoding='async';if(lazy)img.loading='lazy';
  const tag=document.createElement('span');tag.className='tag';tag.textContent=game.tag;
  art.append(img,tag);
  const copy=document.createElement('span');copy.className='card-copy';
  const title=document.createElement('span');title.className='name';title.textContent=game.name;
  const hint=document.createElement('span');hint.className='game-hint';hint.textContent=game.description||HINTS[game.id]||'A new kitty adventure';
  copy.append(title,hint);a.append(art,copy);
  const btn=document.createElement('button');btn.type='button';btn.className='heart';btn.setAttribute('aria-pressed',String(favorites.includes(game.id)));
  btn.setAttribute('aria-label',(favorites.includes(game.id)?'Remove ':'Add ')+game.name+(favorites.includes(game.id)?' from':' to')+' favorites');
  // An inline path allows the filled state without changing the shared SVG sprite.
  btn.innerHTML='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path class="heart-shape" d="m12 20-7.5-7.4a4.5 4.5 0 1 1 7.5-5.2 4.5 4.5 0 1 1 7.5 5.2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  btn.addEventListener('click',()=>toggleFavorite(game,favoriteCopy,document.activeElement===btn));
  el.append(a,btn);return el;
}
function groupSection(group,games,budget){
  const section=document.createElement('section');section.className='game-section'+(group.id==='classic'?' classic-section':'');section.dataset.category=group.id;
  section.style.setProperty('--section-tint',group.tint||'#493366');section.style.setProperty('--section-ink',group.ink||'#f7c669');
  const heading=document.createElement('div');heading.className='section-heading';
  const symbol=document.createElement('div');symbol.className='heading-symbol';symbol.appendChild(icon(group.icon));
  const words=document.createElement('div');
  if(group.id==='classic'){const badge=document.createElement('span');badge.className='classic-eyebrow';badge.textContent='THE CLASSIC CORNER';words.appendChild(badge);}
  const title=document.createElement('h3');title.id='group-'+group.id;title.textContent=group.title;
  const hint=document.createElement('p');hint.textContent=group.hint;words.append(title,hint);section.setAttribute('aria-labelledby',title.id);
  const count=document.createElement('span');count.className='group-count';count.textContent=games.length+(games.length===1?' game':' games');
  heading.append(symbol,words,count);
  const grid=document.createElement('div');grid.className='games';
  // One eager-image budget across all groups; growing collections remain lazy below it.
  games.forEach(game=>{const eager=budget.remaining>0;if(eager)budget.remaining--;grid.appendChild(card(game,!eager));});
  section.append(heading,grid);return section;
}
function renderFavorites(){
  const relevant=GAMES.filter(game=>favorites.includes(game.id)&&matches(game)&&((game.category||game.cat)==='classic')===(filter==='classic'));
  $('favorites').hidden=!relevant.length||!!query.trim();$('favGrid').replaceChildren();
  relevant.forEach((game,i)=>$('favGrid').appendChild(card(game,i>=4,true)));
  $('favHint').textContent=filter==='classic'?'Your favorite classics, ready for another round.':'Your favorite kitty adventures, all together.';
}
function updateArea(){
  const classic=filter==='classic';document.body.dataset.view=classic?'classic':'kids';
  document.querySelectorAll('[data-area]').forEach(a=>{if((a.dataset.area==='classic')===classic)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.querySelectorAll('[data-filter]').forEach(btn=>{const on=btn.dataset.filter===filter;btn.setAttribute('aria-pressed',String(on));btn.classList.toggle('active',on);});
  $('heroTitle').innerHTML=classic?'Classic<br><span>Arcade</span>':'Pick a game.<br><span>Let’s play!</span>';
  $('heroKicker').textContent=classic?'OLD FAVORITES. NEW HIGH SCORES.':'LITTLE PAWS. BIG ADVENTURES.';
  $('heroLead').innerHTML=classic?'Retro favorites for older kids<br>and grown-ups, too.':'A world of kitty games, made for little imaginations.';
  const count=GAMES.filter(g=>((g.category||g.cat)==='classic')===classic).length;
  $('heroCount').textContent=count+(classic?' arcade favorites':' kitty games')+' · No ads. No sign-ups.';
  $('gameSearch').placeholder=classic?'Find a classic':'Find a game';
  $('gridTitle').textContent=query.trim()?'Search results':classic?'Ready for another round?':filter==='all'?'Find your next favorite':GROUPS.find(g=>g.id===filter).title;
  $('viewKicker').textContent=classic?'A LITTLE NOSTALGIA. A LOT OF KITTY.':'SOMETHING FOR EVERY LITTLE IMAGINATION';
}
function surprisePool(){return visibleGames().filter(g=>filter==='classic'||(g.category||g.cat)!=='classic');}
function render(){
  updateArea();const visible=visibleGames();const fragment=document.createDocumentFragment();const budget={remaining:4};
  for(const group of GROUPS){const games=visible.filter(g=>(g.category||g.cat)===group.id);if(games.length)fragment.appendChild(groupSection(group,games,budget));}
  $('grid').replaceChildren(fragment);$('emptyState').hidden=visible.length!==0;
  $('clearSearch').hidden=!query;
  if(query)searchOpen=true;
  document.querySelector('.browse-tools').dataset.searchOpen=String(searchOpen);
  $('toggleSearch').setAttribute('aria-expanded',String(searchOpen));
  $('toggleSearch').setAttribute('aria-label',searchOpen?'Close search':'Find a game');
  $('toggleSearch').title=searchOpen?'Close search':'Find a game';$('resetFilters').textContent=filter==='classic'?'Show all classics':'Show all games';
  const kids=visible.filter(g=>(g.category||g.cat)!=='classic').length;
  $('resultsCount').textContent=filter==='all'&&!query.trim()?kids+' kids games + '+(visible.length-kids)+' classics':visible.length+(visible.length===1?' game':' games');
  $('surprise').disabled=surprisePool().length===0;renderFavorites();
}
function setFilter(next,fromHash=false){
  const changedArea=(filter==='classic')!==(next==='classic');filter=next;
  render();
  if(!fromHash){const want=next==='all'?'':('#'+next);if(location.hash!==want)history.pushState(null,'',location.pathname+location.search+want);}
  if(changedArea)window.scrollTo({top:0,behavior:'instant'});
}
function openBook(scroll=true){
  $('stickers').open=true;
  if(scroll)requestAnimationFrame(()=>$('stickers').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
}
function fromHash(){
  const hash=location.hash.slice(1).toLowerCase();
  if(hash==='stickers'){const saved=history.state&&history.state.kittyFilter;setFilter(['classic','create','puzzles','action'].includes(saved)?saved:'all',true);openBook();return;}
  setFilter(['create','puzzles','action','classic'].includes(hash)?hash:'all',true);
}
function renderStickers(){
  if(!window.KittyStickers)return;
  const count=KittyStickers.renderBook($('stickerBook'));
  $('stickerCount').textContent=count.got?count.got+' of '+count.total+' little keepsakes collected.':'Play a game to collect your first sticker.';
  const owned=KittyStickers.owned();const previews=KittyStickers.CATALOG.filter(s=>owned[s.id]).slice(-3);
  $('stickerPreview').innerHTML=(previews.length?previews:KittyStickers.CATALOG.slice(0,3)).map(s=>KittyStickers.art(s.id,42,!owned[s.id])).join('');
}
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{setFilter(btn.dataset.filter);sound('click');}));
document.querySelectorAll('[data-area]').forEach(a=>a.addEventListener('click',event=>{event.preventDefault();query='';$('gameSearch').value='';setFilter(a.dataset.area==='classic'?'classic':'all');sound('click');}));
$('gameSearch').addEventListener('input',()=>{query=$('gameSearch').value;render();$('announcement').textContent=visibleGames().length+' games found.';});
$('gameSearch').addEventListener('search',()=>{query=$('gameSearch').value;render();});
document.querySelector('.search').addEventListener('submit',event=>event.preventDefault());
$('toggleSearch').addEventListener('click',()=>{searchOpen=!searchOpen;if(!searchOpen){query='';$('gameSearch').value='';}render();if(searchOpen)$('gameSearch').focus();});
document.querySelector('.skip-link').addEventListener('click',event=>{event.preventDefault();$('collection').focus({preventScroll:true});$('collection').scrollIntoView({block:'start'});});
$('clearSearch').addEventListener('click',()=>{query='';$('gameSearch').value='';render();$('gameSearch').focus();});
$('resetFilters').addEventListener('click',()=>{query='';$('gameSearch').value='';setFilter(filter==='classic'?'classic':'all');$('gameSearch').focus();});
$('surprise').addEventListener('click',()=>{const games=surprisePool();if(!games.length)return;sound('sparkle');const game=games[Math.floor(Math.random()*games.length)];location.href=game.url||game.href;});
document.querySelector('.book-shortcut').addEventListener('click',event=>{event.preventDefault();if(location.hash!=='#stickers')history.pushState({kittyFilter:filter},'',location.pathname+location.search+'#stickers');openBook();});
$('stickers').addEventListener('toggle',()=>{document.querySelector('.book-label').textContent=$('stickers').open?'Close sticker book':'Open sticker book';});
$('backToTop').addEventListener('click',()=>{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.querySelector('[data-area][aria-current=page]').focus({preventScroll:true});});
window.addEventListener('hashchange',fromHash);
window.addEventListener('pageshow',event=>{const restored=$('gameSearch').value;if(event.persisted){if(persistence)favorites=readFavorites(favorites);query=restored;render();renderStickers();}else if(restored!==query){query=restored;render();}});
window.addEventListener('storage',event=>{if(event.key===KEY){favorites=parseFavorites(event.newValue);updateHearts();renderFavorites();}if(event.key==='kittyarcade-stickers')renderStickers();});
window.addEventListener('kitty-sticker',renderStickers);
fromHash();renderStickers();
})();
