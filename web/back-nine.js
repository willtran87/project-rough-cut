import {validVariationSeed,nextVariationSeed} from './chase-variation.js';
import {mountFinalCutLink} from './final-cut-campaign.js';
import {restoreEscape,escapeCopy,captureFailure} from './chase-outcome.js';
import {encounterAllows} from './chase-encounter.js';
import {bindCampaignSettings} from './campaign-settings-ui.js';
import {bindKeyboardSettings} from './keyboard-binding-settings.js';
import {chaseMessages} from './back-nine-messages.js';
import {createDOMGamepadMenu} from './dom-gamepad-menu.js';
import {createChatterGate} from './message-presentation.js';
import {createDefeatPicker} from './defeat-dialogue.js';
import {cartCondition} from './cart-condition.js';
import {campaignPreferences,readRecord,writeRecord} from './preference-store.js';
import {chaseActor,canEnterCart,swapCartCandidate} from './chase-player.js';
import {variedJoeCaption} from './back-nine-dialogue.js';
import {createJoeReactions,dialogueApproachClear} from './back-nine-reactions.js';
import {createChaseControls,chaseDeadzone,chaseStickAxis} from './back-nine-controls.js';
import {ramDamageScale} from './ram-damage.js';
import {chaseBrief,CREW_LOGS,speedMph,district,journalText} from './back-nine-story.js';
import * as THREE from './vendor/three/three.module.js';
import {createRun,updateRun,objective} from './back-nine-sim.js';
import {COURSE,distance,clamp,navigationStats} from './back-nine-course.js';
import {createChaseScene} from './back-nine-scene.js';
import {createChaseAudio} from './back-nine-audio.js';
import {createSoftwareFrameBudget} from './software-frame-budget.js';
import {createFrameWake} from './frame-wake.js';
import {createOpeningStory} from './opening-story.js';
import {BACK_NINE_SLIDES,paintBackNineBrief,backNineHint,backNineControls,backNineInstruction} from './back-nine-opening.js';
import {createGraphicsQuality} from './graphics-quality.js';
import {createRumble,firstPad} from './pad-rumble.js';
import {recordRun,summaryRows,renderSummary,markFound,foundIn,chapterRecord,formatSeconds} from './run-records.js';
import {createPhotoMode} from './photo-mode.js';
import {applyDifficulty,difficultyOf,holdState,DISCOVERIES,discoveriesIn,runStats,createRumbleFeedback,loadingFraction} from './back-nine-polish.js';
import {createCampaignDread} from './campaign-dread.js';

const campaignDread=createCampaignDread({chapter:'back-nine'});

const playtestMode=new URLSearchParams(location.search).has('playtest');
const elements=new Map(),$=id=>elements.get(id)||(elements.set(id,document.getElementById(id)),elements.get(id)),SAVE='rough-cut.back-nine.v1';
const finalCutLink=mountFinalCutLink(document.querySelector('#panel-footer .actions'),'garage');
// Joe's recorded voice follows his captions; it is spoken even when subtitles
// are off, and never while muted or while the tab is hidden.
const joeVoice=createJoeVoice({muted:()=>settings.muted||document.hidden,level:()=>joeMasterScale(settings.volume)});let voicedCaption='';const voicePlacement={};
const joeReactions=createJoeReactions(),chatter=createChatterGate({duration:text=>Math.max(3.5,Math.min(6,text.length/24))}),pickDefeat=createDefeatPicker();
// Avoid replacing unchanged text nodes (and invalidating layout) every RAF.
function setText(id,value){const element=$(id);if(element.textContent!==value)element.textContent=value;}
function setHidden(id,value){const element=$(id);if(element.hidden!==value)element.hidden=value;}
function setClass(element,name,value){if(element.classList.contains(name)!==value)element.classList.toggle(name,value);}
function setData(element,name,value){value=String(value);if(element.dataset[name]!==value)element.dataset[name]=value;}
const coarsePointer=matchMedia('(pointer:coarse)'),reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let canvasAspect=16/9,shellClientWidth=$('game-shell')?.clientWidth||1280;
const syncViewportMetrics=()=>{const g=$('game'),s=$('game-shell');if(g?.clientWidth>0&&g?.clientHeight>0)canvasAspect=g.clientWidth/g.clientHeight;if(s?.clientWidth>0)shellClientWidth=s.clientWidth;};
addEventListener('resize',()=>{syncViewportMetrics();needsDraw=true;});
new ResizeObserver(entries=>{const {width,height}=entries[0].contentRect;if(width>0&&height>0&&canvasAspect!==width/height){canvasAspect=width/height;needsDraw=true;}}).observe($('game'));
new ResizeObserver(entries=>{const {width}=entries[0].contentRect;if(width>0&&shellClientWidth!==width){shellClientWidth=width;needsDraw=true;}}).observe($('game-shell'));
const read=readRecord;
const saved=read(SAVE),settings=campaignPreferences(reducedMotion.matches),prefs=RCSpatialPreferences.create().get();
// Retain course variation and campaign completion, never an in-run checkpoint.
if(!validVariationSeed(saved.variationSeed)){saved.variationSeed=nextVariationSeed();writeRecord(SAVE,{...saved,variationSeed:saved.variationSeed});}
let run=createRun(0,0,saved.variationSeed),world=null,ready=false,manual=false,last=performance.now(),accumulator=0,fence=null,events=0,needsDraw=true;
const chaseControls=createChaseControls($('game'),()=>run,settings);
// A finished escape is shown again only on a plain reload. Replaying from the
// menu or continuing in from Night Order always starts the chase.
if(saved.completed===true&&!RCProgression.state().completed['back-nine'])RCProgression.complete('back-nine');
if(saved.completed&&!['replay','from'].some(name=>new URLSearchParams(location.search).has(name)))restoreEscape(run,saved.escape);
const driveButtons=new Map([...document.querySelectorAll('[data-drive]')].map(b=>[b.dataset.drive,b]));
let pendingVehicleToggle=false;
const keys=new Set(),touch=new Set(),audio=createChaseAudio(settings.volume??.72,settings),budget=createSoftwareFrameBudget({responsiveDownshift:true}),times=[];
const {bindings}=bindKeyboardSettings($('chase-keyboard'),{profile:'chase',stored:settings.chaseKeyboardBindings,storageField:'chaseKeyboardBindings',
 labels:{move_up:'Forward / accelerate',move_down:'Back / reverse',move_left:'Steer left',move_right:'Steer right',brake:'Brake',interact:'Use',look_back:'Rear glance'},
 onChange(value){settings.chaseKeyboardBindings={...value};keys.clear();touch.clear();pendingVehicleToggle=false;briefSignature='';needsDraw=true;paintUI();}});
const down=action=>keys.has(bindings[action]);
const campaignUI=bindCampaignSettings($('chase-comfort'),settings,key=>{needsDraw=true;if(key==='graphicsQuality')quality.set(settings.graphicsQuality,{persist:false});if(key==='filmGrain')applyQuality();if(key==='difficulty'){applyDifficulty(run,settings.difficulty);uiMode='';}audio.update(run,['driving','sealing','dying'].includes(run.mode));paintUI();});
const preserveBuffer=location.search.includes('test')&&!location.search.includes('live');
const renderer=new THREE.WebGLRenderer({canvas:$('game'),antialias:false,alpha:false,preserveDrawingBuffer:preserveBuffer,powerPreference:'high-performance'});
renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info'),gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),software=/swiftshader|llvmpipe|software|microsoft basic render/i.test(gpu);
// Polish pass: quality preset (and its automatic step-down), controller
// rumble, run records and photo mode. None of it touches the simulation.
const quality=createGraphicsQuality({choice:settings.graphicsQuality,onChange:()=>applyQuality()}),rumble=createRumble({strength:()=>settings.rumble??.5}),rumbleFeedback=createRumbleFeedback(rumble);
function applyQuality(){world?.setQuality(quality.preset,{grain:settings.filmGrain!==false});needsDraw=true;}
// A relay retry continues one attempt: its time and close calls carry over.
const carried={carriedSeconds:0,carriedCalls:0,retries:0};let summary=null,hitStopUntil=0,hitStopSerial=0,hitStopRun=null,lastGameplayFrame=0,loadStage={message:'',at:performance.now(),value:0};
const photo=createPhotoMode({canvas:$('game'),shell:$('game-shell'),name:'back-nine',renderNow:()=>{world?.draw();},onEnter:()=>{world.photo.begin(run);needsDraw=true;},onExit:()=>{world.photo.end();needsDraw=true;$('photo-mode').focus({preventScroll:true});},onLook:(dx,dy)=>{world.photo.look(dx,dy);needsDraw=true;},onZoom:sign=>{world.photo.zoom(sign);needsDraw=true;},onMove:(x,y,dt)=>{world.photo.move(x,y,dt);needsDraw=true;}});
const relayRetry=()=>run.checkpoint>0&&difficultyOf(settings.difficulty).checkpoints;
let pendingFootContacts=[],renderStarted=0,frames=0,gamepadButtons=[],uiMode='',announcedImpact=null,announcedRam='',pausedMode='driving',foreground=true;
const presentationWake=createFrameWake(()=>render(false),()=>!manual&&foreground&&!document.hidden&&ready&&!openingActive&&(['driving','sealing','dying'].includes(run.mode)||needsDraw));
let openingActive=false,openingSlide=0,preparePromise=null,inputMethod=coarsePointer.matches?'touch':'keyboard',briefSignature='';
let guideReview=false,briefArtRequested=false;
function prepareBriefArt(){if(briefArtRequested)return;briefArtRequested=true;const image=$('brief-image');image.src='./assets/menu/back-nine-scene.webp';image.decode().catch(()=>{$('brief-art').dataset.failed='true';});}
 let defeatArtRequested=false;
 function prepareDefeatArt(){if(defeatArtRequested)return;defeatArtRequested=true;const image=$('defeat-image');image.src='./assets/optimized/back-nine-run-down-v1.webp';image.decode().catch(()=>{$('defeat-tableau').dataset.failed='true';});}
const opening=createOpeningStory({advanceKeys:()=>[bindings.interact,'Enter','Space'],slides:BACK_NINE_SLIDES,storageKey:'rough-cut.back-nine-opening.v1',header:'THE BACK NINE',replayHint:'Replay it from the chase guide or pause menu.',
 reducedMotion:()=>settings.reducedMotion??reducedMotion.matches,captions:()=>settings.subtitles!==false,
 toggleFullscreen:()=>{if(document.fullscreenElement)document.exitFullscreen();else $('game-shell').requestFullscreen?.();},
 onGesture:()=>{if(navigator.userActivation?.hasBeenActive){audio.start();audio.intro(openingSlide,openingActive&&!document.hidden,settings);}},
 onSlide:(_slide,index)=>{openingSlide=index;audio.intro(index,true,settings);},
 finish:()=>{openingActive=false;if(run.mode==='briefing')prepareBriefArt();audio.intro(openingSlide,false,settings);keys.clear();touch.clear();pendingVehicleToggle=false;accumulator=0;last=performance.now();uiMode='';paintUI();prepareCourse();if(ready)$('primary').focus({preventScroll:true});},
});
// On a hardware renderer the course is prepared behind the story, so the
// briefing is ready when the last slide closes. Software rendering keeps the
// story smooth and prepares afterwards, as before.
function showOpening(){if(openingActive)return;openingActive=true;prefetchBackNineCourse();if(!software&&!ready)setTimeout(()=>{if(openingActive)prepareCourse();},1200);keys.clear();touch.clear();pendingVehicleToggle=false;setHidden('panel',true);setHidden('defeat-tableau',true);$('panel').dataset.defeat='false';setHidden('hud',true);setHidden('touch',true);$('dread').style.opacity='0';opening.open();}
function freshRound(){Object.assign(carried,{carriedSeconds:0,carriedCalls:0,retries:0});summary=null;run=createRun(0,0,nextVariationSeed(run.variation.seed));events=0;pendingVehicleToggle=false;save();world?.resetCamera();uiMode='';needsDraw=true;if(!opening.shouldSkip())showOpening();else{paintUI();prepareCourse();}}
function save(){if(run.mode==='complete'){RCProgression.complete('back-nine');{const u=new URL(location.href);u.searchParams.delete('from');u.searchParams.delete('replay');if(u.href!==location.href)history.replaceState(null,'',u);}}const prev=read(SAVE),completed=run.mode==='complete'||prev.completed===true,collected=(((Number.isInteger(prev.collected)?prev.collected:0)|(run.story?.collected||0))&3),escape=run.mode==='complete'?run.escape:(completed?prev.escape||null:null);if(!writeRecord(SAVE,{version:2,variationSeed:run.variation.seed,completed,unlocked:true,collected,escape})){run.message='Browser storage is unavailable. This attempt can still be played.';run.messageTime=4;}}
function input(){
 const pad=navigator.getGamepads?.()?.find?.(p=>p?.connected),pressed=i=>!!pad?.buttons[i]?.pressed;
 const deadzone=chaseDeadzone(settings.stickDeadzone),stickX=chaseStickAxis(pad?.axes[0],deadzone),stickY=chaseStickAxis(pad?.axes[1],deadzone);
 const steer=(down('move_right')||keys.has('ArrowRight')||touch.has('right')?1:0)-(down('move_left')||keys.has('ArrowLeft')||touch.has('left')?1:0);
 const gas=down('move_up')||keys.has('ArrowUp')||touch.has('gas'),reverse=down('move_down')||keys.has('ArrowDown')||touch.has('reverse');
 const wasMenu=!openingActive&&['briefing','paused','caught','complete'].includes(run.mode);
 if(openingActive)gamepadMenu.update(pad,false);
 if(run.mode==='dying'){gamepadMenu.update(pad,false);gamepadButtons=pad?pad.buttons.map(b=>b.pressed):[];pendingVehicleToggle=false;return {};}
 if(pad){
  if(pad.buttons.some(b=>b.pressed)||pad.axes.some(v=>Math.abs(v)>deadzone)){inputMethod='gamepad';if(!document.hidden)foreground=true;}
  if(openingActive){if((pressed(0)&&!gamepadButtons[0])||(pressed(15)&&!gamepadButtons[15]))opening.action('next');else if(pressed(14)&&!gamepadButtons[14])opening.action('back');else if((pressed(1)&&!gamepadButtons[1])||(pressed(9)&&!gamepadButtons[9]))opening.action('skip');gamepadButtons=pad.buttons.map(b=>b.pressed);pendingVehicleToggle=false;return {};}
 }
 const padToggle=!wasMenu&&!openingActive&&!photo.active&&run.mode==='driving'&&pressed(3)&&!gamepadButtons[3];
 const menuConsumed=gamepadMenu.update(pad,!openingActive&&!photo.active&&['briefing','paused','caught','complete'].includes(run.mode));
 gamepadButtons=pad?pad.buttons.map(b=>b.pressed):[];
 if(wasMenu||menuConsumed){pendingVehicleToggle=false;return {};}
 const toggleVehicle=pendingVehicleToggle||padToggle;pendingVehicleToggle=false;
 return {steer:clamp(steer+stickX,-1,1),throttle:clamp(Number(gas)-Number(reverse)+(pad?.buttons[7]?.value||0)-(pad?.buttons[6]?.value||0)+(run.foot?-stickY:0),-1,1),brake:down('brake')||touch.has('brake')||pressed(1),use:down('interact')||touch.has('brake')||pressed(0),explicitUse:down('interact')||(!!run.foot&&touch.has('brake'))||pressed(0),toggleVehicle,rear:down('look_back')||touch.has('rear')||pressed(11)};
}
// No checkpoints on Standard and Hard: a retry starts at the shed. On Relaxed
// the default retry begins at the last relay reached (a fresh cart, that
// relay's crew log and charger as they were left, Joe close behind) and
// `fromShed` restarts the whole run. Nothing
// about a retry point is stored: a reload still begins at the shed.
// Screen changes go through the shared curtain; under automation (mode 'off') they stay immediate.
const screens=()=>window.RCTransitions&&RCTransitions.mode()!=='off'?RCTransitions:null;let screenBusy=false;
function retry(fromShed=false){if(openingActive||!ready||run.mode!=='caught'||screenBusy)return;const T=screens();
 if(T){screenBusy=true;T.dip(()=>{screenBusy=false;retryNow(fromShed);world.arrive?.();},{caption:!fromShed&&relayRetry()?'Back at the relay':'Back at the first tee'}).finally(()=>{screenBusy=false;});return;}
 retryNow(fromShed);}
function retryNow(fromShed=false){if(openingActive||!ready||run.mode!=='caught')return;const relay=!fromShed&&relayRetry();
 if(relay){carried.carriedSeconds+=run.time;carried.carriedCalls+=run.experience?.nearMiss?.serial||0;carried.retries++;}else Object.assign(carried,{carriedSeconds:0,carriedCalls:0,retries:0});
 run=relay?createRun(run.checkpoint,run.story.collected,nextVariationSeed(run.variation.seed),run.utility?.choices):createRun(0,0,nextVariationSeed(run.variation.seed));events=0;summary=null;world.resetCamera();enterPlay();}
function primary(){if(openingActive||!ready||run.mode==='sealing'||run.mode==='dying'||screenBusy)return;if(!document.hidden)foreground=true;audio.start();if(run.mode==='caught'){retry();return;}if(run.mode==='complete'){(window.RCTransitions?.leave||(u=>location.assign(u)))(finalCutLink.link.href);return;}
 // The briefing or pause card fades away before play takes over.
 const T=screens();if(T){const starting=run.mode==='briefing';screenBusy=true;T.conceal($('panel'),starting?undefined:150).then(()=>{screenBusy=false;if(starting)world.arrive?.();enterPlay();});return;}
 enterPlay();}
function enterPlay(){if(run.mode==='briefing')applyDifficulty(run,settings.difficulty);run.mode=run.mode==='paused'?pausedMode:'driving';keys.clear();touch.clear();pendingVehicleToggle=false;chaseControls.reset();save();uiMode='';$('game').focus();paintUI();}
function togglePause(){if(!ready||run.mode==='dying'||screenBusy)return;if(run.mode==='paused'&&screens()){primary();return;}if(['driving','sealing'].includes(run.mode)){pausedMode=run.mode;run.mode='paused';keys.clear();touch.clear();pendingVehicleToggle=false;chaseControls.reset();}else if(run.mode==='paused')run.mode=pausedMode;audio.update(run,run.mode==='driving'||run.mode==='sealing'||run.mode==='dying'||run.mode==='complete'&&run.finale.tail>0);uiMode='';paintUI();}
const gamepadMenu=createDOMGamepadMenu({root:$('panel'),onStart:()=>{if(!openingActive&&run.mode!=='dying')togglePause();},onBack:()=>{if(run.mode==='paused')togglePause();},onDisconnect:()=>{if(inputMethod==='gamepad'&&['driving','sealing'].includes(run.mode))togglePause();}});
$('primary').addEventListener('click',primary);$('pause').addEventListener('click',togglePause);$('restart').addEventListener('click',()=>{if(screenBusy)return;if(run.mode==='caught')retry(true);else{const T=screens();if(T)T.dip(freshRound,{caption:'Back at the first tee'});else freshRound();}});$('photo-mode').addEventListener('click',()=>{if(ready&&run.mode==='paused')photo.toggle();});$('replay-story').addEventListener('click',showOpening);
$('playtest-feedback').addEventListener('click',()=>{if(!playtestMode||run.mode==='dying')return;if(['driving','sealing'].includes(run.mode))togglePause();const stored=writeRecord('rough-cut.back-nine.playtest-snapshot.v1',{capturedAt:new Date().toISOString(),build:'20261112-experience',run:JSON.parse(window.render_game_to_text())});window.open('./back-nine-playtest.html'+(stored?'':'?snapshot=none'),'_blank','noopener');});
$('review-guide').addEventListener('click',()=>{guideReview=!guideReview;paintUI();$('panel-content').scrollTop=0;});
$('panel').addEventListener('keydown',event=>{if(event.key!=='Tab'||openingActive)return;const items=[...$('panel').querySelectorAll('button:not(:disabled),a,input,summary')].filter(e=>e.getClientRects().length);if(!items.length)return;const first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}});
$('sound').addEventListener('click',()=>{audio.start();campaignUI.set('muted',!settings.muted);});$('sound').setAttribute('aria-label','Toggle sound for all chapters');
for(const b of driveButtons.values()){b.addEventListener('pointerdown',e=>{e.preventDefault();if(!document.hidden)foreground=true;if(b.dataset.drive==='vehicle'){pendingVehicleToggle=true;return;}b.setPointerCapture(e.pointerId);touch.add(b.dataset.drive);});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>touch.delete(b.dataset.drive));}
window.addEventListener('keydown',e=>{if(!document.hidden)foreground=true;if(openingActive||e.code!=='Escape'&&e.target?.closest?.('input,select,textarea,summary'))return;if(run.mode==='dying'){if(e.code==='KeyF'&&!e.repeat){if(document.fullscreenElement)document.exitFullscreen();else $('game-shell').requestFullscreen?.();}e.preventDefault();return;}inputMethod='keyboard';if(e.target?.closest?.('button,a')&&['Enter','Space'].includes(e.code))return;if(e.code==='KeyF'){e.preventDefault();if(document.fullscreenElement)document.exitFullscreen();else $('game-shell').requestFullscreen?.();return;}if(e.code==='Escape'){e.preventDefault();if(!e.repeat)togglePause();return;}if(e.code==='KeyP'&&run.mode==='paused'&&ready&&!Object.values(bindings).includes('KeyP')){e.preventDefault();if(!e.repeat)photo.toggle();return;}if((e.code===bindings.interact||e.code==='Enter'||e.code==='Space')&&run.mode!=='driving'&&run.mode!=='sealing'){e.preventDefault();if(!e.repeat)primary();return;}if(e.code==='KeyR'&&run.mode==='caught'){primary();return;}if(e.code==='KeyC'&&run.mode==='driving'&&!Object.values(bindings).includes('KeyC')){e.preventDefault();if(!e.repeat)pendingVehicleToggle=true;return;}if([...Object.values(bindings),'ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();keys.add(e.code);}});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('focus',()=>{foreground=true;if(openingActive)audio.intro(openingSlide,true,settings);});window.addEventListener('blur',()=>{foreground=false;if(openingActive)audio.intro(openingSlide,false,settings);else audio.update(run,false);keys.clear();touch.clear();pendingVehicleToggle=false;if(['driving','sealing'].includes(run.mode))togglePause();});document.addEventListener('visibilitychange',()=>{if(openingActive)audio.intro(openingSlide,!document.hidden,settings);else if(document.hidden)audio.update(run,false);if(document.hidden&&['driving','sealing'].includes(run.mode))togglePause();last=performance.now();accumulator=0;});
function simulate(dt){if(openingActive){input();return;}if(!ready||document.hidden||!foreground)return;const controls={...input(),...chaseControls.sample(dt)};updateRun(run,controls,dt);joeReactions.observe(run);if(events<run.events.length){for(const id of discoveriesIn(run,events))markFound('back-nine',id);for(const event of run.events.slice(events)){if(event.type==='complete')finishSummary();if(event.type==='checkpoint'||event.type==='complete'||event.type==='crew-log'||event.type==='utility-choice')save();}events=run.events.length;}
 const actor=chaseActor(run),gap=distance(actor,run.joe),hold=run.mode==='driving'?holdState(run):{available:false,ratio:0,label:''},sealing=run.mode==='sealing'&&!run.finale?.latched;
 const rearBearing=Math.cos(Math.atan2(run.joe.x-actor.x,run.joe.y-actor.y)-(actor.yaw+Math.PI));
 let wreckHits=0;if(run.foot)for(let i=0;i<run.events.length;i++)if(run.events[i].type==='wreck-struck')wreckHits++;
 campaignDread.update({
  run,time:run.time,dt,live:run.mode==='driving'||run.mode==='sealing',reducedMotion:settings.reducedMotion??reducedMotion.matches,
  objectiveRatio:(run.checkpoint||0)/2,baseTension:run.tension?.intensity||0,
  danger:run.joe.ram?.phase!=='none'||run.hunt?.phase==='commit_warning'||gap<18,
  rearActive:!!run.lookBack,joeVisibleRear:!!run.lookBack&&gap<62&&rearBearing>.32&&(run.joe.seenAge<.35||gap<38),joeDistance:gap,
  joeCommitment:(run.joe.ram?.phase==='lineup'||run.joe.ram?.footCharge>0||run.tension?.phase==='surge'||run.hunt?.phase==='commit_warning')?'locked':(run.joe.speed>6&&gap<42)?'closing':'stalking',
  holdActive:sealing||hold.ratio>0,holdProgress:sealing?clamp(run.finale?.progress||0,0,1):(hold.ratio||0),holdId:sealing?'garage-seal':(hold.label||'station'),
  nearMissSerial:(run.experience?.nearMiss?.serial||0)+wreckHits,
  closePassActive:(run.hunt?.commit?.passes||0)>0&&gap<9,
 });
 audio.setDread?.(campaignDread.state);
 audio.update(run,run.mode==='driving'||run.mode==='sealing'||run.mode==='dying'||run.mode==='complete'&&run.finale.tail>0);}
function finishSummary(){const stats=runStats(run,carried),result=recordRun('back-nine',stats);summary=summaryRows(stats,result,{total:DISCOVERIES.length,found:foundIn('back-nine').length});}
function bestLine(){const record=chapterRecord('back-nine'),found=Array.isArray(record.found)?record.found.length:0;if(!record.best&&!found)return '';
 return [record.best?`Best escape ${formatSeconds(record.best.seconds)}${record.best.difficulty!=='standard'?' on '+record.best.difficulty:''}`:'',`${found} of ${DISCOVERIES.length} discoveries`,record.runs?`${record.runs} ${record.runs===1?'escape':'escapes'}`:''].filter(Boolean).join(' · ');}
function paintHold(driving){const hold=driving&&run.mode==='driving'?holdState(run):{available:false},ring=$('use-ring');setHidden('use-ring',!hold.available);if(!hold.available)return;
 const offset=String(Math.round(113.1*(1-hold.ratio)*10)/10),fill=$('use-ring-fill');if(fill.style.strokeDashoffset!==offset)fill.style.strokeDashoffset=offset;
 setText('use-ring-key',inputMethod==='gamepad'?'A':inputMethod==='touch'?'USE':keyLabel(bindings.interact));setText('use-ring-label',hold.ready||hold.ratio>0?hold.label:'Stop · '+hold.label);setData(ring,'active',hold.ratio>0);setData(ring,'ready',!!hold.ready);}
function paintUI(){
 window.RCChapterLaunch.update(run.mode,ready);
 if(openingActive)return;
 setText('sound',settings.muted?'Sound off':'Sound on');
 $('replay-story').disabled=!ready;
 if(run.mode!=='paused')guideReview=false;
 setData($('panel'),'guide',run.mode==='briefing'||guideReview);
 if(run.mode==='briefing'&&(ready||run.checkpoint>0||opening.shouldSkip()))prepareBriefArt();
 setHidden('playtest-feedback',!playtestMode||!['paused','caught','complete'].includes(run.mode));
 setHidden('brief-art',run.mode!=='briefing');setHidden('chapter-caption',run.mode!=='briefing');setHidden('review-guide',run.mode!=='paused');
 if($('review-guide').getAttribute('aria-expanded')!==String(guideReview))$('review-guide').setAttribute('aria-expanded',String(guideReview));setText('review-guide',guideReview?'Close instructions':'Review instructions');
 const defeated=run.mode==='caught';
 if(run.mode==='dying'||defeated)prepareDefeatArt();
 setData($('panel'),'defeat',defeated);setData($('panel'),'complete',run.mode==='complete');setData($('game-shell'),'reduced',settings.reducedMotion??reducedMotion.matches);
 setHidden('defeat-tableau',!defeated);setHidden('defeat-dialogue',!defeated);setHidden('defeat-tip',!defeated);setHidden('defeat-review',!defeated);setHidden('chase-comfort',defeated||run.mode==='complete');setHidden('replay-story',defeated||run.mode==='complete');
 const briefKey=run.mode+':'+run.checkpoint+':'+inputMethod+':'+guideReview+':'+!!run.foot+':'+(run.cart.health<=0);
 if(briefKey!==briefSignature){briefSignature=briefKey;paintBackNineBrief(run,inputMethod,guideReview,bindings);setText('comfort-controls',backNineHint(inputMethod,!!run.foot,bindings)+'. The camera follows your heading.');}
 setHidden('story',run.mode==='briefing');setHidden('controls',true);
 if(!ready){setHidden('panel',false);return;}const player=chaseActor(run);
 // Pausing freezes the run: the last gameplay frame already shows it, so the
 // pause screen does not redraw the world (a late software frame read as motion).
 if(uiMode!==run.mode&&!(run.mode==='paused'&&['driving','sealing','dying'].includes(uiMode)))needsDraw=true;const driving=['driving','sealing','dying'].includes(run.mode),target=run.checkpoint<2?COURSE.checkpoints[run.checkpoint]:COURSE.finish;
 setClass(document.documentElement,'touch-mode',coarsePointer.matches);
 setHidden('hud',!driving);setHidden('pause',run.mode==='dying');setHidden('touch',run.mode!=='driving'||!coarsePointer.matches);setHidden('panel',driving);
 setText('objective',backNineInstruction(objective(run),inputMethod,bindings));setText('distance',`${Math.ceil(distance(player,target))} m · ${run.checkpoint}/2 relays online`);setText('speed',run.foot?'ON FOOT':`${speedMph(player.speed)} mph`);setText('integrity-label',run.cart.health<=0?'CART WRECKED':run.foot?'CART PARKED':cartCondition(run.cart.health).label);
 const health=Math.ceil(run.cart.health);if($('cart-health').value!==health)$('cart-health').value=health;setText('health-value',health+'%');setData($('integrity'),'condition',cartCondition(run.cart.health).stage);setClass($('integrity').parentElement,'low-health',health<=30);setClass(document.documentElement,'on-foot',!!run.foot);
 setText('hint',backNineHint(inputMethod,!!run.foot,bindings));paintHold(driving);
 setText('surface',run.foot?(player.speed>.2?'RUNNING':'KEEP MOVING'):{path:'CART PATH',rough:'ROUGH · JOE HAS THE ADVANTAGE',sand:'BUNKER · SLOW GOING',wet:'WET TURF · EASE THE STEERING'}[player.surface]);
 for(const [action,label]of [['gas',run.foot?'Run':'Drive'],['reverse',run.foot?'Back':'Reverse'],['brake',run.foot?'Use':'Brake']]){const button=driveButtons.get(action);if(button.textContent!==label)button.textContent=label;}
 const vehicleButton=driveButtons.get('vehicle');
 if(vehicleButton){const swap=swapCartCandidate(run),hideVehicle=run.cart.health<=0&&!canEnterCart(run);if(vehicleButton.hidden!==hideVehicle)vehicleButton.hidden=hideVehicle;if(!hideVehicle){const vLabel=run.foot?'Board':swap?'Swap':'Exit';if(vehicleButton.textContent!==vLabel)vehicleButton.textContent=vLabel;setData(vehicleButton,'ready',!run.foot||canEnterCart(run));}}

 setText('district',district(chaseActor(run).y));{const cm=run.story.collected|0,cc=((cm&1)+(cm>>1&1));setText('crew-count',`Crew logs ${cc}/2 · optional`);
  if(run.mode==='paused'){
   const done=(run.checkpoint>=1?1:0)+(run.checkpoint>=2?1:0)+(run.mode==='sealing'||run.mode==='complete'?1:0);
   const healthPct=Math.ceil(run.cart.health);
   const areaName=district(player.y);
   const joeDist=Math.max(1,Math.round(distance(player,run.joe)));
   window.RCGameTheme?.pauseDossier?.({
    checks:[
     {done:run.checkpoint>=1,active:run.checkpoint===0,stamp:'ONLINE'},
     {done:run.checkpoint>=2,active:run.checkpoint===1,stamp:'ONLINE'},
     {done:run.mode==='sealing'||run.mode==='complete',active:run.checkpoint>=2,badge:run.exitRelease?.released?'UNJAMMED':'',stamp:'SEALED'}
    ],
    cardRight:{active:Boolean(run.foot),stamp:run.cart.health<=0?'CART WRECKED':run.foot?'ON FOOT':''},
    propTag:{text:run.cart.health<=0?'0% · WRECKED':`CART ${healthPct}%`,warn:run.cart.health<=30||Boolean(run.foot)},
    objective:backNineInstruction(objective(run),inputMethod,bindings),
    status:`${done}/3 objectives · ${run.checkpoint}/2 relays online · ${run.cart.health<=0?'Cart wrecked':`Cart ${healthPct}%`} · Crew logs ${cc}/2`,
    threat:`Joe pursuing · ${joeDist}m · ${areaName}`
   });
  }
 }
 const effect=run.impact,edge=$('impact-edge'),edgeStrength=(driving||run.mode==='dying')&&effect.age<.62&&!settings.reducedMotion?Math.sin(Math.min(1,effect.age/.045)*Math.PI/2)*Math.exp(-effect.age*6)*effect.strength*chaseControls.prefs.flash*.7:0;const opacity=String(Math.round(edgeStrength*1000)/1000);if(edge.style.opacity!==opacity)edge.style.opacity=opacity;if(edgeStrength>0){const impactX=`${Math.round(-(effect.side||0)*28)}px`;if(edge.style.getPropertyValue('--impact-x')!==impactX)edge.style.setProperty('--impact-x',impactX);}
 const struck=driving&&run.impact.age<1.1;setClass($('integrity').parentElement,'impact',struck);
 if(struck&&announcedImpact!==run.impact){announcedImpact=run.impact;setText('status',run.impact.damaged?`Cart hit. ${Math.ceil(run.cart.health)} percent health remaining.`:'Vehicle impact.');}
 const t=run.tension||{},reduced=settings.reducedMotion??reducedMotion.matches,dreadLevel=clamp(Math.max(t.intensity||0,campaignDread.state.effectiveDread)+campaignDread.state.adrenalineSurge*.18,0,1);
 {const dreadEl=$('dread'),dreadOp=driving?String(reduced?(dreadLevel>.5?.18:0):Math.round(dreadLevel*550)/1000):'0';if(dreadEl.style.opacity!==dreadOp)dreadEl.style.opacity=dreadOp;}
 const joeDistance=distance(player,run.joe);
 const messages=driving?chaseMessages(run,{routeHints:chaseControls.prefs.routeHints,soundCaptions:settings.soundCaptions,coarse:coarsePointer.matches,method:inputMethod,bindings,dread:campaignDread.state}):{banner:'',sound:'',dialogue:''};
 const hidingSlot=joeReactions.hidingLine(run)&&['cruise','search'].includes(run.encounter?.owner)&&!['opening','gather'].includes(run.pressure?.phase);
 const reactionBlocked=!!world?.staffSightingActive?.()||!(encounterAllows(run,'dialogue')||hidingSlot)||!!messages.banner||messages.soundUrgent||struck||joeDistance<18||joeDistance>85||run.grace>0||run.story.near>=0||run.joe.ram.phase!=='none'||['windup','surge'].includes(t.phase);
 const spoken=chatter(run,()=>joeReactions.caption(run)||(encounterAllows(run,'dialogue-start')?variedJoeCaption(run,messages.dialogue):''),{blocked:reactionBlocked,enabled:true,canStart:(encounterAllows(run,'dialogue-start')||hidingSlot)&&dialogueApproachClear(run)}),dialogue=settings.subtitles?spoken:'';
 if(run.mode==='driving'||run.mode==='sealing'){if(spoken!==voicedCaption){voicedCaption=spoken;if(/^JOE:/.test(spoken))joeVoice.say(spoken,mowerSoundPlacement(run,voicePlacement));else joeVoice.stop();}else if(spoken)joeVoice.updateSpatial(mowerSoundPlacement(run,voicePlacement));}
 else if(voicedCaption){voicedCaption='';joeVoice.stop();}
 setText('caption',messages.banner||dialogue);setText('sound-caption',messages.sound);
 setData($('game-shell'),'message',!!messages.banner||!!dialogue);
 setData($('game-shell'),'ejecting',run.mode==='driving'&&!!run.foot?.ejection&&run.time-run.foot.ejection.at<1.18);
 if(run.mode==='driving'&&run.joe.ram.phase==='lineup'){const key=run.joe.ram.cycles;if(key!==announcedRam){announcedRam=key;setText('status',messages.banner);}}
 if(run.death){setText('status','Run down by Joe.');setText('hint','');setText('speed','RUN DOWN');setText('surface','');}
 finalCutLink.update(run.mode==='complete');setHidden('primary',run.mode==='complete');if(uiMode===run.mode)return;uiMode=run.mode;joeVoice.stop();setHidden('loading',true);setHidden('load-progress',true);setHidden('load-art',true);setHidden('loading-art',run.mode!=='briefing');const relay=run.mode==='caught'&&relayRetry();setHidden('restart',run.mode!=='paused'&&!relay);setText('restart',relay?'Restart from the shed':'Restart level');setHidden('photo-mode',run.mode!=='paused');
 {const best=['briefing','paused'].includes(run.mode)?bestLine():'';setText('run-best',best);setHidden('run-best',!best);}
 if(run.mode==='complete'){const record=chapterRecord('back-nine');renderSummary($('run-summary'),summary||[['Best',record.best?formatSeconds(record.best.seconds):'Not recorded'],['Escapes',String(record.runs|0)],['Discoveries',`${foundIn('back-nine').length} of ${DISCOVERIES.length}`]]);}setHidden('run-summary',run.mode!=='complete');$('panel-content').scrollTop=0;$('panel').scrollTop=0;
 const ending=escapeCopy(run.escape);
 setHidden('escape-record',run.mode!=='complete');if(run.mode==='complete')setText('escape-record',ending.detail);
 const copy={briefing:['ROUGH CUT · CHAPTER 02','The Back Nine',chaseBrief(run),'Begin chapter'],sealing:['INSIDE THE GARAGE','Closing the shutter','You are inside. The engine is still outside.','Closing…'],paused:['CHASE PAUSED','Chase paused','You and Joe are stopped. Continue when you are ready.','Resume escape'],caught:['THE BACK NINE · DELIVERY BLOCKED','Sprint terminated','Run down by Joe’s industrial mower.',relay?'Retry from the last relay':'Restart from the shed'],complete:['THE BACK NINE · SURVIVED',ending.title,ending.story,'Continue to the Final Cut']}[run.mode];
 window.RCGameTheme.recordText($('field-log'),journalText(run));setHidden('field-log',!['paused','complete'].includes(run.mode)||!run.story.collected);
 setText('checkpoint-note',defeated?(relay?`Relaxed: retry starts at the ${run.checkpoint===2?'night-range':'maintenance'} relay with a fresh cart and Joe close behind. `:difficultyOf(settings.difficulty).checkpoints?'Relaxed: no relay reached yet. Retry starts at the shed with a fresh cart. ':'No checkpoints. Retry starts at the shed with a fresh cart and both relays offline. ')+keyLabel(bindings.interact)+' / R also retries.':run.mode==='complete'?'The garage is secure. Continue to the championship grounds.':run.mode==='paused'?'The chase is paused. Resume when ready. Restart begins again at the shed.':difficultyOf(settings.difficulty).checkpoints?'Time waits until you begin. Relaxed: relays power the exit, and a retry starts at the last relay you reconnected.':'Time waits until you begin. Relays power the exit; death restarts the whole run.');
 if(defeated){
  const review=pickDefeat(run,{nearExit:distance(player,COURSE.finish)<60,onFoot:!!run.foot,shortcut:!!run.hunt.choiceMask||run.events.some(e=>e.type==='shortcut'||e.type==='gate-unlatched'),damage:run.cart.hits>0,objectives:run.checkpoint>0});
  setText('defeat-line',`“${review.lines[0]}\n${review.lines[1]}”`);joeVoice.say(review.lines);
  const failure=run.failure||captureFailure(run);setText('defeat-tip',failure.advice);setText('story',failure.cause);copy[2]=failure.cause;
  setText('defeat-review',`NEXT ACTION // ${failure.advice}\n${relay?'RETRY FROM THE RELAY':'RESTART FROM THE SHED'} // ${run.checkpoint}/2 relays reached this attempt · ${Math.ceil(distance(chaseActor(run),COURSE.finish))} m from the garage`);keys.clear();touch.clear();chaseControls.reset();$('primary').focus({preventScroll:true});}
 if(copy){setText('eyebrow',copy[0]);setText('title',copy[1]);setText('story',copy[2]);setText('primary',copy[3]);setText('status',copy[1]+'. '+copy[2]);if(['briefing','paused','complete'].includes(run.mode))(run.mode==='complete'?finalCutLink.link:$('primary')).focus({preventScroll:true});}
}
function busy(){if(!fence)return false;const status=gl.clientWaitSync(fence,0,0);if(status===gl.TIMEOUT_EXPIRED)return true;gl.deleteSync(fence);fence=null;const ms=performance.now()-renderStarted;audio.presentRunner(run,pendingFootContacts,foreground&&!document.hidden&&!openingActive);pendingFootContacts=[];if(software)budget.observe(ms);times.push(ms);if(times.length>120)times.shift();return false;}
async function whenPresented(){while(busy())await new Promise(r=>setTimeout(r,8));}
function targetRenderSize(){
 const displayScale=software?1:Math.min(2,Math.max(1,Math.ceil(shellClientWidth/16)*16/1280));
 const scale=software?Math.min(budget.scale(),prefs.resolution||1):displayScale*Math.min(1,prefs.resolution||1)*quality.preset.resolution;
 return {w:Math.round(1280*scale),h:Math.round(720*scale)};
}
function render(paint=true){const frameStarted=performance.now();if(openingActive)return;
 // Keep HUD effects in step with presented software frames. Updating opacity
 // while the GPU is busy queues full-stage compositor work ahead of the next
 // world frame. Menu/mode changes still paint immediately, including pause.
 const deferUI=ready&&['driving','sealing','dying'].includes(run.mode)&&uiMode===run.mode;
 if(paint&&!deferUI)paintUI();if(!ready||document.hidden||!foreground||(run.mode!=='driving'&&run.mode!=='sealing'&&run.mode!=='dying'&&!needsDraw)){if(ready&&!document.hidden&&foreground)busy();presentationWake.cancel();return;}
 // RAF still owns input and fixed-step simulation. A software frame that
 // finishes between display ticks can present promptly instead of idling for
 // another whole tick. Keep one GPU frame in flight and the existing 60 Hz cap.
 if(software&&!manual){const wait=1000/60-(performance.now()-renderStarted);if(wait>0){presentationWake.request(wait);return;}}
 if(busy()){presentationWake.request();return;}presentationWake.cancel();if(deferUI)paintUI();needsDraw=false;
 // Native desktop rendering follows the displayed stage up to 1440p. Pixel
 // artwork stays nearest-filtered; a large monitor no longer enlarges a 720p
 // scene. Keep the measured software budget and explicit quality preference.
 const {w,h}=targetRenderSize();if($('game').width!==w||$('game').height!==h)renderer.setSize(w,h,false);
 if(world.camera.aspect!==canvasAspect){world.camera.aspect=canvasAspect;world.camera.updateProjectionMatrix();}
 // The existing quality budget covers the complete presented frame. Starting
 // after update hid culling, animation and UI costs from the 60 ms target.
 renderStarted=frameStarted;
 const gameplay=['driving','sealing','dying'].includes(run.mode);
 if(!photo.active)world.update(run,{rear:run.lookBack,reducedMotion:settings.reducedMotion??reducedMotion.matches,shake:chaseControls.prefs.shake,flash:chaseControls.prefs.flash,pulse:audio.pulse()});pendingFootContacts=world.drainRunnerContacts();world.draw();frames++;
 if(gameplay){rumbleFeedback(run,firstPad(),pendingFootContacts);if(!manual&&!software&&lastGameplayFrame)quality.frame(frameStarted-lastGameplayFrame);lastGameplayFrame=frameStarted;}else{lastGameplayFrame=0;if(run.mode!=='complete')rumble.stop();}
 if(software||manual){if(fence)gl.deleteSync(fence);fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();}else{audio.presentRunner(run,pendingFootContacts,foreground&&!document.hidden&&!openingActive);pendingFootContacts=[];}}
window.addEventListener('resize',()=>{needsDraw=true;});
window.addEventListener('fullscreenchange',()=>{needsDraw=true;});
window.advanceTime=async milliseconds=>{manual=true;presentationWake.cancel();const n=Math.max(1,Math.round(milliseconds/(1000/60)));for(let i=0;i<n;i++)simulate(1/60);await whenPresented();render();await whenPresented();};
window.render_game_to_text=()=>JSON.stringify({mode:openingActive?'back_nine_opening_story':'back_nine_'+run.mode,openingStory:opening.snapshot(),inputMethod,level:2,route:'shed',variation:{...run.variation},ready,coordinateSystem:'Metres; +y toward clubhouse, x across fairway; yaw 0 faces +y.',objective:backNineInstruction(objective(run),inputMethod,bindings),checkpoint:run.checkpoint,campaign:{...settings},comfort:{...chaseControls.prefs,motionBlur:false,soundCaptions:settings.soundCaptions,subtitles:settings.subtitles},messages:{banner:$('caption').textContent,sound:$('sound-caption').textContent},experience:run.experience,dread:campaignDread.stats(),tactics:run.tactics,exitRelease:run.exitRelease,encounter:{...run.encounter},departure:{...run.departure},service:run.service,utility:run.utility,ramDamageMultiplier:Math.round(ramDamageScale(run)*100)/100,routeChoices:COURSE.decisions.map(d=>({id:d.id,gate:d.gate,foot:d.foot})),pressure:{...run.pressure},panic:{...run.panic},story:{...run.story,district:district(chaseActor(run).y)},speedDisplay:run.foot?{value:Math.round(run.foot.speed*10)/10,unit:'m/s'}:{value:speedMph(run.cart.speed),unit:'mph'},travel:run.foot?'on_foot':'cart',canBoardCart:canEnterCart(run),cart:{...run.cart},death:run.death,failure:run.failure,escape:run.escape,player:{...chaseActor(run)},joe:{senses:run.joe.senses,seenAge:run.joe.seenAge,ram:{...run.joe.ram},x:run.joe.x,y:run.joe.y,yaw:run.joe.yaw,speed:run.joe.speed,mode:run.joe.mode,lastSeen:run.joe.lastSeen,routePoints:run.joe.route.length,plans:run.joe.plans,expanded:run.joe.expanded},seconds:run.time,finishHold:run.finishHold,hunt:{...run.hunt},decoys:{...run.decoys},courseFX:run.courseFX,destruction:run.destruction,wreck:run.wreck,finale:{...run.finale},tension:{...run.tension},audio:audio.stats(),navigation:navigationStats(),graphics:{software,gpu,frames,resolution:[$('game').width,$('game').height],...world?.stats(),completionAverage:times.length?times.reduce((a,b)=>a+b,0)/times.length:0,completionP95:[...times].sort((a,b)=>a-b)[Math.min(times.length-1,Math.floor(times.length*.95))]||0,budget:budget.stats()},bindings:{...bindings},controls:backNineControls(inputMethod,!!run.foot,bindings),polish:{quality:{choice:quality.choice,level:quality.level,autoSteps:quality.autoSteps},difficulty:run.difficulty?.name||'standard',hold:holdState(run),photo:photo.active,rumble:rumble.stats,carried:{...carried},summary,relayRetry:relayRetry(),loading:loadStage.value}});
// Explicit development hook used only when the URL asks for it; normal runs
// expose observation/time stepping but no teleport or completion command.
if(new URLSearchParams(location.search).has('test'))window.__backNine={get world(){return world;},get run(){return run;},set run(v){run=v;events=v.events.length;world?.resetCamera();uiMode='';needsDraw=true;},simulate,render,whenPresented,COURSE};
import {createMenuFrameGate} from './menu-frame-gate.js';
import {prefetchBackNineCourse} from './back-nine-prefetch.js';
import {keyLabel} from './control-profiles.js';
import {createJoeVoice,joeMasterScale} from './joe-voice.js';
import {mowerSoundPlacement} from './chase-machine-sound.js';
const menuFrameDue=createMenuFrameGate();let idleUIKey='';
function frame(now){
 requestAnimationFrame(frame);
 const delta=Math.min(.1,(now-last)/1000);last=now;
 const active=!openingActive&&(['driving','sealing','dying'].includes(run.mode)||run.mode==='complete'&&run.finale.tail>0);
 if(!manual&&(ready||openingActive)&&menuFrameDue(now,active)){
  if(active){idleUIKey='';const stepDt=delta>.0152&&delta<.0182?1/60:delta;accumulator+=stepDt;
   // Hit-stop: a damaging ram holds the picture for a few hundredths of a
   // second. Wall-clock only: the held time is dropped, never simulated
   // differently, and scripted stepping (advanceTime) bypasses it.
   if(now<hitStopUntil)accumulator=0;
   let steps=0;while(accumulator>=1/60-1e-6&&steps++<6){simulate(1/60);accumulator=Math.max(0,accumulator-1/60);}
   if(hitStopRun!==run){hitStopRun=run;hitStopSerial=run.impact.serial;}else if(run.impact.serial!==hitStopSerial){hitStopSerial=run.impact.serial;if(run.impact.damaged&&run.impact.age<.06&&run.mode==='driving'&&!(settings.reducedMotion??reducedMotion.matches))hitStopUntil=now+(35+50*Math.min(1,run.impact.strength||0))*chaseControls.prefs.shake;}
   render();}
  else{accumulator=0;input();const key=JSON.stringify([run.mode,run.checkpoint,inputMethod,guideReview,ready,settings,chaseControls.prefs]);
   if(!openingActive&&(needsDraw||key!==idleUIKey)){idleUIKey=key;render();}else if(!openingActive)busy();
  }
 }
}requestAnimationFrame(frame);
async function prepareCourse(){if(ready||preparePromise)return preparePromise;preparePromise=(async()=>{try{const loadTimer=setInterval(()=>{loadStage.value=loadingFraction(loadStage.message,loadStage.value,(performance.now()-loadStage.at)/1000);const bar=$('load-progress'),v=Math.round(loadStage.value*100);if(bar.value!==v)bar.value=v;window.RCChapterLaunch?.progress?.(loadStage.value);},120);
 try{world=await createChaseScene(renderer,software,message=>{setText('loading',message);loadStage.message=message;loadStage.at=performance.now();});}finally{clearInterval(loadTimer);}$('load-progress').value=100;window.RCChapterLaunch?.progress?.(1);applyQuality();const {w,h}=targetRenderSize();renderer.setSize(w,h,false);if(!software)await world.finish?.warmAsync?.(w,h);world.draw();fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();renderStarted=performance.now();await whenPresented();ready=true;$('primary').disabled=false;paintUI();render();}catch(error){setText('loading',error.message);setText('title','Could not prepare the chase');setText('primary','Reload level');$('primary').disabled=false;$('primary').onclick=()=>location.reload();console.error(error);}})();return preparePromise;}
paintUI();if(run.mode==='briefing'&&run.checkpoint===0&&!opening.shouldSkip())showOpening();else prepareCourse();
window.addEventListener('pointerdown',e=>{if(!document.hidden)foreground=true;inputMethod=e.pointerType==='touch'?'touch':'keyboard';});
window.addEventListener('pagehide',()=>{presentationWake.cancel();audio.stop();world?.dispose();renderer.dispose();});


