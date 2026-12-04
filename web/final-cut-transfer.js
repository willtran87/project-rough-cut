import * as THREE from './vendor/three/three.module.js';
import {RIG_BODY} from './final-cut-rig.js?v=20261204-transitions';
import {CAB} from './final-cut-cab.js';
import {shoeGroundHeight} from './final-cut-ground-layout.js';

const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const top=id=>{const p=RIG_BODY.find(p=>p.id===id);return p.height+p.h/2;};
const anchor=(x,y,z,heading=-Math.PI/2,ground=false)=>({x,y,z,heading,ground,surface:ground?'ground':y>1.4?'cab-floor':RIG_BODY.find(p=>/^(board|step|cab-step)-/.test(p.id)&&Math.sign(p.side)===Math.sign(x)&&Math.abs(p.height+p.h/2+.12-y)<.001)?.id});
const floor=1.325+.12,seatFeet=CAB.feet.map(p=>anchor(p.x,p.y,p.z,0));
const boardStart=[anchor(-2.46,.12,.34,-Math.PI/2,true),anchor(-2.46,.12,.56,-Math.PI/2,true)];
const boardSteps=[
 [1,anchor(-2.045,top('step--1')+.12,.56)],[0,anchor(-2.045,top('step--1')+.12,.34)],
 [1,anchor(-1.84,top('board--1')+.12,.56)],[0,anchor(-1.84,top('board--1')+.12,.34)],
 [1,anchor(-1.57,top('cab-step--1')+.12,.56)],[0,anchor(-1.57,top('cab-step--1')+.12,.34)],
 [1,anchor(-.87,floor,.56)],[0,anchor(-.87,floor,.34)],
 [0,anchor(-.55,floor,-.12,0)],[1,anchor(-.15,floor,-.12,0)],
 [0,seatFeet[0]],[1,seatFeet[1]],
];
const exitSteps=[
 [1,anchor(.83,floor,-.12,0)],[0,anchor(.55,floor,-.12,0)],
 [0,anchor(.83,floor,.56,Math.PI/2)],[1,anchor(.83,floor,.34,Math.PI/2)],
 [1,anchor(1.56,top('cab-step-1')+.12,.34,Math.PI/2)],[0,anchor(1.56,top('cab-step-1')+.12,.56,Math.PI/2)],
 [1,anchor(2.35,.12,.34,Math.PI/2,true)],[0,anchor(2.35,.12,.56,Math.PI/2,true)],
 [1,anchor(3.11,.12,.34,Math.PI/2,true)],[0,anchor(3.11,.12,.56,Math.PI/2,true)],
];
export const TRANSFER_SCHEDULE={board:{start:.025,duration:.795,steps:boardSteps.length},exit:{start:.22,duration:.72,steps:exitSteps.length}};
// All support locations are fixed in their real parent: treads/cab follow the
// rig; ground landings stay horizontal outside the submerged lower steps.
const _bodyQ=new THREE.Quaternion(),_rigQ=new THREE.Quaternion(),_up=new THREE.Vector3(0,1,0),_euler=new THREE.Euler(0,0,0,'YXZ'),_rotTmp=new THREE.Quaternion(),_swingA=new THREE.Vector3(),_swingB=new THREE.Vector3(),_swingRotB=new THREE.Quaternion(),_seated=new THREE.Vector3();
const _out={
 feet:[
  {position:new THREE.Vector3(),rotation:new THREE.Quaternion(),planted:true,surface:'ground'},
  {position:new THREE.Vector3(),rotation:new THREE.Quaternion(),planted:true,surface:'ground'},
 ],
 orientation:new THREE.Quaternion(),
 hip:new THREE.Vector3(),
 seat:0,progress:0,kind:'board',t:0,
};
export function transferPose(kind,t,body){
 body.updateWorldMatrix(true,false);const rig=body.parent;body.getWorldQuaternion(_bodyQ);rig.getWorldQuaternion(_rigQ);
 const rigYaw=_euler.setFromQuaternion(_rigQ,'YXZ').y;
 const pointInto=(a,out)=>{out.set(a.x,a.y,a.z);(a.ground?rig:body).localToWorld(out);if(a.ground){const heading=-(rigYaw+a.heading);out.y+=shoeGroundHeight(out.x,-out.z,heading);}return out;};
 const rotationInto=(a,out)=>out.copy(a.ground?_rigQ:_bodyQ).multiply(_rotTmp.setFromAxisAngle(_up,a.heading));
 const boarding=kind==='board',steps=boarding?boardSteps:exitSteps,initial=boarding?boardStart:seatFeet;
 const schedule=TRANSFER_SCHEDULE[kind],progress=clamp((t-schedule.start)/schedule.duration)*steps.length;
 const feet=_out.feet;
 for(let s=0;s<2;s++){pointInto(initial[s],feet[s].position);rotationInto(initial[s],feet[s].rotation);feet[s].planted=true;feet[s].surface=initial[s].surface;}
 let a0=initial[0],a1=initial[1];
 for(let i=0;i<steps.length;i++){
  const [side,to]=steps[i],from=side===0?a0:a1;
  if(progress>=i+1){if(side===0)a0=to;else a1=to;pointInto(to,feet[side].position);rotationInto(to,feet[side].rotation);feet[side].planted=true;feet[side].surface=to.surface;continue;}
  if(progress>i){const k=progress-i,level=from.ground&&to.ground,s=level?ease(0,1,k):ease(.3,.8,k);pointInto(from,_swingA);pointInto(to,_swingB);const position=feet[side].position.copy(_swingA).lerp(_swingB,s),height=Math.max(_swingA.y,_swingB.y)+.08;
   position.y=level?_swingA.y+(_swingB.y-_swingA.y)*s+Math.sin(Math.PI*k)**2*.08:k<.3?_swingA.y+(height-_swingA.y)*ease(0,.3,k):k>.8?height+(_swingB.y-height)*ease(.8,1,k):height;
   rotationInto(from,feet[side].rotation).slerp(rotationInto(to,_swingRotB),s);feet[side].planted=false;feet[side].surface='swing';
  }break;
 }
 const turn=boarding?ease(.55,.69,t):ease(.364,.508,t),seat=boarding?ease(.82,1,t):1-ease(0,.22,t),unroll=boarding?0:ease(.22,.7,t);
 _out.orientation.copy(_bodyQ).slerp(_rigQ,unroll).multiply(_rotTmp.setFromAxisAngle(_up,boarding?-Math.PI/2*(1-turn):Math.PI/2*turn));
 const standing=_out.hip.copy(feet[0].position).add(feet[1].position).multiplyScalar(.5).addScaledVector(_up,.76302);
 // Ground walking supports the pelvis from the lower planted shoe. Retain
 // that height at the boarding handoff when a paving lip raises one boot,
 // then release it continuously as the first stair step takes the load.
 if(boarding)standing.y-=Math.abs(feet[0].position.y-feet[1].position.y)*.5*(1-ease(0,1,progress));
 body.localToWorld(_seated.set(0,1.9899998,.4299999));
 standing.lerp(_seated,seat);
 _out.seat=seat;_out.progress=progress;_out.kind=kind;_out.t=t;
 return _out;
}

