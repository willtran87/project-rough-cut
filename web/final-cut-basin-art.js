import * as THREE from './vendor/three/three.module.js';
import {mergeGeometries} from './vendor/three/addons/utils/BufferGeometryUtils.js';
import {BASINS,FAIRWAY_HYDRANTS,VALVES,BREAKER} from './final-cut-basin-layout.js';
import {PUMP,SWALE} from './final-cut-course.js';
import {WATER_SHEEN_GLSL} from './final-cut-water-sheen.js';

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

 const tint=new THREE.Color(),waterTime={value:0},floodWash={value:1};
 const makeWaterMat=swale=>{
  const m=own(new THREE.MeshLambertMaterial({color:swale?'#48827a':'#68a8a0',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
  m.onBeforeCompile=s=>{
   s.uniforms.uBasinTime=waterTime;s.uniforms.uBasinFlood=floodWash;
   s.vertexShader='varying vec2 vBasinUv;varying vec3 vBasinWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBasinUv=uv*2.-1.;vBasinWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
   // Dark standing water: a ragged silted margin, slow widening rings from the
   // inflow, and the night sky and floodlight banks broken across its ripples.
   s.fragmentShader='uniform float uBasinTime;uniform float uBasinFlood;\nvarying vec2 vBasinUv;varying vec3 vBasinWorld;float gBasinRing=0.;\n'+WATER_SHEEN_GLSL+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 bp=floor(vBasinUv*34.)/34.;
    float br=length(bp),bn=fract(sin(dot(floor(vBasinUv*34.),vec2(12.9898,78.233)))*43758.5453);
    float rings=sin(br*17.-uBasinTime*2.4+sin(bp.x*7.)*.6);
    gBasinRing=step(.86,rings)*(1.-smoothstep(.12,.74,br));
    float shore=smoothstep(.70,.96,br+(bn-.5)*.12);
    diffuseColor.rgb=mix(diffuseColor.rgb*.34,vec3(.105,.11,.075),shore*.7);
    diffuseColor.a*=1.-smoothstep(.90,1.0,br+(bn-.5)*.10);
   `).replace('#include <opaque_fragment>',`outgoingLight=fcWaterSheen(outgoingLight,vBasinWorld,fcWaterRipple(vBasinWorld,uBasinTime)+vec2(gBasinRing*.11),uBasinFlood);
    #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'final-cut-basin-water-v4-'+(swale?'swale':'hollow');
  return m;
 };

 // Damp ground soaks outward with a ragged, feathered edge and stays wettest
 // at the hydrant foot, instead of reading as a hard dark oval on the lawn.
 const makeDampMat=(color,opacity)=>{
  const m=own(new THREE.MeshLambertMaterial({color,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 vBasinUv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBasinUv=uv*2.-1.;');
   s.fragmentShader='varying vec2 vBasinUv;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float dampR=length(vBasinUv),dampN=fract(sin(dot(floor(vBasinUv*30.),vec2(12.9898,78.233)))*43758.5453);
    diffuseColor.a*=(1.-smoothstep(.46,.97,dampR+(dampN-.5)*.16))*(.84+.16*dampN);
    diffuseColor.a=min(1.,diffuseColor.a+.42*(1.-smoothstep(.08,.30,dampR)));`);
  };
  m.customProgramCacheKey=()=>'final-cut-damp-ground-1';
  return m;
 };
 const grateMat=own(new THREE.MeshLambertMaterial({color:'#3c4a47',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}));
 const parts=BASINS.map((basin,index)=>{
  const valve=VALVES.find(v=>v.basin===basin.id),part={basin,valve,index,beaconHex:'',intact:null,capAngle:NaN};
  if(!basin.final){
   // Dry hollows remain visibly readable as sunken dark clay catch-basins with an iron storm collar.
   part.damp=new THREE.Mesh(disc,makeDampMat('#23291d',.46));
   part.damp.position.set(basin.x,.012,-basin.y);part.damp.scale.set(basin.w/2,1,basin.d/2-.3);part.damp.renderOrder=2;part.damp.visible=true;root.add(part.damp);
   part.collar=new THREE.Mesh(grateRing,grateMat);
   part.collar.position.set(basin.x,.018,-basin.y);part.collar.renderOrder=2;root.add(part.collar);
   part.water=new THREE.Mesh(disc,makeWaterMat(false));
   part.water.position.set(basin.x,.034,-basin.y);part.water.renderOrder=3;part.water.visible=false;root.add(part.water);

   // Detached sheared cutting-wing assembly skids across the mud and stays as crouch cover!
   const wreck=new THREE.Group();
   const restX=basin.x+(basin.wingSide<0?-1.35:1.35),restZ=-basin.y+.55,restRotY=basin.wingSide<0?.42:-.38;
   wreck.position.set(restX,.18,restZ);wreck.rotation.set(.16,restRotY,basin.wingSide*.28);wreck.visible=false;
   const deck=new THREE.Mesh(unitBox,materials.green);deck.scale.set(2.4,.22,1.25);deck.position.set(0,.16,0);
   const trim=new THREE.Mesh(unitBox,materials.cream);trim.scale.set(2.42,.24,.28);trim.position.set(0,.32,.42);
   const reel=new THREE.Mesh(unitBox,materials.metal);reel.scale.set(2.3,.42,.42);reel.position.set(0,.02,-.28);reel.rotation.x=.5;
   const guard=new THREE.Mesh(unitBox,materials.red);guard.scale.set(.14,.28,1.18);guard.position.set(basin.wingSide*1.18,.22,0);
   const arm=new THREE.Mesh(unitBox,materials.dark);arm.scale.set(.22,.68,.24);arm.position.set(-basin.wingSide*.95,.54,.18);arm.rotation.z=basin.wingSide*.35;
   wreck.add(deck,trim,reel,guard,arm);root.add(wreck);part.wreck=wreck;part.wreckRest={x:restX,z:restZ,ry:restRotY};

   const hIdx=FAIRWAY_HYDRANTS.indexOf(basin);part.hIdx=hIdx;
   dummy.position.set(valve.x,0,-valve.y);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();hydrantsMesh.setMatrixAt(hIdx,dummy.matrix);
   dummy.position.set(valve.x,1.56,-valve.y);dummy.updateMatrix();capsMesh.setMatrixAt(hIdx,dummy.matrix);
   dummy.position.set(valve.x,2.04,-valve.y);dummy.updateMatrix();beaconsMesh.setMatrixAt(index,dummy.matrix);
  }else{
   // Always-visible recessed dark-clay Nursery Swale floor & storm-drain collar so the sinkhole reads before flooding.
   part.swaleBed=new THREE.Mesh(disc,makeDampMat('#1d2419',.62));
   part.swaleBed.position.set(basin.x,.014,-basin.y);part.swaleBed.scale.set(basin.w/2-.15,1,basin.d/2-.25);part.swaleBed.renderOrder=2;root.add(part.swaleBed);
   part.swaleCollar=new THREE.Mesh(grateRing,grateMat);
   part.swaleCollar.position.set(basin.x-3.2,.02,-basin.y);part.swaleCollar.scale.set(1.15,1,1.15);part.swaleCollar.renderOrder=2;root.add(part.swaleCollar);
   part.swaleSurge=new THREE.Mesh(disc,makeWaterMat(true));
   part.swaleSurge.position.set(basin.x,.045,-basin.y);part.swaleSurge.renderOrder=3;part.swaleSurge.visible=false;root.add(part.swaleSurge);
   dummy.position.set(valve.x,1.82,-valve.y);dummy.rotation.set(0,0,0);dummy.scale.set(1.15,1.15,1.15);dummy.updateMatrix();beaconsMesh.setMatrixAt(index,dummy.matrix);
  }
  beaconsMesh.setColorAt(index,tint.set(BEACON.unprimed));
  return part;
 });
 hydrantsMesh.computeBoundingSphere();capsMesh.computeBoundingSphere();beaconsMesh.computeBoundingSphere();

 // Pressurized spray: one instanced, shader-animated draw per scene holds every
 // ballistic droplet, the drifting mist, each beacon halo and the cyan light the
 // beacon throws on the wet turf. Nothing is written per frame except uniforms.
 const DROPS=software?140:900,MIST=software?12:44,PER=DROPS+MIST+2,sprayCount=PER*FAIRWAY_HYDRANTS.length;
 const sprayGeo=keep(new THREE.InstancedBufferGeometry());
 sprayGeo.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));sprayGeo.setIndex([0,1,2,0,2,3]);
 {const seed=new Float32Array(sprayCount*4),slot=new Float32Array(sprayCount*2);let rnd=7919;const rand=()=>{rnd=(rnd*16807)%2147483647;return rnd/2147483647;};
  for(let h=0;h<FAIRWAY_HYDRANTS.length;h++)for(let i=0;i<PER;i++){const n=h*PER+i;for(let k=0;k<4;k++)seed[n*4+k]=rand();slot[n*2]=h;slot[n*2+1]=i<DROPS?0:i<DROPS+MIST?1:i===DROPS+MIST?2:3;}
  sprayGeo.setAttribute('aSeed',new THREE.InstancedBufferAttribute(seed,4));sprayGeo.setAttribute('aSlot',new THREE.InstancedBufferAttribute(slot,2));sprayGeo.instanceCount=sprayCount;}
 const sprayUniforms={uTime:waterTime,uHydrant:{value:FAIRWAY_HYDRANTS.map(()=>new THREE.Vector4())},uTint:{value:FAIRWAY_HYDRANTS.map(()=>new THREE.Vector3())},uBeacon:{value:FAIRWAY_HYDRANTS.map(()=>2.04)}};
 const sprayMaterial=own(new THREE.ShaderMaterial({uniforms:sprayUniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,forceSinglePass:true,
  vertexShader:`attribute vec4 aSeed;attribute vec2 aSlot;uniform float uTime;uniform vec4 uHydrant[${FAIRWAY_HYDRANTS.length}];uniform vec3 uTint[${FAIRWAY_HYDRANTS.length}];uniform float uBeacon[${FAIRWAY_HYDRANTS.length}];
   varying vec2 vUv;varying vec4 vColor;varying float vKind;
   void main(){
    vec4 H;vec3 tint;float beaconY;
    ${FAIRWAY_HYDRANTS.map((_,i)=>`${i?'else ':''}if(aSlot.x<${i}.5){H=uHydrant[${i}];tint=uTint[${i}];beaconY=uBeacon[${i}];}`).join('')}
    float mode=H.w,kind=aSlot.y,geyser=step(1.5,mode);vKind=kind;vUv=position.xy*2.;
    vec3 c=vec3(H.x,0.,H.z);float size=.05,alpha=0.,stretch=1.;vec3 col=tint;vec2 streak=vec2(0.,1.);
    if(kind<.5){
     if(mode<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
     // Ballistic droplet: launched from the nozzle, gone the moment it lands.
     float vy=mix(4.6,7.3,aSeed.z*aSeed.z*.4+aSeed.z*.6)*mix(1.,1.46,geyser),vr=mix(.03,1.15,aSeed.w*aSeed.w*aSeed.w)*mix(1.,1.7,geyser);
     float flight=(vy+sqrt(vy*vy+19.6*H.y))/9.8,t=fract(uTime/flight+aSeed.x),s=t*flight,ang=aSeed.y*6.2832+aSeed.x*3.;
     c+=vec3(cos(ang)*vr*s,H.y+vy*s-4.9*s*s,sin(ang)*vr*s);
     size=mix(.009,.019,aSeed.x)*mix(1.,1.5,geyser)*(1.+.5*t);
     vec3 vel=vec3(cos(ang)*vr,vy-9.8*s,sin(ang)*vr);streak=(viewMatrix*vec4(vel,0.)).xy;float sp=length(streak);streak=sp>.001?streak/sp:vec2(0.,1.);stretch=1.6+min(sp*.75,5.5);
     alpha=(.34+.4*aSeed.y)*smoothstep(0.,.03,t)*(1.-smoothstep(.9,1.,t));
     col=mix(vec3(.80,.95,.92),tint,.38);
    }else if(kind<1.5){
     if(mode<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
     // Mist: slow banks hanging at the crown of the plume and rolling off the turf.
     float t=fract(uTime*.16*(.7+.6*aSeed.w)+aSeed.x),ang=aSeed.y*6.2832+uTime*.1,crown=step(.5,aSeed.z);
     float top=H.y+mix(2.3,5.2,geyser),rad=mix(.35,1.5,aSeed.w)*mix(1.,1.6,geyser)*(.55+.75*t);
     c+=vec3(cos(ang)*rad,mix(.18+.5*t,top*(.55+.35*aSeed.x)-t*.7,crown),sin(ang)*rad+t*.5);
     size=mix(.9,2.0,t)*mix(1.,1.5,geyser);alpha=.17*sin(t*3.1416);
     col=mix(vec3(.50,.66,.66),tint,.45);
    }else if(kind<2.5){
     c.y=beaconY;size=2.3;alpha=.50;
    }else{
     c.y=.075;size=11.5;alpha=.34;
    }
    vColor=vec4(col,alpha);
    if(kind>2.5){gl_Position=projectionMatrix*viewMatrix*vec4(c+vec3(position.x,0.,position.y)*size,1.);}
    else{vec4 mv=viewMatrix*vec4(c,1.);mv.xy+=(vec2(streak.y,-streak.x)*position.x+streak*position.y*stretch)*size;gl_Position=projectionMatrix*mv;}
   }`,
  fragmentShader:`varying vec2 vUv;varying vec4 vColor;varying float vKind;
   void main(){
    float d=length(vUv),a=vColor.a;
    if(vKind<.5){a*=(1.-abs(vUv.x))*(.25+.75*smoothstep(-1.,.7,vUv.y));}
    else if(vKind<1.5){if(d>=1.)discard;float soft=1.-d;soft*=soft;a*=soft;}
    else if(vKind<2.5){if(d>=1.)discard;a*=pow(1.-d,3.2);}
    else{if(d>=1.)discard;float f=1.-d;a*=f*f*(.86+.14*step(.5,fract(dot(floor(vUv*46.),vec2(.37,.61)))));}
    gl_FragColor=vec4(vColor.rgb*a,1.);
   }`}));
 const spray=new THREE.Mesh(sprayGeo,sprayMaterial);spray.name='FinalCutHydrantSpray';spray.frustumCulled=false;spray.renderOrder=22;spray.matrixAutoUpdate=false;root.add(spray);

 let state={};
 function update(r,reduced=false,wash=1){
  waterTime.value=reduced?0:r.time;floodWash.value=wash;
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
    beaconsMesh.setColorAt(index,tint);beaconColDirty=true;part.tr=tint.r;part.tg=tint.g;part.tb=tint.b;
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
    if(part.wreck){
     part.wreck.visible=spent;
     if(spent){
      const slide=reduced?1:Math.min(1,(s.age||0)/.65),ease=1-(1-slide)**3,wr=part.wreckRest;
      part.wreck.position.set(valve.x+(wr.x-valve.x)*ease,.18+(1-ease)*.34*Math.sin(slide*Math.PI),-valve.y+(wr.z+valve.y)*ease);
      part.wreck.rotation.y=wr.ry+(1-ease)*basin.wingSide*.85;
     }
    }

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
    sprayUniforms.uHydrant.value[part.hIdx].set(valve.x,spent?.28:1.78,-valve.y,r.pump?(spent?2:1):0);
    sprayUniforms.uTint.value[part.hIdx].set(part.tr||0,part.tg||0,part.tb||0);sprayUniforms.uBeacon.value[part.hIdx]=beaconY;
    if(r.pump)streamCount+=DROPS+MIST;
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
  state={basins:report,streams:streamCount,spray:sprayCount};
 }
 return {update,stats:()=>state,valves:VALVES,breaker:BREAKER,dispose(){scene.remove(root);instanced.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());owned.forEach(m=>m.dispose());}};
}
