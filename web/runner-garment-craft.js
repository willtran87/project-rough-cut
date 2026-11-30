// Clothing construction follows the existing articulated rigid parts. All
// pieces merge into their parent's material batch and share its animation.
export function createRunnerGarmentCraft(THREE){
 const owned=[];
 const shape=(type,g)=>{owned.push(g);return [type,g,0,0,0,1,1,1];};
 function seam(type,points,r=.0025){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  return shape(type,new THREE.TubeGeometry(curve,Math.max(4,points.length*2),r,4,false));
 }
 function surface(profile,depth,x,y){
  let radius=profile[1][0];
  for(let i=1;i<profile.length;i++)if(y>=profile[i-1][1]&&y<=profile[i][1]){
   const a=profile[i-1],b=profile[i],t=(y-a[1])/Math.max(.0001,b[1]-a[1]);radius=a[0]+(b[0]-a[0])*t;break;
  }
  return depth*Math.sqrt(Math.max(.0001,radius*radius-x*x));
 }
 function panel(type,outline,zAt){
  const x=outline.reduce((v,p)=>v+p[0],0)/outline.length,y=outline.reduce((v,p)=>v+p[1],0)/outline.length;
  const p=[],uv=[],normals=[],steps=6;
  const vertex=([x,y])=>{
   p.push(x,y,zAt(x,y));uv.push(.5+x*2,.5+y*1.5);
   const e=.0002,nx=-(zAt(x+e,y)-zAt(x-e,y))/(2*e),ny=-(zAt(x,y+e)-zAt(x,y-e))/(2*e),length=Math.hypot(nx,ny,1);
   normals.push(nx/length,ny/length,1/length);
  };
  // Subdivide before projecting onto the curved garment. A single triangle
  // fan cuts through the shirt volume between its centre and shoulder edges.
  for(let edge=0;edge<outline.length;edge++){
   const a=outline[(edge+1)%outline.length],b=outline[edge];
   const at=(i,j)=>[x+(a[0]-x)*i/steps+(b[0]-x)*j/steps,y+(a[1]-y)*i/steps+(b[1]-y)*j/steps];
   for(let i=0;i<steps;i++)for(let j=0;j<steps-i;j++){
    vertex(at(i,j));vertex(at(i+1,j));vertex(at(i,j+1));
    if(i+j<steps-1){vertex(at(i+1,j));vertex(at(i+1,j+1));vertex(at(i,j+1));}
   }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));return shape(type,g);
 }
 return {
  torso(profile){
   const z=(x,y)=>surface(profile,.69,x,y)*1.05+.004,shapes=[];
   // Curved back yoke and centre box pleat, plus sloped trapezius shoulder caps
   // and a turned-down folded collar so the shoulders never read as rigid blocks.
   const outline=[[-.162,.282],[-.086,.318],[0,.324],[.086,.318],[.162,.282],[.176,.172],[.09,.145],[0,.13],[-.09,.145],[-.176,.172]];
   shapes.push(panel('cloth',outline,(x,y)=>{
    const slope=Math.max(0,(y-.255)/.07)*(.012*(1-Math.min(1,Math.abs(x)/.165)));
    return z(x,Math.min(.27,y))+slope;
   }));
   // Sloped trapezius saddle caps bridge from the collar stand across each shoulder ridge.
   for(const side of [-1,1]){
    const cap=[];
    const cols=8,rows=6;
    const p=[],uv=[],normals=[];
    const pt=(u,v)=>{
     const x=side*(.074+u*.112),ang=(v-.5)*Math.PI*.88;
     const ridge=.326-u*.052-.014*u*u+.008*Math.cos(ang*1.2)*(1-u*.45);
     const depth=(.068-.018*u)*Math.sin(ang)+.012*(1-u);
     return [x,ridge-.016*Math.abs(Math.sin(ang)),depth];
    };
    const emit=(u,v)=>{
     const [px,py,pz]=pt(u,v);p.push(px,py,pz);uv.push(.5+px*2,.78+(v-.5)*.22);
     const e=.01,ax=pt(Math.min(1,u+e),v),bx=pt(Math.max(0,u-e),v),ay=pt(u,Math.min(1,v+e)),by=pt(u,Math.max(0,v-e));
     const ux=ax[0]-bx[0],uy=ax[1]-bx[1],uz=ax[2]-bx[2],vx=ay[0]-by[0],vy=ay[1]-by[1],vz=ay[2]-by[2];
     let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(side<0){nx=-nx;ny=-ny;nz=-nz;}
     if(ny<0){nx=-nx;ny=-ny;nz=-nz;}
     const len=Math.hypot(nx,ny,nz)||1;normals.push(nx/len,ny/len,nz/len);
    };
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
     const u0=i/cols,u1=(i+1)/cols,v0=j/rows,v1=(j+1)/rows;
     if(side>0){emit(u0,v0);emit(u1,v0);emit(u0,v1);emit(u1,v0);emit(u1,v1);emit(u0,v1);}
     else{emit(u0,v0);emit(u0,v1);emit(u1,v0);emit(u1,v0);emit(u0,v1);emit(u1,v1);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    shapes.push(shape('cloth',g));
    // Stitched shoulder-head & armscye seams plus upper-back drape folds.
    shapes.push(seam('cloth',[[-.052,.298],[0,.312],[.052,.298]].map(([zOff,yVal])=>[side*.174,yVal,zOff+.008]),.0026));
    shapes.push(seam('cloth',[[side*.078,.326,.042],[side*.128,.298,.034],[side*.176,.272,.016]],.0028));
    shapes.push(seam('cloth',[[side*.132,.236],[side*.106,.195],[side*.076,.156]].map(([x,y])=>[x,y,z(x,y)+.0028]),.0024));
   }
   // Turned-down folded jacket collar: inner stand + outer folded leaf + roll & base seams.
   {
    const segs=18,p=[],uv=[],normals=[],idx=[];
    const collarPt=(i,row)=>{
     const t=i/segs,ang=-Math.PI*.72+t*Math.PI*1.44;
     const sinA=Math.sin(ang),cosA=Math.cos(ang),aft=Math.max(0,cosA);
     // row 0: neck base, row 1: top roll crease, row 2: outer folded collar hem
     const rx=(row===0?.082:row===1?.087:.097)+row*.003*aft;
     const rz=(row===0?.074:row===1?.080:.090);
     const cz=.012;
     const yBase=.318+.020*aft;
     const py=row===0?yBase:row===1?yBase+.031+.006*aft:yBase+.004+.003*aft-.010*(1-aft);
     return [rx*sinA,py,cz+rz*cosA];
    };
    for(let r=0;r<3;r++)for(let i=0;i<=segs;i++){
     const [px,py,pz]=collarPt(i,r);p.push(px,py,pz);uv.push(.15+i/segs*.7,.86+r*.05);
     const ang=-Math.PI*.72+(i/segs)*Math.PI*1.44;
     const out=r===0?-.25:r===1?.55:.85,up=r===1?.82:r===2?-.32:.15;
     const nx=Math.sin(ang)*out,ny=up,nz=Math.cos(ang)*out,len=Math.hypot(nx,ny,nz)||1;
     normals.push(nx/len,ny/len,nz/len);
    }
    for(let r=0;r<2;r++)for(let i=0;i<segs;i++){
     const a=r*(segs+1)+i,b=a+segs+1;
     // Outward-facing on both inner stand and outer folded turnover leaf.
     if(r===0)idx.push(a,b,a+1,b,b+1,a+1);
     else idx.push(a,a+1,b,b,a+1,b+1);
    }
    const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));cg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));cg.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));cg.setIndex(idx);
    shapes.push(shape('cloth',cg));
    const rollPts=Array.from({length:13},(_,i)=>collarPt(i*segs/12,1));
    const hemPts=Array.from({length:13},(_,i)=>collarPt(i*segs/12,2));
    shapes.push(seam('cloth',rollPts,.0042));
    shapes.push(seam('cloth',hemPts,.0026));
   }
   const lower=[[-.176,.172],[-.09,.145],[0,.13],[.09,.145],[.176,.172]];
   for(const offset of [0,.008])shapes.push(seam('cloth',lower.map(([x,y])=>[x,y+offset,z(x,y)+.002]),.002));
   for(const side of [-1,1]){
    shapes.push(seam('cloth',[[side*.013,.13],[side*.014,.04],[side*.010,-.07]].map(([x,y])=>[x,y,z(x,y)+.003]),.0035));
    shapes.push(seam('cloth',[[side*.14,.09],[side*.145,-.03],[side*.135,-.14]].map(([x,y])=>[x,y,z(x,y)]),.002));
   }
   return shapes;
  },
  cuff(){
   const shapes=[];
   for(const y of [-.221,-.25]){
    const points=Array.from({length:13},(_,i)=>{const a=i/12*Math.PI*2;return [Math.sin(a)*.064,y,Math.cos(a)*.066];});
    shapes.push(seam('cloth',points,.0025));
   }
   return shapes;
  },
  trousers(){
   const profile=[[.108,.025],[.1,-.13],[.086,-.3],[.077,-.415]].reverse(),z=(x,y)=>surface(profile,1.1,x,y)+.004;
   const outline=[[-.052,-.065],[.052,-.065],[.052,-.16],[0,-.188],[-.052,-.16]];
   return [panel('trousers',outline,z),seam('trousers',[...outline,outline[0]].map(([x,y])=>[x,y,z(x,y)+.002]),.0025),seam('trousers',[[-.045,-.075],[0,-.075],[.045,-.075]].map(([x,y])=>[x,y,z(x,y)+.003]),.002)];
  },
  dispose(){for(const g of owned)g.dispose();}
 };
}
