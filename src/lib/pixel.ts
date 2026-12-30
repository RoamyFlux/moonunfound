// Keep a single button so pets, keyboard focus and sleep follow Pixel into orbit.
export function initPixel(cat:HTMLButtonElement){
  const perch=cat.parentElement!;
  const gaze=cat.querySelector<SVGGElement>('.gaze')!;
  const heart=cat.querySelector<SVGPathElement>('.love')!;
  const planets=Array.from(document.querySelectorAll<HTMLElement>('.orbit-dot'));
  const body=document.body;
  const quiet=()=>body.classList.contains('paused');
  const busy=()=>document.hidden||body.classList.contains('in-flight')||!!document.querySelector('dialog[open]');
  const route=[2,0,5,3,1];
  let stop=0,frame=0,updated=0,last=0,launch=0,next=0,idle=0,reset=0,look=0;
  let space=false,sleeping=false,flying=false;
  let from={x:0,y:0};
  let pets=0,previous=0;

  let trip=0,returnTimer=0,lastWorld='';
  function travel(){
    const world=body.dataset.atmosphere||'home';
    const dest=space?body:document.querySelector<HTMLElement>('#'+world+' .eyebrow');
    const follow=!space&&world!=='home'&&world!=='about'&&dest;
    const host=space?body:follow||perch;
    if(host!==cat.parentElement)host.append(cat);
    cat.classList.toggle('traveling',!!follow);
    if(lastWorld===world)return;
    lastWorld=world;
    clearTimeout(returnTimer);cat.classList.remove('away');
    if(follow&&++trip%2===0){
      if(!quiet())cat.classList.add('away');
      returnTimer=window.setTimeout(()=>{
        cat.classList.remove('away');
        if(!busy()&&!space)document.dispatchEvent(new Event('pixel-gift'));
      },quiet()?300:2400);
    }
  }
  function wake(){
    clearTimeout(idle);
    sleeping=false;
    cat.classList.remove('asleep');
    if(body.dataset.phase==='night' && !space && !cat.matches(':hover,:focus-visible') && (!previous||performance.now()-previous>1200)){
      sleeping=true;cat.classList.add('asleep');return;
    }
    if(quiet()||busy())return;
    idle=window.setTimeout(()=>{
      sleeping=true;
      gaze.removeAttribute('transform');
      cat.classList.add('asleep');
    },23000);
  }
  function center(){
    const r=cat.getBoundingClientRect();
    return {x:r.left+r.width/2+scrollX,y:r.bottom-r.height*.07+scrollY};
  }
  function hop(now:number){
    if(flying||quiet()||busy())return;
    from=center();
    stop=(stop+1)%route.length;
    launch=now;
    flying=true;
  }
  function position(now:number){
    const r=planets[route[stop]].getBoundingClientRect();
    const t=flying?Math.min(1,Math.max(0,(now-launch)/1650)):1;
    const u=t*t*(3-2*t),arc=Math.sin(t*Math.PI);
    const x=r.left+scrollX+r.width/2,y=r.top+scrollY+2;
    const px=from.x*(1-u)+x*u;
    const py=Math.max(scrollY+48,from.y*(1-u)+y*u-arc*Math.min(105,innerHeight*.12));
    const angle=arc*Math.sign(x-from.x)*14;
    // Keep the visor and tail on screen even before the next resize event.
    cat.style.transform='translate(clamp(44px,'+Math.round(px)+'px,100vw - 44px),'+Math.round(py)+'px) translate(-50%,-93%) rotate('+angle+'deg)';
    if(t===1)flying=false;
    if(flying&&now-last>=65){
      last=now;
      const spark=document.createElement('i');
      spark.className='paw-spark';
      spark.style.left=px+'px';spark.style.top=py+'px';
      spark.style.background=Math.round(t*18)%2?'var(--cyan)':'var(--yellow)';
      body.append(spark);
      spark.animate([{opacity:.85},{opacity:0,transform:'translateY(14px) scale(.3)'}],{duration:680}).onfinish=()=>spark.remove();
    }
  }
  function tick(now:number){
    if(!space||quiet()||busy())return;
    if(now>=next&&!sleeping&&!cat.matches(':hover,:focus-visible')){
      hop(now);next=now+12500;
    }
    if(flying||now-updated>=40){
      position(now);
      updated=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    const expanded=body.classList.contains('immersive');
    if(expanded!==space){
      space=expanded;
      cat.classList.toggle('astronaut',space);
      (space?body:perch).append(cat);
      cat.style.transform='';
      stop=0;
    }
    travel();
    if(space)cat.classList.remove('away');
    cat.title=space&&!quiet()?'Pet Pixel and send him to another planet':'Pet Pixel';
    cat.setAttribute('aria-label',cat.title);
    wake();
    flying=false;
    cat.hidden=space&&busy();
    if(quiet()||busy()){
      gaze.removeAttribute('transform');
      heart.getAnimations().forEach(a=>a.cancel());
      document.querySelectorAll('.paw-spark').forEach(el=>el.remove());
    }
    if(space&&!busy()){
      next=performance.now()+8200;
      position(performance.now());
      if(!quiet())frame=requestAnimationFrame(tick);
    }
  }
  cat.onclick=()=>{
    wake();
    sleeping=false;cat.classList.remove('asleep');
    clearTimeout(reset);
    cat.classList.add('petted');
    const now=performance.now();
    if(!quiet()){
      heart.getAnimations().forEach(a=>a.cancel());
      heart.animate([{transform:'translateY(0)'},{transform:'translateY(-5px)'}],{duration:540,easing:'steps(5)',direction:'alternate',iterations:2});
      if(space){hop(now);next=now+12000}
      pets=now-previous<2600?pets+1:1;
      previous=now;
      if(pets===3){document.dispatchEvent(new Event('pixel-wish'));pets=0}
    }
    reset=window.setTimeout(()=>cat.classList.remove('petted'),1200);
  };
  window.addEventListener('pointermove',e=>{
    if(quiet()||document.hidden||performance.now()-look<70)return;
    look=performance.now();
    wake();
    if(e.pointerType!=='mouse'||!cat.getClientRects().length)return;
    const r=cat.getBoundingClientRect();
    const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
    const distance=Math.max(65,Math.hypot(dx,dy));
    gaze.setAttribute('transform','translate('+Math.round(dx/distance*1.4)+' '+Math.round(dy/distance)+')');
  },{passive:true});
  for(const event of ['keydown','pointerdown'])window.addEventListener(event,wake);
  window.addEventListener('resize',sync);
  document.addEventListener('visibilitychange',sync);
  const observer=new MutationObserver(sync);
  observer.observe(body,{attributes:true,attributeFilter:['class','data-atmosphere','data-phase']});
  document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
  sync();
}
