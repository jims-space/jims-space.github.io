// The Jims Radio schedule: what there is to play and what comes next. Used by the radio page and the little radio.
const SONG={hold:['Please Hold','The Waiting Room','You’re third in the queue. You’ve always been third.'],mow:['Mow by Mow','Barry and the Clippings','Recorded live on the eastern lawn at a legal cutting height.'],sunrise:['Orison Sunrise','Low Orbit','For driving slowly past a cloud.'],council:['The Council Approves','Band of the Department','Please stand. If you’re already standing, stand more.'],penguin:['Penguin Walk','Hangar 3 Trio','Nobody has asked who the third one is.'],dead:['Dead in the Water','No Fuel','For anyone waiting on a lift. We’re coming.']};
const AD={a1:'Stay-Ons trousers',a2:'Barry’s Used Ships',a3:'The Kettle 9000',a4:'Reasonable Doubt Insurance',a5:'Grass',a6:'Visit Daymar'},BUL={b1:'Morale',b2:'The bomb',b3:'The kettle',b4:'Traffic',b5:'The lawn report',b6:'The shipping forecast',b7:'A correction'};
export const KIND={song:'Now playing',ad:'Advertisement',bulletin:'Bulletin',link:'On air'},mm=s=>`${s/60|0}:${String(s%60|0).padStart(2,'0')}`;
// v says which of ads, bulletins and the DJ are allowed on
export async function station(v){
  const r=await fetch('/radio/programme.json');if(!r.ok)throw Error('No signal');const P=await r.json();
  const I=Object.fromEntries(Object.entries(P).map(([k,p])=>[k,{k,...p,...(SONG[k]?{type:'song',n:SONG[k][0],by:SONG[k][1],t:[SONG[k][2]]}:k[0]==='a'&&AD[k]?{type:'ad',n:AD[k],by:'A word from our sponsors'}:k[0]==='b'?{type:'bulletin',n:BUL[k],by:'Department of Propaganda'}:{type:'link',n:'Jims Radio',by:'Live from Hangar 3'})}]));
  const keys=t=>Object.keys(I).filter(k=>I[k].type===t),bag={},order=Object.keys(I).sort((a,b)=>(a.charCodeAt(1)*7+a.charCodeAt(0)*13)%29-(b.charCodeAt(1)*7+b.charCodeAt(0)*13)%29);
  const pick=t=>{if(!bag[t]?.length){const L=keys(t);for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}if(L.length>1&&L[0]===bag['last'+t])L.push(L.shift());bag[t]=L}return bag['last'+t]=bag[t].shift()};
  let turn=0;const S={I,keys,order,q:['l1'],freq:k=>88.1+order.indexOf(k)*(19.6/(order.length-1)),
    // song, then something to say, then an ad or a bulletin
    fill(){const q=S.q;while(q.length<6){q.push(pick('song'));if(v.link&&turn%2===0)q.push(pick('link'));if(turn%2===0?v.ad:v.bulletin)q.push(pick(turn%2===0?'ad':'bulletin'));else if(v.ad||v.bulletin)q.push(pick(v.ad?'ad':'bulletin'));turn++}},
    next(){S.fill();return S.q.shift()}};
  return S}
// What was on, so the next page can carry on from the same second. It lives in this tab only
const KEY='jimsRadio';
export const recall=()=>{try{const s=JSON.parse(sessionStorage.getItem(KEY));return s&&s.k?s:null}catch{return null}},note=s=>{try{s?sessionStorage.setItem(KEY,JSON.stringify(s)):sessionStorage.removeItem(KEY)}catch{}};
// Only one radio at a time, however many tabs are open
export const alone=stop=>{if(!self.BroadcastChannel)return()=>{};const c=new BroadcastChannel('jims-radio');c.onmessage=stop;return()=>c.postMessage(1)};
