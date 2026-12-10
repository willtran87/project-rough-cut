// Presentation-only finish for Under the Green: the shared screen finish,
// moths at the lamps, the scythe's cutting trail and small camera reactions.
// Everything here reads the run and never writes it. Moths and the trail are
// analytic in simulation time, so pause freezes them and every frame rate
// shows the same motion. Cost: at most two draw calls (moths, trail).
import * as THREE from './vendor/three/three.module.js';
import {mergeGeometries} from './vendor/three/addons/utils/BufferGeometryUtils.js';
import {createScreenFinish,LOOKS} from './screen-finish.js?v=20261209-explosion-review';
import {TRIMMER,trimmerSegment} from './under-green-trimmer.js';
import {dampLampLevel} from './under-green-atmosphere.js';
import {pumpProgress} from './under-green-pump.js';
import {createPlayerViewAtlas,buildSingleDrawGlovedReachGeometry,attachReachArticulationShader} from './player-hand-craft.js';

const MOTHS_PER_LAMP=3,TRAIL_STEPS=9,TRAIL_SECONDS=.13;
const MOTH_ROWS=['.WW..WW.','WHW..WHW','WHWAAWHW','.WWBBWW.','.SWBBWS.','..SBBS..','...TT...','........'];
const MOTH_PALETTE={W:[238,226,190,242],H:[255,248,224,255],S:[198,182,142,216],A:[142,118,88,228],B:[104,84,60,248],T:[90,72,52,196]};
function createMothTexture(){
 const data=new Uint8Array(8*8*4);
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){const px=MOTH_PALETTE[MOTH_ROWS[r][c]];if(px)data.set(px,((7-r)*8+c)*4);}
 const t=new THREE.DataTexture(data,8,8,THREE.RGBAFormat,THREE.UnsignedByteType);
 t.colorSpace=THREE.SRGBColorSpace;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;
}
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
// Door thrown open: accelerates into its stop, then rebounds twice.
export function arrivalDoorAngle(phase,age,doorSeconds,reduced=false){
 if(phase==='absent')return 0;if(phase!=='enter')return -1.6;
 const t=clamp(age/doorSeconds);if(t<1)return -1.6*t*t;
 if(reduced)return -1.6;
 const s=age-doorSeconds;return -1.6*(1-.085*Math.exp(-3.4*s)*Math.abs(Math.sin(7.5*s)));
}
// One moth's place around its lamp. Two summed orbits read as fluttering.
export function mothSample(lamp,index,time){
 const seed=lamp.x*1.31+lamp.y*.77+index*2.399,rate=1.7+(index%3)*.55,a=time*rate+seed,b=time*rate*2.3+seed*1.7;
 const radius=.2+.11*Math.sin(b*.37+index),height=(lamp.height||2.8)-.34;
 return {x:lamp.x+Math.cos(a)*radius+Math.cos(b)*.05,y:lamp.y+Math.sin(a)*radius*.8+Math.sin(b*1.3)*.05,height:height+Math.sin(a*1.3+index)*.12+Math.sin(b)*.03,flap:.55+.45*Math.sin(time*31+seed)};
}

export function createDrainPolish({scene,camera,renderer,lamps,software=false,reduced=false,filmGrain=true}){
 const finish=createScreenFinish(THREE,renderer,{look:LOOKS.underGreen,level:software?'off':'high',reduced,deferWarm:true});
 const baseGrain=LOOKS.underGreen.grain;if(!filmGrain)finish.setLook({grain:0});
 let effects=true,qualityFinish='high';
 // Moths: one instanced draw with a crisp 8x8 pixel-art V-winged silhouette.
 const mothTexture=createMothTexture(),mothGeometry=new THREE.PlaneGeometry(1,1),mothMaterial=new THREE.MeshBasicMaterial({map:mothTexture,color:0xe8dec0,transparent:true,alphaTest:.08,opacity:.9,depthWrite:false,side:THREE.DoubleSide});mothMaterial.forceSinglePass=true;// camera-facing cards: the back-face pass draws nothing
 const moths=new THREE.InstancedMesh(mothGeometry,mothMaterial,lamps.length*MOTHS_PER_LAMP),dummy=new THREE.Object3D();
 moths.name='Lamp moths';moths.frustumCulled=false;moths.instanceMatrix.setUsage(THREE.DynamicDrawUsage);moths.count=0;scene.add(moths);
 // Scythe trail: a short ribbon behind the blade for the cut itself.
 const trailGeometry=new THREE.BufferGeometry(),trailPositions=new Float32Array(TRAIL_STEPS*2*3),trailColors=new Float32Array(TRAIL_STEPS*2*3),trailIndex=[];
 for(let i=0;i<TRAIL_STEPS-1;i++){const a=i*2;trailIndex.push(a,a+1,a+2,a+1,a+3,a+2);}
 trailGeometry.setAttribute('position',new THREE.BufferAttribute(trailPositions,3).setUsage(THREE.DynamicDrawUsage));trailGeometry.setAttribute('color',new THREE.BufferAttribute(trailColors,3).setUsage(THREE.DynamicDrawUsage));trailGeometry.setIndex(trailIndex);
 const trailMaterial=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false,forceSinglePass:true});// additive: pass order cannot change the sum
 const trail=new THREE.Mesh(trailGeometry,trailMaterial);trail.name='Scythe cutting trail';trail.frustumCulled=false;trail.visible=false;trail.renderOrder=4;scene.add(trail);
 // First-person pixel-textured twill-sleeved, work-gloved operator hand during
 // pump lever, record pickup and sluice actions (1 draw call, GPU wrist/finger curl).
 const handAtlas=createPlayerViewAtlas(THREE);
 renderer.initTexture(handAtlas);
 const handCurl={value:new THREE.Vector2(0,0)};
 const handGeometry=buildSingleDrawGlovedReachGeometry(THREE,mergeGeometries);
 const handMaterial=new THREE.MeshBasicMaterial({map:handAtlas,vertexColors:true,fog:false});
 attachReachArticulationShader(handMaterial,handCurl);
 const reachHand=new THREE.Mesh(handGeometry,handMaterial);reachHand.name='PlayerInteractionHand';reachHand.frustumCulled=false;reachHand.visible=false;reachHand.renderOrder=6;scene.add(reachHand);
 const state={moths:0,trail:false,fovKick:0,shake:0,tension:0};
 let owner=null,lastTime=0,sprint=0,lastHits=0,hitAt=-9,sealAt=-9,sealed=false,missAt=-9;
 function updateMoths(r,calm){
  let count=0;
  if(effects&&!software)for(let l=0;l<lamps.length;l++){
   const lamp=lamps[l];if(Math.hypot(lamp.x-r.player.x,lamp.y-r.player.y)>26)continue;
   const lit=dampLampLevel(r.time,l,calm);
   for(let i=0;i<MOTHS_PER_LAMP;i++){
    const m=mothSample(lamp,i,calm?0:r.time);dummy.position.set(m.x,m.height,-m.y);dummy.quaternion.copy(camera.quaternion);
    if(!calm)dummy.rotateZ(Math.sin(r.time*2.4+l*1.7+i*2.1)*.34);
    // A failing lamp loses its moths' glow rather than the insects.
    const size=.038*(.5+.5*lit);dummy.scale.set(size*(.48+m.flap*.88),size,1);dummy.updateMatrix();moths.setMatrixAt(count++,dummy.matrix);
   }
  }
  moths.count=count;moths.visible=count>0;if(count)moths.instanceMatrix.needsUpdate=true;state.moths=count;
 }
 function updateTrail(r){
  const j=r.joe,sweeping=j.phase==='sweep'&&!j.weaponBlocked,after=j.phase==='recover'&&!j.recoveryBlocked;
  const head=sweeping?j.age:after?TRIMMER.sweepSeconds+j.age:-1;
  trail.visible=effects&&head>=0&&head-TRAIL_SECONDS<TRIMMER.sweepSeconds;state.trail=trail.visible;
  if(!trail.visible)return;
  for(let i=0;i<TRAIL_STEPS;i++){
   const f=i/(TRAIL_STEPS-1),age=clamp(head-TRAIL_SECONDS*(1-f),0,TRIMMER.sweepSeconds),s=trimmerSegment({x:j.x,y:j.y,yaw:j.attackYaw??j.yaw,phase:'sweep',age});
   // Fades toward its tail, and out altogether once the blade has stopped.
   const level=f*f*clamp(1-(head-TRIMMER.sweepSeconds)/TRAIL_SECONDS)*.3,o=i*6;
   trailPositions[o]=s.near.x+(s.far.x-s.near.x)*.55;trailPositions[o+1]=s.near.height+(s.far.height-s.near.height)*.55;trailPositions[o+2]=-(s.near.y+(s.far.y-s.near.y)*.55);
   trailPositions[o+3]=s.far.x;trailPositions[o+4]=s.far.height;trailPositions[o+5]=-s.far.y;
   trailColors[o]=level*.5;trailColors[o+1]=level*.56;trailColors[o+2]=level*.5;trailColors[o+3]=level*.86;trailColors[o+4]=level*.95;trailColors[o+5]=level*.84;
  }
  trailGeometry.attributes.position.needsUpdate=true;trailGeometry.attributes.color.needsUpdate=true;
 }
 return {
  finish,
  setQuality(preset){effects=preset.effects!==false;qualityFinish=preset.finish;finish.setLevel(software?'off':preset.finish);},
  setFilmGrain(on){finish.setLook({grain:on?baseGrain:0});},
  // feel: {tension 0..1, pulse 0..1, flash 0..1, missAt (run time of the last near miss)}.
  update(r,prefs,feel={},photo=false){
   const calm=!!prefs.reduced,p=r.player;
   if(owner!==r||r.time<lastTime){owner=r;sprint=0;lastHits=r.waterHits;hitAt=sealAt=missAt=-9;sealed=r.finished;}
   const dt=clamp(r.time-lastTime,0,.1);lastTime=r.time;
   updateMoths(r,calm);updateTrail(r);
   finish.setReduced(calm);
   const breach=feel.breach;
   const breachTension=breach?.active?Math.max(feel.tension||0,breach.age<breach.burstAt?.45+.35*(breach.age/breach.burstAt):.85):feel.tension||0;
   const breachFlash=breach?.active?Math.max(feel.flash||0,breach.flash||0):feel.flash||0;
   finish.setTension(photo?0:breachTension);finish.setPulse(photo?0:feel.pulse||0);finish.setFlash(photo?0:breachFlash,0xd8e6dc);
   state.tension=breachTension;
   if(r.waterHits>lastHits)hitAt=r.time;lastHits=r.waterHits;
   if(r.finished&&!sealed)sealAt=r.time;sealed=r.finished;
   if(Number.isFinite(feel.missAt))missAt=feel.missAt;
   // The lamps dip as the service door is thrown open (or follow the staged breach sputter).
   const j=r.joe,dip=photo||calm?1:breach?.active?(.78+.22*Math.min(1,breach.lampScale??1)):j.phase==='enter'&&j.age<.42?(Math.sin(j.age*47)>.1?.74:.93):1;finish.setFade(dip);
   if(photo||calm||breach?.active){sprint=0;state.fovKick=state.shake=0;reachHand.visible=false;return;}
   // Running opens the view a little; impacts shake it briefly.
   sprint+=((p.sprinting&&p.speed>4?1:0)-sprint)*(1-Math.exp(-dt*6));
   const amount=clamp((prefs.cameraBob??.25)/.25),kick=sprint*2.6*amount;
   const pulse=(at,seconds,size)=>{const age=r.time-at;return age>=0&&age<seconds?size*(1-age/seconds)**2:0;};
   const shake=(pulse(hitAt,.45,.022)+pulse(sealAt,.5,.012)+pulse(missAt,.3,.014))*amount;
   state.fovKick=kick;state.shake=shake;
   // Each Use action leans the view into the control and extends the gloved operator hand.
   const useAge=r.time-(feel.useAt??-9),work=r.work&&Math.abs(p.rearAngle||0)<.45?r.work:null,workP=work&&work.duration>0?clamp(work.progress/work.duration):0;
   if((useAge>=0&&useAge<.46)||work){
    const u=work?workP:clamp(useAge/.46);
    const reach=work?Math.min(1,(r.work.progress+.12)*5):Math.sin(Math.PI*u);
    const lean=reach*reach*amount;
    camera.rotation.x-=.032*lean;camera.position.y-=.022*lean;state.useLean=lean;
    const isWheel=work?.id==='headgate',wheelA=u*Math.PI*5;
    const pull=work?(isWheel?.04+.03*Math.sin(wheelA):u*.11):Math.sin(Math.min(1,u*1.8)*Math.PI)*.05;
    const crankX=isWheel?.045*Math.cos(wheelA):0,crankY=isWheel?.045*Math.sin(wheelA):0;
    let localLamp=0;
    for(let l=0;l<lamps.length;l++){
     const d=Math.hypot(lamps[l].x-p.x,lamps[l].y-p.y);
     if(d<14)localLamp=Math.max(localLamp,(1-d/14)**1.4*dampLampLevel(r.time,l,calm));
    }
    const shade=clamp(.34+.56*localLamp,0.28,0.92);
    handMaterial.color.setRGB(shade,shade*.98,shade*.94);
    const hx=camera.aspect<1?.11:.19,vmScale=.55;
    const gripCurl=work?-.64*Math.min(1,reach*1.4):-.50*Math.sin(Math.min(1,u*1.6)*Math.PI);
    const wristFlex=work?-.18*u+.08*reach+(isWheel?.09*Math.sin(wheelA):0):-.16*Math.sin(Math.PI*u);
    handCurl.value.set(wristFlex,gripCurl);
    reachHand.visible=true;
    reachHand.scale.setScalar(vmScale);
    reachHand.position.set((hx-.02*pull+crankX)*vmScale,(-.36+.13*reach-.05*pull+crankY)*vmScale,(-.44-.08*reach+.04*pull)*vmScale).applyQuaternion(camera.quaternion).add(camera.position);
    reachHand.quaternion.copy(camera.quaternion);reachHand.rotateY(.10*reach);reachHand.rotateX(.18*reach-.28*pull);reachHand.rotateZ(-.12+.06*reach+(isWheel?.14*Math.cos(wheelA):0));
   }else{state.useLean=0;reachHand.visible=false;}
   if(kick>.01){camera.fov+=kick;camera.updateProjectionMatrix();}
   if(shake>0){camera.rotation.z+=Math.sin(r.time*83)*shake;camera.rotation.x+=Math.sin(r.time*67+1)*shake*.6;camera.position.y+=Math.sin(r.time*71)*shake*.5;}
  },
  // Call after the scene has been drawn to the screen.
  apply(r){return finish.apply(r.time);},
  stats:()=>({...state,level:finish.level,applied:finish.applied,qualityFinish,effects,extraDraws:(moths.visible?1:0)+(trail.visible?1:0)+(reachHand.visible?1:0)}),
  dispose(){finish.dispose();moths.removeFromParent();trail.removeFromParent();reachHand.removeFromParent();mothTexture.dispose();mothGeometry.dispose();mothMaterial.dispose();trailGeometry.dispose();trailMaterial.dispose();handAtlas.dispose();handGeometry.dispose();handMaterial.dispose();}
 };
}
