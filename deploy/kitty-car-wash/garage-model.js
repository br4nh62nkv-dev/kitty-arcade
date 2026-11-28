/* Reopen a finished look using the existing save format, without changing masks. */
(function(root){
'use strict';
const M=typeof module!=='undefined'&&module.exports?require('./model.js'):root.CarWash;
function finished(value,garage){
 const d=M.design(value);if(!d||!Array.isArray(garage)||garage.length>3||garage.some(v=>!M.design(v))||new Set(garage.map(v=>v.vehicle)).size!==garage.length||!garage.some(v=>v.vehicle===d.vehicle))return null;
 return {version:1,...d,stage:4,completed:true,view:'result',marks:M.FULL,garage:garage.map(M.design),soapTool:'scrub',foamMarks:M.FULL,finishTool:'decal',paintBase:d.paint,paintMarks:M.FULL};
}
function reopen(wash,value){const saved=finished(value,wash.garage);if(!saved)return false;Object.assign(wash,new M.Wash(M.read(JSON.stringify(saved)).value));return wash.decorateMore();}
const api={finished,reopen};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CarWashGarage=api;
})(typeof window!=='undefined'?window:globalThis);
