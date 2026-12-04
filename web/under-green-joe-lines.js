// What Joe says while he hunts below the green. Short, dry and unhurried: the
// same Product Owner calm as his defeat taunts, about drains, roots, the
// scythe and the keeper's sluice. Each line is voiced (tools/build-joe-voice.mjs
// reads this table) and is looked up by its text, like all of his speech.
export const UNDER_GREEN_JOE_LINES={
 // He comes down into the tunnels.
 enter:['I do my best work below the green.','Mind the roots. I have not.','The drainage team is just me.','Stand still. This is a short meeting.'],
 // He catches sight of the player after losing them.
 sighted:['There you are. In scope at last.','I see you between the pipes.','Hold that position for review.','Found the blocker.'],
 // He has lost the trail and starts to search.
 lost:['You are somewhere in the backlog.','Wet footprints are a status update.','I can wait. Grass does.','The tunnels keep minutes. I will read them.'],
 // A swing of the scythe that did not land.
 miss:['That was a draft.','The blade wants a second pass.','Close. I will sharpen the estimate.','Hold still and it is one stroke.'],
 // A surge knocks the player down.
 water:['That channel was flagged.','The water knows the way out. You do not.','Wet through. Easier to track.'],
 // The player finishes work at a headgate or bypass.
 station:['I heard that valve from here.','Who approved that change?','You are touching the keeper’s work.','Every pump you start calls me.'],
 // The sluice begins to close.
 closing:['The sluice is closing. So is this ticket.','A gate. How procedural.','Gates only delay the review.'],
};

// Pacing. He talks rarely enough that each line lands, and never over a swing.
const GAP=16,FIRST=5,RESIGHT=7,MISS_DELAY=.5;
const EVENT_CONTEXT={'joe-enter':'enter','water-hit':'water','headgate':'station','bypass':'station','closing':'closing'};
// When two things happen together, the more pointed remark wins.
const PRIORITY=['closing','miss','water','sighted','station','enter','lost'];
/** How long a line stays up as a subtitle. */
export const lineSeconds=text=>1.4+text.length*.065;

/**
 * Decides when Joe speaks. Call observe(run) once per frame; it returns
 * {context,line} on the frame a line should start, otherwise null.
 * Presentation only: it reads the run and never writes to it.
 */
export function createUnderGreenJoeChatter(){
 let owner=null,seen=new WeakSet(),lastAt=-99,unseenSince=0,wasSeen=false,wasPhase='absent',missAt=-1,spoken=0;
 const bags={},last={};
 function pick(context){
  const pool=UNDER_GREEN_JOE_LINES[context];
  if(!bags[context]?.length){
   // A fresh shuffle each time the lines run out, never repeating back to back.
   bags[context]=pool.map((line,i)=>({line,key:Math.sin((spoken+1)*12.9898+i*78.233+context.length)*43758.5453%1})).sort((a,b)=>a.key-b.key).map(x=>x.line);
   if(bags[context].length>1&&bags[context][0]===last[context])bags[context].push(bags[context].shift());
  }
  return last[context]=bags[context].shift();
 }
 function observe(run){
  const j=run.joe,t=run.time;
  if(owner!==run){owner=run;seen=new WeakSet();for(const e of run.events)seen.add(e);lastAt=t-GAP+FIRST;unseenSince=t;wasSeen=!!j.seen;wasPhase=j.phase;missAt=-1;return null;}
  const wanted=new Set();
  for(const e of run.events){if(seen.has(e))continue;seen.add(e);const context=EVENT_CONTEXT[e.type];if(context)wanted.add(context);}
  const present=j.phase!=='absent',swinging=j.phase==='windup'||j.phase==='sweep';
  // A sweep that ends with the player still standing was a miss.
  if(wasPhase==='sweep'&&j.phase!=='sweep'&&run.mode==='playing')missAt=t+MISS_DELAY;
  if(missAt>=0&&t>=missAt){missAt=-1;wanted.add('miss');}
  if(present&&j.seen&&!wasSeen&&t-unseenSince>=RESIGHT)wanted.add('sighted');
  if(present&&j.phase==='search'&&wasPhase!=='search')wanted.add('lost');
  if(!j.seen&&wasSeen)unseenSince=t;
  wasSeen=!!j.seen;wasPhase=j.phase;
  // Moments that pass while he cannot speak are dropped, not queued: a remark
  // about something ten seconds old is worse than silence.
  if(!wanted.size||run.mode!=='playing'||run.finished||!present||swinging||t-lastAt<GAP)return null;
  const context=PRIORITY.find(c=>wanted.has(c));
  lastAt=t;spoken++;
  return {context,line:pick(context)};
 }
 return {observe,stats:()=>({spoken,last:{...last}})};
}
