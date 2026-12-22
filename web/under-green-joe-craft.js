import * as THREE from './vendor/three/three.module.js';
import {mergeIndexedGeometries} from './indexed-geometry.js';
import {joeGarmentFinish} from './final-cut-joe-garments.js';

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
  const colAttr=g.attributes.color;
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i);
   const matName=mats[vMat[i]]?.name||'';

   // Sculptural facial bone structure (brow, cheekbones, jawline) & seamless 3D ears on the unmasked side-head skin.
   if(matName==='Face'&&v.y>1.465&&v.y<1.76){
    const faceMask=colAttr?colAttr.getX(i):0;
    const unmasked=1-smooth(faceMask/.22);
    // Subtle brow arch, nasal bridge/tip relief & malar cheekbone volume (pure Z/X normal relief; UVs remain 100% untouched)
    const browY=(v.y-1.636)/.017,browX=Math.abs(v.x)/.058;
    const brow=v.z<.045&&browX<1.35?-.0048*Math.exp(-browY*browY)*Math.exp(-browX*browX*.55):0;
    const noseBridgeY=(v.y-1.608)/.028,noseTipY=(v.y-1.584)/.014,noseX=v.x/.0145;
    const nose=v.z<.032?(-.0046*Math.exp(-noseBridgeY*noseBridgeY)-.0038*Math.exp(-noseTipY*noseTipY))*Math.exp(-noseX*noseX):0;
    const foldY=(v.y-1.556)/.026,foldX=(Math.abs(v.x)-.029-.012*clamp((1.58-v.y)/.05))/.0085;
    const nasolabial=v.z<.035?.0018*Math.exp(-foldY*foldY)*Math.exp(-foldX*foldX):0;
    const malarY=(v.y-1.588)/.022,malarX=(Math.abs(v.x)-.056)/.024;
    const malar=v.z<.065?.0036*Math.exp(-malarY*malarY)*Math.exp(-malarX*malarX):0;
    // Defined mandible / jaw angle, chin projection & front neck tendons
    const jawY=(v.y-1.522)/.028,jawZ=(v.z-.062)/.045;
    const jawWidth=1+.036*Math.exp(-jawY*jawY)*Math.exp(-jawZ*jawZ);
    const chinY=(v.y-1.504)/.018,chinX=v.x/.026;
    const chin=v.z<.035?(-.0038+.0011*Math.exp(-Math.pow(v.x/.0055,2)))*Math.exp(-chinY*chinY)*Math.exp(-chinX*chinX):0;
    const neckY=(v.y-1.476)/.022,scmX=(Math.abs(v.x)-.024)/.009;
    const neckRelief=v.y<1.50&&v.z<.055?-.0022*Math.exp(-neckY*neckY)*(Math.exp(-Math.pow(v.x/.009,2))+.75*Math.exp(-scmX*scmX)):0;
    // Seamless 3D anatomical auricle (outer ear helix + tragus + antihelix + inner concha hollow) on unmasked temple skin
    let earOut=0,earBack=0;
    if(unmasked>.01&&Math.abs(v.x)>.068&&v.y>1.546&&v.y<1.628&&v.z>.068&&v.z<.138){
     const ey=(v.y-1.588)/.034,ez=(v.z-.102)/.024;
     const r2=ey*ey+ez*ez;
     if(r2<1.35){
      const rim=Math.exp(-Math.pow(Math.sqrt(r2)-.74,2)/.095);
      const antihelix=ez>-.15?Math.exp(-Math.pow(Math.sqrt(r2)-.42,2)/.055):0;
      const tragus=ez<-.25&&Math.abs(ey)<.35?Math.exp(-Math.pow(ez+.48,2)/.08)*Math.exp(-ey*ey/.12):0;
      const concha=Math.exp(-r2/.20);
      const lobe=ey<-.45?Math.exp(-Math.pow(ey+.72,2)/.08)*Math.exp(-ez*ez/.45):0;
      earOut=unmasked*(.0132*rim+.0032*antihelix+.0036*tragus-.0038*concha+.0068*lobe+.0045*Math.exp(-r2/.85));
      earBack=unmasked*(.0045*rim*Math.max(0,ez));
     }
    }
    v.x=v.x*jawWidth+Math.sign(v.x)*(earOut+malar*.68);
    v.z+=brow+nose+nasolabial+chin+neckRelief-malar*.45+earBack;
    pos.setXYZ(i,v.x,v.y,v.z);
    changed=true;
   }

   // Natural athletic upper-body V-taper, pectoral/ribcage depth, posterior scapula/spine relief,
   // sloped trapezius ramp, and subtle sweater blouson fold over the leather belt.
   if(matName==='Sweater'&&v.y>.955&&v.y<1.47&&Math.abs(v.x)<.255){
    const torsoU=clamp((v.y-.975)/.44);
    const blousonD=(v.y-1.005)/.028;
    const blouson=.019*Math.exp(-blousonD*blousonD);
    const trapRamp=v.y>1.36?.014*smooth((v.y-1.36)/.10)*(1-smooth((Math.abs(v.x)-.08)/.13)):0;
    const waistTaper=1-.044*(1-torsoU)+.060*smooth(torsoU)+blouson;
    const cz=.28-.14*torsoU;
    const chestDepth=1+.052*Math.sin(torsoU*Math.PI)+blouson*.82;
    // Upper-back shoulder blades (scapulae) & central thoracic spinal furrow (`v.z > cz`)
    let backRelief=0;
    if(v.z>cz+.03&&v.y>1.08&&v.y<1.41){
     const scapY=(v.y-1.275)/.085,scapX=(Math.abs(v.x)-.082)/.048;
     const spineFurrow=Math.exp(-Math.pow(v.x/.022,2))*smooth((v.y-1.08)/.08)*(1-smooth((v.y-1.37)/.05));
     backRelief=.011*Math.exp(-scapY*scapY)*Math.exp(-scapX*scapX)-.0065*spineFurrow;
    }
    // Front pectoral definition & subtle sternum valley (`v.z < cz`)
    let frontRelief=0;
    if(v.z<cz-.03&&v.y>1.16&&v.y<1.36){
     const pecY=(v.y-1.255)/.062,pecX=(Math.abs(v.x)-.068)/.046;
     const sternum=Math.exp(-Math.pow(v.x/.018,2));
     frontRelief=-.0085*Math.exp(-pecY*pecY)*Math.exp(-pecX*pecX)+.0038*sternum*Math.exp(-pecY*pecY);
    }
    v.x*=waistTaper;
    v.y+=trapRamp;
    v.z=cz+(v.z-cz)*chestDepth+backRelief+frontRelief;
    pos.setXYZ(i,v.x,v.y,v.z);
    changed=true;
   }

   // Organic quadriceps, articulated kneecap & popliteal hollow, gastrocnemius calf, and boot-top trouser cuff break.
   if(matName==='Trousers'&&v.y>.15&&v.y<.93){
    const legU=clamp((v.y-.16)/.74);
    const calfD=(legU-.34)/.15,kneeD=(legU-.53)/.10,quadD=(legU-.76)/.17,gluteD=(legU-.92)/.11;
    const bootBreakD=(v.y-.188)/.022;
    const bootBreak=.011*Math.exp(-bootBreakD*bootBreakD);
    const legShape=1+.048*Math.exp(-calfD*calfD)-.026*Math.exp(-kneeD*kneeD)+.036*Math.exp(-quadD*quadD)-.028*(1-smooth(legU/.15));
    const cx=Math.sign(v.x)*.108,cz=.355;
    const isRear=v.z>cz;
    const kneeCap=!isRear?.0075*Math.exp(-kneeD*kneeD)*Math.exp(-Math.pow((Math.abs(v.x)-.108)/.035,2)):0;
    const kneeHollow=isRear?-.0085*Math.exp(-kneeD*kneeD):0;
    const glute=isRear?.012*Math.exp(-gluteD*gluteD):0;
    v.x=cx+(v.x-cx)*legShape+Math.sign(v.x)*bootBreak*.65;
    v.z=cz+(v.z-cz)*(1+.042*Math.exp(-calfD*calfD)+.030*Math.exp(-quadD*quadD))-kneeCap+kneeHollow+glute+(v.z<cz?-bootBreak*.55:bootBreak*.45);
    pos.setXYZ(i,v.x,v.y,v.z);
    changed=true;
   }

   // Structured reinforced work-boot toe cap dome, Goodyear welt lip & heel counter (strictly above `y = 0.048` so ground soles stay exact).
   if((matName==='Leather'||matName==='Seam')&&v.y>.048&&v.y<.148){
    let bootChanged=false;
    const toeZ=clamp((.245-v.z)/.075);
    if(toeZ>0&&v.y<.098){
     const dome=Math.sin(toeZ*Math.PI)*.0058*smooth((v.y-.048)/.022);
     v.y+=dome;
     v.z-=dome*.36;
     bootChanged=true;
    }
    const heelCup=v.z>.415&&v.y>.054&&v.y<.126?Math.sin(clamp((v.y-.054)/.072)*Math.PI)*.0032*smooth((v.z-.415)/.03):0;
    const weltLip=Math.exp(-Math.pow((v.y-.056)/.0065,2))*.0022;
    if(heelCup>0||weltLip>.0003){
     const footCx=Math.sign(v.x)*.108;
     v.x+=Math.sign(v.x-footCx)*weltLip;
     v.z+=heelCup+(v.z>.33?weltLip:-weltLip);
     bootChanged=true;
    }
    if(bootChanged){pos.setXYZ(i,v.x,v.y,v.z);changed=true;}
   }

   // Sculpted dorsal metacarpal knuckle ridges & thumb thenar muscle belly on Joe's hands.
   if(matName==='Skin'&&v.y>.93&&v.y<1.16&&Math.abs(v.x)>.14&&v.z<-.055){
    const knuckBand=Math.exp(-Math.pow((v.z+.092)/.014,2))*Math.exp(-Math.pow((v.y-1.035)/.045,2));
    const metacarpal=(.5+.5*Math.cos(v.x/.0042))*knuckBand*.0024;
    const thenar=Math.exp(-Math.pow((Math.abs(v.x)-.175)/.022,2))*Math.exp(-Math.pow((v.z+.076)/.018,2))*.0028;
    if(metacarpal+thenar>.0002){
     v.y+=metacarpal;
     v.x-=Math.sign(v.x)*thenar;
     pos.setXYZ(i,v.x,v.y,v.z);
     changed=true;
    }
   }

   // Crown fullness, brow sweep & natural tapered barbered nape neckline on the back of the head.
   if(matName==='Hair'&&v.y>1.60){
    const hu=clamp((v.y-1.62)/.16);
    const swell=1+.022*hu+.008*Math.sin(hu*Math.PI);
    const browSweep=v.z<.03&&v.y<1.69?-.0045*smooth((1.69-v.y)/.06):0;
    const napeMask=v.z>.135&&v.y<1.665&&Math.abs(v.x)<.088?(1-smooth((v.y-1.615)/.048))*smooth((v.z-.135)/.045)*(1-Math.pow(v.x/.088,2)):0;
    const cz=.082;
    v.x*=swell*(1-.04*napeMask);
    v.y-=.026*napeMask;
    v.z=cz+(v.z-cz)*swell+browSweep-.006*napeMask;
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
    // Natural sloped human clavicles/trapezius/deltoid cap: share upper-acromion weights onto Chest out to |x|=0.305
    // so raising the arms forward never hinges a boxy "shoulder pad" hump above the collarbone!
    if(matName==='Sweater'&&uW>.08&&seg.uPt){
     if(cIdx>=0&&v.y>1.25&&Math.abs(v.x)<.308){
      const topBias=smooth((v.y-1.26)/.15);
      const xFade=1-smooth((Math.abs(v.x)-.205)/.098);
      const share=.62*topBias*xFade;
      if(share>.015){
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
     // Slope outer shoulder acromion smoothly downward & round the deltoid cap
     if(v.y>1.24&&Math.abs(v.x)>.185){
      const slope=smooth((v.y-1.24)/.13)*smooth((Math.abs(v.x)-.185)/.095);
      v.y-=.028*slope;
     }
     const dx=v.x-seg.uPt.x,dy=v.y-seg.uPt.y,dz=v.z-seg.uPt.z;
     const dist=Math.hypot(dx,dy,dz);
     if(dist>.074&&dy>-.035){
      const soft=.074+(dist-.074)*.62;
      const s=soft/dist;
      v.set(seg.uPt.x+dx*s,seg.uPt.y+dy*s*.86,seg.uPt.z+dz*s);
      pos.setXYZ(i,v.x,v.y,v.z);
      changed=true;
     }else pos.setXYZ(i,v.x,v.y,v.z);
     // Athletic bicep/tricep muscle belly along mid-humerus (`uPt -> a`)
     const hAxis=seg.a.clone().sub(seg.uPt),hLenSq=Math.max(1e-6,hAxis.lengthSq());
     const hs=clamp(v.clone().sub(seg.uPt).dot(hAxis)/hLenSq,0,1);
     if(hs>.18&&hs<.88){
      const hProj=seg.uPt.clone().addScaledVector(hAxis,hs);
      const hRad=v.clone().sub(hProj),hr=hRad.length();
      if(hr>.015&&hr<.085){
       const bicep=1+.055*Math.sin((hs-.18)/.70*Math.PI)*uW;
       v.copy(hProj).addScaledVector(hRad,bicep);
       pos.setXYZ(i,v.x,v.y,v.z);
       changed=true;
      }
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
     // Brachioradialis upper-forearm fullness (`t = 0.08..0.38`) tapering smoothly into rolled wrist cuff (`t = 0.38..0.93`).
     if(t>.08&&t<=.38&&r>.015&&r<.075){
      const swell=1+.042*Math.sin((t-.08)/.30*Math.PI)*Math.min(1,fW+hW+.2);
      pos.setXYZ(i,proj.x+radial.x*swell,proj.y+radial.y*swell,proj.z+radial.z*swell);
      changed=true;
     }else if(t>.38&&t<1.25){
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
export function attachJoeDetails(actor,bones,finishOrFactory,{gloves=false}={}){
 let skinned=null;
 actor.traverse(o=>{if(!skinned&&o.visible&&o.isSkinnedMesh&&o.geometry?.attributes?.position&&o.skeleton)skinned=o;});
 if(!skinned)return {meshes:[],dispose(){}};

 const createdMaterials=[],detailMeshes=[];
 const makeMat=typeof finishOrFactory==='function'?finishOrFactory:(name,hex)=>{
  const src={name,map:null,color:new THREE.Color(hex)};
  const m=finishOrFactory.material(src);
  const garment=joeGarmentFinish(name,{gloves:false});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.78));');};
  m.customProgramCacheKey=()=>'ug-joe-detail-v3-'+(garment?name:'plain');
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
  return idx>=0?{bone,idx,toBone:skinned.skeleton.boneInverses[idx]}:null;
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
 const frontZAt=(tx,ty,rx,ry,allowed,maxZ=.32)=>{
  let minZ=Infinity;
  for(let i=0;i<pos.count;i++){
   const mName=mats[vMat[i]]?.name||'';
   if(!allowed.includes(mName))continue;
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   if(Math.abs(x-tx)<=rx&&Math.abs(y-ty)<=ry&&z<maxZ)minZ=Math.min(minZ,z);
  }
  return Number.isFinite(minZ)?minZ:null;
 };
 const outerXAt=(sign,ty,ry,rz,cz,allowed)=>{
  let best=0,found=false;
  for(let i=0;i<pos.count;i++){
   const mName=mats[vMat[i]]?.name||'';
   if(!allowed.includes(mName))continue;
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   if(Math.sign(x)===sign&&Math.abs(y-ty)<=ry&&Math.abs(z-cz)<=rz){
    if(!found||Math.abs(x)>Math.abs(best)){best=x;found=true;}
   }
  }
  return found?best:null;
 };

 const leatherMat=makeMat('BeltLeather',0x271b13);
 const gloveTanMat=makeMat('GloveLeather',0x57442d);
 const brassMat=makeMat('Brass',0xb29452);
 const collarMat=makeMat('ShirtCollar',0x8b9fab);
 const sweaterRibMat=makeMat('SweaterRib',0x1f3025);
 const trouserPatchMat=makeMat('TrouserPatch',0x222a27);
 const hairLockMat=makeMat('HairLock',0x25201b);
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
 const materialBuckets=new Map();
 const fromBoneCache=new Map();
 const getFromBone=bone=>{
  const idx=skinned.skeleton.bones.indexOf(bone);
  if(idx<0)return null;
  if(!fromBoneCache.has(idx)){
   const m=new THREE.Matrix4().multiplyMatrices(skinned.skeleton.boneInverses[idx],skinned.bindMatrix).invert();
   fromBoneCache.set(idx,{idx,matrix:m});
  }
  return fromBoneCache.get(idx);
 };
 const emitBatches=(bone,batches)=>{
  const entry=getFromBone(bone);
  if(!entry)return;
  const {idx,matrix:fromBone}=entry;
  for(const [mat,parts]of batches){
   if(!parts.length)continue;
   let bucket=materialBuckets.get(mat);
   if(!bucket){bucket=[];materialBuckets.set(mat,bucket);}
   for(const p of parts){
    p.applyMatrix4(fromBone);
    const vCount=p.attributes.position.count;
    if(!p.attributes.uv)p.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(vCount*2),2));
    const si=new Uint16Array(vCount*4),sw=new Float32Array(vCount*4);
    for(let i=0;i<vCount;i++){si[i*4]=idx;sw[i*4]=1;}
    p.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));
    p.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
    bucket.push(p);
   }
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
  // Brass prong, punched belt eyelets & tucked leather belt end
  addBox(brassParts,toBone,.024,.0055,.008,wCx-.009,wCy+.001,bz-.004,0,.12,.06);
  addBox(leatherParts,toBone,.038,.032,.008,wCx-.044,wCy,bz+.003,0,-.22,0);
  for(let hole=0;hole<3;hole++){
   const eyelet=new THREE.CylinderGeometry(.0024,.0024,.009,6);
   eyelet.rotateX(Math.PI/2);eyelet.translate(wCx+.034+hole*.012,wCy,bz+.003+hole*.002);
   addPart(brassParts,eyelet,toBone);
  }

  // Right-hip stitched leather whetstone / tool holster (`+x` side, `ang = Math.PI * 0.56`)
  const hAng=Math.PI*.56,hR=waistRadiusAt(hAng)+.018;
  const hx=wCx+Math.sin(hAng)*hR,hz=wCz+Math.cos(hAng)*hR;
  const pouch=new THREE.CylinderGeometry(.024,.019,.112,10);
  pouch.scale(1.18,1,.76);pouch.rotateZ(-.11);pouch.rotateX(.10);
  pouch.translate(hx,wCy-.036,hz);addPart(leatherParts,pouch,toBone);
  // Molded top collar, retention strap, twin brass rivets + grooved whetstone handle protruding from sheath
  addBox(leatherParts,toBone,.032,.028,.042,hx-.002,wCy+.016,hz-.002,.10,0,-.11);
  addBox(leatherParts,toBone,.012,.052,.010,hx-.008,wCy+.002,hz-.016,.08,0,-.11);
  addBox(brassParts,toBone,.009,.009,.009,hx+.015,wCy+.013,hz-.004);
  for(const ry of [-.012,.016]){
   const riv=new THREE.CylinderGeometry(.0028,.0028,.006,6);
   riv.rotateZ(Math.PI/2);riv.translate(hx+.018,wCy+ry,hz+.006);
   addPart(brassParts,riv,toBone);
  }
  const stone=new THREE.CylinderGeometry(.012,.013,.050,8);
  stone.scale(.72,1,1.15);stone.rotateZ(-.11);stone.rotateX(.10);
  stone.translate(hx+.004,wCy+.040,hz-.005);addPart(stoneParts,stone,toBone);
  addBox(brassParts,toBone,.016,.005,.020,hx+.007,wCy+.062,hz-.007,.10,0,-.11);

  // Left-rear belt-clipped heavy-duty Estate Two-Way Radio + whip antenna (`ang = -Math.PI * 0.24`)
  const radioParts=[],radioGrilleParts=[];
  const rAng=-Math.PI*.24,rR=waistRadiusAt(rAng)+.021;
  const rx=wCx+Math.sin(rAng)*rR,rz=wCz+Math.cos(rAng)*rR;
  addBox(radioParts,toBone,.050,.086,.028,rx,wCy-.022,rz,-.06,rAng,.05);
  addBox(leatherParts,toBone,.054,.048,.031,rx,wCy-.038,rz,-.06,rAng,.05);
  addBox(brassParts,toBone,.014,.044,.010,rx-Math.sin(rAng)*.012,wCy+.002,rz-Math.cos(rAng)*.012,-.06,rAng,.05);
  for(let gRow=0;gRow<3;gRow++){
   addBox(radioGrilleParts,toBone,.034,.0035,.004,rx+Math.sin(rAng)*.014,wCy-.004-gRow*.0075,rz+Math.cos(rAng)*.014,-.06,rAng,.05);
  }
  for(const [kxOff,kr,kh]of [[-.013,.0052,.012],[.003,.0042,.009]]){
   const knob=new THREE.CylinderGeometry(kr,kr*.9,kh,8);
   knob.translate(rx+Math.cos(rAng)*kxOff,wCy+.026,rz-Math.sin(rAng)*kxOff);
   addPart(brassParts,knob,toBone);
  }
  const ant=new THREE.CylinderGeometry(.0022,.0036,.115,6);
  ant.rotateZ(.10);ant.rotateX(-.12);
  ant.translate(rx+Math.cos(rAng)*.016,wCy+.076,rz-Math.sin(rAng)*.016-.006);
  addPart(radioParts,ant,toBone);

  // Right-hip belt-tucked groundskeeper wiping rag & brass pocket-knife clip beside holster (`ang = Math.PI * 0.68`)
  const ragAng=Math.PI*.68,ragR=waistRadiusAt(ragAng)+.024;
  const gx=wCx+Math.sin(ragAng)*ragR,gz=wCz+Math.cos(ragAng)*ragR;
  const rag=buildCurvedPatch(5,6,(u,v)=>{
   const spread=(u-.5)*(.028+.016*v);
   const flare=.016*v+.006*Math.sin(v*Math.PI)+.004*Math.sin(u*Math.PI*2)*v;
   const localX=Math.cos(ragAng)*spread+Math.sin(ragAng)*flare;
   const localZ=-Math.sin(ragAng)*spread+Math.cos(ragAng)*flare;
   return [gx+localX,wCy-.008-.076*v,gz+localZ];
  });
  addPart(stoneParts,rag,toBone);
  addBox(brassParts,toBone,.0085,.030,.007,gx+Math.cos(ragAng)*.022,wCy-.016,gz-Math.sin(ragAng)*.022,0,ragAng,-.08);

  // Left-hip brass groundskeeper keyring + 3 notched locker/gate master keys (`-x` side)
  const kAng=-Math.PI*.58,kR=waistRadiusAt(kAng)+.013;
  const kx=wCx+Math.sin(kAng)*kR,kz=wCz+Math.cos(kAng)*kR;
  addBox(leatherParts,toBone,.013,.032,.009,kx,wCy-.010,kz,0,kAng,0);
  const keyRing=new THREE.TorusGeometry(.0135,.0026,6,14);
  keyRing.rotateY(kAng+Math.PI/2);keyRing.translate(kx-.003,wCy-.031,kz);
  addPart(brassParts,keyRing,toBone);
  for(const [ki,splay,len]of [[-1,-.20,.038],[0,.03,.044],[1,.24,.034]]){
   const kdZ=ki*.0065,ky=wCy-.044-len*.5;
   const bow=new THREE.TorusGeometry(.0058,.0018,5,10);
   bow.rotateY(kAng+splay);bow.translate(kx-.005,wCy-.043,kz+kdZ);
   addPart(brassParts,bow,toBone);
   addBox(brassParts,toBone,.0025,len,.0045,kx-.005+ki*.002,ky,kz+kdZ,splay*.4,kAng,.08);
   addBox(brassParts,toBone,.0025,.0065,.0075,kx-.005+ki*.002,ky-len*.36,kz+kdZ+.002,splay*.4,kAng,.08);
  }

  emitBatches(hips,[
   [leatherMat,leatherParts,'Joe belt leather'],
   [brassMat,brassParts,'Joe belt brass'],
   [badgeCardMat,stoneParts,'Joe whetstone and rag'],
   [badgeInkMat,radioParts,'Joe belt radio'],
   [sweaterRibMat,radioGrilleParts,'Joe radio grille'],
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

  // Curved folded dress-shirt collar wings framing the V-neck + continuous rear collar stand
  for(const side of [-1,1]){
   const wing=buildCurvedPatch(6,4,(u,v)=>{
    // u: 0 (rear/upper neck stand) -> 1 (front collar point tip)
    // v: 0 (inner neck fold crease) -> 1 (outer turned-down collar leaf edge)
    const x=side*(.055-.020*u+.024*v*(1-.20*u));
    const y=1.440-.050*u-.032*v*(.55+.45*u)+.006*Math.sin(u*Math.PI);
    const zBase=zNeckSide+.024-.030*u;
    const z=zBase-.010*v-.005*Math.sin(u*Math.PI);
    return [x,y,z];
   },side<0);
   addPart(collarParts,wing,toBone);
  }
  const rearCollar=buildCurvedPatch(10,3,(u,v)=>{
   const ang=(u-.5)*Math.PI*1.05;
   const r=.056+.010*v;
   const x=Math.sin(ang)*r;
   const z=(zNeckSide+.098)+Math.cos(ang)*(r*1.12);
   const y=1.448-.022*v+.004*Math.cos(ang);
   return [x,y,z];
  });
  addPart(collarParts,rearCollar,toBone);

  // Two small horn work-shirt placket buttons inside the V-neck opening
  for(const by of [1.362,1.322]){
   const bz=(frontZAt(0,by,.024,.018,['Collar','Skin','Sweater'])??zNeckMid)-.0035;
   const btn=new THREE.CylinderGeometry(.0048,.0048,.003,8);
   btn.rotateX(Math.PI/2-.18);btn.translate(0,by,bz);
   addPart(badgeCardParts,btn,toBone);
  }

  // Clipped corporate ID badge + brass tally pen on left sweater chest (`-x` is Joe's left)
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
  // Slate holder backing + cream laminated badge face + green header stripe + photo silhouette + text lines + brass clip + pocket pen
  placeOnBadge(badgeInkParts,.040,.056,.0035,0,0,.0015);
  placeOnBadge(badgeCardParts,.036,.052,.0032,0,-.0005,-.0008);
  placeOnBadge(sweaterRibPartsOrInk(ribParts),.035,.010,.0025,0,.019,-.0022);
  placeOnBadge(badgeInkParts,.013,.015,.0025,-.008,.003,-.0022);
  placeOnBadge(badgeInkParts,.015,.0035,.0025,.008,.007,-.0022);
  placeOnBadge(badgeInkParts,.015,.0030,.0025,.008,.001,-.0022);
  placeOnBadge(badgeInkParts,.028,.0028,.0025,0,-.014,-.0022);
  placeOnBadge(brassParts,.010,.016,.0065,0,.030,-.001);
  placeOnBadge(brassParts,.0055,.026,.0055,-.026,.020,.001);
  placeOnBadge(brassParts,.0022,.022,.0035,-.026,.017,-.0025);

  // Commando-sweater ribbed shoulder epaulette straps + forged brass epaulette buttons
  for(const s of [-1,1]){
   const ep=buildCurvedPatch(6,3,(u,v)=>{
    const x=s*(.088+.112*u);
    const yTop=frontZAt(x,1.425,.025,.035,['Sweater'])!==null?1.434-.030*u:1.430-.030*u;
    const zMid=.135+.016*u;
    const w=.015*(1-.22*(1-u));
    return [x,yTop+.0045*Math.sin(u*Math.PI)-.002*Math.abs(v-.5),zMid+(v-.5)*2*w];
   },s<0);
   addPart(ribParts,ep,toBone);
   const epBtn=new THREE.CylinderGeometry(.0046,.0046,.0035,8);
   epBtn.translate(s*.098,1.431,.137);
   addPart(brassParts,epBtn,toBone);
  }

  // Right-chest stitched utility pocket flap, Groundskeeping Yardage Book, 2-prong brass divot fork & whistle on chain (`+x` is Joe's right)
  const px=.078,py=1.246;
  const pz=(frontZAt(px,py,.028,.028,['Sweater'])??.076)-.0045;
  addBox(ribParts,toBone,.052,.016,.005,px,py+.018,pz,-.14,.16,-.06);
  addBox(ribParts,toBone,.048,.044,.0035,px,py-.008,pz+.0015,-.14,.16,-.06);
  // 18th-Hole Groundskeeping Yardage & Green-Speed Notebook peeking from right chest pocket
  addBox(badgeInkParts,toBone,.036,.028,.0045,px+.004,py+.028,pz+.001,-.16,.16,-.11);
  addBox(badgeCardParts,toBone,.033,.026,.0036,px+.004,py+.029,pz+.0005,-.16,.16,-.11);
  // Clipped 2-prong brass pitch-mark / divot repair tool on pocket edge
  addBox(brassParts,toBone,.009,.015,.004,px+.017,py+.024,pz-.003,-.14,.16,-.06);
  addBox(brassParts,toBone,.0024,.012,.003,px+.0145,py+.012,pz-.0035,-.14,.16,-.06);
  addBox(brassParts,toBone,.0024,.012,.003,px+.0195,py+.012,pz-.0035,-.14,.16,-.06);
  const pBtn=new THREE.CylinderGeometry(.0042,.0042,.0032,8);
  pBtn.rotateX(Math.PI/2-.14);pBtn.translate(px,py+.015,pz-.0025);
  addPart(brassParts,pBtn,toBone);
  const whistle=new THREE.CylinderGeometry(.0042,.0038,.022,8);
  whistle.rotateZ(.24);whistle.translate(px-.014,py+.026,pz-.002);
  addPart(brassParts,whistle,toBone);
  addTube(brassParts,toBone,[
   [0,1.322,(frontZAt(0,1.322,.024,.018,['Collar','Sweater'])??zNeckMid)-.004],
   [.038,1.272,pz-.007],
   [px-.014,py+.028,pz-.003],
  ],.0014,10,5,false);

  // Left-shoulder clipped Estate Radio PTT Speaker-Mic & rear coiled radio cord (`-x` epaulette)
  const micX=-.138,micY=1.404,micZ=(frontZAt(-.138,1.385,.03,.03,['Sweater'])??.095)-.005;
  addBox(badgeInkParts,toBone,.024,.034,.014,micX,micY,micZ,-.28,-.18,.14);
  addBox(ribParts,toBone,.018,.016,.015,micX,micY-.003,micZ-.001,-.28,-.18,.14);
  addBox(brassParts,toBone,.008,.014,.008,micX+.002,micY+.016,micZ+.004,-.28,-.18,.14);
  addTube(badgeInkParts,toBone,[
   [micX-.006,micY-.016,micZ+.004],
   [-.154,1.325,.182],
   [-.164,1.205,.262],
   [-.132,1.065,.322],
  ],.0022,12,5,false);

  emitBatches(chest,[
   [collarMat,collarParts,'Joe shirt collar'],
   [sweaterRibMat,ribParts,'Joe vneck rib'],
   [badgeCardMat,badgeCardParts,'Joe ID badge'],
   [badgeInkMat,badgeInkParts,'Joe badge ink'],
   [brassMat,brassParts,'Joe badge clip'],
  ]);
 }

 // 2b. HEAD: Sculpted 3D Tousled Forelock Strands, Sideburn Wedges & Left-Ear Superintendent Radio Earpiece
 const headInfo=boneInv('Head');
 if(headInfo){
  const {bone:head,toBone}=headInfo;
  const hairParts=[],earpieceParts=[];
  const fz=(frontZAt(0,1.695,.045,.025,['Hair','Face'],.12)??-.014)-.003;
  // Three swept 3D tousled hair locks along upper forehead hairline (strictly above y = 1.668 so eyes/brows stay 100% clear)
  for(const [lx0,ly0,lx1,ly1,rad]of [
   [-.028,1.724,-.006,1.682,.0055],
   [.004,1.728,.024,1.678,.0062],
   [.032,1.720,.048,1.686,.0048],
  ]){
   addTube(hairParts,toBone,[
    [lx0,ly0,fz+.016],
    [(lx0+lx1)*.5,(ly0+ly1)*.5+.004,fz-.002],
    [lx1,ly1,fz+.003],
   ],rad,8,5,false);
  }
  // Sculpted 3D temple sideburns flush ahead of each ear tragus
  for(const s of [-1,1]){
   const sx=outerXAt(s,1.615,.020,.025,.088,['Face','Hair'])??(s*.080);
   addBox(hairParts,toBone,.0045,.032,.012,sx-s*.0018,1.616,.088,0,s*.10,-s*.06);
  }
  // Left-ear discrete superintendent radio ear-hook behind helix (`-x` side)
  const ex=(outerXAt(-1,1.595,.028,.035,.102,['Face'])??-.086)-.003;
  addTube(earpieceParts,toBone,[
   [ex+.003,1.614,.094],
   [ex-.002,1.618,.112],
   [ex-.001,1.582,.122],
   [ex+.006,1.545,.118],
  ],.0020,10,5,false);
  emitBatches(head,[
   [hairLockMat,hairParts,'Joe hair locks'],
   [badgeInkMat,earpieceParts,'Joe radio earpiece'],
  ]);
 }

 // 2c. THIGHS & SHINS: 3D Bellows Groundskeeping Cargo Pockets, Peeking Course Pin-Sheet & Double-Knee Work Patches
 for(const [side,sign]of [['L',-1],['R',1]]){
  const thighInfo=boneInv('Thigh'+side);
  if(thighInfo){
   const {bone:thigh,toBone}=thighInfo;
   const cargoParts=[],cargoBrass=[],cargoCard=[];
   const cy=.705,cz=.352;
   const ox=outerXAt(sign,cy,.055,.055,cz,['Trousers'])??(sign*.192);
   // Pleated 3D cargo utility pocket + storm flap + twin brass snaps
   addBox(cargoParts,toBone,.014,.108,.082,ox+sign*.004,cy,cz-.006,0,sign*.08,-sign*.04);
   addBox(cargoParts,toBone,.017,.028,.088,ox+sign*.006,cy+.046,cz-.006,0,sign*.08,-sign*.06);
   for(const dz of [-.024,.014]){
    const snap=new THREE.CylinderGeometry(.0032,.0032,.0035,7);
    snap.rotateZ(Math.PI/2);snap.translate(ox+sign*.014,cy+.041,cz+dz);
    addPart(cargoBrass,snap,toBone);
   }
   if(side==='L'){
    // Folded cream 18th-Hole Course Pin-Sheet peeking from left cargo flap
    addBox(cargoCard,toBone,.004,.026,.042,ox+sign*.008,cy+.060,cz-.010,.08,sign*.12,sign*.14);
   }
   emitBatches(thigh,[
    [trouserPatchMat,cargoParts,'Joe cargo pocket '+side],
    [brassMat,cargoBrass,'Joe cargo snaps '+side],
    [badgeCardMat,cargoCard,'Joe cargo map '+side],
   ]);
  }
  const shinInfo=boneInv('Shin'+side);
  if(shinInfo){
   const {bone:shin,toBone}=shinInfo;
   const kneeParts=[];
   const kx=sign*.108,ky=.466;
   const kz=(frontZAt(kx,ky,.042,.038,['Trousers'],.40)??.298)-.0022;
   const kPatch=buildCurvedPatch(6,5,(u,v)=>{
    const ang=(u-.5)*.94,vy=(v-.5)*2;
    const r=.051+.0025*(1-vy*vy);
    return [kx+Math.sin(ang)*r,ky+.038*vy,kz+.044*(1-Math.cos(ang))+.003*vy*vy];
   },side==='L');
   addPart(kneeParts,kPatch,toBone);
   emitBatches(shin,[[trouserPatchMat,kneeParts,'Joe knee patch '+side]]);
  }
 }

 // 3. FOREARMS: Oval Suede Elbow Patches, Rolled Ribbed Sweater Cuffs, Peeking Shirt Cuffs + Left-Wrist Field Watch
 for(const side of ['L','R']){
  const fInfo=boneInv('Forearm'+side),hand=bones.get('Hand'+side);
  if(!fInfo||!hand)continue;
  const {bone:forearm,lightSign=side==='L'?-1:1}=fInfo;
  // In Forearm local space, `(0, 0, 0)` is the elbow and `hand.position` is the exact bind-pose wrist!
  const wristY=Math.max(.22,hand.position.y);
  const cuffParts=[],shirtCuffParts=[],elbowPatchParts=[];
  const cuff=new THREE.TorusGeometry(.0395,.0075,7,16);
  cuff.rotateX(Math.PI/2);cuff.scale(1.04,1,.92);
  cuff.translate(0,wristY*.895,.002);
  cuffParts.push(cuff);
  const cuffRidge=new THREE.TorusGeometry(.0385,.0048,6,16);
  cuffRidge.rotateX(Math.PI/2);cuffRidge.scale(1.04,1,.92);
  cuffRidge.translate(0,wristY*.855,.002);
  cuffParts.push(cuffRidge);
  // Peeking rolled blue-grey work-shirt cuff edge + horn cuff button just below the ribbed sweater cuff
  const shirtRoll=new THREE.TorusGeometry(.0372,.0034,6,16);
  shirtRoll.rotateX(Math.PI/2);shirtRoll.scale(1.04,1,.90);
  shirtRoll.translate(0,wristY*.924,.0015);
  shirtCuffParts.push(shirtRoll);
  const cuffBtn=new THREE.CylinderGeometry(.0036,.0036,.0026,7);
  cuffBtn.rotateZ(Math.PI/2);cuffBtn.translate(lightSign*.038,wristY*.922,-.004);
  shirtCuffParts.push(cuffBtn);
  // Stitched oval leather reinforcement patch wrapping the rear olecranon elbow (`-z` posterior in Forearm local space)
  const patch=buildCurvedPatch(6,6,(u,v)=>{
   const ang=(u-.5)*1.38,vy=(v-.5)*2;
   const mask=Math.sqrt(Math.max(0,1-.22*vy*vy));
   const a=ang*mask,r=.0585+.002*(1-vy*vy);
   return [Math.sin(a)*r*lightSign,.034+.044*vy,-Math.cos(a)*r*.96];
  },side==='R');
  elbowPatchParts.push(patch);
  emitBatches(forearm,[
   [sweaterRibMat,cuffParts,'Joe cuff '+side],
   [collarMat,shirtCuffParts,'Joe shirt cuff '+side],
   [leatherMat,elbowPatchParts,'Joe elbow patch '+side],
  ]);

  if(side==='L'){
   const watchStrap=[],watchCase=[],watchDial=[],watchHands=[];
   const wy=wristY*.962;
   const band=new THREE.TorusGeometry(.0355,.0042,6,16);
   band.rotateX(Math.PI/2);band.scale(1.06,1,.88);band.translate(0,wy,.001);
   watchStrap.push(band);

   // Watch bezel, lugs, knurled crown & cream dial with minute/hour hands on dorsal wrist
   const bezel=new THREE.CylinderGeometry(.0138,.0148,.0065,14);
   bezel.rotateX(Math.PI/2);bezel.rotateY(-.22);bezel.translate(-.008,wy,.0345);
   watchCase.push(bezel);
   for(const ly of [-.013,.013]){
    const lug=new THREE.BoxGeometry(.014,.0045,.0045);
    lug.rotateY(-.22);lug.translate(-.008,wy+ly,.0325);
    watchCase.push(lug);
   }
   const crown=new THREE.CylinderGeometry(.0024,.0024,.0038,8);
   crown.rotateZ(Math.PI/2);crown.translate(-.008,wy+.016,.0345);
   watchCase.push(crown);
   const dial=new THREE.CylinderGeometry(.0108,.0108,.0025,14);
   dial.rotateX(Math.PI/2);dial.rotateY(-.22);dial.translate(-.0088,wy,.0378);
   watchDial.push(dial);
   const hHand=new THREE.BoxGeometry(.0062,.0016,.0014);
   hHand.rotateZ(.55);hHand.rotateY(-.22);hHand.translate(-.0072,wy+.0014,.0392);
   watchHands.push(hHand);
   const mHand=new THREE.BoxGeometry(.0088,.0013,.0014);
   mHand.rotateZ(-1.15);mHand.rotateY(-.22);mHand.translate(-.0098,wy-.0028,.0393);
   watchHands.push(mHand);

   emitBatches(forearm,[
    [leatherMat,watchStrap,'Joe watch strap'],
    [brassMat,watchCase,'Joe watch case'],
    [badgeCardMat,watchDial,'Joe watch dial'],
    [badgeInkMat,watchHands,'Joe watch hands'],
   ]);
  }
 }

 // 4. BOOTS: Padded Ankle Collar, Achilles Pull-Loop, Crossed Laces, Brass Eyelets & Speed-Hooks (strictly above y = 0.065m!)
 for(const [side,sign]of [['L',-1],['R',1]]){
  const footInfo=boneInv('Foot'+side);
  if(!footInfo)continue;
  const {bone:foot,toBone}=footInfo;
  let cx=sign*.11,sumX=0,nX=0;
  for(let i=0;i<pos.count;i++){
   if(mats[vMat[i]]?.name!=='Seam')continue;
   const x=pos.getX(i),y=pos.getY(i);
   if(Math.sign(x)===sign&&y>=.075&&y<=.120){sumX+=x;nX++;}
  }
  if(nX>0)cx=sumX/nX;
  const laceParts=[],hookParts=[];
  // Padded leather top ankle collar & rear Achilles pull-loop
  const ankleCollar=new THREE.TorusGeometry(.044,.0065,6,16);
  ankleCollar.rotateX(Math.PI/2);ankleCollar.scale(.94,1.22,1);
  ankleCollar.translate(cx,.135,.378);
  addPart(leatherPartsForFoot(laceParts),ankleCollar,toBone);
  const pullLoop=new THREE.TorusGeometry(.0095,.0024,5,10);
  pullLoop.rotateY(Math.PI/2);pullLoop.translate(cx,.134,.438);
  addPart(laceParts,pullLoop,toBone);

  for(let r=0;r<4;r++){
   const ly=.076+r*.0135;
   const lz=(frontZAt(cx,ly,.035,.010,['Seam','Leather'])??.268)-.003;
   const slant=(r%2===0?1:-1)*.0048;
   addTube(laceParts,toBone,[
    [cx-.018,ly-slant,lz+.005],
    [cx,ly,lz-.0028],
    [cx+.018,ly+slant,lz+.005],
   ],.0024,6,5,false);
   for(const hs of [-1,1]){
    const hk=r>=2?new THREE.SphereGeometry(.0033,6,5):new THREE.CylinderGeometry(.0028,.0028,.0022,6);
    if(r<2)hk.rotateX(Math.PI/2-.3);
    hk.translate(cx+hs*.019,ly,lz+.005);
    addPart(hookParts,hk,toBone);
   }
  }
  // Tied leather lace bow loops at top of boot tongue (`y = 0.124`)
  const topLz=(frontZAt(cx,.122,.035,.012,['Seam','Leather'])??.308)-.004;
  for(const bs of [-1,1]){
   const bow=new THREE.TorusGeometry(.0085,.0020,5,10);
   bow.scale(1.35,.75,1);bow.rotateZ(bs*.38);bow.rotateX(-.25);
   bow.translate(cx+bs*.011,.124,topLz);
   addPart(laceParts,bow,toBone);
  }
  // Molded vulcanized rubber perimeter welt lug-tread teeth & toe-bumper guard (strictly y >= 0.024m so y = 0 sole plane is untouched!)
  const lugParts=[];
  const bootOuter=outerXAt(sign,.042,.018,.12,.33,['Leather','Seam'])??(cx+sign*.048);
  const bootInner=cx-(bootOuter-cx)*.88;
  for(let li=0;li<6;li++){
   const lz=.235+li*.038;
   addBox(lugParts,toBone,.0055,.011,.018,bootOuter+sign*.0015,.030,lz);
   addBox(lugParts,toBone,.0045,.010,.017,bootInner-sign*.0015,.030,lz);
  }
  const toeFront=(frontZAt(cx,.046,.038,.018,['Leather','Seam'],.30)??.205)-.002;
  addBox(lugParts,toBone,.054,.014,.007,cx,.033,toeFront,.12,0,0);
  emitBatches(foot,[
   [leatherMat,laceParts,'Joe boot laces '+side],
   [brassMat,hookParts,'Joe boot hooks '+side],
   [badgeInkMat,lugParts,'Joe boot lugs '+side],
  ]);
 }

 // 5. HANDS (when wearing work gloves): 3D Split-Leather Gauntlet Cuffs, 4 Dorsal Knuckle Pods, Thumb Saddle Gusset, Palmar Grip Pad & Brass Snaps
 if(gloves){
  for(const [side,sign]of [['L',-1],['R',1]]){
   const handInfo=boneInv('Hand'+side);
   if(!handInfo)continue;
   const {bone:hand,toBone}=handInfo;
   const gloveLeather=[],gloveTan=[],gloveBrass=[];
   const gauntlet=new THREE.TorusGeometry(.034,.0058,6,14);
   gauntlet.rotateX(Math.PI/2);gauntlet.scale(1.08,1,.86);
   gauntlet.translate(0,.006,0);
   gloveLeather.push(gauntlet);
   const strap=new THREE.BoxGeometry(.036,.011,.0055);
   strap.translate(0,.024,.024*sign*.15+.024);
   gloveLeather.push(strap);
   const snap=new THREE.CylinderGeometry(.0038,.0038,.0035,8);
   snap.rotateX(Math.PI/2);snap.translate(sign*.008,.024,.028);
   gloveBrass.push(snap);
   // 4 distinct dorsal MCP knuckle protector pods + tan backhand shield so hand silhouette & finger line read at 10m!
   const backShield=new THREE.BoxGeometry(.046,.032,.005);
   backShield.translate(0,.042,.0195);
   gloveTan.push(backShield);
   for(let k=0;k<4;k++){
    const kx=-.018+k*.012;
    const pod=new THREE.BoxGeometry(.0095,.013,.0065);
    pod.translate(kx,.058,.0215);
    gloveLeather.push(pod);
   }
   // Dark leather palmar grip pad (`-z` palmar side) + thumb-webbing reinforcement gusset
   const palmPad=new THREE.BoxGeometry(.042,.038,.0048);
   palmPad.translate(0,.048,-.0185);
   gloveLeather.push(palmPad);
   // Measure anatomical thumb side in Hand local space so left/right thumb gusset is always exact
   let minHx=Infinity,maxHx=-Infinity;
   const hPt=new THREE.Vector3();
   for(let vi=0;vi<pos.count;vi++){
    if(mats[vMat[vi]]?.name!=='Skin')continue;
    const wx=pos.getX(vi),wy=pos.getY(vi),wz=pos.getZ(vi);
    if(Math.sign(wx)!==sign||wy<.92||wy>1.16||wz>-.05)continue;
    hPt.set(wx,wy,wz).applyMatrix4(toBone);
    if(hPt.y>.01&&hPt.y<.08){minHx=Math.min(minHx,hPt.x);maxHx=Math.max(maxHx,hPt.x);}
   }
   const thumbX=Number.isFinite(minHx)&&(Math.abs(minHx)>Math.abs(maxHx)?minHx:maxHx)||(-sign*.028);
   const tSign=Math.sign(thumbX)||(-sign);
   const thumbGusset=new THREE.BoxGeometry(.016,.032,.018);
   thumbGusset.rotateZ(-tSign*.36);
   thumbGusset.translate(tSign*.026,.036,.002);
   gloveTan.push(thumbGusset);
   emitBatches(hand,[
    [leatherMat,gloveLeather,'Joe glove cuff '+side],
    [gloveTanMat,gloveTan,'Joe glove tan '+side],
    [brassMat,gloveBrass,'Joe glove snap '+side],
   ]);
  }
 }

 const SHADOW_DETAIL_MATERIALS=new Set(['BeltLeather','GloveLeather']);
 const detailParent=skinned.parent||actor;
 for(const [mat,parts]of materialBuckets){
  if(!parts.length)continue;
  const merged=mergeIndexedGeometries(parts);parts.forEach(p=>p.dispose());
  const mesh=new THREE.SkinnedMesh(merged,mat);
  mesh.name='JoeDetails-'+(mat.name||'part');
  mesh.position.copy(skinned.position);
  mesh.quaternion.copy(skinned.quaternion);
  mesh.scale.copy(skinned.scale);
  mesh.bind(skinned.skeleton,skinned.bindMatrix);
  mesh.frustumCulled=false;
  mesh.userData.joeDetail=true;
  mesh.userData.noShadow=!SHADOW_DETAIL_MATERIALS.has(mat.name);
  detailParent.add(mesh);
  detailMeshes.push(mesh);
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
function leatherPartsForFoot(parts){return parts;}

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
