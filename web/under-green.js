import {createDefeatPicker,UNDER_GREEN_TAUNTS} from './defeat-dialogue.js?v=20261210-experience-gaps';
const defeatQuote=createDefeatPicker({chapter:'under-green'});
import {createJoeVoice,joeMasterScale} from './joe-voice.js?v=20261210-experience-gaps';
import {UNDER_GREEN_JOE_LINES,createUnderGreenJoeChatter,lineSeconds} from './under-green-joe-lines.js?v=20261210-experience-gaps';
import {createTouchJoystick} from './touch-joystick.js?v=20261210-experience-gaps';
let voicedRun=null;
import {floodPace,floodCrossingScaleFor} from './under-green-flood.js';
import {drainTransitions} from './under-green-transitions.js';
import {createArrivalBreach} from './under-green-breach.js';
const arrivalBreach=createArrivalBreach();
import {createOpeningStory} from './opening-story.js?v=20261210-experience-gaps';
import {UNDER_GREEN_SLIDES} from './under-green-opening.js';
import {observeJoe} from './under-green-senses.js';
import {mountFinalCutLink} from './final-cut-campaign.js';
import {bindCampaignSettings} from './campaign-settings-ui.js?v=20261210-experience-gaps';
import {bindKeyboardSettings} from './keyboard-binding-settings.js';
import {soundDescription,urgentThreatCaption} from './under-green-observation.js';
import {hudObjective,hudObjectiveProgress,pauseObjectiveTelemetry} from './under-green-hud.js';
import {createDOMGamepadMenu} from './dom-gamepad-menu.js';
import {createGamepadSession} from './gamepad-session.js';
import {createTouchRunControl} from './touch-run-control.js';
import {createLocalTelemetry} from './local-telemetry.js';
import {campaignPreferences,readRecord,writeRecord,patchRecord,CAMPAIGN_KEY} from './preference-store.js';
import {actionBindings,keyLabel,movementKeyLabel,onFootActionVerb} from './control-profiles.js';
import {crossingAdvice,runningCrossingOption,walkingCrossingOption} from './under-green-guidance.js';
import {SAVE_KEY,WATERS,waterState,inWater,distance,clamp,district,lineClear,solid} from './under-green-course.js';
import {formatControlPrompt,STATION_WORK,STATION_WORK_BEATS} from './under-green-interactions.js';
import {createRun,readSave,snapshot,step,nearbyAction,objective,diagnostics,MOVEMENT,movementPace,CHECKPOINTS} from './under-green-sim.js';
import {createUnderGreenScene} from './under-green-scene.js';
import {createUnderGreenAudio} from './under-green-audio.js';
import {createGratingCue} from './under-green-grating.js';
import {createMouseLook} from './mouse-look.js';
import {createFrameWake} from './frame-wake.js';
import {retryProgress} from './under-green-outcome.js';
import {mountUnderGreenPlaytest} from './under-green-playtest.js';
import {createGraphicsQuality} from './graphics-quality.js?v=20261210-experience-gaps';
import {createRumble,firstPad} from './pad-rumble.js?v=20261210-experience-gaps';
import {recordRun,summaryRows,renderSummary,markFound,foundIn,chapterRecord,formatSeconds} from './run-records.js?v=20261210-experience-gaps';
import {createPhotoMode} from './photo-mode.js?v=20261210-experience-gaps';
import {createDrainFeel,PRESSURE_FOR,DIFFICULTY_FOR,DISCOVERIES} from './under-green-feel.js?v=20261210-experience-gaps';
import {createCampaignDread} from './campaign-dread.js';
const campaignDread=createCampaignDread({chapter:'under-green'});
// Elements are looked up once per frame by paint(); keep each connected one.
const elementCache=new Map(),$=id=>{let e=elementCache.get(id);if(!e?.isConnected){e=document.getElementById(id);if(e)elementCache.set(id,e);}return e;},canvas=$('game'),keys=new Set(),touch=new Set(),audio=createUnderGreenAudio(()=>shared),test=new URLSearchParams(location.search).has('test');
const finalCutLink=mountFinalCutLink(document.querySelector('#panel .actions'),'drain');
const gratingCue=createGratingCue();
function stored(key){try{return localStorage.getItem(key);}catch{return null;}}
const settings=readRecord;
const shared=campaignPreferences(matchMedia('(prefers-reduced-motion:reduce)').matches),spatialStore=RCSpatialPreferences.create(),feel=RCFoundation.readComfort(),mouseLook=createMouseLook();
let spatial=spatialStore.get();
const bindings=actionBindings('onFoot',shared.keyboardBindings,shared.keyboardBindingsVersion||0),label=id=>keyLabel(bindings[id]);
// actionBindings retires a saved Enter binding in every chapter, so interact is never Enter here.
const down=id=>keys.has(bindings[id]),deviceGain=device=>clamp(Number(spatial[device])||1,.25,2),deadzone=clamp(Number(shared.stickDeadzone)||.22,.1,.3),horizontalSign=shared.invertLook?-1:1;
const legacyComfort=settings('rough-cut.under-green-comfort.v1');
// A prior chapter-only mute stays local until the player chooses campaign mute.
// An explicit campaign choice (including unmute in another chapter) takes precedence.
let legacyMuted=typeof settings(CAMPAIGN_KEY).muted!=='boolean'&&legacyComfort.muted===true;
let legacyReduced=typeof settings(CAMPAIGN_KEY).reducedMotion!=='boolean'&&legacyComfort.reduced===true;
let prefs={...legacyComfort,reduced:shared.reducedMotion||legacyReduced,muted:shared.muted||legacyMuted};
const joeVoice=createJoeVoice({muted:()=>prefs.muted||document.hidden,level:()=>joeMasterScale(shared.volume),preloadLines:[UNDER_GREEN_TAUNTS.map(t=>t.lines),Object.values(UNDER_GREEN_JOE_LINES)]});
// Joe's remarks while he hunts. `joeLine` is the one being spoken now.
const joeChatter=createUnderGreenJoeChatter();let joeLine=null;
/** Where his voice comes from: his side of the listener, his range, and whether a wall is between. */
function joeVoicePlace(r){const jx=r.joe.x-r.player.x,jy=r.joe.y-r.player.y,jd=Math.hypot(jx,jy),yaw=r.player.yaw+(r.player.rearAngle||0);return {pan:jd>.05?clamp((jx*Math.cos(yaw)-jy*Math.sin(yaw))/jd,-1,1):0,distance:jd,occluded:!lineClear(r.player,r.joe,.12),cavern:true};}
// Physical signals, pipe sounds and the bank markings carry normal play.
// Numerical timing/coaching is available only when explicitly requested.
prefs.crossingAssist=legacyComfort.crossingAssist===true;
// Use Level 1's mouse response and device preference; vertical look stays normal.
prefs.sensitivity=.0025*deviceGain('mouse')**2;prefs.fov=clamp(Number(spatial.fov)||58,45,85);
// Movement bob is one setting shared by every on-foot chapter. A value that
// was deliberately changed here before it was shared carries over once.
{const own=legacyComfort.panicBobVersion===1&&Number.isFinite(legacyComfort.cameraBob)?clamp(legacyComfort.cameraBob,0,.6):null;
 if(own!==null&&own!==.25&&legacyComfort.bobShared!==true){feel.cameraBob=own;RCFoundation.saveComfort(feel);}
 if(legacyComfort.bobShared!==true)try{localStorage.setItem('rough-cut.under-green-comfort.v1',JSON.stringify({...legacyComfort,bobShared:true}));}catch{}}
prefs.cameraBob=feel.cameraBob;prefs.panicBobVersion=1;prefs.bobShared=true;
prefs.resolution=Number.isFinite(spatial.resolution)?clamp(spatial.resolution,.5,1):1;
let toggleCrouch=false,toggleSprint=false,useButtonHeld=false;
const touchRun=createTouchRunControl(),touchPointers=new Map();
const saved=readSave(stored(SAVE_KEY));let run=createRun(0,false,saved?.difficulty),world=null,ready=false,manual=false,last=performance.now(),accumulator=0,usePressed=false,lookX=0,lookY=0,uiMode='',lastSave=-1,dirty=true,padButtons=[],drag=null,inputMethod=matchMedia('(pointer:coarse)').matches?'touch':'keyboard';
// Repairs campaign progress for players who finished this chapter while its
// completion was saved to the chapter record but not to the campaign.
// The shared Difficulty setting, once chosen, selects this chapter's pressure.
// Until then the chapter's own saved pressure stands and the shared control shows it.
if(typeof settings(CAMPAIGN_KEY).difficulty==='string')run.difficulty=PRESSURE_FOR[shared.difficulty]||run.difficulty;else shared.difficulty=DIFFICULTY_FOR[run.difficulty]||'standard';
// Presentation-only observers: tension, heartbeat, near misses, rumble, quality.
const feelObserver=createDrainFeel(),rumble=createRumble({strength:()=>shared.rumble??.5,enabled:()=>!prefs.reduced});
const quality=createGraphicsQuality({onChange:preset=>{world?.setQuality(preset);dirty=true;}});
const RUMBLES={'near-miss':{duration:180,strong:.55,weak:.7},'water-hit':{duration:320,strong:.85,weak:.5},caught:{duration:520,strong:1,weak:1},'station-beat':{duration:150,strong:.36,weak:.45},headgate:{duration:280,strong:.48,weak:.32},bypass:{duration:300,strong:.5,weak:.3},evidence:{duration:90,strong:0,weak:.35},closing:{duration:700,strong:.3,weak:.45},secured:{duration:380,strong:.8,weak:.4},'blade-blocked':{duration:120,strong:.2,weak:.6},'joe-enter':{duration:260,strong:.6,weak:.2},'pipe-knock':{duration:90,strong:.3,weak:0}};
// Relaxed difficulty only: a caught attempt may restart at the last area
// reached in this session. Standard and Hard never award or restore one, and
// nothing about it is saved: a reload always starts at the drain entrance.
let reachedCheckpoint=0,carriedSeconds=0;
const checkpointPlace=index=>{const name=district(CHECKPOINTS[index]).toLowerCase();return name.startsWith('the ')?name:'the '+name;};
const retryCheckpoint=()=>run.difficulty==='steady'?reachedCheckpoint:0;
function observeCheckpoint(){
 if(run.difficulty!=='steady'||run.mode!=='playing')return;
 for(let index=reachedCheckpoint+1;index<CHECKPOINTS.length;index++)if(distance(run.player,CHECKPOINTS[index])<4.5&&(index<2||(run.headgate&&run.bypass))&&run.lessonCrossed)reachedCheckpoint=index;
}
function feelEvent(e){
 const pad=inputMethod==='gamepad'?firstPad():null;
 if(e.type==='heartbeat'){audio.heartbeat(e.strength);rumble.pulse(pad,{duration:70,strong:.14*e.strength,weak:0,kind:'heartbeat'});}
 else if(RUMBLES[e.type])rumble.pulse(pad,{...RUMBLES[e.type],kind:e.type});
}
if(saved?.completed===true&&!RCProgression.state().completed['under-green'])RCProgression.complete('under-green');
if(new URLSearchParams(location.search).has('telemetry'))run.telemetry=createLocalTelemetry();
const playtest=new URLSearchParams(location.search).has('playtest')?mountUnderGreenPlaytest(document.querySelector('#panel .rc-brief-scroll')||document.querySelector('#panel .panel-body'),()=>({viewport:{width:innerWidth,height:innerHeight},inputMethod,settings:{muted:prefs.muted,reducedMotion:prefs.reduced,fov:prefs.fov,resolution:prefs.resolution,threatCaptions:shared.threatCaptions,soundCaptions:shared.soundCaptions},bindings:{...bindings}})):null;
function persist(){
 if(run.mode==='complete')RCProgression.complete('under-green');
 const record=snapshot(run),previous=readSave(stored(SAVE_KEY));
 // Completed chapter credit survives replay, but never restores live progress.
 record.completed=record.completed||previous?.completed===true;
 record.evidence=record.evidence||previous?.evidence===true;
 const storedSuccessfully=writeRecord(SAVE_KEY,record);
 $('save-note').textContent=(run.difficulty==='steady'?'Relaxed difficulty: if Joe catches you, the attempt restarts at the last area you reached. Nothing is saved between visits.':'No checkpoints. Every new attempt starts at the drain entrance.')+(storedSuccessfully?'':' Browser storage is unavailable; completion and settings may not be kept.');
}
function savePrefs(){try{localStorage.setItem('rough-cut.under-green-comfort.v1',JSON.stringify({...prefs,muted:legacyMuted,reduced:legacyReduced}));}catch{}dirty=true;}
function clearInput(){keys.clear();touch.clear();touchPointers.clear();touchJoystick.reset();touchRun.reset();lookX=lookY=0;mouseLook.reset();toggleCrouch=toggleSprint=false;usePressed=false;useButtonHeld=false;drag=null;}
function release(){if(document.pointerLockElement===canvas)document.exitPointerLock();}
const live=()=>['playing','aftermath'].includes(run.mode);
const touchJoystick=createTouchJoystick({root:$('touch'),touch,isLive:live,onActivate:()=>{inputMethod='touch';audio.start();}});
const presentationWake=createFrameWake(()=>draw(),()=>ready&&!manual&&!document.hidden&&live());
function beginEscape(){if(run.mode==='complete'){RCProgression.complete('under-green');(window.RCTransitions?.leave||(u=>location.assign(u)))(finalCutLink.link.href);return;}audio.start();const telemetryEnabled=run.telemetry?.enabled;if(run.mode==='caught'){const from=retryCheckpoint();if(from){carriedSeconds+=run.elapsed;run=createRun(from,from>=2&&run.evidence===true,run.difficulty,{lessonCrossed:true,headgate:run.headgate,bypass:run.bypass,stationBeats:run.stationBeats});}else{reachedCheckpoint=0;carriedSeconds=0;run=createRun(0,false,run.difficulty);}}if(telemetryEnabled&&!run.telemetry)run.telemetry=createLocalTelemetry();run.mode=run.finished?'aftermath':'playing';clearInput();dirty=true;persist();paint();canvas.focus();last=performance.now();}
let storyReturnMode='briefing';
const opening=createOpeningStory({slides:UNDER_GREEN_SLIDES,mount:$('shell'),storageKey:'rough-cut.under-green-opening.v1',header:'UNDER THE GREEN',replayHint:`Replay from Controls & comfort. ${label('interact')} continues; Esc skips.`,advanceKeys:()=>[bindings.interact,'Enter','Space'],finalLabel:'Review chapter →',
 reducedMotion:()=>prefs.reduced,captions:()=>shared.soundCaptions,toggleFullscreen:()=>{if(document.fullscreenElement)document.exitFullscreen();else $('shell').requestFullscreen().catch(()=>{});},
 onGesture:()=>audio.start(),onSlide:(_,index)=>audio.setStory(index,run),
 finish:()=>{run.mode=storyReturnMode;audio.setStory(-1,run);clearInput();dirty=true;paint();(run.mode==='briefing'?$('primary'):$('replay-intro')).focus({preventScroll:true});}
});
const storyPadSession=createGamepadSession();let storyPadPrev=[],storyPadLeft=false,storyPadRight=false;
function updateStoryPad(pad,active){
 const f=storyPadSession.update(pad,active);
 if(!f.connected){storyPadPrev=[];storyPadLeft=storyPadRight=false;return false;}
 const b=f.buttons,ax=pad.axes?.[0]||0,left=!!b[14]||ax<-.55,right=!!b[15]||ax>.55;
 if(f.boundary||!f.ready){storyPadPrev=b;storyPadLeft=left;storyPadRight=right;return active;}
 if(active){
  if((b[0]&&!storyPadPrev[0])||(right&&!storyPadRight))opening.action('next');
  else if(left&&!storyPadLeft)opening.action('back');
  else if((b[1]&&!storyPadPrev[1])||(b[9]&&!storyPadPrev[9]))opening.action('skip');
 }
 storyPadPrev=b;storyPadLeft=left;storyPadRight=right;return active;
}
const caughtCutscene=()=>run.mode==='caught'&&drainTransitions.holding()&&drainTransitions.kind()==='caught';
function showIntro(){storyReturnMode=run.mode;run.mode='intro';clearInput();release();opening.open();dirty=true;}
// Screen changes go through the shared curtain; under automation (mode 'off') they stay immediate.
const screens=()=>window.RCTransitions&&RCTransitions.mode()!=='off'?RCTransitions:null;let screenBusy=false;
function primary(){if(!ready||opening.snapshot().active||caughtCutscene()||screenBusy)return;const T=screens();
 if(!T||run.mode==='complete'){beginEscape();return;}
 audio.start();screenBusy=true;
 // A retry dips to black and says where it resumes; the briefing or pause card simply fades away.
 if(run.mode==='caught'){T.dip(()=>{screenBusy=false;beginEscape();},{caption:retryCheckpoint()?'Back at the last checkpoint':'Back at the drain mouth'}).finally(()=>{screenBusy=false;});return;}
 T.conceal($('panel'),run.mode==='paused'?150:undefined).then(()=>{screenBusy=false;beginEscape();});}
$('replay-intro').onclick=()=>showIntro(false);
document.addEventListener('visibilitychange',()=>{if(opening.snapshot().active)audio.update(run);});
function pause(){if(caughtCutscene()||screenBusy)return;const T=screens();if(T&&run.mode==='paused'){screenBusy=true;T.conceal($('panel'),150).then(()=>{screenBusy=false;pauseNow();});return;}pauseNow();}
function pauseNow(){if(caughtCutscene())return;if(live()){run.resumeMode=run.mode;run.mode='paused';clearInput();release();}else if(run.mode==='paused'){run.mode=run.resumeMode||'playing';canvas.focus();}dirty=true;paint();audio.update(run);}
const gamepadMenu=createDOMGamepadMenu({root:$('panel'),onStart:pause,onBack:()=>{if(run.mode==='paused')pause();},onDisconnect:()=>{if(inputMethod==='gamepad'&&live())pause();}});
$('primary').onclick=primary;$('pause').onclick=pause;$('restart').onclick=()=>{if(screenBusy)return;const T=screens();if(T){screenBusy=true;T.dip(()=>{screenBusy=false;restartNow();},{caption:'Back at the drain mouth'}).finally(()=>{screenBusy=false;});}else restartNow();};
const restartNow=()=>{const telemetryEnabled=run.telemetry?.enabled;reachedCheckpoint=0;carriedSeconds=0;run=createRun(0,false,run.difficulty);if(telemetryEnabled)run.telemetry=createLocalTelemetry();run.mode='playing';clearInput();persist();dirty=true;canvas.focus();};
$('use').onpointerdown=e=>{e.preventDefault();usePressed=true;useButtonHeld=true;audio.start();try{$('use').setPointerCapture(e.pointerId);}catch{}};
for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('use').addEventListener(ev,()=>{useButtonHeld=false;});
$('use').onclick=()=>{usePressed=true;audio.start();};
function applyCampaignSettings(key){if(key==='graphicsQuality')quality.set(shared.graphicsQuality,{persist:false});if(key==='filmGrain')world?.setFilmGrain(shared.filmGrain!==false);if(key==='difficulty'){run.difficulty=PRESSURE_FOR[shared.difficulty]||'standard';$('pressure').value=run.difficulty;persist();}if(key==='muted')legacyMuted=false;if(key==='reducedMotion')legacyReduced=false;prefs.muted=shared.muted||legacyMuted;prefs.reduced=shared.reducedMotion||legacyReduced;audio.setMuted(prefs.muted);joeVoice.refresh();audio.update(run);$('legacy-comfort').hidden=!legacyMuted&&!legacyReduced;savePrefs();}
const campaignUI=bindCampaignSettings($('comfort'),shared,applyCampaignSettings);
bindKeyboardSettings($('keyboard'),{
 profile:'onFoot',stored:bindings,storageField:'keyboardBindings',
 labels:{move_up:'Forward',move_down:'Backward',move_left:'Left',move_right:'Right',sprint:'Run',crouch:'Crouch',focus:'Listen',look_back:'Rear glance',interact:'Use',controls:'Pause / controls'},
 onChange(value){Object.assign(bindings,value);clearInput();dirty=true;paint();}
});
$('legacy-comfort').hidden=!legacyMuted&&!legacyReduced;
$('use-campaign-settings').onclick=()=>{legacyMuted=legacyReduced=false;applyCampaignSettings();};
const preferenceSaveFailures=new Set();
function preferenceStatus(group,saved){
 if(saved)preferenceSaveFailures.delete(group);else preferenceSaveFailures.add(group);
 $('spatial-settings-status').textContent=preferenceSaveFailures.size?'Settings apply for this session. Browser storage is unavailable.':'';
}
function syncSpatialSettings(values){
 spatial=values;
 prefs.sensitivity=.0025*deviceGain('mouse')**2;
 prefs.fov=spatial.fov;prefs.resolution=spatial.resolution;
 for(const input of document.querySelectorAll('[data-spatial]')){
  const name=input.dataset.spatial;
  if(input.type==='checkbox')input.checked=spatial[name];else input.value=spatial[name];
 }
 for(const output of document.querySelectorAll('[data-spatial-output]')){
  const name=output.dataset.spatialOutput;output.textContent=RCSpatialPreferences.format(name,spatial[name]);
 }
 mouseLook.reset();lookX=lookY=0;dirty=true;
}
spatialStore.subscribe((values,name,saved)=>{syncSpatialSettings(values);preferenceStatus('spatial',saved);});
syncSpatialSettings(spatial);
for(const input of document.querySelectorAll('[data-spatial]'))input.addEventListener('input',()=>{
 spatialStore.set(input.dataset.spatial,input.type==='checkbox'?input.checked:Number(input.value));
});
function saveFeel(){clearInput();preferenceStatus('feel',RCFoundation.saveComfort(feel));dirty=true;}
for(const input of document.querySelectorAll('[data-feel]')){
 const name=input.dataset.feel;
 if(input.type==='checkbox')input.checked=feel[name];else input.value=feel[name];
 input.addEventListener(input.type==='checkbox'?'change':'input',()=>{
  feel[name]=input.type==='checkbox'?input.checked:clamp(Number(input.value),0,.6);
  saveFeel();
 });
}
$('camera-bob').value=prefs.cameraBob;
$('camera-bob-value').textContent=Math.round(prefs.cameraBob*100)+'%';
$('camera-bob').addEventListener('input',e=>{clearInput();prefs.cameraBob=feel.cameraBob=clamp(Number(e.target.value),0,.6);$('camera-bob-value').textContent=Math.round(prefs.cameraBob*100)+'%';savePrefs();saveFeel();});
$('touch-run-toggle').checked=feel.touchSprintToggle;$('touch-run-toggle').onchange=e=>{feel.touchSprintToggle=e.target.checked;saveFeel();};
$('crossing-assist').checked=prefs.crossingAssist;
$('crossing-assist').onchange=e=>{prefs.crossingAssist=e.target.checked;preferenceStatus('crossing',patchRecord('rough-cut.under-green-comfort.v1',{crossingAssist:prefs.crossingAssist}));dirty=true;paint();};
$('sound').onclick=()=>campaignUI.set('muted',!prefs.muted);$('sound').setAttribute('aria-label','Toggle sound for all chapters');audio.setMuted(prefs.muted);
$('pressure').value=run.difficulty;$('pressure').onchange=e=>{run.difficulty=e.target.value;persist();campaignUI.set('difficulty',DIFFICULTY_FOR[run.difficulty]||'standard');};
document.addEventListener('keydown',e=>{if(caughtCutscene()){if(e.code==='KeyF'&&!e.repeat){if(document.fullscreenElement)document.exitFullscreen();else $('shell').requestFullscreen().catch(()=>{});}e.preventDefault();return;}if(!live()&&e.code==='Tab'){const list=[...$('panel').querySelectorAll('button:not(:disabled),a,summary,input,select,textarea')].filter(el=>el.getClientRects().length&&!el.closest('[hidden]')),index=list.indexOf(document.activeElement);if((e.shiftKey&&index<=0)||(!e.shiftKey&&index===list.length-1)){e.preventDefault();list[e.shiftKey?list.length-1:0]?.focus();}return;}if(e.target.matches('input,select,textarea,summary')&&e.code!=='Escape')return;if(!live()&&e.target.matches('button,a')&&!['Escape','KeyF','KeyP',bindings.interact].includes(e.code))return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(inputMethod==='touch')clearInput();inputMethod='keyboard';if(e.code==='Escape'||!e.repeat&&e.code===bindings.controls&&(live()||run.mode==='paused')){e.preventDefault();pause();return;}if(!e.repeat&&e.code==='KeyP'&&run.mode==='paused'&&ready){e.preventDefault();photo.toggle();return;}if(e.code==='KeyF'){if(document.fullscreenElement)document.exitFullscreen();else $('shell').requestFullscreen().catch(()=>{});return;}if((e.code==='Enter'||e.code===bindings.interact)&&!live()){e.preventDefault();if(e.code==='Enter'||!e.repeat)primary();return;}if(!e.repeat&&e.code===bindings.interact)usePressed=true;if(!e.repeat&&e.code===bindings.crouch&&feel.crouchToggle)toggleCrouch=!toggleCrouch;if(!e.repeat&&e.code===bindings.sprint&&feel.sprintToggle)toggleSprint=!toggleSprint;keys.add(e.code);});
document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{if(live())pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&live())pause();});
canvas.addEventListener('click',()=>{if(live()&&inputMethod!=='touch'){audio.start();canvas.requestPointerLock?.()?.catch?.(()=>{});}});
canvas.addEventListener('pointerdown',e=>{if(!live()||drag)return;inputMethod=e.pointerType==='touch'?'touch':'keyboard';audio.start();drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId);}catch{}});
canvas.addEventListener('pointermove',e=>{if(!live())return;
 const locked=document.pointerLockElement===canvas;if(!locked&&drag?.id!==e.pointerId)return;
 const dx=locked?e.movementX:e.clientX-drag.x,dy=locked?e.movementY:e.clientY-drag.y;
 if(e.pointerType==='touch'){const gain=.004*deviceGain('touch')*1280/Math.max(1,canvas.clientWidth);lookX+=dx*gain*horizontalSign;lookY+=dy*gain;}
 else mouseLook.push(dx*prefs.sensitivity*horizontalSign,dy*prefs.sensitivity);
 if(drag){drag.x=e.clientX;drag.y=e.clientY;}
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(drag?.id!==e.pointerId)return;if(event==='pointerup')drag=null;else clearInput();});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&live()&&inputMethod!=='touch'&&!manual)pause();});
for(const b of document.querySelectorAll('[data-key]')){
 const action=b.dataset.key;
 b.onpointerdown=e=>{
  e.preventDefault();if(!live()||touchPointers.has(action))return;
  inputMethod='touch';audio.start();touchPointers.set(action,e.pointerId);touch.add(action);
  if(action==='sprint')touchRun.press(e.pointerId,feel.touchSprintToggle);
  try{b.setPointerCapture(e.pointerId);}catch{}if(action==='use')usePressed=true;
 };
 for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>{
  if(touchPointers.get(action)!==e.pointerId)return;
  if(event!=='pointerup'){clearInput();return;}
  touchPointers.delete(action);touch.delete(action);if(action==='sprint')touchRun.release(e.pointerId);
 });
}
function input(dt=1/60){
 const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected),pressed=pad?pad.buttons.map(b=>b.pressed):[];
 const storyActive=opening.snapshot().active;updateStoryPad(pad,storyActive);if(storyActive)return {};
 if(caughtCutscene()){gamepadMenu.update(pad,false,dt);padButtons=pressed;return {};}
 const stick=RCFoundation.stick(pad?.axes[0]||0,-(pad?.axes[1]||0),deadzone);
 const wasMenu=!live();
 if(pad){
  if(Math.hypot(stick.x,stick.y)>0||pad.axes.slice(2).some(n=>Math.abs(n)>deadzone)||pressed.some(Boolean)){if(inputMethod==='touch')clearInput();inputMethod='gamepad';}
 }
 const menuConsumed=gamepadMenu.update(pad,!live(),dt);
 if(arrivalBreach.isActive()){padButtons=pressed;lookX=lookY=0;usePressed=false;mouseLook.reset();return {};}
 if(pad&&!wasMenu&&!menuConsumed){
  if(pressed[0]&&!padButtons[0])usePressed=true;
  if(pressed[4]&&!padButtons[4]&&feel.crouchToggle)toggleCrouch=!toggleCrouch;
  if(pressed[7]&&!padButtons[7]&&feel.sprintToggle)toggleSprint=!toggleSprint;
 }
 padButtons=pressed;
 if(wasMenu||menuConsumed)return {};
 const axis=n=>Math.sign(n||0)*Math.pow(clamp((Math.abs(n||0)-deadzone)/(1-deadzone),0,1),1.35);
 const rear=down('look_back')||touch.has('rear')||pressed[11];
 if(rear||!live()||inputMethod!=='keyboard')mouseLook.reset();
 const mouse=mouseLook.sample(dt),joy=touchJoystick.vector(),i={
  forward:(down('move_up')||keys.has('ArrowUp')||(!joy.active&&touch.has('forward'))?1:0)-(down('move_down')||keys.has('ArrowDown')||(!joy.active&&touch.has('back'))?1:0)+(joy.active?joy.y:0)+(pressed[12]?1:pressed[13]?-1:stick.y),
  strafe:(down('move_right')||keys.has('ArrowRight')||(!joy.active&&touch.has('right'))?1:0)-(down('move_left')||keys.has('ArrowLeft')||(!joy.active&&touch.has('left'))?1:0)+(joy.active?joy.x:0)+(pressed[14]?-1:pressed[15]?1:stick.x),
  lookX:mouse.x+lookX+axis(pad?.axes[2])*2.2*dt*deviceGain('controller')*horizontalSign,
  lookY:mouse.y+lookY+axis(pad?.axes[3])*1.6*dt*deviceGain('controller'),rear,
  crouch:toggleCrouch||down('crouch')||touch.has('crouch')||pressed[4],
  sprint:toggleSprint||down('sprint')||(bindings.sprint==='ShiftLeft'&&keys.has('ShiftRight'))||touchRun.active||pressed[7]||pressed[5],
  focus:down('focus')||touch.has('focus')||pressed[6],use:usePressed,useHeld:down('interact')||touch.has('use')||useButtonHeld||Boolean(pressed[0]),acceleration:!!spatial.acceleration,reduced:prefs.reduced
 };
 lookX=lookY=0;usePressed=false;return i;
}
const keyCache=new Map(),$key=name=>{let e=keyCache.get(name);if(!e?.isConnected){e=document.querySelector('[data-key='+name+']');if(e)keyCache.set(name,e);}return e;};
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
let transitionMoving=false,canvasWidth=canvas.clientWidth||1280,canvasHeight=canvas.clientHeight||720,lastUseHold='',chaptersNav=null;
const syncCanvasMetrics=()=>{if(canvas.clientWidth>0&&canvas.clientHeight>0){canvasWidth=canvas.clientWidth;canvasHeight=canvas.clientHeight;}};
addEventListener('resize',()=>{syncCanvasMetrics();dirty=true;});
new ResizeObserver(entries=>{const {width,height}=entries[0].contentRect;if(width>0&&height>0){canvasWidth=width;canvasHeight=height;}dirty=true;}).observe(canvas);
function paint(){drainTransitions.observe(run,performance.now(),prefs.reduced);const breachActive=arrivalBreach.isActive();document.body.classList.toggle('transition-hold',drainTransitions.holding());document.body.classList.toggle('impact-flash',drainTransitions.flashing());document.body.classList.toggle('breach-cutscene',breachActive);
 const mode=run.mode,playing=live();
 $('paused-objective').hidden=mode!=='paused';if(mode==='paused')text('paused-objective',objective(run));
 window.RCChapterLaunch.update(mode,ready);playtest?.observe(run,inputMethod);playtest?.refresh();finalCutLink.update(mode==='complete');document.body.dataset.mode=mode;document.body.classList.toggle('touch',inputMethod==='touch');$('hud').hidden=!playing;$('touch').hidden=!playing||breachActive||inputMethod!=='touch';$('panel').hidden=playing;
 const runButton=$key('sprint'),runLabel=touchRun.active?'Run on':feel.touchSprintToggle?'Tap Run':'Run';if(runButton.textContent!==runLabel)runButton.textContent=runLabel;if(runButton.getAttribute('aria-pressed')!==String(touchRun.active))runButton.setAttribute('aria-pressed',String(touchRun.active));
 const listening=playing&&run.player.focus===true;$('focus-state').hidden=!listening;{const focusBtn=$key('focus'),focusStr=String(listening);if(focusBtn.getAttribute('aria-pressed')!==focusStr)focusBtn.setAttribute('aria-pressed',focusStr);}
 if(!playing||mode!==uiMode)text('control-guide',`${movementKeyLabel(bindings)} or arrows move relative to your view. Mouse or drag to look. ${onFootActionVerb('sprint','keyboard',feel)} ${label('sprint')} to run; ${onFootActionVerb('crouch','keyboard',feel)} ${label('crouch')} to crouch; ${label('focus')} listens; ${label('look_back')} glances behind; ${label('interact')} uses. F fullscreen. Controller: left stick move, right stick look, ${onFootActionVerb('sprint','gamepad',feel)} RT to run (RB also runs while held), ${onFootActionVerb('crouch','gamepad',feel)} LB to crouch, LT listen, A use, R3 rear, Start pause. Touch: movement pad and drag to look; ${onFootActionVerb('sprint','touch',feel)} Run to sprint, hold Crouch to crouch and Listen to focus. Listening Focus slows your movement, quiets water and brings Joe’s breathing and steps forward. It does not hide you from sight.`);
 text('sound',prefs.muted?'Sound off':'Sound on');text('district',district(run.player));text('objective',hudObjective(run));text('objective-progress',hudObjectiveProgress(run));text('record-status',run.evidence?'RECORD KEPT':'');$('record-status').hidden=!run.evidence;
 if(run.elapsed<=12||mode!==uiMode)text('hint',inputMethod==='gamepad'?'Left stick move · RT run · LB crouch · R3 rear · Hold A use':inputMethod==='touch'?'Pad move · Drag look · Rear glance · Hold Use':`${movementKeyLabel(bindings)} / arrows move · ${label('sprint')} run · ${label('crouch')} crouch · ${label('look_back')} rear · Hold ${label('interact')} use`);
 const action=breachActive?null:nearbyAction(run);document.body.classList.toggle('at-release',playing&&(action?.id==='gate'||run.closing));document.body.classList.toggle('closing',playing&&run.closing&&!run.finished);document.body.classList.toggle('working',playing&&Boolean(run.work));document.body.classList.toggle('can-use',playing&&!run.finished&&(!!action||run.closing||Boolean(run.work)));{
  const bankedBeats=action&&STATION_WORK[action.id]?(run.stationBeats?.[action.id]||0):0;
  const ringP=run.closing?run.gate:run.work&&run.work.duration>0?run.work.progress/run.work.duration:bankedBeats?bankedBeats/STATION_WORK_BEATS:0,holdVal=ringP.toFixed(3);
  if(holdVal!==lastUseHold){lastUseHold=holdVal;$('use-ring').style.setProperty('--hold',holdVal);}
  const showWorkBar=playing&&!breachActive&&!run.finished&&(Boolean(run.work)||run.closing||bankedBeats>0);
  $('work-meter').hidden=!showWorkBar;
  if(showWorkBar){
   if(run.closing){
    text('work-label',`SEALING KEEPER’S SLUICE · ${Math.round(run.gate*100)}%`);
    $('work-bar').value=run.gate;
   }else if(run.work){
    const spec=STATION_WORK[run.work.id];
    const nextBeat=Math.min(STATION_WORK_BEATS,run.work.beats+1);
    text('work-label',`${spec.short.toUpperCase()} · ${spec.beat} ${nextBeat} OF ${STATION_WORK_BEATS}${run.work.beats>0?` (${run.work.beats}/${STATION_WORK_BEATS} SAVED)`:''}`);
    $('work-bar').value=run.work.progress/run.work.duration;
   }else{
    const spec=STATION_WORK[action.id];
    text('work-label',`${spec.short.toUpperCase()} · ${bankedBeats}/${STATION_WORK_BEATS} BEATS SAVED`);
    $('work-bar').value=bankedBeats/STATION_WORK_BEATS;
   }
  }
 }$('use').hidden=!action;if(action)text('use',formatControlPrompt(run,action,inputMethod==='gamepad'?'A':inputMethod==='touch'?'USE':label('interact')));
 if(inputMethod==='touch')touchJoystick.syncActions({canUse:playing&&!run.finished&&(!!action||run.closing),crouching:!!run.player.crouched,running:!!touchRun.active,listening,canChip:true});
 const observedJoe=observeJoe(run,{fov:prefs.fov,aspect:canvasWidth/Math.max(1,canvasHeight)}),imminent=!breachActive&&observedJoe.imminent;
 // The world presents actions. This slot is only for explicitly enabled
 // accessibility sound descriptions, never action narration or coaching.
 // The one exception is essential danger: an imminent scythe windup or sweep
 // (urgentThreatCaption) is always shown, like the other chapters' urgent cues.
 const urgent=playing&&!breachActive?urgentThreatCaption(run,observedJoe):'';
 // Joe speaks from where he stands; the line is a subtitle when those are on.
 const remark=playing&&!breachActive?joeChatter.observe(run):null;
 if(remark){joeLine={text:remark.line,until:run.time+lineSeconds(remark.line),run};joeVoice.say(remark.line,joeVoicePlace(run));}
 else if(joeLine&&(joeLine.run!==run||!playing||run.time>=joeLine.until)){if(!playing&&run.mode!=='caught')joeVoice.stop();joeLine=null;}
 else if(joeLine)joeVoice.updateSpatial(joeVoicePlace(run));
 const spokenCaption=joeLine&&shared.subtitles!==false?'JOE: '+joeLine.text:'';
 const caption=urgent||spokenCaption||(shared.soundCaptions?((breachActive&&arrivalBreach.state.caption)||gratingCue.caption(run)||soundDescription(run,observedJoe)||campaignDread.state.cueText||(playing&&feelObserver.state.pulse>0&&feelObserver.state.tension>.5?'Your heartbeat pounds':'')):'');
 text('caption',caption);$('caption').dataset.kind=urgent?'danger':caption?'sound':'';text('pursuit','');
 $('hint').hidden=breachActive||run.elapsed>12||imminent;document.body.classList.toggle('imminent',imminent);
 const water=!prefs.crossingAssist||run.closing||breachActive?null:(()=>{const viewYaw=run.player.yaw+(run.player.rearAngle||0),viewCos=Math.cos(Math.atan(Math.tan(prefs.fov*Math.PI/360)*canvasWidth/Math.max(1,canvasHeight))+.04);return WATERS.filter(w=>{const dx=w.x-run.player.x,dy=w.y-run.player.y,forward=dx*Math.sin(viewYaw)+dy*Math.cos(viewYaw);return Math.hypot(dx,dy)<18&&lineClear(run.player,w,.02)&&(inWater(run.player,w,.5)||forward/Math.max(.01,Math.hypot(dx,dy))>viewCos);}).sort((a,b)=>distance(a,run.player)-distance(b,run.player))[0];})();$('water-read').hidden=!water||run.finished;
 if(water){const state=waterState(water,run.time,run.bypass,run.bypassAt),floodScale=floodCrossingScaleFor(run),speed=(run.player.crossingSpeed||movementPace(run.player))*floodScale/floodPace(run.player.floodDepth),advice=crossingAdvice(run.player,water,state,speed);
  const runOption=runningCrossingOption(run.player,water,state,speed,MOVEMENT.sprint*floodScale);
  const walkOption=walkingCrossingOption(run.player,water,state,speed,MOVEMENT.walk*floodScale);
  const stanceActions=[];
  if(run.player.crouched)stanceActions.push({verb:inputMethod!=='touch'&&feel.crouchToggle?'Tap':'Release',key:inputMethod==='gamepad'?'LB':inputMethod==='touch'?'Crouch':label('crouch')});
  if(run.player.focus)stanceActions.push({verb:'Release',key:inputMethod==='gamepad'?'LT':inputMethod==='touch'?'Listen':label('focus')});
  const walkControl=stanceActions.map((action,index)=>`${index&&action.verb===stanceActions[index-1].verb?'':action.verb+' '}${action.key}`).join(' + ');
  const runControl=inputMethod==='gamepad'?(feel.sprintToggle?'Tap RT':'Hold RT'):inputMethod==='touch'?(feel.touchSprintToggle?'Tap Run':'Hold Run'):`${feel.sprintToggle?'Tap':'Hold'} ${label('sprint')}`;
  $('water-read').dataset.lesson=water.lesson===true&&!run.lessonCrossed;
  $('water-read').dataset.danger=state.danger;$('water-read').dataset.action=advice.action;text('water-name',water.name);text('water-phase',walkOption?`WALK (${walkControl}) · ${state.safeFor.toFixed(1)}s TO SURGE`:runOption?`RUN (${runControl}) · ${state.safeFor.toFixed(1)}s TO SURGE`:advice.title);$('water-meter').value=state.level;
  $('water-read').dataset.runOption=String(!!runOption);
  $('water-read').dataset.walkOption=String(!!walkOption);
  document.body.classList.toggle('walking-option',!!walkOption);
  text('water-advice',walkOption?`This pace will not clear. ${walkControl}, then walk across now, or ${water.detour?'take the dry route.':'wait for the next opening.'}`:runOption?`Walking will not clear. ${runControl} to run across now, or ${water.detour?'take the dry route.':'wait for the next opening.'}`:advice.advice+(water.detour?' '+water.detour:''));
 }else document.body.classList.remove('walking-option');
 document.body.classList.toggle('crossing',!!water&&!run.finished);
 if(mode==='paused'){
  const beatBadge=id=>run.stationBeats?.[id]>0?`${run.stationBeats[id]}/${STATION_WORK_BEATS}`:'';
  const pauseInfo=pauseObjectiveTelemetry(run);
  const sluiceReady=Boolean(run.headgate&&run.bypass)&&!run.finished;
  window.RCGameTheme?.pauseDossier?.({
   checks:[
    {done:Boolean(run.headgate),active:pauseInfo.activeStep==='headgate'&&!run.headgate,stamp:'OPENED',badge:beatBadge('headgate')},
    {done:Boolean(run.bypass),active:pauseInfo.activeStep==='bypass'&&!run.bypass,stamp:'BYPASSED',badge:beatBadge('bypass')},
    {done:Boolean(run.finished),active:pauseInfo.activeStep==='gate'&&!run.finished,stamp:'SEALED',badge:run.closing?`${Math.round(run.gate*100)}%`:beatBadge('gate')}
   ],
   cardRight:{active:sluiceReady,stamp:run.closing?'SEALING…':sluiceReady?'UNLOCKED ✓':''},
   propTag:{text:`${pauseInfo.doneCount}/3 DONE${run.evidence?' · RECORD ✓':''}`,warn:false},
   objective:objective(run),
   status:pauseInfo.status,
   threat:pauseInfo.threat
  });
 }
 document.body.classList.toggle('water-hit',!prefs.reduced&&run.waterLock>1.3);
 let lossEl=$('joe-loss-quote');
 if(!lossEl&&$('result')){lossEl=document.createElement('p');lossEl.id='joe-loss-quote';lossEl.hidden=true;$('result').after(lossEl);}
 if(mode==='caught'){
  if(voicedRun!==run||lossEl?.hidden){
   const blockedDirs=[[-.85,0],[.85,0],[0,-.85],[0,.85]].filter(([dx,dy])=>solid({x:run.player.x+dx,y:run.player.y+dy},.26)).length;
   const reasonText=(run.reason||'')+' '+(run.failure?.advice||'');
   const defeatEvidence={
    waterHit:run.waterLock>0||WATERS.some(w=>inWater(run.player,w,.35))||/water|surge|current|flood|channel|swept/i.test(reasonText),
    nearSluice:!!run.closing||distance(run.player,CHECKPOINTS[CHECKPOINTS.length-1])<15||/sluice|gate|valve|release/i.test(reasonText),
    cornered:blockedDirs>=2||/corner|wall|cover|blocked|trapped/i.test(reasonText),
   };
   const picked=defeatQuote(run,defeatEvidence),quoteText='“'+picked.lines.join(' ')+'”';
   if(lossEl){lossEl.hidden=false;lossEl.dataset.context=picked.context;if(lossEl.textContent!==quoteText)lossEl.textContent=quoteText;}
   if(voicedRun!==run){
    voicedRun=run;
    const jx=(run.joe?.x??run.player.x)-run.player.x,jy=(run.joe?.y??run.player.y)-run.player.y,jd=Math.hypot(jx,jy),pYaw=run.player.yaw+(run.player.rearAngle||0);
    const pan=jd>.05?clamp((jx*Math.cos(pYaw)-jy*Math.sin(pYaw))/jd,-1,1):0;
    const occluded=run.joe?!lineClear(run.player,run.joe,.12):false;
    joeVoice.say(picked.lines,{pan,distance:jd,occluded,cavern:true});
   }
  }
 }else if(voicedRun!==null||(lossEl&&(!lossEl.hidden||lossEl.textContent!==''))){
  voicedRun=null;joeVoice.stop();if(lossEl){lossEl.textContent='';lossEl.hidden=true;delete lossEl.dataset.context;}
 }
 if(mode!==uiMode){uiMode=mode;if(!playing&&mode!=='intro'){release();clearInput();(mode==='complete'?finalCutLink.link:$('primary')).focus({preventScroll:true});}if(mode==='caught'){$('comfort').open=false;$('journal').open=false;}if(mode==='complete')showSummary();$('run-summary').hidden=mode!=='complete';showBest(mode);dirty=true;}
 $('journal').hidden=!run.evidence;$('restart').hidden=mode!=='paused';$('photo').hidden=mode!=='paused';$('loading-bar').hidden=ready;$('primary').hidden=mode==='complete';$('comfort').hidden=mode==='complete';(chaptersNav??=document.querySelector('.chapters')).hidden=true;$('guide').hidden=mode==='caught'||mode==='complete';$('result').hidden=mode!=='caught'&&mode!=='complete';
 $('defeat-art').hidden=mode!=='caught';if(mode==='caught')$('restart').hidden=true;
 text('title',mode==='caught'?'Caught below the green':mode==='complete'?'Beyond his reach':mode==='paused'?'Take a breath.':'Under the Green');
 text('tagline',mode==='caught'?(retryCheckpoint()?`The scythe found its mark. Relaxed difficulty: start again at ${checkpointPlace(retryCheckpoint())}.`:'The scythe found its mark. Start again at the drain entrance.'):mode==='complete'?'The sluice holds. The course continues above.':mode==='paused'?'Water, Joe and the clock are paused.':'You escaped the mower. He brought something smaller.');
 text('result',mode==='caught'?run.reason:'You sealed Joe out. Applause drifts down from the empty championship grounds.'+(run.evidence?' The groundskeeper’s record is with you: the 18th’s saturated turf cannot support heavy machinery.':' The maintenance record remains below. The way forward is above.'));
 $('retry-advice').hidden=mode!=='caught';$('retry-progress').hidden=mode!=='caught';
 text('retry-advice',run.failure?'Next try: '+run.failure.advice:'Next try: move sideways when Joe plants his feet, or get behind solid cover.');
 text('retry-progress',retryCheckpoint()?`This attempt restarts at ${checkpointPlace(retryCheckpoint())} with Joe close behind.${run.bypass?' The pump bypass stays open.':''} Standard and Hard always restart at the drain entrance.`:retryProgress(run));
 text('primary',!ready?'Preparing…':mode==='caught'?(retryCheckpoint()?`Retry from ${checkpointPlace(retryCheckpoint())}`:'Retry from the start'):mode==='complete'?'Continue to the Final Cut':mode==='paused'?'Resume escape':'Begin chapter');
 if(run.saveSerial!==lastSave&&ready){lastSave=run.saveSerial;persist();}
}
const BREACH_RUMBLES={'thump-1':{duration:140,strong:.45,weak:.25},'thump-2':{duration:185,strong:.72,weak:.45},'thump-3':{duration:230,strong:.92,weak:.65},burst:{duration:420,strong:1,weak:.85}};
function onBreachBeat(beat){
 audio.breachBeat?.(beat);
 if(inputMethod==='gamepad'&&BREACH_RUMBLES[beat])rumble.pulse(firstPad(),{...BREACH_RUMBLES[beat],kind:'breach-'+beat});
}
function update(dt){playtest?.observe(run,inputMethod);const i=input(dt);const viewSpec={fov:prefs.fov,aspect:canvasWidth/Math.max(1,canvasHeight)};i.view=viewSpec;
 if(arrivalBreach.holdingSimulation()){
  arrivalBreach.advance(run,dt,{manual,reduced:prefs.reduced,onBeat:onBreachBeat});
 }else{
  step(run,i,dt);
  if(arrivalBreach.beginIfTriggered(run,manual)){clearInput();}
  if(arrivalBreach.isActive())arrivalBreach.advance(run,dt,{manual,reduced:prefs.reduced,onBeat:onBreachBeat});
 }
 playtest?.observe(run,inputMethod);observeCheckpoint();
 const breachNow=arrivalBreach.isActive();
 for(const e of feelObserver.observe(run)){if(breachNow&&e.type==='joe-enter')continue;feelEvent(e);}
 const rearOn=Math.abs(run.player.rearAngle||0)>1.8,obs=run.mode==='playing'?observeJoe(run,viewSpec):{visible:false},gap=distance(run.player,run.joe);
 campaignDread.update({
  run,time:run.time,dt,live:run.mode==='playing',reducedMotion:!!prefs.reduced,
  objectiveRatio:(run.bypass?.5:0)+(run.closing||run.finished?.5:0),baseTension:feelObserver.state.tension,
  danger:['windup','sweep'].includes(run.joe.phase)||gap<5.5,
  rearActive:rearOn,joeVisibleRear:rearOn&&!!obs.visible&&!['absent','blocked'].includes(run.joe.phase),joeDistance:gap,
  joeCommitment:['windup','sweep'].includes(run.joe.phase)?'locked':(run.joe.closingRate>.22&&gap<16)?'closing':'stalking',
  holdActive:!!run.closing&&!run.finished,holdProgress:clamp(run.gate||0,0,1),holdId:'keeper-sluice',
  nearMissSerial:feelObserver.state.closeCalls+(audio.stats().counts?.bladeBlocked||0),
 });
 audio.setFeel({...feelObserver.state,dread:campaignDread.state,breachActive:breachNow});audio.update(run);if(run.events.length>50)run.events.splice(0,run.events.length-50);}
// End-of-chapter summary, best-run record and optional goals (stored once per finished run).
const summarised=new WeakSet();
function showSummary(){
 if(summarised.has(run))return;summarised.add(run);
 const closeCalls=feelObserver.state.closeCalls,difficulty=DIFFICULTY_FOR[run.difficulty]||'standard';
 if(run.evidence)markFound('under-green','record');if(run.waterHits===0)markFound('under-green','dry');if(closeCalls===0)markFound('under-green','clean');
 const found=foundIn('under-green'),stats={seconds:Math.max(0,carriedSeconds+run.elapsed-Math.min(4.5,run.aftermathAge||0)),closeCalls,difficulty,extras:{Soakings:run.waterHits,Record:run.evidence?'Recovered':'Left below'}};
 const rows=summaryRows(stats,recordRun('under-green',stats),{total:DISCOVERIES.length,found:found.length});
 const missing=DISCOVERIES.filter(([id])=>!found.includes(id));if(missing.length)rows.push(['Still to do',missing.map(([,name])=>name).join(' · ')]);
 renderSummary($('run-summary'),rows);
}
function showBest(mode){
 const record=mode==='briefing'||mode==='paused'||mode==='caught'?chapterRecord('under-green'):null,found=record?foundIn('under-green').length:0;
 $('best-run').hidden=!record?.best;if(record?.best)text('best-run',`Best escape ${formatSeconds(record.best.seconds)} · Optional goals ${found} of ${DISCOVERIES.length}`);
}
// Photo mode: a free camera near the player while paused. P or the pause-menu button.
let photoPose=null;
const photoView=()=>{world.setPhoto(photoPose);dirty=true;};
const photo=createPhotoMode({canvas,shell:$('shell'),name:'under-the-green',renderNow:()=>{world.draw(run,prefs,true);},
 onEnter(){photoPose={...world.cameraPose(),fov:prefs.fov};photoView();},
 onExit(){photoPose=null;photoView();$('photo').focus({preventScroll:true});},
 onLook(dx,dy){photoPose.yaw+=dx*.004;photoPose.pitch=clamp(photoPose.pitch-dy*.004,-1.3,1.3);photoView();},
 onZoom(direction){photoPose.fov=clamp(photoPose.fov+direction*4,24,85);photoView();},
 onMove(x,y,dt){const d=2.4*dt,next={x:photoPose.x+(Math.sin(photoPose.yaw)*y+Math.cos(photoPose.yaw)*x)*d,y:photoPose.y+(Math.cos(photoPose.yaw)*y-Math.sin(photoPose.yaw)*x)*d};if(solid(next,.25)||distance(next,run.player)>7)return;photoPose.x=next.x;photoPose.y=next.y;photoView();}});
$('photo').onclick=()=>{if(run.mode==='paused'&&ready)photo.enter();};
const feelPayload={tension:0,pulse:0,flash:0,missAt:-Infinity,useAt:-Infinity,closeCalls:0,breach:arrivalBreach.state};
function draw(){if($('shell').dataset.reduced!==String(!!prefs.reduced))$('shell').dataset.reduced=String(!!prefs.reduced);if(world){Object.assign(feelPayload,feelObserver.state);feelPayload.breach=arrivalBreach.state;world.setFeel(feelPayload);dirty=!world.draw(run,prefs,manual);if(!dirty){const contacts=world.drainJoeFootsteps();gratingCue.update(run,contacts);audio.footContacts(run,contacts);if(inputMethod==='gamepad'&&contacts.some(c=>distance(c,run.player)<5))rumble.pulse(firstPad(),{duration:60,strong:.22,weak:.08,kind:'joe-step'});}if(dirty&&!manual)presentationWake.request(Math.max(4,world.presentationDelay()));else presentationWake.cancel();}paint();}
window.render_game_to_text=()=>JSON.stringify({...diagnostics(run),ready,opening:opening.snapshot(),breach:arrivalBreach.stats(),inputMethod,touchRun:{toggle:feel.touchSprintToggle,active:touchRun.active},comfort:prefs,spatial:{...spatial,invertVertical:false},movementPreferences:{crouchToggle:feel.crouchToggle,sprintToggle:feel.sprintToggle},campaign:{...shared},graphics:world?.stats(),audio:audio.stats(),retryCheckpoint:retryCheckpoint(),dread:campaignDread.stats(),feel:{...feelObserver.state,quality:{choice:quality.choice,level:quality.level,autoSteps:quality.autoSteps},rumble:rumble.stats,photo:photo.active}});
window.advanceTime=ms=>{manual=true;presentationWake.cancel();const n=Math.max(0,Math.ceil(ms/(1000/60)));for(let i=0;i<n;i++)update(1/60);draw();};
if(test)window.__underGreen={get run(){return run;},set run(v){run=v;arrivalBreach.reset(v);uiMode='';dirty=true;},arrivalBreach,render:draw,async whenPresented(){await world.whenPresented();},setInput(v){for(const k of v)keys.add(k);},inspectClearance:points=>world.inspectClearance(points),inspectCameraClearance:poses=>world.inspectCameraClearance(poses),inspectGateTravel:()=>world.inspectGateTravel(),inspectJoeGeometry:()=>world.inspectJoeGeometry(),inspectCastShadow:()=>world.inspectCastShadow(),inspectJoeFooting:()=>world.inspectJoeFooting(),inspectView:points=>world.inspectView(points),inspectOverhead:points=>world.inspectOverhead(points),enableTelemetry(){run.telemetry=createLocalTelemetry();return run.telemetry;},clearInput};
import {createMenuFrameGate} from './menu-frame-gate.js';
const menuFrameDue=createMenuFrameGate();let wasLive=false;
function frame(t){const nowLive=ready&&live(),justEnteredLive=nowLive&&!wasLive;wasLive=nowLive;const rawDt=justEnteredLive?1/60:Math.min(.05,(t-last)/1000),dt=rawDt>.0152&&rawDt<.0182?1/60:rawDt;last=t;{const moving=drainTransitions.observe(run,performance.now(),prefs.reduced);if(transitionMoving&&!moving&&run.mode==='caught'&&!document.querySelector('dialog[open]'))$('primary').focus({preventScroll:true});if(moving||transitionMoving)dirty=true;transitionMoving=moving;}if(!manual&&(ready||opening.snapshot().active)&&menuFrameDue(t,nowLive)){if(ready)world.poll(live());if(nowLive){accumulator+=dt;while(accumulator>=1/60-1e-6){update(1/60);accumulator=Math.max(0,accumulator-1/60);}draw();if(!justEnteredLive)quality.frame(rawDt*1000);}else{accumulator=0;const previous=inputMethod;input(.05);if(inputMethod!==previous)dirty=true;if(ready&&dirty&&run.mode!=='intro')draw();}}requestAnimationFrame(frame);}
opening.preloadFirst();requestAnimationFrame(frame);if(!opening.shouldSkip())showIntro(false);// Real stage progress: each stage reports as it starts; the bar never runs on a timer.
const LOADING_STAGES=['Preparing wet stone','Preparing Joe','Preparing the underground pursuit','Warming the underground course'],LOADING_AT=[.12,.58,.7,.78];
const captureBuffer=test&&!new URLSearchParams(location.search).has('live');
world=await createUnderGreenScene(canvas,(m,frac)=>{text('loading',m);const stage=LOADING_STAGES.findIndex(name=>m.startsWith(name)),val=Number.isFinite(frac)?frac:(stage>=0?LOADING_AT[stage]:null);if(val!==null){$('loading-bar').value=val;window.RCChapterLaunch?.progress?.(val);}},{captureBuffer,initialRun:run,reduced:prefs.reduced,filmGrain:shared.filmGrain!==false});
world.setBreach?.(arrivalBreach);world.setQuality(quality.preset);$('loading-bar').value=.95;window.RCChapterLaunch?.progress?.(.95);
// Driver pipelines may defer work until the first real raster. Keep simulation
// and Begin chapter gated until that frame has actually completed as well.
world.draw(run,prefs,true);await world.whenPresented();
ready=true;$('primary').disabled=false;text('loading','');paint();draw();
