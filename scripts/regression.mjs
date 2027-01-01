import { readFileSync, writeFileSync } from 'node:fs';
const page = readFileSync('preview/index.html', 'utf8')
  .replace(
    /<link rel="stylesheet" href="\.\/([^"]+)"[^>]*>/g,
    (_, css) => '<style>' + readFileSync('preview/' + css, 'utf8') + '</style>',
  )
  .replaceAll('localStorage.', 'testStore.')
  .replace(
    '<head>',
    '<head><script>window.addEventListener("error",e=>parent.document.querySelector("#log").append("Result error "+e.message)); const nativeMatch=window.matchMedia.bind(window);const mq=window.mq=new EventTarget();mq.matches=true;window.matchMedia=s=>s.includes("prefers-reduced-motion")?mq:nativeMatch(s);const testStore=window.testStore=new Map([["moonunfound-origin","seen"],["moon.log.v1",JSON.stringify({last:Date.now()-17*86400000,seconds:260,visits:3})],["moonunfound.journey.v1",JSON.stringify({visited:["home"]})],["moon-eco","true"]]);testStore.getItem=testStore.get.bind(testStore);testStore.setItem=testStore.set.bind(testStore);</script>',
  );
writeFileSync(
  'preview/phone-proof.html',
  `<!doctype html><meta charset="utf-8"><title>Moonunfound layout proof</title>
<style>body{background:#111;color:white;font:14px monospace}iframe{border:0;position:absolute;top:20px;left:610px}p{max-width:580px}button{padding:10px}</style>
<h1>Moonunfound mobile layouts</h1><div id="log"></div><iframe title="Phone layout"></iframe>
<script>
const page=${JSON.stringify(page).replaceAll('<', '\\u003c')};
const frame=document.querySelector('iframe')
const sizes=[[320,568],[360,740],[375,812],[390,844],[430,932],[768,1024],[568,320],[667,375],[812,375],[932,430],[1024,768],[1440,900]]
const log=document.querySelector('#log')
function line(s){const p=document.createElement('p');p.textContent=s;log.append(p)}
const pause=ms=>new Promise(r=>setTimeout(r,ms))
async function proof(){
const d=frame.contentDocument,win=frame.contentWindow
const el=q=>d.querySelector(q),rect=q=>el(q).getBoundingClientRect()
const errors=[];if(d.querySelectorAll('.orbit-dot .world-sprite').length!==6)errors.push('icons')
for(const [w,h] of sizes){
 frame.width=w;frame.height=h;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const root=d.documentElement
 if((d.body.dataset.atmosphere==='home'||d.body.classList.contains('immersive'))&&rect('.world-bottom').width) errors.push(w+' nav')
 if(d.body.classList.contains('immersive')&&[320,375,568].includes(w))line('Result '+w+' '+[...d.querySelectorAll('.celestial-map,.orbit-node,.core,#moon-seven')].map(x=>{const r=x.getBoundingClientRect();return (x.dataset.sceneLink||x.id||x.className)+[r.x,r.y,r.width,r.height].map(Math.round)}).join(' '))
 if(rect('.world-bottom').width && (rect('#previous-world').right>rect('#return-map').left||rect('#return-map').right>rect('#next-world').left))errors.push(w+' step overlap')
 if(d.body.dataset.atmosphere==='projects' && [320,1440].includes(w)){
 const base=rect('.project-details').height
 for (const b of d.querySelectorAll('.pick-project')){
 b.click()
 if(rect('.project-details').height!==base||d.querySelector('.project-details [aria-hidden=false] strong')?.textContent!==b.textContent) errors.push(w+' details '+b.textContent)
 }
 }
 const header=['.brand','#route-action','#open-worlds','summary','.header-link'].map(rect).filter(r=>r.width)
 if(header.some((r,i)=>i&&header[i-1].right>r.left+1))errors.push(w+' header collision')
 if(d.body.dataset.atmosphere==='home'&&!d.body.classList.contains('immersive')){
   el('#open-worlds').click()
   const menu=el('#world-index'), box=rect('#world-index')
   if(!menu.open||box.width>w||box.height>h||menu.scrollWidth>menu.clientWidth+1)errors.push(w+' index layout')
   if(d.activeElement!==el('#world-index [aria-current]'))errors.push(w+' index focus')
   if(![...menu.querySelectorAll('canvas')].every(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>10)))errors.push(w+' missing thumbnails')
   menu.close()
   el('.sky-settings').open=true
   const panel=rect('.switches')
   if(panel.left<0||panel.right>w+1||panel.bottom>h+1)errors.push(w+' settings bounds')
   el('.sky-settings').open=false
 }
 const overflow=root.scrollWidth-root.clientWidth
 if(overflow>1){
 errors.push(w+' overflow '+overflow)
 line('Result clipping '+[...d.body.querySelectorAll('*')].filter(x=>x.getBoundingClientRect().right>w+1 && !x.closest('.sky,.celestial-map')).map(x=>(x.id||x.className||x.tagName)+':'+Math.round(x.getBoundingClientRect().right)).slice(0,12))
 }
 for(const q of ['.brand','#route-action','#open-worlds','summary','#expand','#tune','#coffee-relay','.world-bottom','#return-map','.book','.studio','#model','.is-current h2']){
 const node=el(q);if(!node)continue
 const r=rect(q)
 if(r.width>0&&(r.left< -1||r.right>w+1))errors.push(w+' '+q+' clipped')
 }
 if(rect('.celestial-map').width){
 const items=[...d.querySelectorAll('.orbit-node,.core,#moon-seven,#fragment-orbit,#coffee-relay,#tune,#expand,.tiny-camera')]
 for(const [i,item] of items.entries()){
 const a=item.getBoundingClientRect()
 if(a.width&&(a.left<0||a.right>w+1))errors.push(w+' '+item.textContent.trim()+' offscreen')
 for(const other of items.slice(i+1)){
 const b=other.getBoundingClientRect()
 if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)errors.push(w+' hits '+(item.id||item.className)+'/'+(other.id||other.className))
 }
 }
 if(d.body.classList.contains('immersive')&&rect('#expand').bottom>h+1)errors.push(w+' controls below '+Math.round(rect('#expand').bottom-h))
 }
}
line('Result '+(d.body.classList.contains('immersive')?'expanded':d.body.dataset.atmosphere)+' '+(errors.length?errors.join(', '):'PASS'))
}
frame.width=375;frame.height=812
let round=0;frame.onload=async()=>{
const doc=frame.contentDocument
if(!doc.body.dataset.atmosphere){line('Result load failed');return}
const q=s=>doc.querySelector(s)
const key=(s,k)=>q(s).dispatchEvent(new frame.contentWindow.KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}))
const check=(ok,name)=>line('Result '+name+' '+(ok?'PASS':'FAIL'))
const win=frame.contentWindow
const motion=q('#motion'),eco=q('#eco')
const running=()=>motion.getAttribute('aria-pressed')==='true'&&!doc.body.classList.contains('paused')&&!motion.disabled
const paused=()=>motion.getAttribute('aria-pressed')==='false'&&doc.body.classList.contains('paused')&&!motion.disabled
const moving=()=>win.getComputedStyle(q('#pixel .tail')).animationName!=='none'
if(round===0){
 check(paused()&&doc.body.classList.contains('saving')&&!moving(),'saved battery saver')
 await pause(750);check(q('#whisper').textContent.includes('17 days'),'return visit before reload');q('.sky-settings').open=true;motion.click();await pause(70)
 check(running()&&moving()&&!q('#replay-origin').hidden&&eco.getAttribute('aria-pressed')==='false','resume from saver')
 round++
 frame.srcdoc=page.replace('window.testStore=new Map([','window.testStore=new Map('+JSON.stringify([...win.testStore])+');new Map([')
 return
}
check(running()&&moving(),'resume after reload')
const system=value=>{win.mq.matches=value;win.mq.dispatchEvent(new win.Event('change'))}
system(false);system(true)
check(paused()&&!moving(),'follow device change')
motion.click();check(running()&&moving(),'site override')
system(false);motion.click();check(paused()&&!moving(),'manual pause')
eco.click();eco.click();check(paused(),'remember pause')
motion.click();eco.click();eco.click();check(running()&&moving(),'resume after saver')
for(let i=0;i<4;i++){motion.click();motion.click()}
check(running()&&moving(),'repeat toggles')
motion.click()
await pause(740);check(q('#whisper').textContent.includes('Pixel remembers')&&doc.body.classList.contains('long-orbit'),'return visit after reload')
q('#eco').click();check(doc.body.classList.contains('saving'),'battery saver');q('#eco').click()
q('.tiny-camera').click()
check(q('#camera').open,'camera')
const photo=()=>q('#camera canvas').toDataURL()
for(const b of doc.querySelectorAll('[data-film]')){
 const old=photo();b.click();check(b.dataset.film==='0'||old!==photo(),'film '+b.dataset.film)
}
frame.width=320;frame.height=568;await pause(50)
check(q('#camera').clientWidth>=q('#camera').scrollWidth-1,'camera mobile')
q('#snap').click()
check(q('#prints img').src.startsWith('data:image/jpeg')&&q('#film-note').textContent.includes('saved'),'snap')
q('#camera').close()
q('#open-worlds').click();q('#world-index [data-camera]').click();q('#album').click()
await q('#prints img').decode();check(q('#prints img').naturalWidth===768&&q('#flight-log').textContent.includes('Visit'),'gallery')
q('#prints button').click();q('#prints button').click();check(!q('#prints img'),'remove')
q('#camera').close();q('#world-index').close()
for(const name of ['Spring','Summer','Autumn','Winter','Auto']){
 q('#season').value=name;q('#season').onchange()
 check(name==='Auto'||doc.body.dataset.season===name,name)
}
q('#fragment-orbit').click()
check(q('#fragments').open&&q('#fragment-pages article:not([hidden])').textContent.includes('After hours'),'fragments')
q('#newer').click()
check(q('#page-number').textContent==='2 / 4','newer')
key('#fragments','ArrowLeft')
check(q('#page-number').textContent==='1 / 4','fragment keyboard')
q('#fragments').close()
q('#show-eclipse').click()
check(q('#eclipse').open&&q('#eclipse svg')&&q('#eclipse button').getBoundingClientRect().width>0,'eclipse')
q('#eclipse').close()
q('#open-mixer').click()
check(q('#mixer').open&&q('#bgm').paused&&!q('#bgm').src,'off by default')
const slider=q('#mixer input')
slider.value='19';slider.oninput()
check(q('#mixer output').textContent==='19%','volume')
q('#mixer').close()
q('#moon-seven').click()
check(q('#unfound').open&&q('.outpost'),'outpost')
q('.relics button:last-child').click()
check(q('#keepsake').textContent.includes('signal'),'relics')
q('#unfound').close()
q('#open-worlds').click();q('#world-index [data-passport]').click()
check(q('#passport').open&&q('#print-pass').disabled,'incomplete passport')
q('#passport').close();q('#world-index').close()
q('.sky-settings').open=true
key('.sky-settings summary','Escape')
check(!q('.sky-settings').open,'settings')
q('#coffee-relay').click()
const f=q('#dial').value
q('#higher').click()
check(q('#receiver').open&&q('#dial').value!==f,'radio')
q('#receiver').close()
q('.core').click()
check(q('#story').open,'story')
q('#story').close()
frame.width=375;frame.height=812;await pause(80)
function swipe(x,y){
 const emit=(type,at)=>{
  const e=new win.Event(type,{bubbles:true})
  const points=[{clientX:at,clientY:135,identifier:1}]
  Object.assign(e,{touches:type==='touchstart'?points:[],changedTouches:points})
  q('.scene-panel.is-current .intro-copy').dispatchEvent(e)
 }
 emit('touchstart',x);emit('touchend',y)
}
swipe(4,150);check(doc.body.dataset.atmosphere==='home','gesture edge')
swipe(241,96);await pause(80);check(doc.body.dataset.atmosphere==='about','gesture left')
swipe(92,241);await pause(80);check(doc.body.dataset.atmosphere==='home','gesture right')
await proof()
doc.querySelector('#expand').click();await pause(800);await proof()
for(const id of ['about','projects','archive','journal','now','home']){
 if(id==='projects'||id==='journal'){
   q('#open-worlds').click()
   const current=q('#world-index [aria-current]')
   key('#world-index [aria-current]','ArrowRight')
   check(doc.activeElement===current.nextElementSibling,'worlds keys')
   q('#world-index [data-scene-link='+id+']').click()
   check(!q('#world-index').open,'worlds closes')
 } else doc.querySelector('.orbit-node[data-scene-link='+id+']').click()
 await pause(90)
 check(doc.body.dataset.atmosphere===id,'navigation '+id)
 if(id==='projects'){
  check(q('[data-place=projects] .project-details')!==null,'mobile description')
  key('.pick-project','ArrowRight')
  check(q('#project-name').textContent==='GreenHub'&&doc.body.dataset.atmosphere==='projects','project keys')
  key('#model','ArrowRight')
  check(doc.body.dataset.atmosphere==='projects','model keys')
  q('[data-view=Model]').click()
  check(!q('[data-place=projects] .traces').hidden,'stars')
  q('[data-view=Model]').click()
 }
 if(id==='journal'){
  key('.book','ArrowRight')
  check(q('#folio').textContent.startsWith('2')&&doc.body.dataset.atmosphere==='journal','journal keys')
 }
 if(id==='archive'){
  const ink=q('#ink'),r=ink.getBoundingClientRect()
  ink.setPointerCapture=()=>{}
  ink.onpointerdown({pointerId:12,button:0,clientX:r.x+50,clientY:r.y+50})
  ink.onpointermove({pointerId:12,clientX:r.x+90,clientY:r.y+70})
  ink.onlostpointercapture()
  check(doc.querySelectorAll('.handwritten-sky:not([hidden])').length===3,'three skies')
 }
 if(id==='now'){
  motion.click();await pause(120)
  let point=q('#track').value;await pause(230)
  check(!q('#ride').hidden&&point!==q('#track').value,'railway resume')
  motion.click();await pause(70);point=q('#track').value;await pause(180)
  check(q('#ride').hidden&&point===q('#track').value,'railway pause')
  q('#ticket').click()
  const car=()=>q('#carriage canvas').toDataURL()
  const wet=car();q('#glass').click()
  check(q('#carriage').open&&car()!==wet,'rain')
  q('#carriage [data-camera]').click()
  check(q('#camera').open&&q('#lens').value==='8','train camera')
  q('#camera').close();q('#carriage').close()
  const image=()=>q('#rail').toDataURL()
  const before=image()
  q('#rail-ink').hidden=true
  q('#track').oninput()
  check(image()!==before,'train drawing')
  q('#rail-ink').hidden=false
  const seek=v=>{q('#track').value=v;q('#track').oninput();return image()}
  const field=seek(0),back=q('#japan-sky').toDataURL()
  check(seek(440)!==field&&q('#japan-sky').toDataURL()!==back&&q('#track').getAttribute('aria-valuetext').includes('City'),'city and backdrop')
  check(seek(1000)===field,'seamless loop')
 }
 if(id==='about'){
  check(doc.querySelectorAll('.studio button.spot').length===9,'nine controls')
  const view=()=>q('#studio').toDataURL()
  for(const i of [3,4,5,6]){
    const before=view()
    q('[data-object="'+i+'"]').click()
    check(before!==view(),'studio '+i)
  }
  for(const id of ['terminal','sketchbook','bay','brew']){
    q('[data-desk='+id+']').click()
    check(q('#desk').open&&!q('#'+id).hidden,'desk '+id)
    if(id==='terminal'){q('[data-cmd=whoami]').click();check(q('#screen').textContent.includes('Roamy'),'commands')}
    if(id==='sketchbook'){q('#flip-right').click();check(q('#sheet-count').textContent.startsWith('2'),'page turn')}
    if(id==='bay')q('#bay-weather').click()
    if(id==='brew'){for(let j=0;j<3;j++)q('#pour').click();check(q('#cup').classList.contains('full'),'brew steps')}
    frame.width=320;frame.height=568;await pause(40)
    check(q('#desk').scrollWidth<=q('#desk').clientWidth+1,'small '+id)
    q('#desk').close()
  }
  q('#return-map').click()
  key('#expand','Escape')
  check(!doc.body.classList.contains('immersive')&&doc.body.dataset.atmosphere==='about','escape')
 }
 if(id==='home'){
  if(!q('#finale').open)q('#route-action').click()
  if(!q('#finale').open)line('Result debug '+doc.hidden+' '+doc.body.className+' '+q('#route-action').title+' '+[...doc.querySelectorAll('dialog[open],.sky-settings[open]')].map(x=>x.id))
  check(q('#finale').open,'ending')
  q('#finale [data-passport]').click()
  const paper=q('#passport canvas')
  const before=paper.toDataURL()
  q('#traveler').value='Visitor X';q('#traveler').oninput()
  check(before!==paper.toDataURL()&&!q('#print-pass').disabled,'personalized')
  let download=''
  frame.contentWindow.HTMLAnchorElement.prototype.click=function(){download=this.href}
  q('#print-pass').click()
  check(download.startsWith('data:image/png')&&download.length>10000,'passport export')
  q('#passport').close()
  q('#finale').close()
 }
 await proof()
 frame.width=375;frame.height=812
}
frame.width=375;frame.height=812;line('Result finished')
const test=document.createElement('button')
test.textContent='Check silent music playback'
log.prepend(test)
test.onclick=async()=>{
 q('#open-mixer').click()
 for(const el of doc.querySelectorAll('#mixer input')){el.value=0;el.oninput()}
 const media=q('#bgm');media.muted=true
 q('#listen').click()
 check(!media.src,'muted music not fetched')
 slider.value='12';slider.oninput()
 for(const song of ['night_lab','quiet_library']){
 if(song==='quiet_library'){q('#score').value=song;q('#score').onchange()}
 for(let n=0;n<50&&(!media.currentTime||media.paused);n++)await pause(100)
 line('Result music '+song+' '+media.duration+' '+media.currentTime+' '+q('#audio-state').textContent)
 }
 q('#listen').click();check(media.paused,'mute')
}
}
frame.srcdoc=page
</script>`,
);
