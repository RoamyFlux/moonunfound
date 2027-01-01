// Cada partícula ocupa cuatro números de 64 bits: x, y, vx, vy.
export function advance(data:Float64Array,g:number,spin:number,dt:number){
 for(let i=0;i<data.length;i+=4){
  const x=data[i],y=data[i+1];
  const force=g/(0.12+x*x+y*y);
  data[i+2]-=(x*force+y*spin)*dt;
  data[i+3]+=(x*spin-y*force)*dt;
  data[i]+=data[i+2]*dt;
  data[i+1]+=data[i+3]*dt;
 }
}
