import * as THREE from './vendor/three/three.module.js';
import {mergeIndexedGeometries} from './indexed-geometry.js';

const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const smooth=t=>{const x=clamp(t);return x*x*(3-2*x);};

// Sculpt & organically contour Joe's high-resolution skinned mesh in bind space:
// - Reassigns stray Hand weights on sweater cuffs to Forearm so wrists rotate cleanly without twisting sleeves
// - Adds athletic V-taper lats/ribcage, subtle sweater blouson fold above the leather belt, and sloped trapezius/deltoids
// - Contours quadriceps, articulated knees, and gastrocnemius calves so trousers drape like real fabric over muscle
// - Smoothly tapers forearms into rolled cuffs while preserving crisp pixel-lit vertex normals
export function contourUnderGreenJoe(actor,{armReach=1}={}){
 actor.updateWorldMatrix(true,true);
 const bones=new Map();actor.traverse(o=>{if(o.isBone)bones.set(o.name,o);});
 const sides=['L','R'].map(s=>({
  upper:bones.get('UpperArm'+s),
  forearm:bones.get('Forearm'+s),
  hand:bones.get('Hand'+s),
 })).filter(s=>s.forearm&&s.hand);
 if(!sides.length)return;

 const v=new THREE.Vector3(),axis=new THREE.Vector3(),rel=new THREE.Vector3(),proj=new THREE.Vector3();
 actor.traverse(o=>{
  if(!o.visible||!o.isSkinnedMesh||!o.geometry?.attributes?.position||!o.skeleton)return;
  const g=o.geometry,pos=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  if(!si||!sw)return;
  const mats=Array.isArray(o.material)?o.material:[o.material];
  const groups=g.groups?.length?g.groups:[{start:0,count:g.index?g.index.count:pos.count,materialIndex:0}];
  const vMat=new Int16Array(pos.count).fill(-1);
  for(const grp of groups){
   const mIdx=grp.materialIndex||0;
   if(g.index){const idx=g.index;for(let k=grp.start;k<grp.start+grp.count;k++)vMat[idx.getX(k)]=mIdx;}
   else for(let k=grp.start;k<grp.start+grp.count;k++)vMat[k]=mIdx;
  }
  const inv=o.matrixWorld.clone().invert();
  const chestBone=bones.get('Chest'),cIdx=chestBone?o.skeleton.bones.indexOf(chestBone):-1;
  const segments=sides.map(({upper,forearm,hand})=>{
   const uIdx=upper?o.skeleton.bones.indexOf(upper):-1;
   const fIdx=o.skeleton.bones.indexOf(forearm),hIdx=o.skeleton.bones.indexOf(hand);
   const uPt=upper?upper.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv):null;
   const a=forearm.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
   const b=hand.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
   return {uIdx,fIdx,hIdx,uPt,a,b,lenSq:Math.max(1e-6,a.distanceToSquared(b))};
  });

  let changed=false;
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i);
   const matName=mats[vMat[i]]?.name||'';

   // Natural athletic upper-body V-taper, pectoral/ribcage depth, and subtle sweater blouson over the waist belt.
   if(matName==='Sweater'&&v.y>.955&&v.y<1.47&&Math.abs(v.x)<.245){
    const torsoU=clamp((v.y-.975)/.44);
    const blousonD=(v.y-1.005)/.028;
    const blouson=.018*Math.exp(-blousonD*blousonD);
    const waistTaper=1-.042*(1-torsoU)+.056*smooth(torsoU)+blouson;
    const cz=.28-.14*torsoU;
    const chestDepth=1+.048*Math.sin(torsoU*Math.PI)+blouson*.8;
    v.x*=waistTaper;
    v.z=cz+(v.z-cz)*chestDepth;
    pos.setXYZ(i,v.x,v.y,v.z);
    changed=true;
   }

   // Organic quadriceps, knee taper, and gastrocnemius calf curvature on trousers.
   if(matName==='Trousers'&&v.y>.15&&v.y<.91){
    const legU=clamp((v.y-.16)/.72);
    const calfD=(legU-.34)/.15,kneeD=(legU-.53)/.10,quadD=(legU-.76)/.17;
    const legShape=1+.044*Math.exp(-calfD*calfD)-.024*Math.exp(-kneeD*kneeD)+.032*Math.exp(-quadD*quadD)-.028*(1-smooth(legU/.16));
    const cx=Math.sign(v.x)*.108,cz=.355;
    v.x=cx+(v.x-cx)*legShape;
    v.z=cz+(v.z-cz)*(1+.038*Math.exp(-calfD*calfD)+.026*Math.exp(-quadD*quadD));
    pos.setXYZ(i,v.x,v.y,v.z);
    changed=true;
   }

   // Subtle crown fullness on hair without periodic ripples so pixel texture stays clean.
   if(matName==='Hair'&&v.y>1.63){
    const hu=clamp((v.y-1.63)/.15);
    const swell=1+.018*hu;
    const cz=.082;
    v.x*=swell;
    v.z=cz+(v.z-cz)*swell;
    pos.setXYZ(i,v.x,v.y,v.z);
    changed=true;
   }

   if(v.y<.86||(matName!=='Sweater'&&matName!=='Skin'))continue;
   for(const seg of segments){
    if(seg.fIdx<0||seg.hIdx<0||Math.sign(v.x)!==Math.sign(seg.a.x))continue;
    let uW=0,fW=0,hW=0;
    for(let k=0;k<4;k++){
     const bi=si.getComponent(i,k),bw=sw.getComponent(i,k);
     if(bi===seg.uIdx)uW+=bw;
     else if(bi===seg.fIdx)fW+=bw;
     else if(bi===seg.hIdx)hW+=bw;
    }
    // Smooth shoulder-cap skinning & silhouette: gently share acromion Sweater weights onto Chest
    // and round the outer deltoid/bicep curve without any sharp corner pinch.
    if(matName==='Sweater'&&uW>.15&&seg.uPt){
     if(cIdx>=0&&v.y>1.27&&Math.abs(v.x)<.245){
      const share=.36*smooth((v.y-1.27)/.14)*(1-smooth((Math.abs(v.x)-.175)/.065));
      if(share>.02){
       let moved=0,chestSlot=-1,zeroSlot=-1;
       for(let k=0;k<4;k++){
        const bi=si.getComponent(i,k),bw=sw.getComponent(i,k);
        if(bi===cIdx)chestSlot=k;
        else if(bw<=1e-4&&zeroSlot<0)zeroSlot=k;
        if(bi===seg.uIdx&&bw>0){const take=bw*share;sw.setComponent(i,k,bw-take);moved+=take;}
       }
       if(moved>0){
        if(chestSlot>=0)sw.setComponent(i,chestSlot,sw.getComponent(i,chestSlot)+moved);
        else if(zeroSlot>=0){si.setComponent(i,zeroSlot,cIdx);sw.setComponent(i,zeroSlot,moved);si.needsUpdate=true;}
        else for(let k=0;k<4;k++)if(si.getComponent(i,k)===seg.uIdx){sw.setComponent(i,k,sw.getComponent(i,k)+moved);break;}
        sw.needsUpdate=true;
       }
      }
     }
     const dx=v.x-seg.uPt.x,dy=v.y-seg.uPt.y,dz=v.z-seg.uPt.z;
     const dist=Math.hypot(dx,dy,dz);
     if(dist>.082&&dy>-.03){
      const soft=.082+(dist-.082)*.72;
      const s=soft/dist;
      v.set(seg.uPt.x+dx*s,seg.uPt.y+dy*s*.94,seg.uPt.z+dz*s);
      pos.setXYZ(i,v.x,v.y,v.z);
      changed=true;
     }
    }
    axis.subVectors(seg.b,seg.a);rel.subVectors(v,seg.a);
    const t=rel.dot(axis)/seg.lenSq;
    proj.copy(seg.a).addScaledVector(axis,Math.max(0,Math.min(1.15,t)));
    const radial=v.clone().sub(proj),r=radial.length();
    if(matName==='Sweater'&&(fW+hW>.05||(t>.08&&t<1.22&&r<.13))){
     if(hW>0){
      let merged=false;
      for(let k=0;k<4;k++)if(si.getComponent(i,k)===seg.fIdx&&!merged){sw.setComponent(i,k,sw.getComponent(i,k)+hW);merged=true;}
      for(let k=0;k<4;k++)if(si.getComponent(i,k)===seg.hIdx){if(!merged){si.setComponent(i,k,seg.fIdx);merged=true;}else sw.setComponent(i,k,0);}
      sw.needsUpdate=true;si.needsUpdate=true;
     }
     // Smooth continuous sleeve taper on lower forearm toward rolled wrist cuff (`t = 0.38..0.93`).
     if(t>.38&&t<1.25){
      const tc=Math.min(t,.93),u=clamp((tc-.38)/.55);
      const maxR=.054-.015*smooth(u);
      proj.copy(seg.a).addScaledVector(axis,tc);
      if(r>maxR||t>.93){
       radial.multiplyScalar(r>1e-5?Math.min(1,maxR/r):0);
       pos.setXYZ(i,proj.x+radial.x,proj.y+radial.y,proj.z+radial.z);changed=true;
      }
     }
    }else if(matName==='Skin'&&hW>.2&&t>.82&&t<1.45&&r>.043){
     proj.copy(seg.a).addScaledVector(axis,t);
     radial.copy(v).sub(proj).multiplyScalar(.043/r);
     pos.setXYZ(i,proj.x+radial.x,proj.y+radial.y,proj.z+radial.z);changed=true;
    }
   }
  }

  // Seamlessly lengthen bind-pose humerus & forearm (`armReach > 1`) along the 2-bone arm chain
  // AND update `boneInverses` so runtime reach has zero elbow/wrist seam tear and zero X/Z puffing!
  if(armReach>1.001){
   const k=armReach-1;
   for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i);
    for(const seg of segments){
     if(!seg.uPt||seg.uIdx<0||seg.fIdx<0||seg.hIdx<0||Math.sign(v.x)!==Math.sign(seg.a.x))continue;
     let uW=0,fW=0,hW=0;
     for(let c=0;c<4;c++){
      const bi=si.getComponent(i,c),bw=sw.getComponent(i,c);
      if(bi===seg.uIdx)uW+=bw;
      else if(bi===seg.fIdx)fW+=bw;
      else if(bi===seg.hIdx)hW+=bw;
     }
     const armW=uW+fW+hW;
     if(armW<.001)continue;
     // Segment 1 (`uPt -> a`, humerus) and Segment 2 (`a -> b`, forearm)
     const d1=seg.a.clone().sub(seg.uPt),len1Sq=Math.max(1e-6,d1.lengthSq());
     const d2=seg.b.clone().sub(seg.a),len2Sq=Math.max(1e-6,d2.lengthSq());
     const s1=clamp(v.clone().sub(seg.uPt).dot(d1)/len1Sq,0,1);
     const s2=clamp(v.clone().sub(seg.a).dot(d2)/len2Sq,0,1);
     // Continuous displacement field: 0 at shoulder (`s1=0`), `k*d1` at elbow (`s1=1, s2=0`), `k*(d1+d2)` at wrist (`s2=1`)
     const shiftUpper=d1.clone().multiplyScalar(k*smooth(s1));
     const shiftFore=d1.clone().multiplyScalar(k).addScaledVector(d2,k*s2);
     const shiftHand=d1.clone().add(d2).multiplyScalar(k);
     v.addScaledVector(shiftUpper,uW).addScaledVector(shiftFore,fW).addScaledVector(shiftHand,hW);
     pos.setXYZ(i,v.x,v.y,v.z);
     changed=true;
    }
   }
  }
  if(changed){pos.needsUpdate=true;g.computeVertexNormals();}
 });

 if(armReach>1.001){
  for(const {forearm,hand}of sides){
   forearm.position.multiplyScalar(armReach);
   hand.position.multiplyScalar(armReach);
  }
  actor.updateWorldMatrix(true,true);
  actor.traverse(o=>{
   if(!o.visible||!o.isSkinnedMesh||!o.skeleton)return;
   const actorWorld=actor.matrixWorld;
   for(const {forearm,hand}of sides){
    for(const b of [forearm,hand]){
     const idx=o.skeleton.bones.indexOf(b);
     if(idx>=0)o.skeleton.boneInverses[idx].copy(b.matrixWorld).premultiply(actorWorld.clone().invert()).invert();
    }
   }
  });
 }
}

// Build a smooth closed contoured band around an arbitrary measured perimeter `radiusAt(angle)`
// in upright bind space (`+x` right, `+y` up, `-z` forward), with beveled top/bottom edges.
function buildContouredBand(cx,cy,cz,height,thickness,segs,radiusAt){
 const rows=[
  [-.5*height,-.0012,-.65],
  [-.32*height,thickness,-.18],
  [.32*height,thickness,.18],
  [.5*height,-.0012,.65],
 ];
 const positions=[],normals=[],uvs=[],indices=[];
 for(let r=0;r<rows.length;r++){
  const [dy,dr,ny]=rows[r];
  for(let i=0;i<=segs;i++){
   const u=i/segs,ang=u*Math.PI*2;
   const sinA=Math.sin(ang),cosA=Math.cos(ang);
   const rad=radiusAt(ang)+dr;
   positions.push(cx+sinA*rad,cy+dy,cz+cosA*rad);
   const nr=Math.sqrt(Math.max(.05,1-ny*ny));
   normals.push(sinA*nr,ny,cosA*nr);
   uvs.push(u*4,r/(rows.length-1));
  }
 }
 for(let r=0;r<rows.length-1;r++)for(let i=0;i<segs;i++){
  const a=r*(segs+1)+i,b=a+segs+1;
  indices.push(a,a+1,b,a+1,b+1,b);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
 g.setIndex(indices);
 return g;
}

// Build a curved multi-quad cloth blade (e.g. folded dress-shirt collar wing).
function buildCurvedPatch(gridCols,gridRows,evalPt,flip=false){
 const positions=[],normals=[],uvs=[],indices=[];
 const e=.02;
 for(let r=0;r<=gridRows;r++)for(let c=0;c<=gridCols;c++){
  const u=c/gridCols,v=r/gridRows;
  const p=evalPt(u,v);
  const pu=evalPt(Math.min(1,u+e),v),mu=evalPt(Math.max(0,u-e),v);
  const pv=evalPt(u,Math.min(1,v+e)),mv=evalPt(u,Math.max(0,v-e));
  const ux=pu[0]-mu[0],uy=pu[1]-mu[1],uz=pu[2]-mu[2];
  const vx=pv[0]-mv[0],vy=pv[1]-mv[1],vz=pv[2]-mv[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  if(flip){nx=-nx;ny=-ny;nz=-nz;}
  const len=Math.hypot(nx,ny,nz)||1;
  positions.push(p[0],p[1],p[2]);
  normals.push(nx/len,ny/len,nz/len);
  uvs.push(u,v);
 }
 for(let r=0;r<gridRows;r++)for(let c=0;c<gridCols;c++){
  const a=r*(gridCols+1)+c,b=a+gridCols+1;
  if(flip)indices.push(a,b,a+1,a+1,b,b+1);
  else indices.push(a,a+1,b,a+1,b+1,b);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
 g.setIndex(indices);
 return g;
}

// Physical 3D bone-attached character gear & tailoring measured directly in bind space
// from `JoeSkinnedBody` and transformed via `skeleton.boneInverses[boneIdx]` so every piece
// fits flush at any actor scale or animation pose:
// - Contoured leather work belt + 5 stitched loops + forged brass frame buckle & prong + right-hip whetstone sheath
// - Contoured V-neck ribbed sweater welt + curved open work-shirt collar wings + placket buttons + askew corporate ID badge
// - Rolled ribbed sweater cuffs on both wrists + vintage brass/leather field wristwatch on left wrist
// - Crossed leather boot laces + brass top speed-hooks on both work boots
export function attachJoeDetails(actor,bones,finishOrFactory){
 let skinned=null;
 actor.traverse(o=>{if(!skinned&&o.visible&&o.isSkinnedMesh&&o.geometry?.attributes?.position&&o.skeleton)skinned=o;});
 if(!skinned)return {meshes:[],dispose(){}};

 const createdMaterials=[],detailMeshes=[];
 const makeMat=typeof finishOrFactory==='function'?finishOrFactory:(name,hex)=>{
  const src={name,map:null,color:new THREE.Color(hex)};
  const m=finishOrFactory.material(src);
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.78));');};
  m.customProgramCacheKey=()=>'ug-joe-detail-v2-'+name+'-'+hex.toString(16);
  finishOrFactory.decorate(m);
  createdMaterials.push(m);
  return m;
 };

 const g=skinned.geometry,pos=g.attributes.position,mats=Array.isArray(skinned.material)?skinned.material:[skinned.material];
 const groups=g.groups?.length?g.groups:[{start:0,count:g.index?g.index.count:pos.count,materialIndex:0}];
 const vMat=new Int16Array(pos.count).fill(-1);
 for(const grp of groups){
  const mIdx=grp.materialIndex||0;
  if(g.index){const idx=g.index;for(let k=grp.start;k<grp.start+grp.count;k++)vMat[idx.getX(k)]=mIdx;}
  else for(let k=grp.start;k<grp.start+grp.count;k++)vMat[k]=mIdx;
 }
 const boneInv=name=>{
  const bone=bones.get(name);if(!bone)return null;
  const idx=skinned.skeleton.bones.indexOf(bone);
  return idx>=0?{bone,toBone:skinned.skeleton.boneInverses[idx]}:null;
 };

 // Measure bind-pose waist perimeter strictly from `Trousers` top waistband (`y = 0.945..0.988`)
 // so lowered `Sweater` sleeves in front of the body can never pollute the waist contour!
 const BINS=32,waistBins=new Float32Array(BINS).fill(.132);
 let waistSumX=0,waistSumZ=0,waistCount=0;
 const pt=new THREE.Vector3();
 for(let i=0;i<pos.count;i++){
  const mName=mats[vMat[i]]?.name||'';
  if(mName!=='Trousers')continue;
  pt.fromBufferAttribute(pos,i);
  if(pt.y>=.945&&pt.y<=.988){
   waistSumX+=pt.x;waistSumZ+=pt.z;waistCount++;
  }
 }
 const wCx=waistCount?waistSumX/waistCount:0,wCy=.956,wCz=waistCount?waistSumZ/waistCount:.355;
 for(let i=0;i<pos.count;i++){
  const mName=mats[vMat[i]]?.name||'';
  if(mName!=='Trousers')continue;
  pt.fromBufferAttribute(pos,i);
  if(pt.y>=.940&&pt.y<=.985){
   const dx=pt.x-wCx,dz=pt.z-wCz,ang=(Math.atan2(dx,dz)+Math.PI*2)%(Math.PI*2);
   const bin=Math.min(BINS-1,Math.floor(ang/(Math.PI*2)*BINS));
   waistBins[bin]=Math.max(waistBins[bin],Math.hypot(dx,dz));
  }
 }
 // Smooth angular bins so the contoured belt sits cleanly proud of the sweater hem & trouser waistband.
 const smoothWaist=new Float32Array(BINS);
 for(let b=0;b<BINS;b++){
  smoothWaist[b]=(waistBins[(b+BINS-1)%BINS]*.25+waistBins[b]*.5+waistBins[(b+1)%BINS]*.25)+.011;
 }
 const waistRadiusAt=ang=>{
  const a=((ang%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
  const f=a/(Math.PI*2)*BINS,i0=Math.floor(f)%BINS,i1=(i0+1)%BINS,t=f-Math.floor(f);
  return smoothWaist[i0]*(1-t)+smoothWaist[i1]*t;
 };

 // Helper to sample front-most bind-pose Z near `(tx, ty)` on given material names.
 const frontZAt=(tx,ty,rx,ry,allowed)=>{
  let minZ=Infinity;
  for(let i=0;i<pos.count;i++){
   const mName=mats[vMat[i]]?.name||'';
   if(!allowed.includes(mName))continue;
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   if(Math.abs(x-tx)<=rx&&Math.abs(y-ty)<=ry&&z<.32)minZ=Math.min(minZ,z);
  }
  return Number.isFinite(minZ)?minZ:null;
 };

 const leatherMat=makeMat('BeltLeather',0x271b13);
 const brassMat=makeMat('Brass',0xb29452);
 const collarMat=makeMat('ShirtCollar',0x8b9fab);
 const sweaterRibMat=makeMat('SweaterRib',0x1f3025);
 const badgeCardMat=makeMat('BadgeCard',0xd3cfc0);
 const badgeInkMat=makeMat('BadgeInk',0x1a2621);

 const addPart=(list,geom,toBone)=>{geom.applyMatrix4(toBone);list.push(geom);};
 const addBox=(list,toBone,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>{
  const bg=new THREE.BoxGeometry(w,h,d);
  if(rx)bg.rotateX(rx);if(ry)bg.rotateY(ry);if(rz)bg.rotateZ(rz);
  bg.translate(x,y,z);bg.applyMatrix4(toBone);list.push(bg);
 };
 const addTube=(list,toBone,pts,r,tubularSegs=12,radialSegs=6,closed=false)=>{
  const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),closed,'centripetal');
  const tg=new THREE.TubeGeometry(curve,tubularSegs,r,radialSegs,closed);
  tg.applyMatrix4(toBone);list.push(tg);
 };
 const emitBatches=(bone,batches)=>{
  for(const [mat,parts,label]of batches){
   if(!parts.length)continue;
   const merged=mergeIndexedGeometries(parts);parts.forEach(p=>p.dispose());
   const mesh=new THREE.Mesh(merged,mat);mesh.name=label;mesh.frustumCulled=false;
   bone.add(mesh);detailMeshes.push(mesh);
  }
 };

 // 1. HIPS: Contoured Leather Work Belt + 5 Belt Loops + Brass Frame Buckle + Right-Hip Whetstone Sheath
 const hipsInfo=boneInv('Hips');
 if(hipsInfo){
  const {bone:hips,toBone}=hipsInfo;
  const leatherParts=[],brassParts=[],stoneParts=[];
  addPart(leatherParts,buildContouredBand(wCx,wCy,wCz,.038,.0065,32,waistRadiusAt),toBone);

  // 5 stitched belt loops around the waist perimeter
  for(const loopAng of [Math.PI-.44,Math.PI+.44,Math.PI-1.66,Math.PI+1.66,0]){
   const r=waistRadiusAt(loopAng)+.0075;
   const lx=wCx+Math.sin(loopAng)*r,lz=wCz+Math.cos(loopAng)*r;
   addBox(leatherParts,toBone,.014,.048,.010,lx,wCy,lz,0,loopAng,0);
  }

  // Front forged brass frame buckle (`ang = Math.PI` -> `-z` forward face)
  const frontR=waistRadiusAt(Math.PI)+.0075,bz=wCz-frontR;
  addBox(brassParts,toBone,.050,.0085,.011,wCx,wCy+.020,bz);
  addBox(brassParts,toBone,.050,.0085,.011,wCx,wCy-.020,bz);
  addBox(brassParts,toBone,.0085,.046,.011,wCx-.021,wCy,bz);
  addBox(brassParts,toBone,.0085,.046,.011,wCx+.021,wCy,bz);
  addBox(brassParts,toBone,.006,.042,.009,wCx+.003,wCy,bz+.001);
  // Brass prong & tucked leather belt end
  addBox(brassParts,toBone,.024,.0055,.008,wCx-.009,wCy+.001,bz-.004,0,.12,.06);
  addBox(leatherParts,toBone,.034,.032,.008,wCx-.042,wCy,bz+.003,0,-.22,0);

  // Right-hip stitched leather whetstone / tool holster (`+x` side, `ang = Math.PI * 0.56`)
  const hAng=Math.PI*.56,hR=waistRadiusAt(hAng)+.018;
  const hx=wCx+Math.sin(hAng)*hR,hz=wCz+Math.cos(hAng)*hR;
  const pouch=new THREE.CylinderGeometry(.024,.019,.112,10);
  pouch.scale(1.18,1,.76);pouch.rotateZ(-.11);pouch.rotateX(.10);
  pouch.translate(hx,wCy-.036,hz);addPart(leatherParts,pouch,toBone);
  // Molded top collar & retention strap + brass snap stud + grey whetstone protruding from sheath
  addBox(leatherParts,toBone,.032,.028,.042,hx-.002,wCy+.016,hz-.002,.10,0,-.11);
  addBox(brassParts,toBone,.009,.009,.009,hx+.015,wCy+.013,hz-.004);
  const stone=new THREE.CylinderGeometry(.012,.013,.046,8);
  stone.scale(.72,1,1.15);stone.rotateZ(-.11);stone.rotateX(.10);
  stone.translate(hx+.004,wCy+.038,hz-.005);addPart(stoneParts,stone,toBone);

  emitBatches(hips,[
   [leatherMat,leatherParts,'Joe belt leather'],
   [brassMat,brassParts,'Joe belt brass'],
   [badgeCardMat,stoneParts,'Joe whetstone'],
  ]);
 }

 // 2. CHEST: Contoured V-Neck Ribbed Welt, Curved Shirt Collar Wings, Placket Buttons & Corporate ID Badge
 const chestInfo=boneInv('Chest');
 if(chestInfo){
  const {bone:chest,toBone}=chestInfo;
  const collarParts=[],ribParts=[],badgeCardParts=[],badgeInkParts=[],brassParts=[];

  // Measure chest & collar front Z along the V-neck so every element hugs the sweater/shirt cleanly
  const zNeckSide=frontZAt(.062,1.415,.025,.025,['Sweater','Collar'])??.055;
  const zNeckMid=frontZAt(0,1.355,.028,.025,['Collar','Sweater'])??.042;
  const zVTip=frontZAt(0,1.285,.028,.025,['Sweater','Collar'])??.058;

  // Contoured V-neck ribbed sweater trim tube
  const vNeckPts=[
   [-.074,1.432,zNeckSide+.032],
   [-.056,1.392,zNeckSide+.002],
   [-.028,1.335,(zNeckMid+zVTip)*.5-.003],
   [0,1.286,zVTip-.004],
   [.028,1.335,(zNeckMid+zVTip)*.5-.003],
   [.056,1.392,zNeckSide+.002],
   [.074,1.432,zNeckSide+.032],
  ];
  addTube(ribParts,toBone,vNeckPts,.0068,18,6,false);

  // Curved folded dress-shirt collar wings framing the V-neck
  for(const side of [-1,1]){
   const wing=buildCurvedPatch(6,4,(u,v)=>{
    // u: 0 (rear/upper neck stand) -> 1 (front collar point tip)
    // v: 0 (inner neck fold crease) -> 1 (outer turned-down collar leaf edge)
    const x=side*(.052-.018*u+.019*v*(1-.25*u));
    const y=1.438-.048*u-.028*v*(.55+.45*u)+.006*Math.sin(u*Math.PI);
    const zBase=zNeckSide+.024-.030*u;
    const z=zBase-.009*v-.005*Math.sin(u*Math.PI);
    return [x,y,z];
   },side<0);
   addPart(collarParts,wing,toBone);
  }

  // Two small horn work-shirt placket buttons inside the V-neck opening
  for(const by of [1.362,1.322]){
   const bz=(frontZAt(0,by,.024,.018,['Collar','Skin','Sweater'])??zNeckMid)-.0035;
   const btn=new THREE.CylinderGeometry(.0048,.0048,.003,8);
   btn.rotateX(Math.PI/2-.18);btn.translate(0,by,bz);
   addPart(badgeCardParts,btn,toBone);
  }

  // Clipped corporate ID badge on left sweater chest (`-x` is Joe's left)
  const bx=-.078,by=1.242;
  const bz=(frontZAt(bx,by,.028,.028,['Sweater'])??.076)-.0055;
  const tiltX=-.16,tiltY=-.18,tiltZ=.095;
  const placeOnBadge=(parts,w,h,d,ox,oy,oz)=>{
   const bg=new THREE.BoxGeometry(w,h,d);
   bg.translate(ox,oy,oz);
   bg.rotateZ(tiltZ);bg.rotateY(tiltY);bg.rotateX(tiltX);
   bg.translate(bx,by,bz);
   bg.applyMatrix4(toBone);parts.push(bg);
  };
  // Slate holder backing + cream laminated badge face + green header stripe + photo silhouette + text lines + brass clip
  placeOnBadge(badgeInkParts,.040,.056,.0035,0,0,.0015);
  placeOnBadge(badgeCardParts,.036,.052,.0032,0,-.0005,-.0008);
  placeOnBadge(sweaterRibPartsOrInk(ribParts),.035,.010,.0025,0,.019,-.0022);
  placeOnBadge(badgeInkParts,.013,.015,.0025,-.008,.003,-.0022);
  placeOnBadge(badgeInkParts,.015,.0035,.0025,.008,.007,-.0022);
  placeOnBadge(badgeInkParts,.015,.0030,.0025,.008,.001,-.0022);
  placeOnBadge(badgeInkParts,.028,.0028,.0025,0,-.014,-.0022);
  placeOnBadge(brassParts,.010,.016,.0065,0,.030,-.001);

  emitBatches(chest,[
   [collarMat,collarParts,'Joe shirt collar'],
   [sweaterRibMat,ribParts,'Joe vneck rib'],
   [badgeCardMat,badgeCardParts,'Joe ID badge'],
   [badgeInkMat,badgeInkParts,'Joe badge ink'],
   [brassMat,brassParts,'Joe badge clip'],
  ]);
 }

 // 3. FOREARMS: Rolled Ribbed Sweater Cuffs + Left-Wrist Groundskeeper Field Watch
 for(const side of ['L','R']){
  const fInfo=boneInv('Forearm'+side),hand=bones.get('Hand'+side);
  if(!fInfo||!hand)continue;
  const {bone:forearm,toBone}=fInfo;
  // In Forearm local space, `(0, 0, 0)` is the elbow and `hand.position` is the exact bind-pose wrist!
  const wristY=Math.max(.22,hand.position.y);
  const cuffParts=[];
  const cuff=new THREE.TorusGeometry(.0395,.0075,7,16);
  cuff.rotateX(Math.PI/2);cuff.scale(1.04,1,.92);
  cuff.translate(0,wristY*.895,.002);
  cuffParts.push(cuff);
  const cuffRidge=new THREE.TorusGeometry(.0385,.0048,6,16);
  cuffRidge.rotateX(Math.PI/2);cuffRidge.scale(1.04,1,.92);
  cuffRidge.translate(0,wristY*.855,.002);
  cuffParts.push(cuffRidge);
  emitBatches(forearm,[[sweaterRibMat,cuffParts,'Joe cuff '+side]]);

  if(side==='L'){
   const watchStrap=[],watchCase=[],watchDial=[];
   const wy=wristY*.962;
   const strap=new THREE.CylinderGeometry(.0365,.0375,.015,16,1,true);
   strap.scale(1.05,1,.88);strap.translate(0,wy,0);
   // Solid thin leather band torus for clean two-sided silhouette
   const band=new THREE.TorusGeometry(.0355,.0042,6,16);
   band.rotateX(Math.PI/2);band.scale(1.06,1,.88);band.translate(0,wy,.001);
   strap.dispose();watchStrap.push(band);

   // Watch bezel & cream dial on dorsal top-outer wrist (`+z` is dorsal up, `-x` is outer left in ForearmL)
   const bezel=new THREE.CylinderGeometry(.0135,.0145,.0065,12);
   bezel.rotateX(Math.PI/2);bezel.rotateY(-.22);bezel.translate(-.008,wy,.0345);
   watchCase.push(bezel);
   const dial=new THREE.CylinderGeometry(.0105,.0105,.0025,12);
   dial.rotateX(Math.PI/2);dial.rotateY(-.22);dial.translate(-.0088,wy,.0378);
   watchDial.push(dial);

   emitBatches(forearm,[
    [leatherMat,watchStrap,'Joe watch strap'],
    [brassMat,watchCase,'Joe watch case'],
    [badgeCardMat,watchDial,'Joe watch dial'],
   ]);
  }
 }

 // 4. BOOTS: Crossed Leather Boot Laces & Brass Speed-Hooks on `FootL` and `FootR` (strictly above y = 0.065m in bind space)
 for(const [side,sign]of [['L',-1],['R',1]]){
  const footInfo=boneInv('Foot'+side);
  if(!footInfo)continue;
  const {bone:foot,toBone}=footInfo;
  // Measure instep front Z (`Seam` tongue area) in bind space at `y = 0.075..0.120`
  let cx=sign*.11,sumX=0,nX=0;
  for(let i=0;i<pos.count;i++){
   if(mats[vMat[i]]?.name!=='Seam')continue;
   const x=pos.getX(i),y=pos.getY(i);
   if(Math.sign(x)===sign&&y>=.075&&y<=.120){sumX+=x;nX++;}
  }
  if(nX>0)cx=sumX/nX;
  const laceParts=[],hookParts=[];
  for(let r=0;r<4;r++){
   const ly=.076+r*.0125;
   const lz=(frontZAt(cx,ly,.035,.010,['Seam','Leather'])??.268)-.003;
   const slant=(r%2===0?1:-1)*.0045;
   addTube(laceParts,toBone,[
    [cx-.018,ly-slant,lz+.005],
    [cx,ly,lz-.0025],
    [cx+.018,ly+slant,lz+.005],
   ],.0024,6,5,false);
   if(r>=2){
    for(const hs of [-1,1]){
     const hk=new THREE.SphereGeometry(.0032,6,5);
     hk.translate(cx+hs*.019,ly,lz+.005);
     addPart(hookParts,hk,toBone);
    }
   }
  }
  emitBatches(foot,[
   [leatherMat,laceParts,'Joe boot laces '+side],
   [brassMat,hookParts,'Joe boot hooks '+side],
  ]);
 }

 return {
  meshes:detailMeshes,
  dispose(){
   for(const m of detailMeshes){m.geometry.dispose();m.removeFromParent();}
   for(const m of createdMaterials)m.dispose();
  }
 };
}

function sweaterRibPartsOrInk(parts){return parts;}

// Heavy front door-kick animation for Joe's dramatic doorway breach (`phase === 'enter'`, `age: 0..0.52s`).
// At age = 0 (exact moment the steel door explodes open), Joe's right boot is extended high at latch
// height driving the door outward while his torso counter-leans back and the scythe is braced across his chest;
// over 0.14..0.52s he stomps his boot forcefully onto the wet stone threshold and flows cleanly into his stalk stride.
export function computeDoorKickPose(joe){
 if(joe.phase!=='enter'||joe.age<0||joe.age>=.52)return null;
 const u=clamp(joe.age/.52);
 const tail=1-smooth((u-.72)/.28);
 const thrust=(u<.13?smooth(u/.13):(1-smooth((u-.13)/.32)))*tail;
 const stomp=(u>.13?Math.sin(clamp((u-.13)/.38)*Math.PI):0)*tail;
 const settle=smooth((u-.34)/.66);
 return {
  active:true,
  u,
  thrust,
  kickLift:.84*thrust+.055*stomp,
  kickForward:.66*thrust+.20*(1-settle)*smooth(u/.22)*tail,
  kickSide:.04*thrust,
  kickFootPitch:-1.08*thrust+.16*stomp,
  hipDrop:.062*thrust+.040*stomp,
  hipBack:.135*thrust-.045*stomp,
  hipYaw:-.22*thrust*(1-settle),
  spinePitch:-.21*thrust+.13*stomp*(1-settle*.5),
  chestPitch:-.13*thrust+.10*stomp,
  chestYaw:.25*thrust*(1-settle),
  chestRoll:-.08*thrust,
  headPitch:.18*thrust-.07*stomp,
  toolLift:.16*thrust,
  toolPitch:.28*thrust,
  toolAngle:-.18*thrust,
 };
}
