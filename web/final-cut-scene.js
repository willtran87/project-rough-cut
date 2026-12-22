import {finishFinalCutGround} from './final-cut-ground-finish.js?v=20261221-perf-audit';
import {createFinalCutFairwayDetail} from './final-cut-fairway-detail.js?v=20261221-perf-audit';
import {paintFinalCutSign,finalCutSignMaterial} from './final-cut-sign-art.js?v=20261221-perf-audit';
import {createFinalCutRough} from './final-cut-rough.js?v=20261221-perf-audit';
import {REFUGE_ARCHITECTURE,BUNKER_HATCH} from './final-cut-architecture-layout.js';
import {createFinalCutVerges} from './final-cut-verges.js?v=20261221-perf-audit';
import {createParallax} from './parallax-scene.js?v=20261221-perf-audit';
import {createFinalCutClubhouse} from './final-cut-clubhouse.js?v=20261221-perf-audit';
import {createFinalCutPathways} from './final-cut-pathways.js?v=20261221-perf-audit';
import {VISUAL_KEY,visualTier,finalCutRenderSize} from './final-cut-visual-settings.js';
import {readRecord} from './preference-store.js';
import {waitForGPU,yieldPreparation} from './render-preparation.js';
import {prepareScenePrograms} from './shader-precompiler.js';
import {freezeStaticTransforms} from './static-freeze.js';
import {GROUND_SLABS} from './final-cut-ground-layout.js';
import * as THREE from './vendor/three/three.module.js';
import {createScreenFinish,LOOKS} from './screen-finish.js?v=20261221-perf-audit';
import {GLTFLoader} from './vendor/three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from './vendor/three/addons/utils/BufferGeometryUtils.js';
import * as Art from './pixel-art.js';
import {createMachineFinishMaterial} from './final-cut-machine-finish.js';
import {collapsePose} from './final-cut-ending.js';
import {createFinalCutJoe} from './final-cut-joe.js?v=20261221-perf-audit';
import {setJoeDebrisFloodLevel} from './final-cut-joe-climax.js';
import {finishFinalCutJoe,preloadFinalCutJoeFinish} from './final-cut-joe-finish.js';
import {ARRIVAL_WALLS,OVERLOOK,OVERLOOK_RAMPS,BAY,OVERLOOK_ACCESS,ACCESS_GATE,ACCESS_FENCE,groundHeight} from './final-cut-arrival-layout.js';
import {WALLS,REFUGES,SECTORS,BREAKABLES,PUMP,BELL,NOTE,TELEMETRY_STAKES,PAVILION_OVERRIDE,DISPATCH_FILE,DISPATCH_KEEP,BALL_BASKETS,SWALE,LANES,MOVEMENT,clamp,isCut,inside,distance,lineClear} from './final-cut-course.js';
import {onFootCameraMotion} from './on-foot-camera-motion.js';
// Reused each frame for the shared walking motion; the rig is the pursuer.
const walker={x:0,y:0,speed:0,walk:0,sprinting:false},pursuer={x:0,y:0},clipFrom={x:0,y:0};
// Eye height matches Night Order and Under the Green (1.65 m standing, 1.12 m
// crouched) and eases between them at the same rate instead of snapping. It is
// view state only: the simulation and saves still hold a plain crouch flag.
const EYE_STANDING=1.65,EYE_CROUCHED=1.12,eye={height:EYE_STANDING,run:null,time:0};
export function easedEyeHeight(r,reduced){
 const target=r.player.crouch?EYE_CROUCHED:EYE_STANDING;
 if(eye.run!==r){eye.run=r;eye.height=target;}
 else{const dt=Math.max(0,Math.min(.1,r.time-eye.time));eye.height=target+(eye.height-target)*Math.exp(-dt*(reduced?30:18));}
 eye.time=r.time;return eye.height;
}
import {MAX_WORLD_BALLS,flightPoint} from './final-cut-balls.js?v=20261221-perf-audit';
import {ROUTE_WALLS,FORK_SIGN} from './final-cut-route-layout.js';
import {CAB,cabPerformance} from './final-cut-cab.js';
import {defeatView} from './final-cut-defeat.js';
import {RIG_BODY,RIG_WHEELS,RIG_BANK,RIG_WING_PARTS,wingPartId,wingFoldAngle,rigWheelAngle} from './final-cut-rig.js?v=20261221-perf-audit';
import {UNEASE_BANNER,uneaseFrame} from './final-cut-unease.js';
import {championshipBoard,liveNorthBoard} from './final-cut-announcement.js';
import {finishCourseSurfaces} from './final-cut-surfaces.js';
import {createFinalCutLandscape} from './final-cut-landscape.js';
import {createFinalCutIrrigation} from './final-cut-irrigation.js';
import {createFinalCutBasinArt} from './final-cut-basin-art.js';
import {BREAKER,NORTH_BREAKER} from './final-cut-basin-layout.js';
import {breakerReady} from './final-cut-basins.js';
import {buildFinalCutGrandstand} from './final-cut-grandstand.js';
import {paintLeaderboard} from './final-cut-leaderboard-art.js';
import {createFinalCutCourseContour} from './final-cut-course-contour.js';
import {createFinalCutMachinery,machineryPose} from './final-cut-machinery.js';
import {createFinalCutHydraulics} from './final-cut-hydraulics.js?v=20261221-perf-audit';
import {createFinalCutBodywork} from './final-cut-bodywork.js';
import {createFinalCutTires} from './final-cut-tires.js';
import {createFinalCutLamps} from './final-cut-lamps.js';
import {rigLampState,courseLightState,openingBankLevels} from './final-cut-reveal.js';
import {createFinalCutEngine} from './final-cut-engine.js';
import {createCabLighting} from './final-cut-cab-lighting.js?v=20261221-perf-audit';
import {createMaintenanceLight} from './final-cut-maintenance-light.js?v=20261221-perf-audit';
import {createFinalCutHeadlights} from './final-cut-lighting.js';
import {createFinalCutActorCulling} from './final-cut-actor-culling.js';
const {createAmbushReeds}=await import(typeof location!=='undefined'&&new URLSearchParams(location.search).has('test')?'./final-cut-reeds.js':'./final-cut-reeds.js?v=20261221-perf-audit');
import {createFinalCutBoss} from './final-cut-boss.js';
import {buildFinalCutEstateDetail} from './final-cut-estate-detail.js';
import {buildFinalCutPumpHardware} from './final-cut-pump-hardware.js';
import {buildFinalCutRefugeInteriors} from './final-cut-refuge-interiors.js';
import {createRefugeLighting} from './final-cut-refuge-lighting.js?v=20261221-perf-audit';
import {createFinalCutAtmosphere,FLOOD_MASTS,OVERLOOK_SIGN,BUNTING_POLES,REFUGE_WASHES} from './final-cut-atmosphere.js';
import {createFinalCutFloodShadows} from './final-cut-flood-shadows.js';
import {createFinalCutCameraCues} from './final-cut-camera-cues.js';
import {createFinalCutEffects} from './final-cut-effects.js?v=20261221-perf-audit';
import {FINAL_CUT_LOOK} from './final-cut-polish.js?v=20261221-perf-audit';
import {ambushTell} from './final-cut-ambush.js?v=20261221-perf-audit';
import {createShadowProxies} from './final-cut-shadow-proxies.js?v=20261221-perf-audit';

export async function createFinalCutScene(canvas,onProgress=()=>{},{initialQuality=null,initialResolution=1,initialTier=null}={}){
 onProgress('Preparing the championship grounds…',.02);
 // Start the rider model and his finish maps now so their download and decode
 // overlap the atlas loads and static scene construction below.
 let loadedAtlases=0;
 const riderAsset=new GLTFLoader().loadAsync('./assets/models/joe-riding-pixel.glb');riderAsset.catch(()=>{});preloadFinalCutJoeFinish();
 await Promise.all(['rough-cut-architecture-surfaces-v1','rough-cut-needle-sprays-v1','rough-cut-verge-atlas-v1','final-cut-reed-clumps-v1','final-cut-rough-clumps-v1','final-cut-stone-materials-v1','final-cut-ground-materials-v1','final-cut-industrial-materials-v1','rough-cut-night-sky-v2','rough-cut-moon-v1','rough-cut-cloud-atlas-v2','rough-cut-far-ridge-v1','rough-cut-distant-treeline-v1','rough-cut-distant-clubhouse-v1'].map((name,i,all)=>Art.source(name).then(v=>{onProgress('Preparing the championship grounds…',.04+.3*(++loadedAtlases/all.length));return v;})));
 if(Art.stats().errors.length)throw Error('Course materials could not load. Reload to retry.');
 const preserveBuffer=typeof location!=='undefined'&&location.search.includes('test')&&!location.search.includes('live');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:preserveBuffer});renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'',software=/swiftshader|software|llvmpipe/i.test(gpu);
 const finish=createScreenFinish(THREE,renderer,{look:{...LOOKS.finalCut,...FINAL_CUT_LOOK},level:software?'off':'high',deferWarm:true});
 const scene=new THREE.Scene();scene.background=new THREE.Color('#18252d');scene.fog=new THREE.Fog('#26383b',42,138);
 const camera=new THREE.PerspectiveCamera(58,16/9,.08,180);camera.rotation.order='YXZ';
 const skyLight=new THREE.HemisphereLight('#a9cad4','#33462c',1.0);scene.add(skyLight);const moonlight=new THREE.DirectionalLight('#9ec4d4',1.35);moonlight.position.set(-28,28,-72);scene.add(moonlight,moonlight.target);
 moonlight.castShadow=!software;moonlight.shadow.mapSize.set(2048,2048);Object.assign(moonlight.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.5,far:145});moonlight.shadow.bias=-.00015;moonlight.shadow.normalBias=.035;moonlight.shadow.autoUpdate=false;
 const nightFog=new THREE.Color('#091416'),litFog=new THREE.Color('#15242b'),dawnFog=new THREE.Color('#3b3542'),nightSky=skyLight.color.clone(),dawnSky=new THREE.Color('#e6c3b4');
 const backdrop=createParallax({travelScale:.25,storm:.15,night:.18,showEstate:false,courseSky:true});scene.background=null;
 const grass=Art.texture('final-cut-ground-materials-v1',[0,0,512,512],null,true),stone=Art.texture('rough-cut-architecture-surfaces-v1',[1024,0,512,512],null,true),paving=Art.texture('final-cut-stone-materials-v1',[0,0,512,512],null,true),wood=Art.texture('rough-cut-architecture-surfaces-v1',[0,0,512,512],null,true);
 const materials={};
 for(const [name,color,map]of [['grass','#b8c6a5',grass],['stripe','#d0dcbe',grass],['rough','#a6b58c',grass],['stone','#9d9982',stone],['path','#bcc2b6',paving],['wood','#827450',wood],['green','#1b4840'],['cream','#d5cfb0'],['metal','#728481'],['dark','#172523'],['brass','#b9994f'],['red','#9c4636'],['water','#3b7779'],['road','#303d3d'],['seat','#697e72']])materials[name]=new THREE.MeshLambertMaterial(map?{color,map}:{color});
 for(const [name,color]of [['lamp','#ffe1a4'],['mint','#9be6d1'],['amber','#ffbd63'],['white','#d5ddc3']])materials[name]=new THREE.MeshBasicMaterial({color});
 for(const name of ['wingLamp','headLamp','floodLamp','floodLamp1','floodLamp2','floodLamp3'])materials[name]=new THREE.MeshBasicMaterial({color:'#1b211b'});
 const lampDark=new THREE.Color('#1b211b'),lampWarm=new THREE.Color('#ffe1a4');
 materials.gravel=new THREE.MeshLambertMaterial({map:Art.texture('final-cut-ground-materials-v1',[0,512,512,512],null,true),color:'#c9c7b6'});
 const atlasImage=await Art.source('final-cut-industrial-materials-v1');
 const atlasCell=(col,row)=>{const x=Math.round(col*atlasImage.width/4),y=Math.round(row*atlasImage.height/2);return Art.texture('final-cut-industrial-materials-v1',[x,y,Math.round((col+1)*atlasImage.width/4)-x,Math.round((row+1)*atlasImage.height/2)-y],null,true);};
 for(const [name,col,row,tint]of [['green',0,0,'#d4dfd5'],['metal',1,0,'#cbd9dc'],['dark',2,0,'#b6c2c4'],['brass',3,0,'#c5c2a7'],['wood',0,1,'#aaa99d'],['cream',1,1,'#d4dbc9'],['red',3,1,'#c8b6a1']]){materials[name].map=atlasCell(col,row);materials[name].color.set(tint);}
 const roofCanvas=document.createElement('canvas');roofCanvas.width=roofCanvas.height=256;
 {const g=roofCanvas.getContext('2d');g.fillStyle='#5c7379';g.fillRect(0,0,256,256);
  for(let x=0;x<256;x++){const phase=(x%16)/16,rib=Math.sin(phase*Math.PI*2);
   g.fillStyle=rib>.55?'#8ca3a8':rib>.05?'#6f878d':rib>-.5?'#4e646a':'#36484d';g.fillRect(x,0,1,256);}
  for(const y of [0,128]){g.fillStyle='#2b3a3e';g.fillRect(0,y,256,3);g.fillStyle='#9bb0b4';g.fillRect(0,y+3,256,1);
   for(let x=8;x<256;x+=16){g.fillStyle='#aebfc2';g.fillRect(x-1,y+5,3,3);g.fillStyle='#263438';g.fillRect(x,y+7,2,1);}}
  for(let i=0;i<140;i++){const x=(i*73)%254,y=(i*137)%254;g.fillStyle=i%3?'rgba(32,46,48,.22)':'rgba(138,122,88,.18)';g.fillRect(x,y,2,2);}
 }
 const roofMap=new THREE.CanvasTexture(roofCanvas);roofMap.colorSpace=THREE.SRGBColorSpace;roofMap.wrapS=roofMap.wrapT=THREE.RepeatWrapping;roofMap.magFilter=THREE.NearestFilter;roofMap.minFilter=THREE.NearestMipmapLinearFilter;
 const slateCanvas=document.createElement('canvas');slateCanvas.width=slateCanvas.height=256;
 {const g=slateCanvas.getContext('2d'),rows=8,rowH=256/rows,tones=['#596970','#64757c','#505f66','#6c7c82','#55656b'];
  g.fillStyle='#2b353a';g.fillRect(0,0,256,256);
  for(let r=0;r<rows;r++){const y=r*rowH,shift=(r%2)*24;
   for(let c=0;c<6;c++){const x=(c*48+shift)%256,w=46,col=tones[(r*3+c*2)%tones.length];
    const drawTile=tx=>{g.fillStyle=col;g.fillRect(tx,y,w,rowH-3);g.fillStyle='rgba(215,228,232,.16)';g.fillRect(tx,y+rowH-5,w,2);g.fillStyle='#222b30';g.fillRect(tx,y+rowH-3,w,3);};
    drawTile(x);if(x+w>256)drawTile(x-256);
   }
  }
  for(let i=0;i<120;i++){const x=(i*97)%254,y=(i*53)%254;g.fillStyle=i%4===0?'rgba(116,132,96,.24)':'rgba(28,36,40,.2)';g.fillRect(x,y,2,2);}
 }
 const slateMap=new THREE.CanvasTexture(slateCanvas);slateMap.colorSpace=THREE.SRGBColorSpace;slateMap.wrapS=slateMap.wrapT=THREE.RepeatWrapping;slateMap.magFilter=THREE.NearestFilter;slateMap.minFilter=THREE.NearestMipmapLinearFilter;
 materials.roof=new THREE.MeshLambertMaterial({map:roofMap,color:'#9fb4b8'});
 materials.slate=new THREE.MeshLambertMaterial({map:slateMap,color:'#adbac0'});
 const stoneCell=(col,row)=>Art.texture('final-cut-stone-materials-v1',[col*512,row*512,512,512],null,true);
 for(const [name,col,row,tint]of [['ashlar',0,0,'#bcc2b6'],['ashlarWarm',1,0,'#c5c4b2'],['ashlarDark',2,0,'#b0bbba'],['coping',0,1,'#c4c8bc'],['ashlarMoss',1,1,'#aeb7a0'],['mortar',2,1,'#73786e']])materials[name]=new THREE.MeshLambertMaterial({map:stoneCell(col,row),color:tint});
 materials.stone.map=stoneCell(0,0);materials.stone.color.set('#bac1b2');
 materials.moss=new THREE.MeshLambertMaterial({map:stoneCell(1,1),color:'#8b9b78'});
 const surfaceScales=finishCourseSurfaces(materials);
 const groundFinish=finishFinalCutGround(materials);
 for(const m of Object.values(materials))if(m.map)m.map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const unit=new THREE.BoxGeometry(),cylinder=new THREE.CylinderGeometry(1,1,1,12),sphere=new THREE.IcosahedronGeometry(1,1),staticParts=new Map(),staticSigns=[],atlasResources=[roofMap,slateMap],walkingSurfaces=[],dummy=new THREE.Object3D();
 function mesh(mat,geo,x,y,z,sx,sy,sz,parent=null,rx=0,ry=0,rz=0){
  if(parent){const m=new THREE.Mesh(geo,materials[mat]);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);parent.add(m);return m;}
  const key=mat+':'+geo.uuid;if(!staticParts.has(key))staticParts.set(key,{mat,geo,items:[]});staticParts.get(key).items.push({x,y,z,sx,sy,sz,rx,ry,rz});return null;
 }
 const box=(mat,x,y,z,w,h,d,parent)=>mesh(mat,unit,x,y,z,w,h,d,parent);
 const cyl=(mat,x,y,z,r,h,parent,rz=0)=>mesh(mat,cylinder,x,y,z,r,h,r,parent,0,0,rz);
 function sign(text,x,y,z,width=4,height=1.4,color='#d1c69d',bg='#172c27',parent=scene,kind='direction'){
  const pixelStep=width<1?8:width<3?4:width<8?2:1,fullW=1024,fullH=Math.max(pixelStep*4,Math.round(1024*height/width/pixelStep)*pixelStep),gridW=fullW/pixelStep,gridH=fullH/pixelStep;
  const c=document.createElement('canvas');c.width=gridW;c.height=gridH;const ctx=c.getContext('2d');let layout;
  function paint(value){if(c.width!==gridW||c.height!==gridH){c.width=gridW;c.height=gridH;}layout=paintFinalCutSign(ctx,value,{width,height,color,bg,kind,nativeGrid:true});}
  paint(text);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(width,height),finalCutSignMaterial(texture));m.position.set(x,y,z);const back=new THREE.Mesh(m.geometry,new THREE.MeshLambertMaterial({color:bg}));back.rotation.y=Math.PI;back.position.z=-.005;m.add(back);parent.add(m);m.userData.signText=text;m.userData.signLayout=layout;m.userData.write=value=>{paint(value);m.userData.signText=value;m.userData.signLayout=layout;texture.needsUpdate=true;};m.userData.paint=draw=>{if(c.width!==fullW||c.height!==fullH){c.width=fullW;c.height=fullH;}draw(ctx,c.width,c.height);texture.needsUpdate=true;};if(parent===scene)staticSigns.push({mesh:m,canvas:c});else atlasResources.push(texture,m.material,back.material);return m;
 }
 // The central turf slabs supply the floor. Keep the surrounding ground out
 // of that footprint so its new surface treatment does not add a third layer.
 for(const x of [-52,52])box('grass',x,-.2,-46,56,.4,146);
 box('grass',0,-.2,11.5,48,.4,31);box('grass',0,-.2,-109.5,48,.4,19);
 for(const slab of GROUND_SLABS){mesh(slab.material,unit,slab.x,slab.top-slab.h/2,-slab.y,slab.w,slab.h,slab.d,null,0,-(slab.yaw||0));staticParts.get(slab.material+':'+unit.uuid).items.at(-1).walkingSurface=slab.id;}
 const courseContour=createFinalCutCourseContour(scene,materials.grass);courseContour.mesh.renderOrder=1;
 // Pale service paths flank the hole; their markings remain readable when cut.
 for(const x of [-23,23]){for(let y=5;y<96;y+=4)box('cream',x,.04,-y,.2,.015,.55);}
 const refugeLights=[];
 for(const s of REFUGES){
  const warm=new THREE.SpotLight('#ffd091',46,6.8,1.26,.78,1.25);warm.position.set(s.x,2.48,-s.y);warm.target.position.set(s.x,0,-s.y);scene.add(warm,warm.target);refugeLights.push(warm);
  cyl('metal',s.x,2.73,-s.y,.035,.18);box('dark',s.x,2.59,-s.y,.46,.16,.46);box('lamp',s.x,2.50,-s.y,.34,.025,.34);
  for(const side of [-1,1]){box('brass',s.x+side*.18,2.47,-s.y,.025,.12,.41);box('brass',s.x,2.47,-s.y+side*.18,.41,.12,.025);}
  box(s.id==='pump'?'dark':'wood',s.x,2.9,-s.y,s.w+.7,.3,s.d+.7);
  for(const side of [-1,1]){box('cream',s.x+side*(s.w/2+.365),3.035,-s.y,.045,.065,s.d+.78);box('metal',s.x+side*(s.w/2+.365),2.77,-s.y,.04,.045,s.d+.76);}
  for(const end of [-1,1])box('cream',s.x,3.035,-s.y+end*(s.d/2+.385),s.w+.78,.065,.045);
  for(const w of WALLS.filter(w=>w.id.startsWith(s.id)&&!ROUTE_WALLS.includes(w))){
   if(w.id===BUNKER_HATCH.wall){
    // The visual backing steps back behind the plant-room hatch; collision does not.
    const H=BUNKER_HATCH,bh=w.h-.115,bd=w.d-.065,half=(w.w-.065)/2;
    box('mortar',w.x+(H.from-half)/2,bh/2,-w.y,half+H.from,bh,bd);box('mortar',w.x+(H.to+half)/2,bh/2,-w.y,half-H.to,bh,bd);
    box('mortar',w.x,(H.top+bh)/2,-w.y,H.to-H.from,bh-H.top,bd);box('mortar',w.x,H.top/2,-w.y-H.face*H.depth/2,H.to-H.from,H.top,bd-H.depth);
   }else box('mortar',w.x,(w.h-.115)/2,-w.y,w.w-.065,w.h-.115,w.d-.065);
   // Seal the 40cm clerestory eave band above full-height masonry walls with a
   // recessed timber wall-plate and louver frieze so open sky never leaks inside.
   if(w.h>2){
    box('wood',w.x,2.40,-w.y,w.w-.04,.11,w.d-.04);
    box('dark',w.x,2.595,-w.y,Math.max(.14,w.w-.22),.31,Math.max(.14,w.d-.22));
    for(const lh of [2.49,2.58,2.67])box('wood',w.x,lh,-w.y,Math.max(.18,w.w-.14),.04,Math.max(.18,w.d-.14));
   }
  }
  if(s.id==='pump'){
   const pumpSign=sign('PUMP / BYPASS',s.x+s.w/2+.48,2.64,-s.y,2.8,.34,'#ded3a9','#172c27',scene,'identity');pumpSign.rotation.y=Math.PI/2;
   for(const side of [-1,1])box('metal',s.x+s.w/2+.44,2.79,-s.y+side*.95,.045,.4,.045);
  }else{
   sign(s.name.toUpperCase(),s.x,2.64,-s.y+s.d/2+.48,s.id==='pavilion'?3.5:2.8,.34,'#ded3a9','#172c27',scene,'identity');
   for(const side of [-1,1])box('metal',s.x+side*.95,2.79,-s.y+s.d/2+.44,.045,.4,.045);
  }
  if(s.id==='bunker'){const rise=REFUGE_ARCHITECTURE.bunker.rise,half=(s.w+.9)/2,bSlope=Math.atan2(rise,half),lx=s.x+2.15,ly=3.12+rise*(1-2.15/half)+.15,lz=-s.y+1.25;
   mesh('wood',unit,lx-.015,ly-.024,lz,2.62,.045,.74,null,0,0,-bSlope);
   for(const dz of [-.28,.28])mesh('metal',unit,lx,ly-.01,lz+dz,2.66,.025,.05,null,0,0,-bSlope);
   const roofLabel=sign('SHELTER · BUNKER',lx,ly,lz,2.5,.65,'#ded3a9','#172c27',scene,'identity');roofLabel.userData.decal=true;roofLabel.rotation.order='ZYX';roofLabel.rotation.set(-Math.PI/2,0,-bSlope);}
 }
 const refugeLighting=createRefugeLighting(scene,{box,software});
 // Hooded eave fittings for the outer wall wash; the glow itself is unlit art.
 for(const w of REFUGE_WASHES){box('dark',w.x+w.nx*.11,2.6,w.z+w.nz*.11,w.nx?.24:.5,.07,w.nx?.5:.24);box('lamp',w.x+w.nx*.11,2.555,w.z+w.nz*.11,w.nx?.15:.4,.02,w.nx?.4:.15);}
 // Perimeter masonry along the west boundary screens the side walk while
 // leaving the entire central fairway open to Joe's cutting sweeps.
 for(const w of ROUTE_WALLS)box('mortar',w.x,(w.h-.115)/2,-w.y,w.w-.065,w.h-.115,w.d-.065);
 const forkSign=sign('18TH GREEN / EXIT\n← WEST EDGE / LONG\nOPEN FAIRWAY / SHORT →',FORK_SIGN.x,1.6,-FORK_SIGN.y,FORK_SIGN.d,.75);forkSign.rotation.y=Math.PI/2;cyl('metal',FORK_SIGN.x-.025,.9,-FORK_SIGN.y,.024,1.8);
 {const s=sign('OPEN FAIRWAY\nROUGH DOES NOT STOP REELS',-24.15,1.5,-42.9,2.8,.55,'#ded3a9','#172c27',scene,'warning');s.rotation.y=Math.PI/2;cyl('metal',-24.2,.62,-42.9,.04,1.24);box('metal',-24.18,1.25,-42.9,.06,.06,.28);}
 // Both branch paths are real geometry. They converge below the same raised
 // overlook; all walls use the simulation's collision dimensions.
 for(const w of ARRIVAL_WALLS)box('mortar',w.x,(w.h-.115)/2,-w.y,w.w-.065,w.h-.115,w.d-.065);
 box('mortar',OVERLOOK.x,(OVERLOOK.h-.115)/2,0,OVERLOOK.w-.065,OVERLOOK.h-.115,OVERLOOK.d-.065);
 box('path',OVERLOOK.x,OVERLOOK.h+.015,0,OVERLOOK.w-.4,.03,OVERLOOK.d-.4);
 // A permanent, shielded safety lamp lights the observation deck and ramp
 // while the tournament floodlights are off. The pole sits inside the west
 // parapet footprint; its cap is above the player's reachable head height.
 cyl('metal',-8,7.05,-4,.055,2.3);box('dark',-8,8.24,-4,.65,.16,.45);box('lamp',-8,8.145,-4,.48,.025,.3);
 const safetyLight=new THREE.PointLight('#ffe0ae',40,24,2);safetyLight.position.set(-8,8.1,-4);scene.add(safetyLight);
 function ramp(y0,y1,h0,h1){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-4,h0,-y0,0,h0,-y0,-4,h1,-y1,0,h1,-y1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,2,1,2],2));g.setIndex([0,1,2,1,3,2]);g.computeVertexNormals();scene.add(new THREE.Mesh(g,materials.path));}
 ramp(OVERLOOK_RAMPS.entry.start,OVERLOOK_RAMPS.entry.end,0,OVERLOOK.h);ramp(OVERLOOK_RAMPS.exit.start,OVERLOOK_RAMPS.exit.end,OVERLOOK.h,0);
 box('path',-2,.015,14,36,.03,4);box('path',-2,.015,12,4,.03,4);
 for(const x of [-18,18]){box('stone',x,.02,15,8,.04,5);box('wood',x,3.30,15,8.4,.22,5.4);
  for(const side of [-1,1]){mesh(x<0?'roof':'slate',unit,x+side*2.15,3.52,15,4.45,.10,5.65,null,0,0,-side*.095);box('cream',x+side*4.26,3.34,15,.06,.18,5.65);}
  for(const end of [-1,1])box('cream',x,3.36,15+end*2.76,8.52,.18,.06);
  box('metal',x,3.75,15,.18,.07,5.7);
  for(const z of [13,17])box('lamp',x,2.9,z,3,.07,.08);}
 // Closed garage shutter behind the player, with no occupied chase vehicle.
 for(let i=0;i<13;i++)box('metal',-21.77,.15+i*.23,15,.08,.17,4.5);
 for(const z of [13.2,16.8])box('brass',-21.65,1.5,z,.15,2.9,.18);
 const garageLabel=sign('SERVICE WALK',-13.7,2.7,15,2,.45);garageLabel.rotation.y=-Math.PI/2;
 // Damp sluice: pipes, ribbed tunnel mouth and a shallow water channel.
 box('water',18,.05,16.8,7.5,.02,.6);for(let x=14;x<=21;x+=1.2){box('metal',x,2.8,15,.08,.1,4.5);for(const z of [12.8,17.2])box('metal',x,1.4,z,.08,2.8,.08);}
 mesh('metal',cylinder,18,2.7,17,.12,7,.12,null,0,0,Math.PI/2);
 for(let z=13;z<=17;z+=.45)box('dark',21.77,1.5,z,.08,2.9,.08);
 const sluiceLabel=sign('KEEPER’S SLUICE',13.7,2.4,15,2,.45);sluiceLabel.rotation.y=Math.PI/2;
 for(const x of [-8,7]){const marker=sign(x<0?'OVERLOOK ↰':'OVERLOOK ↱',x,1.2,14.4,2.3,.5);marker.rotation.y=x<0?-Math.PI/2:Math.PI/2;cyl('metal',x,.55,14.4,.04,1.1);}
 // The entrance banner clears standing head height and the gate piers. Two
 // posts rise from the rear parapet (1.1 m above the deck) to carry it.
 // It is the finale's marquee, so it keeps its own face: painted lamplight
 // under a shielded batten of work lamps rather than another real light.
 const marquee=new THREE.Group();scene.add(marquee);
 const overlookSign=sign('18 / CHAMPIONSHIP OVERLOOK',OVERLOOK_SIGN.x,OVERLOOK_SIGN.height,OVERLOOK_SIGN.z,OVERLOOK_SIGN.width,OVERLOOK_SIGN.face,'#f3e6b6','#17352d',marquee);overlookSign.material.emissive.setRGB(.8,.74,.56);
 box('dark',OVERLOOK_SIGN.x,OVERLOOK_SIGN.height,OVERLOOK_SIGN.z-.045,8.3,.86,.07);
 for(const side of [-1,1]){box('brass',OVERLOOK_SIGN.x,OVERLOOK_SIGN.height+side*.36,OVERLOOK_SIGN.z-.005,8.16,.05,.03);box('brass',OVERLOOK_SIGN.x+side*4.055,OVERLOOK_SIGN.height,OVERLOOK_SIGN.z-.005,.05,.77,.03);}
 box('dark',OVERLOOK_SIGN.x,OVERLOOK_SIGN.height+.6,OVERLOOK_SIGN.z+.2,7.9,.07,.5);box('dark',OVERLOOK_SIGN.x,OVERLOOK_SIGN.height+.53,OVERLOOK_SIGN.z+.44,7.9,.14,.03);
 for(const dx of [-2.6,0,2.6]){box('metal',OVERLOOK_SIGN.x+dx,OVERLOOK_SIGN.height+.52,OVERLOOK_SIGN.z+.14,.05,.1,.3);box('lamp',OVERLOOK_SIGN.x+dx,OVERLOOK_SIGN.height+.545,OVERLOOK_SIGN.z+.3,1.5,.03,.16);}
 for(const x of [-5.9,1.9]){cyl('metal',x,OVERLOOK.h+2.075,5.12,.045,1.95);box('brass',x,OVERLOOK.h+3.07,5.12,.11,.06,.11);}
 // The east parapet carries a plain mast matching the safety lamp's pole, so
 // the tournament bunting can span the deck above head height.
 {const pole=BUNTING_POLES[1];cyl('metal',pole.x,7.05,pole.z,.055,2.3);box('brass',pole.x,pole.top+.03,pole.z,.13,.06,.13);}
 // The close announcement sits on the side parapet, leaving the bunker and
 // destination view open. Both branch entrants can inspect it without a timer.
 const receiptFrame=new THREE.Group();scene.add(receiptFrame);
 for(const z of [-1.3,1.3])cyl('metal',-7.8,OVERLOOK.h+1,z,.035,.8);
 box('green',-7.79,OVERLOOK.h+1.65,0,.12,1.6,3.3);
 const receiptBoard=sign('FINAL ROUND\nASSOCIATE ANALYST\n18 · THE FINAL CUT',-7.71,OVERLOOK.h+1.65,0,3.2,1.5,'#dfd1a2','#122a26',receiptFrame,'board');receiptBoard.rotation.y=Math.PI/2;
 cyl('metal',-7.5,OVERLOOK.h+1.625,-5,.035,1.85);
 box('metal',-7.5,OVERLOOK.h+2.55,-5,.4,.35,.3);box('dark',-7.5,OVERLOOK.h+2.55,-4.83,.3,.25,.04);
 for(const fence of ACCESS_FENCE){box('metal',fence.x,.95,-fence.y,fence.w,.1,fence.d);box('metal',fence.x,.5,-fence.y,fence.w,.06,fence.d);for(let x=fence.x-fence.w/2;x<=fence.x+fence.w/2;x+=2)box('metal',x,.55,-fence.y,.08,1.1,.08);}
 const accessGate=new THREE.Group();accessGate.position.set(ACCESS_GATE.x,0,-ACCESS_GATE.y);scene.add(accessGate);for(const h of [.5,.95])box('metal',0,h,0,4,.09,.12,accessGate);for(const x of [-2,-1,0,1,2])box('metal',x,.55,0,.08,1.1,.1,accessGate);
 const gameplayProps=new THREE.Group();gameplayProps.name='FinalCutGameplayProps';scene.add(gameplayProps);
 const accessLamps=[OVERLOOK_ACCESS].flatMap(control=>{
  const h=groundHeight(control),top=1.52,headH=.48,colTop=top-headH,colH=colTop-.20,colMid=h+.20+colH/2;
  // Grounded stone plinth, cast-iron shoe, brass collar, trimmed pedestal shaft & chest-height control head.
  box('stone',control.x,h+.055,-control.y,.50,.11,.50,gameplayProps);
  box('dark',control.x,h+.14,-control.y,.40,.06,.40,gameplayProps);
  box('brass',control.x,h+.185,-control.y,.31,.03,.31,gameplayProps);
  box('green',control.x,colMid,-control.y,.24,colH,.24,gameplayProps);
  box('brass',control.x,colMid,-control.y,.256,colH-.06,.035,gameplayProps);
  box('brass',control.x,colMid,-control.y,.035,colH-.06,.256,gameplayProps);
  box('brass',control.x,h+colTop-.012,-control.y,.34,.025,.34,gameplayProps);
  box('green',control.x,h+top-headH/2,-control.y,.42,headH,.42);
  box('dark',control.x,h+top+.025,-control.y,.48,.05,.48,gameplayProps);
  box('brass',control.x,h+top+.06,-control.y,.22,.025,.22,gameplayProps);
  const cap=box('amber',control.x,h+top+.095,-control.y,.15,.055,.15,scene);cap.userData.dynamic=true;
  const lblY=h+top-.11,btnY=h+top-.29,panelY=h+top-headH/2;
  // South face (+z, facing the Overlook deck and ramp descent)
  box('cream',control.x,panelY,-control.y+.214,.35,.39,.012,gameplayProps);
  sign('ROUND',control.x,lblY,-control.y+.222,.32,.095);
  box('brass',control.x,btnY,-control.y+.222,.20,.20,.022,gameplayProps);
  const frontLamp=box('amber',control.x,btnY,-control.y+.244,.14,.14,.04,scene);frontLamp.userData.dynamic=true;
  // East face (+x, facing the walkway beside the post)
  box('cream',control.x+.214,panelY,-control.y,.012,.39,.35,gameplayProps);
  box('metal',control.x+.222,lblY,-control.y,.014,.115,.34,gameplayProps);
  const sideLabel=sign('ROUND',control.x+.231,lblY,-control.y,.32,.095,'#dfd1a2','#142b26');sideLabel.rotation.y=Math.PI/2;sideLabel.userData.decal=true;
  box('brass',control.x+.222,btnY,-control.y,.022,.20,.20,gameplayProps);
  const sideLamp=box('amber',control.x+.244,btnY,-control.y,.04,.14,.14,scene);sideLamp.userData.dynamic=true;
  return [cap,frontLamp,sideLamp];
 });
 // Joe's service bay and access apron are separate from the pedestrian route.
 box('stone',BAY.x,1.7,-14,7,3.4,.4);box('stone',36.5,1.7,-17,.3,3.4,6);for(const y of [14,20])box('metal',29.5,1.7,-y,.12,3.4,.12);
 box('wood',BAY.x,3.46,-17,7.5,.20,6.5);
 for(const side of [-1,1]){mesh('roof',unit,BAY.x+side*1.92,3.70,-17,3.95,.10,6.75,null,0,0,-side*.105);box('cream',BAY.x+side*3.82,3.50,-17,.06,.18,6.75);}
 for(const end of [-1,1])box('cream',BAY.x,3.52,-17+end*3.32,7.66,.18,.06);
 box('metal',BAY.x,3.93,-17,.18,.07,6.8);
 box('dark',BAY.x,1.5,-14.22,2.2,3,.08);box('lamp',BAY.x,3,-19.8,2.4,.12,.1);
 const maintenanceLight=createMaintenanceLight(scene,materials,{software});
 const baySign=sign('EQUIPMENT BAY\nSTAFF ACCESS',29.15,3.7,-17,5,1);baySign.rotation.y=-Math.PI/2;
 // Static rail behind the y=19.5 gate only; y=20..94 perimeter bays are dynamic wreckable fences!
 for(let y=2;y<20;y+=5)for(const x of [-25.7,25.7]){
  const yEnd=Math.min(y+5,20),len=yEnd-y;
  cyl('metal',x,1.1,-y,.045,2.2);box('metal',x,1.3,-(y+len/2),.035,.04,len);box('metal',x,.6,-(y+len/2),.035,.04,len);
 }
 // Structural empty seating stays outside the playable boundary.
 const grandstand=buildFinalCutGrandstand({mesh,box,cyl,sign,unit});
 // Lightweight sponsor cloth hangs beyond the east boundary, visible through
 // the pump shelter opening. Its rail stays fixed while the cloth deforms.
 const banner=UNEASE_BANNER;
 for(const y of [banner.y-1.5,banner.y+1.5])cyl('metal',banner.x,1.55,-y,.045,3.1);
 box('metal',banner.x,2.86,-banner.y,.08,.08,3.1);
 const bannerCanvas=document.createElement('canvas');bannerCanvas.width=512;bannerCanvas.height=256;
 {const g=bannerCanvas.getContext('2d');
  g.fillStyle='#1d3830';g.fillRect(0,0,512,256);
  for(let y=0;y<256;y+=4)for(let x=0;x<512;x+=4){const n=((x*37+y*91)%19)/19;g.fillStyle=n>.68?'rgba(218,204,160,.055)':n<.25?'rgba(8,18,15,.14)':'rgba(0,0,0,0)';if(n>.68||n<.25)g.fillRect(x,y,4,2);}
  g.fillStyle='#b89e64';g.fillRect(0,0,512,28);g.fillRect(0,228,512,28);
  g.fillStyle='#8c7442';g.fillRect(0,28,512,4);g.fillRect(0,224,512,4);
  g.strokeStyle='#ab955f';g.lineWidth=2;g.strokeRect(14,40,484,176);
  for(const gx of [20,136,256,376,492])for(const gy of [14,242]){g.fillStyle='#14221d';g.fillRect(gx-5,gy-5,10,10);g.fillStyle='#d3bc82';g.fillRect(gx-3,gy-3,6,6);}
  g.textAlign='center';g.fillStyle='#172922';g.font='bold 15px monospace';g.fillText('CHAMPIONSHIP GROUNDS · HOLE 18',256,19);g.fillText('COURSE CLOSED AT DUSK',256,247);
  g.fillStyle='#eadcb3';g.font='bold 34px Georgia, serif';g.fillText('NIGHT ORDER',256,112);
  g.fillStyle='#c9b47c';g.font='bold 22px monospace';g.fillText('INVITATIONAL',256,148);
  g.fillStyle='#9eb2a4';g.font='15px monospace';g.fillText('FINAL INSPECTION IN PROGRESS',256,188);
  // Damp lower-corner weathering stains keep the cloth grounded in the night air.
  for(let i=0;i<90;i++){const sx=(i*83)%508,sy=196+(i*29)%56;g.fillStyle='rgba(12,22,18,.22)';g.fillRect(sx,sy,6,4);}
 }
 const bannerTex=new THREE.CanvasTexture(bannerCanvas);bannerTex.colorSpace=THREE.SRGBColorSpace;bannerTex.magFilter=THREE.NearestFilter;bannerTex.minFilter=THREE.LinearMipmapLinearFilter;atlasResources.push(bannerTex);
 const clothGeometry=new THREE.PlaneGeometry(banner.width,banner.clothHeight,12,6),clothRest=clothGeometry.attributes.position.array.slice(),clothColors=[];
 for(let i=0;i<clothRest.length;i+=3){const shade=.92+.08*(clothRest[i+1]/(banner.clothHeight/2));clothColors.push(shade,shade,shade);}
 clothGeometry.setAttribute('color',new THREE.Float32BufferAttribute(clothColors,3));
 clothGeometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,0,.35),2.5);
 const clothMaterial=new THREE.MeshLambertMaterial({map:bannerTex,vertexColors:true,side:THREE.DoubleSide}),cloth=new THREE.Mesh(clothGeometry,clothMaterial);
 cloth.position.set(banner.x,banner.height,-banner.y);cloth.rotation.y=-Math.PI/2;scene.add(cloth);
 const clothWorldBounds=new THREE.Sphere(new THREE.Vector3(banner.x-.35,banner.height,-banner.y),2.5);
 let bannerFold=0,lastClothFold=NaN,lastClothTime=NaN,clothDirty=true;
 for(const y of [17,88]){
  for(const dx of [-1.55,1.55])cyl('wood',-30+dx,3,-y+.20,.13,6);
  box('wood',-30,5.4,-y+.20,4.05,1.76,.11);box('metal',-30,6.32,-y+.20,4.22,.08,.24);
  for(const dy of [-.86,.86])box('brass',-30,5.4+dy,-y+.20,4.10,.05,.14);
  sign('ACCEPTANCE\nIS EVERYTHING',-30,5.4,-y+.28,3.7,1.5);
  const rear=sign('18 · CHAMPIONSHIP\nKEEP TO THE STONE',-30,5.4,-y+.12,3.7,1.5,'#ded3a9','#172c27',scene,'board');rear.rotation.y=Math.PI;
 }
 const score=new THREE.Group();score.position.set(12,0,-95);scene.add(score);for(const x of [-6,6])cyl('metal',x,4.45,0,.13,8.9,score);box('dark',0,7.1,0,13,3.5,.4,score);
 const normalBoard=sign('FINAL ROUND\nASSOCIATE ANALYST\n18 · THE FINAL CUT',0,7.1,.23,12.4,3.1,'#dfd1a2','#122a26',score,'board'),endBoard=sign('COURSE CONDITION:\nEXCELLENT',0,7.1,.25,12.4,3.1,'#b3e3ce','#122a26',score,'board');endBoard.visible=false;
 // The road side of the board is only ever seen after the escape, looking back.
 const roadBoard=sign('COURSE CONDITION:\nEXCELLENT',0,7.1,-.23,12.4,3.1,'#b3e3ce','#122a26',score,'board');roadBoard.rotation.y=Math.PI;roadBoard.material.emissive.setRGB(.5,.56,.5);
 for(const b of [receiptBoard,normalBoard,endBoard,roadBoard]){b.material.map.generateMipmaps=false;b.material.map.minFilter=THREE.LinearFilter;}
 for(const x of [-6,6]){box('metal',x,8.92,.12,.08,.14,.34,score);box('dark',x,8.96,.4,.52,.2,.65,score);box('lamp',x,8.85,.4,.4,.025,.48,score);}
 cyl('cream',0,2.8,-88,.045,5.6);
 // Championship 18th putting cup, brass ferrule collar & wind-fluttering tournament pennant.
 cyl('white',0,.012,-88,.11,.024,gameplayProps);cyl('dark',0,.016,-88,.082,.026,gameplayProps);cyl('brass',0,.14,-88,.062,.26,gameplayProps);cyl('brass',0,5.62,-88,.065,.08,gameplayProps);
 const pinFlag=new THREE.Group();pinFlag.position.set(0,5.26,-88);scene.add(pinFlag);
 box('red',.46,0,0,.88,.54,.018,pinFlag);box('brass',.05,0,0,.04,.58,.026,pinFlag);
 {const fLbl=sign('18',.46,0,.014,.62,.42,'#f6e7b8','#7d2920',pinFlag,'identity');fLbl.userData.decal=true;
  const bLbl=sign('18',.46,0,-.014,.62,.42,'#f6e7b8','#7d2920',pinFlag,'identity');bLbl.rotation.y=Math.PI;bLbl.userData.decal=true;}
 for(let x=-38;x<40;x+=5)box('cream',x,.04,-102.5,2,.02,.12);
 // Carved stone roadside kerbs & north guardrail frame the wet Public Road (y = 94..111).
 for(const x of [-21,21]){
  box('coping',x,.09,-94.55,35,.18,.28,gameplayProps);
  box('coping',x,.09,-110.15,38,.18,.28,gameplayProps);
 }
 for(let gx=-38;gx<=38;gx+=4){
  box('wood',gx,.48,-110.55,.16,.96,.16,gameplayProps);
  if(gx<38)box('metal',gx+2,.62,-110.45,4.02,.24,.06,gameplayProps);
 }
 sign('PUBLIC ROAD\nLEAVE THE COURSE',-4.2,1.7,-104,3.5,1);cyl('metal',-4.2,.7,-104,.055,1.4);
 for(let x=-25;x<=25;x+=2)if(Math.abs(x)>3.2){box('metal',x,1.3,-94,.07,2.6,.07);box('metal',x,1.1,-94,2,.055,.055);}
 // Mossy ashlar stone exit piers topped with warm wrought-iron coach lanterns (matching 06-public-road).
 for(const side of [-1,1]){
  const px=side*2.62;
  box('ashlarMoss',px,.48,-94,1.16,.96,1.16,gameplayProps);
  box('ashlar',px,1.88,-94,1.02,1.86,1.02,gameplayProps);
  box('coping',px,2.90,-94,1.22,.18,1.22,gameplayProps);
  box('ashlarWarm',px,3.06,-94,.92,.14,.92,gameplayProps);
  // Coach lantern housing on each pier cap
  cyl('dark',px,3.26,-94,.12,.26,gameplayProps);
  box('dark',px,3.62,-94,.42,.48,.42,gameplayProps);
  box('lamp',px,3.62,-94,.28,.34,.28,gameplayProps);
  for(const lx of [-1,1])for(const lz of [-1,1])box('metal',px+lx*.19,3.62,-94+lz*.19,.035,.48,.035,gameplayProps);
  box('dark',px,3.90,-94,.50,.08,.50,gameplayProps);
  box('brass',px,4.00,-94,.14,.12,.14,gameplayProps);
 }
 for(const x of [-2.02,2.02])box('dark',x,1.45,-94,.11,2.9,.11,gameplayProps);
 // Overhead wrought-iron arch tie-beam carrying the non-overlapping course/road plaques
 for(const x of [-2.62,2.62])cyl('dark',x,4.95,-94,.07,1.85,gameplayProps);
 box('dark',0,5.88,-94,5.5,.14,.14,gameplayProps);
 box('dark',0,4.55,-94,5.4,.09,.12,gameplayProps);
 sign('PUBLIC ROAD / EXIT',0,6.38,-93.88,5.5,.65,'#b3e3ce');
 const exitGate=new THREE.Group();exitGate.position.set(-2,0,-94);scene.add(exitGate);
 for(let x=0;x<=4;x+=.333){
  const archLift=.42*Math.sin(x/4*Math.PI),h=2.55+archLift;
  box('dark',x,h/2+.08,0,.042,h,.045,exitGate);
  box('brass',x,h+.14,0,.065,.11,.065,exitGate);
 }
 for(const y of [.22,1.28,2.48])box('dark',2,y,0,4.04,.055,.055,exitGate);
 for(let k=0;k<8;k++){
  const x0=k*.5,x1=(k+1)*.5,xm=(x0+x1)/2,ym=2.55+.42*Math.sin(xm/4*Math.PI);
  box('dark',xm,ym,0,.54,.055,.06,exitGate);
 }
 box('brass',3.82,1.28,0,.14,.26,.11,exitGate);
 const publicSideSign=sign('COURSE CLOSED',0,4.55,-94.12,4.6,.72);publicSideSign.rotation.y=Math.PI;
 // Distant floodlight silhouettes frame the authored moon and cloud layers.
 // Each mast is its own lamp bank, so the closing scene can take them down
 // one at a time by colour alone.
 const floodBanks=FLOOD_MASTS.map((m,i)=>'floodLamp'+(i||'')),floodHeads=new THREE.Group(),mastQuat=new THREE.Quaternion(),mastEuler=new THREE.Euler(0,0,0,'YXZ'),mastPos=new THREE.Vector3();
 scene.add(floodHeads);
 for(const [bank,m]of FLOOD_MASTS.entries()){
  const {x,y}=m,floodLamp=floodBanks[bank],dx=m.aim.x-x,dz=-m.aim.y-(-y),horiz=Math.max(.01,Math.hypot(dx,dz));
  const yaw=Math.atan2(dx,dz),tilt=Math.min(.48,Math.atan2(10.26,horiz)*.62),ux=dx/horiz,uz=dz/horiz;
  cyl('metal',x,5,-y,.11,10);box('metal',x,9.65,-y,.34,.14,.34);
  mastEuler.set(tilt,yaw,0);mastQuat.setFromEuler(mastEuler);
  const placeHead=(mat,lx,ly,lz,w,h,d)=>{mastPos.set(lx,ly,lz).applyQuaternion(mastQuat);const o=mesh(mat,unit,x+mastPos.x,10.26+mastPos.y,-y+mastPos.z,w,h,d,floodHeads);o.quaternion.copy(mastQuat);};
  for(const [hy,hw]of [[-.30,1.65],[.30,2.25]]){
   placeHead('dark',0,hy,.04,hw,.44,.32);
   placeHead('metal',0,hy+.22,.16,hw+.08,.04,.38);
   placeHead(floodLamp,0,hy,.21,hw-.18,.26,.025);
   placeHead('dark',0,hy,-.16,.48,.28,.16);
  }
  placeHead('metal',0,0,-.02,.12,.88,.12);
  // Subtle rear service marker so the mast head also reads cleanly from behind.
  box(floodLamp,x-ux*.16,10.26,-y-uz*.16,.45,.12,.02);
 }
 // Elevated stone skirt around the nursery; the water itself stays out of routes.
 // Nursery paving is part of GROUND_SLABS.
 sign('NURSERY SWALE\nNO HEAVY MACHINERY',17,1.4,-83,2.6,.75,'#ded3a9','#172c27',scene,'warning');cyl('metal',17,.6,-83,.05,1.2);
 const irrigation=createFinalCutIrrigation(scene,{materials,software});
 // One valve post at the edge of each floodable hollow, and the breakers that
 // drop the floodlights. Their beacons and water are driven by run state.
 const basinArt=createFinalCutBasinArt(scene,{materials,software});
 for(const v of basinArt.valves){
  if(v.basin==='swale'){
   cyl('metal',v.x,.82,-v.y,.06,1.64);box('dark',v.x,1.18,-v.y,.28,.34,.24);
   const swLbl=sign('SWALE\nPRESSURE',v.x,1.18,-v.y+.13,.26,.16,'#dfd1a2','#142b26');swLbl.rotation.y=0;
  }else{
   // Grounded cast-iron riser flange & concrete collar; upper hydrant barrel shears away on impact.
   cyl('stone',v.x,.06,-v.y,.36,.12);cyl('dark',v.x,.18,-v.y,.19,.24);
  }
 }
 box('dark',BREAKER.x,1.15,-BREAKER.y,.3,.7,.5);box('red',BREAKER.x+.17,1.22,-BREAKER.y,.05,.3,.1);
 // Auxiliary North Floodlight Breaker past the fork + live status LEDs on both breakers.
 cyl('metal',NORTH_BREAKER.x,.62,-NORTH_BREAKER.y,.045,1.24,gameplayProps);
 box('dark',NORTH_BREAKER.x,1.15,-NORTH_BREAKER.y,.3,.7,.5,gameplayProps);
 box('red',NORTH_BREAKER.x+.17,1.22,-NORTH_BREAKER.y,.05,.3,.1,gameplayProps);
 {const nbLbl=sign('FLOOD BREAKER\nBLACKOUT RELAY',NORTH_BREAKER.x+.16,1.66,-NORTH_BREAKER.y,.72,.22,'#dfd1a2','#172c27',gameplayProps);nbLbl.rotation.y=Math.PI/2;}
 const breakerLeds=[BREAKER,NORTH_BREAKER].map(b=>{
  const led=box('mint',b.x+.165,1.44,-b.y,.05,.05,.05,scene);led.userData.dynamic=true;return led;
 });
 // Campaign route continuity props in the Garage (west) & Drain Sluice (east) arrival bays.
 box('green',-21.35,1.42,13.65,.22,.46,.34,gameplayProps);box('mint',-21.22,1.56,13.65,.04,.06,.06,gameplayProps);
 box('dark',-21.25,.12,16.15,.36,.24,.95,gameplayProps);box('brass',-21.05,.18,16.15,.06,.12,.88,gameplayProps);
 cyl('red',21.35,1.45,13.65,.22,.05,gameplayProps,Math.PI/2);cyl('brass',21.28,1.88,13.65,.09,.04,gameplayProps,Math.PI/2);
 // Bypass hardware and connected pipe provide a visible cause for flooding.
 const pumpHardware=buildFinalCutPumpHardware({box,mesh,unit,cylinder,scene,materials});
 const lever=new THREE.Group();lever.position.set(PUMP.x,1.1,-PUMP.y+.42);scene.add(lever);box('brass',0,.18,0,.07,.6,.08,lever);box('red',0,.45,0,.4,.09,.12,lever);
 sign('BYPASS',PUMP.x,.8,-PUMP.y+.312,.7,.18);
 // Crafted timber drafting lectern inside the 0.9 x 0.55m fixture footprint:
 // grounded stone/dark plinth, recessed front panel, brass trim & slanted desk top.
 box('dark',NOTE.x,.055,-NOTE.y,.88,.11,.53);
 box('wood',NOTE.x,.62,-NOTE.y,.78,.98,.44);
 box('dark',NOTE.x,.62,-NOTE.y+.224,.62,.76,.014);
 box('wood',NOTE.x,.62,-NOTE.y+.232,.58,.72,.012);
 for(const sx of [-.38,.38])box('brass',NOTE.x+sx,.62,-NOTE.y+.218,.028,.94,.022);
 mesh('wood',unit,NOTE.x,1.155,-NOTE.y,.89,.065,.54,null,.28,0,0);
 mesh('brass',unit,NOTE.x,1.082,-NOTE.y+.255,.89,.035,.028,null,.28,0,0);
 const record=sign('LOAD LIMIT\nKEEP HEAVY EQUIPMENT\nOFF SATURATED TURF',NOTE.x,1.215,-NOTE.y+.02,.82,.54,'#29362e','#d3c69f',scene,'paper');
 record.rotation.x=-.98;
 record.children[0].material.dispose();record.children[0].material=materials.wood.clone();record.children[0].material.onBeforeCompile=materials.wood.onBeforeCompile;record.children[0].material.customProgramCacheKey=materials.wood.customProgramCacheKey;
 record.userData.dynamic=true;
 // The collected sheet carries its small spring clip; it disappears with
 // the paper rather than leaving a floating fastener when the record is taken.
 box('metal',0,.255,.012,.22,.048,.016,record);box('brass',0,.275,.022,.14,.018,.028,record);
 // A permanent diagram stays on the shelter wall after the paper copy is taken.
 // The same source is readable in the paused journal, including compact screens.
 const pumpShelter=REFUGES[1];
 const maintenanceImage=new Image();maintenanceImage.src=new URL('./assets/final-cut-load-limit.svg',import.meta.url).href;await maintenanceImage.decode();
 const maintenanceDiagram=sign('',pumpShelter.x-3.1,1.6,-(pumpShelter.y+3.62),2,1.32);
 maintenanceDiagram.userData.paint((ctx,w,h)=>ctx.drawImage(maintenanceImage,0,0,w,h));
 for(const x of [pumpShelter.x-4.04,pumpShelter.x-2.16])for(const y of [1,2.2])box('metal',x,y,-(pumpShelter.y+3.59),.045,.045,.02);
 const basketRim=new THREE.TorusGeometry(.28,.02,4,16);
 for(const b of BALL_BASKETS){
  cyl('green',b.x,.06,-b.y,.3,.12);for(let k=0;k<12;k++){const a=k*Math.PI/6;box('metal',b.x+Math.cos(a)*.28,.3,-b.y+Math.sin(a)*.28,.025,.5,.025);}
  for(const h of [.12,.48])mesh('metal',basketRim,b.x,h,-b.y,1,1,1,null,Math.PI/2);
  for(let k=0;k<7;k++)mesh('white',sphere,b.x+Math.sin(k*7)*.17,.4+(k%2)*.05,-b.y+Math.cos(k*7)*.17,.055,.055,.055);
  const label=sign('PRACTICE BALLS',b.x+.2,.88,-b.y+.2,1,.22);label.rotation.y=Math.PI/4;cyl('metal',b.x+.14,.65,-b.y+.14,.025,.5);
 }
 // Crafted timber gallows post, stone plinth, warm signal lantern & lathed bronze Grounds Bell.
 box('ashlarMoss',BELL.x-.34,.08,-BELL.y,.56,.16,.56,gameplayProps);
 box('wood',BELL.x-.34,1.26,-BELL.y,.19,2.36,.19,gameplayProps);
 box('wood',BELL.x-.02,2.36,-BELL.y,.86,.15,.18,gameplayProps);
 mesh('wood',unit,BELL.x-.18,2.14,-BELL.y,.11,.48,.12,gameplayProps,0,0,-.68);
 box('dark',BELL.x-.34,1.78,-BELL.y+.16,.18,.24,.18,gameplayProps);
 box('lamp',BELL.x-.34,1.78,-BELL.y+.17,.11,.15,.11,gameplayProps);
 cyl('metal',BELL.x,1,-BELL.y,.022,1.8,gameplayProps);
 const bell=new THREE.Group();bell.position.set(BELL.x,1.9,-BELL.y);scene.add(bell);
 mesh('brass',new THREE.ConeGeometry(.3,.45,12,1,true),0,0,0,1,1,1,bell,Math.PI,0,0);
 cyl('brass',0,.24,0,.085,.08,bell);
 mesh('dark',sphere,0,-.22,0,.055,.055,.055,bell);
 sign('GROUNDS BELL',BELL.x-.06,2.62,-BELL.y+.095,1.2,.26);box('metal',BELL.x,2.17,-BELL.y+.025,.12,.08,.12);cyl('metal',BELL.x,2.14,-BELL.y,.035,.28);
 // Interactive turf-telemetry stakes, pavilion scoreboard override, and public-road dispatch choices.
 // Parented to gameplayProps so staticParts retains its exact historical instance count.
 const stakeLeds=TELEMETRY_STAKES.map(s=>{
  const z=-s.y,face=s.x>0?-1:1;
  cyl('green',s.x,.48,z,.035,.96,gameplayProps);
  cyl('brass',s.x+face*.08,.22,z,.012,.44,gameplayProps);
  const head=mesh('dark',unit,s.x,1.0,z,.24,.05,.22,gameplayProps,.38,face>0?Math.PI/2:-Math.PI/2,0);void head;
  box('metal',s.x,.92,z,.16,.10,.16,gameplayProps);
  const label=sign('TURF TELEMETRY',s.x+face*.085,.78,z,.42,.11,'#dfd1a2','#142b26',gameplayProps);label.rotation.y=face>0?Math.PI/2:-Math.PI/2;
  const led=box('mint',s.x+face*.088,.92,z,.05,.05,.05,scene);led.userData.dynamic=true;return led;
 });
 // Championship scoreboard & PA override stanchion beside the west exit gate pier (course side).
 cyl('metal',PAVILION_OVERRIDE.x,.82,-PAVILION_OVERRIDE.y,.055,1.64,gameplayProps);
 box('dark',PAVILION_OVERRIDE.x,1.38,-PAVILION_OVERRIDE.y,.18,.48,.38,gameplayProps);
 box('metal',PAVILION_OVERRIDE.x+.095,1.38,-PAVILION_OVERRIDE.y,.02,.42,.32,gameplayProps);
 const overrideSwitch=box('red',PAVILION_OVERRIDE.x+.12,1.34,-PAVILION_OVERRIDE.y,.08,.05,.04,scene);overrideSwitch.userData.dynamic=true;
 const overrideLed=box('amber',PAVILION_OVERRIDE.x+.11,1.50,-PAVILION_OVERRIDE.y,.045,.045,.045,scene);overrideLed.userData.dynamic=true;
 {const lbl=sign('BOARD OVERRIDE\nAUDIT BROADCAST',PAVILION_OVERRIDE.x+.11,1.82,-PAVILION_OVERRIDE.y,.72,.24,'#f3e6b6','#172c27',gameplayProps);lbl.rotation.y=Math.PI/2;}
 // Public-road aftermath choices: Insurer Night-Drop Lockbox (west) & Personal Coat Bench (east).
 cyl('metal',DISPATCH_FILE.x,.62,-DISPATCH_FILE.y,.06,1.24,gameplayProps);
 box('green',DISPATCH_FILE.x,1.28,-DISPATCH_FILE.y,.52,.62,.40,gameplayProps);
 box('brass',DISPATCH_FILE.x,1.44,-DISPATCH_FILE.y+.205,.32,.05,.03,gameplayProps);
 box('metal',DISPATCH_FILE.x,1.61,-DISPATCH_FILE.y,.58,.05,.46,gameplayProps);
 {const lbl=sign('INSURER COURIER\nFILE INCIDENT RECORDS',DISPATCH_FILE.x,1.86,-DISPATCH_FILE.y,.95,.28,'#dfd1a2','#132924',gameplayProps);lbl.rotation.y=0;
  const back=sign('INSURER COURIER\nFILE INCIDENT RECORDS',DISPATCH_FILE.x,1.86,-DISPATCH_FILE.y-.02,.95,.28,'#dfd1a2','#132924',gameplayProps);back.rotation.y=Math.PI;}
 const dispatchLed=box('amber',DISPATCH_FILE.x,1.52,-DISPATCH_FILE.y+.205,.06,.06,.03,scene);dispatchLed.userData.dynamic=true;
 box('wood',DISPATCH_KEEP.x,.46,-DISPATCH_KEEP.y,1.35,.08,.48,gameplayProps);
 for(const dx of [-.52,.52])box('metal',DISPATCH_KEEP.x+dx,.23,-DISPATCH_KEEP.y,.07,.46,.42,gameplayProps);
 cyl('metal',DISPATCH_KEEP.x+.78,.65,-DISPATCH_KEEP.y,.035,1.3,gameplayProps);
 {const lbl=sign('KEEP OWN COPIES\nWALK AWAY WITH RECORDS',DISPATCH_KEEP.x+.78,1.42,-DISPATCH_KEEP.y,.98,.28,'#b3e3ce','#132924',gameplayProps);lbl.rotation.y=0;
  const back=sign('KEEP OWN COPIES\nWALK AWAY WITH RECORDS',DISPATCH_KEEP.x+.78,1.42,-DISPATCH_KEEP.y-.02,.98,.28,'#b3e3ce','#132924',gameplayProps);back.rotation.y=Math.PI;}
 const keptFolder=box('cream',DISPATCH_KEEP.x,.53,-DISPATCH_KEEP.y,.34,.04,.26,scene);keptFolder.userData.dynamic=true;
 onProgress('Planting the rough and the verges…',.42);
 const rough=createFinalCutRough(scene);
 const breakablePool=new Map(),breakableSlots=[],debrisPool=new Map();
 // Painted lamp wash for tournament props: an additive, stepped falloff from
 // the fitting above. It is an instanced breakable part, so it is wrecked with
 // the prop it lights; it is not a light and changes no lit material.
 {const size=32,data=new Uint8Array(size*size*4);
  for(let v=0;v<size;v++)for(let u=0;u<size;u++){
   const x=(u+.5)/size*2-1,y=1-(v+.5)/size,fall=Math.max(0,1-Math.hypot(x*.92,y*1.02)),edge=Math.min(1,(1-Math.abs(x))*5)*Math.min(1,(v+.5)/size*6),level=Math.floor(fall*fall*edge*7+.5)/7,o=(v*size+u)*4;
   data[o]=255*level;data[o+1]=196*level;data[o+2]=112*level;data[o+3]=255;
  }
  const washMap=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);washMap.colorSpace=THREE.SRGBColorSpace;washMap.magFilter=THREE.NearestFilter;washMap.minFilter=THREE.LinearFilter;washMap.needsUpdate=true;
  materials.propWash=new THREE.MeshBasicMaterial({map:washMap,color:'#8a7a5c',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  atlasResources.push(washMap);}
 const addBreakablePart=(propIdx,mat,geo,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{
  const key=mat+':'+geo.uuid;if(!breakablePool.has(key))breakablePool.set(key,{mat,geo,items:[]});
  const list=breakablePool.get(key).items;list.push({propIdx,x,y,z,sx,sy,sz,rx,ry,rz});
 };
 const breakables=BREAKABLES.map((b,propIdx)=>{
  const root=new THREE.Group(),intact=new THREE.Group(),debris=new THREE.Group();root.position.set(b.x,0,-b.y);root.add(intact,debris);scene.add(root);debris.visible=false;
  if(b.kind==='kiosk'){
   // False-cover wooden starter/groundsman hut: looks like solid shelter until Joe plows straight through!
   // Dressed as estate joinery in the scorer's-tent livery: cream corner
   // boards and rails, a green dado, a striped awning over a lamplit serving
   // window, a storm lantern and a players' bag under the eave. The cover
   // footprint and height are the original hut's.
   const hw=b.w/2,hd=b.d/2,part=(mat,geo,x,y,z,sx,sy,sz,rx,ry,rz)=>addBreakablePart(propIdx,mat,geo,b.x+x,y,-b.y+z,sx,sy,sz,rx,ry,rz);
   addBreakablePart(propIdx,'dark',unit,b.x,.07,-b.y,b.w+.08,.14,b.d+.08);
   for(const sx of [-1,1])for(const sz of [-1,1])addBreakablePart(propIdx,'cream',unit,b.x+sx*(b.w/2-.08),b.h*.46,-b.y+sz*(b.d/2-.08),.14,b.h*.92,.14);
   for(const side of [-1,1]){
    part('green',unit,side*(hw-.012),.42,0,.016,.56,b.d-.3);part('cream',unit,side*(hw-.01),.72,0,.02,.05,b.d-.3);
    part('cream',unit,side*(hw-.01),b.h-.36,0,.02,.06,b.d-.3);
   }
   part('green',unit,0,.42,hd-.012,b.w-.3,.56,.016);part('cream',unit,0,.72,hd-.01,b.w-.3,.05,.02);
   // Lamplit interior behind the counter: glowing back wall, shelf and tins.
   part('lamp',unit,0,1.5,-hd+.112,b.w-.5,.34,.008);part('propWash',unit,0,1.3,-hd+.12,b.w-.3,1.0,.004);
   part('wood',unit,0,1.3,-hd+.2,b.w-.5,.04,.2);
   for(let k=0;k<5;k++)part(k%2?'cream':'green',unit,-hw+.5+k*(b.w-1)/4,1.4,-hd+.2,.13,.17,.12);
   for(const sx of [-.33,.33])part('cream',unit,sx*b.w,1.42,hd-.05,.05,.78,.06);
   // Striped canvas awning on brass stays.
   for(let k=0;k<8;k++)part(k%2?'green':'cream',unit,-hw+(k+.5)*b.w/8,1.93,hd+.13,b.w/8,.03,.42,.42);
   part('cream',unit,0,1.845,hd+.325,b.w,.07,.02);
   for(const sx of [-1,1])part('brass',unit,sx*(hw-.04),1.78,hd+.15,.025,.025,.36,-.5);
   part('propWash',unit,0,1.0,hd+.004,b.w-.2,1.5,.004);
   part('brass',unit,hw-.3,1.74,hd+.06,.1,.03,.1);part('lamp',unit,hw-.3,1.67,hd+.06,.07,.11,.07);part('brass',unit,hw-.3,1.6,hd+.06,.1,.03,.1);
   // Tour bag propped on the lee side, under the roof overhang.
   part('dark',unit,-hw-.1,.45,hd-.5,.18,.78,.24,0,0,.1);part('cream',unit,-hw-.1,.6,hd-.5,.19,.12,.25,0,0,.1);
   for(const dz of [-.07,0,.07])part('brass',unit,-hw-.15,.92,hd-.5+dz,.03,.2,.03,0,0,.1);
   // Full rear timber wall, two side walls, and waist-high front counter with serving window
   addBreakablePart(propIdx,'wood',unit,b.x,b.h*.45,-b.y-b.d/2+.06,b.w-.12,b.h*.86,.09);
   for(const sx of [-1,1])addBreakablePart(propIdx,'wood',unit,b.x+sx*(b.w/2-.06),b.h*.45,-b.y,.09,b.h*.86,b.d-.16);
   addBreakablePart(propIdx,'wood',unit,b.x,.54,-b.y+b.d/2-.06,b.w-.12,.96,.09);
   addBreakablePart(propIdx,'cream',unit,b.x,1.04,-b.y+b.d/2-.02,b.w+.04,.07,.24);
   addBreakablePart(propIdx,'green',unit,b.x,b.h-.34,-b.y+b.d/2-.05,b.w-.12,.38,.09);
   addBreakablePart(propIdx,'roof',unit,b.x,b.h-.08,-b.y,b.w+.38,.14,b.d+.38);
   addBreakablePart(propIdx,'wood',unit,b.x,b.h+.05,-b.y,b.w+.42,.12,.22);
   sign(b.id==='starter-kiosk'?'18TH STARTER\nHALFWAY HUT':'GROUNDS CREW\nTOOL SHED',0,b.h-.34,b.d/2+.01,b.w-.36,.32,'#eadcb3','#142e2b',intact);
  }else if(b.kind==='crates'){
   // Tournament dressing on the crate stacks' exact cover footprint and height:
   // a laced-shut striped scorer's marquee over the south stack, and the
   // broadcast compound's road cases and hooded camera over the north one.
   const hw=b.w/2,hd=b.d/2,part=(mat,geo,x,y,z,sx,sy,sz,rx,ry,rz)=>addBreakablePart(propIdx,mat,geo,b.x+x,y,-b.y+z,sx,sy,sz,rx,ry,rz);
   if(b.id==='south-crates'){
    const eave=1.34,rise=b.h-eave-.09,slope=Math.hypot(hw,rise),pitch=Math.atan2(rise,hw);
    part('wood',unit,0,.04,0,b.w,.08,b.d);
    for(let i=0;i<10;i++){const px=-hw+(i+.5)*b.w/10,mat=i%2?'green':'cream';for(const end of [-1,1])part(mat,unit,px,.08+eave/2,end*(hd-.03),b.w/10,eave,.05);}
    for(let i=0;i<8;i++){const pz=-hd+(i+.5)*b.d/8,mat=i%2?'cream':'green';for(const side of [-1,1])part(mat,unit,side*(hw-.03),.08+eave/2,pz,.05,eave,b.d/8);}
    for(const side of [-1,1]){
     part('cream',unit,side*hw/2,eave+.06+rise/2,0,slope+.03,.05,b.d,0,0,-side*pitch);
     for(const pz of [-.62,0,.62])part('green',unit,side*hw/2,eave+.066+rise/2,pz,slope+.035,.05,.2,0,0,-side*pitch);
     for(const end of [-1,1])part('wood',unit,side*(hw-.05),.08+eave/2,end*(hd-.05),.08,eave+.02,.08);
    }
    for(const end of [-1,1]){
     for(let k=0;k<4;k++)part(k%2?'green':'cream',unit,0,eave+.08+(k+.5)*rise/4.4,end*(hd-.03),b.w*(1-(k+.6)/4.3),rise/4.4,.05);
     part('green',unit,0,eave+.02,end*(hd-.005),b.w,.15,.03);
     part('brass',cylinder,0,b.h-.07,end*(hd-.06),.035,.14,.035);
    }
    // Laced door flap, its storm lantern and the scorers' trestle outside.
    part('dark',unit,0,.74,hd-.012,.86,1.26,.02);part('cream',unit,-.2,.74,hd,.4,1.22,.02);part('cream',unit,.2,.74,hd,.4,1.22,.02);
    for(let k=0;k<5;k++)part('brass',unit,0,.3+k*.22,hd+.012,.07,.03,.012);
    part('brass',cylinder,.78,1.02,hd+.03,.045,.2,.045);part('lamp',unit,.78,1.0,hd+.035,.07,.1,.07);
    // The lantern washes the door end; the far end stays in moon shade.
    part('propWash',unit,.5,.72,hd+.046,1.9,1.5,.004);part('propWash',unit,hw+.004,.74,hd-.5,.004,1.3,1.1);
    sign('SCORER’S TENT\nCARDS · RULINGS',0,eave+.3,hd+.002,1.18,.34,'#e8dcb2','#132c28',intact);
   }else{
    const roadCase=(x,y,z,w,h,d)=>{part('dark',unit,x,y,z,w,h,d);for(const v of [-1,1]){part('metal',unit,x,y+v*(h/2-.03),z,w+.03,.05,d+.03);for(const u of [-1,1])part('metal',unit,x+u*(w/2),y,z+v*(d/2),.05,h,.05);}
     for(const u of [-.28,.28])part('brass',unit,x+u*w,y+.02,z+d/2+.018,.09,.11,.02);};
    part('dark',unit,0,.04,0,b.w,.08,b.d);
    roadCase(-.63,.5,0,1.18,.84,b.d-.14);roadCase(.63,.5,0,1.18,.84,b.d-.14);roadCase(-.12,1.27,-.04,1.92,.66,1.42);
    part('cream',unit,.52,1.02,hd-.058,.5,.14,.02);
    // Hooded field camera on its plate, with a brass cable drum beside it.
    part('metal',unit,-.34,1.62,-.02,1.0,.04,.8);part('dark',unit,-.34,1.75,-.06,.86,.22,.62);part('dark',unit,-.34,1.865,.06,.94,.03,.9);
    part('brass',cylinder,-.34,1.74,.3,.1,.16,.1,Math.PI/2);
    part('brass',cylinder,.62,1.7,.1,.18,.2,.18,0,0,Math.PI/2);
    // Crew work lamp clipped under the camera plate, washing the case fronts.
    part('brass',unit,-.6,1.57,.69,.16,.04,.07);part('lamp',unit,-.6,1.545,.69,.12,.02,.05);
    part('propWash',unit,-.2,.82,.718,2.3,1.5,.004);
    for(const [cx,cy]of [[-.63,.5],[.63,.5]]){part('cream',unit,cx,cy+.2,hd-.048,.5,.05,.008);part('cream',unit,cx-.12,cy+.08,hd-.048,.26,.04,.008);}
    part('propWash',unit,-.3,.5,hd-.04,2.2,1.0,.004);
    sign('TV COMPOUND · LIVE 18\nCABLES · KEEP CLEAR',-.12,1.27,.675,1.5,.36,'#e8dcb2','#132c28',intact);
   }
  }else if(b.kind==='wall-board'){
   // Full-height championship leaderboard / marshal privacy wall
   for(const sx of [-b.w*.42,b.w*.42]){
    addBreakablePart(propIdx,'wood',unit,b.x+sx,.07,-b.y,.24,.14,b.d);
    addBreakablePart(propIdx,'wood',unit,b.x+sx,b.h/2,-b.y,.12,b.h,.12);
    addBreakablePart(propIdx,'brass',unit,b.x+sx,b.h+.04,-b.y,.15,.06,.15);
   }
   addBreakablePart(propIdx,'green',unit,b.x,b.h*.54,-b.y,b.w-.12,b.h*.82,.14);
   addBreakablePart(propIdx,'wood',unit,b.x,b.h-.05,-b.y,b.w+.16,.11,.36);
   const wallLbl=b.id==='marshal-booth'?'18TH GREEN · MARSHAL\nQUIET PLEASE':'INVITATIONAL\nLEADERBOARD';
   const frontLbl=sign(wallLbl,0,b.h*.58,.085,b.w-.36,b.h*.56,'#e8dcb2','#132c28',intact);
   const backLbl=sign(wallLbl,0,b.h*.58,-.085,b.w-.36,b.h*.56,'#e8dcb2','#132c28',intact);backLbl.rotation.y=Math.PI;
   if(b.id==='sponsor-wall-east')for(const face of [frontLbl,backLbl])face.userData.paint(paintLeaderboard);
   // Brass picture light along the playing side only: that face glows, the
   // back of the board stays dark against the floodlit turf.
   addBreakablePart(propIdx,'brass',unit,b.x,b.h-.15,-b.y+.2,b.w-.5,.035,.06);
   addBreakablePart(propIdx,'lamp',unit,b.x,b.h-.172,-b.y+.2,b.w-.6,.012,.04);
   for(const sx of [-.3,.3])addBreakablePart(propIdx,'brass',unit,b.x+sx*b.w,b.h-.14,-b.y+.13,.025,.025,.14);
   addBreakablePart(propIdx,'propWash',unit,b.x,b.h*.5,-b.y+.1,b.w-.2,b.h*.84,.004);
  }else if(b.kind==='hedge'){
   // Timber planter box + thick clipped topiary boxwood screen
   addBreakablePart(propIdx,'wood',unit,b.x,.26,-b.y,b.w,.52,b.d);
   addBreakablePart(propIdx,'dark',unit,b.x,.48,-b.y,b.w+.06,.06,b.d+.06);
   addBreakablePart(propIdx,'moss',unit,b.x,1.08,-b.y,b.w-.14,1.16,b.d-.14);
   addBreakablePart(propIdx,'green',unit,b.x,1.72,-b.y,b.w-.36,.38,b.d-.28);
  }else if(b.kind==='fence'){
   // White championship timber rail run
   for(const fx of [-1.5,-.5,.5,1.5]){
    addBreakablePart(propIdx,'cream',unit,b.x+fx*(b.w/3.2),b.h/2,-b.y,.11,b.h,.11);
    addBreakablePart(propIdx,'brass',unit,b.x+fx*(b.w/3.2),b.h+.03,-b.y,.13,.05,.13);
   }
   for(const fy of [.42,.82,1.2])addBreakablePart(propIdx,'cream',unit,b.x,fy,-b.y,b.w,.09,.05);
  }else if(b.kind==='board'){
   for(const x of [-b.w*.4,b.w*.4]){addBreakablePart(propIdx,'wood',unit,b.x+x,b.h/2,-b.y,.11,b.h,.11);addBreakablePart(propIdx,'wood',unit,b.x+x,.06,-b.y,.22,.12,b.d);}
   addBreakablePart(propIdx,'green',unit,b.x,b.h*.64,-b.y,b.w,b.h*.68,.13);sign('FINAL REVIEW\nSTAGE CHECK',0,b.h*.64,.075,b.w-.16,b.h*.54,'#e2d6ac','#142e2b',intact);
  }else{
   const top=b.kind==='table'?.85:.5;addBreakablePart(propIdx,'wood',unit,b.x,top,-b.y,b.w,.12,b.d);
   for(const x of [-b.w*.4,b.w*.4])for(const z of [-b.d*.35,b.d*.35])addBreakablePart(propIdx,'metal',unit,b.x+x,top/2,-b.y+z,.09,top,.09);
   if(b.kind==='bench')addBreakablePart(propIdx,'wood',unit,b.x,.9,-b.y-b.d*.4,b.w,.35,.1);
   else{addBreakablePart(propIdx,'cream',unit,b.x+.35,.99,-b.y+.1,.5,.12,.35);addBreakablePart(propIdx,'brass',cylinder,b.x-.45,1.05,-b.y-.15,.09,.28,.09);}
  }
  const nPieces=b.cover?14:8,debrisMat=i=>b.kind==='hedge'?(i%2?'moss':'wood'):b.kind==='fence'?'cream':i%4===0?'green':i%3?'wood':'metal';
  for(let i=0;i<nPieces;i++){
   const dm=debrisMat(i);if(!debrisPool.has(dm))debrisPool.set(dm,[]);
   debrisPool.get(dm).push({propIdx,pieceIdx:i,sx:b.w*(i%3?.34:.12),sy:.085,sz:Math.max(.22,b.d*.28)});
  }
  return {data:b,intact,debris};
 });
 for(const {mat,geo,items}of breakablePool.values()){
  const m=new THREE.InstancedMesh(geo,materials[mat],items.length);m.name='FinalCutBreakable-'+mat;
  m.castShadow=!software&&['wood','metal','green'].includes(mat);
  items.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(p.rx,p.ry,p.rz);dummy.scale.set(p.sx,p.sy,p.sz);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);});
  m.computeBoundingSphere();m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m);atlasResources.push(m);
  breakableSlots.push({mesh:m,items});
 }
 const debrisSlots=[];
 for(const [mat,items]of debrisPool){
  const m=new THREE.InstancedMesh(unit,materials[mat],items.length);m.name='FinalCutDebris-'+mat;
  m.frustumCulled=false;m.visible=false;m.updateMatrix();m.matrixAutoUpdate=false;
  dummy.position.set(0,-10,0);dummy.rotation.set(0,0,0);dummy.scale.set(0,0,0);dummy.updateMatrix();
  for(let i=0;i<items.length;i++)m.setMatrixAt(i,dummy.matrix);
  scene.add(m);atlasResources.push(m);
  debrisSlots.push({mesh:m,items});
 }
 let lastBrokenMask=0,debrisSettledMask=0,debrisOwner=null;
 // Await the already-loaded atlas canvas before baking per-spray atlas UVs.
 Art.texture('rough-cut-needle-sprays-v1');await Promise.resolve();
 const landscape=createFinalCutLandscape(scene);
 await yieldPreparation();
 Art.texture('rough-cut-verge-atlas-v1');await Promise.resolve();
 const verges=createFinalCutVerges(scene,{materials});
 await yieldPreparation();
 const clubhouse=createFinalCutClubhouse(scene);
 await yieldPreparation();
 const pathways=createFinalCutPathways(scene,materials,clubhouse);
 // Index compaction saves software vertex work; hardware is faster with the
 // original static buffer. Both tiers retain identical plants and animation.
 const ambushReeds=createAmbushReeds(scene,{cull:software});
 await yieldPreparation();
 // Fixed painted signs share one lit atlas and
 // draw. Mutable scoreboard/record/furniture signs keep their own parents.
 const estateDetail=buildFinalCutEstateDetail({box,cyl,mesh,unit,cylinder,sign});
 const fairwayDetail=createFinalCutFairwayDetail(scene,{box,cyl,sign});
 materials.refugeDamp=materials.moss.clone();materials.refugeDamp.opacity=.36;materials.refugeDamp.transparent=true;materials.refugeDamp.depthWrite=false;materials.refugeDamp.onBeforeCompile=materials.moss.onBeforeCompile;materials.refugeDamp.customProgramCacheKey=()=>materials.moss.customProgramCacheKey()+'-damp';
 const refugeInteriors=buildFinalCutRefugeInteriors({mesh,unit,cylinder});
 // Backing plates and corner fasteners follow each sign's actual final
 // orientation, including side-facing entrance labels; roof stencils stay paint.
 scene.updateMatrixWorld(true);
 const mountPoint=new THREE.Vector3();let mountedSigns=0;
 for(const {mesh:m}of staticSigns){if(m.userData.dynamic||m.userData.decal)continue;const {width:w,height:h}=m.geometry.parameters;
  mountPoint.set(0,0,-.027).applyMatrix4(m.matrixWorld);mesh('metal',unit,mountPoint.x,mountPoint.y,mountPoint.z,w+.025,h+.025,.035,null,m.rotation.x,m.rotation.y,m.rotation.z);
  for(const side of [-1,1])for(const end of [-1,1]){mountPoint.set(side*w*.47,end*h*.35,.007).applyMatrix4(m.matrixWorld);const size=Math.min(.025,h*.08);mesh('brass',unit,mountPoint.x,mountPoint.y,mountPoint.z,size,size,.012,null,m.rotation.x,m.rotation.y,m.rotation.z);}mountedSigns++;
 }
 // A mutable scene-root sign bypasses atlas baking, so retain its original
 // texture and materials for disposal just like parented scoreboard signs.
 for(const {mesh:m}of staticSigns)if(m.userData.dynamic)atlasResources.push(m.material.map,m.material,m.children[0].material);
 const labels=staticSigns.filter(s=>!s.mesh.userData.dynamic),maxTexture=gl.getParameter(gl.MAX_TEXTURE_SIZE),pad=2,backH=64;
 const maxLabelW=labels.reduce((m,s)=>Math.max(m,s.canvas.width+pad*2),512);
 const targetWidth=Math.min(maxTexture,Math.max(maxLabelW,Math.min(2048,maxTexture)));
 const sortedLabels=[...labels].sort((a,b)=>(b.canvas.height-a.canvas.height)||(b.canvas.width-a.canvas.width));
 const rows=[];let shelfX=0,shelfY=0,shelfH=0,usedWidth=512;
 for(const s of sortedLabels){
  const pw=s.canvas.width+pad*2,ph=s.canvas.height+pad*2;
  if(shelfX>0&&shelfX+pw>targetWidth){shelfY+=shelfH;shelfX=0;shelfH=0;}
  rows.push({...s,x:shelfX+pad,y:shelfY+pad});
  shelfX+=pw;if(shelfX>usedWidth)usedWidth=shelfX;if(ph>shelfH)shelfH=ph;
 }
 const atlasHeight=shelfY+shelfH;
 if(rows.length&&usedWidth<=maxTexture&&atlasHeight+backH<=maxTexture){
  const backY=atlasHeight;
  const atlas=document.createElement('canvas');atlas.width=usedWidth;atlas.height=atlasHeight+backH;const ctx=atlas.getContext('2d'),positions=[],uvs=[],indices=[],point=new THREE.Vector3();scene.updateMatrixWorld(true);
  // Weathered painted timber-and-steel backing swatch so sign backs never appear as blank green cards.
  ctx.fillStyle='#1d2824';ctx.fillRect(0,backY,512,backH);
  ctx.fillStyle='#2b3833';ctx.fillRect(6,backY+5,500,backH-10);
  for(let py=backY+8;py<backY+backH-8;py+=12){ctx.fillStyle='#23302b';ctx.fillRect(8,py,496,2);}
  ctx.fillStyle='#5c6b66';ctx.fillRect(10,backY+14,492,6);ctx.fillRect(10,backY+backH-20,492,6);
  for(const bx of [28,160,352,484])for(const by of [backY+15,backY+backH-19]){ctx.fillStyle='#b59f67';ctx.fillRect(bx,by,4,4);}
  for(const s of rows){
   const sw=s.canvas.width,sh=s.canvas.height;
   ctx.drawImage(s.canvas,s.x,s.y);
   // 1px border extrusion inside the gutter prevents mip bleed across adjacent tiles.
   ctx.drawImage(s.canvas,0,0,sw,1,s.x,s.y-1,sw,1);
   ctx.drawImage(s.canvas,0,sh-1,sw,1,s.x,s.y+sh,sw,1);
   ctx.drawImage(s.canvas,0,0,1,sh,s.x-1,s.y,1,sh);
   ctx.drawImage(s.canvas,sw-1,0,1,sh,s.x+sw,s.y,1,sh);
   for(const [face,back]of [[s.mesh,false],[s.mesh.children[0],true]]){const pos=face.geometry.getAttribute('position'),uv=face.geometry.getAttribute('uv'),offset=positions.length/3;for(let i=0;i<pos.count;i++){point.fromBufferAttribute(pos,i).applyMatrix4(face.matrixWorld);positions.push(point.x,point.y,point.z);uvs.push(back?(4+uv.getX(i)*504)/atlas.width:(s.x+uv.getX(i)*(sw-1)+.5)/atlas.width,1-(back?(backY+4+(1-uv.getY(i))*(backH-8))/atlas.height:(s.y+(1-uv.getY(i))*(sh-1)+.5)/atlas.height));}for(const i of face.geometry.index.array)indices.push(offset+i);}
   scene.remove(s.mesh);s.mesh.material.map.dispose();s.mesh.material.dispose();s.mesh.children[0].material.dispose();s.mesh.geometry.dispose();
  }
  const texture=new THREE.CanvasTexture(atlas);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();const signs=new THREE.Mesh(geometry,finalCutSignMaterial(texture));signs.name='StaticSignAtlas';scene.add(signs);atlasResources.push(texture,signs.material);
 }
 // Static scenery keeps every original instance, but software submits only
 // the spatial batches intersecting each camera/light. Hardware retains the
 // larger batches. Shared geometry/materials and authored transforms agree.
 const staticMeshes=[],masonryBatching={spatial:software,cellSize:software?16:0,batches:0,instances:0},staticBatching={spatial:software,cellSize:software?16:0,batches:0,instances:0};
 for(const {mat,geo,items:sourceItems}of staticParts.values()){
  // Keep the overlapping metal box/cylinder batches in their original order:
  // spatial sorting otherwise changes the winner at coincident rail fittings.
  const masonry=mat.startsWith('ashlar')||mat==='coping',spatial=software&&mat!=='metal',bins=new Map();
  for(const p of sourceItems){const key=spatial?Math.floor(p.x/16)+','+Math.floor(p.z/16):'all';if(!bins.has(key))bins.set(key,[]);bins.get(key).push(p);}
  for(const [cell,items]of bins){
   const m=new THREE.InstancedMesh(geo,materials[mat],items.length);m.name='FinalCutStatic-'+mat+'-'+cell;
   if(mat==='grass'||mat==='stripe')m.renderOrder=2;
   m.castShadow=['stone','ashlar','ashlarWarm','ashlarDark','ashlarMoss','coping','mortar','green','wood','metal','roof','slate','path'].includes(mat);items.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.sx,p.sy,p.sz);dummy.rotation.set(p.rx,p.ry,p.rz);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);if(p.walkingSurface)walkingSurfaces.push({mesh:m,index:i,id:p.walkingSurface});});m.computeBoundingSphere();scene.add(m);staticMeshes.push(m);
   if(masonry){masonryBatching.batches++;masonryBatching.instances+=items.length;}
   staticBatching.batches++;staticBatching.instances+=items.length;
  }
 }
 onProgress('Preparing Joe and the tournament rig…',.58);
 const rig=new THREE.Group();scene.add(rig);const body=new THREE.Group();rig.add(body);
 const contactMeshes=[],audit=(id,m,instance=null)=>{contactMeshes.push({id,mesh:m,parent:m.parent,instance});return m;};
 const machineMaterial=createMachineFinishMaterial();
 const engine=createFinalCutEngine(body,audit,machineMaterial),bodywork=createFinalCutBodywork(body,audit,machineMaterial),lamps=createFinalCutLamps(materials,audit,machineMaterial);
 lamps.addHeadlamps(body);
 for(const b of RIG_BODY)if(!b.id.startsWith('headlamp-')&&!engine.addPart(b)&&!bodywork.addPart(b))audit(b.id,box(b.material,b.side,b.height,-b.forward,b.w,b.h,b.d,body));
 const tires=createFinalCutTires(RIG_WHEELS[0]);
 const wheels=[];for(const spec of RIG_WHEELS){const w=new THREE.Group();w.position.set(spec.side,spec.height,-spec.forward);body.add(w);tires.add(w,spec.id,audit);wheels.push(w);}
 const cab=new THREE.Group();cab.position.set(0,.8,-.1);body.add(cab);box('green',0,.45,0,2.2,.15,1.8,cab);
 const seatMeshes=[];for(const [name,spec]of [['seat',CAB.seat],['seatBack',CAB.seatBack],['seatSupport',CAB.seatSupport]]){const m=box(name==='seatSupport'?'metal':'dark',spec.x,spec.y,spec.z,spec.w,spec.h,spec.d,body);m.rotation.x=spec.tilt||0;seatMeshes.push({name,mesh:m,spec});}
 for(const x of [-1,1])for(const z of [-.9,1.05])box('metal',x,1.65,z,.08,2.3,.08,cab);const cabFixture=lamps.addCab(cab),cabLighting=createCabLighting(body,cabFixture,audit,{software,sharedMaterial:machineMaterial});
 const steering=new THREE.Group();steering.position.set(CAB.wheel.x,CAB.wheel.y,CAB.wheel.z);steering.rotation.x=CAB.wheel.tilt;body.add(steering);
 const wheelRim=new THREE.Mesh(new THREE.TorusGeometry(CAB.wheel.radius,.035,5,12),materials.dark);steering.add(wheelRim);
 mesh('dark',cylinder,0,0,-.012,.058,.052,.058,steering,Math.PI/2,0,0);
 mesh('brass',cylinder,0,0,.020,.020,.016,.020,steering,Math.PI/2,0,0);
 for(const angle of [0,Math.PI*2/3,Math.PI*4/3]){const spoke=box('metal',Math.sin(angle)*.11,Math.cos(angle)*.11,0,.025,.22,.035,steering);spoke.rotation.z=-angle;}
 // Angled steering column exits forward toward the front floor housing, staying well clear of Joe's thighs.
 const colAngle=Math.PI/2+CAB.wheel.tilt;
 mesh('dark',cylinder,CAB.wheel.x,1.98,-.18,.048,.28,.048,body,colAngle,0,0);
 mesh('metal',cylinder,CAB.wheel.x,1.89,-.33,.033,.66,.033,body,colAngle,0,0);
 mesh('metal',cylinder,CAB.wheel.x,1.52,-.61,.046,.38,.046,body,.14,0,0);
 box('dark',CAB.wheel.x,1.36,-.64,.16,.08,.18,body);
 const cutControl=new THREE.Group();cutControl.position.set(CAB.lever.x,CAB.lever.y,CAB.lever.z);body.add(cutControl);cyl('metal',0,CAB.lever.length/2,0,.025,CAB.lever.length,cutControl);box('brass',0,CAB.lever.length,0,.11,.07,.08,cutControl);
 const machinery=createFinalCutMachinery(audit);
 const centerReel=machinery.addReel('reel-0',body,0,RIG_BANK.reelHeight,-RIG_BANK.reelForward,RIG_BANK.hinge*2);
 const wings=[];for(const side of [-1,1]){
  const wing=new THREE.Group();wing.position.set(side*RIG_BANK.hinge,RIG_BANK.height,-RIG_BANK.forward);body.add(wing);
  let reel;for(const p of RIG_WING_PARTS){if(p.id==='reel')reel=machinery.addReel(wingPartId(p,side),wing,side*p.side,p.height,-p.forward,p.w);else if(p.id==='lamp')lamps.add(wing,{...p,side:side*p.side},'wingLamp',0,wingPartId(p,side));else if(!bodywork.addWingPart(p,side,wing,wingPartId(p,side)))audit(wingPartId(p,side),box(p.material,side*p.side,p.height,-p.forward,p.w,p.h,p.d,wing));}
  wings.push({wing,reel,side});
 }
 // Jagged sheared hinge knuckle & torn hydraulic hose stubs revealed when a wing breaks off.
 const tornWingStubs=[-1,1].map(side=>{
  const g=new THREE.Group();g.position.set(side*RIG_BANK.hinge,RIG_BANK.height,-RIG_BANK.forward);g.visible=false;body.add(g);
  mesh('dark',unit,side*.08,.04,0,.22,.22,.56,g,0,0,side*-.22);
  mesh('metal',unit,side*.19,.08,-.08,.26,.11,.24,g,.18,side*.24,side*-.38);
  mesh('metal',cylinder,side*.22,.16,.14,.036,.38,.036,g,.42,0,side*-.68);
  mesh('brass',cylinder,side*.31,.06,.22,.028,.06,.028,g,0,0,Math.PI/2);
  mesh('dark',cylinder,side*.18,-.14,-.18,.024,.36,.024,g,.35,0,side*.45);
  return g;
 });
 const hydraulics=createFinalCutHydraulics(body,materials,audit);
 const boss=createFinalCutBoss(body,wings,wheels,machineMaterial);
 const headlights=createFinalCutHeadlights(renderer,body,{software});
 onProgress('Preparing Joe and the tournament rig…',.68);
 const gltf=await riderAsset,rider=gltf.scene;
 rider.traverse(o=>{if(o.name==='MowerRigidBody'||o.name.startsWith('Wheel'))o.visible=false;if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}});
 const joeFinish=await finishFinalCutJoe(rider);joeFinish.prepare(renderer);
 rider.position.set(0,1.05,.05);body.add(rider);
 const joeActor=createFinalCutJoe(rider,gltf.animations,scene,body,steering,cutControl);
 const actorCulling=createFinalCutActorCulling(rider);actorCulling.update();
 for(const sign of [-1,1]){box('metal',sign*1.48,1.75,.2,.055,1.25,.055,body);box('metal',sign*1.4,1.3,.15,.22,.055,.15,body);}
 const aimMaterials={clear:new THREE.MeshBasicMaterial({color:'#9be6d1',depthTest:false,depthWrite:false}),blocked:new THREE.MeshBasicMaterial({color:'#ffbd63',depthTest:false,depthWrite:false}),recovery:new THREE.MeshBasicMaterial({color:'#d5ddc3',depthTest:false,depthWrite:false})};
 atlasResources.push(...Object.values(aimMaterials));
 const ballGeometry=new THREE.SphereGeometry(1,8,4),ballMeshes=new THREE.InstancedMesh(ballGeometry,materials.white,MAX_WORLD_BALLS),ballRings=new THREE.InstancedMesh(new THREE.TorusGeometry(.18,.012,3,20),aimMaterials.recovery,MAX_WORLD_BALLS),aimDots=new THREE.InstancedMesh(ballGeometry,materials.mint,80),aimTarget=new THREE.Mesh(new THREE.TorusGeometry(.32,.025,4,24),aimMaterials.clear);
 for(const m of [ballMeshes,ballRings,aimDots,aimTarget]){scene.add(m);m.visible=false;m.frustumCulled=false;}aimTarget.renderOrder=8;ballRings.renderOrder=7;
 // Airborne cuttings are short individual blades, independent of the rooted
 // rough atlas. Reusing standing plants here would launch entire grass clumps.
 const clippingGeometry=new THREE.BufferGeometry();
 clippingGeometry.setAttribute('position',new THREE.Float32BufferAttribute([-.035,0,0,.035,0,0,.018,.32,.025,-.008,.49,.06],3));
 clippingGeometry.setIndex([0,1,2,0,2,3]);clippingGeometry.computeVertexNormals();
 const clippingMaterial=new THREE.MeshLambertMaterial({color:'#829052',side:THREE.DoubleSide});
 const clippings=new THREE.InstancedMesh(clippingGeometry,clippingMaterial,72);clippings.frustumCulled=false;scene.add(clippings);clippings.visible=false;
 // Beams, haze, glows, bunting and thrown cuttings: unlit meshes, no lights.
 const staging=createFinalCutAtmosphere(scene,body,{clippingGeometry,clippingMaterial,lite:software}),cameraCues=createFinalCutCameraCues();
 // Painted floodlight shadows are a GPU-tier nicety; the software tier keeps its draw budget.
 const floodShadows=software?null:createFinalCutFloodShadows(scene);
 // Rigid details retain their animated parent (wheel, wing, gate, lever).
 // Batch only siblings sharing geometry/material; independent reels and
 // breaking fragments remain individually animated.
 const parents=[];scene.traverse(o=>{if(o.children.length)parents.push(o);});
 for(const parent of parents){const batches=new Map();for(const m of [...parent.children]){if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||m.userData.dynamic||![unit,cylinder].includes(m.geometry)||Array.isArray(m.material))continue;const key=m.geometry.uuid+':'+m.material.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(m);}for(const parts of batches.values()){if(parts.length<2)continue;const batched=new THREE.InstancedMesh(parts[0].geometry,parts[0].material,parts.length);parts.forEach((m,i)=>{m.updateMatrix();batched.setMatrixAt(i,m.matrix);parent.remove(m);});batched.computeBoundingSphere();parent.add(batched);}}
 // Moths, mist, glints, contact particles and the chipping club: two draws.
 const effects=createFinalCutEffects(scene,camera,{lite:software});
 // Presentation springs and the active quality preset. View state only.
 const settle={run:null,time:0,lever:0,leverSpeed:0},quality={shadows:true,effects:true,viewScale:1,resolution:1,finish:software?'off':'high'},photoEuler=new THREE.Euler(0,0,0,'YXZ'),bankNow=[1,1,1,1],moonAt={x:NaN,z:NaN,frame:0,redraws:0,rigPose:'',wasInMoon:false,joeKey:''};
 const overshoot=g=>{const u=clamp(g,0,1)-1;return 1+2.2*u*u*u+1.2*u*u;};
 function setQuality(preset){
  Object.assign(quality,{shadows:!!preset.shadows,effects:!!preset.effects,viewScale:clamp(preset.viewScale||1,.5,1),resolution:clamp(preset.resolution||1,.5,1),finish:software?'off':preset.finish});
  finish.setLevel(quality.finish);effects.setEnabled(quality.effects);
  // Shadows keep their slot in every shader (no recompile): they are faded
  // out and no longer redrawn.
  for(const light of [moonlight,...headlights.lights])light.shadow.intensity=quality.shadows?1:0;
  scene.fog.far=42+96*quality.viewScale;camera.far=Math.max(110,180*quality.viewScale);
 }
 let renderQuality=finalCutRenderSize(1,1,{software}),backgroundDraws=0,backgroundTriangles=0,sceneDraws=0,sceneTriangles=0,grainOn=true;
 let width=0,height=0,lastRun=null,frameMs=0,lastBoard='',lastNorthBoard='',lastWonBoard='',lastFov=0,lastAspect=0,lastFar=0,hadViewOffset=false;
 let clientW=canvas.clientWidth||1280,clientH=canvas.clientHeight||720;
 const syncClientSize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(w>0)clientW=w;if(h>0)clientH=h;};
 const resizeObserver=typeof ResizeObserver!=='undefined'?new ResizeObserver(syncClientSize):null;
 resizeObserver?.observe(canvas);addEventListener('resize',syncClientSize);
 let fence=null,submittedFrames=0,skippedFrames=0;
 function poll(){
  if(!fence)return false;
  const status=gl.clientWaitSync(fence,0,0);
  if(status===gl.TIMEOUT_EXPIRED)return true;
  gl.deleteSync(fence);fence=null;
  if(status===gl.WAIT_FAILED)throw Error('Final Cut rendering fence failed');
  return false;
 }
 async function whenPresented(){while(poll())await new Promise(resolve=>setTimeout(resolve,4));}
 // Keep a light's cached shadow while its entire finite influence is outside
 // the view. Light counts stay stable, avoiding shader recompilation on turns.
 const shadowFrustum=new THREE.Frustum(),shadowProjection=new THREE.Matrix4(),shadowBounds=new THREE.Sphere(),shadowLights=[];
 scene.traverse(o=>{if(o.isSpotLight&&o.castShadow&&o.distance>0)shadowLights.push(o);});
 const offscreenShadows=new Set();
 scene.traverse(o=>{if(o.isMesh){const mats=Array.isArray(o.material)?o.material:[o.material];o.receiveShadow=mats.some(m=>m.isMeshLambertMaterial);}});
 // Software retains architectural occlusion; tiny machinery self-shadows are
 // reserved for hardware. Neither tier changes the threat or sight rules.
 for(const root of [...(software?[]:[rig]),accessGate,exitGate])root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.visible&&!o.material.isShaderMaterial&&![materials.lamp,materials.headLamp,materials.wingLamp].includes(o.material))o.castShadow=true;});
 // Merge rigid child meshes sharing a material on body and each wing into a
 // single draw call while keeping every original mesh in place for raycasts,
 // contact audits and diagnostic visibility toggles.
 const refreshRigidBatches=[];
 {function batchRigidGroup(parent,skipSet){
   parent.updateMatrixWorld(true);const inv=parent.matrixWorld.clone().invert(),buckets=new Map(),xform=new THREE.Matrix4();
   (function walk(node){for(const child of node.children){if(skipSet.has(child))continue;if(child.isMesh&&!child.isInstancedMesh&&!child.isSkinnedMesh&&!child.userData.dynamic&&!Array.isArray(child.material)&&!child.material.isShaderMaterial&&child.geometry?.index){const key=child.material.uuid+':'+(child.castShadow?1:0)+':'+(child.receiveShadow?1:0);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(child);}if(child.children.length)walk(child);}})(parent);
   for(const parts of buckets.values()){if(parts.length<2)continue;
    const attrs=Object.keys(parts[0].geometry.attributes).filter(a=>parts.every(m=>m.geometry.attributes[a]?.itemSize===parts[0].geometry.attributes[a].itemSize));
    const geos=parts.map(m=>{const g=new THREE.BufferGeometry();for(const a of attrs)g.setAttribute(a,m.geometry.attributes[a].clone());g.setIndex(m.geometry.index.clone());xform.multiplyMatrices(inv,m.matrixWorld);g.applyMatrix4(xform);return g;});
    const merged=mergeGeometries(geos,false);geos.forEach(g=>g.dispose());merged.computeBoundingSphere();
    const batch=new THREE.Mesh(merged,parts[0].material);batch.name='RigidBatch';batch.castShadow=parts[0].castShadow;batch.receiveShadow=parts[0].receiveShadow;batch.raycast=()=>{};
    const defaultShadows=parts.map(m=>m.castShadow);
    let normalState=true;
    refreshRigidBatches.push(()=>{if(!parent.visible)return;normalState=true;for(let i=0;i<parts.length;i++){const m=parts[i];if(!m.visible||(m.parent&&!m.parent.visible)||m.castShadow!==defaultShadows[i]){normalState=false;break;}}});
    const batchCull=batch.intersectsFrustum;batch.intersectsFrustum=function(frustum){return normalState&&batchCull.call(this,frustum);};
    for(const m of parts){const origCull=m.intersectsFrustum;m.intersectsFrustum=function(frustum){return !normalState&&origCull.call(this,frustum);};}
    parent.add(batch);
   }
  }
  batchRigidGroup(body,new Set([rider,steering,cutControl,...wheels,...wings.map(w=>w.wing),...tornWingStubs,...engine.fans]));
  const gearSet=new Set(boss.gears);for(const w of wings)batchRigidGroup(w.wing,gearSet);
 }
 // Fixed scenery never moves after it is built: compose its matrices once
 // instead of on every frame's scene update.
 for(const o of scene.children)if(/^(FinalCutStatic-|FinalCutTree|FinalCutVerge-|FinalCutPathways-|FinalCutWaterfront-|FinalCutClubhouse|FinalCutFairway|AmbushReedScreens$|StaticSignAtlas$|ChampionshipCourseContour$|Equipment-apron-worklight$|FinalCutPumpInstruments$)/.test(o.name))freezeStaticTransforms(o);
 // Hardware draws whole-course batches for the view; shadow maps (and the
 // camera, for the reeds) use culled copies of them (final-cut-shadow-proxies.js).
 const shadowProxies=software?null:createShadowProxies(THREE,{scene,renderer,camera,moonlight,viewCell:20});
 if(shadowProxies){for(const m of staticMeshes)shadowProxies.instanced(m);const reeds=scene.getObjectByName('AmbushReedScreens');if(reeds&&reeds.onBeforeShadow===THREE.Mesh.prototype.onBeforeShadow)shadowProxies.indexed(reeds,{pivot:'reedRoot',view:true,margin:box=>new THREE.Vector3(3.1,box.max.y*.12+.01,2.56)});shadowProxies.finish();}
 await yieldPreparation();
 onProgress('Preparing lamps, water and shadows…',.8);
 const riderSkip=new Set(),riderHidden=[],proxySkip=new Set();
 const shadowProxyRoot=scene.getObjectByName('FinalCutShadowProxies');if(shadowProxyRoot)shadowProxyRoot.traverse(o=>proxySkip.add(o));
 rider.traverse(o=>{riderSkip.add(o);if(!o.isLight&&!o.visible)riderHidden.push([o,o.visible,o.frustumCulled]);});
 const warmHidden=[],warmDescendants=[];scene.traverse(o=>{if(!riderSkip.has(o)&&!proxySkip.has(o)&&!o.isLight&&!o.visible){warmHidden.push(o);o.traverse(c=>{if(c!==o&&c.isMesh)warmDescendants.push([c,c.frustumCulled]);});}});
 const savedVis=warmHidden.map(o=>o.visible),savedCull=warmHidden.map(o=>o.frustumCulled),savedCnt=warmHidden.map(o=>o.isInstancedMesh?o.count:0);
 const savedFxCount=effects.mesh.geometry.instanceCount,savedClubVis=effects.club.visible,savedReachVis=effects.reach.visible;
 warmHidden.forEach(o=>{o.visible=true;if(o.isMesh)o.frustumCulled=false;if(o.isInstancedMesh)o.count=Math.max(1,o.instanceMatrix?.count||1);});
 effects.mesh.geometry.instanceCount=Math.max(1,savedFxCount);effects.club.visible=true;effects.reach.visible=true;
 for(const [c]of warmDescendants)c.frustumCulled=false;
 for(const [o]of riderHidden){o.visible=true;if(o.isMesh)o.frustumCulled=false;}
 try{
  await prepareScenePrograms(renderer,backdrop.scene,backdrop.camera,backdrop.scene,{maxPerBatch:8,maxInFlight:3,budgetMs:8});
  await prepareScenePrograms(renderer,scene,camera,scene,{maxPerBatch:8,maxInFlight:3,budgetMs:8});
  await renderer.compileAsync(backdrop.scene,backdrop.camera);
  await renderer.compileAsync(scene,camera);
 }finally{
  for(const [o,vis,culled]of riderHidden){o.visible=vis;if(o.isMesh)o.frustumCulled=culled;}
 }
 onProgress('Preparing moving light and shelter shadows…',.9);
 syncClientSize();const initW=clientW,initH=clientH;
 renderQuality=finalCutRenderSize(initW,initH,{tier:initialTier||visualTier(readRecord(VISUAL_KEY).tier),resolution:(Number.isFinite(initialResolution)?initialResolution:1)*(initialQuality?.resolution||1),software});
 width=renderQuality.width;height=renderQuality.height;renderer.setSize(width,height,false);camera.aspect=initW/Math.max(1,initH);camera.updateProjectionMatrix();
 for(const light of headlights.lights)light.shadow.needsUpdate=true;
 const warmVp=renderer.getViewport(new THREE.Vector4()),warmScissor=renderer.getScissor(new THREE.Vector4()),warmScissorTest=renderer.getScissorTest();
 // Warm all 8 compass sightlines, world-parented boarding Joe + cab Joe, and every
 // hidden gameplay shader/VAO during loading so live phase transitions never hitch.
 try{
  renderer.setViewport(0,0,1,1);renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
  rig.position.set(24.6,0,-26);rig.rotation.y=Math.PI/2;rig.updateMatrixWorld(true);
  const warmFeet=[{x:25.05,y:23.92,height:.12,yaw:-Math.PI/2,step:null},{x:25.05,y:24.14,height:.12,yaw:-Math.PI/2,step:null}];
  const warmBase={won:false,time:0,stage:0,ending:{age:0,joe:{phase:'cab'}},rig:{x:24.6,y:26,yaw:-Math.PI/2,deployment:0,phase:'waiting',age:0,speed:0,steering:0}};
  joeActor.update({...warmBase,arrival:{age:1,joe:{phase:'walk',x:25.05,y:20,yaw:0,walk:.4,speed:1.6,settle:0,climb:0,feet:warmFeet}}},false);
  joeActor.update({...warmBase,arrival:{age:9.5,joe:{phase:'board',x:25.05,y:23.92,yaw:-Math.PI/2,walk:10,speed:0,climb:.35,feet:warmFeet}}},false);
  actorCulling.update();
  // Pre-compile every orthographic AND perspective shadow-casting MeshDepthMaterial
  // and upload every spatial shadow/view proxy VBO during loading so entering a
  // new fairway cell never triggers mid-frame gl.bufferData / VAO creation stalls.
  if(!software){
   const viewProxyRoot=scene.getObjectByName('FinalCutViewProxies'),proxyCullSaved=[];
   for(const root of [shadowProxyRoot,viewProxyRoot])if(root)root.traverse(o=>{if(o.isMesh){proxyCullSaved.push([o,o.frustumCulled]);o.frustumCulled=false;}});
   try{
    for(const [wi,[wx,wz]]of [[0,-18],[12,-45],[0,-84]].entries()){
     moonlight.target.position.set(wx,0,wz);moonlight.position.set(wx-28,28,wz-72);
     moonlight.updateMatrixWorld();moonlight.target.updateMatrixWorld();
     moonlight.shadow.needsUpdate=true;
     if(wi===0){if(shadowLights[0])shadowLights[0].shadow.needsUpdate=true;}
     else if(wi===1){for(const light of shadowLights)light.shadow.needsUpdate=true;}
     else if(wi===2){
      // Warm Joe's 3D grass-clipping explosion color + shadow-depth shaders & VAOs (both initial vortex rings & radio LED) in view of the 18th green so detonation never stalls!
      for(const light of shadowLights)light.shadow.needsUpdate=true;
      joeActor.update({...warmBase,won:true,arrival:{age:17,joe:{phase:'cab'}},ending:{age:24,downAge:4.45,hits:3,joe:{phase:'down',x:4,y:89,yaw:0,walk:12,speed:0,settle:1,feet:warmFeet}}},false);
      const expRoot=scene.getObjectByName('FinalCutJoeExplosion');
      if(expRoot)expRoot.traverse(o=>{if(o.isMesh)o.visible=true;});
      actorCulling.update();
     }
     camera.position.set(wx,4,wz+12);camera.lookAt(wx,1.5,wz-20);camera.updateMatrixWorld();
     renderer.render(scene,camera);
     if(wi===0){for(const [o,culled]of proxyCullSaved)o.frustumCulled=culled;proxyCullSaved.length=0;}
     await waitForGPU(renderer);await yieldPreparation();
    }
   }finally{
    for(const [o,culled]of proxyCullSaved)o.frustumCulled=culled;
   }
   moonlight.target.position.set(0,0,0);moonlight.position.set(-28,28,-72);
   moonlight.updateMatrixWorld();moonlight.target.updateMatrixWorld();
   moonlight.shadow.needsUpdate=true;
  }
  onProgress('Preparing moving light and shelter shadows…',.95);
  camera.position.set(-2,6.45,0);
  joeActor.update({...warmBase,arrival:{age:16.3,joe:{phase:'cab',x:25.05,y:23.92,yaw:-Math.PI/2,walk:10,speed:0,climb:1}}},false);
  actorCulling.update();
  if(!software){maintenanceLight.light.shadow.needsUpdate=true;cabLighting.lights[0].shadow.needsUpdate=true;for(const l of headlights.lights)l.shadow.needsUpdate=true;}
  for(let a=0;a<8;a++){
   const ang=a*Math.PI/4;
   if(a===1){aimDots.material=materials.amber;aimTarget.material=aimMaterials.blocked;}
   else if(a===2){aimDots.material=materials.mint;aimTarget.material=aimMaterials.clear;}
   camera.lookAt(-2+Math.sin(ang)*40,4.5,-Math.cos(ang)*40);camera.updateMatrixWorld();
   backdrop.update(camera,0,false,false);renderer.render(backdrop.scene,backdrop.camera);renderer.render(scene,camera);
   if(a%2===1){await waitForGPU(renderer);await yieldPreparation();}
  }
 }finally{
  aimDots.material=materials.mint;aimTarget.material=aimMaterials.clear;
  renderer.setViewport(warmVp);renderer.setScissor(warmScissor);renderer.setScissorTest(warmScissorTest);
  for(const [c,culled]of warmDescendants)c.frustumCulled=culled;
  warmHidden.forEach((o,i)=>{o.visible=savedVis[i];o.frustumCulled=savedCull[i];if(o.isInstancedMesh)o.count=savedCnt[i];});
  effects.mesh.geometry.instanceCount=savedFxCount;effects.club.visible=savedClubVis;effects.reach.visible=savedReachVis;
  rig.position.set(0,0,0);rig.rotation.y=0;rig.updateMatrixWorld(true);
  camera.position.set(0,0,0);camera.rotation.set(0,0,0,'YXZ');camera.updateMatrixWorld();
 }
 if(!software)await finish.warmAsync(width,height);
 await waitForGPU(renderer);
 onProgress('Preparing moving light and shelter shadows…',1);
 return {finish,setQuality,effects,inspect:()=>({scene,camera,renderer,moonlight,headlights}),rigGeometry(){
  scene.updateMatrixWorld(true);const v=new THREE.Vector3(),matrix=new THREE.Matrix4(),instanceMatrix=new THREE.Matrix4();
  return contactMeshes.map(({id,mesh,parent,instance})=>{mesh.updateMatrix();matrix.multiplyMatrices(parent.matrixWorld,mesh.matrix);if(instance!==null){mesh.getMatrixAt(instance,instanceMatrix);matrix.multiply(instanceMatrix);}const pos=mesh.geometry.attributes.position,points=[];for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(matrix);points.push([v.x,v.y,-v.z]);}return {id,points,triangles:Array.from(mesh.geometry.index.array)};});
 },poll,whenPresented,cue:cameraCues.start,cueActive:cameraCues.active,render(r,prefs={}){
  if(software&&poll()&&!prefs.manual){skippedFrames++;return false;}
  const start=performance.now(),w=clientW,h=clientH;
  renderQuality=finalCutRenderSize(w,h,{tier:prefs.visualTier,resolution:(Number.isFinite(prefs.resolution)?prefs.resolution:1)*quality.resolution,software});const fx=prefs.polish||{},feel=!prefs.reduced&&prefs.feel!==false;
  const boardText=championshipBoard(r);if(boardText!==lastBoard){lastBoard=boardText;receiptBoard.userData.write(boardText);}
  const northText=liveNorthBoard(r);
  if(!r.won&&northText!==lastNorthBoard){lastNorthBoard=northText;normalBoard.userData.write(northText);}
  else if(r.won&&northText!==lastWonBoard){lastWonBoard=northText;endBoard.userData.write(northText);roadBoard.userData.write(northText);}
  if(width!==renderQuality.width||height!==renderQuality.height){width=renderQuality.width;height=renderQuality.height;renderer.setSize(width,height,false);camera.aspect=w/h;}
  const nextFov=(prefs.fov||58)+(feel?fx.fov||0:0);
  if(hadViewOffset){camera.clearViewOffset();hadViewOffset=false;lastFov=0;}
  if(nextFov!==lastFov||camera.aspect!==lastAspect||camera.far!==lastFar){camera.fov=lastFov=nextFov;lastAspect=camera.aspect;lastFar=camera.far;camera.updateProjectionMatrix();}
  walker.x=r.player.x;walker.y=r.player.y;walker.speed=r.player.speed||0;walker.walk=r.player.walk||0;walker.sprinting=!r.player.crouch&&!r.player.focus&&walker.speed>MOVEMENT.walk*1.1;pursuer.x=r.rig.x;pursuer.y=r.rig.y;
  const bob=onFootCameraMotion(walker,pursuer,r.mode==='playing'?prefs.cameraBob||0:0,prefs.reduced);
  const slideEnv=feel&&r.player.slide>0?Math.sin(clamp(r.player.slide/.5,0,1)*Math.PI):0;
  camera.position.set(r.player.x,groundHeight(r.player)+easedEyeHeight(r,prefs.reduced)+bob.height-.22*slideEnv,-r.player.y);camera.rotation.set(-r.player.pitch+bob.pitch+.025*slideEnv,-r.player.yaw-r.player.rearAngle,bob.roll+.038*slideEnv,'YXZ');
  if(r.mode==='caught'&&r.failure?.rig){
   const view=defeatView(r.failure);camera.fov=lastFov=58;camera.position.set(view.eye.x,view.eye.y,view.eye.z);camera.lookAt(view.target.x,view.target.y,view.target.z);
   // Reserve space for the retry card without covering the frozen machine.
   camera.setViewOffset(w,h,w>700?-w*.22:0,w>700?0:h*.25,w,h);hadViewOffset=true;camera.updateProjectionMatrix();
  }
  // Staged entry, capture and victory moves are view-only and never run in
  // reduced motion or under the deterministic test clock.
  const cueOverride=cameraCues.apply(camera,r,prefs);
  if(cueOverride){lastFov=camera.fov;camera.updateProjectionMatrix();}
  // Impact shake: a few centimetres and a fraction of a degree, view only.
  if(feel&&!cueOverride&&fx.shake>0&&r.mode!=='caught'){const k=fx.shake;camera.position.x+=fx.shakeX*k*.035;camera.position.y+=fx.shakeY*k*.03;camera.rotation.z+=fx.shakeX*k*.012;camera.rotation.x+=fx.shakeY*k*.009;}
  // Photo mode: a free camera near the paused viewpoint.
  if(prefs.photo){const ph=prefs.photo;photoEuler.set(clamp(camera.rotation.x+ph.pitch,-1.45,1.45),camera.rotation.y+ph.yaw,0);camera.quaternion.setFromEuler(photoEuler);camera.position.x+=ph.x;camera.position.z+=ph.z;camera.position.y=Math.max(.35,camera.position.y+ph.y);camera.fov=lastFov=clamp(ph.fov,18,85);if(hadViewOffset){camera.clearViewOffset();hadViewOffset=false;}camera.updateProjectionMatrix();}
  const j=r.rig;rig.position.set(j.x,0,-j.y);rig.rotation.y=-j.yaw;
  const wash=courseLightState(r),openBanks=openingBankLevels(r);
  camera.updateMatrixWorld();
  {const finaleNow=cameraCues.finale(),tell=feel?ambushTell(r):null;
   // A failing bank: the floodlights nearest his reeds stutter before a charge.
   let failing=-1;if(tell){let best=1e9;FLOOD_MASTS.forEach((m,i)=>{const d=(m.x-tell.x)**2+(m.y-tell.y)**2;if(d<best){best=d;failing=i;}});}
   const overloaded=!r.won&&(r.stage||0)>=2&&!prefs.reduced;
   for(let i=0;i<4;i++){
    const reedFlicker=i===failing?(Math.sin(r.time*47)+Math.sin(r.time*31+1.3)>.35?.3:.92):1;
    const shortOut=overloaded&&(i===1||i===2)?(i===1?.32+.18*Math.sin(r.time*19):Math.sin(r.time*29+2.1)>.55?.45:.88):1;
    bankNow[i]=finaleNow.banks[i]*openBanks[i]*reedFlicker*shortOut;
   }
   const wreckedFences=fairwayDetail.update(r,prefs.reduced);
   const near=fx.action&&!prefs.photo?{x:fx.action.x,z:-fx.action.y,h:groundHeight(fx.action)+(fx.action.h?Math.min(1.25,fx.action.h*.7):1.05)}:null;
   const lean=effects.update(r,{reduced:prefs.reduced,wash:wash*finaleNow.dim,bankLevels:bankNow,fog:scene.fog,action:near,birds:fx.birds,wreckedFences,feel,photo:!!prefs.photo});
   if(feel&&!cueOverride&&!prefs.photo&&r.mode!=='caught'&&(lean.pitch||lean.height)){camera.rotation.x+=lean.pitch;camera.position.y+=lean.height;camera.updateMatrixWorld();}}backdrop.update(camera,r.time,prefs.reduced,r.mode==='paused');
  // Deepen pre-reveal darkness through waiting and the 2.65s aerial flyover so Joe
  // sits shrouded in shadow until the cab spotlight, headlamps, and stadium banks strike.
  const finale=cameraCues.finale(),darkCover=!r.openingSeen&&j.phase==='waiting'&&!r.arrival.requested?1:j.phase==='reveal'?1-clamp((j.age-3.8)/3.2,0,1):0;
  let arcFlash=0;if(j.phase==='reveal'&&!prefs.reduced)for(const bt of [4.8,5.55,6.3,7.05]){const d=j.age-bt;if(d>0&&d<.22)arcFlash=Math.max(arcFlash,Math.sin(d/.22*Math.PI)*.18);}
  skyLight.intensity=(.14-.098*darkCover)+(.64*wash+arcFlash)*finale.dim+.78*finale.dawn;skyLight.color.copy(nightSky).lerp(dawnSky,finale.dawn);moonlight.intensity=((.08-.065*darkCover)+(1.28*wash+arcFlash*1.4)*finale.dim)*(1-backdrop.moonCoverage()*.3);
  // The explosion debris fakes floodlit dew sheen; it follows the same course wash, finale dim and bank levels.
  setJoeDebrisFloodLevel(wash*finale.dim*(bankNow[0]+bankNow[1]+bankNow[2]+bankNow[3])/4);
  clubhouse.update(wash*finale.dim,finale.dawn,r.time,prefs.reduced);
  // The moon map recentres in 3 m steps (128 whole texels, so it never shimmers)
  // and anchors steady at (12,-21) during the opening flyover/reveal so aerial
  // camera flight never thrashes 2048x2048 shadow updates.
  const snap=48/2048*128,pinOpening=!r.openingSeen&&(j.phase==='reveal'||(j.phase==='announce'&&j.passSerial===0));
  const mx=pinOpening?12:Math.round(camera.position.x/snap)*snap,mz=pinOpening?-21:Math.round(camera.position.z/snap)*snap,moonMoved=mx!==moonAt.x||mz!==moonAt.z,inMoon=o=>!!o&&Math.abs(o.x-mx)<34&&Math.abs(-o.y-mz)<34,gateMoving=r.arrival.gate>0&&r.arrival.gate<1||r.won&&r.ending.gate>0&&r.ending.gate<1;
  const endAge=r.won?r.ending.age:0,wbNow=j.wingsBroken||0;
  const rigMoved=Math.abs(j.x-(moonAt.rx??NaN))>1e-3||Math.abs(j.y-(moonAt.ry??NaN))>1e-3||Math.abs(j.yaw-(moonAt.ryaw??NaN))>1e-3||Math.abs(j.deployment-(moonAt.rdep??NaN))>1e-3||wbNow!==moonAt.rwb||Math.abs(endAge-(moonAt.rend??NaN))>.01;
  moonAt.rx=j.x;moonAt.ry=j.y;moonAt.ryaw=j.yaw;moonAt.rdep=j.deployment;moonAt.rwb=wbNow;moonAt.rend=endAge;
  const nowInMoon=inMoon(j);
  const activeJoe=!r.won&&r.arrival.joe.phase!=='cab'?r.arrival.joe:r.won&&r.ending.joe.phase!=='cab'?r.ending.joe:null;
  const joeChanged=!!activeJoe&&(activeJoe.phase!==moonAt.jphase||Math.abs(activeJoe.x-(moonAt.jx??NaN))>.01||Math.abs(activeJoe.y-(moonAt.jy??NaN))>.01||Math.abs((activeJoe.climb||0)-(moonAt.jclimb??NaN))>.01);
  moonAt.jphase=activeJoe?activeJoe.phase:'';moonAt.jx=activeJoe?.x;moonAt.jy=activeJoe?.y;moonAt.jclimb=activeJoe?.climb||0;
  const joeMovable=wash>.05&&joeChanged&&inMoon(activeJoe);
  const rigInMoon=(wash>.05&&rigMoved&&(nowInMoon||moonAt.wasInMoon))||joeMovable||gateMoving;moonAt.wasInMoon=nowInMoon;
  if(moonMoved){moonAt.x=mx;moonAt.z=mz;moonlight.target.position.set(mx,0,mz);moonlight.position.set(mx-28,28,mz-72);}
  const reedsInMoon=wash>.05&&!prefs.reduced&&Math.abs(mx)>=6,rigStride=j.speed>0||gateMoving?4:8,mFrame=rigInMoon||reedsInMoon?moonAt.frame++:moonAt.frame;
  if(!software&&quality.shadows&&(prefs.manual||moonMoved||lastRun!==r||(rigInMoon&&(mFrame%rigStride===0))||(reedsInMoon&&mFrame%24===0))){moonlight.shadow.needsUpdate=true;moonAt.redraws++;}
  scene.fog.color.copy(nightFog).multiplyScalar(1-.35*darkCover).lerp(litFog,wash*finale.dim).lerp(dawnFog,finale.dawn*.5);
  floodBanks.forEach((name,i)=>materials[name].color.copy(lampDark).lerp(lampWarm,(j.phase==='reveal'?openBanks[i]:wash)*bankNow[i]));
  shadowFrustum.setFromProjectionMatrix(shadowProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const atmosphere=uneaseFrame(r,prefs.reduced),clothPoints=clothGeometry.attributes.position;bannerFold=atmosphere.fold;
  const clothTime=prefs.reduced||atmosphere.age!==null?-1:Math.floor(r.time*30)/30,clothChanged=bannerFold!==lastClothFold||clothTime!==lastClothTime;
  const clothInView=shadowFrustum.intersectsSphere(clothWorldBounds);
  if(clothChanged||clothDirty&&clothInView){
   lastClothFold=bannerFold;lastClothTime=clothTime;
   const updateVertex=i=>{
    const x=clothRest[i*3],y=clothRest[i*3+1],drop=(banner.clothHeight/2-y)/banner.clothHeight;
    const crease=Math.sin((x/banner.width+.5)*Math.PI)*drop;
    const breeze=clothTime<0?0:Math.sin(r.time*.7+x*2+drop)*.025*drop;
    clothPoints.setXYZ(i,x,y+bannerFold*.25*crease,bannerFold*.65*crease+breeze);
   };
   if(clothInView){
    for(let i=0;i<clothPoints.count;i++)updateVertex(i);
    clothPoints.needsUpdate=true;clothGeometry.computeVertexNormals();clothDirty=false;
   }else{
    updateVertex(6);updateVertex(84);clothDirty=true;
   }
  }
  const collapse=collapsePose(r.ending.age,prefs.reduced);
  // Staggered on a hydrant rupture, cab ball hit, or Nursery Swale bogging struggle.
  const mire=j.phase==='mired'?Math.min(1,j.age/.45)*(1-Math.max(0,(j.age-2.1)/.7)):0;
  const rattleJolt=!r.won&&feel&&!prefs.manual&&(j.rattled||0)>3.6?Math.sin((4.5-j.rattled)*38)*((j.rattled-3.6)/.9)*.035:0;
  const firstRev=!r.won&&!prefs.reduced&&!j.attack&&j.passSerial<=1&&(j.phase==='announce'||j.phase==='pass')?Math.sin(r.time*52)*(j.phase==='pass'?.014:.009):0;
  const bogFeel=r.won&&feel&&!prefs.manual;
  rig.rotation.y=-j.yaw+(bogFeel?collapse.yawWhip||0:rattleJolt*.8);
  body.position.y=r.won?-collapse.sink+collapse.shudder:-.16*mire+(mire&&!prefs.reduced?Math.sin(j.age*42)*.03*mire:firstRev);
  body.position.z=bogFeel?-(collapse.lurch||0):0;
  body.rotation.x=bogFeel?(collapse.pitch||0):rattleJolt*.5;
  body.rotation.z=r.won?collapse.roll:.065*mire+firstRev*.6+rattleJolt;
  const lampState=rigLampState(r);materials.wingLamp.color.copy(lampDark).lerp(lampWarm,lampState.marker);materials.headLamp.color.copy(lampDark).lerp(lampWarm,lampState.beam);
  const mechanics=machineryPose(r,prefs.reduced);centerReel.rotation.x=mechanics.reel;
  const brokenLeft=(j.wingsBroken||0)>=1,brokenRight=(j.wingsBroken||0)>=2;
  for(const {wing,reel,side}of wings){
   const broken=side<0?brokenLeft:brokenRight;
   wing.visible=!broken;
   wing.rotation.z=side*wingFoldAngle(j,side)+(r.won?side*collapse.wing*(side<0?1:.35):0);
   wing.rotation.x=0;
   reel.rotation.x=mechanics.reel;
  }
  tornWingStubs[0].visible=brokenLeft;
  tornWingStubs[1].visible=brokenRight;
  hydraulics.update(-wings[0].wing.rotation.z,wings[1].wing.rotation.z,brokenLeft,brokenRight);
  boss.update(r);engine.update(r);
  wheels.forEach((w,k)=>w.rotation.set(mechanics.wheels[k],-rigWheelAngle(j,{side:w.position.x,forward:-w.position.z}),0,'YXZ'));tires.update(r);headlights.update(r,!!prefs.manual);if(!quality.shadows)for(const light of headlights.lights)light.shadow.needsUpdate=false;
  const acting=cabPerformance(r,prefs.reduced);steering.rotation.set(CAB.wheel.tilt,0,acting.wheel);cutControl.rotation.x=acting.lever;
  joeActor.update(r,prefs.reduced);joeFinish.update(r,prefs.reduced);maintenanceLight.update(r,!!prefs.manual);cabLighting.update(r,!!prefs.manual);refugeLighting.update(r,camera,!!prefs.manual);
  actorCulling.update();
  irrigation.update(r,prefs.reduced,wash);basinArt.update(r,prefs.reduced,wash);
  pumpHardware.update(r);
  ambushReeds.update(r,prefs.reduced);verges.update(r,prefs.reduced);
  const drift=cameraCues.seconds();rough.update(r,prefs.reduced,drift);lastRun=r;
  staging.update(r,camera,{reduced:prefs.reduced,courseWash:wash,lampBeam:lampState.beam,engine:lampState.marker,drift,bankLevels:bankNow,firstLight:finale.dawn});
  {let brokenMask=0;for(let k=0;k<breakables.length;k++)if(r.broken.includes(breakables[k].data.id))brokenMask|=1<<k;
   if(floodShadows)floodShadows.update(wash,bankNow,brokenMask);
   if(debrisOwner!==r){debrisOwner=r;lastBrokenMask=-1;debrisSettledMask=0;}
   const maskChanged=brokenMask!==lastBrokenMask;
   if(maskChanged){lastBrokenMask=brokenMask;debrisSettledMask&=brokenMask;
    for(const {mesh:m,items}of breakableSlots){items.forEach((p,i)=>{const hide=(brokenMask&(1<<p.propIdx))!==0;dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(p.rx,p.ry,p.rz);dummy.scale.set(hide?0:p.sx,hide?0:p.sy,hide?0:p.sz);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);});m.instanceMatrix.needsUpdate=true;}
    for(let k=0;k<breakables.length;k++){const b=breakables[k],broken=(brokenMask&(1<<k))!==0;b.intact.visible=!broken;b.debris.visible=broken;}
   }
   if(maskChanged||(brokenMask&~debrisSettledMask)!==0){
    let nextSettled=debrisSettledMask;
    const propAge=new Float32Array(breakables.length);
    for(let k=0;k<breakables.length;k++){
     if((brokenMask&(1<<k))===0)continue;
     const d=breakables[k].data,dur=d.cover?.72:.55;
     const age=prefs.reduced||r.breakTimes[d.id]===undefined?1:clamp((r.time-r.breakTimes[d.id])/dur,0,1);
     propAge[k]=age;if(age>=1)nextSettled|=1<<k;
    }
    for(const {mesh:m,items}of debrisSlots){
     m.visible=brokenMask!==0;
     if(brokenMask!==0||maskChanged){
      for(let s=0;s<items.length;s++){
       const it=items[s],k=it.propIdx;
       if((brokenMask&(1<<k))===0){dummy.position.set(0,-10,0);dummy.rotation.set(0,0,0);dummy.scale.set(0,0,0);}
       else{const b=breakables[k].data,age=propAge[k],i=it.pieceIdx,spread=b.cover?.95:.5;
        dummy.position.set(b.x+Math.sin(i*7.3)*b.w*spread*age,.06+(1-age)*b.h*.65+Math.sin(age*Math.PI)*(b.cover?.95:.45),-b.y+Math.cos(i*5.1)*Math.max(1.2,b.d)*spread*age);
        dummy.rotation.set(.25*age,i*1.7*age,Math.sin(i*2.1)*.35*age);
        dummy.scale.set(it.sx,it.sy,it.sz);}
       dummy.updateMatrix();m.setMatrixAt(s,dummy.matrix);
      }
      m.instanceMatrix.needsUpdate=true;
     }
    }
    debrisSettledMask=nextSettled;
   }
  }
  clippings.visible=!prefs.reduced&&j.phase==='pass'&&j.speed>0;
  if(clippings.visible){let count=0;const sn=Math.sin(j.yaw),cs=Math.cos(j.yaw),violentFirst=!j.attack&&j.passSerial===1;for(let i=0;i<72;i++){const t=(r.time*(violentFirst?3.3:2)+i*.173)%1,across=Math.sin(i*13)*5.2;if((brokenLeft&&across<-1.85)||(brokenRight&&across>1.85)){dummy.scale.setScalar(0);dummy.updateMatrix();clippings.setMatrixAt(i,dummy.matrix);continue;}const along=1.3-t*(violentFirst?3.4:2.6),y=j.y+cs*along-sn*across,x=j.x+sn*along+cs*across;clipFrom.x=j.x+sn*1.3+cs*across;clipFrom.y=j.y+cs*1.3-sn*across;const active=violentFirst||SECTORS.some(s=>inside(clipFrom,s));dummy.position.set(x,.16+Math.sin(t*Math.PI)*(violentFirst?1.55+(i%4)*.22:1+(i%4)*.15),-y);dummy.rotation.set(t*6,i*1.3,t*4);dummy.scale.setScalar(active?(violentFirst?.22:.16):0);dummy.updateMatrix();clippings.setMatrixAt(i,dummy.matrix);if(active)count++;}clippings.visible=count>0;if(count>0)clippings.instanceMatrix.needsUpdate=true;}
  accessGate.position.x=ACCESS_GATE.x-4*(prefs.reduced?r.arrival.gate:overshoot(r.arrival.gate));for(const lamp of accessLamps)lamp.material=materials[r.arrival.open?'mint':'amber'];
  // The bypass lever is thrown, overshoots and settles; a restored run starts settled.
  {const target=r.pump?-1.25:0,dt=settle.run===r?clamp(r.time-settle.time,0,.05):0;if(settle.run!==r||prefs.reduced){settle.run=r;settle.lever=target;settle.leverSpeed=0;}else for(let k=0,n=Math.ceil(dt/.004)||0;k<n;k++){const h=dt/n;settle.leverSpeed+=((target-settle.lever)*210-settle.leverSpeed*13)*h;settle.lever+=settle.leverSpeed*h;}settle.time=r.time;lever.rotation.z=settle.lever;}
  {const openFrac=prefs.reduced?1-r.ending.gate:(r.ending.secured?1-overshoot(r.ending.gate):overshoot(1-r.ending.gate));exitGate.rotation.y=r.won?-openFrac*Math.PI/2:0;}record.visible=!r.loadLimit;bell.rotation.z=Math.sin(r.time*16)*.25*(r.bellCooldown/3);
  pinFlag.rotation.y=prefs.reduced?-.28:-.28+Math.sin(r.time*2.6)*.14+Math.sin(r.time*6.1)*.04;
  breakerLeds.forEach(led=>{const readyNow=r.arrival.open&&breakerReady(r);led.material=materials[readyNow?'mint':r.arrival.open?(Math.sin(r.time*10)>0?'amber':'dark'):'amber'];});
  stakeLeds.forEach((led,i)=>{const cooling=(r.telemetryCooldown?.[i]||0)>r.time;led.material=materials[cooling?(Math.sin(r.time*14)>0?'amber':'dark'):r.arrival.open?'mint':'amber'];});
  overrideSwitch.rotation.z=r.broadcastOverride?.45:-.35;overrideLed.material=materials[r.broadcastOverride?'mint':r.won?'amber':'dark'];
  dispatchLed.material=materials[r.recordChoice==='filed'?'mint':r.ending.secured?'amber':'dark'];
  keptFolder.visible=!!(r.loadLimit||r.groundskeeper||r.crewLogs||r.legacyCrew||r.priorEvidence)&&r.recordChoice!=='filed'&&r.recordChoice!=='kept';
  normalBoard.visible=!r.won;endBoard.visible=r.won;
  let ringCount=0;ballMeshes.count=r.balls.length;ballMeshes.visible=!!r.balls.length;
  for(let i=0;i<r.balls.length;i++){const b=r.balls[i],p=b.landed?b:flightPoint(b.plan,b.age/b.plan.duration);dummy.position.set(p.x,p.z,-p.y);dummy.rotation.set(0,0,0);dummy.scale.setScalar(.055);dummy.updateMatrix();ballMeshes.setMatrixAt(i,dummy.matrix);
   if(b.landed&&r.ballCount<3&&distance(r.player,b)<5&&Math.abs(groundHeight(r.player)-b.z)<.75&&lineClear(r.player,b,.4)){dummy.position.y=p.z+.08;dummy.quaternion.copy(camera.quaternion);dummy.scale.setScalar(clamp(distance(r.player,b)/8,.4,1));dummy.updateMatrix();ballRings.setMatrixAt(ringCount++,dummy.matrix);}
  }if(r.balls.length>0)ballMeshes.instanceMatrix.needsUpdate=true;ballRings.count=ringCount;ballRings.visible=ringCount>0;if(ringCount>0)ballRings.instanceMatrix.needsUpdate=true;
  const aim=r.ballAim;aimDots.visible=aimTarget.visible=aim.active&&!!aim.plan;
  if(aimDots.visible){const plan=aim.plan,dotCount=Math.min(80,plan.points.length);aimDots.material=materials[plan.blocked?'amber':'mint'];aimTarget.material=aimMaterials[plan.blocked?'blocked':'clear'];aimDots.count=dotCount;
   for(let i=0;i<dotCount;i++){const p=plan.points[i];dummy.position.set(p.x,p.z,-p.y);dummy.rotation.set(0,0,0);dummy.scale.setScalar(.035);dummy.updateMatrix();aimDots.setMatrixAt(i,dummy.matrix);}aimDots.instanceMatrix.needsUpdate=true;aimTarget.position.set(plan.target.x,plan.target.z+.12,-plan.target.y);aimTarget.quaternion.copy(camera.quaternion);aimTarget.scale.setScalar(clamp(distance(r.player,plan.target)/16,.3,2));
  }
  const moonBusy=!prefs.manual&&moonlight.shadow.needsUpdate;
  const maxSpotUpdates=moonBusy?0:1;
  let spotUpdates=0;
  const nLights=shadowLights.length,startIdx=moonAt.spotCursor=(moonAt.spotCursor||0)%Math.max(1,nLights);
  for(let li=0;li<nLights;li++){
   const light=shadowLights[(startIdx+li)%nLights];
   light.getWorldPosition(shadowBounds.center);shadowBounds.radius=light.distance;
   if(!light.visible||light.intensity===0||!shadowFrustum.intersectsSphere(shadowBounds)){
    if(light.shadow.needsUpdate){light.shadow.needsUpdate=false;offscreenShadows.add(light);}
   }else{
    const want=light.shadow.needsUpdate||offscreenShadows.has(light);
    if(want){
     if(!prefs.manual&&spotUpdates>=maxSpotUpdates){light.shadow.needsUpdate=false;offscreenShadows.add(light);}
     else{offscreenShadows.delete(light);light.shadow.needsUpdate=true;spotUpdates++;moonAt.spotCursor=(startIdx+li+1)%nLights;}
    }
   }
  }
  for(let k=0;k<refreshRigidBatches.length;k++)refreshRigidBatches[k]();
  renderer.autoClear=false;renderer.clear();renderer.render(backdrop.scene,backdrop.camera);backgroundDraws=renderer.info.render.calls;backgroundTriangles=renderer.info.render.triangles;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=true;sceneDraws=renderer.info.render.calls;sceneTriangles=renderer.info.render.triangles;
  finish.setReduced(!!prefs.reduced);if(grainOn!==(prefs.filmGrain!==false)){grainOn=prefs.filmGrain!==false;finish.setLook({grain:grainOn?FINAL_CUT_LOOK.grain:0});}
  finish.setTension(fx.tension||0);finish.setPulse(fx.pulse||0);finish.setFlash(fx.flash||0,fx.flashColor);finish.apply(r.time);frameMs=performance.now()-start;submittedFrames++;
  if(software&&!prefs.manual){fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();}
  return true;
 },stats:()=>({gpu,software,width,height,renderQuality,presentation:{submittedFrames,skippedFrames,pending:!!fence,offscreenShadows:offscreenShadows.size},backdrop:backdrop.stats(),draws:sceneDraws+backgroundDraws,backgroundDraws,triangles:sceneTriangles+backgroundTriangles,quality:{...quality},finish:{level:finish.level,applied:finish.applied},effects:effects.stats(),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,frameMs,actorCulling:actorCulling.stats(),headlights:headlights.stats(),maintenanceLight:maintenanceLight.stats(),cabLighting:cabLighting.stats(),refugeLighting:refugeLighting.stats(),courseLighting:{wash:lastRun?courseLightState(lastRun):0,ambient:skyLight.intensity,directional:moonlight.intensity,safety:safetyLight.intensity,refugeLights:refugeLights.length,moonShadow:!software,moonShadowSize:software?0:2048,moonRedraws:moonAt.redraws},reveal:lastRun?rigLampState(lastRun):null,ambushReeds:ambushReeds.stats(),landscape:landscape.stats(),verges:verges.stats(),courseContour:courseContour.stats(),estateDetail,fairwayDetail:fairwayDetail.stats(),refugeInteriors,mountedSigns,grandstand,irrigation:irrigation.stats(),pumpHardware:pumpHardware.stats(),boss:boss.stats(),engine:engine.stats(),tires:tires.stats(),lamps:lamps.stats(),bodywork:bodywork.stats(),machinery:machinery.stats(),hydraulics:hydraulics.stats(),surfaceScales,groundFinish:groundFinish.stats(),masonryBatching,staticBatching,banner:{fold:bannerFold,hemDepth:clothGeometry.attributes.position.getZ(84),hemHeight:clothGeometry.attributes.position.getY(84),pinnedDepth:clothGeometry.attributes.position.getZ(6),pinnedHeight:clothGeometry.attributes.position.getY(6)},rider:true,joe:joeActor.stats(),joeFinish:joeFinish.stats(),collapse:collapsePose(lastRun?.ending.age||0),roughSectors:rough.stats().sectors,mownTufts:rough.stats().mownTufts,standingTufts:rough.stats().standingTufts,rough:rough.stats(),staging:staging.stats(),cameraCue:cameraCues.stats(),brokenProps:breakables.filter(b=>b.debris.visible).length}),dispose(){resizeObserver?.disconnect();removeEventListener('resize',syncClientSize);if(fence){gl.deleteSync(fence);fence=null;}shadowProxies?.dispose();joeActor.dispose();joeFinish.dispose();backdrop.dispose();moonlight.shadow.map?.dispose();moonlight.shadow.mapPass?.dispose();boss.dispose();engine.dispose();tires.dispose();lamps.dispose();ambushReeds.dispose();headlights.dispose();maintenanceLight.dispose();cabLighting.dispose();refugeLighting.dispose();bodywork.dispose();hydraulics.dispose();machinery.dispose();machineMaterial.dispose();irrigation.dispose();basinArt.dispose();pumpHardware.dispose();landscape.dispose();verges.dispose();fairwayDetail.dispose();courseContour.dispose();pathways.dispose();clubhouse.dispose();groundFinish.dispose();staticMeshes.forEach(m=>m.dispose());renderer.dispose();scene.traverse(o=>o.geometry?.dispose());Object.values(materials).forEach(m=>m.dispose());staging.dispose();if(floodShadows)floodShadows.dispose();effects.dispose();finish.dispose?.();rough.dispose();clippingMaterial.dispose();clothMaterial.dispose();atlasResources.forEach(r=>r.dispose());}};
}

