import {createSoftSprites,SOFT_GLOW,SOFT_BEAM} from './course-soft-sprites.js?v=20261209-explosion-review';

// Shadows thrown across each lantern's pool of light: the four cage bars as
// thin spokes, a dark seat under the base, and a widening wedge behind every
// post, sign, station or plant that stands inside the pool. All of them are
// flat quads in one pooled draw, laid once; they are rewritten only when a
// lantern goes dark or comes back. Nothing here is read by the round.
const RANGE=3.25,Y=.034,INK=[.012,.016,.022];
export function createLanternShadows(parent,lamps,casters=[]){
  const marks=[];
  lamps.forEach((lamp,site)=>{
    marks.push({site,blob:true,x:lamp.x,z:lamp.z,size:.95,alpha:.85});
    for(let i=0;i<4;i++){const a=i*Math.PI/2;marks.push({site,x:lamp.x+Math.cos(a)*.13,z:lamp.z+Math.sin(a)*.13,dx:Math.cos(a),dz:Math.sin(a),width:.72,length:2.2,alpha:.42});}
    for(const c of casters){
      const dx=c.x-lamp.x,dz=c.z-lamp.z,d=Math.hypot(dx,dz);if(d<.2||d>RANGE-.25)continue;
      const reach=Math.min(RANGE-d+.5,c.tall?2.6:1.1+c.radius*2),spread=(c.radius*2)*(1+reach/d)/.85;
      marks.push({site,x:c.x,z:c.z,dx:dx/d,dz:dz/d,width:Math.min(spread,2.4),length:reach,alpha:Math.min(.7,(c.soft?.34:.58)*(1.15-d/RANGE))});
    }
  });
  const sprites=createSoftSprites(parent,{name:'CourseLanternShadows',capacity:Math.max(1,marks.length),order:2});
  let signature=null;
  function update(levels=null){
    let next='';if(levels)for(let i=0;i<levels.length;i++)next+=levels[i]<.5?'0':'1';
    if(next===signature)return;signature=next;
    // begin() only reads the camera for billboards; these quads lie on the ground.
    sprites.begin({matrixWorld:{elements:IDENTITY}});
    for(const m of marks){
      const level=levels?levels[m.site]??1:1;if(level<.5)continue;
      if(m.blob)sprites.flat(m.x,Y,m.z,m.size,m.size,0,INK[0],INK[1],INK[2],m.alpha,SOFT_GLOW);
      else sprites.put(m.x+m.dx*m.length*.5,Y,m.z+m.dz*m.length*.5,-m.dz*m.width,0,m.dx*m.width,m.dx*m.length,0,m.dz*m.length,INK[0],INK[1],INK[2],m.alpha,SOFT_BEAM);
    }
    sprites.finish();
  }
  update();
  return {update,dispose:sprites.dispose,stats:()=>({marks:marks.length,drawn:sprites.count(),draws:1})};
}
const IDENTITY=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
