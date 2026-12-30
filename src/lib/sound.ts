// Local CC0 music. The other channels use short envelopes of filtered noise.
export function initSound(){
 const get=<T extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<T>(q)!;
 const mixer=get<HTMLDialogElement>('#mixer'),player=get<HTMLAudioElement>('#bgm');
 const track=get<HTMLSelectElement>('#score'),power=get('#listen'),state=get('#audio-state');
 const sliders=Array.from(mixer.querySelectorAll('input'));
 const body=document.body,car=get<HTMLDialogElement>('#carriage');
 const button=get('#open-mixer');
 let ctx:AudioContext,noise:AudioBuffer,wind:BiquadFilterNode,level:GainNode;
 const buses:GainNode[]=[];
 let enabled=false,railTimer=0;
 let sceneGain:GainNode;
 const profiles:Record<string,[number,number,number]>={
  home:[115,.17,1],about:[195,.13,.84],projects:[320,.09,.88],
  archive:[145,.12,.76],journal:[90,.08,.62],now:[215,.29,.72]
 };
 try{
  const saved=JSON.parse(localStorage.getItem('mu-mix')||'{}');
  if(['night_lab','quiet_library'].includes(saved.track))track.value=saved.track;
  sliders.forEach((s,i)=>{if(Number.isFinite(saved.levels?.[i]))s.value=String(saved.levels[i])});
 }catch{}
 function mix(){
  sliders.forEach((s,i)=>{
   s.nextElementSibling!.textContent=s.value+'%';
   if(i===0&&location.protocol==="file:")player.volume=+s.value/100;
   if(buses[i])buses[i].gain.setTargetAtTime(+s.value/100,ctx.currentTime,.035);
  });
  try{localStorage.setItem('mu-mix',JSON.stringify({track:track.value,levels:sliders.map(s=>+s.value)}))}catch{}
 }
 function setup(){
  ctx=new AudioContext();
  for(let i=0;i<3;i++){const bus=ctx.createGain();bus.connect(ctx.destination);buses.push(bus)}
  sceneGain=ctx.createGain();sceneGain.gain.value=0;sceneGain.connect(buses[0]);
  if(location.protocol!=='file:')ctx.createMediaElementSource(player).connect(sceneGain);
  noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  const bed=ctx.createBufferSource();bed.buffer=noise;bed.loop=true;
  wind=ctx.createBiquadFilter();wind.type='lowpass';level=ctx.createGain();level.gain.value=0;
  bed.connect(wind).connect(level).connect(buses[1]);bed.start();mix();
 }
 function tap(hz:number,length:number,volume:number,bus=2,delay=0){
  if(!enabled||document.hidden||!ctx)return;
  const start=ctx.currentTime+delay,src=ctx.createBufferSource(),amp=ctx.createGain(),filter=ctx.createBiquadFilter();
  src.buffer=noise;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=bus===1?1:4;
  amp.gain.setValueAtTime(.0001,start);amp.gain.linearRampToValueAtTime(volume,start+.004);
  amp.gain.exponentialRampToValueAtTime(.0001,start+length);
  src.connect(filter).connect(amp).connect(buses[bus]);src.start(start,Math.random());src.stop(start+length);
 }
 function ambience(){
  clearInterval(railTimer);
  if(!enabled||document.hidden)return;
  const scene=body.classList.contains('immersive')?'home':body.dataset.atmosphere||'home';
  const [cutoff,air,music]=profiles[scene]||profiles.home;
  const train=scene==='now';
  sceneGain.gain.setTargetAtTime(music,ctx.currentTime,.48);
  const wet=(train&&car.open&&get('#glass').getAttribute('aria-pressed')==='true')||
   (scene==='about'&&body.classList.contains('raining'));
  wind.frequency.setTargetAtTime(wet?2300:cutoff,ctx.currentTime,.38);
  level.gain.setTargetAtTime(wet ? .14 : air,ctx.currentTime,.35);
  if(train&&!body.classList.contains('paused')&&(car.open?get('#train-pause').textContent==='Pause':get('#ride').textContent==='Stop train'))
   railTimer=window.setInterval(()=>{tap(148,.23,.73,1);tap(225,.18,.44,1,.15)},890);
 }
 function play(){
  if(!enabled||document.hidden)return;
  if(+sliders[0].value===0){player.pause();state.textContent='Music muted';return}
  const ext=player.canPlayType('audio/ogg; codecs="vorbis"')?'ogg':'wav';
  const path=new URL('audio/'+track.value+'.'+ext,document.baseURI).href;
  if(player.src!==path)player.src=path;
  state.textContent='Starting…';
  player.play().then(()=>{if(enabled)state.textContent='Playing · '+track.selectedOptions[0].textContent})
   .catch(error=>{if(enabled&&error.name!=='AbortError')state.textContent='Music unavailable. Try another track.'});
 }
 function sync(){
  power.setAttribute('aria-pressed',String(enabled));
  power.textContent=enabled?'Mute sound':'Enable sound';
  button.querySelector('span')!.textContent=(enabled?'On':'Off')+'　↗';
  if(enabled&&!document.hidden){void ctx.resume();play()}
  else{player.pause();if(ctx)void ctx.suspend();state.textContent='Sound off'}
  ambience();
 }
 power.onclick=()=>{
  try{if(!ctx)setup();enabled=!enabled;sync()}
  catch{state.textContent='Audio is unavailable in this browser.'}
 };
 button.onclick=()=>{get<HTMLDetailsElement>('.sky-settings').open=false;mixer.showModal()};
 sliders.forEach((s,i)=>s.oninput=()=>{
  mix();
  if(i===0&&enabled&&(player.paused||+s.value===0))play();
 });track.onchange=()=>{mix();play()};mix();
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('click',e=>{
  if(!(e.target instanceof Element))return;
  if(e.target.closest('#ride,#train-pause,#glass'))ambience();
  if(e.target.closest('button,a,summary')&&!mixer.open)tap(1280,.13,.16);
 });
 document.addEventListener('keydown',e=>{if(!e.repeat&&e.target instanceof HTMLInputElement&&e.target.id==='command')tap(2060,.07,.23)});
 const observer=new MutationObserver(ambience);
 observer.observe(body,{attributes:true,attributeFilter:['data-atmosphere','class']});
 observer.observe(car,{attributes:true,attributeFilter:['open']});
}
