import {createJoeSurfaceFinish} from './under-green-actor-surfaces.js';
import {attackActing} from './under-green-attack-acting.js';
import {featheredContactGeometry,contactShadeMaterial} from './under-green-contact-shade.js';
import {buildGrassScythe} from './under-green-scythe-scene.js';
import {SCYTHE_HOLDS,SCYTHE_CONTACT} from './under-green-scythe.js';
import {createSwingBody} from './under-green-swing-body.js';
import {createBodyLanguage} from './under-green-body-language.js';
import {TRIMMER,trimmerPose} from './under-green-trimmer.js';
import {solveTwoBoneGrip} from './two-bone-ik.js';
import {createPlantedFootwork,createWalkingSupports} from './under-green-footwork.js';
import {createFootContactEvents} from './foot-contact-events.js';
import { preloadJoeExpressions,createJoeExpressionRig,underGreenJoeExpression } from './joe-expression-maps.js';
import {contourUnderGreenJoe,attachJoeDetails,computeDoorKickPose} from './under-green-joe-craft.js';
import {pruneAnimationClips} from './animation-clip-prune.js';
import {floodFor} from './under-green-flood.js';
import {WATERS,inWater} from './under-green-course.js';
import * as THREE from './vendor/three/three.module.js';
import {GLTFLoader} from './vendor/three/addons/loaders/GLTFLoader.js';

// Longer steps retain the baked stance fraction and applied-distance timing.
// At double-support (`sin^2 = 0`) and sudden stops (`HIP_IDLE_DROP`), `-0.035m` preserves 100% ankle reach (`footError = 0`);
// at single-leg mid-stance (`sin^2 = 1`), the pelvis vaults upward (`+HIP_MID_VAULT`) instead of crouching!
const WALK_CYCLE=1.16,BAKED_CYCLE=.46/.62,HIP_FORWARD=.12,HIP_IDLE_DROP=.028,HIP_DS_DROP=.036,HIP_MID_VAULT=.026;
// Towering underground silhouette (~1.97m tall). Bind-matched longitudinal arm reach (`ARM_REACH`) extends
// humerus & forearm cleanly in bind space + `boneInverses` so elbows/wrists stay 100% seamless with `handError = 0`.
const JOE_SCALE=1.155,ARM_REACH=1.24,PALM=.058,STOOP=.125;
// Full 62,019-vertex organic rig for live close-up Joe; 17,843-vertex LOD rig for 16-frame baked shadow ghost.
const JOE_MODEL='./assets/models/joe-pixel-rig.glb',JOE_LOD_MODEL='./assets/models/joe-pixel-rig-lod.glb';
let joeModelBytes=null,joeLodBytes=null,joeExpressionJobs=null;

const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clampVal=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));

export function preloadTrimmerJoe({lod=false}={}){
 if(!lod&&!joeModelBytes){joeModelBytes=fetch(JOE_MODEL).then(response=>{if(!response.ok)throw Error('Joe could not load. Reload to retry.');return response.arrayBuffer();});joeModelBytes.catch(()=>{});}
 if(lod&&!joeLodBytes){joeLodBytes=fetch(JOE_LOD_MODEL).then(response=>{if(!response.ok)throw Error('Joe LOD could not load.');return response.arrayBuffer();}).catch(()=>preloadTrimmerJoe({lod:false}));}
 if(!joeExpressionJobs)joeExpressionJobs=preloadJoeExpressions();
 return lod?joeLodBytes:joeModelBytes;
}

export async function createTrimmerJoe(scene,materials,{lod=false}={}){
 const root=new THREE.Group();scene.add(root);
 const gltf=await new GLTFLoader().parseAsync(await preloadTrimmerJoe({lod}),'./assets/models/');
 const finish=createJoeSurfaceFinish();
 const actor=gltf.scene;root.add(actor);

 // Prune & dispose rigid push-mower nodes immediately so only Joe's skinned rig remains in memory & scene.
 const mowerNodes=[];
 actor.traverse(o=>{if(o.name==='MowerRigidBody'||o.name.startsWith('Wheel'))mowerNodes.push(o);});
 for(const node of mowerNodes){
  node.traverse(c=>{c.geometry?.dispose();if(c.material)(Array.isArray(c.material)?c.material:[c.material]).forEach(m=>m.dispose());});
  node.removeFromParent();
 }

 contourUnderGreenJoe(actor,{armReach:ARM_REACH});
 actor.scale.setScalar(JOE_SCALE);
 let chest=null,head=null;const bones=new Map();
 let skinMap=null,faceMap=null;actor.traverse(o=>{if(o.material){for(const m of (Array.isArray(o.material)?o.material:[o.material])){if(m.name==='Skin'&&m.map)skinMap=m.map;if(m.name==='Face'&&m.map)faceMap=m.map;}}});
 const expressionRig=await createJoeExpressionRig(faceMap,joeExpressionJobs);
 actor.traverse(o=>{
  if(o.isBone)bones.set(o.name,o);
  if(o.name==='Chest')chest=o;
  if(o.name==='Head')head=o;
  if(o.isMesh){
   o.frustumCulled=false;
   const list=Array.isArray(o.material)?o.material:[o.material];
   o.material=list.map(m=>{
    if(m.map){m.map.magFilter=THREE.NearestFilter;m.map.minFilter=THREE.NearestMipmapLinearFilter;}
    const mat=finish.material(m),face=m.name==='Face'&&!!o.geometry.attributes.color&&!!skinMap;
    mat.onBeforeCompile=s=>{
     if(face){
      s.uniforms.joeSkin={value:skinMap};Object.assign(s.uniforms,expressionRig.uniforms);
      s.vertexShader='attribute vec3 color; varying float faceWeight;\n'+s.vertexShader;
      s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfaceWeight=color.r;');
      s.fragmentShader='uniform sampler2D joeSkin; uniform sampler2D joeExpressionFrom; uniform sampler2D joeExpressionTo; uniform float joeExpressionBlend; varying float faceWeight;\n'+s.fragmentShader;
     }
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',(face?'diffuseColor *= mix(texture2D(joeExpressionFrom,vMapUv),texture2D(joeExpressionTo,vMapUv),joeExpressionBlend);\ndiffuseColor.rgb=mix(joeSkinSample(joeSkin),diffuseColor.rgb,clamp(faceWeight,0.,1.));':'#include <map_fragment>\n')+'diffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.78));');
    };
    mat.customProgramCacheKey=()=>face?'ug-joe-face-v3':'ug-joe-surface-v3-'+m.name;
    finish.decorate(mat);
    m.dispose();
    return mat;
   });
   if(o.material.length===1)o.material=o.material[0];
  }
 });

 const joeDetails=attachJoeDetails(actor,bones,finish);
 pruneAnimationClips(gltf.animations,actor);
 const mixer=new THREE.AnimationMixer(actor),clip=gltf.animations.find(a=>a.name.includes('PushWalk'))||gltf.animations[0],action=clip?mixer.clipAction(clip):null;
 const idleClip=gltf.animations.find(a=>a.name.includes('PlantedIdle')),idle=idleClip?mixer.clipAction(idleClip):null;action?.play();idle?.play();idle?.setEffectiveWeight(0);mixer.update(0);root.updateMatrixWorld(true);
 const basePose=[...bones.values()].map(bone=>({bone,position:bone.position.clone(),rotation:bone.quaternion.clone(),scale:bone.scale.clone()}));
 const footwork=createPlantedFootwork(),walkingSupports=createWalkingSupports(),footEvents=createFootContactEvents();
 action?.setEffectiveWeight(0);idle?.setEffectiveWeight(1);mixer.update(0);root.updateMatrixWorld(true);
 const legs=['L','R'].map(side=>({upper:bones.get('Thigh'+side),lower:bones.get('Shin'+side),foot:bones.get('Foot'+side),home:root.worldToLocal(bones.get('Foot'+side).getWorldPosition(new THREE.Vector3())),rotation:bones.get('Foot'+side).getWorldQuaternion(new THREE.Quaternion())}));

 // Cache the rigid shoe vertices in each foot's world-metre rigid frame so sole
 // clearance works identically at JOE_SCALE without uniform-scale drift.
 for(const leg of legs){
  const point=new THREE.Vector3(),bonePt=new THREE.Vector3(),boneInv=leg.foot.matrixWorld.clone().invert();
  const rigidInv=new THREE.Matrix4().compose(leg.foot.getWorldPosition(new THREE.Vector3()),leg.foot.getWorldQuaternion(new THREE.Quaternion()),new THREE.Vector3(1,1,1)).invert();
  leg.solePoints=[];const bonePoints=[];
  actor.traverse(mesh=>{
   if(!mesh.isSkinnedMesh||mesh.userData.joeDetail)return;const index=mesh.skeleton.bones.indexOf(leg.foot);if(index<0)return;
   const positions=mesh.geometry.attributes.position,indices=mesh.geometry.attributes.skinIndex,weights=mesh.geometry.attributes.skinWeight;
   for(let i=0;i<positions.count;i++){
    let weight=0;for(let c=0;c<4;c++)if(indices.getComponent(i,c)===index)weight+=weights.getComponent(i,c);
    if(weight>.95){
     mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
     bonePt.copy(point).applyMatrix4(boneInv);bonePoints.push(bonePt.clone());
     point.applyMatrix4(rigidInv);leg.solePoints.push(point.clone());
    }
   }
  });
  leg.soleCenter=new THREE.Box3().setFromPoints(bonePoints).getCenter(new THREE.Vector3());
 }
 const soleMatrix=new THREE.Matrix4();
 function soleHeight(leg,position,rotation){
  if(!leg.solePoints.length)return position.y-.14;
  const m=soleMatrix.makeRotationFromQuaternion(rotation).elements;let lowest=Infinity;
  for(const v of leg.solePoints)lowest=Math.min(lowest,m[1]*v.x+m[5]*v.y+m[9]*v.z);
  return position.y+lowest;
 }
 function clearSole(leg,position,rotation){
  const correction=.002-soleHeight(leg,position,rotation);if(correction<=0)return false;
  position.y=Math.ceil((position.y+correction)*1e9)/1e9;return true;
 }
 action?.setEffectiveWeight(1);idle?.setEffectiveWeight(0);
 const arms=['L','R'].map((side,index)=>{
  const hold=SCYTHE_HOLDS[index],upper=bones.get('UpperArm'+side),lower=bones.get('Forearm'+side),hand=bones.get('Hand'+side);
  const align=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),new THREE.Vector3(hold.axis[0],hold.axis[1],-hold.axis[2]).normalize());
  const palm=hand.getWorldPosition(new THREE.Vector3()).sub(lower.getWorldPosition(new THREE.Vector3())).normalize();
  return {side:index===0?-1:1,hold,upper,lower,hand,align,palm,rest:hand.getWorldQuaternion(new THREE.Quaternion())};
 });
 const swingBody=createSwingBody(),bodyLanguage=createBodyLanguage();
 const tool=new THREE.Group();root.add(tool);const body=new THREE.Group();body.position.set(0,-TRIMMER.pivotHeight,TRIMMER.pivotForward);tool.add(body);
 let lastRun=null,lastTime=0,blend=0,idleTime=0;
 // Authoritative `dt`-smoothed inertial state (zero update when `dt === 0` on Pause or duplicate render).
 let smoothTurn=0,smoothSpeed=0,smoothWade=0,gazeYaw=0,gazePitch=0,toolLagA=0,toolLagP=0;
 const state={handError:0,handPositions:[],grips:[],footPositions:[],blade:null,pose:'carry'};
 const scythe=buildGrassScythe(body,materials);
 const footShadows=['FootL','FootR'].map(name=>{const mesh=new THREE.Mesh(featheredContactGeometry(),contactShadeMaterial(.36));mesh.name='Joe contact shade '+name;mesh.rotation.x=-Math.PI/2;mesh.scale.set(.22,.32,1);mesh.renderOrder=-3;root.add(mesh);return mesh;});

 let initialized=false;
 const qRootFeet=new THREE.Quaternion(),qRoot=new THREE.Quaternion(),qTool=new THREE.Quaternion(),qTurn=new THREE.Quaternion(),qRot=new THREE.Quaternion(),qHead=new THREE.Quaternion(),qKickFoot=new THREE.Quaternion(),qAnkleRoll=new THREE.Quaternion();
 const vShift=new THREE.Vector3(),vHip=new THREE.Vector3(),vLocal=new THREE.Vector3(),vDrive=new THREE.Vector3(),vPole=new THREE.Vector3(),vGrip=new THREE.Vector3(),vPalm=new THREE.Vector3(),vTmp=new THREE.Vector3(),vRight=new THREE.Vector3(1,0,0),vRightWorld=new THREE.Vector3();
 const vHomes=[new THREE.Vector3(),new THREE.Vector3()],qLegRots=[new THREE.Quaternion(),new THREE.Quaternion()];
 const rawFeetScratch=legs.map(()=>({position:new THREE.Vector3(),rotation:new THREE.Quaternion(),corrected:false}));
 const footHeights=[0,0],rawPosList=[rawFeetScratch[0]?.position,rawFeetScratch[1]?.position],rawRotList=[rawFeetScratch[0]?.rotation,rawFeetScratch[1]?.rotation];
 const soundFeet=[{x:0,y:0,height:0},{x:0,y:0,height:0}];
 const bladeNear={x:0,y:0,height:0},bladeFar={x:0,y:0,height:0},bladeState={near:bladeNear,far:bladeFar};
 const gripSaved=[[0,0,0],[0,0,0]],footContactsState=[{planted:false,settling:false,target:[0,0,0]},{planted:false,settling:false,target:[0,0,0]}];
 state.soleContacts=soundFeet;state.blade=bladeState;state.footContacts=footContactsState;

 return {root,contacts:state,update(r,reduced){
  const j=r.joe,enterU=j.phase==='enter'?Math.min(1,Math.max(0,j.age/.52)):1,enterPull=j.phase==='enter'?.48*(1-enterU*enterU*(3-2*enterU)):0;
  root.visible=j.phase!=='absent';root.position.set(j.x,0,-(j.y+enterPull));root.rotation.y=-j.yaw;
  if(lastRun!==r){
   lastRun=r;lastTime=r.time;blend=j.speed>.1?1:0;idleTime=0;
   smoothTurn=0;smoothSpeed=j.speed||0;smoothWade=0;gazeYaw=0;gazePitch=0;toolLagA=0;toolLagP=0;
   footwork.reset();walkingSupports.reset();footEvents.reset();swingBody.reset();bodyLanguage.reset();
  }
  if(j.phase==='absent'&&initialized){lastTime=r.time;state.pose='absent';footEvents.update({owner:r,time:r.time,body:j,feet:soundFeet,phase:'absent',enabled:false});return;}
  const pose=trimmerPose(j),kick=reduced?null:computeDoorKickPose(j);
  const dt=Math.max(0,Math.min(.1,r.time-lastTime));lastTime=r.time;

  // Restore mixer base pose before procedural edits so duplicate renders cannot accumulate turns.
  for(const base of basePose){base.bone.position.copy(base.position);base.bone.quaternion.copy(base.rotation);base.bone.scale.copy(base.scale);}
  const enteringStride=j.phase==='enter'&&j.age>=.36&&enterU<1;
  const moving=j.speed>.1||enteringStride;blend+=(Number(moving&&!kick)-blend)*(1-Math.exp(-dt*11));if(!reduced)idleTime+=dt;

  // Inertial smoothing on turning, acceleration surge, wading drag, player gaze tracking, and carried scythe follow-through.
  const wave=reduced?0:1,attacking=['windup','sweep','recover'].includes(j.phase);
  if(dt>0){
   const turnEase=1-Math.exp(-dt*9),speedEase=1-Math.exp(-dt*6),wadeEase=1-Math.exp(-dt*5),gazeEase=1-Math.exp(-dt*8.5),lagEase=1-Math.exp(-dt*10);
   smoothTurn+=((reduced?0:(j.turnRate||0))-smoothTurn)*turnEase;
   smoothSpeed+=((j.speed||0)-smoothSpeed)*speedEase;
   const floodD=floodFor(r).depth,chanD=WATERS.some(w=>inWater(j,w,-.05))?.15:0;
   const targetWade=reduced?0:clampVal(Math.max(floodD,chanD)/.34,0,1);
   smoothWade+=(targetWade-smoothWade)*wadeEase;
   let targetGazeYaw=0,targetGazePitch=0;
   if(!reduced&&r.player&&j.seen&&!['absent','enter','blocked','sweep'].includes(j.phase)){
    const dx=r.player.x-j.x,dy=r.player.y-j.y,dist=Math.hypot(dx,dy);
    const rel=wrapAngle(Math.atan2(dx,dy)-j.yaw);
    if(Math.abs(rel)<1.85&&dist>.35){
     targetGazeYaw=clampVal(-rel,-.54,.54);
     targetGazePitch=clampVal(((r.player.crouch?.42:.12)/Math.max(2.0,dist)),-.08,.18);
    }
   }
   gazeYaw+=(targetGazeYaw-gazeYaw)*gazeEase;
   gazePitch+=(targetGazePitch-gazePitch)*gazeEase;
   const targetLagA=(!attacking&&!kick&&!reduced)?clampVal(smoothTurn*.038,-.08,.08):0;
   const targetLagP=(!attacking&&!kick&&!reduced)?clampVal(((j.speed||0)-smoothSpeed)*.035,-.048,.058):0;
   toolLagA+=(targetLagA-toolLagA)*lagEase;
   toolLagP+=(targetLagP-toolLagP)*lagEase;
  }
  if(attacking||kick){toolLagA=0;toolLagP=0;}

  const walkDist=j.walk+(j.turnDistance||0)+(j.phase==='enter'?Math.max(0,.48-enterPull):0),stepCycle=((walkDist/WALK_CYCLE)%1+1)%1,stepAngle=stepCycle*Math.PI*2;
  if(action){action.time=(j.phase==='water-recovery'?1-stepCycle:stepCycle)*clip.duration;action.setEffectiveWeight(idle?blend:1);}
  if(idle){idle.time=reduced?0:idleTime*.25%idleClip.duration;idle.setEffectiveWeight(1-blend);}mixer.update(0);
  for(const base of basePose){base.position.copy(base.bone.position);base.rotation.copy(base.bone.quaternion);base.scale.copy(base.bone.scale);}

  // Asymmetric respiratory rhythm (faster inhale, slower exhale) driving both chest pitch & subtle clavicle heave.
  const breathRate=j.seen?3.25:1.65,bPhase=r.time*breathRate;
  const breathWave=wave*Math.sin(bPhase-.24*Math.cos(bPhase));
  const breath=breathWave*.0135;
  const clavicleLift=breathWave*.0038;

  // Match bind-pose `ARM_REACH` on Forearm & Hand local translations so skinning is 100% tear-free (`M * IBM = I`).
  for(const arm of arms){
   arm.upper.position.y-=.010-clavicleLift;
   arm.upper.position.z-=.032*(1-.3*blend);
   arm.lower.position.multiplyScalar(ARM_REACH);
   arm.hand.position.multiplyScalar(ARM_REACH);
  }

  const strideOrg=blend*wave,wadeStride=strideOrg*smoothWade;
  const accelLean=wave*clampVal(((j.speed||0)-smoothSpeed)*.054,-.042,.068);
  const bankScale=clampVal(smoothSpeed/2.2,.25,1);
  const turnBank=-smoothTurn*.026*bankScale*wave;
  const turnTwist=-smoothTurn*.030*wave;
  // Non-repeating two-frequency postural weight shift while stationary
  const idleShift=wave*(1-blend)*(.68*Math.sin(idleTime*1.17)+.32*Math.sin(idleTime*1.93+.7));

  // Vertebral phase-lagged S-curve contrapposto spine (`stepAngle - 0.22`), wading brace, acceleration drive, and corner bank.
  const spine=bones.get('Spine');
  if(spine){
   spine.rotateX(STOOP+.028*wadeStride-accelLean+(kick?kick.spinePitch:0)+.026*Math.cos(stepAngle*2-.28)*strideOrg);
   spine.rotateY(.046*Math.sin(stepAngle-.22)*strideOrg+turnTwist*.55);
   spine.rotateZ(-.030*Math.sin(stepAngle-.22)*strideOrg+turnBank*.5+.014*idleShift);
   head?.rotateX(-STOOP*.48-.014*wadeStride+accelLean*.45+(kick?kick.headPitch:0));
  }
  root.updateMatrixWorld(true);
  root.getWorldQuaternion(qRootFeet);
  vRightWorld.copy(vRight).applyQuaternion(qRootFeet);

  // Compass-gait pelvis biomechanics + mid-stance weight-acceptance cushion (`sin2 > 0` preserves exact double-support ankle reach).
  const hips=bones.get('Hips');
  const sinStep=Math.sin(stepAngle),sin2=sinStep*sinStep;
  const weightAccept=.0055*Math.max(0,Math.cos(stepAngle*2-.55))*sin2*strideOrg;
  const walkHipOffset=(-HIP_DS_DROP+HIP_MID_VAULT*sin2)*blend-weightAccept;
  const hipVerticalOffset=-HIP_IDLE_DROP*(1-blend)+walkHipOffset-(kick?kick.hipDrop:0);
  const hipSway=(.027*sinStep+.009*sinStep*smoothWade+.006*Math.sin(stepAngle*3))*strideOrg+.0095*idleShift;
  const hipZ=-HIP_FORWARD*blend+(kick?kick.hipBack:0);
  vShift.set(hipSway,hipVerticalOffset,hipZ).applyQuaternion(qRootFeet);
  hips.getWorldPosition(vHip).add(vShift);
  hips.position.copy(hips.parent.worldToLocal(vHip));
  hips.rotateY(-.062*sinStep*strideOrg+(kick?kick.hipYaw:0));
  hips.rotateZ(.045*sinStep*strideOrg+turnBank*.35-.010*idleShift);
  root.updateMatrixWorld(true);

  for(let i=0;i<legs.length;i++){
   const rf=rawFeetScratch[i];legs[i].foot.getWorldPosition(rf.position);legs[i].foot.getWorldQuaternion(rf.rotation);
   vLocal.copy(rf.position);root.worldToLocal(vLocal);const center=legs[i].home.z-HIP_FORWARD*blend;
   vLocal.z=center+(vLocal.z-center)*(1+(WALK_CYCLE/BAKED_CYCLE-1)*blend);vLocal.y-=hipVerticalOffset+(kick?kick.hipDrop:0);
   let unpitchedHeight=null;
   if(kick){
    if(i===1){
     vLocal.x=legs[1].home.x+kick.kickSide;
     vLocal.y=legs[1].home.y+kick.kickLift;
     vLocal.z=legs[1].home.z-kick.kickForward;
     qKickFoot.setFromAxisAngle(vRight,kick.kickFootPitch);
     rf.rotation.copy(qRootFeet).multiply(legs[1].rotation).multiply(qKickFoot);
    }else{
     vLocal.x=legs[0].home.x-.03*kick.thrust;
     vLocal.y=legs[0].home.y;
     vLocal.z=legs[0].home.z+.06*kick.thrust;
     rf.rotation.copy(qRootFeet).multiply(legs[0].rotation);
    }
   }else if(strideOrg>.001){
    // Measure un-pitched sole height first so toe/heel pitch never tricks `walkingSupports` into planting an airborne swing foot!
    vTmp.copy(vLocal);root.localToWorld(vTmp);
    unpitchedHeight=soleHeight(legs[i],vTmp,rf.rotation);
    const swingGate=clampVal((unpitchedHeight-.010)/.042,0,1);
    if(swingGate>0){
     const relZ=vLocal.z-center;
     const lead=clampVal(-relZ/.26,0,1),trail=clampVal(relZ/.26,0,1);
     const anklePitch=(.18*lead-(.23+.08*smoothWade)*trail)*swingGate*strideOrg;
     vLocal.y+=(.019+.034*smoothWade)*swingGate*strideOrg;
     qAnkleRoll.setFromAxisAngle(vRightWorld,anklePitch);
     rf.rotation.premultiply(qAnkleRoll);
    }
   }
   rf.position.copy(root.localToWorld(vLocal));rf.corrected=clearSole(legs[i],rf.position,rf.rotation)||blend>.0001||!!kick;
   const pitchedHeight=soleHeight(legs[i],rf.position,rf.rotation);
   footHeights[i]=unpitchedHeight!==null?Math.max(pitchedHeight,unpitchedHeight):pitchedHeight;
   vHomes[i].copy(legs[i].home);root.localToWorld(vHomes[i]);
   qLegRots[i].copy(qRootFeet).multiply(legs[i].rotation);
  }
  const rawFeet=kick?rawFeetScratch:walkingSupports.update({time:r.time,moving,rootPosition:root.position,raw:rawFeetScratch,heights:footHeights});
  for(let i=0;i<rawFeet.length;i++){rawPosList[i]=rawFeet[i].position;rawRotList[i]=rawFeet[i].rotation;}
  const placedFeet=kick?null:footwork.update({time:r.time,moving,turnRate:j.turnRate||0,rootPosition:root.position,
   raw:rawPosList,rawRotations:rawRotList,homes:vHomes,rotations:qLegRots});
  const swing=swingBody.update(j,pose,dt);state.swing=swing;
  if(swing.active){
   vDrive.set(swing.shift,-swing.drop,-swing.reach).applyQuaternion(qRootFeet);
   hips.position.copy(hips.parent.worldToLocal(hips.getWorldPosition(vHip).add(vDrive)));hips.rotateY(swing.turn);root.updateMatrixWorld(true);
  }
  state.footError=0;
  for(let i=0;i<legs.length;i++){
   const fc=footContactsState[i];
   if(!placedFeet&&!rawFeet[i].corrected&&!swing.active){fc.planted=false;fc.settling=false;continue;}
   const leg=legs[i],foot=placedFeet?.[i]||rawFeet[i];
   // Subtle natural knee outward tracking (~4 deg) instead of robotic straight-ahead hinge.
   const kneeOut=(i===0?-.065:.065);
   vPole.set(kneeOut,0,-1).normalize().applyQuaternion(qRootFeet);
   clearSole(leg,foot.position,foot.rotation);
   state.footError=Math.max(state.footError,solveTwoBoneGrip(leg.upper,leg.lower,leg.foot,foot.position,vPole,foot.rotation));
   fc.planted=kick?(i===0||kick.thrust<.08):!!foot.planted;fc.settling=!!foot.settling;fc.target[0]=foot.position.x;fc.target[1]=foot.position.y;fc.target[2]=foot.position.z;
  }

  const acting=attackActing(j,pose);state.acting=acting;
  const intent=bodyLanguage.update(j,r.time,dt,reduced);state.intent=kick?'breach-kick':intent.intent;
  if(intent.active){chest?.rotateY(intent.chestYaw);chest?.rotateX(-intent.chestPitch);chest?.rotateZ(intent.chestRoll);head?.rotateY(intent.headYaw);head?.rotateX(intent.headPitch);}
  if(chest){
   chest.rotateY(acting.yaw+turnTwist*.45+gazeYaw*.24+.018*Math.sin(stepAngle-.42)*strideOrg+(kick?kick.chestYaw:0));
   chest.rotateX(acting.pitch+swing.pitch+breath+.016*wadeStride+accelLean*.35+(kick?kick.chestPitch:0));
   chest.rotateZ(acting.roll+swing.roll+turnBank*.5+.008*idleShift+(kick?kick.chestRoll:0));
  }
  if(head){
   const turnLead=wave*clampVal(-smoothTurn*.09,-.22,.22);
   head.rotateY(-acting.yaw-swing.turn*.9+turnLead+gazeYaw*.78);
   head.rotateX(pose.raised*.1-(acting.pitch+swing.pitch)*.6+gazePitch-breath*.35);
   head.rotateZ(-(acting.roll+swing.roll)*.65-turnBank*.35+.020*Math.sin(stepAngle-.18)*strideOrg-.008*idleShift);
   if(j.phase==='search'&&!reduced)head.rotateY(Math.sin(j.age*.8)*.2);
  }

  // Organic pendulum carry cadence + wading lift + damped turn/accel follow-through on the scythe (strictly zero during strikes).
  const freeCarry=!swing.active&&!attacking&&!kick;
  const carryBob=freeCarry?(strideOrg*.017*Math.sin(stepAngle*2-.38)+.024*wadeStride+breathWave*.003*(1-blend)):0;
  const carrySway=freeCarry?(strideOrg*.035*Math.cos(stepAngle-.28)+toolLagA):0;
  const carryPitch=freeCarry?(strideOrg*.026*Math.sin(stepAngle-.24)+toolLagP):0;
  const toolH=pose.height+carryBob+(kick?kick.toolLift:0);
  const toolP=pose.pitch+carryPitch+(kick?kick.toolPitch:0);
  const toolA=pose.angle+carrySway+(kick?kick.toolAngle:0);
  tool.position.set(0,toolH,-TRIMMER.pivotForward);tool.rotation.set(toolP,-toolA,0,'YXZ');root.updateMatrixWorld(true);
  state.handError=0;
  root.getWorldQuaternion(qRoot);tool.getWorldQuaternion(qTool);
  for(let ai=0;ai<arms.length;ai++){
   const arm=arms[ai],g=arm.hold.hand;qTurn.copy(qTool).multiply(arm.align);qRot.copy(qTurn).multiply(arm.rest);
   vPalm.copy(arm.palm).applyQuaternion(qTurn);
   vGrip.set(g[0],g[1],-g[2]);body.localToWorld(vGrip).addScaledVector(vPalm,-PALM);
   // Natural relaxed elbow hang, breathing rise & lagged stride pendulum on the IK pole vector.
   const elbowBreath=wave*Math.sin(bPhase+ai*.75)*.034;
   const elbowSwing=strideOrg*Math.sin(stepAngle-.22+(ai===0?0:Math.PI))*.072+toolLagA*.35;
   vPole.set(arm.side*(.72+elbowBreath),-.46-.038*Math.abs(elbowSwing),.56+elbowSwing).applyQuaternion(qRoot);
   state.handError=Math.max(state.handError,solveTwoBoneGrip(arm.upper,arm.lower,arm.hand,vGrip,vPole,qRot));
   gripSaved[ai][0]=vGrip.x;gripSaved[ai][1]=vGrip.y;gripSaved[ai][2]=vGrip.z;
  }
  for(let i=0;i<legs.length;i++){
   legs[i].foot.getWorldPosition(vTmp);legs[i].foot.getWorldQuaternion(qTurn);
   soundFeet[i].x=vTmp.x;soundFeet[i].y=-vTmp.z;soundFeet[i].height=soleHeight(legs[i],vTmp,qTurn);
  }
  finish.bind(actor,root,arms);finish.update(r,soundFeet);initialized=true;
  expressionRig.set(underGreenJoeExpression(r));
  footEvents.update({owner:r,time:r.time,body:j,feet:soundFeet,phase:j.phase,enabled:root.visible&&['playing','aftermath'].includes(r.mode)});
  state.footsteps=footEvents.stats();
  for(let i=0;i<legs.length;i++){const height=Math.max(0,soundFeet[i].height),fade=Math.exp(-height*10);vTmp.copy(legs[i].soleCenter);const center=root.worldToLocal(legs[i].foot.localToWorld(vTmp));footShadows[i].position.set(center.x,.004,center.z);footShadows[i].scale.set(.22+height*.13,.32+height*.13,1);footShadows[i].material.opacity=.36*fade;}
  root.updateMatrixWorld(true);
  vTmp.set(SCYTHE_CONTACT.near[0],TRIMMER.bladeHeight,-SCYTHE_CONTACT.near[1]);body.localToWorld(vTmp);bladeNear.x=vTmp.x;bladeNear.y=-vTmp.z;bladeNear.height=vTmp.y;
  vTmp.set(SCYTHE_CONTACT.far[0],TRIMMER.bladeHeight,-SCYTHE_CONTACT.far[1]);body.localToWorld(vTmp);bladeFar.x=vTmp.x;bladeFar.y=-vTmp.z;bladeFar.height=vTmp.y;
  state.pose=j.phase;state.walkWeight=blend;state.turnHeading=j.yaw;

 },prepare(renderer){expressionRig.prepare(renderer);},shadowCasters(){const meshes=[];for(const group of [actor,tool])group.traverseVisible(o=>{if(o.isMesh)meshes.push(o);});return meshes;},drainFootsteps:()=>footEvents.drain(),inspectMeshPoints(){
  root.updateMatrixWorld(true);
  const points=[],point=new THREE.Vector3(),rest=new THREE.Vector3();
  for(const [group,kind]of [[actor,'body'],[tool,'weapon']])group.traverseVisible(mesh=>{
   if(!mesh.isMesh)return;
   const pos=mesh.geometry.attributes.position,count=pos.count,dense=mesh.isSkinnedMesh&&count>25000;
   for(let i=0;i<count;i++){
    if(dense){
     rest.fromBufferAttribute(pos,i);
     // Always sample 100% of boots/soles, head/hair crown, and outer arms/shoulders; stride interior torso by 2.
     if(rest.y>=.30&&rest.y<=1.58&&Math.abs(rest.x)<=.19&&(i&1)===1)continue;
    }
    mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
    points.push({kind,x:point.x,y:-point.z,height:point.y,radius:.012});
   }
  });
  return points;
 },stats:()=>{
  const handPositions=arms.map(arm=>arm.hand.getWorldPosition(vTmp).toArray());
  const grips=gripSaved.map(g=>[...g]);
  const footPositions=['FootL','FootR'].map(name=>root.worldToLocal(bones.get(name).getWorldPosition(vTmp)).toArray());
  const soleContacts=soundFeet.map(f=>({...f}));
  const soleHeights=soundFeet.map(f=>Math.round(f.height*1e9)/1e9);
  const contactShade=footShadows.map((mesh,i)=>({soleHeight:soundFeet[i].height,opacity:mesh.material.opacity,position:mesh.getWorldPosition(vTmp).toArray()}));
  const headRotation=head?.getWorldQuaternion(qHead).toArray();
  return {model:lod?'joe-pixel-rig-lod.glb':'joe-pixel-rig.glb',scale:JOE_SCALE,weapon:'grass-scythe',scythe:scythe.stats(),surfaces:finish.stats(),animated:!!action,grip:'two-bone IK',...state,swing:state.swing?{...state.swing}:undefined,expression:expressionRig.stats(),handPositions,grips,footPositions,soleContacts,soleHeights,contactShade,headRotation,blade:{near:{...bladeNear},far:{...bladeFar}}};
 },dispose(){joeDetails.dispose();expressionRig.dispose();finish.dispose();scythe.dispose();mixer.stopAllAction();footShadows.forEach(m=>m.material.dispose());root.traverse(o=>{o.geometry?.dispose();});root.removeFromParent();}};
}
