// Small silhouette and surface details use the existing pixel maps and join
// each vehicle's material batches. No extra lights, textures or update loop.
export function addVehicleDetail({THREE,mower,body,parts,box,put,cylinder,rail,openMouth=false}){
 if(mower){
  // A heavy divided brow shields the lamps; the lower jaw remains visible.
  for(const side of [-1,1]){
   const brow=box('rust',side*.68,1.38,-1.9,.72,.1,.14,0,body);brow.rotation.z=side*.14;
   box('iron',side*.89,1.08,-1.91,.11,.39,.08,0,body);
   for(const z of [-.32,.12,.56]){
    box('rust',side*1.25,.92,z,.12,.26,.31,0,body);
    box('brass',side*1.318,.96,z,.02,.055,.2,-side*.3,body);
   }
   // External hydraulic rams with bright piston ends and paired hose loops.
   rail(body,[[side*.7,.82,-.28],[side*1.03,.55,-.82],[side*1.25,.43,-1.1]],.07,'iron');
   rail(body,[[side*.84,1.03,-.22],[side*1.2,.9,-.45],[side*1.18,.42,-1.1]],.045,'rubber');
   for(const z of [-.38,.18,.72])box('iron',side*1.32,.93,z,.035,.07,.065,0,body);
   // Weld patches and large repair staples interrupt the clean factory shape.
   box('rust',side*1.135,1.18,-.72,.035,.2,.36,.03,body);
   for(let n=0;n<4;n++)box('iron',side*1.16,1.29,-.88+n*.09,.035,.035,.04,0,body);
  }
  // Dark belt recess and exposed cooling ribs behind the tooth-like grille.
  box('rubber',0,openMouth?1.20:1.09,-1.74,1.62,openMouth?.20:.36,.07,0,body);
  for(let n=0;n<13;n++)box('iron',-.72+n*.12,openMouth?1.20:1.08,-1.787,.035,openMouth?.20:.28,.025,0,body);
  if(!openMouth)rail(body,[[-1,.68,-1.8],[-.55,.57,-1.89],[0,.6,-1.9],[.58,.57,-1.89],[1,.68,-1.8]],.075,'rust');
  // Perforated exhaust heat shield and a second shorter, soot-blackened stack.
  put(cylinder,'rust',.93,2.17,.77,.14,.8,.14,0,body);
  for(let n=0;n<6;n++)box('rubber',.93,1.86+n*.12,.916,.14,.035,.012,0,body);
  put(cylinder,'iron',-.96,1.92,.86,.1,1.48,.1,0,body);
  rail(body,[[-.96,2.62,.86],[-.96,2.78,.92],[-.96,2.8,1.12]],.105,'rubber');
  for(const x of [-.96,.93])box('iron',x,1.8,.8,.28,.08,.26,0,body);
  // Diagonal braces make the roll cage look like a welded industrial frame.
  rail(body,[[-.87,1.08,1.03],[.7,2.88,.64]],.043,'rust');
  rail(body,[[.87,1.08,1.03],[-.7,2.88,.64]],.043,'iron');
  box('iron',0,.93,1.91,.68,.31,.035,0,body);
  for(let n=0;n<4;n++)box('brass',-.25+n*.16,.94,1.935,.07,.23,.012,.4,body);
 }else{
  // Overhead 5-panel panoramic rear-view mirror under the front canopy header.
  box('rubber',0,2.39,-.64,.82,.075,.042,0,parts.roof);
  for(const x of [-.34,.34])box('iron',x,2.435,-.64,.026,.055,.026,0,parts.roof);
  for(let p=-2;p<=2;p++)box('paint',p*.155,2.39,-.618,.14,.055,.008,0,parts.roof);
  // Seatback perimeter piping, fender brackets, mudflaps & windshield hardware.
  for(const side of [-1,1]){
   rail(body,[[side*.73,1.10,.56],[side*.73,1.57,.65],[side*.52,1.60,.66]],.016,'iron');
   for(const z of [-.84,.84]){
    box('iron',side*.84,.65,z,.16,.042,.38,0,body);
    for(const dz of [-.12,.12])box('iron',side*.93,.67,z+dz,.024,.032,.038,0,body);
   }
   // Rear rubber mudflaps with weighted iron bottom plates behind rear tires.
   box('rubber',side*.83,.30,1.18,.26,.22,.02,0,body);
   box('iron',side*.83,.20,1.188,.24,.032,.024,0,body);
   // Split windshield fold hinges, upper clip latches & A-pillar base boots.
   box('iron',side*.768,1.21,-.602,.072,.08,.065,0,parts.frame);
   box('rubber',side*.765,1.05,-.595,.076,.05,.075,0,parts.frame);
   box('rubber',side*.774,1.92,-.675,.062,.052,.062,0,parts.frame);
   for(const z of [-.73,1.08])box('iron',side*.78,2.47,z,.068,.032,.075,0,parts.roof);
   rail(body,[[side*.52,.47,.76],[side*.52,.37,.34],[side*.52,.47,-.18]],.032);
  }
  // Center split-windshield rubber fold bumper.
  box('rubber',0,1.21,-.60,.08,.042,.036,0,parts.frame);
  // Six-cell 48V deep-cycle battery bank & busbars visible behind the rear hatch.
  for(const x of [-.30,-.18,-.06,.06,.18,.30]){
   box('rubber',x,.63,1.345,.105,.21,.13,0,body);
   box('brass',x,.745,1.345,.026,.028,.026,0,body);
  }
  for(const x of [-.54,-.18,.18,.54])box('iron',x,1.37,.704,.024,.024,.012,0,body);
  rail(body,[[-.30,.76,1.345],[-.10,.775,1.355],[.10,.76,1.345],[.30,.775,1.35]],.014,'iron');
  for(const z of [-1.18,-.72])for(const x of [-.56,.56])box('iron',x,1.045,z,.04,.02,.04,0,parts.hood);
  // Tow-eye tab & lower bumper diagonal struts.
  box('iron',0,.40,-1.54,.09,.04,.08,0,parts.bumper);
  rail(parts.bumper,[[-.54,.43,-1.46],[-.46,.59,-1.48],[.46,.59,-1.48],[.54,.43,-1.46]],.02);
 }
}

export function addDeckDetail({THREE,deck,box,put,cylinder}){
 // Broad triangular guard teeth fit the existing cutting-deck hull. Sparse
 // bevelled edges catch moonlight without transparent strips or new materials.
 const shape=new THREE.Shape();shape.moveTo(-.075,.12);shape.lineTo(.075,.12);shape.lineTo(.035,-.16);shape.lineTo(-.03,-.12);shape.closePath();
 const tooth=new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:false,steps:1});tooth.rotateX(-Math.PI/2);
 for(let n=0;n<5;n++){
  const x=-.52+n*.26,z=-.58-Math.sqrt(Math.max(0,1-(x/.85)**2))*.09;
  put(tooth,n%2?'iron':'rust',x,-.025,z,1,1,1,n%2?.1:-.07,deck);
 }
 for(const side of [-1,1]){
  put(cylinder,'rubber',side*.41,.25,.15,.16,.055,.16,0,deck);
  put(cylinder,'iron',side*.41,.29,.15,.055,.035,.055,0,deck);
  box('rubber',0,.25,.15,.82,.045,.055,0,deck);
 }
 // Do not dispose the shared tooth until batchVehicleParts has copied it.
 return ()=>tooth.dispose();
}

export function buildCartWear({THREE,parts,body,box,batchVehicleParts}){
 const wear=[];
 function group(parent,threshold){const g=new THREE.Group();parent.add(g);wear.push({group:g,threshold});return g;}
 const roof=group(parts.roof,.025),nose=group(parts.hood,.18),rear=group(body,.35),torn=group(parts.roof,.65);
 for(let n=0;n<7;n++){
  const m=box('iron',.36+(n%3)*.11,2.628,-.58+n*.22,.042,.012,.16+(n%2)*.11,0,roof);m.rotation.y=.52;
 }
 for(let n=0;n<5;n++)box('iron',-.44+n*.09,.89+n*.022,-1.36,.055,.024,.010,-.28,nose);
 for(const side of [-1,1])for(let n=0;n<4;n++)box('iron',side*.845,.66+n*.028,.74+n*.11,.024,.03,.17,side*.18,rear);
 // A broad, irregular split reads above the driver as the roof starts failing.
 // Hidden until battered; prebatched and deformed with the roof, never spawned.
 for(let n=0;n<5;n++){
  const x=-.50+n*.20,z=.66+(n%2)*.06;
  box('rubber',x,2.632,z,.25,.012,.11,n%2?.18:-.12,torn);
  box('iron',x,2.642,z+.06,.21,.016,.024,n%2?.18:-.12,torn);
 }
 // Course mud: thrown up behind each rear wheel and along the sills from
 // the first metre of the night, long before any damage shows.
 const mud=group(body,0);
 for(const side of [-1,1])for(let n=0;n<11;n++){
  const h=Math.sin(n*12.9898+side*4.1)*43758.5453,f=h-Math.floor(h);
  box('timber',side*.848,.34+f*.34,.5+n*.075+f*.05,.014,.05+.09*f,.07+.11*(1-f),side*(.1+.2*f),mud);
 }
 for(let n=0;n<9;n++){const h=Math.sin(n*7.31)*43758.5453,f=h-Math.floor(h);box('timber',-.62+n*.155,.36+f*.26,1.405,.07+.1*f,.05+.1*(1-f),.012,0,mud);}
 for(const w of wear){batchVehicleParts(w.group);w.group.visible=false;}
 return wear;
}
