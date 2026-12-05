/* Local sticker book. Play is never locked behind stickers.
   Storage key and earned records stay compatible: { [id]: { at, title } }. */
(function(){
'use strict';
var KEY='kittyarcade-stickers';
var CATALOG=[
  {id:'color-first-save',game:'color',title:'First Picture',hint:'Save a coloring page'},
  {id:'color-finish',game:'color',title:'Color Star',hint:'Finish a coloring page'},
  {id:'racing-first-finish',game:'racing',title:'First Finish',hint:'Finish a race'},
  {id:'racing-new-best',game:'racing',title:'Speed Star',hint:'Set a new racing best'},
  {id:'maze-first-win',game:'maze',title:'Fish Finder',hint:'Find the fish'},
  {id:'maze-new-best',game:'maze',title:'Shortest Path',hint:'Set a new best steps'},
  {id:'catch-goal',game:'catch',title:'Twenty Fish',hint:'Catch 20 fish'},
  {id:'catch-timed',game:'catch',title:'Quick Paws',hint:'Finish a 60-second game'},
  {id:'memory-first-win',game:'memory',title:'All Matched',hint:'Finish a memory game'},
  {id:'memory-new-best',game:'memory',title:'Sharp Memory',hint:'Set a new fewest-moves best'},
  {id:'dressup-show',game:'dressup',title:'Show Off',hint:'Show off an outfit'},
  {id:'dressup-save',game:'dressup',title:'Portrait',hint:'Save a picture of your kitty'},
  {id:'feed-first-win',game:'feed',title:'Full Belly',hint:'Feed 5 good foods'},
  {id:'feed-perfect',game:'feed',title:'Picky Pal',hint:'Win with no wrong foods'},
  {id:'wheres-scene',game:'wheres',title:'Found You',hint:'Finish a scene'},
  {id:'wheres-all',game:'wheres',title:'All Found',hint:'Finish every scene'},
  {id:'yarn-first',game:'yarn',title:'Yarn Champ',hint:'Play Yarn Breaker'},
  {id:'yarn-best',game:'yarn',title:'Brick Breaker',hint:'Set a new Yarn best'},
  {id:'yarn-level5',game:'yarn',title:'Level Five',hint:'Reach level 5 in Yarn Breaker'},
  {id:'yarn-clear',game:'yarn',title:'All Pictures',hint:'Clear every Yarn Breaker picture'},
  {id:'pong-first',game:'pong',title:'Rally Start',hint:'Play Paw Pong'},
  {id:'pong-best',game:'pong',title:'Long Rally',hint:'Set a new longest rally'},
  {id:'blocks-first',game:'blocks',title:'Stack Star',hint:'Play Kitty Blocks'},
  {id:'blocks-best',game:'blocks',title:'High Stack',hint:'Set a new Blocks best'},
  {id:'invaders-first',game:'invaders',title:'Kitchen Guard',hint:'Play Kitty Invaders'},
  {id:'invaders-best',game:'invaders',title:'Mouse Hero',hint:'Set a new Invaders best'},
  {id:'mazecat-first',game:'mazecat',title:'Treat Hunter',hint:'Play Maze Cat'},
  {id:'mazecat-best',game:'mazecat',title:'Maze Master',hint:'Set a new Maze Cat best'},
  {id:'tower-first',game:'tower',title:'First Tower',hint:'Stack your first floor in Kitty Tower'},
  {id:'tower-ten',game:'tower',title:'Treetop Builder',hint:'Stack 10 floors in Kitty Tower'},
  {id:'tower-twenty-five',game:'tower',title:'Cloud Climber',hint:'Stack 25 floors in Kitty Tower'},
  {id:'builder-first-save',game:'builder',title:'First Playground',hint:'Save a playground in Kitty Builder'},
  {id:'builder-bouncy',game:'builder',title:'Bouncy Kitty',hint:'Watch a kitty bounce on a trampoline'},
  {id:'builder-helpful',game:'builder',title:'Helpful Builder',hint:'Build and try a Kitty Builder idea'},
  {id:'claw-first',game:'claw',title:'First Prize',hint:'Win a prize in Kitty Claw'},
  {id:'claw-golden',game:'claw',title:'Golden Prize',hint:'Win a rare golden toy'},
  {id:'claw-lucky',game:'claw',title:'Lucky Paw',hint:'Win 3 prizes in one round'},
  {id:'parade-first',game:'parade',title:'First Parade',hint:'Play Kitten Parade'},
  {id:'parade-ten',game:'parade',title:'Ten Kittens',hint:'Grow a parade of 10 kittens'},
  {id:'parade-best',game:'parade',title:'Long Parade',hint:'Set a new longest parade'},
  {id:'carwash-first',game:'carwash',title:'Sparkle Paws',hint:'Show off your first shiny car'},
  {id:'carwash-custom',game:'carwash',title:'My Dream Car',hint:'Show off a car with your own colors, wheels or decal'},
  {id:'balloons-five',game:'balloons',title:'Pop Party',hint:'Pop five balloons'},
  {id:'balloons-challenge',game:'balloons',title:'Little Star',hint:'Finish a little balloon challenge'},
  {id:'bakery-first',game:'bakery',title:'Little Baker',hint:'Serve your first treat in Kitty Bakery'},
  {id:'bakery-artist',game:'bakery',title:'Sweet Creation',hint:'Serve a treat with your own frosting or toppings'},
  {id:'rescue-first',game:'rescue',title:'Home Together',hint:'Bring your first kitten home in Kitty Rescue'},
  {id:'rescue-all',game:'rescue',title:'Kind Paws',hint:'Finish every little Kitty Rescue adventure'},
  {id:'dash-goal',game:'dash',title:'Dinner Time',hint:'Run to the food bowl in Kitty Dash'},
  {id:'dash-night',game:'dash',title:'Night Runner',hint:'Run until night falls in Kitty Dash Endless'},
  {id:'dash-fish',game:'dash',title:'Fish Feast',hint:'Catch 15 fish treats in one Kitty Dash run'},
  {id:'jetpack-goal',game:'jetpack',title:'Cozy Landing',hint:'Fly Jetpack Kitty to the cozy bed'},
  {id:'jetpack-twenty',game:'jetpack',title:'Sky High',hint:'Fly through 20 gaps in Endless sky'}
];
var GAME_NAMES={rescue:'Kitty Rescue',bakery:'Kitty Bakery',balloons:'Kitty Balloon Pop',carwash:'Kitty Car Wash',
  color:'Color Kitty',racing:'Kitty Racing',maze:'Kitty Maze',
  catch:'Kitty Fish Catch',memory:'Kitty Memory',dressup:'Kitty Dress-Up',
  feed:'Feed the Kitty',wheres:"Where's Kitty?",yarn:'Yarn Breaker',
  pong:'Paw Pong',blocks:'Kitty Blocks',invaders:'Kitty Invaders',mazecat:'Maze Cat',
  tower:'Kitty Tower',builder:'Kitty Builder',claw:'Kitty Claw',parade:'Kitten Parade',dash:'Kitty Dash',jetpack:'Jetpack Kitty'
};
/* Unique inner pictures. All sit in a 64x64 viewBox, roughly 16-48. */
var ICONS={
  'dash-goal':{bg:'#fff0c8',shape:'scallop',svg:'<ellipse cx="32" cy="46" rx="20" ry="7" fill="#ab5236"/><path d="M12 38h40l-4 12H16z" fill="#c2c3c7" stroke="#5f574f" stroke-width="1.5"/><ellipse cx="32" cy="38" rx="20" ry="6" fill="#ab5236" stroke="#5f574f" stroke-width="1.5"/><circle cx="25" cy="36" r="3" fill="#7e2553"/><circle cx="33" cy="35" r="3" fill="#ffa300"/><circle cx="40" cy="37" r="3" fill="#7e2553"/><path d="M22 22l3-9 5 6h4l5-6 3 9c3 4 1 10-10 10S19 26 22 22z" fill="#ffa300" stroke="#3b2a20" stroke-width="1.5"/><circle cx="28" cy="23" r="1.6" fill="#3b2a20"/><circle cx="36" cy="23" r="1.6" fill="#3b2a20"/><path d="M31 27h2l-1 1z" fill="#ff77a8"/>'},
  'dash-night':{bg:'#d8dcff',shape:'circle',svg:'<circle cx="32" cy="32" r="22" fill="#1d2b53"/><path d="M38 14a14 14 0 1 0 10 22 12 12 0 1 1-10-22z" fill="#fff1e8"/><circle cx="18" cy="22" r="1.6" fill="#fff"/><circle cx="24" cy="44" r="1.3" fill="#fff"/><circle cx="16" cy="34" r="1" fill="#fff"/><path d="m22 16 1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#ffec27"/>'},
  'dash-fish':{bg:'#d5faff',shape:'scallop',svg:'<path d="M12 32c8-12 24-12 32 0-8 12-24 12-32 0z" fill="#ffa300" stroke="#ab5236" stroke-width="1.6"/><path d="m44 32 10-9v18z" fill="#ffa300" stroke="#ab5236" stroke-width="1.6" stroke-linejoin="round"/><circle cx="20" cy="30" r="2.2" fill="#3b2a20"/><path d="M28 24q4 8 0 16" fill="none" stroke="#ab5236" stroke-width="1.4"/><path d="m46 12 2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#ffec27"/>'},
  'rescue-first':{bg:'#e0f8e1',shape:'scallop',svg:'<path d="m12 31 20-19 20 19v23H12z" fill="#eac398" stroke="#c59465" stroke-width="1.5"/><path d="M8 31 32 9l24 22" fill="none" stroke="#a075d8" stroke-width="5" stroke-linecap="round"/><path d="M32 48C10 34 20 22 32 31 45 21 54 35 32 48" fill="#f280b3"/>'},
  'rescue-all':{bg:'#fff1ca',shape:'circle',svg:'<path d="M32 54C0 34 12 5 32 21 53 5 64 34 32 54" fill="#f6a1c0" stroke="#d879a5" stroke-width="1.5"/><ellipse cx="32" cy="38" rx="10" ry="7" fill="#fff6dd"/><ellipse cx="21" cy="27" rx="4" ry="5" fill="#fff6dd"/><ellipse cx="32" cy="23" rx="4" ry="5" fill="#fff6dd"/><ellipse cx="43" cy="27" rx="4" ry="5" fill="#fff6dd"/>'},
  'jetpack-goal':{bg:'#dff3ff',shape:'circle',svg:'<ellipse cx="32" cy="42" rx="22" ry="11" fill="#e2343f" stroke="#8a1f2b" stroke-width="1.6"/><ellipse cx="32" cy="38" rx="15" ry="6" fill="#fff1e8"/><path d="M22 34c-2-9 4-15 10-15s12 6 10 15" fill="#f39a2b" stroke="#8a4a14" stroke-width="1.5"/><path d="m23 22-1-8 6 5m14 3 1-8-6 5" fill="#f39a2b" stroke="#8a4a14" stroke-width="1.5" stroke-linejoin="round"/><path d="M27 29q2 2 4 0m2 0q2 2 4 0" fill="none" stroke="#3b2a20" stroke-width="1.6" stroke-linecap="round"/><path d="M28 47l4 3 4-3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="m50 14 1.5 3 3.5.5-2.5 2.4.6 3.5-3.1-1.6-3.1 1.6.6-3.5-2.5-2.4 3.5-.5z" fill="#ffd84a"/>'},
  'jetpack-twenty':{bg:'#fff1d6',shape:'scallop',svg:'<path d="M14 50c4-4 10-5 14-2" fill="none" stroke="#9ad8f0" stroke-width="4" stroke-linecap="round"/><path d="M20 44l-6 10 9-5" fill="#ffa300" stroke="#c45a10" stroke-width="1.3" stroke-linejoin="round"/><rect x="18" y="30" width="9" height="15" rx="3" fill="#a5a7ad" stroke="#5f574f" stroke-width="1.4"/><circle cx="36" cy="30" r="12" fill="#f39a2b" stroke="#8a4a14" stroke-width="1.6"/><path d="m27 22-1-9 7 5m12 4 1-9-7 5" fill="#f39a2b" stroke="#8a4a14" stroke-width="1.5" stroke-linejoin="round"/><circle cx="32" cy="29" r="2.6" fill="#1f8a3a"/><circle cx="41" cy="29" r="2.6" fill="#1f8a3a"/><circle cx="31.4" cy="28.2" r=".9" fill="#fff"/><circle cx="40.4" cy="28.2" r=".9" fill="#fff"/><path d="M34 35q2 2 4 0" fill="none" stroke="#3b2a20" stroke-width="1.4" stroke-linecap="round"/><path d="m50 44 2 4 4 .6-3 2.8.8 4.2-3.8-2-3.8 2 .8-4.2-3-2.8 4-.6z" fill="#ffd84a"/>'},
  'bakery-first':{bg:'#ffe4f0',shape:'scallop',svg:'<path d="m17 34 6 20h19l6-20" fill="#ffc557" stroke="#d69935" stroke-width="1.5"/><path d="M15 34c-6-11 6-12 9-18 7 5 8-6 13 2 13-3 20 13 9 18H23" fill="#f879b5" stroke="#cd5397" stroke-width="1.5"/><path d="m25 39 2 10m8-10v11" stroke="#ffedbb" stroke-width="3"/><circle cx="33" cy="13" r="5" fill="#ed4b68"/>'},
  'bakery-artist':{bg:'#def8f2',shape:'circle',svg:'<ellipse cx="32" cy="48" rx="24" ry="6" fill="#b7c9d4"/><path d="M12 29v17c2 10 38 10 40 0V29" fill="#ae81de" stroke="#8455b2" stroke-width="1.5"/><ellipse cx="32" cy="29" rx="20" ry="10" fill="#cba4f0"/><path d="m32 13 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffdc51"/><circle cx="18" cy="29" r="3" fill="#f57bad"/><circle cx="44" cy="30" r="3" fill="#62c8ef"/><path d="M14 41q18 8 36 0" fill="none" stroke="#fff0b7" stroke-width="4"/>'},
  'balloons-five':{bg:'#d5faff',shape:'circle',svg:'<path d="M22 33q8 9 0 20m18-20q-7 9 1 20" stroke="#9784b5" fill="none" stroke-width="1.4"/><ellipse cx="21" cy="23" rx="12" ry="15" fill="#1eacf0" stroke="#207abb"/><ellipse cx="41" cy="26" rx="11" ry="14" fill="#f35caa" stroke="#c53783"/><ellipse cx="17" cy="17" rx="3" ry="5" fill="#fff9"/><path d="m40 18 2 4 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1z" fill="#ffdd55"/>'},
  'balloons-challenge':{bg:'#fff0be',shape:'scallop',svg:'<path d="m32 9 7 14 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z" fill="#ffd437" stroke="#dc9a22" stroke-width="1.6"/><path d="m23 31 6 6 13-15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'},
  'carwash-first':{bg:'#d2f7ff',shape:'circle',svg:'<path d="m11 33 6-5 9-12h14l9 15 4 3v12H11z" fill="#22a9db" stroke="#177299" stroke-width="1.5"/><path d="m27 20-6 10h23l-6-10z" fill="#c6f5ff"/><circle cx="21" cy="45" r="6" fill="#344763"/><circle cx="44" cy="45" r="6" fill="#344763"/><g fill="#fff" stroke="#8edeee"><circle cx="13" cy="18" r="5"/><circle cx="20" cy="12" r="4"/></g><path d="m48 7 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffd43e"/>'},
  'carwash-custom':{bg:'#ffe5f6',shape:'scallop',svg:'<path d="m9 34 8-7 7-11h15l9 14 7 6v10H9z" fill="#9653df" stroke="#6834a1" stroke-width="1.5"/><path d="m25 20-5 10h23l-6-10z" fill="#c6f5ff"/><circle cx="20" cy="46" r="6" fill="#ffcc41" stroke="#344763" stroke-width="3"/><circle cx="44" cy="46" r="6" fill="#ffcc41" stroke="#344763" stroke-width="3"/><path d="m33 30 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#ffe448"/>'},
  'builder-first-save':{bg:'#e6dbff',shape:'square',svg:'<rect x="13" y="35" width="20" height="17" rx="3" fill="#9666da"/><path d="m33 52 18-25v25z" fill="#ffbf48" stroke="#c78b27" stroke-width="1.5"/><path d="M15 23a17 17 0 0 1 34 0" fill="#ffdb6d" stroke="#d59e30" stroke-width="1.5"/><rect x="11" y="22" width="42" height="6" rx="3" fill="#ffc851"/><path d="M29 8v13h6V8" fill="#fff2a6"/>'},
  'builder-bouncy':{bg:'#d9f4fa',shape:'scallop',svg:'<path d="m19 44-4 10m30-10 4 10" stroke="#507fbe" stroke-width="3"/><ellipse cx="32" cy="43" rx="22" ry="7" fill="#568fd5"/><ellipse cx="32" cy="41" rx="18" ry="4" fill="#ff9cce"/><path d="m22 20 1-11 9 6 9-6 1 11" fill="#ffca7c" stroke="#c99048" stroke-width="1.4"/><ellipse cx="32" cy="24" rx="13" ry="10" fill="#ffcf8c"/><circle cx="27" cy="23" r="1.5" fill="#4c4558"/><circle cx="37" cy="23" r="1.5" fill="#4c4558"/><path d="m29 28 3 3 3-3M11 24l4 3m34-3 4-3" fill="none" stroke="#a66e65" stroke-width="1.5" stroke-linecap="round"/>'},
  'builder-helpful':{bg:'#fff0cc',shape:'scallop',svg:'<path d="M16 53h34M23 50V14" fill="none" stroke="#a78062" stroke-width="4" stroke-linecap="round"/><path d="m24 14 27 6-8 10-19-4z" fill="#a48ae0" stroke="#7c63b6" stroke-width="2"/><path d="m35 11 3 7 8 1-6 6 1 8-6-4-7 4 2-8-6-6 8-1z" fill="#ffce58" stroke="#fff7d7" stroke-width="2"/><rect x="12" y="40" width="14" height="13" rx="3" fill="#6cc9b6"/><path d="m37 53 8-15 8 15z" fill="#f3a1bf"/>'},
  'tower-first':{bg:'#d6fbf0',shape:'square',svg:'<rect x="15" y="39" width="34" height="10" rx="3" fill="#26bcb0" stroke="#128d83"/><rect x="19" y="27" width="26" height="10" rx="3" fill="#9465e9" stroke="#6c43b2"/><rect x="23" y="15" width="18" height="10" rx="3" fill="#ffbf48" stroke="#cb8c20"/>'},
  'tower-ten':{bg:'#dcf4ba',shape:'scallop',svg:'<path d="M28 48V26h8v22" fill="#bb8052" stroke="#89522f"/><circle cx="24" cy="24" r="10" fill="#62c66a"/><circle cx="38" cy="24" r="11" fill="#38b68e"/><circle cx="31" cy="17" r="10" fill="#8ddd61"/><rect x="17" y="43" width="30" height="9" rx="2" fill="#a078e9"/><path d="m32 11 2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#ffe38a"/>'},
  'tower-twenty-five':{bg:'#d2edff',shape:'shield',svg:'<path d="M15 37c-7-11 8-20 15-13 4-15 24-10 23 3 12 4 8 16-2 16H20z" fill="#fff" stroke="#98c8ec" stroke-width="1.5"/><rect x="22" y="39" width="21" height="7" rx="2" fill="#ffb842"/><rect x="25" y="30" width="15" height="7" rx="2" fill="#9b71ea"/><path d="m33 13 2.3 5 5.5.5-4 4 1 5.5-4.8-2.8-4.8 2.8 1-5.5-4-4 5.5-.5z" fill="#ffce59" stroke="#dfa52c"/>'},
  'color-first-save':{bg:'#ffe7a3',shape:'circle',svg:
    '<ellipse cx="30" cy="34" rx="16" ry="13" fill="#f3d39a" stroke="#b07a32" stroke-width="1.6"/>'+
    '<circle cx="24" cy="34" r="4.2" fill="#f3d39a" stroke="#b07a32" stroke-width="1.6"/>'+
    '<circle cx="22" cy="28" r="3.2" fill="#e85d5d"/><circle cx="30" cy="26" r="3.2" fill="#4d8fe8"/>'+
    '<circle cx="37" cy="30" r="3.2" fill="#f0c12e"/><circle cx="34" cy="38" r="3.2" fill="#3daf6a"/>'+
    '<path d="M40 18l3 14 4-1-3-14z" fill="#c47a3a" stroke="#7a4a18" stroke-width="1"/><path d="M39 16c4-2 9-1 10 3-4 1-8 2-10 3z" fill="#5aa7e8" stroke="#2a5a8a" stroke-width="1"/>'},
  'color-finish':{bg:'#fff1b8',shape:'scallop',svg:
    '<path d="M32 14l5.2 12.2 13.4.8-10.4 8.2 3.6 13-11.8-7.4-11.8 7.4 3.6-13-10.4-8.2 13.4-.8z" fill="#f6c93a" stroke="#c48a08" stroke-width="1.6" stroke-linejoin="round"/>'+
    '<path d="M32 22l3 7.4 7.6.4-6 4.6 2 7.4-6.6-4.2" fill="#ffe98a" opacity=".85"/>'},
  'racing-first-finish':{bg:'#cce8ff',shape:'square',svg:
    '<path d="M22 14v36" stroke="#3d2a16" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M23 16l28 6v16l-28-6z" fill="#fff" stroke="#1c1c1c" stroke-width="1.4" stroke-linejoin="round"/>'+
    '<path d="M23 16l7 1.5v8L23 24zm14 3 7 1.5v8l-7-1.5zm-7 9.5 7 1.5v8l-7-1.5zM44 30.5 51 32v8l-7-1.5z" fill="#222"/>'},
  'racing-new-best':{bg:'#ffe7a8',shape:'shield',svg:
    '<path d="M22 20h20v8c0 9-5 13-10 13s-10-4-10-13z" fill="#f2c03a" stroke="#a07410" stroke-width="1.6" stroke-linejoin="round"/>'+
    '<path d="M22 24c-8 1-9 12-2 13" fill="none" stroke="#a07410" stroke-width="2.4" stroke-linecap="round"/>'+
    '<path d="M42 24c8 1 9 12 2 13" fill="none" stroke="#a07410" stroke-width="2.4" stroke-linecap="round"/>'+
    '<path d="M24 24c4-2 12-2 16 0" fill="none" stroke="#ffe9a0" stroke-width="1.8"/>'+
    '<rect x="29" y="41" width="6" height="7" fill="#d9a028" stroke="#a07410" stroke-width="1.1"/>'+
    '<rect x="22" y="48" width="20" height="5" rx="1.5" fill="#c48a14" stroke="#a07410" stroke-width="1.1"/>'},
  'maze-first-win':{bg:'#d9f3ff',shape:'circle',svg:
    '<path d="M16 36c2-12 14-18 26-12 8 4 14 12 12 20-2 10-14 16-24 12-10-4-16-12-14-20z" fill="#3aa7d4" stroke="#1a5f7a" stroke-width="1.6"/>'+
    '<path d="M24 30c6-6 16-6 22 2" fill="none" stroke="#c7f0ff" stroke-width="2" stroke-linecap="round"/>'+
    '<path d="M48 30l12-8v18L48 38z" fill="#2b88b0" stroke="#1a5f7a" stroke-width="1.4" stroke-linejoin="round"/>'+
    '<circle cx="26" cy="32" r="2.6" fill="#163848"/><circle cx="25.4" cy="31.4" r=".8" fill="#fff"/>'},
  'maze-new-best':{bg:'#e4f5d8',shape:'square',svg:
    '<rect x="16" y="16" width="32" height="32" rx="4" fill="#cfe8b0" stroke="#3d6a22" stroke-width="1.8"/>'+
    '<path d="M16 28h8v10h8V22h16" fill="none" stroke="#3d6a22" stroke-width="3.2" stroke-linecap="butt"/>'+
    '<path d="M24 16v6M40 48v-8h8" fill="none" stroke="#3d6a22" stroke-width="3.2"/>'+
    '<circle cx="20" cy="20" r="2.2" fill="#f0b429"/><circle cx="44" cy="44" r="2.2" fill="#f0b429"/>'},
  'catch-goal':{bg:'#c8f0ff',shape:'circle',svg:
    '<path d="M18 34c4-14 18-18 28-8 4 4 8 12 4 18-6 10-22 10-28 0-4-6-6-10-4-10z" fill="#f08a3a" stroke="#a04a12" stroke-width="1.6"/>'+
    '<path d="M26 28c6-6 14-4 18 4" fill="none" stroke="#ffd2a8" stroke-width="1.8" stroke-linecap="round"/>'+
    '<path d="M44 28l12-10v20L44 34z" fill="#e07020" stroke="#a04a12" stroke-width="1.3" stroke-linejoin="round"/>'+
    '<circle cx="28" cy="30" r="2.4" fill="#3a1c08"/><circle cx="27.4" cy="29.4" r=".7" fill="#fff"/>'+
    '<circle cx="48" cy="48" r="3.2" fill="#9ad8f0" opacity=".8"/><circle cx="54" cy="42" r="2.2" fill="#9ad8f0" opacity=".7"/>'},
  'catch-timed':{bg:'#ffe0c8',shape:'scallop',svg:
    '<ellipse cx="32" cy="40" rx="10" ry="8" fill="#e07a32" stroke="#8a3a10" stroke-width="1.5"/>'+
    '<circle cx="22" cy="26" r="6.5" fill="#e07a32" stroke="#8a3a10" stroke-width="1.5"/>'+
    '<circle cx="32" cy="22" r="6.5" fill="#e07a32" stroke="#8a3a10" stroke-width="1.5"/>'+
    '<circle cx="42" cy="26" r="6.5" fill="#e07a32" stroke="#8a3a10" stroke-width="1.5"/>'},
  'memory-first-win':{bg:'#ffe4c4',shape:'square',svg:
    '<rect x="10" y="18" width="22" height="28" rx="3" fill="#fff" stroke="#c46a1a" stroke-width="1.6" transform="rotate(-12 21 32)"/>'+
    '<rect x="30" y="16" width="22" height="28" rx="3" fill="#fff7ea" stroke="#c46a1a" stroke-width="1.6" transform="rotate(8 41 30)"/>'+
    '<ellipse cx="41" cy="32" rx="5" ry="4" fill="#e07a2f"/>'+
    '<circle cx="36.5" cy="26.5" r="2.3" fill="#e07a2f"/><circle cx="41" cy="24.5" r="2.3" fill="#e07a2f"/><circle cx="45.5" cy="26.5" r="2.3" fill="#e07a2f"/>'},
  'memory-new-best':{bg:'#ffe9c8',shape:'scallop',svg:
    '<rect x="18" y="16" width="28" height="34" rx="3.5" fill="#3d6fb0" stroke="#1f3f70" stroke-width="1.6"/>'+
    '<path d="M32 24l3.4 7.8 8.6.6-6.8 5.2 2.2 8.2L32 41.2l-7.4 4.6 2.2-8.2-6.8-5.2 8.6-.6z" fill="#f0b429" stroke="#c48a08" stroke-width="1.1" stroke-linejoin="round"/>'},
  'dressup-show':{bg:'#ffd6ea',shape:'circle',svg:
    '<ellipse cx="20" cy="30" rx="13" ry="10" transform="rotate(-22 20 30)" fill="#f04f9a" stroke="#a01858" stroke-width="1.5"/>'+
    '<ellipse cx="44" cy="30" rx="13" ry="10" transform="rotate(22 44 30)" fill="#f04f9a" stroke="#a01858" stroke-width="1.5"/>'+
    '<ellipse cx="20" cy="30" rx="7" ry="5" transform="rotate(-22 20 30)" fill="#ff9ac4"/>'+
    '<ellipse cx="44" cy="30" rx="7" ry="5" transform="rotate(22 44 30)" fill="#ff9ac4"/>'+
    '<rect x="27" y="26" width="10" height="10" rx="3" fill="#ff8fc0" stroke="#a01858" stroke-width="1.3"/>'+
    '<path d="M30 36l-5 16 9-7" fill="#f04f9a" stroke="#a01858" stroke-width="1.3" stroke-linejoin="round"/>'+
    '<path d="M34 36l5 16-9-7" fill="#e03d88" stroke="#a01858" stroke-width="1.3" stroke-linejoin="round"/>'},
  'dressup-save':{bg:'#ffe9a8',shape:'scallop',svg:
    '<path d="M14 30l6-14 6 10 6-16 6 16 6-10 6 14v8H14z" fill="#f2c43a" stroke="#a07410" stroke-width="1.6" stroke-linejoin="round"/>'+
    '<rect x="16" y="36" width="32" height="6" rx="1.5" fill="#e0a020" stroke="#a07410" stroke-width="1"/>'+
    '<circle cx="32" cy="28" r="2.6" fill="#e85d5d"/>'+
    '<circle cx="23" cy="30" r="2" fill="#4d8fe8"/>'+
    '<circle cx="41" cy="30" r="2" fill="#3daf6a"/>'},
  'feed-first-win':{bg:'#d4f8e8',shape:'circle',svg:
    '<ellipse cx="32" cy="44" rx="18" ry="8" fill="#e7d3b0" stroke="#6a5340" stroke-width="1.6"/>'+
    '<path d="M14 44c0-10 8-18 18-18s18 8 18 18" fill="#f4efe6" stroke="#6a5340" stroke-width="1.6"/>'+
    '<ellipse cx="32" cy="32" rx="12" ry="5" fill="#8a5a32"/>'+
    '<ellipse cx="26" cy="34" rx="3" ry="2.2" fill="#6b3f18"/><ellipse cx="32" cy="36" rx="3.2" ry="2.2" fill="#6b3f18"/><ellipse cx="38" cy="34" rx="3" ry="2.2" fill="#6b3f18"/>'},
  'feed-perfect':{bg:'#c8f5dc',shape:'scallop',svg:
    '<circle cx="32" cy="32" r="16" fill="#2bb673" stroke="#0e7a48" stroke-width="1.6"/>'+
    '<path d="M23 33l6 6 12-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'},
  'wheres-scene':{bg:'#dce8ff',shape:'circle',svg:
    '<circle cx="28" cy="28" r="14" fill="#f4f8ff" stroke="#355a9a" stroke-width="3.2"/>'+
    '<path d="M38 38l12 12" stroke="#355a9a" stroke-width="4.5" stroke-linecap="round"/>'+
    '<ellipse cx="28" cy="32" rx="5" ry="3.6" fill="#f6a04d"/>'+
    '<circle cx="26" cy="26" r="2.4" fill="#3d2a16"/><circle cx="32" cy="26" r="2.4" fill="#3d2a16"/>'},
  'wheres-all':{bg:'#e0e8ff',shape:'square',svg:
    '<path d="M32 12l3.8 8.6 9.4.6-7.4 5.8 2.4 9.2L32 31.4 23.8 36.2l2.4-9.2-7.4-5.8 9.4-.6z" fill="#f0b429" stroke="#c48a08" stroke-width="1.2" stroke-linejoin="round"/>'+
    '<path d="M18 30l3 6.8 7.4.5-5.8 4.6 2 7.2L18 45.4l-6.6 3.7 2-7.2-5.8-4.6 7.4-.5z" fill="#f6c93a" stroke="#c48a08" stroke-width="1.1" stroke-linejoin="round"/>'+
    '<path d="M46 30l3 6.8 7.4.5-5.8 4.6 2 7.2L46 45.4l-6.6 3.7 2-7.2-5.8-4.6 7.4-.5z" fill="#f6c93a" stroke="#c48a08" stroke-width="1.1" stroke-linejoin="round"/>'},
  'yarn-first':{bg:'#ffd6e5',shape:'circle',svg:
    '<circle cx="32" cy="32" r="15" fill="#ff6f9c" stroke="#b01848" stroke-width="1.6"/>'+
    '<path d="M20 28c8 6 16 6 24 0M20 36c8 6 16 6 24 0M28 18c4 10 4 18 0 28M36 18c4 10 4 18 0 28" fill="none" stroke="#fff0f5" stroke-width="1.4" opacity=".9"/>'+
    '<path d="M44 38c8 4 12 12 8 16" fill="none" stroke="#ff6f9c" stroke-width="2.2" stroke-linecap="round"/>'},
  'yarn-best':{bg:'#ffdce8',shape:'square',svg:
    '<rect x="14" y="34" width="16" height="10" rx="1.5" fill="#ff8fab" stroke="#b01848" stroke-width="1.3"/>'+
    '<rect x="30" y="34" width="16" height="10" rx="1.5" fill="#ff6f9c" stroke="#b01848" stroke-width="1.3"/>'+
    '<rect x="22" y="24" width="16" height="10" rx="1.5" fill="#ffa0bc" stroke="#b01848" stroke-width="1.3"/>'+
    '<circle cx="40" cy="20" r="8" fill="#ff6f9c" stroke="#b01848" stroke-width="1.3"/>'+
    '<path d="M34 18c4 3 8 3 12 0M34 22c4 3 8 3 12 0" fill="none" stroke="#fff0f5" stroke-width="1"/>'},
  'yarn-level5':{bg:'#fff0c8',shape:'shield',svg:
    '<rect x="16" y="18" width="32" height="28" rx="4" fill="#ffe27d" stroke="#a07410" stroke-width="1.6"/>'+
    '<path d="M27 24v16M27 24h7c4 0 6 2 6 5s-2 5-6 5h-7" fill="none" stroke="#7a4a10" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'},
  'yarn-clear':{bg:'#e8ddff',shape:'scallop',svg:
    '<path d="M16 36c4-12 10-16 16-16s12 4 16 16" fill="none" stroke="#ff8fab" stroke-width="3.2" stroke-linecap="round"/>'+
    '<path d="M18 38c4-10 9-13 14-13s10 3 14 13" fill="none" stroke="#ffe27d" stroke-width="3.2" stroke-linecap="round"/>'+
    '<path d="M20 40c3-8 7-10 12-10s9 2 12 10" fill="none" stroke="#7cc8ff" stroke-width="3.2" stroke-linecap="round"/>'+
    '<circle cx="32" cy="46" r="6" fill="#ff6f9c" stroke="#b01848" stroke-width="1.3"/>'+
    '<path d="M28 45c3 2 5 2 8 0" fill="none" stroke="#fff0f5" stroke-width="1"/>'},
  'pong-first':{bg:'#d4f5e6',shape:'square',svg:
    '<rect x="14" y="36" width="36" height="10" rx="5" fill="#2f8f6a" stroke="#145a3e" stroke-width="1.6"/>'+
    '<circle cx="40" cy="24" r="7" fill="#fff4c8" stroke="#c49a20" stroke-width="1.5"/>'+
    '<circle cx="38" cy="22" r="2" fill="#fff"/>'},
  'pong-best':{bg:'#c8f0dc',shape:'circle',svg:
    '<path d="M16 40c8-16 16-16 24 0" fill="none" stroke="#2f8f6a" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/>'+
    '<path d="M24 24c8 16 16 16 24 0" fill="none" stroke="#2f8f6a" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/>'+
    '<circle cx="32" cy="32" r="8" fill="#fff4c8" stroke="#c49a20" stroke-width="1.6"/>'+
    '<circle cx="30" cy="30" r="2.2" fill="#fff"/>'},
  'blocks-first':{bg:'#e8e0ff',shape:'square',svg:
    '<g stroke="#3d2f8a" stroke-width="1.3">'+
    '<rect x="26" y="16" width="12" height="12" rx="1.5" fill="#f0c12e"/>'+
    '<rect x="14" y="28" width="12" height="12" rx="1.5" fill="#5aa7e8"/>'+
    '<rect x="26" y="28" width="12" height="12" rx="1.5" fill="#6f5bd6"/>'+
    '<rect x="38" y="28" width="12" height="12" rx="1.5" fill="#3daf6a"/>'+
    '</g>'},
  'blocks-best':{bg:'#efe8ff',shape:'shield',svg:
    '<g stroke="#3d2f8a" stroke-width="1.2">'+
    '<rect x="26" y="14" width="12" height="10" rx="1.2" fill="#f0c12e"/>'+
    '<rect x="20" y="24" width="12" height="10" rx="1.2" fill="#5aa7e8"/>'+
    '<rect x="32" y="24" width="12" height="10" rx="1.2" fill="#ff6f9c"/>'+
    '<rect x="14" y="34" width="12" height="10" rx="1.2" fill="#3daf6a"/>'+
    '<rect x="26" y="34" width="12" height="10" rx="1.2" fill="#6f5bd6"/>'+
    '<rect x="38" y="34" width="12" height="10" rx="1.2" fill="#e07a2f"/>'+
    '</g>'+
    '<path d="M32 8l2 4.4 4.8.4-3.6 3 1.2 4.6L32 18l-4.4 2.4 1.2-4.6-3.6-3 4.8-.4z" fill="#f6c93a" stroke="#c48a08" stroke-width=".8"/>'},
  'invaders-first':{bg:'#e4dcff',shape:'circle',svg:
    '<ellipse cx="32" cy="36" rx="14" ry="11" fill="#c8c0d8" stroke="#5a4a70" stroke-width="1.5"/>'+
    '<circle cx="22" cy="22" r="5.5" fill="#efb8c8" stroke="#5a4a70" stroke-width="1.3"/>'+
    '<circle cx="42" cy="22" r="5.5" fill="#efb8c8" stroke="#5a4a70" stroke-width="1.3"/>'+
    '<circle cx="22" cy="22" r="2.6" fill="#c8c0d8"/><circle cx="42" cy="22" r="2.6" fill="#c8c0d8"/>'+
    '<circle cx="27" cy="34" r="2.2" fill="#2a2038"/><circle cx="37" cy="34" r="2.2" fill="#2a2038"/>'+
    '<path d="M44 40c8 4 14 2 16-4" fill="none" stroke="#5a4a70" stroke-width="2" stroke-linecap="round"/>'+
    '<ellipse cx="32" cy="40" rx="3" ry="2" fill="#efb8c8"/>'},
  'invaders-best':{bg:'#ddd6ff',shape:'shield',svg:
    '<path d="M32 12c8 4 16 4 16 4v14c0 10-8 18-16 20-8-2-16-10-16-20V16s8 0 16-4z" fill="#c45a5a" stroke="#7a2020" stroke-width="1.4"/>'+
    '<ellipse cx="32" cy="34" rx="11" ry="9" fill="#c8c0d8" stroke="#5a4a70" stroke-width="1.3"/>'+
    '<circle cx="24" cy="24" r="4.2" fill="#efb8c8" stroke="#5a4a70" stroke-width="1.1"/>'+
    '<circle cx="40" cy="24" r="4.2" fill="#efb8c8" stroke="#5a4a70" stroke-width="1.1"/>'+
    '<circle cx="28" cy="33" r="1.8" fill="#2a2038"/><circle cx="36" cy="33" r="1.8" fill="#2a2038"/>'+
    '<path d="M32 14l2.6 5.4 6 .4-4.6 3.8 1.4 5.8L32 26.2 26.6 29.6l1.4-5.8-4.6-3.8 6-.4z" fill="#f6c93a"/>'},
  'mazecat-first':{bg:'#efe8ff',shape:'circle',svg:
    '<ellipse cx="32" cy="36" rx="14" ry="9" fill="#f0c12e" stroke="#a07410" stroke-width="1.6"/>'+
    '<path d="M20 36c4-8 8-12 12-14 4 2 8 6 12 14" fill="#ffe08a"/>'+
    '<circle cx="24" cy="36" r="1.6" fill="#a07410"/><circle cx="32" cy="34" r="1.6" fill="#a07410"/><circle cx="40" cy="36" r="1.6" fill="#a07410"/>'+
    '<path d="M18 22l4 4M14 28h6M46 22l-4 4M50 28h-6" stroke="#f0c12e" stroke-width="1.6" stroke-linecap="round"/>'},
  'mazecat-best':{bg:'#e8e0ff',shape:'square',svg:
    '<rect x="16" y="16" width="32" height="32" rx="3" fill="#6f5bd6" stroke="#3d2f8a" stroke-width="1.6"/>'+
    '<path d="M16 28h10v8h8V22h14M16 40h20v8" fill="none" stroke="#efe8ff" stroke-width="3" stroke-linecap="square"/>'+
    '<circle cx="20" cy="20" r="2.2" fill="#f6c93a"/><circle cx="44" cy="44" r="2.2" fill="#f6c93a"/>'},
  'claw-first':{bg:'#ffe0c4',shape:'circle',svg:
    '<path d="M32 8v10" stroke="#9a93b6" stroke-width="2.4" stroke-linecap="round"/>'+
    '<ellipse cx="24" cy="26" rx="5" ry="6.5" fill="#f6a04d" stroke="#5a3a24" stroke-width="1.2"/>'+
    '<ellipse cx="32" cy="25" rx="5" ry="6.5" fill="#f6a04d" stroke="#5a3a24" stroke-width="1.2"/>'+
    '<ellipse cx="40" cy="26" rx="5" ry="6.5" fill="#f6a04d" stroke="#5a3a24" stroke-width="1.2"/>'+
    '<ellipse cx="32" cy="34" rx="11" ry="9" fill="#f6a04d" stroke="#5a3a24" stroke-width="1.3"/>'+
    '<ellipse cx="32" cy="36" rx="5" ry="4" fill="#ffb3c8"/>'+
    '<circle cx="32" cy="50" r="7" fill="#ff6f9c" stroke="#b01848" stroke-width="1.3"/>'+
    '<path d="M26 48c4 3 8 3 12 0M26 52c4 3 8 3 12 0" fill="none" stroke="#fff0f5" stroke-width="1"/>'},
  'claw-golden':{bg:'#ffe9a8',shape:'scallop',svg:
    '<path d="M16 34c4-12 16-16 26-8 4 4 8 10 4 16-5 8-18 8-24 0-4-5-7-8-6-8z" fill="#f2c43a" stroke="#a07410" stroke-width="1.6"/>'+
    '<path d="M24 28c6-5 14-4 18 4" fill="none" stroke="#fff3b0" stroke-width="1.8" stroke-linecap="round"/>'+
    '<path d="M42 28l11-8v18L42 34z" fill="#e0a020" stroke="#a07410" stroke-width="1.3" stroke-linejoin="round"/>'+
    '<circle cx="26" cy="30" r="2.2" fill="#3a1c08"/><circle cx="25.4" cy="29.4" r=".7" fill="#fff"/>'+
    '<path d="M32 12l2 5 5 .4-4 3.2 1.2 5L32 22.6 27.8 25.6l1.2-5-4-3.2 5-.4z" fill="#fff3b0" stroke="#c48a08" stroke-width=".8"/>'},
  'claw-lucky':{bg:'#ffe4d2',shape:'square',svg:
    '<rect x="12" y="40" width="40" height="10" rx="2" fill="#c48a4a" stroke="#6b3f18" stroke-width="1.3"/>'+
    '<circle cx="22" cy="34" r="7" fill="#5aa7e8" stroke="#1f4f80" stroke-width="1.2"/>'+
    '<path d="M18 32c3 2 6 2 8 0" fill="none" stroke="#c7e7ff" stroke-width="1.1"/>'+
    '<ellipse cx="32" cy="34" rx="8" ry="6" fill="#c8c0d8" stroke="#5a4a70" stroke-width="1.2"/>'+
    '<circle cx="24" cy="26" r="3.4" fill="#c8c0d8" stroke="#5a4a70" stroke-width="1.1"/>'+
    '<circle cx="40" cy="26" r="3.4" fill="#c8c0d8" stroke="#5a4a70" stroke-width="1.1"/>'+
    '<circle cx="30" cy="33" r="1.3" fill="#2a2140"/><circle cx="36" cy="33" r="1.3" fill="#2a2140"/>'+
    '<path d="M40 32c8-8 16-6 16 2 0 6-8 8-14 2-3-3-5-4-2-4z" fill="#f2c43a" stroke="#a07410" stroke-width="1.2"/>'+
    '<path d="M54 30l6-5v12l-6-3z" fill="#e0a020" stroke="#a07410" stroke-width="1"/>'},
  'parade-first':{bg:'#d4f5c8',shape:'circle',svg:
    '<ellipse cx="32" cy="40" rx="14" ry="10" fill="#f6a04d" stroke="#5a3a24" stroke-width="1.5"/>'+
    '<path d="M20 28l-2-12 8 6 6-14 6 14 8-6-2 12" fill="#f6a04d" stroke="#5a3a24" stroke-width="1.4" stroke-linejoin="round"/>'+
    '<path d="M22 24l2-6 4 4" fill="#ffb3c8"/><path d="M38 22l4-6 2 6" fill="#ffb3c8"/>'+
    '<circle cx="27" cy="36" r="2.2" fill="#2a2140"/><circle cx="37" cy="36" r="2.2" fill="#2a2140"/>'+
    '<path d="M28 44c3 3 7 3 10 0" fill="none" stroke="#5a3a24" stroke-width="1.4" stroke-linecap="round"/>'+
    '<path d="M32 40l-3 2 3 2 3-2z" fill="#ff7aa2"/>'},
  'parade-ten':{bg:'#c8f0d8',shape:'square',svg:
    '<circle cx="16" cy="34" r="8" fill="#f6a04d" stroke="#5a3a24" stroke-width="1.2"/>'+
    '<circle cx="28" cy="36" r="6.5" fill="#f3d39a" stroke="#5a3a24" stroke-width="1.1"/>'+
    '<circle cx="38" cy="36" r="6.5" fill="#c8c0d8" stroke="#5a4a70" stroke-width="1.1"/>'+
    '<circle cx="48" cy="36" r="6.5" fill="#e0a070" stroke="#5a3a24" stroke-width="1.1"/>'+
    '<path d="M12 28l-1-7 5 3M20 28l1-7 4 3M24 30l-1-6 4 3M32 30l1-6 4 3M34 30l-1-6 4 3M42 30l1-6 4 3M44 30l-1-6 4 3M52 30l1-6 4 3" fill="#f6a04d" stroke="#5a3a24" stroke-width=".9" stroke-linejoin="round"/>'+
    '<circle cx="14" cy="33" r="1.2" fill="#2a2140"/><circle cx="18" cy="33" r="1.2" fill="#2a2140"/>'+
    '<circle cx="26" cy="35" r="1" fill="#2a2140"/><circle cx="30" cy="35" r="1" fill="#2a2140"/>'+
    '<circle cx="36" cy="35" r="1" fill="#2a2140"/><circle cx="40" cy="35" r="1" fill="#2a2140"/>'+
    '<circle cx="46" cy="35" r="1" fill="#2a2140"/><circle cx="50" cy="35" r="1" fill="#2a2140"/>'},
  'parade-best':{bg:'#e4f8c8',shape:'shield',svg:
    '<path d="M14 40c8-16 16-16 24 0" fill="none" stroke="#6aa63e" stroke-width="2" stroke-dasharray="3 3"/>'+
    '<circle cx="20" cy="36" r="7" fill="#f6a04d" stroke="#5a3a24" stroke-width="1.2"/>'+
    '<circle cx="32" cy="38" r="6" fill="#f3d39a" stroke="#5a3a24" stroke-width="1.1"/>'+
    '<circle cx="44" cy="36" r="6" fill="#c8c0d8" stroke="#5a4a70" stroke-width="1.1"/>'+
    '<path d="M32 10l3.2 7.4 8.2.6-6.4 5 2 8-7-4.2-7 4.2 2-8-6.4-5 8.2-.6z" fill="#f6c93a" stroke="#c48a08" stroke-width="1.2" stroke-linejoin="round"/>'+
    '<circle cx="17.5" cy="35" r="1.1" fill="#2a2140"/><circle cx="22.5" cy="35" r="1.1" fill="#2a2140"/>'}
};

var _fid=0;
function backing(shape, fill){
  if(shape==='square') return '<rect x="6" y="6" width="52" height="52" rx="12" fill="'+fill+'"/>';
  if(shape==='shield') return '<path d="M32 6c10 6 20 6 22 6v22c0 14-12 22-22 24C22 56 10 48 10 34V12c2 0 12 0 22-6z" fill="'+fill+'"/>';
  if(shape==='scallop'){
    var d='',i,n=10,cx=32,cy=32,r=26;
    for(i=0;i<=n;i++){
      var a=(i/n)*Math.PI*2-Math.PI/2;
      var x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r;
      d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)+' ';
      var a2=a+Math.PI/n;
      var x2=cx+Math.cos(a2)*(r+4.5), y2=cy+Math.sin(a2)*(r+4.5);
      d+='Q'+x2.toFixed(1)+' '+y2.toFixed(1)+' ';
    }
    /* rebuild properly as Q segments */
    d='';
    for(i=0;i<n;i++){
      var a0=(i/n)*Math.PI*2-Math.PI/2;
      var a1=((i+0.5)/n)*Math.PI*2-Math.PI/2;
      var a2=((i+1)/n)*Math.PI*2-Math.PI/2;
      var p0=[cx+Math.cos(a0)*r, cy+Math.sin(a0)*r];
      var p1=[cx+Math.cos(a1)*(r+5), cy+Math.sin(a1)*(r+5)];
      var p2=[cx+Math.cos(a2)*r, cy+Math.sin(a2)*r];
      d+=(i?'':'M'+p0[0].toFixed(1)+' '+p0[1].toFixed(1)+' ')+'Q'+p1[0].toFixed(1)+' '+p1[1].toFixed(1)+' '+p2[0].toFixed(1)+' '+p2[1].toFixed(1)+' ';
    }
    d+='Z';
    return '<path d="'+d+'" fill="'+fill+'"/>';
  }
  return '<circle cx="32" cy="32" r="28" fill="'+fill+'"/>';
}
function gameName(id){
  if(window.KittyGames&&KittyGames.byId){
    var g=KittyGames.byId(id);
    if(g&&g.name)return g.name;
  }
  return GAME_NAMES[id]||id;
}
function load(){
  try{var raw=JSON.parse(localStorage.getItem(KEY));return raw&&typeof raw==='object'?raw:{};}
  catch(e){return {};}
}
function save(data){try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){}}

function backingWhite(shape){return backing(shape,'#fff');}
function backingPaper(shape, color){
  return '<g transform="translate(32 32) scale(.86) translate(-32 -32)">'+backing(shape,color)+'</g>';
}
function asSilhouette(svg){
  return svg
    .replace(/fill="(?!none)[^"]*"/g,'fill="#9a93b6"')
    .replace(/stroke="(?!none)[^"]*"/g,'stroke="#6e6890"')
    .replace(/opacity="[^"]*"/g,'opacity="1"');
}
function art(id, size, locked){
  size=size||40;
  var spec=ICONS[id]||{bg:'#ebe4ff',shape:'circle',svg:'<circle cx="32" cy="32" r="12" fill="#7357ec"/>'};
  var fid='sk'+(++_fid);
  var paper=locked?'#ece8f6':spec.bg;
  var shadow=locked?'.10':'.22';
  var icon=locked
    ? asSilhouette(spec.svg)
    : spec.svg+'<ellipse cx="22" cy="18" rx="11" ry="6.5" fill="#fff" opacity=".4" transform="rotate(-30 22 18)"/>';
  return '<svg class="sticker-svg'+(locked?' locked':'')+'" viewBox="0 0 64 64" width="'+size+'" height="'+size+'" aria-hidden="true">'
    +'<defs><filter id="'+fid+'" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.4" flood-color="#2c294d" flood-opacity="'+shadow+'"/></filter></defs>'
    +'<g filter="url(#'+fid+')">'
    +backingWhite(spec.shape)
    +backingPaper(spec.shape, paper)
    +icon
    +'</g></svg>';
}

function award(id, meta){
  if(!id)return false;
  var item=null;
  for(var i=0;i<CATALOG.length;i++)if(CATALOG[i].id===id)item=CATALOG[i];
  if(!item)return false;
  var data=load();
  if(data[id])return false;
  data[id]={at:Date.now(),title:item.title};
  save(data);
  var html='<span class="ka-toast-art">'+art(id,40)+'</span><span><b>New sticker!</b> '+item.title+'</span>';
  if(window.KittyUI&&KittyUI.toast)KittyUI.toast(html);
  else if(window.KittySFX)try{KittySFX.play('sparkle');}catch(e){}
  if(window.KittySFX)try{KittySFX.play('sparkle');}catch(e){}
  if(typeof window.dispatchEvent==='function')try{window.dispatchEvent(new CustomEvent('kitty-sticker',{detail:{id:id}}));}catch(e){}
  return true;
}
function owned(){return load();}
function has(id){return !!load()[id];}
function renderBook(root){
  if(!root)return;
  var data=load();
  root.innerHTML='';
  var got=0;
  var groups=[], i, item;
  for(i=0;i<CATALOG.length;i++){
    item=CATALOG[i];
    var last=groups[groups.length-1];
    if(!last||last.game!==item.game){
      last={game:item.game,items:[]};
      groups.push(last);
    }
    last.items.push(item);
  }
  groups.forEach(function(g){
    var sec=document.createElement('div');
    sec.className='sticker-group';
    var h=document.createElement('h3');
    h.className='sticker-game';
    h.textContent=gameName(g.game);
    sec.appendChild(h);
    var row=document.createElement('div');
    row.className='sticker-row';
    g.items.forEach(function(it){
      var on=!!data[it.id];
      if(on)got++;
      var el=document.createElement('div');
      el.className='sticker-slot'+(on?' got':'');
      el.innerHTML=art(it.id,58,!on)+'<span class="sticker-name">'+(on?it.title:'???')+'</span>';
      el.title=on?it.title:it.hint;
      row.appendChild(el);
    });
    sec.appendChild(row);
    root.appendChild(sec);
  });
  return {got:got,total:CATALOG.length};
}
window.KittyStickers={
  KEY:KEY,CATALOG:CATALOG,award:award,has:has,owned:owned,art:art,renderBook:renderBook,load:load
};
})();
