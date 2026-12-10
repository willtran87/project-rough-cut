import * as THREE from './vendor/three/three.module.js';
import {groundHeight} from './final-cut-arrival-layout.js';
import {openingSequenceActive} from './final-cut-arrival.js';
import {BOUNDS,inPlayableBounds,lineClear} from './final-cut-course.js';
import {rigHit} from './final-cut-rig.js?v=20261209-explosion-review';

// Staged camera moves for the round start, a capture and the escape. They
// only repose the render camera after the normal view is computed: the
// simulation, saves, timers and panel text never see them. Wall-clock timed,
// so they are skipped under reduced motion and the deterministic test clock.
export const CUE_MS=Object.freeze({start:1400,caught:2400,complete:17500,mired:2600,bogged:5200});
// The escape closes the whole game: crane over the 18th, settle on the public
// road, then the floodlight banks go down in this order as first light comes.
export const FINALE=Object.freeze({crane:5.5,settle:[6.2,11.2],banksOff:[8.6,9.9,11.2,12.5],bankFade:.55,dawn:[11.4,17]});
const clamp01=v=>Math.max(0,Math.min(1,v)),outCubic=t=>1-(1-t)**3,smoother=t=>t*t*t*(t*(t*6-15)+10);
export function createFinalCutCameraCues(now=()=>performance.now()){
 const from=new THREE.Quaternion(),to=new THREE.Quaternion(),gateQuat=new THREE.Quaternion(),eye=new THREE.Vector3(),goal=new THREE.Vector3(),target=new THREE.Vector3(),rest=new THREE.Vector3(),gaze=new THREE.Vector3(),arcMid=new THREE.Vector3(),cabSpot=new THREE.Vector3(),joeFace=new THREE.Vector3(),look=new THREE.Matrix4(),euler=new THREE.Euler(0,0,0,'YXZ'),roll=new THREE.Quaternion(),forward=new THREE.Vector3(0,0,-1),up=new THREE.Vector3(0,1,0);
 const finale={banks:[1,1,1,1],dim:1,dawn:0},probe={x:0,y:0},thrown={for:-1,x:0,z:0,reach:0};
 let kind=null,began=0,applied=0;
 const progress=()=>kind?clamp01((now()-began)/CUE_MS[kind]):1;
 const settleFinale=()=>{finale.banks.fill(1);finale.dim=1;finale.dawn=0;};
 function playerView(r){const p=r.player;eye.set(p.x,groundHeight(p)+(p.crouch?1.12:1.65),-p.y);euler.set(-p.pitch,-p.yaw-(p.rearAngle||0),0,'YXZ');from.setFromEuler(euler);}
 // Where the knocked-down view can travel: the direction nearest "straight
 // away from the cab" that stays clear of walls, timber, furniture, the rig's
 // own footprint, level changes and the course boundary. Solved once per cue.
 function solveThrow(r){
  const p=r.player,j=r.rig,side=r.failure?.side||1,level=groundHeight(p);let dx=p.x-j.x,dy=p.y-j.y,best=-9;
  if(dx*dx+dy*dy<.04){dx=Math.cos(j.yaw)*side;dy=-Math.sin(j.yaw)*side;}
  const ideal=Math.atan2(dx,dy);thrown.for=began;thrown.reach=0;
  for(let k=0;k<16;k++){
   const turn=(k+1>>1)*(k%2?1:-1)*Math.PI/8,a=ideal+turn,sx=Math.sin(a),sy=Math.cos(a);let reach=0;
   // Longest clear throw first. The start may touch the rig (that is the
   // capture), so only the resting point has to be clear of its footprint.
   for(let d=1.85;d>.25&&!reach;d-=.28){
    probe.x=p.x+sx*(d+.4);probe.y=p.y+sy*(d+.4);
    if(!lineClear(p,probe,.9)||!lineClear(p,probe,1.7)||Math.abs(groundHeight(probe)-level)>.2||!inPlayableBounds(probe,.3))continue;
    probe.x=p.x+sx*d;probe.y=p.y+sy*d;if(!rigHit(probe,j,.5))reach=d;
   }
   const score=reach-Math.abs(turn)*.32;if(score>best){best=score;thrown.x=sx;thrown.z=-sy;thrown.reach=reach;}
  }
 }
 return {
  start(next){kind=Object.hasOwn(CUE_MS,next)?next:null;began=now();},
  active:()=>!!kind&&progress()<1,
  // Ambience clock for the frozen world behind a shot. A capture runs it at a
  // fifth speed after the first tenth of a second: cuttings and smoke hang.
  seconds(){if(!kind)return 0;const s=(now()-began)/1000;return kind==='caught'?Math.min(s,.12)+Math.max(0,s-.12)*.18:s;},
  finale:()=>finale,
  apply(camera,r,prefs){
   if(!prefs.reduced&&!prefs.manual&&r.mode==='playing'&&openingSequenceActive(r)){
    settleFinale();applied++;playerView(r);camera.clearViewOffset();
    const base=prefs.fov||58,j=r.rig;
    const seq=j.phase==='waiting'?0:j.phase==='reveal'?j.age:j.phase==='announce'?8+j.age:9.8+j.age;
    gaze.set(0,0,-14).applyQuaternion(from).add(eye);
    const turnIn=smoother(clamp01(seq/.55)),fly=smoother(clamp01(seq/2.65)),u=1-fly;
    const creep=smoother(clamp01((seq-2.55)/1.45)),wide=smoother(clamp01((seq-4.05)/3.15)),rev=smoother(clamp01((seq-7.75)/1.35));
    // Shot 1: sweeping curved aerial flyover from the player's exact eyes across the dark 18th to Joe's cab.
    cabSpot.set(21.45,2.02,-24.45);
    arcMid.set((eye.x+21.45)*.45-2.2,Math.max(eye.y,4.8)+2.6,(eye.z-24.45)*.45+3.4);
    goal.set(u*u*eye.x+2*u*fly*arcMid.x+fly*fly*cabSpot.x,u*u*eye.y+2*u*fly*arcMid.y+fly*fly*cabSpot.y,u*u*eye.z+2*u*fly*arcMid.z+fly*fly*cabSpot.z);
    goal.x+=.52*creep*(1-wide);goal.z-=.18*creep*(1-wide);goal.y+=.035*Math.sin(seq*1.6)*fly*(1-rev);
    joeFace.set(24.72,2.26,-25.96);
    target.lerpVectors(gaze,joeFace,smoother(clamp01(seq/2.15)));
    // Shot 2: orbital low-turf dolly around the unfolding 10.5m wings as all 4 stadium floodlights strike on.
    rest.set(14.6,1.08,-20.55);goal.lerp(rest,wide);
    const orbit=Math.sin(wide*Math.PI)*(1-rev);goal.z+=1.45*orbit;goal.y+=.42*orbit;
    rest.set(24.15,1.56,-25.85);target.lerp(rest,wide);
    // Shot 3: visceral grass-level tracking shot racing ahead of the violent first-row mow.
    const mowX=Math.max(-9.5,Math.min(14.4,j.x-6.8));
    rest.set(mowX,.96,-20.35);goal.lerp(rest,rev);
    rest.set(j.x+.8,1.32,-25.55);target.lerp(rest,rev);
    let bankJolt=0;for(const bt of [4.8,5.55,6.3,7.05]){const d=seq-bt;if(d>0&&d<.22)bankJolt+=Math.exp(-d*14)*Math.sin(d*68)*.018;}
    const vib=(seq>6.4?smoother(clamp01((seq-6.4)/1.4)):0)*(j.phase==='pass'?.026:.012);
    const smash=j.phase==='pass'?Math.exp(-Math.abs(j.x-7.6)*1.1)*.065:0;
    goal.y+=Math.sin(seq*59)*(vib+smash)+bankJolt;
    const zoomIn=smoother(clamp01((seq-.35)/2.35));
    let fov=base+(31-base)*zoomIn-2*creep*(1-wide)+(48-31)*wide+4*rev;
    let tilt=-.055*Math.sin(fly*Math.PI)*(1-wide)-.042*rev+Math.cos(seq*47)*smash*.8;
    // Shot 4: curved return flyback framing the sliding gate via quaternion slerp (never whip-panning past camera).
    look.lookAt(goal,target,up);to.setFromRotationMatrix(look);
    if(Math.abs(tilt)>1e-5){roll.setFromAxisAngle(forward,tilt);to.multiply(roll);}
    let handBack=0;
    if(r.arrival.open){
     const gate=clamp01(r.arrival.gate),ret=smoother(gate),ru=1-ret;
     const gateLook=smoother(clamp01(gate/.48));
     handBack=smoother(clamp01((gate-.42)/.58));
     arcMid.set(-3.6,Math.max(eye.y,2.6)+1.1,-15.2);
     goal.set(ru*ru*goal.x+2*ru*ret*arcMid.x+ret*ret*eye.x,ru*ru*goal.y+2*ru*ret*arcMid.y+ret*ret*eye.y,ru*ru*goal.z+2*ru*ret*arcMid.z+ret*ret*eye.z);
     cabSpot.set(-3.2,1.78,-15.4);rest.set(-2-2*gate,1.12,-21.2);
     look.lookAt(cabSpot,rest,up);gateQuat.setFromRotationMatrix(look);
     to.slerp(gateQuat,gateLook);
     fov+=(52-fov)*gateLook*(1-handBack)+(base-fov)*handBack;
    }
    camera.position.copy(goal);
    camera.quaternion.copy(from).slerp(to,turnIn*(1-handBack));
    camera.fov=fov;
    return true;
   }
   if(!kind){settleFinale();return false;}
   const t=progress(),mode=kind==='start'||kind==='mired'?'playing':kind==='bogged'?'aftermath':kind;
   if(t>=1||prefs.reduced||prefs.manual||r.mode!==mode){kind=null;settleFinale();return false;}
   applied++;
   if(kind==='start'){
    // Straighten up from a braced stoop; look and movement stay live.
    const stoop=1-outCubic(t);camera.position.y-=.5*stoop;camera.rotation.x-=.36*stoop;camera.fov*=1-.1*stoop;return true;
   }
   playerView(r);const base=prefs.fov||58,s=t*CUE_MS[kind]/1000;camera.clearViewOffset();
   if(kind==='mired'||kind==='bogged'){
    // The machine going down is what the round is for: the eye is turned onto
    // it and closes in, then is handed back. The viewpoint never leaves the
    // player and movement stays live throughout.
    const j=r.rig,total=CUE_MS[kind]/1000,hold=smoother(clamp01(s/.7))*(1-smoother(clamp01((s-(total-.8))/.8)));
    target.set(j.x,1.7,-j.y);look.lookAt(eye,target,up);to.setFromRotationMatrix(look);
    camera.position.copy(eye);camera.quaternion.copy(from).slerp(to,hold*(kind==='bogged'?1:.8));camera.fov=base*(1-(kind==='bogged'?.38:.24)*hold);return true;
   }
   if(kind==='caught'){
    // Impact, violent knock-down onto the wet turf, and an unskippable low-angle
    // hold looking up at Joe in the floodlit cab as the cutting reels loom above.
    if(thrown.for!==began)solveThrow(r);
    const j=r.failure?.rig||r.rig,side=r.failure?.side||1,jolt=Math.exp(-s*6.2)*Math.sin(s*58),rumble=Math.sin(s*37)*Math.exp(-Math.max(0,s-.35)*1.4)*.012;
    const snap=outCubic(clamp01(s/.22)),lunge=outCubic(clamp01(s/1.05)),fall=smoother(clamp01((s-.16)/.95));
    target.set(j.x,2.45-.2*fall,-j.y);camera.position.copy(eye);camera.position.x+=thrown.x*thrown.reach*lunge;camera.position.z+=thrown.z*thrown.reach*lunge;
    probe.x=camera.position.x;probe.y=-camera.position.z;camera.position.y=Math.max(groundHeight(probe)+.36,eye.y-1.26*fall)+jolt*.07+rumble;
    look.lookAt(camera.position,target,up);to.setFromRotationMatrix(look);roll.setFromAxisAngle(forward,side*(.18*lunge+.16*fall)+jolt*.08);to.multiply(roll);
    camera.quaternion.copy(from).slerp(to,snap);camera.fov=base*(1-.26*lunge)-jolt*2.8;return true;
   }
   // Victory: turn back to the course, rise and pull away over the 18th, then
   // come down to stand on the public road while the grounds go dark.
   const move=smoother(clamp01(s/FINALE.crane)),turn=smoother(clamp01(s/2.7)),settle=smoother(clamp01((s-FINALE.settle[0])/(FINALE.settle[1]-FINALE.settle[0]))),p=r.player,road=Math.max(p.y,104)+6.5;
   goal.set(p.x*.35-1.5,groundHeight(p)+17,-p.y-12);target.set(3,0,-(p.y-40));
   camera.position.lerpVectors(eye,goal,move);camera.position.x+=Math.sin(move*Math.PI)*3.2;
   rest.set(-7+Math.max(0,s-FINALE.settle[1])*.09,4.9,-road);camera.position.lerp(rest,settle);rest.set(5,5.6,-48);target.lerp(rest,settle);
   look.lookAt(camera.position,target,up);to.setFromRotationMatrix(look);camera.quaternion.copy(from).slerp(to,turn);camera.fov=base-7*move+4*settle;
   finale.dim=0;FINALE.banksOff.forEach((at,i)=>{finale.banks[i]=1-smoother(clamp01((s-at)/FINALE.bankFade));finale.dim+=finale.banks[i]/4;});
   finale.dawn=smoother(clamp01((s-FINALE.dawn[0])/(FINALE.dawn[1]-FINALE.dawn[0])));return true;
  },
  stats:()=>({kind,progress:progress(),applied,finale:{banks:[...finale.banks],dim:finale.dim,dawn:finale.dawn},thrown:{x:thrown.x,z:thrown.z,reach:thrown.reach}}),
 };
}
