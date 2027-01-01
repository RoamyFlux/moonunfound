import { airColors } from './atmosphere.ts';

// Deterministic value noise for the nebula.
const table = new Float32Array(65536);
let seed = 7229;
for(let i=0;i<table.length;i++) table[i]=(seed=seed*16807%2147483647)/2147483647;
function noise(x:number,y:number){
  const i=Math.floor(x),j=Math.floor(y);
  let u=x-i,v=y-j;
  u=u*u*(3-2*u); v=v*v*(3-2*v);
  const base=i+j*256;
  return (1-v)*((1-u)*table[base&65535]+u*table[(base+1)&65535])
    +v*((1-u)*table[(base+256)&65535]+u*table[(base+257)&65535]);
}
function clouds(x:number,y:number,n=6){
  let h=0,a=.52;
  for(let i=0;i<n;i++){
    h+=a*noise(x,y);
    const next=1.71*x+1.15*y+23;
    y=1.71*y-1.15*x+9;x=next;a*=.5;
  }
  return h;
}
// Yield between bands on the main thread. Keep the same pixel coordinates.
export function galaxy(canvas:HTMLCanvasElement,schedule?:(job:()=>void)=>void){
 const rows=galaxyRows(canvas);
 function advance(){if(!rows.next().done)schedule!(advance)}
 if(schedule)advance();else for(const _ of rows){ /* synchronous audit */ }
}
function* galaxyRows(canvas:HTMLCanvasElement){
  const w=1000,h=650;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d')!;
  const pixels=ctx.createImageData(w,h),data=pixels.data;
  const wave=Float64Array.from({length:w},(_,i)=>.077*Math.sin(i/w*8));
  for(let j=0,k=0;j<h;j++){
   if(j&&j%24===0)yield;
   for(let i=0;i<w;i++,k+=4){
    const x=i/w,y=j/h;
    const path=y+1.02*x-1.18+wave[i];
    if(Math.abs(path)>.7)continue;
    const a=clouds(x*5+14,y*4,4)-.5;
    const b=clouds(x*6+39,y*3,4)-.5;
    const d=path+.26*a+.1*b;
    const gas=clouds(x*11+a*2.3,y*8+b*2.3,7);
    const ridge=Math.exp(-Math.abs(d)*7);
    const vein=Math.exp(-Math.abs(d+.26*(gas-.5))*34);
    const light=(ridge*.78+vein*.68)*Math.pow(gas,2.4);
    const hue=Math.min(1,Math.max(0,.52+2*b+3*d));
    data[k]=light*(68+268*hue);data[k+1]=light*(317-138*hue);data[k+2]=light*445;
    data[k+3]=255;
  }
  }
  ctx.putImageData(pixels,0,0);
}
// Small planet sprites. Each row goes from the ink outline to the sunlit edge.
const inks=[
 ['#152143','#234475','#2684a2','#5bc7d2','#bcf2e8','#fff6df'],
 ['#191c37','#584058','#a66456','#de946c','#ffd59a','#fff3d9'],
 ['#171935','#333263','#60549d','#9b91dd','#d8cbff','#fff2de'],
 ['#102438','#174b58','#248779','#66c6a4','#c1f2c9','#fff6dc'],
 ['#182737','#3c5266','#718494','#abb5bc','#e6dfd7','#fff5d4'],
 ['#2a1b39','#682f57','#af5166','#ef8278','#ffc09b','#fff3d8']
];
// Use the same lighting and axial tilts when the live renderer is unavailable.
export function planets(){
 const sprites=Array.from(document.querySelectorAll<HTMLCanvasElement>('.surface'));
 const directions:number[]=[];
 function paint(canvas:HTMLCanvasElement,i:number,angle:number){
  if(directions[i]===angle)return;
  directions[i]=angle;
  // Canvas y points down. Quantize directions so small changes do not trigger repaints.
  const scale=1/Math.hypot(1,.56),lx=Math.cos(angle)*scale,ly=Math.sin(angle)*scale,lz=.56*scale;
  const c=canvas.getContext('2d')!,palette=inks[i],gas=i===2||i===5;
  // Share the hand-picked ink ramps with the WebGL material.
  const air=airColors[i];
  canvas.dataset.inks=palette.join(' ');
  canvas.dataset.air=air;
  const n=gas?112:72,half=n/2;
  canvas.width=n*2;canvas.height=n;
  const tilt=[-.23,.22,.31,-.34,.13,-.51][i],cs=Math.cos(tilt),sn=Math.sin(tilt);
  const open=Math.cos(i===5?1.39:1.245),rise=Math.sqrt(1-open*open);
  const slope=lz*open-rise*(lx*sn+ly*cs);
  const inBand=(r:number)=>i===5?(r>1.42&&r<1.51)||(r>1.63&&r<1.67):
    (r>1.16&&r<1.52)||(r>1.61&&r<1.696)||(r>1.724&&r<1.79);
  // A tiny lookup table keeps the stepped highlights and cool shadow colors.
  const ramps=palette.map(hex=>{
    const rgb=[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16));
    return [[.81,.88,1.04],[1,1,1],[1.05,1,.94]].map(light=>
      '#'+rgb.map((v,k)=>Math.min(255,Math.round(v*light[k])).toString(16).padStart(2,'0')).join(''));
  });
  for(let j=0;j<n;j++)for(let k=0;k<2*n;k++){
   const x=(k+.5-n)/half,y=(j+.5-half)/half;
   const u=x*cs-y*sn,v=y*cs+x*sn,r=Math.hypot(u,v/open);
   const d=x*x+y*y;
   let shade=-1,temperature=1,glow=0;
   if(gas&&inBand(r)&&(d>1||v>0)){
    shade=r<1.2?2:r<1.29?3:r<1.43?4:r<1.49?5:r<1.52?3:r<1.7?4:3;
    const along=x*lx+y*ly+v*rise/open*lz;
    if(along<0&&r*r-along*along<1){shade=1;temperature=0}
    else {
     temperature=2;
     if(Math.abs(u)>.87*r)glow=.26;
    }
   }else if(d<1){
    const z=Math.sqrt(1-d),sun=x*lx+y*ly+z*lz;
    const tPlane=Math.abs(slope)>.012?(v*rise-z*open)/slope:-1;
    const shadow=gas&&tPlane>0&&inBand(Math.sqrt(1+tPlane*tPlane+2*tPlane*sun));
    const a=clouds(u*3+11*i,v*3+z*2,4);
    const b=clouds(u*9+z*4+a,v*9+i*4,3);
    let albedo=.25+a*.44+b*.17;
    if(i===5){
     const belt=v+.12*(a-.5)+.05*(b-.5);
     albedo=.56+.18*Math.sin(belt*11)+.06*Math.sin(43*belt)+.18*(a-.5);
     if(Math.abs(belt+.19)<.04)albedo=.92;
    }else if(gas){
     const storm=Math.hypot(u+.31,(v-.24)*2.2);
     const lat=v*23+a*3.3+b*1.5+Math.exp(-storm*7)*5;
     albedo=storm<.22 ? .48-.32*Math.cos(storm*37):.53+.19*Math.sin(lat)+.09*Math.sin(2.8*lat)+.17*Math.sin(lat*.41)+.28*(b-.5)
    }else if(i===0||i===3){
     if(i===0)albedo=.24+(a>.52?.38:0)+(b>.62||Math.abs(v)>.8?.35:0);
     else albedo=.22+(a*.55+b*.45>.45?.42:0)+(a>.62?.27:0);
     if(i===3&&Math.abs(v-.22*Math.sin(6*u+2*a))<.045)albedo=.93
    }else{
     for(const [cx,cy,radius] of [[-.42,-.35,.24],[.46,.16,.18],[0,.55,.13],[.24,-.71,.08],[-.45,.15,.09]]){
      const distance=Math.hypot(u-cx,v-cy)/radius;
      if(distance<1)albedo+=distance>.78 ? .18:-.23
     }
    }
    const light=Math.max(0,Math.min(1,(sun+.16)/1.05));
    const t=light*light*(3-2*light)*(shadow?.23:1);
    const bounce=Math.max(0,.54*x-.78*y+.32*z);
    const twilight=Math.max(0,1-Math.abs(sun)/.32);
    const tone=(.19+albedo*.67)*(.15+.16*bounce+1.06*t+.045*twilight);
    shade=Math.floor((tone+(2*((k+j)%2)+j%2-1.5)*.019)*6);
    temperature=t>.55?2:t<.17?0:1;
    // Each surface has a landmark, echoed in the rotating material.
    if(i===0 && Math.abs(v+.15*Math.sin(5*u)-.36)<.045 && a>.38)shade++;
    if(i===1){
     const ridge=v-.11*Math.sin(5*u)-.32-(b-.5)*.15;
     if(ridge>0&&ridge<.11)shade=Math.max(0,shade-1);
     if(ridge<0&&ridge>-.042&&b>.43)shade=Math.max(shade,3);
    }
    if(i===2 && Math.abs(v+.48+.06*a)<.028)shade++;
    if(i===3 && Math.abs(v-.22*Math.sin(6*u+2*a))<.028)shade=Math.max(3,shade);
    if(i===4 && Math.abs(Math.hypot(u+.42,v+.35)-.24)<.034)shade++;
    if(i===5 && Math.abs(v+.19+.12*(a-.5))<.028)shade=Math.max(3,shade);
    if((i===0||i===3)&&albedo<.4&&sun+z>Math.sqrt(2+2*lz)*.97)shade+=2;
    if(i===0||i===3||i===5){
     const arc=Math.abs(v-.13*(a-.5)-.036*(b-.5))-.61;
     if(arc>-.034&&arc<.18){
      const strength=Math.max(0,Math.min(1,(b-.23)/.45));
      glow=(1-t)*strength*(arc<.033?.82:.46*(1-arc/.18));
     }
    }
    if(z<.48)glow=Math.max(glow,(1-z/.48)*(sun>0?.35:.76));
    if(z<.24)shade=shadow?2:sun>.12?5:bounce>.5?2:1;
    else if(z<.41&&sun>.38&&!shadow)shade++;
   }
   if(shade<0)continue;
   c.fillStyle=ramps[Math.min(5,shade)][temperature];c.fillRect(k,j,1,1);
   if(glow>.045){
    c.fillStyle=air;c.globalAlpha=glow;c.fillRect(k,j,1,1);c.globalAlpha=1;
   }
  }
  // The mobile halo is baked into the sprite once per lighting direction.
  // Use the available horizontal margin and taper towards the cropped poles.
  c.save();
  c.globalCompositeOperation='destination-over';
  const halo=c.createRadialGradient(n,half,half*.97,n,half,half*1.16);
  halo.addColorStop(0,air+'a0');halo.addColorStop(.4,air+'40');halo.addColorStop(1,air+'00');
  c.fillStyle=halo;
  for(let row=0;row<n;row++){
   c.globalAlpha=Math.min(1,Math.min(row,n-1-row)/(half*.17));
   c.fillRect(0,row,2*n,1);
  }
  c.restore();
  canvas.classList.add('painted')
 }
 sprites.forEach((canvas,i)=>paint(canvas,i,2.18));
 if(!sprites.length||!sprites[0].parentElement)return;
 const map=sprites[0].closest('.celestial-map');
 const dawn=document.querySelector('.daybreak');
 if(!map||!dawn)return;
 function relight(){
  if(document.body.classList.contains('render-planets'))return;
  const light=dawn!.getBoundingClientRect();
  if(!light.width)return;
  const rects=sprites.map(canvas=>canvas.parentElement!.getBoundingClientRect());
  rects.forEach((r,i)=>{
   const dx=light.left+light.width/2-r.left-r.width/2;
   const dy=light.top+light.height/2-r.top-r.height/2;
   if(r.width)paint(sprites[i],i,Math.round(Math.atan2(dy,dx)*24)/24);
  });
 }
 let frame=0;
 function queue(){cancelAnimationFrame(frame);frame=requestAnimationFrame(relight)}
 const resize=new ResizeObserver(queue);
 resize.observe(map);resize.observe(dawn);
 new MutationObserver(queue).observe(document.body,{attributes:true,attributeFilter:['class','data-atmosphere']});
 queue();
}

// Paint once at a low resolution. The CSS drifts the whole veil, not each ray.
export function aurora(canvas:HTMLCanvasElement, compact=false){
  const w=canvas.width=compact?420:960;
  const h=canvas.height=compact?260:540;
  const c=canvas.getContext('2d')!;
  c.globalCompositeOperation='lighter';
  // Two curtains share a horizon, with a different sweep for the pocket sky.
  for(let layer=0;layer<2;layer++){
    const violet=layer===1;
    for(let x=0;x<w;x++){
      const u=x/w;
      const fold=clouds(u*5,13+layer,4)-.5;
      const arc=compact
        ? .66-.21*u+.1*Math.sin(7*u+layer*2)+.08*layer
        : .91-.64*u+.095*Math.sin(10*u+layer*2)+.11*layer;
      const y=(arc+.055*fold+.014*Math.sin(u*31+layer))*h;
      const length=(.32+.085*Math.sin(15*u)+.13*fold)*h;
      const beam=.56+.31*noise(x*.16,28)+.13*noise(x*2,37);
      const intensity=.56+.32*Math.sin(u*15+layer*3)+.12*Math.sin(u*33);
      const light=c.createLinearGradient(0,y-length,0,y+length*.22);
      light.addColorStop(0,'#6965ee00');
      light.addColorStop(.4,'#7c77ed24');
      light.addColorStop(.72,violet?'#bb84fc67':'#5acced65');
      light.addColorStop(.805,violet?'#ebbcff94':'#96ffebae');
      light.addColorStop(.84,violet?'#b68dff51':'#65c3ed68');
      light.addColorStop(1,'#5366db00');
      c.globalAlpha=intensity*beam*(violet ? .68 : 1);
      c.fillStyle=light;
      c.fillRect(x,y-length,1,length*1.22);
      // Tiny points of light drifting off the bright edge.
      if(noise(x*7,51+layer)>.946){
        c.fillStyle=violet?'#ffe0f9':'#bdfff7';
        c.fillRect(x,Math.round(y+(noise(x,44)-.4)*length*.68),1,1);
      }
    }
  }
}

// Atmospheric scattering and cloud banks on the night side of a nearby planet.
export function horizon(canvas:HTMLCanvasElement){
 const w=canvas.width=840,h=canvas.height=150;
 const ctx=canvas.getContext('2d')!,pixels=ctx.createImageData(w,h);
 const rgb=pixels.data;
 for(let i=0;i<w;i++){
  const x=i/w,edge=60+220*(x-.39)**2;
  const dawn=Math.exp(-((x-.29)**2)*100);
  for(let j=0;j<h;j++){
   const k=(j*w+i)*4,d=j-edge;
   if(d<0){
    const a=Math.exp(d/12)*.46+Math.exp(d/2)*.67;
    rgb[k]=79+166*dawn;rgb[k+1]=161+47*dawn;rgb[k+2]=255-65*dawn;
    rgb[k+3]=255*a;
    continue
   }
   const u=x*8,v=Math.sqrt(d)*.54;
   const flow=clouds(u,v,4);
   const vapor=clouds(u*4+flow*4,v*5+flow*3,5);
   const bank=Math.floor(Math.max(0,vapor+flow*.55-.63)*9)/9;
   const rim=Math.exp(-d*.39),lit=(.5+dawn*.75)*Math.exp(-d/32);
   const blue=lit*(.29+bank*1.8);
   rgb[k]=9+rim*150+blue*(46+120*dawn);
   rgb[k+1]=15+rim*192+blue*(108+55*dawn);
   rgb[k+2]=31+rim*201+blue*182;
   if(d>10&&vapor<.45&&flow>.51&&noise(i*4,j*7)>.88){
    rgb[k]=221;rgb[k+1]=169;rgb[k+2]=103
   }
   rgb[k+3]=255;
  }
 }
 ctx.putImageData(pixels,0,0)
}

// Two sparse streams of light curl around the same axis, like the paired moons.
export function starTide(canvas:HTMLCanvasElement){
 const w=canvas.width=1440,h=canvas.height=850;
 const c=canvas.getContext('2d')!;
 let seed=903;
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
 c.globalCompositeOperation='lighter';
 for(const side of [-1,1]){
  const color=side<0?'#7be4e4':'#f2bf85';
  for(let i=0;i<13500;i++){
   const t=rnd(),x=t*w,phase=t*9-2.3;
   const y=h*(.96-.84*t+.076*Math.sin(phase)+side*.048*Math.cos(t*14));
   const spread=5+Math.pow(rnd(),4)*58;
   const py=y+spread*(rnd()+rnd()+rnd()-1.5);
   const strength=(.65+.35*Math.sin(t*24))*Math.min(1,t*4);
   c.globalAlpha=strength*(.025+rnd()**7*.46);
   c.fillStyle=i%5?color:'#e7f4ff';
   c.fillRect(x,py,1.4,1.4);
   if(i%367===0){
    c.globalAlpha=strength*.65;
    c.fillRect(x-3,py,7,1);c.fillRect(x,py-4,1,9)
   }
  }
 }
}
