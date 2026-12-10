window.RCChapterLaunch=RCLaunchScreens.mount(document.getElementById('panel'),'under-green');
// The briefing shell is built: lift the arrival curtain. A locked chapter is
// redirected while the page is still black.
if(RCProgression.admit('under-green'))try{window.RCTransitions?.ready();await import(new URLSearchParams(location.search).has('test')?'./under-green.js':'./under-green.js?v=20261209-explosion-review');}catch(error){console.error(error);document.getElementById('loading').textContent='The chapter could not load: '+error.message;const b=document.getElementById('primary');b.disabled=false;b.textContent='Retry loading';b.onclick=()=>location.reload();}
