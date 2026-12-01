/* Responsive presentation; game.js owns preferences, capture and navigation. */
(() => {
  const shell=document.getElementById('game-shell'),panel=document.createElement('section');
  panel.id='course-settings';panel.hidden=true;panel.setAttribute('aria-label','Settings');
  panel.innerHTML='<div class="course-settings-card"><header><div class="course-settings-title"><small data-settings-context></small><h1>Settings</h1></div><div class="course-settings-mark" aria-hidden="true"><span>GROUNDS LEDGER</span><svg viewBox="0 0 200 116" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 94V20h156v74M28 26h144v61H28zM28 58h144M46 26v61M67 26v61M88 26v61M110 26v61M131 26v61M152 26v61M14 94h172M18 13h164M18 10v6M182 10v6"/><rect x="92" y="51" width="16" height="13"/></svg></div><button type="button" data-settings-command="return">Return</button></header><nav aria-label="Settings categories"></nav><div class="course-settings-scroll"><div class="course-settings-rows"></div><section class="course-settings-presets" hidden><h2>Camera presets</h2><div></div><div class="course-look-preview" aria-label="Drag to test horizontal look"><span>Drag to test horizontal look</span><div class="course-look-ruler" aria-hidden="true"><b>Left</b><b>Center</b><b>Right</b></div><i aria-hidden="true"></i></div></section><p class="course-settings-help"></p><section class="course-settings-danger" hidden><h2>Save data</h2><p>Erase chapter unlocks, checkpoints, records, and achievements while keeping your settings.</p><button type="button" data-settings-command="reset-campaign" class="rc-danger-button">Reset campaign progress…</button></section></div><footer><p role="status" data-settings-status></p><div class="course-settings-actions"></div><small data-settings-hint></small></footer></div>';
  shell.append(panel);let api=null,layout='',selected='',wasOpen=false;
  const rows=panel.querySelector('.course-settings-rows'),nav=panel.querySelector('nav'),actions=panel.querySelector('.course-settings-actions'),scroller=panel.querySelector('.course-settings-scroll'),presets=panel.querySelector('.course-settings-presets'),danger=panel.querySelector('.course-settings-danger');
  panel.querySelector('[data-settings-command="reset-campaign"]').onclick=()=>window.RCProgression?.promptReset?.();
  const sentence=label=>label===label.toUpperCase()?label.charAt(0)+label.slice(1).toLowerCase().replace(/\bjoe\b/g,'Joe').replace(/\bhud\b/g,'HUD'):label;
  const command=(label,name,run)=>{const b=document.createElement('button');b.type='button';b.textContent=sentence(label);b.dataset.settingsCommand=name;b.onclick=run;return b;};
  panel.querySelector('[data-settings-command="return"]').onclick=()=>api?.back();
  for(const [i,label]of ['Standard','Calm','Fixed view'].entries())presets.querySelector('div').append(command(label,'preset-'+i,()=>api.preset(i)));
  const preview=panel.querySelector('.course-look-preview');let pointer=null,lastX=0;
  preview.onpointerdown=e=>{pointer=e.pointerId;lastX=e.clientX;preview.setPointerCapture(pointer);};
  preview.onpointermove=e=>{if(pointer!==e.pointerId)return;api.preview((e.clientX-lastX)*1120/Math.max(1,preview.clientWidth));lastX=e.clientX;};
  preview.onpointerup=preview.onpointercancel=preview.onlostpointercapture=()=>{pointer=null;};
  function hide(){
    if(!panel.hidden)panel.hidden=true;wasOpen=false;pointer=null;
    const comfort=document.getElementById('controls-launch');if(comfort&&panel.contains(comfort))shell.append(comfort);
  }
  let signature='';
  function render(data,controls){
    api=controls;const next=JSON.stringify(data);if(!panel.hidden&&signature===next)return;signature=next;panel.hidden=false;panel.style.setProperty('--settings-scale',data.scale);panel.dataset.page=data.page;
    const ch=window.RCChapterSelect?.selected?.();
    if(ch?.art)panel.style.setProperty('--settings-art',`url("${ch.art}")`);
    const bp=ch?.id&&window.RCLaunchScreens?.blueprint?.(ch.id);
    if(bp){
      const mark=panel.querySelector('.course-settings-mark');
      if(mark&&mark.dataset.bp!==ch.id){mark.dataset.bp=ch.id;mark.querySelector('span').textContent=bp[0];mark.querySelector('svg').innerHTML=bp[1];}
    }
    panel.querySelector('h1').textContent=data.page==='bindings'?'Key bindings':'Settings';
    panel.querySelector('[data-settings-context]').textContent=data.context;
    panel.querySelector('[data-settings-command="return"]').textContent=data.page==='bindings'?'Back to settings':'Return';
    const key=data.page+':'+data.category;
    if(layout!==key){
      const comfort=document.getElementById('controls-launch');if(comfort&&actions.contains(comfort))shell.append(comfort);
      layout=key;rows.replaceChildren();nav.replaceChildren();actions.replaceChildren();scroller.scrollTop=0;
      if(data.page!=='bindings')data.categories.forEach((label,i)=>{const b=command(label,'category-'+i,()=>api.category(i));b.setAttribute('aria-current',String(i===data.category));nav.append(b);});
      nav.hidden=data.page==='bindings';
      const categoryButton=nav.querySelector('[aria-current="true"]');if(categoryButton)nav.scrollLeft=Math.max(0,categoryButton.offsetLeft-nav.offsetLeft-(nav.clientWidth-categoryButton.offsetWidth)/2);
      for(const row of data.rows){
        const label=document.createElement('label');label.className='course-settings-row';label.dataset.setting=row.id;
        const title=document.createElement('span');title.textContent=sentence(row.label);label.append(title);
        let control;
        if(row.type==='slider'){
          // Saved defaults/presets can lie between adjustment steps (72% mix,
          // 65% look). Display their exact value; the game quantizes edits.
          control=document.createElement('input');control.type='range';control.min=row.min;control.max=row.max;control.step='any';
          control.oninput=()=>api.change(row.index,Number(control.value));control.onchange=()=>api.previewSound(row.index);
          const output=document.createElement('output');output.id='course-setting-value-'+row.id;label.append(output);control.setAttribute('aria-describedby',output.id);
        }else{
          control=document.createElement('button');control.type='button';control.onclick=()=>row.type==='binding'?api.capture(row.index):api.change(row.index);
          if(row.type!=='binding')control.setAttribute('role','switch');
        }
        control.id='course-setting-'+row.id;control.dataset.settingIndex=row.index;control.setAttribute('aria-label',sentence(row.label));
        control.onfocus=()=>api.select(row.index);label.htmlFor=control.id;label.append(control);rows.append(label);
      }
      actions.append(command(data.page==='bindings'?'Reset keys':'Reset category','reset',()=>api.reset()));
      if(data.page!=='bindings')actions.append(command('Key bindings','bindings',()=>api.bindings()));
      if(data.category===2&&data.page!=='bindings')actions.append(command('Replay lessons','lessons',()=>api.lessons()));
    }
    for(const row of data.rows){
      const label=rows.querySelector('[data-setting="'+row.id+'"]'),control=label.querySelector('[data-setting-index]');label.dataset.selected=String(row.index===data.selected);
      if(row.type==='slider'){if(Number(control.value)!==row.value)control.value=row.value;label.querySelector('output').textContent=row.display;control.setAttribute('aria-valuetext',row.display);}
      else{control.textContent=row.display;if(row.type==='binding')control.setAttribute('aria-pressed',String(row.capturing));else control.setAttribute('aria-checked',String(row.value));}
    }
    presets.hidden=data.page==='bindings'||data.category!==1;
    danger.hidden=data.page==='bindings';
    [...presets.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===data.preset)));
    preview.querySelector('i').style.left=(50+Math.sin(data.previewYaw)*45)+'%';
    panel.querySelector('.course-settings-help').textContent=data.help;
    panel.querySelector('[data-settings-status]').textContent=data.status;
    panel.querySelector('[data-settings-hint]').textContent=data.hint;
    const comfort=document.getElementById('controls-launch');if(comfort&&!actions.contains(comfort)){actions.append(comfort);comfort.hidden=false;}
    const selection=data.page+':'+data.selected;
    if((!wasOpen||selected!==selection)&&!document.querySelector('dialog[open]')){
      const control=rows.querySelector('[data-setting-index="'+data.selected+'"]');control?.focus({preventScroll:true});control?.closest('label').scrollIntoView({block:'nearest'});
    }
    selected=selection;wasOpen=true;
  }
  window.RCCourseSettings={render,hide,scroll:amount=>{scroller.scrollTop+=amount;}};
})();
