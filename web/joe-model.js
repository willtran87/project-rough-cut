import * as THREE from './vendor/three/three.module.js';
import { GLTFLoader } from './vendor/three/addons/loaders/GLTFLoader.js';
import { waitForPreparationTurn } from './render-preparation.js';
import { decodeBitmapOffThread } from './bitmap-decoder.js';
import { createCourseMowerCraft } from './course-mower-craft.js?v=20261221-perf-audit';
import { COURSE_MOWER_SIZE, enlargeMowerBody } from './course-mower-size.js';
import { createCoursePushPose } from './course-push-pose.js';
import {createCourseFootwork} from './course-footwork.js?v=20261221-perf-audit';
import {mowerSurfaceKind,mowerSurfaceLight,finishMowerSurface} from './course-mower-finish.js';
import {JOE_GARMENT_VERTEX,JOE_GARMENT_POSITION,JOE_GARMENT_FRAGMENT,joeGarmentFinish} from './final-cut-joe-garments.js';
import {preloadJoeExpressions,createJoeExpressionRig,nightOrderJoeExpression} from './joe-expression-maps.js';
import {contourUnderGreenJoe,attachJoeDetails} from './under-green-joe-craft.js';
import {pruneAnimationClips} from './animation-clip-prune.js';

// One real skinned actor. Its pose follows travel and turning, never the viewer.
export function createJoeModel(parent, invalidate=()=>{}, prepare=async()=>{}, {enableLod=true}={}) {
  const root=new THREE.Group();root.name='JoeActor';parent.add(root);
  const state={kind:'skinned-pixel-model',ready:false,error:null,bones:0,meshes:0,triangles:0,phase:0,distance:0,handError:0};
  let disposed=false,mixer=null,walk=null,idle=null,asset=null,head=null,lastDistance=null,meters=0;
  let lastTime=null,idleTime=0,moving=null,blend=0,blendFrom=0,transitionAge=0,headYaw=0,headPitch=0;
  const wheels=[],hands=[],feet=[],bindHead=new THREE.Quaternion();
  const bones=new Map();let pushPose=null,footwork=null,expressionRig=null;
  const preloadedExpressions=preloadJoeExpressions();
  const lodMeshes=[];let distant=false;
  const craft=createCourseMowerCraft(root);craft.root.visible=false;
  const loader=new GLTFLoader();
  // A burst of parallel bitmap decodes competes with world construction. Keep
  // the exact original images but give each decoder a separate scheduling turn.
  let decodeQueue=Promise.resolve();
  loader.register(parser=>{
    const bitmapLoader=parser.textureLoader;
    if(bitmapLoader.isImageBitmapLoader){
      const nativeLoad=bitmapLoader.load.bind(bitmapLoader);
      bitmapLoader.load=(url,onLoad,onProgress,onError)=>{
        // Embedded GLB blob URLs need no custom headers or path resolution.
        // Keep the native loader for any externally supplied texture URL.
        if(!url.startsWith('blob:'))return nativeLoad(url,onLoad,onProgress,onError);
        return decodeBitmapOffThread(url,{...bitmapLoader.options,colorSpaceConversion:'none'},()=>disposed).then(onLoad,()=>{
          if(disposed){onError?.(Error('Joe load cancelled'));return;}
          return nativeLoad(url,onLoad,onProgress,onError);
        });
      };
    }
    const load=parser.loadTextureImage.bind(parser);
    parser.loadTextureImage=(...args)=>{const next=decodeQueue.catch(()=>{}).then(async()=>{if(!await waitForPreparationTurn(()=>disposed))throw Error('Joe load cancelled');await new Promise(resolve=>setTimeout(resolve,8));return load(...args);});decodeQueue=next;return next;};
    return {name:'ROUGH_CUT_cooperative_decode'};
  });
  loader.load('./assets/models/joe-pixel-rig.glb?v=20261201-organic-rig',async gltf=>{
    if(disposed){release(gltf.scene);return;}
    asset=gltf.scene;asset.visible=false;root.add(asset);state.preparing=true;
    contourUnderGreenJoe(asset);
    asset.traverse(o=>{if(o.isBone)bones.set(o.name,o);});
    attachJoeDetails(asset,bones,(name,hex)=>new THREE.MeshLambertMaterial({name,color:hex,side:THREE.DoubleSide}));
    let skinMap=null,faceMap=null;
    asset.traverse(o=>{for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){if(m.name==='Skin'&&m.map)skinMap=m.map;if(m.name==='Face'&&m.map)faceMap=m.map;}});
    expressionRig=await createJoeExpressionRig(faceMap,preloadedExpressions);
    if(disposed){expressionRig.dispose();release(gltf.scene);return;}
    let warmedExpressions=false;
    const matCache=new Map(),sourceOriginals=new Set();
    asset.traverse(o=>{
      if(o.isBone){state.bones++;if(o.name==='Head'){head=o;bindHead.copy(o.quaternion);}if(/^Hand[LR]$/.test(o.name))hands.push(o);if(/^Foot[LR]$/.test(o.name))feet.push(o);}
      if((o.parent?.name==='MowerRigidBody'||/^MowerRigidBody(?:_|$)/.test(o.name))&&o.geometry)enlargeMowerBody(o.geometry);
      if(o.name.startsWith('Wheel')&&o.userData.wheelRadius){
        const s=COURSE_MOWER_SIZE;
        o.position.set(o.position.x*s.width,o.position.y*s.height,s.pivotZ+(o.position.z-s.pivotZ)*s.length);
        o.scale.set(s.width,s.height,s.height);
        wheels.push({node:o,radius:o.userData.wheelRadius*s.height,rest:o.quaternion.clone()});
      }
      if(o.isMesh){
        state.meshes++;state.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
        o.castShadow=!o.userData.noShadow;o.receiveShadow=true;
        // Animated bounds must include feet in every phase. One nearby actor is cheap to submit.
        // Visibility is culled once at the actor root. Warming the actual actor
        // also reaches its rigid mower materials before the first encounter.
        o.frustumCulled=false;
        const source=Array.isArray(o.material)?o.material:[o.material];
        let hasFace=false;
        let machine=false;for(let ancestor=o;ancestor&&ancestor!==asset;ancestor=ancestor.parent)if(ancestor.name==='MowerRigidBody'||/^Wheel/.test(ancestor.name))machine=true;
        const mats=source.map(m=>{
          sourceOriginals.add(m);
          const faceBlend=m.name==='Face'&&!!o.geometry.attributes.color&&!!skinMap;
          if(faceBlend)hasFace=true;
          const cacheKey=m.uuid+':'+(machine?1:0)+':'+(faceBlend?1:0);
          if(matCache.has(cacheKey))return matCache.get(cacheKey);
          if(m.map){m.map.magFilter=THREE.NearestFilter;m.map.minFilter=THREE.NearestMipmapLinearFilter;m.map.generateMipmaps=true;m.map.needsUpdate=true;}
          const clothTint=m.name==='Collar'?'float clothLuma=dot(diffuseColor.rgb,vec3(.299,.587,.114)); diffuseColor.rgb=vec3(.24,.34,.43)*(.62+clothLuma*.85);':'';
          const finish=machine?mowerSurfaceKind(m.name):null,light=finish&&mowerSurfaceLight(finish);
          const garment=machine?'':joeGarmentFinish(m.name,{gloves:false});
          const p=light?new THREE.MeshPhongMaterial({map:m.map,color:m.color,side:THREE.DoubleSide,...light}):new THREE.MeshLambertMaterial({map:m.map,color:m.color,side:THREE.DoubleSide});
          p.name=machine?'CourseMower:'+m.name:m.name;
          if(faceBlend&&expressionRig)p.userData.extraTextures=expressionRig.textures();
          p.onBeforeCompile=s=>{
            if(!machine){
              s.vertexShader=JOE_GARMENT_VERTEX+s.vertexShader;
              s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+JOE_GARMENT_POSITION);
              s.fragmentShader=JOE_GARMENT_FRAGMENT+s.fragmentShader;
            }
            if(faceBlend){
              s.uniforms.joeSkinMap={value:skinMap};
              Object.assign(s.uniforms,expressionRig.uniforms);
              s.vertexShader='attribute vec3 color;\nvarying float joeFaceWeight;\n'+s.vertexShader;
              s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njoeFaceWeight=color.r;');
              s.fragmentShader='uniform sampler2D joeSkinMap;\nuniform sampler2D joeExpressionFrom;\nuniform sampler2D joeExpressionTo;\nuniform float joeExpressionBlend;\nvarying float joeFaceWeight;\n'+s.fragmentShader;
            }
            s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',(faceBlend?'diffuseColor *= mix(texture2D(joeExpressionFrom,vMapUv),texture2D(joeExpressionTo,vMapUv),joeExpressionBlend);':'#include <map_fragment>')+'\n'+clothTint+(faceBlend?'\ndiffuseColor.rgb=mix(joeSkinSample(joeSkinMap),diffuseColor.rgb,clamp(joeFaceWeight,0.0,1.0));':'')+(garment?'\n'+garment:'')+'\ndiffuseColor.rgb = pow(max(diffuseColor.rgb,vec3(0.0)),vec3(.78));');
            s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float joeRim=pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.0); outgoingLight+=min(vec3(.14),reflectedLight.directDiffuse*1.4)*joeRim; vec3 pixelShade = floor(sqrt(max(outgoingLight, vec3(0.0))) * 48.0 + .5) / 48.0; outgoingLight = pixelShade * pixelShade;\n#include <opaque_fragment>');
            if(finish)finishMowerSurface(s,finish);
          };
          p.customProgramCacheKey=()=> 'joe-pixel-light-v6-'+(finish||'actor')+'-'+(faceBlend?'face':m.name==='Collar'?'cloth':garment?m.name:'surface');
          matCache.set(cacheKey,p);return p;
        });
        o.material=Array.isArray(o.material)?mats:mats[0];
        if(hasFace){
          const prevBefore=o.onBeforeRender;
          o.onBeforeRender=function(renderer,...rest){
            if(!warmedExpressions&&expressionRig){warmedExpressions=true;expressionRig.prepare(renderer);}
            prevBefore?.call(this,renderer,...rest);
          };
        }
      }
    });
    for(const m of sourceOriginals)m.dispose();
    pushPose=createCoursePushPose(root,bones);
    footwork=createCourseFootwork(root,bones);
    state.clipPrune=pruneAnimationClips(gltf.animations,asset);
    mixer=new THREE.AnimationMixer(asset);const clip=gltf.animations.find(a=>a.name.includes('PushWalk'))||gltf.animations[0];
    if(!clip){state.error='Missing PushWalk animation';invalidate();return;}
    walk=mixer.clipAction(clip);walk.play();const idleClip=gltf.animations.find(a=>a.name.includes('PlantedIdle'));if(idleClip){idle=mixer.clipAction(idleClip);idle.play();idle.setEffectiveWeight(0);}mixer.setTime(0);state.clipDuration=clip.duration;state.clips=gltf.animations.map(a=>a.name);
    try{
      const start=performance.now();
      if(enableLod)try{
        const lod=await loader.loadAsync('./assets/models/joe-pixel-rig-lod.glb?v=20261201-organic-rig');
        if(disposed){release(lod.scene);return;}
        contourUnderGreenJoe(lod.scene);
        const nodes=new Map();lod.scene.traverse(o=>{if(o.isMesh)nodes.set(o.name,o);});
        asset.traverse(o=>{const low=nodes.get(o.name);if(!o.isMesh||!low)return;
          const g=low.geometry.clone();
          if((o.parent?.name==='MowerRigidBody'||/^MowerRigidBody(?:_|$)/.test(o.name)))enlargeMowerBody(g);
          if(o.isSkinnedMesh&&low.isSkinnedMesh){
            const remap=low.skeleton.bones.map(b=>o.skeleton.bones.findIndex(n=>n.name===b.name));
            if(remap.some(i=>i<0)){g.dispose();return;}
            const weights=g.attributes.skinIndex;for(let i=0;i<weights.count;i++)for(let j=0;j<4;j++)weights.setComponent(i,j,remap[weights.getComponent(i,j)]);
          }
          lodMeshes.push({mesh:o,near:o.geometry,far:g});
        });
        state.lodTriangles=lodMeshes.reduce((sum,e)=>sum+(e.far.index?.count||e.far.attributes.position.count)/3,0);state.lodMeshes=lodMeshes.length;
        release(lod.scene);
      }catch(e){state.lodError=String(e?.message||e);}
      state.mowerSize={...COURSE_MOWER_SIZE};
      craft.root.visible=true;await prepare(root,()=>disposed);if(disposed)return;warmedExpressions=true;state.prepareMs=performance.now()-start;asset.visible=true;state.preparing=false;state.ready=true;invalidate();
    }
    catch(e){if(!disposed){state.preparing=false;state.error=String(e?.message||e);invalidate();}}
  },undefined,e=>{state.error=String(e?.message||e);invalidate();});
  function release(scene){
    const textures=new Set(),materials=new Set(),geometries=new Set(),skeletons=new Set();
    scene.traverse(o=>{
      if(o.geometry)geometries.add(o.geometry);
      if(o.isSkinnedMesh&&o.skeleton)skeletons.add(o.skeleton);
      if(o.customDepthMaterial)materials.add(o.customDepthMaterial);
      for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){materials.add(m);if(m.map)textures.add(m.map);}
    });
    // Several body meshes share one skeleton and its GPU bone texture.
    // Geometry/material disposal does not release that texture.
    for(const skeleton of skeletons)skeleton.dispose();
    for(const g of geometries)g.dispose();
    for(const m of materials)m.dispose();
    for(const t of textures)t.dispose();
  }
  function update(frame,position,scale,dt){
    root.position.copy(position);root.rotation.y=(frame.joe.effectHeading||0)-Math.PI/2;
    if(!state.ready)return;
    const distance=frame.joe.walkMeters||0;
    if(lastDistance!==null&&distance>=lastDistance)meters+=(distance-lastDistance)*scale;
    if(lastDistance===null||distance<lastDistance)meters=distance*scale;
    lastDistance=distance;state.distance=meters;
    // Presentation time is authoritative too: duplicate renders and Pause cannot
    // consume a crossfade, breathe, or accumulate a head rotation.
    const elapsed=lastTime===null||frame.paused?0:THREE.MathUtils.clamp(frame.time-lastTime,0,.1);
    lastTime=frame.time;
    const motion=footwork.advance(frame,meters,elapsed);
    const nextMoving=(frame.joe.effectSpeed||0)>=(moving ? .25 : .5)||motion.turning;
    if(moving===null){moving=nextMoving;blend=moving?1:0;blendFrom=blend;transitionAge=1;}
    else if(nextMoving!==moving){if(nextMoving&&blend<.2)footwork.start();moving=nextMoving;blendFrom=blend;transitionAge=0;}
    transitionAge+=elapsed;
    const duration=moving ? .28 : .38,t=Math.min(1,transitionAge/duration),ease=t*t*(3-2*t);
    blend=THREE.MathUtils.lerp(blendFrom,moving?1:0,ease);
    const phase=motion.phase;
    if(!frame.reducedMotion)idleTime+=elapsed/3;
    walk.setEffectiveWeight(idle?blend:1);walk.time=phase*state.clipDuration;
    if(idle){idle.setEffectiveWeight(1-blend);idle.time=frame.reducedMotion?0:idleTime%idle.getClip().duration;}
    pushPose.restore();
    footwork.restore();
    if(head)head.quaternion.copy(bindHead);
    mixer.update(0);
    if(head)bindHead.copy(head.quaternion);
    state.phase=phase;state.walkWeight=blend;state.transition=moving?(t<1?'starting':'walking'):(t<1?'settling':'idle');
    state.pose=moving?'push-walk':'planted-idle';state.idleTime=idleTime;
    const reacting=(frame.joe.reactionTimer||0)>0;
    const closePhase=frame.closeEscape?.phase;
    const wave=frame.reducedMotion?0:1;
    const stepRad=phase*Math.PI*2;
    const strideHeadPitch=wave*blend*(.014*Math.cos(stepRad*2-.25));
    const strideHeadYaw=wave*blend*(-.022*Math.cos(stepRad-.15));
    const strideHeadRoll=wave*blend*(-.016*Math.sin(stepRad-.18));
    const idleHeadDrift=wave*(1-blend)*(.012*Math.sin(idleTime*3.4));
    const sScan=Math.sin(frame.time*.85),heldScan=Math.sign(sScan)*Math.pow(Math.abs(sScan),.72);
    const targetPitch=(closePhase==='warning'?.16:closePhase==='push'?.22:closePhase==='recovery'?-.10:frame.inspecting?-.19:reacting?-.07:frame.joe.mode==='chase'?.085:0)+strideHeadPitch-idleHeadDrift*.5;
    const targetYaw=(frame.inspecting&&!frame.reducedMotion?Math.sin(frame.time*1.8)*.17:frame.joe.mode==='search'&&!frame.reducedMotion?heldScan*.32:0)+strideHeadYaw+idleHeadDrift;
    state.intent=closePhase==='warning'?'bracing':closePhase==='push'?'committed-push':closePhase==='recovery'?'recovering':frame.inspecting?'inspecting':reacting?'orienting':frame.joe.mode==='chase'?'pursuing':frame.joe.mode==='search'?'searching':'patrolling';
    const headEase=elapsed>0?1-Math.exp(-elapsed*10):0;
    if(headEase>0){
      headYaw=THREE.MathUtils.lerp(headYaw,targetYaw,headEase);headPitch=THREE.MathUtils.lerp(headPitch,targetPitch,headEase);
      if(Math.abs(headYaw)<2e-4&&targetYaw===0)headYaw=0;
      if(Math.abs(headPitch)<2e-4&&targetPitch===0)headPitch=0;
    }
    if(head){head.rotateX(headPitch);head.rotateY(headYaw);if(strideHeadRoll)head.rotateZ(strideHeadRoll);}
    expressionRig?.set(nightOrderJoeExpression(frame));
    state.expression=expressionRig?.stats();
    pushPose.update(frame,elapsed);state.pushPose=pushPose.stats();
    footwork.update(frame,phase,moving,elapsed,blend);state.footwork=footwork.stats();
    const axis=new THREE.Vector3(1,0,0),q=new THREE.Quaternion();
    for(const w of wheels){w.node.quaternion.copy(w.rest).multiply(q.setFromAxisAngle(axis,meters/w.radius));}
    root.updateMatrixWorld(true);
    state.heading=root.rotation.y;state.position=root.position.toArray();
    state.handPositions=hands.map(h=>root.worldToLocal(h.getWorldPosition(new THREE.Vector3())).toArray());
    state.footPositions=feet.map(f=>root.worldToLocal(f.getWorldPosition(new THREE.Vector3())).toArray());
    craft.update(frame,meters,state.footPositions);state.mowerCraft=craft.stats();
    state.handError=Math.max(0,...state.handPositions.map(p=>Math.hypot(Math.abs(p[0])-.225,p[1]-1.07,p[2]+.10)));
    state.headRotation=head?.quaternion.toArray();
    state.wheelAngles=wheels.map(w=>meters/w.radius);
  }
  function setDistance(distance){
    const next=lodMeshes.length>0&&distance>(distant?11:14);
    if(next!==distant){distant=next;for(const e of lodMeshes)e.mesh.geometry=distant?e.far:e.near;}
    state.lod=distant?'distant':'original';state.activeTriangles=distant?state.lodTriangles:state.triangles;
  }
  return {root,update,setDistance,stats:()=>({...state,handPositions:state.handPositions?.map(v=>[...v]),wheelAngles:state.wheelAngles&&[...state.wheelAngles]}),dispose(){disposed=true;expressionRig?.dispose();craft.dispose();mixer?.stopAllAction();if(asset)release(asset);for(const e of lodMeshes){e.near.dispose();e.far.dispose();}root.removeFromParent();}};
}
