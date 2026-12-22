import * as THREE from './vendor/three/three.module.js';
import {joeExpression} from './final-cut-joe-expression.js';
import {JOE_GARMENT_VERTEX,JOE_GARMENT_POSITION,JOE_GARMENT_FRAGMENT,JOE_BLOAT_VERTEX,JOE_BLOAT_POSITION,JOE_BLOAT_FRAGMENT,joeGarmentFinish} from './final-cut-joe-garments.js';
import {optimizeShaderLightLoops} from './final-cut-light-cull.js';
import {contourUnderGreenJoe,attachJoeDetails} from './under-green-joe-craft.js';

// The riding rig retains Level 1's body maps and face-mask vertex channel.
// Apply the same material language without changing its skinning or cab pose.
const JOE_FINISH_JOBS=[...['search','attack','frustrated','panic'].map(name=>({name,folder:'joe-expressions-v1'})),...['skin','collar'].map(name=>({name,folder:'joe-garments-v1'}))];
let joeFinishMaps=null;
// Network and decode can overlap scene construction; material setup still
// happens in finishFinalCutJoe once the rider's own maps are known.
export function preloadFinalCutJoeFinish(){
 if(!joeFinishMaps){const loader=new THREE.TextureLoader();joeFinishMaps=JOE_FINISH_JOBS.map(({name,folder})=>{const map=loader.loadAsync(new URL(`./assets/optimized/${folder}/${name}.webp`,import.meta.url).href);map.catch(()=>{});return map;});}
 return joeFinishMaps;
}
function contourJoeForearms(actor){
 actor.updateWorldMatrix(true,true);
 const bones=new Map();actor.traverse(o=>{if(o.isBone)bones.set(o.name,o);});
 const sides=['L','R'].map(s=>({forearm:bones.get('Forearm'+s),hand:bones.get('Hand'+s)})).filter(s=>s.forearm&&s.hand);
 if(!sides.length)return;
 const v=new THREE.Vector3(),axis=new THREE.Vector3(),rel=new THREE.Vector3(),proj=new THREE.Vector3();
 actor.traverse(o=>{
  if(!o.isSkinnedMesh||!o.geometry?.attributes?.position||!o.skeleton)return;
  const g=o.geometry,pos=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  if(!si||!sw)return;
  const mats=Array.isArray(o.material)?o.material:[o.material];
  const groups=g.groups?.length?g.groups:[{start:0,count:g.index?g.index.count:pos.count,materialIndex:0}];
  const vMat=new Int16Array(pos.count).fill(-1);
  for(const grp of groups){
   const mIdx=grp.materialIndex||0;
   if(g.index){const idx=g.index;for(let k=grp.start;k<grp.start+grp.count;k++)vMat[idx.getX(k)]=mIdx;}
   else for(let k=grp.start;k<grp.start+grp.count;k++)vMat[k]=mIdx;
  }
  const inv=o.matrixWorld.clone().invert();
  const segments=sides.map(({forearm,hand})=>{
   const fIdx=o.skeleton.bones.indexOf(forearm),hIdx=o.skeleton.bones.indexOf(hand);
   const a=forearm.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
   const b=hand.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
   return {fIdx,hIdx,a,b,lenSq:Math.max(1e-6,a.distanceToSquared(b))};
  });
  let changed=false;
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i);
   if(v.y<.88)continue;
   const matName=mats[vMat[i]]?.name||'';
   if(matName!=='Sweater'&&matName!=='Skin')continue;
   for(const seg of segments){
    if(seg.fIdx<0||seg.hIdx<0||Math.sign(v.x)!==Math.sign(seg.a.x))continue;
    let fW=0,hW=0;
    for(let k=0;k<4;k++){const bi=si.getComponent(i,k),bw=sw.getComponent(i,k);if(bi===seg.fIdx)fW+=bw;else if(bi===seg.hIdx)hW+=bw;}
    axis.subVectors(seg.b,seg.a);rel.subVectors(v,seg.a);
    const t=rel.dot(axis)/seg.lenSq;
    proj.copy(seg.a).addScaledVector(axis,Math.max(0,Math.min(1.15,t)));
    const radial=v.clone().sub(proj),r=radial.length();
    if(matName==='Sweater'&&(fW+hW>.05||(t>.42&&t<1.22&&r<.13))){
     if(hW>0){
      // Sweater cuffs belong physically to the forearm, never twisting with palm grip.
      let merged=false;
      for(let k=0;k<4;k++)if(si.getComponent(i,k)===seg.fIdx&&!merged){sw.setComponent(i,k,sw.getComponent(i,k)+hW);merged=true;}
      for(let k=0;k<4;k++)if(si.getComponent(i,k)===seg.hIdx){if(!merged){si.setComponent(i,k,seg.fIdx);merged=true;}else sw.setComponent(i,k,0);}
      sw.needsUpdate=true;si.needsUpdate=true;
     }
     if(t>.48&&t<1.25){
      const tc=Math.min(t,1.0),u=Math.max(0,Math.min(1,(tc-.48)/.52));
      const maxR=.051-.014*u*u*(3-2*u);
      proj.copy(seg.a).addScaledVector(axis,tc);
      if(r>maxR||t>1.0){
       radial.multiplyScalar(r>1e-5?Math.min(1,maxR/r):0);
       pos.setXYZ(i,proj.x+radial.x,proj.y+radial.y,proj.z+radial.z);changed=true;
      }
     }
    }else if(matName==='Skin'&&hW>.2&&t>.82&&t<1.45&&r>.043){
     proj.copy(seg.a).addScaledVector(axis,t);
     radial.copy(v).sub(proj).multiplyScalar(.043/r);
     pos.setXYZ(i,proj.x+radial.x,proj.y+radial.y,proj.z+radial.z);changed=true;
    }
   }
  }
  if(changed){pos.needsUpdate=true;g.computeVertexNormals();}
 });
}
export async function finishFinalCutJoe(actor){
 contourUnderGreenJoe(actor);
 const bones=new Map();actor.traverse(o=>{if(o.isBone)bones.set(o.name,o);});
 const detailMaterials=[];
 const joeBloat={value:0};
 const joeDetails=attachJoeDetails(actor,bones,(name,hex)=>{
  const m=new THREE.MeshLambertMaterial({name,color:hex,side:THREE.DoubleSide});
  const garment=joeGarmentFinish(name,{weathering:false,bloat:true});
  m.onBeforeCompile=shader=>{
   shader.uniforms.uJoeBloat=joeBloat;
   shader.vertexShader=JOE_BLOAT_VERTEX+JOE_GARMENT_VERTEX+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+JOE_GARMENT_POSITION+'\n'+JOE_BLOAT_POSITION);
   shader.fragmentShader=JOE_GARMENT_FRAGMENT+JOE_BLOAT_FRAGMENT+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\n${garment}\ndiffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.0)),vec3(.78));`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`vec3 joeView=vViewPosition/max(length(vViewPosition),1e-4);
    float joeRimBase=clamp(1.0-abs(dot(normal,joeView)),0.0,1.0);
    float joeRim=joeRimBase*joeRimBase*joeRimBase;
    outgoingLight+=min(vec3(.14),reflectedLight.directDiffuse*1.4)*joeRim;
    vec3 joeShade=floor(sqrt(max(outgoingLight,vec3(0.0)))*48.0+.5)/48.0;
    outgoingLight=joeShade*joeShade;
    #include <opaque_fragment>`);
   optimizeShaderLightLoops(shader);
  };
  m.customProgramCacheKey=()=>'final-cut-joe-detail-4-'+(garment?name:'plain');
  detailMaterials.push(m);return m;
 },{gloves:true});
 for(const m of joeDetails.meshes)m.castShadow=!m.userData.noShadow;
 const detailSet=new Set(joeDetails.meshes);
 const originals=new Set(),materials=new Set(),textures=new Set(),skeletons=new Set();
 let skinMap=null,faceMap=null,faceMeshes=0,expression={from:'search',to:'search',blend:1};
 actor.traverse(o=>{
  if(detailSet.has(o))return;
  if(o.skeleton)skeletons.add(o.skeleton);
  for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){
   originals.add(m);if(m.map)textures.add(m.map);if(m.name==='Skin')skinMap=m.map;if(m.name==='Face')faceMap=m.map;
  }
 });
 const expressionMaps={scrutiny:faceMap},surfaceMaps={},pending=preloadFinalCutJoeFinish();
 const jobs=JOE_FINISH_JOBS.map(job=>({...job,target:job.folder==='joe-garments-v1'?surfaceMaps:expressionMaps}));
 const loaded=await Promise.allSettled(jobs.map(async({name,target},index)=>{
  const map=await pending[index];
  map.colorSpace=faceMap.colorSpace;map.flipY=faceMap.flipY;map.wrapS=faceMap.wrapS;map.wrapT=faceMap.wrapT;
  map.offset.copy(faceMap.offset);map.repeat.copy(faceMap.repeat);map.center.copy(faceMap.center);map.rotation=faceMap.rotation;
  if(target===surfaceMaps){map.wrapS=map.wrapT=THREE.RepeatWrapping;map.offset.set(0,0);map.repeat.set(1,1);map.center.set(0,0);map.rotation=0;}
  target[name]=map;textures.add(map);
 }));
 if(loaded.some(result=>result.status==='rejected')){for(const t of textures)t.dispose();throw new Error('Joe artwork failed to load',{cause:loaded.find(result=>result.status==='rejected').reason});}
 textures.delete(skinMap);skinMap.dispose();skinMap=surfaceMaps.skin;
 const expressionFrom={value:expressionMaps.search},expressionTo={value:expressionMaps.search},expressionBlend={value:1},joeWeathering={value:.24};
 for(const map of textures){map.magFilter=THREE.NearestFilter;map.minFilter=THREE.NearestMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;}
 actor.traverse(o=>{
  if(!o.isMesh||detailSet.has(o))return;
  const original=Array.isArray(o.material)?o.material:[o.material];
  const next=original.map(m=>{
   const face=m.name==='Face'&&!!o.geometry.attributes.color&&!!skinMap,skin=m.name==='Skin',collar=m.name==='Collar',garment=joeGarmentFinish(m.name,{weathering:true,bloat:true});
   const material=new THREE.MeshLambertMaterial({name:m.name,color:m.color,map:skin?skinMap:collar?surfaceMaps.collar:m.map,side:THREE.DoubleSide});
   if(face)faceMeshes++;
   material.onBeforeCompile=shader=>{
    shader.uniforms.uJoeWeathering=joeWeathering;
    shader.uniforms.uJoeBloat=joeBloat;
    shader.vertexShader=JOE_BLOAT_VERTEX+JOE_GARMENT_VERTEX+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+JOE_GARMENT_POSITION+'\n'+JOE_BLOAT_POSITION);
    shader.fragmentShader='uniform float uJoeWeathering;\n'+JOE_GARMENT_FRAGMENT+JOE_BLOAT_FRAGMENT+shader.fragmentShader;
    if(face){
     shader.uniforms.joeSkinMap={value:skinMap};
     shader.uniforms.joeExpressionFrom=expressionFrom;shader.uniforms.joeExpressionTo=expressionTo;shader.uniforms.joeExpressionBlend=expressionBlend;
     shader.vertexShader='attribute vec3 color; varying float joeFaceWeight;\n'+shader.vertexShader;
     shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njoeFaceWeight=color.r;');
     shader.fragmentShader='uniform sampler2D joeSkinMap; uniform sampler2D joeExpressionFrom; uniform sampler2D joeExpressionTo; uniform float joeExpressionBlend; varying float joeFaceWeight;\n'+shader.fragmentShader;
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`${face?'diffuseColor *= mix(texture2D(joeExpressionFrom,vMapUv),texture2D(joeExpressionTo,vMapUv),joeExpressionBlend);':skin?'diffuseColor.rgb *= joeSkinSample(map);':'#include <map_fragment>'}
     ${face?'diffuseColor.rgb=mix(joeSkinSample(joeSkinMap),diffuseColor.rgb,clamp(joeFaceWeight,0.0,1.0));':''}
     ${garment}
     diffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.0)),vec3(.78));`);
    // The edge response uses actual direct light. It is not an emissive rim
    // and cannot light Joe through the reeds when the cab practical is off.
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`vec3 joeView=vViewPosition/max(length(vViewPosition),1e-4);
     float joeRimBase=clamp(1.0-abs(dot(normal,joeView)),0.0,1.0);
     float joeRim=joeRimBase*joeRimBase*joeRimBase;
     outgoingLight+=min(vec3(.14),reflectedLight.directDiffuse*1.4)*joeRim;
     vec3 joeShade=floor(sqrt(max(outgoingLight,vec3(0.0)))*48.0+.5)/48.0;
     outgoingLight=joeShade*joeShade;
     #include <opaque_fragment>`);
    optimizeShaderLightLoops(shader);
   };
   material.customProgramCacheKey=()=>`final-cut-joe-finish-8-lc-${face?'face':skin?'skin':garment?m.name:'body'}`;
   materials.add(material);return material;
  });
  o.material=Array.isArray(o.material)?next:next[0];
 });
 for(const m of originals)m.dispose();
 return {
  // Upload every variant during startup, avoiding allocation on first attack.
  prepare(renderer){for(const map of textures)renderer.initTexture(map);},
  update(run,reduced=false){
   expression=joeExpression(run);expressionFrom.value=expressionMaps[expression.from];expressionTo.value=expressionMaps[expression.to];expressionBlend.value=expression.blend;
   const st=run?.stage||0;joeWeathering.value=run?.won||run?.rig?.phase==='mired'?1:st>=2?.82:st>=1?.54:.24;
   const downAge=run?.won&&run?.ending?.joe?.phase==='down'?run.ending.downAge||0:0;
   joeBloat.value=!reduced&&downAge>1.55&&downAge<4.2?Math.max(0,Math.min(1,(downAge-1.55)/2.65)):0;
  },
  stats:()=>({reference:'Level 1 palette / authored skin and checked cotton',materials:materials.size,textures:textures.size,faceMeshes,shadeSteps:48,emissive:false,weathering:joeWeathering.value,expression:{...expression},expressionMaps:5,expressionSize:1254,garments:{surfaceSize:1254,skinTileMetres:.25,checkedCollar:true,wear:['elbows','ribbed cuffs','knit hem','knees','trouser hems','shoe toes','shoe heels']}}),
  dispose(){joeDetails.dispose();for(const m of detailMaterials)m.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();for(const s of skeletons)s.dispose();}
 };
}
