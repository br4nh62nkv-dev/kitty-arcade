/* Pictured goals and decorative tower milestones; these never provide support. */
(function(root){'use strict';
const GOALS=[{floor:5,name:'Treehouse',color:'#25865e'},{floor:10,name:'Rainbow house',color:'#9a55c7'},{floor:20,name:'Sky castle',color:'#408cce'}];
function icon(floor){const color=floor===5?'#67bd79':floor===10?'#ab82ed':'#78bff0';return '<svg viewBox="0 0 80 60" aria-hidden="true"><path d="M8 56h64" stroke="#a8a0ba" stroke-width="4" stroke-linecap="round"/><path d="M21 56V27h38v29" fill="'+color+'" stroke="#5f5278" stroke-width="2"/><path d="m15 27 25-21 25 21Z" fill="'+(floor===5?'#f5b35b':floor===10?'#f381ab':'#a690e4')+'" stroke="#5f5278" stroke-width="2"/><path d="M35 56V42a5 5 0 0 1 10 0v14" fill="#fff0b4"/><path d="M28 31h8v8h-8zm16 0h8v8h-8z" fill="#fff9d7"/>'+(floor===20?'<path d="M15 56V20h10v36M55 56V20h10v36M14 20v-8h4v4h4v-4h4v8M54 20v-8h4v4h4v-4h4v8" fill="#b0b1f5" stroke="#665891" stroke-width="2"/>':'')+'<path d="M40 6V1l12 3-12 4" fill="#ff779c" stroke="#84577b" stroke-width="1.5"/></svg>';}
function goal(floor){return GOALS.find(g=>g.floor===floor)||GOALS[0];}
const api={GOALS,icon,goal};if(typeof module==='object'&&module.exports)module.exports=api;else root.TowerLandmarks=api;
})(typeof window==='undefined'?globalThis:window);
