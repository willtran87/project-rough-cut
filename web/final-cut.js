import {createDefeatPicker,CHAPTER_DEFEAT_LINES} from './defeat-dialogue.js';
const defeatQuote=createDefeatPicker({chapter:'final-cut'});
import {createJoeVoice} from './joe-voice.js';
let lossVoice=null,voicedLoss='';
import {createTouchJoystick} from './touch-joystick.js';
import {VISUAL_KEY,visualTier} from './final-cut-visual-settings.js';
import {createRun,readSave,snapshot,step,objective,threat,threatEssential,nearbyAction,diagnostics} from './final-cut-sim.js?v=20261129-nowalls1';
import {finaleEntry,recordFinaleCompletion,FINAL_CAREER_KEY} from './final-cut-campaign.js';
import {finaleOutcome,evidenceFields,MASTERY,earnedMastery} from './final-cut-outcome.js';
import {SAVE_KEY,clamp,distance,lineClear} from './final-cut-course.js';
const {createFinalCutScene}=await import(location.search.includes('test')?'./final-cut-scene.js':'./final-cut-scene.js?v=20261129-nowalls1');
import {CUE_MS} from './final-cut-camera-cues.js';
import {createFinalCutAudio} from './final-cut-audio.js?v=20261129-nowalls1';
import {campaignPreferences,readRecord,writeRecord,preferenceWriter} from './preference-store.js';
import {createFinalCutFeedback,feedbackPreferences,FEEDBACK_KEY} from './final-cut-feedback.js';
import {bindCampaignSettings} from './campaign-settings-ui.js?v=20261119-polish';
import {actionBindings,keyLabel,movementKeyLabel,onFootActionVerb} from './control-profiles.js';
import {bindKeyboardSettings} from './keyboard-binding-settings.js';
import {createDOMGamepadMenu} from './dom-gamepad-menu.js';
import {createMouseLook} from './mouse-look.js';
import {createTouchRunControl} from './touch-run-control.js';
import {finalCutMessages} from './final-cut-messages.js';
import {freshAim} from './final-cut-balls.js?v=20261129-nowalls1';
import {cutPlan} from './final-cut-schedule.js';
import {createFinalCutStory} from './final-cut-story.js?v=20261119-use-binding';
import {createGraphicsQuality} from './graphics-quality.js?v=20261129-polish';
import {createRumble} from './pad-rumble.js?v=20261119-polish';
import {recordRun,summaryRows,renderSummary,chapterRecord,formatSeconds} from './run-records.js?v=20261119-polish';
import {createPhotoMode} from './photo-mode.js?v=20261129-polish';
import {createFinalCutPolish,DISCOVERIES,CHAPTER} from './final-cut-polish.js?v=20261119-polish';
import {createFinalCutAmbience} from './final-cut-ambience.js?v=20261127-perf';
import {applyDifficulty,applyShiftMode,SHIFT_MODES,shiftModeOf} from './final-cut-difficulty.js';
import {scoreFrame} from './final-cut-drama.js';
// paint() touches about twenty elements every frame; look each up once.
const domCache=new Map(),$=id=>{let el=domCache.get(id);if(!el||!el.isConnected){el=document.getElementById(id);if(el)domCache.set(id,el);}return el;},canvas=$('game'),query=new URLSearchParams(location.search),keys=new Set(),touch=new Set();
const preferences=campaignPreferences(matchMedia('(prefers-reduced-motion:reduce)').matches),spatialStore=RCSpatialPreferences.create();let spatial=spatialStore.get();
const feel=RCFoundation.readComfort(),touchRun=createTouchRunControl();let toggleCrouch=false,toggleSprint=false,dirty=true;
const bindings=actionBindings('onFoot',preferences.keyboardBindings,preferences.keyboardBindingsVersion||0),label=id=>keyLabel(bindings[id]);
let raw=null;try{raw=localStorage.getItem(SAVE_KEY);}catch{}
// A menu replay ignores the old save once; drop the flag from the address so
// a reload mid-replay resumes this run's own checkpoint instead of restarting.
if(query.has('replay')){const u=new URL(location.href);u.searchParams.delete('replay');history.replaceState(null,'',u);}
const entry=finaleEntry(query.get('from')||RCProgression.state().finalRoute),stored=query.has('replay')?null:readSave(raw),
 // Arriving from a branch chapter starts the round: a finished earlier
 // escape is only shown again on a plain reload, never in place of the round.
 saved=stored?.completed&&query.has('from')?null:stored,initial=saved&&(!query.has('from')||saved.route===entry.route)?{...entry,...saved,priorEvidence:Math.max(entry.priorEvidence,saved.priorEvidence),groundskeeper:entry.groundskeeper||saved.groundskeeper,crewLogs:entry.crewLogs|saved.crewLogs}:entry;
let resultView='summary',story=null,winStoryRunId=null;
// A staged shot holds the capture/escape panel back for a short camera move.
// It is presentation only: state, saves and timers are already final, any
// fresh key or click ends it, and reduced motion or the test clock skips it.
let shot=null,edgeLevel=0;
const emptyButtons=[];
let run=createRun(initial,entry.route),world=null,ready=false,manual=false,last=performance.now(),savedSerial=-1,device=matchMedia('(pointer:coarse)').matches?'touch':'keyboard',usePressed=false,chipPressed=false,chipReleased=false,chipOwner=null,lookX=0,lookY=0,drag=null,padButtons=[],panelMode='';
const feedbackPrefs=feedbackPreferences(readRecord(FEEDBACK_KEY)),saveFeedback=preferenceWriter(FEEDBACK_KEY,feedbackPrefs),feedback=createFinalCutFeedback();let activePad=null;
// Polish layer: screen tension, heartbeat, extra sound, quality, records, photo mode.
// Under the deterministic test clock the motion additions stay off unless ?feel is given.
const ambience=createFinalCutAmbience(),polish=createFinalCutPolish({ambience}),feelOn=()=>!manual||query.has('feel'),rumbleStrength=()=>clamp(feedbackPrefs.vibration*(preferences.rumble??.5)*2,0,1),padRumble=createRumble({strength:rumbleStrength});
const quality=createGraphicsQuality({onChange:preset=>{world?.setQuality(preset);dirty=true;}});
let runResult=null,photoView=null,photo=null,lastPresent=0;
const ROUTE_NAMES={garage:'Service walk',drain:'Keeper’s sluice',direct:'Front approach'};
function finishRun(){const stats={seconds:run.elapsed,closeCalls:polish.closeCalls(run),route:ROUTE_NAMES[run.route]||run.route,difficulty:run.difficulty||'standard',extras:{'Times caught':run.captures,'Round played':cutPlan(run).name}};runResult={id:run.runId,stats,result:recordRun(CHAPTER,stats)};}
function showRunSummary(){const box=$('run-summary');if(runResult?.id===run.runId)renderSummary(box,summaryRows(runResult.stats,runResult.result,{total:DISCOVERIES.length,found:polish.found()}));else{const record=chapterRecord(CHAPTER);renderSummary(box,[...(record.best?[['Best time',formatSeconds(record.best.seconds)]]:[]),['Finishes',String(record.runs||0)],['Discoveries',`${polish.found()} of ${DISCOVERIES.length}`]]);}}
const audio=createFinalCutAudio(()=>({...preferences,footsteps:feedbackPrefs.footsteps}),run),mouse=createMouseLook(),live=()=>!story?.active&&['playing','aftermath'].includes(run.mode);
const touchJoystick=createTouchJoystick({root:$('touch'),touch,isLive:live,onActivate:()=>{device='touch';audio.start();}});
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
function clearInput(){feedback.update(run,null,false,0);keys.clear();touch.clear();touchJoystick.reset();touchRun.reset();toggleCrouch=toggleSprint=false;usePressed=chipPressed=chipReleased=false;chipOwner=null;run.ballAim=freshAim();lookX=lookY=0;drag=null;mouse.reset();dirty=true;}
function beginChip(source){if(!live())return;if(chipOwner!==source)run.ballAim=freshAim();chipOwner=source;chipPressed=true;chipReleased=false;}
function releaseChip(source){if(chipOwner===source&&live())chipReleased=true;}
function freshStartState(r){return {route:r.route,stationReceipt:r.stationReceipt,...evidenceFields(r),loadLimit:false,evidence:false,priorEvidence:r.priorEvidence,seed:selectedSeed,shiftMode:selectedShiftMode,difficulty:r.difficulty,runFacts:{id:r.runId,eligible:false,captures:r.captures,balls:0,ballRedirects:0,bellShots:0,crossings:[],elapsed:r.elapsed}};}
function persist(){const payload=run.mode==='caught'?snapshot(createRun(freshStartState(run),run.route)):snapshot(run),saved=writeRecord(SAVE_KEY,payload);if(run.completed){recordFinaleCompletion(run);RCProgression.complete('final-cut');{const u=new URL(location.href);u.searchParams.delete('from');u.searchParams.delete('replay');if(u.href!==location.href)history.replaceState(null,'',u);}}text('save-note',saved?(run.completed?'Escape saved on this device.':'No checkpoints: failure restarts at the beginning of the chapter.'):'Storage is unavailable. Progress applies for this session only.');savedSerial=run.saveSerial;}
const staged=()=>!preferences.reducedMotion&&!manual&&!!world;
function cue(name){$('curtain').dataset.cue='';if(!staged())return false;world.cue(name);$('curtain').style.setProperty('--cue',CUE_MS[name]+'ms');void $('curtain').offsetWidth;$('curtain').dataset.cue=name;return true;}
function stage(mode){if(cue(mode))shot={mode,until:performance.now()+CUE_MS[mode]};}
function endShot(){if(!shot)return;shot.until=0;dirty=true;paint();}
function enterRound(){if(run.mode==='complete'){location.assign('./index.html');return;}audio.start();ambience.attach(audio.graph());const resumed=run.mode==='paused';if(run.mode==='caught'){const attempt=run.attempt+1;run=createRun(freshStartState(run),run.route);run.attempt=attempt;savedSerial=-1;}applyDifficulty(run,preferences.difficulty);applyShiftMode(run,selectedShiftMode);run.mode=run.won?'aftermath':'playing';if(!resumed&&run.mode==='playing')cue('start');clearInput();canvas.focus();paint();persist();}
function primary(){if(!ready||story?.active)return;if(shot){if(shot.mode!=='caught')endShot();return;}enterRound();}
function pause(){if(photo?.active)photo.exit();if(live()){run.resumeMode=run.mode;run.mode='paused';clearInput();persist();if(document.pointerLockElement)document.exitPointerLock();}else if(run.mode==='paused'){run.mode=run.resumeMode||'playing';canvas.focus();}paint();audio.update(run);}
function showResultView(view){if(run.mode!=='complete')return;resultView=view;panelMode='';clearInput();paint();$('panel').scrollTop=0;$(view==='credits'?'credits-back':view==='notice'?'notice-back':'show-credits').focus({preventScroll:true});}
const menu=createDOMGamepadMenu({root:$('panel'),onStart:()=>{if(run.mode==='complete'&&resultView!=='summary')showResultView('summary');else pause();},onBack:()=>{if(run.mode==='complete'&&resultView!=='summary')showResultView('summary');else if(run.mode==='paused')pause();},onDisconnect:()=>{if(device==='gamepad'&&live())pause();}});
story=createFinalCutStory({useKey:()=>bindings.interact,root:$('shell'),reduced:()=>preferences.reducedMotion,onGesture:()=>audio.start(),fullscreen:()=>{if(document.fullscreenElement)document.exitFullscreen();else $('shell').requestFullscreen().catch(()=>{});},onOpen:()=>{clearInput();if(document.pointerLockElement)document.exitPointerLock();},onClose:()=>{clearInput();dirty=true;paint();$('primary').focus({preventScroll:true});}});
if(run.completed)winStoryRunId=run.runId;
$('splash-image').src='./assets/menu/final-cut-scene.webp';$('defeat-image').src='./assets/optimized/final-cut-loss-v2.webp';$('defeat-image').alt='From your fallen viewpoint, Joe grins above the tournament mower as its cutting reels close in under the championship lights.';$('defeat-image').decode().catch(()=>{});
const recordChoice=document.createElement('div');recordChoice.id='record-choice';recordChoice.hidden=true;
recordChoice.innerHTML='<p>You are on the public side with what you carried out. Joe is at the fence. Nobody is asking you for anything.</p><div class="actions"><button type="button" id="records-file">Hand the records to the insurer</button><button type="button" id="records-keep">Keep them and walk away</button></div>';
$('result').before(recordChoice);
function chooseRecords(choice){if(run.mode!=='complete'||run.recordChoice)return;run.recordChoice=choice;run.saveSerial++;persist();panelMode='';paint();$('primary').focus({preventScroll:true});}
$('records-file').onclick=()=>chooseRecords('filed');$('records-keep').onclick=()=>chooseRecords('kept');
$('story-replay').onclick=()=>story.open(run.completed?'win':'intro');
$('show-credits').onclick=()=>showResultView('credits');$('credits-back').onclick=()=>showResultView('summary');$('show-notice').onclick=()=>showResultView('notice');$('notice-back').onclick=$('notice-skip').onclick=()=>showResultView('summary');
$('primary').onclick=primary;$('pause').onclick=pause;$('restart').onclick=()=>{run=createRun({route:run.route,stationReceipt:run.stationReceipt,...evidenceFields(run),priorEvidence:run.priorEvidence,seed:selectedSeed,shiftMode:selectedShiftMode});savedSerial=-1;primary();};$('use').onclick=()=>usePressed=true;
 const campaignUI=bindCampaignSettings($('comfort'),preferences,(key,value)=>{dirty=true;if(key==='graphicsQuality')quality.set(value,{persist:false});if(key==='difficulty'&&!run.completed&&applyDifficulty(run,value)){run.saveSerial++;persist();}lossVoice?.refresh();audio.update(run);});$('sound').onclick=()=>campaignUI.set('muted',!preferences.muted);
const keyboard=bindKeyboardSettings($('keyboard'),{profile:'onFoot',stored:bindings,storageField:'keyboardBindings',labels:{move_up:'Forward',move_down:'Backward',move_left:'Left',move_right:'Right',sprint:'Run',crouch:'Crouch',focus:'Listen',look_back:'Rear glance',interact:'Use',chip:'Chip ball',controls:'Pause / controls'},onChange:b=>{Object.assign(bindings,b);clearInput();paint();}});
let selectedVisualTier=visualTier(readRecord(VISUAL_KEY).tier),selectedShiftMode=shiftModeOf(run.shiftMode),selectedSeed=run.seed||0;
$('visual-tier').value=selectedVisualTier;
$('visual-tier').addEventListener('change',()=>{selectedVisualTier=visualTier($('visual-tier').value);dirty=true;text('visual-settings-status',writeRecord(VISUAL_KEY,{tier:selectedVisualTier})?'':'Settings apply for this session. Browser storage is unavailable.');});
if($('shift-mode')){$('shift-mode').value=selectedShiftMode;$('shift-mode').addEventListener('change',()=>{selectedShiftMode=shiftModeOf($('shift-mode').value);if(!run.completed&&applyShiftMode(run,selectedShiftMode)){run.saveSerial++;persist();}dirty=true;paint();});}
if($('round-seed')){$('round-seed').value=String(selectedSeed);$('round-seed').addEventListener('change',()=>{selectedSeed=clamp(Number($('round-seed').value)|0,0,2);if(!run.completed&&run.checkpoint===0&&!run.arrival.requested){run=createRun({...snapshot(run),seed:selectedSeed,shiftMode:selectedShiftMode});savedSerial=-1;persist();}dirty=true;paint();});}
// Movement bob is the shared on-foot setting, also editable in the other chapters.
{const bob=$('camera-bob'),show=()=>text('camera-bob-value',Math.round(feel.cameraBob*100)+'%');bob.value=feel.cameraBob;show();bob.addEventListener('input',()=>{feel.cameraBob=clamp(Number(bob.value),0,.6);show();text('spatial-settings-status',RCFoundation.saveComfort(feel)?'':'Settings apply for this session. Browser storage is unavailable.');dirty=true;});}
function syncSpatial(){for(const el of document.querySelectorAll('[data-spatial]')){if(el.type==='checkbox')el.checked=spatial[el.dataset.spatial];else el.value=spatial[el.dataset.spatial];}}
spatialStore.subscribe((v,name,saved)=>{spatial=v;dirty=true;syncSpatial();text('spatial-settings-status',saved?'':'Settings apply for this session. Browser storage is unavailable.');});syncSpatial();for(const el of document.querySelectorAll('[data-spatial]'))el.addEventListener('input',()=>spatialStore.set(el.dataset.spatial,el.type==='checkbox'?el.checked:Number(el.value)));
for(const el of document.querySelectorAll('[data-feedback]')){const name=el.dataset.feedback;el.value=feedbackPrefs[name];text('feedback-'+name,Math.round(feedbackPrefs[name]*100)+'%');el.addEventListener('input',()=>{feedbackPrefs[name]=feedbackPreferences({...feedbackPrefs,[name]:Number(el.value)})[name];feedback.stop();audio.update(run);text('feedback-'+name,Math.round(feedbackPrefs[name]*100)+'%');text('feedback-settings-status',saveFeedback(feedbackPrefs)?'':'Settings apply for this session. Browser storage is unavailable.');});}
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,select,summary')&&e.code!=='Escape')return;
 if(shot){e.preventDefault();if(!e.repeat&&shot.mode!=='caught')endShot();return;}
 if(e.code==='Escape'){e.preventDefault();if(run.mode==='complete'&&resultView!=='summary')showResultView('summary');else pause();return;}
 if(e.code==='KeyP'&&run.mode==='paused'&&!e.repeat&&ready){e.preventDefault();photo?.toggle();return;}
 if(e.code==='KeyF'){e.preventDefault();if(document.fullscreenElement)document.exitFullscreen();else $('shell').requestFullscreen().catch(()=>{});return;}
 if(!live()){if((e.code===bindings.interact&&!e.repeat||e.code==='Enter'&&!e.target.matches('button,a'))&&resultView==='summary'){e.preventDefault();primary();}return;}
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();
 if(device==='touch')clearInput();device='keyboard';keys.add(e.code);
 if(!e.repeat&&e.code===bindings.interact)usePressed=true;
 if(!e.repeat&&e.code===bindings.chip)beginChip('keyboard');
 if(!e.repeat&&e.code===bindings.crouch&&feel.crouchToggle)toggleCrouch=!toggleCrouch;
 if(!e.repeat&&e.code===bindings.sprint&&feel.sprintToggle)toggleSprint=!toggleSprint;
 if(!e.repeat&&e.code===bindings.controls)pause();
});
document.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code===bindings.chip)releaseChip('keyboard');});window.addEventListener('blur',()=>{feedback.stop();if(live())pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden){feedback.stop();if(live())pause();}audio.update(run);});window.addEventListener('pagehide',()=>{feedback.stop();persist();});
canvas.addEventListener('click',()=>{if(live()&&device!=='touch'){audio.start();canvas.requestPointerLock?.()?.catch?.(()=>{});}});
canvas.addEventListener('pointerdown',e=>{if(shot){if(shot.mode!=='caught')endShot();return;}if(!live()||drag)return;device=e.pointerType==='touch'?'touch':'keyboard';audio.start();drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!live())return;const locked=document.pointerLockElement===canvas;if(!locked&&drag?.id!==e.pointerId)return;const dx=locked?e.movementX:e.clientX-drag.x,dy=locked?e.movementY:e.clientY-drag.y;
 if(e.pointerType==='touch'){const gain=.004*spatial.touch*1280/Math.max(1,canvas.clientWidth);lookX+=dx*gain*(preferences.invertLook?-1:1);lookY+=dy*gain;}else mouse.push(dx*.0025*spatial.mouse**2*(preferences.invertLook?-1:1),dy*.0025*spatial.mouse**2);
 if(drag){drag.x=e.clientX;drag.y=e.clientY;}
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(drag?.id===e.pointerId){if(name==='pointerup')drag=null;else clearInput();}});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&live()&&device!=='touch'&&!manual)pause();});
for(const el of document.querySelectorAll('[data-key]')){
 el.addEventListener('pointerdown',e=>{e.preventDefault();if(!live())return;device='touch';audio.start();el.setPointerCapture(e.pointerId);touch.add(el.dataset.key);if(el.dataset.key==='sprint')touchRun.press(e.pointerId,feel.touchSprintToggle);if(el.dataset.key==='use')usePressed=true;if(el.dataset.key==='chip')beginChip('touch');});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,e=>{if(name==='pointercancel'||name==='lostpointercapture'&&touch.has(el.dataset.key)){clearInput();return;}if(el.dataset.key==='chip'&&name==='pointerup')releaseChip('touch');touch.delete(el.dataset.key);if(el.dataset.key==='sprint'&&name==='pointerup')touchRun.release(e.pointerId);});
}
function input(dt){
 const pads=navigator.getGamepads?.();let pad=null;if(pads)for(let k=0;k<pads.length;k++)if(pads[k]?.connected){pad=pads[k];break;}
 const pressed=pad?pad.buttons.map(b=>b.pressed):emptyButtons;
 if(story.active){story.updatePad(pad,dt);padButtons=pressed;activePad=pad;return {};}
 if(shot?.mode==='caught'&&performance.now()<shot.until&&staged()){padButtons=pressed;activePad=pad;return {};}
 const wasMenu=!live(),consumed=menu.update(pad,wasMenu,dt);
 activePad=pad;
 const deadzone=clamp(Number(preferences.stickDeadzone)||.22,.1,.3);
 const stick=RCFoundation.stick(pad?.axes[0]||0,-(pad?.axes[1]||0),deadzone);
 if(pad&&(Math.hypot(stick.x,stick.y)>0||pad.axes.slice(2).some(v=>Math.abs(v)>deadzone)||pressed.some(Boolean))){if(device==='touch')clearInput();device='gamepad';}
 if(!wasMenu&&!consumed){if(pressed[0]&&!padButtons[0])usePressed=true;if(pressed[2]&&!padButtons[2])beginChip('gamepad');if(!pressed[2]&&padButtons[2])releaseChip('gamepad');if(pressed[4]&&!padButtons[4]&&feel.crouchToggle)toggleCrouch=!toggleCrouch;if(pressed[7]&&!padButtons[7]&&feel.sprintToggle)toggleSprint=!toggleSprint;}padButtons=pressed;
 if(wasMenu||consumed)return {};
 const down=id=>keys.has(bindings[id]),axis=v=>Math.sign(v||0)*Math.pow(clamp((Math.abs(v||0)-deadzone)/(1-deadzone),0,1),1.35),rear=down('look_back')||touch.has('rear')||pressed[11];
 if(rear||device!=='keyboard')mouse.reset();const m=mouse.sample(dt),joy=touchJoystick.vector(),i={
 forward:(down('move_up')||keys.has('ArrowUp')||(!joy.active&&touch.has('forward'))?1:0)-(down('move_down')||keys.has('ArrowDown')||(!joy.active&&touch.has('back'))?1:0)+(joy.active?joy.y:0)+(pressed[12]?1:pressed[13]?-1:stick.y),
 strafe:(down('move_right')||keys.has('ArrowRight')||(!joy.active&&touch.has('right'))?1:0)-(down('move_left')||keys.has('ArrowLeft')||(!joy.active&&touch.has('left'))?1:0)+(joy.active?joy.x:0)+(pressed[14]?-1:pressed[15]?1:stick.x),
 lookX:m.x+lookX+axis(pad?.axes[2])*2.2*dt*spatial.controller*(preferences.invertLook?-1:1),lookY:m.y+lookY+axis(pad?.axes[3])*1.6*dt*spatial.controller,rear,acceleration:!!spatial.acceleration,
 crouch:toggleCrouch||down('crouch')||touch.has('crouch')||pressed[4],sprint:toggleSprint||down('sprint')||(bindings.sprint==='ShiftLeft'&&keys.has('ShiftRight'))||touchRun.active||pressed[7]||pressed[5],focus:down('focus')||touch.has('focus')||pressed[6],use:usePressed,useHeld:down('interact')||touch.has('use')||!!pressed[0],chipStart:chipPressed,chipRelease:chipReleased,chipHeld:chipOwner==='keyboard'?down('chip'):chipOwner==='touch'?touch.has('chip'):chipOwner==='gamepad'?!!pressed[2]:false};
 if(chipReleased)chipOwner=null;usePressed=chipPressed=chipReleased=false;lookX=lookY=0;return i;
}
function paint(){
 window.RCChapterLaunch.update(run.mode,ready);
 if(shot){if(performance.now()<shot.until&&run.mode===shot.mode&&staged()){$('hud').hidden=$('touch').hidden=$('panel').hidden=$('defeat-backdrop').hidden=true;return;}shot=null;world?.cue(null);$('curtain').dataset.cue='';panelMode='';}
 const active=live(),action=nearbyAction(run);
 // The screen edge tightens while the working rig is close; never in reduced motion.
 {const j=run.rig,near=active&&run.mode==='playing'&&!preferences.reducedMotion&&j.phase!=='waiting'?clamp(1-(distance(run.player,j)-5)/11,0,1)*(j.speed>0?1:.35):0,level=Math.round(near*(.86+.14*Math.sin(run.time*9))*40);if(level!==edgeLevel){edgeLevel=level;$('edge').style.opacity=String(level/40);}}const arrival=active&&!!run.arrival.reached&&!run.arrival.requested;if(document.body.dataset.themeArrival!==String(arrival))document.body.dataset.themeArrival=String(arrival);document.body.classList.toggle('touch',device==='touch');$('hud').hidden=!active;$('touch').hidden=!active||device!=='touch';$('panel').hidden=active;$('loading').hidden=ready&&run.mode!=='briefing';
 text('objective',objective(run));text('checkpoint',`${run.won?'MACHINE DISABLED':run.pump?'PUMP PREPARED':'ARRIVAL'}${run.evidence?' · RECORD SECURED':''}`);
 const messages=finalCutMessages(run,preferences);
 const aim=run.ballAim,chipKey=device==='gamepad'?'X':device==='touch'?'Chip':label('chip'),useKey=device==='gamepad'?'A':device==='touch'?'Use':label('interact');
 $('ball-status').hidden=!active||run.won||messages.urgent;const target=aim.plan?.target;
 const aimTag=aim.plan?.bellHit?'RING BELL · ':aim.plan?.stakeHit!==null&&aim.plan?.stakeHit!==undefined?'TELEMETRY PING · ':aim.plan?.ricochet?'BANK SHOT · ':aim.plan?.rolled?'MOWN ROLL · ':'';
 text('ball-status',aim.active?`${aim.plan?.blocked?'BLOCKED · Adjust aim':`${aimTag}${Math.round(aim.power*100)}% · ${Math.round(Math.hypot(target.x-run.player.x,target.y-run.player.y))} m · Release ${chipKey} to chip`} · ${useKey} cancels`:run.ballCount?`${run.ballCount}/3 balls · Hold ${chipKey} to aim`:'0/3 balls · Recover one or use a practice basket');$('ball-status').dataset.blocked=String(!!aim.plan?.blocked);
 $('reticle').hidden=aim.active;
 text('threat',!messages.urgent&&(run.player.focus||preferences.threatCaptions&&threatEssential(run))?threat(run):'');{const extra=!messages.caption&&preferences.soundCaptions&&active?polish.caption():'';text('caption',messages.caption||extra);$('caption').dataset.kind=extra?'event':messages.kind;}
 {const ring=$('charge'),crank=run.valveCranking;ring.hidden=!active||(!aim.active&&!crank);if(!ring.hidden){ring.style.setProperty('--p',String(Math.round(((aim.active?aim.power:crank?.progress)||0)*100)/100));ring.dataset.blocked=String(aim.active&&!!aim.plan?.blocked);}}
 text('dialogue',messages.dialogue);
 $('use').hidden=!action;text('use',`${device==='gamepad'?'A':device==='touch'?'USE':label('interact')} · ${action?.label||''}`);
 touchJoystick.syncActions({canUse:!!action||aim.active,canChip:!run.won&&run.ballCount>0,balls:run.ballCount,aiming:!!aim.active,crouching:!!run.player.crouch,running:!!touchRun.active,listening:!!run.player.focus});
 text('hint',device==='gamepad'?'Left stick move · RT run · R3 rear · A use':device==='touch'?'Pad move · Drag look · Rear glance · Use':`${movementKeyLabel(bindings)} move · ${label('sprint')} run · ${label('look_back')} rear · ${label('interact')} use`);$('hint').hidden=messages.urgent||run.elapsed>18;
 text('sound',preferences.muted?'Sound off':'Sound on');$('journal').hidden=!(run.loadLimit||run.groundskeeper)||run.mode==='complete';
 if(!active||panelMode!==run.mode)text('control-guide',`${movementKeyLabel(bindings)} / arrows move; mouse or drag looks. ${onFootActionVerb('sprint','keyboard',feel)} ${label('sprint')} to run; ${onFootActionVerb('crouch','keyboard',feel)} ${label('crouch')} to crouch; ${label('focus')} listens; ${label('look_back')} glances behind; ${label('interact')} uses. Hold ${label('chip')} to charge a ball, look to aim, then release to chip; Use cancels. The dotted arc shows its path. Blocked shots keep the ball. Recover landed balls with Use or refill at a practice-ball basket. ${label('controls')} opens the guide. Controller: left stick move, right stick look, ${onFootActionVerb('sprint','gamepad',feel)} RT to run, ${onFootActionVerb('crouch','gamepad',feel)} LB to crouch, LT listen, R3 rear, A use/cancel, hold/release X chip, Start pause. Touch: ${onFootActionVerb('sprint','touch',feel)} Run to sprint, hold Crouch to crouch. Hold Chip and drag the scene to aim, then release.`);
 if(panelMode!==run.mode){dirty=true;panelMode=run.mode;const caught=run.mode==='caught',complete=run.mode==='complete',paused=run.mode==='paused';
  if(!complete)resultView='summary';$('panel').classList.toggle('completed',complete);$('panel').classList.toggle('caught',caught);$('panel').dataset.contact=caught?run.failure?.kind||'chassis':'';const outcome=complete?finaleOutcome(run):null,extra=complete&&resultView!=='summary';window.RCGameTheme.closing($('panel'),extra?resultView:'');
  $('panel').classList.toggle('briefing',run.mode==='briefing');$('chapter-splash').hidden=run.mode!=='briefing';$('defeat-backdrop').hidden=!caught;$('loss-quote').hidden=!caught;$('loss-story').hidden=!caught;
  $('photo').hidden=!paused;if(complete&&!extra)showRunSummary();
  $('story-replay').hidden=caught||complete;text('story-replay',complete?'Replay ending scene':'Replay story');
  if(caught){const lines=defeatQuote(run).lines,quote='“'+lines.join(' ')+'”';text('loss-quote',quote);if(quote!==voicedLoss){voicedLoss=quote;(lossVoice??=createJoeVoice({muted:()=>preferences.muted||document.hidden,context:()=>audio.graph()?.ctx,destination:()=>audio.graph()?.buses?.effects,preloadLines:CHAPTER_DEFEAT_LINES['final-cut']})).say(lines,{pan:clamp((run.failure?.side||0)*.35,-1,1),distance:2.4,occluded:false});}}
  else if(voicedLoss){voicedLoss='';lossVoice?.stop();}text('loss-story','Joe’s smile returns before the engine settles. To him, this is still a routine review.');
  if(caught){clearInput();$('panel').scrollTop=0;if(document.pointerLockElement)document.exitPointerLock();}
  text('title',caught?run.failure?.title||'A cut too close':complete?(resultView==='credits'?'Credits':resultView==='notice'?'One last notice':outcome.title):paused?'Round suspended':'The Final Cut');
  const perks=[];
  if(run.route==='garage')perks.push('Garage relay (+4.5s blackout)');
  if(run.route==='drain')perks.push('Sluice pressure (+22% basin fill)');
  if(run.priorEvidence>0)perks.push(`${run.priorEvidence} Change Request${run.priorEvidence===1?'':'s'} (+${Math.round(run.priorEvidence*120)}ms lamp warning)`);
  const shiftInfo=run.shiftMode&&SHIFT_MODES[run.shiftMode]?` · ${SHIFT_MODES[run.shiftMode].name}`:'';
  $('round-plan').hidden=(!paused||run.seed===0&&!run.shiftMode)&&!(run.mode==='briefing'&&perks.length>0);
  text('round-plan',`${cutPlan(run).name}${shiftInfo} · ${perks.length?`Carryover: ${perks.join(' · ')}`:cutPlan(run).description}`);
  $('tagline').hidden=caught||complete||paused;$('guide').hidden=caught||complete;$('arrival').hidden=caught||complete||paused;
  text('arrival',run.route==='garage'?'The garage shutter holds. A pedestrian service walk leads to the championship overlook.':run.route==='drain'?'The keeper’s sluice holds. Follow the wet passage to the championship overlook; applause rises beyond the clubhouse.':'The public road lies beyond the championship hole. The overlook is safe. Use the final-round control below it when you are ready.');
  $('ending-art').hidden=!complete||extra;$('result').hidden=(!caught&&!complete)||extra;$('advice').hidden=!caught;$('retained').hidden=!caught;
  $('completion-details').hidden=!complete||extra;$('final-credits').hidden=!complete||resultView!=='credits';$('post-credits').hidden=!complete||resultView!=='notice';$('primary').hidden=extra;$('comfort').hidden=complete;document.querySelector('.actions a[href="./index.html"]').hidden=complete;
  text('result',caught?run.failure?.cause||'The machine reached you.':complete?outcome.survival+' '+outcome.aftermath:'');
  // The records are the player's to dispose of before the ending is told.
  const choosing=complete&&!extra&&outcome.records.length>0&&!run.recordChoice;recordChoice.hidden=!choosing;
  if(choosing){$('result').hidden=true;$('completion-details').hidden=true;$('primary').hidden=true;text('title','Before you go');}
  if(complete){text('aftermath-report',outcome.report);text('outcome-route',outcome.route);text('outcome-record-count',outcome.records.length?`${outcome.records.length} recovered record group${outcome.records.length===1?'':'s'}`:'Your statement. No documents were recovered.');
   text('outcome-plan',cutPlan(run).name);
   const img=$('ending-image');if(img.getAttribute('src')!==outcome.art)img.src=outcome.art;img.alt=outcome.alt;
   $('outcome-records').replaceChildren(...outcome.records.map(r=>{const li=document.createElement('li'),strong=document.createElement('strong');strong.textContent=r.title;li.append(strong,document.createTextNode(r.meaning));return li;}));
   const storedMastery=readRecord(FINAL_CAREER_KEY).mastery,earned=new Set([...(Array.isArray(storedMastery)?storedMastery:[]),...earnedMastery(run)]);$('mastery').hidden=!earned.size;$('mastery-list').replaceChildren(...MASTERY.filter(m=>earned.has(m.id)).map(m=>{const li=document.createElement('li'),strong=document.createElement('strong');strong.textContent=`${earned.has(m.id)?'Earned · ':''}${m.title}`;li.append(strong,document.createTextNode(m.description));return li;}));
  }
  text('advice',run.failure?.advice||(caught?'Move across his cutting line and use solid refuge before the next pass.':''));text('retained','No checkpoints: failure restarts at the beginning of the chapter.');
  text('primary',caught?'Restart chapter':complete?'Return to main menu':paused?'Resume':!ready?'Preparing the course…':run.won?'Continue aftermath':'Begin chapter');$('restart').hidden=!paused;
  if(!active&&ready&&!story.active)$('primary').focus({preventScroll:true});
  if(complete&&ready&&winStoryRunId!==run.runId){winStoryRunId=run.runId;queueMicrotask(()=>{if(run.mode==='complete'&&!story.active)story.open('win');});}
 }
}
function update(dt,wall=dt){const controls=input(dt),before=run.mode,stageBefore=run.stage,wonBefore=run.won;controls.viewHalfFov=Math.atan(Math.tan(spatial.fov*Math.PI/360)*canvas.clientWidth/Math.max(1,canvas.clientHeight));controls.reducedMotion=preferences.reducedMotion;if(!story.active)step(run,controls,dt);if(run.mode!==before&&run.mode==='complete')finishRun();if(run.mode!==before&&(run.mode==='caught'||run.mode==='complete'))stage(run.mode);
 // Hold the eye on the machine each time the ground takes it, if it can be seen.
 if(lineClear(run.player,run.rig)){if(!wonBefore&&run.won)cue('bogged');else if(run.stage>stageBefore&&run.rig.phase==='mired')cue('mired');}
 if(run.saveSerial!==savedSerial)persist();audio.update(run);
 polish.update(run,wall,{live:!story.active,reduced:preferences.reducedMotion,feel:feelOn()});ambience.update(run,{tension:polish.tension,frequency:scoreFrame(run).frequency,reduced:preferences.reducedMotion});
 feedback.update(run,activePad,!story.active&&device==='gamepad'&&!document.hidden,rumbleStrength());paint();
 // After paint: a capture clears input (and the close-pass effect) first.
 if(run.mode!==before&&run.mode==='caught'&&device==='gamepad'&&!document.hidden)padRumble.pulse(activePad,{duration:320,strong:.8,weak:.5,kind:'capture'});}
function draw(now=false){const action=live()&&run.mode==='playing'&&!story?.active?nearbyAction(run):null;return world?.render(run,{...spatial,visualTier:selectedVisualTier,reduced:preferences.reducedMotion,cameraBob:feel.cameraBob,manual:manual||now,feel:feelOn(),filmGrain:preferences.filmGrain,photo:photoView,polish:{...polish.frame(preferences.reducedMotion,feelOn()),action:action&&action.id!=='recover-ball'?action:null}});}
import {createMenuFrameGate} from './menu-frame-gate.js';
const menuFrameDue=createMenuFrameGate();
let nextGameplayFrame=0;
function frame(now){
 requestAnimationFrame(frame);
 if(ready&&!manual){
  const active=live(),due=active?now+1.8>=nextGameplayFrame:shot?true:menuFrameDue(now,false);
  if(due){
   const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
   // Schedule at 60 Hz even on high-refresh displays; phase-lock VSync timestamps
   // with +-1.8 ms jitter tolerance so 60 Hz monitors never drop early VSync ticks.
   if(active){const interval=1000/60;nextGameplayFrame=nextGameplayFrame<=0||now-nextGameplayFrame>interval?now+interval:nextGameplayFrame+interval;update(dt*polish.timeScale,dt);dirty=true;}
   else{nextGameplayFrame=now;const previous=device;input(.05);if(previous!==device||shot)dirty=true;if(dirty&&!story.active)paint();}
   // Presented frames feed the automatic quality step-down; menus and pauses do not.
   if(!story.active&&(live()||dirty)&&draw()!==false){dirty=false;if(active&&lastPresent)quality.frame(now-lastPresent);lastPresent=active?now:0;}
  }else if(active&&dirty&&!story.active&&!world.poll()){
   if(draw()!==false){dirty=false;if(lastPresent)quality.frame(now-lastPresent);lastPresent=now;}
  }
  if(!active){last=now;nextGameplayFrame=now;world.poll();}
 }
}
new ResizeObserver(()=>{dirty=true;if(manual)draw();}).observe(canvas);
window.render_game_to_text=()=>JSON.stringify({...diagnostics(run),ready,story:story.snapshot(),inputMethod:device,bindings,resultView,shot:shot?.mode||null,outcome:run.completed?finaleOutcome(run):null,mastery:earnedMastery(run),graphics:world?.stats(),audio:audio.stats(),feedback:feedback.stats(),polish:{...polish.stats(),ambience:ambience.stats(),quality:{choice:quality.choice,level:quality.level,autoSteps:quality.autoSteps},difficulty:run.difficulty||'standard',photo:!!photoView,photosSaved:photo?.saved||0,rumble:{...padRumble.stats},closeCalls:polish.closeCalls(run)},preferences:{reduced:preferences.reducedMotion,muted:preferences.muted,...feedbackPrefs}});
window.advanceTime=async ms=>{manual=true;await world?.whenPresented();const n=Math.ceil(Math.max(0,ms)/(1000/60));for(let k=0;k<n;k++)update(Math.min(1/60,ms/1000-k/60));paint();draw();await new Promise(resolve=>requestAnimationFrame(resolve));};
if(query.has('test'))window.__finalCut={get run(){return run;},set run(v){story.close('fixture-reset',false);run=v;savedSerial=-1;clearInput();panelMode='';},rigGeometry:()=>world?.rigGeometry(),draw,stage,preferences,spatialStore,polish,quality,ambience,get photo(){return photo;},get world(){return world;}};
paint();if(run.mode==='briefing'&&run.checkpoint===0&&!story.shouldSkip()){story.open('intro');}world=await createFinalCutScene(canvas,(message,fraction)=>{text('loading',message);if(Number.isFinite(fraction)){$('load-bar').style.setProperty('--p',String(fraction));$('load-bar').setAttribute('aria-valuenow',String(Math.round(fraction*100)));}});world.setQuality(quality.preset);$('load-bar').hidden=true;
photo=createPhotoMode({canvas,shell:$('shell'),name:'rough-cut-final-cut',renderNow:()=>draw(true),
 onEnter:()=>{photoView={yaw:0,pitch:0,x:0,y:0,z:0,fov:spatial.fov};dirty=true;},onExit:()=>{photoView=null;dirty=true;paint();$('primary').focus({preventScroll:true});},
 onLook:(dx,dy)=>{photoView.yaw-=dx*.004;photoView.pitch=clamp(photoView.pitch-dy*.004,-1.2,1.2);dirty=true;},onZoom:step=>{photoView.fov=clamp(photoView.fov+step*4,18,85);dirty=true;},
 onMove:(x,y,dt)=>{const heading=-(run.player.yaw+run.player.rearAngle)+photoView.yaw,s=Math.sin(heading),c=Math.cos(heading),nx=photoView.x+(c*x-s*y)*4*dt,nz=photoView.z+(-s*x-c*y)*4*dt,far=Math.hypot(nx,nz),k=far>8?8/far:1;photoView.x=nx*k;photoView.z=nz*k;dirty=true;}});
$('photo').onclick=()=>{if(run.mode==='paused')photo.enter();};
ready=true;$('primary').disabled=false;text('loading',run.won?'Ready. The public road lies ahead.':'Ready. The overlook is safe.');panelMode='';paint();draw();requestAnimationFrame(frame);
