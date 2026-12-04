// Metres, in the course frame: x across the hole, y towards the public road.
// Shared by collision, the simulation and course art. No imports, so the
// course module can own the hydrants as solid fixtures.
//
// Two cast-iron mainline hydrants stand on dedicated Matador intercept lines
// beside sunken pot bunkers. Priming the pump pressurizes both hydrants;
// baiting Joe's cutting rig into smashing them shears off his left and right
// wings, erupts permanent 6m geysers, and floods the Nursery Swale to keep him.
export const BASIN_TIMING={fill:1.6,hold:9999,drain:6,swaleHold:9999,mire:2.8,wetAt:.3};
export const BASINS=[
 {id:'near',name:'south mainline hydrant',shortName:'South Hydrant',lane:0,wingSide:-1,x:2.5,y:35.5,w:9,d:8.5,valve:{x:2.5,y:35.5}},
 {id:'far',name:'north mainline hydrant',shortName:'North Hydrant',lane:2,wingSide:1,x:-5.5,y:58.2,w:9,d:8.5,valve:{x:-5.5,y:58.2}},
 {id:'swale',name:'nursery swale',shortName:'Nursery Swale',lane:3,x:8,y:74,w:12,d:12,final:true,valve:{x:.8,y:77}},
];
export const FAIRWAY_HYDRANTS=BASINS.filter(b=>!b.final);
export const VALVES=BASINS.map(b=>({id:'valve-'+b.id,basin:b.id,x:b.valve.x,y:b.valve.y,w:.42,d:.42,h:b.final?1.65:1.95}));
// One breaker at the pump shelter and an auxiliary relay past the north fork
// drop every floodlight bank for a few seconds. Both are loud—and shootable.
export const BREAKER={id:'breaker',x:15.02,y:15.8,w:.3,d:.5,h:1.5,label:'Throw the floodlight breaker'};
export const NORTH_BREAKER={id:'breaker-north',x:-23.6,y:61.8,w:.3,d:.5,h:1.5,label:'Throw the north floodlight breaker'};
export const BREAKERS=[BREAKER,NORTH_BREAKER];
export const BLACKOUT={seconds:12,cooldown:40,sight:14,fade:.25,restore:1.5};
// Sheared cutting-wing assemblies resting beside spent hydrants give low crouch cover.
export const WING_WRECKS=[
 {id:'wreck-near',hydrant:'near',x:1.15,y:34.95,w:2.45,d:1.28,h:1.22},
 {id:'wreck-far',hydrant:'far',x:-4.15,y:57.65,w:2.45,d:1.28,h:1.22},
];
