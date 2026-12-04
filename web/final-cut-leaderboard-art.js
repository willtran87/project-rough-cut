// Painted face for the Invitational leaderboard wall: a manual slat board with
// a gilt header, name slats and red under-par numerals. Pure canvas artwork on
// the sign's existing plane; it adds no geometry, draw or collision.
const ROWS=[
 ['1','HOLLIS','-9','F'],
 ['2','MARSH','-7','F'],
 ['T3','VANCE','-6','17'],
 ['T3','ADLER','-6','F'],
 ['5','PRICE','-4','F'],
 ['6','GROUNDS CREW','E','18'],
];
export function paintLeaderboard(ctx,w,h){
 const u=h/400,px=v=>Math.round(v*u);
 ctx.fillStyle='#0f241e';ctx.fillRect(0,0,w,h);
 // Board planking and a routed cream frame.
 for(let y=0;y<h;y+=px(22)){ctx.fillStyle=(y/px(22))%2?'#122a23':'#0d201b';ctx.fillRect(0,y,w,px(22));}
 ctx.strokeStyle='#d9cb9c';ctx.lineWidth=px(5);ctx.strokeRect(px(9),px(9),w-px(18),h-px(18));
 ctx.strokeStyle='#8a7a4a';ctx.lineWidth=px(2);ctx.strokeRect(px(17),px(17),w-px(34),h-px(34));
 // Gilt header.
 ctx.fillStyle='#17352c';ctx.fillRect(px(22),px(22),w-px(44),px(64));
 ctx.fillStyle='#e6c873';ctx.textBaseline='middle';ctx.textAlign='left';ctx.font=`bold ${px(40)}px Georgia,serif`;ctx.fillText('ESTATE INVITATIONAL',px(40),px(55));
 ctx.textAlign='right';ctx.font=`bold ${px(26)}px Consolas,monospace`;ctx.fillStyle='#d9cb9c';ctx.fillText('FINAL ROUND · 18',w-px(40),px(56));
 ctx.fillStyle='#b7974c';ctx.fillRect(px(22),px(88),w-px(44),px(3));
 // Slats: position, name, score to par, holes played.
 const top=px(100),rowH=(h-top-px(26))/ROWS.length;
 ROWS.forEach(([pos,name,score,thru],i)=>{
  const y=top+i*rowH,mid=y+rowH/2,slat=rowH-px(8);
  ctx.fillStyle='#d8d2b8';ctx.fillRect(px(34),y+px(4),px(84),slat);
  ctx.fillStyle=i%2?'#e3dcc0':'#d8d2b8';ctx.fillRect(px(128),y+px(4),w-px(128)-px(300),slat);
  ctx.fillStyle=score.startsWith('-')?'#a8372b':'#1c2a25';ctx.fillRect(w-px(162)-px(110),y+px(4),px(110),slat);
  ctx.fillStyle='#d8d2b8';ctx.fillRect(w-px(34)-px(110),y+px(4),px(110),slat);
  // Slat shadow line and brass slide pins.
  ctx.fillStyle='rgba(8,16,13,.55)';ctx.fillRect(px(34),y+px(4)+slat-px(3),w-px(68),px(3));
  ctx.fillStyle='#b7974c';for(const x of [px(26),w-px(30)])ctx.fillRect(x,mid-px(3),px(5),px(6));
  ctx.textBaseline='middle';ctx.font=`bold ${Math.round(slat*.72)}px Consolas,monospace`;
  ctx.fillStyle='#14231f';ctx.textAlign='center';ctx.fillText(pos,px(76),mid);
  ctx.textAlign='left';ctx.fillText(name,px(144),mid);
  ctx.textAlign='center';ctx.fillStyle=score.startsWith('-')?'#f4e9cf':'#e3dcc0';ctx.fillText(score,w-px(162)-px(55),mid);
  ctx.fillStyle='#14231f';ctx.fillText(thru,w-px(34)-px(55),mid);
 });
}
