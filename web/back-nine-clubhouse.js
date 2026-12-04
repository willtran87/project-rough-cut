import {mergeIndexedGeometries} from './indexed-geometry.js';

// The Back Nine clubhouse and service garage, in the estate's language:
// coursed stone ground storey, jettied half-timbered upper storey, steep
// slate roof with cross gables, a timber entrance porch and stone chimneys.
// Everything is static dressing merged into the scene's material batches.
// The solid footprints are unchanged: x -12..20, y 782..808 for the house and
// the three garage walls. Anything proud of those planes is overhead, flush
// trim, or light porch joinery clear of the service route.
export const CLUBHOUSE_LIT_WINDOWS=[
 {x:-3.5,y:2.5,z:-781.2,ground:true},{x:11.5,y:2.5,z:-781.2,ground:true},
 {x:4,y:6.65,z:-781.4,ground:false},{x:16.5,y:6.8,z:-781.4,ground:false},
 {x:-12.9,y:2.5,z:-795,ground:true}
];
export const CLUBHOUSE_FIXTURES=[
 {kind:'porch',x:4,y:2.95,z:-780.5,power:46},
 {kind:'eave',x:-6,y:4.2,z:-781.3,power:20},{kind:'eave',x:14,y:4.2,z:-781.3,power:20},
 {kind:'window',x:-3.5,y:2.6,z:-780.9,power:34},{kind:'window',x:11.5,y:2.6,z:-780.9,power:34},
 {kind:'window',x:-13.2,y:2.6,z:-795,power:34},
 {kind:'bench',x:-27.75,y:1.9,z:-810.4,power:5}
];

export function buildBackNineClubhouse({THREE,put,lantern=()=>{}}){
 const unit=new THREE.BoxGeometry(1,1,1),round=new THREE.CylinderGeometry(1,1,1,10);
 const m4=new THREE.Matrix4(),quat=new THREE.Quaternion(),euler=new THREE.Euler(),pos=new THREE.Vector3(),scl=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 let bins=new Map(),ox=0,oz=0,pieces=0;
 const add=(type,g)=>{if(!bins.has(type))bins.set(type,[]);bins.get(type).push(g);pieces++;};
 function b(type,x,y,z,w,h,d,ry=0,rx=0,rz=0){
  const g=unit.clone();euler.set(rx,ry,rz,'YXZ');m4.compose(pos.set(x-ox,y,z-oz),quat.setFromEuler(euler),scl.set(w,h,d));g.applyMatrix4(m4);add(type,g);
 }
 function cyl(type,x,y,z,r,h,rz=0,rx=0){
  const g=round.clone();euler.set(rx,0,rz,'YXZ');m4.compose(pos.set(x-ox,y,z-oz),quat.setFromEuler(euler),scl.set(r,h,r));g.applyMatrix4(m4);add(type,g);
 }
 function beam(type,a,c,width,depth=width){
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...c),delta=end.clone().sub(start),length=delta.length();
  const g=unit.clone();m4.compose(start.add(end).multiplyScalar(.5).sub(pos.set(ox,0,oz)),quat.setFromUnitVectors(up,delta.normalize()),scl.set(width,length,depth));g.applyMatrix4(m4);add(type,g);
 }
 // A flat polygon in (u,y), extruded along the other horizontal axis.
 function slab(type,points,axis,at,thick){
  const p=[],push=(u,y,w)=>axis==='z'?p.push(u-ox,y,w-oz):p.push(w-ox,y,u-oz),lo=at-thick/2,hi=at+thick/2,n=points.length;
  for(let i=1;i<n-1;i++){for(const k of [0,i,i+1])push(points[k][0],points[k][1],hi);for(const k of [0,i+1,i])push(points[k][0],points[k][1],lo);}
  for(let i=0;i<n;i++){const a=points[i],c=points[(i+1)%n];push(a[0],a[1],lo);push(c[0],c[1],lo);push(c[0],c[1],hi);push(a[0],a[1],lo);push(c[0],c[1],hi);push(a[0],a[1],hi);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();
  // Winding differs by axis; keep every face outward by testing one normal.
  const nrm=g.attributes.normal,want=axis==='z'?nrm.getZ(0):nrm.getX(0);
  if(want<0){const q=g.attributes.position.array;for(let i=0;i<q.length;i+=9){for(let k=0;k<3;k++){const t=q[i+3+k];q[i+3+k]=q[i+6+k];q[i+6+k]=t;}}g.computeVertexNormals();}
  add(type,g);
 }
 function flush(x,z){
  for(const [type,list]of bins){const g=mergeIndexedGeometries(list);list.forEach(piece=>piece.dispose());put(g,type,x,0,z);g.dispose();}
  bins=new Map();
 }
 // A wall skin with real openings: full-height piers between the openings
 // and short pieces above and below each one.
 function skin(type,x0,x1,y0,y1,zBack,zFront,openings){
  const z=(zBack+zFront)/2,d=Math.abs(zFront-zBack);let cursor=x0;
  for(const o of [...openings].sort((a,c)=>a.x0-c.x0)){
   if(o.x0>cursor)b(type,(cursor+o.x0)/2,(y0+y1)/2,z,o.x0-cursor,y1-y0,d);
   if(o.y0>y0)b(type,(o.x0+o.x1)/2,(y0+o.y0)/2,z,o.x1-o.x0,o.y0-y0,d);
   if(o.y1<y1)b(type,(o.x0+o.x1)/2,(o.y1+y1)/2,z,o.x1-o.x0,y1-o.y1,d);
   cursor=o.x1;
  }
  if(cursor<x1)b(type,(cursor+x1)/2,(y0+y1)/2,z,x1-cursor,y1-y0,d);
 }

 // ---------------------------------------------------------------- house
 const L=-12,R=20,F=-782,U=-781.72,BACK=-808,MID=-795,CX=4;
 ox=CX;oz=MID;
 const groundWindows=[-8.5,-3.5,11.5,16.5],upperWindows=[-8.5,-3.5,11.5,16.5];
 const litGround=new Set([-3.5,11.5]),litUpper=new Set([16.5]);
 // Ground storey: a solid core behind a 0.4 m coursed-stone skin.
 b('ashlar',CX,2.3,(BACK+F-.4)/2,R-L,4.6,F-.4-BACK);
 skin('ashlar',L,R,0,4.6,F-.4,F,[...groundWindows.map(x=>({x0:x-1,x1:x+1,y0:1.25,y1:3.75})),{x0:2.6,x1:5.4,y0:0,y1:3.15}]);
 // Fieldstone plinth with a weathered cap, broken only by the door.
 for(const [x0,x1]of [[L-.1,2.35],[5.65,R+.1]]){b('masonry',(x0+x1)/2,.5,F+.05,x1-x0,1,.14);b('stone',(x0+x1)/2,1.04,F+.07,x1-x0,.09,.2);}
 for(const x of [L-.05,R+.05]){b('masonry',x,.5,MID,.14,1,F-BACK+.2);b('stone',x+(x<CX?-.02:.02),1.04,MID,.2,.09,F-BACK+.24);}
 b('masonry',CX,.5,BACK-.05,R-L+.2,1,.14);
 function groundWindow(x,lit){
  b(lit?'windowLamp':'darkPane',x,2.5,F-.32,2,2.5,.04);
  for(const side of [-1,1]){
   b('timber',x+side*.95,2.5,F-.24,.1,2.5,.12);
   if(lit)b('cloth',x+side*.66,2.5,F-.29,.46,2.4,.03);
   // Louvred shutters folded back against the stone, on strap hinges.
   const sx=x+side*1.37;
   b('shutter',sx,2.5,F+.045,.64,2.46,.07);
   for(const edge of [-1,1])b('timber',sx+edge*.29,2.5,F+.085,.06,2.46,.03);
   for(let n=0;n<9;n++)b('timber',sx,1.42+n*.27,F+.088,.52,.035,.025);
   for(const h of [1.75,3.25])b('iron',sx-side*.2,h,F+.1,.3,.05,.02);
  }
  b('timber',x,2.5,F-.24,.08,2.5,.1);b('timber',x,3.72,F-.24,2,.1,.12);b('timber',x,1.29,F-.24,2,.1,.12);
  for(const h of [1.9,2.5,3.1])b('timber',x,h,F-.27,1.9,.04,.05);
  for(const dx of [-.5,.5])b('timber',x+dx,2.5,F-.27,.035,2.4,.05);
  b('stone',x,1.19,F+.07,2.34,.13,.36);b('stone',x,3.9,F+.03,2.56,.3,.16);b('stone',x,3.93,F+.06,.34,.38,.2);
 }
 for(const x of groundWindows)groundWindow(x,litGround.has(x));
 // Double doors in a deep stone surround, with lit upper lights.
 for(const side of [-1,1]){
  b('timber',CX+side*.67,1.52,F-.3,1.3,3.04,.09);
  for(const dx of [-.42,0,.42])b('rubber',CX+side*(.67+dx*.98),1.0,F-.25,.025,1.5,.012);
  b('timber',CX+side*.67,.2,F-.245,1.22,.28,.03);b('timber',CX+side*.67,1.78,F-.245,1.22,.14,.03);
  b('windowLamp',CX+side*.67,2.42,F-.25,.92,.96,.02);
  b('timber',CX+side*.67,2.42,F-.235,.04,.96,.03);b('timber',CX+side*.67,2.42,F-.235,.92,.04,.03);
  b('brass',CX+side*.1,1.42,F-.22,.05,.36,.05);b('brass',CX+side*.1,1.42,F-.245,.11,.5,.012);
  b('stone',CX+side*1.55,1.6,F+.05,.34,3.2,.18);
  b('timber',CX+side*1.36,1.57,F-.2,.1,3.14,.4);
 }
 b('timber',CX,3.1,F-.2,2.8,.1,.4);b('stone',CX,3.36,F+.05,3.6,.34,.18);b('stone',CX,3.4,F+.09,.4,.46,.2);
 b('stone',CX,.1,F+.32,3.3,.2,.66);
 // Jetty: bressummer beam on projecting joist ends, with two hooded wall-wash lamps.
 b('timber',CX,4.62,(F+U)/2+.04,R-L+.72,.36,U-F+.14);
 for(let x=L+.4;x<R;x+=1.32)b('timber',x,4.35,F+.17,.16,.2,.42);
 for(const x of [-6,14]){b('iron',x,4.38,F+.3,.56,.09,.26);b('lamp',x,4.325,F+.3,.42,.03,.16);}
 // Upper storey: plaster skin over a dark core, so every window has a reveal.
 b('clubPlaster',CX,7.1,(BACK-.28+F)/2,R-L+.56,5,F-BACK+.28);
 skin('clubPlaster',L-.28,R+.28,4.8,9.6,F,U,[...upperWindows.map(x=>({x0:x-.9,x1:x+.9,y0:5.7,y1:7.9})),{x0:2,x1:6,y0:5.6,y1:7.7}]);
 const T=U+.02;
 for(const x of [L-.2,-10.9,-9.55,-7.45,-6,-4.55,-2.45,-.5,1.88,6.12,8.5,10.45,12.55,14,15.45,17.55,18.9,R+.2])b('timber',x,7.15,T,x===L-.2||x===R+.2?.3:.2,4.7,.12);
 b('timber',CX,5.6,T,R-L+.56,.15,.12);b('timber',CX,8,T,R-L+.56,.15,.12);b('timber',CX,9.5,T,R-L+.56,.2,.12);
 // Close studding under the sill rail, and raking braces in the blind panels.
 for(let x=L+.55;x<R;x+=.86)b('timber',x,5.16,T,.1,.74,.1);
 for(const [x0,x1]of [[L-.2,-10.9],[-2.45,-.5],[8.5,10.45],[18.9,R+.2]]){beam('timber',[x0+.1,5.68,T],[x1-.1,7.92,T],.13,.1);beam('timber',[x1-.1,5.68,T],[x0+.1,7.92,T],.13,.1);}
 for(const [x0,x1]of [[-7.45,-6],[-6,-4.55],[12.55,14],[14,15.45]])beam('timber',[x0+.1,8.08,T],[x1-.1,9.4,T],.11,.1);
 function upperWindow(x,lit,width=1.8,base=5.7,top=7.9,mullions=[0]){
  const mid=(base+top)/2,h=top-base;
  b(lit?'windowLamp':'darkPane',x,mid,F+.04,width,h,.04);
  for(const dx of mullions)b('timber',x+dx,mid,F+.1,.09,h,.1);
  b('timber',x,top-.62,F+.1,width,.07,.1);
  for(const dx of [-width/2,width/2])b('timber',x+dx*.98,mid,F+.12,.08,h,.2);
  b('timber',x,top-.04,F+.12,width,.09,.2);b('timber',x,base-.02,U+.07,width+.3,.11,.26);
  if(lit)for(const side of [-1,1])b('cloth',x+side*(width/2-.24),mid,F+.07,.4,h-.1,.03);
 }
 for(const x of upperWindows)upperWindow(x,litUpper.has(x));
 upperWindow(CX,true,4,5.6,7.7,[-.67,.67]);
 // Side and rear elevations: the same storey lines with applied frames.
 function flank(xg,sign,lit){
  const xu=xg+sign*.28,xt=xu+sign*.02;
  b('timber',xg+sign*.18,4.62,MID,.5,.36,F-BACK+.6);
  for(let z=F-.1;z>BACK;z-=3.24)b('timber',xt,7.15,z,.12,4.7,.2);
  for(const h of [5.6,8,9.5])b('timber',xt,h,MID,.12,h>9?.2:.15,F-BACK+.3);
  for(let z=F-.8;z>BACK;z-=.92)b('timber',xt,5.16,z,.1,.74,.1);
  for(const z of [-787,-795,-803])for(const [h,tall,frame]of [[2.5,2.5,'stone'],[6.8,2.2,'timber']]){
   const face=h<4?xg:xu,isLit=lit&&h<4&&z===-795;
   b(frame,face+sign*.03,h,z,.12,tall+.3,2.3);b(isLit?'windowLamp':'darkPane',face+sign*.1,h,z,.03,tall,1.9);
   b('timber',face+sign*.12,h,z,.05,tall,.08);b('timber',face+sign*.12,h+tall*.2,z,.05,.07,1.9);
   b('stone',face+sign*.14,h-tall/2-.09,z,.34,.13,2.4);
   if(h<4)for(const side of [-1,1]){b('shutter',face+sign*.045,h,z+side*1.3,.07,tall,.6);for(let n=0;n<8;n++)b('timber',face+sign*.09,h-tall/2+.2+n*.29,z+side*1.3,.025,.035,.5);}
  }
 }
 flank(L,-1,true);flank(R,1,false);
 b('timber',CX,4.62,BACK-.18,R-L+.72,.36,.5);
 for(let x=L;x<=R+.1;x+=4)b('timber',x,7.15,BACK-.3,.2,4.7,.12);
 for(const h of [5.6,8,9.5])b('timber',CX,h,BACK-.3,R-L+.56,.15,.12);
 for(const x of [-6,4,14]){b('timber',x,6.8,BACK-.3,2.1,2.5,.1);b('darkPane',x,6.8,BACK-.36,1.8,2.2,.03);b('stone',x,2.5,BACK-.03,2.3,2.8,.12);b('darkPane',x,2.5,BACK-.1,1.9,2.5,.03);}

 // Roof: steep slate over deep eaves, exposed rafter feet, cross gables.
 const EAVE=9.6,RISE=6,HALF=14.6,pitch=Math.atan2(RISE,HALF),run=Math.hypot(RISE,HALF),roofW=R-L+3.2;
 for(const side of [-1,1]){
  b('roof',CX,EAVE+RISE/2+.12,MID+side*HALF/2,roofW,.24,run+.1,0,side*pitch);
  b('timber',CX,EAVE-.07,MID+side*(HALF+.02),roofW,.24,.09);b('iron',CX,EAVE-.04,MID+side*(HALF+.13),roofW-.2,.13,.17);
  for(let x=L-.9;x<=R+.95;x+=1.08)b('timber',x,EAVE+.2,MID+side*(HALF-.68),.11,.15,1.34,0,side*pitch);
  // Bargeboards follow the slope at both gable ends.
  for(const x of [L-1.58,R+1.58])beam('timber',[x,EAVE-.1,MID+side*(HALF+.05)],[x,EAVE+RISE+.05,MID],.09,.34);
 }
 b('iron',CX,EAVE+RISE+.2,MID,roofW,.14,.34);
 for(const [x,sign]of [[L-.28,-1],[R+.28,1]]){
  const half=F-MID+.28,top=EAVE+RISE*half/HALF;
  slab('clubPlaster',[[MID-half,EAVE],[MID+half,EAVE],[MID,top]],'x',x-sign*.15,.3);
  const xt=x+sign*.02;
  b('timber',xt,(EAVE+top)/2-.1,MID,.12,top-EAVE-.2,.22);b('timber',xt,EAVE+2.6,MID,.12,.16,half*2*(1-2.6/(top-EAVE)));
  for(const dz of [-9.6,-6.4,-3.2,3.2,6.4,9.6]){const h=(top-EAVE)*(1-Math.abs(dz)/half)-.25;if(h>.3)b('timber',xt,EAVE+h/2,MID+dz,.12,h,.18);}
  for(const side of [-1,1])beam('timber',[xt,EAVE+.1,MID+side*(half-.3)],[xt,top-.2,MID+side*.2],.12,.2);
  b('darkPane',xt+sign*.01,EAVE+3.5,MID,.03,1,.7);
 }
 function crossGable(x,half,vent){
  const top=EAVE+half,meet=MID+HALF*(1-half/RISE),front=U+.82,depth=front-meet,len=half*Math.SQRT2+.4;
  slab('clubPlaster',[[x-half,EAVE],[x+half,EAVE],[x,top]],'z',U-.15,.3);
  for(const side of [-1,1]){
   b('roof',x+side*(half/2+.08),EAVE+half/2-.08+.2,(front+meet)/2,len,.22,depth,0,0,-side*Math.PI/4);
   beam('timber',[x+side*(half+.22),EAVE-.22,front-.05],[x,top+.06,front-.05],.34,.09);
   beam('timber',[x+side*(half-.25),EAVE+.12,T],[x+side*.12,top-.3,T],.18,.1);
   beam('timber',[x+side*half*.5,EAVE+.1,T],[x+side*half*.5,EAVE+half*.5-.2,T],.14,.1);
   beam('timber',[x+side*half*.5,EAVE+half*.5-.25,T],[x+side*.1,EAVE+.15,T],.12,.1);
  }
  b('timber',x,EAVE+(half-.3)/2,T,.2,half-.3,.1);b('timber',x,EAVE+half*.55,T,half*.9,.14,.1);
  b('iron',x,top+.24,(front+meet)/2,.24,.12,depth);
  // A turned finial and a small louvred attic light in the apex.
  b('timber',x,top+.55,front-.05,.12,.9,.12);
  if(vent){b('timber',x,EAVE+half*.3,T+.03,.86,1.0,.1);b('darkPane',x,EAVE+half*.3,T+.09,.64,.78,.02);for(let n=0;n<4;n++)b('timber',x,EAVE+half*.3-.3+n*.2,T+.1,.64,.04,.03);}
 }
 crossGable(CX,4.5,false);crossGable(-6,3.6,true);crossGable(14,3.6,true);
 // Fieldstone chimney stacks through the ridge, with offsets, caps and pots.
 for(const x of [-6.4,14.2]){
  b('masonry',x,15.6,MID,1.4,5.6,1.9);b('stone',x,16.9,MID,1.56,.14,2.06);b('masonry',x,17.75,MID,1.2,1.5,1.7);
  b('stone',x,18.5,MID,1.5,.2,2);b('iron',x,13.42,MID+.98,1.7,.1,.1);
  for(const dz of [-.5,.5]){cyl('rust',x,18.9,MID+dz,.2,.62);cyl('rubber',x,19.22,MID+dz,.14,.02);}
 }

 // Entrance porch: oak frame on stone piers, slate gable, hanging lantern.
 const PZ=-779.6,PE=3.5,PT=5.3,porchPitch=Math.atan2(PT-PE,3.5),porchRun=Math.hypot(PT-PE,3.5)+.35;
 b('concrete',CX,.09,-780.72,6.7,.18,2.6);b('stone',CX,.045,-779.2,5.2,.09,.6);
 for(const side of [-1,1]){
  const x=CX+side*3;
  b('masonry',x,.56,PZ,.58,1.12,.58);b('stone',x,1.15,PZ,.68,.1,.68);b('timber',x,2.3,PZ,.24,2.2,.24);
  b('timber',x,1.75,F+.1,.22,3.5,.18);b('timber',x,3.44,(PZ+F)/2,.22,.26,PZ-F+.3);
  beam('timber',[x,2.7,PZ],[x-side*.75,3.36,PZ],.14);beam('timber',[x,2.7,PZ],[x,3.36,PZ-.75],.14);
  b('roof',CX+side*1.9,(PE+PT)/2+.06,(PZ+.35+F)/2,porchRun,.16,PZ+.35-F,0,0,-side*porchPitch);
  beam('timber',[CX+side*3.55,PE-.06,PZ+.36],[CX,PT+.04,PZ+.36],.3,.08);
  beam('timber',[CX+side*3.1,PE+.02,PZ],[CX+side*.1,PT-.22,PZ],.18,.2);
  for(let z=PZ-.5;z>F+.3;z-=.62)beam('timber',[CX+side*3.3,PE-.04,z],[CX+side*.05,PT-.1,z],.09,.12);
 }
 b('timber',CX,3.44,PZ,6.4,.28,.24);b('timber',CX,4.3,PZ,.2,1.5,.2);b('timber',CX,PT-.04,(PZ+.3+F)/2,.18,.2,PZ+.3-F);
 slab('clubPlaster',[[CX-2.85,3.58],[CX+2.85,3.58],[CX,PT-.3]],'z',PZ-.07,.06);
 b('iron',CX,PT+.22,(PZ+.35+F)/2,.2,.1,PZ+.35-F);
 b('iron',CX,3.24,-780.5,.03,.36,.03);b('iron',CX,3.06,-780.5,.3,.05,.3);b('iron',CX,2.72,-780.5,.26,.04,.26);
 for(const dx of [-.11,.11])for(const dz of [-.11,.11])b('iron',CX+dx,2.89,-780.5+dz,.025,.32,.025);
 b('windowLamp',CX,2.89,-780.5,.17,.28,.17);
 b('timber',CX,3.86,F+.07,2.7,.5,.08);b('brass',CX,3.86,F+.12,2.2,.27,.02);
 // Benches under the porch, a flagged walk with lantern pairs, and clipped
 // foundation planting that seats the stone storey in the lawn.
 for(const side of [-1,1]){
  const x=CX+side*2.25;
  b('timber',x,.62,F+.42,1.1,.07,.46);b('timber',x,1.0,F+.2,1.1,.5,.06);
  for(const dx of [-.48,.48]){b('iron',x+dx,.4,F+.42,.06,.44,.44);b('iron',x+dx,.84,F+.2,.05,.9,.06);}
 }
 b('ashlar',CX,.035,-774.3,2.7,.07,9.6);
 for(const z of [-777.6,-771.4])for(const side of [-1,1])lantern(CX+side*2.05,z);
 const mound=new THREE.IcosahedronGeometry(1,1);
 for(const [x0,x1]of [[L+.5,.2],[7.8,R-.5]]){
  b('leaf',(x0+x1)/2,.42,F+.72,x1-x0,.84,.78);
  for(let x=x0+.6;x<x1;x+=1.9){const g=mound.clone(),k=.5+.5*Math.sin(x*2.3);g.scale(.95+k*.25,.42+k*.2,.62);g.translate(x-ox,.8,F+.74-oz);add('leaf',g);}
 }
 for(const side of [-1,1])for(const [dz,r]of [[1.2,.62],[.2,.5]]){const g=mound.clone();g.scale(r,r*1.15,r);g.translate(CX+side*(3.85+dz*.25)-ox,r*.95,PZ+dz-.3-oz);add('leaf',g);}
 mound.dispose();
 flush(CX,MID);
 const housePieces=pieces;

 // --------------------------------------------------------------- garage
 const GX=-23,GZ=-807;ox=GX;oz=GZ;
 b('blockwork',-29,2.5,GZ,1,5,14);b('blockwork',-17,2.5,GZ,1,5,14);b('blockwork',GX,2.5,-814,12,5,1);
 b('concrete',GX,.05,GZ,11,.08,14);
 const gPitch=Math.atan2(.8,7.5),gRun=Math.hypot(.8,7.5);
 for(const side of [-1,1]){
  b('corrugated',GX,5.5,GZ+side*3.75,13,.1,gRun,0,side*gPitch);b('paint',GX,5.08,GZ+side*7.5,13,.2,.12);
  for(const dz of [1.4,3.6,5.8])b('iron',GX,5.83-dz*.8/7.5,GZ+side*dz,12,.09,.07);
 }
 b('iron',GX,5.96,GZ,13,.13,.2);
 for(const x of [-29.3,-16.7])slab('blockwork',[[GZ-7.5,5],[GZ+7.5,5],[GZ,5.82]],'x',x,.4);
 // Steel shelving on the west wall, loaded with tins, crates and jerrycans.
 const WX=-28.5,EX=-17.5;
 for(const z of [-801.3,-802.7,-804.1,-805.5])for(const dx of [.06,.5])b('iron',WX+dx,1.25,z,.045,2.5,.045);
 for(const [h,n]of [[.32,0],[1.02,1],[1.72,2],[2.42,3]]){
  b('wood',WX+.29,h,-803.4,.52,.045,4.3);
  for(let i=0;i<7;i++){
   const z=-801.6-i*.6-(i%2)*.05,pick=(i*3+n*5)%7;
   if(pick<2)cyl(pick?'shutter':'rust',WX+.28,h+.17,z,.11,.28);
   else if(pick<4)b(pick===2?'wood':'workCanvas',WX+.29,h+.16,z,.36,.27,.42,(i%3-1)*.08);
   else if(pick===4){b('paint',WX+.29,h+.2,z,.2,.36,.3);b('iron',WX+.29,h+.4,z,.06,.05,.12);}
   else if(pick===5){cyl('rubber',WX+.27,h+.09,z,.16,.13);cyl('iron',WX+.27,h+.09,z,.07,.135);}
  }
 }
 // A stack of cart tyres and a leaning spare by the service panel.
 for(let n=0;n<4;n++){cyl('rubber',WX+.42+(n%2)*.03,.21+n*.23,-806.2,.36,.22);cyl('iron',WX+.42+(n%2)*.03,.21+n*.23,-806.2,.17,.225);}
 cyl('rubber',WX+.2,.37,-807.9,.36,.2,Math.PI/2-.32);cyl('iron',WX+.2,.37,-807.9,.17,.205,Math.PI/2-.32);
 // Workbench: plank top, steel legs, vice, tool chest, pegboard and a hooded lamp.
 b('wood',WX+.36,.93,-810.5,.7,.07,4);b('iron',WX+.36,.86,-810.5,.64,.06,3.9);b('wood',WX+.36,.3,-810.5,.56,.04,3.7);
 for(const z of [-808.65,-810.5,-812.35])for(const dx of [.08,.64])b('iron',WX+dx,.45,z,.05,.9,.05);
 b('iron',WX+.5,1.03,-809.1,.2,.14,.16);b('iron',WX+.5,1.13,-809.1,.09,.12,.3);cyl('iron',WX+.72,1.05,-809.1,.02,.3,Math.PI/2);
 b('rust',WX+.3,1.11,-811.6,.36,.3,.62);b('iron',WX+.3,1.27,-811.6,.38,.03,.64);b('brass',WX+.49,1.1,-811.6,.02,.05,.14);
 b('paint',WX+.24,.52,-809.9,.4,.4,.5);b('workCanvas',WX+.3,.42,-811.2,.44,.2,.7);b('workCanvas',WX+.3,.62,-811.25,.42,.2,.66,.1);
 b('wood',WX+.03,2.02,-810.5,.05,1.3,3.7);
 for(let i=0;i<9;i++){
  const z=-808.95-i*.39,long=.34+(i*5%4)*.14;
  b('iron',WX+.07,2.52-long/2,z,.025,long,.05);b(i%3?'wood':'rubber',WX+.075,2.52-long-.07,z,.035,.16,(i%2?.07:.14));
 }
 for(let i=0;i<3;i++){const ring=new THREE.TorusGeometry(.2-i*.02,.02,4,12);ring.rotateY(Math.PI/2);ring.translate(WX+.09-ox,1.75,-812-i*.02-oz);add('rubber',ring);}
 beam('iron',[WX+.05,2.72,-810.4],[WX+.62,2.42,-810.4],.03);b('iron',WX+.62,2.36,-810.4,.2,.1,.2);b('windowLamp',WX+.62,2.3,-810.4,.12,.03,.12);
 // East wall: hose reel, drums and fuel cans, long tools, and a parked greens mower.
 {const reel=new THREE.TorusGeometry(.34,.085,6,14);reel.rotateY(Math.PI/2);reel.translate(EX-.16-ox,1.75,-801.9-oz);add('rubber',reel);}
 cyl('iron',EX-.14,1.75,-801.9,.2,.3,Math.PI/2);b('iron',EX-.04,1.75,-801.9,.06,.9,.5);
 beam('rubber',[EX-.2,1.42,-801.9],[EX-.3,.08,-802.5],.035);beam('rubber',[EX-.3,.08,-802.5],[EX-.9,.08,-803.2],.035);
 for(const [dx,z,type,h]of [[-.42,-803.4,'rust',.92],[-.44,-804.15,'shutter',.92],[-.95,-803.75,'rust',.92]]){cyl(type,EX+dx,h/2+.09,z,.3,h);for(const ring of [.3,.62])cyl('iron',EX+dx,ring+.09,z,.31,.03);cyl('iron',EX+dx,h+.1,z,.28,.02);}
 for(const [dx,z,turn]of [[-.3,-805,.2],[-.32,-805.5,-.1]]){b('paint',EX+dx,.31,z,.2,.44,.36,turn);b('iron',EX+dx,.56,z,.07,.06,.14,turn);}
 b('wood',EX-.05,2.3,-807.6,.06,.12,3.2);
 for(let i=0;i<7;i++){
  const z=-806.25-i*.45,lean=.09+(i%3)*.02,foot=EX-.1-lean*2.2;
  beam('wood',[foot,.1,z],[EX-.1,2.42,z],.035);
  if(i%3===0){b('iron',foot-.02,.2,z,.03,.3,.24);}else if(i%3===1){b('iron',foot-.03,.14,z,.34,.03,.05,Math.PI/2);for(let k=0;k<5;k++)b('iron',foot-.03,.08,z-.14+k*.07,.02,.1,.02);}
  else b('flag',EX-.14,2.2,z+.1,.02,.3,.42);
 }
 // Walk-behind greens mower backed against the wall.
 b('shutter',EX-.55,.42,-811.2,.72,.34,.9);b('iron',EX-.55,.2,-810.62,.78,.26,.3);cyl('iron',EX-.55,.19,-810.55,.13,.74,Math.PI/2);
 for(const side of [-1,1]){cyl('rubber',EX-.55+side*.42,.2,-811.5,.2,.12,Math.PI/2);beam('iron',[EX-.55+side*.3,.55,-811.5],[EX-.55+side*.3,1.08,-812.5],.035);}
 b('rubber',EX-.55,1.08,-812.5,.72,.045,.045);b('rubber',EX-.55,.3,-810.25,.74,.34,.42);b('iron',EX-.55,.62,-811.2,.3,.12,.34);cyl('brass',EX-.4,.72,-811.05,.05,.1);
 for(let n=0;n<3;n++){cyl('rubber',EX-.42,.21+n*.23,-813,.36,.22);cyl('iron',EX-.42,.21+n*.23,-813,.17,.225);}
 // Back wall: sacks, a battery row on a pallet and a crate under the notice board.
 for(let n=0;n<5;n++)b('workCanvas',-27.2+(n%2)*.1,.2+Math.floor(n/2)*.22,-812.95+(n%2)*.05,.82,.21,.5,(n%3-1)*.07);
 b('wood',-21.4,.14,-812.95,1.9,.12,.9);
 for(let i=0;i<4;i++){b('rubber',-22.1+i*.46,.39,-812.95,.4,.38,.3);for(const dx of [-.1,.1])cyl('brass',-22.1+i*.46+dx,.6,-812.95,.025,.05);}
 b('wood',-25.2,.32,-813,.9,.5,.6,.06);b('wood',-25.2,.59,-813,.94,.05,.64,.06);
 // Floor drain, a drip tray and conduit drops; cables sag between the ties.
 b('iron',GX,.093,-806.6,.72,.012,.72);for(let n=0;n<6;n++)b('rubber',GX,.097,-806.87+n*.108,.6,.012,.05);
 b('iron',-20.4,.11,-809.2,.9,.035,.6);b('rubber',-20.4,.125,-809.2,.82,.012,.52);
 for(const [x0,x1,z0,z1,sag]of [[-27.6,-27.2,-802,-807,.5],[-27.2,-27.9,-807,-812,.42],[-18.5,-18.9,-802,-807,.62],[-18.9,-18.3,-807,-812,.36],[-24.6,-21.4,-807,-812,.3]]){
  const pts=Array.from({length:7},(_,i)=>{const t=i/6;return new THREE.Vector3(x0+(x1-x0)*t-ox,4.58-sag*Math.sin(t*Math.PI),z0+(z1-z0)*t-oz);});
  add('rubber',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),10,.022,4,false));
 }
 // A chain hoist hangs clear above the parking bay.
 b('iron',GX+1.6,4.5,-809.4,.3,.24,.3);for(let n=0;n<8;n++)b('iron',GX+1.6,4.32-n*.1,-809.4,n%2?.05:.02,.09,n%2?.02:.05);b('rust',GX+1.6,3.44,-809.4,.07,.2,.16);
 // Outside: drums and pallets in the alley, and a rusted sign frame over the door.
 for(const [x,z,type]of [[-15.95,-801.2,'rust'],[-15.9,-802,'shutter']]){cyl(type,x,.46,z,.3,.92);cyl('iron',x,.93,z,.28,.02);}
 for(let n=0;n<4;n++)b('wood',-15.8,.08+n*.15,-804.2,1.1,.13,1.2,n*.05);
 b('iron',GX,5.42,-799.72,4.2,.62,.07);b('corrugated',GX,5.42,-799.68,4,.46,.03);
 flush(GX,GZ);
 unit.dispose();round.dispose();
 return {pieces,housePieces,garagePieces:pieces-housePieces,windows:27,chimneys:2,crossGables:3,porch:true,litWindows:CLUBHOUSE_LIT_WINDOWS.length};
}
