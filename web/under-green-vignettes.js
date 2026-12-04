// Small traces of the people who worked here, in the spirit of the Keeper's
// Room: a coat and hard hat by the gallery lamp, a tally chalked on the brick,
// a lunch tin and flask left on the bunker coping, a shovel against the wall,
// a tool board in the pump house.
//
// Every piece joins the existing static material batches, so the set adds no
// draw calls, textures or lights. Nothing is a collider: each item is a shallow
// relief on a wall that already stops the player (under 10 cm proud of it,
// inside the 30 cm body clearance) or rests on a ledge outside the walkable
// floor.
export function buildDrainVignettes({box,put,cyl,ball,unit}){
 let pieces=0;
 const b=(...a)=>{pieces++;return box(...a);},p=(...a)=>{pieces++;return put(...a);};
 // Five-bar chalk tallies on a wall face. axis 'x': strokes run along x on a
 // wall facing -y at face y; axis 'y': along y on a wall facing +x or -x.
 function tally(axis,along,height,face,groups,step=1){
  for(let g=0;g<groups;g++)for(let i=0;i<5;i++){
   const offset=along+step*(g*.3+i*.045),tall=.13+((g*7+i*3)%4)*.012;
   if(i<4){if(axis==='x')b('white',offset,height,face,.012,tall,.004);else b('white',face,height,offset,.004,tall,.012);}
   else{const mid=along+step*(g*.3+.068);if(axis==='x')p(unit,'white',mid,height,face,.012,.24,.004,0,0,1.05*step);else p(unit,'white',face,height,mid,.004,.24,.012,1.05*step,0,0);}
  }
 }
 // ---- Root gallery: the short return wall behind the entry lamp (faces south),
 // to the right of the root that climbs it.
 {const face=-15.89,out=z=>face+z; // +z is toward the viewer walking north
  b('wood',-3.7,1.8,out(.018),1.0,.08,.036);
  for(const x of [-4.05,-3.7,-3.35])b('brass',x,1.8,out(.055),.028,.028,.06);
  // Oilskin work coat on the first peg: yoke, body, hanging sleeves, hem.
  b('rubber',-4.05,1.72,out(.05),.4,.1,.075);b('rubber',-4.05,1.36,out(.045),.34,.64,.065);b('wood',-4.05,1.775,out(.052),.16,.05,.08);
  for(const side of [-1,1])p(unit,'rubber',-4.05+side*.2,1.42,out(.04),.085,.5,.055,0,0,side*.08);
  b('rubber',-4.05,1.02,out(.04),.36,.06,.05);for(const h of [1.56,1.4,1.24])b('brass',-4.0,h,out(.08),.018,.018,.008);
  // Hard hat on the second.
  p(ball,'brass',-3.7,1.71,out(.07),.105,.075,.07);b('brass',-3.7,1.675,out(.075),.25,.014,.1);
  // Leather satchel and its strap on the third.
  b('wood',-3.35,1.47,out(.045),.25,.25,.07);b('wood',-3.35,1.6,out(.05),.26,.07,.078);b('iron',-3.35,1.7,out(.03),.022,.18,.012);b('brass',-3.35,1.55,out(.09),.03,.03,.008);
  // A tally to the left of the root, and a narrow shelf under the hat.
  tally('x',-4.95,1.5,out(.003),1);
  b('wood',-3.52,.98,out(.05),.5,.028,.1);for(const x of [-3.72,-3.32])b('iron',x,.92,out(.03),.02,.1,.06);
  b('steel',-3.6,1.05,out(.052),.21,.105,.085);b('iron',-3.6,1.115,out(.052),.11,.012,.02);b('brass',-3.6,1.06,out(.097),.03,.025,.008);
  p(cyl,'white',-3.36,1.03,out(.055),.034,.072,.034);b('white',-3.318,1.035,out(.055),.02,.04,.012);
 }
 // ---- Beneath the Bunker: the west coping by the inspection lamp, the brick
 // below it, and a shovel against the east wall.
 {const top=2.075,x=-31.95;
  b('steel',x,top+.056,-64.55,.085,.112,.22);b('iron',x,top+.122,-64.55,.02,.014,.12);b('brass',x+.045,top+.06,-64.55,.008,.028,.034);
  p(cyl,'red',x,top+.11,-64.9,.037,.22,.037);p(cyl,'steel',x,top+.235,-64.9,.031,.035,.031);
  p(cyl,'white',x+.005,top+.036,-65.12,.034,.072,.034);
  b('rubber',x,top+.016,-64.18,.085,.032,.17);b('rubber',x-.005,top+.044,-64.2,.08,.026,.15);
  tally('y',-63.25,1.32,-31.887,3,-1);
  // Shovel: foot 9 cm out from the east wall face, grip resting on the brick.
  p(cyl,'wood',-28.165,.86,-66.6,.017,1.42,.017,0,0,-.062);b('steel',-28.205,.14,-66.6,.012,.26,.19);b('wood',-28.122,1.575,-66.6,.03,.03,.11);
 }
 // ---- Pump house: tool board and shelf on the brick pier facing the controls
 // (the pier is a solid obstacle, so its west face is beyond body reach).
 {const face=-21.5,out=x=>face-x,y=-43;
  b('wood',out(.015),1.58,y,.03,.7,1.2);for(const side of [-1,1])b('iron',out(.02),1.58,y+side*.56,.036,.72,.03);
  // Open-ended spanner.
  b('iron',out(.04),1.58,y+.42,.014,.36,.035);b('iron',out(.04),1.79,y+.42,.014,.07,.085);b('iron',out(.04),1.38,y+.42,.014,.06,.07);
  // Ball-pein hammer.
  b('wood',out(.042),1.55,y+.2,.02,.38,.028);b('steel',out(.045),1.75,y+.2,.03,.05,.13);
  // Hacksaw frame.
  b('iron',out(.038),1.72,y-.12,.012,.02,.36);b('iron',out(.038),1.63,y-.3,.012,.2,.02);b('iron',out(.038),1.66,y+.06,.012,.14,.02);b('steel',out(.038),1.555,y-.12,.008,.012,.36);b('wood',out(.042),1.6,y+.085,.02,.1,.04);
  // Coil of cord on a peg, and an empty hook where something was taken.
  for(let i=0;i<8;i++){const a=i*Math.PI/4;b('rubber',out(.04),1.36+Math.sin(a)*.085,y-.4+Math.cos(a)*.085,.018,.05,.05);}
  b('brass',out(.05),1.47,y-.4,.05,.02,.02);b('brass',out(.05),1.74,y-.44,.05,.02,.02);
  // Shelf with an oil can and a tin.
  b('wood',out(.05),1.12,y,.1,.028,1.2);for(const side of [-1,1])b('iron',out(.03),1.06,y+side*.5,.06,.1,.02);
  p(cyl,'brass',out(.05),1.18,y+.3,.04,.09,.04);p(cyl,'brass',out(.05),1.27,y+.3,.01,.1,.01,0,0,-.5);
  b('red',out(.05),1.19,y-.05,.075,.11,.12);b('steel',out(.05),1.165,y-.34,.07,.06,.16);
  // Clipboard with a job sheet.
  b('wood',out(.012),1.5,y-.85,.012,.34,.24);b('white',out(.02),1.49,y-.85,.006,.28,.2);b('brass',out(.026),1.655,y-.85,.012,.03,.1);
  for(let i=0;i<5;i++)b('iron',out(.024),1.58-i*.045,y-.85,.004,.008,i===4?.09:.15);
 }
 return {pieces,places:['root gallery lamp wall','bunker coping and brick','pump house pier tool board'],colliders:0,draws:0,textures:0,lights:0,maximumRelief:.1};
}
