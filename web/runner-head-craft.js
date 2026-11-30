// A continuous head surface keeps the portrait attached through the jaw and
// temples. The feature-free perimeter of the portrait supplies the side skin,
// while the occiput, mastoid behind the ears, and nape are anatomically tucked.
export function createRunnerHead(THREE){
 const profile=new THREE.CatmullRomCurve3([
  [0,-.165,.0],[.065,-.153,.065],[.093,-.125,.098],
  [.116,-.08,.119],[.138,-.025,.132],[.140,.025,.133],
  [.133,.080,.126],[.112,.132,.107],[.066,.172,.065],[0,.189,0],
 ].map(p=>new THREE.Vector3(...p)));
 const positions=[],uvs=[],indices=[],rows=40,columns=48;
 for(let j=0;j<=rows;j++){
  const p=profile.getPoint(j/rows),y=p.y,center=.012+.022*Math.max(0,y/.189);
  for(let i=0;i<=columns;i++){
   const angle=i/columns*Math.PI*2,sinA=Math.sin(angle),cosA=Math.cos(angle);
   const front=Math.max(0,cosA),back=Math.max(0,-cosA),sideAbs=Math.abs(sinA);
   // Subtle mastoid/temple taper so the back of the skull is not a uniform egg.
   const widthTaper=1-.045*Math.exp(-(((y+.105)/.058)**2))*(back**1.2)-.025*Math.exp(-(((y-.135)/.052)**2))*(back**1.5);
   const x=p.x*sinA*widthTaper;
   const nose=(.023*Math.exp(-((x/.020)**2)-((y+.05)/.024)**2)
    +.009*Math.exp(-((x/.012)**2)-((y+.012)/.042)**2))*front**12;
   // Carve the sub-occipital nape hollow, behind-ear mastoid crease, and rear crown slope.
   const napeHollow=.018*Math.exp(-(((y+.096)/.052)**2))*(back**1.35);
   const earCrease=.011*Math.exp(-(((sideAbs-.92)/.15)**2)-(((y+.004)/.052)**2))*(.35+.65*back);
   const crownSlope=.009*Math.exp(-(((y-.142)/.050)**2))*(back**1.5);
   const neckCord=.0035*Math.exp(-(((Math.abs(x)-.033)/.017)**2)-(((y+.112)/.046)**2))*(back**2);
   positions.push(x,y,center-p.z*cosA-nose-napeHollow-earCrease-crownSlope+neckCord);
   // Wrap the rear/nape/ear skin across the dedicated feature-free strip [.012..068]
   // rather than smearing a single texel column across the entire back of the head.
   const u=front>0?Math.max(.012,Math.min(.988,.5-x/.205)):.012+.056*(.5+.5*Math.sin(angle*2));
   const v=Math.max(.012,Math.min(.988,(y+.1525)/.235));
   uvs.push(u,v);
   if(j<rows&&i<columns){const a=j*(columns+1)+i,b=a+columns+1;indices.push(a,b,a+1,b,b+1,a+1);}
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();
 // Share the seam normals without changing the front/side UV registration.
 const normals=g.attributes.normal;
 for(let j=0;j<=rows;j++){const a=j*(columns+1),b=a+columns,n=new THREE.Vector3().fromBufferAttribute(normals,a).add(new THREE.Vector3().fromBufferAttribute(normals,b)).normalize();normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);}
 return g;
}

export function createRunnerHair(THREE){
 const positions=[],uvs=[],indices=[],rows=28,columns=72;
 for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
  const angle=i/columns*Math.PI*2,front=Math.cos(angle),side=Math.sin(angle);
  const fore=Math.max(0,front),aft=Math.max(0,-front),sideAbs=Math.abs(side);
  // Arch cleanly around the ear helices, sweep the front fringe, and taper into
  // a stepped, layered nape hairline instead of a horizontal bowl cut.
  const earArch=.028*Math.exp(-(((sideAbs-.96)/.18)**2))*(.55+.45*Math.max(0,-front+.25));
  const napeV=-.090*(aft**1.35)-.010*(aft**4)*Math.cos(side*4);
  const lockTips=Math.round(Math.sin(angle*11)*2)*.0032+.0038*Math.cos(angle*19)+.0024*Math.sin(angle*29);
  const edge=Math.max(-.093,.008+.068*fore+napeV+earArch+lockTips+.006*side*fore);
  const phi=j/rows*Math.acos(Math.max(-.98,Math.min(.98,(edge-.014)/.198))),weight=Math.sin(phi),crown=Math.cos(phi);
  // Chunky stepped lock clusters break up smooth spherical normals under shelter lamps.
  const coarseLock=(.5+.5*Math.round(Math.sin(angle*9+phi*1.2)*2.2)/2.2)*.0072;
  const fineLock=(.0024*Math.cos(angle*17-phi*2.1)+.0016*Math.sin(angle*27+phi*1.6));
  const ridge=(coarseLock+fineLock)*weight*(.35+.65*Math.sin(Math.min(Math.PI,j/rows*Math.PI*1.15)));
  const crownFlat=.006*(crown**3)+.0025*Math.sin(angle*3+.6)*(crown**2)*weight;
  const napeTuck=.006*Math.pow(j/rows,2.2)*(aft**1.5);
  const sweep=.0045*Math.sin(phi*2)*fore;
  const rx=(.150+ridge)*weight*side+sweep;
  const ry=.015+.197*crown-crownFlat+.0026*Math.sin(angle*7)*weight;
  const rz=(.149+ridge)*weight*-front+.029-napeTuck;
  positions.push(rx,ry,rz);
  uvs.push(i/columns*2,1-j/rows);
  if(j<rows&&i<columns){const a=j*(columns+1)+i,b=a+columns+1;indices.push(a,a+1,b,b,a+1,b+1);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();
 const normals=g.attributes.normal;
 for(let j=0;j<=rows;j++){const a=j*(columns+1),b=a+columns,n=new THREE.Vector3().fromBufferAttribute(normals,a).add(new THREE.Vector3().fromBufferAttribute(normals,b)).normalize();normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);}
 return g;
}
