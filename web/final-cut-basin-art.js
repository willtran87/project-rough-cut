import * as THREE from './vendor/three/three.module.js';
import {mergeGeometries} from './vendor/three/addons/utils/BufferGeometryUtils.js';
import {BASINS,FAIRWAY_HYDRANTS,VALVES,BREAKER} from './final-cut-basin-layout.js';
import {PUMP,SWALE} from './final-cut-course.js';

// Presentation of the two Matador Fairway Hydrants, their always-visible clay
// drainage basins, underground mainline pipe markers, permanent 6m geysers,
// detached sheared wing wreckage, and the Nursery Swale pressure tree.
const BEACON={unprimed:'#7a3329',ready:'#66f0cc',clanged:'#ffd966',spent:'#ff6b3d',swaleHalf:'#e0a844',swaleFull:'#66f0cc'};

export function createFinalCutBasinArt(scene,{materials,software=false}){
 const root=new THREE.Group();root.name='FinalCutBasins';scene.add(root);
 const geometries=[],owned=[],instanced=[],dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),a=new THREE.Vector3(),b=new THREE.Vector3(),delta=new THREE.Vector3();
 const keep=g=>{geometries.push(g);return g;},own=m=>{owned.push(m);return m;},track=m=>{instanced.push(m);return m;};
 const disc=keep(new THREE.CircleGeometry(1,software?18:28));disc.rotateX(-Math.PI/2);
 const grateRing=keep(new THREE.RingGeometry(.55,.82,software?14:20));grateRing.rotateX(-Math.PI/2);

 // Heavy cast-iron standpipe hydrant barrel + flanged bonnet + side hose caps.
 const barrel=new THREE.CylinderGeometry(.13,.15,1.42,10);barrel.translate(0,.98,0);
 const flangeBot=new THREE.CylinderGeometry(.22,.24,.10,10);flangeBot.translate(0,.31,0);
 const bonnet=new THREE.CylinderGeometry(.09,.17,.22,10);bonnet.translate(0,1.76,0);
 const sideNozzleL=new THREE.CylinderGeometry(.065,.065,.38,8);sideNozzleL.rotateZ(Math.PI/2);sideNozzleL.translate(0,1.34,0);
 const sideNozzleF=new THREE.CylinderGeometry(.065,.065,.36,8);sideNozzleF.rotateX(Math.PI/2);sideNozzleF.translate(0,1.22,0);
 const hydrantGeo=keep(mergeGeometries([barrel,flangeBot,bonnet,sideNozzleL,sideNozzleF],false));
 [barrel,flangeBot,bonnet,sideNozzleL,sideNozzleF].forEach(g=>g.dispose());

 // Brass clang bell-cap & pressure wheel atop each intact hydrant.
 const bellCone=new THREE.ConeGeometry(.18,.22,10);bellCone.translate(0,0,0);
 const bellRim=new THREE.TorusGeometry(.18,.025,5,12);bellRim.rotateX(Math.PI/2);bellRim.translate(0,-.10,0);
 const capGeo=keep(mergeGeometries([bellCone,bellRim],false));bellCone.dispose();bellRim.dispose();

 const lamp=keep(new THREE.BoxGeometry(.24,.24,.24)),pipe=keep(new THREE.CylinderGeometry(1,1,1,6,1,true)),unitBox=keep(new THREE.BoxGeometry());
 const flow=own(new THREE.MeshBasicMaterial({color:'#b8ece2'}));
 const hydrantRed=own(new THREE.MeshLambertMaterial({color:'#a94436',map:materials.red?.map||null}));
 const hydrantsMesh=track(new THREE.InstancedMesh(hydrantGeo,hydrantRed,FAIRWAY_HYDRANTS.length));
 const capsMesh=track(new THREE.InstancedMesh(capGeo,materials.brass,FAIRWAY_HYDRANTS.length));
 const beaconsMesh=track(new THREE.InstancedMesh(lamp,own(new THREE.MeshBasicMaterial({color:'#ffffff'})),BASINS.length));
 hydrantsMesh.castShadow=capsMesh.castShadow=!software;
 root.add(hydrantsMesh,capsMesh,beaconsMesh);

 // Surface mainline inspection markers connecting Pump -> South Hydrant -> North Hydrant -> Nursery Swale
 // so the player can visually trace how rupturing both hydrants feeds the swale.
 const pipeNodes=[[PUMP.x,PUMP.y],[BASINS[0].x,BASINS[0].y],[BASINS[1].x,BASINS[1].y],[SWALE.x-3.5,SWALE.y]];
 const markerPositions=[];
 for(let s=0;s<pipeNodes.length-1;s++){
  const [x0,y0]=pipeNodes[s],[x1,y1]=pipeNodes[s+1],len=Math.hypot(x1-x0,y1-y0),steps=Math.max(2,Math.floor(len/3.4));
  for(let k=1;k<steps;k++){const t=k/steps;markerPositions.push({x:x0+(x1-x0)*t,y:y0+(y1-y0)*t,yaw:Math.atan2(x1-x0,y1-y0)});}
 }
 const pipeMarkers=track(new THREE.InstancedMesh(unitBox,materials.brass,markerPositions.length));
 markerPositions.forEach((m,i)=>{dummy.position.set(m.x,.016,-m.y);dummy.rotation.set(0,-m.yaw,0);dummy.scale.set(.16,.018,.52);dummy.updateMatrix();pipeMarkers.setMatrixAt(i,dummy.matrix);});
 pipeMarkers.computeBoundingSphere();pipeMarkers.updateMatrix();pipeMarkers.matrixAutoUpdate=false;root.add(pipeMarkers);

 const tint=new THREE.Color(),waterTime={value:0};
 const makeWaterMat=swale=>{
  const m=own(new THREE.MeshLambertMaterial({color:swale?'#48827a':'#68a8a0',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
  m.onBeforeCompile=s=>{
   s.uniforms.uBasinTime=waterTime;
   s.vertexShader='varying vec2 vBasinUv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBasinUv=uv*2.-1.;');
   s.fragmentShader='uniform float uBasinTime;\nvarying vec2 vBasinUv;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 bp=floor(vBasinUv*28.)/28.;
    float br=length(bp);
    float rings=sin(br*22.-uBasinTime*5.4+sin(bp.x*9.)*.7);
    float crest=step(.68,rings)*(1.-smoothstep(.30,.98,br));
    float meniscus=smoothstep(.74,.98,br)*(1.-smoothstep(.98,1.02,br));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.17,.15),smoothstep(.72,.98,br)*.45);
    diffuseColor.rgb+=vec3(.18,.28,.26)*crest+vec3(.14,.22,.20)*meniscus;
   `);
  };
  m.customProgramCacheKey=()=>'final-cut-basin-water-v3-'+(swale?'swale':'hollow');
  return m;
 };

 const grateMat=own(new THREE.MeshLambertMaterial({color:'#3c4a47',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}));
 const parts=BASINS.map((basin,index)=>{
  const valve=VALVES.find(v=>v.basin===basin.id),part={basin,valve,index,beaconHex:'',intact:null,capAngle:NaN};
  if(!basin.final){
   // Dry hollows remain visibly readable as sunken dark clay catch-basins with an iron storm collar.
   part.damp=new THREE.Mesh(disc,own(new THREE.MeshLambertMaterial({color:'#23291d',transparent:true,opacity:.46,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));
   part.damp.position.set(basin.x,.012,-basin.y);part.damp.scale.set(basin.w/2,1,basin.d/2-.3);part.damp.renderOrder=2;part.damp.visible=true;root.add(part.damp);
   part.collar=new THREE.Mesh(grateRing,grateMat);
   part.collar.position.set(basin.x,.018,-basin.y);part.collar.renderOrder=2;root.add(part.collar);
   part.water=new THREE.Mesh(disc,makeWaterMat(false));
   part.water.position.set(basin.x,.034,-basin.y);part.water.renderOrder=3;part.water.visible=false;root.add(part.water);

   // Detached sheared cutting-wing assembly that stays in the mud once Joe smashes this hydrant!
   const wreck=new THREE.Group();wreck.position.set(basin.x+(basin.wingSide<0?-1.35:1.35),.18,-basin.y+.55);wreck.rotation.set(.16,basin.wingSide<0?.42:-.38,basin.wingSide*.28);wreck.visible=false;
   const deck=new THREE.Mesh(unitBox,materials.green);deck.scale.set(2.4,.18,1.25);deck.position.set(0,.14,0);
   const trim=new THREE.Mesh(unitBox,materials.cream);trim.scale.set(2.42,.22,.28);trim.position.set(0,.28,.42);
   const reel=new THREE.Mesh(unitBox,materials.metal);reel.scale.set(2.3,.38,.38);reel.position.set(0,-.02,-.28);reel.rotation.x=.5;
   const guard=new THREE.Mesh(unitBox,materials.red);guard.scale.set(.14,.24,1.18);guard.position.set(basin.wingSide*1.18,.18,0);
   wreck.add(deck,trim,reel,guard);root.add(wreck);part.wreck=wreck;

   const hIdx=FAIRWAY_HYDRANTS.indexOf(basin);part.hIdx=hIdx;
   dummy.position.set(valve.x,0,-valve.y);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();hydrantsMesh.setMatrixAt(hIdx,dummy.matrix);
   dummy.position.set(valve.x,1.56,-valve.y);dummy.updateMatrix();capsMesh.setMatrixAt(hIdx,dummy.matrix);
   dummy.position.set(valve.x,2.04,-valve.y);dummy.updateMatrix();beaconsMesh.setMatrixAt(index,dummy.matrix);
  }else{
   part.swaleSurge=new THREE.Mesh(disc,makeWaterMat(true));
   part.swaleSurge.position.set(basin.x,.045,-basin.y);part.swaleSurge.renderOrder=3;part.swaleSurge.visible=false;root.add(part.swaleSurge);
   dummy.position.set(valve.x,1.82,-valve.y);dummy.rotation.set(0,0,0);dummy.scale.set(1.15,1.15,1.15);dummy.updateMatrix();beaconsMesh.setMatrixAt(index,dummy.matrix);
  }
  beaconsMesh.setColorAt(index,tint.set(BEACON.unprimed));
  return part;
 });
 hydrantsMesh.computeBoundingSphere();capsMesh.computeBoundingSphere();beaconsMesh.computeBoundingSphere();

 const SEGMENTS=8,JETS_PER_BASIN=4,streams=track(new THREE.InstancedMesh(pipe,flow,SEGMENTS*JETS_PER_BASIN*FAIRWAY_HYDRANTS.length));
 streams.frustumCulled=false;streams.visible=false;root.add(streams);

 let state={};
 function update(r,reduced=false){
  waterTime.value=reduced?0:r.time;
  let streamCount=0,hydrantsDirty=false,capsDirty=false,beaconMatDirty=false,beaconColDirty=false;const report={};
  for(const part of parts){
   const {basin,valve,index}=part,s=r.basins[basin.id],level=Math.max(0,Math.min(1,s.level));
   const spent=s.state==='spent',clanged=!basin.final&&r.time-(s.clangedAt??-99)<2.6;
   let hexColor=BEACON.unprimed,pulse=1,beaconY=basin.final?1.82:2.04;

   if(!r.pump){
    hexColor=BEACON.unprimed;pulse=.65;
   }else if(basin.final){
    if(r.stage>=2||s.state==='full'){hexColor=BEACON.swaleFull;pulse=reduced?1:.72+.28*Math.abs(Math.sin(r.time*4.5));}
    else if(r.stage===1){hexColor=BEACON.swaleHalf;pulse=reduced?1:.55+.45*Math.abs(Math.sin(r.time*2.6));}
    else{hexColor=BEACON.unprimed;pulse=.5;}
   }else if(spent){
    hexColor=BEACON.spent;pulse=reduced?.85:.55+.45*Math.abs(Math.sin(r.time*6));beaconY=.46;
   }else if(clanged){
    hexColor=BEACON.clanged;pulse=reduced?1:.55+.45*Math.abs(Math.sin(r.time*14));
   }else{
    hexColor=BEACON.ready;pulse=reduced?1:.74+.26*Math.abs(Math.sin(r.time*3.2+index));
   }

   const qPulse=Math.round(pulse*64)/64,beaconScale=basin.final?1.15:spent?.85:1;
   if(part.beaconY!==beaconY||part.beaconScale!==beaconScale){
    part.beaconY=beaconY;part.beaconScale=beaconScale;
    dummy.position.set(valve.x,beaconY,-valve.y);dummy.rotation.set(0,0,0);dummy.scale.setScalar(beaconScale);dummy.updateMatrix();
    beaconsMesh.setMatrixAt(index,dummy.matrix);beaconMatDirty=true;
   }
   if(part.beaconBase!==hexColor||part.beaconPulse!==qPulse){
    part.beaconBase=hexColor;part.beaconPulse=qPulse;
    tint.set(hexColor).multiplyScalar(qPulse);
    part.beaconHex='#'+tint.getHexString();
    beaconsMesh.setColorAt(index,tint);beaconColDirty=true;
   }

   if(!basin.final){
    const intact=!spent;
    if(part.intact!==intact){
     part.intact=intact;
     dummy.position.set(valve.x,0,-valve.y);dummy.rotation.set(0,0,0);dummy.scale.setScalar(intact?1:0);dummy.updateMatrix();
     hydrantsMesh.setMatrixAt(part.hIdx,dummy.matrix);hydrantsDirty=true;
    }
    const capAngle=intact?(clanged&&!reduced?Math.sin(r.time*28)*.26:0):-99;
    if(capAngle!==part.capAngle){
     part.capAngle=capAngle;
     dummy.position.set(valve.x,1.56,-valve.y);dummy.rotation.set(0,0,intact?capAngle:0);dummy.scale.setScalar(intact?1:0);dummy.updateMatrix();
     capsMesh.setMatrixAt(part.hIdx,dummy.matrix);capsDirty=true;
    }
    if(part.wreck)part.wreck.visible=spent;

    part.damp.material.opacity=spent?.88:r.pump?.56:.44;
    const dampHex=spent?0x2a2518:0x20281c;
    if(part.dampHex!==dampHex){part.dampHex=dampHex;part.damp.material.color.setHex(dampHex);}
    part.water.visible=level>.04;
    if(part.water.visible){
     const spread=.42+.58*level;
     part.water.material.opacity=.82*Math.min(1,level*1.5);
     part.water.scale.set((basin.w/2-.2)*spread,1,(basin.d/2-.4)*spread);
     part.water.position.y=.034+.04*level;
    }

    // Pressurized mist plumes (2.9m tall when armed) or roaring 5.8m vertical geysers when sheared off!
    if(r.pump){
     for(let jet=0;jet<JETS_PER_BASIN;jet++){
      const angle=jet*Math.PI/2+(reduced?0:r.time*(spent?.45:.25));
      const spreadR=spent?(1.35+(jet%2)*.85):(1.05+(jet%2)*.35);
      const peakH=spent?(5.6+(jet%2)*.65*(reduced?1:.9+.1*Math.sin(r.time*9+jet))):(2.85+(reduced?0:.18*Math.sin(r.time*5+jet*1.7)));
      const startY=spent?.28:1.32;
      const tx=valve.x+Math.cos(angle)*spreadR,ty=valve.y+Math.sin(angle)*spreadR;
      const at=(t,target)=>target.set(valve.x+(tx-valve.x)*t,startY+Math.sin(t*Math.PI)*peakH*(1-t*.22)-t*(startY-.06),-(valve.y+(ty-valve.y)*t));
      const thickness=spent?.048:.018;
      for(let k=0;k<SEGMENTS;k++){
       at(k/SEGMENTS,a);at((k+1)/SEGMENTS,b);delta.copy(b).sub(a);const length=delta.length();
       dummy.position.copy(a).add(b).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(up,delta.normalize());
       dummy.scale.set(thickness*(1-k/SEGMENTS*.3),Math.max(.0001,length),thickness*(1-k/SEGMENTS*.3));
       dummy.updateMatrix();streams.setMatrixAt(streamCount++,dummy.matrix);
      }
     }
    }
   }else if(part.swaleSurge){
    const swaleWet=r.won?1:level;
    part.swaleSurge.visible=swaleWet>.04;
    if(part.swaleSurge.visible){
     const spread=.48+.52*swaleWet;
     const surgeHex=r.won?0x3d655e:swaleWet>=.95?0x4c8f86:0x45756f;
     if(part.surgeHex!==surgeHex){part.surgeHex=surgeHex;part.swaleSurge.material.color.setHex(surgeHex);}
     part.swaleSurge.material.opacity=.84*Math.min(1,swaleWet*1.45);
     part.swaleSurge.scale.set((basin.w/2-.25)*spread,1,(basin.d/2-.35)*spread);
     part.swaleSurge.position.y=.048+.048*swaleWet;
    }
   }
   report[basin.id]={state:s.state,level,beacon:part.beaconHex,water:!!(part.water?.visible||part.swaleSurge?.visible)};
  }
  if(hydrantsDirty)hydrantsMesh.instanceMatrix.needsUpdate=true;
  if(capsDirty)capsMesh.instanceMatrix.needsUpdate=true;
  if(beaconMatDirty)beaconsMesh.instanceMatrix.needsUpdate=true;
  if(beaconColDirty&&beaconsMesh.instanceColor)beaconsMesh.instanceColor.needsUpdate=true;
  const streamSignature=reduced?`${r.pump?1:0}:${parts[0].intact?1:0}:${parts[1].intact?1:0}`:'';
  streams.count=streamCount;streams.visible=streamCount>0;
  if(streamCount>0&&(!reduced||streamSignature!==state.streamSignature))streams.instanceMatrix.needsUpdate=true;
  state={basins:report,streams:streamCount,streamSignature};
 }
 return {update,stats:()=>state,valves:VALVES,breaker:BREAKER,dispose(){scene.remove(root);instanced.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());owned.forEach(m=>m.dispose());}};
}
