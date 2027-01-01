export function initDesk(toggle:(action:string)=>void) {
 const get=<T extends HTMLElement=HTMLElement>(id:string)=>document.querySelector<T>('#'+id)!;
 const desk=get<HTMLDialogElement>('desk'), studio=get<HTMLCanvasElement>('studio');
 const view=get('bay').querySelector('canvas')!;
 const weather=get('bay-weather');
 function windowView(){
   const ctx=view.getContext('2d')!;
   ctx.drawImage(studio,83,0,136,99,0,0,136,99);
   const ink=document.querySelector<HTMLCanvasElement>('.studio .handwritten-sky')!;
   if(!ink.hidden)ctx.drawImage(ink,11,16,43,26);

   const wet=document.body.classList.contains('raining');
   weather.textContent=wet?'Clear skies':'Bring rain';
 }
 weather.onclick=()=>toggle('rain');
 const command=get<HTMLInputElement>('command'),screen=get('screen');
 const commands=new Map([
   ['help','Try whoami, projects, pixel, sky or clear.'],
   ['whoami','Roamy / systems engineering student. I sketch in Krita and build games in Godot.'],
   ['projects',Array.from(document.querySelectorAll('.pick-project'),b=>b.textContent).join('  /  ')],
   ['pixel',' /\\_/\\\n( o.o )   Try three pets on the star map.'],
   ['sky','Tune in at 91.7 FM. A signal is waiting.']
 ]);
 function terminal(value:string){
   const cmd=value.trim().toLowerCase();
   if(!cmd)return;
   if(cmd==='clear')screen.textContent='';
   else screen.textContent=(screen.textContent+'\n$ '+cmd+'\n'+(commands.get(cmd)||'Unknown command. Type help.')).slice(-1800);
   screen.scrollTop=screen.scrollHeight;command.value='';
 }
 get('prompt').onsubmit=e=>{e.preventDefault();terminal(command.value)};
 desk.querySelectorAll<HTMLButtonElement>('[data-cmd]').forEach(b=>b.onclick=()=>terminal(b.dataset.cmd!));
 const pages=Array.from(desk.querySelectorAll('figure'));
 let page=0;
 function flip(delta:number){
   page=(page+delta+pages.length)%pages.length;
   pages.forEach((p,i)=>p.hidden=i!==page);
   get('sheet-count').textContent=(page+1)+' / '+pages.length;
 }
 get('flip-left').onclick=()=>flip(-1);
 get('flip-right').onclick=()=>flip(1);
 let step=0;
 function brew(){
   const full=document.querySelector('[data-object="6"]')!.getAttribute('aria-pressed')==='true';
   get('pour').textContent=full?'Take a sip':['Grind beans','Pour water','Fill the mug'][step];
   get('brew-note').textContent=full?'A warm mug for a long night.':['The mug is empty.','Ground coffee in the filter.','A slow drip. Almost there.'][step];
   get('cup').classList.toggle('full',full);
 }
 get('pour').onclick=()=>{
   if(document.querySelector('[data-object="6"]')!.getAttribute('aria-pressed')==='true'||step===2){toggle('coffee');step=0}
   else step++;
   brew();
 };
 const titles:Record<string,string>={terminal:'Roamy’s terminal',sketchbook:'Sketchbook',bay:'Window seat',brew:'Coffee break'};
 let timer=0;
 // The studio is static under a modal. Refresh its crop only when the view changes.
 const bay=get('bay');
 const refresh=()=>{
   clearTimeout(timer);
   if(!desk.open||bay.hidden||document.hidden)return;
   windowView();
   get('bay-clock').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
   timer=window.setTimeout(refresh,60000-Date.now()%60000);
 };
 desk.onclose=()=>clearTimeout(timer);
 document.addEventListener('visibilitychange',refresh);
 new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['data-phase','class']});
 function open(id:string){
   desk.querySelectorAll('section').forEach(section=>section.hidden=section.id!==id);
   get('desk-title').textContent=titles[id];
   desk.showModal();
   if(id==='terminal'){if(!screen.textContent)terminal('help');command.focus()}
   if(id==='sketchbook')flip(0);
   if(id==='brew')brew();
   if(id==='bay')refresh()
 }
 document.querySelectorAll<HTMLButtonElement>('[data-desk]').forEach(b=>b.onclick=()=>open(b.dataset.desk!));
 return open;
}
