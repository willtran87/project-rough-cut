/* Lightweight DOM overlay: no full-canvas texture upload during ordinary gameplay. */
(() => {
  const shell=document.getElementById('game-shell'),canvas=document.getElementById('game'),root=document.createElement('div');
  root.id='quality-hud';root.hidden=true;root.innerHTML='<div class="q-objective"><small data-q="zone"></small><strong data-q="goal"></strong></div><div class="hud-tools"><button type="button" id="q-sound" aria-label="Toggle sound" aria-pressed="false">Sound on</button><button type="button" id="q-map" class="q-map" aria-label="Course map">Map (M)</button><button type="button" id="q-pause">Pause</button></div><div class="q-threat" data-q="threat"></div><div class="q-reticle">·</div><div class="q-target" hidden></div><div class="q-messages" tabindex="0" aria-label="Messages and captions"><div class="q-caption" data-q="caption"></div><div class="q-danger-action" hidden><strong data-q="action"></strong><span data-q="consequence"></span></div><div class="q-context"><span data-q="context"></span><small class="q-progress-label" data-q="progressLabel" hidden></small><progress max="1" value="0" aria-label="Action progress" hidden></progress></div></div><div class="q-resources" data-q="resources"></div><svg class="q-touch" viewBox="0 0 1280 720" aria-hidden="true"></svg>';
  shell.append(root);const fields=Object.fromEntries([...root.querySelectorAll('[data-q]')].map(e=>[e.dataset.q,e]));
  const hudTools=root.querySelector('.hud-tools'),soundButton=root.querySelector('#q-sound'),mapButton=root.querySelector('#q-map'),pauseButton=root.querySelector('#q-pause');
  for(const ev of ['pointerdown','mousedown','touchstart'])hudTools.addEventListener(ev,e=>e.stopPropagation());
  const audioGates=new Map();let hudMuted=false;
  function readStoredMute(){
    try{
      for(const key of ['rough-cut.campaign.v1','rough-cut.settings.v1']){
        const raw=localStorage.getItem(key);if(!raw)continue;
        const parsed=JSON.parse(raw);
        if(parsed&&typeof parsed==='object'){
          if(typeof parsed.muted==='boolean')return parsed.muted;
          if(typeof parsed.muteAll==='boolean')return parsed.muteAll;
        }
      }
    }catch{}
    return hudMuted;
  }
  function applyHudMute(muted){
    hudMuted=Boolean(muted);
    soundButton.textContent=hudMuted?'Sound off':'Sound on';
    soundButton.setAttribute('aria-pressed',String(hudMuted));
    for(const gain of audioGates.values()){try{gain.gain.value=hudMuted?0:1;}catch{}}
    for(const media of document.querySelectorAll('audio,video')){try{media.muted=hudMuted;}catch{}}
  }
  if(typeof AudioNode!=='undefined'&&AudioNode.prototype.connect){
    const nativeConnect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(dest,...rest){
      try{
        const ctx=this.context;
        if(ctx&&dest===ctx.destination&&rest.length<=2){
          let gate=audioGates.get(ctx);
          if(!gate){gate=ctx.createGain();gate.gain.value=hudMuted?0:1;nativeConnect.call(gate,ctx.destination);audioGates.set(ctx,gate);}
          if(this!==gate){nativeConnect.call(this,gate,...rest);return dest;}
        }
      }catch{}
      return nativeConnect.call(this,dest,...rest);
    };
  }
  applyHudMute(readStoredMute());
  soundButton.onclick=e=>{
    e.stopPropagation();
    const next=!hudMuted;applyHudMute(next);
    window.roughCutRebuild?.setMuted?.(next);
    try{
      for(const key of ['rough-cut.campaign.v1','rough-cut.settings.v1']){
        const raw=localStorage.getItem(key);if(!raw)continue;
        const parsed=JSON.parse(raw);
        if(parsed&&typeof parsed==='object'&&('muted' in parsed||key==='rough-cut.campaign.v1')){parsed.muted=next;localStorage.setItem(key,JSON.stringify(parsed));}
      }
    }catch{}
    if(e.detail>0)canvas.focus({preventScroll:true});
  };
  pauseButton.onclick=e=>{
    e.stopPropagation();
    if(root.hidden||root.dataset.pause==='true'||root.dataset.result==='true'||root.dataset.map==='true')return;
    if(document.pointerLockElement){try{document.exitPointerLock();}catch{}}
    queueMicrotask(()=>{
      if(root.dataset.pause==='true'||!pausePanel.hidden)return;
      window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));
      window.dispatchEvent(new KeyboardEvent('keyup',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));
    });
  };
  // The HUD is rebuilt from game state every frame. Write a DOM property,
  // data attribute or style only when its value changes, so an unchanged
  // HUD costs no attribute mutations or style invalidation.
  const put=(el,k,v)=>{if(el[k]!==v)el[k]=v;},ds=(el,k,v)=>{v=String(v);if(el.dataset[k]!==v)el.dataset[k]=v;},styleCache=new WeakMap();
  // Custom properties are also written by the pause and result panels, so they
  // compare against the live value; other properties are written only here.
  const css=(el,k,v)=>{v=String(v);if(k.startsWith('--')){if(el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v);return;}let c=styleCache.get(el);if(!c)styleCache.set(el,c={});if(c[k]!==v){c[k]=v;el.style.setProperty(k,v);}};
  const attr=(el,k,v)=>{v=String(v);if(el.getAttribute(k)!==v)el.setAttribute(k,v);};
  const messageStack=root.querySelector('.q-messages');
  messageStack.append(root.querySelector('.q-danger-action'));
  const listeningHeader=document.createElement('div');listeningHeader.className='q-listening-header';listeningHeader.hidden=true;
  listeningHeader.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="39"/><g data-listening-arrow><path d="M50 8 L42 25 L58 25 Z"/><path d="M50 24 V62"/></g><circle cx="50" cy="50" r="3"/></svg><div><small>LISTENING FOCUS</small><strong></strong><span></span></div>';
  const cadence=document.createElement('div');cadence.className='q-listening-cadence';cadence.hidden=true;cadence.innerHTML='<span></span><progress max="1"></progress>';
  const clues=document.createElement('details');clues.className='q-listening-clues';clues.hidden=true;clues.innerHTML='<summary></summary><ul></ul>';
  messageStack.prepend(listeningHeader,cadence);messageStack.append(clues);const clueRows=new Map();let wasListening=false;
  const listenStrong=listeningHeader.querySelector('strong'),listenSpan=listeningHeader.querySelector('span'),listenArrow=listeningHeader.querySelector('[data-listening-arrow]'),cadenceText=cadence.querySelector('span'),cadenceBar=cadence.querySelector('progress'),cluesSummary=clues.querySelector('summary');
  function renderListening(data){
    const active=!!data;ds(root,'listening',active);put(listeningHeader,'hidden',!active);put(cadence,'hidden',!active);put(clues,'hidden',!active);
    if(!active){put(clues,'open',false);wasListening=false;return;}
    if(!wasListening){messageStack.scrollTop=0;clues.open=true;}wasListening=true;
    put(listenStrong,'textContent',`Joe ${data.joe.bearing.toLowerCase()} · ${data.joe.metres}m`);
    put(listenSpan,'textContent',data.joe.trend?`Search ${data.joe.trend}`:'');
    attr(listenArrow,'transform',`rotate(${data.joe.angle*180/Math.PI} 50 50)`);
    put(cadenceText,'textContent',data.cadence.text);put(cadenceBar,'hidden',data.cadence.progress===null);put(cadenceBar,'value',data.cadence.progress||0);
    put(cluesSummary,'textContent',`Nearby clues (${data.entries.length})`);
    const ids=new Set(data.entries.map(e=>e.id));for(const [id,row]of clueRows)if(!ids.has(id)){row.remove();clueRows.delete(id);}
    for(const entry of data.entries){let row=clueRows.get(entry.id);if(!row){row=document.createElement('li');row.dataset.clue=entry.id;clues.querySelector('ul').append(row);clueRows.set(entry.id,row);}const text=`${entry.label} · ${entry.bearing.toLowerCase()} · ${entry.metres}m${entry.detail?' · '+entry.detail:''}`;if(row.textContent!==text)row.textContent=text;}
  }
  const cinemaLayer=document.createElement('div');cinemaLayer.id='course-cinema';cinemaLayer.hidden=true;cinemaLayer.setAttribute('aria-hidden','true');
  cinemaLayer.innerHTML='<div class="course-cinema-glow"></div><div class="course-cinema-bar top"></div><div class="course-cinema-bar bottom"><span data-cinema="caption"></span></div><div class="course-cinema-veil"></div>';
  shell.append(cinemaLayer);const cinemaCaption=cinemaLayer.querySelector('[data-cinema="caption"]');let cinemaPending=false,departing=false,canvasW=canvas.clientWidth||1280,canvasH=canvas.clientHeight||720;
  const resize=()=>{const cw=canvas.clientWidth,ch=canvas.clientHeight;if(cw>0)canvasW=cw;if(ch>0)canvasH=ch;const l=canvas.offsetLeft+'px',t=canvas.offsetTop+'px',w=cw+'px',h=ch+'px';root.style.left=cinemaLayer.style.left=l;root.style.top=cinemaLayer.style.top=t;root.style.width=cinemaLayer.style.width=w;root.style.height=cinemaLayer.style.height=h;root.style.setProperty('--q-font',Math.max(shell.dataset.coursePortrait==='true'?17:14,Math.min(30,canvasW/1280*23))+'px');if(!wasListening)messageStack.scrollTop=messageStack.scrollHeight;};new ResizeObserver(resize).observe(canvas);resize();
  mapButton.onclick=e=>{
    e.stopPropagation();
    if(root.hidden||root.dataset.pause==='true'||root.dataset.result==='true')return;
    if(document.pointerLockElement){try{document.exitPointerLock();}catch{}}
    window.roughCutRebuild?.toggleMap?.();
  };
  const mapPanel=document.createElement('section');mapPanel.id='course-map';mapPanel.hidden=true;mapPanel.setAttribute('aria-label','Course map');
  mapPanel.innerHTML='<header><div><strong>COURSE MAP</strong><small data-map="controls"></small></div><button type="button" data-map-pause>Pause</button><button type="button" data-map-close>Close map</button></header><div class="course-map-status"><strong data-map="route"></strong><span data-map="readiness"></span><span data-map="warning"></span><span data-map="caption"></span><small>Course stays live · Scroll for exit plans and tools.</small></div><div class="course-map-scroll" tabindex="0" aria-label="Map and route plans"><figure><canvas width="468" height="680" aria-label="Live course map with your position, objectives, terrain and known signals"></canvas><figcaption>White arrow: you · Gold: objectives · Orange/red: Joe or a known signal</figcaption></figure><div class="course-map-info"><div data-map-routes></div><section class="course-map-dossier" aria-label="Field order checklist"><header><small>NIGHT ORDER // FIELD DOSSIER</small><strong data-map="zone"></strong></header><ol class="course-map-checks"></ol><dl class="course-map-kit"></dl></section><div data-map-tools></div></div></div>';
  const legend=document.createElement('dl');legend.className='course-map-legend';legend.innerHTML='<dt>▲</dt><dd>Your position and facing</dd><dt>Gold</dt><dd>Sand and difficult footing</dd><dt>Green</dt><dd>Cover and course structures</dd><dt>Letters</dt><dd>Tools and route landmarks</dd>';mapPanel.querySelector('.course-map-info').prepend(legend);
  root.append(mapPanel);const mapContext=mapPanel.querySelector('canvas').getContext('2d');
  mapPanel.querySelector('[data-map-close]').onclick=()=>{window.roughCutRebuild?.toggleMap();canvas.focus();};
  mapPanel.querySelector('[data-map-pause]').onclick=()=>window.roughCutRebuild?.pauseMap();
  let wasMap=false,mapDossierKey='';
  function map(data){
    const appearing=!wasMap;wasMap=true;mapPanel.hidden=false;root.dataset.map='true';
    for(const [key,value]of Object.entries({route:data.route,readiness:data.readiness,warning:data.warning,caption:fields.caption.textContent,controls:data.close,zone:data.zone||''})){const el=mapPanel.querySelector('[data-map="'+key+'"]');if(el&&el.textContent!==value)el.textContent=value;}
    if(data.checks||data.inventory){
      const dk=JSON.stringify([data.checks,data.inventory]);
      if(dk!==mapDossierKey){
        mapDossierKey=dk;
        const checksEl=mapPanel.querySelector('.course-map-checks');
        if(checksEl&&data.checks)checksEl.replaceChildren(...data.checks.map(c=>{const li=document.createElement('li');li.dataset.done=String(!!c.done);const num=document.createElement('small'),name=document.createElement('strong'),st=document.createElement('span');num.textContent=c.num;name.textContent=c.label;st.textContent=c.done?'FILED ✓':c.beats>0?`${c.beats}/3 SAVED`:'PENDING';li.append(num,name,st);return li;}));
        const kitEl=mapPanel.querySelector('.course-map-kit');
        if(kitEl&&data.inventory){kitEl.replaceChildren();for(const [k,v]of data.inventory){const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;div.append(dt,dd);kitEl.append(div);}}
      }
    }
    mapContext.clearRect(0,0,468,680);data.paint(mapContext);
    if(appearing&&document.activeElement===canvas)mapPanel.querySelector('[data-map-close]').focus({preventScroll:true});
  }
  const PIXEL_CHECK_SVG='<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="#58100b" d="M13 2h2v2h-2zM11 4h2v2h-2zM9 6h2v2H9zM2 7h2v2H2zM7 8h2v2H7zM4 9h2v2H4zM5 11h2v2H5z"/><path fill="#b62a1d" d="M12 2h2v2h-2zM10 4h2v2h-2zM8 6h2v2H8zM3 7h2v2H3zM6 8h2v2H6zM4 9h3v2H4zM5 11h2v1H5z"/></svg>';
  const pausePanel=document.createElement('section');pausePanel.id='course-pause';pausePanel.hidden=true;pausePanel.setAttribute('aria-label','Pause menu');
  pausePanel.innerHTML='<div class="course-pause-card"><header><small data-pause="zone"></small><h1 data-pause="title"></h1><p>Time is paused.</p></header><div class="course-pause-body"><section class="course-pause-summary"><h2 class="visually-hidden">Current assignment</h2><figure class="course-pause-dossier"><div class="course-pause-dossier-stage"><img class="course-pause-dossier-art" src="./assets/optimized/night-order-pause-dossier-v1.webp" width="1376" height="768" alt="Night Order clipboard assignment: complete 1. Audit Bell, 2. Field Log, and 3. Release Review, then escape via Shed Exit or Drain Exit."><div class="course-pause-dossier-marks" aria-hidden="true"><span class="dossier-check" data-dossier-check="0">' + PIXEL_CHECK_SVG + '<i class="dossier-stamp">FILED</i><b class="dossier-beats"></b></span><span class="dossier-check" data-dossier-check="1">' + PIXEL_CHECK_SVG + '<i class="dossier-stamp">FILED</i><b class="dossier-beats"></b></span><span class="dossier-check" data-dossier-check="2">' + PIXEL_CHECK_SVG + '<i class="dossier-stamp">FILED</i><b class="dossier-beats"></b></span><span class="dossier-exit" data-dossier-exit="shed"><i class="dossier-exit-stamp"></i></span><span class="dossier-exit" data-dossier-exit="drain"><i class="dossier-exit-stamp"></i></span><span class="dossier-balls" data-dossier-balls></span></div></div><figcaption class="course-pause-telemetry"><strong data-pause="objective"></strong><span data-pause="status"></span><span data-pause="threat"></span></figcaption></figure><p data-pause="next" hidden></p></section><nav aria-label="Round actions"></nav></div><footer><p data-pause="controls"></p><div class="course-pause-extras"></div></footer></div>';
  root.append(pausePanel);const dossierImg=pausePanel.querySelector('.course-pause-dossier-art');dossierImg.onerror=()=>{dossierImg.closest('.course-pause-dossier').dataset.failed='true';};dossierImg.decode?.().catch(()=>{});
  let wasPaused=false,lastPauseSelection=-1,pauseLayout='',dossierSignature='';
  for(let i=0;i<4;i++){const b=document.createElement('button');b.type='button';b.dataset.pauseAction=i;b.innerHTML='<strong></strong><small></small>';b.onclick=()=>window.roughCutRebuild?.activatePause(i);b.onfocus=()=>window.roughCutRebuild?.selectPause(i);pausePanel.querySelector('nav').append(b);}
  let pauseSignature='';
  function pause(data){
    const signature=JSON.stringify(data)+':'+canvas.clientWidth+':'+canvas.clientHeight;
    // An unchanged card is still a draw: it must cancel this frame's deferred hide.
    if(!pausePanel.hidden&&!root.hidden&&signature===pauseSignature){hidePending=false;return;}pauseSignature=signature;
    hidePending=false;root.hidden=false;root.dataset.pause='true';root.dataset.map='false';root.style.setProperty('--q-user-scale',data.scale||1);mapPanel.hidden=true;pausePanel.hidden=false;
    for(const key of ['zone','title','objective','next','status','threat','controls']){const el=pausePanel.querySelector('[data-pause="'+key+'"]');if(el.textContent!==data[key])el.textContent=data[key];}
    if(data.dossier){
      const dk=JSON.stringify(data.dossier);
      if(dk!==dossierSignature){
        dossierSignature=dk;
        const d=data.dossier;
        (d.checks||[]).forEach((c,idx)=>{
          const node=pausePanel.querySelector('[data-dossier-check="'+idx+'"]');if(!node)return;
          node.dataset.done=String(Boolean(c.done));
          node.dataset.active=String(!c.done&&c.id===d.activeCheckId);
          const beatsEl=node.querySelector('.dossier-beats');
          const partial=!c.done&&c.beats>0?c.beats+'/3':'';
          if(beatsEl&&beatsEl.textContent!==partial)beatsEl.textContent=partial;
        });
        const shedEl=pausePanel.querySelector('[data-dossier-exit="shed"]'),drainEl=pausePanel.querySelector('[data-dossier-exit="drain"]');
        if(shedEl){
          shedEl.dataset.unlocked=String(Boolean(d.keyCollected));
          shedEl.dataset.ready=String(Boolean(d.keyCollected&&d.allChecksDone));
          shedEl.dataset.dim=String(Boolean(d.allChecksDone&&d.drainUnlocked&&!d.keyCollected));
          shedEl.querySelector('.dossier-exit-stamp').textContent=d.keyCollected?(d.allChecksDone?'EXIT OPEN ✓':'KEY IN HAND ✓'):'';
        }
        if(drainEl){
          drainEl.dataset.unlocked=String(Boolean(d.drainUnlocked));
          drainEl.dataset.ready=String(Boolean(d.drainUnlocked&&d.allChecksDone));
          drainEl.dataset.dim=String(Boolean(d.allChecksDone&&d.keyCollected&&!d.drainUnlocked));
          drainEl.querySelector('.dossier-exit-stamp').textContent=d.drainUnlocked?(d.allChecksDone?'EXIT OPEN ✓':'VALVE OPEN ✓'):'';
        }
        const ballsEl=pausePanel.querySelector('[data-dossier-balls]');
        if(ballsEl){
          const n=Number(d.balls)||0;
          ballsEl.dataset.empty=String(n===0);
          ballsEl.textContent=n===1?'×1 BALL':`×${n} BALLS`;
        }
      }
    }
    const buttons=[...pausePanel.querySelectorAll('[data-pause-action]')];buttons.forEach((b,i)=>{b.dataset.selected=String(i===data.selected);const title=b.querySelector('strong'),description=b.querySelector('small');if(title.textContent!==data.actions[i].label)title.textContent=data.actions[i].label;if(description.textContent!==data.actions[i].description)description.textContent=data.actions[i].description;});
    const extras=pausePanel.querySelector('.course-pause-extras');for(const id of ['controls-launch','study-launch']){const button=document.getElementById(id);if(button){if(button.parentElement!==extras)extras.append(button);if(id==='study-launch')button.hidden=!window.roughCutStudy?.available();}}
    {const photo=document.getElementById('photo-launch');if(photo){if(photo.parentElement!==extras)extras.append(photo);photo.hidden=!window.RCScene3D?.domHud?.();}}
    const layout=canvasW+':'+canvasH+':'+data.scale;
    if((!wasPaused||lastPauseSelection!==data.selected||layout!==pauseLayout&&document.activeElement?.matches('[data-pause-action]'))&&!document.querySelector('dialog[open]')){buttons[data.selected].focus({preventScroll:true});buttons[data.selected].scrollIntoView({block:'nearest'});}
    wasPaused=true;lastPauseSelection=data.selected;pauseLayout=layout;
  }
  const resultPanel=document.createElement('section');resultPanel.id='course-result';resultPanel.hidden=true;resultPanel.setAttribute('aria-label','Round result');
  resultPanel.innerHTML='<div class="course-result-card"><header><small data-result="kicker"></small><h1 data-result="title"></h1><p data-result="summary"></p></header><div class="course-result-scroll" tabindex="0" aria-label="Round review"><div class="course-result-visual"><canvas class="course-result-art" width="1280" height="720" aria-label="Round outcome artwork"></canvas><blockquote><p data-result="dialogue"></p></blockquote><p data-result="milestone"></p></div><article><h2 data-result="headline"></h2><p data-result="evidence"></p><p data-result="advice"></p><dl></dl><ul class="course-result-events"></ul><section class="course-result-next"><h2>Next steps</h2><div></div></section><div class="course-result-journal"></div></article></div><footer><nav aria-label="Result actions"></nav><p data-result="controls"></p></footer></div>';
  root.append(resultPanel);const resultArt=resultPanel.querySelector('.course-result-art').getContext('2d');let wasResult=false,lastResultSelection=-1,resultContentKey='';
  for(let i=0;i<3;i++){const b=document.createElement('button');b.type='button';b.dataset.resultAction=i;b.onclick=()=>window.roughCutRebuild?.activateResult(i);b.onfocus=()=>window.roughCutRebuild?.selectResult(i);resultPanel.querySelector('nav').append(b);}
  function result(data){
    if(!wasResult||resultPanel.dataset.outcome!==data.outcome){for(const detail of resultPanel.querySelectorAll('.rc-report,.rc-loss-details'))detail.open=false;}
    hidePending=false;if(!departing){cinemaPending=false;put(cinemaLayer,'hidden',true);}ds(root,'sealing','false');
    root.hidden=false;root.dataset.result='true';root.dataset.pause='false';root.dataset.map='false';root.style.setProperty('--q-user-scale',data.scale||1);pausePanel.hidden=mapPanel.hidden=true;resultPanel.hidden=false;resultPanel.dataset.outcome=data.outcome;
    ds(resultPanel,'route',data.route||'');
    const rev=data.outcome==='victory'&&typeof data.reveal==='number'?Math.max(0,Math.min(1,data.reveal)):1;
    css(resultPanel,'--result-reveal',rev>=.999?'1':rev.toFixed(3));ds(resultPanel,'revealing',rev<.999?'true':'false');
    for(const key of ['title','kicker','summary','headline','evidence','advice','dialogue','milestone','controls']){const el=resultPanel.querySelector('[data-result="'+key+'"]');if(el.textContent!==data[key])el.textContent=data[key];}
    window.RCGameTheme?.resultLoss(data.outcome==='defeat');const still=resultPanel.querySelector('.rc-loss-still');if(still)still.hidden=data.outcome!=='defeat';if(data.outcome!=='defeat'){resultArt.clearRect(0,0,1280,720);resultArt.imageSmoothingEnabled=false;resultArt.drawImage(data.art,0,0,1280,720);}resultPanel.querySelector('blockquote').hidden=!data.dialogue;
    const key=JSON.stringify([data.stats,data.events,data.actions]);if(key!==resultContentKey){
      const stats=resultPanel.querySelector('dl');stats.replaceChildren();for(const [label,value]of data.stats){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;stats.append(dt,dd);}
      resultPanel.querySelector('.course-result-events').replaceChildren(...data.events.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
      resultPanel.querySelector('.course-result-next>div').replaceChildren(...data.actions.map(action=>{const section=document.createElement('section'),heading=document.createElement('h3'),detail=document.createElement('small'),description=document.createElement('p');heading.textContent=action.label;detail.textContent=action.detail;description.textContent=action.description;section.append(heading,detail,description);return section;}));resultContentKey=key;
    }
    const buttons=[...resultPanel.querySelectorAll('[data-result-action]')];buttons.forEach((b,i)=>{const action=data.actions[i];b.hidden=!action;if(!action)return;if(b.textContent!==action.label)b.textContent=action.label;b.dataset.selected=String(i===data.selected);});
    const journal=document.getElementById('study-launch');if(journal){const slot=resultPanel.querySelector('.course-result-journal');if(journal.parentElement!==slot)slot.append(journal);journal.hidden=!window.roughCutStudy?.available();}
    if((!wasResult||lastResultSelection!==data.selected)&&!document.querySelector('dialog[open]'))buttons[data.selected].focus({preventScroll:true});
    if(!wasResult)resultPanel.querySelector('.course-result-scroll').scrollTop=0;wasResult=true;lastResultSelection=data.selected;
  }
  // scene-3d hides the HUD at the start of every frame and render() shows it
  // again; the hide is applied after the frame only if nothing rendered.
  let touchKey='',messageKey='',lastMode=null,hidePending=false;const svg=root.querySelector('.q-touch'),hudMarker=root.querySelector('.q-target'),hudProgress=root.querySelector('.q-context progress'),hudDanger=root.querySelector('.q-danger-action');
  function render(data){
    hidePending=false;ds(root,'sealing','false');
    put(mapPanel,'hidden',true);ds(root,'map','false');put(pausePanel,'hidden',true);ds(root,'pause','false');
    renderListening(data.listening);
    const threat=fields.threat,messages=messageStack;
    if(shell.dataset.coursePortrait==='true'){if(threat.parentElement!==messages)messages.prepend(threat);}else if(threat.parentElement!==root)root.insertBefore(threat,messageStack);
    hidePending=false;put(root,'hidden',false);ds(root,'touch',Boolean(data.touch));css(root,'--q-user-scale',data.scale||1);css(root,'font-size','calc(var(--q-font) * '+(data.scale||1)+')');const marker=hudMarker;put(marker,'hidden',!data.target);if(data.target){css(marker,'left',(data.target.x/1280*100)+'%');css(marker,'top',(data.target.y/720*100)+'%');}for(const key in fields){const element=fields[key],text=data[key]||'';put(element,'textContent',text);put(element,'hidden',!text);}
    const progress=hudProgress;put(progress.parentElement,'hidden',!data.context&&data.progress==null);put(progress,'hidden',data.progress==null);if(!progress.hidden){put(progress,'value',data.progress);attr(progress,'aria-label',data.progressLabel||'Action progress');}
    put(hudDanger,'hidden',!data.action);
    const nextMessageKey=[data.context,data.caption,data.action,data.consequence,canvasW,canvasH,data.scale,Boolean(data.touch)].join('|');
    if(nextMessageKey!==messageKey){const messages=root.querySelector('.q-messages');if(!data.listening)messages.scrollTop=messages.scrollHeight;messageKey=nextMessageKey;}
    ds(root,'danger',data.danger?'true':'false');put(svg,'hidden',!data.touch);css(svg,'display',data.touch?'block':'none');
    css(hudTools,'right',data.touch?.pause&&shell.dataset.coursePortrait!=='true'?((1280-data.touch.pause.x)/12.8+1.2).toFixed(2)+'%':'');
    if(data.touch){
      const w=canvasW,h=canvasH,sx=w/1280,sy=h/720;
      const key=w+':'+h+':'+JSON.stringify(data.touch);
      if(key!==touchKey){
        svg.replaceChildren();svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
        const names={move:'Move',lookBack:'Rear',interact:'Use',aim:'Chip',crouch:'Crouch',focus:'Listen',sprint:'Run',pause:'Pause'};
        for(const [id,b]of Object.entries(data.touch)){
          const shape=document.createElementNS('http://www.w3.org/2000/svg',b.radius?'ellipse':'rect');
          const attrs=b.radius?{cx:b.x*sx,cy:b.y*sy,rx:b.radius*sx,ry:(b.radiusY||b.radius)*sy}:{x:b.x*sx,y:b.y*sy,width:b.width*sx,height:b.height*sy};
          for(const [name,value]of Object.entries(attrs))shape.setAttribute(name,value);
          shape.dataset.touchControl=id;svg.append(shape);
          const label=document.createElementNS('http://www.w3.org/2000/svg','text');
          label.setAttribute('x',(b.radius?b.x:b.x+b.width/2)*sx);label.setAttribute('y',(b.radius?b.y:b.y+b.height/2)*sy+4);
          label.style.fontSize=(b.radiusY||shell.dataset.coursePortrait==='true'?12:Math.max(9,15*sx))+'px';label.dataset.touchLabel=id;label.textContent=names[id];svg.append(label);
        }
        const knob=document.createElementNS('http://www.w3.org/2000/svg','ellipse');knob.dataset.knob='true';svg.append(knob);touchKey=key;
      }
      for(const [id,held]of Object.entries(data.touchHeld||{}))svg.querySelector('[data-touch-control='+id+']')?.classList.toggle('active',!!held);
      const run=svg.querySelector('[data-touch-control=sprint]'),label=svg.querySelector('[data-touch-label=sprint]');run?.classList.toggle('active',!!data.touchRunActive);if(label)label.textContent=data.touchRunActive?'Run on':data.touchRunToggle?'Tap run':'Run';
      const move=data.touch.move,knob=svg.querySelector('[data-knob]'),ratio=(move.radiusY||move.radius)/move.radius;
      knob.setAttribute('rx',move.radiusY?14:22*sx);knob.setAttribute('ry',move.radiusY?14:22*sy);
      knob.setAttribute('cx',(move.x+(data.moveX||0)*(move.radius-20))*sx);knob.setAttribute('cy',(move.y-(data.moveY||0)*(move.radius-20)*ratio)*sy);
    }
  }
  const settings=document.createElement('button');settings.id='controls-launch';settings.textContent='Controls & comfort';settings.hidden=true;shell.append(settings);
  const dialog=document.createElement('dialog');dialog.id='controls-dialog';dialog.setAttribute('aria-label','Controls and comfort');dialog.innerHTML='<div class="study-heading"><h2>Controls & comfort</h2><button type="button">Close</button></div><div id="quality-settings"></div>';document.body.append(dialog);dialog.querySelector('button').onclick=()=>{dialog.close();canvas.focus();};
  const guidance=document.createElement('section');guidance.className='navigation-settings';guidance.innerHTML='<h3>Finding your way</h3><label><input type="checkbox" id="clear-navigation"> Clear navigation</label><p id="clear-navigation-help">Adds large objective boards, direction signs and explicit exit status. Turn off to rely only on lanterns, paperwork and worn approaches. Nearby Use prompts remain available.</p>';dialog.querySelector('#quality-settings').append(guidance);
  const navigationInput=guidance.querySelector('input');navigationInput.setAttribute('aria-describedby','clear-navigation-help');navigationInput.onchange=()=>window.roughCutRebuild?.setClearNavigation(navigationInput.checked);
  const captionSettings=document.createElement('section');captionSettings.className='navigation-settings';captionSettings.innerHTML='<h3>Dialogue &amp; sound captions</h3><label><input type="checkbox" data-caption="subtitles"> Joe’s dialogue subtitles</label><label><input type="checkbox" data-caption="soundCaptions"> Descriptive sound captions</label><p>Optional descriptions of engines and environmental sounds. Objective prompts and tactical warnings remain available.</p>';dialog.querySelector('#quality-settings').append(captionSettings);
  for(const input of captionSettings.querySelectorAll('input'))input.onchange=()=>window.roughCutRebuild?.setCaptionPreference(input.dataset.caption,input.checked);
  settings.onclick=()=>{for(const input of captionSettings.querySelectorAll('input'))input.checked=window.roughCutRebuild?.captions()[input.dataset.caption]===true;navigationInput.checked=window.roughCutRebuild?.navigation().clearNavigation===true;window.roughCutStudy?.prepare();const section=document.getElementById('spatial-settings');if(section)dialog.querySelector('#quality-settings').append(section);const feel=document.getElementById('feel-controls');if(feel&&!dialog.contains(feel)){const heading=document.createElement('h3');heading.textContent='Comfort and hold / toggle';dialog.querySelector('#quality-settings').append(heading,feel);}for(const input of dialog.querySelectorAll('[data-spatial]')){const value=RCSpatialControls.get()[input.dataset.spatial];if(input.type==='checkbox')input.checked=value;else{input.value=value;input.nextElementSibling.textContent=RCSpatialPreferences.format(input.dataset.spatial,value);}}for(const input of dialog.querySelectorAll('[data-feel]')){const value=window.roughCutRebuild.comfort()[input.dataset.feel];if(input.type==='checkbox')input.checked=value;else input.value=value;}window.RCGameTheme?.settings(document.getElementById('quality-settings'));dialog.showModal();};
  const brief=document.createElement('section');brief.id='night-order';brief.hidden=true;brief.setAttribute('role','dialog');brief.setAttribute('aria-modal','true');brief.setAttribute('aria-labelledby','night-order-title');
  brief.innerHTML='<div class="night-order-card"><div class="night-order-story"><small>5:47 PM · SOUTH GATE LOCKED</small><h1 id="night-order-title">One last <br>night order.</h1><p>Joe sent you across the course with one final assignment. Now the gate is chained shut, the office lights are out, and his mower is still running.</p><p>The exit release needs three field checks. Finish the paperwork. Find another way out. Keep clear of Joe.</p><strong class="night-order-goal">YOUR GOAL: COMPLETE 3 CHECKS + ESCAPE</strong></div><div class="night-order-plan"><h2>Your way out</h2><ol><li><b>Ring the Audit Bell</b><span>Follow the lantern path to the hanging brass bell.</span></li><li><b>Stamp the Field Log</b><span>Look for pale paperwork beneath a hooded lamp.</span></li><li><b>Sign the Release Review</b><span>Find the covered service desk near the far end.</span></li></ol><p class="night-order-exit"><b>Then choose ONE exit.</b><br>Key → maintenance shed. Valve → drain. Use the prompt at your exit and stay still until it opens.</p><p class="night-order-tip">Use cover and chipped balls to evade Joe. Need directions? Enable Clear navigation in Controls & comfort while paused.</p></div><footer><p data-brief-controls></p><div><small data-brief-safe>Time waits until you begin.</small><button type="button" data-brief-start>Step onto the course</button></div></footer></div>';
  shell.append(brief);const start=brief.querySelector('button'),briefControls=brief.querySelector('[data-brief-controls]'),briefSafe=brief.querySelector('[data-brief-safe]');start.onclick=event=>window.roughCutRebuild?.startBriefing(event.pointerType==='touch'?'touch':null);
  const launch=RCLaunchScreens.mount(brief,'night-order');
  function briefing(data){
    const appearing=brief.hidden||start.disabled;brief.hidden=false;root.hidden=true;
    launch.update('briefing',data.ready);
    launch.progress(data.ready?1:window.RCScene3D?.stats?.()?.preparationProgress||.06);
    const safe=data.overtime?'OVERTIME: 2 balls · faster Joe. Time waits until you begin.':'Time waits until you begin.',label=data.ready?'Begin chapter':'Preparing the course…';
    let controlsText=data.controls||'';
    if(/WASD/i.test(controlsText)&&!/Shift run/i.test(controlsText)){
      controlsText=controlsText.replace(/(Mouse[^·]*look)/i,'$1 · Shift run · C crouch · Q rear · R listen');
      if(!/Shift run/i.test(controlsText))controlsText+=' · Shift run · C crouch · Q rear · R listen';
    }
    if(briefControls.textContent!==controlsText)briefControls.textContent=controlsText;
    if(briefSafe.textContent!==safe)briefSafe.textContent=safe;
    if(start.textContent!==label)start.textContent=label;start.disabled=!data.ready;
    if(appearing&&data.ready)start.focus({preventScroll:true});
  }
  function cinema(data){
    if(departing)return;
    if(!data?.active){cinemaPending=true;return;}
    cinemaPending=false;put(cinemaLayer,'hidden',false);
    ds(cinemaLayer,'route',data.route||'shed');ds(cinemaLayer,'phase',data.phase||'victory');ds(cinemaLayer,'departing','false');
    if(data.phase==='sealing'){ds(root,'sealing','true');css(root,'--sealing-hud',(data.hudOpacity??0).toFixed(3));}
    else{hidePending=false;put(root,'hidden',true);}
    css(cinemaLayer,'--cinema-bar',(data.letterbox??1).toFixed(3));
    css(cinemaLayer,'--cinema-veil',(data.veil??0).toFixed(3));
    css(cinemaLayer,'--cinema-glow',(data.glow??0).toFixed(3));
    const capAlpha=data.captionAlpha??0;
    css(cinemaLayer,'--cinema-caption',capAlpha.toFixed(3));
    const label=capAlpha>.01?(data.route==='drain'?'STORM CULVERT · EXIT SECURED':'MAINTENANCE SHED · EXIT SECURED'):'';
    put(cinemaCaption,'textContent',label);
  }
  function depart(route,url){
    if(departing)return true;
    departing=true;cinemaPending=false;put(cinemaLayer,'hidden',false);
    ds(cinemaLayer,'route',route||'shed');ds(cinemaLayer,'phase','depart');ds(cinemaLayer,'departing','true');
    css(cinemaLayer,'--cinema-bar','1');css(cinemaLayer,'--cinema-glow','0.18');css(cinemaLayer,'--cinema-veil','0');css(cinemaLayer,'--cinema-caption','0');
    put(cinemaCaption,'textContent',route==='drain'?'DESCENDING UNDER THE GREEN':'ENTERING THE BACK NINE');
    cinemaLayer.getBoundingClientRect();
    css(cinemaLayer,'--cinema-veil','1');css(cinemaLayer,'--cinema-caption','0.92');
    // The arriving chapter lifts its curtain on the same caption, and the mix fades with the veil.
    window.RCTransitions?.announce(cinemaCaption.textContent);window.RCTransitions?.fadeSound(0,340);
    setTimeout(()=>{window.location.assign(url);},340);
    return true;
  }
  window.RCGameTheme?.night();
  window.RCQualityUI={render,map,pause,result,cinema,depart,scrollResult:amount=>{resultPanel.querySelector('.course-result-scroll').scrollTop+=amount;},scrollMap:amount=>{mapPanel.querySelector('.course-map-scroll').scrollTop+=amount;},briefing,hide:()=>{hidePending=true;if(!departing)cinemaPending=true;queueMicrotask(()=>{if(hidePending){hidePending=false;put(root,'hidden',true);ds(root,'sealing','false');}if(cinemaPending&&!departing){cinemaPending=false;put(cinemaLayer,'hidden',true);}});},mode:(mode,briefingVisible=false)=>{const entered=mode!==lastMode;lastMode=mode;if(entered&&mode==='first_hole')applyHudMute(readStoredMute());if(!['victory','defeat'].includes(mode)){wasResult=false;put(resultPanel,'hidden',true);ds(root,'result','false');if(entered){const journal=document.getElementById('study-launch');if(journal&&resultPanel.contains(journal))shell.append(journal);}}if(mode!=='paused'){wasPaused=false;put(pausePanel,'hidden',true);ds(root,'pause','false');if(entered){for(const id of ['controls-launch','study-launch']){const button=document.getElementById(id);if(button&&pausePanel.contains(button))shell.append(button);}{const photo=document.getElementById('photo-launch');if(photo&&pausePanel.contains(photo)){shell.append(photo);photo.hidden=true;}}}}if(mode!=='first_hole'||root.dataset.map!=='true')wasMap=false;if(mode!=='first_hole'||!briefingVisible)put(brief,'hidden',true);put(settings,'hidden',!['menu','paused','settings'].includes(mode));if(mode==='first_hole'&&dialog.open)dialog.close();},isDialogOpen:()=>Boolean(dialog.open||document.querySelector('dialog[open]:not(#opening-story)'))};
})();
