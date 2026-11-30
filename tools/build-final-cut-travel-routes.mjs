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
for(const start of exits){for(const end of entries){const route=planRollingTravel(start,end,true);if(!route)throw Error('No rolling route: '+travelKey(start,end));catalog[travelKey(start,end)]=route.raw;}console.log('Planned exit',start.x,start.y);}
fs.writeFileSync('web/final-cut-travel-routes.js','// Authored, clearance-checked forward routes. Regenerate with tools/build-final-cut-travel-routes.mjs.\nexport const TRAVEL_ROUTES='+JSON.stringify(catalog)+';\n');
console.log('Baked',Object.keys(catalog).length,'routes.');
