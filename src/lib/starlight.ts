// Project the visitor's ink onto the home, studio and train skies. Fit even a tiny doodle to the frame.
type Stroke={ink:string,points:[number,number][]};
export function projectInk(strokes:Stroke[]){
 const skies=document.querySelectorAll<HTMLCanvasElement>('.handwritten-sky');
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
 for(const {points} of strokes)for(const [x,y] of points){
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 for(const canvas of skies){
  const c=canvas.getContext('2d')!;
  c.clearRect(0,0,360,210);
  canvas.hidden=!Number.isFinite(left);
  if(canvas.hidden)continue;
  const scale=Math.min(312/Math.max(1,right-left),164/Math.max(1,bottom-top));
  for(const {ink,points} of strokes){
   let lastX=-500,lastY=-500;
   c.strokeStyle=ink+'aa';c.lineWidth=2;c.shadowColor=ink;c.shadowBlur=6;
   c.beginPath();
   for(const [px,py] of points){
    const x=(px-(left+right)/2)*scale+180,y=(py-(top+bottom)/2)*scale+105;
    if(Math.hypot(x-lastX,y-lastY)<20)continue;
    c.lineTo(x,y);
    const r=points.length===1?12:4;
    c.fillStyle=ink;c.fillRect(x-r,y-1,r*2,2);c.fillRect(x-1,y-r,2,r*2);
    c.fillStyle='#fff';c.fillRect(x-1.6,y-1.6,3.2,3.2);
    lastX=x;lastY=y;
   }
   c.stroke()
  }
 }
}

// Carry Roamy's two antenna lights across the cut from orbit to the window.
export function signalFromOrbit(){
 const relay=document.querySelector('.relay')!.getBoundingClientRect();
 if(!relay.width)return ()=>{};
 return ()=>{
  const tower=document.querySelector('[data-object="8"]')!.getBoundingClientRect();
  if(!tower.width||tower.top>innerHeight||matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('paused'))return;
  const ax=relay.left+relay.width/2,ay=relay.bottom;
  const bx=tower.left+tower.width/2,by=tower.top+tower.height/2;
  for(const side of [-1,1]){
   const light=document.createElement('i');
   light.className='transmission';light.style.color=side<0?'var(--cyan)':'var(--yellow)';
   document.body.append(light);
   const travel=light.animate(Array.from({length:49},(_,i)=>{
    const t=i/48,curve=Math.sin(t*Math.PI);
    const x=ax+(bx-ax)*t+side*curve*14;
    const y=ay+(by-ay)*t-curve*Math.min(innerHeight*.18,145)+side*curve*Math.cos(3*Math.PI*t)*18;
    return {transform:'translate('+x+'px,'+y+'px) scale('+(1+curve*.65)+')',opacity:Math.min(1,12*t,15*(1-t))}
   }),{duration:1300,delay:side===1?100:0,easing:'ease-in-out'});
   travel.onfinish=travel.oncancel=()=>light.remove()
  }
 }
}
