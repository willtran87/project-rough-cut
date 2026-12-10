import {lineClear} from './final-cut-course.js';
import {scoreFrame,joeSpeaker} from './final-cut-drama.js';
import {uneaseFrame} from './final-cut-unease.js';
import {approachingCut} from './final-cut-messages.js';
import {createFinalCutVoice,loadJoeAssets} from './final-cut-voice.js?v=20261210-experience-gaps';
import {joeVoiceMix,joeMasterScale} from './joe-voice.js?v=20261210-experience-gaps';
import {announcementClip,PA_POSITION} from './final-cut-announcement.js';
import {createFinalCutFootsteps} from './final-cut-footsteps.js';
import {ambushTell,reedsOcclude} from './final-cut-ambush.js?v=20261210-experience-gaps';
import {lightsDown} from './final-cut-basins.js';
import {radioPosition} from './final-cut-ending.js';
// Nineteen continuous voices plus at most one decoded cab-speaker line.
export function createFinalCutAudio(preferences,initialRun){
 let ctx=null,master=null,running=false,lastRun=null,storyScene=null,heard=new Set(),voices={},buses={},speech=null,footsteps=null,dread=null;const speechAssets=loadJoeAssets(initialRun?[announcementClip(initialRun)]:[]);
 const stats={sources:0,events:0,muted:false};
 function start(){
  if(ctx){ctx.resume();return;}
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ctx=new Audio();master=ctx.createGain();master.connect(ctx.destination);
  for(const name of ['mower','effects','ambience','danger','music']){const gain=ctx.createGain();gain.connect(master);buses[name]=gain;}
  const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=noise.getChannelData(0);let seed=497;for(let i=0;i<data.length;i++){seed=(seed*1664525+1013904223)>>>0;data[i]=(seed/4294967296*2-1)*.45;}
  for(const [name,type,frequency,bus]of [['engine','sawtooth',43,'mower'],['reels','noise',800,'mower'],['wind','noise',350,'ambience'],['pump','noise',1500,'effects'],['bell','sine',890,'effects'],['step','noise',180,'effects'],['pulse','sine',49,'danger'],['music','sawtooth',82.41,'music'],['musicSub','sine',41.2,'music'],['musicTritone','sawtooth',116.54,'music'],['musicMotif','triangle',329.63,'music'],['musicShriek','sawtooth',987.77,'music'],['ceremony','noise',1700,'ambience'],['chime','triangle',660,'ambience'],['crack','noise',2100,'effects'],['scrape','noise',900,'effects'],['traffic','noise',450,'ambience'],['breath','noise',650,'effects'],['rustle','noise',2600,'effects']]){
   const source=type==='noise'?ctx.createBufferSource():ctx.createOscillator(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner();filter.type='lowpass';filter.frequency.value=frequency;
   if(type==='noise'){source.buffer=noise;source.loop=true;}else{source.type=type;source.frequency.value=frequency;}
   gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(pan);pan.connect(buses[bus]);source.start();voices[name]={source,filter,gain,pan,type};stats.sources++;
  }
  voices.music.pan.pan.value=-.34;voices.music.filter.Q.value=2.0;voices.music.source.detune.value=-7;
  voices.musicTritone.pan.pan.value=.34;voices.musicTritone.filter.Q.value=2.2;voices.musicTritone.source.detune.value=8;
  voices.musicMotif.pan.pan.value=.16;voices.musicMotif.filter.Q.value=1.5;
  voices.musicShriek.pan.pan.value=-.22;voices.musicShriek.filter.Q.value=3.6;
  // Subtle eerie stadium mist echo on the melodic motif voice.
  {const dly=ctx.createDelay(.8),fb=ctx.createGain(),ef=ctx.createBiquadFilter(),wet=ctx.createGain();
   dly.delayTime.value=.41;fb.gain.value=.32;ef.type='lowpass';ef.frequency.value=1400;wet.gain.value=.38;
   voices.musicMotif.pan.connect(ef);ef.connect(dly);dly.connect(fb);fb.connect(ef);dly.connect(wet);wet.connect(buses.music);}
  // Joe speaks straight to the output at the campaign's one voice level, as
  // in every other chapter, not under the effects bus; Master volume scales
  // him in update() through joeMasterScale.
  speech=createFinalCutVoice(ctx,ctx.destination,speechAssets);footsteps=createFinalCutFootsteps(ctx,voices.step);ctx.resume();
 }
 // A repeated target with the same time constant continues the same curve,
 // so only changed targets are scheduled (most stay constant frame to frame).
 const targets=new Map(),value=(param,v,t=.05)=>{const last=targets.get(param);if(last&&last.t===t&&Math.abs(last.v-v)<=1e-4)return;targets.set(param,{v,t});param.setTargetAtTime(v,ctx.currentTime,t);};
 const STORY_BEDS={
  'intro:0':{engine:0,hz:32,cut:120,reels:0,wind:.016,pump:0,traffic:0,pan:.14},
  'intro:1':{engine:.012,hz:36,cut:165,reels:0,wind:.012,pump:0,traffic:0,pan:.18},
  'intro:2':{engine:.008,hz:37,cut:130,reels:0,wind:.011,pump:.038,pumpCut:1350,traffic:0,pan:.42},
  'win:0':{engine:.022,hz:27,cut:125,reels:.006,wind:.013,pump:.055,pumpCut:1750,traffic:0,pan:.08},
  'win:1':{engine:0,hz:24,cut:90,reels:0,wind:.011,pump:.006,pumpCut:950,traffic:.014,pan:0},
 };
 function applyStory(){
  if(!ctx)return;const prefs=preferences(),bed=storyScene&&STORY_BEDS[`${storyScene.kind}:${storyScene.index}`];
  stats.story=bed?`${storyScene.kind}:${storyScene.index}`:null;
  for(const name in buses)value(buses[name].gain,prefs[name==='mower'?'mowerVolume':name+'Volume']??1);
  if(!bed||document.hidden||prefs.muted){
   value(master.gain,0,.04);
   for(const k of ['engine','reels','wind','pump','traffic','pulse','music','musicSub','musicTritone','musicMotif','musicShriek','ceremony','chime'])if(voices[k])value(voices[k].gain.gain,0,.04);
   return;
  }
  value(master.gain,prefs.volume,.05);
  value(voices.engine.pan.pan,bed.pan);value(voices.reels.pan.pan,bed.pan);
  value(voices.engine.source.frequency,bed.hz,.12);value(voices.engine.filter.frequency,bed.cut,.12);
  value(voices.engine.gain.gain,bed.engine,.08);value(voices.reels.filter.frequency,520,.1);value(voices.reels.gain.gain,bed.reels,.08);
  value(voices.wind.gain.gain,bed.wind,.1);
  value(voices.pump.pan.pan,-.18);value(voices.pump.filter.frequency,bed.pumpCut||1400,.1);value(voices.pump.gain.gain,bed.pump,.08);
  value(voices.traffic.pan.pan,-.12);value(voices.traffic.gain.gain,bed.traffic,.12);
  for(const k of ['pulse','music','musicSub','musicTritone','musicMotif','musicShriek','ceremony','chime','rustle','breath'])if(voices[k])value(voices[k].gain.gain,0,.05);
 }
 function setStory(kind,index=-1){storyScene=kind?{kind,index}:null;if(ctx)applyStory();}
 function update(r){
  if(!ctx)return;const prefs=preferences(),live=['playing','aftermath'].includes(r.mode);stats.muted=!!prefs.muted;
  if(storyScene&&!live&&r.mode!=='caught'){applyStory();running=false;return;}
  const score=scoreFrame(r);stats.score=score;
  const isRadio=!!r.drama.active?.radio;
  // Once Joe climbs out of the cab his voice comes from him, not the sunk tractor.
  const joe=joeSpeaker(r);
  const pa=r.announcement.active&&!r.drama.active,emitter=isRadio?radioPosition(r.ending):pa?PA_POSITION:joe;
  const vx=emitter.x-r.player.x,vy=emitter.y-r.player.y,vd=Math.hypot(vx,vy),view=r.player.yaw+r.player.rearAngle,voiceClear=isRadio||pa?true:lineClear(r.player,joe);
  // Shared campaign voice level: direction and the occlusion filter place
  // him; range and cover no longer bury the line. The PA sits a step under,
  // and Master volume quietens both (joeMasterScale).
  const voiceMix=joeVoiceMix({pan:(vx*Math.cos(view)-vy*Math.sin(view))/Math.max(1,vd),distance:vd});
  speech.update({owner:r,line:r.drama.active||r.announcement.active,time:r.time,active:live&&!document.hidden&&!prefs.muted,danger:approachingCut(r),pan:voiceMix.pan,level:voiceMix.gain*(pa?.76:1)*joeMasterScale(prefs.volume),clear:voiceClear,radio:isRadio});
  value(master.gain,(live||r.mode==='caught')&&!document.hidden&&!prefs.muted?prefs.volume:0,.035);
  for(const name in buses)value(buses[name].gain,prefs[name==='mower'?'mowerVolume':name+'Volume']??1);
  if(lastRun!==r){lastRun=r;heard.clear();for(const name of ['bell','crack','scrape']){voices[name].gain.gain.cancelScheduledValues(ctx.currentTime);voices[name].gain.gain.setValueAtTime(0,ctx.currentTime);}voices.crack.filter.frequency.setValueAtTime(2100,ctx.currentTime);voices.scrape.filter.frequency.setValueAtTime(900,ctx.currentTime);}
  footsteps.update(r,live&&!document.hidden&&!prefs.muted&&prefs.volume>0&&prefs.effectsVolume>0&&ctx.state==='running',prefs.footsteps??.8);
  if(r.mode==='caught'){
   const id='capture:'+r.captures;
   if(!heard.has(id)){
    heard.add(id);stats.events++;stats.captureKind=r.failure?.kind;stats.captureImpacts=(stats.captureImpacts||0)+1;
    targets.clear();for(const v of Object.values(voices)){v.gain.gain.cancelScheduledValues(ctx.currentTime);v.gain.gain.setValueAtTime(0,ctx.currentTime);}
    const cutting=r.failure?.kind==='cutting-bank';
    for(const [name,level,hz,duration]of [['crack',.12,cutting?1700:420,.14],['scrape',.09,cutting?850:180,cutting?.38:.26]]){
     const v=voices[name];v.filter.frequency.setValueAtTime(hz,ctx.currentTime);v.pan.pan.setValueAtTime((r.failure?.side||1)*.3,ctx.currentTime);
     v.gain.gain.setValueAtTime(level,ctx.currentTime);v.gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);v.gain.gain.setValueAtTime(0,ctx.currentTime+duration+.02);
    }
   }
   running=false;return;
  }
  const dx=r.rig.x-r.player.x,dy=r.rig.y-r.player.y,d=Math.hypot(dx,dy),yaw=r.player.yaw+r.player.rearAngle,pan=(dx*Math.cos(yaw)-dy*Math.sin(yaw))/Math.max(1,d);
  const clear=lineClear(r.player,r.rig,.9)&&!reedsOcclude(r.player,r.rig),occluded=(r.player.focus?1.1:1)*(clear?1:.45),attenuation=1/(1+d*.055),j=r.rig;
  const darkSilent=j.phase==='waiting'&&!r.arrival.requested&&!r.openingSeen;
  const cranking=j.phase==='reveal'&&j.age<2.65;
  const disabled=j.phase==='disabled'||!r.arrival.ready||darkSilent||cranking,bog=j.phase==='bogged';stats.machineryOccluded=!clear;
  const violentFirst=!j.attack&&j.passSerial<=1&&(j.phase==='announce'||j.phase==='pass');
  value(voices.engine.pan.pan,pan);value(voices.reels.pan.pan,pan);
  value(voices.engine.source.frequency,disabled?23:bog?Math.max(24,50-j.age*3):j.phase==='stalk'?31:j.phase==='pass'?(violentFirst?72:64+r.stage*4):j.phase==='announce'&&violentFirst?56:39+r.stage*2+Math.min(16,j.speed||0));
  value(voices.engine.filter.frequency,disabled?80:j.phase==='stalk'?115:clear?(violentFirst?390:280+r.stage*30):140);value(voices.engine.gain.gain,disabled?0:violentFirst?Math.max(.2,attenuation*.26):attenuation*(j.phase==='stalk'?.09*(r.player.focus?2.2:1):.18*occluded));
  value(voices.reels.gain.gain,(j.phase==='pass'?(violentFirst?Math.max(.22,attenuation*.34):attenuation*.24):j.phase==='announce'&&violentFirst?.11:j.phase==='reveal'&&j.age>6?.05:bog?Math.max(0,.2-j.age*.03):disabled?0:.008)*(clear?1:.65));value(voices.reels.filter.frequency,j.phase==='pass'?(clear?(violentFirst?2350:1800):650):violentFirst?1250:500);
  const tell=ambushTell(r),rx=(tell?.x??j.x)-r.player.x,ry=(tell?.y??j.y)-r.player.y,rd=Math.hypot(rx,ry),closeShelterPass=score.phase==='close-pass'&&d<18;
  value(voices.rustle.pan.pan,closeShelterPass?pan:(rx*Math.cos(yaw)-ry*Math.sin(yaw))/Math.max(1,rd));
  value(voices.rustle.filter.frequency,closeShelterPass?2450+450*Math.sin(r.time*29):1800+600*Math.sin(r.time*15));
  value(voices.rustle.gain.gain,tell?(.13+.08*Math.pow(Math.sin(r.time*18),2))/(1+rd*.035)*(r.player.focus?1.35:1):closeShelterPass?attenuation*.26*(.7+.3*Math.sin(r.time*37)**2):0,.015);
  stats.rustle=tell?{entry:tell.entry,pan:(rx*Math.cos(yaw)-ry*Math.sin(yaw))/Math.max(1,rd),distance:rd}:closeShelterPass?{entry:'close-pass',pan,distance:d}:null;
  const sluice=r.route==='drain'&&r.player.y<-10,drip=Math.pow(Math.max(0,Math.sin(r.time*5.3)),16),blackoutHush=1-.55*lightsDown(r);
  value(voices.wind.gain.gain,(r.player.focus?.008:(uneaseFrame(r,prefs.reducedMotion).wind??score.wind))*blackoutHush);value(voices.pump.filter.frequency,sluice?2300:1500);value(voices.pump.gain.gain,r.pump?(r.ending.secured?.012:r.player.focus?.025:.08):sluice?.06*drip:0,.015);
  value(voices.pulse.gain.gain,live?Math.min(.22,score.pulse+(dread?.heartBoost||0)*.055):0);
  const ceremonyLit=r.openingSeen||(j.phase==='reveal'&&j.age>=4.8)||j.phase==='announce'||j.phase==='pass';
  const ceremony=r.opening.ceremony&&!r.opening.firstCut&&!r.won&&ceremonyLit;
  // A deliberately mechanical PA applause/chime cycle, stopped by the first
  // completed cut. In Stage 2, reverse-warn/reverse drives an urgent 980 Hz backup alarm!
  const backing=!r.won&&(j.phase==='reverse-warn'||j.phase==='reverse'),beep=backing&&(Math.floor(r.time*7.5)%2===0);
  const finalApplause=r.won&&r.ending.age>=8&&r.ending.age<9.2,clap=finalApplause?Math.pow(Math.max(0,Math.sin((r.ending.age-8)*28)),10):(r.time%3.6)<2.4?Math.pow(Math.max(0,Math.sin(r.time*28)),10):0;
  const paX=32-r.player.x,paY=49-r.player.y,paDistance=Math.hypot(paX,paY),paPan=(paX*Math.cos(yaw)-paY*Math.sin(yaw))/Math.max(1,paDistance);
  value(voices.ceremony.gain.gain,(ceremony||finalApplause)&&!r.player.focus?clap*.07*(pa?.15:1):0,.006);
  value(voices.chime.source.frequency,backing?980:[660,825,990,825][Math.floor(r.time*2)%4]);value(voices.chime.filter.frequency,backing?2400:1400);
  value(voices.chime.pan.pan,backing?Math.max(-1,Math.min(1,pan)):paPan);
  value(voices.chime.gain.gain,backing?(beep?.14*attenuation:0):ceremony&&!r.player.focus&&r.time%3.6>2.7?.018*(pa?.15:1):0,.01);
  value(voices.ceremony.pan.pan,paPan);
  // Full Gothic-industrial horror score honoring complete silence in refuges & safe road.
  const mLevel=live?score.music:0,mRoot=score.frequency,urgent=score.phase==='committed'||score.phase==='approach',collapsing=score.phase==='collapse';
  const stageBoost=1+r.stage*.14,swell=.72+.28*Math.sin(r.time*(urgent?3.8:.55));
  const bend=collapsing?Math.max(.58,1-r.ending.age*.055):1;
  value(voices.musicSub.source.frequency,mRoot*.5*bend,.22);
  value(voices.musicSub.filter.frequency,135,.2);
  value(voices.musicSub.gain.gain,mLevel*1.15*stageBoost,mLevel>0?.18:.08);
  value(voices.music.source.frequency,mRoot*bend,.25);
  value(voices.music.filter.frequency,mLevel>0?(220+(urgent?740:310)*swell):180,.2);
  value(voices.music.gain.gain,mLevel*.78*swell*stageBoost,mLevel>0?.16:.08);
  // Phrygian minor-2nd (+1) on committed charges; diminished tritone (+6) while stalking.
  const dissonance=urgent?Math.pow(2,1/12):Math.pow(2,6/12);
  value(voices.musicTritone.source.frequency,mRoot*dissonance*bend,.25);
  value(voices.musicTritone.filter.frequency,mLevel>0?(250+(urgent?880:360)*swell):180,.2);
  value(voices.musicTritone.gain.gain,mLevel*(urgent?.82:.58)*swell*stageBoost,mLevel>0?.16:.08);
  // High bowed metallic shriek on committed passes and swale bogging.
  value(voices.musicShriek.source.frequency,mRoot*8*(urgent?Math.pow(2,1/12):Math.pow(2,6/12))*bend+Math.sin(r.time*12)*14,.1);
  value(voices.musicShriek.filter.frequency,urgent?2400:1500,.15);
  value(voices.musicShriek.gain.gain,mLevel>0&&(urgent||collapsing)?mLevel*.28:0,.12);
  // Sequenced Phrygian-diminished bell/string horror motif.
  if(mLevel>0){
   const stepRate=urgent?5.2:1.5+r.stage*.35,mStep=Math.floor(r.time*stepRate);
   if(mStep!==stats._lastMusicStep){
    stats._lastMusicStep=mStep;
    const notes=urgent?[0,1,6,7,3,1,8,6]:[0,null,7,null,6,null,3,null,1,null,6,null];
    const semi=notes[mStep%notes.length];
    if(semi!==null){
     const hz=mRoot*(urgent?2:4)*Math.pow(2,semi/12)*bend,now=ctx.currentTime,dur=urgent?.24:1.15;
     targets.delete(voices.musicMotif.gain.gain);targets.delete(voices.musicMotif.source.frequency);
     voices.musicMotif.source.frequency.setTargetAtTime(hz,now,.008);
     voices.musicMotif.filter.frequency.setValueAtTime(urgent?2200:1550,now);
     voices.musicMotif.gain.gain.cancelScheduledValues(now);
     voices.musicMotif.gain.gain.setValueAtTime(Math.max(.0001,mLevel*(urgent?.95:.72)),now);
     voices.musicMotif.gain.gain.exponentialRampToValueAtTime(.0001,now+dur);
     voices.musicMotif.gain.gain.setValueAtTime(0,now+dur+.02);
    }
   }
  }else{
   value(voices.musicMotif.gain.gain,0,.05);
  }
  stats.ceremony=ceremony;stats.ceremonyStopped=r.opening.firstCut;stats.protectedPass=r.opening.closePass;
  const road=r.won&&r.player.y>98,passing=.5+.5*Math.sin(r.time*.22);
  value(voices.traffic.gain.gain,road?.012+.025*passing:0);value(voices.traffic.pan.pan,Math.sin(r.time*.11));
  value(voices.breath.gain.gain,road?.012*Math.pow(Math.max(0,Math.sin(r.time*2)),2):0);
  stats.roadMix=road;stats.arrivalSound=sluice?'sluice drips':r.route==='garage'&&r.player.y<-10?'garage service walk':null;stats.engineStarted=r.arrival.ready;stats.finalApplause=r.won&&r.ending.age>=8&&r.ending.age<9.2;
  for(const e of r.events){const id=e.time+':'+e.type+':'+(e.id||'')+':'+(e.notch||'')+':'+(e.bank??'');if(e.time<r.time-.12||heard.has(id))continue;if(['break-prop','protected-pass','manifold-rupture','rig-shutdown','gate-released','gate-latched','garage-latch','ball-ricochet','cab-rattled','turf-slide','dispatch-file','dispatch-keep','valve-crank-start','hydrant-burst','bunker-overpass','rig-ignition','rig-headlamps','floodlight-bank','course-access-open','course-access-request'].includes(e.type)){
   heard.add(id);if(heard.size>128)heard.delete(heard.values().next().value);stats.events++;const v=voices[['break-prop','ball-ricochet','cab-rattled','hydrant-burst','rig-headlamps','floodlight-bank','course-access-request'].includes(e.type)?'crack':'scrape'],ex=(e.x??j.x)-r.player.x,ey=(e.y??j.y)-r.player.y,dist=Math.hypot(ex,ey);
   const cinBoost=['rig-ignition','rig-headlamps','floodlight-bank','course-access-open'].includes(e.type);
   v.pan.pan.setValueAtTime(e.type==='floodlight-bank'?((e.bank%2?1:-1)*.45):Math.max(-1,Math.min(1,(ex*Math.cos(yaw)-ey*Math.sin(yaw))/Math.max(1,dist))),ctx.currentTime);v.gain.gain.cancelScheduledValues(ctx.currentTime);v.gain.gain.setValueAtTime(cinBoost?(e.type==='floodlight-bank'?.24:.26):(e.type==='hydrant-burst'?.32:.22)/(1+dist*.06),ctx.currentTime);v.gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+(e.type==='hydrant-burst'?1.45:e.type==='rig-ignition'?.95:e.type==='course-access-open'?.65:e.type==='floodlight-bank'?.48:e.type==='bunker-overpass'?.75:['break-prop','gate-latched','ball-ricochet','cab-rattled','turf-slide','dispatch-file','dispatch-keep','rig-headlamps','course-access-request'].includes(e.type)?.35:1.3));
  }else if(['bell','ball-land','pump','victory','telemetry-ping','scoreboard-override','hydrant-clang','reverse-alarm'].includes(e.type)){
   heard.add(id);if(heard.size>128)heard.delete(heard.values().next().value);stats.events++;const v=voices.bell,ex=(e.x??r.player.x)-r.player.x,ey=(e.y??r.player.y)-r.player.y,dist=Math.hypot(ex,ey);v.pan.pan.setValueAtTime((ex*Math.cos(yaw)-ey*Math.sin(yaw))/Math.max(1,dist),ctx.currentTime);v.source.frequency.setValueAtTime(e.type==='bell'?890:e.type==='hydrant-clang'?720:e.type==='reverse-alarm'?980:e.type==='scoreboard-override'?740:e.type==='ball-land'?1250:e.type==='pump'?280:105,ctx.currentTime);v.gain.gain.cancelScheduledValues(ctx.currentTime);v.gain.gain.setValueAtTime((e.type==='ball-land'?.09:e.type==='hydrant-clang'?.20:.16)/(1+dist*.06),ctx.currentTime);v.gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+(e.type==='bell'?2.4:e.type==='hydrant-clang'?1.6:e.type==='scoreboard-override'?1.4:.5));
  }}running=live;
 }
 // The live context and category buses, for the chapter's extra sound layers.
 return {start,update,setStory,setDread(v){dread=v;},graph:()=>ctx?{ctx,buses}:null,stats:()=>({...stats,footsteps:footsteps?.stats(),voice:speech?.stats()||{ready:false,playing:false},context:ctx?.state||'unstarted',running}),dispose(){footsteps?.silence();speech?.dispose();ctx?.close();}};
}
