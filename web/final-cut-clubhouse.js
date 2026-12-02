import * as THREE from './vendor/three/three.module.js';
import * as Art from './pixel-art.js';

// Cohesive Championship Coastal Links & Waterfront Estate surrounding the 18th Hole:
// - Multi-octave rolling links dunes, sculpted 17th green + sand pot-bunkers & flagstick
// - Sinuous shingle/sand beaches, mossy bluffs, dry-stone estate walls & boulders
// - 36 sculpted 3D coastal pines (rough-cut-needle-sprays-v1) + 220 heather/fern/reed clumps
// - Animated pixel-art moonlit lake with gentle ripples, lapping shoreline foam & reflections
// - 3D Tudor Clubhouse Manor & cove boathouse nestled into the wooded Southeast headland
// Merged into static unlit vertex-shaded batches (0 dynamic lights, 0 shadow passes, 0 raycasts).
export function createFinalCutClubhouse(scene){
 const stoneMap=Art.texture('final-cut-stone-materials-v1',[0,0,512,512],null,true);
 stoneMap.wrapS=stoneMap.wrapT=THREE.RepeatWrapping;
 const grassMap=Art.texture('final-cut-ground-materials-v1',[0,0,512,512],null,true);
 grassMap.wrapS=grassMap.wrapT=THREE.RepeatWrapping;
 const needleAtlas=Art.texture('rough-cut-needle-sprays-v1'),needleImg=needleAtlas.image||{width:1280,height:1280};
 const vergeAtlas=Art.texture('rough-cut-verge-atlas-v1'),vergeImg=vergeAtlas.image||{width:1280,height:1280};
 const reedMap=Art.texture('final-cut-reed-clumps-v1');
 const roughMap=Art.texture('final-cut-rough-clumps-v1');

 const texBucket={pos:[],uv:[],col:[],em:[],idx:[]};
 const turfBucket={pos:[],uv:[],col:[],em:[],idx:[]};
 const pineBucket={pos:[],uv:[],col:[],em:[],idx:[]};
 const floraBucket={pos:[],uv:[],col:[],em:[],idx:[]};
 const reedBucket={pos:[],uv:[],col:[],em:[],tip:[],idx:[]};
 const tallGrassBucket={pos:[],uv:[],col:[],em:[],tip:[],idx:[]};
 const colBucket={pos:[],col:[],em:[],idx:[]};
 const waterBucket={pos:[],col:[],depth:[],idx:[]};

 const boxGeo=new THREE.BoxGeometry(1,1,1);
 const cylGeo=new THREE.CylinderGeometry(1,1,1,7);
 const limbGeo=new THREE.CylinderGeometry(.12,1,1,5,1,true);
 const rockGeo=new THREE.DodecahedronGeometry(1,0);
 const sprayGeo=new THREE.PlaneGeometry(1,1,2,1);
 {const sp=sprayGeo.attributes.position;for(let i=0;i<sp.count;i++)sp.setZ(i,.13*Math.cos(sp.getX(i)*Math.PI));sprayGeo.computeVertexNormals();}

 const dummy=new THREE.Object3D(),nrmMat=new THREE.Matrix3(),mat4=new THREE.Matrix4();
 const vPos=new THREE.Vector3(),vNrm=new THREE.Vector3(),vUp=new THREE.Vector3(0,1,0),vTmp=new THREE.Vector3(),qTmp=new THREE.Quaternion(),sTmp=new THREE.Vector3(),cTmp=new THREE.Color();

 const moonDir=new THREE.Vector3(-28,28,-72).normalize();
 const waterLevel=.055;

 const hash2=(x,z)=>{const n=Math.sin(x*127.1+z*311.7)*43758.5453123;return n-Math.floor(n);};
 const rand1=n=>{const f=Math.sin(n*127.1+311.7)*43758.5453;return f-Math.floor(f);};
 function vnoise(x,z){
  const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz;
  const ux=fx*fx*(3-2*fx),uz=fz*fz*(3-2*fz);
  const a=hash2(ix,iz),b=hash2(ix+1,iz),c=hash2(ix,iz+1),d=hash2(ix+1,iz+1);
  return a+(b-a)*ux+(c-a)*uz+(a-b-c+d)*ux*uz;
 }
 function fbm(x,z){
  return vnoise(x,z)*.55+vnoise(x*2.07+13.1,z*2.07-7.4)*.30+vnoise(x*4.13-5.2,z*4.13+19.3)*.15;
 }
 const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};

 const manorX=78,manorZ=92,manorYaw=1.08;
 // Neighboring 17th Putting Green & Links Pot-Bunkers on the West Links (-49, -28) & East Links (50, -54)
 const GREEN_17={x:-49,z:-28,rx:7.2,rz:5.4};
 const POT_BUNKERS=[
  {x:-42.5,z:-23.5,rx:2.8,rz:2.1},
  {x:-54.5,z:-33.0,rx:3.1,rz:2.2},
  {x:49.0,z:-52.0,rx:3.4,rz:2.4},
 ];

 function potBunkerFactor(x,z){
  let f=0;
  for(const b of POT_BUNKERS){
   const r=Math.hypot((x-b.x)/b.rx,(z-b.z)/b.rz);
   if(r<1.35)f=Math.max(f,smooth(1.25,.55,r));
  }
  return f;
 }
 function green17Factor(x,z){
  const r=Math.hypot((x-GREEN_17.x)/GREEN_17.rx,(z-GREEN_17.z)/GREEN_17.rz);
  return r<1.25?smooth(1.2,.65,r):0;
 }

 // Inland coastal estate road curves (course coordinates -> world x, z = -courseY):
 // Wraps naturally around the West & East wooded peninsula ridges instead of jutting into the lake,
 // with the East road curving directly up to the Tudor Clubhouse Manor forecourt!
 function estateRoadPoint(side,t){
  if(side>0){
   // East: stays in the clear corridor between East Grandstand (x<=55.5) and outer treeline, curving out to the Manor headland!
   const x=39.6+26.5*Math.sin(Math.min(1,t*1.5)*Math.PI*.5)-2.0*Math.max(0,t-.74)/.26;
   return {x,z:-107+(78.0-(-107))*(t*t*(.38+.62*t))};
  }
  // West: wraps smoothly into the expanded southern coastal links dunes!
  const x=-(39.6+20.5*Math.sin(Math.min(1,t*1.5)*Math.PI*.5)-3.2*Math.max(0,t-.68)/.32);
  return {x,z:-107+(56.0-(-107))*(t*t*(.36+.64*t))};
 }
 const roadSamples=[-1,1].flatMap(side=>Array.from({length:33},(_,i)=>({...estateRoadPoint(side,i/32),side,t:i/32})));
 function nearestRoadDist(x,z){
  if(Math.abs(x)<38.5)return {d:1e9,t:0};
  let bestD=1e9,bestT=0;
  for(let i=0;i<roadSamples.length;i++){
   const s=roadSamples[i];if(s.side*x<0)continue;
   const d=Math.hypot(x-s.x,z-s.z);
   if(d<bestD){bestD=d;bestT=s.t;}
  }
  return {d:bestD,t:bestT};
 }

 function exteriorHeight(x,z){
  const xBound=(x>0&&z>-70&&z<-28)?56.2:(z>-104.5&&z<-7.5?45.2:40.2);
  const dxArena=Math.max(0,Math.abs(x)-xBound);
  const dzSouth=Math.max(0,z-18.6);
  const dzNorth=Math.max(0,-111.2-z);
  const outDist=Math.hypot(dxArena,Math.max(dzSouth,dzNorth));
  if(outDist<=0)return 0;

  const blendIn=smooth(0,5.2,outDist);
  const n1=fbm(x*.032,z*.032),n2=fbm(x*.075+4.2,z*.075-3.1);

  const southShore=82.0+6.4*Math.sin(x*.048+.45)+3.8*Math.cos(x*.108-.75)+(n1-.5)*8.2-.0009*x*x;
  const sideLimit=(x<0?104:98)+8.4*Math.sin(z*.041+(x<0?1.2:-.6))+4.8*Math.cos(z*.092)+(n1-.5)*7.6;
  const northLimit=-125+5.8*Math.sin(x*.05)+(n1-.5)*6.2;

  const peninsulaMargin=Math.min(southShore-z,sideLimit-Math.abs(x),z-northLimit);
  let h;
  if(peninsulaMargin>=0){
   const shoreRamp=smooth(0,10.5,peninsulaMargin);
   const dune=(.52+2.05*n1+1.15*n2)*shoreRamp;
   const arrivalDip=1-.52*Math.exp(-((x/36)**2))*Math.exp(-(((z-21)/11)**2));
   h=.10+dune*arrivalDip;
   // Flatten 17th green gently onto an elevated links bench & Dish out pot bunkers!
   const g17=green17Factor(x,z);
   if(g17>0)h=h*(1-g17)+1.35*g17;
   const pot=potBunkerFactor(x,z);
   if(pot>0)h-=pot*.52;
   if(Math.abs(x)>58&&Math.abs(x)<81&&z<=2&&z>=-125)h=Math.max(h,.28+n2*.85);
  }else{
   h=waterLevel+.02*Math.max(-18,peninsulaMargin)*2.4;
  }

  // Southeast Manor Headland with sheltered boat-landing cove
  const hx=x-manorX,hz=z-manorZ;
  const ca=Math.cos(-manorYaw),sa=Math.sin(-manorYaw);
  const lx=hx*ca-hz*sa,lz=hx*sa+hz*ca;
  const lobe=1+.16*Math.sin(Math.atan2(lz,lx)*3+.7)+.11*Math.cos(Math.atan2(lz,lx)*5-.4)+(n2-.5)*.22;
  const headR=Math.hypot(lx/37,lz/25)/lobe;
  if(headR<1.38){
   const plateau=smooth(1.22,.58,headR);
   const bluff=smooth(1.35,.92,headR)*(.88+1.35*n2);
   const coveCarve=Math.exp(-(((lx-2)/7.5)**2))*Math.exp(-(((lz+17)/6.5)**2))*1.65;
   h=Math.max(h,waterLevel-.45+plateau*4.15+bluff-coveCarve);
  }

  // Picturesque pine-crowned Southwest Skerry Islet (-68, 114)
  const sx=x+68,sz=z-114,skerryR=Math.hypot(sx/17.5,sz/12.5)/(1+(n2-.5)*.28);
  if(skerryR<1.28){
   h=Math.max(h,waterLevel-.32+smooth(1.22,.34,skerryR)*(1.95+n1*.95));
  }

  // North Hilltop Pavilion Knoll (-12, -120.5) rising gently behind the Public Road & Scoreboard
  const npx=x+12.0,npz=z+120.5,npavR=Math.hypot(npx/22.0,npz/11.5)/(1+(n2-.5)*.14);
  if(npavR<1.25&&z<-112.0){
   h=Math.max(h,smooth(1.20,.42,npavR)*3.35+smooth(1.25,.85,npavR)*.55*n1);
  }

  // Smoothly grade a 12 m roadbed shelf along the West & East coastal estate roads
  const rd=nearestRoadDist(x,z);
  if(rd.d<10.5){
   const shelf=smooth(10.2,4.6,rd.d);
   const targetH=x>0?(.02+smooth(0,.35,rd.t)*.65+smooth(.62,1.0,rd.t)*2.85):(.02+smooth(0,.4,rd.t)*.72);
   h=h*(1-shelf)+targetH*shelf;
  }

  return h*blendIn;
 }

 function exteriorNormal(x,z,eps=.95){
  const hL=exteriorHeight(x-eps,z),hR=exteriorHeight(x+eps,z);
  const hD=exteriorHeight(x,z-eps),hU=exteriorHeight(x,z+eps);
  return vNrm.set(hL-hR,2*eps,hD-hU).normalize();
 }

 // Cohesive moonlit base lighting (modulated dynamically by uExtScale in shader!)
 // Readable silver-teal moon relief even at Arrival (wash=0) — never pitch-black blobs.
 function shadeColor(hex,worldNrm,worldY,emissive=0,warmBounce=0){
  cTmp.set(hex);
  if(emissive>0){
   cTmp.multiplyScalar(emissive);
   return [cTmp.r,cTmp.g,cTmp.b];
  }
  const hemi=worldNrm.y*.5+.5;
  const direct=Math.max(0,worldNrm.dot(moonDir));
  const rim=Math.pow(Math.max(0,1-worldNrm.y),1.6)*direct*.14;
  let lr=.075+.165*hemi+.32*direct+rim*.7;
  let lg=.098+.215*hemi+.40*direct+rim*.9;
  let lb=.118+.255*hemi+.46*direct+rim*1.05;
  const waterline=Math.max(0,Math.min(1,(worldY-waterLevel)/1.05));
  const ao=.62+.38*waterline;
  lr=lr*ao+warmBounce*.26;
  lg=lg*ao+warmBounce*.15;
  lb=lb*ao+warmBounce*.05;
  return [cTmp.r*lr,cTmp.g*lg,cTmp.b*lb];
 }

 function emitGeometry(geo,matrix,hex,{textured=false,uvScale=2.8,emissive=0,warm=0}={}){
  const pos=geo.attributes.position,nrm=geo.attributes.normal,uv=geo.attributes.uv;
  const target=textured?texBucket:colBucket;
  const base=target.pos.length/3;
  nrmMat.getNormalMatrix(matrix);
  const sx=Math.hypot(matrix.elements[0],matrix.elements[1],matrix.elements[2]);
  const sy=Math.hypot(matrix.elements[4],matrix.elements[5],matrix.elements[6]);
  const sz=Math.hypot(matrix.elements[8],matrix.elements[9],matrix.elements[10]);
  const isEm=emissive>0?1:0;
  for(let i=0;i<pos.count;i++){
   const lx=pos.getX(i),ly=pos.getY(i),lz=pos.getZ(i);
   vPos.set(lx,ly,lz).applyMatrix4(matrix);
   vNrm.fromBufferAttribute(nrm,i).applyNormalMatrix(nrmMat).normalize();
   target.pos.push(vPos.x,vPos.y,vPos.z);
   const [r,g,b]=shadeColor(hex,vNrm,vPos.y,emissive,warm);
   target.col.push(r,g,b);
   target.em.push(isEm);
   if(textured){
    if(uv&&nrm){
     const anx=Math.abs(nrm.getX(i)),any=Math.abs(nrm.getY(i));
     target.uv.push((anx>.5?lz*sz:lx*sx)/uvScale,(any>.5?lz*sz:ly*sy)/uvScale);
    }else target.uv.push(0,0);
   }
  }
  if(geo.index){
   const arr=geo.index.array;
   for(let i=0;i<arr.length;i++)target.idx.push(base+arr[i]);
  }else{
   for(let i=0;i<pos.count;i++)target.idx.push(base+i);
  }
 }

 // ---------------------------------------------------------------------------
 // 1. ORGANIC LINKS COASTLINE, SHINGLE BEACHES, POT-BUNKERS & 17TH GREEN
 // ---------------------------------------------------------------------------
 const insideKeepOut=(x,z)=>{
  const xb=(x>0&&z>-69&&z<-29)?55.4:(z>-103.8&&z<-8.0?44.6:39.5);
  return Math.abs(x)<xb&&z>-110.6&&z<18.5;
 };
 {
  const xMin=-182,xMax=182,zMin=-154,zMax=176,nx=120,nz=116;
  const gridIdx=new Int32Array((nx+1)*(nz+1)).fill(-1);

  function ensureTerrainVertex(ix,iz){
   const k=iz*(nx+1)+ix;
   if(gridIdx[k]>=0)return gridIdx[k];
   const x=xMin+(xMax-xMin)*(ix/nx),z=zMin+(zMax-zMin)*(iz/nz);
   const y=exteriorHeight(x,z);
   const nrm=exteriorNormal(x,z,1.15);
   const slope=1-nrm.y;
   const nTex=fbm(x*.15,z*.15);
   const pot=potBunkerFactor(x,z),g17=green17Factor(x,z);

   // Cohesive golf-links material zones:
   // - Pot bunkers & gentle cove beaches: pale moonlit links sand & shingle
   // - Steep bluffs: mossy coastal stone
   // - 17th green: crisp mown championship putting turf
   // - Rolling dunes: rich fescue & heather banks
   let hex='#637854';
   if(pot>.35)hex='#b5ad92';
   else if(g17>.35)hex=(Math.floor((x+z)*.55)%2)?'#81966d':'#778c64';
   else if(y<waterLevel+.22&&slope<.22)hex=nTex>.45?'#8a8978':'#737568';
   else if(y<waterLevel+.42||slope>.27)hex=nTex>.5?'#6a7268':'#566058';
   else if(y>1.75)hex=nTex>.48?'#72865f':'#5b6f4d';
   else hex=nTex>.5?'#667b56':'#556949';

   const warm=Math.exp(-(((x-(manorX-12))/12)**2)-(((z-(manorZ-11))/12)**2))*.38;
   // Feather edge brightness near z=18.6 / |x|=37 so it joins the course seamlessly
   const outFade=.62+.38*smooth(0,7,Math.max(0,z-18.5,Math.abs(x)-37,-111-z));
   const [r,g,b]=shadeColor(hex,nrm,y,0,warm);
   const id=turfBucket.pos.length/3;
   turfBucket.pos.push(x,y,z);
   turfBucket.uv.push(x/2.2,z/2.2);
   turfBucket.col.push(r*outFade,g*outFade,b*outFade);
   turfBucket.em.push(0);
   gridIdx[k]=id;
   return id;
  }

  for(let iz=0;iz<nz;iz++){
   const z0=zMin+(zMax-zMin)*(iz/nz),z1=zMin+(zMax-zMin)*((iz+1)/nz);
   for(let ix=0;ix<nx;ix++){
    const x0=xMin+(xMax-xMin)*(ix/nx),x1=xMin+(xMax-xMin)*((ix+1)/nx);
    const xm=(x0+x1)*.5,zm=(z0+z1)*.5;
    if(insideKeepOut(xm,zm))continue;
    const h00=exteriorHeight(x0,z0),h10=exteriorHeight(x1,z0),h01=exteriorHeight(x0,z1),h11=exteriorHeight(x1,z1);
    if(Math.max(h00,h10,h01,h11)<waterLevel-.18)continue;
    const a=ensureTerrainVertex(ix,iz),b=ensureTerrainVertex(ix+1,iz),c=ensureTerrainVertex(ix,iz+1),d=ensureTerrainVertex(ix+1,iz+1);
    turfBucket.idx.push(a,c,b,b,c,d);
   }
  }
 }

 // 17th Green Championship Flagstick & Low Dry-Stone Estate Walls
 {
  const gY=exteriorHeight(GREEN_17.x,GREEN_17.z);
  dummy.position.set(GREEN_17.x,gY+1.35,GREEN_17.z);dummy.rotation.set(0,0,0);dummy.scale.set(.035,2.7,.035);dummy.updateMatrix();
  emitGeometry(cylGeo,dummy.matrix,'#d8dec8',{textured:false});
  dummy.position.set(GREEN_17.x+.32,gY+2.48,GREEN_17.z+.08);dummy.rotation.set(0,.25,0);dummy.scale.set(.64,.42,.03);dummy.updateMatrix();
  emitGeometry(boxGeo,dummy.matrix,'#c4684c',{textured:false});

  // Winding weathered dry-stone estate walls hugging the outer arrival links ridges
  function stoneWallRun(points){
   for(let i=0;i<points.length-1;i++){
    const [x0,z0]=points[i],[x1,z1]=points[i+1];
    const mx=(x0+x1)*.5,mz=(z0+z1)*.5,len=Math.hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0);
    const y=Math.max(waterLevel+.2,exteriorHeight(mx,mz));
    dummy.position.set(mx,y+.42,mz);dummy.rotation.set(0,ang,0);dummy.scale.set(.46,.92,len+.12);dummy.updateMatrix();
    emitGeometry(boxGeo,dummy.matrix,'#939b90',{textured:true,uvScale:1.8});
    dummy.position.set(mx,y+.92,mz);dummy.rotation.set(0,ang,0);dummy.scale.set(.56,.13,len+.18);dummy.updateMatrix();
    emitGeometry(boxGeo,dummy.matrix,'#aeb5aa',{textured:true,uvScale:1.5});
   }
   for(const [px,pz]of [points[0],points.at(-1)]){
    const py=Math.max(waterLevel+.2,exteriorHeight(px,pz));
    dummy.position.set(px,py+.58,pz);dummy.rotation.set(0,0,0);dummy.scale.set(.74,1.25,.74);dummy.updateMatrix();
    emitGeometry(boxGeo,dummy.matrix,'#a4aca0',{textured:true,uvScale:1.6});
   }
  }
  stoneWallRun([[-39,14],[-45,19.5],[-53,26.5],[-61,32.0]]);
  stoneWallRun([[-28,26],[-16,29.5],[-4,28.2],[9,30.0],[22,27.5]]);
  stoneWallRun([[38,15.5],[45,21.5],[53,28.5]]);
  stoneWallRun([[-45.5,-38],[-48.5,-48],[-46.5,-58]]);

  // Stone estate gate piers welcoming the East Coastal Road onto the Manor headland
  {
   const gp=estateRoadPoint(1,.82);
   for(const side of [-1,1]){
    const gx=gp.x+side*4.6,gz=gp.z,gy=Math.max(waterLevel+.24,exteriorHeight(gx,gz));
    dummy.position.set(gx,gy+.82,gz);dummy.rotation.set(0,0,0);dummy.scale.set(.82,1.65,.82);dummy.updateMatrix();
    emitGeometry(boxGeo,dummy.matrix,'#a8b0a4',{textured:true,uvScale:1.5});
   }
  }
 }

 // ---------------------------------------------------------------------------
 // 2. ANIMATED PIXEL-ART MOONLIT LAKE WITH SHORELINE FOAM & REFLECTIONS
 // ---------------------------------------------------------------------------
 {
  const x0=-285,x1=285,z0=-275,z1=290,nx=88,nz=88;
  const grid=new Int32Array((nx+1)*(nz+1)).fill(-1);
  const vtx=(ix,iz)=>{
   const k=iz*(nx+1)+ix;if(grid[k]>=0)return grid[k];
   const x=x0+(x1-x0)*(ix/nx),z=z0+(z1-z0)*(iz/nz);
   const landH=exteriorHeight(x,z);
   const depth=waterLevel-landH;
   const shallow=smooth(0,.55,Math.max(0,depth));
   const moonLane=Math.exp(-Math.pow((x+z*.38+10)/36,2))*smooth(68,125,z);
   let r=.0052+.0065*shallow+.0155*moonLane;
   let g=.0132+.0155*shallow+.0315*moonLane;
   let b=.0210+.0235*shallow+.0420*moonLane;
   // Warm golden Manor & cove boathouse shimmer
   const rx=x-(manorX-10),rz=z-(manorZ-8);
   const across=rx*.47-rz*.88,toward=-rx*.88-rz*.47;
   if(toward>-4&&toward<46&&Math.abs(across)<28){
    const spread=1+Math.max(0,toward)*.05;
    const band=Math.exp(-Math.pow(across/(13*spread),2))*Math.exp(-Math.max(0,toward)/23);
    const glow=band*shallow;
    r+=glow*.28;g+=glow*.135;b+=glow*.028;
   }
   const id=waterBucket.pos.length/3;
   waterBucket.pos.push(x,waterLevel,z);
   waterBucket.col.push(r,g,b);
   waterBucket.depth.push(depth);
   grid[k]=id;return id;
  };
  for(let iz=0;iz<nz;iz++){
   const zm=z0+(z1-z0)*((iz+.5)/nz);
   for(let ix=0;ix<nx;ix++){
    const xm=x0+(x1-x0)*((ix+.5)/nx);
    if(xm>-72&&xm<72&&zm>-115&&zm<62.0)continue;
    const a=vtx(ix,iz),b=vtx(ix+1,iz),c=vtx(ix,iz+1),d=vtx(ix+1,iz+1);
    waterBucket.idx.push(a,c,b,b,c,d);
   }
  }
 }

 // ---------------------------------------------------------------------------
 // 3. SCULPTED 3D COASTAL PINES (matches FinalCutLandscape pixel-art craft!)
 // Bridges the z=0 woodland gap across the Manor headland, Skerry islet & bluffs.
 // ---------------------------------------------------------------------------
 const needleCrops=[[24,170,600,380],[650,180,600,340],[24,790,600,330],[650,740,600,390]];
 function addPineLimb(a,b,radius,hex){
  vTmp.copy(a).add(b).multiplyScalar(.5);
  vPos.copy(b).sub(a);const len=vPos.length();
  qTmp.setFromUnitVectors(vUp,vPos.normalize());
  sTmp.set(radius,len,radius);
  mat4.compose(vTmp,qTmp,sTmp);
  emitGeometry(limbGeo,mat4,hex,{textured:false});
 }
 function addCoastalPine(x,z,height,seed){
  if(nearestRoadDist(x,z).d<5.8)x+=(x>0?6.4:-6.4);
  const baseY=Math.max(waterLevel+.12,exteriorHeight(x,z)-.08);
  const radius=2.0+rand1(seed)*1.15,bend=(rand1(seed+1)-.5)*.85;
  const at=t=>new THREE.Vector3(x+bend*t*t,baseY+height*t,z+Math.sin(seed)*t*t*.45);
  const barkHex=rand1(seed+2)>.5?'#484136':'#3d372e';
  addPineLimb(at(0),at(.58),.18+height*.007,barkHex);
  addPineLimb(at(.54),at(1),.11,barkHex);
  const count=16+(seed%3)*2;
  for(let k=0;k<count;k++){
   const t=.24+k/count*.73,a=k*2.39996+seed,reach=radius*(1.22*(1-t)+.10)*(.82+rand1(seed+k+5)*.36);
   const b0=at(t),tip=b0.clone().add(new THREE.Vector3(Math.cos(a)*reach,.14+rand1(seed+k)*.18,Math.sin(a)*reach));
   addPineLimb(b0,tip,.042*(1-t)+.016,barkHex);
   const center=b0.clone().lerp(tip,.66);
   cTmp.setHSL(.27+rand1(seed+k+3)*.05,.15,.56+rand1(seed+k+9)*.16);
   const crop=needleCrops[(k+seed)%4];
   for(let face=0;face<2;face++){
    qTmp.setFromEuler(new THREE.Euler(-.2+rand1(seed+k+12)*.4,a+face*Math.PI/2,Math.sin(k)*.18));
    sTmp.set(reach*1.85,reach*(face?.88:1.12),1);
    mat4.compose(center,qTmp,sTmp);
    nrmMat.getNormalMatrix(mat4);
    const sp=sprayGeo.attributes.position,sn=sprayGeo.attributes.normal,su=sprayGeo.attributes.uv;
    const base=pineBucket.pos.length/3;
    for(let i=0;i<sp.count;i++){
     vPos.fromBufferAttribute(sp,i).applyMatrix4(mat4);
     vNrm.fromBufferAttribute(sn,i).applyNormalMatrix(nrmMat).normalize();
     pineBucket.pos.push(vPos.x,vPos.y,vPos.z);
     const direct=Math.abs(vNrm.dot(moonDir))*.55+.35*t;
     const lr=.10+.26*direct,lg=.13+.33*direct,lb=.15+.37*direct;
     pineBucket.col.push(cTmp.r*lr,cTmp.g*lg,cTmp.b*lb);
     pineBucket.em.push(0);
     pineBucket.uv.push((crop[0]+su.getX(i)*crop[2])/needleImg.width,1-(crop[1]+(1-su.getY(i))*crop[3])/needleImg.height);
    }
    for(const idx of sprayGeo.index.array)pineBucket.idx.push(base+idx);
   }
  }
 }
 // 14 Pines framing the 3D Tudor Clubhouse Manor on its Southeast headland
 {
  const ca=Math.cos(manorYaw),sa=Math.sin(manorYaw);
  const headPines=[
   [-28,4,10.2],[-25,11,11.8],[-18,14,12.6],[-9,15,13.2],[2,15.5,13.8],[12,14.5,12.8],
   [21,12.5,11.6],[25,6,10.4],[27,-1,9.4],[-30,-3,9.2],[-14,11,10.8],[16,10.5,11.2],
  ];
  headPines.forEach(([lx,lz,h],i)=>{
   const wx=manorX+lx*ca+lz*sa,wz=manorZ-lx*sa+lz*ca;
   addCoastalPine(wx,wz,h,401+i*29);
  });
 }
 // 3 Windswept Pines crowning the Southwest Skerry Islet (-68, 114)
 [[-70,113,8.8],[-65.5,116,7.4],[-68.5,117.5,6.6]].forEach(([x,z,h],i)=>addCoastalPine(x,z,h,701+i*37));
 // Coastal Bluff Pines bridging z=0 woodland across the expanded South arrival dunes, West/East coves & North ridge
 [
  [-66,9,9.6],[-61,20,8.4],[-55,38,8.4],[-72,30,8.8],[-52,56,8.2],[-48,-8,8.6],[-56,-42,9.8],[-46,-74,9.2],
  [-38,36,8.8],[-24,48,8.4],[-8,58,8.0],[16,56,8.2],[34,42,8.6],
  [64,8,9.2],[58,20,8.2],[50,38,8.0],[69,28,8.6],[56,54,8.2],[54,-34,9.0],[52,-78,9.4],
  [-34,-118,9.4],[-18,-121,8.6],[16,-120,9.0],[34,-117,8.8],[48,-115,9.6],
 ].forEach(([x,z,h],i)=>addCoastalPine(x,z,h,911+i*41));

 // ---------------------------------------------------------------------------
 // 4. COASTAL HEATHER, FERNS, ORNAMENTAL GRASSES, COVE REEDS & SHORE BOULDERS
 // ---------------------------------------------------------------------------
 const vergeCrops=[[0,100,420,475],[420,90,415,485],[835,100,419,475],[0,665,420,480],[420,665,415,480],[835,665,419,480]];
 function addVergeTuft(x,z,h,type,seed){
  if(nearestRoadDist(x,z).d<4.8)return;
  const y=exteriorHeight(x,z);
  if(y<waterLevel+.08)return;
  const crop=vergeCrops[type%vergeCrops.length];
  cTmp.setHSL(.25+rand1(seed+17)*.05,.16,.58+rand1(seed+11)*.18);
  for(let face=0;face<2;face++){
   const a=rand1(seed)*Math.PI+face*1.75,dx=Math.cos(a)*h*.42,dz=Math.sin(a)*h*.42,fh=h*(face?.86:1);
   const base=floraBucket.pos.length/3;
   floraBucket.pos.push(x-dx,y-.03,z-dz, x+dx,y-.03,z+dz, x-dx,y+fh,z-dz, x+dx,y+fh,z+dz);
   const u0=crop[0]/vergeImg.width,u1=(crop[0]+crop[2])/vergeImg.width;
   const v0=1-(crop[1]+crop[3])/vergeImg.height,v1=1-crop[1]/vergeImg.height;
   floraBucket.uv.push(u0,v0, u1,v0, u0,v1, u1,v1);
   const rB=cTmp.r*.14,gB=cTmp.g*.18,bB=cTmp.b*.20,rT=cTmp.r*.34,gT=cTmp.g*.42,bT=cTmp.b*.46;
   floraBucket.col.push(rB,gB,bB, rB,gB,bB, rT,gT,bT, rT,gT,bT);
   floraBucket.em.push(0,0,0,0);
   floraBucket.idx.push(base,base+1,base+2, base+1,base+3,base+2);
  }
 }
 function addReedClump(cx,cy,cz,h,w,seed){
  const cell=Math.floor(seed*3)%3,u0=(cell+2/512)/3,u1=(cell+510/512)/3;
  cTmp.setHSL(.24+rand1(seed*17+3)*.035,.20,.48+rand1(seed*11+5)*.14);
  const cr=cTmp.r*.34,cg=cTmp.g*.41,cb=cTmp.b*.42;
  for(let f=0;f<2;f++){
   const ang=seed*Math.PI+f*1.68,dx=Math.cos(ang)*w*.5,dz=Math.sin(ang)*w*.5;
   const base=reedBucket.pos.length/3;
   reedBucket.pos.push(cx-dx,cy,cz-dz, cx+dx,cy,cz+dz, cx-dx,cy+h,cz-dz, cx+dx,cy+h,cz+dz);
   reedBucket.uv.push(u0,.02, u1,.02, u0,.98, u1,.98);
   reedBucket.col.push(cr*.46,cg*.46,cb*.46, cr*.46,cg*.46,cb*.46, cr*1.08,cg*1.06,cb*.98, cr*1.08,cg*1.06,cb*.98);
   reedBucket.em.push(0,0,0,0);
   reedBucket.tip.push(0,0,Math.min(1.6,h*.45),Math.min(1.6,h*.45));
   reedBucket.idx.push(base,base+1,base+2, base+1,base+3,base+2);
  }
 }
 function addTallGrassClump(cx,cy,cz,h,w,seed){
  const cell=Math.floor(rand1(seed*13+7)*3)%3,u0=(cell+.006)/3,u1=(cell+.994)/3;
  cTmp.setHSL(.225+rand1(seed*19+1)*.035,.14,.52+rand1(seed*23+9)*.18);
  const cr=cTmp.r*.33,cg=cTmp.g*.40,cb=cTmp.b*.41;
  for(let f=0;f<2;f++){
   const ang=rand1(seed)*Math.PI+f*1.73,dx=Math.cos(ang)*w*.5,dz=Math.sin(ang)*w*.5,fh=h*(f?.90:1);
   const base=tallGrassBucket.pos.length/3;
   tallGrassBucket.pos.push(cx-dx,cy-.03,cz-dz, cx+dx,cy-.03,cz+dz, cx-dx,cy+fh,cz-dz, cx+dx,cy+fh,cz+dz);
   tallGrassBucket.uv.push(u0,.042, u1,.042, u0,.93, u1,.93);
   tallGrassBucket.col.push(cr*.48,cg*.48,cb*.48, cr*.48,cg*.48,cb*.48, cr*1.05,cg*1.05,cb, cr*1.05,cg*1.05,cb);
   tallGrassBucket.em.push(0,0,0,0);
   tallGrassBucket.tip.push(0,0,fh*.55,fh*.55);
   tallGrassBucket.idx.push(base,base+1,base+2, base+1,base+3,base+2);
  }
 }
 {
  // 4A. Continuous Outer Service-Road Tall Grass & Reed Backing (z = -97 .. +44):
  // Eliminates the "thin wall with bare ground behind it" look when viewing over the perimeter reeds!
  for(const side of [-1,1]){
   for(let row=0;row<114;row++){
    const z=-97+row*1.23;
    // Step cleanly behind the East Grandstand (x in [44.5, 55.5], z in [-68, -30])
    const standShift=(side>0&&z>-69.5&&z<-28.5)?13.2:0;
    const innerEdge=41.6+standShift+1.2*Math.sin(z*.09+side);
    for(let layer=0;layer<4;layer++){
     const seed=row*41+layer*17+(side>0?700:0);
     const ox=side*(innerEdge+layer*2.15+rand1(seed)*1.55);
     const oz=z+(rand1(seed+3)-.5)*1.15;
     if(nearestRoadDist(ox,oz).d<4.9)continue;
     if(green17Factor(ox,oz)>.12||potBunkerFactor(ox,oz)>.15)continue;
     const gy=exteriorHeight(ox,oz);
     if(gy<waterLevel+.05)continue;
     const density=fbm(ox*.08,oz*.08);
     if(density<.24&&layer>=2)continue;
     if(layer<2&&standShift===0){
      const rh=(2.05+rand1(seed+5)*1.45)*(1-layer*.22)*(.78+.38*density);
      addReedClump(ox,gy-.04,oz,rh,rh*.54,rand1(seed+9));
     }else{
      const gh=(1.35+rand1(seed+7)*.85)*(.82+.35*density);
      addTallGrassClump(ox,gy,oz,gh,gh*.72,seed+11);
     }
    }
   }
  }

  // 4B. Sweeping Coastal Links Tall Rough & Marram Drifts across West/East Dunes,
  //     17th Hole Collar, Coastal Road Embankments, North Bluff & South Arrival Hills!
  for(let i=0;i<1850;i++){
   const region=i%5;
   let x,z;
   if(region<2){
    // West & East coastal links dunes (|x| = 44 .. 86, z = -118 .. +52)
    const side=region===0?-1:1;
    x=side*(44.5+rand1(i*13+1)*41.5);
    z=-118+rand1(i*17+2)*170;
   }else if(region===2){
    // North coastal bluff between Public Road and lake shoreline (x in [-62, 62], z in [-125, -110.8])
    x=(rand1(i*19+3)-.5)*126;
    z=-111.0-rand1(i*23+4)*13.5;
   }else if(region===3){
    // Expanded South arrival dunes behind Garage, Overlook & Sluice (x in [-88, 88], z in [18.9, 80.0])
    x=(rand1(i*29+5)-.5)*176;
    z=18.9+rand1(i*31+6)*61.0;
   }else{
    // Framing drifts around 17th Green (-49, -28) & Coastal Road shoulders
    const t=rand1(i*37+7),side=i%2?1:-1;
    const rp=estateRoadPoint(side,t);
    const off=(i%4<2?1:-1)*(5.3+rand1(i*41+8)*6.8);
    x=rp.x+off*.78;z=rp.z+off*.62;
   }
   if(insideKeepOut(x,z))continue;
   if(x>43&&x<56.5&&z>-69.5&&z<-28.5)continue;
   if(nearestRoadDist(x,z).d<4.85)continue;
   if(green17Factor(x,z)>.10||potBunkerFactor(x,z)>.14)continue;
   const gy=exteriorHeight(x,z);
   if(gy<waterLevel+.07)continue;
   // Natural wind-carved clumping so dunes still show sand/shingle & fescue rhythm
   const drift=fbm(x*.065+9.2,z*.065-4.7);
   if(drift<.34)continue;
   const gh=(1.22+rand1(i*43+9)*.98)*(.75+.45*drift);
   if(drift>.66&&gy<waterLevel+1.35){
    addReedClump(x,gy-.04,z,gh*1.28,gh*.68,rand1(i*47+3));
   }else{
    addTallGrassClump(x,gy,z,gh,gh*.76,i*53+7);
   }
  }

  // Heather & coastal grass drifts along the South/West/East dunes & dry-stone walls
  for(let i=0;i<180;i++){
   const rx=42+rand1(i*17+5)*42;
   const x=i<90?(rand1(i*7)-.5)*152:(i%2?1:-1)*rx;
   const z=i<90?19.2+rand1(i*11)*36:-105+rand1(i*19)*148;
   if(Math.abs(x)<37.5&&z<19.0&&z>-111)continue;
   if(green17Factor(x,z)>.2||potBunkerFactor(x,z)>.2)continue;
   addVergeTuft(x,z,.45+rand1(i*29)*.65,i%6,i*31+9);
  }
  // Headland garden shrubs & coastal ferns around the Manor
  {const ca=Math.cos(manorYaw),sa=Math.sin(manorYaw);
   for(let i=0;i<36;i++){
    const lx=(rand1(i*11+1)-.5)*48,lz=-10-rand1(i*13+2)*11;
    const wx=manorX+lx*ca+lz*sa,wz=manorZ-lx*sa+lz*ca;
    addVergeTuft(wx,wz,.55+rand1(i*19)*.55,(i%3)+1,800+i);
   }
  }
  // Shoreline boulders & lush cove reed beds along the pushed-back south shore (z ≈ 68..96)
  const sampleAngles=64;
  for(let i=0;i<sampleAngles;i++){
   const x=-108+i*(216/(sampleAngles-1));
   let zShore=null;
   for(let z=64.0;z<98;z+=.75){if(exteriorHeight(x,z)<waterLevel+.05){zShore=z;break;}}
   if(zShore===null)continue;
   const seed=hash2(i*3.7,zShore);
   if(seed>.56){
    const rx=.46+hash2(i,1)*.65,ry=.24+hash2(i,2)*.34,rz=.44+hash2(i,3)*.60;
    dummy.position.set(x+(seed-.5)*1.6,waterLevel+ry*.22,zShore+.12);
    dummy.rotation.set(seed*1.4,seed*4.2,seed*.8);
    dummy.scale.set(rx,ry,rz);dummy.updateMatrix();
    emitGeometry(rockGeo,dummy.matrix,seed>.76?'#858c82':'#6c746b',{textured:true,uvScale:1.4});
   }
   if(seed<.62){
    for(let c=0;c<4;c++){
     const ox=x+(hash2(i,c+10)-.5)*3.4,oz=zShore-.15+(hash2(i,c+20)-.5)*1.8;
     const rh=1.35+hash2(i,c+30)*1.15;
     addReedClump(ox,waterLevel-.05,oz,rh,rh*.62,hash2(i,c+40));
    }
   }
  }
  // North shoreline reed beds along z = -118 .. -128
  for(let i=0;i<44;i++){
   const x=-78+i*(156/43);
   let zShore=null;
   for(let z=-113;z>-132;z-=.75){if(exteriorHeight(x,z)<waterLevel+.06){zShore=z;break;}}
   if(zShore===null)continue;
   const seed=hash2(i*5.3,zShore);
   if(seed<.58){
    for(let c=0;c<3;c++){
     const ox=x+(hash2(i,c+50)-.5)*3.2,oz=zShore+.2+(hash2(i,c+60)-.5)*1.6;
     const rh=1.45+hash2(i,c+70)*1.15;
     addReedClump(ox,waterLevel-.05,oz,rh,rh*.60,hash2(i,c+80));
    }
   }
  }
  for(let i=0;i<22;i++){
   const a=i/22*Math.PI*2;
   const cx=i<14?manorX+Math.cos(a)*33:-68+Math.cos(a)*16.5;
   const cz=i<14?manorZ+Math.sin(a)*22:114+Math.sin(a)*11.8;
   const h=exteriorHeight(cx,cz);
   if(h>waterLevel-.2&&h<waterLevel+.75){
    const s=.52+hash2(i,7)*.78;
    dummy.position.set(cx,Math.max(waterLevel-.04,h)+s*.18,cz);
    dummy.rotation.set(a*.5,a*1.7,.3);dummy.scale.set(s*1.2,s*.55,s);dummy.updateMatrix();
    emitGeometry(rockGeo,dummy.matrix,'#777f76',{textured:true,uvScale:1.5});
    if(i%2===0)addReedClump(cx+.6,waterLevel-.05,cz-.5,1.45,.82,hash2(i,99));
   }
  }
 }

 // ---------------------------------------------------------------------------
 // 5. TUDOR CLUBHOUSE MANOR & SHELTERED COVE BOATHOUSE ON THE HEADLAND
 // ---------------------------------------------------------------------------
 const baseH=3.75;
 const manorRoot=new THREE.Object3D();
 manorRoot.position.set(manorX,waterLevel,manorZ);
 manorRoot.rotation.y=manorYaw;
 manorRoot.updateMatrix();

 function mbox(hex,x,y,z,w,h,d,{textured=false,uv=2.8,rx=0,ry=0,rz=0,emissive=0,warm=0}={}){
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();
  mat4.multiplyMatrices(manorRoot.matrix,dummy.matrix);
  emitGeometry(boxGeo,mat4,hex,{textured,uvScale:uv,emissive,warm});
 }
 function mcyl(hex,x,y,z,r,h,{emissive=0,warm=0}={}){
  dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(r,h,r);dummy.updateMatrix();
  mat4.multiplyMatrices(manorRoot.matrix,dummy.matrix);
  emitGeometry(cylGeo,mat4,hex,{textured:false,emissive,warm});
 }
 function mgeo(hex,geo,x,y,z,{textured=false,uv=2.6,warm=0}={}){
  dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
  mat4.multiplyMatrices(manorRoot.matrix,dummy.matrix);
  emitGeometry(geo,mat4,hex,{textured,uvScale:uv,warm});
 }

 const terZ=-9.6;
 mbox('#9ea69a',0,baseH-.55,terZ,34,1.35,1.2,{textured:true,uv:2.4,warm:.22});
 mbox('#babfb3',0,baseH+.18,terZ,34.6,.18,1.42,{textured:true,uv:2.0,warm:.26});
 for(const dx of [-16.5,-9,-2.8,3.8,10,16.5]){
  mbox('#8c9489',dx,baseH-.45,terZ-.28,1.05,1.55,.75,{textured:true,uv:1.8});
  mbox('#bec3b8',dx,baseH+.52,terZ-.22,.95,.68,.85,{textured:true,uv:1.6});
 }
 for(let s=0;s<9;s++){
  const f=s/8,sy=baseH*(1-f)+.18,sz=terZ-1.1-s*1.05,sx=.5+Math.sin(f*2.2)*1.35;
  mbox('#acb4a8',sx,sy/2,sz,4.2,sy,1.15,{textured:true,uv:2.0,warm:.26});
 }
 // Timber & slate cove boathouse + landing jetty nestled in the natural inlet
 mbox('#6c5d45',1.8,.22,terZ-11.4,6.4,.20,4.2,{warm:.34});
 for(const px of [-2.6,0,2.6])for(const pz of [-1.6,1.6])mcyl('#44392a',1.8+px,.42,terZ-11.4+pz,.14,1.25,{warm:.24});
 // Small gabled stone & slate boathouse beside the cove jetty
 mbox('#969e92',7.4,1.25,terZ-9.6,4.8,2.5,5.8,{textured:true,uv:2.2,warm:.28});
 for(const s of [-1,1])mbox('#5b6c75',7.4+s*1.35,2.95,terZ-9.6,3.1,.18,6.3,{rz:-s*.46});
 mbox('#ffd686',7.4,1.55,terZ-12.55,1.35,1.05,.12,{emissive:1.3});
 // Moored wooden skiff
 mbox('#544431',-3.6,.14,terZ-11.2,1.5,.38,4.1,{ry:.34});
 mbox('#76634a',-3.6,.31,terZ-11.2,1.28,.09,3.6,{ry:.34});
 for(const [lx,ly,lz]of [[-2.8,baseH+.68,terZ-.22],[3.8,baseH+.68,terZ-.22],[-.8,.32,terZ-13.2],[4.4,.32,terZ-13.2]]){
  mcyl('#253130',lx,ly+.34,lz,.055,.68);
  mbox('#1a2423',lx,ly+.80,lz,.38,.46,.38);
  mbox('#ffd686',lx,ly+.78,lz,.26,.32,.26,{emissive:1.4});
  mbox('#2b3938',lx,ly+1.08,lz,.46,.09,.46);
 }

 function pitchedRoof(cx,eaveY,cz,span,depth,rise,axis='z',overhang=.68){
  const half=span/2,slope=Math.atan2(rise,half),len=Math.hypot(half,rise)+overhang;
  if(axis==='x'){
   for(const s of [-1,1]){
    mbox('#5f7079',cx,eaveY+rise/2-overhang*.12,cz+s*(half/2),depth+overhang*1.4,.22,len,{rx:s*slope});
    mbox('#5d4f3a',cx,eaveY-.08,cz+s*(half+.30),depth+overhang*1.35,.24,.18);
   }
   mbox('#a28e5b',cx,eaveY+rise+.09,cz,depth+overhang*1.4,.16,.22);
   const shape=new THREE.Shape();shape.moveTo(-half,0);shape.lineTo(half,0);shape.lineTo(0,rise);shape.closePath();
   const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
   g.rotateY(Math.PI/2);g.translate(-depth/2,0,0);
   mgeo('#d8d2be',g,cx,eaveY,cz,{textured:true,uv:2.5});g.dispose();
  }else{
   for(const s of [-1,1]){
    mbox('#63747d',cx+s*(half/2),eaveY+rise/2-overhang*.12,cz,len,.22,depth+overhang*1.4,{rz:-s*slope});
   }
   mbox('#a28e5b',cx,eaveY+rise+.09,cz,.22,.16,depth+overhang*1.4);
   const shape=new THREE.Shape();shape.moveTo(-half,0);shape.lineTo(half,0);shape.lineTo(0,rise);shape.closePath();
   const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
   g.translate(0,0,-depth/2);
   mgeo('#d8d2be',g,cx,eaveY,cz,{textured:true,uv:2.5});g.dispose();
   for(const ez of [-1,1]){
    const fz=cz+ez*(depth/2+.08);
    for(const s of [-1,1])mbox('#4e4130',cx+s*(half/2),eaveY+rise/2,fz,len,.24,.18,{rz:-s*slope});
    mbox('#4e4130',cx,eaveY+.10,fz,span+.42,.22,.22);
    mbox('#4e4130',cx,eaveY+rise*.52,fz,span*.48,.18,.18);
    mbox('#4e4130',cx,eaveY+rise+.46,fz,.20,1.1,.20);
    mbox('#b39a5f',cx,eaveY+rise+1.06,fz,.28,.16,.28);
    for(let tx=-half+.95;tx<=half-.95;tx+=1.3){
     const th=Math.max(.20,(1-Math.abs(tx)/half)*rise-.20);
     mbox('#4e4130',cx+tx,eaveY+th/2+.1,fz,.15,th,.15);
    }
   }
  }
 }

 function tudorWindow(wx,wy,wz,w,h,style='gold',bays=3){
  for(const s of [-1,1])mbox('#bcc2b6',wx+s*(w/2+.13),wy,wz-.11,.26,h+.14,.26,{textured:true,uv:1.8,warm:.32});
  mbox('#172221',wx,wy,wz-.05,w+.06,h+.06,.11);
  const topHex=style==='dark'?'#1c2c32':'#eeaa58';
  const botHex=style==='dark'?'#1c2c32':style==='amber'?'#eeaa58':'#ffdc8e';
  const em=style==='dark'?0:style==='amber'?1.24:1.50;
  const split=wy+h*.14,topH=h*.36,botH=h*.64;
  mbox(topHex,wx,wy+h/2-topH/2-.03,wz-.09,w-.06,topH-.05,.08,{emissive:em*.88});
  mbox(botHex,wx,wy-h/2+botH/2+.03,wz-.09,w-.06,botH-.05,.08,{emissive:em});
  for(let b=1;b<bays;b++)mbox('#4a3e2e',wx-w/2+w*b/bays,wy,wz-.14,.11,h,.09);
  mbox('#4a3e2e',wx,split,wz-.14,w,.11,.11);
  mbox('#c0c6ba',wx,wy-h/2-.13,wz-.15,w+.60,.15,.34,{textured:true,uv:2,warm:.34});
  mbox('#c0c6ba',wx,wy+h/2+.14,wz-.14,w+.56,.16,.32,{textured:true,uv:2,warm:.30});
 }

 function sideWindow(wx,wy,wz,w,h,sideSign,style='amber'){
  const ox=wx+sideSign*.05;
  for(const s of [-1,1])mbox('#bcc2b6',ox+sideSign*.07,wy,wz+s*(w/2+.13),.26,h+.14,.26,{textured:true,uv:1.8,warm:.26});
  mbox('#172221',ox,wy,wz,.10,h+.06,w+.06);
  const hex=style==='dark'?'#1c2c32':style==='gold'?'#ffdc8e':'#eeaa58';
  mbox(hex,ox+sideSign*.04,wy,wz,.08,h-.06,w-.06,{emissive:style==='dark'?0:1.28});
  mbox('#4a3e2e',ox+sideSign*.09,wy,wz,.08,h,.11);
  mbox('#c0c6ba',ox+sideSign*.10,wy-h/2-.13,wz,.30,.15,w+.56,{textured:true,uv:2});
  mbox('#c0c6ba',ox+sideSign*.09,wy+h/2+.14,wz,.28,.16,w+.52,{textured:true,uv:2});
 }

 function halfTimberBand(cx,cy,fz,w,h,panels=6){
  const pw=w/panels;
  for(let i=0;i<=panels;i++){
   const px=cx-w/2+i*pw;
   mbox('#4b3f2f',px,cy,fz,.17,h,.17);
   mbox('#4b3f2f',px,cy-h/2-.22,fz-.05,.17,.35,.26);
   if(i<panels&&(i===0||i===panels-1)){
    const midX=px+pw/2,dir=i===0?1:-1;
    mbox('#4b3f2f',midX,cy,fz,.13,Math.hypot(pw*.78,h*.82),.14,{rz:dir*Math.atan2(pw*.78,h*.82)});
   }
  }
  mbox('#4b3f2f',cx,cy-h/2+.08,fz,w+.14,.18,.18);
  mbox('#4b3f2f',cx,cy+h/2-.08,fz,w+.14,.18,.18);
 }

 function chimney(cx,topY,cz){
  mbox('#8b948e',cx,topY-2.2,cz,1.75,5.2,1.55,{textured:true,uv:2.2});
  mbox('#a4aca1',cx,topY-.35,cz,1.55,2.0,1.35,{textured:true,uv:2.0});
  mbox('#bec3b7',cx,topY+.58,cz,2.0,.26,1.8,{textured:true,uv:2});
  for(const dx of [-.42,.42]){
   mcyl('#9a5040',cx+dx,topY+1.38,cz,.20,.88);
   mcyl('#b39a5d',cx+dx,topY+1.84,cz,.24,.11);
  }
 }

 const hallW=24,hallD=11.6,groundH=4.2,upperH=3.8,eaveY=baseH+groundH+upperH;
 mbox('#a8b0a4',0,baseH+groundH/2-.3,0,hallW,groundH+.6,hallD,{textured:true,uv:3.0,warm:.18});
 mbox('#bec3b7',0,baseH+groundH+.05,0,hallW+.5,.28,hallD+.5,{textured:true,uv:2.4});
 mbox('#dad4c0',0,baseH+groundH+upperH/2,0,hallW+.2,upperH,hallD+.2,{textured:true,uv:3.0,warm:.16});
 halfTimberBand(0,baseH+groundH+upperH/2,-hallD/2-.15,hallW-.4,upperH,8);
 pitchedRoof(0,eaveY,0,hallD,hallW,4.3,'x',.72);

 const porchW=13.2,porchD=3.2,porchZ=-hallD/2-porchD/2+.2;
 mbox('#b0b8ac',0,baseH+.14,porchZ,porchW,.28,porchD,{textured:true,uv:2.4,warm:.30});
 for(let i=0;i<5;i++){
  const px=-porchW/2+1.0+i*(porchW-2.0)/4;
  mbox('#aab2a6',px,baseH+.92,porchZ-porchD/2+.30,.60,1.56,.60,{textured:true,uv:1.8,warm:.34});
  mbox('#4d4030',px,baseH+2.48,porchZ-porchD/2+.30,.30,1.58,.30,{warm:.30});
 }
 mbox('#4d4030',0,baseH+3.38,porchZ,porchW+.35,.26,porchD+.32);
 mbox('#60717a',0,baseH+3.85,porchZ+.14,porchW+.68,.20,porchD+.78,{rx:.24});
 for(const lx of [-4.0,0,4.0])mbox('#ffda8a',lx,baseH+3.20,porchZ-.18,1.05,.08,.42,{emissive:1.38});

 for(const wx of [-5.8,-2.9,2.9,5.8])tudorWindow(wx,baseH+2.15,-hallD/2,1.85,2.15,'gold',2);
 mbox('#3c3124',0,baseH+1.65,-hallD/2-.06,2.2,2.85,.15);
 tudorWindow(0,baseH+1.95,-hallD/2-.08,1.7,2.05,'gold',2);
 for(const wx of [-6.2,-3.1,0,3.1,6.2])tudorWindow(wx,baseH+groundH+1.9,-hallD/2-.1,1.8,1.9,wx===0?'gold':'amber',2);
 for(const dx of [-4.6,4.6]){
  const dz=-hallD/2+2.0,dy=eaveY+1.3;
  mbox('#dad4c0',dx,dy,dz,2.5,1.95,2.4,{textured:true,uv:2});
  pitchedRoof(dx,dy+.98,dz,2.7,2.6,1.35,'z',.34);
  tudorWindow(dx,dy-.04,dz-1.2,1.45,1.2,'amber',2);
 }

 for(const side of [-1,1]){
  const wx=side*13.2,wz=-1.4,wSpan=9.4,wDepth=15.0,wEave=eaveY+.30;
  mbox('#a6aea2',wx,baseH+groundH/2-.3,wz,wSpan,groundH+.6,wDepth,{textured:true,uv:3.0,warm:.20});
  mbox('#bec3b7',wx,baseH+groundH+.05,wz,wSpan+.46,.28,wDepth+.46,{textured:true,uv:2.4});
  mbox('#dcd6c2',wx,baseH+groundH+(upperH+.3)/2,wz,wSpan+.26,upperH+.3,wDepth+.26,{textured:true,uv:3.0});
  halfTimberBand(wx,baseH+groundH+(upperH+.3)/2,wz-wDepth/2-.18,wSpan,upperH+.18,4);
  pitchedRoof(wx,wEave,wz,wSpan,wDepth,4.5,'z',.72);
  const bayZ=wz-wDepth/2-1.05,bayH=groundH+upperH*.78;
  mbox('#b0b8ac',wx,baseH+bayH/2-.2,bayZ,4.9,bayH+.4,2.2,{textured:true,uv:2.4,warm:.26});
  mbox('#63747d',wx,baseH+bayH+.42,bayZ+.18,5.3,.20,2.5,{rx:.22});
  tudorWindow(wx,baseH+2.15,bayZ-1.1,3.5,2.25,'gold',4);
  tudorWindow(wx,baseH+groundH+1.72,bayZ-1.1,3.5,1.9,side<0?'gold':'amber',4);
  for(const sz of [-3.6,1.6,5.8]){
   sideWindow(wx+side*(wSpan/2),baseH+2.15,wz+sz,1.9,2.05,side,'gold');
   sideWindow(wx+side*(wSpan/2+.13),baseH+groundH+1.8,wz+sz,1.75,1.8,side,sz>4?'dark':'amber');
  }
 }

 const oraX=-21.6,oraZ=.6,oraW=8.8,oraD=10.2,oraH=4.9;
 mbox('#a2aa9e',oraX,baseH+oraH/2-.3,oraZ,oraW,oraH+.6,oraD,{textured:true,uv:2.8,warm:.22});
 mbox('#bec3b7',oraX,baseH+oraH+.07,oraZ,oraW+.45,.24,oraD+.45,{textured:true,uv:2.2});
 pitchedRoof(oraX,baseH+oraH+.14,oraZ,oraD,oraW,2.9,'x',.56);
 for(const ox of [-2.0,2.0])tudorWindow(oraX+ox,baseH+2.4,oraZ-oraD/2,2.15,2.55,'gold',3);
 sideWindow(oraX-oraW/2,baseH+2.4,oraZ-2.0,2.3,2.5,-1,'gold');
 sideWindow(oraX-oraW/2,baseH+2.4,oraZ+2.2,2.3,2.5,-1,'amber');

 chimney(-8.4,eaveY+4.7,1.6);
 chimney(8.4,eaveY+4.7,1.6);
 chimney(-17.8,eaveY+4.3,-1.8);
 chimney(17.8,eaveY+4.3,2.0);

 // Scenic Hilltop Bell-Cupola Pavilion on the North Ridge (-12, -120.5), matching
 // the chapter's 2D finale paintings (05-ground-gives, 06-public-road, final-cut-loss).
 {const savedPos=manorRoot.position.clone(),savedRot=manorRoot.rotation.y;
  const pavBase=exteriorHeight(-12,-120.5);
  manorRoot.position.set(-12,pavBase,-120.5);
  manorRoot.rotation.y=Math.PI; // Faces +Z (south) toward the Public Road and 18th Hole!
  manorRoot.updateMatrix();
  const pw=16.4,pd=8.8,pgH=3.6,puH=2.8,pEave=pgH+puH;
  mbox('#9ea69a',0,.25,-5.2,pw+2.2,.95,1.6,{textured:true,uv:2.2,warm:.26});
  mbox('#bec3b7',0,.78,-5.2,pw+2.6,.16,1.8,{textured:true,uv:2.0,warm:.30});
  mbox('#a8b0a4',0,pgH/2-.2,0,pw,pgH+.4,pd,{textured:true,uv:2.8,warm:.22});
  mbox('#bec3b7',0,pgH+.04,0,pw+.4,.24,pd+.4,{textured:true,uv:2.2});
  mbox('#dad4c0',0,pgH+puH/2,0,pw+.16,puH,pd+.16,{textured:true,uv:2.8,warm:.18});
  halfTimberBand(0,pgH+puH/2,-pd/2-.12,pw-.3,puH,6);
  pitchedRoof(0,pEave,0,pd,pw,3.4,'x',.62);
  // Colonnaded south verandah with warm lanterns & golden multi-pane windows
  mbox('#b0b8ac',0,.14,-pd/2-1.3,10.6,.28,2.6,{textured:true,uv:2.2,warm:.32});
  for(const cx of [-4.6,-2.3,2.3,4.6]){
   mbox('#aab2a6',cx,.82,-pd/2-2.3,.48,1.36,.48,{textured:true,uv:1.6,warm:.34});
   mbox('#4d4030',cx,2.18,-pd/2-2.3,.24,1.38,.24,{warm:.30});
  }
  mbox('#60717a',0,3.16,-pd/2-1.2,11.2,.18,2.9,{rx:.22});
  for(const lx of [-3.2,0,3.2])mbox('#ffda8a',lx,2.86,-pd/2-1.5,.88,.08,.34,{emissive:1.42});
  for(const wx of [-5.2,-2.4,2.4,5.2])tudorWindow(wx,1.85,-pd/2,1.55,1.85,'gold',2);
  tudorWindow(0,1.85,-pd/2-.06,1.65,1.95,'gold',2);
  for(const wx of [-4.8,-1.8,1.8,4.8])tudorWindow(wx,pgH+1.45,-pd/2-.08,1.45,1.55,Math.abs(wx)<3?'gold':'amber',2);
  chimney(-6.4,pEave+3.8,1.1);
  // Signature open timber-and-copper Bell Cupola crowning the central ridge!
  const cupBase=pEave+3.15;
  mbox('#8c948e',0,cupBase+.42,0,2.55,.95,2.55,{textured:true,uv:1.8,warm:.25});
  mbox('#c2c7bb',0,cupBase+.95,0,2.82,.16,2.82,{textured:true,uv:1.8,warm:.32});
  for(const sx of [-.98,.98])for(const sz of [-.98,.98]){
   mbox('#4b3f2f',sx,cupBase+1.92,sz,.22,1.82,.22,{warm:.35});
   mbox('#bec3b7',sx,cupBase+1.16,sz,.32,.28,.32,{textured:true,uv:1.4});
  }
  // Warm interior cupola lantern glow & silhouetted bronze estate bell
  mbox('#ffcf78',0,cupBase+1.95,0,.78,.92,.78,{emissive:1.36});
  mcyl('#8b6f36',0,cupBase+1.82,0,.48,.66,{warm:.45});
  mcyl('#b8974e',0,cupBase+1.50,0,.58,.12,{warm:.50});
  mbox('#4b3f2f',0,cupBase+2.90,0,2.76,.22,2.76);
  // Stepped verdigris-copper pyramidal cupola spire & finial
  for(let tier=0;tier<5;tier++){
   const f=tier/5,w=3.05*(1-f*.78),h=.42;
   mbox('#4f6d68',0,cupBase+3.18+tier*.38,0,w,h,w);
  }
  mcyl('#c4a459',0,cupBase+5.45,0,.08,1.05,{emissive:.45});
  mbox('#d4b468',0,cupBase+5.85,0,.62,.08,.08,{emissive:.45});
  manorRoot.position.copy(savedPos);manorRoot.rotation.y=savedRot;manorRoot.updateMatrix();
 }

 // Shared live atmospheric uniforms so exterior land, pines, and water breathe
 // in 100% lighting harmony with the course from dark Arrival -> Floodlit -> Dawn!
 const extUniforms={
  uExtScale:{value:new THREE.Vector3(.88,.92,.98)},
  uWaterTime:{value:0},
 };

 const meshes=[],materialsOut=[];
 function splitQuadrants(pos,idx,attrs){
  const qIdx=[[],[],[],[]];
  for(let t=0;t<idx.length;t+=3){
   const a=idx[t],b=idx[t+1],c=idx[t+2];
   const cx=(pos[a*3]+pos[b*3]+pos[c*3])/3,cz=(pos[a*3+2]+pos[b*3+2]+pos[c*3+2])/3;
   qIdx[(cx>=0?1:0)+(cz>=-45?2:0)].push(a,b,c);
  }
  const out=[];
  for(let q=0;q<4;q++){
   const list=qIdx[q];if(!list.length)continue;
   const remap=new Map(),nIdx=new Uint32Array(list.length),nPos=[],nAttrs=attrs.map(()=>[]);
   for(let i=0;i<list.length;i++){
    const old=list[i];let v=remap.get(old);
    if(v===undefined){
     v=nPos.length/3;remap.set(old,v);
     nPos.push(pos[old*3],pos[old*3+1],pos[old*3+2]);
     for(let k=0;k<attrs.length;k++){
      const {arr,size}=attrs[k],off=old*size;
      for(let s=0;s<size;s++)nAttrs[k].push(arr[off+s]);
     }
    }
    nIdx[i]=v;
   }
   const g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.Float32BufferAttribute(nPos,3));
   for(let k=0;k<attrs.length;k++)g.setAttribute(attrs[k].name,new THREE.Float32BufferAttribute(nAttrs[k],attrs[k].size));
   g.setIndex(new THREE.BufferAttribute(nIdx,1));
   g.computeBoundingSphere();
   out.push({q,g});
  }
  return out;
 }
 function buildBatch(bucket,name,map=null,extra={},keySuffix='solid',sway=false){
  if(!bucket.pos.length)return;
  const m=new THREE.MeshBasicMaterial(map?{map,vertexColors:true,fog:true,...extra}:{vertexColors:true,fog:true,...extra});
  m.onBeforeCompile=shader=>{
   shader.uniforms.uExtScale=extUniforms.uExtScale;
   if(sway){
    shader.uniforms.uWaterTime=extUniforms.uWaterTime;
    shader.vertexShader='attribute float aEmissive;\nattribute float aTip;\nuniform float uWaterTime;\nvarying float vExtEm;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     vExtEm=aEmissive;
     if(aTip>0.0){
      float gust=.5+.5*sin(uWaterTime*.44-position.x*.065-position.z*.09);
      transformed.x+=aTip*(sin(uWaterTime*.85+position.x*.19+position.z*.14)*.06+gust*gust*.19);
      transformed.z+=aTip*cos(uWaterTime*.72+position.z*.17)*.045;
     }`);
   }else{
    shader.vertexShader='attribute float aEmissive;\nvarying float vExtEm;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvExtEm=aEmissive;');
   }
   shader.fragmentShader='uniform vec3 uExtScale;\nvarying float vExtEm;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(uExtScale,vec3(1.0),vExtEm);');
  };
  m.customProgramCacheKey=()=>'final-cut-ext-v1-'+keySuffix+(sway?'-sway':'');
  materialsOut.push(m);
  const attrs=[{name:'color',arr:bucket.col,size:3},{name:'aEmissive',arr:bucket.em,size:1}];
  if(map)attrs.push({name:'uv',arr:bucket.uv,size:2});
  if(sway)attrs.push({name:'aTip',arr:bucket.tip,size:1});
  for(const {q,g}of splitQuadrants(bucket.pos,bucket.idx,attrs)){
   const mesh=new THREE.Mesh(g,m);
   mesh.name=name+'-'+q;
   mesh.renderOrder=2;
   mesh.castShadow=false;mesh.receiveShadow=false;
   mesh.matrixAutoUpdate=false;mesh.updateMatrix();
   mesh.raycast=()=>{};
   if(sway)g.boundingSphere.radius+=.6;
   scene.add(mesh);meshes.push(mesh);
  }
 }

 buildBatch(texBucket,'FinalCutWaterfront-Stone',stoneMap,{},'stone');
 buildBatch(turfBucket,'FinalCutWaterfront-Turf',grassMap,{},'turf');
 buildBatch(pineBucket,'FinalCutWaterfront-Pines',needleAtlas,{alphaTest:.34,side:THREE.DoubleSide},'pines');
 buildBatch(floraBucket,'FinalCutWaterfront-Flora',vergeAtlas,{alphaTest:.30,side:THREE.DoubleSide},'flora');
 buildBatch(reedBucket,'FinalCutWaterfront-Reeds',reedMap,{alphaTest:.32,side:THREE.DoubleSide},'reeds',true);
 buildBatch(tallGrassBucket,'FinalCutWaterfront-TallGrass',roughMap,{alphaTest:.30,side:THREE.DoubleSide},'tallgrass',true);
 buildBatch(colBucket,'FinalCutWaterfront-Color',null,{},'color');

 // Build pixel-art animated moonlit lake with shoreline lapping foam & reflections
 if(waterBucket.pos.length){
  const wm=new THREE.MeshBasicMaterial({vertexColors:true,fog:true});
  wm.onBeforeCompile=shader=>{
   shader.uniforms.uExtScale=extUniforms.uExtScale;
   shader.uniforms.uWaterTime=extUniforms.uWaterTime;
   shader.vertexShader='attribute float aDepth;\nvarying float vWaterDepth;\nvarying vec2 vWaterXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWaterDepth=aDepth;\nvWaterXZ=position.xz;');
   shader.fragmentShader='uniform vec3 uExtScale;\nuniform float uWaterTime;\nvarying float vWaterDepth;\nvarying vec2 vWaterXZ;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 wp=vec2(floor(vWaterXZ.x*3.5)/3.5,floor(vWaterXZ.y*10.0)/10.0);
    float swell=sin(wp.y*2.35+sin(wp.x*.28+uWaterTime*.35)*2.1+uWaterTime*1.05);
    float chop=sin(wp.y*4.7-wp.x*.42-uWaterTime*1.45);
    float wave=.5+.5*(swell*.68+chop*.32);
    float crest=smoothstep(.76,.92,wave)*step(.45,sin(wp.x*.85+wp.y*1.7));
    diffuseColor.rgb*=uExtScale*(.90+.18*wave);
    diffuseColor.rgb+=vec3(.006,.013,.018)*crest*smoothstep(.12,.85,vWaterDepth);
    // Crisp pixel-stepped shoreline foam & wet shingle sheen hugging every curved cove
    if(vWaterDepth>-.02&&vWaterDepth<.28){
     float lap=.038*sin(wp.x*1.1+wp.y*.9+uWaterTime*1.6);
     float edge=vWaterDepth+lap;
     float foamLine=smoothstep(.0,.032,edge)*(1.0-smoothstep(.058,.13,edge));
     float secondRipple=smoothstep(.14,.17,edge)*(1.0-smoothstep(.19,.24,edge))*.38;
     float foam=step(.34,foamLine+secondRipple);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.038,.062,.072)*uExtScale,foam*.65);
    }`);
  };
  wm.customProgramCacheKey=()=>'final-cut-ext-water-v1';
  materialsOut.push(wm);
  const wAttrs=[{name:'color',arr:waterBucket.col,size:3},{name:'aDepth',arr:waterBucket.depth,size:1}];
  for(const {q,g}of splitQuadrants(waterBucket.pos,waterBucket.idx,wAttrs)){
   const wMesh=new THREE.Mesh(g,wm);
   wMesh.name='FinalCutWaterfront-Water-'+q;
   wMesh.renderOrder=2;
   wMesh.castShadow=false;wMesh.receiveShadow=false;
   wMesh.matrixAutoUpdate=false;wMesh.updateMatrix();
   wMesh.raycast=()=>{};
   scene.add(wMesh);meshes.push(wMesh);
  }
 }

 boxGeo.dispose();cylGeo.dispose();limbGeo.dispose();rockGeo.dispose();sprayGeo.dispose();
 return {
  meshes,
  heightAt:exteriorHeight,
  estateRoadPoint,
  update(wash=0,dawn=0,time=0,reduced=false){
   const lift=.82+.46*wash;
   extUniforms.uExtScale.value.set(
    lift+.55*dawn,
    lift*(.98+.04*wash)+.36*dawn,
    lift*(1.04-.04*wash)+.18*dawn
   );
   extUniforms.uWaterTime.value=reduced?0:time;
  },
  stats:()=>({batches:meshes.length,triangles:meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)}),
  dispose(){
   for(const m of meshes){scene.remove(m);m.geometry.dispose();}
   for(const m of materialsOut)m.dispose();
   stoneMap.dispose();grassMap.dispose();
  }
 };
}
