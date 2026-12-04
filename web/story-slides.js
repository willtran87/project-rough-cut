// The illustration stage shared by every story screen (opening-story.js and
// final-cut-story.js). It decodes at most the current and the next picture,
// and crossfades by holding the outgoing picture, frozen mid-push, in a layer
// beneath the incoming one. DOM only: no WebGL textures, no audio.
//
//   dialog      the story <dialog>; its data-reduced / data-paused are honoured
//   art         the element that holds the current <img>
//   loading     the "Loading illustration…" line, hidden while a picture is held
//   underClass  class for the layer that holds the outgoing picture
//   heldStyle   box layout for the held picture (set inline, so an older
//               cached style sheet still lays it out correctly)
//   source(i)   {src,alt,width?,height?} for slide i, or a falsy value
export function createSlideStage({dialog,art,loading,underClass,heldStyle,source}){
 const under=document.createElement('div');under.className=underClass;under.setAttribute('aria-hidden','true');
 under.style.cssText='position:absolute;inset:0;display:grid;place-items:center;pointer-events:none';
 art.style.position='relative';art.before(under);
 const images=new Map();let fade=null,holdTimer=0;
 const still=()=>dialog.dataset.reduced==='true'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 /** Discard the held picture at once. */
 function drop(){clearTimeout(holdTimer);holdTimer=0;fade?.cancel();fade=null;under.replaceChildren();loading.style.visibility='';}
 /** Empty the frame for the next picture, keeping the old one underneath. waiting() says whether the next is still loading. */
 function hold(waiting){
  const current=art.querySelector('img'),style=current&&getComputedStyle(current),transform=style?.transform,opacity=style?.opacity;
  drop();art.replaceChildren();
  if(!current||still())return;
  under.append(current);current.alt='';
  current.style.cssText=`${heldStyle};object-fit:contain;image-rendering:pixelated;animation:none;transform:${transform};opacity:${opacity}`;
  // A slow download falls back to the plain loading message.
  loading.style.visibility='hidden';holdTimer=setTimeout(()=>{if(waiting())drop();},700);
 }
 /** The next picture is in place: fade the held one away. */
 function release(){
  clearTimeout(holdTimer);holdTimer=0;loading.style.visibility='';
  const old=under.firstElementChild;if(!old)return;
  const mine=fade=old.animate([{opacity:old.style.opacity||1},{opacity:0}],{duration:500,delay:450,fill:'forwards',easing:'ease-in'});
  if(dialog.dataset.paused==='true')mine.pause();
  mine.finished.then(()=>{if(fade===mine){fade=null;under.replaceChildren();}},()=>{});
 }
 /** A decoded <img> for slide i (cached), or null past the last slide. */
 function load(i){
  const slide=source(i);
  if(!slide)return Promise.resolve(null);
  if(images.has(i))return images.get(i);
  const img=new Image();img.decoding='async';img.alt=slide.alt;
  if(slide.width){img.width=slide.width;img.height=slide.height;}
  const task=new Promise((resolve,reject)=>{
   img.onload=async()=>{try{await img.decode();resolve(img);}catch(e){reject(e);}};
   img.onerror=()=>reject(new Error('Illustration unavailable'));
   img.src=slide.src;
  });
  images.set(i,task);return task;
 }
 /** Keep only slide `index` and the one after it. */
 function keep(index){for(const key of [...images.keys()])if(key!==index&&key!==index+1)images.delete(key);}
 // The crossfade waits while the page is hidden or unfocused, like the rest of the story.
 const pausePresentation=()=>{dialog.dataset.paused=String(document.hidden||!document.hasFocus());if(dialog.dataset.paused==='true')fade?.pause();else fade?.play();};
 document.addEventListener('visibilitychange',pausePresentation);
 window.addEventListener('blur',()=>{dialog.dataset.paused='true';fade?.pause();});
 window.addEventListener('focus',pausePresentation);
 return {hold,release,drop,load,keep,forget:i=>images.delete(i),clear:()=>images.clear(),get size(){return images.size;}};
}
