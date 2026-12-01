import * as THREE from './vendor/three/three.module.js';
import {waitForGPU,waitForPreparationTurn,yieldCpuPreparation} from './render-preparation.js';

// Scheduler continuations can outrank ordinary timers/network completions for
// an entire build. Give those queues a turn regularly, while retaining cheap
// scheduler yields between construction slices. Each scene owns its deadline.
// The 32ms interval is a scheduling target, not a bound on an atomic builder.
export function createCourseConstructionYield(){
 let nextOrdinaryTurn=0;
 return async(cancelled=()=>false)=>{
  if(!await waitForPreparationTurn(cancelled))return false;
  if(performance.now()>=nextOrdinaryTurn){
   await new Promise(resolve=>setTimeout(resolve,0));
   nextOrdinaryTurn=performance.now()+32;
   return waitForPreparationTurn(cancelled);
  }
  await yieldCpuPreparation(cancelled);
  return !cancelled();
 };
}

// compileAsync leaves vertex/index buffers and driver draw pipelines cold.
// Warm the real layouts, in the real framebuffer format, using one triangle
// and a tiny scissor. Share buffers even for instancing; never flood the GPU.
export async function prepareCourseBuffers(renderer,scene,camera,cancelled=()=>false){
 scene.updateMatrixWorld(true);
 const meshes=[];scene.traverse(o=>{if(o.isMesh){const g=o.geometry,c=g?.index?g.index.count:(g?.attributes?.position?.count||0);if(c>=3)meshes.push(o);}});
 const warm=new THREE.Scene();warm.fog=scene.fog;warm.matrixWorldAutoUpdate=false;
 scene.traverseVisible(o=>{if(o.isLight){const l=o.clone();l.matrixWorld.copy(o.matrixWorld);warm.add(l);}});
 const lightCount=warm.children.length,autoClear=renderer.autoClear,shadowAuto=renderer.shadowMap.autoUpdate,shadowNeeds=renderer.shadowMap.needsUpdate;
 const viewport=renderer.getViewport(new THREE.Vector4()),scissor=renderer.getScissor(new THREE.Vector4()),scissorTest=renderer.getScissorTest();
 let batches=0,maxBytes=0;
 try{
  for(let i=0;i<meshes.length;){
   if(!await waitForPreparationTurn(cancelled))return {batches,maxBytes,cancelled:true};
   const ranges=new Map(),states=[];let bytes=0;
   while(i<meshes.length&&states.length<16){
    const source=meshes[i],g=source.geometry,size=Object.values(g.attributes).reduce((n,a)=>n+(a.data?.array||a.array).byteLength,g.index?.array.byteLength||0);
    if(bytes&&bytes+size>2*1024*1024)break;i++;bytes+=size;
    states.push([source,source.visible,source.frustumCulled,source.children,source.layers.mask,source.isInstancedMesh?source.count:0]);
    source.children=[];
    if(!ranges.has(g)){
     ranges.set(g,{...g.drawRange,groups:g.groups});
     if(g.groups.length)g.groups=g.groups.map(grp=>({...grp,count:Math.min(grp.count,3)}));
    }
    g.setDrawRange(0,g.groups.length?Infinity:3);
    source.visible=true;source.frustumCulled=false;source.layers.enable(0);
    if(source.isInstancedMesh)source.count=Math.max(1,Math.min(1,source.instanceMatrix?.count||1));
    warm.children.push(source);
   }
   renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
   renderer.setViewport(0,0,1,1);renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
   try{renderer.render(warm,camera);batches++;maxBytes=Math.max(maxBytes,bytes);}
   finally{
    for(const[g,r]of ranges){g.setDrawRange(r.start,r.count);g.groups=r.groups;}
    for(const[m,vis,culled,children,mask,cnt]of states){m.visible=vis;m.frustumCulled=culled;m.children=children;m.layers.mask=mask;if(m.isInstancedMesh)m.count=cnt;}
    warm.children.length=lightCount;
    renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorTest);
    renderer.autoClear=autoClear;renderer.shadowMap.autoUpdate=shadowAuto;renderer.shadowMap.needsUpdate=shadowNeeds;
   }
   await waitForGPU(renderer,cancelled);await new Promise(r=>setTimeout(r,8));
  }
 }finally{
  warm.children.length=lightCount;
  for(const o of warm.children)if(o.isLight)o.shadow?.dispose();
  renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorTest);
  renderer.autoClear=autoClear;renderer.shadowMap.autoUpdate=shadowAuto;renderer.shadowMap.needsUpdate=shadowNeeds;
 }
 return {batches,maxBytes};
}

// Small maps share a fence, but large atlases remain isolated. Bound both
// upload bytes (including mip levels) and count before yielding to other apps.
export async function prepareCourseTextures(renderer,maps,cancelled=()=>false){
 const limit=2*1024*1024;let bytes=0,count=0,batches=0,maxBytes=0,maxCount=0;
 async function drain(){if(!count)return;await waitForGPU(renderer,cancelled);batches++;maxBytes=Math.max(maxBytes,bytes);maxCount=Math.max(maxCount,count);bytes=count=0;await new Promise(r=>setTimeout(r,4));}
 for(const map of maps){
  if(!await waitForPreparationTurn(cancelled))return {batches,maxBytes,maxCount,cancelled:true};
  const image=map.image,size=Math.ceil((image?.width||1)*(image?.height||1)*4*(map.generateMipmaps?4/3:1));
  if(count&&(count>=4||bytes+size>limit))await drain();
  if(cancelled())return {batches,maxBytes,maxCount,cancelled:true};
  renderer.initTexture(map);bytes+=size;count++;
  if(bytes>=limit||count>=4)await drain();
 }
 await drain();return {batches,maxBytes,maxCount};
}
