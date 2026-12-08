import * as THREE from './vendor/three/three.module.js';
import {POT_BUNKERS} from './final-cut-arrival-layout.js';
import {BASINS} from './final-cut-basin-layout.js';
import {BREAKABLES,REFUGES,RIG,SECTORS,inside,isCut} from './final-cut-course.js';
import {actorGroundHeight} from './final-cut-ground-layout.js';
import {attachLightLoopOptimization} from './final-cut-light-cull.js';

function hash(n){
 const s=Math.sin(n*127.1+311.7)*43758.5453123;
 return s-Math.floor(s);
}

function clearForTurfDetail(x,y,pad=.7){
 if(x<-21.8||x>21.8||y<20.6||y>91.2)return false;
 for(const r of REFUGES)if(Math.abs(x-r.x)<r.w/2+1.2+pad&&Math.abs(y-r.y)<r.d/2+1.2+pad)return false;
 for(const b of POT_BUNKERS){
  const u=Math.hypot((x-b.x)/(b.rx+pad),(y-b.y)/(b.ry+pad));
  if(u<1.28)return false;
 }
 for(const b of BASINS){
  if(Math.hypot(x-b.valve.x,y-b.valve.y)<1.3+pad)return false;
  if(b.final&&Math.abs(x-b.x)<b.w/2+.6&&Math.abs(y-b.y)<b.d/2+.6)return false;
 }
 for(const br of BREAKABLES)if(Math.abs(x-br.x)<br.w/2+.9+pad&&Math.abs(y-br.y)<br.d/2+.9+pad)return false;
 return true;
}

function mergeParts(parts){
 const positions=[],normals=[],colors=[],indices=[];
 let offset=0;
 for(const {geo,color,matrix}of parts){
  const g=geo.clone();
  if(matrix)g.applyMatrix4(matrix);
  const pos=g.getAttribute('position'),norm=g.getAttribute('normal'),idx=g.getIndex();
  const c=new THREE.Color(color);
  for(let i=0;i<pos.count;i++){
   positions.push(pos.getX(i),pos.getY(i),pos.getZ(i));
   normals.push(norm.getX(i),norm.getY(i),norm.getZ(i));
   colors.push(c.r,c.g,c.b);
  }
  if(idx){for(let i=0;i<idx.count;i++)indices.push(offset+idx.getX(i));}
  else{for(let i=0;i<pos.count;i++)indices.push(offset+i);}
  offset+=pos.count;
  g.dispose();
 }
 const out=new THREE.BufferGeometry();
 out.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 out.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 out.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 out.setIndex(indices);
 out.computeBoundingSphere();
 return out;
}

function buildStakeGeometry(stripeColor,capColor){
 const shaft=new THREE.CylinderGeometry(.024,.028,.36,6);
 const collar=new THREE.CylinderGeometry(.027,.027,.085,6);
 const band=new THREE.CylinderGeometry(.0275,.0275,.055,6);
 const cap=new THREE.ConeGeometry(.028,.045,6);
 const m1=new THREE.Matrix4().makeTranslation(0,.18,0);
 const m2=new THREE.Matrix4().makeTranslation(0,.31,0);
 const m3=new THREE.Matrix4().makeTranslation(0,.22,0);
 const m4=new THREE.Matrix4().makeTranslation(0,.402,0);
 const geo=mergeParts([
  {geo:shaft,color:'#d8d4be',matrix:m1},
  {geo:collar,color:stripeColor,matrix:m2},
  {geo:band,color:stripeColor,matrix:m3},
  {geo:cap,color:capColor,matrix:m4},
 ]);
 shaft.dispose();collar.dispose();band.dispose();cap.dispose();
 return geo;
}

function buildLowTuftGeometry(){
 const parts=[],blade=new THREE.BufferGeometry();
 blade.setAttribute('position',new THREE.Float32BufferAttribute([
  -.042,0,0, .042,0,0, .026,.14,.028, -.024,.14,.024, .004,.27,.078
 ],3));
 blade.setIndex([0,1,2, 0,2,3, 3,2,4, 2,1,4, 0,3,4]);
 blade.computeVertexNormals();
 const palette=['#587348','#6a8451','#4c6640','#788c56','#5f794b','#86935c'];
 for(let i=0;i<7;i++){
  const yaw=i*(Math.PI*2/7)+.28,lean=.14+(i%3)*.08,sc=.78+(i%4)*.11;
  const m=new THREE.Matrix4()
   .makeRotationY(yaw)
   .multiply(new THREE.Matrix4().makeTranslation(.035*(i%2?1:-1),0,.025))
   .multiply(new THREE.Matrix4().makeRotationX(lean))
   .multiply(new THREE.Matrix4().makeScale(sc,sc,sc));
  parts.push({geo:blade,color:palette[i%palette.length],matrix:m});
 }
 blade.dispose();
 return mergeParts(parts);
}

// variant 0: bare rails. 1 and 2: a tournament sponsor hoarding hung between the
// rails, lettered in flat colour blocks. It is part of the bay, so it goes down
// with the fence when the rig takes it.
function buildIronFenceBayGeometry(variant=0){
 const post=new THREE.CylinderGeometry(.045,.045,2.2,6),rail=new THREE.BoxGeometry(.038,.045,5.0),cap=new THREE.BoxGeometry(.11,.05,.11),unit=new THREE.BoxGeometry();
 const at=(x,y,z,sx,sy,sz)=>new THREE.Matrix4().makeTranslation(x,y,z).multiply(new THREE.Matrix4().makeScale(sx,sy,sz));
 const parts=[
  {geo:post,color:'#697a77',matrix:new THREE.Matrix4().makeTranslation(0,1.1,-2.5)},
  {geo:cap,color:'#98834d',matrix:new THREE.Matrix4().makeTranslation(0,2.22,-2.5)},
  {geo:rail,color:'#728481',matrix:new THREE.Matrix4().makeTranslation(0,1.3,0)},
  {geo:rail,color:'#5e706d',matrix:new THREE.Matrix4().makeTranslation(0,.6,0)},
 ];
 if(variant){
  const board=variant===1?'#1f5546':'#d9d2b4',ink=variant===1?'#e2d6a8':'#1d4a3e',accent=variant===1?'#c9a24e':'#a33d30';
  parts.push({geo:unit,color:board,matrix:at(0,.95,0,.05,.66,4.3)});
  // The face is lettered on both sides: a rule, a block wordmark and a roundel.
  for(const face of [-1,1]){
   const x=face*.031;
   parts.push({geo:unit,color:accent,matrix:at(x,1.215,0,.012,.05,4.06)},{geo:unit,color:accent,matrix:at(x,.685,0,.012,.05,4.06)});
   for(let k=0;k<7;k++){const wide=[.34,.2,.34,.12,.34,.26,.2][k];parts.push({geo:unit,color:ink,matrix:at(x,.95,-1.42+k*.42,.012,k%3===1?.2:.3,wide)});}
   parts.push({geo:unit,color:accent,matrix:at(x,.95,1.72,.012,.34,.34)},{geo:unit,color:board,matrix:at(x*1.2,.95,1.72,.012,.16,.16)});
  }
 }
 const out=mergeParts(parts);post.dispose();rail.dispose();cap.dispose();unit.dispose();return out;
}

// Gallery rope line: two slim white stanchions and a sagging green-and-white rope.
function buildRopeBayGeometry(){
 const post=new THREE.CylinderGeometry(.022,.026,.86,6),knob=new THREE.SphereGeometry(.042,6,4),rope=new THREE.BoxGeometry(.03,.03,1);
 const parts=[];
 for(const end of [-1,1]){
  parts.push({geo:post,color:'#d8d4be',matrix:new THREE.Matrix4().makeTranslation(end*1.3,.43,0)},{geo:knob,color:'#245544',matrix:new THREE.Matrix4().makeTranslation(end*1.3,.88,0)});
 }
 const sag=x=>.80-.17*(1-(x/1.3)**2);
 for(let k=0;k<8;k++){
  const x0=-1.3+k*.325,x1=x0+.325,y0=sag(x0),y1=sag(x1),len=Math.hypot(x1-x0,y1-y0);
  parts.push({geo:rope,color:k%2?'#e4dfc6':'#2c6a55',matrix:new THREE.Matrix4().makeTranslation((x0+x1)/2,(y0+y1)/2,0).multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(y1-y0,x1-x0))).multiply(new THREE.Matrix4().makeRotationY(Math.PI/2)).multiply(new THREE.Matrix4().makeScale(1,1,len))});
 }
 const out=mergeParts(parts);post.dispose();knob.dispose();rope.dispose();return out;
}

// Knee-high fescue for the first cut: thin arching blades with pale seed heads.
function buildLongRoughGeometry(){
 const parts=[],blade=new THREE.BufferGeometry();
 blade.setAttribute('position',new THREE.Float32BufferAttribute([
  -.02,0,0, .02,0,0, .016,.2,.03, -.014,.2,.028, .004,.37,.085, .0,.46,.15
 ],3));
 blade.setIndex([0,1,2, 0,2,3, 3,2,4, 4,2,5, 3,4,5]);
 blade.computeVertexNormals();
 const head=new THREE.BufferGeometry();
 head.setAttribute('position',new THREE.Float32BufferAttribute([-.012,-.035,0, .012,-.035,0, .012,.035,0, -.012,.035,0],3));head.setIndex([0,1,2,0,2,3]);head.computeVertexNormals();
 const palette=['#5d7647','#718a52','#51693f','#83955a','#64804a','#93a066','#6d8650'];
 for(let i=0;i<9;i++){
  const yaw=i*(Math.PI*2/9)+.2*(i%3),lean=.1+(i%4)*.09,sc=.7+(i%5)*.11;
  const m=new THREE.Matrix4().makeRotationY(yaw).multiply(new THREE.Matrix4().makeTranslation(.05*(i%2?1:-1),0,.04*(i%3))).multiply(new THREE.Matrix4().makeRotationX(lean)).multiply(new THREE.Matrix4().makeScale(sc,sc,sc));
  parts.push({geo:blade,color:palette[i%palette.length],matrix:m});
  if(i%3===0)parts.push({geo:head,color:'#b9b27c',matrix:m.clone().multiply(new THREE.Matrix4().makeTranslation(0,.47,.155))});
 }
 const out=mergeParts(parts);blade.dispose();head.dispose();return out;
}

function buildWoodRailBayGeometry(){
 const post=new THREE.BoxGeometry(.11,.98,.11),rail=new THREE.BoxGeometry(2.65,.09,.045),cap=new THREE.BoxGeometry(.14,.04,.14);
 const parts=[
  {geo:post,color:'#c8c4af',matrix:new THREE.Matrix4().makeTranslation(-1.28,.49,0)},
  {geo:post,color:'#c8c4af',matrix:new THREE.Matrix4().makeTranslation(1.28,.49,0)},
  {geo:cap,color:'#dcd7c1',matrix:new THREE.Matrix4().makeTranslation(-1.28,.99,0)},
  {geo:cap,color:'#dcd7c1',matrix:new THREE.Matrix4().makeTranslation(1.28,.99,0)},
  {geo:rail,color:'#d5cfb6',matrix:new THREE.Matrix4().makeTranslation(0,.78,.04)},
  {geo:rail,color:'#beb89f',matrix:new THREE.Matrix4().makeTranslation(0,.42,.04)},
 ];
 const out=mergeParts(parts);post.dispose();rail.dispose();cap.dispose();return out;
}

// Flush championship yardage plates, sprinkler heads, basin margin drains, plus
// ankle-high collar tufts, tournament stakes, and wreckable perimeter/gallery fences.
export function createFinalCutFairwayDetail(scene,{box,cyl,sign}){
 // 1. Flush-to-turf static championship hardware (merged into scene's static batches: 0 extra draws, 0 collision).
 const yardageMarks=[
  {y:30,yds:'150',sub:'150 YDS · SOUTH LANE',xs:[-11.5,0,11.5]},
  {y:54,yds:'100',sub:'100 YDS · MID FAIRWAY',xs:[-11.5,-1.8,11.5]},
  {y:78,yds:'50',sub:'50 YDS · SWALE APPROACH',xs:[-11.5,-2.5]},
 ];
 let flushPlates=0,drains=0,sprinklers=0;
 // A bunker rake left tines-up on the shoulder of each pot bunker. Static
 // batch parts 7 cm tall: no collision, no cover, nothing for the rig to hit.
 POT_BUNKERS.forEach((b,i)=>{
  const side=i%2?1:-1,x=b.x+side*b.rx*1.37,y=b.y+(i%3-1)*.35,head=y+side*.86;
  box('wood',x,.03,-y,.04,.035,1.72);box('cream',x,.032,-(y-side*.7),.05,.04,.26);
  box('metal',x,.035,-head,.56,.04,.05);
  for(let k=0;k<9;k++)box('metal',x-.26+k*.065,.075,-head,.016,.07,.02);
 });
 for(const row of yardageMarks){
  for(const x of row.xs){
   if(!clearForTurfDetail(x,row.y,.35))continue;
   const h=actorGroundHeight(x,row.y);
   box('stone',x,h+.006,-row.y,.66,.012,.48);
   box('dark',x,h+.010,-row.y,.54,.010,.36);
   box('brass',x,h+.013,-row.y,.46,.008,.28);
   flushPlates++;
  }
  const cx=row.xs[1]??row.xs[0];
  if(clearForTurfDetail(cx,row.y,.35)){
   const h=actorGroundHeight(cx,row.y);
   const plaque=sign(row.sub,cx,h+.019,-row.y,.92,.24,'#e4d8ad','#162d27',scene,'identity');
   plaque.userData.decal=true;
   plaque.rotation.x=-Math.PI/2;
  }
 }
 // Recessed cast-iron turf catch-basin grates along low drainage margins.
 const drainCoords=[
  [-11.2,22.5],[11.8,22.5],[-1.2,32.2],[7.6,34.8],[-9.8,44.5],[13.2,46.8],
  [-9.6,56.5],[6.8,61.5],[-2.6,71.2],[15.2,73.5],[-9.5,82.5],[5.5,86.2]
 ];
 for(const [x,y]of drainCoords){
  if(!clearForTurfDetail(x,y,.4))continue;
  const h=actorGroundHeight(x,y);
  box('stone',x,h+.006,-y,.64,.012,.42);
  box('dark',x,h+.010,-y,.50,.010,.28);
  for(let k=-2;k<=2;k++)box('metal',x+k*.09,h+.014,-y,.045,.008,.24);
  drains++;
 }
 // Flush brass irrigation pop-up heads along the fairway spine.
 for(let y=24;y<=86;y+=10.5){
  for(const x of [-6.8,6.8]){
   if(!clearForTurfDetail(x,y,.45))continue;
   const h=actorGroundHeight(x,y);
   cyl('dark',x,h+.007,-y,.13,.012);
   cyl('brass',x,h+.012,-y,.065,.010);
   sprinklers++;
  }
 }

 // 2. Flattenable tournament yardage/hazard stakes & low collar fescue tufts.
 const stakes=[];
 // Fairway collar yardage & gallery stakes along both edges + hazard markers near hollows.
 for(const side of [-1,1]){
  for(const [y,kind]of [[24,'guide'],[30,'150'],[37,'hazard'],[44,'guide'],[54,'100'],[61,'hazard'],[70,'guide'],[78,'50'],[85,'guide']]){
   const x=side*(kind==='hazard'?18.4:20.4)+(hash(y*3.1+side)-.5)*.35;
   if(!clearForTurfDetail(x,y,.35))continue;
   stakes.push({x,y,z:actorGroundHeight(x,y),yaw:hash(x*7+y)*.6-.3,scale:kind==='150'||kind==='100'||kind==='50'?1.08:.92,kind});
  }
 }
 // Inner hazard stakes framing the floodable hollows & swale margin (right in Joe's sweep lanes!).
 const innerHazardStakes=[
  [-8.6,27.8],[5.8,25.2],[12.8,26.8],[-13.4,37.8],[4.6,49.2],[-8.4,50.8],
  [13.6,51.2],[-10.8,65.4],[5.2,66.6],[14.4,67.2],[1.8,72.4],[14.8,76.8]
 ];
 for(const [x,y]of innerHazardStakes){
  if(!clearForTurfDetail(x,y,.35))continue;
  stakes.push({x,y,z:actorGroundHeight(x,y),yaw:hash(x*13+y)*.8-.4,scale:.96,kind:'hazard'});
 }

 const tufts=[];
 // Low ankle-high fescue & clover tufts along the first-cut collar, bunker shoulders, and sector margins.
 for(let i=0;i<660;i++){
  const band=i<220?i%3:i%5<3?0:i%5===3?1:2;
  let x,y;
  if(band===0){
   // First-cut collar transition (|x| in 18.2 .. 21.5)
   const side=i%2===0?-1:1;
   x=side*(18.25+hash(i*17.3)*3.15);
   y=21.5+hash(i*31.7)*68.5;
  }else if(band===1){
   // Around pot bunker outer turf shoulders & drain margins
   const anchor=POT_BUNKERS[i%POT_BUNKERS.length];
   const ang=hash(i*23.1)*Math.PI*2,rad=1.34+hash(i*41.9)*.55;
   x=anchor.x+Math.cos(ang)*anchor.rx*rad;
   y=anchor.y+Math.sin(ang)*anchor.ry*rad;
  }else{
   // Sparse low fescue tufts across open fairway strips between rough sectors
   x=(hash(i*19.7)*2-1)*17.6;
   y=22.0+hash(i*53.3)*66.0;
   if(SECTORS.some(s=>inside({x,y},s,-.25)))continue;
  }
  if(!clearForTurfDetail(x,y,.28))continue;
  tufts.push({
   x,y,z:actorGroundHeight(x,y),
   yaw:hash(i*11.3)*Math.PI*2,
   scale:.72+hash(i*29.1)*.52,
   wide:.88+hash(i*37.9)*.34
  });
 }

 // Knee-high fescue thickens the first cut and the ground against the boundary
 // path, so the mown fairway ends in a ragged edge instead of a painted line.
 const longRough=[];
 for(let i=0;i<520;i++){
  const side=i%2?1:-1,depth=hash(i*13.7+2.1);
  const x=side*(19.15+depth*depth*2.55+(i%7===0?hash(i*3.3)*-1.1:0)),y=21.2+hash(i*47.9+.7)*69.6;
  if(!clearForTurfDetail(x,y,.2))continue;
  longRough.push({x,y,z:actorGroundHeight(x,y),yaw:hash(i*5.9)*Math.PI*2,scale:.72+hash(i*21.3)*.6+depth*.25,wide:.9+hash(i*9.1)*.4});
 }
 // Gallery rope lines hold the crowd side of each collar and ring the green.
 const ropeItems=[];
 for(const side of [-1,1])for(let y=23.2;y<90;y+=2.62){
  if(Math.abs(y-(side<0?61.8:34))<3.2||Math.abs(y-78)<2.2)continue;
  const x=side*21.55;if(!clearForTurfDetail(x,y,-.2))continue;
  ropeItems.push({x,y,z:actorGroundHeight(x,y),yaw:Math.PI/2,scale:1});
 }
 const stakeMat=attachLightLoopOptimization(new THREE.MeshLambertMaterial({vertexColors:true}),'stake-lc');
 const tuftMat=attachLightLoopOptimization(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),'tuft-lc');
 const guideStakeGeo=buildStakeGeometry('#245544','#d9c074');
 const hazardStakeGeo=buildStakeGeometry('#9c4234','#dfd8c0');
 const tuftGeo=buildLowTuftGeometry();
 const ironFenceGeo=buildIronFenceBayGeometry();
 const hoardingGeos=[buildIronFenceBayGeometry(1),buildIronFenceBayGeometry(2)];
 const woodRailGeo=buildWoodRailBayGeometry();
 const ropeGeo=buildRopeBayGeometry(),longRoughGeo=buildLongRoughGeometry();

 // Perimeter iron rail bays along x = ±25.7 (y = 20..94) + collar split-rail bays that Joe wrecks on contact.
 const ironFenceItems=[];
 for(let y=20;y<94;y+=5){
  const cy=y+2.5;
  for(const x of [-25.7,25.7])ironFenceItems.push({x,y:cy,z:0,yaw:0,scale:1});
 }
 const woodRailItems=[
  {x:-20.6,y:28.5,yaw:Math.PI/2},{x:20.6,y:28.5,yaw:Math.PI/2},
  {x:-20.6,y:39.5,yaw:Math.PI/2},{x:20.6,y:42.5,yaw:Math.PI/2},
  {x:-20.6,y:50.0,yaw:Math.PI/2},{x:20.6,y:52.0,yaw:Math.PI/2},
  {x:20.6,y:66.5,yaw:Math.PI/2},{x:20.6,y:76.5,yaw:Math.PI/2},
  {x:4.5,y:31.8,yaw:0},{x:-6.5,y:61.6,yaw:0},
 ].map(f=>({...f,z:actorGroundHeight(f.x,f.y),scale:1}));

 const guideItems=stakes.filter(s=>s.kind!=='hazard');
 const hazardItems=stakes.filter(s=>s.kind==='hazard');

 const makeInstanced=(geo,mat,count,name)=>{
  const m=new THREE.InstancedMesh(geo,mat,Math.max(1,count));
  m.name=name;
  m.castShadow=false;
  m.receiveShadow=true;
  m.frustumCulled=false;
  m.raycast=()=>{};
  if(count===0)m.visible=false;
  scene.add(m);
  return m;
 };

 const guideMesh=makeInstanced(guideStakeGeo,stakeMat,guideItems.length,'FinalCutFairwayGuideStakes');
 const hazardMesh=makeInstanced(hazardStakeGeo,stakeMat,hazardItems.length,'FinalCutFairwayHazardStakes');
 const tuftMesh=makeInstanced(tuftGeo,tuftMat,tufts.length,'FinalCutFairwayCollarTufts');
 // Two bays in three along the boundary carry a sponsor hoarding; the bay's
 // position, wreck behaviour and count are unchanged.
 const fenceVariant=i=>(i>>1)%3===0?0:1+((i>>1)%2),plainFence=ironFenceItems.filter((_,i)=>fenceVariant(i)===0),hoardings=[1,2].map(v=>ironFenceItems.filter((_,i)=>fenceVariant(i)===v));
 const ironFenceMesh=makeInstanced(ironFenceGeo,stakeMat,plainFence.length,'FinalCutWreckableIronFences');
 const hoardingMeshes=hoardings.map((items,k)=>makeInstanced(hoardingGeos[k],stakeMat,items.length,'FinalCutSponsorHoardings-'+k));
 const woodRailMesh=makeInstanced(woodRailGeo,stakeMat,woodRailItems.length,'FinalCutWreckableWoodFences');
 const ropeMesh=makeInstanced(ropeGeo,stakeMat,ropeItems.length,'FinalCutGalleryRopes');
 const longRoughMesh=makeInstanced(longRoughGeo,tuftMat,longRough.length,'FinalCutFirstCutFescue');
 const dynamicMeshes=[guideMesh,hazardMesh,tuftMesh,ironFenceMesh,...hoardingMeshes,woodRailMesh,ropeMesh,longRoughMesh];

 const allDynamic=[
  ...guideItems.map((item,slot)=>({...item,mesh:guideMesh,slot,isStake:true,isFence:false,flat:0,dx:0,dy:1})),
  ...hazardItems.map((item,slot)=>({...item,mesh:hazardMesh,slot,isStake:true,isFence:false,flat:0,dx:0,dy:1})),
  ...tufts.map((item,slot)=>({...item,mesh:tuftMesh,slot,isStake:false,isFence:false,flat:0,dx:0,dy:1})),
  ...plainFence.map((item,slot)=>({...item,mesh:ironFenceMesh,slot,isStake:true,isFence:true,isIron:true,flat:0,dx:0,dy:1})),
  ...hoardings.flatMap((items,k)=>items.map((item,slot)=>({...item,mesh:hoardingMeshes[k],slot,isStake:true,isFence:true,isIron:true,flat:0,dx:0,dy:1}))),
  ...woodRailItems.map((item,slot)=>({...item,mesh:woodRailMesh,slot,isStake:true,isFence:true,isIron:false,flat:0,dx:0,dy:1})),
  ...ropeItems.map((item,slot)=>({...item,mesh:ropeMesh,slot,isStake:true,isFence:false,isRope:true,flat:0,dx:0,dy:1})),
  ...longRough.map((item,slot)=>({...item,mesh:longRoughMesh,slot,isStake:false,isFence:false,flat:0,dx:0,dy:1})),
 ];

 const dummy=new THREE.Object3D(),upAxis=new THREE.Vector3(0,1,0),tiltAxis=new THREE.Vector3(),quat=new THREE.Quaternion(),spin=new THREE.Quaternion();
 const uncutTint=new THREE.Color('#ffffff'),cutStubbleTint=new THREE.Color('#7a9156'),workTint=new THREE.Color();
 function writeTransform(d,breeze=0){
  const f=d.flat;
  dummy.position.set(d.x,d.z+(f>.01?(d.isFence?.05:d.isStake?.012:.004)*f:0),-d.y);
  spin.setFromAxisAngle(upAxis,d.yaw+(d.isFence?f*.28*(d.slot%2?1:-1):0));
  if(f>.001){
   // Stakes and fences flatten along Joe's travel; grass and fescue shear upright to short mown stubble.
   tiltAxis.set(-d.dy,0,-d.dx);
   if(tiltAxis.lengthSq()<1e-6)tiltAxis.set(1,0,0);else tiltAxis.normalize();
   quat.setFromAxisAngle(tiltAxis,f*(d.isFence?1.52:d.isStake?1.49:.17));
   dummy.quaternion.multiplyQuaternions(quat,spin);
  }else if(breeze!==0&&!d.isStake){
   tiltAxis.set(1,0,.35).normalize();
   quat.setFromAxisAngle(tiltAxis,breeze);
   dummy.quaternion.multiplyQuaternions(quat,spin);
  }else{
   dummy.quaternion.copy(spin);
  }
  if(d.isStake){
   dummy.scale.set(d.scale,d.scale*(1-.08*f),d.scale);
  }else{
   const w=d.scale*d.wide*(1-.10*f);
   dummy.scale.set(w,d.scale*(1-.89*f),w);
   workTint.copy(uncutTint).lerp(cutStubbleTint,f);
   d.mesh.setColorAt(d.slot,workTint);
   d.mesh.userData.colorDirty=true;
  }
  dummy.updateMatrix();
  d.mesh.setMatrixAt(d.slot,dummy.matrix);
 }

 for(const d of allDynamic)writeTransform(d,0);
 for(const m of dynamicMeshes){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.userData.dirty=false;m.userData.colorDirty=false;}

 let lastOwner=null,lastTime=-1,lastCutSig='',prevRigX=null,prevRigY=null,prevRigYaw=null,flattenedCount=0,wreckedFenceCount=0,animatingCount=0;
 const wreckedEvents=[],rigSamples=[];

 return {
  update(r,reduced=false){
   wreckedEvents.length=0;
   const dt=lastOwner===r&&r.time>=lastTime?Math.min(.1,r.time-lastTime):0;
   const reset=lastOwner!==r||r.time<lastTime;
   lastOwner=r;lastTime=r.time;
   const j=r.rig;
   if(reset){
    lastCutSig='';prevRigX=j.x;prevRigY=j.y;prevRigYaw=j.yaw;flattenedCount=0;wreckedFenceCount=0;animatingCount=0;
    for(const d of allDynamic){
     d.flat=0;d.dx=0;d.dy=1;
     writeTransform(d,0);
    }
    for(let k=0;k<dynamicMeshes.length;k++)dynamicMeshes[k].userData.dirty=true;
   }
   const sn=Math.sin(j.yaw),cs=Math.cos(j.yaw);
   const activeRig=j.speed>.15||j.phase==='pass'||j.phase==='turn'&&!!j.attack?.inArena||j.phase==='mired'||j.phase==='reverse';
   const cutSig=`${r.cutRevision||0}:${r.cut?.length||0}:${r.cutAreas?.length||0}`;
   const checkCut=cutSig!==lastCutSig;
   lastCutSig=cutSig;
   if(!reset&&!activeRig&&!checkCut&&animatingCount===0){prevRigX=j.x;prevRigY=j.y;prevRigYaw=j.yaw;return wreckedEvents;}
   const wb=j.wingsBroken||0;
   const minAcross=j.deployment>.35?(wb>=1?-RIG.bodyHalfWidth:-RIG.halfWidth):-RIG.bodyHalfWidth;
   const maxAcross=j.deployment>.35?(wb>=2?RIG.bodyHalfWidth:RIG.halfWidth):RIG.bodyHalfWidth;
   const halfL=RIG.halfLength+.35;
   rigSamples.length=0;
   if(activeRig){
    const px=prevRigX??j.x,py=prevRigY??j.y,pyaw=prevRigYaw??j.yaw;
    const stepDist=Math.hypot(j.x-px,j.y-py),dyaw=Math.atan2(Math.sin(j.yaw-pyaw),Math.cos(j.yaw-pyaw));
    const sub=Math.max(1,Math.min(6,Math.ceil((stepDist+Math.abs(dyaw)*3)/1.05)));
    for(let k=1;k<=sub;k++){
     const t=k/sub,yaw=pyaw+dyaw*t;
     rigSamples.push({x:px+(j.x-px)*t,y:py+(j.y-py)*t,sn:Math.sin(yaw),cs:Math.cos(yaw)});
    }
   }
   prevRigX=j.x;prevRigY=j.y;prevRigYaw=j.yaw;

   let stillAnimating=0;
   for(let i=0;i<allDynamic.length;i++){
    const d=allDynamic[i];
    if(d.flat<1){
     let hit=false;
     if(activeRig){
      const pad=d.isFence?1.65:d.isRope?1.2:.26;
      for(let si=0;si<rigSamples.length;si++){
       const smp=rigSamples[si],rx=d.x-smp.x,ry=d.y-smp.y;
       if(Math.abs(rx)<8.4&&Math.abs(ry)<8.4){
        const across=rx*smp.cs-ry*smp.sn,along=rx*smp.sn+ry*smp.cs;
        if(across>=minAcross-pad&&across<=maxAcross+pad&&Math.abs(along)<=halfL+pad*.5){
         hit=true;d.dx=smp.sn||Math.sign(j.x)||1;d.dy=smp.cs;break;
        }
       }
      }
     }
     if(!hit&&!d.isIron&&checkCut&&isCut(r,d)){
      hit=true;d.dx=sn||1;d.dy=cs||0;
     }
     if(hit&&d.flat===0){
      flattenedCount++;
      if(d.isFence){wreckedFenceCount++;if(!reset)wreckedEvents.push({x:d.x,y:d.y,iron:!!d.isIron});}
      d.flat=reduced||reset?1:.12;
      if(d.flat===1&&!reset){
       writeTransform(d,0);
       d.mesh.userData.dirty=true;
      }
     }
    }
    if(d.flat>0&&d.flat<1){
     d.flat=reduced?1:Math.min(1,d.flat+Math.max(.05,dt*9.5));
     if(d.flat<1)stillAnimating++;
     writeTransform(d,0);
     d.mesh.userData.dirty=true;
    }else if(d.flat===1&&reset){
     writeTransform(d,0);
    }
   }
   animatingCount=stillAnimating;
   for(let k=0;k<dynamicMeshes.length;k++){
    const m=dynamicMeshes[k];
    if(m.userData.dirty){m.userData.dirty=false;m.instanceMatrix.needsUpdate=true;}
    if(m.userData.colorDirty&&m.instanceColor){m.userData.colorDirty=false;m.instanceColor.needsUpdate=true;}
   }
   return wreckedEvents;
  },
  stats:()=>({flushPlates,drains,sprinklers,stakes:stakes.length,tufts:tufts.length,fences:ironFenceItems.length+woodRailItems.length,wreckedFences:wreckedFenceCount,flattened:flattenedCount,longRough:longRough.length,ropeBays:ropeItems.length,hoardings:hoardings[0].length+hoardings[1].length}),
  dispose(){
   for(const m of dynamicMeshes)m.dispose();
   guideStakeGeo.dispose();hazardStakeGeo.dispose();tuftGeo.dispose();ironFenceGeo.dispose();woodRailGeo.dispose();ropeGeo.dispose();longRoughGeo.dispose();hoardingGeos.forEach(g=>g.dispose());
   stakeMat.dispose();tuftMat.dispose();
  }
 };
}
