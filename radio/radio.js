import {$,$$,C,say,store,keep,esc} from '/shared/kit.js';
import {station,recall,note,alone,KIND,mm} from '/shared/station.js';
const v=store('radio',{vol:80,ad:true,bulletin:true,link:true}),R=await station(v),{I,keys,order,freq}=R,fill=R.fill,au=$('#au');
let cur=null,past=[],drag=false;
function load(k,go=true){cur=I[k];au.src=`/radio/a/${k}.mp3`;$('#kind').textContent=KIND[cur.type];$('#name').textContent=cur.n;$('#by').textContent=cur.by;$('#words').textContent=cur.t.join(' ');$('#get').hidden=cur.type!=='song';$('#get').href=`/radio/a/${k}.mp3`;$('#get').download=`jims-radio-${cur.n.toLowerCase().replace(/[^a-z]+/g,'-')}.mp3`;$('#fr').textContent=freq(k).toFixed(1);$$('#list button').forEach(b=>b.setAttribute('aria-current',b.dataset.k===k));fill();const nx=R.q.find(x=>I[x].type==='song');$('#next').textContent=nx?`Next song: ${I[nx].n}`:'';
 if('mediaSession'in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:cur.n,artist:cur.by,album:'Jims Radio',artwork:[{src:'/radio/cover.png',sizes:'512x512',type:'image/png'}]});if(go)au.play().catch(()=>{})}
const next=()=>{if(cur)past.push(cur.k);load(R.next())},back=()=>{if(au.currentTime>4||!past.length){au.currentTime=0;return}R.q.unshift(cur.k);load(past.pop())},toggle=()=>{if(!cur)return next();au.paused?au.play():au.pause()};
au.onended=next;au.onerror=()=>{if(cur&&navigator.onLine){say('That one’s lost in the post. Skipping it.');setTimeout(next,900)}else say('No signal. Check your connection.')};
const st=()=>{const on=!au.paused;$('#play').setAttribute('aria-label',on?'Pause':'Play');$('#play').classList.toggle('on',on);$('.set').classList.toggle('live',on);if(on)loop()};au.onplay=au.onpause=st;
$('#play').onclick=toggle;$('#fwd').onclick=next;$('#rew').onclick=back;$('#vol').value=v.vol;au.volume=v.vol/100;$('#vol').oninput=e=>{v.vol=+e.target.value;au.volume=v.vol/100;keep('radio',v)};
for(const k of['ad','bulletin','link']){const c=$('#t-'+k);c.checked=v[k];c.onchange=()=>{v[k]=c.checked;keep('radio',v);R.q=R.q.filter(x=>I[x].type!==k||v[k]);fill();say(v[k]?'Back on the air.':k==='ad'?'No ads. The sponsors are upset.':k==='bulletin'?'No bulletins. The Department has noted this.':'The DJ has been sent for a tea.')}}
if('mediaSession'in navigator)for(const[a,f]of[['play',toggle],['pause',toggle],['nexttrack',next],['previoustrack',back]])try{navigator.mediaSession.setActionHandler(a,f)}catch{}
addEventListener('keydown',e=>{if(/INPUT|BUTTON|A/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();toggle()}if(e.code==='ArrowRight')next();if(e.code==='ArrowLeft')back()});
$('#list').innerHTML=[['Music','song'],['Ads','ad'],['Bulletins','bulletin']].map(([h,t])=>`<section><h2>${h}</h2><ul>${keys(t).map(k=>`<li><button type="button" data-k="${k}"><span><b>${esc(I[k].n)}</b>${t==='song'?`<i>${esc(I[k].by)}</i>`:''}</span><em>${mm(I[k].d)}</em></button></li>`).join('')}</ul></section>`).join('');
$$('#list button').forEach(b=>b.onclick=()=>{if(cur)past.push(cur.k);load(b.dataset.k);if(innerWidth<900)$('.set').scrollIntoView({behavior:'smooth'})});
// the dial and the level strip
const D=$('#dial'),W=$('#wave'),dx=D.getContext('2d'),wx=W.getContext('2d');let nf=88.1,raf=0;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){for(const c of[D,W]){const r=c.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1);c.width=r.width*k;c.height=r.height*k}paint()}
function paint(){let w=D.width,h=D.height,k=w/D.clientWidth;const on=!au.paused,X=f=>w*(.03+.94*(f-87)/22);const g=dx.createRadialGradient(w/2,h*.4,10,w/2,h*.5,w*.6);g.addColorStop(0,on?'#f3e6b8':'#3b3a33');g.addColorStop(1,on?'#c79a3c':'#23231f');dx.fillStyle=g;dx.fillRect(0,0,w,h);dx.fillStyle=on?'#2a1c06':'#8b8778';dx.textAlign='center';
 for(let f=87;f<=109.01;f+=.2){const m=Math.abs(f-Math.round(f))<.05,x=X(f);dx.fillRect(x-.5*k,h*.5,(m?2:1)*k,h*(m?.2:.1));if(m&&Math.round(f)%(w/k<560?4:2)===0){dx.font=`500 ${15*k}px Saira`;dx.fillText(Math.round(f),x,h*.5-9*k)}}
 for(const i of order){const t=I[i].type;if(t==='link')continue;dx.fillStyle=on?{song:'#1d4f8c',ad:'#a02f26',bulletin:'#2a1c06'}[t]:'#6f6b5e';const x=X(freq(i));if(t==='song'){dx.beginPath();dx.arc(x,h*.84,5*k,0,7);dx.fill()}else dx.fillRect(x-1.5*k,h*.8,3*k,9*k)}
 const x=X(nf);dx.fillStyle='rgba(0,0,0,.35)';dx.fillRect(x+2*k,0,3*k,h);dx.fillStyle='#d0382b';dx.fillRect(x-1.5*k,0,3*k,h);
 w=W.width;h=W.height;wx.clearRect(0,0,w,h);if(!cur)return;const n=cur.p.length,t=au.currentTime*10,bw=Math.max(2*k,w/n);const c={song:C.command,ad:C.red,bulletin:C.hazard,link:C.bone}[cur.type];
 for(let a=0;a<w;a+=4*k){const i=a/w*n|0,l=parseInt(cur.p[i],36)/35,H=Math.max(2*k,l*h);wx.fillStyle=i<=t?c:'#33404e';wx.fillRect(a,(h-H)/2,2.6*k,H)}}
function loop(){cancelAnimationFrame(raf);const f=()=>{if(cur){const t=freq(cur.k);nf+=(t-nf)*(calm?1:.07);if(!au.paused&&!calm){const l=parseInt(cur.p[au.currentTime*10|0]||'0',36)/35;$('#cone').style.transform=`scale(${1+l*.035})`}}paint();$('#time').textContent=cur?`${mm(au.currentTime)} / ${mm(cur.d)}`:'';seek();if(!au.paused||(cur&&Math.abs(nf-freq(cur.k))>.05))raf=requestAnimationFrame(f)};f()}
const seek=()=>{const s=$('#seek');s.max=cur?cur.d:1;if(!drag)s.value=au.currentTime;s.setAttribute('aria-valuetext',cur?`${mm(au.currentTime)} of ${mm(cur.d)}`:'')};$('#seek').oninput=e=>{if(cur){au.currentTime=+e.target.value;loop()}};
D.onclick=e=>{const r=D.getBoundingClientRect(),f=87+((e.clientX-r.left)/r.width-.03)/.94*22;let b=order.filter(k=>I[k].type!=='link').reduce((a,k)=>Math.abs(freq(k)-f)<Math.abs(freq(a)-f)?k:a);if(cur)past.push(cur.k);load(b)};
new ResizeObserver(size).observe(D);document.fonts.ready.then(size);window.__radio={I,get q(){return R.q},get cur(){return cur}};
// pick up whatever the little radio was playing, and hand it back on the way out
const was=recall();if(was&&I[was.k]){R.q=(was.q||[]).filter(k=>I[k]);load(was.k,false);au.addEventListener('loadedmetadata',()=>{au.currentTime=Math.min(was.t||0,cur.d-1)},{once:true});if(was.on)au.play().catch(()=>{say('Click anywhere to carry on.');addEventListener('pointerdown',e=>{if(!e.target.closest('button,a,input'))au.play().catch(()=>{})},{once:true})});else au.load()}
addEventListener('pagehide',()=>note(cur&&{k:cur.k,t:au.currentTime,q:R.q,on:!au.paused,open:!au.paused}));
const hush=alone(()=>au.pause());au.addEventListener('play',hush);
