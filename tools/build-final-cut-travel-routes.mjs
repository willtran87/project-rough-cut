import fs from 'node:fs';
import {planRollingTravel,travelKey} from '../web/final-cut-travel.js';
import {OPEN_FIELD_SWEEPS} from '../web/final-cut-ambush.js';
const sweepExits=OPEN_FIELD_SWEEPS.flatMap(s=>{
 const yawEW=Math.atan2(s.west.x-s.east.x,s.west.y-s.east.y),yawWE=Math.atan2(s.east.x-s.west.x,s.east.y-s.west.y);
 return [{x:s.west.x,y:s.west.y,yaw:yawEW},{x:s.east.x,y:s.east.y,yaw:yawWE}];
});
const sweepEntries=OPEN_FIELD_SWEEPS.flatMap(s=>{
 const yawEW=Math.atan2(s.west.x-s.east.x,s.west.y-s.east.y),yawWE=Math.atan2(s.east.x-s.west.x,s.east.y-s.west.y);
 return [{x:s.east.x,y:s.east.y,yaw:yawEW},{x:s.west.x,y:s.west.y,yaw:yawWE}];
});
const baseExits=[...[26,50,66,74].flatMap(y=>[-1,1].map(side=>({x:side*30,y,yaw:side*Math.PI/2}))),{x:22.8,y:31,yaw:Math.PI},{x:22.8,y:85,yaw:0}];
const dedup=(list)=>Object.values(Object.fromEntries(list.map(p=>[travelKey(p,p),p])));
const exits=dedup([...baseExits,...sweepExits]);
const entries=dedup([...baseExits.map(p=>({...p,yaw:p.yaw+Math.PI})),...sweepEntries]),catalog={};
const offsets={},values=[];
for(const start of exits){
 for(const end of entries){
  const route=planRollingTravel(start,end,true);if(!route)continue;
  const raw=route.raw;offsets[travelKey(start,end)]=values.length;
  values.push(raw.length,raw[0].a.x,raw[0].a.y,raw[0].a.yaw);
  for(const s of raw){
   if(s.kind==='line')values.push(0,s.b.x,s.b.y,s.b.yaw,s.length);
   else values.push(s.s,s.b.x,s.b.y,s.b.yaw,s.c.x,s.c.y,s.R,s.angle,s.length);
  }
 }
 console.log('Planned exit',start.x,start.y);
}
const b64=Buffer.from(new Float64Array(values).buffer).toString('base64');
const moduleSource=`// Authored, clearance-checked forward routes. Regenerate with tools/build-final-cut-travel-routes.mjs.
const OFFSETS=${JSON.stringify(offsets)};
const DATA="${b64}";
let floats=null;
const decoded=new Map();
function ensureFloats(){
 if(floats)return floats;
 if(typeof Buffer!=='undefined'){
  const buf=Buffer.from(DATA,'base64');
  const aligned=new Uint8Array(buf.byteLength);aligned.set(buf);
  floats=new Float64Array(aligned.buffer);
 }else{
  const bin=atob(DATA),bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  floats=new Float64Array(bytes.buffer);
 }
 return floats;
}
function unpack(offset){
 const f=ensureFloats(),count=f[offset],out=new Array(count);
 let p=offset+1,a={x:f[p++],y:f[p++],yaw:f[p++]};
 for(let i=0;i<count;i++){
  const s=f[p++],b={x:f[p++],y:f[p++],yaw:f[p++]};
  if(s===0){out[i]={kind:'line',a,b,length:f[p++]};}
  else{out[i]={kind:'arc',a,b,c:{x:f[p++],y:f[p++]},s,R:f[p++],angle:f[p++],length:f[p++]};}
  a=b;
 }
 return out;
}
export const TRAVEL_ROUTES=new Proxy(OFFSETS,{
 get(target,prop,receiver){
  if(typeof prop==='string'&&Object.prototype.hasOwnProperty.call(target,prop)){
   let v=decoded.get(prop);
   if(!v){v=unpack(target[prop]);decoded.set(prop,v);}
   return v;
  }
  return Reflect.get(target,prop,receiver);
 }
});
`;
fs.writeFileSync('web/final-cut-travel-routes.js',moduleSource);
console.log('Baked',Object.keys(offsets).length,'routes ('+Math.round(moduleSource.length/1024)+' KB).');
