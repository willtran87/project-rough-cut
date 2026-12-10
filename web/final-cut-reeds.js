import * as THREE from './vendor/three/three.module.js';
import * as Art from './pixel-art.js';
import {AMBUSH_REEDS,ambushTell} from './final-cut-ambush.js?v=20261209-explosion-review';
import {createPlantContacts,plantContactGLSL} from './final-cut-plant-contact.js?v=20261209-explosion-review';
import {createReedCulling} from './final-cut-reed-culling.js';
import {optimizeShaderLightLoops} from './final-cut-light-cull.js';

// Several narrow stems share each authored clump. Fixed, bent planes occupy a
// real stand volume; neither the vegetation nor its shadows face the camera.
export function createAmbushReeds(scene,{cull=true}={}){
 const positions=[],indices=[],colors=[],roots=[],uvs=[],heights=[],plants=[],sections=new Map();
 const random=n=>{const v=Math.sin(n*127.1+19.7)*43758.5453;return v-Math.floor(v);};
 const atlas=Art.texture('final-cut-reed-clumps-v1');atlas.anisotropy=4;
 // Visual-only boundary continuations eliminate the abrupt vertical cutoffs at
 // y=18 (west), y=22 (east) and x=+-44 (north road) without altering simulation
 // AMBUSH_REEDS sightline rules or obstructing the Equipment Bay reveal view.
 const VISUAL_REED_EXTENSIONS=[
  {id:'west-south',x:-28.0,y:-1.8,w:3.6,d:39.8,h:1.85,spacing:.74,taperY:-1,visualOnly:true},
  {id:'east-bay-back',x:38.1,y:17.2,w:3.4,d:16.4,h:3.6,spacing:.74,taperBothY:true,visualOnly:true},
  {id:'east-south',x:28.2,y:-7.8,w:3.5,d:27.6,h:1.65,spacing:.74,taperBothY:true,visualOnly:true},
  {id:'south-wall-west',x:-31.5,y:-19.4,w:19.0,d:3.2,h:1.75,spacing:.78,taperX:1,visualOnly:true},
  {id:'south-wall-east',x:31.5,y:-19.4,w:19.0,d:3.2,h:1.65,spacing:.78,taperX:-1,visualOnly:true},
  {id:'north-taper-west',x:-48.2,y:96.7,w:9.2,d:3.2,h:2.8,spacing:.72,taperX:-1,visualOnly:true},
  {id:'north-taper-east',x:48.2,y:96.7,w:9.2,d:3.2,h:2.8,spacing:.72,taperX:1,visualOnly:true},
 ];
 let seed=0;
 for(const patch of [...AMBUSH_REEDS,...VISUAL_REED_EXTENSIONS]){
  const corridor=patch.id==='north'||patch.id==='south',spacing=patch.spacing||(corridor?.38:.48);
  const faceCount=patch.visualOnly?2:3,rowSteps=patch.visualOnly?2:3,faceSpread=patch.visualOnly?1.57:1.71,widthBase=patch.visualOnly?.47:.40;
  const nx=Math.ceil(patch.w/spacing),ny=Math.ceil(patch.d/spacing);
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
   const id=seed++,px=patch.x-patch.w/2+(x+.5)*patch.w/nx+(random(id)-.5)*.19,py=patch.y-patch.d/2+(y+.5)*patch.d/ny+(random(id+1)-.5)*.19;
   const cross=corridor||patch.id.startsWith('north-')||patch.id.startsWith('south-wall')?Math.abs(py-patch.y)/(patch.d/2):Math.abs(px-patch.x)/(patch.w/2);
   let endFade=1;
   if(patch.taperY){
    const u=patch.taperY<0?(py-(patch.y-patch.d/2))/patch.d:((patch.y+patch.d/2)-py)/patch.d;
    endFade=.36+.64*Math.max(0,Math.min(1,u*1.25));
   }else if(patch.taperBothY){
    const u=1-Math.abs(py-patch.y)/(patch.d/2);
    endFade=.38+.62*Math.max(0,Math.min(1,u*1.65));
   }else if(patch.taperX){
    const u=patch.taperX<0?(px-(patch.x-patch.w/2))/patch.w:((patch.x+patch.w/2)-px)/patch.w;
    endFade=.32+.68*Math.max(0,Math.min(1,u*1.15));
   }
   // Scallop outer ends of visual extensions so they feather naturally into wild grass
   if(endFade<.62&&random(id+13)>endFade*1.35)continue;
   // Open natural coastal sightline windows along east (Grandstand y=28..40 & 59..70,
   // Tudor Manor headland y<28) and west (17th Green y=22..38 & coastal coves y=60..84),
   // while keeping full 5.5m concealment across the central ambush chutes (y=41..58.5)
   // and the north/south corridor screens.
   let sightEnvelope=1;
   if(patch.id==='east'){
    const dyMid=Math.max(0,Math.abs(py-50)-8.6)/3.6;
    const midShield=1/(1+dyMid*dyMid*2.1);
    const northShield=Math.max(0,Math.min(1,(py-75)/5));
    const southShield=Math.exp(-(((py-31.5)/3.8)**2))*.55;
    const wave=.27+.09*Math.sin(py*.29);
    sightEnvelope=Math.max(wave,midShield,northShield,southShield);
   }else if(patch.id==='west'){
    const dyMid=Math.max(0,Math.abs(py-50)-8.6)/3.8;
    const midShield=1/(1+dyMid*dyMid*2.1);
    const northCorner=Math.max(0,Math.min(1,(py-86)/6));
    const wave=.25+.10*Math.sin(py*.27+1.9);
    sightEnvelope=Math.max(wave,midShield,northCorner*.85);
   }else if(patch.id==='north-road-west'||patch.id==='north-road-east'){
    sightEnvelope=.86+.12*Math.sin(px*.24);
   }
   const edge=Math.max(0,Math.min(1,(cross-.70)/.28)),clump=.5+.5*Math.sin(px*1.13+Math.sin(py*.7)*1.4+py*.73);
   const height=(patch.h*(1.03+.05*Math.sin(px*.7+py*.43)+.15*random(id+2))*(1-edge*.62)+clump*.4*(1-edge))*endFade*sightEnvelope;
   const baseHue=.245+random(id+3)*.035-(1-edge)*.012,baseSat=.19+random(id+6)*.09,baseLum=.34+clump*.08+random(id+4)*.07;
   const stemColor=new THREE.Color().setHSL(baseHue,baseSat,baseLum);
   const plumeColor=new THREE.Color().setHSL(.155+random(id+9)*.025,.24,Math.min(.52,baseLum+.09));
   const standAo=.76+.24*edge,cell=id%3;
   const first=positions.length/3,indexStart=indices.length;
   for(let face=0;face<faceCount;face++){
    const a=random(id+5)*Math.PI+face*faceSpread,dx=Math.cos(a),dz=Math.sin(a),offset=positions.length/3,width=height*(widthBase+random(id+7)*.06);
    const faceShade=.91+face*.075;
    for(let k=0;k<=rowSteps;k++){const t=k/rowSteps,bend=Math.sin(t*Math.PI*.7)*(.12+.18*random(id+8));
     const ao=(.21+.79*Math.pow(t,.82))*standAo*faceShade;
     const tipMix=Math.max(0,Math.min(1,(t-.58)/.42));
     const cr=stemColor.r+(plumeColor.r-stemColor.r)*tipMix,cg=stemColor.g+(plumeColor.g-stemColor.g)*tipMix,cb=stemColor.b+(plumeColor.b-stemColor.b)*tipMix;
     for(let col=0;col<=2;col++){const across=(col/2-.5)*width;positions.push(px+dx*across-dz*bend,height*t,-py+dz*across+dx*bend);roots.push(px,-py);heights.push(height);
      // Interior-cell padding avoids sampling a neighbouring sprite at mips.
      uvs.push((cell+(2+col/2*508)/512)/3,.018+t*.978);
      const rib=col===1?1.06:.93;
      colors.push(cr*ao*rib,cg*ao*rib,cb*ao*rib);
      if(k<rowSteps&&col<2){const q=offset+k*3+col;indices.push(q,q+1,q+3,q+1,q+4,q+3);}
     }
    }
   }
   // Keep whole clumps together. Eight-metre sections let both the camera and
   // each moving shadow frustum reject distant stands independently.
   const sectionKey=patch.id+':'+Math.floor((patch.w>patch.d?px:py)/8);
   plants.push({x:px,y:py,first,count:positions.length/3-first,indexStart,indexCount:indices.length-indexStart,sectionKey});
   if(!sections.has(sectionKey))sections.set(sectionKey,[]);
   sections.get(sectionKey).push(...indices.slice(indexStart));
  }
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setAttribute('reedRoot',new THREE.Float32BufferAttribute(roots,2));geometry.setAttribute('plantHeight',new THREE.Float32BufferAttribute(heights,1));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();geometry.boundingSphere.radius+=4;
 const hits=new Float32Array(positions.length);for(let i=2;i<hits.length;i+=3)hits[i]=-1000;
 const hitAttribute=new THREE.BufferAttribute(hits,3).setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('plantHit',hitAttribute);
 const cuts=new Float32Array(positions.length/3);
 const cutAttribute=new THREE.BufferAttribute(cuts,1).setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('reedCut',cutAttribute);
 let shearedStalks=0;
 const contacts=createPlantContacts(plants,(index,value)=>{
  const p=plants[index];
  for(let i=p.first;i<p.first+p.count;i++)hitAttribute.setXYZ(i,value.x,value.z,value.time);
  if(hitAttribute.updateRanges.length>=512){hitAttribute.clearUpdateRanges();hitAttribute.addUpdateRange(0,hits.length);}else hitAttribute.addUpdateRange(p.first*3,p.count*3);
  hitAttribute.needsUpdate=true;
  const reset=value.time<=-500;
  // Inner playable-apron corridor reeds (|x| < 28.2) shear to cut reed stubs when struck by active reels/mower; outer boundary screens stay flexible sightline barriers.
  const mowableInner=Math.abs(p.x)<28.2&&p.y>=20&&p.y<=92;
  const mowHit=!reset&&mowableInner&&(value.part?.startsWith('reel-')||value.part?.startsWith('comb-')||value.part==='frame'||value.part?.startsWith('wheel-'));
  if(reset&&p.sheared){
   p.sheared=false;shearedStalks=Math.max(0,shearedStalks-1);
   for(let i=p.first;i<p.first+p.count;i++)cutAttribute.setX(i,0);
   if(cutAttribute.updateRanges.length>=512){cutAttribute.clearUpdateRanges();cutAttribute.addUpdateRange(0,cuts.length);}else cutAttribute.addUpdateRange(p.first,p.count);
   cutAttribute.needsUpdate=true;
  }else if(mowHit&&!p.sheared){
   p.sheared=true;shearedStalks++;
   for(let i=p.first;i<p.first+p.count;i++)cutAttribute.setX(i,1);
   if(cutAttribute.updateRanges.length>=512){cutAttribute.clearUpdateRanges();cutAttribute.addUpdateRange(0,cuts.length);}else cutAttribute.addUpdateRange(p.first,p.count);
   cutAttribute.needsUpdate=true;
  }
 });
 const uniforms={reedTime:{value:0},reedCue:{value:new THREE.Vector3(0,0,0)},reedReduced:{value:0}};
 const animate=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n'+plantContactGLSL+'\nattribute vec2 reedRoot; attribute float plantHeight; attribute float reedCut; uniform float reedTime; uniform vec3 reedCue; uniform float reedReduced;');
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float reedFrac=clamp(position.y/max(plantHeight,.001),0.0,1.0);
   float tip=reedFrac*reedFrac;
   if(reedCut>.5){
    transformed.y=min(position.y,.13)+position.y*.03;
    transformed.xz+=(transformed.xz-vec2(reedRoot.x,reedRoot.y))*-.22;
   }else{
    if(reedReduced<.5)transformed.x+=tip*sin(reedRoot.y*.13+reedRoot.x*.17+reedTime*.8)*.065;
    if(reedCue.z>0.0){
     vec2 cueDelta=reedRoot-reedCue.xy;
     float cueDist2=dot(cueDelta,cueDelta);
     if(cueDist2<42.25){
      float nearCue=(1.0-sqrt(cueDist2)/6.5)*reedCue.z;
      float flutter=mix(sin(reedTime*19.0+reedRoot.x*2.7+reedRoot.y)*.72+sin(reedTime*7.0)*.3,.28,reedReduced);
      transformed.x+=tip*nearCue*flutter;
      transformed.z+=tip*nearCue*cos(reedTime*13.0+reedRoot.y)*.55*(1.0-reedReduced);
     }
    }
    if(plantHit.z>-500.0){
     float contact=plantRecovery(reedTime-plantHit.z);
     transformed.xz+=plantHit.xy*tip*contact*min(2.0,plantHeight*.55);
     transformed.y-=tip*contact*plantHeight*.12;
    }
   }
  `);
 };
 const material=new THREE.MeshLambertMaterial({map:atlas,vertexColors:true,alphaTest:.30,side:THREE.DoubleSide});
 material.onBeforeCompile=shader=>{
  animate(shader);
  optimizeShaderLightLoops(shader);
  shader.vertexShader='varying float vReedTip;\n'+shader.vertexShader.replace('float tip=reedFrac*reedFrac;','vReedTip=reedCut>.5?.12:reedFrac; float tip=reedFrac*reedFrac;');
  shader.fragmentShader='varying float vReedTip;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float stalkGrain=.92+.14*cos(vMapUv.x*188.0);
   vec3 sheathTint=mix(vec3(.68,.84,.72),vec3(1.04,.98,.82),smoothstep(.15,.88,vReedTip));
   diffuseColor.rgb*=sheathTint*stalkGrain;
  `);
  // Clamped warm botanical rim/translucency + soft shoulder roll-off prevent
  // floodlit/headlit reeds from clipping into flat lemon-yellow triangles.
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 reedView=vViewPosition/max(length(vViewPosition),1e-4);
   float reedGrazing=pow(clamp(1.0-abs(dot(normal,reedView)),0.0,1.0),2.2);
   vec3 reedTrans=min(vec3(.10,.09,.042),(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse*.25)*.30)*reedGrazing*(.30+.70*vReedTip);
   outgoingLight+=reedTrans;
   // Moonlit crown: the top fifth of every stalk catches a cool silver edge, so
   // the wall reads as a lit silhouette against the sky instead of a dark mass.
   float moonCrown=smoothstep(.82,1.0,vReedTip);
   outgoingLight+=vec3(.017,.028,.040)*moonCrown*moonCrown;
   outgoingLight=outgoingLight/(vec3(1.0)+outgoingLight*vec3(.78,.82,1.05));
   vec3 reedShade=floor(sqrt(max(outgoingLight,vec3(0.0)))*48.0+.5)/48.0;
   outgoingLight=reedShade*reedShade;
   #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=> 'final-cut-authored-reeds-v6-cut-lc';
 const depth=new THREE.MeshDepthMaterial({map:atlas,alphaTest:.30,depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});depth.onBeforeCompile=animate;depth.customProgramCacheKey=()=> 'final-cut-authored-reed-depth-v3-cut';
 const mesh=new THREE.Mesh(geometry,material);mesh.receiveShadow=true;mesh.castShadow=true;mesh.customDepthMaterial=depth;mesh.name='AmbushReedScreens';scene.add(mesh);
 const culling=cull?createReedCulling(mesh,sections,plants):null;
 let lastTell=null,lastRun=null;
 return {update(r,reduced){lastRun=r;contacts.update(r);const tell=ambushTell(r);lastTell=tell;uniforms.reedTime.value=r.time;uniforms.reedReduced.value=reduced?1:0;uniforms.reedCue.value.set(tell?.x||0,-(tell?.y||0),tell?.strength||0);},stats:()=>({patches:AMBUSH_REEDS.length,layeredMargins:true,authoredClumps:seed,shearedStalks,atlas:'final-cut-reed-clumps-v1',cameraFacing:false,vertices:positions.length/3,culling:culling?.stats()||{enabled:false},tell:lastTell,contact:lastRun?contacts.stats(lastRun):null}),dispose(){scene.remove(mesh);geometry.dispose();material.dispose();depth.dispose();}};
}
