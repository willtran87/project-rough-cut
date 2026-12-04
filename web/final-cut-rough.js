import * as THREE from './vendor/three/three.module.js';
import * as Art from './pixel-art.js';
import {SECTORS,ROUGH_ISLANDS,isCut} from './final-cut-course.js';
import {optimizeShaderLightLoops,attachLightLoopOptimization} from './final-cut-light-cull.js';

// Each rooted clump owns the same cut sample as the original rough. Mowing
// swaps the standing plant for small physical stubble; the artwork never owns
// concealment, damage or the persistent cutting footprint.
export function createFinalCutRough(scene){
 const map=Art.texture('final-cut-rough-clumps-v1'),dummy=new THREE.Object3D(),patches=[];
 const geometry=new THREE.BufferGeometry(),p=[],uv=[],ix=[];
 for(let face=0;face<2;face++){
  const a=face*1.73,cs=Math.cos(a),sn=Math.sin(a),offset=p.length/3;
  for(let row=0;row<=4;row++)for(let col=0;col<=2;col++){
   const t=row/4,x=col/2-.5,bend=Math.sin(t*Math.PI*.7)*.12;
   p.push(x*cs-bend*sn,t,x*sn+bend*cs);uv.push(.004+col/2*.992,.042+t*.89);
   if(row<4&&col<2){const q=offset+row*3+col;ix.push(q,q+1,q+3,q+1,q+4,q+3);}
  }
 }
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setIndex(ix);geometry.computeVertexNormals();
 // roughWalker: player x/z then a trailing wake x/z. roughReels: rig x/z and
 // how hard its deployed reels are working. Both only bend rendered blades.
 const time={value:0},reduced={value:0},walker={value:new THREE.Vector4(0,-999,0,-999)},reels={value:new THREE.Vector4(0,-999,0,0)};
 const animate=shader=>{
  Object.assign(shader.uniforms,{roughTime:time,roughReduced:reduced,roughWalker:walker,roughReels:reels});
  shader.vertexShader='attribute float roughVariant; uniform float roughTime; uniform float roughReduced; uniform vec4 roughWalker; uniform vec4 roughReels;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv.x=(vMapUv.x+roughVariant)/3.0;\n#endif');
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 root=(modelMatrix*vec4(instanceMatrix[3].xyz,1.0)).xyz;
   float lean=position.y*position.y;
   float breeze=0.0;
   if(roughReduced<.5){
    float gustBase=clamp(.5+.5*sin(roughTime*.42-root.x*.07-root.z*.1),0.,1.);
    float gust=gustBase*gustBase*gustBase;
    breeze=sin(roughTime*.8+root.x*.17+root.z*.13)*.035+gust*(.21+.05*sin(roughTime*3.1+root.x*.9+root.z*.7));
   }
   transformed.x+=lean*breeze;
   vec2 away=root.xz-roughWalker.xy,trail=root.xz-roughWalker.zw,churned=root.xz-roughReels.xy;
   float away2=dot(away,away),trail2=dot(trail,trail),churn2=dot(churned,churned);
   if(away2<3.24||trail2<1.5625||(roughReels.z>0.0&&churn2<49.0)){
    float reach=sqrt(away2),part=1.-smoothstep(.35,1.8,reach);
    float trailLen=sqrt(trail2),wake=(1.-smoothstep(.2,1.25,trailLen))*.6;
    float churnLen=sqrt(churn2),churn=(1.-smoothstep(2.,7.,churnLen))*roughReels.z;
    vec2 push=away/max(reach,.001)*part*1.05+trail/max(trailLen,.001)*wake*.5*(1.-part);
    if(churn>0.0)push+=(churned/max(churnLen,.001)*.2+vec2(sin(roughTime*23.+root.x*3.1),cos(roughTime*19.+root.z*2.7))*.1*(1.-roughReduced))*churn;
    vec3 axisX=instanceMatrix[0].xyz,axisZ=instanceMatrix[2].xyz;
    transformed.x+=lean*(dot(vec3(push.x,0.,push.y),axisX)/max(dot(axisX,axisX),.0001));
    transformed.z+=lean*dot(vec3(push.x,0.,push.y),axisZ)/max(dot(axisZ,axisZ),.0001);
    transformed.y-=lean*(max(part,wake)*.3+churn*.12);
   }
  `);
 };
 const material=new THREE.MeshLambertMaterial({map,vertexColors:false,color:'#aab39c',alphaTest:.3,side:THREE.DoubleSide});
 material.onBeforeCompile=shader=>{animate(shader);optimizeShaderLightLoops(shader);};
 material.customProgramCacheKey=()=> 'final-cut-authored-rough-v4-gusts-lc';
 const depth=new THREE.MeshDepthMaterial({map,alphaTest:.3,depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});depth.onBeforeCompile=animate;depth.customProgramCacheKey=()=> 'final-cut-authored-rough-depth-v4-gusts';
 const stub=new THREE.BufferGeometry(),sp=[],si=[];
 for(let blade=0;blade<3;blade++){
  const a=blade*2.39,cs=Math.cos(a),sn=Math.sin(a),first=sp.length/3;
  for(let row=0;row<3;row++){const t=row/2,width=(1-t)*.008+.002,x=Math.cos(a*3)*.016+t*t*.009,z=Math.sin(a*3)*.016,h=(.035+blade*.008)*t;for(const side of [-1,1])sp.push(x+side*width*cs,h,z+side*width*sn);if(row<2){const q=first+row*2;si.push(q,q+1,q+2,q+1,q+3,q+2);}}
 }
 stub.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));stub.setIndex(si);stub.computeVertexNormals();const stubMaterial=attachLightLoopOptimization(new THREE.MeshLambertMaterial({color:'#77834d',side:THREE.DoubleSide}),'stub-lc');
 for(const sector of [...SECTORS,...ROUGH_ISLANDS]){
  const isIsland=!!sector.island,cols=isIsland?12:18,rows=isIsland?8:12,count=cols*rows;
  const g=geometry.clone(),variants=new Float32Array(count),root=new THREE.Group(),tufts=[];root.position.set(sector.x,0,-sector.y);scene.add(root);
  for(let i=0;i<count;i++)variants[i]=(i+Math.floor(i/cols))%3;g.setAttribute('roughVariant',new THREE.InstancedBufferAttribute(variants,1));
  const standing=new THREE.InstancedMesh(g,material,count),stubble=new THREE.InstancedMesh(stub,stubMaterial,count);standing.castShadow=true;standing.receiveShadow=true;standing.customDepthMaterial=depth;stubble.receiveShadow=true;root.add(standing,stubble);
  for(let i=0;i<count;i++){
   const nx=(i%cols+.5)/cols-.5,nz=(Math.floor(i/cols)+.5)/rows-.5;
   const radial=isIsland?Math.hypot(nx*2,nz*2):0,taper=isIsland?Math.max(0,1-Math.max(0,radial-.78)*2.4):1;
   const t={x:nx*sector.w+Math.sin(i*9)*.12,z:nz*sector.d+Math.cos(i*7)*.1,height:(1.55+.32*(.5+.5*Math.sin(i*17)))*(isIsland?.82+.18*taper:1)*(taper>.08?1:0),width:(.8+.4*(.5+.5*Math.sin(i*3)))*(taper>.08?1:0),angle:i*2.4,cut:false};tufts.push(t);
   dummy.position.set(t.x,.02,t.z);dummy.rotation.set(0,t.angle,0);dummy.scale.set(t.width,t.height,t.width);dummy.updateMatrix();standing.setMatrixAt(i,dummy.matrix);dummy.scale.setScalar(0);dummy.updateMatrix();stubble.setMatrixAt(i,dummy.matrix);
   const color=new THREE.Color().setHSL(.22+.02*Math.sin(i),.05,.65+.18*(.5+.5*Math.sin(i*5)));standing.setColorAt(i,color);
  }
  standing.computeBoundingSphere();standing.boundingSphere.radius+=.15;stubble.computeBoundingSphere();stubble.visible=false;patches.push({sector,isIsland,root,standing,stubble,tufts,cutCount:0});
 }
 geometry.dispose();const probe={x:0,y:0};let owner=null,lastRevision=-1,lastCut='',mown=0,islandMown=0,wakeRun=null,wakeTime=0;
 return {
  update(r,isReduced,drift=0){time.value=r.time+drift;reduced.value=isReduced?1:0;
   const w=walker.value,p=r.player,j=r.rig,follow=wakeRun===r?1-Math.exp(-Math.max(0,Math.min(.1,r.time-wakeTime))*1.7):1;wakeRun=r;wakeTime=r.time;
   w.z+=(p.x-w.z)*follow;w.w+=(-p.y-w.w)*follow;w.x=p.x;w.y=-p.y;
   reels.value.set(j.x+Math.sin(j.yaw)*1.4,-j.y-Math.cos(j.yaw)*1.4,j.speed>0&&j.deployment>.6&&!r.won?1:0,0);
   const cut=r.cut.length+':'+(r.cut.at(-1)||'');if(owner===r&&lastRevision===r.cutRevision&&lastCut===cut)return;
   const incremental=owner===r&&lastCut===cut&&r.cutRevision>lastRevision&&r.cutRevision-lastRevision<=6;
   mown=0;islandMown=0;
   for(const patch of patches){
    if(incremental&&(patch.cutCount===patch.tufts.length||Math.abs(patch.sector.x-j.x)>patch.sector.w/2+10||Math.abs(patch.sector.y-j.y)>patch.sector.d/2+10)){if(patch.isIsland)islandMown+=patch.cutCount;else mown+=patch.cutCount;continue;}
    let cutCount=0,changed=false;const tufts=patch.tufts,sx=patch.sector.x,sy=patch.sector.y;
    for(let i=0;i<tufts.length;i++){
     const t=tufts[i];if(t.width===0){cutCount++;continue;}
     probe.x=sx+t.x;probe.y=sy-t.z;const isMown=isCut(r,probe);if(isMown)cutCount++;if(t.cut===isMown)continue;t.cut=isMown;changed=true;
     dummy.position.set(t.x,.02,t.z);dummy.rotation.set(0,t.angle,0);dummy.scale.set(isMown?0:t.width,isMown?0:t.height,isMown?0:t.width);dummy.updateMatrix();patch.standing.setMatrixAt(i,dummy.matrix);
     dummy.scale.setScalar(isMown?1:0);dummy.updateMatrix();patch.stubble.setMatrixAt(i,dummy.matrix);
    }
    patch.cutCount=cutCount;if(patch.isIsland)islandMown+=cutCount;else mown+=cutCount;
    patch.standing.visible=cutCount<tufts.length;patch.stubble.visible=cutCount>0;if(changed){patch.standing.instanceMatrix.needsUpdate=true;patch.stubble.instanceMatrix.needsUpdate=true;}
   }
   owner=r;lastRevision=r.cutRevision;lastCut=cut;
  },
  stats:()=>({sectors:SECTORS.length,islands:ROUGH_ISLANDS.length,mownTufts:mown,islandMownTufts:islandMown,standingTufts:SECTORS.length*216-mown,atlas:'final-cut-rough-clumps-v1',variants:3,stubbleHeight:[.035,.051],cameraFacing:false}),
  dispose(){for(const p of patches){scene.remove(p.root);p.standing.geometry.dispose();}stub.dispose();material.dispose();stubMaterial.dispose();depth.dispose();}
 };
}
