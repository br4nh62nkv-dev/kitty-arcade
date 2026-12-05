/* Kitty Arcade game list. The homepage builds its cards from this file. */
(function(){
'use strict';
var GAMES=[
  {id:'rescue',name:'Kitty Rescue',url:'kitty-rescue/index.html',cover:'assets/covers/rescue-df88a907.webp',category:'puzzles',tag:'Puzzles',alt:'Kitty Rescue',description:'Draw a little path. Bring a kitten home'},
  {id:'bakery',name:'Kitty Bakery',url:'kitty-bakery/index.html',cover:'assets/covers/bakery-16ebc210.webp',category:'create',tag:'Create',alt:'Kitty Bakery',description:'Mix, bake, and make a sweet little treat'},
  {id:'balloons',name:'Kitty Balloon Pop',url:'kitty-balloon-pop/index.html',cover:'assets/covers/balloons-26c7d1fd.webp',category:'action',tag:'Action',alt:'Kitty Balloon Pop',description:'A little pop of happy'},
  {id:'carwash',name:'Kitty Car Wash',url:'kitty-car-wash/index.html',cover:'assets/covers/carwash-3032c0ae.webp',category:'create',tag:'Create',alt:'Kitty Car Wash',description:'Wash, sparkle, and make it yours'},
  {id:'color',name:'Color Kitty',url:'color-kitty/index.html',cover:'assets/covers/color.webp',category:'create',tag:'Create',alt:'Color Kitty'},
  {id:'builder',name:'Kitty Builder',url:'kitty-builder-isometric/index.html',cover:'assets/covers/builder.webp',category:'create',tag:'Create',alt:'Kitty Builder',description:'Build a playground for your kitty crew'},
  {id:'racing',name:'Kitty Racing',url:'kitty-racing/index.html',cover:'assets/covers/racing.webp',category:'action',tag:'Action',alt:'Kitty Racing'},
  {id:'maze',name:'Kitty Maze',url:'kitty-maze/index.html',cover:'assets/covers/maze.webp',category:'puzzles',tag:'Puzzles',alt:'Kitty Maze'},
  {id:'catch',name:'Kitty Fish Catch',url:'kitty-catch/index.html',cover:'assets/covers/catch.webp',category:'action',tag:'Action',alt:'Kitty Fish Catch'},
  {id:'dash',name:'Kitty Dash',url:'kitty-dash/index.html',cover:'assets/covers/dash.webp',category:'action',tag:'Action',alt:'Kitty Dash',description:'Run, jump, and duck to the food bowl'},
  {id:'tower',name:'Kitty Tower',url:'kitty-tower/index.html',cover:'assets/covers/tower.webp',category:'action',tag:'Action',alt:'Kitty Tower'},
  {id:'claw',name:'Kitty Claw',url:'kitty-claw/index.html',cover:'assets/covers/claw-a3e8a4de.webp',category:'action',tag:'Action',alt:'Kitty Claw'},
  {id:'memory',name:'Kitty Memory',url:'kitty-memory/index.html',cover:'assets/covers/memory.webp',category:'puzzles',tag:'Puzzles',alt:'Kitty Memory'},
  {id:'dressup',name:'Kitty Dress-Up',url:'kitty-dressup/index.html',cover:'assets/covers/dressup.webp',category:'create',tag:'Create',alt:'Kitty Dress-Up'},
  {id:'feed',name:'Feed the Kitty',url:'kitty-feed/index.html',cover:'assets/covers/feed.webp',category:'create',tag:'Create',alt:'Feed the Kitty',description:'Make a little meal. Care for your kitty'},
  {id:'wheres',name:"Where's Kitty?",url:'wheres-kitty/index.html',cover:'assets/covers/wheres.webp',category:'create',tag:'Create',alt:"Where's Kitty?"},
  {id:'jetpack',name:'Jetpack Kitty',url:'jetpack-kitty/index.html',cover:'assets/covers/jetpack.webp',category:'action',tag:'Action',alt:'Jetpack Kitty',description:'Tap to fly. Zoom through the gaps to a cozy bed'},
  {id:'yarn',name:'Yarn Breaker',url:'classic-yarn/index.html',cover:'assets/covers/yarn.webp',category:'classic',tag:'Classic',alt:'Yarn Breaker',description:'Bounce yarn. Revisit your favorite pictures'},
  {id:'pong',name:'Paw Pong',url:'classic-pong/index.html',cover:'assets/covers/pong.webp',category:'classic',tag:'Classic',alt:'Paw Pong'},
  {id:'blocks',name:'Kitty Blocks',url:'classic-blocks/index.html',cover:'assets/covers/blocks.webp',category:'classic',tag:'Classic',alt:'Kitty Blocks',description:'Stack kitty blocks or solve a little row puzzle'},
  {id:'invaders',name:'Kitty Invaders',url:'classic-invaders/index.html',cover:'assets/covers/invaders.webp',category:'classic',tag:'Classic',alt:'Kitty Invaders',description:'Defend the kitchen. Choose your next little helper'},
  {id:'mazecat',name:'Maze Cat',url:'classic-maze/index.html',cover:'assets/covers/maze-cat.webp',category:'classic',tag:'Classic',alt:'Maze Cat',description:'Try a little maze or the classic chase'},
  {id:'parade',name:'Kitten Parade',url:'classic-parade/index.html',cover:'assets/covers/parade-310b7fa9.webp',category:'classic',tag:'Classic',alt:'Kitten Parade',description:'Gather little friends. Try a Starlight party'}
];
GAMES.forEach(function(g){
  g.href=g.url;
  g.cat=g.category;
});
window.KITTY_GAMES=GAMES;
window.KittyGames={
  all:function(){return GAMES.slice();},
  byId:function(id){for(var i=0;i<GAMES.length;i++)if(GAMES[i].id===id)return GAMES[i];},
  // Leaving any game returns to the full "All" homepage (Ben's request, Nov 2026).
  // Category chips on the homepage still filter when tapped.
  homeHash:function(id){return '';}
};
})();
