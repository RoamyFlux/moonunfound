// The collision seeds a star field. Each world then gathers its own pixels.
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>clamp(x)**2*(3-2*clamp(x));
const tau=Math.PI*2;
const cyan='#75faff',gold='#ffda7a';
const colors=[cyan,'#ffbd85','#c3a6ff','#80fcd6','#d5eaff','#ff9c98'];
const formationSeconds=1.35;
const order=[4,0,3,1,5,2];
// Normalized centers and diameters in units of the shorter viewport edge.
const wide=[[.63,.18,.085],[.24,.24,.145],[.21,.65,.29],[.85,.33,.125],[.43,.14,.058],[.73,.72,.21]];
const tall=[[.82,.38,.1],[.23,.2,.18],[.28,.72,.29],[.73,.16,.14],[.12,.48,.069],[.78,.64,.2]];

export function initOrigin(nodes:HTMLAnchorElement[]){
  const dialog=document.querySelector<HTMLDialogElement>('#origin')!;
  const canvas=dialog.querySelector('canvas')!;
  const sign=dialog.querySelector<HTMLElement>('.origin-sign')!;
  const replay=document.querySelector<HTMLButtonElement>('#replay-origin')!;
  const root=document.documentElement;
  const ctx=canvas.getContext('2d');
  if(!ctx||!dialog.showModal){root.classList.remove('prelude');return}
  const c=ctx;
  const surfaces=nodes.map(n=>n.querySelector('canvas')!);
  let frame=0;
  function finish(){
    cancelAnimationFrame(frame);
    if(!dialog.open)return;
    dialog.close();
    canvas.width=canvas.height=1;
    try{localStorage.setItem('moonunfound-origin','seen')}catch{}
  }
  dialog.querySelector('button')!.onclick=finish;
  dialog.oncancel=finish;
  window.addEventListener('hashchange',finish);
  window.addEventListener('pagehide',finish);
  function preferences(){
    replay.hidden=document.body.classList.contains('paused');
    if(replay.hidden)finish();
  }
  preferences();
  new MutationObserver(preferences).observe(document.body,{attributes:true,attributeFilter:['class']});
  function play(){
    if(dialog.open||replay.hidden)return;
    const settings=replay.closest('details')!;
    if(settings.open){settings.open=false;settings.querySelector('summary')!.focus()}
    dialog.style.opacity='1';
    sign.style.opacity='0';
    dialog.showModal();
    let seed=2712;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    const stars=Array.from({length:1300},(_,i)=>({
      angle:rand()*tau,dist:Math.sqrt(rand()),speed:rand(),phase:rand()*tau,
      color:[cyan,gold,'#9ba5ff','#fff9ef','#b5e3ff'][i%5]
    }));
    // The spiral density and the direction of each fragment never change.
    const density=stars.map(p=>(.5+.5*Math.cos(p.angle*3))*(1-ease((p.dist-.6)/.4)));
    const fragments=stars.slice(0,96).map(p=>({dx:Math.cos(p.angle),dy:Math.sin(p.angle)}));
    let elapsed=0,last=0;
    const end=order.length*formationSeconds+1.6;
    function draw(now:number){
      if(!dialog.open)return;
      if(last && now-last<30){frame=requestAnimationFrame(draw);return}
      if(last)elapsed+=Math.min(.1,(now-last)/1000);
      last=now;
      const t=elapsed-1.85;
      if(t>end+1.5){finish();return}
      const scale=Math.max(1.5,Math.max(innerWidth,innerHeight)/840);
      const w=Math.round(innerWidth/scale),h=Math.round(innerHeight/scale);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;c.imageSmoothingEnabled=false}
      const x=w/2,y=h*.47,s=Math.min(w,h),far=Math.hypot(w,h)*.57;
      const settle=ease((t-end)/1.35);
      dialog.style.opacity=String(1-ease((settle-.32)/.68));
      // Drive the original SVG from the same clock as the blast, even after a tab switch.
      sign.style.opacity=String(ease((t-.38)/.45)*(1-settle));
      const phase=(name:string,value:number)=>sign.style.setProperty('--'+name,value.toFixed(4));
      phase('left',ease((t-.42)/1.65));
      phase('right',ease((t-.84)/1.65));
      phase('star',ease((t-2.12)/.56));
      phase('flare',.64*Math.exp(-(((t-2.67)/.2)**2)));
      phase('blue',ease((t-2.5)/.78));
      phase('amber',ease((t-2.73)/.78));
      phase('name',Math.floor(ease((t-3.2)/1.18)*12)/12);
      c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);
      let ink='#000';
      function glow(a:number,b:number,r:number,color:string,opacity:number){
        if(opacity<=0||a+r<=0||b+r<=0||a-r>=w||b-r>=h)return;
        ink='';
        const light=c.createRadialGradient(a,b,0,a,b,r);
        light.addColorStop(0,color);light.addColorStop(1,'transparent');
        c.globalAlpha=clamp(opacity);c.fillStyle=light;c.fillRect(a-r,b-r,r*2,r*2);
      }
      function dot(a:number,b:number,size:number,color:string,opacity:number){
        if(opacity<=0)return;
        const left=Math.round(a-size/2),top=Math.round(b-size/2);
        if(left>=w||top>=h||left+size<=0||top+size<=0)return;
        if(ink!==color){ink=color;c.fillStyle=color}
        c.globalAlpha=clamp(opacity);
        c.fillRect(left,top,size,size);
      }
      // Two tilted shells cross in perspective, then cool into a belt of debris.
      function shell(time:number,tilt:number,color:string){
        if(time<0||time>3.2)return;
        const r=far*(1-Math.exp(-time*1.38));
        const cos=Math.cos(tilt),sin=Math.sin(tilt),alpha=1-ease(time/3.2);
        for(let j=0;j<860;j++){
          const p=stars[j],a=j*tau/860+time*.18;
          const radius=r*(1+.027*Math.sin(a*5+time*2)+p.speed*time*.055);
          const depth=1/(1+.32*Math.sin(a));
          const u=Math.cos(a)*radius*depth,v=Math.sin(a)*radius*.34*depth;
          dot(x+cos*u-sin*v,y+sin*u+cos*v,depth>1.2?2:1,color,alpha*(.24+.5*p.speed));
        }
      }
      if(t<0){
        for(const side of [-1,1]){
          const color=side<0?cyan:gold;
          for(let j=22;j>=0;j--){
            const k=clamp((-t+j*.009)/1.5),r=s*.26*k,angle=k*5.5;
            const a=x+side*r*Math.cos(angle),b=y+side*r*.55*Math.sin(angle);
            const alpha=ease((1-k)*5)*(1-j/23);
            if(!j)glow(a,b,s*.095,color,alpha*.36);
            dot(a,b,j?2:4,color,alpha);
          }
        }
      }else{
        const pulse=Math.exp(-t*3.7),spread=1-Math.exp(-t*3.4);
        glow(x,y,far,'#17214b',spread);
        glow(x,y,s*.49,'#176084',.37*spread);
        glow(x,y,s*.7,'#7aefff',pulse);
        glow(x,y,s*.25,'#fffbee',pulse);
        c.globalCompositeOperation='lighter';
        shell(t,-.31,cyan);
        shell(t-.17,.39,gold);
        // A broken spiral with a dense inner edge and a diffuse outer rim.
        for(let i=0;i<950;i++){
          const p=stars[i],angle=p.angle+t*.09+p.dist*3.2;
          const radius=s*(.18+.63*p.dist)*(1-Math.exp(-t*(2+p.speed)));
          const u=radius*Math.cos(angle),v=radius*.33*Math.sin(angle)+(p.speed-.5)*s*.115;
          const a=x+u*.94+v*.34,b=y-u*.34+v*.94;

          if(i%24===0)glow(a,b,s*.17,i%48?cyan:'#946aff',.085*density[i]*spread);
          dot(a,b,1,i%9?'#94caff':gold,density[i]*.68*spread);
        }
        for(const p of stars){
          const a=p.angle+.16*spread+p.speed*t*.003;
          const r=far*p.dist*(1-Math.exp(-t*(1.6+p.speed*3.3)));
          const u=Math.cos(a),v=Math.sin(a);
          const alpha=(.48+.33*Math.sin(t*1.4+p.phase))*(.4+p.speed*.6);
          dot(x+u*r,y+v*r,p.speed>.976?2:1,p.color,alpha+pulse);
          if(t<1.35)for(let j=1;j<7;j++){
            const d=r*(1-j*pulse*.08);
            dot(x+u*d,y+v*d,1,p.color,(1-j/7)*pulse);
          }
        }
        // Fast foreground fragments leave long, stepped pixel trails.
        if(t<2.4)for(let j=0;j<96;j++){
          const p=stars[j],age=Math.max(0,t-.28*p.speed);
          const r=far*age*(.55+1.65*p.dist);
          if(!age||r>far*1.3)continue;
          const {dx,dy}=fragments[j],fade=1-ease(age/1.85);
          for(let k=0;k<13;k++){
            const d=r*(1-.018*k);
            dot(x+d*dx,y+d*dy,k<2?2:1,p.color,(1-k/13)*fade);
          }
        }
        c.globalCompositeOperation='source-over';
        if(t<1.7){
          const r=far*(1-Math.exp(-t*1.42)),fade=1-ease(t/1.7);
          for(let j=0;j<720;j++){
            const a=j*tau/720;
            dot(x+r*Math.cos(a),y+r*Math.sin(a),2,cyan,fade);
          }
          c.globalAlpha=pulse;ink='#fff8dc';c.fillStyle=ink;
          c.fillRect(0,Math.round(y),w,2);c.fillRect(Math.round(x),y-s*.3,2,s*.6);
        }
        for(const [index,id] of order.entries()){
          const k=clamp((t-.85-index*formationSeconds)/formationSeconds);
          if(!k)break;
          const [u,v,size]=(w/h>1.1?wide:tall)[id];
          let a=w*u,b=h*v,d=size*s;
          if(settle){
            const rect=surfaces[id].parentElement!.getBoundingClientRect();
            if(rect.width&&rect.top<h*scale&&rect.bottom>0){
              a+=((rect.left+rect.width/2)/scale-a)*settle;
              b+=((rect.top+rect.height/2)/scale-b)*settle;
              d+=(rect.width/scale-d)*settle;
            }
          }
          // A seed travels from the eclipse to each planet along a curved path.
          if(k<.56){
            for(let j=0;j<24;j++){
              const f=ease((k-j*.006)/.4),arc=Math.sin(f*Math.PI)*.23;
              const sx=x+(a-x)*f-(b-y)*arc,sy=y+(b-y)*f+(a-x)*arc;
              const light=(1-j/24)*(1-ease((k-.4)/.16));
              if(!j)glow(sx,sy,s*.063,colors[id],light*.6);
              dot(sx,sy,j<3?3:1,colors[id],light);
            }
          }
          glow(a,b,d*1.14,colors[id],.16+.27*Math.sin(k*Math.PI));
          const sprite=surfaces[id],radius=d*ease(k*1.16)/2;
          if(k<1){
            // Loose matter curves around the growing core before falling into orbit.
            for(let j=0;j<320;j++){
              const p=stars[j],f=clamp((k-p.speed*.38)/.62);
              const angle=p.angle+f*4.6,r=(1-ease(f))*s*.44+d*p.dist*.47;
              dot(a+r*Math.cos(angle),b+r*Math.sin(angle)*.72,1+j%2,colors[id],Math.sin(f*Math.PI));
            }
          }
          c.save();c.globalAlpha=ease(k*4);
          c.beginPath();c.arc(a,b,radius*(1+.88*ease((k-.62)/.38)),0,tau);c.clip();
          c.drawImage(sprite,a-d,b-d/2,2*d,d);
          c.restore();
          if(k<1)glow(a,b,d*.65,colors[id],.9*Math.sin(Math.PI*k));
        }
      }
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  replay.onclick=play;
  if(root.classList.contains('prelude')){
    root.classList.remove('prelude');
    play();
  }
}
