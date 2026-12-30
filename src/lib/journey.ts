const get=<T extends HTMLElement=HTMLElement>(selector:string)=>document.querySelector<T>(selector)!;
const button=(id:string)=>get<HTMLButtonElement>(id);
const quiet=()=>document.body.classList.contains('paused');
const inMap=()=>document.body.dataset.atmosphere==='home'||document.body.classList.contains('immersive');
const blocked=()=>document.hidden||!!document.querySelector('dialog[open],.sky-settings[open],body.in-flight,body.cutting');

const channels=[
  [893,'The first thing I draw is usually a pair of eyes. One cyan, one yellow.'],
  [917,'Somewhere between writing code and drawing stars, I made this place.'],
  [962,'A message from Pixel. Three pets, please. Watch the sky.'],
  [1004,'Five sips of coffee. What could possibly go wrong?'],
  [1048,'I keep picturing the last train home, rice fields outside the window and my board under the seat.'],
  [1077,'I counted seven moons. One was hiding between the bright ones. Look for a sliver of silver.']
] as const;
function radio(discover:(name:string)=>void){
  const receiver=get<HTMLDialogElement>('#receiver');
  const dial=get<HTMLInputElement>('#dial');
  const tune=button('#tune');
  tune.hidden=false;
  const relay=button('#coffee-relay');
  relay.hidden=false;
  relay.onclick=()=>tune.click();
  tune.onclick=()=>{receiver.showModal();dial.focus();read()};
  function read(){
    const v=dial.valueAsNumber;
    const [freq,note]=channels.reduce((a,b)=>Math.abs(a[0]-v)<Math.abs(b[0]-v)?a:b);
    const delta=Math.abs(freq-v);
    get('#frequency').textContent=(v/10).toFixed(1)+' FM';
    dial.setAttribute('aria-valuetext',(v/10).toFixed(1)+' FM');
    get('#bars').textContent='▮'.repeat(Math.max(1,5-Math.ceil(delta/3)));
    receiver.style.setProperty('--strength',String(Math.max(.15,1-delta*.08)));
    get('#broadcast').textContent=delta<=1?note:delta<9?'Almost there. Tune '+(v<freq?'higher…':'lower…'):'Static… Use the arrows to seek a signal.';
    if(delta<=1)discover('fm'+freq);
  }
  dial.oninput=read;
  function seek(up:boolean){
    const stations=up?[...channels]:[...channels].reverse();
    const v=dial.valueAsNumber;
    dial.value=String((stations.find(([f])=>up?f>v+1:f<v-1)||stations[0])[0]);
    read();
  }
  button('#lower').onclick=()=>seek(false);
  button('#higher').onclick=()=>seek(true);
}

export function initJourney(nodes:HTMLAnchorElement[],expand:()=>void,navigate:(id:string)=>void){
  const body=document.body;
  const key='moonunfound.journey.v1';
  const ids=nodes.map(n=>n.dataset.sceneLink!);
  const visited=new Set<string>(),finds=new Set<string>();
  let ended=false;
  try{
    const saved=JSON.parse(localStorage.getItem(key)||'{}');
    for(const id of saved.visited||[])if(ids.includes(id))visited.add(id);
    for(const name of saved.finds||[])if(typeof name==='string')finds.add(name);
    ended=saved.ended===true;
  }catch{}
  const returning=visited.size>0;
  let previousVisit=0,seconds=0,visits=0;
  try{
    const saved=JSON.parse(localStorage.getItem('moon.log.v1')||'{}');
    previousVisit=Number(saved.last)||0;
    seconds=Number(saved.seconds)||0;
    visits=Number(saved.visits)||0;
  }catch{}
  const days=Math.floor((Date.now()-previousVisit)/86400000);
  const greeting=previousVisit&&days>=1
    ? days+' day'+(days===1?'':'s')+' since your last transmission. The stars are still here.'
    : finds.has('moon')?'Pixel remembers the way to the old station.':'Pixel remembers you.';
  visits++;
  let start=document.hidden?0:performance.now();
  function log(){
    const now=performance.now();
    if(start)seconds+=(now-start)/1000;
    start=document.hidden?0:now;
    try{localStorage.setItem('moon.log.v1',JSON.stringify({last:Date.now(),seconds,visits}))}catch{}
    get('#flight-log').textContent='Visit '+visits+' · '+Math.floor(seconds/60)+' min in orbit · '+finds.size+' discoveries';
    body.classList.toggle('long-orbit',seconds>=180);
  }
  document.addEventListener('visibilitychange',log);
  window.addEventListener('pagehide',log);
  window.setInterval(()=>{if(!document.hidden)log()},30000);
  get('#open-worlds').addEventListener('click',log);
  log();
  function save(){
    try{localStorage.setItem(key,JSON.stringify({visited:[...visited],finds:[...finds],ended}))}catch{}
  }
  const map=get('.celestial-map');
  const path=document.querySelector<SVGPathElement>('#trail path')!;
  const seven=button('#moon-seven');
  seven.hidden=false;
  function chart(){
    if(!map.offsetWidth)return;
    const rect=map.getBoundingClientRect();
    const coords=[...visited].map(id=>{
      const r=nodes[ids.indexOf(id)].querySelector('.orbit-dot')!.getBoundingClientRect();
      return [r.left+r.width/2-rect.left,r.top+r.height/2-rect.top];
    });
    path.setAttribute('d',coords.length>1?'M'+coords.join(' L'):'');
  }
  new ResizeObserver(chart).observe(map);
  function discover(name:string){
    if(finds.has(name))return;
    finds.add(name);save();sparkles();
  }
  function sparkles(){
    seven.classList.toggle('found',finds.has('moon'));
    const core=get('.core');
    core.querySelectorAll('.kept').forEach(s=>s.remove());
    Array.from(finds).slice(0,9).forEach((_,i)=>{
      const s=document.createElement('i');
      s.className='kept';
      s.style.rotate=(i*137.5)+'deg';
      s.setAttribute('aria-hidden','true');
      core.append(s);
    });
  }
  sparkles();
  radio(discover);
  document.addEventListener('pixel-wish',()=>discover('pixel'));
  document.addEventListener('pixel-gift',()=>{
    if(!blocked()){
      const gifts=['a punched train ticket','a tiny cyan pencil','a silver skate bearing'];
      const gift=gifts.find(item=>!finds.has(item))||'a warm coffee';
      discover(gift);say('Pixel brought you '+gift+'.');
    }
  });
  const notes=[
    'I left a page for my OC in the old station. If you found it, leave a little space for whatever you’re dreaming up, too.',
    'One day I want to skate from a little station in Japan all the way home. I haven’t figured out where home is yet.',
    'I wonder how far a signal can travel before someone answers. This one reached you.'
  ];
  const relics=Array.from(document.querySelectorAll<HTMLButtonElement>('.relics button'));
  function remember(index:number){
    relics.forEach((el,i)=>el.setAttribute('aria-pressed',String(index===i)));
    get('#keepsake').textContent=notes[index];
  }
  relics.forEach((el,i)=>el.onclick=()=>remember(i));
  seven.onclick=()=>{
    discover('moon');remember(0);
    get<HTMLDialogElement>('#unfound').showModal();
  };
  let toast=0,rush=0,sips=0,previous=0;
  function say(message:string){
    clearTimeout(toast);
    const text=get('#whisper');text.textContent=message;
    toast=window.setTimeout(()=>text.textContent='',4300);
  }
  button('.coffee-line').onclick=()=>{
    const now=performance.now();
    sips=now-previous>2400?1:sips+1;previous=now;
    if(sips===3)say('Two more sips…');
    if(sips!==5)return;
    sips=0;discover('coffee');say('Too much coffee.');
    if(quiet())return;
    body.dataset.rush='';clearTimeout(rush);
    rush=window.setTimeout(()=>delete body.dataset.rush,5400);
  };
  const dream=button('#dream');
  let timer=0,lastMove=0;
  function sleep(){
    if(!inMap()||quiet()||blocked())return;
    if(matchMedia('(max-width: 850px), (max-width: 1024px) and (max-height: 520px)').matches)map.scrollIntoView({block:'center',behavior:'smooth'});
    body.dataset.dream='';
    get('#pixel').classList.add('asleep');
  }
  function wake(event?:Event){
    if(event?.type==='pointermove'&&!('dream' in body.dataset)){
      const now=performance.now();
      if(now-lastMove<250)return;
      lastMove=now;
    }
    const asleep='dream' in body.dataset;
    if(asleep){
      delete body.dataset.dream;
      if(event?.type==='keydown'&&(event as KeyboardEvent).key==='Escape')event.preventDefault();
      get('#pixel').classList.remove('asleep');
    }
    clearTimeout(timer);
    if(inMap()&&!quiet()&&!blocked())timer=window.setTimeout(sleep,60000);
  }
  function closeSettings(){
    const settings=get<HTMLDetailsElement>('.sky-settings');
    settings.open=false;settings.querySelector('summary')!.focus();
  }
  dream.onclick=()=>{closeSettings();sleep()};
  for(const name of ['pointermove','keydown','pointerdown','wheel','touchstart']){
    window.addEventListener(name,wake,{passive:name!=='keydown',capture:true});
  }
  document.addEventListener('visibilitychange',wake);
  const replay=button('#replay-end');
  const finale=get<HTMLDialogElement>('#finale');
  const last=document.querySelector<SVGPathElement>('#last-route')!;
  const anchors=[[146,133],[85,26],[28,91],[271,37],[190,16],[232,116]];
  function ending(){
    if(blocked())return;
    const coords=[...visited].map(id=>anchors[ids.indexOf(id)]);
    last.setAttribute('d','M'+coords.join(' L'));
    last.parentElement!.querySelectorAll('circle').forEach(el=>el.remove());
    for(const [x,y] of coords){
      const star=document.createElementNS('http://www.w3.org/2000/svg','circle');
      star.setAttribute('cx',String(x));star.setAttribute('cy',String(y));star.setAttribute('r','2.5');
      last.parentElement!.append(star);
    }
    finale.showModal();ended=true;save();updateRoute();
  }
  // Show the next missing world, independent of the order used to explore.
  const routeAction=button('#route-action');
  function updateRoute(){
    const missing=ids.find(id=>!visited.has(id));
    const name=missing==='now'?'Horizon':missing?missing[0].toUpperCase()+missing.slice(1):'';
    routeAction.querySelector('small')!.textContent=missing?visited.size+'/'+ids.length:'';
    const label=missing?name+' →':ended?'Replay ending':'Watch ending';
    routeAction.querySelector('b')!.textContent=label;
    routeAction.title=missing?'Visit '+name+' to continue your constellation':label;
    routeAction.setAttribute('aria-label',missing?visited.size+' of '+ids.length+' worlds visited. Continue to '+name:label);
    routeAction.querySelectorAll('i').forEach((star,i)=>star.classList.toggle('lit',visited.has(ids[i])));
    routeAction.classList.toggle('complete',!missing);
    routeAction.hidden=false;
    routeAction.onclick=()=>{
      if(get<HTMLDetailsElement>('.sky-settings').open)closeSettings();
      if(missing)navigate(missing);
      else ending();
    };
  }
  replay.onclick=()=>{closeSettings();ending()};
  button('#again').onclick=()=>{
    finale.close();expand();
    button('#expand').focus({preventScroll:true});
  };
  let pending=0;
  function sync(){
    dream.hidden=!inMap()||quiet();
    if(!inMap()||quiet())delete body.dataset.rush;
    if(!('dream' in body.dataset)||quiet()||!inMap()||blocked())wake();
    // Start the ending clock once the last flight settles. Layout changes must not restart it.
    if(blocked()||ended){
      clearTimeout(pending);pending=0;
    }else if(visited.size===ids.length&&!pending){
      pending=window.setTimeout(()=>{pending=0;ending()},2400);
    }
    requestAnimationFrame(chart);
  }
  const observer=new MutationObserver(sync);
  observer.observe(body,{attributes:true,attributeFilter:['class','data-atmosphere']});
  document.querySelectorAll('dialog,.sky-settings').forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',sync);
  if(!returning){
    const guide=()=>window.setTimeout(()=>{
      if(inMap()&&!blocked())say('Choose a planet to explore. Find tips in Worlds.');
    },650);
    const intro=get<HTMLDialogElement>('#origin');
    requestAnimationFrame(()=>{
      if(intro.open)intro.addEventListener('close',guide,{once:true});
      else guide();
    });
  }
  if(returning)window.setTimeout(()=>{
    if(inMap()&&!blocked()){say(greeting);get('#pixel').classList.add('petted');window.setTimeout(()=>get('#pixel').classList.remove('petted'),1500)}
  },650);
  let cutTimer=0,release=0;
  function cancelCut(){
    const active=body.classList.contains('cutting');
    clearTimeout(cutTimer);clearTimeout(release);
    body.classList.remove('cutting');
    return active;
  }
  return {
    progress:()=>({visited:[...visited],finds:[...finds]}),
    cancelCut,
    cut(commit:()=>void){
      if(quiet()||document.hidden)return false;
      body.classList.add('cutting');
      cutTimer=window.setTimeout(commit,490);
      release=window.setTimeout(cancelCut,1050);
      return true;
    },
    visit(id:string){
      visited.add(id);save();
      nodes.forEach((n,i)=>n.classList.toggle('charted',visited.has(ids[i])));
      replay.hidden=visited.size!==ids.length;
      updateRoute();
      sync();
    }
  };
}
