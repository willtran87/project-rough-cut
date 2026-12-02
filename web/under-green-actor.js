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
import {preloadJoeExpressions,createJoeExpressionRig,underGreenJoeExpression} from './joe-expression-maps.js';
import * as THREE from './vendor/three/three.module.js';
import {GLTFLoader} from './vendor/three/addons/loaders/GLTFLoader.js';
// Longer steps retain the baked stance fraction and applied-distance timing.
const WALK_CYCLE=1.1,BAKED_CYCLE=.46/.62,HIP_FORWARD=.12,HIP_DROP=.04;
// The shared rig was proportioned to reach a mower's push bar. On foot with a
// two-handed tool his arms are lengthened here only, never in the model file.
const ARM_SCALE=1.18,PALM=.055,STOOP=.12;
// Joe's shipped skinned model and original face/materials; the mower was
// removed in the existing rider asset. The scythe is physical articulated art.
const JOE_MODEL='./assets/models/joe-riding-pixel.glb';let joeModelBytes=null,joeExpressionJobs=null;
// The walk-cycle shadow bake and the live actor each need their own parsed
// rig, but the file is downloaded once and can start before scene building.
export function preloadTrimmerJoe(){
 if(!joeModelBytes){joeModelBytes=fetch(JOE_MODEL).then(response=>{if(!response.ok)throw Error('Joe could not load. Reload to retry.');return response.arrayBuffer();});joeModelBytes.catch(()=>{});}
 if(!joeExpressionJobs)joeExpressionJobs=preloadJoeExpressions();
 return joeModelBytes;
}
export async function createTrimmerJoe(scene,materials){
 const root=new THREE.Group();scene.add(root);
 const gltf=await new GLTFLoader().parseAsync(await preloadTrimmerJoe(),'./assets/models/');
 const finish=createJoeSurfaceFinish();
 const actor=gltf.scene;root.add(actor);let chest=null,head=null;const bones=new Map();
 let skinMap=null,faceMap=null;actor.traverse(o=>{if(o.material?.name==='Skin')skinMap=o.material.map;if(o.material?.name==='Face')faceMap=o.material.map;});
 const expressionRig=await createJoeExpressionRig(faceMap,joeExpressionJobs);
 actor.traverse(o=>{if(o.name==='MowerRigidBody'||o.name.startsWith('Wheel'))o.visible=false;if(o.isBone)bones.set(o.name,o);if(o.name==='Chest')chest=o;if(o.name==='Head')head=o;if(o.isMesh){o.frustumCulled=false;const list=Array.isArray(o.material)?o.material:[o.material];o.material=list.map(m=>{if(m.map){m.map.magFilter=THREE.NearestFilter;m.map.minFilter=THREE.NearestMipmapLinearFilter;}const mat=finish.material(m),face=m.name==='Face'&&!!o.geometry.attributes.color&&!!skinMap;mat.onBeforeCompile=s=>{if(face){s.uniforms.joeSkin={value:skinMap};Object.assign(s.uniforms,expressionRig.uniforms);s.vertexShader='attribute vec3 color; varying float faceWeight;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfaceWeight=color.r;');s.fragmentShader='uniform sampler2D joeSkin; uniform sampler2D joeExpressionFrom; uniform sampler2D joeExpressionTo; uniform float joeExpressionBlend; varying float faceWeight;\n'+s.fragmentShader;}s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',(face?'diffuseColor *= mix(texture2D(joeExpressionFrom,vMapUv),texture2D(joeExpressionTo,vMapUv),joeExpressionBlend);\ndiffuseColor.rgb=mix(joeSkinSample(joeSkin),diffuseColor.rgb,clamp(faceWeight,0.,1.));':'#include <map_fragment>\n')+'diffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.78));');};mat.customProgramCacheKey=()=>face?'ug-joe-face-v2':'ug-joe-surface-v2-'+m.name;finish.decorate(mat);return mat;});if(o.material.length===1)o.material=o.material[0];}});
 const mixer=new THREE.AnimationMixer(actor),clip=gltf.animations.find(a=>a.name.includes('PushWalk'))||gltf.animations[0],action=clip?mixer.clipAction(clip):null;
 const idleClip=gltf.animations.find(a=>a.name.includes('PlantedIdle')),idle=idleClip?mixer.clipAction(idleClip):null;action?.play();idle?.play();idle?.setEffectiveWeight(0);mixer.update(0);root.updateMatrixWorld(true);
 const basePose=[...bones.values()].map(bone=>({bone,position:bone.position.clone(),rotation:bone.quaternion.clone(),scale:bone.scale.clone()}));
 const footwork=createPlantedFootwork(),walkingSupports=createWalkingSupports(),footEvents=createFootContactEvents();
 action?.setEffectiveWeight(0);idle?.setEffectiveWeight(1);mixer.update(0);root.updateMatrixWorld(true);
 const legs=['L','R'].map(side=>({upper:bones.get('Thigh'+side),lower:bones.get('Shin'+side),foot:bones.get('Foot'+side),home:root.worldToLocal(bones.get('Foot'+side).getWorldPosition(new THREE.Vector3())),rotation:bones.get('Foot'+side).getWorldQuaternion(new THREE.Quaternion())}));
 // Cache the rigid shoe vertices in each foot's coordinates. The baked gait
 // rolls its heels slightly below the floor; constrain the actual shoe bounds,
 // rather than assuming a fixed ankle height guarantees sole clearance.
 for(const leg of legs){
  const point=new THREE.Vector3(),inverse=leg.foot.matrixWorld.clone().invert();leg.solePoints=[];
  actor.traverse(mesh=>{
   if(!mesh.isSkinnedMesh)return;const index=mesh.skeleton.bones.indexOf(leg.foot);if(index<0)return;
   const positions=mesh.geometry.attributes.position,indices=mesh.geometry.attributes.skinIndex,weights=mesh.geometry.attributes.skinWeight;
   for(let i=0;i<positions.count;i++){
    let weight=0;for(let c=0;c<4;c++)if(indices.getComponent(i,c)===index)weight+=weights.getComponent(i,c);
    if(weight>.95){mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse);leg.solePoints.push(point.clone());}
   }
  });
  leg.soleCenter=new THREE.Box3().setFromPoints(leg.solePoints).getCenter(new THREE.Vector3());
 }
 const soleMatrix=new THREE.Matrix4();
 function soleHeight(leg,position,rotation){
  if(!leg.solePoints.length)return position.y-.12;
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
  // The rest hand closes around a bar lying across him; turn it onto this
  // hold's own bar. The fist sits a palm's length beyond the wrist.
  const align=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),new THREE.Vector3(hold.axis[0],hold.axis[1],-hold.axis[2]).normalize());
  const palm=hand.getWorldPosition(new THREE.Vector3()).sub(lower.getWorldPosition(new THREE.Vector3())).normalize();
  return {side:index===0?-1:1,hold,upper,lower,hand,align,palm,rest:hand.getWorldQuaternion(new THREE.Quaternion())};
 });
 const swingBody=createSwingBody(),bodyLanguage=createBodyLanguage();
 const tool=new THREE.Group();root.add(tool);const body=new THREE.Group();body.position.set(0,-TRIMMER.pivotHeight,TRIMMER.pivotForward);tool.add(body);
 let lastRun=null,lastTime=0,blend=0,idleTime=0;const state={handError:0,handPositions:[],grips:[],footPositions:[],blade:null,pose:'carry'};
 const scythe=buildGrassScythe(body,materials);
 const footShadows=['FootL','FootR'].map(name=>{const mesh=new THREE.Mesh(featheredContactGeometry(),contactShadeMaterial(.34));mesh.name='Joe contact shade '+name;mesh.rotation.x=-Math.PI/2;mesh.scale.set(.19,.28,1);mesh.renderOrder=-3;root.add(mesh);return mesh;});

 let initialized=false;
 const qRootFeet=new THREE.Quaternion(),qRoot=new THREE.Quaternion(),qTool=new THREE.Quaternion(),qTurn=new THREE.Quaternion(),qRot=new THREE.Quaternion(),qHead=new THREE.Quaternion();
 const vShift=new THREE.Vector3(),vHip=new THREE.Vector3(),vLocal=new THREE.Vector3(),vDrive=new THREE.Vector3(),vPole=new THREE.Vector3(),vGrip=new THREE.Vector3(),vPalm=new THREE.Vector3(),vTmp=new THREE.Vector3();
 const vHomes=[new THREE.Vector3(),new THREE.Vector3()],qLegRots=[new THREE.Quaternion(),new THREE.Quaternion()];
 const rawFeetScratch=legs.map(()=>({position:new THREE.Vector3(),rotation:new THREE.Quaternion(),corrected:false}));
 const footHeights=[0,0],rawPosList=[rawFeetScratch[0]?.position,rawFeetScratch[1]?.position],rawRotList=[rawFeetScratch[0]?.rotation,rawFeetScratch[1]?.rotation];
 return {root,update(r,reduced){
  const j=r.joe;root.visible=j.phase!=='absent'&&(j.phase!=='enter'||j.age>.25);root.position.set(j.x,0,-j.y);root.rotation.y=-j.yaw;
  if(lastRun!==r){lastRun=r;lastTime=r.time;blend=j.speed>.1?1:0;idleTime=0;footwork.reset();walkingSupports.reset();footEvents.reset();swingBody.reset();bodyLanguage.reset();}
  if(j.phase==='absent'&&initialized){lastTime=r.time;state.pose='absent';footEvents.update({owner:r,time:r.time,body:j,feet:state.soleContacts||[],phase:'absent',enabled:false});return;}
  const pose=trimmerPose(j);
  const dt=Math.max(0,Math.min(.1,r.time-lastTime));lastTime=r.time;
  // Mixer caches unchanged property values. Restore its last base pose before
  // procedural edits so duplicate renders cannot accumulate head/chest/IK turns.
  for(const base of basePose){base.bone.position.copy(base.position);base.bone.quaternion.copy(base.rotation);base.bone.scale.copy(base.scale);}
  const moving=j.speed>.1;blend+=(Number(moving)-blend)*(1-Math.exp(-dt*12));if(!reduced)idleTime+=dt;
  if(action){const phase=(j.walk+(j.turnDistance||0))/WALK_CYCLE%1;action.time=(j.phase==='water-recovery'?1-phase:phase)*clip.duration;action.setEffectiveWeight(idle?blend:1);}
  if(idle){idle.time=reduced?0:idleTime*.25%idleClip.duration;idle.setEffectiveWeight(1-blend);}mixer.update(0);
  for(const base of basePose){base.position.copy(base.bone.position);base.rotation.copy(base.bone.quaternion);base.scale.copy(base.bone.scale);}
  for(const arm of arms)arm.upper.scale.multiplyScalar(ARM_SCALE);
  // Stand him up out of the push-bar stoop; the head stays level.
  const spine=bones.get('Spine');if(spine){spine.rotateX(STOOP);head?.rotateX(-STOOP*.5);}
  root.updateMatrixWorld(true);
  root.getWorldQuaternion(qRootFeet);
  // Recenter the walking stance inside Joe's existing navigation body and
  // soften his knees enough to reach the longer steps without stretching.
  // Retain that knee bend while turning; straightening at a stop can pull a
  // planted ankle out of reach during the following pivot.
  const hips=bones.get('Hips');vShift.set(0,-HIP_DROP,-HIP_FORWARD*blend).applyQuaternion(qRootFeet);
  hips.getWorldPosition(vHip).add(vShift);
  hips.position.copy(hips.parent.worldToLocal(vHip));root.updateMatrixWorld(true);
  for(let i=0;i<legs.length;i++){
   const rf=rawFeetScratch[i];legs[i].foot.getWorldPosition(rf.position);legs[i].foot.getWorldQuaternion(rf.rotation);
   vLocal.copy(rf.position);root.worldToLocal(vLocal);const center=legs[i].home.z-HIP_FORWARD*blend;
   vLocal.z=center+(vLocal.z-center)*(1+(WALK_CYCLE/BAKED_CYCLE-1)*blend);vLocal.y+=HIP_DROP;
   rf.position.copy(root.localToWorld(vLocal));rf.corrected=clearSole(legs[i],rf.position,rf.rotation)||blend>.0001;
   footHeights[i]=soleHeight(legs[i],rf.position,rf.rotation);
   vHomes[i].copy(legs[i].home);root.localToWorld(vHomes[i]);
   qLegRots[i].copy(qRootFeet).multiply(legs[i].rotation);
  }
  const rawFeet=walkingSupports.update({time:r.time,moving,rootPosition:root.position,raw:rawFeetScratch,heights:footHeights});
  for(let i=0;i<rawFeet.length;i++){rawPosList[i]=rawFeet[i].position;rawRotList[i]=rawFeet[i].rotation;}
  const placedFeet=footwork.update({time:r.time,moving,turnRate:j.turnRate||0,rootPosition:root.position,
   raw:rawPosList,rawRotations:rawRotList,homes:vHomes,rotations:qLegRots});
  // Carry the cut through the hips. The feet keep the targets solved above,
  // so turning and driving the hips bends the knees instead of sliding him.
  const swing=swingBody.update(j,pose,dt);state.swing={...swing};
  if(swing.active){
   vDrive.set(swing.shift,-swing.drop,-swing.reach).applyQuaternion(qRootFeet);
   hips.position.copy(hips.parent.worldToLocal(hips.getWorldPosition(vHip).add(vDrive)));hips.rotateY(swing.turn);root.updateMatrixWorld(true);
  }
  state.footError=0;state.footContacts=[];
  for(let i=0;i<legs.length;i++){
   if(!placedFeet&&!rawFeet[i].corrected&&!swing.active)continue;
   const leg=legs[i],foot=placedFeet?.[i]||rawFeet[i];vPole.set(0,0,-1).applyQuaternion(qRootFeet);
   clearSole(leg,foot.position,foot.rotation);
   state.footError=Math.max(state.footError,solveTwoBoneGrip(leg.upper,leg.lower,leg.foot,foot.position,vPole,foot.rotation));
   state.footContacts[i]={planted:!!foot.planted,settling:!!foot.settling,target:foot.position.toArray()};
  }
  const acting=attackActing(j,pose);state.acting=acting;
  // Readable intent (search, spot, commit, lose, guard) layered on the acting.
  const intent=bodyLanguage.update(j,r.time,dt,reduced);state.intent=intent.intent;
  if(intent.active){chest?.rotateY(intent.chestYaw);chest?.rotateX(-intent.chestPitch);chest?.rotateZ(intent.chestRoll);head?.rotateY(intent.headYaw);head?.rotateX(intent.headPitch);}
  if(chest){chest.rotateY(acting.yaw);chest.rotateX(acting.pitch+swing.pitch);chest.rotateZ(acting.roll+swing.roll);}
  // His eyes stay on what he is cutting while the shoulders and hips turn.
  if(head){head.rotateY(-acting.yaw-swing.turn*.9);head.rotateX(pose.raised*.1-(acting.pitch+swing.pitch)*.6);head.rotateZ(-(acting.roll+swing.roll)*.65);if(j.phase==='search'&&!reduced)head.rotateY(Math.sin(j.age*.8)*.2);}
  tool.position.set(0,pose.height,-TRIMMER.pivotForward);tool.rotation.set(pose.pitch,-pose.angle,0,'YXZ');root.updateMatrixWorld(true);
  state.handError=0;state.handPositions=[];state.grips=[];
  root.getWorldQuaternion(qRoot);tool.getWorldQuaternion(qTool);
  for(const arm of arms){
   const g=arm.hold.hand;qTurn.copy(qTool).multiply(arm.align);qRot.copy(qTurn).multiply(arm.rest);
   vPalm.copy(arm.palm).applyQuaternion(qTurn);
   vGrip.set(g[0],g[1],-g[2]);body.localToWorld(vGrip).addScaledVector(vPalm,-PALM);vPole.set(arm.side*.8,-.4,.6).applyQuaternion(qRoot);
   state.handError=Math.max(state.handError,solveTwoBoneGrip(arm.upper,arm.lower,arm.hand,vGrip,vPole,qRot));
   state.handPositions.push(arm.hand.getWorldPosition(vTmp).toArray());state.grips.push(vGrip.toArray());
  }
  state.footPositions=['FootL','FootR'].map(name=>root.worldToLocal(bones.get(name).getWorldPosition(vTmp)).toArray());
  const soundFeet=legs.map(l=>{l.foot.getWorldPosition(vTmp);l.foot.getWorldQuaternion(qTurn);return {x:vTmp.x,y:-vTmp.z,height:soleHeight(l,vTmp,qTurn)};});
  finish.bind(actor,root,arms);finish.update(r,soundFeet);initialized=true;
  expressionRig.set(underGreenJoeExpression(r));state.expression=expressionRig.stats();
  footEvents.update({owner:r,time:r.time,body:j,feet:soundFeet,phase:j.phase,enabled:root.visible&&['playing','aftermath'].includes(r.mode)});
  state.footsteps=footEvents.stats();state.soleContacts=soundFeet;state.soleHeights=soundFeet.map(f=>Math.round(f.height*1e9)/1e9);
  state.footPositions.forEach((p,i)=>{const height=Math.max(0,soundFeet[i].height),fade=Math.exp(-height*10);vTmp.copy(legs[i].soleCenter);const center=root.worldToLocal(legs[i].foot.localToWorld(vTmp));footShadows[i].position.set(center.x,.004,center.z);footShadows[i].scale.set(.19+height*.12,.28+height*.12,1);footShadows[i].material.opacity=.34*fade;});
  root.updateMatrixWorld(true);
  state.contactShade=footShadows.map((mesh,i)=>({soleHeight:soundFeet[i].height,opacity:mesh.material.opacity,position:mesh.getWorldPosition(vTmp).toArray()}));state.headRotation=head?.getWorldQuaternion(qHead).toArray();
  const endpoint=([x,forward])=>{vTmp.set(x,TRIMMER.bladeHeight,-forward);body.localToWorld(vTmp);return {x:vTmp.x,y:-vTmp.z,height:vTmp.y};};
  state.blade={near:endpoint(SCYTHE_CONTACT.near),far:endpoint(SCYTHE_CONTACT.far)};state.pose=j.phase;state.walkWeight=blend;state.turnHeading=j.yaw;

 },prepare(renderer){expressionRig.prepare(renderer);},shadowCasters(){const meshes=[];for(const group of [actor,tool])group.traverseVisible(o=>{if(o.isMesh)meshes.push(o);});return meshes;},drainFootsteps:()=>footEvents.drain(),inspectMeshPoints(){root.updateMatrixWorld(true);const points=[],point=new THREE.Vector3();for(const [group,kind]of [[actor,'body'],[tool,'weapon']])group.traverse(mesh=>{if(!mesh.isMesh||!mesh.visible)return;for(let i=0;i<mesh.geometry.attributes.position.count;i++){mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);points.push({kind,x:point.x,y:-point.z,height:point.y,radius:.012});}});return points;},stats:()=>({model:'joe-riding-pixel.glb',weapon:'grass-scythe',scythe:scythe.stats(),surfaces:finish.stats(),animated:!!action,grip:'two-bone IK',...state}),dispose(){expressionRig.dispose();finish.dispose();scythe.dispose();mixer.stopAllAction();footShadows.forEach(m=>m.material.dispose());root.traverse(o=>{o.geometry?.dispose();});root.removeFromParent();}};
}
