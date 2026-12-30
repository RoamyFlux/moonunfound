import {initSound} from './sound';

export function initBeyond(){
 const get=<T extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<T>(q)!;
 const body=document.body,settings=get<HTMLDetailsElement>('.sky-settings');
 const season=get<HTMLSelectElement>('#season'),air=get('.season-air');
 for(let i=0;i<23;i++){
  const mote=document.createElement('i');
  mote.style.cssText='left:'+(i*43%100)+'%;top:'+(i*79%100)+'%;animation-delay:-'+i*5.73+'s;animation-duration:'+(17+i%7*3)+'s';
  air.append(mote);
 }
 try{season.value=localStorage.getItem('mu-season')||'Auto'}catch{}
 function refresh(){
  if(!season.value)season.value='Auto';
  const current=['Winter','Spring','Summer','Autumn'][Math.floor(((new Date().getMonth()+1)%12)/3)];
  season.options[0].textContent='Auto · '+current;
  body.dataset.season=season.selectedIndex===0?current:season.value;
 }
 season.options[0].value='Auto';
 refresh();
 season.onchange=()=>{refresh();try{localStorage.setItem('mu-season',season.value)}catch{}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});

 const book=get<HTMLDialogElement>('#fragments');
 const pages=Array.from(book.querySelectorAll('article'));
 let index=0;
 function turn(step:number){
  index=(index+step+pages.length)%pages.length;
  pages.forEach((page,i)=>page.hidden=i!==index);
  get('#page-number').textContent=(index+1)+' / '+pages.length;
 }
 document.querySelectorAll<HTMLButtonElement>('[data-fragments]').forEach(button=>button.onclick=()=>{
  turn(0);book.showModal();
 });
 get('#older').onclick=()=>turn(-1);
 get('#newer').onclick=()=>turn(1);
 book.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
 };
 const eclipse=get<HTMLDialogElement>('#eclipse');
 let closing=0,elapsed=0;
 function show(){
  settings.open=false;
  eclipse.showModal();
  document.dispatchEvent(new CustomEvent('sky-photo',{detail:'Transit'}));
  if(!body.classList.contains('paused'))closing=window.setTimeout(()=>eclipse.close(),8400);
  elapsed=0;
 }
 get('#show-eclipse').onclick=show;
 eclipse.onclose=()=>clearTimeout(closing);
 // Count only time spent looking at the map. Never interrupt a dialog or a flight.
 window.setInterval(()=>{
  if(document.hidden||body.classList.contains('paused')||document.querySelector('dialog[open],.sky-settings[open],body.in-flight,body.cutting'))return;
  if(body.dataset.atmosphere!=='home'&&!body.classList.contains('immersive'))return;
  if(++elapsed>=60&&!document.querySelector('a:hover,button:hover,input:focus'))show();
 },5000);
 const poses=document.querySelectorAll<HTMLElement>('.roamy-art');
 if(poses.length)window.addEventListener('pointermove',e=>{
  if(body.classList.contains('paused'))return;
  poses.forEach(p=>{
   const box=p.getBoundingClientRect();
   if(box.width)p.style.setProperty('--lit',String(Math.max(0,1-Math.hypot(e.clientX-box.left-box.width/2,e.clientY-box.top)/210)));
  });
 },{passive:true});
 initSound();
}
