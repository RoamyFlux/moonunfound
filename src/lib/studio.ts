// Draw at a fixed pixel scale, and pause the bay when it leaves the viewport.
export function studio(canvas:HTMLCanvasElement){
 const c=canvas.getContext('2d')!;
 let awake=false,inView=true,train=121;
 let coffee=true,lamp=true,rain=false,offset=0,selection=0;
 let timer:ReturnType<typeof setInterval>|undefined;
 function syncRain(){
   clearInterval(timer);
   if(inView && !canvas.closest('[hidden],.paused') && !document.hidden && !document.querySelector('dialog[open]')){
     timer=setInterval(()=>{
       offset=(offset+6)%184;
       train+=rain?1:2;
       if(train>320)train=45;
       if(rain||train<224)paint(selection);
     },rain?90:180)
   }
 }
 const watcher=new MutationObserver(syncRain);
 for(let el:HTMLElement|null=canvas;el;el=el.parentElement)
   watcher.observe(el,{attributes:true,attributeFilter:el===document.body?['class']:['hidden']});
 document.querySelectorAll('dialog').forEach(d=>watcher.observe(d,{attributes:true,attributeFilter:['open']}));
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncRain()}).observe(canvas);
 document.addEventListener('visibilitychange',syncRain);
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
 const ink='#0a111d',night='#121e2d',slate='#213344',violet='#394853',
 iris='#57687b',denim='#324b65',ice='#a4cbd3',mint='#85c7ba',
 cream='#ffedc2',gold='#ddad70',rust='#915d43',peach='#d3895f',wine='#583d38',
 wood='#302632',pine='#1c3d42',leaf='#36675d';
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
  // A single plaster wall washed by blue light from the bay.
  for(let x=0;x<80;x++)rect(x,0,1,117,'#7591ae'+Math.round(7+x*.31).toString(16).padStart(2,'0'));
  rect(76,0,150,111,ink);rect(80,0,142,106,violet);
  c.save();c.beginPath();c.rect(83,0,136,100);c.clip();
  const phase=document.body?.dataset.phase;
  const blueHour=phase==='dawn'?['#293457','#3d5072','#606885','#917e8c','#b8918c','#d9a28a','#ffb886','#ffd294','#ffe4b0']:
   phase==='day'?['#193750','#24536b','#2e6b83','#438298','#5797ac','#71acbc','#8cbcc3','#adced1','#c8d8ca']:
   phase==='night'?['#080f24','#0e1731','#14213e','#192b4b','#1c3657','#274863','#335670','#48627b','#6a7891']:
   ['#102036','#162d49','#1b3d5a','#254e69','#345c76','#486c80','#6a818f','#9a9392','#c5a18d'];
  for(let j=0;j<9;j++){
   const y=[0,10,20,30,38,45,51,55,58][j];
   rect(83,y,136,64-y,blueHour[j]);
   if(j)for(let x=83;x<219;x++)rect(x,y-1,1,1,x%2?blueHour[j]+'66':blueHour[j]+'aa')
  }
  for(let i=0;i<(phase==='day'?0:29);i++)rect(83+rnd()*136,3+rnd()*40,1,1,i%4?'#afddf39c':cream);
  star(130,27,ice);star(192,15);
  for(const r of [28,21,16,12])disc(164,26,r,'#a2e7fc0b');
  for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){
   if(x*x+y*y<=81 && (phase==='day'||phase==='dawn'||(x-4)**2+(y+4)**2>73))rect(164+x,26+y,1,1,'#fff7da')
  }
  for(const [x,y,w] of [[89,35,26],[109,47,36],[182,43,29],[145,39,13],[99,50,9]]){
   rect(x,y,w,1,'#ecdaef32');rect(x+5,y-1,w*.4,1,'#ecdaef22');rect(x+10,y+2,w/2,1,'#ffdcb929')
  }
  line(141,19,151,14,'#bdefff55');rect(151,14,2,1,cream);
  // Layered headlands, the last train on the far shore and its reflection.
  for(let x=83;x<219;x++){
   const y=Math.round(58-10*Math.abs(Math.sin(x*.064+1))-3*Math.sin(x*.18)+rnd());
   rect(x,y,1,68-y,'#375269');
   const near=Math.round(62-9*Math.abs(Math.sin(x*.05))+rnd()*2);
   rect(x,near,1,69-near,'#20384b');
   if(rnd()<.32)rect(x,64+rnd()*3,1,1,gold)
  }
  rect(83,68,136,31,'#244359');
  for(let i=0;i<100;i++)rect(83+rnd()*134,68+rnd()*24,1+rnd()*5,1,i%3?'#172f4566':'#88b3c942');
  for(let i=0;i<21;i++)rect(158+rnd()*10,68+rnd()*19,1+rnd()*4,1,i%4?'#b7cfdf6a':'#f3ce9799');
  for(let i=0;i<3;i++){
   const x=train+i*13;
   rect(x,64,12,4,slate);rect(x,64,12,1,ice);
   for(let j=1;j<11;j+=3){
    rect(x+j,65,2,2,cream);rect(x+j,70+(i+j)%2,2,1,'#ffcf844d');
   }
   rect(x,67,12,1,rust);
  }
  rect(train+38,66,2,1,gold);rect(train,66,1,1,peach);
  for(let x=83;x<219;x+=8){
   const y=82+Math.floor(rnd()*10)-Math.round(Math.abs(x-154)*.13);
   rect(x,y,8,26,night);rect(x+1,y-2,5,2,night);
   for(let k=0;k<4;k++)if(rnd()<.26)rect(x+1+(k%2)*4,y+2+Math.floor(k/2)*4,2,1,k%2?peach:gold)
  }
  for(const side of [-1,1]){
   line(200,42,200+side*6,82,night);
   if(mode===4)for(const r of [4,8,12])for(let j=-6;j<=6;j++)
     rect(200+side*r*Math.cos(j/9),41+r*Math.sin(j/9),1,1,gold)
  }
  for(let j=0;j<4;j++)line(198-j,52+j*7,202+j,52+j*7,night);
  rect(199,40,3,2,mode===4?cream:peach);
  rect(105,45,2,53,ink);rect(100,49,12,1,ink);rect(102,53,8,1,ink);
  for(let x=83;x<137;x++)for(const y of [49,52])rect(x,y+Math.abs(x-106)*.28,1,1,night);
  if(rain){
   rect(83,0,136,100,'#18224955');
   for(let j=0;j<72;j++){
    const x=83+rnd()*136,y=(rnd()*92+offset/2)%92;
    line(x,y,x-1,y+4,'#d6ecff8a')
   }
  }
  c.restore();
  rect(136,0,3,100,night);rect(139,0,1,99,'#7fa1b3');
  rect(75,99,157,7,ink);rect(75,99,157,1,'#89adbc');rect(75,100,157,2,slate);
  // Dark rafters and a loose linen curtain.
  for(let j=0;j<30;j++){
   rect(0,j,81-j*2,1,ink);rect(0,j,72-j*2,1,'#251f29');rect(72-j*2,j,2,1,wine)
  }
  for(let j=0;j<117;j++){
   const x=207+Math.floor(11*Math.sin(j*.021));
   rect(x,j,35,1,night);rect(x,j,1,1,'#8294a3');rect(x+1,j,3,1,'#465969');
   rect(x+4,j,6,1,'#2c4051');rect(x+11,j,3,1,slate);rect(x+18,j,6,1,ink)
  }
  // Shelf of worn paperbacks, a cassette and a trailing plant.
  rect(0,41,77,4,ink);rect(0,41,77,1,rust);
  for(let j=0;j<8;j++){
   const h=[13,16,16,11,19,17,15,16][j];
   rect(3+j*4,41-h,3,h,[violet,wine,denim,rust][j%4]);rect(3+j*4,44-h,2,1,iris)
  }
  rect(37,32,15,9,ink);rect(38,33,13,5,iris);rect(39,34,11,2,peach);
  disc(41,37,1,ink);disc(48,37,1,ink);
  rect(57,31,14,10,wine);rect(56,30,16,3,rust);
  for(const [x,y,h] of [[56,22,5],[63,18,5],[69,21,9],[73,25,12]]){
   for(let k=0;k<h;k++){
    const u=x+Math.round(Math.sin(k)*2);
    rect(u,y+k*3,1,5,pine);rect(u-(k%2)*3,y+k*3,4,3,k%3?leaf:pine);
    rect(u,y+k*3,2,1,k%2?leaf:mint)
   }
  }
  // Skate deck and a pair of taped snapshots.
  for(let j=0;j<57;j++){
   const edge=[5,3,2,1,1][Math.min(j,56-j)]||0;
   rect(10+edge,54+j,17-2*edge,1,mode===2?gold:violet);
   rect(12+edge,54+j,13-2*edge,1,ink)
  }
  disc(18,81,5,mint);disc(20,79,4,ink);star(22,79,gold);
  for(const y of [64,100]){
   rect(8,y,21,2,iris);
   for(const x of [7,26])rect(x,y-2,4,6,mode===2?gold:iris)
  }
  // A taped landscape print and the tiny instant photo beside it.
  rect(34,50,20,15,'#aea591');rect(35,51,18,12,denim);disc(47,55,2,cream);
  for(let i=0;i<18;i++)rect(35+i,61-Math.abs(i-9)*.35,1,2+Math.abs(i-9)*.35,night);
  rect(41,49,7,2,iris);
  rect(57,55,10,12,'#817b72');rect(58,56,8,8,slate);star(62,60,gold);rect(60,54,4,2,violet);
  // A walnut desk with a cool reflection and a soft pool of lamplight.
  rect(0,116,240,44,ink);rect(0,117,240,34,wood);
  for(let j=0;j<33;j++)rect(73-j,117+j,98,1,'#38445588');
  if(lamp)for(let r=76;r>0;r-=5){
   const b=Math.floor(r*.34);
   for(let y=-b;y<=b;y++){
    const width=Math.sqrt(b*b-y*y)/.34;
    rect(185-width,y+128,width*2,1,'#ff9a4017')
   }
  }
  for(let i=0;i<50;i++)rect(rnd()*240,118+rnd()*32,3+rnd()*20,1,'#120f182e');
  for(const y of [126,140,149])rect(0,y,240,1,'#140f1e70');
  rect(0,151,240,1,wine);
  // Low black monitor, tinted metal foot, terminal over a mountain wallpaper.
  for(let x=16;x<75;x++)rect(x,122+Math.sin(x*.17)*2,1,1,ink);
  rect(71,109,12,14,ink);rect(72,111,2,12,violet);
  rect(58,122,38,3,ink);rect(58,122,38,1,iris);
  rect(37,69,81,45,ink);rect(38,68,79,1,iris);
  rect(39,71,77,39,denim);rect(39,71,77,2,slate);
  rect(39,84,77,26,'#567888');rect(39,89,77,21,'#8e8987');
  disc(100,83,4,cream);
  for(let x=39;x<116;x++){
   const y=94+Math.floor(4*Math.sin(x*.16)+Math.sin(x*.6));
   rect(x,y,1,110-y,slate);
   rect(x,y+4,1,106-y,night)
  }
  rect(46,76,44,31,'#0a1926ed');rect(46,76,44,3,slate);
  for(let i=0;i<3;i++)rect(48+i*2,77,1,1,[peach,gold,mint][i]);
  rect(107,112,2,1,mint);
  if(mode===3||mode===4||mode===1)rect(46,79,62,30,'#0c1d2c');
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
   rect(53,105,3,1,mint)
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
  if(awake){rect(148,88,2,2,mint);rect(152,88,2,2,gold)}
  else{
   rect(148,88,2,2,ink);rect(152,88,2,2,ink);
   rect(148,89,2,1,iris);rect(152,89,2,1,iris);
   stamp(141,80,['www','..w','.w.','w..','www'])
  }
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
  if(lamp){
   for(let r=32;r>=5;r-=3)disc(191,96,r,'#ffb8520c');
   for(let j=0;j<26;j++)rect(180-j*.85,92+j,22+j*1.4,1,'#ffbf6422')
  }
  for(let j=0;j<11;j++){
   rect(187-j,80+j,8+2*j,1,ink);rect(188-j,80+j,6+2*j,1,j<8?slate:ink);
   rect(188-j,80+j,3,1,lamp?gold:iris)
  }
  rect(177,91,28,2,lamp?cream:violet);
  rect(44,130,68,15,ink);
  for(let y=0;y<4;y++)for(let x=0;x<13;x++)rect(46+x*5,131+y*3,4,2,x%5?violet:iris);
  rect(65,140,23,2,iris);rect(46,131,4,2,rust);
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
 if(document.body)new MutationObserver(()=>paint(selection)).observe(document.body,{attributes:true,attributeFilter:['data-phase']});
 return (mode:number,action?:string)=>{
  if(action==='pixel')awake=!awake;
  if(action==='coffee')coffee=!coffee;
  if(action==='lamp')lamp=!lamp;
  if(action==='rain')rain=!rain;
  selection=mode;syncRain();paint(mode);return {lamp,rain,coffee,awake}
 }
}
