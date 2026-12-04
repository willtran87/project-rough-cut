import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {UNDER_GREEN_JOE_LINES,createUnderGreenJoeChatter,lineSeconds} from '../web/under-green-joe-lines.js';
import {voiceClipId} from '../web/joe-voice.js';

const repo=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),voiceDir=path.join(repo,'web','assets','audio','joe-voice');
const index=new Set(fs.readFileSync(path.join(voiceDir,'index.txt'),'utf8').split(/\s+/).filter(Boolean));
const close=new Set(fs.readFileSync(path.join(voiceDir,'whispered.txt'),'utf8').split(/\s+/).filter(Boolean));
const all=Object.values(UNDER_GREEN_JOE_LINES).flat();

// Every line he can say has a recording, voiced close (he is in the tunnel).
assert.equal(new Set(all).size,all.length,'no line appears twice');
for(const line of all){
 const id=voiceClipId(line);
 assert(index.has(id)&&fs.existsSync(path.join(voiceDir,id+'.ogg')),`"${line}" has a clip`);
 assert(close.has(id),`"${line}" is voiced close, not over the horn`);
 assert(lineSeconds(line)>=1.4&&lineSeconds(line)<6,'subtitle time is readable');
}

// A run only as detailed as the chatter reads.
const make=()=>({mode:'playing',finished:false,time:0,events:[],joe:{phase:'absent',seen:false}});
const step=(chatter,run,dt,change={})=>{run.time+=dt;Object.assign(run.joe,change.joe||{});if(change.event)run.events.push({type:change.event});if(change.mode)run.mode=change.mode;return chatter.observe(run);};

let chatter=createUnderGreenJoeChatter(),run=make();
assert.equal(chatter.observe(run),null,'first sight of a run says nothing');
assert.equal(step(chatter,run,2,{joe:{phase:'enter'},event:'joe-enter'}),null,'nothing in the opening seconds');
run=make();chatter=createUnderGreenJoeChatter();chatter.observe(run);
const entered=step(chatter,run,6,{joe:{phase:'enter'},event:'joe-enter'});
assert.equal(entered?.context,'enter');assert(UNDER_GREEN_JOE_LINES.enter.includes(entered.line));
assert.equal(step(chatter,run,3,{joe:{phase:'walk',seen:true}}),null,'no second line straight after the first');

// He never talks over a swing; the miss is remarked on once it is over.
step(chatter,run,20,{joe:{phase:'windup'},event:'headgate'});
assert.equal(chatter.stats().spoken,1,'silent during the windup, and the moment is dropped');
step(chatter,run,.4,{joe:{phase:'sweep'}});assert.equal(step(chatter,run,.3,{joe:{phase:'recover'}}),null,'a beat after the swing');
const missed=step(chatter,run,.6);assert.equal(missed?.context,'miss');

// Losing and re-finding the player, and priority when moments collide.
step(chatter,run,1,{joe:{phase:'walk',seen:false}});
const lost=step(chatter,run,17,{joe:{phase:'search'}});assert.equal(lost?.context,'lost');
const found=step(chatter,run,17,{joe:{phase:'walk',seen:true},event:'headgate'});assert.equal(found?.context,'sighted','sighting outranks station noise');
const closing=step(chatter,run,17,{event:'closing'});assert.equal(closing?.context,'closing');

// Silent when he is not there, when the player is caught, and across a new run.
assert.equal(step(chatter,run,17,{joe:{phase:'absent'},event:'water-hit'}),null);
assert.equal(step(chatter,run,17,{joe:{phase:'walk'},event:'water-hit',mode:'caught'}),null);
const next=make();next.events.push({type:'joe-enter'});next.joe.phase='walk';next.time=40;
assert.equal(chatter.observe(next),null,'events already in a loaded run are not replayed');

// Lines rotate: a context never says the same thing twice running.
const rotate=createUnderGreenJoeChatter(),r2=make();rotate.observe(r2);r2.joe.phase='walk';
let previous=null;for(let i=0;i<12;i++){const said=step(rotate,r2,17,{event:'headgate'});assert.equal(said?.context,'station');assert.notEqual(said.line,previous);previous=said.line;}

const checks=['Every hunt line has a close-voiced clip','He speaks at most once per 16 s, never over a swing, never when absent or after a catch','Collisions resolve by priority; loaded runs do not replay old events; lines rotate without repeats'];
console.log(JSON.stringify({passed:true,checks,lines:all.length}));
