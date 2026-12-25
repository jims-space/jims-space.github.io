// Drawing, forms and saving, shared by every Jims tool.
import {SHIELD,STAR,NAME,NAME_W,ICONS} from './data.js';
export const C={void:'#080B0F',navy:'#0F1C31',bone:'#D8D6CC',ink:'#14181C',ash:'#A3ADB6',grey:'#5d6468',haz:'#E3B02C',red:'#C0453B',medical:'#C0453B',security:'#8576BC',transport:'#C8973A',engineering:'#4F9A7C',command:'#4D86C6'};
export const CORPS={medical:'Medical',security:'Security',transport:'Transport',engineering:'Engineering',command:'Command'};
export const onCorps=c=>c==='medical'?'#fff':'#0b0e12';
export const PICS={medical:'Medical bay',medic:'Medic at work',mando:'Minigun',polaris:'Polaris',fleet:'Fleet',laser:'The laser',wreck:'Wreck','lux-doc':'Lux and Doc',command:'On patrol',club:'Chairman’s Club',crew:'Orison selfie',surrender:'Surrender',penguins:'Penguins'};
export const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P1=new Path2D(SHIELD),P2=new Path2D(STAR),P3=new Path2D(NAME);
let fonts;
export const ready=()=>fonts??=Promise.all([['JH','saira','125%','400 700'],['JP','plex','100%','100 700']].map(async([n,f,s,w])=>{const o=new FontFace(n,`url(${new URL(f+'.woff2',import.meta.url)})`,{weight:w,stretch:s});await o.load();document.fonts.add(o)}));
const cache=new Map();
export function image(src){if(!cache.has(src))cache.set(src,new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('That picture wouldn’t open'));i.src=src}));return cache.get(src)}
export const picUrl=k=>`/jims-site/assets/${k}-l.webp`;
export const icon=k=>image('data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 128 128">${ICONS[k]}</svg>`));
/* ---- canvas ---- */
export class Pen{
 constructor(cv,w,h){this.cv=cv;cv.width=w;cv.height=h;this.x=cv.getContext('2d');this.w=w;this.h=h}
 fill(c,X=0,Y=0,w=this.w,h=this.h,a=1){const x=this.x;x.globalAlpha=a;x.fillStyle=c;x.fillRect(X,Y,w,h);x.globalAlpha=1;return this}
 font(s,f='JH',w=f==='JH'?600:500){this.x.font=`${w} ${s}px ${f}`;return this}
 // One line. Shrinks to fit max. Returns the width.
 line(t,X,Y,s,c,{f,w,max,align='left',ls=0}={}){const x=this.x;t=String(t);this.font(s,f,w);x.letterSpacing=ls*s+'px';let l=x.measureText(t).width;if(max&&l>max){s*=max/l;this.font(s,f,w);x.letterSpacing=ls*s+'px';l=x.measureText(t).width}x.fillStyle=c;x.textAlign=align;x.fillText(t,X,Y);x.textAlign='left';x.letterSpacing='0px';return l}
 wrap(t,max){const x=this.x,o=[];for(const p of String(t).split('\n')){let l='';for(const w of p.split(/\s+/)){const n=l?l+' '+w:w;if(x.measureText(n).width>max&&l){o.push(l);l=w}else l=n}o.push(l)}return o}
 // A block of text that shrinks until it fits the box. Returns the y under the last line.
 block(t,X,Y,max,hh,s,c,{f='JP',w,lh=1.4,min=14,align='left',mid=false}={}){let L;for(;;){this.font(s,f,w);L=this.wrap(t,max);if((L.length*s*lh<=hh&&L.every(l=>this.x.measureText(l).width<=max))||s<=min)break;s-=Math.max(1,s*.03)}
  const n=Math.min(L.length,Math.max(1,Math.floor(hh/(s*lh)+.01)));if(n<L.length)L[n-1]=L[n-1].replace(/\s*\S*$/,'')+'…';const top=mid?Y+(hh-n*s*lh)/2:Y;this.x.fillStyle=c;this.x.textAlign=align;for(let i=0;i<n;i++)this.x.fillText(L[i],X,top+s*lh*i+s*(lh/2+.36));this.x.textAlign='left';return top+n*s*lh}
 emblem(X,Y,h,c=C.bone,k=C.command){const x=this.x,s=h/192;x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle=c;x.fill(P1);x.fillStyle=k;x.fill(P2);x.restore()}
 // The logo with its left edge at X, centred on Y
 logo(X,Y,h,c=C.bone,k=C.command){const s=h/192,x=this.x;this.emblem(X+66*s,Y,h,c,k);x.save();x.translate(X+66*s,Y);x.scale(s,s);x.fillStyle=c;x.fill(P3);x.restore();return(NAME_W+66)*s}
 slant(X,Y,w,h,cut=26){const x=this.x;x.beginPath();x.moveTo(X,Y);x.lineTo(X+w,Y);x.lineTo(X+w,Y+h-cut);x.lineTo(X+w-cut,Y+h);x.lineTo(X,Y+h);x.closePath();return this}
 cover(i,X,Y,w,h,{x:px=.5,y:py=.5,z=1}={}){const c=this.x,s=Math.max(w/i.width,h/i.height)*z,a=i.width*s,b=i.height*s;c.save();c.beginPath();c.rect(X,Y,w,h);c.clip();c.imageSmoothingQuality='high';c.drawImage(i,X+(w-a)*px,Y+(h-b)*py,a,b);c.restore()}
 icon(i,X,Y,s,rot=0,a=1){const x=this.x;x.save();x.globalAlpha=a;x.translate(X,Y);x.rotate(rot);x.drawImage(i,-s/2,-s/2,s,s);x.restore()}
 hazard(X,Y,w,h,c=C.haz,k='#0A0B0C'){const x=this.x;x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle=k;x.fillRect(X,Y,w,h);x.fillStyle=c;const p=h*1.5;for(let i=-2;i*p<w+h;i++){const a=X+i*p;x.beginPath();x.moveTo(a+h*.8,Y);x.lineTo(a+h*.8+p*.5,Y);x.lineTo(a+p*.5,Y+h);x.lineTo(a,Y+h);x.fill()}x.restore()}
 bars(X,Y,w,h){Object.keys(CORPS).forEach((k,i)=>this.fill(C[k],X+w*i/5,Y,w/5+1,h))}
 shade(dir,from,to='rgba(8,11,15,0)',X=0,Y=0,w=this.w,h=this.h,stop=1){const x=this.x,g=dir==='left'?x.createLinearGradient(X,0,X+w*stop,0):dir==='right'?x.createLinearGradient(X+w,0,X+w-w*stop,0):dir==='top'?x.createLinearGradient(0,Y,0,Y+h*stop):x.createLinearGradient(0,Y+h,0,Y+h-h*stop);g.addColorStop(0,from);g.addColorStop(1,to);x.fillStyle=g;x.fillRect(X,Y,w,h)}
 // A rubber stamp, with the ink worn away in places
 stamp(a,b,X,Y,w,c=C.red,rot=-.13,back){const o=document.createElement('canvas'),k=w/520,hh=b?210:170;o.width=w;o.height=hh*k;const p=new Pen(o,Math.round(w),Math.round(hh*k)),q=p.x;q.scale(k,k);if(back){q.fillStyle=back;q.fillRect(3,3,514,hh-6)}q.strokeStyle=c;q.lineWidth=13;q.strokeRect(9,9,502,hh-18);q.lineWidth=4;q.strokeRect(26,26,468,hh-52);
  p.line(a,260,b?118:112,84,c,{max:430,align:'center',w:700});if(b)p.line(b,260,162,32,c,{max:430,align:'center'});q.globalCompositeOperation=back?'source-atop':'destination-out';if(back)q.fillStyle=back;let s=41;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<520;i++){q.globalAlpha=r()*.8;q.beginPath();q.arc(r()*520,r()*hh,r()*r()*6,0,7);q.fill()}
  const x=this.x;x.save();x.translate(X,Y);x.rotate(rot);x.globalAlpha=.93;x.drawImage(o,-w/2,-hh*k/2);x.restore()}
 paper(c=C.bone){this.fill(c);const x=this.x;let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<this.w*this.h/900;i++){x.globalAlpha=.05*r();x.fillStyle=r()>.5?'#000':'#fff';x.fillRect(r()*this.w,r()*this.h,1+r()*5,1+r()*2)}x.globalAlpha=1}
}
/* ---- pictures to files ---- */
export const blobOf=(cv,type='image/png',q)=>new Promise(ok=>cv.toBlob(ok,type,q));
export function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}
export const slug=s=>String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'jims';
let tm;
export function say(t){let e=$('#say');if(!e){e=document.createElement('p');e.id='say';e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('on'),2600)}
export async function copyText(t){try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();if(!ok)return say('Your browser blocked copying. Select the text and copy it.')}say('Copied. Paste it into Discord.')}
export async function copyPicture(cv){try{await navigator.clipboard.write([new ClipboardItem({'image/png':blobOf(cv)})]);say('Picture copied. Paste it into Discord.')}catch{say('Your browser can’t copy pictures. Save it instead.')}}
// PNG unless "Save as" in the brand kit says otherwise. Browsers can't write AVIF, so that becomes WebP, and Safari falls back to PNG
export const savePicture=async(cv,name)=>{
  let f='';try{f=localStorage.jimsFormat||''}catch{}
  if(f==='jpg'){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.fillStyle=C.void;x.fillRect(0,0,c.width,c.height);x.drawImage(cv,0,0);cv=c}
  const b=await blobOf(cv,f==='jpg'?'image/jpeg':f?'image/webp':'image/png',.9);download(b,slug(name)+({'image/jpeg':'.jpg','image/webp':'.webp'}[b.type]||'.png'));say('Saved')};
/* ---- forms ----
 field: {k:key, l:label, t:'text'|'area'|'num'|'select'|'photo'|'date'|'check', o:options, ph:placeholder, half:true} */
export function store(key,def){let s={};try{s=JSON.parse(localStorage.getItem('jims-'+key))||{}}catch{}const v={...def,...s};for(const k in def)if(typeof v[k]!==typeof def[k])v[k]=def[k];return v}
export const keep=(key,v)=>{try{const{photo,...r}=v;localStorage.setItem('jims-'+key,JSON.stringify(r))}catch{}};
export function form(el,fields,v,change){el.innerHTML=fields.map(f=>{if(f.h)return`<h3>${f.h}</h3>`;if(f.g)return`<details class="wide grp" data-g="${esc(f.g)}"><summary>${f.g}</summary><div class="form">`;if(f.e)return'</div></details>';const id='f-'+f.k,val=esc(v[f.k]??'');let c;
 if(f.t==='area')c=`<textarea id="${id}" rows="${f.rows||4}" placeholder="${esc(f.ph||'')}">${val}</textarea>`;
 else if(f.t==='select')c=`<select id="${id}">${Object.entries(f.o).map(([a,b])=>`<option value="${esc(a)}"${a===v[f.k]?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else if(f.t==='num')c=`<span class="num"><button type="button" data-d="-1" aria-label="One fewer">−</button><input id="${id}" type="number" min="0" max="999" value="${val}"><button type="button" data-d="1" aria-label="One more">+</button></span>`;
 else if(f.t==='color')c=`<input id="${id}" type="color" value="${val}">`;
 else if(f.t==='range')c=`<input id="${id}" type="range" min="${f.min??0}" max="${f.max??100}" step="${f.step??1}" value="${val}">`;
 else if(f.t==='check')return`<label class="chk ${f.half?'half':''}"><input id="${id}" type="checkbox"${v[f.k]?' checked':''}>${f.l}</label>`;
 else if(f.t==='photo')c=`<select id="${id}">${Object.entries(PICS).map(([a,b])=>`<option value="${a}"${a===v[f.k]?' selected':''}>${b}</option>`).join('')}<option value="own"${v[f.k]==='own'&&v.photo?' selected':''}>Your own picture</option></select><input id="${id}-file" type="file" accept="image/*" aria-label="Choose your own picture">`;
 else c=`<input id="${id}" type="${f.t==='date'?'datetime-local':'text'}" value="${val}" placeholder="${esc(f.ph||'')}" maxlength="${f.max||120}">`;
 return`<div class="f${f.half?' half':''}"><label for="${id}">${f.l}</label>${c}</div>`}).join('');
 for(const f of fields){if(f.h||f.g||f.e)continue;const i=$('#f-'+f.k,el);i.addEventListener('input',()=>{v[f.k]=f.t==='check'?i.checked:f.t==='range'?+i.value:f.t==='num'?clamp(parseInt(i.value)||0,0,999):i.value;if(f.t==='photo'&&i.value==='own'&&!v.photo){$('#f-'+f.k+'-file',el).click();return}change(f.k)});
  if(f.t==='num')$$('button',i.parentNode).forEach(b=>b.onclick=()=>{i.value=clamp((parseInt(i.value)||0)+ +b.dataset.d,0,999);i.dispatchEvent(new Event('input'))});
  if(f.t==='photo'){if(v[f.k]==='own'&&!v.photo)v[f.k]=i.value;const u=$('#f-'+f.k+'-file',el),take=async file=>{if(!file?.type.startsWith('image/'))return say('That file isn’t a picture');try{const url=URL.createObjectURL(file);await image(url);v.photo=url;v[f.k]='own';i.value='own';change(f.k)}catch(e){say(e.message)}};u.onchange=()=>u.files[0]?take(u.files[0]):0;
   document.addEventListener('dragover',e=>e.preventDefault());document.addEventListener('drop',e=>{e.preventDefault();take(e.dataTransfer.files[0])});document.addEventListener('paste',e=>{const g=[...e.clipboardData.files].find(q=>q.type.startsWith('image/'));if(g)take(g)})}}}
export const photoOf=v=>image(v.pic==='own'&&v.photo?v.photo:picUrl(PICS[v.pic]?v.pic:'fleet'));
// Redraw soon, never twice at once
export function painter(fn){let on=0,again=0;return async function go(){if(on){again=1;return}on=1;try{await ready();await fn()}catch(e){console.error(e);say(e.message)}on=0;if(again){again=0;go()}}}
export const today=()=>{const d=new Date();return`${d.getDate()} ${d.toLocaleString('en-AU',{month:'long'})} ${d.getFullYear()+930}`};
export function tabs(el,cb){const b=$$('button',el);b.forEach(x=>x.onclick=()=>{b.forEach(y=>y.setAttribute('aria-pressed',x===y));cb(x.dataset.v)})}
