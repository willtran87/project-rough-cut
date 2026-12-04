// Architectural craft on existing buildings: all fittings use the chapter's
// textured material batches, with no extra textures, lights or update loop.
export function buildBackNineArchitecture({THREE,box,put,cylinder,COURSE}){
 let pieces=0;const b=(...args)=>{box(...args);pieces++;},p=(...args)=>{put(...args);pieces++;};
 function beam(type,a,c,width,depth=width){
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...c),delta=end.clone().sub(start);
  const g=new THREE.BoxGeometry(width,delta.length(),depth);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()));
  const mid=start.add(end).multiplyScalar(.5);p(g,type,mid.x,mid.y,mid.z);g.dispose();
 }
 function pipe(x,z,top,bottom,side){
  p(cylinder,'iron',x,(top+bottom)/2,z,.055,top-bottom,.055);
  for(let h=bottom+.4;h<top;h+=1.7){b('iron',x,h,z-.055,.22,.065,.16);b('brass',x+.08,h,z+.035,.025,.025,.025);}
  beam('iron',[x,bottom,z],[x+side*.28,bottom-.2,z+.18],.105);
  // Short irregular overflow stains are attached to the wall, below a joint.
  for(let n=0;n<4;n++)b('rubber',x+.08+n*.055,top-1.3-n*.21,z-.075,.028,1.2-n*.19,.012);
 }
 // The clubhouse elevations, roof and chimneys live in back-nine-clubhouse.js.
 // Garage roller mechanism stays above/alongside the existing opening.
 const shaft=new THREE.CylinderGeometry(.14,.14,11.4,12);shaft.rotateZ(Math.PI/2);p(shaft,'iron',-23,5.04,-800);shaft.dispose();
 // Garage roller mechanism, safety bollards and concrete threshold curb frame the open bay.
 b('stone',-23,.035,-799.85,10.6,.07,.52);
 for(const x of [-28.42,-17.58]){
  b('iron',x,2.53,-800.13,.12,4.94,.22);b('rust',x,2.53,-799.99,.035,4.9,.04);
  for(let h=.45;h<4.9;h+=.55)b('brass',x,h,-799.98,.065,.045,.025);
  b('iron',x,5.04,-800,.32,.4,.42);
  // Heavy painted steel jamb bollard anchored strictly against the outer door pier.
  b('stone',x,.11,-799.62,.34,.22,.34);
  p(cylinder,'brass',x,.56,-799.62,.105,.88,.105);
  for(const bh of [.38,.72])p(cylinder,'rubber',x,bh,-799.62,.109,.07,.109);
 }
 b('paint',-28.13,4.56,-800.25,.48,.55,.48);
 for(let n=0;n<5;n++)b('iron',-28.13,4.4+n*.075,-799.995,.34,.022,.025);
 // Rails, light housings and roof ties supply depth in the open bay.
 for(const x of [-28.42,-17.58]){
  b('iron',x,4.96,-803.6,.10,.10,6.5);
  // Curved tracks join the vertical jambs to the overhead rails.
  const points=Array.from({length:13},(_,i)=>{const a=i*Math.PI/24;return new THREE.Vector3(x,4.62+.34*Math.sin(a),-800-.34*(1-Math.cos(a)));});
  const guide=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),12,.05,5,false);p(guide,'iron',0,0,0);guide.dispose();
 }
 for(const z of [-802,-807,-812]){
  b('weatherboard',-23,4.7,z,11,.2,.18);
  // Twin fluorescent battens in a pressed-steel tray. The rear one is failing.
  b('iron',-23,4.58,z,2.7,.09,.36);for(const side of [-1,1]){b('iron',-23+side*1.33,4.53,z,.05,.1,.34);b(z===-812?'garageTube':'lamp',-23,4.515,z+side*.085,2.5,.045,.05);}
  for(const side of [-1,1])beam('weatherboard',[-23+side*5.3,3.85,z],[-23+side*4.45,4.7,z],.12);
 }
 // The side-wall service panel leaves the existing back-wall staff record
 // readable. All projections stay close to the walls, outside the parking bay.
 b('iron',-28.44,2.5,-807,.10,1.65,1.15);b('paint',-28.37,2.5,-807,.035,1.47,.98);
 for(let n=0;n<6;n++)b('iron',-28.34,2.87-n*.11,-807,.018,.03,.68);
 b('brass',-28.31,2.22,-806.63,.025,.19,.055);
 for(const z of [-807.2,-806.8])p(cylinder,'iron',-28.38,3.92,z,.035,1.65,.035);
 b('weatherboard',-19.8,2.7,-813.43,2.05,.16,.1);
 for(let n=0;n<4;n++){
  const x=-20.52+n*.48;b('wood',x,2.08,-813.34,.035,1.1,.045);
  b(n%2?'iron':'rust',x,1.54,-813.33,n%2?.28:.16,.18,.06);
 }
 // The slate shell keeps its exterior silhouette; separate timber boarding
 // and a connected frame describe its interior. Relay foundations are level.
 let shelterBoards=0,shelterRafters=0;
 for(const c of COURSE.checkpoints){
  const roofAngle=Math.atan2(1.2,5);
  for(const side of [-1,1]){
   // Close-boarded roof: narrow joints show construction without bright gaps.
   for(let row=0;row<14;row++){
    const dz=(row+.5)*5/14;
    const g=new THREE.BoxGeometry(8.24,.055,Math.hypot(5/14,1.2/14)-.012);
    g.rotateX(side*roofAngle);
    p(g,'wood',c.x,4.54-dz*.24,-c.y+side*dz);g.dispose();shelterBoards++;
   }
   b('wood',c.x+side*3.7,3.40,-c.y,.24,.24,8.3);
   b('wood',c.x,3.38,-c.y+side*4,7.65,.24,.24);
   // Gutters sit beyond the eaves. Their inner trough stays dark.
   b('iron',c.x,3.40,-c.y+side*5.09,8.6,.13,.18);
   b('rubber',c.x,3.47,-c.y+side*5.09,8.48,.025,.10);
   for(const x of [-3.7,-1.85,0,1.85,3.7])b('iron',c.x+x,3.32,-c.y+side*5.02,.045,.18,.25);
   for(const x of [-3.7,-2.22,-.74,.74,2.22,3.7]){
    beam('wood',[c.x+x,4.40,-c.y],[c.x+x,3.22,-c.y+side*4.92],.14,.18);shelterRafters++;
   }
   for(const dz of [-4,4]){
    beam('wood',[c.x+side*3.7,2.75,-c.y+dz],[c.x+side*3.05,3.38,-c.y+dz],.13);
    // Stepped masonry foundation pad + iron socket, straps and bolts ground the relay posts.
    b('masonry',c.x+side*3.7,.07,-c.y+dz,.54,.14,.54);
    b('stone',c.x+side*3.7,.15,-c.y+dz,.42,.05,.42);
    b('iron',c.x+side*3.7,.24,-c.y+dz,.30,.24,.30);
    for(const h of [.28,3.12]){
     b('iron',c.x+side*3.7,h,-c.y+dz+.135,.21,.16,.025);
     for(const dx of [-.065,.065])b('brass',c.x+side*3.7+dx,h,-c.y+dz+.154,.035,.035,.018);
    }
   }
   // Downpipes remain at the outside corners, clear of the drive-through.
   const px=c.x+side*4.05,pz=-c.y+side*5.10;
   p(cylinder,'iron',px,1.85,pz,.055,3.12,.055);
   for(const h of [.65,2.65])b('iron',px,h,pz-side*.06,.16,.055,.22);
   beam('iron',[px,.29,pz],[px+side*.20,.14,pz],.105);
  }
  b('wood',c.x,4.40,-c.y,8.24,.22,.18);
  // A wired hood replaces the unsupported luminous strip's silhouette.
  b('iron',c.x,3.27,-c.y,1.25,.08,.40);
  for(const x of [-.46,.46])b('iron',c.x+x,3.82,-c.y,.035,1.04,.035);
  b('iron',c.x+3.58,2.34,-c.y+4,.055,2.85,.055);
  b('paint',c.x+3.58,1.35,-c.y+4.06,.23,.3,.13);
  for(const side of [-1,1])b('brass',c.x+3.58+side*.07,1.35,-c.y+4.14,.025,.19,.02);
  b('iron',c.x,3.65,-c.y+3.87,7.2,.055,.055);
 }
 // Middle-distance and course-edge maintenance stores, pump cabinets, and the
 // starting shed get moonlit slate/fascia eave rims and faint warm recessed
 // louver/transom slits so they separate cleanly from dark night turf.
 for(const side of [-1,1]){
  b('paint',0,4.13,4+side*2.42,9.64,.085,.055);
  b('roof',0,4.20,4+side*2.44,9.68,.045,.09);
  b('paint',side*4.49,2.02,2.02,.11,4.0,.11);
  b('paint',side*4.49,2.02,5.98,.11,4.0,.11);
  b('iron',side*4.51,3.34,4,.04,.22,.96);
  b('faultLamp0',side*4.52,3.34,4,.025,.085,.82);
 }
 for(const o of (COURSE.obstacles||[])){
  if(o.kind!=='trailer')continue;
  // Stay strictly inside each immovable maintenance store's 5.0 x 6.4 footprint.
  b('masonry',o.x,.08,-o.y,4.96,.16,6.36);
  b('stone',o.x,.17,-o.y,4.98,.04,6.38);
  // A rusted sheet lid with a real overhang caps each grounds store.
  b('corrugated',o.x,2.86,-o.y,5.5,.07,6.9);b('iron',o.x,2.8,-o.y,5.3,.05,6.7);
  for(const side of [-1,1]){
   b('paint',o.x+side*2.47,2.755,-o.y,.04,.075,6.34);
   b('paint',o.x,2.755,-o.y+side*3.17,4.94,.075,.04);
   // Narrow high clerestory louver slit on the side walls gives subtle depth cues.
   b('iron',o.x+side*2.46,2.46,-o.y-.85,.045,.16,1.36);
   b('faultLamp0',o.x+side*2.475,2.46,-o.y-.85,.02,.055,1.18);
  }
  // Faint warm interior ceiling strip high above the counter recess.
  b('iron',o.x,2.69,-o.y-.45,1.72,.05,.18);
  b('windowLamp',o.x,2.665,-o.y-.45,1.48,.02,.08);
 }
 for(const m of (COURSE.machinery||[])){
  b('masonry',m.x,.07,-m.y,2.14,.14,1.44);
  b('roof',m.x,1.93,-m.y,2.14,.055,1.44);
  for(const side of [-1,1])b('paint',m.x,1.87,-m.y+side*.71,2.12,.045,.04);
  b('faultLamp0',m.x+.48,1.56,-m.y-.56,.26,.035,.018);
 }
 return {pieces,garageFittings:true,wiredShelters:COURSE.checkpoints.length,shelterBoards,shelterRafters};
}
