// 1.4 CSS pixels per landscape pixel. The train travels independently.
export function valley(canvas:HTMLCanvasElement,train:HTMLCanvasElement){
 const t=train.getContext('2d')!;
 for(let i=0;i<3;i++){
  const x=i*57;
  t.fillStyle='#10212e';t.fillRect(x,2,56,10);
  t.fillStyle='#99b4bc';t.fillRect(x+1,1,54,2);
  t.fillStyle='#3a515b';t.fillRect(x,8,56,2);
  t.fillStyle='#ffe0a0';for(let k=0;k<10;k++)if(k!==i+3)t.fillRect(x+3+k*5,4,3,3);
  t.fillStyle='#d3916a';t.fillRect(x+9,4,4,4);t.fillRect(x+43,4,4,4);
  t.fillStyle='#304254';t.fillRect(x+8,0,12,1);t.fillRect(x+34,0,12,1);
  t.fillStyle='#83c9c7';t.fillRect(x,8,56,1)
 }
 t.fillStyle='#ff6486';t.fillRect(0,6,2,2);
 t.fillStyle='#fff8b5';t.fillRect(167,6,3,2);
 const c=canvas.getContext('2d')!;
 function paint(){
  let seed=21;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const w=canvas.width=Math.ceil(innerWidth/1.4);canvas.height=130;
  const rect=(x:number,y:number,width:number,height:number,color:string)=>{
   c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),width,height)
  };
  const sky=c.createLinearGradient(0,0,0,108);
  ['#38366400','#605cac42','#a581b692','#efa887','#383652'].forEach((v,i)=>sky.addColorStop(i/4,v));
  c.fillStyle=sky;c.fillRect(0,0,w,130);
  for(let i=0;i<w/5;i++){
   const x=random()*w,y=random()*52+22;
   rect(x,y,4+Math.floor(random()*40),1,'#f6cdac22');
   rect(x+8,y-2,9,2,'#f6cdac15')
  }
  for(let j=0;j<3;j++)for(let x=0;x<w;x++){
   const u=x+j*115;
   const y=63+j*9+Math.sin(u*.031)*7+Math.cos(u*.094)*2+Math.sin(u*.012)*10+random()*2;
   rect(x,y,1,90,['#565b82','#353e61','#222d49'][j])
  }
  for(let x=0;x<w;x+=9){
   const y=79+Math.floor(random()*12+6*Math.sin(x*.063));
   rect(x,y,10,60,'#112134');
   if(random()>.6)rect(x+2,y-3,3,3,'#112134');
   for(let k=0;k<9;k++)if(random()>.52)rect(x+1+k%3*3,y+2+Math.floor(k/3)*4,2,1,random()>.45?'#f4b27c':'#89c6c6')
  }
  // Stepped towers frame the hills, leaving the rail line clear.
  const neon=['#8edbd5','#ecaf80','#f8d39b'];
  function tower(x:number,y:number,width:number,i:number){
   const light=neon[i%3],edge=x+width-4;
   rect(x,y,width,94-y,'#0c1725');rect(x+2,y-3,width-6,4,'#152535');
   rect(x+3,y-5,4,3,'#344455');rect(x+5,y-13,1,10,'#101d28');
   rect(x+5,y-14,1,2,light);rect(x,y,width,1,light);
   rect(edge,y+1,4,93-y,'#293e51');rect(edge,y+3,1,19,light);
   for(let row=y+4;row<91;row+=4)for(let col=x+2;col<edge-2;col+=3){
    rect(col,row,2,2,random()>.74?light:'#273a4a')
   }
   if(width<16)return;
   c.shadowColor=light;c.shadowBlur=4;
   rect(x-1,y+6,11,15,light);c.shadowBlur=0;
   rect(x,y+7,9,13,'#0e1336');
   // An illuminated four-point star, matching the eclipse mark.
   for(let k=-5;k<=5;k++){
    const span=Math.floor(3/(Math.abs(k)+1));
    rect(x+4-span,y+13+k,span*2+1,1,light)
   }
   rect(x+1,y+24,9,1,light);rect(x+1,y+26,6,1,light)
  }
  // Tiny tiled roofs, balconies, one warm upstairs room and its laundry.
  function house(x:number,y:number){
   rect(x,y,24,94-y,'#1b2b3e');
   for(let j=0;j<5;j++)rect(x-2+j*2,y-j,28-j*4,1,j===4?'#b9846b':'#141939');
   for(let j=0;j<3;j++){
    rect(x+2+j*7,y+2,6,5,'#100e29');
    rect(x+3+j*7,y+3,4,3,j===1?'#ffc787':'#545484')
   }
   rect(x-1,y+8,26,2,'#100e29');
   for(let j=0;j<8;j++)rect(x+j*3,y+6,1,2,'#100e29');
   rect(x+19,y-9,1,9,'#151735');rect(x+16,y-8,7,1,'#151735');
   rect(x+19,y-7,18,1,'#221e47');rect(x+26,y-9,1,10,'#221e47');
   rect(x+21,y-6,4,5,'#76b4c0');rect(x+28,y-6,3,4,'#ed9c95')
  }
  for(let x=25;x<w-40;x+=54+Math.floor(random()*23)){
   house(x+15,73+Math.floor(random()*6));
   tower(x,64+Math.floor(random()*12),10+Math.floor(random()*5),Math.floor(random()*3))
  }
  tower(14,52,13,2);tower(-1,34,19,0);
  tower(w-34,58,16,0);tower(w-20,27,21,1);
  if(w>430){tower(w*.37,50,16,1);tower(w*.36-7,62,10,0);tower(w*.87,55,14,2)}
  const ink='#0a111b';
  rect(0,94,w,36,ink);rect(0,94,w,1,'#637888');
  // Scatter little platform lamps beside the track.
  for(let x=52;x<w;x+=167){
   rect(x,78,1,16,ink);rect(x,78,6,1,ink);
   c.shadowColor='#ffb764';c.shadowBlur=4;rect(x+2,79,4,1,'#ffde9a');c.shadowBlur=0
  }
  for(let x=14;x<w;x+=116){
   rect(x,60,2,36,ink);rect(x-6,63,14,2,ink);rect(x-4,68,11,1,ink);
   for(let i=0;i<116;i++){
    const dip=Math.sin(i*Math.PI/116);
    rect(x+i,63+8*dip,1,1,ink);rect(x+i,68+6*dip,1,1,ink)
   }
  }
 }
 paint();window.addEventListener('resize',paint)
}
