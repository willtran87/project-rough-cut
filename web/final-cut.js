import {createDefeatPicker,CHAPTER_DEFEAT_LINES} from './defeat-dialogue.js';
const defeatQuote=createDefeatPicker({chapter:'final-cut'});
import {createCampaignDread} from './campaign-dread.js';
import {swaleArmed} from './final-cut-basins.js';
const campaignDread=createCampaignDread({chapter:'final-cut'});
import {createJoeVoice,joeMasterScale} from './joe-voice.js?v=20261210-experience-gaps';
let lossVoice=null,voicedLoss='';
import {createTouchJoystick} from './touch-joystick.js';
import {VISUAL_KEY,visualTier} from './final-cut-visual-settings.js';
import {createRun,readSave,snapshot,step,objective,threat,threatEssential,nearbyAction,diagnostics} from './final-cut-sim.js?v=20261210-experience-gaps';
import {openingSequenceActive} from './final-cut-arrival.js';
import {finaleEntry,recordFinaleCompletion,FINAL_CAREER_KEY} from './final-cut-campaign.js';
import {finaleOutcome,evidenceFields,MASTERY,earnedMastery} from './final-cut-outcome.js';
import {SAVE_KEY,clamp,distance,lineClear} from './final-cut-course.js';
const {createFinalCutScene}=await import(new URLSearchParams(location.search).has('test')?'./final-cut-scene.js':'./final-cut-scene.js?v=20261210-experience-gaps');
import {CUE_MS} from './final-cut-camera-cues.js';
import {createFinalCutAudio} from './final-cut-audio.js?v=20261210-experience-gaps';
import {campaignPreferences,readRecord,writeRecord,preferenceWriter} from './preference-store.js';
import {createFinalCutFeedback,feedbackPreferences,FEEDBACK_KEY} from './final-cut-feedback.js';
import {bindCampaignSettings} from './campaign-settings-ui.js?v=20261210-experience-gaps';
import {actionBindings,keyLabel,movementKeyLabel,onFootActionVerb} from './control-profiles.js';
import {bindKeyboardSettings} from './keyboard-binding-settings.js';
import {createDOMGamepadMenu} from './dom-gamepad-menu.js';
import {createMouseLook} from './mouse-look.js';
import {createTouchRunControl} from './touch-run-control.js';
import {finalCutMessages} from './final-cut-messages.js';
import {freshAim} from './final-cut-balls.js?v=20261210-experience-gaps';
import {cutPlan} from './final-cut-schedule.js';
import {createFinalCutStory} from './final-cut-story.js?v=20261210-experience-gaps';
import {createGraphicsQuality} from './graphics-quality.js?v=20261210-experience-gaps';
import {createRumble} from './pad-rumble.js?v=20261210-experience-gaps';
import {recordRun,summaryRows,renderSummary,chapterRecord,formatSeconds} from './run-records.js';
import {createPhotoMode} from './photo-mode.js?v=20261210-experience-gaps';
import {createFinalCutPolish,DISCOVERIES,CHAPTER} from './final-cut-polish.js?v=20261210-experience-gaps';
import {createFinalCutAmbience} from './final-cut-ambience.js?v=20261210-experience-gaps';
import {createFinalCutImpacts} from './final-cut-impacts.js?v=20261210-experience-gaps';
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
let run=createRun(initial,entry.route),world=null,ready=false,manual=false,last=performance.now(),savedSerial=-1,storageOk=true,device=matchMedia('(pointer:coarse)').matches?'touch':'keyboard',usePressed=false,chipPressed=false,chipReleased=false,chipOwner=null,lookX=0,lookY=0,drag=null,padButtons=[],panelMode='';
const feedbackPrefs=feedbackPreferences(readRecord(FEEDBACK_KEY)),saveFeedback=preferenceWriter(FEEDBACK_KEY,feedbackPrefs),feedback=createFinalCutFeedback();let activePad=null;
// Polish layer: screen tension, heartbeat, extra sound, quality, records, photo mode.
// Under the deterministic test clock the motion additions stay off unless ?feel is given.
const ambience=createFinalCutAmbience(),impacts=createFinalCutImpacts(),polish=createFinalCutPolish({ambience}),feelOn=()=>!manual||query.has('feel'),rumbleStrength=()=>clamp(feedbackPrefs.vibration*(preferences.rumble??.5)*2,0,1),padRumble=createRumble({strength:rumbleStrength});
const quality=createGraphicsQuality({onChange:preset=>{world?.setQuality(preset);dirty=true;}});
let runResult=null,photoView=null,photo=null,lastPresent=0;
const ROUTE_NAMES={garage:'Service walk',drain:'Keeper’s sluice',direct:'Front approach'};
function finishRun(){const stats={seconds:run.elapsed,closeCalls:polish.closeCalls(run),route:ROUTE_NAMES[run.route]||run.route,difficulty:run.difficulty||'standard',extras:{'Times caught':run.captures,'Round played':cutPlan(run).name}};runResult={id:run.runId,stats,result:recordRun(CHAPTER,stats)};}
// The career record keeps the fastest finish without a capture (the Unbroken round).
function unbrokenRow(){const best=Number(readRecord(FINAL_CAREER_KEY).bestSeconds);return best>0?[['Best unbroken round',formatSeconds(best)]]:[];}
function showRunSummary(){const box=$('run-summary');if(runResult?.id===run.runId)renderSummary(box,[...summaryRows(runResult.stats,runResult.result,{total:DISCOVERIES.length,found:polish.found()}),...unbrokenRow()]);else{const record=chapterRecord(CHAPTER);renderSummary(box,[...(record.best?[['Best time',formatSeconds(record.best.seconds)]]:[]),...unbrokenRow(),['Finishes',String(record.runs||0)],['Discoveries',`${polish.found()} of ${DISCOVERIES.length}`]]);}}
const audio=createFinalCutAudio(()=>({...preferences,footsteps:feedbackPrefs.footsteps}),run),mouse=createMouseLook(),live=()=>!story?.active&&['playing','aftermath'].includes(run.mode);
const touchJoystick=createTouchJoystick({root:$('touch'),touch,isLive:live,onActivate:()=>{device='touch';audio.start();}});
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
function clearInput(){feedback.update(run,null,false,0);keys.clear();touch.clear();touchJoystick.reset();touchRun.reset();toggleCrouch=toggleSprint=false;usePressed=chipPressed=chipReleased=false;chipOwner=null;run.ballAim=freshAim();lookX=lookY=0;drag=null;mouse.reset();dirty=true;}
function beginChip(source){if(!live())return;if(chipOwner!==source)run.ballAim=freshAim();chipOwner=source;chipPressed=true;chipReleased=false;}
function releaseChip(source){if(chipOwner===source&&live())chipReleased=true;}
function freshStartState(r,fromCheckpoint=false){
 const keepPump=fromCheckpoint&&!!r.pump;
 return {
  route:r.route,
  checkpoint:keepPump?1:0,
  pump:keepPump,
  openingSeen:keepPump,
  basins:keepPump?{spent:Object.entries(r.basins||{}).filter(([id,b])=>id!=='swale'&&b?.state==='spent').map(([id])=>id)}:undefined,
  stationReceipt:r.stationReceipt,
  ...evidenceFields(r),
  loadLimit:keepPump?!!r.loadLimit:false,
  evidence:keepPump?!!r.evidence:false,
  priorEvidence:r.priorEvidence,
  seed:selectedSeed,
  shiftMode:selectedShiftMode,
  difficulty:r.difficulty,
  runFacts:{id:r.runId,eligible:false,captures:r.captures,balls:r.stats?.balls||0,ballRedirects:r.stats?.ballRedirects||0,bellShots:r.stats?.bellShots||0,crossings:[...(r.stats?.crossings||[])],elapsed:r.elapsed}
 };
}
// One wording for the save note, used when saving and when painting, so a
// failed save keeps its warning on screen.
function saveNote(saved){return saved?(run.completed?'Escape saved on this device.':run.pump?'Checkpoint saved at the Pump Shelter (earned wing breaks retained).':'Progress saves on this device. Prime the Pump Shelter to set your first checkpoint.'):'Storage is unavailable. Progress applies for this session only.';}
function persist(){const payload=run.mode==='caught'?snapshot(createRun(freshStartState(run,true),run.route)):snapshot(run),saved=writeRecord(SAVE_KEY,payload);if(run.completed){recordFinaleCompletion(run);RCProgression.complete('final-cut');{const u=new URL(location.href);u.searchParams.delete('from');u.searchParams.delete('replay');if(u.href!==location.href)history.replaceState(null,'',u);}}storageOk=saved;text('save-note',saveNote(saved));savedSerial=run.saveSerial;}
const staged=()=>!preferences.reducedMotion&&!manual&&!!world;
const caughtShot=()=>Boolean(shot?.mode==='caught'&&performance.now()<shot.until&&staged());
function cue(name){$('curtain').dataset.cue='';if(!staged())return false;world.cue(name);$('curtain').style.setProperty('--cue',CUE_MS[name]+'ms');void $('curtain').offsetWidth;$('curtain').dataset.cue=name;return true;}
function stage(mode){if(cue(mode))shot={mode,until:performance.now()+CUE_MS[mode]};}
function endShot(){if(!shot)return;shot.until=0;dirty=true;paint();}
function enterRound(){if(run.mode==='complete'){(window.RCTransitions?.leave||(u=>location.assign(u)))('./index.html');return;}audio.start();ambience.attach(audio.graph());impacts.attach(audio.graph());const resumed=run.mode==='paused';if(run.mode==='caught'){const attempt=run.attempt+1;run=createRun(freshStartState(run,true),run.route);run.attempt=attempt;savedSerial=-1;}applyDifficulty(run,preferences.difficulty);applyShiftMode(run,selectedShiftMode);run.mode=run.won?'aftermath':'playing';if(!resumed&&run.mode==='playing')cue('start');clearInput();canvas.focus();paint();persist();}
// Screen changes go through the shared curtain; under automation (mode 'off') they stay immediate.
const screens=()=>window.RCTransitions&&RCTransitions.mode()!=='off'?RCTransitions:null;let screenBusy=false;
function primary(){if(!ready||story?.active||caughtShot()||screenBusy)return;if(shot){if(shot.mode!=='caught')endShot();return;}
 const T=screens();if(!T||run.mode==='complete'){enterRound();return;}
 audio.start();screenBusy=true;
 if(run.mode==='paused'){T.conceal($('panel'),150).then(()=>{screenBusy=false;enterRound();});return;}
 // The round's own opening shot fades up from black, so the shared curtain only has to get there.
 const retrying=run.mode==='caught',opens=staged()&&!run.won;
 T.dip(()=>{screenBusy=false;enterRound();},{caption:retrying?(run.pump?'Back at the pump shelter':'Back at the start of the round'):'',hold:retrying?undefined:0,lift:opens?1:undefined}).finally(()=>{screenBusy=false;});}
function pause(){if(caughtShot()||screenBusy)return;const T=screens();if(T&&run.mode==='paused'&&!photo?.active){screenBusy=true;T.conceal($('panel'),150).then(()=>{screenBusy=false;pauseNow();});return;}pauseNow();}
function pauseNow(){if(caughtShot())return;if(photo?.active)photo.exit();if(live()){run.resumeMode=run.mode;run.mode='paused';clearInput();persist();if(document.pointerLockElement)document.exitPointerLock();}else if(run.mode==='paused'){run.mode=run.resumeMode||'playing';canvas.focus();}paint();audio.update(run);}
function showResultView(view){if(run.mode!=='complete')return;const show=()=>{resultView=view;panelMode='';clearInput();paint();$('panel').scrollTop=0;$(view==='credits'?'credits-back':view==='notice'?'notice-back':'show-credits').focus({preventScroll:true});};const T=screens();if(T?.swap)T.swap(show);else show();}
const menu=createDOMGamepadMenu({root:$('panel'),onStart:()=>{if(run.mode==='complete'&&resultView!=='summary')showResultView('summary');else pause();},onBack:()=>{if(run.mode==='complete'&&resultView!=='summary')showResultView('summary');else if(run.mode==='paused')pause();},onDisconnect:()=>{if(device==='gamepad'&&live())pause();}});
story=createFinalCutStory({useKey:()=>bindings.interact,root:$('shell'),reduced:()=>preferences.reducedMotion,captions:()=>preferences.soundCaptions,onGesture:()=>{audio.start();audio.update(run);},onSlide:(kind,index)=>{audio.setStory(kind,index);},fullscreen:()=>{if(document.fullscreenElement)document.exitFullscreen();else $('shell').requestFullscreen().catch(()=>{});},onOpen:()=>{clearInput();if(document.pointerLockElement)document.exitPointerLock();},onClose:()=>{audio.setStory(null);audio.update(run);clearInput();dirty=true;paint();$('primary').focus({preventScroll:true});}});
if(run.completed)winStoryRunId=run.runId;
$('splash-image').src='./assets/menu/final-cut-scene.webp';$('defeat-image').src='./assets/optimized/final-cut-loss-v2.webp';$('defeat-image').alt='From your fallen viewpoint, Joe grins above the tournament mower as its cutting reels close in under the championship lights.';$('defeat-image').decode().catch(()=>{});
const recordChoice=document.createElement('div');recordChoice.id='record-choice';recordChoice.hidden=true;
recordChoice.innerHTML='<p class="rc-choice-lead">You are on the public side with what you carried out. Joe is behind the fence. Nobody is asking you for anything.</p><div class="actions rc-dossier-choices"><button type="button" id="records-file" class="rc-dossier-card"><small>INCIDENT FILE // FORMAL REVIEW</small><strong>Hand the records to the insurer</strong><span>Submit the load-limit warnings and shift logs with your statement so the pilot is formally investigated.</span></button><button type="button" id="records-keep" class="rc-dossier-card"><small>PERSONAL ARCHIVE // WALK AWAY</small><strong>Keep them and walk away</strong><span>Leave your badge at the gate, hold onto the originals yourself, and owe the company nothing else.</span></button></div>';
$('result').before(recordChoice);
function chooseRecords(choice){if(run.mode!=='complete'||run.recordChoice)return;run.recordChoice=choice;run.saveSerial++;persist();panelMode='';paint();$('primary').focus({preventScroll:true});}
$('records-file').onclick=()=>chooseRecords('filed');$('records-keep').onclick=()=>chooseRecords('kept');
$('story-replay').onclick=()=>story.open(run.completed?'win':'intro');
$('show-credits').onclick=()=>showResultView('credits');$('credits-back').onclick=()=>showResultView('summary');$('show-notice').onclick=()=>showResultView('notice');$('notice-back').onclick=$('notice-skip').onclick=()=>showResultView('summary');
$('primary').onclick=primary;$('pause').onclick=pause;$('restart').onclick=()=>{if(screenBusy)return;const fresh=()=>{run=createRun({route:run.route,stationReceipt:run.stationReceipt,...evidenceFields(run),priorEvidence:run.priorEvidence,seed:selectedSeed,shiftMode:selectedShiftMode});savedSerial=-1;},T=screens();
 if(!T){fresh();primary();return;}
 screenBusy=true;T.dip(()=>{screenBusy=false;fresh();enterRound();},{caption:'Back at the start of the round',lift:staged()?1:undefined}).finally(()=>{screenBusy=false;});};$('use').onclick=()=>usePressed=true;
 const campaignUI=bindCampaignSettings($('comfort'),preferences,(key,value)=>{dirty=true;if(key==='graphicsQuality')quality.set(value,{persist:false});if(key==='difficulty'&&!run.completed&&applyDifficulty(run,value)){run.saveSerial++;persist();}lossVoice?.refresh();audio.update(run);});$('sound').onclick=()=>campaignUI.set('muted',!preferences.muted);
const keyboard=bindKeyboardSettings($('keyboard'),{profile:'onFoot',stored:bindings,storageField:'keyboardBindings',labels:{move_up:'Forward',move_down:'Backward',move_left:'Left',move_right:'Right',sprint:'Run',crouch:'Crouch',focus:'Listen',look_back:'Rear glance',interact:'Use',chip:'Chip ball',controls:'Pause / controls'},onChange:b=>{Object.assign(bindings,b);clearInput();paint();}});
let selectedVisualTier=visualTier(readRecord(VISUAL_KEY).tier),selectedShiftMode=shiftModeOf(run.shiftMode),selectedSeed=run.seed||0;
$('visual-tier').value=selectedVisualTier;
$('visual-tier').addEventListener('change',()=>{selectedVisualTier=visualTier($('visual-tier').value);dirty=true;text('visual-settings-status',writeRecord(VISUAL_KEY,{tier:selectedVisualTier})?'':'Settings apply for this session. Browser storage is unavailable.');});
if($('shift-mode')){$('shift-mode').value=selectedShiftMode;$('shift-mode').addEventListener('change',()=>{selectedShiftMode=shiftModeOf($('shift-mode').value);if(!run.completed&&applyShiftMode(run,selectedShiftMode)){run.saveSerial++;persist();}dirty=true;paint();});}
if($('round-seed')){$('round-seed').value=String(selectedSeed);$('round-seed').addEventListener('change',()=>{selectedSeed=clamp(Number($('round-seed').value)|0,0,2);if(!run.completed&&run.checkpoint===0&&!run.arrival.requested){run=createRun({...snapshot(run),seed:selectedSeed,shiftMode:selectedShiftMode});savedSerial=-1;persist();}dirty=true;paint();});}
// Movement bob is the shared on-foot setting, also editable in the other chapters.
{const bob=$('camera-bob'),show=()=>text('camera-bob-value',Math.round(feel.cameraBob*100)+'%');bob.value=feel.cameraBob;show();bob.addEventListener('input',()=>{feel.cameraBob=clamp(Number(bob.value),0,.6);show();text('spatial-settings-status',RCFoundation.saveComfort(feel)?'':'Settings apply for this session. Browser storage is unavailable.');dirty=true;});}
// Toggle crouch and sprint are shared comfort settings, as in Under the Green.
for(const box of document.querySelectorAll('input[data-feel]')){const name=box.dataset.feel;box.checked=!!feel[name];box.addEventListener('change',()=>{feel[name]=box.checked;if(!box.checked){if(name==='crouchToggle')toggleCrouch=false;else toggleSprint=false;}text('spatial-settings-status',RCFoundation.saveComfort(feel)?'':'Settings apply for this session. Browser storage is unavailable.');});}
function syncSpatial(){for(const el of document.querySelectorAll('[data-spatial]')){if(el.type==='checkbox')el.checked=spatial[el.dataset.spatial];else el.value=spatial[el.dataset.spatial];}}
spatialStore.subscribe((v,name,saved)=>{spatial=v;dirty=true;syncSpatial();text('spatial-settings-status',saved?'':'Settings apply for this session. Browser storage is unavailable.');});syncSpatial();for(const el of document.querySelectorAll('[data-spatial]'))el.addEventListener('input',()=>spatialStore.set(el.dataset.spatial,el.type==='checkbox'?el.checked:Number(el.value)));
for(const el of document.querySelectorAll('[data-feedback]')){const name=el.dataset.feedback;el.value=feedbackPrefs[name];text('feedback-'+name,Math.round(feedbackPrefs[name]*100)+'%');el.addEventListener('input',()=>{feedbackPrefs[name]=feedbackPreferences({...feedbackPrefs,[name]:Number(el.value)})[name];feedback.stop();audio.update(run);text('feedback-'+name,Math.round(feedbackPrefs[name]*100)+'%');text('feedback-settings-status',saveFeedback(feedbackPrefs)?'':'Settings apply for this session. Browser storage is unavailable.');});}
document.addEventListener('keydown',e=>{
 if(caughtShot()){if(e.code==='KeyF'&&!e.repeat){if(document.fullscreenElement)document.exitFullscreen();else $('shell').requestFullscreen().catch(()=>{});}e.preventDefault();return;}
 if(e.target?.matches?.('input,select,summary')&&e.code!=='Escape')return;
 if(shot){e.preventDefault();if(!e.repeat&&shot.mode!=='caught')endShot();return;}
 if(e.code==='Escape'){e.preventDefault();if(run.mode==='complete'&&resultView!=='summary')showResultView('summary');else pause();return;}
 if(e.code==='KeyP'&&run.mode==='paused'&&!e.repeat&&ready){e.preventDefault();photo?.toggle();return;}
 if(e.code==='KeyF'){e.preventDefault();if(document.fullscreenElement)document.exitFullscreen();else $('shell').requestFullscreen().catch(()=>{});return;}
 if(!live()){if((e.code===bindings.interact&&!e.repeat||e.code==='Enter'&&!e.target?.matches?.('button,a'))&&resultView==='summary'){e.preventDefault();primary();}return;}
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
 if(caughtShot()){menu.update(pad,false,dt);padButtons=pressed;activePad=pad;return {};}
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
 if(shot){if(performance.now()<shot.until&&run.mode===shot.mode&&staged()){$('hud').hidden=$('touch').hidden=$('panel').hidden=$('defeat-backdrop').hidden=true;return;}shot=null;world?.cue(null);$('curtain').dataset.cue='';panelMode='';
  // Each shot ends on a dark frame; the screen that follows rises out of it instead of cutting in.
  screens()?.reveal(600);}
 const active=live(),action=nearbyAction(run),openingCin=active&&run.mode==='playing'&&!preferences.reducedMotion&&openingSequenceActive(run);
 if($('curtain').dataset.opening!==String(openingCin))$('curtain').dataset.opening=String(openingCin);
 if($('shell').dataset.opening!==String(openingCin))$('shell').dataset.opening=String(openingCin);
 if($('shell').dataset.reduced!==String(!!preferences.reducedMotion))$('shell').dataset.reduced=String(!!preferences.reducedMotion);
 // The screen edge tightens while the working rig is close or locks headlights onto you; never in reduced motion.
 {const j=run.rig,edgeEl=$('edge'),warnLock=active&&run.mode==='playing'&&!openingCin&&!preferences.reducedMotion&&(j.phase==='announce'||j.phase==='reverse-warn');
  const near=active&&run.mode==='playing'&&!openingCin&&!preferences.reducedMotion&&j.phase!=='waiting'?Math.max(warnLock?.58:0,clamp(1-(distance(run.player,j)-5)/11,0,1)*(j.speed>0?1:.35)):0;
  const level=Math.round(near*(.86+.14*Math.sin(run.time*(warnLock?15:9)))*40);
  if(level!==edgeLevel){edgeLevel=level;edgeEl.style.opacity=String(level/40);}
  const warnStr=String(warnLock);if(edgeEl.dataset.warn!==warnStr)edgeEl.dataset.warn=warnStr;
  if(level>0){
   const vy=run.player.yaw+(run.player.rearAngle||0),dx=j.x-run.player.x,dy=j.y-run.player.y,dd=Math.max(1,Math.hypot(dx,dy));
   const relX=(dx*Math.cos(vy)-dy*Math.sin(vy))/dd,relY=(dx*Math.sin(vy)+dy*Math.cos(vy))/dd;
   const tx=Math.round(50-relX*26)+'%',ty=Math.round(54+relY*22)+'%';
   if(edgeEl.style.getPropertyValue('--threat-x')!==tx)edgeEl.style.setProperty('--threat-x',tx);
   if(edgeEl.style.getPropertyValue('--threat-y')!==ty)edgeEl.style.setProperty('--threat-y',ty);
  }
 }const arrival=active&&!!run.arrival.reached&&!run.arrival.requested;if(document.body.dataset.themeArrival!==String(arrival))document.body.dataset.themeArrival=String(arrival);const isTouch=device==='touch';if(document.body.classList.contains('touch')!==isTouch)document.body.classList.toggle('touch',isTouch);$('hud').hidden=!active;$('objective-card').hidden=openingCin;let hudTools=domCache.get('.hud-tools');if(!hudTools||!hudTools.isConnected){hudTools=document.querySelector('.hud-tools');if(hudTools)domCache.set('.hud-tools',hudTools);}if(hudTools)hudTools.hidden=openingCin;$('touch').hidden=!active||openingCin||!isTouch;$('panel').hidden=active;$('loading').hidden=ready&&run.mode!=='briefing';
 {const wings=run.stage||run.rig?.wingsBroken||0,done=(run.pump?1:0)+(wings>=2?1:0)+(run.won?1:0);
  const stageText=run.won?(run.ending.hits<3?`3/3 · FINISH JOE ${run.ending.hits}/3`:!run.ending.exploded?'3/3 · GATE LOCKED':'3/3 · JOE FINISHED'):!run.pump?'0/3 · PRIME PUMP':wings<2?`1/3 · WINGS ${wings}/2`:`2/3 · SWALE ARMED`;
  // The card shows a one-line headline and a one-line how-to. The complete
  // sentence stays in #objective for assistive technology and the pause dossier.
  const fullObjective=objective(run);
  if($('objective').textContent!==fullObjective){
   const trimmed=fullObjective.replace(/\s*Wings broken: \d of \d\.?$/,''),cut=trimmed.search(/ \(| — |[.!?] /),split=cut>12&&cut<trimmed.length-2;
   const brief=split?trimmed.slice(0,/[.!?]/.test(trimmed[cut])?cut+1:cut):trimmed,detail=split?trimmed.slice(cut+1).replace(/^[\s(—]+/,'').replace(/\)\.?$/,'').trim():'';
   text('objective',fullObjective);text('objective-brief',brief);text('objective-detail',detail?detail[0].toUpperCase()+detail.slice(1):'');$('objective-detail').hidden=!detail;
  }
  text('checkpoint',`${stageText}${run.evidence?' · RECORD':''}`);
  if(run.mode==='paused'){
   const armed=Boolean(run.pump&&wings>=2);
   const rigDist=Math.max(1,Math.round(distance(run.player,run.rig)));
   const rigPhase={waiting:'holding on fairway',announce:'locking headlights',charge:'charging',pass:'sweeping fairway',turn:'skid-turning','reverse-warn':'braking to reverse',reverse:'reversing',stalk:'stalking',mired:'mired in swale'}[run.rig?.phase]||'patrolling';
   window.RCGameTheme?.pauseDossier?.({
    checks:[
     {done:Boolean(run.pump),active:!run.pump,stamp:'PRIMED'},
     {done:wings>=2,active:Boolean(run.pump)&&wings<2,badge:wings===1?'1/2 WINGS':'',stamp:'2/2 SHEARED'},
     {done:Boolean(run.won),active:armed&&!run.won,badge:armed&&!run.won?'ARMED':'',stamp:'SUNK'}
    ],
    cardRight:{active:armed&&!run.won,stamp:armed&&!run.won?'SWALE ARMED ✓':''},
    propTag:{text:run.ballCount===1?'×1 BALL':`×${run.ballCount||0} BALLS`,warn:(run.ballCount||0)===0},
    objective:objective(run),
    status:`${done}/3 objectives · ${run.pump?'Pump primed ✓':'Pump pending'} · ${wings}/2 wings sheared · ${run.ballCount||0}/3 balls${run.evidence?' · Record ✓':''}`,
    threat:`Joe ${rigPhase} · ${rigDist}m`
   });
  }
 }
 {const bossEl=$('boss-status');if(bossEl){
  bossEl.hidden=!active||openingCin||run.won||!run.pump;
  if(!bossEl.hidden){
   const swPct=Math.round(clamp(run.water,0,1)*100),armed=run.stage>=2&&swPct>=95;
   const rigDesc=run.stage>=2?'RIG 3.7m BARE':run.stage===1?'RIG 7.1m · 1 WING':'RIG 10.5m';
   text('boss-status',`${rigDesc} · FLOOD ${armed?'100% ARMED':swPct+'%'}`);
   bossEl.dataset.armed=String(armed);
  }
 }}
 const messages=finalCutMessages(run,preferences);
 const aim=run.ballAim,chipKey=device==='gamepad'?'X':device==='touch'?'Chip':label('chip'),useKey=device==='gamepad'?'A':device==='touch'?'Use':label('interact');
 $('ball-status').hidden=!active||openingCin||(run.won&&!(run.ending.hits<3&&run.ending.joe.phase==='taunt'))||messages.urgent;const target=aim.plan?.target;
 const aimTag=aim.plan?.bellHit?'RING BELL · ':aim.plan?.hydrantHit?'CLANG HYDRANT · ':aim.plan?.breakerHit?'TRIP BREAKER · ':aim.plan?.stakeHit!==null&&aim.plan?.stakeHit!==undefined?'PING STAKE · ':aim.plan?.cabAim?'STAGGER CAB · ':aim.plan?.ricochet?'BANK SHOT · ':aim.plan?.rolled?'MOWN ROLL · ':'';
 text('ball-status',aim.active?`${aim.plan?.blocked?'BLOCKED · Adjust aim':`${aimTag}${Math.round(aim.power*100)}% · ${Math.round(Math.hypot(target.x-run.player.x,target.y-run.player.y))} m · Release ${chipKey} to chip`} · ${useKey} cancels`:run.ballCount?`${run.ballCount}/3 balls · Hold ${chipKey} to aim`:'0/3 balls · Recover one or use a practice basket');$('ball-status').dataset.blocked=String(!!aim.plan?.blocked);
 $('reticle').hidden=aim.active||openingCin;
 const forceThreat=run.rig.phase==='mired'||run.rig.phase==='reverse-warn'||run.rig.phase==='reverse'||run.rig.phase==='stalk'||(!!run.rig.reedStalk&&run.rig.phase==='announce')||!!run.rig.attack?.hydrant||!!run.rig.trapApproach;
 text('threat',!openingCin&&!messages.urgent&&(run.player.focus||forceThreat||(preferences.threatCaptions&&threatEssential(run)))?threat(run):'');{const extra=!messages.caption&&preferences.soundCaptions&&active?(polish.caption()||campaignDread.state.cueText):'';text('caption',messages.caption||extra);$('caption').dataset.kind=extra?'event':messages.kind;}
 {const ring=$('charge');ring.hidden=!active||openingCin||!aim.active;if(!ring.hidden){ring.style.setProperty('--p',String(Math.round((aim.power||0)*100)/100));ring.dataset.blocked=String(!!aim.plan?.blocked);}}
 text('dialogue',messages.dialogue);
 $('use').hidden=!action||openingCin;text('use',`${device==='gamepad'?'A':device==='touch'?'USE':label('interact')} · ${action?.label||''}`);
 touchJoystick.syncActions({canUse:!!action||aim.active,canChip:(!run.won||(run.ending.hits<3&&run.ending.joe.phase==='taunt'))&&run.ballCount>0,balls:run.ballCount,aiming:!!aim.active,crouching:!!run.player.crouch,running:!!touchRun.active,listening:!!run.player.focus});
 text('hint',device==='gamepad'?'Left stick move · RT run · R3 rear · A use':device==='touch'?'Pad move · Drag look · Rear glance · Use':`${movementKeyLabel(bindings)} move · ${label('sprint')} run · ${label('look_back')} rear · ${label('interact')} use`);$('hint').hidden=openingCin||messages.urgent||run.elapsed>18;
 text('sound',preferences.muted?'Sound off':'Sound on');$('journal').hidden=!(run.loadLimit||run.groundskeeper)||run.mode==='complete';
 if(!active||panelMode!==run.mode)text('control-guide',`${movementKeyLabel(bindings)} / arrows move; mouse or drag looks. ${onFootActionVerb('sprint','keyboard',feel)} ${label('sprint')} to run; ${onFootActionVerb('crouch','keyboard',feel)} ${label('crouch')} to crouch; ${label('focus')} listens; ${label('look_back')} glances behind; ${label('interact')} uses. Hold ${label('chip')} to charge a ball, look to aim, then release to chip; Use cancels. The dotted arc shows its path. Blocked shots keep the ball. Recover landed balls with Use or refill at a practice-ball basket. ${label('controls')} opens the guide. Controller: left stick move, right stick look, ${onFootActionVerb('sprint','gamepad',feel)} RT to run, ${onFootActionVerb('crouch','gamepad',feel)} LB to crouch, LT listen, R3 rear, A use/cancel, hold/release X chip, Start pause. Touch: ${onFootActionVerb('sprint','touch',feel)} Run to sprint, hold Crouch to crouch. Hold Chip and drag the scene to aim, then release.`);
 if(panelMode!==run.mode){dirty=true;panelMode=run.mode;const caught=run.mode==='caught',complete=run.mode==='complete',paused=run.mode==='paused';
  if(!complete)resultView='summary';$('panel').classList.toggle('completed',complete);$('panel').classList.toggle('caught',caught);$('panel').dataset.contact=caught?run.failure?.kind||'chassis':'';const outcome=complete?finaleOutcome(run):null,extra=complete&&resultView!=='summary';window.RCGameTheme.closing($('panel'),extra?resultView:'');
  $('panel').classList.toggle('briefing',run.mode==='briefing');$('chapter-splash').hidden=run.mode!=='briefing';$('defeat-backdrop').hidden=!caught;$('loss-quote').hidden=!caught;$('loss-story').hidden=!caught;
  $('photo').hidden=!paused;if(complete&&!extra)showRunSummary();
  $('story-replay').hidden=caught||complete;text('story-replay',complete?'Replay ending scene':'Replay story');
  if(caught){const defeatEv={kind:run.failure?.kind,cuttingBank:run.failure?.kind==='cutting-bank',swaleArmed:swaleArmed(run),nearRoad:run.stage>=2||run.player.y>72};const lines=defeatQuote(run,defeatEv).lines,quote='“'+lines.join(' ')+'”';text('loss-quote',quote);if(quote!==voicedLoss){voicedLoss=quote;(lossVoice??=createJoeVoice({muted:()=>preferences.muted||document.hidden,level:()=>joeMasterScale(preferences.volume),context:()=>audio.graph()?.ctx,preloadLines:CHAPTER_DEFEAT_LINES['final-cut']})).say(lines,{pan:clamp((run.failure?.side||0)*.35,-1,1),distance:2.4,occluded:false});}}
  else if(voicedLoss){voicedLoss='';lossVoice?.stop();}text('loss-story','Joe’s smile returns before the engine settles. To him, this is still a routine review.');
  if(caught){clearInput();$('panel').scrollTop=0;if(document.pointerLockElement)document.exitPointerLock();}
  text('title',caught?run.failure?.title||'A cut too close':complete?(resultView==='credits'?'Credits':resultView==='notice'?'One last notice':outcome.title):paused?'Round suspended':'The Final Cut');
  const perks=[];
  if(run.route==='garage')perks.push('Garage relay (+4.5s blackouts, 25% shorter breaker recharge)');
  if(run.route==='drain')perks.push('Sluice pressure (+22% swale flood speed)');
  if(run.priorEvidence>0)perks.push(`${run.priorEvidence} Change Request${run.priorEvidence===1?'':'s'} (+${Math.round(run.priorEvidence*120)}ms reed-charge lamp warning)`);
  const shiftInfo=run.shiftMode&&SHIFT_MODES[run.shiftMode]?` · ${SHIFT_MODES[run.shiftMode].name}`:'';
  $('round-plan').hidden=(!paused||run.seed===0&&!run.shiftMode)&&!(run.mode==='briefing'&&perks.length>0);
  text('round-plan',`${cutPlan(run).name}${shiftInfo} · ${perks.length?`Carryover: ${perks.join(' · ')}`:cutPlan(run).description}`);
  $('tagline').hidden=caught||complete||paused;$('guide').hidden=caught||complete;$('arrival').hidden=caught||complete||paused;
  text('arrival',run.route==='garage'?'The garage shutter holds. A pedestrian service walk leads to the championship overlook.':run.route==='drain'?'The keeper’s sluice holds. Follow the wet passage up to the dark championship overlook.':'The public road lies beyond the championship hole. The overlook is safe. Use the final-round post when you are ready.');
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
  text('advice',run.failure?.advice||(caught?'Move across his cutting line, use solid shelter, or crouch inside a sunken sand bunker.':''));
  text('retained',run.pump?`Checkpoint saved at the Pump Shelter (${run.stage}/2 wings broken retained).`:'No checkpoint yet, so the round restarts from arrival. Prime the Pump Shelter to set one.');
  text('save-note',saveNote(storageOk));
  text('primary',caught?(run.pump?'Retry from pump shelter':'Restart chapter'):complete?'Return to main menu':paused?'Resume':!ready?'Preparing the course…':run.won?'Continue aftermath':'Begin chapter');$('restart').hidden=!paused;
  if(!active&&ready&&!story.active)$('primary').focus({preventScroll:true});
  if(complete&&ready&&winStoryRunId!==run.runId){winStoryRunId=run.runId;queueMicrotask(()=>{if(run.mode==='complete'&&!story.active)story.open('win');});}
 }
}
let canvasWidth=canvas.clientWidth||1280,canvasHeight=canvas.clientHeight||720;
function update(dt,wall=dt){const controls=input(dt),before=run.mode,stageBefore=run.stage,wonBefore=run.won;controls.viewHalfFov=Math.atan(Math.tan(spatial.fov*Math.PI/360)*canvasWidth/Math.max(1,canvasHeight));controls.reducedMotion=preferences.reducedMotion;if(!story.active)step(run,controls,dt);if(run.mode!==before&&run.mode==='complete')finishRun();if(run.mode!==before&&(run.mode==='caught'||run.mode==='complete'))stage(run.mode);
 // Hold the eye on the machine each time the ground takes it, if it can be seen.
 if(lineClear(run.player,run.rig)){if(!wonBefore&&run.won)cue('bogged');else if(run.stage>stageBefore&&run.rig.phase==='mired')cue('mired');}
 if(run.saveSerial!==savedSerial)persist();
 polish.update(run,wall,{live:!story.active,reduced:preferences.reducedMotion,feel:feelOn()});
 {const p=run.player,j=run.rig,gap=distance(p,j),rearOn=Math.abs(p.rearAngle||0)>1.8,viewYaw=p.yaw+(p.rearAngle||0),rearDot=((j.x-p.x)*Math.sin(viewYaw)+(j.y-p.y)*Math.cos(viewYaw))/Math.max(1,gap);
  campaignDread.update({
   run,time:run.time,dt:wall,live:!story.active&&run.mode==='playing'&&!run.won,reducedMotion:!!preferences.reducedMotion,
   objectiveRatio:(run.pump?.25:0)+(run.stage||0)*.375,baseTension:polish.tension,
   danger:run.drama?.phase==='committed'||run.drama?.phase==='approach'||gap<12,
   rearActive:rearOn,joeVisibleRear:rearOn&&gap<66&&rearDot>.38&&lineClear(p,j),joeDistance:gap,
   joeCommitment:(j.phase==='pass'||j.phase==='reverse')?'locked':(j.phase==='announce'||j.phase==='reverse-warn')?'closing':'stalking',
   nearMissSerial:polish.closeCalls(run),closePassActive:run.drama?.phase==='close-pass',
  });}
 audio.setDread(campaignDread.state);audio.update(run);
 impacts.update(run);ambience.update(run,{tension:Math.max(polish.tension,campaignDread.state.effectiveDread),frequency:scoreFrame(run).frequency,reduced:preferences.reducedMotion,dread:campaignDread.state});
 feedback.update(run,activePad,!story.active&&device==='gamepad'&&!document.hidden,rumbleStrength());paint();
 // After paint: a capture clears input (and the close-pass effect) first.
 if(run.mode!==before&&run.mode==='caught'&&device==='gamepad'&&!document.hidden)padRumble.pulse(activePad,{duration:320,strong:.8,weak:.5,kind:'capture'});}
function draw(now=false){const action=live()&&run.mode==='playing'&&!story?.active?nearbyAction(run):null;return world?.render(run,{...spatial,visualTier:selectedVisualTier,reduced:preferences.reducedMotion,cameraBob:feel.cameraBob,manual:manual||now,feel:feelOn(),filmGrain:preferences.filmGrain,photo:photoView,polish:{...polish.frame(preferences.reducedMotion,feelOn()),action:action&&action.id!=='recover-ball'?action:null}});}
import {createMenuFrameGate} from './menu-frame-gate.js';
const menuFrameDue=createMenuFrameGate();
let nextGameplayFrame=0;
function frame(now){
 requestAnimationFrame(frame);
 if(!manual&&!ready&&story?.active&&menuFrameDue(now,false)){input(.05);last=now;return;}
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
   const catchupDt=Math.min(.05,Math.max(0,(now-last)/1000));
   if(catchupDt>=.004){last=now;update(catchupDt*polish.timeScale,catchupDt);}
   if(draw()!==false){dirty=false;if(nextGameplayFrame-now<8)nextGameplayFrame=now+1000/60;if(lastPresent)quality.frame(now-lastPresent);lastPresent=now;}
  }
  if(!active){last=now;nextGameplayFrame=now;world.poll();}
 }
}
addEventListener('resize',()=>{if(canvas.clientWidth>0&&canvas.clientHeight>0){canvasWidth=canvas.clientWidth;canvasHeight=canvas.clientHeight;}dirty=true;if(manual)draw();});
new ResizeObserver(entries=>{const {width,height}=entries[0].contentRect;if(width>0&&height>0){canvasWidth=width;canvasHeight=height;}dirty=true;if(manual)draw();}).observe(canvas);
window.render_game_to_text=()=>JSON.stringify({...diagnostics(run),ready,story:story.snapshot(),inputMethod:device,bindings,resultView,shot:shot?.mode||null,outcome:run.completed?finaleOutcome(run):null,mastery:earnedMastery(run),graphics:world?.stats(),audio:audio.stats(),feedback:feedback.stats(),dread:campaignDread.stats(),polish:{...polish.stats(),ambience:ambience.stats(),impacts:impacts.stats(),quality:{choice:quality.choice,level:quality.level,autoSteps:quality.autoSteps},difficulty:run.difficulty||'standard',photo:!!photoView,photosSaved:photo?.saved||0,rumble:{...padRumble.stats},closeCalls:polish.closeCalls(run)},preferences:{reduced:preferences.reducedMotion,muted:preferences.muted,...feedbackPrefs}});
window.advanceTime=async ms=>{manual=true;await world?.whenPresented();const n=Math.ceil(Math.max(0,ms)/(1000/60));for(let k=0;k<n;k++)update(Math.min(1/60,ms/1000-k/60));paint();draw();await new Promise(resolve=>requestAnimationFrame(resolve));};
if(query.has('test'))window.__finalCut={get run(){return run;},set run(v){story.close('fixture-reset',false);run=v;savedSerial=-1;clearInput();panelMode='';},rigGeometry:()=>world?.rigGeometry(),draw,stage,preferences,spatialStore,polish,quality,ambience,get photo(){return photo;},get world(){return world;}};
paint();requestAnimationFrame(frame);if(run.mode==='briefing'&&run.checkpoint===0&&!story.shouldSkip()){story.open('intro');}world=await createFinalCutScene(canvas,(message,fraction)=>{text('loading',message);if(Number.isFinite(fraction)){$('load-bar').style.setProperty('--p',String(fraction));$('load-bar').setAttribute('aria-valuenow',String(Math.round(fraction*100)));window.RCChapterLaunch?.progress?.(fraction);}},{initialQuality:quality.preset,initialResolution:spatial.resolution,initialTier:selectedVisualTier});world.setQuality(quality.preset);$('load-bar').hidden=true;
photo=createPhotoMode({canvas,shell:$('shell'),name:'rough-cut-final-cut',renderNow:()=>draw(true),
 onEnter:()=>{photoView={yaw:0,pitch:0,x:0,y:0,z:0,fov:spatial.fov};dirty=true;},onExit:()=>{photoView=null;dirty=true;paint();$('primary').focus({preventScroll:true});},
 onLook:(dx,dy)=>{photoView.yaw-=dx*.004;photoView.pitch=clamp(photoView.pitch-dy*.004,-1.2,1.2);dirty=true;},onZoom:step=>{photoView.fov=clamp(photoView.fov+step*4,18,85);dirty=true;},
 onMove:(x,y,dt)=>{const heading=-(run.player.yaw+run.player.rearAngle)+photoView.yaw,s=Math.sin(heading),c=Math.cos(heading),nx=photoView.x+(c*x-s*y)*4*dt,nz=photoView.z+(-s*x-c*y)*4*dt,far=Math.hypot(nx,nz),k=far>8?8/far:1;photoView.x=nx*k;photoView.z=nz*k;dirty=true;}});
$('photo').onclick=()=>{if(run.mode==='paused')photo.enter();};
ready=true;$('primary').disabled=false;text('loading',run.won?'Ready. The public road lies ahead.':'Ready. The overlook is safe.');panelMode='';paint();draw();
