// A circular railway. Each strip travels exactly one full width per trip.
// Build scenery only on the first visit to Horizon.
export function japan(ink:HTMLCanvasElement){
 const W=336,H=224;
 const layer=(width=W,height=H)=>{
  const el=document.createElement('canvas');
  el.width=width;el.height=height;
  const ctx=el.getContext('2d')!;
  ctx.imageSmoothingEnabled=false;
  return ctx;
 };
 const frame=layer(),sky=layer(),ridge=layer(1008,158),town=layer(2016,158),shore=layer(3024,158);
 const backdrop=document.querySelector<HTMLCanvasElement>('#japan-sky')?.getContext('2d');
 const rnd=(i:number)=>Math.abs(Math.sin(i*57.13+46)*1437.3)%1;
 const tau=2*Math.PI;
 const night='#090f25',pine='#10203a',gold='#ffce93',teal='#8ae3ed',pink='#fd8499';
 let pen=sky;
 function box(x:number,y:number,w:number,h:number,color:string){
  pen.fillStyle=color;pen.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
 }
 function disc(x:number,y:number,r:number,color:string){
  for(let j=-r;j<=r;j++){
   const dx=Math.floor(Math.sqrt(r*r-j*j));
   box(x-dx,y+j,dx*2+1,1,color);
  }
 }
 function gradient(top:number,bottom:number,a:number[],b:number[]){
  for(let y=top;y<bottom;y++){
   const t=(y-top)/(bottom-top);
   box(0,y,W,1,'#'+a.map((v,k)=>Math.round(v+(b[k]-v)*t).toString(16).padStart(2,'0')).join(''));
  }
 }
 gradient(0,85,[10,18,49],[70,85,142]);
 gradient(85,155,[70,85,142],[252,156,131]);
 for(let i=1;i<205;i++){
  const x=rnd(i)*W,y=rnd(i+270)*96;
  box(x,y,1,1,i%6?'#b8dcff92':'#ffedc9');
  if(i%37===0){box(x-1,y,3,1,'#98e2ff');box(x,y-2,1,5,'#d1ffff')}
 }
 for(let r=49;r>16;r-=2)disc(234,49,r,'#9ce7ff07');
 disc(234,49,16,'#fff2cb');disc(230,46,12,'#fffae4');
 for(let i=0;i<18;i++){
  const x=rnd(i+42)*380-38,y=65+rnd(i+61)*50;
  for(let j=0;j<7;j++)box(x+rnd(i*7+j)*31,y-j,12+rnd(j+i)*39,1,j?'#a08bb64d':'#ffd2bd80');
 }
 // Hand-stepped cirrus drifting across the moon on a separate strip.
 const clouds=layer(672,100);
 pen=clouds;
 for(let n=0;n<11;n++){
  const x=n*60,y=32+Math.floor(rnd(31+n)*57);
  for(let j=0;j<5;j++){
   box(x+j*4,y-j,53-j*8,1,j===0?'#ffdbcb66':'#b9b9e83b');
  }
  box(x+30,y+2,27,1,'#edc5ee50');
 }
 const windows:{x:number,y:number,period:number}[]=[];
 pen=ridge;
 // Snow breaks into narrow gullies on the slopes of Fuji.
 for(let x=0;x<ridge.canvas.width;x++){
  const dx=x-158,a=Math.max(0,Math.abs(dx)-6);
  const summit=69+Math.min(78,a*.97-a*a*.0026)+rnd(x)*1.5;
  if(a<142){
   box(x,summit,1,158-summit,dx>0?'#505483':'#353f70');
   const snow=85+Math.sin(x*.82)*3+Math.sin(x*.34)*3+rnd(x)*4;
   if(snow>summit)box(x,summit,1,snow-summit,dx>0?'#ffc8b6':'#b6b7df');
   if(dx%7===0)for(let j=1;j<18;j++)box(x+Math.sign(dx)*j,summit+j,2,1,'#6974a154');
  }
  for(let j=0;j<3;j++){
   const y=119+11*j+10*Math.sin(x*.035+j*9)+4*Math.sin(x*.088+j)+rnd(x)*3;
   box(x,y,1,159-y,['#464672','#303a64','#1a2b50'][j]);
  }
 }
 function tower(x:number){
  for(let y=31;y<149;y++){
   const u=(y-31)/118,w=1+Math.floor(27*u**3);
   const color=y<68&&y%12<6?'#fff1cf':'#fb705e';
   for(const sign of [-1,1]){
    box(x+sign*w,y,1+u*2,1,color);
    box(x+sign*w*Math.abs(y%16-8)/8,y,1,1,'#ffa972');
   }
   if(y%8===0)box(x-w,y,2*w+1,1,'#ffb474');
  }
  for(const [y,w] of [[69,5],[99,10]]){
   box(x-w,y,2*w+2,6,'#962e4d');box(x-w,y+1,2*w+2,2,'#ffe0a6');
   for(let j=-w;j<w;j+=3)box(x+j,y+1,1,2,'#bb6076');
  }
  disc(x,30,4,'#ff6a782e');box(x,29,2,2,'#ffb696');
 }
 function building(x:number,w:number,h:number,seed:number,near:boolean){
  const y=158-h;
  const face=near?'#101936':'#25315b',side=near?'#21294d':'#394370';
  box(x,y,w,h,face);box(x,y,w*.25,h,side);
  box(x,y,w,1,'#8585ad');box(x+3,y-4,w*.43,4,face);
  box(x+5,y-9,1,9,side);box(x+5,y-10,1,1,pink);
  const step=near?6:4;
  for(let row=4;row<h;row+=step){
   if(near&&seed%2)box(x,y+row-1,w,1,'#35385d');
   for(let k=2;k<w-2;k+=step-1){
    const v=rnd(seed*323+row*75+k);
    if(near&&pen===town&&v<.06)windows.push({x:x+k,y:y+row,period:2+(seed+row)%6});
    if(v>.42)box(x+k,y+row,step-2,near?3:2,v>.93?gold:v>.84?teal:v>.72?'#9198d9':'#47557e');
   }
  }
  if(near&&h>40&&seed%3===1){
   const sign=seed%2?pink:teal;
   box(x+w-8,y+5,9,30,night);box(x+w-7,y+6,7,28,sign);
   for(let i=0;i<4;i++){
    const t=y+9+i*6;
    box(x+w-6,t,5,1,night);box(x+w-4,t-1,1,5,night);box(x+w-6,t+2,4,1,night);
   }
  }
 }
 // Center the skyline on the opposite side of the loop from the hamlets.
 const density=(x:number,width:number)=>Math.max(0,Math.min(1,(.266-Math.abs(x/width-.5))/.12));
 pen=town;
 for(let x=0;x<2016;x+=12){
  const d=density(x,2016);
  if(d>0)building(x,14,8+d*(22+57*rnd(x)),x,false);
 }
 tower(1066);
 for(let x=0;x<2016;x+=24){
  const d=density(x,2016);
  if(d>0)building(x,22,6+d*(19+37*rnd(x+7)),x/24,true);
 }
 function cedar(x:number,y:number,h:number){
  box(x,y-h,2,h,night);
  for(let i=0;i<5;i++){
   const r=2+i;
   for(let j=0;j<r;j++)box(x-j,y-h+i*h/6+j,2*j+2,2,pine);
  }
 }
 function house(x:number,y:number,n:number){
  const width=20+Math.floor(rnd(n+19)*12);
  if(n%5===1||n%5===3){
   box(x+3,y-24,width-6,13,pine);
   for(let k=6;k<width-6;k+=4)box(x+k,y-21,3,4,n%2?gold:teal);
   for(let j=0;j<7;j++)box(x+6-j,y-30+j,width-12+2*j,1,j===0?'#a78da0':night);
  }
  box(x,y-12,width,12,'#1c2843');box(x,y-12,6,12,'#374061');
  for(let k=3;k<width-3;k+=5)box(x+k,y-9,3,5,rnd(k+n)>.34?gold:'#567199');
  for(let j=0;j<9;j++)box(x+5-j,y-20+j,width-10+2*j,1,j%3?night:'#384663');
  box(x-4,y-13,width+8,2,night);box(x+4,y-21,width-8,1,'#9085a2');
  box(x-3,y-15,2,2,night);box(x+width+2,y-15,2,2,night);
 }
 pen=shore;
 for(let x=0;x<3024;x+=7){
  const h=2+rnd(x+18)*5;box(x,158-h,7,h,pine);
 }
 for(let x=21;x<3010;x+=42){
  const d=density(x,3024),n=(x-21)/42;
  if(d>.18+rnd(x+6)*.33)building(x,35,12+d*(10+39*rnd(x+4)),n,true);
  else{
   if(n%4!==2)cedar(x,156,15+25*rnd(x));
   if(n%3!==1&&n%7!==5)house(x+5,157,n);
   else for(let t=1;t<=3;t++)cedar(x+t*8,158,10+Math.floor(rnd(n+t)*17));
  }
 }
 // Torii and lanterns at the water's edge.
 for(const x of [83,584,2390,2800]){
  for(const dx of [-11,10]){
   box(x+dx,124,4,34,'#af4650');box(x+dx,125,1,33,'#f88665');
   box(x+dx,152,4,6,night);box(x+dx*1.5,137,3,5,gold);
  }
  box(x-18,123,38,4,'#df5c51');box(x-20,121,42,3,night);
  box(x-21,119,4,3,night);box(x+19,119,4,3,night);
  box(x-16,132,34,3,'#ea6957');box(x,126,3,7,night);
 }
 function strip(source:CanvasRenderingContext2D,t:number){
  const width=source.canvas.width;
  const start=Math.round(width*t)%width;
  frame.drawImage(source.canvas,-start,0);
  if(start+W>width)frame.drawImage(source.canvas,width-start,0);
 }
 // Consecutive pixels at the same height form a single horizontal stroke.
 const wires:{start:number,width:number,sag:number}[]=[];
 for(let j=0;j<216;j++){
  const sag=Math.round(10*Math.sin(Math.PI*j/216));
  const previous=wires[wires.length-1];
  if(previous?.sag===sag)previous.width++;
  else wires.push({start:j,width:1,sag});
 }
 return (distance:number)=>{
  pen=frame;
  const d=distance%1;
  frame.drawImage(sky.canvas,0,0);
  if(!ink.hidden)frame.drawImage(ink,49+8*Math.cos(d*tau),12,101,59);
  strip(clouds,d);
  strip(ridge,d);
  strip(town,d);
  const townOffset=Math.round(d*town.canvas.width);
  for(const light of windows){
   const x=light.x-townOffset;
   if(x<0||x>W||light.y>154)continue;
   const glow=Math.sin(tau*d*light.period+light.x+light.y);
   if(glow>.12)box(x,light.y,4,3,glow>.44?gold:'#aa8182');
  }
  strip(shore,d);
  const city=density(d*2016+W/2,2016);
  for(let j=0;j<44;j++){
   const wave=Math.round(Math.sin(j*6+d*tau*25)*j*.09);
   box(0,158+j,W,1,night);
   frame.drawImage(frame.canvas,0,157-j*2,W,1,wave,158+j,W,1);
   box(0,158+j,W,1,j%3?'#172e53a3':'#08162bda');
   if(j%3===0)box(230-j*.6+wave*3,158+j,8+j*.78,1,'#ffcfa88a');
  }
  if(city<1){
   frame.globalAlpha=1-city;
   for(const y of [166,179,195]){
    for(let i=0;i<44;i++){
     const x=i*8-Math.round(d*8*850)%8;
     box(x,y-3,1,3,'#112e35');box(x-1,y-4,1,2,'#437076');
    }
    box(0,y,W,2,pine);box(0,y,W,1,'#376066');
    for(let i=0;i<4;i++){
     const x=i*135-Math.round(d*135*28)%135;
     for(let j=0;j<9;j++)box(x-j*2,y+j,4,1,pine);
    }
   }
   frame.globalAlpha=1;
  }
  if(backdrop)backdrop.drawImage(frame.canvas,0,0);
  // Catenary wires move faster than the buildings beyond the glass.
  const offset=Math.floor(d*216*27)%216;
  for(let x=-offset;x<W+216;x+=216){
   box(x,18,4,189,night);box(x-9,24,22,2,night);
   box(x-6,21,2,4,night);box(x+8,21,2,4,night);
   for(const {start,width,sag} of wires){
    const left=x+start;
    if(left>=W)break;
    if(left+width<=0)continue;
    box(left,22+sag,width,1,'#111830');
    box(left,29+sag,width,1,'#101934a6');
   }
  }
  box(0,198,W,26,night);box(0,198,W,2,'#64728c');box(0,208,W,1,'#273854');
  for(let x=0;x<W+56;x+=56)box(x-Math.floor(d*56*148)%56,182,3,18,night);
  box(0,182,W,2,night);
  return frame.canvas;
 };
}
