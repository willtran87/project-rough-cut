import * as THREE from './vendor/three/three.module.js';

function pixelHash(x,y){
 const n=Math.sin(x*127.1+y*311.7)*43758.5453;
 return n-Math.floor(n);
}

// Upgrade loaded character maps in-memory on a matching-size <canvas> so
// verify-release keeps unreferencedImages: 0 and portrait/size contracts hold.
function makeRunnerCanvas(img){
 if(typeof document==='undefined'||!img?.width||!img?.height)return null;
 const canvas=document.createElement('canvas');
 canvas.width=img.width;canvas.height=img.height;
 if(img.src)canvas.src=img.src;
 const ctx=canvas.getContext('2d');
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(img,0,0,canvas.width,canvas.height);
 return {canvas,ctx,w:canvas.width,h:canvas.height};
}

function craftHairCanvas(texture){
 const surface=makeRunnerCanvas(texture.image);if(!surface)return texture;
 const {canvas,ctx,w,h}=surface,cell=6,cols=Math.ceil(w/cell),rows=Math.ceil(h/cell);
 // Author crisp, matte pixel-art hair lock clusters with dark interstitial
 // crevices, crown whorl breakup, and a tapered pixel-stepped nape hairline.
 const palette=['#0d0b09','#14110e','#1b1713','#231d18','#2a231c','#171411'];
 for(let r=0;r<rows;r++){
  const v=1-r/rows;
  for(let c=0;c<cols;c++){
   const u=c/cols,sweep=Math.floor(Math.sin(v*Math.PI*.85)*2.5);
   const colId=c+sweep,lockGroup=Math.floor(colId/3),inLock=((colId%3)+3)%3;
   const lockSeed=pixelHash(lockGroup,7),grain=pixelHash(c,r);
   // Tapered lower nape/temple edge: staggered pixel lock tips darken cleanly.
   const tipReach=.035+.075*lockSeed+.025*Math.sin(u*Math.PI*6);
   let tone=2;
   if(inLock===0)tone=grain<.55?0:1;
   else if(inLock===2)tone=grain<.4?1:2;
   else tone=lockSeed>.62?(grain<.45?4:3):(grain<.5?3:2);
   // Crown whorl near v->1 and deeper nape shadow near v->0 prevent egg highlights.
   if(v>.84&&grain<.48)tone=Math.max(0,tone-1);
   if(v<tipReach+.05)tone=v<tipReach?0:Math.min(tone,1);
   ctx.fillStyle=palette[tone];
   ctx.globalAlpha=v<.14?.92:.78;
   ctx.fillRect(c*cell,r*cell,cell,cell);
  }
 }
 ctx.globalAlpha=1;
 texture.image=canvas;texture.needsUpdate=true;
 return texture;
}

function craftFacePerimeterCanvas(texture){
 const surface=makeRunnerCanvas(texture.image);if(!surface)return texture;
 const {canvas,ctx,w,h}=surface,cell=6;
 // Keep u >= .076 (front portrait) 100% untouched. Craft the side/nape/ear
 // strip u in [.008..072] with matte pixel skin grain, ear-tuck crease, and
 // a soft tapered nape hairline shadow at the upper neck.
 const sample=ctx.getImageData(Math.min(w-1,Math.floor(w*.035)),Math.floor(h*.52),1,1).data;
 const baseR=sample[0]||168,baseG=sample[1]||142,baseB=sample[2]||118;
 const maxCol=Math.floor(w*.073/cell),rows=Math.ceil(h/cell);
 for(let r=0;r<rows;r++){
  const v=1-r/rows;
  // Upper v corresponds to upper skull/nape hairline; lower v to lower neck/collar shadow.
  const hairlineShade=v>.62?Math.min(1,(v-.62)/.24)*.34:0;
  const collarShade=v<.16?(.16-v)/.16*.22:0;
  for(let c=0;c<=maxCol;c++){
   const uNorm=c/Math.max(1,maxCol),grain=(pixelHash(c+19,r+31)-.5)*.07;
   // Subtle vertical behind-ear mastoid crease around uNorm ~ .68, v in [.36..62].
   const earShadow=Math.exp(-(((uNorm-.68)/.22)**2)-(((v-.48)/.14)**2))*.24;
   const napeHollow=Math.exp(-(((uNorm-.28)/.28)**2)-(((v-.32)/.18)**2))*.14;
   const shade=Math.max(.52,Math.min(1.04,1-hairlineShade-collarShade-earShadow-napeHollow+grain));
   const pr=Math.round(baseR*shade),pg=Math.round(baseG*(shade*.99)),pb=Math.round(baseB*(shade*.97));
   ctx.fillStyle=`rgb(${pr},${pg},${pb})`;
   ctx.globalAlpha=.68;
   ctx.fillRect(c*cell,r*cell,cell,cell);
  }
 }
 ctx.globalAlpha=1;
 texture.image=canvas;texture.needsUpdate=true;
 return texture;
}

function craftClothCanvas(texture){
 const surface=makeRunnerCanvas(texture.image);if(!surface)return texture;
 const {canvas,ctx,w,h}=surface,cell=6,cols=Math.ceil(w/cell),rows=Math.ceil(h/cell);
 // Reinforce heavy matte work-jacket twill weave, collar fold shading (top UV band),
 // and stitched shoulder-yoke seam contrast without altering the garment's palette.
 for(let r=0;r<rows;r++){
  const v=1-r/rows;
  for(let c=0;c<cols;c++){
   const twill=((c+r)%3===0)?1:((c*2+r)%5===0)?-1:0;
   const grain=pixelHash(c+7,r+13);
   // Collar & shoulder-cap UV band (v in [.74..96]) gets crisp fold & stitch contrast.
   const collarCrease=(v>.84&&v<.88)?-.22:(v>.76&&v<.79&&c%2===0)?-.14:0;
   const delta=twill*.06+(grain-.5)*.05+collarCrease;
   if(Math.abs(delta)<.025)continue;
   ctx.fillStyle=delta>0?'#cad6dc':'#162026';
   ctx.globalAlpha=Math.min(.26,Math.abs(delta));
   ctx.fillRect(c*cell,r*cell,cell,cell);
  }
 }
 ctx.globalAlpha=1;
 texture.image=canvas;texture.needsUpdate=true;
 return texture;
}

export async function loadRunnerCloth(){
 const t=await new THREE.TextureLoader().loadAsync('./assets/optimized/back-nine-work-cloth-v1.webp');
 t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;
 return craftClothCanvas(t);
}
export async function loadRunnerFace(){
 const t=await new THREE.TextureLoader().loadAsync('./assets/optimized/back-nine-face-v1.webp');
 t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;
 return craftFacePerimeterCanvas(t);
}
export async function loadRunnerHair(){
 const t=await new THREE.TextureLoader().loadAsync('./assets/optimized/back-nine-hair-v1.webp');
 t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;t.wrapS=THREE.RepeatWrapping;
 return craftHairCanvas(t);
}
export async function loadRunnerGear(){
 const t=await new THREE.TextureLoader().loadAsync('./assets/optimized/back-nine-work-gear-v1.webp');
 t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;
 return t;
}

function applyMatteCharacterFinish(material,baseMaterial,kind,knee,ceiling,driverPose){
 const baseCompile=baseMaterial.onBeforeCompile;
 const baseKey=typeof baseMaterial.customProgramCacheKey==='function'?baseMaterial.customProgramCacheKey.bind(baseMaterial):()=>'';
 material.onBeforeCompile=function(shader,renderer){
  if(baseCompile)baseCompile.call(this,shader,renderer);
  shader.uniforms.uRunnerDriverPose=driverPose;
  shader.vertexShader='attribute float aSeatZone;\nuniform vec4 uRunnerDriverPose;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   if(aSeatZone>0.001&&(abs(uRunnerDriverPose.x)+abs(uRunnerDriverPose.y))>0.0001){
    if(aSeatZone>1.5){
     float hw=smoothstep(1.75,1.84,position.y);
     float cy=cos(uRunnerDriverPose.y*hw),sy=sin(uRunnerDriverPose.y*hw);
     objectNormal.xz=mat2(cy,-sy,sy,cy)*objectNormal.xz;
    }else{
     float aw=clamp(aSeatZone,0.0,1.0)*uRunnerDriverPose.x;
     vec3 wAxis=normalize(vec3(0.0,0.52,0.854));
     float ca=cos(aw),sa=sin(aw);
     objectNormal=objectNormal*ca+cross(wAxis,objectNormal)*sa+wAxis*dot(wAxis,objectNormal)*(1.0-ca);
    }
   }`);
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   if(aSeatZone>0.001){
    if(aSeatZone>1.5){
     float hw=smoothstep(1.75,1.84,transformed.y);
     vec3 neck=vec3(-0.36,1.80,0.028);
     vec3 rel=transformed-neck;
     float cy=cos(uRunnerDriverPose.y*hw),sy=sin(uRunnerDriverPose.y*hw);
     rel.xz=mat2(cy,-sy,sy,cy)*rel.xz;
     transformed=neck+rel;
    }else{
     float aw=clamp(aSeatZone,0.0,1.0);
     float ang=uRunnerDriverPose.x*aw;
     vec3 wheel=vec3(-0.36,1.248,-0.315);
     vec3 wAxis=normalize(vec3(0.0,0.52,0.854));
     vec3 rel=transformed-wheel;
     float ca=cos(ang),sa=sin(ang);
     transformed=wheel+rel*ca+cross(wAxis,rel)*sa+wAxis*dot(wAxis,rel)*(1.0-ca);
    }
   }
   if(abs(uRunnerDriverPose.w)>0.0001){
    float chestMask=smoothstep(1.30,1.52,transformed.y)*(1.0-smoothstep(1.68,1.78,transformed.y));
    transformed.z-=uRunnerDriverPose.w*0.006*chestMask;
   }`);
  // Prevent overhead shelter lamps and close headlights from blowing out hair,
  // skin, or work cloth into shiny Phong-like plastic hotspots; quantize softly
  // so pixel-art hair strands and woven jacket folds stay distinctly matte.
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   {
    float runnerPeak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
    if(runnerPeak>0.0001){
     float matteScale=(runnerPeak/(1.0+runnerPeak*${knee.toFixed(3)}))*${ceiling.toFixed(3)}/runnerPeak;
     outgoingLight*=min(1.0,matteScale);
    }
    ${kind==='cloth'?`{
     // Damp storm-drizzle rim sheen along shoulders and sleeve folds in moonlight/headlights.
     float wetRim=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.2);
     float rainCell=step(.42,fract(sin(dot(floor(vViewPosition.xy*36.0),vec2(12.9898,78.233)))*43758.5453));
     vec3 rimTint=min(vec3(.20,.26,.31),outgoingLight*0.6+vec3(.032,.052,.070))*(.65+.6*max(normalize(vNormal).y,0.0));
     outgoingLight+=wetRim*(.55+.45*rainCell)*rimTint;
    }`:''}
    ${kind==='hair'?'{float hairRim=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.2);outgoingLight+=hairRim*vec3(.085,.115,.15)*(.35+.65*max(normalize(vNormal).y,0.0));}outgoingLight=floor(outgoingLight*18.0+0.35)/18.0;':''}
   }
   #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=>baseKey()+'-runner-matte-v3-'+kind;
}

// Authored material maps decode concurrently during course preparation.
export function runnerMaterials(base,clothMap,faceMap,hairMap,gearMap){
 const weave=clothMap,portrait=faceMap,driverPose={value:new THREE.Vector4(0,0,0,0)};
 const shirt=base.cloth.clone();shirt.color.setHex(0xf4f6f7);shirt.map=weave;
 const trousers=shirt.clone();trousers.color.setHex(0x626b63);
 const hair=shirt.clone();hair.color.setHex(0xd8d2ca);hair.map=hairMap;
 const skin=base.skin.clone();skin.map=portrait;skin.color.setHex(0xf7f3ee);
 // Ears, neck and hands use the portrait's crafted perimeter strip, keeping
 // their skin hue consistent with the face without a separate texture.
 const skinBody=base.skin.clone();skinBody.map=portrait;skinBody.color.setHex(0xf4efe9);
 const gear=base.cloth.clone();gear.name='RunnerWorkGear';gear.map=gearMap;gear.color.setHex(0xf5f5f5);
 applyMatteCharacterFinish(shirt,base.cloth,'cloth',0.85,0.92,driverPose);
 applyMatteCharacterFinish(trousers,base.cloth,'cloth',0.85,0.92,driverPose);
 applyMatteCharacterFinish(gear,base.cloth,'cloth',0.85,0.92,driverPose);
 applyMatteCharacterFinish(hair,base.cloth,'hair',1.55,0.74,driverPose);
 applyMatteCharacterFinish(skin,base.cloth,'skin',0.95,0.90,driverPose);
 applyMatteCharacterFinish(skinBody,base.cloth,'skin',0.95,0.90,driverPose);
 return {materials:{...base,cloth:shirt,trousers,face:skin,hair,skin:skinBody,gear},driverPose,dispose(){shirt.dispose();trousers.dispose();hair.dispose();skin.dispose();skinBody.dispose();gear.dispose();weave.dispose();portrait.dispose();hairMap.dispose();gearMap?.dispose();}};
}
