window.RCChapterLaunch=RCLaunchScreens.mount(document.getElementById('panel'),'final-cut');
// The briefing shell is built: lift the arrival curtain. A locked chapter is
// redirected while the page is still black.
if(RCProgression.admit('final-cut'))try{window.RCTransitions?.ready();await import('./final-cut.js?v=20261209-explosion-review');}catch(error){console.error(error);document.getElementById('loading').textContent='The chapter could not load: '+error.message;const b=document.getElementById('primary');b.disabled=false;b.textContent='Retry loading';b.onclick=()=>location.reload();}
