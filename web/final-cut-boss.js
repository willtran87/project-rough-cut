import * as THREE from './vendor/three/three.module.js';
import {mergeGeometries} from './vendor/three/addons/utils/BufferGeometryUtils.js';
import {rigLampState} from './final-cut-reveal.js';
import {RIG_WHEELS} from './final-cut-rig.js?v=20261209-explosion-review';
import {createMachineFinishMaterial,tagMachineSurface} from './final-cut-machine-finish.js';

export function createFinalCutBoss(body,wings,wheels,sharedMaterial=null){
 const material=sharedMaterial||createMachineFinishMaterial(),glow=new THREE.MeshBasicMaterial({color:'#ff531e'}),batches=[],gears=[];
 // Lettering belongs on identification plates, never on every bolt or hose.
 // Each row uses an integer pixel grid sized to the plate's true physical
 // aspect ratio so characters are crisp and never stretched horizontally.
 const PLATE_SPECS=[
  {text:'ESTATE / 18',w:1.35,h:.145,row:0},
  {text:'REEL DRIVE',w:.68,h:.105,row:1},
  {text:'ISOLATE FIRST',w:1.14,h:.18,row:2},
 ];
 const plateCanvas=document.createElement('canvas');plateCanvas.width=1024;plateCanvas.height=512;
 const plateContext=plateCanvas.getContext('2d');plateContext.imageSmoothingEnabled=false;
 plateContext.fillStyle='#152c24';plateContext.fillRect(0,0,1024,512);
 for(const spec of PLATE_SPECS){
  const gw=256,gh=Math.max(24,Math.round(gw*spec.h/spec.w)),src=document.createElement('canvas');
  src.width=gw;src.height=gh;const c=src.getContext('2d');
  c.fillStyle='#0c1a15';c.fillRect(0,0,gw,gh);
  c.fillStyle='#163027';c.fillRect(2,2,gw-4,gh-4);
  c.fillStyle='#b8a165';c.fillRect(3,3,gw-6,1);c.fillRect(3,gh-4,gw-6,1);c.fillRect(3,3,1,gh-6);c.fillRect(gw-4,3,1,gh-6);
  c.fillStyle='#6c613d';c.fillRect(5,5,gw-10,1);c.fillRect(5,gh-6,gw-10,1);
  for(const rx of [7,gw-9])for(const ry of [Math.min(6,Math.floor(gh/2)-1),Math.max(gh-8,Math.floor(gh/2))]){
   c.fillStyle='#d2be84';c.fillRect(rx,ry,2,2);c.fillStyle='#0a1410';c.fillRect(rx+1,ry+1,1,1);
  }
  let size=Math.max(9,Math.floor(gh*.58));
  c.textAlign='center';c.textBaseline='middle';
  c.font=`bold ${size}px Georgia, serif`;
  while(size>8&&c.measureText(spec.text).width>gw-26){size--;c.font=`bold ${size}px Georgia, serif`;}
  c.fillStyle='#0a1612';c.fillText(spec.text,Math.round(gw/2)+1,Math.round(gh/2)+1);
  c.fillStyle='#dfd7b5';c.fillText(spec.text,Math.round(gw/2),Math.round(gh/2));
  const rowH=160,y0=spec.row*rowH;
  plateContext.drawImage(src,0,y0,1024,rowH);
 }
 const plateTexture=new THREE.CanvasTexture(plateCanvas);plateTexture.colorSpace=THREE.SRGBColorSpace;plateTexture.magFilter=THREE.NearestFilter;plateTexture.minFilter=THREE.NearestMipmapLinearFilter;
 const plateMaterial=new THREE.MeshLambertMaterial({map:plateTexture}),plateParts=[];let plateCount=0;
 function plate(tile,x,y,z,w,h,ry=0){const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv,v0=1-(tile*160+159)/512,v1=1-(tile*160+1)/512;for(let i=0;i<uv.count;i++){uv.setX(i,.002+uv.getX(i)*.996);uv.setY(i,v0+uv.getY(i)*(v1-v0));}if(ry)g.rotateY(ry);g.translate(x,y,z);plateParts.push(g);plateCount++;}
 let partCount=0;
 function builder(parent){
  const parts=[];
  function add(g,tile,x=0,y=0,z=0,rx=0,ry=0,rz=0){g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(1,1,1)));tagMachineSurface(g,tile,Math.abs(Math.sin(x*17.7+y*31.3+z*13.1)));parts.push(g);partCount++;}
  const box=(tile,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(new THREE.BoxGeometry(w,h,d),tile,x,y,z,rx,ry,rz);
  const cylinder=(tile,x,y,z,r,h,rx=0,ry=0,rz=0)=>add(new THREE.CylinderGeometry(r,r,h,10),tile,x,y,z,rx,ry,rz);
  function tube(points,radius,tile,taper=false){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),g=new THREE.TubeGeometry(curve,16,radius,6,false);if(taper){const pos=g.attributes.position;for(let i=0;i<pos.count;i++){const t=Math.floor(i/7)/16,c=curve.getPointAt(t),scale=1-t*.95;pos.setXYZ(i,c.x+(pos.getX(i)-c.x)*scale,c.y+(pos.getY(i)-c.y)*scale,c.z+(pos.getZ(i)-c.z)*scale);}g.computeVertexNormals();}add(g,tile);}
  return {add,box,cylinder,tube,finish(name){const geometry=mergeGeometries(parts,false),mesh=new THREE.Mesh(geometry,material);mesh.name=name;parent.add(mesh);parts.forEach(g=>g.dispose());batches.push(mesh);return mesh;}};
 }
 const b=builder(body);
 // Oversized radiator, recessed dark honeycomb core, dense louvers and a hazard-chevron
 // bumper communicate heavy industrial mass in close encounters.
 b.box(4,0,1.3,-2.585,2.68,.82,.024);
 for(let r=-3;r<=3;r++)b.box(0,0,1.3+r*.105,-2.60,2.62,.018,.026);
 for(let k=0;k<23;k++)b.box(1,-1.27+k*.115,1.3,-2.62,.045,.76,.055);
 b.box(0,0,.83,-2.57,3.2,.2,.12);
 for(const x of [-1.04,0,1.04]){
  b.box(1,x,.66,-2.66,.94,.25,.018);
  for(let c=-3;c<=3;c++)if(c%2===0)b.box(3,x+c*.11,.66,-2.673,.075,.19,.008,0,0,.42);
  for(const dx of [-.37,.37])b.cylinder(1,x+dx,.66,-2.68,.035,.025,Math.PI/2);
 }
 b.box(3,0,.87,-2.645,.7,.12,.02);
 for(const s of [-1,1]){b.box(3,s*1.34,.85,-2.64,.24,.12,.018);b.cylinder(1,s*1.12,.79,-2.59,.085,.08,Math.PI/2);}
 for(const s of [-1,1]){
  b.box(3,s*1.48,1.3,-2.6,.18,.84,.025);
  b.box(1,s*1.34,.65,-2.4,.16,.32,.2);
  b.box(0,s*1.59,1.28,-2.25,.018,.95,.64);
  b.tube([[s*1.16,1.3,1.7],[s*1.23,2.1,1.7],[s*1.22,2.95,1.78],[s*1.3,3.18,2.0]],.11,1);
  for(let k=0;k<8;k++)b.cylinder(1,s*1.23,1.7+k*.13,1.7,.145,.045);
  b.box(3,s*1.15,1.72,1.43,.35,.44,.12);
  // Plain weather canopy and bolted rollover structure.
  b.tube([[s*1.36,.64,1.3],[s*1.16,1.0,.85],[s*1.2,1.0,.3],[s*1.36,.65,-.4]],.052,0);
  for(let k=0;k<6;k++)b.box(1,s*1.31,.56,-.9+k*.35,.1,.12,.18,0,0,s*.3);
 }
 // Readable side armor and hood panels replace the broad untextured areas.
 for(const s of [-1,1]){
  // Side service vents belong to the open bodywork enclosure.
  b.box(3,s*1.731,1.91,2.05,.012,.18,.44);
  // Distinct service lids, oil filler, hinges and latches break up the mass.
  for(const z of [1.1,2.36])b.box(3,s*1.72,1.13,z,.045,.18,.12);
  // Curved fenders are built and audited with the authoritative bodywork.
  b.tube([[s*1.55,1.32,1.0],[s*1.53,1.6,.65],[s*1.46,1.55,.12]],.07,1);
 }
 b.box(3,0,1.93,2.61,1.2,.20,.025);
 // Rear guard bars are constructed with the enclosure, ahead of the fins.
 for(const x of [-1.55,1.55])for(const y of [1.08,1.94])b.cylinder(1,x,y,2.64,.035,.02,Math.PI/2);
 // Tubular ROPS rear struts, open steel mesh cab guard and bolted post gussets
 // replace flat hanging cards behind Joe's shoulders.
 for(const s of [-1,1]){
  b.tube([[s*1.0,3.46,.95],[s*1.05,2.92,1.16],[s*1.10,2.37,1.42]],.038,0);
  b.box(1,s*1.10,2.38,1.42,.13,.035,.15);
  for(const dz of [-.045,.045])b.cylinder(5,s*1.10,2.405,1.42+dz,.014,.02);
  // Corner gussets and bolts at all four square ROPS posts (front z=-1.0, rear z=.95).
  for(const pz of [-1.0,.95]){
   b.box(1,s*1.0,3.51,pz,.13,.09,.13);
   b.box(0,s*.91,3.47,pz,.14,.14,.022,0,0,s*.78);
   b.box(0,s*1.0,3.47,pz-(pz>0?.09:-.09),.022,.14,.14,pz>0?.78:-.78,0,0);
   b.box(1,s*1.0,1.35,pz,.15,.04,.15);
   b.box(0,s*1.0,1.43,pz-(pz>0?.07:-.07),.022,.13,.11,pz>0?-.55:.55,0,0);
   for(const bx of [-.052,.052])for(const bz of [-.052,.052]){
    b.cylinder(5,s*1.0+bx,1.38,pz+bz,.012,.024);
    b.cylinder(5,s*1.0+bx,3.46,pz+bz,.011,.02);
   }
  }
 }
 for(const y of [2.68,3.08,3.48])b.cylinder(0,0,y,.95,.028,1.96,0,0,Math.PI/2);
 for(const s of [-1,1])b.cylinder(0,s*.94,3.08,.95,.024,.80);
 for(let k=-6;k<=6;k++)if(k!==0)b.box(1,k*.135,3.08,.95,.011,.76,.011);
 for(let k=0;k<4;k++)b.box(1,0,2.78+k*.19,.95,1.84,.010,.011);
 for(const s of [-1,1])for(const z of [-1.9,-.9,.2,1.6])b.cylinder(1,s*1.18,.52,z,.035,.05);
 b.cylinder(1,.74,3.85,.5,.11,.06);b.finish('FinaleIndustrialBodywork');
 plate(0,0,3.65,-1.258,1.35,.145,Math.PI);
 plate(1,0,.87,-2.657,.68,.105,Math.PI);
 plate(2,0,1.93,2.626,1.14,.18);
 {const g=mergeGeometries(plateParts,false);plateParts.forEach(p=>p.dispose());g.computeBoundingSphere();const m=new THREE.Mesh(g,plateMaterial);m.name='FinaleIdPlates';body.add(m);}
 const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,.12,8),glow);beacon.position.set(.74,3.94,.5);body.add(beacon);
 const strobeMat=new THREE.MeshBasicMaterial({color:'#2a1608'}),exhaustMat=new THREE.MeshBasicMaterial({color:'#161210'});
 const strobeGeo=new THREE.BoxGeometry(.14,.11,.22),exhaustGeo=new THREE.CylinderGeometry(.095,.095,.08,8);
 const exhaustGlows=[-1,1].map(s=>{const m=new THREE.Mesh(exhaustGeo,exhaustMat);m.userData.dynamic=true;m.position.set(s*1.3,3.16,1.98);body.add(m);return m;});
 const wingStrobes=[];
 for(const {wing,side}of wings){const w=builder(wing);
  // Separate gearbox caps, oil ports, bearing straps, heavy cast-iron end skids and hazard chevrons.
  for(let k=0;k<4;k++){const x=side*(.48+k*.94);w.box(1,x,.127,-.12,.16,.014,1.32);w.box(0,x,.18,.1,.28,.1,.36);w.cylinder(5,x,.247,.1,.055,.035);}
  for(let k=0;k<12;k++){const x=side*(.18+k*.32);w.cylinder(1,x,.345,.4,.021,.015);}
  for(const x of [.45,3.4]){w.box(0,side*x,.2,.49,.44,.12,.2);for(let k=0;k<4;k++)w.box(1,side*(x-.15+k*.1),.27,.49,.035,.025,.17);}
  // Outboard cast skid shoe, grease zerk & front deflector bar on each wing tip
  w.box(4,side*3.84,.08,-.05,.09,.16,1.38);
  w.box(3,side*3.86,.19,-.05,.03,.08,1.18);
  w.cylinder(5,side*3.76,.28,-.22,.024,.035);
  w.box(1,side*1.95,.14,-.76,3.55,.055,.045);
  w.finish('FinaleWingArmor');
  // Outboard wing-tip clearance strobe makes intact vs sheared blade sides unmistakable in Phase 2!
  const strobe=new THREE.Mesh(strobeGeo,strobeMat);strobe.userData.dynamic=true;strobe.position.set(side*3.82,.30,-.56);wing.add(strobe);wingStrobes.push(strobe);
  const g=new THREE.Group();g.position.set(side*.48,.25,.52);wing.add(g);const gear=builder(g);gear.cylinder(1,0,0,0,.115,.045,Math.PI/2);for(let k=0;k<12;k++){const a=k*Math.PI/6;gear.box(1,Math.cos(a)*.12,Math.sin(a)*.12,0,.04,.035,.05,0,0,a);}gear.finish('FinaleDriveGear');gears.push(g);
 }
 for(const wheel of wheels){const w=builder(wheel),s=Math.sign(wheel.position.x),edge=RIG_WHEELS[0].width/2;w.cylinder(0,s*(edge-.025),0,0,.57,.035,0,0,Math.PI/2);w.cylinder(1,s*edge,0,0,.39,.025,0,0,Math.PI/2);w.cylinder(0,s*(edge+.016),0,0,.17,.008,0,0,Math.PI/2);for(let k=0;k<10;k++){const a=k*Math.PI/5;w.cylinder(1,s*(edge+.015),Math.cos(a)*.3,Math.sin(a)*.3,.034,.01,0,0,Math.PI/2);w.box(1,s*(edge-.006),Math.cos(a)*.46,Math.sin(a)*.46,.015,.035,.065,a);}w.finish('FinaleWheelHub');}
 return {gears,wingStrobes,exhaustGlows,update(r){
  const lamp=rigLampState(r),j=r.rig,hot=!r.won&&(r.stage||0)>=2,charging=j.phase==='announce'||j.phase==='pass';
  glow.color.setRGB(.08+.72*lamp.beam+(hot?.18:0),.035+.32*lamp.beam,.003+.025*lamp.beam);
  const pulse=charging?(.55+.45*Math.abs(Math.sin(r.time*18))):lamp.marker*.35;
  strobeMat.color.setRGB(.12+.88*pulse,.05+.36*pulse,.01+.04*pulse);
  const redline=hot?(.62+.38*Math.sin(r.time*24)):(r.stage===1?.22:.06);
  exhaustMat.color.setRGB(.08+.86*redline,.04+.26*redline,.02);
  for(const g of gears)g.rotation.z=-(r.rig.reelAngle||0)*.7;
 },stats:()=>({atlas:material.map.image.width,filter:'nearest / mipmapped',finish:'authored metre-scale materials / edge wear / service oil',parts:partCount,batches:batches.length,plates:plateCount,triangles:batches.reduce((n,m)=>n+m.geometry.index.count/3,0),canopyHeight:3.84,design:'industrial reel mower',gears:gears.length}),dispose(){plateTexture.dispose();plateMaterial.dispose();if(!sharedMaterial)material.dispose();glow.dispose();strobeMat.dispose();exhaustMat.dispose();strobeGeo.dispose();exhaustGeo.dispose();}};
}

