export function passport(nodes:HTMLAnchorElement[],progress:()=>{visited:string[],finds:string[]}) {
  const modal=document.querySelector<HTMLDialogElement>('#passport')!;
  const paper=modal.querySelector('canvas')!, c=paper.getContext('2d')!;
  const name=modal.querySelector('input')!,save=modal.querySelector<HTMLButtonElement>('#print-pass')!;
  const status=modal.querySelector<HTMLElement>('#stamp-status')!;
  try{name.value=(localStorage.getItem('moon-traveler')||'').slice(0,20)}catch{}
  const colors=['#91e6ed','#ffcb91','#c6bdff','#91dfbc','#d5e2ec','#ffacac'];
  function draw(){
    const {visited,finds}=progress();
    const labels=nodes.map(n=>n.querySelector('.orbit-label')!.textContent!);
    const text=(s:string,x:number,y:number,size:number,color='#e8eff6',width=860)=>{
      c.fillStyle=color;c.font=size+'px monospace';c.fillText(s,x,y,width)
    };
    c.fillStyle='#0c1729';c.fillRect(0,0,960,1080);
    for(let j=1;j<230;j++){c.fillStyle='#96c9e343';c.fillRect(j*271%960,j*j*31%1080,3,3)}
    c.textAlign='left';
    text('moonunfound.',52,80,42);text('LUNAR PASSPORT',565,77,31,'#90e7e1');
    text(name.value.trim()||'Visitor',52,173,56,'#ffe5b1',590);
    text(visited.length+' / 6',700,173,46);
    c.textAlign='center';
    nodes.forEach((node,i)=>{
      const x=180+(i%3)*300,y=357+Math.floor(i/3)*315;
      const order=visited.indexOf(node.dataset.sceneLink!);
      const tint=order<0?'#53637a':colors[i];
      c.strokeStyle=tint;c.lineWidth=3;c.setLineDash([3,8]);
      c.beginPath();c.arc(x,y,122,0,Math.PI*2);c.stroke();c.setLineDash([]);
      if(order>=0){
        c.imageSmoothingEnabled=false;c.drawImage(node.querySelector('canvas')!,x-114,y-57,228,114);
        text('0'+(order+1),x,y-76,24,tint);
      }else text('·',x,y+10,70,tint);
      text(labels[i],x,y+88,27,tint);
    });
    c.textAlign='left';
    const extras=[finds.includes('moon')?'✦ Moon':'◇ ???',finds.includes('pixel')?'✦ Pixel':'◇ ???',finds.includes('coffee')?'✦ Coffee':'◇ ???','FM '+finds.filter(f=>f.startsWith('fm')).length+'/6'];
    extras.forEach((s,i)=>text(s,52+i*225,878,29,'#ffdf99'));
    c.fillStyle='#36465b';c.fillRect(52,925,856,2);
    text('Two moons. Infinite worlds.',52,1004,34,'#acceda');
    status.textContent=visited.length===6?'All six stamps collected.':(6-visited.length)+' more to unlock your PNG.';
    paper.setAttribute('aria-label',visited.length+' worlds visited. '+extras.join(' · '));
    save.disabled=visited.length!==6;
  }
  document.querySelectorAll<HTMLButtonElement>('[data-passport]').forEach(button=>button.onclick=()=>{
    draw();modal.showModal();modal.scrollTop=0;
  });
  name.oninput=()=>{try{localStorage.setItem('moon-traveler',name.value)}catch{} draw()};
  save.onclick=()=>{
    const a=document.createElement('a');a.href=paper.toDataURL('image/png');a.download='moonunfound-passport.png';a.click();
  };
}
