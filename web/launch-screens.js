/* Shared chapter presentation. Built once; updates only on launch-state changes.
   No timers, animation loops, observers, or additional WebGL presentation. */
(() => {
 const chapters={
  'night-order':{title:'Night Order',chapter:'Chapter 01 · South gate',location:'South service gate · 5:47 PM',tagline:'The course closes at dusk. Joe does not.',goal:'Complete three field checks. Find your way out.',tag:'01 // SOUTH GATE',symbol:'M2 3h12v2H2zM3 5h2v9H3zM7 5h2v9H7zM11 5h2v9h-2zM2 8h12v2H2z',blueprint:['GATE ASSEMBLY','<path d="M22 94V20h156v74M28 26h144v61H28zM28 58h144M46 26v61M67 26v61M88 26v61M110 26v61M131 26v61M152 26v61M14 94h172M18 13h164M18 10v6M182 10v6"/><rect x="92" y="51" width="16" height="13"/>'],dossier:[['Required','3 field checks'],['Exits','Shed · Drain'],['Lure kit','4 golf balls']],tips:[['Explore the grounds','Find the Audit Bell, Field Log, and Release Review.'],['Create a distraction','Chip a ball to draw Joe away, then move.'],['Break his sightline','Solid cover buys time. Find the shed or the drain.']]},
  'back-nine':{title:'The Back Nine',chapter:'Chapter 02 · Shed route',location:'Maintenance shed & night range',tagline:'The shift is not over. The machine is bigger.',goal:'Restore two relays. Reach the service garage.',tag:'02 // SHED PURSUIT',symbol:'M2 3h12v2H2zM4 5h2v4H4zM11 5h2v4h-2zM2 9h12v3H2zM3 12h3v2H3zM10 12h3v2h-3z',blueprint:['CART / SIDE ELEVATION','<path d="M25 75h14l8-26h19l9-23h87l10 49h7v13h-16M61 88h77M41 48h114M75 26l-9 49M153 26l8 49M91 56h24v17h29V54h11M106 50l13-8M116 38l7 9M20 103h162M20 100v6M182 100v6"/><circle cx="51" cy="85" r="13"/><circle cx="151" cy="85" r="13"/><circle cx="51" cy="85" r="5"/><circle cx="151" cy="85" r="5"/>'],dossier:[['Power grid','2 relays'],['Finish','Service garage'],['Cart hull','100% integrity']],tips:[['Keep the cart moving','Steer through cover and keep ahead of the mower.'],['Find the relays','Pass through both amber-lit shelters to restore power.'],['Secure your escape','Hold Use at the garage release. Park inside and hold Use again.']]},
  'under-green':{title:'Under the Green',chapter:'Chapter 02 · Drain route',location:'Sub-surface irrigation vaults',tagline:'Read the signals. Beat the surge.',goal:'Open the headgate & pump bypass. Seal the keeper’s sluice.',tag:'02 // CULVERT SURGE',symbol:'M2 2h3v5h4V3h5v3h-2v5H5v3H2zM8 13h6v2H8z',blueprint:['DRAIN / CROSS SECTION','<path d="M29 96V45l12-20 20-12h78l20 12 12 20v51M42 96V48l10-16 14-7h68l14 7 10 16v48M42 74h116M71 34v40M88 34v40M105 34v40M122 34v40M139 34v40M57 87h21m8 0h22m8 0h25M20 103h160M20 100v6M180 100v6"/><path d="M23 47h17M160 47h17M23 64h17M160 64h17"/>'],dossier:[['Hazard','Timed surges'],['Controls','Headgate · Bypass'],['Finish','Keeper’s sluice']],tips:[['Read the water','Stop at the stop symbol. Cross on the green chevrons.'],['Release both locks','Hold Use across three saved beats on the headgate wheel and pump bypass. Duck away if Joe closes in.'],['Keep your distance','Dry paths and well-timed crossings put water between you and Joe.']]},
  'final-cut':{title:'The Final Cut',chapter:'Chapter 03 · Championship grounds',location:'18th championship hole',tagline:'One final round. One way off the course.',goal:'Use the grounds. Find a way to the public road.',tag:'03 // FINAL ROUND',symbol:'M3 3h8v3h3v6H2V7h4V5H3zM3 12h3v3H3zM10 12h3v3h-3zM7 7h2v2H7z',blueprint:['CUTTING DECK / PLAN','<path d="M68 16h64v64H68zM78 25h44v24H78zM89 49v18h22V49M22 71h45v27H22zM68 81h64v17H68zM133 71h45v27h-45zM15 104h170M15 101v6M185 101v6M22 85h156M30 72v25M42 72v25M54 72v25M78 82v15M90 82v15M102 82v15M114 82v15M142 72v25M154 72v25M166 72v25"/><rect x="56" y="23" width="9" height="30"/><rect x="135" y="23" width="9" height="30"/>'],dossier:[['Threat','All-lane rig'],['Trap','2 hydrants → Swale'],['Finish','Public road']],tips:[['Read the next pass','Watch his headlights and duck into a sunken sand bunker or cross behind his wake.'],['Shear both wings','Prime the pump to pressurize the Fairway Hydrants, then bait Joe into smashing both.'],['Flood the sinkhole','Both burst hydrants flood the Nursery Swale. Lure his tractor across it to escape.']]}
 };
 const emblem=id=>`<svg class="rc-emblem" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path d="${chapters[id].symbol}"/></svg>`;
 const heroFx=id=>({
  'night-order':'<i class="rcbfx-lamp"></i><i class="rcbfx-window"></i><i class="rcbfx-mist"><b></b></i><i class="rcbfx-rain"></i>',
  'back-nine':'<i class="rcbfx-beacon"></i><i class="rcbfx-headlight"></i><i class="rcbfx-mist"><b></b></i><i class="rcbfx-rain rcbfx-rain-far"></i><i class="rcbfx-rain"></i>',
  'under-green':'<i class="rcbfx-amber"></i><i class="rcbfx-mist"><b></b></i><i class="rcbfx-drip"></i><i class="rcbfx-ripple"></i><i class="rcbfx-ripple rcbfx-ripple-late"></i>',
  'final-cut':'<i class="rcbfx-flood"></i><i class="rcbfx-rig"></i><i class="rcbfx-beacon-fc"></i><i class="rcbfx-exhaust"></i><i class="rcbfx-exhaust rcbfx-exhaust-r"></i><i class="rcbfx-mist"><b></b></i>'
 }[id]||'');
 const storyFxMarkup=`<div class="rcsfx-lights"><i class="rcsfx-lamp-a"></i><i class="rcsfx-lamp-b"></i><i class="rcsfx-beacon"></i><i class="rcsfx-beam"></i><i class="rcsfx-screen"></i><i class="rcsfx-exhaust-a"></i><i class="rcsfx-exhaust-b"></i><i class="rcsfx-spray"></i><i class="rcsfx-ripple-a"></i><i class="rcsfx-ripple-b"></i><i class="rcsfx-glint-a"></i><i class="rcsfx-glint-b"></i></div><div class="rcsfx-weather"><span class="rcsfx-mist"><b></b></span><span class="rcsfx-mist rcsfx-mist-near"><b></b></span><span class="rcsfx-rain rcsfx-rain-far"></span><span class="rcsfx-rain"></span><span class="rcsfx-drip"></span><span class="rcsfx-motes"><b></b></span><span class="rcsfx-vignette"></span></div>`;
 const outcomeFxMarkup=`<div class="rcofx-lights"><i class="rcofx-lamp-a"></i><i class="rcofx-lamp-b"></i><i class="rcofx-beacon"></i><i class="rcofx-glint-a"></i><i class="rcofx-glint-b"></i><i class="rcofx-glint-c"></i><i class="rcofx-ripple-a"></i><i class="rcofx-ripple-b"></i></div><div class="rcofx-weather"><span class="rcofx-mist"><b></b></span><span class="rcofx-rain"></span><span class="rcofx-drip"></span><span class="rcofx-motes"><b></b></span><span class="rcofx-vignette"></span></div>`;
 function prepScene(id){
  if(id==='back-nine'){
   const trees=[0,220,440].map(x=>`<path d="M${x} 36V25l9-9 8 9 11-12 10 12v11h24V22h34v14h18V24l10-10 9 10v12h28V20l11-9 11 9v16h37z"/>`).join('');
   const road=Array.from({length:12},(_,i)=>`<rect x="${i*44+6}" y="37.2" width="18" height="1.3" fill="#b9aa72" opacity=".72"/><rect x="${i*44}" y="39.5" width="1" height="2.5" fill="#8b8057" opacity=".55"/>`).join('');
   const rain=Array.from({length:6},(_,i)=>{const x=i*110;return `<path d="M${x+18} 3l-6 14M${x+54} 9l-5 12M${x+88} 4l-6 15M${x+36} 21l-5 12M${x+76} 22l-5 11M${x+102} 18l-5 12"/>`;}).join('');
   return `<svg viewBox="0 0 440 42" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
     <radialGradient id="rcp-bn-beacon" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff5a3d" stop-opacity=".88"/><stop offset="44%" stop-color="#d62818" stop-opacity=".34"/><stop offset="100%" stop-color="#d62818" stop-opacity="0"/></radialGradient>
     <linearGradient id="rcp-bn-beam" x1="0" y1=".5" x2="1" y2=".5"><stop offset="0%" stop-color="#f7e4b4" stop-opacity=".5"/><stop offset="56%" stop-color="#d5bc82" stop-opacity=".14"/><stop offset="100%" stop-color="#d5bc82" stop-opacity="0"/></linearGradient>
     <linearGradient id="rcp-bn-tail" x1="0" y1=".5" x2="1" y2=".5"><stop offset="0%" stop-color="#e8583c" stop-opacity="0"/><stop offset="100%" stop-color="#e8583c" stop-opacity=".38"/></linearGradient>
    </defs>
    <g class="rcp-bn-trees" fill="#0c1c15" opacity=".88">${trees}</g>
    <line x1="0" y1="36.2" x2="440" y2="36.2" stroke="#5f6b50" stroke-width="1"/>
    <g class="rcp-bn-road">${road}</g>
    <g class="rcp-bn-mower">
     <circle class="rcp-bn-glow" cx="76" cy="12" r="22" fill="url(#rcp-bn-beacon)"/>
     <polygon class="rcp-bn-glow" points="79,11 162,21 162,36 79,25" fill="url(#rcp-bn-beacon)" opacity=".4"/>
     <path d="M58 26V12.5h23l7 13.5" fill="#0b1712" stroke="#9d8d63" stroke-width="1.2"/>
     <path d="M68 25v-5.5c0-1.8 1.6-3 3.5-3s3.5 1.2 3.5 3v1.8l6 2" fill="#182920" stroke="#c7b588" stroke-width="1.1"/>
     <rect x="73" y="8.8" width="6" height="3.5" rx="1" fill="#ff6647"/>
     <path d="M40 25.5h50l5 4.8v4.2H38v-5.8z" fill="#15251d" stroke="#b3a173" stroke-width="1.2"/>
     <path d="M44 28.5h9M44 31.2h9" stroke="#7f7655" stroke-width="1"/>
     <path d="M95 30.8h31l4 2.4v1.8H93z" fill="#101f18" stroke="#d5be88" stroke-width="1.1"/>
     <line x1="98" y1="33.8" x2="125" y2="33.8" stroke="#efe0b4" stroke-width="1" stroke-dasharray="4 3"/>
     <circle cx="53" cy="34.5" r="5.3" fill="#0b1410" stroke="#b5a375" stroke-width="1.3"/><circle cx="53" cy="34.5" r="1.8" fill="#b5a375"/>
     <circle cx="86" cy="34.8" r="4.4" fill="#0b1410" stroke="#b5a375" stroke-width="1.2"/><circle cx="86" cy="34.8" r="1.5" fill="#b5a375"/>
     <circle cx="123" cy="35.3" r="2.1" fill="#0b1410" stroke="#ccb580" stroke-width="1"/>
    </g>
    <g class="rcp-bn-cart">
     <polygon class="rcp-bn-beam" points="303,26.5 416,14 416,38 303,32" fill="url(#rcp-bn-beam)"/>
     <rect x="226" y="27.2" width="20" height="2" fill="url(#rcp-bn-tail)"/>
     <path d="M254 13.5h42l3 2H252z" fill="#dfd0a6"/>
     <path d="M257 15.5l-3 11.5M293 15.5l5 10.5M285 21l-5 6" stroke="#b4a67d" stroke-width="1.2"/>
     <circle cx="274.5" cy="17.2" r="2" fill="#e5d7b0"/>
     <path d="M271.5 26.5v-4.8c0-1.5 1.3-2.5 3-2.5s2.8 1 2.8 2.4v2l6.2 1.6" fill="none" stroke="#e5d7b0" stroke-width="1.3" stroke-linecap="round"/>
     <path d="M248 27h18v3.8h15l5-4.8h13l4 4.8v3.7h-55z" fill="#182d22" stroke="#d8c28d" stroke-width="1.2"/>
     <rect x="301.2" y="27.2" width="2.4" height="3" fill="#fff4d2"/>
     <circle cx="258" cy="34.8" r="4.5" fill="#0b1410" stroke="#d8c28d" stroke-width="1.2"/><circle cx="258" cy="34.8" r="1.5" fill="#d8c28d"/>
     <circle cx="293" cy="34.8" r="4.5" fill="#0b1410" stroke="#d8c28d" stroke-width="1.2"/><circle cx="293" cy="34.8" r="1.5" fill="#d8c28d"/>
    </g>
    <g class="rcp-bn-rain" stroke="#bfd4da" stroke-opacity=".28" stroke-width="1" stroke-linecap="round">${rain}</g>
   </svg>`;
  }
  if(id==='under-green'){
   const waves=Array.from({length:7},(_,i)=>{const x=i*88;return `<path d="M${x} 33q22-4 44 0t44 0M${x+14} 37q22-3 44 0t44 0"/>`;}).join('');
   const arches=Array.from({length:5},(_,i)=>{const x=i*92+18;return `<path d="M${x} 31V18a32 13 0 0 1 64 0v13" fill="none" stroke="#3c544b" stroke-width="1.2"/>`;}).join('');
   return `<svg viewBox="0 0 440 42" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <line x1="0" y1="7.5" x2="440" y2="7.5" stroke="#6f8276" stroke-width="2"/><path d="M90 4.5v6M210 4.5v6M330 4.5v6" stroke="#b9ad80" stroke-width="1.4"/>
    ${arches}
    <g class="rcp-ug-waves" fill="none" stroke="#8abcb6" stroke-opacity=".55" stroke-width="1.2">${waves}</g>
    <ellipse class="rcp-ug-ring" cx="164" cy="34.5" rx="14" ry="3.2" fill="none" stroke="#b8e2dc" stroke-width="1"/>
    <g class="rcp-ug-signal"><rect x="292" y="13" width="22" height="14" fill="#0d201b" stroke="#8ebbb2" stroke-width="1.1"/><path d="M298 17l5 3-5 3M304 17l5 3-5 3" fill="none" stroke="#9be6c0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></g>
   </svg>`;
  }
  if(id==='final-cut'){
   const stripes=Array.from({length:12},(_,i)=>`<polygon points="${i*48},42 ${i*48+20},42 ${i*48+34},29 ${i*48+14},29" fill="#172d22" opacity=".62"/>`).join('');
   return `<svg viewBox="0 0 440 42" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="rcp-fc-cone" x1=".5" y1="0" x2=".5" y2="1"><stop offset="0%" stop-color="#fff0c4" stop-opacity=".42"/><stop offset="100%" stop-color="#fff0c4" stop-opacity="0"/></linearGradient></defs>
    <g class="rcp-fc-stripes">${stripes}</g>
    <line x1="0" y1="29" x2="440" y2="29" stroke="#6d7858" stroke-width="1"/>
    <polygon class="rcp-fc-beam" points="74,8 28,39 132,39" fill="url(#rcp-fc-cone)"/>
    <polygon class="rcp-fc-beam rcp-fc-beam-b" points="344,8 286,39 398,39" fill="url(#rcp-fc-cone)"/>
    <path d="M74 29V8M68 8h12M344 29V8M338 8h12" stroke="#cbb580" stroke-width="1.3"/>
    <path d="M168 29v-9l12-5 12 5v9z" fill="#102119" stroke="#8f8660" stroke-width="1.1"/>
    <g class="rcp-fc-rig"><path d="M236 29h44M248 29v-9h18v9M232 27h14v3h-14zM268 27h14v3h-14z" fill="#13241c" stroke="#d9c48e" stroke-width="1.1"/><circle class="rcp-bn-glow" cx="257" cy="18" r="2.2" fill="#ff9f5a"/></g>
   </svg>`;
  }
  const mist=[0,160,320,480].map(x=>`<ellipse cx="${x+58}" cy="33" rx="48" ry="5" fill="#9fc0b8" opacity=".18"/><ellipse cx="${x+126}" cy="36" rx="38" ry="4" fill="#b8d0c8" opacity=".15"/>`).join('');
  return `<svg viewBox="0 0 440 42" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
   <defs><radialGradient id="rcp-no-lamp" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffdca0" stop-opacity=".65"/><stop offset="100%" stop-color="#ffdca0" stop-opacity="0"/></radialGradient></defs>
   <line x1="0" y1="35" x2="440" y2="35" stroke="#5f6b50" stroke-width="1"/>
   <path d="M56 35V11h54v24M64 11v24M74 11v24M83 11v24M92 11v24M102 11v24M52 21h62" fill="none" stroke="#9d8f65" stroke-width="1.2"/>
   <circle class="rcp-no-glow" cx="196" cy="16" r="18" fill="url(#rcp-no-lamp)"/><circle class="rcp-no-glow rcp-no-glow-b" cx="318" cy="16" r="18" fill="url(#rcp-no-lamp)"/>
   <path d="M196 35V15m-4 0h8M318 35V15m-4 0h8" stroke="#ccb580" stroke-width="1.2"/>
   <g class="rcp-no-mist">${mist}</g>
  </svg>`;
 }
 function mount(panel,id){
  const data=chapters[id],night=id==='night-order',back=id==='back-nine';
  const sceneArt=`url("./assets/menu/${id}-scene.webp")`;
  panel.style.setProperty('--rc-launch-art',sceneArt);
  if(back&&!panel.previousElementSibling?.classList.contains('rc-launch-backdrop')){
   const bg=document.createElement('div');bg.className='rc-launch-backdrop';bg.setAttribute('aria-hidden','true');
   bg.style.setProperty('--rc-launch-art',sceneArt);panel.before(bg);
  }
  const shell=back?panel:panel.querySelector(night?'.night-order-card':'.panel-body');
  const scroll=document.createElement('div');scroll.className='rc-brief-scroll';
  const footer=back?panel.querySelector('#panel-footer'):document.createElement('footer');footer.classList.add('rc-brief-footer');
  const originalLabel=panel.getAttribute('aria-labelledby');
  try{const scale=JSON.parse(localStorage.getItem('rough-cut.settings.v1')||'{}').uiScale;panel.style.setProperty('--rc-text-scale',String(Math.max(1,Math.min(1.3,Number(scale)||1))));}catch{}
  const briefHero={
   'night-order':'./assets/optimized/level-one-opening/02-instructions.webp',
   'back-nine':'./assets/optimized/back-nine-opening/03-offline.webp',
   'under-green':'./assets/optimized/under-green-opening/02-the-keepers-route.webp',
   'final-cut':'./assets/optimized/final-cut-story/03-load-limit.webp'
  }[id]||`./assets/menu/${id}-scene.webp`;
  const summary=document.createElement('section');summary.className='rc-brief-summary';
  summary.innerHTML=`<header class="rc-brief-heading"><div><small>${emblem(id)} ROUGH CUT / ${data.chapter}</small><h1 id="${id}-brief-title">${data.title}</h1><p>${data.tagline}</p></div><figure><img src="${briefHero}" width="1280" height="720" alt="" decoding="async"><div class="rc-brief-fx" data-fx="${id}" aria-hidden="true">${heroFx(id)}</div><span class="rc-brief-trim" aria-hidden="true"></span><figcaption>${data.location}</figcaption></figure></header><div class="rc-brief-banner"><p class="rc-brief-goal"><span>YOUR GOAL</span>${data.goal}</p><div class="rc-brief-dossier" aria-hidden="true"><dl>${data.dossier.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="rc-brief-blueprint"><svg viewBox="0 0 200 116" fill="none" stroke="currentColor" stroke-width="2">${data.blueprint[1]}</svg><small>${data.blueprint[0]}</small></div></div></div><div class="rc-brief-tips">${data.tips.map(([title,copy],i)=>`<article><small>0${i+1}</small><h2>${title}</h2><p>${copy}</p></article>`).join('')}</div>`;
  const native=document.createElement('div');native.className='rc-brief-native';
  const actions=night?shell.querySelector('footer > div'):shell.querySelector('#primary').closest('.actions');
  const art=panel.querySelector('#load-art'),bar=panel.querySelector('#load-progress, #loading-bar, #load-bar');
  const status=panel.querySelector('#loading'),save=panel.querySelector('#save-note, #checkpoint-note, [data-brief-safe]'),best=panel.querySelector('#run-best');
  // Keep existing elements and their handlers; other game states use the same IDs.
  while(shell.firstChild)native.append(shell.firstChild);
  scroll.append(summary,native);shell.append(scroll,footer);shell.classList.add('rc-brief-shell');
  if(back)for(const element of footer.querySelectorAll('#guide-controls,.controller-menu-help'))native.append(element);
  const notes=document.createElement('details');notes.className='rc-brief-notes';notes.innerHTML='<summary>Field notes · more detail</summary>';
  const guides=night?[native.querySelector('.night-order-story'),native.querySelector('.night-order-plan')]:[native.querySelector(back?'#back-nine-guide':'#guide')];
  for(const guide of guides)if(guide)notes.append(guide);
  native.prepend(notes);
  const meta=document.createElement('div');meta.className='rc-footer-meta';
  const prep=document.createElement('div');prep.className='rc-prep';prep.dataset.prepChapter=id;
  const plate=art||document.createElement('div');plate.classList.add('rc-prep-plate');plate.dataset.plate=id;plate.setAttribute('aria-hidden','true');
  plate.innerHTML=`${prepScene(id)}<span class="rc-prep-tag">${data.tag}</span>`;
  const head=document.createElement('div');head.className='rc-prep-head';
  const pip=document.createElement('span');pip.className='rc-prep-pip';pip.setAttribute('aria-hidden','true');
  const pct=document.createElement('span');pct.className='rc-prep-pct';pct.setAttribute('aria-hidden','true');
  const statusNode=status||(()=>{const p=document.createElement('p');p.className='rc-prep-fallback';p.setAttribute('aria-hidden','true');p.textContent='Preparing the golf course…';return p;})();
  head.append(pip,statusNode,pct);
  const track=document.createElement('div');track.className='rc-prep-track';
  if(bar)track.append(bar);else{const fill=document.createElement('div');fill.className='rc-prep-indeterminate';fill.setAttribute('aria-hidden','true');track.append(fill);}
  const sheen=document.createElement('span');sheen.className='rc-prep-sheen';sheen.setAttribute('aria-hidden','true');track.append(sheen);
  prep.append(plate,head,track);meta.append(prep);
  if(save)meta.append(save);
  if(best)meta.append(best);
  footer.append(meta);
  if(actions){actions.classList.add('rc-brief-actions');footer.append(actions);}
  const primary=panel.querySelector(night?'[data-brief-start]':'#primary');primary.classList.add('rc-begin');primary.style.setProperty('--rc-emblem',`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><path fill='#344230' d='${data.symbol}'/></svg>`)}")`);
  if(night){const a=document.createElement('a');a.href='./index.html';a.textContent='Main menu';actions.prepend(a);}
  // Native settings remain scrollable; their existing controller and keyboard bindings survive.
  const runtime=night?null:window.RCGameTheme?.mount(panel,id);
  let state='',lastPct='';
  function progress(fraction){
   if(!Number.isFinite(fraction))return;
   const next=Math.max(0,Math.min(100,Math.round(fraction*100)))+'%';
   if(next!==lastPct){lastPct=next;pct.textContent=next;}
  }
  progress(.04);
  function update(mode,ready){
   const next=mode+':'+ready;if(next===state)return;state=next;
   const launch=mode==='briefing'||mode==='intro';panel.classList.toggle('rc-launch',launch);panel.dataset.preparing=String(!ready);
   panel.setAttribute('aria-labelledby',launch?`${id}-brief-title`:originalLabel);
   if(ready)progress(1);
   notes.open=false;runtime?.update(mode);
  }
  update('briefing',false);
  panel.addEventListener('keydown',event=>{
   if(!panel.classList.contains('rc-launch')||event.key!=='Tab')return;
   const targets=[...panel.querySelectorAll('button:not(:disabled),a[href],summary,input,select')].filter(e=>e.getClientRects().length&&!e.closest('[hidden]'));
   const index=targets.indexOf(document.activeElement);
   if(event.shiftKey&&index<=0||!event.shiftKey&&index===targets.length-1){event.preventDefault();targets[event.shiftKey?targets.length-1:0]?.focus();}
  });
  return {update,progress};
 }
 function story(dialog,id){
  dialog.dataset.storyChapter=id;
  dialog.style.setProperty('--rc-story-bg','url("./assets/menu/clubhouse-grounds.webp")');
  const heading=dialog.querySelector('header>span');
  if(heading){heading.insertAdjacentHTML('afterbegin',emblem(id));heading.classList.add('rc-story-identity');}
  const image=dialog.querySelector('.opening-image,.fc-story-image');
  if(image&&!image.parentElement?.classList.contains('rc-story-stage')){
   const host=image.parentElement;
   if(host&&!host.querySelector(':scope>.rc-story-ambience')){
    const amb=document.createElement('div');amb.className='rc-story-ambience';amb.setAttribute('aria-hidden','true');
    host.prepend(amb);
   }
   const stage=document.createElement('div');stage.className='rc-story-stage';
   const fx=document.createElement('div');fx.className='rc-story-fx';fx.setAttribute('aria-hidden','true');fx.innerHTML=storyFxMarkup;
   image.before(stage);stage.append(image,fx);
  }
 }
 function outcomeFx(host,kind,id){
  if(!host||host.querySelector(':scope>.rc-outcome-fx'))return;
  host.dataset.rcOutcome=`${kind}-${id}`;
  const fx=document.createElement('div');fx.className='rc-outcome-fx';fx.setAttribute('aria-hidden','true');fx.innerHTML=outcomeFxMarkup;
  const caption=host.querySelector(':scope>figcaption');
  if(caption){
   const media=document.createElement('div');media.className='rc-win-media';
   const img=host.querySelector(':scope>img');if(img)media.append(img);
   media.append(fx);caption.before(media);
  }else host.append(fx);
 }
 window.RCLaunchScreens={mount,emblem,story,outcomeFx,blueprint:id=>chapters[id]?.blueprint||null};
})();
