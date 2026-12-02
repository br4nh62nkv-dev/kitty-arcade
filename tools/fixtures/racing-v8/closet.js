// Cosmetic rewards in the post-race random reward pool. Legacy thresholds only migrate v3 saves.
export const REWARDS=[
 {id:'party',type:'hat',icon:'🎉',name:'Party hat',legacyAfter:1},
 {id:'ocean',type:'paint',icon:'🔵',name:'Ocean blue',value:'#00a9f5',legacyAfter:2},
 {id:'stars',type:'wheels',icon:'⭐',name:'Star wheels',legacyAfter:3},
 {id:'crown',type:'hat',icon:'👑',name:'Silly crown',legacyAfter:4},
 {id:'pink',type:'paint',icon:'🩷',name:'Bubblegum pink',value:'#ff2b9b',legacyAfter:5},
 {id:'rainbow',type:'wheels',icon:'🌈',name:'Rainbow wheels',legacyAfter:6}
];
export function dressedCar(car,outfit){const paint=REWARDS.find(r=>r.id===outfit?.paint&&r.type==='paint');return {...car,color:paint?.value??car.color};}
