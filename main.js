'use strict';

const MONTHS = [
  ['January','january.jpeg','A fresh page, and a whole year of possibilities.'],
  ['February','february.jpeg','A small moment that deserves a place in the sunshine.'],
  ['March','march.jpeg','New colours, new beginnings, and little things to celebrate.'],
  ['April','april.jpeg','The world feels brighter when we notice the little things.'],
  ['May','may.jpeg','A pocketful of sunshine for the days worth remembering.'],
  ['June','june.jpeg','Half a year of memories, and so much still to discover.'],
  ['July','july.jpeg','Some days turn into favourite stories without warning.'],
  ['August','august.jpeg','A reminder to pause, look around, and enjoy the view.'],
  ['September','september.jpeg','The best chapters are often made of ordinary moments.'],
  ['October','october.jpeg','A little colour for the pages that made us smile.'],
  ['November','november.jpeg','Grateful for the moments that made this year special.'],
  ['December','december.jpeg','One last page, and a thousand reasons to look forward.']
];
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const intro = $('#introScreen');
const experience = $('#experienceScreen');
const stage = $('#skylineStage');
const c1 = $('#characterOne');
const c2 = $('#characterTwo');
const effectsCanvas = $('#effectsCanvas');
const ctx = effectsCanvas.getContext('2d');
const galleryDialog = $('#galleryDialog');
const letterDialog = $('#letterDialog');
const galleryPhoto = $('#galleryPhoto');
const galleryMonth = $('#galleryMonth');
const galleryCaption = $('#galleryCaption');
const galleryCount = $('#galleryCount');
const galleryDots = $('#galleryDots');
const toast = $('#toast');
let monthIndex = 0;
let soundOn = false;
let audio = null;
let musicTimer = null;
let toastTimer = null;
let particles = [];
let animationId = 0;
let touchStartX = null;
let actionTimer = null;

function safeShowDialog(dialog) {
  closeDialogs();
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}
function closeDialogs() {
  [galleryDialog, letterDialog].forEach(d => {
    if (d.open && typeof d.close === 'function') d.close();
    else d.removeAttribute('open');
  });
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}
function startExperience() {
  closeDialogs();
  intro.hidden = true;
  experience.hidden = false;
  $('#stageCaption').textContent = 'The city is glowing. Choose a moment below.';
  if (window.matchMedia('(max-width: 760px)').matches) {
    experience.scrollIntoView({behavior: 'smooth', block: 'start'});
  }
}
$('#startBtn').addEventListener('click', startExperience);
$('#replayBtn').addEventListener('click', () => {
  closeDialogs();
  experience.hidden = true;
  intro.hidden = false;
  window.scrollTo({top:0, behavior:'smooth'});
  showToast('The celebration is ready to begin again.');
});

// Build the twelve memory thumbnails and dot navigation.
const strip = $('#memoryStrip');
MONTHS.forEach((m, i) => {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'memory-thumb';
  button.innerHTML = `<img src="./${m[1]}" alt="${m[0]} photo" loading="lazy"><span>${m[0]}</span>`;
  button.addEventListener('click', () => { monthIndex = i; updateGallery(); safeShowDialog(galleryDialog); });
  strip.append(button);
  const dot = document.createElement('button');
  dot.type = 'button'; dot.className = 'gallery-dot'; dot.setAttribute('aria-label', `Show ${m[0]}`);
  dot.addEventListener('click', () => { monthIndex = i; updateGallery(); });
  galleryDots.append(dot);
});
function updateGallery() {
  const [name,file,caption] = MONTHS[monthIndex];
  galleryPhoto.src = `./${file}`;
  galleryPhoto.alt = `${name} memory for Lokhiii Anu`;
  galleryMonth.textContent = name;
  galleryCaption.textContent = caption;
  galleryCount.textContent = `${String(monthIndex+1).padStart(2,'0')} / 12`;
  $$('.gallery-dot', galleryDots).forEach((d,i) => d.setAttribute('aria-current', String(i===monthIndex)));
}
updateGallery();
$('#openGalleryBtn').addEventListener('click', () => { monthIndex=0; updateGallery(); safeShowDialog(galleryDialog); });
$('#galleryPrev').addEventListener('click', () => { monthIndex=(monthIndex+11)%12; updateGallery(); });
$('#galleryNext').addEventListener('click', () => { monthIndex=(monthIndex+1)%12; updateGallery(); });
galleryPhoto.addEventListener('touchstart', e => { touchStartX=e.changedTouches[0].clientX; }, {passive:true});
galleryPhoto.addEventListener('touchend', e => {
  if (touchStartX===null) return;
  const dx=e.changedTouches[0].clientX-touchStartX; touchStartX=null;
  if (Math.abs(dx)>35) { monthIndex=(monthIndex+(dx<0?1:11))%12; updateGallery(); }
}, {passive:true});
$('#letterBtn').addEventListener('click', () => safeShowDialog(letterDialog));
$$('[data-close]').forEach(btn => btn.addEventListener('click', () => {
  const d=document.getElementById(btn.dataset.close); if (d?.open) d.close(); else d?.removeAttribute('open');
}));
[galleryDialog,letterDialog].forEach(dialog => {
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('cancel', () => dialog.close());
});
document.addEventListener('keydown', e => {
  if (e.key==='Escape') closeDialogs();
  if (e.key==='ArrowLeft' && galleryDialog.open) $('#galleryPrev').click();
  if (e.key==='ArrowRight' && galleryDialog.open) $('#galleryNext').click();
});

function clearCharacterActions() {
  clearTimeout(actionTimer);
  [c1,c2].forEach(c => c.classList.remove('wave','walk','dance','spin','jump'));
}
function doAction(action) {
  // Action controls always dismiss any open card first so the scene is unobstructed.
  closeDialogs();
  clearCharacterActions();
  stage.classList.remove('lit');
  const captions = {
    wave:'A friendly wave from the rooftop!', walk:'A little walk beneath the city lights.',
    dance:'A dance break under the night sky!', spin:'A little spin to celebrate the moment.',
    fireworks:'Look up — the sky is celebrating!', confetti:'A sprinkle of celebration!',
    lights:'The whole rooftop is glowing.', reset:'The rooftop is back to its calm, sparkling view.'
  };
  $('#stageCaption').textContent = captions[action] || 'Enjoy the moment.';
  if (['wave','walk','dance','spin'].includes(action)) {
    c1.classList.add(action); c2.classList.add(action);
    if (action==='wave') c2.classList.add('jump');
    actionTimer=setTimeout(clearCharacterActions, action==='walk'?3300:2800);
  }
  if (action==='lights') { stage.classList.add('lit'); setTimeout(()=>stage.classList.remove('lit'),5000); }
  if (action==='fireworks') burstMany(5);
  if (action==='confetti') confettiBurst(100);
  if (action==='reset') { clearEffects(); clearCharacterActions(); stage.classList.remove('lit'); }
  showToast(captions[action] || 'Enjoy the moment.');
}
$$('[data-action]').forEach(btn => btn.addEventListener('click', () => doAction(btn.dataset.action)));

// Lightweight canvas effects; resized for phone screens and cleaned up between bursts.
function resizeCanvas() {
  const r=stage.getBoundingClientRect(); const dpr=Math.min(window.devicePixelRatio||1,2);
  effectsCanvas.width=Math.max(1,Math.floor(r.width*dpr));
  effectsCanvas.height=Math.max(1,Math.floor(r.height*dpr));
  effectsCanvas.style.width=`${r.width}px`; effectsCanvas.style.height=`${r.height}px`;
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
new ResizeObserver(resizeCanvas).observe(stage); resizeCanvas();
function addBurst(x,y,count=36,confetti=false) {
  const colors=['#f5b6d4','#f4db9d','#d5b8ff','#b8def1','#ffffff','#f19aaf'];
  for(let i=0;i<count;i++){
    const a=Math.random()*Math.PI*2, speed=(confetti?1.1:1.7)+Math.random()*3.2;
    particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-(confetti?1:0),life:55+Math.random()*35,max:90,size:confetti?2+Math.random()*3:1.4+Math.random()*2,color:colors[Math.floor(Math.random()*colors.length)],confetti,rotation:Math.random()*6.28,spin:(Math.random()-.5)*.2});
  }
}
function burstMany(n){const w=stage.clientWidth,h=stage.clientHeight;for(let i=0;i<n;i++)setTimeout(()=>addBurst(w*(.18+Math.random()*.64),h*(.15+Math.random()*.36),42,false),i*230);runParticles();}
function confettiBurst(n){const w=stage.clientWidth;for(let i=0;i<n;i++)particles.push({x:Math.random()*w,y:-Math.random()*stage.clientHeight*.5,vx:(Math.random()-.5)*1.7,vy:1.2+Math.random()*2.4,life:120+Math.random()*80,max:200,size:3+Math.random()*3,color:['#f5b6d4','#f4db9d','#d5b8ff','#b8def1'][i%4],confetti:true,rotation:Math.random()*6.28,spin:(Math.random()-.5)*.18});runParticles();}
function runParticles(){if(animationId)return;const draw=()=>{ctx.clearRect(0,0,stage.clientWidth,stage.clientHeight);particles=particles.filter(p=>p.life>0);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=p.confetti?.018:.012;p.vx*=.993;p.life--;p.rotation+=p.spin;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rotation);ctx.globalAlpha=Math.max(0,Math.min(1,p.life/28));ctx.fillStyle=p.color;if(p.confetti)ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*.65);else{ctx.beginPath();ctx.arc(0,0,p.size,0,Math.PI*2);ctx.fill();}ctx.restore();}if(particles.length){animationId=requestAnimationFrame(draw);}else{ctx.clearRect(0,0,stage.clientWidth,stage.clientHeight);animationId=0;}};animationId=requestAnimationFrame(draw);}
function clearEffects(){particles=[];if(animationId)cancelAnimationFrame(animationId);animationId=0;ctx.clearRect(0,0,stage.clientWidth,stage.clientHeight);}

// Original, optional synthesized chime loop. It starts only after the visitor taps the sound button.
const notes=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46];
function playChime(){if(!audio||audio.state==='closed')return;const now=audio.currentTime;const osc=audio.createOscillator();const gain=audio.createGain();osc.type='sine';osc.frequency.value=notes[Math.floor(Math.random()*notes.length)];gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.035,now+.05);gain.gain.exponentialRampToValueAtTime(.0001,now+.72);osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+.75);}
$('#soundBtn').addEventListener('click',async()=>{
  soundOn=!soundOn;$('#soundBtn').setAttribute('aria-pressed',String(soundOn));$('#soundBtn').setAttribute('aria-label',soundOn?'Turn ambient music off':'Turn ambient music on');$('#soundBtn').textContent=soundOn?'♫':'♬';
  if(soundOn){try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)throw new Error('Audio unavailable');audio=audio||new AudioCtx();if(audio.state==='suspended')await audio.resume();playChime();musicTimer=setInterval(playChime,980);showToast('Ambient chimes are on.');}catch(err){soundOn=false;$('#soundBtn').setAttribute('aria-pressed','false');showToast('Ambient audio is not available in this browser.');}}
  else{clearInterval(musicTimer);showToast('Ambient chimes are off.');}
});
$('#fullscreenBtn').addEventListener('click',async()=>{
  try{if(!document.fullscreenElement){await document.documentElement.requestFullscreen?.();$('#fullscreenBtn').setAttribute('aria-label','Exit full screen');}else{await document.exitFullscreen?.();$('#fullscreenBtn').setAttribute('aria-label','Enter full screen');}}
  catch(e){showToast('Full screen is not available in this browser.');}
});
document.addEventListener('fullscreenchange',()=>$('#fullscreenBtn').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Enter full screen'));

// Midnight target is fixed to India Standard Time: 1 Jan 2027, 00:00 IST.
const newYearInstant=Date.UTC(2026,11,31,18,30,0);
function tickCountdown(){
  let diff=newYearInstant-Date.now();
  if(diff<=0){$('#countdownTitle').textContent='Happy New Year, Lokhiii Anu!';$('#countdown').innerHTML='<div class="arrived">2027</div><div class="arrived-label">A NEW CHAPTER BEGINS</div>';return;}
  const days=Math.floor(diff/86400000);diff-=days*86400000;const hours=Math.floor(diff/3600000);diff-=hours*3600000;const mins=Math.floor(diff/60000);diff-=mins*60000;const secs=Math.floor(diff/1000);
  $('#days').textContent=String(days).padStart(2,'0');$('#hours').textContent=String(hours).padStart(2,'0');$('#minutes').textContent=String(mins).padStart(2,'0');$('#seconds').textContent=String(secs).padStart(2,'0');
}
tickCountdown();setInterval(tickCountdown,1000);

// If a photo file is missing, show a clear fallback rather than a broken-image icon.
galleryPhoto.addEventListener('error',()=>{galleryPhoto.alt='Photo not found. Add the matching JPG file in the photos folder.';galleryCaption.textContent=`Add ${MONTHS[monthIndex][1]} to the repository root to display this memory.`;});
