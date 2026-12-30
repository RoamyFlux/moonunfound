// A looping night ride. Layers repeat at different speeds to create depth.
export function railway(canvas:HTMLCanvasElement){
 const c=canvas.getContext('2d')!,button=document.querySelector<HTMLButtonElement>('#ride')!;
 const ink=document.querySelector<HTMLCanvasElement>('#rail-ink')!;
 const slider=document.querySelector<HTMLInputElement>('#track')!;
 let distance=0,active=false,run=true,frame=0,last=0;
 const random=(i:number)=>Math.abs(Math.sin(i*7397.4)*871.42)%1;
 function rect(x:number,y:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function draw(){
  const sky=c.createLinearGradient(0,0,0,460);
  sky.addColorStop(0,'#081326');sky.addColorStop(.48,'#284663');sky.addColorStop(.85,'#a77989');sky.addColorStop(1,'#ffce99');
  c.fillStyle=sky;c.fillRect(0,0,960,640);
  for(let i=1;i<165;i++)rect(random(i)*960,random(i+180)*290,2,2,'#d5eaffbb');
  c.shadowBlur=48;c.shadowColor='#c9ffff';c.fillStyle='#fff6dc';c.beginPath();c.arc(685,141,53,0,7);c.fill();c.shadowBlur=0;
  // The visitor's drawing remains in the distant sky behind the passing wires.
  if(!ink.hidden)c.drawImage(ink,203+22*Math.cos(distance*2*Math.PI),49,216,126);
  for(let l=0;l<3;l++){
   c.beginPath();c.moveTo(0,475);
   for(let i=0;i<=962;i+=2){
    const x=i/960+distance*(l+1),a=2*Math.PI*x;
    const y=294+l*51-64*Math.cos(a+l)-20*Math.sin(3*a)-9*Math.sin(7*a+l)-3*Math.sin(47*a);
    c.lineTo(i,y)
   }
   c.lineTo(962,480);c.fillStyle=['#394869','#253853','#13263f'][l];c.fill()
  }
  rect(0,444,960,196,'#101932');
  for(let i=0;i<145;i++){
   const x=(i*32+4640-distance*4640)%4640-45;
   if(x>960) continue;
   const h=16+random(i+8)*(38+155*Math.sin(i/145*Math.PI)**8);
   rect(x,446-h,34,h,'#0d1935');
   for(let j=0;j<h-9;j+=11)for(let k=0;k<3;k++)if(random(i*17+j+k)>.58)rect(x+5+k*9,451-h+j,4,5,k===1?'#79cbea':'#ffcf8c')
  }
  for(let i=0;i<20;i++){
   const y=450+i*8;
   rect(0,y,960,6,'#1c3551');
   rect(660+Math.sin(i*5+distance*100*Math.PI)*38-i*4,y,58+i*7,3,'#feddbd70')
  }
  for(let i=0;i<6;i++){
   const x=i*230-distance*230*42%230;
   rect(x,480,6,160,'#070f24');
   rect(x,478,229,2,'#0e2233')
  }
  for(let i=0;i<3;i++){
   const x=i*590-distance*590*22%590;
   rect(x,56,13,570,'#060f21');rect(x-35,75,84,9,'#060f21');
   c.strokeStyle='#060f21';c.lineWidth=3;c.beginPath();c.moveTo(x-26,79);c.quadraticCurveTo(x+269,143,x+564,79);c.stroke()
  }
  rect(0,576,960,64,'#080e20');rect(0,575,960,4,'#698198');rect(0,602,960,2,'#263754');
  const shade=c.createRadialGradient(480,300,213,480,300,571);shade.addColorStop(0,'transparent');shade.addColorStop(1,'#02051699');c.fillStyle=shade;c.fillRect(0,0,960,640);
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const still=()=>reduced.matches||document.body.classList.contains('paused');
 function loop(t:number){
  if(t-last>=40){
   distance=(distance+Math.min(80,t-last)/42000)%1;last=t;
   slider.value=String(Math.round(distance*1000));draw()
  }
  frame=requestAnimationFrame(loop)
 }
 function sync(){
  cancelAnimationFrame(frame);button.hidden=still();button.textContent=run?'Stop train':'Start train';
  if(!active)return;
  draw();last=performance.now();
  if(run&&!still()&&!document.hidden)frame=requestAnimationFrame(loop)
 }
 button.onclick=()=>{run=!run;sync()};
 slider.oninput=()=>{run=false;distance=Number(slider.value)/1000;sync()};
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',sync);reduced.onchange=sync;
 return (on:boolean)=>{active=on;sync()}
}
