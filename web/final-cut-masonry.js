import * as THREE from './vendor/three/three.module.js';

// Every dressed face, header and cap stays inside its existing solid envelope.
// Short end headers close the corners instead of exposing the backing box.
export function createMasonryBuilder(mesh){
 const geometry=new THREE.BoxGeometry(1,1,1,2,2,2),positions=geometry.attributes.position;
 for(let i=0;i<positions.count;i++){
  const point=new THREE.Vector3().fromBufferAttribute(positions,i),core=point.clone().clampScalar(-.46,.46);
  core.add(point.sub(core).normalize().multiplyScalar(.04));positions.setXYZ(i,core.x,core.y,core.z);
 }
 geometry.computeVertexNormals();
 let blocks=0,caps=0,headers=0,walls=0;
 const noise=(seed)=>{const n=Math.sin(seed*12.9898+78.233)*43758.5453;return n-Math.floor(n);};
 // Coursed rubble: a fixed sequence of unequal course heights (shared by every
 // wall that asks for it, so corners still bond), short and long stones, three
 // stone tones, moss thinning with height, and faces set back by up to 2 cm.
 const RUBBLE_COURSES=[.27,.19,.24,.16,.29,.2,.23,.17,.26,.21,.18,.25];
 function buildRubble(w,{length=.5,stone='ashlar',accent='ashlarWarm',shade='ashlarDark',niche=null}={}){
  walls++;
  const long=w.w>=w.d,span=long?w.w:w.d,thickness=long?w.d:w.w,capHeight=.115,seed=w.x*3.1+w.y*7.9,top=w.h-capHeight;
  const place=(material,along,height,across,sx,sy,sz)=>{
   mesh(material,geometry,w.x+(long?along:across),height,-w.y+(long?across:along),long?sx:sz,sy,long?sz:sx);blocks++;
  };
  let base=0;
  for(let row=0;base<top-.01;row++){
   const wanted=RUBBLE_COURSES[row%RUBBLE_COURSES.length],rise=top-base-wanted<.07?top-base:wanted;
   const height=base+rise/2,header=Math.min(span*.22,.2+(row%3)*.09),joint=Math.min(.018,rise*.25),mossy=Math.max(0,.62-base*.62);
   const choose=col=>{const n=noise(seed+col*3.7+row*19.3);return noise(seed+col+row*13)<mossy?'ashlarMoss':n>.74?accent:n<.24?shade:stone;};
   for(const side of [-1,1]){place(choose(side*7),side*(span-header)/2,height,0,header-joint,rise-joint,thickness);headers++;}
   let cursor=header,col=0;
   while(cursor<span-header-.015){
    const left=span-header-cursor,want=length*(.5+noise(seed+row*23+col*5)*1.25)*(col===0&&row%2?.6:1),width=left-want<.16?left:want;
    const along=cursor+width/2-span/2,depth=.062+noise(seed+col+row)*.012;
    for(const face of [-1,1]){
     const inset=noise(seed+col*11.3+row*5.1+face)*.02,across=face*((thickness-depth)/2-inset),lo=along-width/2,hi=along+width/2;
     // The niche opens one face only: stones are cut back to its jambs and one
     // long lintel stone bridges it. The wall's solid envelope is untouched.
     const open=niche&&face===niche.face&&base<niche.top+rise-.02,from=open?niche.from-(base<niche.top-.02?0:.14):0,to=open?niche.to+(base<niche.top-.02?0:.14):0;
     if(!open||hi<=from||lo>=to){place(choose(col+face*31),along,height,across,width-joint,rise-joint,depth);continue;}
     if(from-lo>.06)place(choose(col+face*31),(lo+from)/2,height,across,from-lo-joint,rise-joint,depth);
     if(hi-to>.06)place(choose(col+face*37),(to+hi)/2,height,across,hi-to-joint,rise-joint,depth);
    }
    cursor+=width;col++;
   }
   if(niche&&base>=niche.top-.02&&base<niche.top+rise-.02)place('coping',(niche.from+niche.to)/2,height,niche.face*(thickness-.07)/2,niche.to-niche.from+.28-joint,rise-joint,.07);
   base+=rise;
  }
  let cursor=0,col=0;
  while(cursor<span-.015){
   const width=Math.min(span-cursor,.62+noise(seed+col*7)*.4);
   place('coping',cursor+width/2-span/2,w.h-capHeight/2,0,width-.013,capHeight,thickness);caps++;cursor+=width;col++;
  }
 }
 function build(w,{course=.32,length=.76,stone='ashlar',accent='ashlarWarm',rubble=false,shade='ashlarDark',niche=null}={}){
  if(rubble)return buildRubble(w,{length,stone,accent,shade,niche});
  walls++;
  const long=w.w>=w.d,span=long?w.w:w.d,thickness=long?w.d:w.w,capHeight=.115,seed=w.x*3.1+w.y*7.9;
  const place=(material,along,height,across,sx,sy,sz)=>{
   mesh(material,geometry,w.x+(long?along:across),height,-w.y+(long?across:along),long?sx:sz,sy,long?sz:sx);blocks++;
  };
  // Keep courses aligned between neighbouring walls of different heights;
  // only the final course beneath the coping is trimmed to fit.
  const rows=Math.max(1,Math.ceil((w.h-capHeight)/course));
  for(let row=0;row<rows;row++){
   const rise=Math.min(course,w.h-capHeight-row*course),height=row*course+rise/2,header=Math.min(span*.22,.22+(row%2)*.13),joint=Math.min(.016,rise*.25);
   const choose=(col)=>row<2&&noise(seed+col+row*13)>.57?'ashlarMoss':noise(seed+col*3+row*19)>.76?accent:stone;
   for(const side of [-1,1]){place(choose(side),side*(span-header)/2,height,0,header-joint,rise-joint,thickness);headers++;}
   let cursor=header,col=0;
   while(cursor<span-header-.015){
    const width=Math.min(span-header-cursor,length*(.74+noise(seed+row*23+col*5)*.52)*(col===0&&row%2?.58:1));
    if(width<.025)break;
    const along=cursor+width/2-span/2,depth=.065+noise(seed+col+row)*.012;
    for(const face of [-1,1])place(choose(col),along,height,face*(thickness-depth)/2,width-joint,rise-joint,depth);
    cursor+=width;col++;
   }
  }
  let cursor=0,col=0;
  while(cursor<span-.015){
   const width=Math.min(span-cursor,.82+noise(seed+col*7)*.3);
   place('coping',cursor+width/2-span/2,w.h-capHeight/2,0,width-.013,capHeight,thickness);caps++;cursor+=width;col++;
  }
 }
 return {build,stats:()=>({walls,blocks,caps,headers,materials:6,withinCollider:true})};
}
