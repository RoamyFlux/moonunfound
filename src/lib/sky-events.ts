export function initSkyEvents(){
  const sky=document.querySelector<HTMLElement>('.sky')!;
  const layer=sky.querySelector<HTMLElement>('.sky-events')!;
  const satellite=layer.querySelector<SVGElement>('.orbiter')!;
  const eclipse=layer.querySelector<HTMLElement>('.transit')!;
  const stars=layer.querySelector<SVGElement>('.cat-stars')!;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const body=document.body;
  let timer=0,previous=-1;
  let dimming:Animation[]=[];
  function tint(){
    const hour=new Date().getHours();
    const [high,low]=hour<5||hour>=21?['#32378580','#513b985c']:
      hour<9?['#275c7575','#e28a7655']:hour<17?['#12617a78','#54469466']:['#572d7980','#dc6e6357'];
    sky.style.setProperty('--high-sky',high);
    sky.style.setProperty('--low-sky',low);
  }
  tint();
  window.setInterval(tint,60000);
  const active=()=>!document.hidden&&!motion.matches&&!body.classList.contains('paused')&&
    !body.classList.contains('in-flight')&&!document.querySelector('dialog[open]')&&
    (body.dataset.atmosphere==='home'||body.classList.contains('immersive'));

  function shower(count:number){
    const left=53+Math.random()*40,top=7+Math.random()*20;
    for(let i=0;i<count;i++){
      const trail=document.createElement('i');
      trail.className='streak';
      trail.style.left=left+Math.random()*12+'%';
      trail.style.top=top+Math.random()*13+'%';
      trail.style.color=i%3===2?'#ffe3a3':'#97ebff';
      layer.append(trail);
      const distance=18+Math.random()*21;
      trail.animate([
        {opacity:0,transform:'rotate(-31deg) scaleX(.05)'},
        {opacity:.85,offset:.22},
        {opacity:0,transform:'translate(-'+distance+'vw,'+distance*.6+'vw) rotate(-31deg) scaleX(1)'}
      ],{duration:950+Math.random()*610,delay:i*210}).onfinish=()=>trail.remove();
    }
  }
  function event(){
    if(!active())return;
    const roll=Math.random();
    const choice=roll<.15?2:roll<.54?1:0;
    previous=choice===previous?(choice+1)%3:choice;
    if(previous===0)shower(2+Math.floor(Math.random()*4));
    if(previous===1)satellite.animate([
      {transform:'translate(-60px,16vh) rotate(-18deg)',opacity:.65},
      {transform:'translate(105vw,-13vh) rotate(22deg)',opacity:.9}
    ],{duration:21000});
    if(previous===2){
      // Ease into the transit with the same timing on the 3D and pixel maps.
      const timing={duration:14500,easing:'ease-in-out'};
      dimming=Array.from(document.querySelectorAll('.space-view,.surface,.daybreak,#horizon,#coffee-relay'),el=>
        el.animate([
          {filter:'brightness(1)',offset:0},
          {filter:'brightness(.96)',offset:.25},
          {filter:'brightness(.52) saturate(.72)',offset:.5},
          {filter:'brightness(.96)',offset:.75},
          {filter:'brightness(1)',offset:1}
        ],timing));
      eclipse.animate([
      {transform:'translateX(-125%)',opacity:0},
      {transform:'translateX(-35%)',opacity:1,offset:.35},
      {transform:'translateX(35%)',opacity:1,offset:.65},
      {transform:'translateX(125%)',opacity:0}
      ],timing);
    }
    timer=window.setTimeout(event,24000+Math.random()*18000);
  }
  function sync(){
    clearTimeout(timer);
    if(active()){
      timer=window.setTimeout(event,5200+Math.random()*4200);
    }else{
      dimming.forEach(a=>a.cancel());dimming=[];
      layer.getAnimations({subtree:true}).forEach(a=>a.cancel());
      layer.querySelectorAll('.streak').forEach(el=>el.remove());
    }
  }
  document.addEventListener('pixel-wish',()=>{
    if(!active())return;
    stars.getAnimations({subtree:true}).forEach(a=>a.cancel());
    stars.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.74},{opacity:0}],{duration:6000});
    stars.querySelector('path')!.animate([
      {strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}
    ],{duration:2100});
    shower(5);
  });
  const observer=new MutationObserver(sync);
  observer.observe(body,{attributes:true,attributeFilter:['class','data-atmosphere']});
  document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
}
