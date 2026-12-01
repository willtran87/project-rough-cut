import {createRunnerBalance} from './runner-balance.js';
import {createRunnerGearCraft} from './runner-gear-craft.js';
import {runnerSoleSupport} from './runner-sole.js';
import {createFootContactEvents} from './foot-contact-events.js';
import {createRunnerGait} from './runner-gait.js';
import {ejectionPose,ejectionBalance} from './runner-drama.js';
import * as THREE from './vendor/three/three.module.js';
import {mergeIndexedGeometries} from './indexed-geometry.js';
import {runnerMaterials} from './runner-materials.js';
import {createRunnerGarmentCraft} from './runner-garment-craft.js';
import {createRunnerHead,createRunnerHair} from './runner-head-craft.js';
const smooth=t=>t*t*(3-2*t);
function soleHeight(hip,knee,side,lean,roll,ankle=0){
 const a=hip+knee+ankle,ca=Math.cos(a),sa=Math.sin(a),cl=Math.cos(lean),sl=Math.sin(lean),cr=Math.cos(roll),sr=Math.sin(roll),hy=.88-.4*Math.cos(hip)-.37*Math.cos(hip+knee),hz=-.4*Math.sin(hip)-.37*Math.sin(hip+knee);
 const cy=cr*Math.cos(a+lean),cz=-cr*Math.sin(a+lean);
 const center=(y,z)=>side*.112*sr+cr*((hy+y*ca-z*sa)*cl-(hz+y*sa+z*ca)*sl);
 // Same shaped outsole as terrain IK, transformed through hip/knee/torso.
 return center(0,0)+runnerSoleSupport(sr,cy,cz);
}

// Shares the cart driver's palette and prepared materials. Rigid limb batches
// keep the escape readable without another model download or skeleton shader.
export function createChaseRunner(scene,materials,groundHeight=null,clothMap,faceMap,hairMap,gearMap){
 const finish=runnerMaterials(materials,clothMap,faceMap,hairMap,gearMap);materials=finish.materials;
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);scene.add(root);
 const round=new THREE.IcosahedronGeometry(1,2),fine=new THREE.IcosahedronGeometry(1,1),box=new THREE.BoxGeometry(1,1,1);
 const garmentCraft=createRunnerGarmentCraft(THREE);
 const gearCraft=createRunnerGearCraft(THREE);
 // Anatomical connected sleeves/trousers with rounded dome joint sockets and
 // directional muscle/cloth contours (quads, calves, forearms, elbow/knee folds).
 const garment=(rings,depth,kind='')=>{
  const g=new THREE.LatheGeometry(rings.map(([r,y])=>new THREE.Vector2(r,y)),20);g.scale(1,1,depth);
  const p=g.attributes.position,yMin=rings[0][1],yMax=rings.at(-1)[1],span=Math.max(.01,yMax-yMin);
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),u=(y-yMin)/span,x=p.getX(i),z=p.getZ(i)/depth,r=Math.hypot(x,z);
   if(r>.015){
    const a=Math.atan2(z,x),cosA=Math.cos(a),sinA=Math.sin(a);
    let fold=1+.018*Math.sin(y*48+a*2)+.009*Math.cos(y*77-a*3),dz=0;
    if(kind==='sleeve'){
     // Bicep/tricep depth and localized inner-elbow cloth gathers near u ~ .18.
     fold+=.035*Math.abs(sinA)*Math.sin(u*Math.PI);
     fold+=.022*Math.max(0,-sinA)*Math.exp(-(((u-.20)/.14)**2))*Math.sin(y*85);
    }else if(kind==='forearm'){
     // Proximal brachioradialis fullness tapering to an oval wrist.
     fold+=.045*Math.sin(Math.pow(u,.7)*Math.PI)*.7-.035*(1-u)*(sinA*sinA);
    }else if(kind==='thigh'){
     // Anterior quadriceps sweep (-Z forward) and hip/inner-knee trouser creases.
     dz=-.012*Math.sin(u*Math.PI);
     fold+=.032*Math.max(0,-sinA)*Math.sin(u*Math.PI)+.018*Math.exp(-(((u-.16)/.12)**2))*Math.sin(y*92+cosA*2);
    }else if(kind==='shin'){
     // Posterior gastrocnemius calf curve (+Z rear) tapering cleanly to the ankle.
     const calf=Math.exp(-(((u-.66)/.22)**2));
     dz=.015*calf;
     fold+=.055*Math.max(0,sinA)*calf-.025*(1-u);
    }
    p.setX(i,x*fold);p.setZ(i,p.getZ(i)*fold+dz);
   }
  }
  g.computeVertexNormals();return g;
 };
 const sleeve=garment([[0,-.325],[.052,-.322],[.068,-.305],[.076,-.25],[.080,-.14],[.088,-.065],[.086,-.005],[.064,.028],[.036,.042],[0,.045]],1.05,'sleeve');
 const forearm=garment([[0,-.262],[.046,-.258],[.058,-.245],[.064,-.19],[.072,-.09],[.072,.012],[.052,.032],[0,.038]],1.04,'forearm');
 const thigh=garment([[0,-.428],[.058,-.424],[.077,-.408],[.087,-.30],[.101,-.13],[.108,.015],[.078,.038],[0,.044]],1.10,'thigh');
 const shin=garment([[0,-.372],[.050,-.368],[.064,-.355],[.069,-.26],[.082,-.12],[.078,.015],[.056,.034],[0,.040]],1.06,'shin');
 function part(parent,x,y,z,shapes,name=''){
  const group=new THREE.Group();group.position.set(x,y,z);parent.add(group);const batches=new Map(),transform=new THREE.Object3D();
  group.name=name;
  for(const [type,geometry,px,py,pz,sx,sy,sz,rx=0,ry=0,rz=0]of shapes){const g=geometry.clone();transform.position.set(px,py,pz);transform.scale.set(sx,sy,sz);transform.rotation.set(rx,ry,rz);transform.updateMatrix();g.applyMatrix4(transform.matrix);if(type==='skin'&&g.attributes.uv){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.012+uv.getX(i)*.025,.10+uv.getY(i)*.8);}if(!batches.has(type))batches.set(type,[]);batches.get(type).push(g);}
  for(const [type,list]of batches){
   const merged=mergeIndexedGeometries(list);
   merged.setAttribute('aSeatZone',new THREE.BufferAttribute(new Float32Array(merged.attributes.position.count),1));
   group.add(new THREE.Mesh(merged,materials[type]));list.forEach(g=>g.dispose());
  }
  return group;
 }
 const shirtProfile=[[0,-.23],[.17,-.23],[.18,-.2],[.185,-.17],[.181,-.12],[.178,-.07],[.18,-.04],[.187,.0],[.2,.05],[.21,.10],[.219,.16],[.23,.23],[.22,.26],[.202,.29],[.15,.32],[.085,.34],[0,.34]];
 const shirt=new THREE.LatheGeometry(shirtProfile.map(([r,y])=>new THREE.Vector2(r,y)),28);shirt.scale(1,1,.69);
 const clothPositions=shirt.attributes.position;for(let i=0;i<clothPositions.count;i++){const y=clothPositions.getY(i),x=clothPositions.getX(i),z=clothPositions.getZ(i),a=Math.atan2(z/.69,x),weight=Math.max(0,1-Math.abs(y-.01)/.31),chestLift=Math.max(0,-z/.16)*Math.exp(-(((y-.13)/.11)**2))*.010,lumbarTuck=Math.max(0,z/.16)*Math.exp(-(((y+.08)/.11)**2))*-.010,fold=1+weight*(.022*Math.sin(y*43+a*3)+.011*Math.sin(y*76-a*2));clothPositions.setX(i,x*fold);clothPositions.setZ(i,z*fold-chestLift-lumbarTuck);}shirt.computeVertexNormals();
 const torsoShapes=[['cloth',shirt,0,0,0,1,1,1],['paint',box,-.105,.19,-.149,.065,.042,.009],['cloth',box,.1,.13,-.151,.085,.088,.014],['cloth',fine,.1,.175,-.16,.046,.018,.012],['iron',box,0,-.2,0,.35,.045,.24],['brass',box,0,-.2,-.13,.045,.03,.014],['skin',round,0,.35,0,.073,.10,.075]];
 // Belt loops and placket sit over a continuous folded cloth surface.
 for(const side of [-1,1]){
  torsoShapes.push(['cloth',box,side*.119,-.19,-.129,.022,.075,.012]);
 }
 torsoShapes.push(['cloth',box,0,.04,-.143,.018,.36,.013]);
 for(const y of [-.11,-.02,.07,.16,.25])torsoShapes.push(['iron',fine,0,y,-.155,.006,.006,.005]);
 torsoShapes.push(...garmentCraft.torso(shirtProfile));
 const torso=part(body,0,1.08,0,torsoShapes,'work-shirt');
 const collar=new THREE.BufferGeometry();collar.setAttribute('position',new THREE.Float32BufferAttribute([-.11,.035,0,-.02,.01,-.025,-.05,-.07,-.025,.11,.035,0,.05,-.07,-.025,.02,.01,-.025],3));collar.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,1,0,0,1,1,0,1,1],2));collar.setIndex([0,1,2,3,4,5]);collar.computeVertexNormals();
 part(torso,0,.29,-.14,[['paint',collar,0,0,0,1,1,1],['cloth',box,0,-.15,-.035,.018,.3,.012]]);
 const portrait=createRunnerHead(THREE),scalp=createRunnerHair(THREE);
 const headShapes=[['face',portrait,0,0,0,1,1,1],['hair',scalp,0,0,0,1,1,1]];
 for(const side of [-1,1]){
  headShapes.push(['skin',round,side*.139,-.018,.008,.024,.047,.027],['skin',fine,side*.151,-.016,-.012,.009,.028,.012]);
 }
 const head=part(body,0,1.61,0,headShapes,'head');
 const arms=[],legs=[],elbows=[],knees=[],ankles=[];
 for(const side of [-1,1]){
  const arm=part(body,side*.224,1.32,0,[['cloth',sleeve,0,0,0,1,1,1],['cloth',round,0,-.015,.008,.086,.082,.089]],'upper-sleeve');arms.push(arm);
  const hand=[['cloth',forearm,0,0,0,1,1,1],['cloth',round,0,-.24,0,.066,.023,.065],...gearCraft.glove(round,fine,box,side)];
  hand.push(...garmentCraft.cuff());elbows.push(part(arm,0,-.28,0,hand,'cuff-hand'));
  const leg=part(body,side*.112,.88,0,[['trousers',thigh,0,0,0,1,1,1],['trousers',box,side*.077,-.15,-.025,.017,.135,.085],['trousers',fine,side*.083,-.08,-.025,.018,.023,.052],...garmentCraft.trousers()],'trousers');legs.push(leg);
  const boot=[['trousers',shin,0,0,.005,1,1,1],...gearCraft.boot(round,box)];
  const knee=part(leg,0,-.4,0,boot.filter(shape=>shape[0]==='trousers'),'boot-shin');knees.push(knee);
  ankles.push(part(knee,0,-.37,0,boot.filter(shape=>shape[0]!=='trousers').map(shape=>{const copy=shape.slice();copy[3]+=.37;return copy;}),'boot'));
 }
 // Bake the seated pose during preparation, merging by material. Running
 // needs independent joints; driving keeps nine draws while shader zones steer
 // the arms on the wheel, turn the head into corners, and breathe naturally.
 const seatedRoot=new THREE.Group(),seatBatches=new Map(),currentDriverPose=new THREE.Vector4();
 root.position.set(-.36,.38,.2);body.rotation.x=-.12;head.rotation.x=.10;
 for(let i=0;i<2;i++){legs[i].rotation.set(1.48,0,0);knees[i].rotation.set(-1.48,0,0);arms[i].rotation.set(.67,0,(i?1:-1)*.02);elbows[i].rotation.set(.26,0,0);}
 root.updateMatrixWorld(true);
 const hasAncestor=(node,target)=>{for(let p=node;p;p=p.parent)if(p===target)return true;return false;};
 root.traverse(m=>{
  if(!m.isMesh)return;
  const g=m.geometry.clone().applyMatrix4(m.matrixWorld);
  const zone=g.attributes.aSeatZone,pos=g.attributes.position;
  if(hasAncestor(m,head)){
   for(let i=0;i<zone.count;i++)zone.setX(i,2.0);
  }else{
   const armIdx=hasAncestor(m,arms[0])?0:hasAncestor(m,arms[1])?1:-1;
   if(armIdx>=0){
    const sx=-.36+(armIdx===0?-1:1)*.224,sy=1.69,sz=.042;
    for(let i=0;i<zone.count;i++){
     const d=Math.hypot(pos.getX(i)-sx,pos.getY(i)-sy,pos.getZ(i)-sz);
     const t=Math.max(0,Math.min(1,(d-.05)/.44));
     zone.setX(i,.02+.98*t*t*(3-2*t));
    }
   }
  }
  if(!seatBatches.has(m.material))seatBatches.set(m.material,[]);
  seatBatches.get(m.material).push(g);
 });
 for(const [material,list]of seatBatches){
  const seatMesh=new THREE.Mesh(mergeIndexedGeometries(list),material);
  seatMesh.onBeforeRender=()=>{finish.driverPose?.value.copy(currentDriverPose);};
  seatMesh.onAfterRender=()=>{finish.driverPose?.value.set(0,0,0,0);};
  seatedRoot.add(seatMesh);
  list.forEach(g=>g.dispose());
 }
 scene.add(seatedRoot);seatedRoot.visible=false;
 root.position.set(0,0,0);body.rotation.set(0,0,0);head.rotation.set(0,0,0);for(const limb of [...legs,...knees,...arms,...elbows])limb.rotation.set(0,0,0);
 const upperBody=new THREE.Group();upperBody.name='runner-upper-body';upperBody.position.y=.88;body.add(upperBody);for(const part of [torso,head,...arms]){part.position.y-=.88;upperBody.add(part);}
 const balance=createRunnerBalance();
 const footContacts=createFootContactEvents(),contactFeet=[{x:0,y:0,height:0},{x:0,y:0,height:0}];
 const gait=createRunnerGait(groundHeight),target=new THREE.Vector3(),inverseBody=new THREE.Quaternion(),soleRotation=new THREE.Quaternion(),pitchRotation=new THREE.Quaternion(),soleEuler=new THREE.Euler();
 const deathParts=[];root.traverse(m=>{if(m.isMesh)deathParts.push({mesh:m,positions:m.geometry.attributes.position.array});});
 const deathAxis=new THREE.Vector3(),ejectPose={},ejectBalance={};
 let supportedDeath=null,supportAge=-1,supportLift=0,supportChecks=0;let phase=0,blend=0,facing=null,ejectionPhase='none',posedFoot=null,poseTurn=0;root.visible=false;
 return {root,body,contactAnchors:{feet:ankles,body:torso},attachUpperBody(object){
  // Accessories follow breathing/braking and participate in the same defeat
  // support calculation as the body. Called during scene preparation only.
  object.position.y-=.88;upperBody.add(object);
  object.traverse(m=>{if(m.isMesh)deathParts.push({mesh:m,positions:m.geometry.attributes.position.array});});
  supportedDeath=null;
 },seated(parent,cart,reduced,time){
  if(seatedRoot.parent!==parent)parent.add(seatedRoot);
  seatedRoot.visible=true;root.visible=false;
  const steer=cart.steer||0,speed=cart.speed||0,t=time||0;
  const roll=reduced?0:-steer*(.018+Math.min(1,Math.abs(speed)/14)*.028);
  const pitch=reduced?0:Math.sin(t*1.75)*.005;
  // Pivot torso roll/pitch cleanly around the driver's seat cushion (-.36, 1.18, .12).
  seatedRoot.rotation.set(pitch,0,roll);
  seatedRoot.position.set(1.18*Math.sin(roll),1.18*(1-Math.cos(roll)*Math.cos(pitch))+.36*Math.sin(roll),-.12*(1-Math.cos(pitch))-1.18*Math.sin(pitch));
  const wheelTurn=-steer*.40;
  const headScan=reduced?0:Math.sin(t*.95)*.038*(1-Math.min(1,Math.abs(steer)*1.8));
  const headTurn=-steer*.30+headScan;
  const breath=reduced?0:Math.sin(t*1.75);
  currentDriverPose.set(wheelTurn,headTurn,pitch,breath);
 },drainContacts:()=>footContacts.drain(),stats:()=>({balance:{...balance.pose},footsteps:footContacts.stats(),phase:ejectionPhase,facing,strideBlend:blend,knees:knees.map(k=>k.rotation.x),elbows:elbows.map(e=>e.rotation.x),footing:gait.pose.feet.map(f=>({...f})),gaitPhase:phase,deathSupportChecks:supportChecks}),update(foot,dt,reduced,death=null,time=0){
  ejectionPhase='none';upperBody.position.set(0,.88,0);upperBody.rotation.set(0,0,0);torso.scale.set(1,1,1);
  seatedRoot.visible=false;
  root.visible=!!foot;if(!foot){phase=0;blend=0;facing=null;gait.reset();balance.reset();footContacts.reset();return;}
  if(root.parent!==scene)scene.add(root);
  if(posedFoot!==foot){facing=null;posedFoot=foot;poseTurn=0;}
  const heading=foot.moveYaw??foot.yaw,turn=facing===null?0:Math.atan2(Math.sin(heading-facing),Math.cos(heading-facing));facing=facing===null?heading:facing+turn*(1-Math.exp(-dt*24));
  if(dt>0)poseTurn=turn;
  // Absorb sharp changes in the torso while keeping the feet pointed within
  // fifteen degrees of real travel, including diagonal fence slides.
  if(foot.speed>.1){const error=Math.atan2(Math.sin(heading-facing),Math.cos(heading-facing));facing=heading-Math.max(-Math.PI/12,Math.min(Math.PI/12,error));}
  root.position.set(foot.x,0,-foot.y);root.rotation.set(0,-facing,0);body.position.set(0,0,0);body.rotation.set(0,0,0);head.rotation.set(0,0,0);torso.rotation.y=0;
  for(let i=0;i<2;i++){ankles[i].rotation.set(0,0,0);knees[i].rotation.set(0,0,0);elbows[i].rotation.set(.18,0,0);}
  if(death){
   balance.reset();footContacts.reset();
   const age=reduced?1.2:death.age,t=Math.max(0,Math.min(1,(age-.06)/.6)),fall=t*t*(3-2*t),slide=Math.min(.55,Math.max(0,age)*.7);
   // Preserve the runner's facing. A frontal strike knocks them backward;
   // a side strike tips them sideways instead of swivelling their whole body
   // into the mower's heading while they fall.
   const start=death.startYaw??death.yaw,delta=death.yaw-start,side=Math.sin(delta),forward=Math.cos(delta),lateral=Math.abs(side);
   root.rotation.y=-start;deathAxis.set(-forward,0,-side);body.quaternion.setFromAxisAngle(deathAxis,Math.PI*.5*fall);
   body.position.set(side*slide,0,-forward*slide);
   const rest=smooth(Math.max(0,Math.min(1,(age-.66)/.45))),flinch=reduced?0:Math.sin(Math.min(1,age/.3)*Math.PI)*(.22+(death.strength??.7)*.12);
   head.rotation.x=(.14*fall-flinch)*forward;head.rotation.z=.12*fall-flinch*side;
   for(let i=0;i<2;i++){
    const sign=i?1:-1,groundSide=sign*side>0,tuck=groundSide?1-lateral:1;
    legs[i].rotation.set(.06*fall*forward*(1-rest),0,sign*.16*fall*tuck*(1-rest*.6));
    const relaxedArm=sign*(.35*(1-lateral)-(groundSide?0:.65*lateral));
    arms[i].rotation.set((-.65*fall-flinch*1.8)*forward*(1-rest),0,sign*(.55*fall+flinch)*tuck*(1-rest)+relaxedArm*rest);
    knees[i].rotation.x=-.22*Math.sin(t*Math.PI);elbows[i].rotation.x=.18*(1-rest)+.65*Math.sin(t*Math.PI);
   }
   // Ground the actual rigid limb geometry. Only the short changing fall
   // needs a scan; repeated renders, pause and the settled aftermath reuse it.
   // No geometry rebuild, GPU upload or per-frame temporary objects.
   const groundedAge=Math.min(1.11,age);
   if(supportedDeath!==death||supportAge!==groundedAge){
    supportedDeath=death;supportAge=groundedAge;root.updateMatrixWorld(true);let floor=Infinity;
    for(const part of deathParts){const e=part.mesh.matrixWorld.elements,p=part.positions,a=e[1],b=e[5],c=e[9],d=e[13];for(let i=0;i<p.length;i+=3){const y=a*p[i]+b*p[i+1]+c*p[i+2]+d;if(y<floor)floor=y;}}
    supportLift=.015-floor;supportChecks++;
   }
   body.position.y=supportLift;
   return;
  }
  const gaitPose=gait.update(foot,time,facing);blend=gaitPose.blend;phase=gaitPose.phase;
  const pelvisYaw=Math.cos(phase)*blend*.046,pelvisList=reduced?0:Math.sin(phase)*blend*.024;
  const turnLean=reduced?0:-Math.max(-.055,Math.min(.055,poseTurn*.09))*blend;
  body.rotation.set(-blend*.095,pelvisYaw,turnLean+pelvisList);
  body.position.y=gaitPose.hipHeight-.88*Math.cos(body.rotation.x)+(reduced?0:Math.cos(phase*2)*.008*blend);
  // Counter-rotating thorax and stabilized horizon gaze during the running stride.
  torso.rotation.y=-pelvisYaw*1.65+Math.sin(phase)*blend*.032;
  head.rotation.x=blend*.05;
  head.rotation.y=Math.max(-.5,Math.min(.5,Math.atan2(Math.sin((foot.viewYaw??foot.yaw)-facing),Math.cos((foot.viewYaw??foot.yaw)-facing))))*.52+pelvisYaw*.65;
  head.rotation.z=reduced?0:-turnLean*.45-pelvisList*.5;
  inverseBody.copy(body.quaternion).invert();
  for(let i=0;i<2;i++){
   const sign=i?1:-1,f=gaitPose.feet[i];
   target.set(f.x,f.y,f.z).sub(body.position).applyQuaternion(inverseBody).sub(legs[i].position);
   // Analytic two-link solve, including lateral placement on a turn. The boot
   // gets its own pivot but retains its original two material draws.
   const reach=Math.min(.7699,Math.max(.031,target.length()));
   const knee=-Math.acos(Math.max(-1,Math.min(1,(reach*reach-.4*.4-.37*.37)/(2*.4*.37))));
   const along=.4+.37*Math.cos(knee),side=Math.asin(Math.max(-.9,Math.min(.9,target.x/along)));
   const hip=Math.atan2(-target.z,-target.y)+Math.atan2(-.37*Math.sin(knee),along*Math.cos(side));
   legs[i].rotation.set(hip,0,side);knees[i].rotation.x=knee;
   soleRotation.copy(body.quaternion).multiply(legs[i].quaternion).multiply(knees[i].quaternion).invert();
   pitchRotation.setFromEuler(soleEuler.set(f.pitch,0,f.roll||0));ankles[i].quaternion.copy(soleRotation).multiply(pitchRotation);
   const armSwing=Math.max(-1,Math.min(1,f.z/.39))*blend;
   const crossIn=-sign*Math.max(0,armSwing)*.11*blend;
   const clearZ=sign*(.040+.020*(1-Math.abs(armSwing))*blend);
   arms[i].rotation.set(armSwing*.54+.13*blend,crossIn,clearZ);
   elbows[i].rotation.set(.18+blend*.86+Math.max(0,armSwing)*.16-Math.max(0,-armSwing)*.06,-sign*(.06+Math.max(0,armSwing)*.09)*blend,0);
  }
  const balancePose=balance.update(foot,time,facing,reduced),balanceAge=foot.ejection?Math.max(0,time-foot.ejection.at):99,balanceWeight=Math.max(0,Math.min(1,(balanceAge-1.05)/.4));
  const readyStance=(1-blend)*balanceWeight;
  upperBody.rotation.set(balancePose.pitch*balanceWeight-.068*readyStance,-Math.max(-.10,Math.min(.10,poseTurn*.12))*blend,balancePose.roll*balanceWeight-pelvisList*.75);
  upperBody.position.y+=balancePose.shoulderLift*balanceWeight-.018*readyStance;
  torso.scale.z=1+balancePose.breath*.006*balanceWeight;torso.rotation.y+=.075*readyStance;
  const idleScan=reduced?0:Math.sin(time*1.15)*.065*readyStance;
  head.rotation.x-=balancePose.pitch*.5*balanceWeight-.052*readyStance;head.rotation.y+=idleScan;
  for(let i=0;i<2;i++){
   const sign=i?1:-1;
   arms[i].rotation.x+=balancePose.armBrace*balanceWeight+(i?-.11:.17)*readyStance;
   arms[i].rotation.z+=sign*.062*readyStance;
   elbows[i].rotation.x+=Math.abs(balancePose.armBrace)*.4*balanceWeight+(i?.32:.42)*readyStance;
  }
  const strideHeight=body.position.y;
  const e=foot.ejection,age=e?Math.max(0,time-e.at):99;
  if(e&&!reduced&&age<1.18){
   const p=ejectionPose(age,ejectPose),balance=ejectionBalance(age,ejectBalance),recover=smooth(Math.max(0,Math.min(1,(age-.86)/.32)));
   ejectionPhase=p.phase;
   root.position.x+=(e.seatX-e.x)*(1-p.travel);root.position.z-=(e.seatY-e.y)*(1-p.travel);
   root.position.y=p.height+Math.sin(p.travel*Math.PI)*Math.min(1,(e.incomingSpeed||0)/14)*.12;
   const turn=Math.atan2(Math.sin(foot.yaw-e.yaw),Math.cos(foot.yaw-e.yaw));root.rotation.y=-(e.yaw+turn*p.travel);
   body.rotation.x=p.tilt*(1-recover)+body.rotation.x*recover;body.rotation.z=e.side*p.roll;
   head.rotation.x=.10*(1-p.travel)-.12*Math.sin(p.travel*Math.PI);head.rotation.z=-e.side*p.roll*.24;
   torso.rotation.y=-e.side*(balance.air*.10+balance.plant*.06);
   let floor=Infinity;
   for(let i=0;i<2;i++){const sign=i?1:-1,leading=sign===-e.side;
    // The outside leg catches the landing; the other trails and then steps
    // through. One arm reaches to brace while the other guards the torso.
    const hipOffset=(leading?.18:-.18)*balance.air+(leading?.30:-.18)*balance.plant;
    const kneeOffset=(leading?-.22:.22)*balance.air+(leading?-.28:.22)*balance.plant;
    legs[i].rotation.set(p.hip*(1-recover)+legs[i].rotation.x*recover+hipOffset,0,sign*p.roll*.12);
    knees[i].rotation.x=p.knee*(1-recover)+knees[i].rotation.x*recover+kneeOffset;
    ankles[i].quaternion.slerpQuaternions(pitchRotation.identity(),ankles[i].quaternion,recover);
    arms[i].rotation.set(p.arm*(1-recover)+arms[i].rotation.x*recover+(leading?.22:-.12)*balance.air+(leading?1:.25)*balance.plant,0,sign*(.02+p.roll));
    elbows[i].rotation.x=p.elbow*(1-recover)+elbows[i].rotation.x*recover+(leading?-.20:.22)*balance.air+(leading?-.5:.2)*balance.plant;
    floor=Math.min(floor,soleHeight(legs[i].rotation.x,knees[i].rotation.x,sign,body.rotation.x,body.rotation.z,ankles[i].rotation.x));
   }
   // Exact seated origin on release; bend the legs to absorb the landing,
   // keeping the sole above the terrain before blending back to the stride.
   body.position.y=Math.max(strideHeight*recover,.012-floor-root.position.y)*p.travel;
  }

  const cos=Math.cos(facing),sin=Math.sin(facing);
  for(let i=0;i<2;i++){const f=gaitPose.feet[i],c=contactFeet[i];c.x=foot.x+cos*f.x-sin*f.z;c.y=foot.y-sin*f.x-cos*f.z;c.height=f.lift;}
  footContacts.update({owner:foot,time,body:foot,feet:contactFeet,enabled:age>=1.18,phase:foot.speed>.05?'run':gaitPose.turning>.1?'turn':'settle'});

 },dispose(){gearCraft.dispose();garmentCraft.dispose();round.dispose();fine.dispose();box.dispose();portrait.dispose();scalp.dispose();shirt.dispose();collar.dispose();for(const g of [sleeve,forearm,thigh,shin])g.dispose();finish.dispose();root.traverse(o=>o.geometry?.dispose());seatedRoot.traverse(o=>o.geometry?.dispose());seatedRoot.removeFromParent();root.removeFromParent();}};
}
