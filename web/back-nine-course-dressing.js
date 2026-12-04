import {mergeIndexedGeometries} from './indexed-geometry.js';
import {COURSE_FAIRWAYS,COURSE_GREENS,routeDistanceXY} from './back-nine-landscape.js';

// Middle-distance course furniture: tee benches, ball washers and hole signs,
// bunker rakes, hazard stakes, path-side benches, a flagpole and urns on the
// clubhouse lawn. None of it collides, so every piece is kept well clear of
// the cart routes, foot routes, gates and existing solid obstacles; each prop
// is merged per material and seated on the terrain at its own position.
const face=(fx,fy)=>Math.atan2(fx,-fy);
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
function segmentDistance(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);}

export function buildBackNineDressing({THREE,put,COURSE,pinePlacements=null,reservoirs=[]}){
 const unit=new THREE.BoxGeometry(1,1,1),round=new THREE.CylinderGeometry(1,1,1,8);
 const m4=new THREE.Matrix4(),quat=new THREE.Quaternion(),euler=new THREE.Euler(),pos=new THREE.Vector3(),scl=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),a3=new THREE.Vector3(),b3=new THREE.Vector3();
 let bins=new Map(),turn=0;const stats={tufts:0,sprinklers:0,washers:0,signs:0,rakes:0,stakes:0,markers:0,trees:0,pieces:0};
 // Local prop space: +z is the prop's front; `turn` rotates it about its origin.
 const add=(type,g)=>{if(!bins.has(type))bins.set(type,[]);bins.get(type).push(g);stats.pieces++;};
 function b(type,x,y,z,w,h,d,ry=0,rx=0,rz=0){const g=unit.clone();euler.set(rx,ry,rz,'YXZ');m4.compose(pos.set(x,y,z),quat.setFromEuler(euler),scl.set(w,h,d));g.applyMatrix4(m4);add(type,g);}
 function cyl(type,x,y,z,r,h,rz=0,rx=0){const g=round.clone();euler.set(rx,0,rz,'YXZ');m4.compose(pos.set(x,y,z),quat.setFromEuler(euler),scl.set(r,h,r));g.applyMatrix4(m4);add(type,g);}
 function beam(type,a,c,width){a3.set(...a);b3.set(...c);const delta=b3.clone().sub(a3),length=delta.length(),g=unit.clone();m4.compose(a3.clone().add(b3).multiplyScalar(.5),quat.setFromUnitVectors(up,delta.normalize()),scl.set(width,length,width));g.applyMatrix4(m4);add(type,g);}
 function flush(x,y){
  for(const [type,list]of bins){const g=mergeIndexedGeometries(list);list.forEach(piece=>piece.dispose());g.rotateY(turn);put(g,type,x,0,-y);g.dispose();}
  bins=new Map();
 }
 const solids=[...(COURSE.obstacles||[]),...(COURSE.features||[])];
 function clear(x,y,r=1){
  if(Math.abs(x)>38.5||y<6||y>828)return false;
  if(routeDistanceXY(x,y,COURSE.paths)<4.6+r)return false;
  for(const route of COURSE.footPaths||[])for(let i=1;i<route.length;i++)if(segmentDistance(x,y,route[i-1],route[i])<2.2+r)return false;
  for(const cut of COURSE.shortcuts||[])if(segmentDistance(x,y,[cut.from.x,cut.from.y],[cut.to.x,cut.to.y])<3.4+r)return false;
  for(const o of solids){const rx=(o.rx??o.r??1)+r+.4,ry=(o.ry??o.r??1)+r+.4;if(Math.abs(x-o.x)<rx&&Math.abs(y-o.y)<ry)return false;}
  for(const w of COURSE.wet||[])if(Math.hypot(x-w.x,y-w.y)<w.r+.5)return false;
  for(const s of COURSE.sand||[])if(((x-s.x)/(s.rx+r))**2+((y-s.y)/(s.ry+r))**2<1)return false;
  for(const g of COURSE_GREENS)if(((x-g.x)/(g.rx+r+1))**2+((y-g.y)/(g.ry+r+1))**2<1)return false;
  for(const c of COURSE.checkpoints||[])if(Math.hypot(x-c.x,y-c.y)<9)return false;
  for(const h of COURSE.hurdles||[])if(Math.hypot(x-h.x,y-h.y)<3+r)return false;
  return true;
 }
 function bench(x,y,facing){
  turn=facing;
  for(const dx of [-.72,.72]){b('iron',dx,.24,0,.07,.48,.46);b('iron',dx,.66,-.21,.06,.52,.06,0,-.16);b('iron',dx,.5,.05,.06,.05,.5);}
  for(let n=0;n<4;n++)b('timber',0,.48,-.16+n*.115,1.7,.045,.095);
  for(let n=0;n<3;n++)b('timber',0,.66+n*.13,-.235-n*.022,1.7,.095,.04,0,-.16);
  flush(x,y);stats.benches++;
 }
 function washer(x,y,facing){
  turn=facing;
  cyl('iron',0,.55,0,.035,1.1);b('shutter',0,1.08,0,.2,.34,.2);cyl('brass',0,1.3,0,.035,.1);b('iron',0,.9,0,.24,.035,.24);
  b('workCanvas',.16,.95,0,.03,.3,.16);cyl('paint',-.3,.3,0,.17,.6);cyl('iron',-.3,.61,0,.18,.03);
  flush(x,y);stats.washers++;
 }
 function sign(x,y,facing,hole){
  turn=facing;
  for(const dx of [-.42,.42])b('timber',dx,.62,0,.09,1.24,.09);
  b('timber',0,1.02,0,1.05,.56,.07);b('paint',0,1.02,.04,.9,.42,.02);b('shutter',0,1.14,.055,.78,.11,.012);
  // Pixel pips count the hole number without a font texture.
  for(let n=0;n<hole%9+1;n++)b('timber',-.36+(n%5)*.18,.98-Math.floor(n/5)*.12,.055,.1,.07,.012);
  b('brass',0,1.36,0,.2,.08,.09);
  flush(x,y);stats.signs++;
 }
 function rake(x,y,facing){
  turn=facing;
  beam('wood',[0,.035,-.95],[0,.09,.85],.035);b('iron',0,.05,-.98,.62,.035,.05);
  for(let n=0;n<9;n++)b('iron',-.28+n*.07,.02,-.99,.016,.06,.016);
  flush(x,y);stats.rakes++;
 }
 function stake(x,y,red){
  turn=hash(x+y)*6;
  b(red?'red':'paint',0,.34,0,.055,.68,.055,0,hash(x)*.14-.07,hash(y)*.14-.07);b('iron',0,.02,0,.1,.04,.1);
  flush(x,y);stats.stakes++;
 }
 function marker(x,y,tone){
  turn=0;
  cyl('paint',0,.4,0,.07,.8);cyl(tone,0,.72,0,.075,.14);cyl('iron',0,.82,0,.085,.03);cyl('stone',0,.03,0,.2,.06);
  flush(x,y);stats.markers++;
 }
 // Tee furniture, offset to the side of each tee box and facing the fairway.
 for(const [i,f]of COURSE_FAIRWAYS.entries()){
  const tee=f.spine[0],next=f.spine[1],heading=Math.atan2(next[0]-tee[0],next[1]-tee[1]),sx=Math.cos(heading),sy=-Math.sin(heading),fx=Math.sin(heading),fy=Math.cos(heading);
  for(const side of [1,-1]){
   const bx=tee[0]+sx*side*5.4-fx*1.2,by=tee[1]+sy*side*5.4-fy*1.2;
   if(!clear(bx,by,1.3))continue;
   bench(bx,by,face(fx-sx*side*.45,fy-sy*side*.45));
   const wx=bx+fx*1.9,wy=by+fy*1.9;if(clear(wx,wy,.5))washer(wx,wy,face(fx,fy));
   const gx=tee[0]+sx*side*4.4+fx*3.2,gy=tee[1]+sy*side*4.4+fy*3.2;if(clear(gx,gy,.7))sign(gx,gy,face(-fx-sx*side*.3,-fy-sy*side*.3),f.hole??i+10);
   break;
  }
  // Distance markers along the edge of the cut.
  for(const [k,tone]of [[1,'red'],[2,'brass'],[3,'shutter']]){
   const at=Math.min(f.spine.length-1,Math.round(k*(f.spine.length-1)/4)),p=f.spine[at],w=(f.widths?.[at]??6)+1.6,q=f.spine[Math.max(0,at-1)],h=Math.atan2(p[0]-q[0],p[1]-q[1]);
   for(const side of [1,-1]){const mx=p[0]+Math.cos(h)*side*w,my=p[1]-Math.sin(h)*side*w;if(clear(mx,my,.4)){marker(mx,my,tone);break;}}
  }
 }
 // Two rakes left on the turf beside each bunker.
 for(const s of COURSE.sand||[])for(const [n,angle]of [[0,.7+hash(s.y)*.8],[1,3.6+hash(s.x)*.9]]){
  for(let tries=0;tries<6;tries++){
   const a=angle+tries*.55,x=s.x+Math.cos(a)*(s.rx*1.17+.7),y=s.y+Math.sin(a)*(s.ry*1.17+.7);
   if(!clear(x,y,1))continue;rake(x,y,a*1.7+n);break;
  }
 }
 // Hazard stakes ring the flooded ground where no route crosses it.
 for(const w of COURSE.wet||[])for(let n=0;n<12;n++){
  const a=n/12*Math.PI*2+hash(w.x)*.5,x=w.x+Math.cos(a)*(w.r+1.3),y=w.y+Math.sin(a)*(w.r+1.3);
  if(Math.abs(x)<38.5&&routeDistanceXY(x,y,COURSE.paths)>3.8&&!solids.some(o=>Math.abs(x-o.x)<(o.rx??o.r??1)+.6&&Math.abs(y-o.y)<(o.ry??o.r??1)+.6))stake(x,y,n%2===0);
 }
 // Benches stand back from the main path at long intervals, facing it.
 {const route=COURSE.paths[0];let travelled=0,next=62,side=1;
  for(let i=1;i<route.length;i++){
   const a=route[i-1],c=route[i],dx=c[0]-a[0],dy=c[1]-a[1],length=Math.hypot(dx,dy);
   while(next<travelled+length){
    const t=(next-travelled)/length,nx=dy/length,ny=-dx/length;
    for(const s of [side,-side]){const x=a[0]+dx*t+nx*s*6.6,y=a[1]+dy*t+ny*s*6.6;if(clear(x,y,1.3)){bench(x,y,face(-nx*s,-ny*s));break;}}
    next+=96;side=-side;
   }
   travelled+=length;
  }
 }
 // Clubhouse lawn: a flagpole with a rain-heavy flag, and two stone urns.
 if(clear(15,771,1)){
  turn=0;
  cyl('stone',0,.14,0,.55,.28);cyl('stone',0,.36,0,.32,.2);cyl('paint',0,5.2,0,.06,9.6);cyl('brass',0,10.06,0,.11,.16);
  beam('rubber',[.07,1.1,0],[.07,9.8,0],.012);b('iron',.09,1.15,0,.1,.16,.05);
  for(let n=0;n<5;n++)b('flag',.24+n*.2,9.25-n*.13-n*n*.035,0,.24,1.0-n*.07,.03,0,0,-.5-n*.09);
  flush(15,771);
 }
 for(const x of [.6,7.4]){
  turn=0;
  cyl('stone',0,.1,0,.42,.2);cyl('stone',0,.42,0,.2,.46);cyl('stone',0,.82,0,.46,.36);cyl('stone',0,1.02,0,.52,.07);
  const g=new THREE.IcosahedronGeometry(1,1);g.scale(.5,.42,.5);g.translate(0,1.3,0);add('leaf',g);
  flush(x,768.6);
 }
 // A second, taller rank of specimen pines outside the fence gives the
 // fairway edge a foreground, a middle and a background tree line.
 if(pinePlacements)for(let y=20;y<824;y+=21){
  const side=Math.floor(y/21)%2?1:-1,x=side*(42.2+hash(y)*2.4),yy=y+hash(y+3)*9;
  if(reservoirs.some(([rx,ry,w,d])=>((x-rx)/(w+4))**2+((yy-ry)/(d+4))**2<1))continue;
  pinePlacements.push({x,z:-yy,h:13.5+hash(y+7)*5,w:1.2+hash(y+11)*.35,variant:Math.floor(hash(y+19)*4),turn:hash(y+23)*6.28});stats.trees++;
 }
 // Windbreak rows carry a line of tall trees on their own solid footprint.
 if(pinePlacements)for(const o of (COURSE.obstacles||[]).filter(o=>o.kind==='windbreak'))for(const t of [-.8,-.28,.26,.78]){
  pinePlacements.push({x:o.x+(hash(o.y+t)-.5)*.5,z:-(o.y+t*o.ry),h:10.5+hash(o.y+t*7)*3.5,w:.85+hash(o.y+t*3)*.2,variant:Math.floor(hash(o.y+t*11)*4),turn:hash(o.y+t*13)*6.28});stats.trees++;
 }
 // Unmown fescue stands knee-high in a band outside each fairway cut and in
 // loose drifts across the open rough: real height against the mown turf.
 function fairwayGap(x,y){let best=1e9;for(const f of COURSE_FAIRWAYS)for(let i=1;i<f.spine.length;i++){const a=f.spine[i-1],c=f.spine[i],dx=c[0]-a[0],dy=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))),w=f.widths[i-1]+(f.widths[i]-f.widths[i-1])*t;best=Math.min(best,Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)-w);}return best;}
 const lattice=n=>{const i=Math.floor(n),f=n-i,u=f*f*(3-2*f);return [i,u];};
 function drift(x,y){const [ix,ux]=lattice(x*.085),[iy,uy]=lattice(y*.085),h=(a,b)=>hash(a*57+b*131);return (h(ix,iy)*(1-ux)+h(ix+1,iy)*ux)*(1-uy)+(h(ix,iy+1)*(1-ux)+h(ix+1,iy+1)*ux)*uy;}
 function tuft(x,y,scale){
  const positions=[],normals=[],uvs=[],indices=[],blades=16;
  for(let n=0;n<blades;n++){
   const s=x*13.1+y*7.7+n*3.3,a=hash(s)*6.28,r=Math.sqrt(hash(s+1))*.62*scale,bx=Math.cos(a)*r,bz=Math.sin(a)*r,h=(.13+hash(s+2)*.24)*scale,w=.016+.014*hash(s+3),lean=(hash(s+4)-.2)*.9*h,ta=hash(s+5)*6.28,wx=Math.cos(ta)*w,wz=Math.sin(ta)*w,o=positions.length/3;
   positions.push(bx-wx,0,bz-wz,bx+wx,0,bz+wz,bx+Math.cos(a)*lean,h,bz+Math.sin(a)*lean);
   for(let k=0;k<3;k++){normals.push(Math.cos(a)*.3,.95,Math.sin(a)*.3);uvs.push(k===1?1:0,k===2?1:0);}
   indices.push(o,o+1,o+2);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);
  put(g,'fescue',x,0,-y);g.dispose();stats.tufts++;stats.pieces++;
 }
 for(let gy=8;gy<766;gy+=1.5)for(let gx=-38;gx<=38;gx+=1.5){
  const x=gx+(hash(gx*3.1+gy*1.7)-.5)*1.4,y=gy+(hash(gx*1.3+gy*4.9)-.5)*1.4,gap=fairwayGap(x,y);
  if(gap<.7)continue;
  const band=gap<4.6,field=drift(x+140,y+60);
  if(!(band?hash(x*5.3+y*2.9)<.6:field>.62&&hash(x*5.3+y*2.9)<.6))continue;
  if(!clear(x,y,.3))continue;
  tuft(x,y,band?.8+.5*hash(x+y*3):.75+.8*(field-.66)*2.5);
 }
 // Pop-up sprinkler heads stud the fairway edges at even intervals.
 for(const f of COURSE_FAIRWAYS)for(let i=1;i<f.spine.length;i++){
  const a=f.spine[i-1],c=f.spine[i],dx=c[0]-a[0],dy=c[1]-a[1],length=Math.hypot(dx,dy);
  for(let d=5;d<length;d+=13)for(const side of [1,-1]){
   const t=d/length,w=f.widths[i-1]+(f.widths[i]-f.widths[i-1])*t-.5,x=a[0]+dx*t+dy/length*side*w,y=a[1]+dy*t-dx/length*side*w;
   if(!clear(x,y,.2))continue;
   turn=0;cyl('iron',0,.05,0,.16,.1);cyl('brass',0,.16,0,.06,.14);cyl('iron',0,.25,0,.085,.04);flush(x,y);stats.sprinklers++;
  }
 }
 unit.dispose();round.dispose();
 return stats;
}
