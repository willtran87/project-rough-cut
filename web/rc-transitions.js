/* Shared screen transitions: one curtain for all four chapter pages.
   Loaded straight after <div id="rc-curtain" data-state="down" data-arrival>,
   which every page carries as its first body element, so a page starts under
   the curtain and it lifts once the first screen is ready.

     RCTransitions.ready()                 first screen is built; lift the curtain
     RCTransitions.leave(url,{caption})    fade out (picture and sound), then load url
     RCTransitions.dip(work,{caption})     fade to black, run work() unseen, lift
     RCTransitions.cover()/lift()          the two halves of a dip
     RCTransitions.conceal(el)             fade an element out; resolves when gone
     RCTransitions.swap(work)              change a card's contents in place with a crossfade
     RCTransitions.mode()                  'full' | 'reduced' | 'off'

   'off' makes every change an immediate cut. It is used under browser
   automation, where checks read the screen frame by frame; set
   localStorage['rough-cut.transitions']='on' to see transitions there too. */
(() => {
 const root=document.documentElement,curtain=document.getElementById('rc-curtain'),caption=curtain?.querySelector('b')||null;
 const MARK='rough-cut.arrival.v1';
 const read=(store,key)=>{try{return store.getItem(key);}catch{return null;}};
 const forced=read(localStorage,'rough-cut.transitions')==='on';
 const off=!curtain||(navigator.webdriver&&!forced)||read(localStorage,'rough-cut.transitions')==='off';
 const systemReduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 if(off)root.dataset.rcTransitions='off';
 const mode=()=>off?'off':root.dataset.rcMotion==='reduced'||systemReduced?.matches?'reduced':'full';
 const TIMES={full:{cover:320,lift:460,hold:140},reduced:{cover:120,lift:120,hold:0},off:{cover:0,lift:0,hold:0}};
 const wait=ms=>new Promise(done=>ms>0?setTimeout(done,ms):done());
 const frames=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));

 /* ---- Sound: every Web Audio graph on the page is routed through one bus,
         so the mix can fade with the picture whichever chapter built it. ---- */
 const buses=new Map(),directConnect=window.AudioNode?.prototype.connect;
 let busy=false,down=!!curtain&&curtain.dataset.state==='down',raised=false,settled=Promise.resolve();
 if(!off&&window.AudioNode&&window.AudioDestinationNode){
  const disconnect=AudioNode.prototype.disconnect;
  const busFor=context=>{
   let bus=buses.get(context);
   if(!bus&&typeof context.createGain==='function'&&!(window.OfflineAudioContext&&context instanceof OfflineAudioContext)){
    bus=context.createGain();directConnect.call(bus,context.destination);buses.set(context,bus);
    // Sound that starts behind the curtain starts silent and rises with it.
    if(curtain.dataset.arrival!==undefined)bus.gain.value=0;
   }
   return bus;
  };
  const isBus=node=>buses.get(node.context)===node;
  const route=target=>target instanceof AudioDestinationNode?busFor(target.context)||target:target;
  AudioNode.prototype.connect=function(target,...rest){return directConnect.call(this,isBus(this)?target:route(target),...rest);};
  AudioNode.prototype.disconnect=function(target,...rest){return target===undefined?disconnect.call(this):disconnect.call(this,isBus(this)?target:route(target),...rest);};
 }
 function fadeSound(to,ms){
  for(const [context,bus] of buses){
   if(context.state==='closed')continue;
   const now=context.currentTime;
   try{bus.gain.cancelScheduledValues(now);bus.gain.setValueAtTime(bus.gain.value,now);bus.gain.linearRampToValueAtTime(to,now+Math.max(.01,ms/1000));}catch{/* A closing context needs no fade. */}
  }
 }
 const muted=()=>{try{return JSON.parse(localStorage.getItem('rough-cut.settings.v1'))?.muted===true;}catch{return false;}};
 /** A soft breath of wind under each curtain move. It goes round the bus so it is heard while the mix fades. */
 function breath(ms,rising=false,context=[...buses.keys()].find(c=>c.state==='running')){
  if(mode()!=='full'||muted()||!context)return;
  try{
   const seconds=Math.max(.35,ms/1000+.25),length=Math.ceil(context.sampleRate*seconds),buffer=context.createBuffer(1,length,context.sampleRate),data=buffer.getChannelData(0);
   for(let i=0;i<length;i++)data[i]=Math.random()*2-1;
   const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain(),now=context.currentTime;
   source.buffer=buffer;filter.type='bandpass';filter.Q.value=.7;
   filter.frequency.setValueAtTime(rising?230:520,now);filter.frequency.exponentialRampToValueAtTime(rising?520:230,now+seconds);
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.028,now+seconds*(rising?.3:.55));gain.gain.linearRampToValueAtTime(0,now+seconds);
   directConnect.call(source,filter);directConnect.call(filter,gain);directConnect.call(gain,context.destination);
   source.start(now);source.stop(now+seconds);
  }catch{/* Sound is an extra here; a refusal changes nothing on screen. */}
 }
 /** On a page reached through the curtain, answer the outgoing breath if the browser allows sound yet. */
 function arrivalBreath(ms){
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context||mode()!=='full'||muted())return;
  try{const context=new Context();if(context.state!=='running'){context.close();return;}breath(ms,true,context);setTimeout(()=>context.close(),ms+900);}catch{/* not allowed before a gesture */}
 }

 /* ---- Curtain ---- */
 function setCaption(text){if(caption)caption.textContent=text||'';}
 // An open modal dialog sits above every z-index; only the top layer covers it.
 function raise(){
  if(raised||!curtain.showPopover||!document.querySelector('dialog[open]'))return;
  try{curtain.setAttribute('popover','manual');curtain.showPopover();raised=true;}catch{curtain.removeAttribute('popover');}
 }
 function lower(){if(!raised)return;raised=false;try{curtain.hidePopover();}catch{/* already closed */}curtain.removeAttribute('popover');}
 function move(state,ms){
  curtain.style.setProperty('--rc-curtain-t',ms+'ms');
  curtain.getBoundingClientRect();curtain.dataset.state=state;down=state==='down';
  // An instant move must be committed now, or the next move's timing would be applied to it.
  if(!ms)curtain.getBoundingClientRect();
  return wait(ms);
 }
 function cover(options={}){
  if(off)return Promise.resolve();
  const ms=options.duration??TIMES[mode()].cover;
  setCaption(options.caption);raise();
  if(options.sound!==false){fadeSound(options.keepSound?.5:0,ms);breath(ms,false);}
  // A curtain just moved into the top layer starts its fade a few frames late.
  return settled=settled.then(()=>move('down',ms)).then(()=>raised?wait(140):undefined);
 }
 function lift(options={}){
  if(off||!curtain)return Promise.resolve();
  const ms=options.duration??TIMES[mode()].lift;
  delete curtain.dataset.arrival;
  if(options.sound!==false)fadeSound(1,ms);
  return settled=settled.then(()=>move('up',ms)).then(()=>{if(!down){lower();setCaption('');}});
 }
 /** Fade to black, hold, do the hard work where nobody can see it, lift. */
 async function dip(work,options={}){
  if(off){await work?.();return;}
  if(busy)return;busy=true;
  try{
   await cover({caption:options.caption,keepSound:options.keepSound!==false,duration:options.cover});
   // Hold on the caption first: play resumes as the curtain lifts, never behind it.
   await wait(options.hold??(options.caption?TIMES[mode()].hold+520:TIMES[mode()].hold));
   await work?.();
   await frames();
  }finally{busy=false;await lift({duration:options.lift});}
 }
 // The chapter being entered names itself on the curtain, on both sides of the load.
 const CAPTIONS=[[/back-nine.html/,'The Back Nine'],[/under-green.html/,'Under the Green'],[/final-cut.html/,'The Final Cut']];
 const captionFor=url=>CAPTIONS.find(([test])=>test.test(String(url)))?.[1]||'';
 function announce(caption){try{sessionStorage.setItem(MARK,JSON.stringify({caption:caption||'',at:Date.now()}));}catch{/* The next page simply lifts without a caption. */}}
 function leave(url,options={}){
  const go=()=>{if(options.replace)location.replace(url);else location.assign(url);};
  if(off){go();return;}
  if(busy)return;busy=true;
  const caption=options.caption??captionFor(url);announce(caption);
  cover({caption}).then(()=>wait(caption?260:0)).then(go);
 }
 /** Start from black this instant and lift: for a screen that follows a shot which itself ended dark. */
 function reveal(ms){if(off||busy)return Promise.resolve();settled=settled.then(()=>move('down',0));return lift({duration:ms,sound:false});}
 let readied=false,arriving=false;
 function ready(){
  if(readied||off)return;readied=true;
  frames().then(()=>{if(arriving)arrivalBreath(TIMES[mode()].lift);return wait(curtain.querySelector('b:not(:empty)')?620:0);}).then(()=>lift());
 }
 function conceal(element,ms){
  if(off||!element||element.hidden)return Promise.resolve();
  const time=ms??(mode()==='full'?320:120);
  element.style.setProperty('--rc-leave-t',time+'ms');element.dataset.rcLeaving='';
  return wait(time).then(()=>{delete element.dataset.rcLeaving;element.style.removeProperty('--rc-leave-t');});
 }

 /** Change what a card shows in place (summary to credits, say) with a crossfade where the browser can snapshot the page. */
 function swap(work){
  if(off||busy||down||typeof document.startViewTransition!=='function'){work();return Promise.resolve();}
  let ran=false;const once=()=>{if(!ran){ran=true;work();}};
  try{return document.startViewTransition(once).finished.catch(()=>{}).then(once);}catch{once();return Promise.resolve();}
 }

 /* ---- Arrival ---- */
 if(!off){
  let mark=null;try{mark=JSON.parse(sessionStorage.getItem(MARK));sessionStorage.removeItem(MARK);}catch{/* no mark */}
  arriving=!!mark&&Date.now()-mark.at<20000;
  if(arriving)setCaption(mark.caption);
  // Pages call ready() themselves; this is the net under a page that does not.
  window.addEventListener('load',()=>setTimeout(ready,2500));
  // A page restored from the back/forward cache was frozen under its own curtain.
  window.addEventListener('pageshow',event=>{if(event.persisted){busy=false;readied=true;fadeSound(1,200);lift();}});
  // Plain links between pages take the same curtain as scripted navigation.
  document.addEventListener('click',event=>{
   if(event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const link=event.target.closest?.('a[href]');if(!link||link.target&&link.target!=='_self'||link.hasAttribute('download'))return;
   const url=new URL(link.href,location.href);
   if(url.origin!==location.origin||!/\.html$|\/$/.test(url.pathname)||url.pathname===location.pathname&&url.search===location.search)return;
   event.preventDefault();leave(url.href,{caption:link.dataset.rcCaption||''});
  });
 }else if(curtain){curtain.dataset.state='up';delete curtain.dataset.arrival;}

 window.RCTransitions={mode,ready,leave,announce,reveal,sound:()=>[...buses].map(([context,bus])=>({state:context.state,gain:+bus.gain.value.toFixed(3)})),dip,cover,lift,conceal,swap,fadeSound,get busy(){return busy;},get covered(){return down;}};
})();
