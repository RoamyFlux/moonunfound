import {
  WebGLRenderer, Scene, PerspectiveCamera, SphereGeometry, Mesh, ShaderMaterial,
  Group, RingGeometry, BackSide, DoubleSide, BufferGeometry, Float32BufferAttribute, Points,
  PointsMaterial, Color, Vector3, AdditiveBlending
} from 'three';

// Surface coordinates travel with the sphere. View-space normals keep the sun fixed.
const vertexShader = `
varying vec3 point, norm, eye;
void main(){
  point=position;
  norm=normalMatrix*normal;
  vec4 p=modelViewMatrix*vec4(position,1.);
  eye=-p.xyz;
  gl_Position=projectionMatrix*p;
}`;
// Positions, normals and light rays are in view space, in units of one planet radius.
// The same annuli cut gaps in both the ring geometry and its projected shadow.
const lighting = `
uniform vec3 sunDir, ringAxis, air;
uniform float worldId;
uniform vec3 inks[6];
float annulus(float r,float a,float b,float w){
  return smoothstep(a-w,a+w,r)*(1.-smoothstep(b-w,b+w,r));
}
float ringsAt(float r,float w){
  if(worldId==5.)return annulus(r,1.42,1.51,w)+annulus(r,1.63,1.67,w);
  return annulus(r,1.16,1.52,w)+annulus(r,1.61,1.696,w)+annulus(r,1.724,1.79,w);
}
`;
const fragmentShader = `
${lighting}
varying vec3 point, norm, eye;
uniform float seed;
float hash(vec3 p){
  p=fract(p*.1031);p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
  vec3 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec3 u=vec3(1,0,0),v=u.yxz,w=u.yzx;
  return mix(mix(mix(hash(a),hash(a+u),f.x),mix(hash(a+v),hash(a+u+v),f.x),f.y),
    mix(mix(hash(a+w),hash(a+w+u),f.x),mix(hash(a+w+v),hash(a+w+u+v),f.x),f.y),f.z);
}
float fbm(vec3 p){
  float result=0.,amp=.52;
  for(int i=0;i<5;i++){result+=amp*noise(p);p=p.yzx*2.09+13.5;amp*=.5;}
  return result;
}
void main(){
  vec3 n=normalize(norm),p=normalize(point);
  vec3 view=normalize(eye);

  float sun=dot(n,sunDir);
  float rim=1.-max(0.,dot(n,view));
  float a=fbm(p*2.9+seed);
  float b=fbm(p*9.+a*2.+seed);
  float albedo;
  if(worldId==5.){
    float belt=-p.y+.12*(a-.5)+.05*(b-.5);
    albedo=.56+.18*sin(belt*11.)+.06*sin(43.*belt)+.18*(a-.5);
    if(abs(belt+.19)<.04)albedo=.92;
  }else if(worldId==2.){
    // Uneven jets shear around a storm in the southern hemisphere.
    vec2 q=vec2(p.x+.31,(p.y+.24)*2.2);
    float vortex=length(q)+.04*(b-.5);
    float lat=p.y*23.+a*3.3+b*1.5+exp(-vortex*7.)*5.;
    albedo=.53+.19*sin(lat)+.09*sin(2.8*lat)+.17*sin(lat*.41)+.28*(b-.5);
    if(vortex<.22&&p.z>0.)albedo=.48-.32*cos(vortex*37.);
  }else if(worldId==0.){
    albedo=.24+.38*step(.52,a)+.35*max(step(.62,b),step(.8,abs(p.y)));
  }else if(worldId==3.){
    albedo=.22+.42*step(.45,a*.55+b*.45)+.27*step(.62,a);
    if(abs(p.y+.22*sin(6.*p.x+2.*a))<.045)albedo=.93;
  }else{
    albedo=.26+a*.44+b*.17;
    for(int j=0;j<18;j++){
      float k=float(j)+seed;
      vec3 crater=normalize(vec3(sin(k*53.),cos(k*19.),sin(k*11.)));
      float d=distance(p,crater)/(.09+.14*hash(crater));
      if(d<1.)albedo+=d > .77 ? .16 : -.24;
    }
  }
  // Trace a ray from the surface toward dawn. Only intervening rings cast shade.
  float shadow=0.;
  if(worldId==2.||worldId==5.){
    float slope=dot(sunDir,ringAxis);
    if(abs(slope)>.012){
      float t=-dot(n,ringAxis)/slope;
      if(t>0.)shadow=ringsAt(length(n+sunDir*t),.012+.022*t);
    }
  }
  vec2 cell=mod(floor(gl_FragCoord.xy),2.);
  // 2x2 Bayer order, with opposite corners sharing the bright samples.
  float dither=(2.*abs(cell.x-cell.y)+cell.y-1.5)*.019;
  float direct=smoothstep(-.16,.89,sun)*(1.-.77*shadow);
  float bounce=max(0.,dot(n,normalize(vec3(.48,.69,.28))));
  float twilight=1.-smoothstep(.0,.32,abs(sun));
  float light=.15+.16*bounce+1.06*direct+.045*twilight;
  float tone=(.19+albedo*.67)*light+dither;
  int shade=int(clamp(floor(tone*6.),0.,5.));
  float valley=-p.y-.11*sin(5.*p.x)-.32-(b-.5)*.15;
  if(worldId==1.&&valley>0.&&valley<.11)shade=max(0,shade-1);
  if(worldId==0.&&abs(-p.y+.15*sin(5.*p.x)-.36)<.045&&a>.38)shade=min(5,shade+1);
  if(worldId==2.&&abs(-p.y+.48+.06*a)<.028)shade=min(5,shade+1);
  vec3 color=inks[shade]*mix(vec3(.66,.78,1.07),vec3(1.12,1.,.87),direct);
  // Copper city lights, luminous rivers and the rose line of the horizon.
  if(worldId==1.&&valley<0.&&valley>-.042&&b>.43)color+=vec3(.72,.29,.085)*(1.-direct);
  if(worldId==3.&&abs(p.y+.22*sin(6.*p.x+2.*a))<.028)color+=vec3(.07,.46,.31)*(1.-direct);
  if(worldId==4.&&abs(length(vec2(p.x+.42,p.y-.35))-.24)<.034&&p.z>0.)color+=vec3(.14,.16,.20);
  if(worldId==5.&&abs(-p.y+.19+.12*(a-.5))<.028)color+=vec3(.42,.09,.09)*(1.-direct);
  // Scattering is strongest at grazing angles. Keep the terrain in discrete ink steps.
  float limb=smoothstep(.28,.96,rim);
  float litEdge=smoothstep(-.24,.68,sun)*(1.-.82*shadow);
  vec3 dusk=mix(vec3(.16,.062,.39),air,.24+.48*bounce);
  vec3 sunrise=mix(air,vec3(1.,.72,.36),.69);
  color+=dusk*(.38*limb+.08*twilight)*(1.-direct);
  color+=sunrise*limb*litEdge*.91;
  color+=air*smoothstep(.67,.96,rim)*.36;
  color+=vec3(.11,.043,.082)*twilight*(1.-shadow)*(.38+a);
  // Magnetic curtains follow the terrain as the planet turns. Reuse both noise fields.
  if(worldId==0.||worldId==3.||worldId==5.){
    float latitude=abs(p.y+.13*(a-.5)+.036*(b-.5));
    float arc=latitude-.61;
    float width=max(.014,fwidth(latitude));
    float crest=1.-smoothstep(.0,width*1.5,abs(arc));
    float veil=smoothstep(-width,width,arc)*(1.-smoothstep(.0,.18,arc));
    float aurora=(.54*crest+.34*veil)*smoothstep(.23,.68,b)*(1.-direct);
    color+=mix(air,vec3(.37,.12,.91),smoothstep(.0,.14,arc))*aurora;
  }
  if(worldId==0.||worldId==3.){
    float glint=pow(max(0.,dot(n,normalize(sunDir+view))),48.);
    color+=vec3(1.,.87,.58)*floor(glint*4.)*.135*(1.-smoothstep(.34,.55,albedo));
  }
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`;
// The opaque globe occludes the rear shell. Its outer fringe needs no bloom pass.
const airShader = `
varying vec3 norm, eye;
uniform vec3 sunDir, air;
void main(){
  vec3 view=normalize(eye), n=normalize(norm);
  float facing=dot(n,view);
  // Radius of this ray at its closest point to the centre, in planet radii.
  float altitude=1.16*sqrt(max(0.,1.-facing*facing))-1.;
  float light=smoothstep(-.55,.8,dot(n-view*facing,sunDir));
  float falloff=exp2(-max(0.,altitude)*34.)*(1.-smoothstep(.09,.16,altitude));
  vec3 sky=mix(air,vec3(1.,.72,.46),light*.42);
  gl_FragColor=vec4(sky,falloff*(.29+.48*light));
  #include <colorspace_fragment>
}`;
const smooth=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};


export function createVoyage(nodes:HTMLAnchorElement[],map:HTMLElement,onFailure:(message:string)=>void){
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'});
  if(!gl)return;
  const renderer=new WebGLRenderer({canvas,context:gl,alpha:true,antialias:false});
  renderer.setClearColor(0,0);
  let failed=false;
  renderer.debug.onShaderError=(context,program,vertex,fragment)=>{
    failed=true;
    console.warn('Planet shaders',context.getProgramInfoLog(program),context.getShaderInfoLog(vertex),context.getShaderInfoLog(fragment));
  };
  const scene=new Scene(), camera=new PerspectiveCamera(34,1,.01,500);
  const sphere=new SphereGeometry(1,64,40);
  const bodies=nodes.map((node,i)=>{
    const group=new Group();
    const {inks:ramp,air}=node.querySelector('canvas')!.dataset;
    const inks={value:ramp!.split(' ').map(hex=>new Color(hex))};
    const tilt=[-.23,.22,.31,-.34,.13,-.51][i];
    const inclination=i===5?-1.39:-1.245;
    const sunDir=new Vector3();
    const ringAxis=new Vector3(Math.sin(tilt)*Math.sin(inclination),-Math.cos(tilt)*Math.sin(inclination),Math.cos(inclination));
    const uniforms={inks,air:{value:new Color(air!)},seed:{value:4.31*i+11},worldId:{value:i},sunDir:{value:sunDir},ringAxis:{value:ringAxis}};
    const planet=new Mesh(sphere,new ShaderMaterial({vertexShader,fragmentShader,uniforms}));
    group.add(planet);
    const halo=new Mesh(sphere,new ShaderMaterial({
      uniforms,vertexShader,fragmentShader:airShader,side:BackSide,
      transparent:true,depthWrite:false
    }));
    halo.scale.setScalar(1.16);
    halo.renderOrder=-1;
    group.add(halo);
    group.rotation.z=tilt;
    if(i===2||i===5){
      const rings=new Mesh(new RingGeometry(1.16,1.79,140),new ShaderMaterial({
        vertexShader,side:DoubleSide,transparent:true,depthWrite:false,
        uniforms:{...uniforms,ringX:{value:new Vector3(Math.cos(tilt),Math.sin(tilt),0)}},fragmentShader:`
        ${lighting}
        varying vec3 point;
        uniform vec3 ringX;
        void main(){
          float r=length(point.xy);
          if(ringsAt(r,.001)<.5)discard;
          int ink=r<1.2?2:r<1.29?3:r<1.43?4:r<1.49?5:r<1.52?3:r<1.7?4:3;
          vec3 pos=point.x*ringX+point.y*cross(ringAxis,ringX);
          float along=dot(pos,sunDir);
          float separation=length(pos-sunDir*min(along,0.));
          float exposure=smoothstep(.94,1.05,separation);
          vec3 lit=inks[ink]*vec3(1.1,1.,.9)*(.65+.53*abs(dot(ringAxis,sunDir)));
          // Thin strata catch light near the ansae, fading into the planet shadow.
          float edge=pow(min(1.,abs(point.x)/r),8.);
          float grain=.5+.5*cos(154.*r);
          float detail=1.-smoothstep(.012,.048,fwidth(r));
          lit*=1.-.22*grain*detail;
          lit+=air*(.08+.38*edge)*(.55+.45*grain*detail);
          vec3 shadow=mix(inks[1]*.65,air,.115);
          gl_FragColor=vec4(mix(shadow,lit,exposure),1.);
          #include <colorspace_fragment>
        }`
      }));
      rings.rotation.x=inclination;
      group.add(rings);
    }
    scene.add(group);
    return {group,planet,sunDir,dot:node.querySelector<HTMLElement>('.orbit-dot')!,z:[96,56,29,73,132,44][i],x:0,y:0,unit:0,tx:NaN,ty:NaN,node};
  });
  // Separate layers of near and distant dust establish the scale of each approach.
  let seed=490;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const stars=new BufferGeometry(),coords=[];
  for(let i=0;i<2400;i++)coords.push((rand()-.5)*150,(rand()-.5)*86,-rand()*128);
  stars.setAttribute('position',new Float32BufferAttribute(coords,3));
  const haze=new PointsMaterial({size:.085,color:0xb5efff,transparent:true,opacity:.65,blending:AdditiveBlending,depthWrite:false});
  const dust=new Points(stars,haze);
  scene.add(dust);
  canvas.className='space-view';canvas.setAttribute('aria-hidden','true');
  document.body.append(canvas);
  const small=matchMedia('(max-width: 850px), (max-width: 1024px) and (max-height: 520px)');
  let enabled=true;
  const stopped=()=>!enabled||document.hidden||small.matches||document.body.classList.contains('paused')||failed;
  let frame=0,last=0,dirty=true,visible=false,hover=-1;
  type Flight={index:number,start:number,reverse:boolean,commit:()=>void,committed:boolean};
  let trip:Flight|undefined;
  let px=0,py=0,aimX=0,aimY=0;
  window.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||trip||!visible)return;
    aimX=e.clientX/innerWidth-.5;aimY=e.clientY/innerHeight-.5
  },{passive:true});
  let scale=.5,slow=0,fast=0;
  function align(){
    const w=innerWidth,h=innerHeight;
    if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();
    const ratio=Math.min(scale,devicePixelRatio,Math.sqrt(3500000/(w*h)));
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
    const dawn=document.querySelector('.daybreak')!.getBoundingClientRect();
    const sourceX=dawn.left+dawn.width/2,sourceY=dawn.top+dawn.height/2;
    const unit=2*Math.tan(camera.fov*Math.PI/360)/h;
    for(const b of bodies){b.node.style.translate='';b.tx=b.ty=NaN}
    for(const b of bodies){
      const {dot,group,z}=b;
      const r=dot.getBoundingClientRect();
      // A distant sun, with a little front fill so the night side keeps its color.
      const dx=sourceX-r.left-r.width/2,dy=r.top+r.height/2-sourceY;
      b.sunDir.set(dx,dy,.56*Math.max(h*.24,Math.hypot(dx,dy))).normalize();
      b.unit=unit*z;
      b.x=r.left+r.width/2-w/2;b.y=r.top+r.height/2-h/2;
      group.position.set(b.x*b.unit,-b.y*b.unit,-z);
      group.scale.setScalar(r.width/2*unit*z);
    }
    dirty=false;
  }
  function restore(finishTravel=true){
    const prev=trip;trip=undefined;
    document.body.classList.remove('in-flight','departing-planet');
    canvas.style.opacity='';
    if(finishTravel && prev && !prev.committed) prev.commit();
    dirty=true;
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(stopped()&&trip)restore();
    const bounds=map.getBoundingClientRect();
    visible=!!trip||(!stopped()&&bounds.width>0&&bounds.bottom>0&&bounds.top<innerHeight&&!document.querySelector('#story[open]'));
    if(!visible)for(const b of bodies){b.node.style.translate='';b.tx=b.ty=NaN}
    canvas.hidden=!visible;
    if(failed)onFailure('3D rendering stopped. Using the 2D map.');
    if(document.body.classList.contains('render-planets')!==visible)document.body.classList.toggle('render-planets',visible);
    // Retain the rendered frame under overlays without running the GPU loop.
    if(visible && (trip || !document.querySelector('dialog[open]'))){
      dirty=true;frame=requestAnimationFrame(render)
    }
  }
  function render(now:number){
    if(stopped()){sync();return}
    if(!trip&&!dirty&&now-last<40){frame=requestAnimationFrame(render);return}
    const elapsed=now-last;
    if(!trip&&!dirty&&elapsed<180){
      slow=elapsed>68?slow+1:0;
      fast=elapsed<52?fast+1:0;
      if(slow>=12||fast>=180){
        const target=slow>=12?.375:.5;
        slow=fast=0;
        if(scale!==target){scale=target;dirty=true}
      }
    }
    const dt=Math.min(60,elapsed)*.001;last=now;
    if(dirty&&!trip)align();
    // Preserve the same response time when display refresh rates differ.
    const follow=1-Math.pow(.91,dt/.05);
    px+=(aimX-px)*follow;py+=(aimY-py)*follow;
    camera.position.set(0,0,0);
    dust.visible=!!trip;
    const rush='rush' in document.body.dataset;
    const dream='dream' in document.body.dataset;
    for(const [i,b] of bodies.entries()){
      if(!trip){
        const strength=720/b.z;
        const dx=(dream?Math.sin(now*.00022+i)*1.3:-px)*strength;
        const dy=(dream?Math.cos(now*.00018+i): -py)*strength;
        const tx=Math.round(dx*100),ty=Math.round(dy*100);
        if(tx!==b.tx||ty!==b.ty){
          b.tx=tx;b.ty=ty;
          b.node.style.translate=tx/100+'px '+ty/100+'px';
        }
        b.group.position.set((b.x+dx)*b.unit,-(b.y+dy)*b.unit,-b.z)
      }
      b.planet.rotation.y+=dt*(rush?8:1)*(i===hover ? .24 : .042+i*.006);
      b.group.visible=true;
    }
    if(trip){
      const f=trip;
      const t=Math.min(1,(now-f.start)/(f.reverse?1040:1480));
      const u=f.reverse?1-t:t;
      const b=bodies[f.index],center=b.group.position;
      const approach=smooth(u/.83);
      const near=b.group.scale.x*1.013;
      const distance=b.z*Math.pow(near/b.z,approach);
      const bend=Math.sin(approach*Math.PI);
      camera.position.set(center.x*(1-distance/b.z*(1-approach))+distance*bend*.075,
        center.y*(1-distance/b.z*(1-approach))-distance*bend*.035,center.z+distance);
      b.planet.rotation.y+=dt*.22;
      haze.opacity=Math.sin(Math.PI*approach)*.85;
      bodies.forEach((other,i)=>{other.group.visible=i===f.index||approach<.14});
      if(!f.committed&&u>=.72){f.committed=true;f.commit()}
      canvas.style.opacity=String(1-smooth((u-.76)/.24));
      if(t>=1){restore();sync();return}
    }
    try{renderer.render(scene,camera)}catch{failed=true}
    if(failed){sync();return}
    frame=requestAnimationFrame(render);
  }
  nodes.forEach((node,i)=>{
    node.addEventListener('pointerenter',()=>hover=i);
    node.addEventListener('pointerleave',()=>hover=-1);
  });
  const resize=new ResizeObserver(()=>{if(!trip)sync()});
  resize.observe(map);
  const overlays=new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(d=>overlays.observe(d,{attributes:true,attributeFilter:['open']}));
  map.parentElement?.addEventListener('animationend',event=>{
    if(event.target===map.parentElement&&!trip)sync();
  });
  window.addEventListener('resize',()=>{if(trip)restore();sync()});
  window.addEventListener('scroll',()=>{if(!trip)sync()},{passive:true});
  document.addEventListener('visibilitychange',sync);
  small.addEventListener('change',sync);
  new MutationObserver(()=>{if(!trip||stopped())sync()}).observe(document.body,{attributes:true,attributeFilter:['class','data-atmosphere']});
  canvas.addEventListener('webglcontextlost',()=>{failed=true;sync()});
  sync();
  return {
    // A new destination or Escape supersedes a pending navigation.
    setEnabled(value:boolean){enabled=value;sync()},
    stop(){if(trip){restore(false);sync()}},
    fly(index:number,reverse:boolean,commit:()=>void){
      if(trip||stopped()||!map.offsetWidth)return false;
      const r=bodies[index].dot.getBoundingClientRect();
      if(!r.width||r.bottom<0||r.top>innerHeight)return false;
      if(dirty||reverse)align();
      trip={index,start:performance.now(),reverse,commit,committed:reverse};
      document.body.classList.toggle('departing-planet',reverse);
      document.body.classList.add('in-flight');
      sync();return true;
    }
  };
}
