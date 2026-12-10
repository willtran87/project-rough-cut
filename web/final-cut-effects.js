import * as THREE from './vendor/three/three.module.js';
import {mergeGeometries} from './vendor/three/addons/utils/BufferGeometryUtils.js';
import {REFUGES,MOVEMENT} from './final-cut-course.js';
import {BASINS} from './final-cut-basin-layout.js';
import {FLOOD_MASTS} from './final-cut-atmosphere.js';
import {footstepSurface} from './final-cut-footsteps.js';
import {groundHeight} from './final-cut-arrival-layout.js';
import {RIG_WHEELS} from './final-cut-rig.js?v=20261209-explosion-review';
import {radioPosition} from './final-cut-ending.js';
import {createPlayerViewAtlas,buildSingleDrawGlovedReachGeometry,attachReachArticulationShader,buildSingleDrawGlovedClubGeometry} from './player-hand-craft.js';

// Decorative life for the final round, all in ONE instanced draw: moths at the
// shelter lamps, ground mist over the hollows, floodlight glints on standing
// water, the Use highlight ring, and pooled contact particles (footfalls,
// wheel spray, splinters, sparks, splashes, a flushed bird). A second, tiny
// instanced draw is the chipping club, visible only while aiming or swinging.
//
// Everything follows simulation time and events that already happened; nothing
// here writes to the run, and its random numbers are its own. Paused is a
// frozen frame. Reduced motion keeps the still elements and drops the bursts.
const CELLS=4,ROWS=2,CELL=64,POOL=560,FIXED=64,CAPACITY=POOL+FIXED;
const SPRITE={puff:0,moth:1,drop:2,spark:3,chunk:4,bird:5,ring:6,streak:7};
const LAMP_SITES=[...REFUGES.map(s=>({x:s.x,y:2.25,z:-s.y})),{x:-8,y:7.85,z:-4},{x:12,y:8.6,z:-94.5}];
const MOTHS_PER_LAMP=5;
// Where low mist gathers: ground-hugging ribbons over each hollow and along the swale.
const MIST=BASINS.flatMap((b,i)=>[0,1,2].map(k=>({x:b.x+Math.sin(i*5.1+k*2.3)*b.w*.65,z:-b.y+Math.cos(i*3.7+k*1.9)*b.d*.55,size:2.1+((i*3+k*5)%4)*.28,phase:i*1.7+k*2.9})));
const hex=c=>{const v=new THREE.Color(c);return [v.r,v.g,v.b];};
const TINT={dust:hex('#8f8a78'),turf:hex('#5d7440'),mud:hex('#3d3626'),water:hex('#a9c9c4'),wood:hex('#7c6a48'),spark:hex('#ffd58a'),moth:hex('#e9dfbd'),bird:hex('#0d1316'),mint:hex('#9be6d1'),lamp:hex('#ffe1a4'),mistNight:hex('#4b6468'),mistLit:hex('#a3b8b1'),bentgrass:hex('#5ca637'),ryegrass:hex('#3c7824'),fescue:hex('#89c74c'),thatch:hex('#a3914e'),clover:hex('#e8f2c9'),sweater:hex('#1f3526'),chaff:hex('#b8d496'),popRing:hex('#a9e86b'),dewSpark:hex('#efffdc'),coreIvory:hex('#fffbe0'),pollenGold:hex('#ffe680'),petalRose:hex('#f7dce8'),radioAmber:hex('#ff7b36')};

function paintAtlas(){
 const c=document.createElement('canvas');c.width=CELLS*CELL;c.height=ROWS*CELL;const g=c.getContext('2d');
 const at=(i,draw)=>{g.save();g.translate((i%CELLS)*CELL+CELL/2,Math.floor(i/CELLS)*CELL+CELL/2);draw();g.restore();};
 at(SPRITE.puff,()=>{const r=g.createRadialGradient(0,0,0,0,0,30);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.45,'rgba(255,255,255,.38)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(-32,-32,64,64);});
 at(SPRITE.moth,()=>{g.fillStyle='#fff';for(const s of [-1,1]){g.beginPath();g.moveTo(0,-2);g.quadraticCurveTo(s*26,-22,s*24,2);g.quadraticCurveTo(s*14,12,0,4);g.fill();}g.fillStyle='rgba(120,110,90,1)';g.fillRect(-2,-8,4,16);});
 at(SPRITE.drop,()=>{const r=g.createRadialGradient(0,0,0,0,0,12);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.scale(.55,1.6);g.beginPath();g.arc(0,0,12,0,7);g.fill();});
 at(SPRITE.spark,()=>{const r=g.createRadialGradient(0,0,0,0,0,26);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.85)');r.addColorStop(.4,'rgba(255,255,255,.16)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(-32,-32,64,64);});
 at(SPRITE.chunk,()=>{g.fillStyle='#fff';g.beginPath();g.moveTo(-14,-6);g.lineTo(-2,-16);g.lineTo(13,-9);g.lineTo(16,6);g.lineTo(3,15);g.lineTo(-12,10);g.closePath();g.fill();g.fillStyle='rgba(150,150,150,1)';g.beginPath();g.moveTo(-2,-16);g.lineTo(13,-9);g.lineTo(3,-2);g.closePath();g.fill();});
 at(SPRITE.bird,()=>{g.fillStyle='#fff';g.beginPath();g.moveTo(-28,-4);g.quadraticCurveTo(-14,-18,-3,-2);g.lineTo(0,-6);g.lineTo(3,-2);g.quadraticCurveTo(14,-18,28,-4);g.quadraticCurveTo(12,-6,4,6);g.lineTo(0,12);g.lineTo(-4,6);g.quadraticCurveTo(-12,-6,-28,-4);g.fill();});
 at(SPRITE.ring,()=>{g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=3.5;g.beginPath();g.arc(0,0,25,0,7);g.stroke();g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=8;g.beginPath();g.arc(0,0,25,0,7);g.stroke();});
 at(SPRITE.streak,()=>{const r=g.createRadialGradient(0,0,0,0,0,30);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(-32,-32,64,64);});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;return t;
}
const VERT=`attribute vec4 iPos,iCol,iInfo;varying vec2 vUv;varying vec4 vCol;varying float vAdd,vFog;uniform float fogNear,fogFar;
void main(){
 float c=cos(iInfo.y),s=sin(iInfo.y);vec2 q=position.xy*vec2(iInfo.w,1.);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*iPos.w;
 vec4 mv;if(mod(iInfo.z,2.)>.5)mv=viewMatrix*vec4(iPos.xyz+vec3(q.x,0.,q.y),1.);else{mv=viewMatrix*vec4(iPos.xyz,1.);mv.xy+=q;}
 gl_Position=projectionMatrix*mv;
 vUv=vec2((mod(iInfo.x,${CELLS}.)+position.x+.5)/${CELLS}.,1.-(floor(iInfo.x/${CELLS}.)+.5-position.y)/${ROWS}.);
 vCol=iCol;vAdd=step(1.5,iInfo.z);vFog=smoothstep(fogNear,fogFar,-mv.z);
}`;
const FRAG=`uniform sampler2D map;uniform vec3 fogColor;varying vec2 vUv;varying vec4 vCol;varying float vAdd,vFog;
void main(){vec4 t=texture2D(map,vUv);float a=t.a*vCol.a;if(a<.004)discard;
 vec3 c=mix(t.rgb*vCol.rgb,fogColor*(1.-vAdd),vFog);gl_FragColor=vec4(c*a,a*(1.-vAdd));}`;

export function createFinalCutEffects(scene,camera,{lite=false}={}){
 const map=paintAtlas(),plane=new THREE.PlaneGeometry(1,1),geometry=new THREE.InstancedBufferGeometry();
 geometry.index=plane.index;geometry.setAttribute('position',plane.attributes.position);
 const pos=new Float32Array(CAPACITY*4),col=new Float32Array(CAPACITY*4),info=new Float32Array(CAPACITY*4);
 const aPos=new THREE.InstancedBufferAttribute(pos,4),aCol=new THREE.InstancedBufferAttribute(col,4),aInfo=new THREE.InstancedBufferAttribute(info,4);
 for(const a of [aPos,aCol,aInfo])a.setUsage(THREE.DynamicDrawUsage);
 geometry.setAttribute('iPos',aPos);geometry.setAttribute('iCol',aCol);geometry.setAttribute('iInfo',aInfo);geometry.instanceCount=0;
 const uniforms={map:{value:map},fogColor:{value:new THREE.Color()},fogNear:{value:42},fogFar:{value:138}};
 const material=new THREE.ShaderMaterial({uniforms,vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});
 const mesh=new THREE.Mesh(geometry,material);mesh.name='FinalCutEffects';mesh.frustumCulled=false;mesh.renderOrder=6;scene.add(mesh);
 // The chipping club and interaction reach hand share sculpted pixel-textured
 // twill sleeves, buttoned cuffs, and stitched suede/leather work gloves.
 const armMap=createPlayerViewAtlas(THREE);
 const clubGeometry=buildSingleDrawGlovedClubGeometry(THREE,mergeGeometries);
 const clubMaterial=new THREE.MeshBasicMaterial({map:armMap,vertexColors:true,fog:false,depthTest:true,depthWrite:true});
 const club=new THREE.Mesh(clubGeometry,clubMaterial),clubPivot=new THREE.Group();
 club.name='FinalCutClub';club.frustumCulled=false;club.renderOrder=20;clubPivot.add(club);camera.add(clubPivot);
 const reachCurl={value:new THREE.Vector2(0,0)};
 const reachGeometry=buildSingleDrawGlovedReachGeometry(THREE,mergeGeometries);
 const reachMaterial=new THREE.MeshBasicMaterial({map:armMap,vertexColors:true,fog:false,depthTest:true,depthWrite:true});
 attachReachArticulationShader(reachMaterial,reachCurl);
 const reach=new THREE.Mesh(reachGeometry,reachMaterial),reachPivot=new THREE.Group();
 reach.name='FinalCutReachHand';reach.frustumCulled=false;reach.renderOrder=20;reach.visible=false;reachPivot.add(reach);camera.add(reachPivot);if(!camera.parent)scene.add(camera);
 const particles=[],flushed=new WeakMap();let seed=90217,owner=null,last=0,stride=0,enabled=true,count=0,emitted=0,sprayDebt=0,swing=-1,raise=0,backswing=0,useDip=-1,reachAge=-1,reachDuration=.48,reachKind='';
 const alignV=new THREE.Vector3();
 const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;},spread=v=>(random()-.5)*2*v;
 function emit(sprite,x,y,z,vx,vy,vz,{life=1,size=.1,grow=0,tint=TINT.dust,alpha=1,mode=0,gravity=9.8,drag=.6,spin=0,stretch=1,flap=0,twinkle=0,ground=true,align=false}={}){
  const p=particles.length<POOL?(particles.push({}),particles.at(-1)):particles[emitted%POOL];emitted++;
  Object.assign(p,{sprite,x,y,z,vx,vy,vz,age:0,life,size,grow,r:tint[0],g:tint[1],b:tint[2],alpha,mode,gravity,drag,rot:spread(3.1),spin,stretch,flap,twinkle,ground,align});
 }
 const world=(j,forward,side)=>{const s=Math.sin(j.yaw),c=Math.cos(j.yaw);return {x:j.x+s*forward+c*side,z:-(j.y+c*forward-s*side)};};
 function burst(kind,x,y,z,n,power=1){
  for(let k=0;k<n;k++){
   if(kind==='water')emit(SPRITE.drop,x+spread(.5),y,z+spread(.5),spread(2.2)*power,(2.5+random()*3)*power,spread(2.2)*power,{life:.9+random()*.5,size:.07+random()*.06,tint:TINT.water,alpha:.85,drag:.2});
   else if(kind==='mud')emit(SPRITE.chunk,x+spread(.4),y,z+spread(.4),spread(3)*power,(1.8+random()*2.6)*power,spread(3)*power,{life:1.1+random()*.6,size:.07+random()*.09,tint:TINT.mud,spin:spread(9),drag:.3});
   else if(kind==='turf')emit(SPRITE.chunk,x+spread(.3),y,z+spread(.3),spread(1.6)*power,(1.2+random()*1.8)*power,spread(1.6)*power,{life:.8+random()*.5,size:.05+random()*.06,tint:TINT.turf,spin:spread(9),drag:.5});
   else if(kind==='wood')emit(SPRITE.chunk,x+spread(.5),y+random()*.6,z+spread(.5),spread(4)*power,(1.5+random()*3)*power,spread(4)*power,{life:1.2+random()*.6,size:.06+random()*.1,tint:TINT.wood,spin:spread(12),drag:.3,stretch:.35});
   else if(kind==='spark')emit(SPRITE.spark,x+spread(.3),y+random()*.4,z+spread(.3),spread(5)*power,(1+random()*4)*power,spread(5)*power,{life:.35+random()*.45,size:.09+random()*.07,tint:TINT.spark,mode:2,gravity:7,drag:1.2});
   else emit(SPRITE.puff,x+spread(.3),y,z+spread(.3),spread(.5),.25+random()*.4,spread(.5),{life:1.1+random()*.7,size:.3+random()*.25,grow:.7,tint:TINT.dust,alpha:.22,gravity:0,drag:1.4,ground:false});
  }
 }
 const ripple=(x,z,size=1.2)=>emit(SPRITE.ring,x,.075,z,0,0,0,{life:1.1,size:.25,grow:size,tint:TINT.water,alpha:.55,mode:3,gravity:0,drag:0,ground:false});
 function events(r,from){
  for(const e of r.events){if(e.time<=from||e.time>r.time)continue;const j=r.rig,x=e.x??j.x,z=-(e.y??j.y);
   if(e.type==='mired'||e.type==='victory'){burst('water',x,.2,z,e.type==='victory'?30:22,1.25);burst('mud',x,.2,z,12);for(let k=0;k<3;k++)ripple(x+spread(2),z+spread(2),2.4);}
   else if(e.type==='hydrant-burst'){burst('spark',x,1.1,z,26,1.55);burst('water',x,.8,z,34,1.65);burst('mud',x,.25,z,16,1.3);}
   else if(e.type==='rig-ignition'){for(const s of [-1.3,1.3]){const st=world(j,-2.05,s);burst('dust',st.x,3.25,st.z,10,1.6);burst('spark',st.x,3.2,st.z,14,1.05);}}
   else if(e.type==='hydrant-clang'){burst('spark',x,1.55,z,12,1.0);burst('water',x,1.4,z,8,.7);if(!e.byBall){useDip=0;reachKind='bell';reachAge=0;reachDuration=.42;}}
   else if(e.type==='bunker-overpass'){burst('dust',x,.15,z,14,1.4);burst('spark',x,.48,z,14,1.25);}
   else if(e.type==='reverse-alarm'){const b=world(j,-2.5,0);burst('spark',b.x,.9,b.z,8,.8);}
   else if(e.type==='slip'){burst('water',x,.15,z,10,.8);burst('mud',x,.15,z,8,.8);}
   else if(e.type==='tear-free')burst('mud',x,.2,z,18,1.2);
   else if(e.type==='break-prop'){
    const big=e.cover||e.id==='hospitality-table'?2.2:1;
    burst(e.kind==='hedge'?'turf':'wood',x,.7,z,Math.round(16*big),big>1?1.55:1.1);
    if(e.kind==='hedge')burst('wood',x,.35,z,10,1.15);
    burst('spark',x,.65,z,Math.round(7*big),big>1?1.35:1);
    burst('dust',x,.45,z,Math.round(5*big),big>1?1.35:1);
   }
   else if(e.type==='blocked-pass'){const f=world(j,3.2,0);burst('spark',f.x,.7,f.z,10);burst('dust',f.x,.4,f.z,2);}
   else if(e.type==='ball-land'){const gy=groundHeight({x,y:-z});burst('turf',x,gy+.06,z,4,.7);burst('dust',x,gy+.1,z,1);}
   else if(e.type==='ball-ricochet'){burst('spark',x,.9,z,8,.9);burst('dust',x,.8,z,3,.7);}
   else if(e.type==='bell-shot'){burst('spark',x,1.9,z,16,1.25);}
   else if(e.type==='cab-rattled'){burst('spark',x,2.4,z,14,1.15);burst('dust',x,2.2,z,4,.8);}
   else if(e.type==='telemetry-ping'){burst('spark',x,.85,z,7,.65);useDip=0;reachKind='breaker';reachAge=0;reachDuration=.38;}
   else if(e.type==='turf-slide'){const gy=groundHeight({x,y:-z});burst('turf',x,gy+.08,z,8,1.1);burst('dust',x,gy+.06,z,4,.8);}
   else if(e.type==='scoreboard-override'||e.type==='dispatch-file'||e.type==='dispatch-keep'){useDip=0;reachKind='breaker';reachAge=0;reachDuration=.46;}
   else if(e.type==='chip'){const p=r.player,v=p.yaw+p.rearAngle;burst('turf',p.x+Math.sin(v)*.7,groundHeight(p)+.05,-(p.y+Math.cos(v)*.7),4,.9);swing=0;}
   else if(e.type==='valve'){burst('water',x,1.05,z,9,.6);useDip=0;reachKind='valve';reachAge=0;reachDuration=.54;}
   else if(e.type==='manifold-rupture')burst('water',x,.9,z,22,1.5);
   else if(e.type==='pump'){useDip=0;reachKind='pump';reachAge=0;reachDuration=.48;}
   else if(e.type==='blackout'){useDip=0;reachKind='breaker';reachAge=0;reachDuration=.42;}
   else if(e.type==='bell'){useDip=0;reachKind='bell';reachAge=0;reachDuration=.45;}
   else if(['evidence','ball-refill','ball-recovered'].includes(e.type)){useDip=0;reachKind=e.type==='evidence'?'folder':'pickup';reachAge=0;reachDuration=.42;}
   else if(e.type==='joe-struck'){
    const gh=groundHeight({x:e.x??4,y:e.y??89}),hy=gh+(e.height||1.32),power=(e.hits||1)>=2?1.35:1.05;
    emit(SPRITE.ring,x,hy,z,0,0,0,{life:.34,size:.14,grow:1.45*power,tint:TINT.lamp,alpha:.88,mode:2,gravity:0,drag:0,ground:false});
    burst('spark',x,hy,z,12,1.15*power);
    burst('water',x,hy,z,14,.95*power);
    burst('dust',x,hy-.15,z,6,1.1);
    burst('turf',x,gh+.08,z,10,.95*power);
   }else if(e.type==='joe-finished'){
    const gh=groundHeight({x:e.x??4,y:e.y??89});
    emit(SPRITE.ring,x,gh+1.28,z,0,0,0,{life:.45,size:.18,grow:2.1,tint:TINT.popRing,alpha:.90,mode:2,gravity:0,drag:0,ground:false});
    burst('spark',x,gh+1.25,z,14,1.25);
    burst('turf',x,gh+1.20,z,20,1.35);
    burst('turf',x,gh+.10,z,16,1.25);
   }else if(e.type==='joe-exploded'){
    const gh=groundHeight({x:e.x??4,y:e.y??89}),cy=gh+.56;
    // 4-tier staggered translucent botanical shockwave ripples (`mode: 3` hugs the 18th putting green without opaque stacking!)
    emit(SPRITE.ring,x,gh+.06,z,0,0,0,{life:.72,size:.95,grow:9.6,tint:TINT.dewSpark,alpha:.44,mode:3,gravity:0,drag:0,ground:false});
    emit(SPRITE.ring,x,gh+.09,z,0,0,0,{life:.64,size:.62,grow:7.4,tint:TINT.popRing,alpha:.38,mode:3,gravity:0,drag:0,ground:false});
    emit(SPRITE.ring,x,gh+.13,z,0,0,0,{life:.56,size:.36,grow:5.4,tint:TINT.pollenGold,alpha:.46,mode:3,gravity:0,drag:0,ground:false});
    emit(SPRITE.ring,x,gh+.11,z,0,0,0,{life:.84,size:.22,grow:3.8,tint:TINT.petalRose,alpha:.36,mode:3,gravity:0,drag:0,ground:false});
    // Crisp warm ivory-gold core flash (fast 0.16s decay — no lingering green blob!) + 16 radial starburst spokes!
    emit(SPRITE.spark,x,cy+.08,z,0,.35,0,{life:.16,size:2.9,grow:2.4,tint:TINT.coreIvory,alpha:.96,mode:2,gravity:0,drag:0,ground:false});
    emit(SPRITE.ring,x,cy+.12,z,0,.25,0,{life:.34,size:.45,grow:5.6,tint:TINT.pollenGold,alpha:.85,mode:2,gravity:0,drag:0,ground:false});
    for(let k=0;k<16;k++){
     const ang=(k/16)*Math.PI*2+spread(.06),elev=.18+(k%3)*.22,spd=6.8+(k%4)*1.9;
     const rayTint=k%3===0?TINT.coreIvory:(k%3===1?TINT.dewSpark:TINT.pollenGold);
     emit(SPRITE.streak,x,cy+.10,z,Math.cos(ang)*spd,spd*elev,Math.sin(ang)*spd,{
      life:.24+random()*.14,size:.95+random()*.45,grow:.65,tint:rayTint,alpha:.92,mode:2,gravity:2.4,drag:2.8,stretch:.16,ground:false,align:true,
     });
    }
    burst('spark',x,cy,z,24,1.95);
    // 96 twinkling floodlit dewdrop & golden pollen fireflies (balanced gravity/drag so they arc smoothly to the turf & never stall in mid-air!)
    for(let k=0;k<96;k++){
     const ang=random()*Math.PI*2,spd=1.0+random()*6.0,up=1.9+random()*5.2;
     const sparkleTint=k%4===0?TINT.dewSpark:(k%4===1?TINT.pollenGold:(k%4===2?TINT.petalRose:TINT.clover));
     emit(k%5===0?SPRITE.drop:SPRITE.spark,x+spread(.32),cy+random()*.48,z+spread(.32),Math.cos(ang)*spd,up,Math.sin(ang)*spd,{
      life:1.45+random()*1.55,
      size:.085+random()*.105,
      grow:-.025,
      tint:sparkleTint,
      alpha:.92,
      mode:2,
      gravity:2.85+random()*1.45,
      drag:.88,
      spin:spread(7),
      twinkle:18+random()*16,
      ground:true,
     });
    }
    // 96 brisk arcing grass clippings & meadow petals (v_term >= 4 m/s -> zero mid-air hovering!)
    // Petal-shaped chunks take petal tints; slivers take grass tints.
    const grassTints=[TINT.bentgrass,TINT.fescue,TINT.ryegrass,TINT.thatch,TINT.clover],petalTints=[TINT.petalRose,TINT.pollenGold,TINT.petalRose];
    for(let k=0;k<96;k++){
     const ang=random()*Math.PI*2,isPetal=k%3===1;
     const spd=1.2+random()*6.8,up=2.1+random()*5.6;
     const tint=isPetal?petalTints[((k/3)|0)%petalTints.length]:grassTints[k%grassTints.length];
     emit(SPRITE.chunk,x+spread(.36),cy+random()*.48,z+spread(.36),Math.cos(ang)*spd,up,Math.sin(ang)*spd,{
      life:1.35+random()*1.05,
      size:isPetal?(.068+random()*.052):(.085+random()*.095),
      grow:0,tint,alpha:.95,
      gravity:4.2+random()*2.0,
      drag:1.05,
      spin:spread(20),
      stretch:isPetal?.76:(.22+random()*.14),
      ground:true,
     });
    }
    // Divot turf clods kicked up across the bank
    burst('turf',x,gh+.14,z,34,2.05);
    // Brief luminous golden-dew breath of mist at detonation (positive gentle gravity so it settles & clears cleanly in <1.8s!)
    for(let k=0;k<26;k++){
     const ang=random()*Math.PI*2,spd=.7+random()*3.2;
     const mistTint=k%3===0?TINT.dewSpark:(k%3===1?TINT.pollenGold:TINT.chaff);
     emit(SPRITE.puff,x+spread(.40),cy+random()*.42,z+spread(.40),Math.cos(ang)*spd,.9+random()*2.0,Math.sin(ang)*spd,{
      life:1.0+random()*.75,size:.42+random()*.38,grow:1.45,tint:mistTint,alpha:.22,gravity:.55,drag:1.45,ground:false,
     });
    }
   }
  }
 }
 function write(i,sprite,x,y,z,size,rot,mode,stretch,tint,alpha,light=1){
  const k=i*4;pos[k]=x;pos[k+1]=y;pos[k+2]=z;pos[k+3]=size;col[k]=tint[0]*light;col[k+1]=tint[1]*light;col[k+2]=tint[2]*light;col[k+3]=alpha;info[k]=sprite;info[k+1]=rot;info[k+2]=mode;info[k+3]=stretch;
 }
 const eye=new THREE.Vector3(),ringAt=new THREE.Vector3(),ringView=new THREE.Matrix4();
 return {
  mesh,club,reach,
  setEnabled(value){enabled=!!value;mesh.visible=enabled;if(!enabled){particles.length=0;club.visible=false;reach.visible=false;}},
  // feel: the caller's permission for motion additions (false under reduced
  // motion). Returns a small view offset for the Use dip and chip swing.
  update(r,{reduced=false,wash=0,bankLevels=null,fog=null,action=null,birds=null,wreckedFences=null,feel=true,photo=false}={}){
   const view={pitch:0,height:0},smooth=(a,b,v)=>{const q=Math.max(0,Math.min(1,(v-a)/(b-a)));return q*q*(3-2*q);};
   if(owner!==r){owner=r;last=r.time;particles.length=0;stride=Math.floor((r.player.walk||0)/.8);swing=useDip=reachAge=-1;reachKind='';raise=backswing=0;sprayDebt=0;}
   const dt=Math.max(0,Math.min(.1,r.time-last)),from=last;last=r.time;
   if(!enabled){club.visible=false;reach.visible=false;geometry.instanceCount=count=0;return view;}
   if(fog){uniforms.fogColor.value.copy(fog.color);uniforms.fogNear.value=fog.near;uniforms.fogFar.value=fog.far;}
   const lit=.3+.7*wash,p=r.player,j=r.rig,t=reduced?0:r.time;
   if(dt>0&&!reduced){
    events(r,from);
    if(wreckedFences?.length)for(const wf of wreckedFences){
     burst('spark',wf.x,.85,-wf.y,wf.iron?14:6,1.25);
     burst(wf.iron?'dust':'wood',wf.x,.55,-wf.y,wf.iron?5:12,1.2);
    }
    // Footfalls: one contact per 0.8 m, matching the footstep sound's stride.
    const step=Math.floor((p.walk||0)/.8);
    if(step!==stride){stride=step;const surface=footstepSurface(r),running=p.speed>MOVEMENT.walk*1.1,h=groundHeight(p)+.04;
     if(surface==='wet'){burst('water',p.x,h,-p.y,running?5:3,.45);ripple(p.x,-p.y,running?1.3:.9);}
     else if(running)burst(surface==='turf'||surface==='rough'?'turf':'dust',p.x,h,-p.y,surface==='turf'||surface==='rough'?2:1,.6);
    }
    // Wheels: turf thrown behind a working pass, mud flung while stuck or bogging in the flooded Swale!
    const violentFirst=!j.attack&&j.passSerial===1&&j.phase==='pass';
    const bogging=r.won&&(r.ending?.age??99)<6.5;
    const mired=j.phase==='mired'||bogging,rate=bogging?Math.max(8,42-(r.ending?.age||0)*5.5):mired?Math.max(6,34-j.age*4):j.phase==='pass'&&j.speed>1?(violentFirst?(lite?18:36):(lite?8:16)):0;sprayDebt=Math.min(8,sprayDebt+rate*dt);
    while(sprayDebt>=1){sprayDebt--;const w=RIG_WHEELS[Math.floor(random()*RIG_WHEELS.length)],at=world(j,w.forward-(mired?0:.7),w.side),back=world({x:0,y:0,yaw:j.yaw},-1,0);
     if(mired){emit(random()<.6?SPRITE.chunk:SPRITE.drop,at.x,.2,at.z,back.x*(2+random()*3.4)+spread(1.6),2.2+random()*3.5,back.z*(2+random()*3.4)+spread(1.6),{life:1+random()*.6,size:.075+random()*.085,tint:random()<.6?TINT.mud:TINT.water,spin:spread(10),drag:.3});if(bogging&&random()<.16)ripple(at.x+spread(.8),at.z+spread(.8),2.2);}
     else emit(SPRITE.chunk,at.x,.12,at.z,back.x*(1.5+random()*2.5)+spread(.8),.9+random()*1.7,back.z*(1.5+random()*2.5)+spread(.8),{life:.7+random()*.5,size:.045+random()*.05,tint:random()<.75?TINT.turf:TINT.mud,spin:spread(10),drag:.5});
    }
    // Sheared wing hinge stubs throw hydraulic sparks on Stage 1 (port) & Stage 2 (both sides).
    if(r.stage>=1&&j.speed>1.5&&!r.won&&random()<dt*(r.stage>=2?11:6.5)){const s=r.stage>=2&&random()<.5?1:-1,sp=world(j,1.25,s*1.62);emit(SPRITE.spark,sp.x,.55+random()*.22,sp.z,spread(3.2),1.5+random()*2.2,spread(3.2),{life:.3+random()*.32,size:.085+random()*.055,tint:TINT.spark,mode:2,gravity:7,drag:1.2});}
    // Phase 3 Overheating Tractor: thick dark diesel exhaust smoke & redline embers from twin stacks!
    if(r.stage>=2&&!r.won&&j.phase!=='waiting'&&random()<dt*(j.phase==='pass'||j.phase==='reverse'?16:8)){
     const side=random()<.5?-1.28:1.28,st=world(j,-1.95,side);
     emit(SPRITE.puff,st.x,3.22,st.z,spread(.6),1.6+random()*1.2,spread(.6),{life:1.1+random()*.6,size:.28+random()*.18,grow:.85,tint:TINT.mud,alpha:.38,gravity:-.3,drag:1.1,ground:false});
     if(random()<.35)emit(SPRITE.spark,st.x,3.24,st.z,spread(1.8),2.2+random()*2,spread(1.8),{life:.28+random()*.25,size:.07,tint:TINT.spark,mode:2,gravity:6,drag:1.1});
    }
    if(birds)for(const b of birds){let seen=flushed.get(r);if(!seen)flushed.set(r,seen=new Set());if(seen.has(b.id))continue;seen.add(b.id);
     const away=Math.atan2(b.x-p.x,-b.y+p.y);for(let k=0;k<3;k++)emit(SPRITE.bird,b.x+spread(.8),1+random()*.6,-b.y+spread(.8),Math.sin(away+spread(.5))*(4+random()*2),3+random()*1.5,Math.cos(away+spread(.5))*(4+random()*2),{life:2.8,size:.5+random()*.15,tint:TINT.bird,alpha:.95,gravity:-.6,drag:.1,flap:13+random()*4,ground:false});
     burst('turf',b.x,.8,-b.y,5,.8);}
    // Joe's dramatic collapse dust, purely neutral ground tremor dust during bloat (zero green foreshadowing!), and settling post-pop botanical chaff!
    if(r.won&&r.ending?.joe?.phase==='down'){
     const ej=r.ending.joe,dAge=r.ending.downAge||0,jx=ej.x,jz=-ej.y,gh=groundHeight(ej);
     if(dAge>1.34&&dAge<1.52&&random()<dt*45){
      burst('turf',jx,gh+.08,jz,6,.95);burst('dust',jx,gh+.12,jz,4,1.1);
     }else if(dAge>=1.55&&dAge<4.2){
      // Subtle neutral ground-dust wisps shaken up by his convulsing shoulders/boots — zero grass or green tint before the sudden pop!
      const u=Math.max(0,Math.min(1,(dAge-1.55)/2.65)),rate=3+10*u*u;
      if(random()<dt*rate){
       const ang=random()*Math.PI*2,vr=.35+u*.85;
       emit(SPRITE.puff,jx+spread(.38),gh+.08,jz+spread(.38),Math.cos(ang)*vr,.25+u*.45,Math.sin(ang)*vr,{
        life:.45+random()*.35,size:.14+u*.12,grow:.45,tint:TINT.dust,alpha:.16+.10*u,gravity:-.15,drag:1.6,ground:false,
       });
      }
     }else if(dAge>=4.2&&dAge<8.5&&random()<dt*7){
      const fade=1-(dAge-4.2)/4.3;
      emit(SPRITE.puff,jx+spread(1.4),gh+.08,jz+spread(1.4),spread(.30),.22+random()*.32,spread(.30),{
       life:.95+random()*.65,size:.22+random()*.18,grow:.65,tint:random()<.35?TINT.dewSpark:(random()<.5?TINT.thatch:TINT.chaff),alpha:.14*fade,gravity:.22,drag:1.3,ground:false,
      });
     }
     // Eerie transmit glint & faint ground radio-wave ring on the landed Walkie-Talkie while Joe speaks from the clippings!
     if(r.drama?.active?.radio){
      const rp=radioPosition(r.ending),rg=groundHeight(rp);
      if(random()<dt*14){
       emit(SPRITE.spark,rp.x,rg+.07,(-rp.y),0,0,0,{life:.14,size:.14,grow:.08,tint:TINT.radioAmber,alpha:.9,mode:2,gravity:0,drag:0,ground:false});
      }
      if(random()<dt*2.4){
       emit(SPRITE.ring,rp.x,rg+.04,(-rp.y),0,0,0,{life:.65,size:.10,grow:.95,tint:TINT.radioAmber,alpha:.45,mode:3,gravity:0,drag:0,ground:false});
      }
     }
    }
   }
   let n=0;
   // Pooled particles.
   for(let i=particles.length-1;i>=0;i--){const q=particles[i];q.age+=dt;if(q.age>=q.life){particles[i]=particles.at(-1);particles.pop();continue;}
    const damp=Math.exp(-q.drag*dt),prevY=q.y;q.vx*=damp;q.vz*=damp;q.vy=q.vy*damp-q.gravity*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.rot+=q.spin*dt;
    // Only land particles that fell through the floor this frame (small allowance for ramps); one spawned
    // far below it (inside a deck or wall) stays hidden instead of being lifted onto the surface.
    if(q.ground&&q.vy<0){const floorY=groundHeight({x:q.x,y:-q.z})+.025;if(q.y<floorY&&prevY>=floorY-.3){if(q.sprite===SPRITE.drop||q.sprite===SPRITE.spark){q.age=q.life;continue;}q.y=floorY;q.vx=q.vy=q.vz=q.spin=0;}}
   }
   for(const q of particles){if(q.align){alignV.set(q.vx,q.vy,q.vz).transformDirection(camera.matrixWorldInverse);if(alignV.x||alignV.y)q.rot=Math.atan2(alignV.y,alignV.x)-Math.PI/2;}
    const f=q.age/q.life,fade=Math.min(1,f*12)*(1-f*f),flap=q.flap?.25+.75*Math.abs(Math.sin(q.age*q.flap)):q.stretch;
    const shimmer=q.twinkle?(.42+.58*(.5+.5*Math.sin(q.age*q.twinkle+q.rot*5))):1;
    write(n++,q.sprite,q.x,q.y,q.z,q.size+q.grow*f,q.flap?0:q.rot,q.mode,flap,[q.r,q.g,q.b],q.alpha*fade*shimmer,q.mode>=2||q.sprite===SPRITE.bird?1:lit);}
   // Moths circle the shelter lamps.
   camera.getWorldPosition(eye);
   for(let s=0;s<LAMP_SITES.length;s++){const L=LAMP_SITES[s];if((L.x-eye.x)**2+(L.z-eye.z)**2>46*46)continue;
    for(let k=0;k<MOTHS_PER_LAMP;k++){const h=s*7.3+k*2.1,a=t*(2.1+k*.37)*(k%2?1:-1)+h,rad=.22+.3*(.5+.5*Math.sin(t*.9+h*3)),bob=Math.sin(t*2.3+h)*.16;
     write(n++,SPRITE.moth,L.x+Math.cos(a)*rad,L.y-.12+bob,L.z+Math.sin(a)*rad,.075,Math.sin(t*3+h)*.6,0,reduced?.8:.3+.7*Math.abs(Math.sin(t*34+h*5)),TINT.moth,.9,1);}
   }
   // Low mist over the hollows, tinted by whatever light is on.
   if(!lite)for(const m of MIST){const dx=m.x-eye.x,dz=m.z-eye.z,d2=dx*dx+dz*dz;if(d2>52*52||d2<25)continue;const d=Math.sqrt(d2),near=Math.min(1,(d-5)/8)*(1-Math.max(0,(d-38)/14));
    write(n++,SPRITE.puff,m.x+Math.sin(t*.07+m.phase)*1.8,.44+Math.sin(t*.11+m.phase*2)*.08,m.z+Math.cos(t*.05+m.phase)*1.4,m.size,0,0,3.1,[TINT.mistNight[0]+(TINT.mistLit[0]-TINT.mistNight[0])*wash,TINT.mistNight[1]+(TINT.mistLit[1]-TINT.mistNight[1])*wash,TINT.mistNight[2]+(TINT.mistLit[2]-TINT.mistNight[2])*wash],.16*near,1);}
   // Floodlight glints on standing water: the mirror point of each lit mast.
   for(const b of BASINS){const s=r.basins[b.id];if(b.final||s.state==='spent'||s.level<.3)continue;const h=.03+.035*s.level+.012;
    for(let i=0;i<FLOOD_MASTS.length;i++){const level=wash*(bankLevels?bankLevels[i]:1);if(level<.05||eye.y<=h)continue;const m=FLOOD_MASTS[i],k=(eye.y-h)/(eye.y+10.2-2*h),x=eye.x+(m.x-eye.x)*k,z=eye.z+(-m.y-eye.z)*k,spreadW=(.35+.65*s.level);
     if(Math.abs(x-b.x)>(b.w/2-.6)*spreadW||Math.abs(z+b.y)>(b.d/2-.9)*spreadW)continue;
     write(n++,SPRITE.streak,x,h,z,2.6,Math.atan2(-(x-eye.x),z-eye.z),3,.16,TINT.lamp,.5*level*Math.min(1,s.level*1.4)*(1+.22*Math.sin(t*6.3+i*2.1+x)),1);}
   }
   // Listening Focus pinpoints Joe's hidden engine prowling behind the reed screens!
   if(p.focus&&!r.won&&j.reedStalk&&j.attack&&['stalk','turn','align'].includes(j.phase)&&n<CAPACITY-2){
    const pulse=reduced?.8:.55+.45*Math.sin(r.time*9.5);
    write(n++,SPRITE.ring,j.attack.from.x,1.35,-j.attack.from.y,.95+.35*(1-pulse),0,2,1,TINT.spark,.68*pulse,1);
   }
   // One consistent highlight on whatever Use would act on.
   // It is capped on screen and fades out before it could be clipped by the
   // edge of the view, so it never shows as a cut-off arc.
   if(action&&n<CAPACITY){ringAt.set(action.x,action.h,action.z).applyMatrix4(ringView.copy(camera.matrixWorld).invert());const depth=-ringAt.z,e=camera.projectionMatrix.elements;
    if(depth>.3){const size=Math.min(.52,.2*depth/e[5])*(1+(reduced?0:.09*Math.sin(r.time*4.2))),rx=size*.5*e[0]/depth,ry=size*.5*e[5]/depth,margin=Math.min(1-Math.abs(ringAt.x*e[0]/depth)-rx,1-Math.abs(ringAt.y*e[5]/depth)-ry),show=Math.max(0,Math.min(1,margin/.1));
     if(show>0)write(n++,SPRITE.ring,action.x,action.h,action.z,size,0,2,1,TINT.mint,.8*show,1);}}
   count=n;geometry.instanceCount=n;
   if(n>0)for(const a of [aPos,aCol,aInfo]){a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true;}
   // Chipping club: raise while aiming, draw back with power, swing on release.
   const aim=r.ballAim,moving=feel&&!reduced;
   if(swing>=0){swing+=dt;if(swing>.62)swing=-1;}
   if(useDip>=0){useDip+=dt;if(useDip>.32)useDip=-1;}
   if(reachAge>=0){reachAge+=dt;if(reachAge>=reachDuration||!moving)reachAge=-1;}
   const target=aim.active||swing>=0&&swing<.4?1:0;raise=moving?raise+(target-raise)*Math.min(1,dt*14):target;if(aim.active)backswing=aim.power||0;
   club.visible=!photo&&r.mode!=='caught'&&raise>.02;
   if(club.visible){
    const vm=.44,swingProg=swing>=0?Math.min(1,swing/.38):0,follow=swing>=0?Math.sin(swingProg*Math.PI):0;
    const breath=moving?Math.sin(t*1.85)*.006*(1-backswing*.5)+Math.sin((p.walk||0)*Math.PI*2.5)*.005*Math.min(1,(p.speed||0)/3):0;
    const swayX=moving?Math.cos(t*.92)*.004+Math.cos((p.walk||0)*Math.PI*1.25)*.005*Math.min(1,(p.speed||0)/3):0;
    const angle=-.42-backswing*.72+follow*(moving?1.18:.32)+breath*.7;
    const lateral=(camera.aspect<1?.06+.30*Math.sin(angle):.34)+swayX;
    const lower=(1-raise)*.38+(swing>=0?smooth(.24,.38,swing)*.35:0);
    clubPivot.scale.setScalar(vm);
    clubPivot.position.set(lateral*vm,(-.42-lower-backswing*.018+breath)*vm,(-.66+backswing*.025)*vm);
    clubPivot.rotation.set(swing>=0?follow*(moving?-.60:-.14):-.10-backswing*.08,swing>=0?-follow*.15:backswing*.06,angle);
    const shade=.42+.58*wash;clubMaterial.color.setRGB(shade,shade*.99,shade*.96);
   }
   reach.visible=!photo&&!club.visible&&moving&&r.mode!=='caught'&&reachAge>=0;
   if(reach.visible){
    const vm=.50,u=reachAge/reachDuration,enter=smooth(0,.24,u),leave=1-smooth(.74,1,u),env=enter*leave;
    const baseX=camera.aspect<1?.11:.19;
    let px=baseX,py=-.37+.15*env,pz=-.43-.08*env,rx=-.14+.20*env,ry=.12,rz=-.10,wristFlex=.08*env,fingerGrip=-.35*env;
    if(reachKind==='valve'){
     const crank=smooth(.20,.76,u);
     px=baseX-.04*env+Math.cos(crank*2.4)*.022*env;py=-.36+.15*env+Math.sin(crank*2.4)*.022*env;pz=-.43-.09*env;
     rx=-.10+.22*env+.08*Math.sin(crank*Math.PI);ry=.14-.14*crank;rz=.22-.82*crank;
     wristFlex=.10*env-.12*crank;fingerGrip=-.62*env;
    }else if(reachKind==='pump'){
     const pull=smooth(.22,.70,u);
     px=baseX-.025*env;py=-.36+.18*enter-.09*pull-(1-leave)*.12;pz=-.43-.08*env+.03*pull;
     rx=-.12+.24*enter-.32*pull;ry=.10;rz=-.10-.08*pull;
     wristFlex=-.22*pull+.08*enter;fingerGrip=-.65*env;
    }else if(reachKind==='breaker'){
     const snap=smooth(.20,.52,u);
     px=baseX-.018*env;py=-.35+.18*enter-.09*snap-(1-leave)*.11;pz=-.42-.08*env;
     rx=-.10+.25*enter-.34*snap;ry=.09;rz=-.08-.06*snap;
     wristFlex=-.24*snap+.10*enter;fingerGrip=-.52*env;
    }else if(reachKind==='bell'){
     const tug=Math.sin(Math.max(0,Math.min(1,(u-.18)/.48))*Math.PI);
     px=baseX-.02*env;py=-.34+.20*env-.07*tug;pz=-.42-.08*env;
     rx=-.08+.26*env-.22*tug;ry=.10;rz=-.10;
     wristFlex=-.18*tug;fingerGrip=-.58*env;
    }else if(reachKind==='folder'||reachKind==='pickup'){
     const scoop=Math.sin(Math.max(0,Math.min(1,(u-.14)/.58))*Math.PI);
     px=baseX-.035*env;py=-.39+.12*env-.05*scoop;pz=-.41-.09*env+.03*scoop;
     rx=-.20+.16*env-.12*scoop;ry=.14;rz=reachKind==='folder'?-.04:.18*scoop-.08;
     wristFlex=.14*scoop;fingerGrip=-.60*smooth(.18,.62,u);
    }
    reachCurl.value.set(wristFlex,fingerGrip);
    reachPivot.scale.setScalar(vm);reachPivot.position.set(px*vm,py*vm,pz*vm);reachPivot.rotation.set(rx,ry,rz);
    const rShade=.44+.56*wash;reachMaterial.color.setRGB(rShade,rShade*.99,rShade*.96);
   }
   if(moving){if(swing>=0&&swing<.3)view.pitch+=Math.sin(swing/.3*Math.PI)*.012;if(useDip>=0){const u=Math.sin(useDip/.32*Math.PI);view.pitch-=u*.018;view.height-=u*.025;}}
   return view;
  },
  stats:()=>({enabled,instances:count,particles:particles.length,emitted,capacity:CAPACITY,draws:enabled?1+(club.visible?1:0)+(reach.visible?1:0):0,moths:LAMP_SITES.length*MOTHS_PER_LAMP,mist:lite?0:MIST.length,club:club.visible,reach:reach.visible,reachKind:reach.visible?reachKind:null}),
  dispose(){map.dispose();armMap.dispose();material.dispose();geometry.dispose();plane.dispose();clubGeometry.dispose();reachGeometry.dispose();clubMaterial.dispose();reachMaterial.dispose();clubPivot.removeFromParent();reachPivot.removeFromParent();},
 };
}
