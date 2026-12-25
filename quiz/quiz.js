import {$,C,CORPS,onCorps,Pen,esc,icon,image,picUrl,painter,savePicture,copyPicture,ready} from '/shared/kit.js';
// Answers always run medical, security, transport, engineering, command. They are shuffled on screen.
const K=Object.keys(CORPS);
const Q=[
['A stranger is lying face down on Daymar. What do you do first?',['Kneel down and ask where it hurts','Find out who did it, and where they live','Work out how to get them in the ship','Check their ship. It’s making a noise','Ask who’s closest, then send two of them']],
['What’s in your backpack?',['Medguns. Several medguns','Ammunition, and a sandwich shaped like ammunition','Someone else’s parcel','A wrench I don’t remember picking up','A clipboard']],
['The ship is on fire. Again. You say:',['“Is anyone burnt? Hold still.”','“Good. They’ll see us coming.”','“This is your pilot. Please ignore the smell.”','“That one’s meant to be on fire.”','“Who else knows about this?”']],
['Pick a snack.',['Something soft, for the client','A sausage, eaten standing','Whatever they sell at the station','Something reheated on the engine','I’ve asked someone to sort snacks']],
['You see a penguin. There shouldn’t be a penguin.',['Check its pulse','Keep it covered','Offer it a seat','Fix the door it came in through','Report it to myself, then approve the report']],
['How do you mow a lawn?',['Gently, and I check on it afterwards','From orbit','In straight lines, at speed','I rebuilt the mower first, so it’s Thursday now','I have a roster for that']]];
const R={
medical:['You’re Medical','medic','medkit','Calm hands, warm voice and no sense of smell. People feel better when you arrive, mostly because of the drugs.','“Don’t worry, we’re here to help.”'],
security:['You’re Security','mando','laser','You stand between trouble and the client, and you brought more trouble. Doors open for you. The rest are opened by you.','“Coming in or going out, you’ll be on our turf.”'],
transport:['You’re Transport','polaris','crate','You get people home. Not always the same way up, but home. You’ve never been lost, only early to the wrong moon.','“Everyone in? Close enough.”'],
engineering:['You’re Engineering','laser','wrench','You hear a rattle and your day improves. Everything you own has been repaired, including things that weren’t broken.','“It’s not supposed to do that. It is now.”'],
command:['You’re Command','command','kettle','You can see the whole plan. Nobody else can, and you’re planning a meeting about it. The kettle is always on.','“I’m not in charge. I’m just the one holding the list.”']};
const box=$('#quiz');let i=0,score,order;
const mix=a=>{a=a.slice();for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
const start=()=>{i=0;score=Object.fromEntries(K.map(k=>[k,0]));ask()};
function ask(){order=mix([0,1,2,3,4]);const[q,a]=Q[i];box.innerHTML=`<p class="step" id="step">Question ${i+1} of ${Q.length}</p><h2 tabindex="-1">${esc(q)}</h2><div class="ans">${order.map(n=>`<button type="button" data-n="${n}">${esc(a[n])}</button>`).join('')}</div>`;if(i)$('h2',box).focus({preventScroll:true});box.scrollIntoView({block:'nearest'})}
box.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b){score[K[b.dataset.n]]+=1+i/100;i++;i<Q.length?ask():result()}if(e.target.id==='again')start();if(e.target.id==='save')savePicture($('#cv'),'jims-corps-'+win);if(e.target.id==='copy')copyPicture($('#cv'))});
let win;
async function card(cv,k){const p=new Pen(cv,1600,900),x=p.x,[t,pic,ic,d,q]=R[k],c=C[k],o=onCorps(k);p.fill(C.void);p.cover(await image(picUrl(pic)),700,0,900,900);p.shade('left','#080B0F',undefined,690,0,910,900,.55);x.fillStyle=c;x.beginPath();x.moveTo(0,0);x.lineTo(1010,0);x.lineTo(830,900);x.lineTo(0,900);x.fill();x.fillStyle='rgba(8,11,15,.55)';x.beginPath();x.moveTo(1010,0);x.lineTo(1036,0);x.lineTo(856,900);x.lineTo(830,900);x.fill();
 p.logo(72,96,72,o,o);p.line('Aptitude test 2954-Q',72,238,30,o,{f:'JP'});p.block(t.replace('You’re ','You’re\n'),72,250,800,250,118,o,{f:'JH',w:700,lh:1.05});p.block(d,72,530,730,180,32,o,{lh:1.4});p.fill(o,72,740,120,5);p.block(q,72,760,700,96,30,o,{f:'JP',w:600,lh:1.3});
 const g=await icon(ic);x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=40;p.icon(g,1360,690,300,.1);x.restore()}
async function result(){win=K.reduce((a,b)=>score[b]>score[a]?b:a);const[t,,,d]=R[win],sum=K.reduce((a,k)=>a+Math.round(score[k]),0);box.innerHTML=`<canvas id="cv" role="img" aria-label="${esc(t)}. ${esc(d)}"></canvas><div class="btns"><button type="button" class="btn" id="save">Save card</button><button type="button" class="btn two" id="copy">Copy card</button><button type="button" class="btn two" id="again">Take it again</button></div>
<div class="after"><div><h2>How you scored</h2><dl>${K.map(k=>`<div style="--c:${C[k]};--w:${Math.round(score[k])/sum*100}%"><dt>${CORPS[k]}</dt><dd>${Math.round(score[k])}</dd></div>`).join('')}</dl></div><div><h2>What now?</h2><p>Nothing here is binding. Recruits try every corps before picking one, and plenty of Jims belong to two. Come and say hello.</p><div class="btns"><a class="btn" href="https://discord.gg/dVFqubwd8P">Join the Discord</a><a class="btn two" href="/jims-site/">Meet the Jims</a></div></div></div>`;await ready();await card($('#cv'),win);scrollTo({top:0})}
start();
