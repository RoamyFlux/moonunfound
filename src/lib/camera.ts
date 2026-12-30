type Print={image:string,label:string};
const key='moon.film.v1';
const surface=(w:number,h:number)=>{
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 return canvas.getContext('2d')!;
};
export function initCamera(nodes:HTMLAnchorElement[]){
 const get=<T extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<T>(q)!;
 const dialog=get<HTMLDialogElement>('#camera'),train=get<HTMLDialogElement>('#carriage');
 const lens=get<HTMLSelectElement>('#lens'),note=get('#film-note');
 const view=dialog.querySelector('canvas')!.getContext('2d')!;
 const raw=surface(768,512),small=surface(192,128);
 const labels=nodes.map(n=>n.querySelector('.orbit-label')!.textContent!);
 const subjects=['Orbit',...labels,'Studio','Last Train'];
 subjects.forEach((s,i)=>lens.add(new Option(s,String(i))));
 const roll:Print[]=[];
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'[]');
  if(Array.isArray(saved))roll.push(...saved.filter(p=>typeof p?.label==='string'&&typeof p.image==='string'&&p.image.startsWith('data:image/jpeg;base64,')).slice(0,12));
 }catch{}
 let film=0,event='',expires=0,label='';
 document.addEventListener('sky-photo',e=>{
  event=(e as CustomEvent<string>).detail;expires=Date.now()+45000;
 });
 const filters=Array.from(dialog.querySelectorAll('button[data-film]'));
 const coords=[[394,228],[176,159],[559,178],[630,362],[345,95],[248,356],[425,381]];
 function compose(){
  const n=lens.selectedIndex;
  const at=new Date();
  const sky=n<7&&at.getTime()<expires?event:'';
  raw.imageSmoothingEnabled=false;
  raw.fillStyle='#070e20';raw.fillRect(0,0,768,512);
  if(n>=7){
   raw.drawImage(get<HTMLCanvasElement>(n===7?'#studio':train.open?'#carriage canvas':'#rail'),0,0,768,512);
  }else{
   for(const layer of ['#galaxy','#aurora','#dust']){
    const canvas=get<HTMLCanvasElement>(layer);
    raw.globalAlpha=layer==='#dust'?1:.65;
    if(canvas.width&&canvas.height)raw.drawImage(canvas,0,0,768,512);
   }
   raw.globalAlpha=1;
   const glow=raw.createRadialGradient(388,240,18,388,240,355);
   glow.addColorStop(0,'#8beaff48');glow.addColorStop(1,'#5c4ae000');
   raw.fillStyle=glow;raw.fillRect(0,0,768,512);
   for(let i=0;i<390;i++){
    raw.fillStyle=i%5?'#c3edff92':'#fff1d6';
    raw.fillRect(i*719%768,i*i*127%503,2,2);
   }
   if(!n){
    raw.fillStyle='#fff5ce';raw.beginPath();raw.arc(394,228,39,0,7);raw.fill();
    raw.fillStyle='#11213c';raw.beginPath();raw.arc(385,222,38,0,7);raw.fill();
   }
   nodes.forEach((node,i)=>{
    if(n&&i!==n-1)return;
    const [x,y]=n?[384,237]:coords[i+1],r=n?177:[44,83,42,32,66,53][i];
    raw.drawImage(node.querySelector('canvas')!,x-2*r,y-r,4*r,2*r);
   });
   if(sky==='Transit'){
    raw.fillStyle='#05091be8';raw.beginPath();raw.arc(346,218,n?166:37,0,7);raw.fill();
   }else if(sky==='Satellite'){
    raw.fillStyle='#8cb4ec';raw.fillRect(551,75,65,4);raw.fillRect(550,67,24,19);raw.fillRect(595,67,24,19);
    raw.fillStyle='#ffd493';raw.fillRect(578,66,13,22);
   }else if(sky==='Pixel'){
    raw.strokeStyle='#c2e8ff';raw.beginPath();
    for(const [x,y] of [[535,70],[537,37],[556,53],[590,53],[612,37],[615,70],[573,93],[535,70]]){
     raw.lineTo(x,y);raw.fillStyle='#fffade';raw.fillRect(x-2,y-2,5,5)
    }raw.stroke();
   }else if(sky){
    for(let j=0;j<(sky==='Comet'?1:6);j++){
     const x=458+j*44,y=110+j*37%89;
     const tail=raw.createLinearGradient(x,y,x+160,y-80);
     tail.addColorStop(0,'#c2ffff');tail.addColorStop(1,'#96edff00');
     raw.strokeStyle=tail;raw.lineWidth=sky==='Comet'?5:2;raw.beginPath();raw.moveTo(x,y);raw.lineTo(x+160,y-80);raw.stroke();
    }
   }
  }
  view.imageSmoothingEnabled=false;
  if(film===1){
   small.drawImage(raw.canvas,0,0,192,128);view.drawImage(small.canvas,0,0,768,512);
  }else view.drawImage(raw.canvas,0,0);
  if(film>=2){
   const frame=view.getImageData(0,0,768,512),d=frame.data;
   for(let i=0;i<d.length;i+=4){
    if(film===2)d[i]=d[i+1]=d[i+2]=.27*d[i]+.65*d[i+1]+.08*d[i+2];
    else{
     const grain=Math.random()*16-8;
     d[i]=d[i]*1.04+22+grain;d[i+1]=d[i+1]*.94+12+grain;d[i+2]=d[i+2]*.75+25+grain;
    }
   }
   view.putImageData(frame,0,0);
  }
  const xy=n>=7?(n===7?'057 / 087':'KM '+(Number(get<HTMLInputElement>('#track').value)*.042).toFixed(1)):coords[n].join(' / ');
  label=[subjects[n],sky,xy,at.toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})].filter(Boolean).join(' · ');
  view.fillStyle='#071225ee';view.fillRect(0,464,768,48);
  view.fillStyle='#f6dfac';view.font='18px monospace';view.fillText(label,20,495,661);
  // Roamy's saucer signature, printed on the margin of each frame.
  view.save();view.translate(689,474);view.rotate(-.1);
  view.strokeStyle='#c4e8eb';view.lineWidth=1.6;view.lineCap='round';
  view.stroke(new Path2D('M0 18Q5 11 1 15L7 12M8 16Q8 11 12 12Q15 15 10 18Q7 18 8 16M21 12Q18 10 16 16Q15 21 22 13L21 18L25 13L24 18Q30 7 28 17Q33 9 32 18M35 13Q34 21 40 13Q39 26 33 23L42 18M42 7Q50 2 60 7Q50 11 42 7M46 5Q51 -3 56 5'));
  view.fillStyle='#8df9ef';view.fillRect(45,12,4,4);view.fillStyle='#ffda7b';view.fillRect(53,12,4,4);
  view.restore();
  view.canvas.setAttribute('aria-label',label);
  note.textContent='Frame '+(roll.length+1)+' / 12 · Saved in this browser';
  if(roll.length===12)note.textContent='Roll full. Remove a photo to make room.';
  get<HTMLButtonElement>('#snap').disabled=roll.length>=12;
 }
 filters.forEach((b,i)=>b.addEventListener('click',()=>{
  film=i;filters.forEach(f=>f.setAttribute('aria-pressed',String(f===b)));compose();
 }));
 lens.onchange=compose;
 function store(){
  try{localStorage.setItem(key,JSON.stringify(roll));return true}catch{return false}
 }
 function gallery(){
  get('#finder').hidden=true;get('#album-view').hidden=false;
  const prints=get('#prints');prints.replaceChildren();
  note.textContent=roll.length?roll.length+' / 12 frames':'Your first photo will appear here.';
  roll.forEach((p,i)=>{
   const item=document.createElement('figure'),img=new Image(),save=document.createElement('a'),remove=document.createElement('button');
   img.src=p.image;img.alt=p.label;save.href=p.image;save.download='moonunfound-'+(roll.length-i)+'.jpg';save.textContent='Save JPG ↓';
   remove.textContent='Remove';
   remove.onclick=()=>{
    if(remove.textContent==='Remove'){remove.textContent='Confirm removal';return}
    roll.splice(i,1);const persisted=store();gallery();
    if(!persisted)note.textContent='Storage unavailable. Changes apply to this tab only.';
   };
   item.append(img,save,remove);prints.append(item);
  });
  get('#resume-camera').focus();
 }
 get('#snap').onclick=()=>{
  if(roll.length>=12)return;
  roll.unshift({image:view.canvas.toDataURL('image/jpeg',.9),label});
  const persisted=store();gallery();
  note.textContent=persisted?'Photo saved · '+roll.length+' / 12':'Session only. Save the JPG before leaving.';
 };
 get('#album').onclick=gallery;
 function finder(){
  get('#finder').hidden=false;get('#album-view').hidden=true;compose();
 }
 get('#resume-camera').onclick=()=>{finder();lens.focus()};
 function open(){
  const scene=document.body.classList.contains('immersive')?'home':document.body.dataset.atmosphere;
  lens.options[7].disabled=scene!=='about';
  lens.options[8].disabled=scene!=='now';
  lens.selectedIndex=scene==='now'?8:scene==='about'?7:scene==='home'?0:nodes.findIndex(n=>n.dataset.sceneLink===scene)+1;
  finder();dialog.showModal();
 }
 document.querySelectorAll<HTMLButtonElement>('[data-camera]').forEach(b=>b.onclick=open);
 document.addEventListener('keydown',e=>{
  if(e.key==='c'&&!e.metaKey&&!e.altKey&&!e.ctrlKey&&!e.repeat&&!document.querySelector('dialog[open],body.in-flight,body.cutting')&&!(e.target instanceof HTMLInputElement))open();
 });
}
