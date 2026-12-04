import * as THREE from './vendor/three/three.module.js';
import * as Art from './pixel-art.js';
import {GROUND_SLABS} from './final-cut-ground-layout.js';
import {REFUGES} from './final-cut-course.js';
import {foundationBedWeight} from './final-cut-foundation-layout.js';
import {TURF_RANGE,TURF_CONDITION_PATCHES,turfConditionAt} from './final-cut-turf-layout.js';
import {optimizeShaderLightLoops} from './final-cut-light-cull.js';

const clamp=v=>Math.max(0,Math.min(1,v));
const fade=(distance,width)=>{const t=clamp(1-distance/width);return t*t*(3-2*t);};
const paths=GROUND_SLABS.filter(s=>['path','gravel'].includes(s.material));
const range={left:-46,bottom:-20,width:92,depth:136};
function distanceToSlab(x,y,s){
 const c=Math.cos(s.yaw||0),sn=Math.sin(s.yaw||0),dx=x-s.x,dy=y-s.y;
 const a=Math.abs(dx*c-dy*sn)-s.w/2,b=Math.abs(dx*sn+dy*c)-s.d/2;
 return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0);
}
// Static maintenance wear, not evidence of a live mower pass. The material
// masks describe existing slab margins, planted beds and refuge foundations.
export function groundFinishAt(x,y){
 let gravel=0,soil=0,litter=0,curb=0;
 const edge=.05*Math.sin(x*7.1+y*3.7)+.035*Math.sin(y*8.3-x*2.3);
 for(const s of paths){
  if(s.id.startsWith('service-')&&Math.abs(y-s.y)<s.d/2-.3){
   // Flush buried edging lives on the existing gravel slab, with narrow
   // gravel-filled joints. It creates no additional step or collision.
   const across=(x-s.x)*Math.sign(s.x),joint=(y+20)% .93;
   if(joint<.895)curb=Math.max(curb,fade(Math.abs(across-1.08),.095)*.94);
  }
  const d=distanceToSlab(x,y,s),width=s.material==='gravel'?.62:.38;
  if(d<-.13||d>width+.1)continue;
  const border=fade(Math.max(0,d+edge),width)*clamp((d+.13)/.13);
  if(s.material==='gravel')gravel=Math.max(gravel,border*.9);
  else soil=Math.max(soil,border*.65);
 }
 for(const s of REFUGES){
  const dx=x-s.x,dy=y-s.y;
  // The east doorway keeps its worn apron; closed-wall beds are authored
  // separately and share their exact centres with the planted crowns.
  const apron=fade(Math.hypot((dx-s.w/2-.4)/1.2,dy/1.45),1);
  soil=Math.max(soil,apron*.6);
 }
 litter=Math.max(litter,foundationBedWeight(x,y));
 if(y>3&&y<96){
  const bed=fade(Math.abs(Math.abs(x)-25.25)+edge,1.0);
  litter=Math.max(litter,bed*(.58+.32*Math.sin(y*.63)**2));
 }
 return [gravel,soil,litter,curb];
}

export function finishFinalCutGround(materials){
 const width=512,height=768,data=new Uint8Array(width*height*4);
 let covered=0;
 for(let row=0;row<height;row++)for(let col=0;col<width;col++){
  const values=groundFinishAt(range.left+(col+.5)/width*range.width,range.bottom+(row+.5)/height*range.depth),offset=(row*width+col)*4;
  values.forEach((v,i)=>data[offset+i]=Math.round(v*255));if(values.some(v=>v>.05))covered++;
 }
 const mask=new THREE.DataTexture(data,width,height,THREE.RGBAFormat);mask.minFilter=mask.magFilter=THREE.LinearFilter;mask.needsUpdate=true;
 const turfWidth=256,turfHeight=512,turfData=new Uint8Array(turfWidth*turfHeight*4);let conditioned=0;
 for(let row=0;row<turfHeight;row++)for(let col=0;col<turfWidth;col++){
  const gx=TURF_RANGE.left+(col+.5)/turfWidth*TURF_RANGE.width,gy=TURF_RANGE.bottom+(row+.5)/turfHeight*TURF_RANGE.depth;
  const values=turfConditionAt(gx,gy),offset=(row*turfWidth+col)*4;
  if(values.some(v=>v>.05))conditioned++;
  // Pre-bake static macro turf variation, damp hollows, approach wear & condition tints into RGB (0..2x range) and soil blend into A.
  const macro=.5+.5*(Math.sin(gx*.19+gy*.11)*.5+Math.cos(gy*.17-gx*.13)*.5);
  let mr=.94+.12*macro,mg=.96+.08*macro,mb=.92+.06*macro;
  const hAx=(gx+8)/7.5,hAy=(gy-26)/5.5,hBx=(gx-8)/7.5,hBy=(gy-50)/5.5,sDx=(gx-8)/10.5,sDy=(gy-74)/6.2;
  const damp=clamp(Math.max(Math.max(Math.exp(-(hAx*hAx+hAy*hAy)*1.6),Math.exp(-(hBx*hBx+hBy*hBy)*1.6))*.75,Math.exp(-(sDx*sDx+sDy*sDy)*1.5)*.9))*.28;
  mr*=1-.24*damp;mg*=1-.14*damp;mb*=1-.16*damp;
  const wear=Math.max(Math.exp(-(((gy-15.5)/2.6)**2))*Math.exp(-(((gx+3)/9)**2)),Math.exp(-(((gy-40)/2.8)**2))*Math.exp(-(((gx-8)/10)**2)))*.16;
  mr*=1+.08*wear;mg*=1-.03*wear;mb*=1-.16*wear;
  mr*=(1+.65*values[0])*(1-.41*values[1]);
  mg*=(1+.12*values[0])*(1-.21*values[1]);
  mb*=(1-.35*values[0])*(1-.17*values[1]);
  turfData[offset]=Math.round(clamp(mr*.5)*255);
  turfData[offset+1]=Math.round(clamp(mg*.5)*255);
  turfData[offset+2]=Math.round(clamp(mb*.5)*255);
  turfData[offset+3]=Math.round(clamp(values[2])*255);
 }
 const turfMask=new THREE.DataTexture(turfData,turfWidth,turfHeight,THREE.RGBAFormat);turfMask.minFilter=turfMask.magFilter=THREE.LinearFilter;turfMask.needsUpdate=true;
 const gravel=Art.texture('final-cut-ground-materials-v1',[0,512,512,512],null,true);
 const litter=Art.texture('final-cut-ground-materials-v1',[1024,512,512,512],null,true);
 const soil=Art.texture('final-cut-ground-materials-v1',[1024,0,512,512],null,true);
 for(const name of ['grass','stripe','rough','path','gravel']){
  const material=materials[name],prior=material.onBeforeCompile,key=material.customProgramCacheKey(),turf=['grass','stripe','rough'].includes(name);
  material.onBeforeCompile=shader=>{
   prior(shader);Object.assign(shader.uniforms,{finalGroundMask:{value:mask},finalGroundGravel:{value:gravel},finalGroundLitter:{value:litter},finalGroundSoil:{value:soil},finalTurfMask:{value:turfMask}});
   shader.vertexShader='varying vec3 vFinalGround;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 groundPoint=vec4(position,1.0);
    #ifdef USE_INSTANCING
     groundPoint=instanceMatrix*groundPoint;
    #endif
    vFinalGround=(modelMatrix*groundPoint).xyz;`);
   shader.fragmentShader='varying vec3 vFinalGround; uniform sampler2D finalGroundMask, finalGroundGravel, finalGroundLitter, finalGroundSoil;\n'+(turf?'uniform sampler2D finalTurfMask;\nfloat gTurfWet=0.0;\n':'')+shader.fragmentShader;
   // Damp turf returns a cool sky sheen at grazing angles, in stepped pixel glints.
   if(turf)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`if(gTurfWet>.01){
     vec3 wetEye=cameraPosition-vFinalGround;float wetGraze=1.0-clamp(wetEye.y/max(length(wetEye),1e-4),0.0,1.0);wetGraze*=wetGraze;
     outgoingLight+=vec3(.014,.026,.028)*gTurfWet*wetGraze;
    }
    #include <opaque_fragment>`);
   // Apply after the chapter's material correction, before light evaluation.
   // Elevated roofs/decks using the same path material never inherit bed dirt.
   shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>',`
    {
     vec2 soilDx=dFdx(vFinalGround.xz/1.35),soilDy=dFdy(vFinalGround.xz/1.35);
     vec2 gravelDx=dFdx(vFinalGround.xz/3.2),gravelDy=dFdy(vFinalGround.xz/3.2);
     vec2 litterDx=dFdx(vFinalGround.xz/1.9),litterDy=dFdy(vFinalGround.xz/1.9);
     if(vFinalGround.y<.18){
      vec2 groundXY=vec2(vFinalGround.x,-vFinalGround.z);
     ${turf?`if(groundXY.x>=-24.0&&groundXY.x<=24.0&&groundXY.y>=4.0&&groundXY.y<=100.0){
      vec4 condition=texture2D(finalTurfMask,(groundXY-vec2(-24.0,4.0))/vec2(48.0,96.0));
      diffuseColor.rgb*=condition.rgb*(2.0*255.0/254.0);
      float ax=abs(groundXY.x);
      float fairwayMask=1.0-smoothstep(18.0,19.2,ax);
      float collarMask=smoothstep(18.0,19.1,ax)*(1.0-smoothstep(21.45,22.15,ax));
      if(fairwayMask>.001){
       float longBand=smoothstep(-.18,.18,sin(groundXY.x*.9817477));
       float crossBand=smoothstep(-.20,.20,sin((groundXY.y*.92+groundXY.x*.21)*.785398));
       float mowMix=(longBand-.5)*.40+(crossBand-.5)*.13;
       diffuseColor.rgb*=mix(vec3(1.0),vec3(1.0+mowMix*1.16,1.0+mowMix*.96,1.0+mowMix*.54),fairwayMask);
      }
      float turfGrain=-1.0;
      if(collarMask>.001){
       turfGrain=fract(sin(dot(floor(groundXY*24.0),vec2(127.1,311.7)))*43758.5453);
       diffuseColor.rgb*=mix(vec3(1.0),vec3(.78,.84,.74)*(.93+.14*turfGrain),collarMask);
      }
      float clearPlay=smoothstep(20.2,21.6,groundXY.y)*(1.0-smoothstep(90.5,92.8,groundXY.y));
      if(clearPlay>.001){
       if(groundXY.x>-8.2&&groundXY.x<12.5&&groundXY.y>32.0&&groundXY.y<61.7){
        float bMin=min(length((groundXY-vec2(-4.2,35.5))/vec2(3.35,2.85)),min(length((groundXY-vec2(8.5,41.8))/vec2(3.35,2.85)),length((groundXY-vec2(1.5,58.2))/vec2(3.35,2.85))));
        clearPlay*=smoothstep(.96,1.16,bMin);
       }
       if(fairwayMask>.001){
        float laneDist=min(min(abs(groundXY.y-26.0),abs(groundXY.y-50.0)),min(abs(groundXY.y-66.0),min(abs(groundXY.y-38.0),abs(groundXY.y-78.0))));
        float rutArg=(abs(laneDist-1.15))/.24;
        float wheelRut=exp(-rutArg*rutArg)*clearPlay*fairwayMask;
        // Paired tyre ruts pressed along each cutting lane: broken, muddy and
        // darker where the rig has turned in. Static wear; no height change.
        wheelRut*=clamp(.62+.5*sin(groundXY.x*.41+laneDist*2.3)*sin(groundXY.x*1.7+groundXY.y*.2),0.0,1.0);
        float rutTread=.82+.18*step(.5,fract(groundXY.x*2.6+step(1.15,laneDist)*.5));
        diffuseColor.rgb*=mix(vec3(1.0),vec3(.50,.47,.36)*rutTread,wheelRut*.82);
        // Standing damp in the low ground between lanes.
        float wetField=sin(groundXY.x*.29+sin(groundXY.y*.21)*1.9)*cos(groundXY.y*.25-groundXY.x*.13)+.22*sin(groundXY.x*1.3+groundXY.y*.9);
        gTurfWet=smoothstep(.64,.84,wetField)*clearPlay*fairwayMask;
        diffuseColor.rgb*=mix(vec3(1.0),vec3(.56,.68,.70),gTurfWet);
        // Each cutting lane is rolled pale and thin by repeated passes of the
        // rig, with windrows of dried clippings thrown out along both sides.
        float laneGrain=fract(sin(dot(floor(groundXY*vec2(22.0,30.0)),vec2(57.3,131.9)))*43758.5453);
        float lanePatch=.5+.5*sin(groundXY.x*.53+laneDist*1.9)*sin(groundXY.x*.171+1.3);
        float wornLane=(1.0-smoothstep(1.3,2.7,laneDist))*clearPlay*fairwayMask*(1.0-gTurfWet);
        diffuseColor.rgb*=mix(vec3(1.0),vec3(1.13,1.08,.84),wornLane*(.25+.5*lanePatch));
        float rowArg=(laneDist-3.05-.26*sin(groundXY.x*.9)-.1*sin(groundXY.x*3.7))/.20;
        float rowBreak=smoothstep(.05,.5,sin(groundXY.x*.61+laneDist*.3)*sin(groundXY.x*.23+2.1)+.25);
        float windrow=exp(-rowArg*rowArg)*rowBreak*step(.38,laneGrain);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.55,1.42,.86),windrow*clearPlay*fairwayMask*.85);
        if(fairwayMask>.5&&clearPlay>.5&&groundXY.y<76.0){
         vec2 dCell=floor(groundXY*1.35);
         float dSeed=fract(sin(dot(dCell,vec2(93.7,157.3)))*31749.3);
         if(dSeed>.90){
          if(turfGrain<0.0)turfGrain=fract(sin(dot(floor(groundXY*24.0),vec2(127.1,311.7)))*43758.5453);
          vec2 dLocal=fract(groundXY*1.35)-vec2(.28+.44*fract(dSeed*17.3),.28+.44*fract(dSeed*43.7));
          float divot=1.0-smoothstep(.055,.115,length(dLocal*vec2(1.65,.82)));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.54,.41)*(.9+.2*turfGrain),divot*.72);
         }
        }
       }
       float sideChalk=(1.0-smoothstep(.038,.085,abs(ax-21.15)))*step(.28,fract(groundXY.y*.5))*clearPlay;
       float yMark=min(abs(groundXY.y-30.0),min(abs(groundXY.y-54.0),abs(groundXY.y-78.0)));
       float hashSpan=step(15.6,ax)*(1.0-step(17.9,ax))+step(4.6,ax)*(1.0-step(5.9,ax));
       float yardChalk=(1.0-smoothstep(.04,.09,yMark))*hashSpan*clearPlay;
       float chalkBase=clamp(sideChalk*.68+yardChalk*.84,0.0,1.0);
       if(chalkBase>.001){
        if(turfGrain<0.0)turfGrain=fract(sin(dot(floor(groundXY*24.0),vec2(127.1,311.7)))*43758.5453);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.85,.77),chalkBase*(.62+.38*turfGrain)*.60);
       }
      }
      if(condition.a>.004){
       vec3 wornEarth=pow(max(textureGrad(finalGroundSoil,vFinalGround.xz/1.35,soilDx,soilDy).rgb*vec3(.80,.83,.78),vec3(0.0)),vec3(.7));
       diffuseColor.rgb=mix(diffuseColor.rgb,wornEarth,condition.a);
      }
     }`:''}
     vec2 maskUv=(groundXY-vec2(-46.0,-20.0))/vec2(92.0,136.0);
     vec4 weights=texture2D(finalGroundMask,maskUv);
     if(max(max(weights.r,weights.a),max(weights.g,weights.b))>.004){
      if(max(weights.r,weights.a)>.004){
       vec3 gravelTex=pow(max(textureGrad(finalGroundGravel,vFinalGround.xz/3.2,gravelDx,gravelDy).rgb*vec3(.59,.57,.49),vec3(0.0)),vec3(.7));
       diffuseColor.rgb=mix(diffuseColor.rgb,gravelTex,weights.r);
       if(weights.a>.004){
        vec3 curbTex=vec3(dot(gravelTex,vec3(.2126,.7152,.0722)))*vec3(1.08,1.06,.98);
        diffuseColor.rgb=mix(diffuseColor.rgb,curbTex,weights.a);
       }
      }
      if(weights.g>.004){
       vec3 dirtTex=pow(max(textureGrad(finalGroundSoil,vFinalGround.xz/1.35,soilDx,soilDy).rgb*vec3(.80,.83,.78),vec3(0.0)),vec3(.7));
       diffuseColor.rgb=mix(diffuseColor.rgb,dirtTex,weights.g);
      }
      if(weights.b>.004){
       vec3 leafTex=pow(max(textureGrad(finalGroundLitter,vFinalGround.xz/1.9,litterDx,litterDy).rgb*vec3(.57,.61,.48),vec3(0.0)),vec3(.7));
       diffuseColor.rgb=mix(diffuseColor.rgb,leafTex,weights.b);
      }
     }
     }
    }
    #include <alphamap_fragment>`);
  };
  material.customProgramCacheKey=()=>key+'-ground-margins-turf-10-lc';
 }
 // Wet aggregate macadam & warm gate-lantern puddle reflections on the Public Road (y = 94..111).
 if(materials.road){
  const rm=materials.road,rPrior=rm.onBeforeCompile,rKey=rm.customProgramCacheKey();
  rm.onBeforeCompile=shader=>{
   if(rPrior)rPrior(shader);
   optimizeShaderLightLoops(shader);
   shader.uniforms.finalRoadLitter={value:litter};
   shader.vertexShader='varying vec3 vRoadWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 roadPt=vec4(position,1.0);
    #ifdef USE_INSTANCING
     roadPt=instanceMatrix*roadPt;
    #endif
    vRoadWorld=(modelMatrix*roadPt).xyz;`);
   shader.fragmentShader='varying vec3 vRoadWorld;uniform sampler2D finalRoadLitter;\nfloat roadHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nvec2 gRoadCell;float gRoadGrain;float gRoadPuddle;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    gRoadCell=floor(vRoadWorld.xz*26.0);
    gRoadGrain=roadHash(gRoadCell);
    gRoadPuddle=smoothstep(.42,.76,.5+.32*sin(vRoadWorld.x*.48+sin(vRoadWorld.z*.55))+.24*cos(vRoadWorld.z*.74-vRoadWorld.x*.31));
    float cwArg=(vRoadWorld.z+102.5)/4.2;
    float crownWear=exp(-cwArg*cwArg);
    diffuseColor.rgb=mix(vec3(.075,.098,.104),vec3(.135,.162,.166),gRoadGrain*.55+.45*crownWear);
    diffuseColor.rgb*=mix(1.0,.62,gRoadPuddle);
    float kerbEdge=max(smoothstep(-96.6,-94.7,vRoadWorld.z),smoothstep(-108.2,-110.1,vRoadWorld.z));
    if(kerbEdge>.02){
     vec3 leaves=pow(max(texture2D(finalRoadLitter,vRoadWorld.xz/1.8).rgb*vec3(.62,.52,.36),vec3(0.0)),vec3(.8));
     diffuseColor.rgb=mix(diffuseColor.rgb,leaves,kerbEdge*step(.64,gRoadGrain)*.65);
    }`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`{
    vec3 eyeVec=cameraPosition-vRoadWorld;
    vec3 eyeDir=eyeVec/max(length(eyeVec),1e-4);
    vec3 rNorm=normalize(vec3((gRoadGrain-.5)*mix(.20,.05,gRoadPuddle),1.0,(roadHash(gRoadCell+9.1)-.5)*mix(.20,.05,gRoadPuddle)));
    float gr1=clamp(1.0-max(eyeDir.y,0.0),0.0,1.0),gr2=gr1*gr1,graze=gr2*gr2;
    outgoingLight+=vec3(.028,.048,.062)*graze*(.35+.85*gRoadPuddle);
    for(int li=0;li<2;li++){
     vec3 lampPos=vec3(li==0?-2.62:2.62,3.62,-94.0);
     vec3 toL=lampPos-vRoadWorld;
     float dL=length(toL);
     if(dL<26.0){
      float attLin=max(0.0,1.0-dL/26.0),att=attLin*attLin;
      vec3 halfVec=toL/max(dL,1e-4)+eyeDir;
      float spec=pow(max(dot(rNorm,halfVec/max(length(halfVec),1e-4)),0.0),mix(28.0,62.0,gRoadPuddle));
      outgoingLight+=vec3(.42,.27,.11)*att*(spec*(.65+1.35*gRoadPuddle)+.06*gRoadPuddle);
     }
    }
   }\n#include <opaque_fragment>`);
  };
  rm.customProgramCacheKey=()=>rKey+'-wet-public-road-v3-lc';
 }
 return {stats:()=>({mask:[width,height],maskBytes:data.byteLength,paths:paths.length,refuges:REFUGES.length,coveredTexels:covered,turfMask:[turfWidth,turfHeight],turfMaskBytes:turfData.byteLength,turfPatches:TURF_CONDITION_PATCHES.length,turfConditionedTexels:conditioned,soilSource:'ground-earth',physicalHeightChange:0,liveTireMarks:false}),dispose(){mask.dispose();turfMask.dispose();}};
}
