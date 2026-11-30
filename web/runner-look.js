// The simulation heading follows steering, as in the cart. Rear glance never
// changes movement direction, and simulation state stays untouched by mouse
// movement. On foot, createRunnerPeek supplies a purely presentation-side,
// spring-centered head/camera glance offset (up to ±0.52 rad / ~30°).
export const RUNNER_PEEK_LIMIT=0.52;
export const RUNNER_PEEK_PITCH_LIMIT=0.16;

function clampPeek(v,limit){return Math.max(-limit,Math.min(limit,v));}

export function updateRunnerLook(foot,input,dt){
 if(!foot)return;
 foot.viewYaw??=foot.yaw;foot.viewPitch??=0;foot.rearBlend??=0;
 foot.viewYaw=foot.yaw;foot.viewPitch=0;
 foot.rearBlend+=(Number(!!input.rear)-foot.rearBlend)*(1-Math.exp(-dt*14));
 if(foot.rearBlend<.001)foot.rearBlend=0;if(foot.rearBlend>.999)foot.rearBlend=1;
}
export function listenerYaw(run){return run.foot?(run.foot.viewYaw??run.foot.yaw??0)+Math.PI*(run.foot.rearBlend||0):run.cart.yaw+(run.lookBack?Math.PI:0);}

export function createRunnerPeek({canvas=null,target=typeof window!=='undefined'?window:null}={}){
 let targetYaw=0,yaw=0,targetPitch=0,pitch=0,pendingX=0,pendingY=0,lastX=null,lastY=null,enabled=false;
 const state={yaw:0,pitch:0,targetYaw:0,targetPitch:0,active:false};
 const clearAnchor=()=>{lastX=null;lastY=null;};
 const onPointerMove=e=>{
  if(!enabled||e?.pointerType==='touch')return;
  const locked=typeof document!=='undefined'&&!!document.pointerLockElement;
  if(!locked){
   const el=e?.target;
   if(el?.closest?.('button,input,select,textarea,summary,a,[data-key]')){clearAnchor();return;}
   if(canvas&&el&&el!==canvas&&!canvas.contains?.(el)){clearAnchor();return;}
   if(!Number.isFinite(e?.clientX)||!Number.isFinite(e?.clientY))return;
   if(lastX===null){lastX=e.clientX;lastY=e.clientY;return;}
   pendingX+=clampPeek(e.clientX-lastX,90);
   pendingY+=clampPeek(e.clientY-lastY,70);
   lastX=e.clientX;lastY=e.clientY;
   return;
  }
  pendingX+=clampPeek(e.movementX||0,120);
  pendingY+=clampPeek(e.movementY||0,90);
 };
 if(target?.addEventListener){
  target.addEventListener('pointermove',onPointerMove,{passive:true});
  target.addEventListener('blur',clearAnchor);
  target.addEventListener('pointercancel',clearAnchor);
 }
 function sync(){
  state.yaw=yaw;state.pitch=pitch;state.targetYaw=targetYaw;state.targetPitch=targetPitch;state.active=enabled;
  return state;
 }
 return {
  feed(dx=0,dy=0){if(enabled){pendingX+=dx;pendingY+=dy;}},
  update(dt,{onFoot=false,drivingMode=true,reducedMotion=false,rear=false}={}){
   const active=Boolean(onFoot&&drivingMode&&!reducedMotion&&!rear);
   enabled=active;
   if(!active){
    pendingX=0;pendingY=0;clearAnchor();
    targetYaw=0;targetPitch=0;yaw=0;pitch=0;
    return sync();
   }
   if(pendingX||pendingY){
    targetYaw=clampPeek(targetYaw+pendingX*0.0028,RUNNER_PEEK_LIMIT);
    targetPitch=clampPeek(targetPitch+pendingY*0.0018,RUNNER_PEEK_PITCH_LIMIT);
    pendingX=0;pendingY=0;
   }
   const step=Math.max(0,dt||0);
   if(step>0){
    const decay=Math.exp(-step*3.5);
    targetYaw*=decay;targetPitch*=decay;
    const follow=1-Math.exp(-step*18);
    yaw+=(targetYaw-yaw)*follow;
    pitch+=(targetPitch-pitch)*follow;
    if(Math.abs(targetYaw)<1e-4&&Math.abs(yaw)<1e-4)targetYaw=yaw=0;
    if(Math.abs(targetPitch)<1e-4&&Math.abs(pitch)<1e-4)targetPitch=pitch=0;
   }
   return sync();
  },
  reset(){pendingX=0;pendingY=0;clearAnchor();targetYaw=0;targetPitch=0;yaw=0;pitch=0;enabled=false;return sync();},
  stats:()=>({...state}),
  dispose(){
   enabled=false;clearAnchor();
   if(target?.removeEventListener){
    target.removeEventListener('pointermove',onPointerMove);
    target.removeEventListener('blur',clearAnchor);
    target.removeEventListener('pointercancel',clearAnchor);
   }
  }
 };
}
