// Count commands sent to Canvas, not wall time or GPU execution.
import {initOrigin} from '../src/lib/origin.ts';
import {japan} from '../src/lib/japan.ts';
import {createHash} from 'node:crypto';
let fills=0,styles=0,visible=0,record=false;
const hash=createHash('sha256');
const ctx={
 set fillStyle(value){styles++;this.color=value},
 get fillStyle(){return this.color},
 fillRect(x,y,w,h){
   fills++;
   if(record && typeof this.color==='string' && this.globalAlpha>0 && x<canvas.width && y<canvas.height && x+w>0 && y+h>0){
     visible++;
     hash.update([x,y,w,h,this.color,this.globalAlpha].join(',')+';');
   }
 },
 createRadialGradient:()=>({addColorStop(){}}),
 drawImage(){},save(){},restore(){},clip(){},beginPath(){},arc(){}
}
const canvas={getContext:()=>ctx};
const classes={contains:()=>false,remove(){}};
const sign={style:{setProperty(){}}}
const dialog={style:{},querySelector:s=>s==='canvas'?canvas:sign,showModal(){this.open=true},close(){this.open=false}};
const replay={closest:()=>({open:false})};
let job;
Object.assign(globalThis,{
 document:{body:{classList:classes},documentElement:{classList:classes},querySelector:s=>s==='#origin'?dialog:s==='#replay-origin'?replay:null,
 createElement:()=>{const el={getContext:()=>context};const context=Object.create(ctx);context.canvas=el;return el}},
 window:{addEventListener(){}},innerWidth:1440,innerHeight:900,
 MutationObserver:class{observe(){}},requestAnimationFrame:fn=>{job=fn;return 1},cancelAnimationFrame(){job=null}
})
const sprite={parentElement:{getBoundingClientRect:()=>({width:0})}}
initOrigin(Array(6).fill({querySelector:()=>sprite}));
record=true;
replay.onclick();
let frames=0;
while(job && frames<500)job(1+frames++*34);
console.log('Intro', {frames,fills,styles,visible,visibleFillHash:hash.digest('hex')});
record=false;
const train=japan({hidden:true});
fills=styles=0;
for(let i=0;i<1000;i++)train(i/1000);
console.log('Japan 1000 frames',{fills,styles});
