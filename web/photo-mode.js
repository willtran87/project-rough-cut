// Shared photo mode. The chapter owns pausing and the camera; this module owns
// the on-screen bar, framing grid, look/zoom/move input (mouse, keyboard & pad)
// and saving the picture.
//
//   const photo=createPhotoMode({canvas, shell, renderNow, onEnter, onExit, onLook, onZoom, onMove});
//   photo.toggle()            enter or leave (chapters bind this to P while paused)
//   photo.active              true while open
//
// While active, <html data-photo-mode="true"> is set; each chapter hides its HUD
// with a CSS rule on that attribute. renderNow() must draw one frame
// synchronously so the canvas can be read in the same task.
export function createPhotoMode({canvas,shell=document.body,renderNow=()=>{},onEnter=()=>{},onExit=()=>{},onLook=()=>{},onZoom=()=>{},onMove=()=>{},name='rough-cut'}={}){
 const DEFAULT_HINT='Drag / RS look · wheel / LT RT zoom · WASD / LS move';
 const grid=document.createElement('div');grid.className='photo-grid';grid.hidden=true;grid.setAttribute('aria-hidden','true');
 const bar=document.createElement('div');bar.className='photo-bar';bar.hidden=true;bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Photo mode');
 bar.innerHTML=`<div class="photo-readout"><span class="photo-hint">${DEFAULT_HINT}</span><span class="photo-telemetry" data-photo-telemetry>ZOOM 0 · GRID OFF</span></div><button type="button" data-photo="grid" aria-pressed="false">Grid (G)</button><button type="button" data-photo="save">Save picture</button><button type="button" data-photo="close">Close</button>`;
 shell.append(grid,bar);
 let active=false,drag=null,saved=0,gridOn=false,zoomSteps=0,savedTimer=0;
 let padSaveHeld=false,padExitHeld=false,padGridHeld=false,padZoomHeld=0,nextPadZoomAt=0,lastPadSave=0;
 const keys=new Set();
 const status=bar.querySelector('.photo-hint'),telemetry=bar.querySelector('[data-photo-telemetry]'),gridBtn=bar.querySelector('[data-photo="grid"]'),saveBtn=bar.querySelector('[data-photo="save"]');
 function syncGridBounds(){
  if(!canvas||!active)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(w>0&&h>0&&shell.contains(canvas)){
   grid.style.inset='auto';grid.style.left=canvas.offsetLeft+'px';grid.style.top=canvas.offsetTop+'px';grid.style.width=w+'px';grid.style.height=h+'px';
  }else{grid.style.inset='0';grid.style.width='';grid.style.height='';}
 }
 function updateTelemetry(){
  const z=zoomSteps>0?'+'+zoomSteps:String(zoomSteps);
  telemetry.textContent=`ZOOM ${z} · GRID ${gridOn?'ON':'OFF'}${saved?` · SAVED ${saved}`:''}`;
  gridBtn.setAttribute('aria-pressed',String(gridOn));
  grid.hidden=!active||!gridOn;
  if(active&&gridOn)syncGridBounds();
 }
 function stepZoom(delta){
  if(!delta)return;
  onZoom(delta);
  zoomSteps=Math.max(-16,Math.min(16,zoomSteps-Math.sign(delta)));
  updateTelemetry();
 }
 function toggleGrid(){
  gridOn=!gridOn;
  updateTelemetry();
 }
 function clearSavedState(restoreHint=false){
  if(savedTimer){clearTimeout(savedTimer);savedTimer=0;}
  delete bar.dataset.saved;
  if(restoreHint&&active)status.textContent=DEFAULT_HINT;
 }
 function save(){
  // Render directly from the canvas; .photo-bar and .photo-grid live outside <canvas>.
  try{renderNow();}catch{}
  const done=blob=>{
   if(!blob){clearSavedState(false);status.textContent='Could not save the picture.';return;}
   const url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download=`${name}-${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.png`;document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),4000);saved++;
   clearSavedState(false);bar.dataset.saved='true';status.textContent='✓ Picture saved.';updateTelemetry();
   savedTimer=setTimeout(()=>clearSavedState(true),2200);
  };
  try{canvas.toBlob(done,'image/png');}catch{done(null);}
 }
 const down=e=>{if(!active||e.button!==0)return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);};
 const move=e=>{if(!active||!drag)return;onLook(e.clientX-drag.x,e.clientY-drag.y);drag={x:e.clientX,y:e.clientY};};
 const up=()=>{drag=null;};
 const wheel=e=>{if(!active)return;e.preventDefault();stepZoom(Math.sign(e.deltaY));};
 const MOVES={KeyW:[0,1],KeyS:[0,-1],KeyA:[-1,0],KeyD:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
 const keydown=e=>{
  if(!active)return;
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();e.stopImmediatePropagation();api.exit();return;}
  if(e.code==='KeyG'){e.preventDefault();e.stopImmediatePropagation();toggleGrid();return;}
  if(e.code==='Enter'&&document.activeElement?.dataset?.photo===undefined){e.preventDefault();e.stopImmediatePropagation();save();return;}
  if(MOVES[e.code]){keys.add(e.code);e.preventDefault();e.stopImmediatePropagation();}
 };
 const keyup=e=>{keys.delete(e.code);};
 const dz=v=>Math.abs(v)<.16?0:(v-Math.sign(v)*.16)/.84;
 const btnPressed=(pad,i)=>{const b=pad?.buttons?.[i];return Boolean(b&&(b.pressed||b.value>.35));};
 function samplePad(){
  try{
   const pads=navigator.getGamepads?.();if(!pads)return null;
   for(const p of pads)if(p&&p.connected)return p;
  }catch{}
  return null;
 }
 let raf=0,last=0;
 function tick(t){
  if(!active)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;
  let x=0,y=0;for(const code of keys){x+=MOVES[code][0];y+=MOVES[code][1];}
  const pad=samplePad();
  if(pad){
   const exitNow=btnPressed(pad,1);
   if(exitNow&&!padExitHeld){padExitHeld=true;api.exit();return;}
   padExitHeld=exitNow;
   const saveNow=btnPressed(pad,2)||btnPressed(pad,3);
   if(saveNow&&!padSaveHeld&&t-lastPadSave>600){lastPadSave=t;save();}
   padSaveHeld=saveNow;
   const gridNow=btnPressed(pad,8)||btnPressed(pad,10);
   if(gridNow&&!padGridHeld)toggleGrid();
   padGridHeld=gridNow;
   x+=dz(pad.axes?.[0]||0)+(btnPressed(pad,15)?1:0)-(btnPressed(pad,14)?1:0);
   y+=-dz(pad.axes?.[1]||0)+(btnPressed(pad,12)?1:0)-(btnPressed(pad,13)?1:0);
   const rx=dz(pad.axes?.[2]||0),ry=dz(pad.axes?.[3]||0);
   if(rx||ry)onLook(rx*260*dt,ry*200*dt);
   const zoomIn=btnPressed(pad,7)||btnPressed(pad,5),zoomOut=btnPressed(pad,6)||btnPressed(pad,4);
   const zoomDir=zoomIn&&!zoomOut?-1:zoomOut&&!zoomIn?1:0;
   if(zoomDir){
    if(zoomDir!==padZoomHeld||t>=nextPadZoomAt){stepZoom(zoomDir);nextPadZoomAt=t+(zoomDir!==padZoomHeld?220:110);padZoomHeld=zoomDir;}
   }else padZoomHeld=0;
  }else{padSaveHeld=padExitHeld=padGridHeld=false;padZoomHeld=0;}
  if(x||y)onMove(Math.max(-1,Math.min(1,x)),Math.max(-1,Math.min(1,y)),dt);
  raf=requestAnimationFrame(tick);
 }
 canvas?.addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);
 canvas?.addEventListener('wheel',wheel,{passive:false});addEventListener('keydown',keydown,true);addEventListener('keyup',keyup,true);
 addEventListener('resize',syncGridBounds);
 gridBtn.onclick=toggleGrid;saveBtn.onclick=save;bar.querySelector('[data-photo="close"]').onclick=()=>api.exit();
 const api={
  get active(){return active;},
  get saved(){return saved;},
  get grid(){return gridOn;},
  toggleGrid,
  enter(){
   if(active)return false;
   active=true;keys.clear();zoomSteps=0;clearSavedState(false);
   const pad=samplePad();
   padExitHeld=btnPressed(pad,1);padSaveHeld=btnPressed(pad,2)||btnPressed(pad,3);padGridHeld=btnPressed(pad,8)||btnPressed(pad,10);padZoomHeld=0;
   document.documentElement.dataset.photoMode='true';bar.hidden=false;status.textContent=DEFAULT_HINT;updateTelemetry();
   onEnter();syncGridBounds();last=performance.now();raf=requestAnimationFrame(tick);saveBtn.focus({preventScroll:true});return true;
  },
  exit(){
   if(!active)return false;
   active=false;drag=null;keys.clear();cancelAnimationFrame(raf);clearSavedState(false);
   delete document.documentElement.dataset.photoMode;bar.hidden=true;grid.hidden=true;onExit();return true;
  },
  toggle(){return active?api.exit():api.enter();},
  save,
 };
 return api;
}
