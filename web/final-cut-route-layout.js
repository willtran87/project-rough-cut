// Shared by collision, course art and route verification. No walls stand on
// the active fairway or flanks so Joe can attack across every lane and angle.
export const ROUTE_WALLS=[];
export const FORK={x:-22.4,y:57.5};
export const FINAL_ROUTES={
 bank:[{x:-22.8,y:60},{x:-22.8,y:81.2},{x:-11,y:81.2}],
 open:[{x:-18,y:60},{x:-11,y:81.2}],
};
// Keep the practice basket outside every north/south and east/west mower envelope.
export const AMBUSH_CORRIDOR_X=22.8;
export const FORK_BASKET={id:'balls-fork',x:-23.5,y:56.1};
export const FORK_SIGN={id:'fork-sign',x:-23.9,y:57.5,w:.1,d:1.6,h:1.98};
