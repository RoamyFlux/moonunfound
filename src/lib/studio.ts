// Draw at a fixed pixel scale. Only animate while rain is visible.
export function studio(canvas:HTMLCanvasElement){
 const c=canvas.getContext('2d')!;
 let coffee=true,lamp=true,rain=false,offset=0,selection=0;
 let timer:ReturnType<typeof setInterval>|undefined;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function syncRain(){
   clearInterval(timer);
   if(rain && !canvas.closest('[hidden],.paused') && !document.hidden && !reduced.matches){
     timer=setInterval(()=>{offset=(offset+6)%184;paint(selection)},90)
   }
 }
 const watcher=new MutationObserver(syncRain);
 for(let el:HTMLElement|null=canvas;el;el=el.parentElement)
   watcher.observe(el,{attributes:true,attributeFilter:el===document.body?['class']:['hidden']});
 document.addEventListener('visibilitychange',syncRain);
 reduced.addEventListener('change',syncRain);
 const rect=(x:number,y:number,w:number,h:number,color:string|CanvasGradient)=>{
   c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 };
 function line(x:number,y:number,X:number,Y:number,color:string,size=1){
   const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
   for(let i=0;i<=n;i++)rect(x+(X-x)*i/n,y+(Y-y)*i/n,size,size,color)
 }
 function disc(x:number,y:number,r:number,color:string){
   for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));rect(x-w,y+j,2*w+1,1,color)}
 }
 // A small palette shared by the room, sky and sprites.
 const ink='#101023',night='#1e1b36',slate='#353052',violet='#534875',
 iris='#736699',denim='#454d88',sky='#637cc1',ice='#95cae1',mint='#8bdfcd',
 cream='#fff1ca',gold='#ffc679',rust='#bf6448',peach='#f59666',wine='#763f50',
 wood='#482738',pine='#245161',leaf='#418476';
 const palette:Record<string,string>={i:ink,n:night,s:slate,v:violet,a:iris,b:denim,
  c:ice,m:mint,w:cream,g:gold,r:rust,p:peach,d:wood,f:pine,l:leaf};
 function stamp(x:number,y:number,rows:string[],rim=false){
  if(rim)rows.forEach((row,j)=>[...row].forEach((id,i)=>{
   if(palette[id]&&rows[j-1]?.[i]!=='i')rect(x+i,y+j-1,1,1,ice);
   if(palette[id]&&!palette[row[i-1]])rect(x+i-1,y+j,1,1,iris)
  }));
  rows.forEach((row,j)=>[...row].forEach((id,i)=>{if(palette[id])rect(x+i,y+j,1,1,palette[id])}))
 }
 function star(x:number,y:number,color=cream){rect(x-1,y,3,1,color);rect(x,y-2,1,5,color)}
 function paint(mode:number){
  let seed=27;
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
  rect(0,0,240,160,night);
  for(let i=0;i<12;i++){
   rect(i*20,0,19,126,slate);rect(i*20,0,1,126,violet)
  }
  // A deep window recess, looking across the roofs at dusk.
  rect(76,0,150,111,ink);rect(80,0,142,106,violet);
  c.save();c.beginPath();c.rect(83,0,136,100);c.clip();
  for(const [i,color] of [night,denim,sky,iris,'#ac7797','#ea9380',gold].entries()){
   const y=[0,10,35,48,55,61,67][i];
   rect(83,y,136,100,color);
   if(i)for(let x=83;x<219;x++){
     const edge=Math.round(Math.sin(x*.071+i)*1.7+Math.sin(x*.19+i*.6));
     for(let j=0;j<5;j++)if(j>2||(x+j)%2===0)rect(x,y-5+j+edge,1,1,color)
   }
  }
  for(let i=0;i<48;i++)rect(83+rnd()*136,6+rnd()*42,1,1,i%3?ice:cream);
  star(129,23);star(194,36);star(104,30,ice);
  for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){
   if(x*x+y*y<=144 && (x-5)**2+(y+5)**2>121)rect(164+x,28+y,1,1,cream)
  }
  for(const [x,y,w] of [[90,44,24],[123,54,36],[181,48,36],[140,41,13],[99,49,9]]){
   rect(x,y,w,1,ice);rect(x+4,y-1,w*.4,1,ice);rect(x+10,y+2,w/2,1,ice)
  }
  for(let x=83;x<219;x++){
   rect(x,66+6*Math.sin(x*.081)+2*Math.sin(x*.28)+rnd(),1,40,denim);
   rect(x,76+6*Math.sin(x*.13)+rnd()*3,1,35,slate)
  }
  for(let x=83;x<219;x+=10){
   const y=79+Math.floor(rnd()*12);
   rect(x,y,10,26,night);rect(x+2,y-2,6,2,night);
   for(let k=0;k<6;k++)if(rnd()<.46)rect(x+2+(k%2)*4,y+2+Math.floor(k/2)*4,2,2,k%2?peach:gold)
  }
  for(const side of [-1,1]){
   line(200,42,200+side*6,82,night);
   if(mode===4)for(const r of [4,8,12])for(let j=-6;j<=6;j++)
     rect(200+side*r*Math.cos(j/9),41+r*Math.sin(j/9),1,1,gold)
  }
  for(let j=0;j<4;j++)line(198-j,52+j*7,202+j,52+j*7,night);
  rect(199,40,3,2,mode===4?cream:peach);
  rect(116,50,2,53,ink);rect(110,53,14,2,ink);rect(112,57,10,1,ink);
  for(let x=83;x<219;x++)for(const y of [53,57])rect(x,y+11*Math.abs(Math.sin((x-117)/35)),1,1,ink);
  if(rain){
   rect(83,0,136,100,'#18224955');
   for(let j=0;j<72;j++){
    const x=83+rnd()*136,y=(rnd()*92+offset/2)%92;
    line(x,y,x-1,y+4,'#d6ecff8a')
   }
  }
  c.restore();
  rect(82,11,138,3,night);rect(136,0,4,100,night);rect(139,14,1,86,ice);
  rect(75,99,157,7,ink);rect(75,99,157,2,ice);rect(75,101,157,2,violet);
  // Sloped ceiling, beams and a curtain tied with an old ribbon.
  for(let j=0;j<39;j++){
   rect(0,j,94-j*2,1,ink);rect(0,j,83-j*2,1,wood);rect(83-j*2,j,3,1,wine)
  }
  for(let j=0;j<104;j++){
   const x=204+Math.floor(18*Math.sin(j*.023));
   rect(x,j,42,1,night);rect(x+1,j,4,1,iris);rect(x+5,j,6,1,denim);rect(x+15,j,3,1,slate)
  }
  rect(219,69,21,4,wine);rect(219,69,21,1,peach);
  // Shelf of worn paperbacks, a cassette and a trailing plant.
  rect(0,41,77,4,ink);rect(0,41,77,1,rust);
  for(let j=0;j<8;j++){
   const h=[13,16,16,11,19,17,15,16][j];
   rect(3+j*4,41-h,3,h,[violet,wine,denim,rust][j%4]);rect(3+j*4,43-h,3,1,gold)
  }
  rect(37,32,15,9,ink);rect(38,33,13,5,iris);rect(39,34,11,2,peach);
  disc(41,37,1,ink);disc(48,37,1,ink);
  rect(57,31,14,10,wine);rect(56,30,16,3,rust);
  for(const [x,y,h] of [[56,22,5],[63,18,5],[69,21,9],[73,25,12]]){
   for(let k=0;k<h;k++){
    const u=x+Math.round(Math.sin(k)*2);
    rect(u,y+k*3,1,5,pine);rect(u-(k%2)*3,y+k*3,4,3,k%3?leaf:pine);
    rect(u,y+k*3,2,1,mint)
   }
  }
  // Skate deck and a pair of taped snapshots.
  for(let j=0;j<57;j++){
   const edge=[5,3,2,1,1][Math.min(j,56-j)]||0;
   rect(10+edge,54+j,17-2*edge,1,mode===2?gold:rust);
   rect(12+edge,54+j,13-2*edge,1,ink)
  }
  disc(18,81,5,mint);disc(20,79,4,ink);star(22,79,gold);
  for(const y of [64,100]){
   rect(8,y,21,2,iris);
   for(const x of [7,26])rect(x,y-2,4,6,gold)
  }
  for(const [x,y] of [[34,53],[49,49]]){
   rect(x,y,13,15,cream);rect(x+1,y+1,11,11,denim);
   disc(x+7,y+5,2,gold);line(x+1,y+11,x+5,y+7,night);rect(x+4,y-1,5,3,iris)
  }
  // Reflected window light and the warm patch below the lamp.
  rect(0,116,240,44,ink);rect(0,117,240,34,wood);
  for(let j=0;j<33;j++){
   rect(73-j,117+j,100,1,slate);
   if(lamp){rect(164-j*2,117+j,63+2*j,1,wine);rect(175-j,117+j,43+j,1,rust)}
  }
  for(const y of [126,140,149])rect(0,y,240,1,wood);
  rect(0,151,240,2,wine);
  // CRT, vents, cable and sticker.
  for(let x=16;x<65;x++)rect(x,123+Math.sin(x*.23)*2,1,2,ink);
  rect(40,122,81,5,ink);rect(54,117,52,7,night);
  rect(40,73,76,46,ink);rect(43,70,70,51,ink);
  rect(42,73,72,44,iris);rect(44,71,68,47,iris);
  rect(44,71,68,2,ice);rect(42,73,2,40,ice);
  rect(44,114,68,4,violet);rect(46,75,64,38,slate);
  rect(48,77,60,34,ink);rect(49,78,58,32,'#123142');
  for(let y=80;y<110;y+=3)rect(49,y,58,1,'#193949');
  for(let i=0;i<5;i++)rect(48+i*3,115,2,1,night);
  rect(102,115,4,1,mint);rect(107,74,5,4,gold);
  if(mode===3){
   for(const [x,y] of [[55,83],[57,104],[98,83],[100,104]]){
    line(x,y,78,94,leaf);rect(x-2,y-2,5,5,mint);rect(x-1,y-1,3,3,ink)
   }
   stamp(71,86,['......mm......','...mmmmmmmm...','mmmmmmmmmmmmmm','mmmmmmmmmmmmmm','mmmmmmmmmmmimm','mmmmmmmmmmimmm','mmmmmmmmmimmmm','mmmimmmmimmmmm','.mmmimmimmmmm.','.mmmmimmmmmmm.','..mmmmmmmmmm..','...mmmmmmmm...','.....mmmm.....','......mm......'])
  }else if(mode===4){
   for(let x=51;x<106;x++)rect(x,94+Math.sin(x*.49)*(6+4*Math.sin(x*.13)),1,2,gold)
  }else if(mode===1){
   stamp(64,84,['...........ccccc','.........cc.....cc','.......cc..wwww...cc','......c....wwww.....c','.....c...............c','...ccccccccccccccccccccc','..cgggggggggggggggggggggc','...ccccccccccccccccccccc','......ccccccccccccccc','.........ccccccccc']);
   star(59,90);star(95,97,gold);star(75,102)
  }else{
   for(let j=0;j<8;j++){
    const x=53+[0,3,6,6,3,6,3,0][j],y=81+j*3;
    rect(x,y,5+j%3,1,j%2?gold:mint);rect(x+9,y,[15,21,8,13,6,17,10,4][j],1,ice)
   }
   rect(53,106,3,2,mint)
  }
  // Pixel on the sill.
  stamp(145,83,[
   '...i......i','...ii....ii','...ipi..ipi.....iiiiii',
   '...iiiiiiii..iiiiiiiiiii','..iiiiiiiiiiiiiiiiiiiiiii',
   '..immiiggiiiiiiiiiiiiiiiii','..iiiiiiiiiiiiiiiiiiiiiiii',
   '...iiiiiiiiwiiiiiiiiiiiii','....iiiiiiwwwiiiiiiiiiii',
   '..iiiiiiiiiwiiiiiiiiiiiii','.iiiiissiiiiiiiiiiiiiiiiii',
   '.....iiiiiiiiiiissssssiiii','...iiiiiiiiiiiiiiiiiiiiii',
   '..iiiiiiiiiiiiiiiiiiiiii','.iiiiiiiiiiiiiiiiiiiiii','iiiiiiiiiiiiiiiiiiiiii'],true)
  if(mode===3){rect(148,88,2,2,mint);rect(152,88,2,2,gold)}
  // A pair of taped-up train tickets and two drawing pencils by the tablet.
  rect(187,133,22,11,wood);rect(186,132,22,10,'#e8ad75');
  rect(188,134,17,1,wine);rect(188,136,6,2,wine);rect(196,136,5,1,rust);
  for(let j=0;j<4;j++)rect(203,132+j*3,1,1,wine);
  rect(191,138,23,10,wood);rect(190,137,23,9,cream);
  rect(191,138,21,1,leaf);rect(192,140,8,2,pine);rect(192,143,4,1,slate);
  for(let j=0;j<4;j++)rect(205+j*2,140,1,4,slate);
  line(208,133,225,126,wine,2);line(208,133,225,126,gold);
  line(213,135,230,128,ink,2);line(213,135,230,128,mint);
  rect(224,126,2,1,ink);rect(230,128,2,1,ink);
  // Enamel lamp.
  line(209,119,219,99,ink,4);line(219,99,198,81,ink,4);
  line(210,119,220,99,rust);line(220,99,199,81,peach);
  disc(220,100,3,ink);disc(220,100,1,gold);
  rect(199,118,23,4,ink);rect(201,117,18,2,rust);
  if(lamp)for(let j=0;j<26;j++)rect(179-j,91+j,23+j,1,'#ffac4533');
  for(let j=0;j<11;j++){
   rect(187-j,80+j,8+2*j,1,ink);rect(188-j,80+j,6+2*j,1,j<8?rust:wine);
   rect(188-j,80+j,3,1,lamp?gold:peach)
  }
  rect(177,91,28,2,lamp?cream:violet);
  rect(44,130,68,15,ink);
  for(let y=0;y<4;y++)for(let x=0;x<13;x++)rect(46+x*5,131+y*3,4,2,x%5?iris:ice);
  rect(65,140,23,2,ice);
  rect(124,121,54,26,ink);rect(125,121,52,1,mode===1?mint:iris);
  rect(131,124,44,20,slate);for(let j=0;j<4;j++)rect(126,125+4*j,3,2,iris);
  // Leave a tiny unfinished eclipse on the pen display.
  disc(147,134,6,iris);disc(149,132,5,slate);
  disc(154,132,5,ice);disc(152,134,4,slate);star(150,133,cream);
  rect(136,127,2,2,mint);rect(165,139,2,2,gold);
  line(143,146,170,125,ink,2);line(143,145,170,124,cream);
  rect(16,142,23,3,ink);rect(18,141,19,2,rust);
  stamp(19,127,['gggggggggggggg','gddddddddddddg','wwwwwwwwwwggggggg','wwwwwwwwwwgggg..gg','wwwwwiiwwwgggg..gg','wwwwiiwwwwgggg..gg','wwwwiiwwwwgggg..gg','wwwwwiiiwwggggggg','wwwwwwwwwwgggg','wwwwwwwwwwgggg','.gggggggggggg.','..pppppppppp..','..rrrrrrrrrr..']);
  if(coffee){
   for(let j=0;j<2;j++)for(let k=0;k<8;k++)rect(23+j*5+Math.sin(k*.8),124-k-j*2,1,1,cream)
  }else rect(20,128,12,1,peach)
 }
 return (mode:number,action?:string)=>{
  if(action==='coffee')coffee=!coffee;
  if(action==='lamp')lamp=!lamp;
  if(action==='rain')rain=!rain;
  selection=mode;syncRain();paint(mode);return {lamp,rain,coffee}
 }
}
