import * as THREE from './vendor/three/three.module.js';

// Continuous pedestrian walks, shelter spurs, fairway flagstone crossings,
// exit-gate promenade, inland coastal estate roads and organic apron verges.
// Built as static merged meshes reusing course materials (0 new shaders/textures,
// 0 raycasts, and zero changes to staticParts or actor sole collision slabs).
export function createFinalCutPathways(scene,materials,clubhouse=null){
 const buckets={
  path:{pos:[],nrm:[],uv:[],idx:[]},
  gravel:{pos:[],nrm:[],uv:[],idx:[]},
  road:{pos:[],nrm:[],uv:[],idx:[]},
  cream:{pos:[],nrm:[],uv:[],idx:[]},
  stone:{pos:[],nrm:[],uv:[],idx:[]},
  grass:{pos:[],nrm:[],uv:[],idx:[]},
 };

 function pushQuad(b,p0,p1,p2,p3,uvScale=2.4){
  const base=b.pos.length/3;
  const ax=p1[0]-p0[0],ay=p1[1]-p0[1],az=p1[2]-p0[2];
  const bx=p2[0]-p0[0],by=p2[1]-p0[1],bz=p2[2]-p0[2];
  let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
  if(ny<0){nx=-nx;ny=-ny;nz=-nz;}
  const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
  for(const p of [p0,p1,p2,p3]){
   b.pos.push(p[0],p[1],p[2]);
   b.nrm.push(nx,ny,nz);
   b.uv.push(p[0]/uvScale,p[2]/uvScale);
  }
  const crossY=(p1[0]-p0[0])*(p2[2]-p0[2])-(p1[2]-p0[2])*(p2[0]-p0[0]);
  if(crossY<=0)b.idx.push(base,base+1,base+2, base+1,base+3,base+2);
  else b.idx.push(base,base+2,base+1, base+1,base+2,base+3);
 }

 // Smoothly beveled ribbon along course-space polyline [[x, y, top, width?], ...]
 // Course (x, y) maps to Three.js world (x, top, -y).
 function addRibbon(matName,pts,{width=1.2,bevel=.10,baseY=.004,uvScale=2.2}={}){
  const b=buckets[matName];
  const count=pts.length;if(count<2)return;
  const dirs=[];
  for(let i=0;i<count;i++){
   const a=pts[Math.max(0,i-1)],c=pts[Math.min(count-1,i+1)];
   let dx=c[0]-a[0],dy=c[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
   dirs.push([-dy,dx]);
  }
  const rings=[];
  for(let i=0;i<count;i++){
   const [x,y,h,wOverride,baseOverride]=pts[i],hw=(wOverride??width)*.5,[nx,ny]=dirs[i];
   const by=baseOverride??baseY;
   const prev=i>0?pts[i-1]:null,next=i<count-1?pts[i+1]:null;
   let miter=1;
   if(prev&&next){
    let ux=x-prev[0],uy=y-prev[1];const ul=Math.hypot(ux,uy)||1;ux/=ul;uy/=ul;
    const dot=Math.abs((-uy)*nx+ux*ny);
    miter=Math.min(1.42,1/Math.max(.55,dot));
   }
   const mw=hw*miter,bw=(hw+bevel)*miter;
   rings.push({
    loL:[x-nx*bw,by,-(y-ny*bw)],
    inL:[x-nx*mw,h,-(y-ny*mw)],
    inR:[x+nx*mw,h,-(y+ny*mw)],
    loR:[x+nx*bw,by,-(y+ny*bw)],
   });
  }
  for(let i=0;i<count-1;i++){
   const r0=rings[i],r1=rings[i+1];
   pushQuad(b,r0.inL,r0.inR,r1.inL,r1.inR,uvScale);
   if(bevel>.005){
    pushQuad(b,r0.loL,r0.inL,r1.loL,r1.inL,uvScale);
    pushQuad(b,r0.inR,r0.loR,r1.inR,r1.loR,uvScale);
   }
  }
  if(bevel>.005){
   const first=pts[0],[nx0,ny0]=dirs[0],tx0=ny0,ty0=-nx0,hw0=(first[3]??width)*.5,by0=first[4]??baseY;
   pushQuad(b,
    [first[0]-nx0*(hw0+bevel)-tx0*bevel,by0,-(first[1]-ny0*(hw0+bevel)-ty0*bevel)],
    [first[0]+nx0*(hw0+bevel)-tx0*bevel,by0,-(first[1]+ny0*(hw0+bevel)-ty0*bevel)],
    rings[0].inL,rings[0].inR,uvScale);
   const last=pts[count-1],[nx1,ny1]=dirs[count-1],tx1=ny1,ty1=-nx1,hw1=(last[3]??width)*.5,by1=last[4]??baseY,rl=rings[count-1];
   pushQuad(b,
    rl.inL,rl.inR,
    [last[0]-nx1*(hw1+bevel)+tx1*bevel,by1,-(last[1]-ny1*(hw1+bevel)+ty1*bevel)],
    [last[0]+nx1*(hw1+bevel)+tx1*bevel,by1,-(last[1]+ny1*(hw1+bevel)+ty1*bevel)],uvScale);
  }
 }

 // Beveled granite flagstones (top >= .034 so they stand proud of courseContour's polygonOffset!)
 function addSteppingStones(pts,{spacing=1.12,w=1.08,len=.82,top=.036,seed=1}={}){
  const b=buckets.path,bev=.055,baseY=.006;
  for(let s=0;s<pts.length-1;s++){
   const [x0,y0,h0]=pts[s],[x1,y1,h1]=pts[s+1];
   const dx=x1-x0,dy=y1-y0,dist=Math.hypot(dx,dy);if(dist<.2)continue;
   const ux=dx/dist,uy=dy/dist,nx=-uy,ny=ux;
   const steps=Math.max(1,Math.floor(dist/spacing));
   for(let k=0;k<=steps;k++){
    const t=(k+.5)/(steps+1);
    const cx=x0+dx*t,cy=y0+dy*t,ch=(h0??top)+((h1??top)-(h0??top))*t;
    const jit=Math.sin((s*31+k*17+seed)*12.9898)*43758.5453;
    const jFrac=jit-Math.floor(jit);
    const sw=w*(.93+.12*jFrac)*.5,sl=len*(.92+.14*((jFrac*7)%1))*.5;
    const off=(jFrac-.5)*.07;
    const px=cx+nx*off,py=cy+ny*off;
    const pt=(wMul,lMul,h)=>[px+nx*wMul+ux*lMul,h,-(py+ny*wMul+uy*lMul)];
    const i00=pt(-sw,-sl,ch),i10=pt(sw,-sl,ch),i01=pt(-sw,sl,ch),i11=pt(sw,sl,ch);
    const o00=pt(-sw-bev,-sl-bev,baseY),o10=pt(sw+bev,-sl-bev,baseY),o01=pt(-sw-bev,sl+bev,baseY),o11=pt(sw+bev,sl+bev,baseY);
    pushQuad(b,i00,i10,i01,i11,1.9);
    pushQuad(b,o00,o10,i00,i10,1.9);
    pushQuad(b,i01,i11,o01,o11,1.9);
    pushQuad(b,o00,i00,o01,i01,1.9);
    pushQuad(b,i10,o10,i11,o11,1.9);
   }
  }
 }

 function addDash(matName,x,y,yaw,w,len,h=.042){
  const b=buckets[matName],c=Math.cos(yaw),s=Math.sin(yaw),hw=w*.5,hl=len*.5;
  const pt=(lx,ly)=>[x+lx*c+ly*s,h,-(y-lx*s+ly*c)];
  pushQuad(b,pt(-hw,-hl),pt(hw,-hl),pt(-hw,hl),pt(hw,hl),1.5);
 }

 // ---------------------------------------------------------------------------
 // 1. SOUTH ARRIVAL SERVICE LOOP: Connect x=+-23 gravel paths (ending at y=2)
 //    cleanly down into the Garage (-18, -14) & Keeper's Sluice (+18, -14) walks!
 // ---------------------------------------------------------------------------
 addRibbon('path',[[15.6,-14,.032,4.0],[20.8,-14,.032,4.0]],{bevel:.08});
 for(const side of [-1,1]){
  addRibbon('gravel',[
   [side*23,2.6,.031,2.4],
   [side*23,-3.5,.031,2.4],
   [side*22.3,-8.8,.031,2.4],
   [side*20.4,-12.5,.031,2.5],
   [side*18.8,-14.0,.030,2.8],
  ],{bevel:.14});
  for(const y of [1.0,-3.0,-7.0])addDash('cream',side*23,y,0,.2,.55,.042);
  addRibbon('stone',[
   [side*24.12,2.4,.040,.14],
   [side*24.12,-3.5,.040,.14],
   [side*23.42,-8.8,.040,.14],
   [side*21.65,-12.4,.040,.14],
  ],{bevel:.03,baseY:.005});
 }

 // ---------------------------------------------------------------------------
 // 2. OVERLOOK EXIT RAMP -> ACCESS GATE APRON -> BUNKER & PUMP SHELTER
 // ---------------------------------------------------------------------------
 addRibbon('path',[
  [-2,16.7,.036,4.1],
  [-2,19.5,.036,4.1],
  [-2,21.2,.034,3.6],
 ],{bevel:.12});
 addSteppingStones([[-2,21.5,.034],[-2,23.2,.032]],{spacing:1.05,w:1.8,len:.75,seed:2});
 // Stone Bunker east doorway (x=-6.5, y=13) -> Overlook exit apron
 addRibbon('path',[
  [-6.7,13.0,.066,2.5],
  [-5.1,13.0,.042,2.4],
  [-4.4,16.5,.038,2.1],
  [-2.0,17.2,.036,2.4],
 ],{bevel:.10});
 // Safe south-of-rail arrival walk (y=18.3) linking Gate -> Pump Shelter (14.5, 13) -> East Service Path -> Equipment Bay
 addRibbon('path',[
  [.1,18.3,.036,1.8],
  [16.2,18.3,.036,1.8],
  [16.2,13.0,.040,2.2],
  [14.3,13.0,.066,2.6],
 ],{bevel:.10});
 addRibbon('gravel',[
  [16.2,18.3,.032,1.65],
  [23.0,18.3,.032,1.85],
  [29.8,18.3,.038,2.4],
 ],{bevel:.12});
 // West link behind Stone Bunker (y=7.6, clear of foundation beds)
 addRibbon('gravel',[
  [-4.2,7.6,.032,1.5],
  [-13.5,7.6,.032,1.5],
  [-23.0,7.6,.032,1.75],
 ],{bevel:.12});
 addRibbon('path',[[33,27.6,.040,6.8],[33,30.2,.018,5.8]],{bevel:.18,baseY:.010});

 // ---------------------------------------------------------------------------
 // 3. WEST FORK SPUR (-23, 57.5)
 // ---------------------------------------------------------------------------
 addRibbon('path',[
  [-23.0,57.5,.036,1.40],
  [-22.3,57.5,.042,1.16],
 ],{bevel:.08});

 // ---------------------------------------------------------------------------
 // 4. WEST PERIMETER WALK & OPEN CROSSING -> 18TH GREEN COLLAR (-11, 81.2)
 // ---------------------------------------------------------------------------
 // 4a. West Perimeter Walk: (-22.8, 57.5) -> (-22.8, 81.2) -> (-11, 81.2)
 addRibbon('path',[
  [-22.8,57.5,.042,1.10],
  [-22.8,68.0,.038,1.08],
  [-22.8,81.2,.040,1.10],
  [-16.8,81.2,.040,1.10],
  [-11.0,81.2,.042,1.14],
 ],{bevel:.08});
 addRibbon('gravel',[[-22.8,81.2,.036,1.10],[-23.2,83.5,.034,1.25]],{bevel:.08});

 // 4b. Open Crossing: (-22.4, 57.5) -> (-18, 60) -> (-11, 81.2)
 addRibbon('path',[
  [-22.4,57.5,.042,1.10],
  [-18.0,60.0,.039,1.06],
 ],{bevel:.08});
 addSteppingStones([
  [-17.7,60.6,.038],
  [-16.0,65.8,.037],
  [-14.3,71.0,.037],
  [-12.6,76.0,.038],
  [-11.1,80.9,.040],
 ],{spacing:1.05,w:1.08,len:.80,seed:11});

 // 4c. Spur to Groundskeeping Bell (-6, 80.4)
 addRibbon('path',[
  [-11.8,80.4,.038,1.02],
  [-6.0,80.4,.036,1.08],
 ],{bevel:.08});

 // 4d. Integrate the two Swale stone skirts (x=8, y=67 & y=81) into East Service Path & Swale Valve
 for(const sy of [67,81]){
  addRibbon('path',[[.6,sy,.118,1.50],[-.9,sy,.036,1.30]],{bevel:.10});
  addRibbon('path',[[15.4,sy,.118,1.50],[17.0,sy,.036,1.30]],{bevel:.10});
 }
 addRibbon('gravel',[[16.8,81.0,.034,1.35],[23.0,81.0,.032,1.55]],{bevel:.10});
 addRibbon('path',[[.8,80.8,.038,1.02],[.8,77.0,.036,1.08]],{bevel:.08});

 // ---------------------------------------------------------------------------
 // 5. 18TH GREEN FRINGE -> EXIT GATE (0, 94) -> PUBLIC ROAD (0, 104)
 //    Approaches the west half of the 4m gate (-1.1, 93.6) so (0, 92.8) stays
 //    at exact turf height for Joe's aftermath stop!
 // ---------------------------------------------------------------------------
 addRibbon('path',[
  [-11.0,81.1,.042,1.14],
  [-10.4,86.8,.040,1.22],
  [-8.8,90.2,.038,1.30],
  [-6.2,92.4,.036,1.38],
  [-3.0,93.5,.035,1.50],
  [-1.1,93.8,.035,1.70],
  [-.3,94.3,.035,2.80],
 ],{bevel:.09});
 addRibbon('path',[
  [0.0,94.2,.034,3.2],
  [0.0,96.5,.034,3.2],
  [0.0,100.5,.034,3.4],
  [0.0,104.0,.033,3.6],
 ],{bevel:.14});
 addRibbon('path',[[1.5,98.8,.034,1.2],[2.7,98.8,.034,1.2]],{bevel:.08});
 addRibbon('path',[[-4.0,100.5,.034,1.8],[4.0,100.5,.034,1.8]],{bevel:.10});
 for(const side of [-1,1]){
  addRibbon('stone',[[side*1.75,94.3,.046,.16],[side*1.85,103.6,.046,.16]],{bevel:.03,baseY:.010});
  addRibbon('gravel',[[side*23.0,95.6,.031,2.4],[side*23.0,98.8,.020,2.6]],{bevel:.14,baseY:.010});
 }

 // ---------------------------------------------------------------------------
 // 6. ORGANIC LINKS-TURF VERGES OVER OUTER GRAVEL SLAB EDGES (rig-apron-+-1)
 //    Replaces the ruler-straight 20m x 91m outer slab borders with sinuous
 //    golf-links grass shoulders while keeping Joe's rolling lane clear!
 // ---------------------------------------------------------------------------
 for(const side of [-1,1]){
  const vergePts=[];
  for(let k=0;k<=24;k++){
   const y=6+k*4.05;
   // Swing outward around East Grandstand (y=28..68) & North loop (y>=78)
   const standBump=(side>0&&y>24&&y<72)?6.5*Math.sin(Math.max(0,Math.min(1,(y-24)/48))*Math.PI):0;
   const northWide=y>75?4.2*smoothStep(75,86,y):0;
   const southCurve=y<16?-7.5*(1-smoothStep(6,16,y)):0;
   const wave=1.35*Math.sin(y*.09+side*1.1)+.75*Math.cos(y*.17-side*.6);
   const cx=side*(43.2+standBump+northWide+southCurve+wave);
   vergePts.push([cx,y,.026,7.6,.008]);
  }
  addRibbon('grass',vergePts,{bevel:.55,baseY:.008,uvScale:2.4});
 }

 // ---------------------------------------------------------------------------
 // 7. INLAND COASTAL ESTATE ROADS (x<-40 & x>+40) CONFORMING TO 3D PENINSULA
 //    Wraps smoothly around the West links & East Manor headland (zero cutoff!)
 // ---------------------------------------------------------------------------
 if(clubhouse?.estateRoadPoint&&clubhouse?.heightAt){
  for(const side of [-1,1]){
   const roadPts=[],shoulderPts=[];
   const N=44;
   for(let i=0;i<=N;i++){
    const t=i/N;
    const {x,z}=clubhouse.estateRoadPoint(side,t);
    const prev=clubhouse.estateRoadPoint(side,Math.max(0,t-1/N));
    const next=clubhouse.estateRoadPoint(side,Math.min(1,t+1/N));
    let tx=next.x-prev.x,tz=next.z-prev.z;const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
    const nx=-tz,nz=tx;
    // Sample max terrain height across the road width so terrain triangles NEVER poke through!
    let maxGround=0;
    if(t>.01){
     for(const off of [-4.2,-2.1,0,2.1,4.2]){
      maxGround=Math.max(maxGround,clubhouse.heightAt(x+nx*off,z+nz*off));
     }
    }
    const lift=.032+smoothStep(0,.08,t)*.065;
    const elev=maxGround*smoothStep(0,.06,t)+lift;
    const w=7.0-1.6*smoothStep(.55,1.0,t);
    roadPts.push([x,-z,elev,w,Math.max(-.04,elev-.22)]);
    shoulderPts.push([x,-z,elev-.015,w+2.0,Math.max(-.08,elev-.28)]);
   }
   addRibbon('gravel',shoulderPts,{bevel:.55,uvScale:3.0});
   addRibbon('road',roadPts,{bevel:.20,uvScale:3.0});
   // Continuous dashed centerlines fading into a clean estate lane near the Manor
   for(let i=1;i<=32;i+=2){
    const t=i/N,[xm,ym,em]=roadPts[i],[xa,ya]=roadPts[i-1],[xb,yb]=roadPts[i+1];
    addDash('cream',xm,ym,Math.atan2(xb-xa,yb-ya),.12,1.85,em+.012);
   }
  }
 }

 const meshes=[];
 for(const [name,b]of Object.entries(buckets)){
  if(!b.idx.length)continue;
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(b.nrm,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
  g.setIndex(b.idx);
  g.computeBoundingSphere();
  const m=new THREE.Mesh(g,materials[name]);
  m.name='FinalCutPathways-'+name;
  m.castShadow=false;
  m.receiveShadow=materials[name].isMeshLambertMaterial===true;
  m.matrixAutoUpdate=false;m.updateMatrix();
  m.raycast=()=>{};
  scene.add(m);meshes.push(m);
 }

 return {
  meshes,
  dispose(){
   for(const m of meshes){scene.remove(m);m.geometry.dispose();}
  }
 };
}

function smoothStep(a,b,v){
 const t=Math.max(0,Math.min(1,(v-a)/(b-a)));
 return t*t*(3-2*t);
}
