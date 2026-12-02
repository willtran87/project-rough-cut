import * as THREE from './vendor/three/three.module.js';
import * as Art from './pixel-art.js';
import {optimizeShaderLightLoops} from './final-cut-light-cull.js';

// One shared authored atlas, projected in physical metres on each manufactured
// part. Coordinates travel with the chassis, wheel or cutting unit. No screen
// noise or tiled lettering is used as material detail.
export function tagMachineSurface(g,finish=0,seed=0,offset=[0,0,0]){
 g.computeBoundingBox();const bounds=g.boundingBox,size=new THREE.Vector3();bounds.getSize(size);
 const p=g.attributes.position,n=g.attributes.normal,existing=g.attributes.machineClass,uv=[],face=[],point=[];
 for(let i=0;i<p.count;i++){
  const a=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=a[1]>=Math.max(a[0],a[2])?1:a[0]>a[2]?0:2;
  const coords=axis===1?['x','z']:axis===0?['z','y']:['x','y'];
  const pos=[p.getX(i),p.getY(i),p.getZ(i)];
  for(const key of coords){const j='xyz'.indexOf(key);uv.push((pos[j]-bounds.min[key])/Math.max(size[key],.0001));}
  face.push(Math.max(size[coords[0]],.001),Math.max(size[coords[1]],.001),existing?existing.getX(i):finish,seed);
  point.push(...pos.map((value,j)=>value+offset[j]));
 }
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('machineFace',new THREE.Float32BufferAttribute(face,4));g.setAttribute('machinePoint',new THREE.Float32BufferAttribute(point,3));return g;
}

let craftAtlas=null,craftRefs=0;
function acquireMachineAtlas(){
 const base=Art.texture('final-cut-industrial-materials-v1',null,null,true);
 if(typeof document==='undefined')return {map:base,release(){}};
 if(!craftAtlas){
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const cellW=256,cellH=256,img=base.image;
  const hash=(x,y,s)=>{const n=Math.imul(x*374761393+y*668265263+s*1442695041,1274126177);return ((n^(n>>>13))>>>0)/4294967296;};
  // Tile each authored material at 2x fine pixel density (~156 texels/m) and
  // bake crisp micro-grain, brushed steel lines, peened cast iron and enamel flecks.
  const basePalettes=[
   ['#1a473e','#215349','#143931'],['#798a8c','#8c9da0','#637476'],['#202d2d','#293838','#162020'],['#9f8d58','#b5a268','#827244'],
   ['#6d6552','#7d745f','#595242'],['#cbd1bf','#d7ddcc','#b6bda9'],['#4c5b60','#5c6c72','#3c494e'],['#954838','#a85544','#7a392b'],
  ];
  for(let row=0;row<2;row++)for(let col=0;col<4;col++){
   const ox=col*cellW,oy=row*cellH,pal=basePalettes[row*4+col];
   g.fillStyle=pal[0];g.fillRect(ox,oy,cellW,cellH);
   if(img&&img.width){
    const sw=Math.floor(img.width/4),sh=Math.floor(img.height/2),sx=col*sw,sy=row*sh;
    for(let ty=0;ty<2;ty++)for(let tx=0;tx<2;tx++)g.drawImage(img,sx,sy,sw,sh,ox+tx*128,oy+ty*128,128,128);
   }
   for(let py=0;py<cellH;py+=2)for(let px=0;px<cellW;px+=2){
    const r=hash(px,py,row*4+col+1);
    if(col===1&&row===1){
     // Brushed bare steel: fine horizontal pixel grain + occasional dark pit.
     if(r<.22){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(ox+px,oy+py,Math.min(6,cellW-px),1);}
     else if(r>.91){g.fillStyle='rgba(15,24,24,.14)';g.fillRect(ox+px,oy+py,2,1);}
    }else if((col===0&&row===1)||(col===1&&row===0)){
     // Painted green / cream machinery enamel: subtle stipple + clustered wear specks.
     if(r<.10){g.fillStyle='rgba(255,255,245,.045)';g.fillRect(ox+px,oy+py,2,2);}
     else if(r>.935){g.fillStyle='rgba(14,24,20,.09)';g.fillRect(ox+px,oy+py,2,2);}
    }else if(col===2&&row===1){
     // Cast iron / dark rubber: fine pebbled stipple.
     if(r<.18){g.fillStyle='rgba(255,255,255,.05)';g.fillRect(ox+px,oy+py,1,1);}
     else if(r>.84){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(ox+px,oy+py,2,2);}
    }
   }
  }
  craftAtlas=new THREE.CanvasTexture(c);
  craftAtlas.colorSpace=base.colorSpace||THREE.SRGBColorSpace;
  craftAtlas.magFilter=THREE.NearestFilter;
  craftAtlas.minFilter=THREE.NearestMipmapLinearFilter;
  craftAtlas.generateMipmaps=true;
  craftAtlas.needsUpdate=true;
 }
 craftRefs++;
 let released=false;
 return {map:craftAtlas,release(){if(released)return;released=true;if(--craftRefs<=0&&craftAtlas){craftAtlas.dispose();craftAtlas=null;craftRefs=0;}}};
}

export function createMachineFinishMaterial(tireFilm=null){
 const {map,release}=acquireMachineAtlas();
 const m=new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide});
 m.addEventListener('dispose',release);
 m.onBeforeCompile=shader=>{
  if(tireFilm)shader.uniforms.tireFilm={value:tireFilm};
  shader.vertexShader='attribute vec4 machineFace;\nattribute vec3 machinePoint;\nvarying vec4 vMachineFace;\nvarying vec2 vMachineUv;\nvarying vec3 vMachinePoint;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMachineFace=machineFace;vMachineUv=uv;vMachinePoint=machinePoint;');
  shader.fragmentShader='varying vec4 vMachineFace;\nvarying vec2 vMachineUv;\nvarying vec3 vMachinePoint;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 metres=vMachineUv*vMachineFace.xy;
   float kind=vMachineFace.z,phase=vMachineFace.w;
   vec2 tile=vec2(0.0,1.0);
   if(kind>.5&&kind<1.5)tile=vec2(1.0,1.0);
   else if(kind>1.5&&kind<3.5)tile=vec2(1.0,0.0);
   else if(kind>3.5&&kind<4.5)tile=vec2(2.0,1.0);
   else if(kind>4.5)tile=vec2(3.0,1.0);
   // 160 texels/m surface density (256px cell / 1.6m) matches Joe's pixel craft.
   vec2 local=clamp(fract(metres/1.6+vec2(phase,phase*.731)),.004,.996);
   vec3 pigment=texture2D(map,(tile+local)/vec2(4.0,2.0)).rgb;
   if(kind>3.5&&kind<4.5)pigment*=.38;
   // Quantize procedural surface features to a crisp ~148 texels/m pixel grid.
   vec2 pixel=floor(metres*148.0)/148.0;
   vec2 edgeDistance=min(vMachineUv,1.0-vMachineUv)*vMachineFace.xy;
   float edge=min(edgeDistance.x,edgeDistance.y);
   float cluster=smoothstep(.14,.64,sin(pixel.x*27.0+phase*9.0)*.34+sin(pixel.y*35.0-phase*5.0)*.31+sin((pixel.x-pixel.y)*61.0)*.14+.34);
   float wear=(1.0-smoothstep(.003,.024,edge))*cluster;
   float chipCore=(1.0-smoothstep(.002,.014,edge))*step(.52,cluster);
   float primerRing=(1.0-smoothstep(.011,.025,edge))*step(.44,cluster)*(1.0-chipCore);
   if(kind<.5||(kind>1.5&&kind<2.5)){
    vec3 steel=texture2D(map,(vec2(1.0,1.0)+local)/vec2(4.0,2.0)).rgb;
    pigment=mix(pigment,pigment*vec3(.38,.36,.32),primerRing*.72);
    pigment=mix(pigment,steel,max(wear*.56,chipCore*.78));
    // Crisp panel-margin lap seam and spaced pixel rivets on sheet-metal housings.
    if(vMachineFace.x>.18&&vMachineFace.y>.14){
     float panelSeam=smoothstep(.010,.013,edge)*(1.0-smoothstep(.013,.017,edge));
     pigment*=1.0-panelSeam*.26;
     float alongEdge=edgeDistance.x<edgeDistance.y?pixel.y:pixel.x;
     float rCell=abs(fract(alongEdge/.14+.5)-.5)*.14;
     float rDist=max(rCell,abs(edge-.024));
     float rivet=1.0-smoothstep(.0045,.0075,rDist);
     float rivetShadow=(1.0-smoothstep(.005,.009,max(rCell,abs(edge-.019))))*(1.0-rivet);
     pigment=mix(pigment,steel*1.12,rivet*.62);
     pigment*=1.0-rivetShadow*.32;
    }
   }else if(kind>2.5&&kind<3.5){
    vec3 steel=texture2D(map,(vec2(1.0,1.0)+local)/vec2(4.0,2.0)).rgb;
    pigment=mix(pigment,steel,wear*.55);
   }else if(kind<1.5){
    pigment*=1.0+wear*.18;
   }
   // Stamped louvre slot shading on broad cream engine/console panels.
   if(kind>1.5&&kind<2.5&&vMachineFace.x>.45&&vMachineFace.y>.22){
    float inBank=step(.09,edgeDistance.x)*step(.055,edgeDistance.y);
    float slotRow=fract(pixel.y/.038);
    float slotMask=inBank*step(.24,slotRow)*step(slotRow,.62)*step(.18,fract(pixel.x/.28))*step(fract(pixel.x/.28),.88);
    float slotLip=inBank*step(.62,slotRow)*step(slotRow,.76)*step(.18,fract(pixel.x/.28))*step(fract(pixel.x/.28),.88);
    pigment=mix(pigment,pigment*.26,slotMask*.78);
    pigment*=1.0+slotLip*.16;
   }
   float seam=(1.0-smoothstep(.004,.035,edgeDistance.y))*.18;
   float grime=(1.0-smoothstep(.005,.075,edgeDistance.y))*smoothstep(.35,.78,sin(pixel.x*53.0+phase*7.0)*.4+cos(pixel.y*41.0)*.3+.45)*.22;
   pigment*=1.0-seam-grime;
   if(kind>2.5&&kind<3.5){
    float stripe=step(.5,fract((pixel.x+pixel.y)/.18));
    pigment=mix(vec3(.035,.045,.033),pigment*vec3(.92,.69,.28),stripe);
   }
   // Recessed radiator / fan shroud & rear heat-exchanger cavity AO.
   float frontCore=step(vMachinePoint.z,-1.90)*step(-2.48,vMachinePoint.z)*(1.0-smoothstep(1.18,1.46,abs(vMachinePoint.x)))*(1.0-smoothstep(.38,.54,abs(vMachinePoint.y-1.28)));
   float fanWell=max(1.0-smoothstep(.34,.44,length(vec2(vMachinePoint.x-.72,vMachinePoint.y-1.28))),1.0-smoothstep(.34,.44,length(vec2(vMachinePoint.x+.72,vMachinePoint.y-1.28))))*step(vMachinePoint.z,-1.92);
   float rearCore=step(2.26,vMachinePoint.z)*(1.0-smoothstep(1.22,1.44,abs(vMachinePoint.x)))*(1.0-smoothstep(.26,.36,abs(vMachinePoint.y-1.47)));
   pigment*=1.0-.42*max(frontCore*.75,max(fanWell*.85,rearCore*.7));
   // Oil sits beneath the real rear filler caps and trails down the nearby
   // rear casing. It is tied to chassis coordinates, not scattered uniformly.
   float filler=min(length(vMachinePoint.xz-vec2(1.25,2.17)),length(vMachinePoint.xz-vec2(-1.25,2.17)));
   float oil=(1.0-smoothstep(.07,.19,filler))*step(2.325,vMachinePoint.y);
   float runWidth=abs(abs(vMachinePoint.x)-1.25+.008*sin(vMachinePoint.y*16.0));
   float run=(1.0-smoothstep(.014,.045,runWidth))*smoothstep(1.25,1.9,vMachinePoint.y)*(1.0-smoothstep(2.25,2.4,vMachinePoint.y))*step(2.55,vMachinePoint.z);
   float sideGrease=(1.0-smoothstep(.04,.16,abs(vMachinePoint.y-1.08)))*step(1.15,abs(vMachinePoint.x))*smoothstep(.42,.8,sin(floor(vMachinePoint.z*148.0)/148.0*37.0+pixel.x*19.0)*.5+.5)*.35;
   pigment=mix(pigment,pigment*.28,clamp(max(max(oil,run),sideGrease),0.0,.82));
   diffuseColor.rgb*=pow(max(pigment,vec3(0.0)),vec3(.8));
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','vec3 machineShade=floor(sqrt(max(outgoingLight,vec3(0.0)))*48.0+.5)/48.0;outgoingLight=machineShade*machineShade;\n#include <opaque_fragment>');
  optimizeShaderLightLoops(shader);
  if(tireFilm){
   shader.fragmentShader='uniform vec4 tireFilm;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('diffuseColor.rgb*=pow',`
    vec3 rubberPixel=floor(vMachinePoint/.006)*.006;
    float tread=smoothstep(.60,.79,length(vMachinePoint.yz));
    float deposit=smoothstep(-.5,.65,sin(rubberPixel.y*43.0+rubberPixel.x*25.0)*.55+sin(rubberPixel.z*29.0)*.45);
    float depositMask=(.18+.82*deposit)*(.25+.75*tread);
    pigment=mix(pigment,vec3(.19,.165,.105),tireFilm.y*depositMask*.65);
    pigment=mix(pigment,vec3(.065,.09,.028),tireFilm.z*depositMask*.55);
    pigment=mix(pigment,vec3(.105,.073,.038),tireFilm.x*depositMask*.85);
    pigment*=1.0-tireFilm.w*.32;
    diffuseColor.rgb*=pow`);
  }
 };
 m.customProgramCacheKey=()=> 'final-cut-authored-machine-3-lc'+(tireFilm?'-tire':'');return m;
}

