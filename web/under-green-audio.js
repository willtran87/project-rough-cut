import {floodFor} from './under-green-flood.js';
import {WATERS,waterState,inWater,lineClear,gateBlocks} from './under-green-course.js';
import {audibleSource} from './under-green-senses.js';
import {footSurface} from './under-green-grating.js';
import {TRIMMER} from './under-green-trimmer.js';
import {createImpactSynth} from './impact-synth.js';

// Repeating an unchanged target restarts the same exponential approach, so an
// unchanged request is skipped. Any other automation on a parameter clears
// its remembered target.
const aims=new WeakMap();
function aim(param,value,time,constant){const last=aims.get(param);if(last&&last.constant===constant&&Math.abs(last.value-value)<=1e-6*Math.max(1,Math.abs(value)))return;aims.set(param,{value,constant});param.setTargetAtTime(value,time,constant);}
function held(param){aims.delete(param);return param;}
export function createUnderGreenAudio(preferences=()=>({volume:.72})){
 let ctx,master,buffer,engine,teeth,water,playerStep,joeStep,knock,mechanism,crowd,heart,gasp,score,muted=false,lastRun=null,lastPlayer=-1,lastKnock='',seen=new WeakSet(),heardContacts=new WeakSet(),lastFootstep=null;
 const counts={joeSteps:0,playerSteps:0,door:0,starter:0,pump:0,pipeKnocks:0,gate:0,bladeBlocked:0,applause:0,heartbeats:0,wetSteps:0};let targets={},feel={tension:0};
 const voices=[];let storyIndex=-1;
 // One-shot impacts. `hits` plays through the master like everything else;
 // `stings` has its own output so the catch is heard as the mix cuts to black.
 let sting=null,hits=null,stings=null;const impactCounts={caught:0,waterHit:0,evidence:0,closureCancelled:0};
 function voice(kind,hz=200,offset=0){
  const source=kind==='noise'?ctx.createBufferSource():ctx.createOscillator(),filter=ctx.createBiquadFilter(),level=ctx.createGain(),pan=ctx.createStereoPanner();
  if(kind==='noise'){source.buffer=buffer;source.loop=true;}else{source.type=kind;source.frequency.value=hz;}
  filter.type='lowpass';filter.frequency.value=1600;level.gain.value=0;source.connect(filter);filter.connect(level);level.connect(pan);pan.connect(master);
  if(kind==='noise')source.start(0,offset);else source.start();
  const v={source,filter,level,pan};voices.push(v);return v;
 }
 function start(){
  if(ctx){ctx.resume();return;}ctx=new AudioContext();master=ctx.createGain();master.gain.value=0;
  const compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-15;compressor.ratio.value=4;master.connect(compressor);compressor.connect(ctx.destination);
  sting=ctx.createGain();sting.gain.value=0;sting.connect(compressor);hits=createImpactSynth(ctx,master,4177);stings=createImpactSynth(ctx,sting,9241);
  buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const samples=buffer.getChannelData(0);let seed=31;
  for(let i=0;i<samples.length;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;samples[i]=((seed>>>0)/2147483648-1)*.5;}
  engine=voice('noise',200,.31);teeth=voice('noise',200,.73);
  // Allocate once. Offset the shared noise buffer so opposite outlets do not
  // produce the same waveform and collapse perceptually to a phantom source.
  water=WATERS.map((outlet,i)=>({outlet,voice:voice('noise',200,i*.193)}));
  playerStep=voice('noise');joeStep=[voice('noise'),voice('noise')];knock=voice('sine',260);mechanism=voice('noise');crowd=voice('noise');
  playerStep.filter.frequency.value=290;joeStep.forEach(v=>v.filter.frequency.value=180);crowd.filter.type='bandpass';crowd.filter.frequency.value=1500;crowd.filter.Q.value=.7;
  // The player's own body: a low pulse and breath that rise as Joe closes.
  heart=voice('sine',52);heart.filter.frequency.value=140;gasp=voice('noise',200,1.37);gasp.filter.type='bandpass';gasp.filter.frequency.value=780;gasp.filter.Q.value=1.1;
  // Reactive horror score: deep subterranean contrabass, stereo dissonant
  // Phrygian/tritone cello, haunted tunnel bell motif, slasher ostinato & shriek.
  score={drone:voice('sawtooth',55),sub:voice('sine',27.5),beat:voice('sawtooth',58.27),pulse:voice('triangle',110),motif:voice('triangle',220),strain:voice('sawtooth',1174.66)};
  score.drone.filter.frequency.value=240;score.drone.filter.Q.value=1.8;score.drone.pan.pan.value=-.34;
  score.sub.filter.frequency.value=110;
  score.beat.filter.frequency.value=280;score.beat.filter.Q.value=2.1;score.beat.pan.pan.value=.34;
  score.pulse.filter.frequency.value=560;score.pulse.filter.Q.value=1.4;
  score.motif.filter.frequency.value=1500;score.motif.pan.pan.value=.18;
  score.strain.filter.frequency.value=2200;score.strain.filter.Q.value=3.8;score.strain.pan.pan.value=-.22;
 }
 function pulse(v,gain,seconds,pan=0,hz){
  const t=ctx.currentTime;held(v.pan.pan).setValueAtTime(pan,t);if(hz)held(v.filter.frequency).setValueAtTime(hz,t);
  held(v.level.gain).cancelScheduledValues(t);held(v.level.gain).setValueAtTime(Math.max(.0001,gain),t);held(v.level.gain).exponentialRampToValueAtTime(.0001,t+seconds);held(v.level.gain).setValueAtTime(0,t+seconds+.01);
 }
 function update(r){
  if(!ctx)return;const t=ctx.currentTime,pref=preferences(),live=['playing','aftermath'].includes(r.mode),p=r.player,j=r.joe,focus=p.focus===true;
  beginRun(r);
  if(storyIndex>=0&&r.mode==='intro'){
   for(const v of voices){held(v.level.gain).cancelScheduledValues(t);aim(v.level.gain,0,t,.12);}
   aim(master.gain,!muted&&!globalThis.document?.hidden ? .5*(pref.volume??.72):0,t,.08);
   aim(water[0].voice.filter.frequency,330,t,.1);aim(water[0].voice.level.gain,.045*(pref.ambienceVolume??.9),t,.2);
   aim(engine.filter.frequency,storyIndex===2?280:90,t,.1);aim(engine.level.gain,(storyIndex===2?.055:.018)*(pref.mowerVolume??1),t,.2);
   targets={live:false,story:storyIndex,water:.045,breathing:storyIndex===2?.055:0};return;
  }
  const position=(source,range=30,sourceHeight=1)=>audibleSource(r,source,{range,sourceHeight});
  const joe=position(j,36),rev=j.phase==='windup'||j.phase==='sweep',entering=j.phase==='enter';
  // A hand scythe has no motor. Breath, leather strain and blade air carry proximity.
  const engineOn=j.phase!=='absent'&&(!entering||j.age>.8);
  const ending=r.mode==='aftermath'?Math.max(.06,1-r.aftermathAge/3):1;
  const breath=.3+.7*Math.max(0,Math.sin(r.time*2.4));
  const engineTarget=live&&engineOn?joe.gain*(rev?.16:.10)*breath*(focus?1.2:1)*ending*(pref.mowerVolume??1):0;
  aim(master.gain,live&&!muted?.5*(pref.volume??.72):0,t,.06);
  const hidden=engineOn&&!lineClear(p,j,0,gateBlocks(r.gate,1.65));
  aim(engine.filter.frequency,(rev?680:joe.gain<.2?180:360)*(hidden?.5:1),t,.08);aim(engine.level.gain,engineTarget,t,.06);aim(engine.pan.pan,joe.pan,t,.05);
  const cut=Math.sin(Math.PI*Math.min(1,j.age/TRIMMER.sweepSeconds));
  const swish=live&&engineOn?joe.gain*(j.phase==='sweep'?.12+.22*cut:j.phase==='windup'?.035:.004)*(pref.mowerVolume??1)*ending:0;
  teeth.filter.type='bandpass';teeth.filter.Q.value=.7;aim(teeth.filter.frequency,(j.phase==='sweep'?1100+1400*cut:650)*(hidden?.55:1),t,.025);aim(teeth.level.gain,swish,t,j.phase==='sweep'?.012:.04);aim(teeth.pan.pan,joe.pan,t,.05);
  let waterTarget=0,waterPan=0,weight=0,warning=null;
  const outlets=[];
  for(const {outlet:w,voice:v} of water){
   const state=waterState(w,r.time,r.bypass,r.bypassAt),source=position(w,19,.8),gain=(state.danger?.28:state.phase==='warning'?.11:.025)*source.gain;
   waterTarget=Math.max(waterTarget,gain);waterPan+=source.pan*gain;weight+=gain;
   outlets.push({id:w.id,phase:state.phase,gain,pan:source.pan});
   aim(v.pan.pan,source.pan,t,.08);
   aim(v.filter.frequency,focus?650:1300,t,.1);
   if(state.phase==='warning'&&source.gain>.15&&(!warning||source.gain>warning.gain))warning={...source,id:w.id+':'+Math.floor(r.time*3)};
  }
  // Retain the previous aggregate gain budget, distributed between sources.
  // More audible outlets must not multiply the masking of Joe's warning cues.
  // During the final sluice cranking climax, duck ambient water so the gate
  // chain, footsteps and pounding heart own the gallery.
  const sluiceHush=r.closing&&!r.finished?.52:1;
  waterTarget*=focus?.32:1;waterTarget*=sluiceHush;waterTarget*=pref.ambienceVolume??.9;waterTarget*=r.finished?.25:1;
  if(!live)waterTarget=0;
  const waterScale=weight?waterTarget/weight:0;
  outlets.forEach((outlet,i)=>{
   outlet.gain*=waterScale;
   aim(water[i].voice.level.gain,outlet.gain,t,.08);
  });
  const effects=pref.effectsVolume??1;
  if(live&&warning&&warning.id!==lastKnock){lastKnock=warning.id;pulse(knock,.12*warning.gain*(pref.dangerVolume??.9),.12,warning.pan);}
  const foot=Math.floor(p.walk/.72);
  if(live&&foot!==lastPlayer&&p.speed>.2){counts.playerSteps++;const metal=footSurface(p)==='metal',wet=!metal&&((p.floodDepth||0)>.03||WATERS.some(w=>inWater(p,w,0)));if(wet)counts.wetSteps++;playerStep.filter.type=metal||wet?'bandpass':'lowpass';playerStep.filter.Q.value=metal?6:wet?.8:1;pulse(playerStep,(wet?.13:.1)*(focus?.35:1)*effects,metal?.25:wet?.2:.095,0,metal?680:wet?1500:290);}
  lastPlayer=foot;
  for(const event of r.events){
   if(seen.has(event))continue;seen.add(event);
   // The scythe connects: blade, body, the steel still ringing, then the drop.
   // Every other voice is fading to nothing at this moment, so it has its own output.
   if(event.type==='caught'&&r.mode==='caught'&&!muted&&!globalThis.document?.hidden){
    impactCounts.caught++;const at=stings.now(),g=effects,side=joe.pan*.6;sting.gain.setValueAtTime(.5*(pref.volume??.72),t);
    stings.rush({at,type:'highpass',from:5200,to:1800,dur:.11,level:.26*g,pan:side,attack:.002});
    stings.thud(at+.03,160,44,.3,.42*g,side);stings.rush({at:at+.03,from:1400,to:260,dur:.18,level:.2*g,pan:side});
    stings.clang({at:at+.02,base:940,dur:.7,level:.035*g,pan:side});
    stings.tone({at:at+.12,from:74,to:31,dur:1,level:.22*g,attack:.03});
   }
   if(!live)continue;
   // A surge takes the player off their feet: the slap of water, then spray.
   if(event.type==='water-hit'){
    impactCounts.waterHit++;const at=hits.now(),g=effects;
    hits.thud(at,84,40,.3,.3*g,0);hits.rush({at,from:2600,to:320,dur:.7,level:.3*g,attack:.008});
    hits.rush({at:at+.08,type:'highpass',from:2800,to:1700,dur:.5,level:.07*g,attack:.05});
   }
   // The groundskeeper's record lifted off the shelf: two turns of paper.
   if(event.type==='evidence'){
    impactCounts.evidence++;const at=hits.now(),g=effects;
    hits.rush({at,type:'bandpass',q:1.4,from:2100,to:3300,dur:.09,level:.09*g,attack:.015});
    hits.rush({at:at+.13,type:'bandpass',q:1.4,from:2600,to:1900,dur:.07,level:.07*g,attack:.01});
   }
   // The sluice stops partway: the gear seizes and the chain goes slack.
   if(event.type==='closure-cancelled'){
    impactCounts.closureCancelled++;const at=hits.now(),g=effects;
    hits.thud(at,124,54,.15,.3*g,0);hits.clang({at,base:236,dur:.4,level:.05*g,pan:0});
    for(let i=0;i<3;i++)hits.rush({at:at+.16+i*.07,type:'highpass',from:2400,to:2000,dur:.035,level:.06*g,attack:.002});
   }
   if(event.type==='joe-enter'){counts.door++;if(!feel.breachActive)pulse(mechanism,.25*joe.gain*effects,.4,joe.pan,520);}
   if(event.type==='station-beat'){counts.pump++;pulse(mechanism,.22*effects,.38,event.id==='bypass'?.15:0,470+(event.beat||1)*115);}
   if(event.type==='headgate'){counts.pump++;pulse(mechanism,.28*effects,1.05,0,660);}
   if(event.type==='bypass'){counts.pump++;pulse(mechanism,.26*effects,1.2,.2,450);}
   if(event.type==='pipe-knock'){const source=position(event,48,3.65);counts.pipeKnocks++;pulse(mechanism,.38*effects*source.gain,.55,source.pan,340);}
   if(event.type==='closing'){counts.gate++;pulse(mechanism,.18*effects,1.3,0,820);}
   if(event.type==='blade-blocked'){counts.bladeBlocked++;pulse(mechanism,.2*joe.gain*effects,.22,joe.pan,2600);}
   if(event.type==='secured'){pulse(mechanism,.35*effects,.55,0,180);}
  }
  const applause=live&&r.mode==='aftermath'&&r.aftermathAge>1.3;
  if(applause&&!counts.applause)counts.applause++;
  const applauseGain=applause?(.02+.02*Math.max(0,Math.sin(r.time*17))*Math.max(0,Math.sin(r.time*23)))*Math.min(1,(r.aftermathAge-1.3)/.8)*(pref.ambienceVolume??.9):0;
  const flood=floodFor(r),floodGain=live&&!r.finished?(.035*flood.warning+.065*flood.depth/.38)*(focus?.35:1)*sluiceHush*(pref.ambienceVolume??.9):0;
  aim(crowd.filter.frequency,applause?1600:flood.phase==='warning'||flood.stepWarning>.05?95:360,t,.2);aim(crowd.level.gain,applauseGain+floodGain,t,.15);aim(crowd.pan.pan,applause?Math.sin(r.time*.7)*.35:0,t,.2);
  // Presentation tension comes from the feel observer; none of it is simulated.
  const dread=feel.dread||null,squeezePitch=Math.pow(2,(dread?.squeezePitchSemis||0)/12),breathCatch=dread?.breathCatch||0,heartSurge=dread?.heartBoost||0;
  if(!dread?.squeezeActive)score._lastSqueezeBeat=0;
  else if(dread.squeezeBeat>(score._lastSqueezeBeat||0)){score._lastSqueezeBeat=dread.squeezeBeat;counts.gate++;pulse(mechanism,(.14+dread.squeezeBeat*.04)*effects,.28,0,920+dread.squeezeBeat*240);}
  const tension=live&&r.mode==='playing'?Math.max(feel.tension||0,dread?.effectiveDread||0):0,music=live?(pref.musicVolume??.7)*ending*(focus?.38:1):0,chase=Math.max(tension*(j.seen?1:.42),dread?.squeezeActive?.45+.4*dread.squeezeProgress:0);
  const inhale=.5+.5*Math.sin(r.time*(3.2+3.6*tension));
  aim(gasp.filter.frequency,620+420*inhale+breathCatch*680,t,.08);aim(gasp.level.gain,(tension>.25?.05*(tension-.25)*inhale:0)*effects*(focus?.5:1)+breathCatch*.13*effects,t,.06);
  // Heartbeat timpani rises as Joe closes through the tunnels or after a near-miss dodge.
  const effHeartTension=Math.min(1,tension+heartSurge*.45),heartBeatId=Math.floor(r.time*(.85+effHeartTension*1.15)*2);
  if(live&&r.mode==='playing'&&effHeartTension>.22&&heartBeatId!==score._lastHeart){
   score._lastHeart=heartBeatId;const second=heartBeatId%2===1;
   if(!second||(r.time*(.85+effHeartTension*1.15))%1<.38){counts.heartbeats++;held(heart.source.frequency).setValueAtTime(second?46:56,t);pulse(heart,(.045+.095*effHeartTension)*(second?.68:1)*(pref.dangerVolume??.9),second?.18:.24,0,150);}
  }
  // Haunted Phrygian-diminished tunnel motif (A minor-2nd & tritone intervals).
  const motifStep=Math.floor(r.time*(j.seen||dread?.squeezeActive?4.4:1.35+tension*1.6));
  if(live&&r.mode==='playing'&&!r.finished&&music>.01&&motifStep!==score._lastMotif){
   score._lastMotif=motifStep;
   const notes=j.seen||dread?.squeezeActive?[0,1,6,7,3,1,8,6]:[0,null,6,null,1,null,null,7,null,6,null,3,null,1,null,null];
   const semi=notes[motifStep%notes.length];
   if(semi!==null){const hz=(j.seen?110:220)*squeezePitch*Math.pow(2,semi/12);held(score.motif.source.frequency).setValueAtTime(hz,t);pulse(score.motif,music*(j.seen?.085:.048+.035*tension),j.seen?.24:.95,(motifStep%2?.22:-.22),j.seen?1900:1350);}
  }
  const swell=.7+.3*Math.sin(r.time*(j.seen?3.1:.52));
  aim(score.sub.source.frequency,27.5*squeezePitch,t,.3);
  aim(score.drone.source.frequency,55*squeezePitch,t,.3);
  aim(score.sub.level.gain,music*(r.finished?.02:.075+.065*tension),t,.45);
  aim(score.drone.level.gain,music*(r.finished?.015:(.052+.055*tension)*swell),t,.45);
  aim(score.drone.filter.frequency,180+460*tension*swell,t,.3);
  aim(score.beat.source.frequency,55*squeezePitch*Math.pow(2,(j.seen||dread?.squeezeActive||tension>.55?1:6)/12),t,.35);
  aim(score.beat.level.gain,music*(.028+.072*tension)*swell,t,.35);aim(score.beat.filter.frequency,190+540*tension,t,.28);
  aim(score.pulse.source.frequency,110*Math.pow(2,([0,1,6,3][Math.floor(r.time*6)%4])/12),t,.04);
  aim(score.pulse.level.gain,music*.085*chase*(.35+.65*Math.max(0,Math.sin(r.time*Math.PI*2*(1.8+tension*1.4)))**2),t,.03);
  aim(score.strain.source.frequency,880*Math.pow(2,(rev?6:1)/12)+Math.sin(r.time*13)*18,t,.08);
  aim(score.strain.level.gain,music*(rev&&joe.distance<11?.042:tension>.55?(tension-.55)*.048:0),t,rev?.14:.18);
  if(!live)for(const v of [playerStep,...joeStep,knock,mechanism,crowd,heart,gasp,score.drone,score.sub,score.beat,score.pulse,score.motif,score.strain]){held(v.level.gain).cancelScheduledValues(t);aim(v.level.gain,0,t,.02);}
  targets={weapon:'grass-scythe',focus,engine:engineTarget,breathing:engineTarget,bladeSwish:swish,water:waterTarget,outlets,joeDistance:joe.distance,joePan:joe.pan,waterPan:weight?waterPan/weight:0,applause:applauseGain,flood:floodGain,floodPhase:flood.phase,live,tension,score:music*(.03+.02*tension),joeOccluded:hidden};
 }
 function beginRun(r){
  if(lastRun===r)return;lastRun=r;lastPlayer=Math.floor(r.player.walk/.72);lastKnock='';seen=new WeakSet();heardContacts=new WeakSet();lastFootstep=null;
  for(const key in counts)counts[key]=0;
 }
 function footContacts(r,events){
  if(!ctx)return;beginRun(r);
  for(const event of events){
   if(heardContacts.has(event))continue;heardContacts.add(event);
   if(event.owner!==r||!['playing','aftermath'].includes(r.mode)||muted||event.time!==r.time)continue;
   const pref=preferences(),p=r.player;
   const source=audibleSource(r,event,{sourceHeight:.12,range:36});
   const gain=source.gain*.2*(p.focus?1.35:1)*(pref.effectsVolume??1);
   if(gain<=0)continue;
   const surface=footSurface(event),metal=surface==='metal',voice=joeStep[event.foot];
   voice.filter.type=metal?'bandpass':'lowpass';voice.filter.Q.value=metal?6:1;
   const muffled=!lineClear(p,event,0,gateBlocks(r.gate,1.65));
   pulse(voice,gain,metal?.28:.12,source.pan,(metal?680:180)*(muffled?.6:1));counts.joeSteps++;
   lastFootstep={serial:event.serial,time:event.time,foot:event.foot,phase:event.phase,pan:source.pan,gain,surface,muffled};
  }
 }
 // Two thumps of the player's pulse; strength 0..1 from the feel observer.
 function heartbeat(strength=1){
  if(!ctx||muted||!(strength>0))return;const t=ctx.currentTime,gain=.2*strength*(preferences().dangerVolume??.9),g=heart.level.gain;counts.heartbeats++;
  held(g).cancelScheduledValues(t);held(g).setValueAtTime(Math.max(.0001,gain),t);held(g).exponentialRampToValueAtTime(.0001,t+.11);
  held(g).setValueAtTime(Math.max(.0001,gain*.7),t+.17);held(g).exponentialRampToValueAtTime(.0001,t+.3);held(g).setValueAtTime(0,t+.31);
 }
 // Dramatic pre-breach door thumps and latch burst for Joe's arrival.
 function breachBeat(kind){
  if(!ctx||muted)return;const t=ctx.currentTime,pref=preferences(),fx=(pref.effectsVolume??1)*(pref.dangerVolume??.9),music=pref.musicVolume??.7;
  if(kind==='zoom'){
   pulse(gasp,.14*fx,.28,0,980);
   held(score.sub.source.frequency).setValueAtTime(27.5,t);
   aim(score.sub.level.gain,.14*music,t,.09);
   return;
  }
  if(kind==='thump-1'||kind==='thump-2'||kind==='thump-3'){
   const idx=kind==='thump-1'?0:kind==='thump-2'?1:2;
   const power=(.22+idx*.10)*fx,pan=-.16;
   held(heart.source.frequency).setValueAtTime(50-idx*5,t);
   pulse(heart,power*1.15,.22+idx*.05,pan*.4,135);
   pulse(mechanism,power,.24+idx*.08,pan,210+idx*115);
   held(knock.source.frequency).setValueAtTime(185+idx*52,t);
   pulse(knock,power*.55,.16+idx*.04,pan,920);
   if(idx>=1){
    teeth.filter.type='bandpass';teeth.filter.Q.value=3.2;
    pulse(teeth,power*.28,.22,pan,960+idx*340);
   }
   if(idx===2&&music>.01){
    held(score.strain.source.frequency).setValueAtTime(932.33,t);
    pulse(score.strain,.045*music,.52,-.2,2100);
   }
   return;
  }
  if(kind==='burst'){
   pulse(mechanism,.46*fx,.68,-.12,740);
   held(heart.source.frequency).setValueAtTime(36,t);
   pulse(heart,.34*fx,.42,0,120);
   teeth.filter.type='bandpass';teeth.filter.Q.value=2.4;
   pulse(teeth,.24*fx,.38,-.14,1880);
   held(knock.source.frequency).setValueAtTime(311.13,t);
   pulse(knock,.22*fx,.32,-.1,1400);
   if(music>.01){
    held(score.motif.source.frequency).setValueAtTime(155.56,t);
    pulse(score.motif,.12*music,.85,.18,2200);
    held(score.strain.source.frequency).setValueAtTime(1244.51,t);
    pulse(score.strain,.075*music,.62,-.22,2600);
   }
  }
 }
 return {start,update,footContacts,heartbeat,breachBeat,setFeel(value){feel=value||{tension:0};},setStory(index,r){storyIndex=index;update(r);},setMuted(v){muted=v;if(ctx&&v){aim(master.gain,0,ctx.currentTime,.03);sting.gain.setValueAtTime(0,ctx.currentTime);}},stats:()=>({impacts:{...impactCounts},started:!!ctx,muted,voices:voices.length,waterVoices:water?.length||0,voiceCapacity:14+WATERS.length,footGains:joeStep?.map(v=>v.level.gain.value)||[],pan:engine?.pan.pan.value||0,water:water?.reduce((sum,v)=>sum+v.voice.level.gain.value,0)||0,master:master?.gain.value||0,counts:{...counts},lastFootstep,targets:{...targets}}),dispose(){ctx?.close();}};
}
