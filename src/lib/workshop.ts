type P=[number,number,number];
export function workshop(canvas:HTMLCanvasElement){
 const c=canvas.getContext('2d')!;
 let angle=.59,index=0,last=0;
 function draw(){
  const color=['#ffcf7f','#8dd8ad','#b6aeed','#ea8f90'][index];
  const sin=Math.sin(angle),cos=Math.cos(angle);
  function project([x,y,z]:P):[number,number]{
   const depth=z*cos+x*sin,s=900/(900-depth*.45);
   return [480+(x*cos-z*sin)*s,310+(191-y+depth*.32)*s]
  }
  function path(points:P[],fill=false){
   c.beginPath();for(const p of points)c.lineTo(...project(p));
   if(fill){c.closePath();c.fill()}c.stroke()
  }
  function square(y:number,r:number,x=0,z=0,d=r):P[]{
   return [[x-r,y,z-d],[x+r,y,z-d],[x+r,y,z+d],[x-r,y,z+d]]
  }
  // A fixed warm key from the upper left. Rotate normals with the model, not the light.
  function face(points:P[],nx:number,ny:number,nz:number){
    const horizontal=nx*cos-nz*sin,depth=nz*cos+nx*sin;
    const light=Math.max(0,-.66*horizontal+.67*ny+.34*depth);
    c.fillStyle='#091424';
    path(points,true);
    c.save();
    c.shadowBlur=0;c.globalAlpha=.055+.4*light;
    c.fillStyle=color;c.fill();
    c.restore();
  }
  function box(x:number,z:number,r:number,d:number,y:number,h:number){
   const a=square(y,r,x,z,d),b=square(y+h,r,x,z,d);
   for(let i=0;i<4;i++){
    const j=(i+1)%4,nx=(a[i][0]+a[j][0]-2*x)/(2*r),nz=(a[i][2]+a[j][2]-2*z)/(2*d);
    if(nx*sin+nz*cos>0)face([a[i],a[j],b[j],b[i]],nx,0,nz)
   }
   face(b,0,1,0)
  }
  c.clearRect(0,0,960,640);
  const glow=c.createRadialGradient(480,420,0,480,420,370);
  glow.addColorStop(0,color+'38');glow.addColorStop(1,color+'00');c.fillStyle=glow;c.fillRect(0,0,960,640);
  c.strokeStyle=color+'35';c.lineWidth=1;
  for(let i=-240;i<=240;i+=30){
   const l=Math.sqrt(250**2-i*i);
   path([[i,0,-l],[i,0,l]]);path([[-l,0,i],[l,0,i]])
  }
  c.strokeStyle=color+'a0';c.lineWidth=2;
  for(const r of [254,300]){
   c.setLineDash(r===300?[2,12]:[]);
   c.beginPath();c.ellipse(480,510,r,r*.34,0,0,Math.PI*2);c.stroke()
  }
  // The four marks around the model follow the turntable angle.
  for(let i=0;i<4;i++){
    const a=angle+i*Math.PI/2;
    c.fillStyle=i===index?color:'#677890';
    const size=i===index?10:5;
    c.fillRect(480+300*Math.cos(a)-size/2,510+102*Math.sin(a)-size/2,size,size);
  }
  c.strokeStyle=color;
  c.setLineDash([]);c.fillStyle='#091b31ed';c.shadowColor=color;c.shadowBlur=2;
  if(index===0){
   const levels=[[0,94],[94,57],[178,30],[243,30],[322,24],[400,5]];
   levels.slice(1).forEach(([y,r],k)=>{
    const a=square(levels[k][0],levels[k][1]),b=square(y,r);
    a.forEach((p,i)=>path([p,b[i],a[(i+1)%4],p,b[(i+1)%4]]));
    if(k>1)for(const sign of [-1,1]){
     const end=sign*(195-k*14);
     path([[0,y,0],[end,y,0],[0,y-48,0]]);
     for(let j=0;j<5;j++)box(end,0,6,6,y-8*j,3)
    }
   })
  }else if(index===1){
   for(const side of [-1,1])for(let j=0;j<3;j++){
    const x=side*(110+j*25),y=142+j*90,z=(j-1)*91;
    path([[0,0,0],[0,y-80,0],[x,y-20,z],[x,y,z]]);
    box(x,z,23,23,y,46)
   }
   box(0,0,24,24,0,48);path([[0,0,0],[0,390,0]]);box(0,0,24,24,355,48)
  }else if(index===2){
   box(0,0,165,130,0,12);box(0,-126,164,4,12,254);box(-161,0,4,130,12,254);
   box(12,-117,110,5,117,122);box(12,-111,2,2,117,122);
   for(const x of [-110,110])box(x,-63,5,41,12,76);
   box(0,-63,126,46,88,8);box(0,-70,6,5,96,26);box(0,-70,56,6,122,63);
   box(0,51,39,35,12,52);box(0,81,39,6,64,76)
  }else{
   const blocks=Array.from({length:25},(_,i)=>[i%5-2,Math.floor(i/5)-2]);
   blocks.sort(([x,z],[a,b])=>(x-a)*sin+(z-b)*cos);
   for(const [x,z] of blocks){
    const h=x===1||z===0?1:3+Math.round(7*(1+Math.sin(x*34+z*59)));
    for(let i=0;i<h;i++)box(x*68,z*68,29,29,i*20,19)
   }
  }
  // Two small antenna lights at the highest point of the tower.
  if(index===0){
    for(const side of [-1,1]){
      const [x,y]=project([side*6,405,0]);
      c.fillStyle=side<0?'#7deae6':'#ffe59e';c.fillRect(x-4,y-4,8,8)
    }
  }
  c.shadowBlur=0
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=e.clientX};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){angle+=(e.clientX-last)*.013;last=e.clientX;draw()}};
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();angle+=e.key==='ArrowLeft'?-.24:.24;draw()}};
 return (i:number)=>{index=i;angle=.59;draw()}
}
