import {tacticCaption,exitCaption} from './chase-tactics.js';
import {experienceCaption} from './chase-experience.js';
import {shortcutCaption} from './chase-shortcuts.js';
import {courseAmbienceCaption} from './chase-course-ambience.js';
import {utilityCaption,utilityBell} from './chase-utility.js';
import {routeHint} from './chase-route-guidance.js';
import {chaseActor,swapCartCandidate,EXIT_CART_MAX_SPEED} from './chase-player.js';
import {insideGarage} from './chase-garage.js';
import {serviceCaption} from './chase-service.js';
import {distance} from './back-nine-course.js';
import {mowerSoundCaption} from './chase-machine-sound.js';
import {storyCaption} from './back-nine-story.js';
import {decoyCaption} from './back-nine-decoys.js';
import {panicCaption} from './chase-panic.js';
import {pressureCaption} from './chase-pressure.js';
import {commitmentCaption} from './chase-commitments.js';
// Chase-state banners. Lines that only narrate what the player can already
// see or hear stay behind Sound descriptions (4287b70); tactical ones show.
const CHASE_NARRATION=/^(?:His headlights find you|The garage is lit|The engine takes a breath)/;
import {backNineInstruction,backNineMovement} from './back-nine-opening.js';

const soundCues={
 'The fairway lights are losing power.':'[Fairway floodlights buzz and falter]',
 'Something rings out across the empty course.':'[A distant metallic ring across the course]',
 'The clubhouse lights are fading.':'[Clubhouse electrical hum fades]'
};

// Pick instructions explicitly. Ambient engine/lighting prose can never
// displace an interaction or objective update, even with sound captions on.
export function chaseMessages(run,{soundCaptions=false,routeHints=false,coarse=false,method=coarse?'touch':'keyboard',bindings,dread=null}={}){
 const actor=chaseActor(run),gap=distance(actor,run.joe),struck=run.impact.age<1.1;
 let banner='',sound='',dialogue='';
 // Confirm the checkpoint first, then expose the limited-reserve choice while
 // the player is actually on its pad. Four seconds of notice hid the cost.
 const checkpointNotice=/^(?:Maintenance relay online|Both relays online)/.test(run.message);
 const showObjective=!checkpointNotice||run.utility?.near<0||run.utility?.near===undefined||run.messageTime>=3;
 if(run.mode==='dying'||run.mode==='caught')banner='Run down by Joe.';
 else if(run.foot?.ejection&&run.time-run.foot.ejection.at<.86)banner=run.time-run.foot.ejection.at<.64?'CART WRECKED':'CART WRECKED · Getting back up…';
 else if(run.foot&&!run.foot.voluntary&&run.foot.invulnerable>0)banner='CART WRECKED · RUN! '+backNineMovement(method,bindings)+' '+(run.checkpoint<2?'Relays still work on foot.':'Hold Use inside the garage.');
 else if(run.mode==='sealing')banner=run.finale.latched?'Shutter secured.':'Stay inside · shutter closing.';
 else if(run.finishHold>0)banner=run.foot?'Hold Use · securing the shutter.':'Hold Use · parking inside.';
 else if(run.messageTime>0&&showObjective&&/^(?:Maintenance relay online|Both relays online|Checkpoint held|Brake, reverse|Crew log recovered|Hold drive to push|Keep moving into the loose rails|On foot ·|Back in the cart|Swapped into fresh cart|No room to step out|Your cart is wrecked|Move closer to the parked cart|Reach a clear side|Joe wrecked your parked cart)/.test(run.message))banner=run.message;
 else if(run.messageTime>0&&/^Watch your /.test(run.message))banner=run.message.split('.')[0]+' · take cover.';
 else if(run.messageTime>0&&/^He overshot/.test(run.message))banner='CHARGE MISSED · cross behind him and reach cover.';
 else if(run.messageTime>0&&/^(?:He saw you|He hears your footsteps|Your motor gives you away)/.test(run.message))banner='Distraction lost · move to fresh cover.';
 else if(exitCaption(run))banner=exitCaption(run);
 else if(run.tactics?.near>=0)banner=tacticCaption(run);
 else if(run.messageTime>0&&/^(?:Pressure released|Empty cart released|Distraction lost|Shutter freed)/.test(run.message))banner=run.message;
 else if(run.courseFX?.gateNear>=0)banner=shortcutCaption(run);
 else if(run.utility?.near>=0)banner=utilityCaption(run);
 else if(run.service?.near>=0&&(run.service.active>=0||gap>=18))banner=serviceCaption(run);
 else if(run.story?.near>=0&&gap>=18)banner=storyCaption(run);
 else if(swapCartCandidate(run)){const cand=swapCartCandidate(run);banner=run.foot?`Hold Use · board fresh cart (${Math.ceil(cand.health)}% health)`:Math.abs(actor.speed)>EXIT_CART_MAX_SPEED?`Slow here · swap to ${Math.ceil(cand.health)}% health cart`:`Hold Use · swap to fresh cart (${Math.ceil(cand.health)}% health)`;}
 else if(run.decoys?.near>=0)banner=decoyCaption(run);
 else if(run.story?.cueTime>0&&run.story.cue.startsWith('Crew log recovered'))banner=run.story.cue;
 else if(run.messageTime>0&&run.decoys?.result==='failed'&&/alarm rings/i.test(run.message))banner='Distraction failed · keep moving.';
 else if(run.messageTime>0&&run.decoys?.active>=0)banner=run.foot?'Distraction active · move behind cover.':'Distraction active · coast behind cover below 12 mph.';
 else if(run.checkpoint===2&&insideGarage(actor,!!run.foot))banner=Math.abs(actor.speed)>=3?'Inside the garage · stop in the marked bay.':run.foot?'Hold Use · secure the shutter.':'Hold Use · secure the shutter.';
 else if(run.checkpoint===2&&actor.y>730)banner=run.foot?'GARAGE AHEAD · run inside and hold Use.':'GARAGE AHEAD · park fully inside and hold Use.';
 // The scripted shed departure owns its moment; no chase banner over it.
 if(!banner&&run.mode==='driving'&&run.encounter?.owner!=='departure'){const chase=(run.pressure?.phase==='opening'&&pressureCaption(run))||commitmentCaption(run)||pressureCaption(run)||panicCaption(run);if(chase&&(soundCaptions||!CHASE_NARRATION.test(chase)))banner=chase;}
 if(!banner)banner=experienceCaption(run);
 if(!banner&&routeHints&&gap>=18&&!struck)banner=routeHint(run);
 if(soundCaptions&&run.mode==='driving'){
 if(run.foot?.ejection&&run.time-run.foot.ejection.at>=.64&&run.time-run.foot.ejection.at<.86)sound='[Boots strike the ground]';
 else if(struck&&run.impact.damaged)sound='[Metal buckles; the cart jolts]';
 else if(run.joe.ram.phase==='lineup'||run.hunt?.phase==='commit_warning'||run.joe.ram.footCharge>0)sound=mowerSoundCaption(run);
 else if(run.courseFX?.cue.kind==='gate'&&run.courseFX.cue.age<.7&&distance(actor,run.courseFX.cue)<25)sound='[Gate latch clicks; hinges creak]';
 else if(run.courseFX?.cue.kind==='timber'&&run.courseFX.cue.age<.75&&distance(actor,run.courseFX.cue)<45)sound='[Timber splinters nearby]';
 else if(run.courseFX?.cue.kind==='metal'&&run.courseFX.cue.age<.75&&distance(actor,run.courseFX.cue)<45)sound='[Metal buckles under Joe’s mower]';
 else if(run.panic?.phase==='reveal')sound=mowerSoundCaption(run);
 else if(run.tension?.cueTime>0&&soundCues[run.tension.cue])sound=soundCues[run.tension.cue];
 else if(run.messageTime>0&&/^(?:Branches scrape|Timber cracks)/.test(run.message))sound='['+run.message+']';
 else if(dread?.cueText)sound=dread.cueText;
 else sound=(gap>42?courseAmbienceCaption(run):'')||mowerSoundCaption(run);
 const described=experienceCaption(run,{descriptive:true});if(described)sound='['+described+']';
 }
 // Steady engine/location descriptions share the separate accessibility rail
 // with occasional subtitles. Discrete contact/attack sounds still interrupt
 // optional dialogue, whether described or heard. Enabling descriptions must
 // not silence the story.
 const soundUrgent=run.mode==='driving'&&!!(
  !!run.foot?.ejection&&run.time-run.foot.ejection.at>=.64&&run.time-run.foot.ejection.at<.86||
  struck&&run.impact.damaged||gap<70&&(run.joe.ram.phase==='lineup'||run.hunt?.phase==='commit_warning'||run.joe.ram.footCharge>0||run.joe.ram.release>0||run.panic?.phase==='reveal')||
  run.courseFX?.cue.kind==='timber'&&run.courseFX.cue.age<.75&&distance(actor,run.courseFX.cue)<45||
  run.messageTime>0&&/^(?:Branches scrape|Timber cracks)/.test(run.message)
 );
 if(run.story?.cueTime>0&&run.story.cue.startsWith('JOE:'))dialogue=run.story.cue;
 return {banner:backNineInstruction(banner,method,bindings),sound:soundCaptions&&run.mode==='driving'?sound:'',dialogue,soundUrgent};
}
