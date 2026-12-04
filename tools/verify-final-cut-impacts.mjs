import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createFinalCutImpacts,IMPACT_EVENTS} from '../web/final-cut-impacts.js';

// A recording Web Audio stand-in: every scheduled value is checked as it is
// set, and every started source must be stopped and able to disconnect.
let started=0,stopped=0,live=0,peakLevel=0,latestStop=0;
const param=()=>({value:0,
 setValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t),'finite value');},
 linearRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(t),'positive level');peakLevel=Math.max(peakLevel,v);},
 exponentialRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(t),'exponential ramps need a positive target');}});
const node=extra=>({connect(){},disconnect(){},...extra});
const source=extra=>{const s=node({onended:null,start(t){assert(t>=context.currentTime);started++;live++;},stop(t){stopped++;latestStop=Math.max(latestStop,t);live--;s.onended?.();},...extra});return s;};
const context={currentTime:5,sampleRate:8000,state:'running',
 createBuffer:(c,length)=>({getChannelData:()=>new Float32Array(length)}),
 createGain:()=>node({gain:param()}),createStereoPanner:()=>node({pan:param()}),
 createBiquadFilter:()=>node({type:'',frequency:param(),Q:param()}),
 createBufferSource:()=>source({buffer:null,loop:false}),createOscillator:()=>source({type:'',frequency:param()})};

const impacts=createFinalCutImpacts(),bus=node();
const run=events=>({mode:'playing',time:10,player:{x:0,y:0,yaw:0,rearAngle:0},rig:{x:6,y:20},events});
impacts.update(run([{type:'mired',time:10,id:'h1',stage:1,x:6,y:20}]));
assert.equal(started,0,'silent until attached to the live audio graph');
impacts.attach({ctx:context,buses:{effects:bus}});

// The crash: one event voices the hit, the tearing steel and the wing landing.
const crash=run([{type:'mired',time:10,id:'h1',stage:1,x:6,y:20}]);
impacts.update(crash);
const crashVoices=started;
assert(crashVoices>=20,'crash layers impact, shear and landing');
assert(latestStop-context.currentTime>1,'the wing settles well after the hit');
impacts.update(crash);
assert.equal(started,crashVoices,'an event sounds once however many frames see it');

// Every voiced event type schedules sound; unvoiced and stale ones do not.
for(const type of IMPACT_EVENTS){
 const before=started;
 impacts.update(run([{type,time:10,id:type+'-check',stage:2}]));
 assert(started>before,`${type} schedules sound`);
}
const before=started;
impacts.update(run([{type:'phase',time:10},{type:'mired',time:9.5,id:'old'}]));
assert.equal(started,before,'bookkeeping and stale events stay silent');
impacts.update({...run([{type:'slip',time:10,id:'caught'}]),mode:'caught'});
assert.equal(started,before,'nothing new starts once the player is caught');

// A new run hears its own first crash even at the same clock time.
impacts.update(run([{type:'mired',time:10,id:'h1',stage:1,x:6,y:20}]));
assert(started>before,'a fresh run is not deduplicated against the last');
assert.equal(started,stopped,'every source is given a stop time');
assert.equal(live,0,'no source outlives its envelope');
assert(peakLevel<=.7,'no single layer is hot enough to clip the effects bus');

const stats=impacts.stats(),checks=['Hydrant crash layers the hit, the shearing wing and its landing from one event','Each event sounds once per run; stale and bookkeeping events are silent','Every source is stopped and released; envelopes use valid ramps'];
const out=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','output','final-cut','drama');
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'impacts.json'),JSON.stringify({passed:true,checks,crashVoices,stats},null,2));
console.log(JSON.stringify({passed:true,checks,crashVoices,played:stats.played}));
