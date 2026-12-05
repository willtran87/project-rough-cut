import {createGamepadSession} from './gamepad-session.js';
import {createSlideStage} from './story-slides.js?v=20261205-imports';

const art=name=>'./assets/optimized/final-cut-story/'+name+'.webp';
export const FINAL_CUT_ART={splash:art('01-final-review'),loss:art('04-caught'),win:art('06-public-road')};
export const FINAL_CUT_STORIES={
 intro:[
  {id:'01-final-review',kicker:'CHAMPIONSHIP GROUNDS · THE EIGHTEENTH',title:'One final review',lines:['You made it through Joe’s pilot. Beyond this last hole, the public road is open.','The stands are empty and the floodlight towers stand dark above the eighteenth. Out on the east apron, Joe is already seated in the tournament machine.'],alt:'Joe waits in the darkened cab of an enormous industrial reel mower on the eighteenth fairway.',sound:'Cold night wind crosses the dark stadium. Metal ticks across the quiet fairway.'},
  {id:'02-joe-review',kicker:'JOE · COURSE CONTROL',title:'“We’re nearly finished.”',lines:['He waits in the dark with the same patient stillness he used at your desk.','Key the ROUND post when you are ready. Once the floodlights strike, his triple cutting banks will claim the grass.'],alt:'Joe gives a controlled half-smile from the mower cab, one hand on the wheel and the other at the hydraulic controls.',sound:'An amber relay hums on the overlook rail. Across the dark grass, steel waits.'},
  {id:'03-load-limit',kicker:'THE COURSE HAS A FAULT',title:'Something he cannot force',lines:['A bypass in the Pump Shelter pressurizes two Fairway Hydrants feeding the low Nursery Swale. The old maintenance warning is simple: no heavy equipment on saturated turf.','Prime the pump, then bait Joe into smashing both glowing hydrants to shear off his cutting wings and permanently flood the swale—so the sinkhole swallows his tractor.'],alt:'Inside a stone pump shelter, a red bypass valve feeds the low wet swale beside a raised dry bank and a distant pavilion bell.',sound:'Pressurized pipes thrum beneath the shelter. Reeds stir by the low swale.'},
 ],
 win:[
  {id:'05-ground-gives',kicker:'THE WEIGHT OF THE MACHINE',title:'The ground gives first',lines:['The reels bite. The tires turn. The flooded turf takes the weight and will not give it back.','For the first time tonight, Joe has no instruction to offer.'],alt:'The industrial mower sinks into flooded turf. Joe grips the wheel with a shocked, disbelieving expression as water arcs past the cab.',sound:'A burst manifold roars. Heavy diesel bogs down in the flooded mud.'},
  {id:'06-public-road',kicker:'OUTSIDE THE BOUNDARY',title:'Your shift is over',lines:['You reach the public road. Behind the fence, the machine is silent and Joe is finally out of reach.','At daybreak, the pilot is suspended and his course-control access is withdrawn. You hand in your badge.'],alt:'A discarded office badge lies on a safe public road. Beyond the closed fence, the mower is disabled in flooded turf and Joe stands far away.',sound:'The machine is silent. Cold dawn wind crosses the open road.'},
 ],
};

// Illustrations stay in DOM, outside the WebGL scene. At most the current and
// next frame are decoded. Advancement is deliberate; narration never times out.
export function createFinalCutStory({root,reduced,captions=()=>false,onOpen,onClose,onSlide,onGesture,fullscreen,useKey=()=>'KeyE'}){
 const key='rough-cut.final-cut-story.v1',read=()=>{try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}};
 const dialog=document.createElement('dialog');dialog.id='final-cut-story';dialog.tabIndex=-1;dialog.setAttribute('aria-labelledby','fc-story-title');
 dialog.innerHTML=`<div class="fc-story-layout"><header><span>ROUGH CUT <i>/</i> <b data-story-kind></b></span><button data-story="skip">Skip story</button></header><figure><div class="fc-story-image"></div><p class="fc-story-loading" role="status">Loading illustration…</p><button class="fc-story-retry" hidden>Retry illustration</button></figure><section class="fc-story-caption" aria-live="polite" aria-atomic="true"><small data-story-kicker></small><h2 id="fc-story-title"></h2><div class="fc-story-copy"><p></p><p></p></div><p class="fc-story-sound" hidden></p></section><footer><label class="fc-story-preference"><input type="checkbox"> Skip story on future rounds</label><span class="fc-story-ending-note">The road escape is saved.</span><nav aria-label="Cutscene controls"><button data-story="back">Back</button><span class="fc-story-count"></span><button data-story="next">Next →</button></nav></footer></div>`;
 root.append(dialog);
 window.RCLaunchScreens?.story(dialog,'final-cut');
 const image=dialog.querySelector('.fc-story-image'),loading=dialog.querySelector('.fc-story-loading'),retry=dialog.querySelector('.fc-story-retry'),next=dialog.querySelector('[data-story=next]'),back=dialog.querySelector('[data-story=back]'),check=dialog.querySelector('input'),sound=dialog.querySelector('.fc-story-sound');
 let kind='intro',index=0,generation=0,ready=false,finish=null,lastOutcome=null;
 // Picture loading and the crossfade between pictures are shared with the other chapters' stories (story-slides.js).
 const stage=createSlideStage({dialog,art:image,loading,underClass:'fc-story-under',heldStyle:'display:block;width:100%;height:100%',source:i=>slides()[i]&&{src:art(slides()[i].id),alt:slides()[i].alt}});
 const {hold,load}=stage,dropHeld=stage.drop,releaseHeld=stage.release;
 const padSession=createGamepadSession();let prevButtons=[],prevLeft=false,prevRight=false;
 function updateStoryPad(pad,active){
  const frame=padSession.update(pad,active);
  if(!frame.connected){prevButtons=[];prevLeft=prevRight=false;return false;}
  const b=frame.buttons,ax=pad.axes?.[0]||0,left=!!b[14]||ax<-.55,right=!!b[15]||ax>.55;
  if(frame.boundary||!frame.ready){prevButtons=b;prevLeft=left;prevRight=right;return active;}
  if(active){
   if((b[0]&&!prevButtons[0])||(right&&!prevRight))action('next');
   else if(left&&!prevLeft)action('back');
   else if((b[1]&&!prevButtons[1])||(b[9]&&!prevButtons[9]))action('skip');
  }
  prevButtons=b;prevLeft=left;prevRight=right;return active;
 }
 const slides=()=>FINAL_CUT_STORIES[kind];
 async function show(i){
  if(!dialog.open)return;index=Math.max(0,Math.min(slides().length-1,i));const token=++generation,s=slides()[index];ready=false;next.disabled=true;back.disabled=index===0;hold(()=>token===generation&&!ready);loading.hidden=false;retry.hidden=true;loading.textContent='Loading illustration…';
  stage.keep(index);
  dialog.dataset.kind=kind;dialog.dataset.slide=String(index);dialog.dataset.loading='true';
  dialog.style.setProperty('--rc-story-bg',`url("${art(s.id)}")`);dialog.querySelector('[data-story-kicker]').textContent=s.kicker;dialog.querySelector('h2').textContent=s.title;dialog.querySelectorAll('.fc-story-copy p').forEach((p,n)=>p.textContent=s.lines[n]);dialog.querySelector('.fc-story-count').textContent=`${index+1} / ${slides().length}`;next.textContent=index===slides().length-1?(kind==='intro'?'Review chapter →':'View your ending →'):'Next →';
  if(sound){sound.textContent=`[${s.sound}]`;sound.hidden=!captions();}
  onSlide?.(kind,index,s);
  dialog.focus({preventScroll:true});
  try{const img=await load(index);if(token!==generation||!dialog.open)return;img.removeAttribute('style');img.alt=s.alt;image.replaceChildren(img);loading.hidden=true;dialog.dataset.loading='false';ready=true;next.disabled=false;if(document.activeElement===dialog)next.focus({preventScroll:true});releaseHeld();load(index+1).catch(()=>{});}catch{if(token!==generation||!dialog.open)return;dropHeld();loading.textContent='Illustration unavailable. Retry, or continue with the story.';retry.hidden=false;next.disabled=false;}
 }
 function close(outcome='skipped',notify=true){if(!dialog.open)return;lastOutcome=outcome;generation++;dialog.close();dropHeld();image.replaceChildren();stage.clear();ready=false;onSlide?.(null,-1,null);const callback=finish;finish=null;if(notify){onClose();callback?.();}}
 function action(name){if(!dialog.open)return;onGesture();if(name==='skip')close();else if(name==='back'&&index>0)show(index-1);else if(name==='next'&&!next.disabled){if(index===slides().length-1)close('completed');else show(index+1);}}
 for(const b of dialog.querySelectorAll('[data-story]'))b.onclick=()=>action(b.dataset.story);
 retry.onclick=()=>{stage.forget(index);show(index);};check.onchange=()=>{try{localStorage.setItem(key,JSON.stringify({...read(),skipIntro:check.checked}));}catch{}};
 dialog.addEventListener('cancel',e=>{e.preventDefault();action('skip');});
 dialog.addEventListener('keydown',e=>{e.stopPropagation();if(e.repeat&&[useKey(),'Enter','Space','ArrowLeft','ArrowRight','Escape'].includes(e.code)){e.preventDefault();return;}if(e.code==='ArrowRight'){e.preventDefault();action('next');}else if(e.code==='ArrowLeft'){e.preventDefault();action('back');}else if(e.code==='Escape'){e.preventDefault();action('skip');}else if(e.code==='KeyF'){e.preventDefault();fullscreen();}else if(e.code===useKey()&&!e.repeat&&!e.target.closest('input')||['Enter','Space'].includes(e.code)&&!e.target.closest('button,input')){e.preventDefault();action('next');}});
 return {get active(){return dialog.open;},shouldSkip:()=>Boolean(read().skipIntro),open(name,done){if(dialog.open)return;kind=name;finish=done;stage.clear();check.checked=Boolean(read().skipIntro);dialog.querySelector('.fc-story-preference').hidden=kind!=='intro';dialog.querySelector('.fc-story-ending-note').hidden=kind!=='win';dialog.querySelector('[data-story-kind]').textContent=kind==='intro'?'THE FINAL CUT':'BEYOND THE BOUNDARY';dialog.dataset.reduced=String(reduced()||matchMedia('(prefers-reduced-motion:reduce)').matches);dialog.dataset.paused=String(document.hidden);onOpen();dialog.showModal();show(0);},action,close,updatePad:(pad)=>updateStoryPad(pad,dialog.open),snapshot:()=>({active:dialog.open,kind,slide:index+1,total:slides().length,title:slides()[index].title,ready,manualAdvance:true,retainedImages:stage.size,lastOutcome,reducedMotion:dialog.dataset.reduced==='true'})};
}
