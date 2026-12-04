import * as THREE from './vendor/three/three.module.js';

// Coursed masonry at its true scale, drawn in world metres on top of the
// shared plaster/stone albedo: running-bond joints, per-block tone, an
// optional painted dado inside the service bay and oil-stained floor slabs.
// One program serves every variant; only the uniforms differ.
const NOISE=`
float blockHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float blockNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(blockHash(i),blockHash(i+vec2(1.0,0.0)),f.x),mix(blockHash(i+vec2(0.0,1.0)),blockHash(i+vec2(1.0,1.0)),f.x),f.y);}
`;
const BODY=`
 {
  vec3 blockN=abs(vBlockNormal);
  bool blockTop=blockN.y>.6;
  vec2 blockP=blockTop?vBlockWorld.xz:vec2(blockN.x>blockN.z?vBlockWorld.z:vBlockWorld.x,vBlockWorld.y);
  vec2 blockSize=blockTop&&blockMode.y>0.0?vec2(blockMode.y):blockSpec.yx;
  float blockRow=floor(blockP.y/blockSize.y);
  float blockRun=blockP.x/blockSize.x+(blockTop&&blockMode.y>0.0?0.0:mod(blockRow,2.0)*.5);
  vec2 blockCell=vec2(floor(blockRun),blockRow);
  vec2 blockIn=vec2(fract(blockRun)*blockSize.x,fract(blockP.y/blockSize.y)*blockSize.y);
  vec2 blockEdge=min(blockIn,blockSize-blockIn);
  float blockPixel=max(fwidth(blockP.x),fwidth(blockP.y));
  float blockJoint=max(blockSpec.z,blockPixel*.75);
  float blockMortar=1.0-smoothstep(blockJoint*.5,blockJoint*1.4,min(blockEdge.x,blockEdge.y));
  float blockFade=1.0-smoothstep(.12,.55,blockPixel/min(blockSize.x,blockSize.y));
  float blockTone=blockHash(blockCell+vec2(17.0,3.0));
  diffuseColor.rgb*=(1.0+(blockTone-.5)*blockMode.x*blockFade)*(1.0-blockSpec.w*blockMortar*blockFade);
  // Rain streaks and damp at the foot of a wall; rubbed, stained slabs.
  if(blockTop){
   if(blockMode.y>0.0){
    float stain=blockNoise(blockP*.62+vec2(3.1,7.7))*.65+blockNoise(blockP*1.9)*.35;
    float spill=smoothstep(.56,.74,stain);
    float drip=smoothstep(.80,.92,blockNoise(blockP*5.3+vec2(9.0,2.0)));
    diffuseColor.rgb*=mix(vec3(1.0),vec3(.34,.33,.32),spill*.82)*(1.0-.5*drip)*(.86+.28*blockNoise(blockP*.23));
   }
  }else{
   float streak=blockNoise(vec2(blockP.x*2.6,blockP.y*.22));
   diffuseColor.rgb*=1.0-.20*smoothstep(.52,.9,streak);
   bool blockBay=vBlockWorld.x> -28.6&&vBlockWorld.x< -17.4&&vBlockWorld.z> -813.6&&vBlockWorld.z< -800.2;
   // Painted block: one flat coat mutes the plaster's mottling.
   if(blockMode.z>0.0)diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*.6,.5);
   if(blockMode.z>0.0&&blockBay){
    float dado=1.0-smoothstep(blockMode.z-.02,blockMode.z+.02,vBlockWorld.y);
    float line=smoothstep(blockMode.z-.02,blockMode.z+.02,vBlockWorld.y)*(1.0-smoothstep(blockMode.z+.06,blockMode.z+.10,vBlockWorld.y));
    float scuff=smoothstep(.5,.85,blockNoise(vec2(blockP.x*1.3,blockP.y*3.0)));
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.36,.52,.43),dado*(1.0-.45*scuff));
    diffuseColor.rgb*=1.0-.5*line;
   }
  }
 }
`;
export function finishBlockwork(material,{course=.2,length=.4,joint=.012,depth=.3,tone=.12,slab=0,dado=0}={}){
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
 const spec={value:new THREE.Vector4(course,length,joint,depth)},mode={value:new THREE.Vector3(tone,slab,dado)};
 material.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  shader.uniforms.blockSpec=spec;shader.uniforms.blockMode=mode;
  shader.vertexShader='varying vec3 vBlockWorld;varying vec3 vBlockNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBlockWorld=(modelMatrix*vec4(transformed,1.0)).xyz;vBlockNormal=mat3(modelMatrix)*normal;');
  shader.fragmentShader='uniform vec4 blockSpec;uniform vec3 blockMode;varying vec3 vBlockWorld;varying vec3 vBlockNormal;\n'+NOISE+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+BODY);
 };
 material.customProgramCacheKey=()=>key+'-coursed-masonry-v1';
 return material;
}

// The flickering bay tube: mostly steady, with short irregular drop-outs and
// the occasional longer struggle to restrike. Deterministic in run time.
export function tubeFlicker(time,amount=1,reducedMotion=false){
 if(reducedMotion||amount<=0)return 1;
 const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
 const slow=Math.floor(time/3.4),phase=time/3.4-slow,fast=Math.floor(time*17);
 let level=.94+.06*Math.sin(time*61);
 if(hash(fast)>.86)level*=.35+.4*hash(fast+9);
 if(hash(slow+41)>.55&&phase>.62&&phase<.86)level*=hash(Math.floor(time*31)+5)>.5?.12:.7;
 return 1-(1-level)*Math.min(1,amount);
}
