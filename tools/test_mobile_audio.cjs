/* Exercise actual shared audio code with controllable browser interruption states. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||'deploy/assets/sfx.js','utf8');
const events={},store={},contexts=[];let denied=false,changes=[];
const param={setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}};
const node=()=>({gain:{...param},frequency:{...param},connect(){},start(){},stop(){}});
class Audio {constructor(){this.state='suspended';this.resumes=0;this.currentTime=1;contexts.push(this);}createGain(){return node();}createDynamicsCompressor(){return {connect(){},threshold:{},ratio:{}};}createBuffer(){return {};}createBufferSource(){return node();}createOscillator(){return node();}resume(){this.resumes++;this.state='running';return Promise.resolve();}}
const document={readyState:'loading',currentScript:null,addEventListener(){},querySelectorAll(){return []}};
const window={AudioContext:Audio,addEventListener(k,fn){(events[k]??=[]).push(fn)}};
const localStorage={getItem(k){if(denied)throw Error('denied');return store[k]??null;},setItem(k,v){if(denied)throw Error('denied');store[k]=v;}};
vm.runInNewContext(source,{window,document,localStorage});const s=window.KittySFX;
assert.equal(contexts.length,0,'no audio context before interaction');
s.unlock();const c=contexts[0];assert.equal(c.state,'running');
c.state='interrupted';const before=c.resumes;s.unlock();assert.equal(c.resumes,before+1,'a fresh gesture recovers interrupted Safari audio');
c.state='interrupted';const pre=c.resumes;s.play('tap');assert.equal(c.resumes,pre+1,'game sound can recover an interrupted context');
s.onChange(m=>changes.push(m));store.kittyArcadeMuted='1';events.pageshow.forEach(fn=>fn({persisted:true}));assert.equal(s.isMuted(),true,'Back navigation rereads mute setting');assert.equal(changes.at(-1),true);
const mutedResumes=c.resumes;s.play('good');assert.equal(c.resumes,mutedResumes,'muted play does not resume audio');
store.kittyArcadeMuted='0';const restores=c.resumes;events.pageshow.forEach(fn=>fn({persisted:true}));assert.equal(s.isMuted(),false);assert.equal(c.resumes,restores,'Back navigation does not unlock audio automatically');
s.setMuted(true);denied=true;events.pageshow.forEach(fn=>fn({persisted:true}));assert.equal(s.isMuted(),true,'unavailable storage retains session choice');
console.log('10 shared audio interruption/restore assertions passed');
