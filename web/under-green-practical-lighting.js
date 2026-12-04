import {drainShadowGLSL,drainShadowVertexGLSL} from './under-green-practical-shadows.js';
import {createDrainLightOcclusion} from './under-green-light-occlusion.js';
import * as THREE from './vendor/three/three.module.js';
import {dampLampLevel} from './under-green-atmosphere.js';
import {stableLightMaterialSort} from './local-light-culling.js';

// Practical lights are fixed in the world, not selected around the viewer.
// Static batches omit only sources proven outside their complete world bounds.
// Moving/morphing/instanced scenery keeps the full set, so no stale bounding
// box can make a walking actor or travelling gate lose its illumination.
export function createDrainPracticalLighting({scene,renderer,lamps,staticMeshes=[],staticLightBounds=new Map(),additionalMaterials=[],shadows=null,opaqueLightBlockers=[],actorRoot=null}){
 const occlusion=shadows&&opaqueLightBlockers.length?createDrainLightOcclusion(opaqueLightBlockers,{tileSize:shadows.stats().tileSize}):null;
 const sources=lamps.map((lamp,index)=>({index,accent:!!lamp.accent,gain:1,hex:lamp.color,world:new THREE.Vector3(lamp.x,lamp.height??2.8,-lamp.y),
  sphere:new THREE.Sphere(new THREE.Vector3(lamp.x,lamp.height??2.8,-lamp.y),(lamp.reach??13)+1.5),
  base:new THREE.Color(lamp.color??(index%3===1?0x79c8c5:0xe9b575)),power:8*(lamp.power??1),
  beam:lamp.beam?{world:new THREE.Vector3(...lamp.beam.direction).normalize(),view:new THREE.Vector3(),
   outer:Math.cos(lamp.beam.outerDegrees*Math.PI/180),inner:Math.cos(lamp.beam.innerDegrees*Math.PI/180),spill:lamp.beam.spill}:null,
  uniform:{position:new THREE.Vector3(),color:new THREE.Color(),distance:lamp.reach??13,decay:1.4}}));
 const all=sources.map((_,i)=>i),variants=new Map(),bindings=[],owned=[],originalHooks=new Map(),stationary=new Set();
 const supported=m=>m?.isMeshLambertMaterial||m?.isMeshPhongMaterial||m?.isMeshStandardMaterial;
 let lastTime=0,lastReduced=false,enabled=true;
 // Every variant reads the same flat source arrays and selects its sources
 // with a small index list. A flat array uploads in one call per program when
 // it changes and Three's per-program cache skips unchanged values, instead of
 // one call per struct member on every draw. The shading arithmetic is unchanged.
 // Three does not cache array uniforms, so each shared array carries a
 // version and reports needsUpdate only to a GL program that has not yet
 // received that version (GL keeps uniform values per program).
 // The bound program is followed from this context's own useProgram calls;
 // querying CURRENT_PROGRAM on every upload is a costly driver round trip.
 const gl=renderer.getContext(),uploaded=new WeakMap();
 if(!('__drainBoundProgram' in gl)){gl.__drainBoundProgram=gl.getParameter(gl.CURRENT_PROGRAM);const use=gl.useProgram;gl.useProgram=function(program){this.__drainBoundProgram=program;return use.call(this,program);};}
 const versioned=value=>{
  const u={value,version:1};
  Object.defineProperty(u,'needsUpdate',{get(){
   const program=gl.__drainBoundProgram;if(!program)return true;
   let seen=uploaded.get(program);if(!seen)uploaded.set(program,seen=new Map());
   if(seen.get(u)===u.version)return false;seen.set(u,u.version);return true;
  }});
  return u;
 };
 // Identical source lists share one index uniform; a program that already
 // holds that list (the last one uploaded to it) skips the upload.
 const indexUniforms=new Map(),programIndex=new WeakMap();
 const indexUniform=indices=>{
  const key=indices.join(',');let u=indexUniforms.get(key);if(u)return u;
  u={value:new Int32Array(indices)};
  Object.defineProperty(u,'needsUpdate',{get(){
   const program=gl.__drainBoundProgram;if(!program)return true;
   if(programIndex.get(program)===u)return false;programIndex.set(program,u);return true;
  }});
  indexUniforms.set(key,u);return u;
 };
 const dynamicIndexUniform=size=>{
  const u={value:new Int32Array(size).fill(sources.length),version:1};
  Object.defineProperty(u,'needsUpdate',{get(){
   const program=gl.__drainBoundProgram;if(!program)return true;
   let seen=uploaded.get(program);if(!seen)uploaded.set(program,seen=new Map());
   if(programIndex.get(program)===u&&seen.get(u)===u.version)return false;
   programIndex.set(program,u);seen.set(u,u.version);return true;
  }});
  return u;
 };
 // One extra slot is a dark source (zero colour, 1 m cutoff, far overhead,
 // outside its own shadow reach). Source lists are padded with it to a few
 // fixed lengths, so far fewer shader programs are compiled at load. A padded
 // slot adds exactly zero light.
 const count=sources.length,dark=count,slotCount=count+1,SIZES=[2,5,8,12],shared={
  drainLightPosition:versioned(new Float32Array([...Array(count*3).fill(0),0,1e4,0])),drainLightColor:versioned(new Float32Array(slotCount*3)),
  drainLightRange:versioned(new Float32Array([...sources.flatMap(s=>[s.uniform.distance,s.uniform.decay]),1,1])),
  drainShadowOrigins:versioned(new Float32Array([...sources.flatMap((s,i)=>s.accent?[0,1e4,0,0]:[s.world.x,s.world.y,s.world.z,i]),0,1e4,0,dark])),
  drainBeamDir:versioned(new Float32Array(slotCount*3)),
  drainBeamCone:versioned(new Float32Array([...sources.flatMap(s=>s.beam?[s.beam.outer,s.beam.inner,s.beam.spill]:[-2,-1,1]),-2,-1,1])),
 };
 const ACTOR_SLOTS=4,PARTICLE_SLOTS=6,DYNAMIC_SLOTS=8;
 const actorLightIndex=dynamicIndexUniform(ACTOR_SLOTS),particleLightIndex=dynamicIndexUniform(PARTICLE_SLOTS),cameraLightIndex=dynamicIndexUniform(DYNAMIC_SLOTS);
 const lightFrustum=new THREE.Frustum(),lightProj=new THREE.Matrix4(),rankedSources=sources.map((_,i)=>({i,d2:0}));
 function writeDynamicUniform(u,selected,countSelected){
  const arr=u.value;let changed=false;
  for(let i=0;i<arr.length;i++){
   const v=i<countSelected?selected[i].i:dark;
   if(arr[i]!==v){arr[i]=v;changed=true;}
  }
  if(changed)u.version++;
 }
 // Static lists hold the practical lamps padded to one of the fixed sizes,
 // then a fixed number of accent slots. Every size therefore still maps to one
 // program per material: accents add no shader variants, and at most
 // a few extra (usually dark, skipped) iterations per fragment. Accent lists
 // run in their own compact loop with one fixed size so no contributing accent is ever dropped.
 const ACCENT_SIZES=sources.some(s=>s.accent)?[12]:[0],ACCENT_SLOTS=ACCENT_SIZES.at(-1);
 const accentDemand=Array(17).fill(0);
 function prepare(material,indices,compile=material.onBeforeCompile,key=material.customProgramCacheKey(),dynamicUniform=null){
  if(!dynamicUniform&&!indices.length)return;
  const practical=dynamicUniform?[]:indices.filter(i=>!sources[i].accent),accent=dynamicUniform?[]:indices.filter(i=>sources[i].accent).slice(0,ACCENT_SLOTS),lampLen=SIZES.find(n=>n>=practical.length)??practical.length,accentLen=ACCENT_SIZES.find(n=>n>=accent.length)??ACCENT_SLOTS;
  const slotLen=dynamicUniform?dynamicUniform.value.length:lampLen+accentLen;
  const lightIndex=dynamicUniform??indexUniform([...practical,...Array(lampLen-practical.length).fill(dark),...accent,...Array(accentLen-accent.length).fill(dark)]);
  const useShadow=Boolean(shadows)&&!material.userData?.drainParticleLight;
  material.onBeforeCompile=function(shader,render){
   compile.call(this,shader,render);
   shader.uniforms.drainLightPosition=shared.drainLightPosition;shader.uniforms.drainLightColor=shared.drainLightColor;shader.uniforms.drainLightRange=shared.drainLightRange;shader.uniforms.drainLightIndex=lightIndex;
   shader.uniforms.drainBeamDir=shared.drainBeamDir;shader.uniforms.drainBeamCone=shared.drainBeamCone;
   if(useShadow){
    shader.uniforms.drainShadowDepth={value:shadows.depth};shader.uniforms.drainShadowAtlas=shadows.atlas;shader.uniforms.drainShadowStrength=shadows.strength;
    shader.uniforms.drainShadowOrigins=shared.drainShadowOrigins;
    shader.vertexShader='varying vec3 vDrainShadowWorld;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n'+drainShadowVertexGLSL);
    shader.fragmentShader=drainShadowGLSL+'\nuniform vec4 drainShadowOrigins['+slotCount+'];\n'+shader.fragmentShader;
   }
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_pars_begin>',`#include <lights_pars_begin>\nuniform vec3 drainLightPosition[${slotCount}];\nuniform vec3 drainLightColor[${slotCount}];\nuniform vec2 drainLightRange[${slotCount}];\nuniform int drainLightIndex[${slotLen}];\nuniform vec3 drainBeamDir[${slotCount}];\nuniform vec3 drainBeamCone[${slotCount}];`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',`${THREE.ShaderChunk.lights_fragment_begin.replace(
`getPointLightInfo( pointLight, geometryPosition, directLight );
\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
\t\tpointLightShadow = pointLightShadows[ i ];
\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
\t\t#endif
\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );`,
`getPointLightInfo( pointLight, geometryPosition, directLight );
\t\tif ( directLight.visible ) {
\t\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
\t\t\tif ( receiveShadow ) {
\t\t\t\tpointLightShadow = pointLightShadows[ i ];
\t\t\t\tdirectLight.color *= getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar );
\t\t\t}
\t\t\t#endif
\t\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
\t\t}`)}
    #if defined( RE_Direct )
     #pragma unroll_loop_start
     for ( int i = 0; i < ${dynamicUniform?slotLen:lampLen}; i ++ ) {
      {
      int drainSource = drainLightIndex[ i ];
      if ( drainSource < ${dark} ) {
       PointLight drainLight;
       drainLight.position = drainLightPosition[ drainSource ];
       drainLight.color = drainLightColor[ drainSource ];
       drainLight.distance = drainLightRange[ drainSource ].x;
       drainLight.decay = drainLightRange[ drainSource ].y;
       getPointLightInfo( drainLight, geometryPosition, directLight );
       if ( directLight.visible ) {
        vec3 drainBeam = drainBeamCone[ drainSource ];
        if ( drainBeam.z < 0.9999 ) {
         directLight.color *= mix( drainBeam.z, 1.0, smoothstep( drainBeam.x, drainBeam.y, dot( -directLight.direction, drainBeamDir[ drainSource ] ) ) );
        }
        if ( max( directLight.color.r, max( directLight.color.g, directLight.color.b ) ) > 0.0008 ) {
         ${useShadow?'directLight.color *= drainStaticShadow(vDrainShadowWorld,drainShadowOrigins[ drainSource ],drainLight.distance);':''}
         RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
        }
       }
      }
      }
     }
     #pragma unroll_loop_end
     ${dynamicUniform||slotLen===lampLen?'':`
     // Accents: a plain loop with a small body (no beam, no baked shadow), so
     // they add little to shader compile time.
     for ( int drainSlot = ${lampLen}; drainSlot < ${slotLen}; drainSlot ++ ) {
      int drainAccent = drainLightIndex[ drainSlot ];
      if ( drainAccent < ${dark} ) {
       PointLight drainLight;
       drainLight.position = drainLightPosition[ drainAccent ];
       drainLight.color = drainLightColor[ drainAccent ];
       drainLight.distance = drainLightRange[ drainAccent ].x;
       drainLight.decay = drainLightRange[ drainAccent ].y;
       getPointLightInfo( drainLight, geometryPosition, directLight );
       if ( directLight.visible ) {
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
       }
      }
     }`}
    #endif
   `);
  };
  material.customProgramCacheKey=()=>key+'-drain-practical-count-'+slotLen+'-static-shadow-'+useShadow+'-indexed-sources-v13-accent-loop-'+slotCount;
  material.needsUpdate=true;
 }
 scene.updateMatrixWorld(true);
 // Clone static materials before preparing their originals for moving meshes.
 // This preserves existing crafted-surface hooks and transparent effect state.
 for(const mesh of staticMeshes){
  if(!supported(mesh.material)||mesh.isSkinnedMesh||mesh.isInstancedMesh)continue;
  mesh.geometry.computeBoundingBox();const bounds=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld).expandByScalar(mesh.userData.drainLightPadding??0);
  // A merged batch can surround empty space between separate walls/props.
  // Test its original closed part bounds too: a light reaching only that gap
  // contributes exactly zero. This does not split draws or change geometry.
  const parts=staticLightBounds.get(mesh)?.map(b=>b.clone().applyMatrix4(mesh.matrixWorld).expandByScalar(mesh.userData.drainLightPadding??0));
  const indices=all.filter(i=>bounds.distanceToPoint(sources[i].world)<=sources[i].uniform.distance+.01&&
   (parts??[bounds]).some(b=>b.distanceToPoint(sources[i].world)<=sources[i].uniform.distance+.01&&!occlusion?.hidden(sources[i].world,b,sources[i].uniform.distance)));
  const nearest=new Map(indices.filter(i=>sources[i].accent).map(i=>[i,bounds.distanceToPoint(sources[i].world)-sources[i].uniform.distance]));
  indices.sort((a,b)=>(nearest.get(a)??-Infinity)-(nearest.get(b)??-Infinity)||a-b);
  const wanted=indices.filter(i=>sources[i].accent).length;accentDemand[Math.min(wanted,accentDemand.length-1)]++;
  const kept=indices.filter(i=>!sources[i].accent).concat(indices.filter(i=>sources[i].accent).slice(0,ACCENT_SLOTS));indices.length=0;indices.push(...kept);
  const original=mesh.material,key=original.uuid+':'+indices.join(',');
  let material=variants.get(key);
  if(!material){
   material=original.clone();material.userData.localLightSourceId=original.id;
   if(original.transparent||typeof original.onBeforeRender==='function'&&original.onBeforeRender!==THREE.Material.prototype.onBeforeRender){
    material.onBeforeRender=function(...args){original.onBeforeRender?.(...args);this.opacity=original.opacity;this.color.copy(original.color);};
   }
   // clone() does not copy onBeforeCompile/customProgramCacheKey.
   material.onBeforeCompile=original.onBeforeCompile;material.customProgramCacheKey=original.customProgramCacheKey;
   prepare(material,indices,original.onBeforeCompile,original.customProgramCacheKey());
   variants.set(key,material);owned.push(material);
  }
  mesh.material=material;stationary.add(mesh);bindings.push({mesh,original,indices,bounds});
 }
 // Signals and the sluice witness swap materials after construction. Include
 // that material bank even when a particular inactive state is not yet drawn.
 const sharedBank=new Set(additionalMaterials.filter(supported)),actorExclusive=new Set();
 if(actorRoot)actorRoot.traverse(mesh=>{if(!mesh.isMesh||stationary.has(mesh))return;for(const m of(Array.isArray(mesh.material)?mesh.material:[mesh.material]))if(supported(m)&&!sharedBank.has(m))actorExclusive.add(m);});
 const dynamicMaterials=new Set(sharedBank);
 scene.traverse(mesh=>{if(!mesh.isMesh||stationary.has(mesh))return;for(const material of(Array.isArray(mesh.material)?mesh.material:[mesh.material]))if(supported(material))dynamicMaterials.add(material);});
 for(const material of dynamicMaterials){
  originalHooks.set(material,[material.onBeforeCompile,material.customProgramCacheKey]);
  const dynUniform=actorExclusive.has(material)?actorLightIndex:material.userData?.drainParticleLight?particleLightIndex:cameraLightIndex;
  prepare(material,all,material.onBeforeCompile,material.customProgramCacheKey(),dynUniform);
 }
 renderer.setOpaqueSort(stableLightMaterialSort);
 return {
  // Allows a stock-light reference to validate the culling without destroying
  // material programs (whose uniform objects Three caches across recompiles).
  setEnabled(value){enabled=!!value;},
  // Accent sources only: colour and level follow presentation state.
  setAccent(index,hex,gain=1){const source=sources[index];if(!source?.accent)return;if(source.hex!==hex){source.hex=hex;source.base.setHex(hex);}source.gain=gain;},
  update(camera,time,reduced,doorLampScale=1){
   lastTime=time;lastReduced=reduced;camera.updateMatrixWorld();
   const position=shared.drainLightPosition.value,color=shared.drainLightColor.value,beamDir=shared.drainBeamDir.value;let movedLights=false,changedColors=false,movedBeams=false;
   for(const source of sources){source.uniform.position.copy(source.world).applyMatrix4(camera.matrixWorldInverse);const scale=source.index===0?doorLampScale:1;source.uniform.color.copy(source.base).multiplyScalar(enabled?source.power*(source.accent?source.gain:dampLampLevel(time,source.index,reduced))*scale:0);
    const o=source.index*3,p=source.uniform.position,c=source.uniform.color;
    if(source.beam){
     source.beam.view.copy(source.beam.world).transformDirection(camera.matrixWorldInverse);
     const bv=source.beam.view;
     if(beamDir[o]!==Math.fround(bv.x)||beamDir[o+1]!==Math.fround(bv.y)||beamDir[o+2]!==Math.fround(bv.z)){bv.toArray(beamDir,o);movedBeams=true;}
    }
    if(position[o]!==Math.fround(p.x)||position[o+1]!==Math.fround(p.y)||position[o+2]!==Math.fround(p.z)){p.toArray(position,o);movedLights=true;}
    if(color[o]!==Math.fround(c.r)||color[o+1]!==Math.fround(c.g)||color[o+2]!==Math.fround(c.b)){c.toArray(color,o);changedColors=true;}}
   if(movedLights)shared.drainLightPosition.version++;if(changedColors)shared.drainLightColor.version++;if(movedBeams)shared.drainBeamDir.version++;
   // Select active camera-frustum practicals for dynamic meshes & particles.
   lightFrustum.setFromProjectionMatrix(lightProj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
   let visCount=0;
   for(let i=0;i<count;i++){
    const s=sources[i];if(!lightFrustum.intersectsSphere(s.sphere))continue;
    const dx=s.world.x-cx,dy=s.world.y-cy,dz=s.world.z-cz;
    rankedSources[visCount].i=i;rankedSources[visCount].d2=dx*dx+dy*dy+dz*dz;visCount++;
   }
   for(let i=1;i<visCount;i++){const cur=rankedSources[i],curI=cur.i,curD=cur.d2;let j=i-1;while(j>=0&&rankedSources[j].d2>curD){rankedSources[j+1].i=rankedSources[j].i;rankedSources[j+1].d2=rankedSources[j].d2;j--;}rankedSources[j+1].i=curI;rankedSources[j+1].d2=curD;}
   writeDynamicUniform(cameraLightIndex,rankedSources,Math.min(visCount,DYNAMIC_SLOTS));
   writeDynamicUniform(particleLightIndex,rankedSources,Math.min(visCount,PARTICLE_SLOTS));
   if(actorRoot){
    const ax=actorRoot.position.x,az=actorRoot.position.z;let actCount=0;
    for(let i=0;i<count;i++){
     const s=sources[i],dx=s.world.x-ax,dz=s.world.z-az,reach=s.uniform.distance+2.6,d2=dx*dx+dz*dz;
     if(d2>reach*reach)continue;
     rankedSources[actCount].i=i;rankedSources[actCount].d2=d2;actCount++;
    }
    for(let i=1;i<actCount;i++){const curI=rankedSources[i].i,curD=rankedSources[i].d2;let j=i-1;while(j>=0&&rankedSources[j].d2>curD){rankedSources[j+1].i=rankedSources[j].i;rankedSources[j+1].d2=rankedSources[j].d2;j--;}rankedSources[j+1].i=curI;rankedSources[j+1].d2=curD;}
    writeDynamicUniform(actorLightIndex,rankedSources,Math.min(actCount,ACTOR_SLOTS));
   }
  },
  stats:()=>({kind:'fixed-world-practicals',shadows:shadows?.stats()??null,occlusion:occlusion?.stats()??null,sources:sources.filter(s=>!s.accent).length,accents:sources.filter(s=>s.accent).length,staticBatches:bindings.length,materialVariants:owned.length,dynamicMaterials:dynamicMaterials.size,
   accentSlots:ACCENT_SLOTS,accentDemand,maximumStaticSources:Math.max(0,...bindings.map(b=>b.indices.length)),averageStaticSources:bindings.reduce((n,b)=>n+b.indices.length,0)/Math.max(1,bindings.length),
   lights:sources.filter(s=>!s.accent).map(s=>({index:s.index,id:lamps[s.index].id,role:lamps[s.index].role,color:lamps[s.index].color,x:s.world.x,y:-s.world.z,height:s.world.y,weight:1,power:s.power/8,reach:s.uniform.distance,beam:lamps[s.index].beam??null,level:dampLampLevel(lastTime,s.index,lastReduced)}))}),
  dispose(){
   for(const {mesh,original}of bindings)mesh.material=original;
   for(const [material,hooks]of originalHooks){[material.onBeforeCompile,material.customProgramCacheKey]=hooks;material.needsUpdate=true;}
   owned.forEach(m=>m.dispose());renderer.setOpaqueSort(null);variants.clear();bindings.length=owned.length=0;
  },
 };
}
