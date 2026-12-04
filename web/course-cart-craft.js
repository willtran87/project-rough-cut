import * as THREE from './vendor/three/three.module.js';

// The grounds cart, built to the same standard as the shed and clubhouse: a
// shaped enamel body with a raked cowl, arched fenders over spoked wheels, a
// buttoned bench, a framed canopy and a working bed of greenkeeper's kit.
// Every part stays inside the authored length x width footprint; the cart is
// fixed scenery, so nothing here moves, collides or lights the ground.
// Front of the cart is -X. `kit` supplies the caller's textured-mesh helpers.
export function buildCourseCart(r,L,W,{box,cylinder,torus,mesh}){
  const GREEN=0xa9c4ae,GREEN_DARK=0x8aa692,CREAM=0xf0e7c9,CREAM_DARK=0xd9d2b4,IRON=0xa9ad9c,IRON_DARK=0x7d8c80,BRASS=0xe2cf9a,TAN=0xe6c79c;
  const TYRE=0x263330,TREAD=0x39463c,MAT=0x55604f,HOSE=0x4d6b49,WOOD=0xc4bb9c,WOOD_DARK=0xb3ab8c;
  const plain=(g,type,color,x=0,y=0,z=0)=>mesh(r,g,type,color,x,y,z);
  const slab=(type,x,y,z,w,h,d,color)=>plain(new THREE.BoxGeometry(w,h,d),type,color,x,y,z);
  const extrude=(points,depth,bevel=.025)=>{
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-bevel*2,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:8});
    g.translate(0,0,-(depth-bevel*2)/2);return g;
  };
  const bodyW=W*.60,wheelX=L*.32,wheelZ=W*.385,wheelR=.31,tyreW=W*.17;

  // Ladder chassis, axles and leaf springs.
  box(r,'iron',0,.33,0,L*.86,.09,W*.34,IRON_DARK);
  for(const side of [-1,1]){
    box(r,'iron',0,.36,side*bodyW*.46,L*.80,.07,.06,IRON,.015);
    const axle=cylinder(r,'iron',side*wheelX,wheelR,0,.035,W*.74,IRON);axle.rotation.x=Math.PI/2;
    for(const z of [-1,1]){const spring=slab('iron',side*wheelX,.40,z*W*.24,L*.2,.035,.05,IRON_DARK);spring.rotation.z=side*.05;}
  }

  // One shaped enamel shell: bumper nose, raked cowl, dash, footwell, rear deck.
  plain(extrude([[-L*.455,.36],[-L*.478,.50],[-L*.47,.74],[-L*.43,.83],[-L*.25,.98],[-L*.205,1.0],[-L*.19,.94],[-L*.185,.58],[L*.105,.58],[L*.105,.86],[L*.475,.86],[L*.475,.44],[L*.42,.36]],bodyW,.035),'paint',GREEN);
  // Cream coach line and a darker sill, as flat strips proud of the shell.
  for(const side of [-1,1]){
    slab('cart-enamel',L*.29,.78,side*(bodyW/2+.004),L*.36,.045,.012,CREAM);
    const cowlLine=slab('cart-enamel',-L*.345,.80,side*(bodyW/2+.004),L*.2,.04,.012,CREAM);cowlLine.rotation.z=-.62*(.15/(L*.18));
    slab('iron',L*.01,.43,side*(bodyW/2+.006),L*.86,.07,.016,IRON_DARK);
    // Running board between the fenders.
    box(r,'rubber',-L*.04,.50,side*(bodyW/2+W*.075),L*.3,.035,W*.15,MAT,.012);
  }

  // Arched fenders with a rolled lip, and mud flaps behind each wheel.
  const arch=(()=>{const s=new THREE.Shape();s.absarc(0,0,wheelR+.10,.08,Math.PI-.08,false);s.absarc(0,0,wheelR+.055,Math.PI-.08,.08,true);return s;})();
  for(const xs of [-1,1])for(const zs of [-1,1]){
    const g=new THREE.ExtrudeGeometry(arch,{depth:tyreW+.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:10});g.translate(0,0,-(tyreW+.05)/2);
    plain(g,'paint',GREEN_DARK,xs*wheelX,wheelR,zs*wheelZ);
    slab('rubber',xs*wheelX+wheelR+.085,.30,zs*wheelZ,.02,.2,tyreW*.9,MAT);
    // Wheel: tyre with tread blocks, cream rim, iron hub, brass nuts.
    const tyre=cylinder(r,'rubber',xs*wheelX,wheelR,zs*wheelZ,wheelR,tyreW,TYRE);tyre.rotation.x=Math.PI/2;
    for(let i=0;i<14;i++){const a=i*Math.PI/7;const tread=slab('rubber',xs*wheelX+Math.sin(a)*(wheelR-.006),wheelR+Math.cos(a)*(wheelR-.006),zs*wheelZ,.085,.035,tyreW*1.04,TREAD);tread.rotation.z=-a;}
    const face=zs*(wheelZ+tyreW/2);
    const rim=cylinder(r,'cart-enamel',xs*wheelX,wheelR,face-zs*.004,wheelR*.60,.03,CREAM_DARK);rim.rotation.x=Math.PI/2;
    const well=cylinder(r,'iron',xs*wheelX,wheelR,face+zs*.006,wheelR*.44,.024,IRON_DARK);well.rotation.x=Math.PI/2;
    const hub=cylinder(r,'brass',xs*wheelX,wheelR,face+zs*.018,wheelR*.17,.03,BRASS);hub.rotation.x=Math.PI/2;
    for(let i=0;i<5;i++){const a=i*Math.PI*.4+.3;const nut=plain(new THREE.CylinderGeometry(.016,.016,.02,6),'iron',IRON,xs*wheelX+Math.sin(a)*wheelR*.31,wheelR+Math.cos(a)*wheelR*.31,face+zs*.02);nut.rotation.x=Math.PI/2;}
    const bead=torus(r,'iron',xs*wheelX,wheelR,face-zs*.002,wheelR*.62,.012,IRON);bead.rotation.set(0,0,0);
  }

  // Nose: bumper on brackets, slatted grille, bezelled lamps, badge and plate.
  box(r,'iron',-L*.487,.47,0,.05,.075,W*.80,IRON,.02);
  for(const side of [-1,1]){
    slab('iron',-L*.475,.47,side*bodyW*.3,.05,.04,.05,IRON_DARK);
    const lamp=plain(new THREE.CylinderGeometry(.075,.085,.07,12),'iron',IRON,-L*.468,.69,side*bodyW*.33);lamp.rotation.z=Math.PI/2;
    const lens=plain(new THREE.CylinderGeometry(.062,.062,.02,12),'glass',0xe6d596,-L*.505,.69,side*bodyW*.33);lens.rotation.z=Math.PI/2;
    const bezel=torus(r,'brass',-L*.505,.69,side*bodyW*.33,.068,.011,BRASS);bezel.rotation.y=Math.PI/2;
  }
  slab('rubber',-L*.480,.62,0,.02,.17,bodyW*.36,TYRE);
  for(let i=0;i<5;i++)slab('iron',-L*.488,.555+i*.033,0,.014,.014,bodyW*.36,IRON);
  const badge=plain(new THREE.CylinderGeometry(.045,.045,.014,10),'brass',BRASS,-L*.455,.80,0);badge.rotation.z=Math.PI/2-.42;
  slab('paper',-L*.493,.40,0,.012,.085,.26,0xe7dcbb);slab('iron',-L*.490,.40,0,.012,.105,.28,IRON_DARK);

  // Dash, column, wheel, pedals and a ribbed floor mat.
  box(r,'wood',-L*.205,.93,0,.05,.14,bodyW*.94,WOOD,.015);
  for(const z of [-.14,.02]){const dial=plain(new THREE.CylinderGeometry(.036,.036,.016,10),'brass',BRASS,-L*.193,.94,z);dial.rotation.z=Math.PI/2;}
  const column=cylinder(r,'iron',-L*.165,1.02,-bodyW*.22,.018,.34,IRON_DARK);column.rotation.z=-.62;
  const steering=torus(r,'rubber',-L*.13,1.16,-bodyW*.22,.16,.02,TYRE);steering.rotation.y=Math.PI/2;steering.rotation.z=.62;
  for(let i=0;i<3;i++){const spoke=slab('iron',-L*.13,1.16,-bodyW*.22,.014,.30,.02,IRON);spoke.rotation.set(i*Math.PI/3*2,0,-.62+Math.PI/2,'ZYX');}
  slab('rubber',-L*.04,.585,0,L*.27,.02,bodyW*.9,MAT);
  for(let i=0;i<6;i++)slab('rubber',-L*.15+i*L*.044,.598,0,.018,.012,bodyW*.86,TREAD);
  for(const z of [-.3,-.14]){const pedal=slab('iron',-L*.172,.67,bodyW*z,.02,.10,.08,IRON);pedal.rotation.z=.5;}

  // Bench: boxed base with a battery door, two buttoned cushions and backs.
  box(r,'paint',L*.045,.74,0,L*.14,.30,bodyW*.98,GREEN_DARK,.02);
  slab('iron',-L*.027,.74,bodyW*.2,.012,.18,.3,IRON_DARK);const latch=plain(new THREE.CylinderGeometry(.018,.018,.02,8),'brass',BRASS,-L*.031,.74,bodyW*.08);latch.rotation.z=Math.PI/2;
  for(const side of [-1,1]){
    box(r,'rubber',L*.04,.935,side*bodyW*.245,L*.15,.10,bodyW*.47,TAN,.04);
    const back=box(r,'rubber',L*.118,1.22,side*bodyW*.245,.085,.40,bodyW*.47,TAN,.035);back.rotation.z=-.12;
    for(const y of [1.12,1.32])for(const z of [-.12,.12]){const stud=plain(new THREE.CylinderGeometry(.012,.012,.014,6),'brass',BRASS,L*.118-.047+(y-1.22)*.12,y,side*bodyW*.245+z*bodyW);stud.rotation.z=Math.PI/2;}
    // Hip rail.
    const rail=torus(r,'iron',L*.04,.98,side*bodyW*.5,.13,.014,IRON);rail.rotation.x=0;rail.scale.set(1,.75,1);
  }

  // Canopy on four raked stanchions, with gutter lip, liner and fold-down screen frame.
  const roofY=2.02,roofL=L*.66,roofX=-L*.035,roofW=W*.94;
  for(const side of [-1,1]){
    const front=cylinder(r,'iron',-L*.255,1.50,side*bodyW*.47,.022,1.06,IRON);front.rotation.z=.19;
    const rear=cylinder(r,'iron',L*.175,1.44,side*bodyW*.47,.022,1.16,IRON);rear.rotation.z=-.07;
    slab('iron',roofX,roofY-.085,side*bodyW*.47,roofL*.94,.03,.03,IRON_DARK);
    // Screen frame side and a brass wing nut where it hinges.
    const hinge=plain(new THREE.CylinderGeometry(.02,.02,.05,8),'brass',BRASS,-L*.232,1.38,side*bodyW*.47);hinge.rotation.x=Math.PI/2;
  }
  for(const y of [1.38,1.93]){const bar=slab('iron',-L*.232-(y-1.38)*.19,y,0,.026,.026,bodyW*.94,IRON);bar.rotation.z=.19;}
  box(r,'cart-enamel',roofX,roofY,0,roofL,.085,roofW,CREAM,.04);
  box(r,'paint',roofX,roofY-.048,0,roofL*.93,.03,roofW*.92,GREEN_DARK,.012);
  for(const side of [-1,1])slab('cart-enamel',roofX,roofY+.03,side*(roofW/2-.02),roofL*.96,.035,.03,CREAM_DARK);
  for(const x of [-1,1])slab('cart-enamel',roofX+x*(roofL/2-.02),roofY+.03,0,.03,.035,roofW*.9,CREAM_DARK);
  for(let i=0;i<5;i++)slab('cart-enamel',roofX-roofL*.36+i*roofL*.18,roofY+.047,0,.02,.012,roofW*.8,CREAM_DARK);
  cylinder(r,'iron',roofX,roofY+.065,0,.10,.05,IRON_DARK);cylinder(r,'brass',roofX,roofY+.095,0,.08,.02,BRASS);
  const beacon=cylinder(r,'glass',roofX,roofY+.17,0,.068,.14,0xdba04d,.052);beacon.material=new THREE.MeshBasicMaterial({color:0xdb9d42});
  cylinder(r,'iron',roofX,roofY+.25,0,.058,.02,IRON_DARK);

  // Working bed: planks, staked side boards, strapped tailgate, mesh headboard.
  const bedX=L*.295,bedL=L*.35,bedW=bodyW*1.02,bedY=.895;
  for(let i=0;i<5;i++)slab('wood',bedX,bedY,(i-2)*bedW*.196,bedL,.035,bedW*.185,i%2?WOOD:WOOD_DARK);
  for(const side of [-1,1]){
    for(const y of [1.0,1.15])box(r,'wood',bedX,y,side*(bedW/2+.01),bedL,.115,.035,y>1.1?WOOD:WOOD_DARK,.008);
    for(const x of [-.42,0,.42])slab('iron',bedX+x*bedL,1.07,side*(bedW/2+.033),.035,.36,.014,IRON);
  }
  for(const y of [1.0,1.15])box(r,'wood',L*.468,y,0,.035,.115,bedW,WOOD,.008);
  for(const z of [-.3,.3]){slab('iron',L*.488,1.07,z*bedW,.012,.32,.05,IRON);const pin=plain(new THREE.CylinderGeometry(.014,.014,.02,6),'brass',BRASS,L*.495,1.15,z*bedW);pin.rotation.z=Math.PI/2;}
  for(let i=0;i<7;i++)slab('iron',L*.125,1.28,(i-3)*bedW*.15,.014,.52,.014,IRON);
  for(const y of [1.04,1.53])slab('iron',L*.125,y,0,.024,.024,bedW,IRON);

  // Greenkeeper's kit: fuel can, coiled hose, rake and spade, ball pail, pins.
  box(r,'rust',L*.20,1.08,bedW*.27,.22,.34,.15,0xd4604a,.03);
  const cap=plain(new THREE.CylinderGeometry(.03,.03,.04,8),'brass',BRASS,L*.185,1.27,bedW*.27);cap.rotation.z=.3;
  slab('iron',L*.215,1.275,bedW*.27,.10,.018,.03,IRON_DARK);
  for(let i=0;i<3;i++){const coil=torus(r,'rubber',L*.33,.94+i*.05,-bedW*.2,.17-i*.012,.028,i%2?HOSE:HOSE);coil.rotation.x=Math.PI/2;}
  const pail=plain(new THREE.CylinderGeometry(.115,.09,.2,12),'iron',IRON,L*.40,1.01,bedW*.22);
  cylinder(r,'iron',L*.40,.925,bedW*.22,.088,.02,IRON_DARK);
  for(let i=0;i<6;i++){const a=i*1.05;plain(new THREE.SphereGeometry(.033,7,5),'cart-enamel',CREAM,L*.40+Math.cos(a)*(i<5?.055:0),1.085+(i<5?0:.03),bedW*.22+Math.sin(a)*(i<5?.055:0));}
  const rake=cylinder(r,'wood',L*.30,1.36,bedW*.03,.017,1.05,WOOD);rake.rotation.set(.12,0,.42);
  const rakeHead=slab('iron',L*.085,1.79,bedW*.09,.03,.03,.30,IRON);rakeHead.rotation.z=.42;
  for(let i=0;i<7;i++){const tine=slab('iron',L*.085-.03,1.755,bedW*.09+(i-3)*.045,.012,.07,.012,IRON);tine.rotation.z=.42;}
  const spade=cylinder(r,'wood',L*.36,1.30,-bedW*.36,.018,.92,WOOD);spade.rotation.set(-.08,0,-.2);
  const blade=box(r,'iron',L*.33,.98,-bedW*.335,.03,.24,.17,IRON,.012);blade.rotation.z=-.2;
  // Three spare pins with their flags furled against the staff.
  for(let i=0;i<3;i++){
    const lean=.5+i*.045,z=bedW*(.02+i*.07),pin=cylinder(r,'cart-enamel',L*.385,1.42,z,.011,1.32,i===1?CREAM:CREAM);pin.rotation.set(.05*i,0,-lean*.4);
    const flag=slab('rust',L*.385+.26*lean*.78+.01,1.92-i*.03,z-.035*i,.02,.15,.10,i===1?0xd4604a:0xd4604a);flag.rotation.z=-lean*.4;
  }
  return r;
}
