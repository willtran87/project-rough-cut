// Silhouette geometry and readable mechanical assemblies. Everything joins the
// existing material batches and breakaway pivots; no per-frame detail work.
export function panelLoft(THREE,rings,bevel=.06){
 const p=[],uv=[],index=[];
 for(const [z,w,low,high]of rings){const b=Math.min(bevel,(high-low)*.35);
  for(const [x,y]of [[-w+b,low],[w-b,low],[w,low+b],[w,high-b],[w-b,high],[-w+b,high],[-w,high-b],[-w,low+b]]){p.push(x,y,z);uv.push(x,z);}
 }
 for(let r=0;r<rings.length-1;r++)for(let i=0;i<8;i++){const a=r*8+i,n=r*8+(i+1)%8,b=a+8;index.push(a,n,b,n,n+8,b);}
 for(let i=1;i<7;i++){index.push(0,i+1,i);const b=(rings.length-1)*8;index.push(b,b+i,b+i+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g;
}
export function vehicleTireGeometry(THREE,r){
 const points=[[.48,-.105],[.68,-.145],[.88,-.145],[.99,-.095],[1,0],[.99,.095],[.88,.145],[.68,.145],[.48,.105]].map(([radius,y])=>new THREE.Vector2(radius*r,y));
 const g=new THREE.LatheGeometry(points,16);g.rotateZ(Math.PI/2);return g;
}
export function addWheelCraft({THREE,wheel,side,r,mower,put,box,cylinder}){
 const ring=put(new THREE.TorusGeometry(r*.66,.019,5,18),'iron',side*.152,0,0,1,1,1,0,wheel);ring.rotation.y=Math.PI/2;
 if(!mower){
  const dish=put(new THREE.TorusGeometry(r*.43,.015,4,16),'iron',side*.142,0,0,1,1,1,0,wheel);dish.rotation.y=Math.PI/2;
  box('rubber',side*.156,r*.56,.038,.02,.03,.014,0,wheel);
 }
 // The mower's rear hub caps sat 1 cm outside its collision hull; keep them inside.
 const cap=put(cylinder,'iron',side*(mower?.17:.176),0,0,r*.18,.072,r*.18,0,wheel);cap.rotation.z=Math.PI/2;
 for(const face of [-1,1])for(let i=0;i<8;i++){const a=i*Math.PI/4;const slot=box('rubber',face*.157,Math.cos(a)*r*.52,Math.sin(a)*r*.52,.012,r*.13,.035,0,wheel);slot.rotation.x=a;}
 if(mower){
  for(let i=0;i<16;i++)for(const sign of [-1,1]){
   const a=i*Math.PI/8;const tread=box('rubber',sign*.075,Math.cos(a)*(r+.006),Math.sin(a)*(r+.006),.145,.045,.09,0,wheel);tread.rotation.set(a,sign*.24,0);
  }
 }else{
  // Low-profile turf-saver shoulder ribs keep the golf cart tires sleek.
  for(let i=0;i<16;i++)for(const sign of [-1,1]){
   const a=i*Math.PI/8+(sign>0?.09:0);
   const lug=box('rubber',sign*.094,Math.cos(a)*(r-.010),Math.sin(a)*(r-.010),.078,.016,.048,0,wheel);
   lug.rotation.set(a,sign*.22,0);
  }
 }
}
export function addVehicleCraft({THREE,mower,body,parts,box,put,cylinder,rail}){
 const ring=(parent,type,x,y,z,r,t=.018,axis='z')=>{const m=put(new THREE.TorusGeometry(r,t,4,12),type,x,y,z,1,1,1,0,parent);if(axis==='x')m.rotation.y=Math.PI/2;if(axis==='y')m.rotation.x=Math.PI/2;return m;};
 const tube=(parent,type,a,b,r)=>{const d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),m=put(cylinder,type,...a,r,d.length(),r,0,parent);m.position.addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;};
 if(!mower){
  // Sculpted hood creases, side body rub-rails, battery-bay louvers & suspension.
  for(const side of [-1,1]){
   rail(parts.hood,[[side*.49,.84,-1.44],[side*.69,.95,-1.22],[side*.75,1.05,-.82],[side*.71,1.04,-.52]],.016,'iron');
   // Molded lower rocker & rear fender rub-strips with end rivets.
   rail(body,[[side*.835,.66,-.68],[side*.85,.71,-.36],[side*.85,.71,.58],[side*.835,.67,.78]],.026,'paint');
   box('rubber',side*.855,.62,.16,.024,.068,1.32,0,body);
   for(let l=0;l<5;l++)box('iron',side*.838,.79-.032*l,.32,.014,.016,.34,0,body);
   // Front double-wishbone A-arms, steering knuckles, and coil-over shock absorbers.
   tube(body,'iron',[side*.46,.39,-.96],[side*.75,.33,-.84],.026);
   tube(body,'iron',[side*.46,.39,-.72],[side*.75,.33,-.84],.026);
   tube(body,'iron',[side*.48,.48,-.84],[side*.73,.43,-.84],.022);
   box('iron',side*.76,.37,-.84,.055,.16,.07,0,body);
   // Rear multi-leaf spring packs, shackles, U-bolts, and hydraulic dampers.
   rail(body,[[side*.63,.45,.52],[side*.63,.34,.84],[side*.63,.45,1.16]],.02,'iron');
   for(const sz of [.52,1.16])box('iron',side*.63,.47,sz,.048,.07,.048,0,body);
   box('iron',side*.63,.36,.84,.065,.08,.09,0,body);
   for(const z of [-.84,.84]){
    tube(body,'iron',[side*.66,.34,z],[side*.57,.65,z+.08],.026);
    put(cylinder,'brass',side*.615,.50,z+.04,.032,.04,.032,0,body);
    const pts=[];for(let n=0;n<=24;n++){const t=n/24,a=t*Math.PI*6;pts.push(new THREE.Vector3(side*.63+Math.cos(a)*.052,.35+t*.24,z+.03+Math.sin(a)*.052));}
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.011,4,false),'iron',0,0,0,1,1,1,0,body);
   }
   // Seat bolster piping, wraparound tubular hip-restraints, armrests & belt buckles.
   rail(body,[[side*.70,1.06,-.02],[side*.74,1.075,.14],[side*.74,1.07,.50],[side*.66,1.06,.61]],.013,'iron');
   rail(body,[[side*.75,.93,.08],[side*.80,1.19,.13],[side*.80,1.19,.55],[side*.75,.95,.62]],.022,'iron');
   box('seat',side*.80,1.215,.34,.085,.055,.40,0,body);
   // Twin curved steel seatback spine uprights rising cleanly from the rear deck.
   rail(body,[[side*.42,.93,.70],[side*.42,1.22,.71],[side*.42,1.54,.69]],.022,'iron');
   box('iron',side*.42,.95,.71,.075,.05,.075,0,body);
   box('rubber',side*.12,1.08,.49,.055,.025,.18,side*.16,body);box('iron',side*.12,1.10,.40,.06,.024,.06,0,body);
   // Recessed twin headlamp buckets, outer bezels, stone guards & corner side-markers (flush in nose).
   box('rubber',side*.48,.815,-1.455,.265,.15,.032,0,parts.hood);
   for(const y of [.735,.895])box('iron',side*.48,y,-1.488,.275,.016,.016,0,parts.hood);
   for(const x of [-.13,.13])box('iron',side*.48+x,.815,-1.488,.017,.165,.016,0,parts.hood);
   for(let i=-1;i<=1;i++)box('iron',side*.48+i*.05,.815,-1.493,.010,.125,.008,0,parts.hood);
   box('brass',side*.715,.82,-1.38,.020,.048,.075,side*.24,parts.hood);
   // Roof side perimeter ribs & interior ceiling passenger grab handles.
   rail(parts.roof,[[side*.83,2.49,-1.03],[side*.92,2.54,-.70],[side*.94,2.57,.66],[side*.85,2.50,1.27]],.02,'iron');
   rail(parts.roof,[[side*.58,2.455,-.18],[side*.58,2.41,-.12],[side*.58,2.41,.22],[side*.58,2.455,.28]],.014,'rubber');
  }
  // Front steering tie-rod, rear live axle tube, and central differential housing.
  tube(body,'iron',[-.74,.33,-.77],[.74,.33,-.77],.018);
  tube(body,'iron',[-.78,.35,.84],[.78,.35,.84],.044);
  put(cylinder,'iron',0,.36,.84,.135,.22,.135,0,body);
  ring(body,'brass',0,.36,.96,.095,.012);
  // Dashboard console: column boot, key switch + brass tag, rocker switches,
  // glovebox, passenger grab bar, F/N/R selector lever, and PARK brake pedal.
  box('rubber',0,.98,-.435,1.38,.16,.045,0,body);
  tube(body,'iron',[-.36,.65,-.50],[-.36,1.16,-.35],.034);
  for(let b=0;b<4;b++)ring(body,'rubber',-.36,.69+b*.028,-.488+b*.009,.048-.003*b,.012,'y');
  for(const x of [-.02,.08,.18]){box('iron',x,.99,-.41,.044,.048,.022,0,body);box('rubber',x,.995,-.398,.028,.032,.018,0,body);}
  for(let c=0;c<4;c++)box(c<3?'lamp':'iron',-.265+c*.024,1.02,-.428,.017,.014,.01,0,body);
  box('seat',.51,.975,-.415,.30,.105,.022,0,body);box('iron',.51,1.005,-.40,.085,.016,.016,0,body);
  rail(body,[[.35,1.055,-.42],[.37,1.075,-.385],[.65,1.075,-.385],[.67,1.055,-.42]],.015,'iron');
  // Ignition cylinder with key & stamped brass fleet tag, plus F/N/R selector on seat riser.
  ring(body,'iron',-.12,.98,-.412,.024,.007);box('iron',-.12,.98,-.395,.008,.026,.024,0,body);
  box('brass',-.115,.948,-.39,.028,.042,.007,.18,body);
  box('rubber',-.08,.81,-.052,.09,.11,.028,0,body);
  tube(body,'iron',[-.08,.81,-.045],[-.08,.83,-.115],.012);
  box('rubber',-.08,.83,-.122,.068,.024,.024,0,body);
  ring(body,'brass',.04,.81,-.048,.022,.006);
  // Wide ribbed service/PARK brake pedal & accelerator pedal.
  {const brk=box('rubber',-.46,.71,-.47,.15,.024,.21,0,body);brk.rotation.x=-.32;
   const pk=box('iron',-.46,.755,-.52,.11,.02,.075,0,body);pk.rotation.x=-.42;
   const gas=box('rubber',-.23,.705,-.48,.085,.022,.23,0,body);gas.rotation.x=-.38;}
  // Rear 48V finned traction motor & high-voltage cable loom underneath battery bay.
  const motor=put(cylinder,'iron',.28,.44,.90,.125,.38,.125,0,body);motor.rotation.z=Math.PI/2;
  for(const x of [.14,.21,.28,.35,.42])ring(body,'iron',x,.44,.90,.14,.013,'x');
  rail(body,[[-.44,.66,1.30],[-.32,.56,1.26],[-.04,.52,1.22],[.18,.46,1.08]],.02,'rubber');
  // Louvered rear battery service hatch vents.
  box('rubber',0,.63,1.455,.58,.10,.014,0,parts.hatch);
  for(let i=0;i<5;i++)box('iron',-.22+i*.11,.63,1.466,.032,.085,.016,0,parts.hatch);
  // Cohesive rear bagwell hoop (z = 1.12..1.38, zero overlap with upper sweater basket!).
  rail(body,[[-.42,.92,1.08],[-.40,1.08,1.12],[0,1.09,1.14],[.40,1.08,1.12],[.42,.92,1.08]],.02,'iron');
  box('iron',0,.80,1.10,.05,.54,.05,0,body);
  for(const side of [-1,1]){
   // Rear wraparound tubular corner guards & bumper brackets.
   rail(body,[[side*.76,.45,1.20],[side*.82,.45,1.45],[side*.52,.45,1.53]],.042,'iron');
   box('rubber',side*.56,.47,1.54,.24,.10,.048,0,body);
   // Bagwell rubber cradles & cam-lock retention straps.
   box('rubber',side*.23,1.08,1.15,.22,.055,.08,0,body);
   box('brass',side*.23,1.08,1.20,.048,.042,.018,0,body);
   // Roof rain-gutter lips, brass rivets, and rear canopy grab tabs.
   rail(parts.roof,[[side*.91,2.53,.72],[side*.91,2.53,1.26],[side*.77,2.49,1.35]],.024,'paint');
   box('iron',side*.88,2.545,.10,.036,.024,2.16,0,parts.roof);
   for(let r=-3;r<=3;r++)box('brass',side*.88,2.562,r*.31,.018,.012,.018,0,parts.roof);
  }
  // Right bagwell cradle: stitched canvas golf bag, side pocket & 4 fanned clubs.
  {const bx=.23,bz=1.22;
   put(cylinder,'rubber',bx,.60,bz+.03,.152,.09,.145,0,body);
   const bag=put(cylinder,'workCanvas',bx,.92,bz,.146,.62,.138,0,body);bag.rotation.x=.09;
   const cuff=put(cylinder,'rubber',bx,1.23,bz-.03,.154,.065,.146,0,body);cuff.rotation.x=.09;
   box('workCanvas',bx,.88,bz+.145,.15,.28,.065,0,body);
   box('brass',bx,.99,bz+.18,.09,.022,.014,0,body);
   rail(body,[[bx+.12,1.16,bz+.06],[bx+.18,.98,bz+.13],[bx+.12,.76,bz+.08]],.016,'rubber');
   // Driver wood, two irons, and a brass blade putter rising cleanly behind the basket.
   const clubs=[[-.055,.32,'iron',.072,.048,.052,.14],[-.015,.27,'iron',.052,.028,.024,.08],[.028,.25,'iron',.050,.028,.022,-.06],[.065,.22,'brass',.058,.024,.020,-.12]];
   for(const [dx,len,headMat,hw,hh,hd,lean]of clubs){
    const sx=bx+dx,sz=bz-.03+(dx*.2),shaft=put(cylinder,'iron',sx,1.25+len*.5,sz,.008,len,.008,0,body);
    shaft.rotation.set(.08,0,lean);
    box('rubber',sx,1.25+len*.25,sz,.016,.10,.016,0,body);
    box(headMat,sx-lean*.12,1.26+len,sz-.012,hw,hh,hd,lean,body);
   }
  }
  // Left bagwell cradle: groundskeeping turf-corer T-probe, brass flagstick & coiled lead.
  {const lx=-.23,lz=1.21;
   put(cylinder,'rubber',lx,.62,lz,.11,.12,.11,0,body);
   put(cylinder,'iron',lx-.04,.96,lz,.014,.74,.014,0,body);
   box('iron',lx-.04,1.33,lz,.18,.024,.024,0,body);
   box('brass',lx-.04,.74,lz,.038,.18,.038,0,body);
   put(cylinder,'brass',lx+.05,1.04,lz-.01,.010,.92,.010,0,body);
   box('workCanvas',lx+.095,1.44,lz-.01,.09,.07,.012,0,body);
   for(let c=0;c<3;c++)ring(body,'rubber',lx,1.02,lz+.07+.016*c,.085,.014);
  }
  // Rolled rear canopy weather valence, brass snaps, fleet plate & rear step bumper.
  const valence=put(cylinder,'workCanvas',0,2.445,1.30,.044,1.48,.044,0,parts.roof);valence.rotation.z=Math.PI/2;
  for(const sx of [-.46,.46]){
   box('rubber',sx,2.445,1.335,.04,.115,.026,0,parts.roof);
   box('brass',sx,2.42,1.35,.048,.032,.014,0,parts.roof);
  }
  for(const rx of [-.60,-.30,0,.30,.60])box('iron',rx,2.608,.08,.022,.014,2.10,0,parts.roof);
  box('rubber',0,2.56,-.99,1.60,.024,.06,0,parts.roof);
  box('rubber',0,2.54,1.28,1.56,.024,.06,0,parts.roof);
  // Central rear step-bumper & Grounds 04 number plate above battery hatch.
  box('iron',0,.46,1.38,.64,.055,.26,0,body);
  box('rubber',0,.46,1.525,.56,.09,.055,0,body);
  for(let s=-3;s<=3;s++)box('iron',s*.072,.51,1.525,.042,.012,.046,0,body);
  box('iron',0,.86,1.448,.34,.115,.02,0,body);
  box('workCanvas',0,.86,1.460,.30,.088,.010,0,body);
  for(const px of [-.09,-.03,.04,.10])box('rubber',px,.86,1.467,.026,.048,.008,0,body);
  for(const x of [-.54,-.27,0,.27,.54])box('iron',x,2.485,1.325,.034,.05,.038,0,parts.roof);
 }else{
  // A dense rear power pack gives the mower weight from both chase angles.
  put(panelLoft(THREE,[[.98,.62,.85,1.36],[1.2,.82,.83,1.6],[1.68,.76,.82,1.5],[1.83,.63,.85,1.25]],.09),'mower',0,0,0,1,1,1,0,body);
  box('rubber',0,1.13,1.844,1.08,.43,.025,0,body);
  ring(body,'iron',0,1.15,1.865,.25,.035);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;rail(body,[[0,1.15,1.88],[Math.cos(a)*.21,1.15+Math.sin(a)*.21,1.88]],.018,'iron');}
  for(let i=0;i<5;i++)box('iron',-.45+i*.225,1.14,1.9,.023,.38,.015,0,body);
  for(const side of [-1,1]){
   const tank=put(cylinder,side<0?'iron':'rust',side*.88,1.44,1.25,.2,.5,.2,0,body);
   put(cylinder,'iron',side*.88,1.72,1.25,.07,.06,.07,0,body);
   for(const y of [1.29,1.58])ring(body,'iron',side*.88,y,1.25,.205,.02,'y');
   rail(body,[[side*.88,1.2,1.25],[side*1.08,1.03,1],[side*1.16,.8,.65]],.025,'rubber');
   // Side drive pulleys, a heavy belt and cast gearbox ribs.
   for(const z of [.35,.86]){const pulley=put(cylinder,'iron',side*1.285,.88,z,.18,.07,.18,0,body);pulley.rotation.z=Math.PI/2;ring(body,'rubber',side*1.325,.88,z,.18,.025,'x');}
   rail(body,[[side*1.325,1.06,.35],[side*1.325,1.06,.86]],.026,'rubber');
   rail(body,[[side*1.325,.7,.35],[side*1.325,.7,.86]],.026,'rubber');
   for(let i=0;i<5;i++)box('iron',side*1.14,.62+i*.055,.86,.14,.023,.42,0,body);
   // Reinforced triangular bumper cheeks, pivot plates and hydraulic piston.
   tube(body,'rust',[side*.8,.56,-1.66],[side*1.13,.87,-1.35],.085);
   tube(body,'iron',[side*.8,.72,-.4],[side*1.08,.47,-1.08],.055);
   tube(body,'brass',[side*1.08,.47,-1.08],[side*1.24,.36,-1.45],.028);
   for(const z of [-1.62,-1.36]){const pin=put(cylinder,'iron',side*1.1,.66,z,.06,.12,.06,0,body);pin.rotation.z=Math.PI/2;}
   // Raised panel borders and chips break up the broad bonnet surfaces.
   rail(body,[[side*.83,1.37,-1.48],[side*.99,1.49,-1.2],[side*.99,1.49,-.68],[side*.84,1.32,-.29]],.021,'rust');
   for(let i=0;i<5;i++)box('brass',side*(.9-i*.015),1.455,-1.22+i*.12,.05,.013,.045,i*.3,body);
  }
  // Intake manifold and clamp collars below the driver's operating platform.
  rail(body,[[-.79,1.16,.87],[-.68,1.48,1.04],[-.3,1.62,1.18],[.3,1.62,1.18]],.075,'rubber');
  for(const x of [-.1,.22])ring(body,'iron',x,1.62,1.18,.078,.012,'x');
  box('iron',0,1.64,1.47,.61,.08,.36,0,body);
  for(let i=0;i<6;i++)box('rubber',-.24+i*.096,1.688,1.47,.042,.012,.24,0,body);
  // Broad welded cheek plates and heat shields, rather than extra loose props.
  // Their profiles remain inside the existing collision and culling envelopes.
  for(const side of [-1,1]){
   put(panelLoft(THREE,[[-1.77,.15,.57,.84],[-1.47,.22,.53,1.02],[-1.1,.16,.56,.89]],.04),'rust',side*.79,0,0,1,1,1,0,body);
   rail(body,[[side*.71,.84,-1.73],[side*.9,1.02,-1.47],[side*.88,.9,-1.14]],.027,'iron');
   box('iron',side*1.14,1.40,.91,.09,.39,.67,0,body);
   for(let i=0;i<4;i++)box('rubber',side*1.193,1.40,.68+i*.15,.015,.25,.065,0,body);
   rail(body,[[side*.9,1.27,.45],[side*1.2,1.04,.18],[side*1.25,.73,-.38]],.052,'rubber');
   for(const y of [1.12,1.19])put(cylinder,'brass',side*1.07,y,.30,.065,.04,.065,0,body);
  }
 }
}
export function addDeckCraft({THREE,deck,box,put,cylinder,rail}){
 const rim=put(new THREE.TorusGeometry(.83,.035,4,20),'iron',0,.08,0,1,.85,1,0,deck);rim.rotation.x=Math.PI/2;
 for(const side of [-1,1]){
  // Low gauge wheels and fork brackets support the cutting deck physically.
  box('iron',side*.62,.01,.46,.08,.26,.07,0,deck);
  const wheel=put(cylinder,'rubber',side*.62,-.1,.46,.115,.13,.115,0,deck);wheel.rotation.z=Math.PI/2;
  const hub=put(cylinder,'iron',side*.62,-.1,.46,.046,.15,.046,0,deck);hub.rotation.z=Math.PI/2;
  rail(deck,[[side*.28,.2,.55],[side*.52,.38,.4],[side*.64,.12,.09]],.025,'rubber');
  for(let i=0;i<3;i++){const tab=box('mower',side*(.69+i*.035),-.08,.16-i*.12,.035,.13,.085,0,deck);tab.rotation.z=side*.25;}
 }
 for(let i=0;i<4;i++)box('rust',-.37+i*.25,.2,-.39,.11,.025,.19,(i%2?.3:-.2),deck);
}
