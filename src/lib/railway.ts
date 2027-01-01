import type { japan } from './japan';
// A looping night ride. Layers repeat at different speeds to create depth.
export function railway(canvas:HTMLCanvasElement){
 const c=canvas.getContext('2d')!,button=document.querySelector<HTMLButtonElement>('#ride')!;
 const ink=document.querySelector<HTMLCanvasElement>('#rail-ink')!;
 const slider=document.querySelector<HTMLInputElement>('#track')!;
 let distance=0,active=false,run=true,frame=0,last=0;
 const random=(i:number)=>Math.abs(Math.sin(i*7397.4)*871.42)%1;
 let drops:{x:number,y:number}[]|undefined;
 let loading=false;
 let panorama:ReturnType<typeof japan>|undefined;
 c.imageSmoothingEnabled=false;
 function draw(){
  if(!panorama)return;
  c.drawImage(panorama(distance),0,0,canvas.width,canvas.height);
  const location=distance<.16||distance>.70?'Countryside':distance<.29||distance>.56?'Outskirts':'City';
  const label=location+' · '+Math.round(distance*100)+'%';
  if(slider.getAttribute('aria-valuetext')!==label)slider.setAttribute('aria-valuetext',label);
 }
 const car=document.querySelector<HTMLDialogElement>('#carriage')!;
 const glass=car.querySelector('canvas')!.getContext('2d')!;
 const pause=car.querySelector<HTMLButtonElement>('#train-pause')!;
 const rain=car.querySelector<HTMLButtonElement>('#glass')!;
 let wet=true,rolling=true,inView=true;
 function interior(){
  glass.drawImage(canvas,0,0);
  const block=(x:number,y:number,w:number,h:number,color:string)=>{
   glass.fillStyle=color;glass.fillRect(Math.round(x),Math.round(y),w,h);
  };
  // Reflections of the carriage lights, double glazing and riveted frame.
  for(const x of [84,552]){
   block(x,54,322,21,'#f0faee0e');block(x+7,60,307,6,'#e3fffc22');
   block(x,78,322,2,'#f5ffff20');
  }
  if(wet&&!drops)drops=Array.from({length:200},(_,i)=>({x:random(i+311)*960,y:random(i)*580}));
  if(wet&&drops)for(let i=1;i<200;i++){
   const y=(drops[i].y+distance*580*(1+i%4))%580;
   const x=drops[i].x-y*.13;
   const r=1+i%3;
   block(x,y,r,2*r,'#080f2888');block(x,y+r,r,1,'#c8faff9c');
   if(i%4===0)for(let t=1;t<11;t++)block(x+t*.4,y-3*t,1,4,'#c8eaff22');
  }
  for(const x of [0,914]){
   block(x,0,46,640,'#11182b');block(x+9,0,27,640,'#1a2a41');
   block(x+34,0,3,640,'#40617a');
   for(const y of [42,510])block(x+19,y,5,5,'#7690a3');
  }
  block(0,0,960,27,'#0a1021');block(0,27,960,3,'#6c8495');
  block(0,553,960,87,'#0e1428');block(0,558,960,15,'#34445a');
  block(0,558,960,2,'#8e9da1');block(0,578,960,3,'#222f49');
  block(58,593,324,47,'#18243a');block(62,596,312,44,'#111629');
  // Worn enamel mug, steam and a folded ticket.
  block(620,576,215,9,'#070d20');block(776,470,57,74,'#c48963');block(785,483,35,48,'#141e35');
  block(664,443,124,122,'#be8260');block(671,557,110,21,'#8d5949');
  block(672,452,80,113,'#e8b37d');block(677,454,8,106,'#ffe0a6');
  block(659,437,134,14,'#ffe5b3');block(665,438,122,5,'#482632');
  block(716,492,5,28,'#493647');block(704,504,29,5,'#493647');
  for(let j=0;j<3;j++)for(let i=0;i<13;i++)
   block(688+j*32+Math.sin(i*.55+distance*38*Math.PI+j)*8,424-i*6,5,7,'#fffde544');
  block(428,563,153,25,'#fdd9a3');block(428,568,153,3,'#a96155');
  for(let i=0;i<10;i++)block(534+i*4,574,2,9,'#543849');
  block(439,576,65,5,'#4c4656');
 }
 document.querySelector<HTMLButtonElement>('#ticket')!.onclick=()=>{
  rolling=true;car.showModal();sync()
 };
 car.addEventListener('close',sync);
 pause.onclick=()=>{rolling=!rolling;sync()};
 rain.onclick=()=>{wet=!wet;rain.setAttribute('aria-pressed',String(wet));interior()};
 const still=()=>document.body.classList.contains('paused');
 function loop(t:number){
  if(t-last+0.5>=(car.open?50:40)){
   distance=(distance+Math.min(80,t-last)/42000)%1;last=t;
   const value=Math.round(distance*1000);
   if(slider.valueAsNumber!==value)slider.valueAsNumber=value;
   draw();if(car.open)interior()
  }
  frame=requestAnimationFrame(loop)
 }
 function sync(){
  cancelAnimationFrame(frame);button.hidden=still();button.textContent=run?'Stop train':'Start train';
  if(!active||document.hidden)return;
  if(!panorama){
   if(!loading){
    loading=true;
    import('./japan').then(({japan})=>{panorama=japan(ink);sync()}).catch(()=>{
     loading=false;button.hidden=false;button.textContent='Retry landscape';
    });
   }
   return;
  }
  pause.hidden=still();pause.textContent=rolling?'Pause':'Resume';
  if(!car.open&&!inView)return;
  draw();if(car.open)interior();last=performance.now();
  if((car.open?rolling:run)&&!still()&&!document.hidden&&(inView||car.open)&&!document.querySelector("dialog[open]:not(#carriage)"))frame=requestAnimationFrame(loop)
 }
 button.onclick=()=>{if(panorama)run=!run;sync()};
 slider.oninput=()=>{run=false;distance=Number(slider.value)/1000;sync()};
 const covers=new MutationObserver(sync);
 document.querySelectorAll('dialog:not(#carriage)').forEach(d=>covers.observe(d,{attributes:true,attributeFilter:['open']}));
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()}).observe(canvas);
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',sync);
 return (on:boolean)=>{active=on;sync()}
}
