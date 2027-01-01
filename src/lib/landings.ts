import { initDesk } from './desk';
import { projectInk } from './starlight';
import { studio } from './studio';
import { workshop } from './workshop';
import { railway } from './railway';
const get=<T extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<T>(q)!;
const all=(q:string)=>Array.from(document.querySelectorAll<HTMLButtonElement>(q));
const quiet=()=>document.body.classList.contains('paused');
type Point=[number,number];
// Each path is drawn in a 100 by 66 coordinate system.
const paths=[
 'M31 18 L14 33 31 48 M58 12 L42 54 M69 18 L86 33 69 48',
 'M23 51 L29 36 67 6 79 18 42 48 23 51 29 36 42 48 M60 12 L73 23 M23 51 Q60 44 68 53 T88 54',
 'M7 24 Q12 33 22 33 L78 33 Q88 33 93 24 M23 33 L27 40 35 40 39 33 M61 33 L65 40 73 40 77 33 M35 45 A5 5 0 1 1 34.9 45 M75 45 A5 5 0 1 1 74.9 45',
 'M33 59 L42 32 46 12 50 5 54 12 58 32 67 59 50 42 33 59 M46 12 L54 12 26 22 74 22 46 12 M42 32 L58 32 40 40 60 40 42 32 M26 22 Q15 30 0 24 M74 22 Q85 30 100 24 M50 42 L50 59',
 'M50 5 L79 19 79 47 50 61 21 47 21 19 50 5 M21 19 L50 33 79 19 M50 33 L50 61 M35 12 L64 26 64 54 M35 54 L35 26 65 12',
 'M15 55 L15 12 85 12 85 55 15 55 M50 12 L50 55 M15 44 L34 30 43 38 63 22 85 46 M72 17 A8 8 0 1 1 64 25 Q74 27 72 17 M8 56 L92 56',
 'M50 4 L76 17 76 46 50 60 24 46 24 17 50 4 M24 17 L50 31 76 17 M50 31 L50 60 M37 24 L37 53 M63 24 L63 53 M24 31 L50 46 76 31 M37 11 L63 24 M63 11 L37 24',
 'M50 6 L73 15 73 31 Q73 48 50 60 Q27 48 27 31 L27 15 50 6 M39 31 L47 39 62 23',
 'M38 58 L50 21 62 58 M42 46 L58 46 M44 39 L58 46 M56 39 L42 46 M40 12 Q30 21 40 30 M60 12 Q70 21 60 30 M33 6 Q16 21 33 36 M67 6 Q84 21 67 36 M50 18 A3 3 0 1 0 50 24 A3 3 0 1 0 50 18'
];
function trace(canvas:HTMLCanvasElement,index:number){
 const c=canvas.getContext('2d')!;
 c.setTransform(9.6,0,0,9.6,0,0);c.clearRect(0,0,100,67);
 const color=['#ffa977','#ffc6a3','#ffcf8b','#caadff','#81ffd2','#9ddfff','#f2aaf3','#91e0d8','#f1c680'][index];
 const glow=c.createRadialGradient(50,33,0,50,33,45);
 glow.addColorStop(0,color+'35');glow.addColorStop(1,color+'00');c.fillStyle=glow;c.fillRect(0,0,100,67);
 c.strokeStyle=color+'55';c.lineWidth=.11;
 for(let i=0;i<3;i++){c.beginPath();c.ellipse(50,33,46-i*4,22+i*3,(i-1)*.33,0,Math.PI*2);c.stroke()}
 const shape=new Path2D(paths[index]);
 c.shadowBlur=22;c.shadowColor=color;c.lineWidth=.38;c.strokeStyle=color;c.stroke(shape);
 c.lineWidth=.1;c.strokeStyle='white';c.stroke(shape);
 for(const m of paths[index].matchAll(/(?:M|L| )(\d+) (\d+)(?= |$)/g)){
  c.fillStyle='#fff';c.beginPath();c.arc(+m[1],+m[2],.55,0,7);c.fill()
 }
 c.shadowBlur=0;
 if(!quiet())canvas.animate([{opacity:.25,transform:'scale(.82) rotate(-6deg)'},{opacity:1,transform:'none'}],{duration:550,easing:'ease-out'});
}
function sketch(){
 const canvas=get<HTMLCanvasElement>('#ink'),c=canvas.getContext('2d')!;
 const colors=all('[data-ink]'),undo=get<HTMLButtonElement>('#undo'),save=get<HTMLButtonElement>('#save');
 let ink=colors[0].dataset.ink!,pointer=-1;
 function project(){
  get('#see-sky').hidden=!strokes.length;
  projectInk(strokes)
 }
 const strokes:{ink:string,points:Point[]}[]=[];
 colors.forEach(b=>b.onclick=()=>{ink=b.dataset.ink!;colors.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
 function mark(color:string,p:Point,previous?:Point){
  c.shadowBlur=14;c.shadowColor=color;c.strokeStyle=color;c.fillStyle=color;c.lineWidth=3;c.lineCap='round';c.beginPath();
  if(previous){c.moveTo(...previous);c.lineTo(...p);c.stroke()}else{c.arc(...p,6,0,7);c.fill()}
 }
 function reset(){
  c.shadowBlur=0;
  const night=c.createLinearGradient(0,0,0,800);
  night.addColorStop(0,'#060d1f');night.addColorStop(.72,'#10263a');night.addColorStop(1,'#245063');
  c.fillStyle=night;c.fillRect(0,0,1200,800);
  // A low silhouette leaves almost the entire sky free for drawing.
  for(let x=0;x<1200;x+=4){
   const y=756+24*Math.sin(x*.012)+10*Math.cos(x*.036)+5*Math.sin(x*.14);
   c.fillStyle='#132938';c.fillRect(x,y,4,800-y);
   c.fillStyle='#081521';c.fillRect(x,777+15*Math.cos(x*.015),4,40)
  }
  c.fillStyle='#a9dfff88';for(let i=1;i<230;i++)c.fillRect((i*841)%1200,(i*i*27)%799,2,2);
  strokes.forEach(s=>s.points.forEach((p,i)=>mark(s.ink,p,s.points[i-1])));
  undo.disabled=save.disabled=!strokes.length;
 }
 reset();
 function draw(e:PointerEvent){
  if(e.pointerId!==pointer)return;
  const r=canvas.getBoundingClientRect(),s=strokes[strokes.length-1];
  const p:Point=[1200*(e.clientX-r.left)/r.width,800*(e.clientY-r.top)/r.height];
  mark(s.ink,p,s.points[s.points.length-1]);s.points.push(p)
 }
 canvas.onpointerdown=e=>{
  if(pointer!==-1||e.button!==0)return;
  pointer=e.pointerId;canvas.setPointerCapture(pointer);strokes.push({ink,points:[]});
  undo.disabled=save.disabled=false;draw(e)
 };
 canvas.onpointermove=draw;
 canvas.onlostpointercapture=()=>{pointer=-1;project()};
 undo.onclick=()=>{if(pointer===-1){strokes.pop();reset();project()}};
 save.onclick=()=>{const a=document.createElement('a');a.download='moonunfound-sketch.png';a.href=canvas.toDataURL();a.click()};
}
export function initLandings(){
 const places=all('[data-place]'),shapes=all('[data-shape]').sort((a,b)=>Number(a.dataset.shape)-Number(b.dataset.shape)),projects=all('.pick-project');
 const description=get('.project-details');
 const details=description.querySelectorAll<HTMLElement>('[id^="project-detail-"]');
 const projectView=get('[data-place="projects"]');
 const projectList=get('.project-constellation');
 const stacked=matchMedia('(max-width:850px) and (min-height:521px), (max-width:539px)');
 function placeDescription(){
  if(stacked.matches) projectView.append(description);
  else projectList.after(description);
 }
 placeDescription();
 stacked.addEventListener('change',placeDescription);
 const train=railway(get<HTMLCanvasElement>('#rail'));
 const room=studio(get('#studio')),model=get<HTMLCanvasElement>('#model'),setupModel=()=>workshop(model);
 let render:ReturnType<typeof workshop>|undefined;
 const note=get('#room-note'),spots=all('[data-object]');
 let project=0,page=0,interest=0;
 const weather=get<HTMLButtonElement>('#weather');
 let manualWeather=false;
 let preferredRain='';
 try{preferredRain=localStorage.getItem('moon-rain')||''}catch{}
 const openDesk=initDesk(updateRoom);
 weather.onclick=()=>updateRoom('rain');
 function forecast(){
  if(manualWeather)return;
  const wet=Math.floor(Date.now()/900000)%7===2;
  if(wet!==document.body.classList.contains('raining'))updateRoom('forecast');
 }
 window.setInterval(forecast,60000);
 function updateRoom(action?:string){
  if(action==='rain')manualWeather=true;
  const {rain,lamp,coffee,awake}=room(interest,action==='forecast'?'rain':action);
  if(action==='rain')try{localStorage.setItem('moon-rain',String(rain))}catch{}
  weather.setAttribute('aria-pressed',String(rain));
  document.body.classList.toggle('raining',rain);
  spots[3].setAttribute('aria-pressed',String(rain));
  spots[4].setAttribute('aria-pressed',String(lamp));
  spots[6].setAttribute('aria-pressed',String(coffee));
  note.textContent=action==='coffee'?(coffee?'Fresh coffee. Okay, one more sketch.':'Last sip. Tap the mug for a refill.') :
   action==='rain'?(rain?'Rain on the window.':'A clear night again.'):
   action==='lamp'?(lamp?'The desk lamp is on.':'Just the glow of the screens.'):
   action==='pixel'?(awake?'Pixel opens one eye. Then the other.':'Pixel curls up beside the screen.'):
   ['I’m learning to build my own little worlds in Godot.','This is where I sketch my OC in Krita.','When I step away from the screen, I like to skate.',
    'How do you keep a network safe while people use it every day?',
    'How does a signal get from a rooftop antenna to my desk?'][interest]
 }
 spots.forEach((b,i)=>b.onclick=()=>{
   if(i<3){
    shapes[i].click();
    if(i<2)openDesk(i===0?'terminal':'sketchbook');
   }else if(i>=7)shapes[i-4].click();
   else updateRoom(['rain','lamp','pixel','coffee'][i-3]);
 });
 all('[data-view]').forEach(b=>{
  const parent=b.closest('.destination')!;
  const scene=parent.querySelector<HTMLElement>('.interactive')!,stars=parent.querySelector<HTMLCanvasElement>('.traces')!;
  b.onclick=()=>{
   scene.hidden=!scene.hidden;stars.hidden=!scene.hidden;
   b.textContent=scene.hidden?b.dataset.view!:'Stars';
   if(scene.hidden)trace(stars,b.dataset.view==='Room'?(interest>2?interest+4:interest):3+project)
  }
 });
 function showProject(i:number){
  project=(i+projects.length)%projects.length;
  projects.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===project)));
  details.forEach((detail,j)=>detail.setAttribute('aria-hidden',String(j!==project)));
  get('#project-name').textContent=projects[project].textContent;
  model.setAttribute('aria-label',['Transmission tower','Branching network','Miniature studio','Voxel city'][project]);
  render?.(project);
  const stars=get<HTMLCanvasElement>('[data-place="projects"] .traces');
  if(!stars.hidden)trace(stars,3+project)
 }
 projects.forEach((b,i)=>b.onclick=()=>{
  showProject(i);
  if(matchMedia('(max-width: 850px), (max-width: 1024px) and (max-height: 520px)').matches){
   projectView.scrollIntoView({block:'nearest',behavior:quiet()?'instant':'smooth'})
  }
 });
 all('[data-step]').forEach(b=>b.onclick=()=>showProject(project+Number(b.dataset.step)));
 shapes.forEach((b,i)=>b.onclick=()=>{
  shapes.forEach(x=>x.setAttribute('aria-pressed',String(b===x)));
  interest=i;updateRoom();
  const stars=get<HTMLCanvasElement>('[data-place="about"] .traces');
  if(!stars.hidden)trace(stars,i>2?i+4:i);
  if(i>=3 && matchMedia('(max-width: 850px), (max-width: 1024px) and (max-height: 520px)').matches){
   get('[data-place="about"]').scrollIntoView({block:'center',behavior:quiet()?'instant':'smooth'})
  }
 });
 const sheets=all('.book article'),turn=all('[data-page]');
 turn.forEach(b=>b.onclick=()=>{
  const focused=document.activeElement===b;
  page=Math.min(sheets.length-1,Math.max(0,page+Number(b.dataset.page)));
  sheets.forEach((s,i)=>s.hidden=i!==page);
  turn[0].disabled=!page;turn[1].disabled=page===sheets.length-1;
  if(focused&&b.disabled)book.focus({preventScroll:true});
  get('#folio').textContent=(page+1)+' / '+sheets.length;
 });
 // Only a deliberate horizontal stroke turns a page. Keep vertical scrolling native.
 const book=get('.book');
 let start:{id:number,x:number,y:number}|null=null;
 book.onpointerdown=e=>{
  if(e.isPrimary&&e.pointerType==='touch')start={id:e.pointerId,x:e.clientX,y:e.clientY};
 };
 book.onpointercancel=()=>{start=null};
 book.onpointerup=e=>{
  if(!start||start.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  start=null;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)turn[dx<0?1:0].click();
 };
 sketch();showProject(0);shapes[0].click();
 if(preferredRain){
  manualWeather=true;
  if(preferredRain==='true')updateRoom('forecast');
 }else forecast();
 return (id:string)=>{
  get('.landings').hidden=id==='home';
  places.forEach(p=>p.hidden=p.dataset.place!==id);
  if(id==='projects'&&!render){render=setupModel();render(project)}
  train(id==='now');
 };
}
