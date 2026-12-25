// Typed signatures. Add a font by putting its woff2 in /shared/fonts and a line here.
import {clamp} from './kit.js';
export const HANDS={dafoe:['Bold brush','mr-dafoe',1],delafield:['Fancy','mrs-saint-delafield',1.55],muellerhoff:['Old money','herr-von-muellerhoff',1.45],kristi:['Quick scrawl','kristi',1.35],aurore:['Neat pen','la-belle-aurore',1.05],apple:['Schoolbook','homemade-apple',.72],beanie:['Biro','reenie-beanie',1.25],caveat:['Marker','caveat',1.1]};
export const HANDNAMES=Object.fromEntries(Object.entries(HANDS).map(([k,a])=>[k,a[0]]));
const got=new Map();
export const face=(name,file)=>{if(!got.has(name))got.set(name,(async()=>{const f=new FontFace(name,`url(/shared/fonts/${file}.woff2)`);await f.load();document.fonts.add(f)})());return got.get(name)};
export const hand=k=>face('H-'+k,HANDS[k][1]);
// Writes a name with its left edge at X and its baseline at Y, no wider than max. Returns the width.
export async function sign(p,text,k,X,Y,size,c,max=1e4,rot=-.03){if(!HANDS[k])k='dafoe';await hand(k);const x=p.x;let s=size*HANDS[k][2];x.save();x.font=`400 ${s}px "H-${k}"`;let w=x.measureText(text).width;if(w>max){s*=max/w;x.font=`400 ${s}px "H-${k}"`;w=max}x.translate(X,Y);x.rotate(rot);x.fillStyle=c;x.fillText(text,0,0);x.restore();return w}
