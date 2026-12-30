import sharp from 'sharp';
import signature from '../../public/brand/signature-on-dark.svg?raw';

// Rasterize the existing vector mark once at build time for social crawlers.
export async function GET(){
 const stars=Array.from({length:520},(_,i)=>{
  const x=i*719%1200,y=(i*i*13+i*239)%630;
  if(Math.abs(x-600)<330&&y>100&&y<510)return '';
  return '<circle cx="'+x+'" cy="'+y+'" r="'+(i%9===0?1.8:.85)+'" fill="'+(i%7?'#9dedff':'#ffdfad')+'" opacity="'+(.25+i%6*.1)+'"/>';
 }).join('');
 const sky='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="sky" cx=".5" cy=".95" r=".84"><stop stop-color="#286588"/><stop offset=".48" stop-color="#11253f"/><stop offset="1" stop-color="#050918"/></radialGradient></defs><rect width="1200" height="630" fill="url(#sky)"/>'+stars+'<ellipse cx="600" cy="1650" rx="1500" ry="1112" fill="#071227" stroke="#87dddd" stroke-width="3"/></svg>';
 const mark=signature.replace('<svg ','<svg x="177" y="82" width="846" height="408" ');
 const card=sky.replace('</svg>',mark+'</svg>');
 const image=await sharp(new TextEncoder().encode(card)).png().toBuffer();
 return new Response(new Uint8Array(image),{headers:{'Content-Type':'image/png'}});
}
