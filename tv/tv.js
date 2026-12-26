// Jims TV. Works out what's on from the clock, so everybody who turns it on sees the same thing at the same time.
const $ = s => document.querySelector(s), BASE = '/training/';
const mm = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
const clock = ms => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const BREAK_EVERY = 70; // seconds of film between ad breaks
const set = $('#set'), pair = [...document.querySelectorAll('#glass video')], snow = $('#snow'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = (() => { try { return JSON.parse(localStorage.jimsTV) || {}; } catch { return {}; } })();
const keep = () => { try { localStorage.jimsTV = JSON.stringify({ vol: store.vol, mute: store.mute }); } catch {} };
let S, CH, ch = 1, on = false, at = 0, chain = [], front = 0, begun = 0, wanted = 0, bad = 0, nags = 0, ticket = 0, held = false;
const v = () => pair[front], other = () => pair[1 - front];

// A channel is a loop of things to play, each knowing when it starts in the loop
function loop(list) { let t = 0; const items = list.map(i => { const o = { ...i, at: t }; t += i.s; return o; }); return { items, len: t }; }
function schedule() {
  const out = []; let since = 0, ad = 0, br = 0;
  const stop = () => {
    out.push({ ...S.into[br % S.into.length], k: 'break' });
    for (let i = 0; i < 2; i++) out.push({ ...S.ads[ad++ % S.ads.length], k: 'ad' });
    out.push({ ...S.outof[br % S.outof.length], k: 'break' }); br++; since = 0;
  };
  for (const f of S.films) { out.push({ ...f, k: 'film' }); since += f.s; if (since >= BREAK_EVERY) stop(); }
  if (since) stop();
  return loop(out);
}
const nowOn = (c, ms = Date.now()) => { const p = ms / 1000 % c.len; let i = c.items.length - 1; while (i && c.items[i].at > p) i--; return { i, t: p - c.items[i].at }; };

// Big copies on big screens, small ones on phones and slow lines
function url(it) {
  const net = navigator.connection || {}, wide = $('#glass').clientWidth * Math.min(devicePixelRatio || 1, 2);
  return BASE + it.id + (it.small && (wide < 1100 || net.saveData || /2g|3g/.test(net.effectiveType || '') || it.fell) ? '-discord' : '') + '.mp4';
}

/* ---- the picture ---- */
let fuzz = 0;
function snowOn() {
  snow.hidden = false; if (calm || fuzz) return;
  const x = snow.getContext('2d'), d = x.createImageData(snow.width, snow.height), p = new Uint32Array(d.data.buffer);
  const go = () => { for (let i = 0; i < p.length; i++) { const g = Math.random() * 200 | 0; p[i] = 0xff000000 | g << 16 | g << 8 | g; } x.putImageData(d, 0, 0); fuzz = snow.hidden ? 0 : setTimeout(go, 45); };
  go();
}
const snowOff = () => { snow.hidden = true; clearTimeout(fuzz); fuzz = 0; };
const cue = (el, it, t) => { const u = url(it); if (el.dataset.u !== u) { el.dataset.u = u; el.src = u; } el.preload = 'auto'; if (t > .4 || el.currentTime > .1) { const go = () => { el.currentTime = Math.min(t, Math.max(0, (el.duration || t + 1) - .5)); }; el.readyState ? go() : el.addEventListener('loadedmetadata', go, { once: true }); } };

function play(i, t = 0, quiet) {
  const me = ++ticket, it = chain[at = (i + chain.length) % chain.length], next = other(), ready = next.dataset.u === url(it) && next.readyState > 2 && t < .4;
  held = false; if (!ready && !quiet) snowOn();
  v().pause(); front = 1 - front; const el = v(); cue(el, it, t);
  el.volume = store.vol / 100; el.muted = store.mute; begun = Date.now() - t * 1000; paint();
  const show = () => { if (me !== ticket) return; pair.forEach(p => p.classList.toggle('front', p === el)); snowOff(); bad = 0; begun = Date.now() - el.currentTime * 1000; tick(); };
  el.onplaying = show;
  el.play().catch(e => { if (me === ticket && e.name === 'NotAllowedError') { snowOff(); held = true; paint(); } });
}
function lost() {
  const it = chain[at]; if (!on) return;
  if (it.small && !it.fell) { it.fell = 1; delete v().dataset.u; return play(at, 0); }
  if (++bad > 3) { snowOn(); $('#name').textContent = 'No signal'; $('#by').textContent = 'Check your connection, or ask the penguin.'; return; }
  setTimeout(() => on && play(at + 1), 900);
}
pair.forEach(el => {
  el.addEventListener('ended', () => { if (el === v() && on) play(at + 1, 0, true); });
  el.addEventListener('error', () => { if (el === v() && el.dataset.u) lost(); else delete el.dataset.u; });
  el.addEventListener('waiting', () => { if (el === v() && on && el.currentTime < .2) snowOn(); });
  el.addEventListener('timeupdate', () => { if (el === v()) tick(); });
  for (const e of ['play', 'pause']) el.addEventListener(e, () => el === v() && paint());
});

/* ---- live or behind ---- */
function behind() { // seconds between this and the live picture, the short way round the loop
  const c = CH[ch]; if (!on) return 0; const mine = chain[at].at + v().currentTime, live = Date.now() / 1000 % c.len; let d = live - mine; if (d > c.len / 2) d -= c.len; if (d < -c.len / 2) d += c.len; return d;
}
const goLive = () => { const n = nowOn(CH[ch]); play(n.i, n.t); };

function power() {
  if (on) { on = false; ticket++; pair.forEach(p => p.pause()); snowOff(); set.classList.remove('on'); paint(); return; }
  on = true; set.classList.add('on');
  // phones only let a video start by itself later if it was started once by a tap
  const b = pair[front]; if (!b.dataset.u) { b.muted = true; const n = nowOn(CH[ch]); b.dataset.u = url(chain[(n.i + 1) % chain.length]); b.src = b.dataset.u; const p = b.play(); p && p.then(() => { if (b !== v()) { b.pause(); b.currentTime = 0; } }).catch(() => {}); }
  goLive();
}
function tune(n, dontPlay) {
  ch = n; chain = CH[n].items; at = 0; document.querySelectorAll('[data-ch]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ch === n));
  if (on && !dontPlay) { snowOn(); goLive(); } lists(); paint();
}

/* ---- words ---- */
const KIND = { film: 'Now showing', ad: 'Advertisement', break: 'Jims TV', test: 'Jims TV' };
const label = it => it.k === 'break' ? 'Back in a moment' : it.t;
let said = '';
function paint() {
  if (!S) return; const it = on ? chain[at] : chain[nowOn(CH[ch]).i], run = on && !v().paused;
  const words = on ? KIND[it.k] : 'On right now', name = label(it), by = it.k === 'film' ? it.by : it.k === 'ad' ? 'A word from our sponsors' : it.k === 'test' ? 'Please stand by' : 'The Department is changing the tape';
  if (said !== words + name) { said = words + name; $('#kind').textContent = words; $('#name').textContent = name; $('#by').textContent = by; }
  $('#play').classList.toggle('on', run); $('#play').setAttribute('aria-label', run ? 'Pause' : 'Play');
  $('#power').setAttribute('aria-pressed', on); $('#power span').textContent = on ? 'Turn it off' : 'Turn it on'; $('#off').hidden = on;
  for (const b of ['#play', '#skip', '#mute', '#full']) $(b).disabled = !on;
  $('#held').hidden = !held;
  $('#mute').textContent = store.mute ? 'Sound on' : 'Mute'; $('#vol').value = store.mute ? 0 : store.vol;
  if (!on || it.k !== 'ad') nags = 0;
  $('#skip').textContent = it.k === 'ad' && on ? nags ? $('#skip').textContent : 'Skip ad' : 'Skip';
  tick(); mark();
  if ('mediaSession' in navigator && on) navigator.mediaSession.metadata = new MediaMetadata({ title: name, artist: by, album: 'Jims TV', artwork: [{ src: 'card.webp', sizes: '960x540', type: 'image/webp' }] });
}
function tick() {
  if (!S) return; const el = v(), it = chain[at];
  if (on) { const d = el.duration || it.s, left = Math.max(0, d - el.currentTime); $('#bar i').style.width = `${Math.min(100, el.currentTime / d * 100)}%`; $('#left').textContent = `${mm(left)} left`; if (left < 14 && !el.paused) { const n = chain[(at + 1) % chain.length], o = other(); if (o.dataset.u !== url(n)) cue(o, n, 0); } }
  else { $('#bar i').style.width = 0; $('#left').textContent = ''; }
  const b = behind(), live = on && Math.abs(b) < 12; $('#live').hidden = !on || live; $('#onair').textContent = !on ? 'Off' : live ? 'Live' : b > 0 ? `${mm(b)} behind` : `${mm(-b)} early`; set.classList.toggle('live', live);
}
function row(it, side, act, big) {
  const b = document.createElement('button'); b.type = 'button'; const a = document.createElement('span'), n = document.createElement('b'), s = document.createElement('i'), e = document.createElement('em');
  n.textContent = label(it); s.textContent = big; e.textContent = side; a.append(n); if (big) a.append(s); b.append(a, e); b.onclick = act; b.dataset.id = it.id; return b;
}
function lists() {
  const c = CH[1], n = nowOn(c), box = $('#next'); box.textContent = ''; let ms = Date.now() - n.t * 1000, i = n.i, rows = 0, ads = 0;
  // the guide only bothers with films, and says when it's ads
  while (rows < 9) {
    const it = c.items[i % c.items.length], k = i % c.items.length;
    if (it.k === 'film') { box.append(row(it, rows === 0 && i === n.i ? 'Now' : clock(ms), () => jump(1, k), it.by)); rows++; ads = 0; }
    else if (!ads) { const e = row({ id: 'x', k: 'ad', t: 'Adverts' }, i === n.i ? 'Now' : clock(ms), () => jump(1, k), ''); e.className = 'thin'; box.append(e); ads = 1; rows++; }
    ms += it.s * 1000; i++;
  }
  mark();
}
function jump(n, i) { const was = on; if (ch !== n) tune(n, true); if (!was) { on = true; set.classList.add('on'); const b = pair[front]; b.muted = true; b.play().catch(() => {}); } play(i); $('#set').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }
const mark = () => { const id = on ? chain[at].id : ''; document.querySelectorAll('#films button,#ads button').forEach(b => b.setAttribute('aria-current', b.dataset.id === id)); };

/* ---- buttons ---- */
const NAG = ['No', 'Ask nicely', 'Nearly', 'Fine. Skip'];
function skip() { if (chain[at].k === 'ad' && nags < NAG.length) { $('#skip').textContent = NAG[nags++]; return; } nags = 0; play(at + 1); }
const pause = () => { if (!on) return power(); const el = v(); if (el.paused) { held = false; el.play().catch(() => {}); } else el.pause(); };
const loud = n => { store.vol = Math.max(0, Math.min(100, n)); store.mute = store.vol === 0; pair.forEach(p => { p.volume = store.vol / 100; }); v().muted = store.mute; keep(); paint(); };
const mute = () => { store.mute = !store.mute; if (!store.mute && !store.vol) store.vol = 60; v().volume = store.vol / 100; v().muted = store.mute; keep(); paint(); };
const full = () => { const g = $('#glass'); if (document.fullscreenElement) document.exitFullscreen(); else if (g.requestFullscreen) g.requestFullscreen().catch(() => {}); else if (v().webkitEnterFullscreen) v().webkitEnterFullscreen(); };

async function start() {
  try { const r = await fetch('schedule.json'); if (!r.ok) throw 0; S = await r.json(); } catch { $('#name').textContent = 'No signal'; $('#by').textContent = 'The schedule wouldn’t load. Try the page again.'; return; }
  store.vol ??= 80; store.mute ??= false;
  CH = { 1: schedule(), 2: loop(S.ads.map(a => ({ ...a, k: 'ad' }))), 3: loop(S.penguin.map(a => ({ ...a, k: 'test' }))) };
  S.films.forEach(f => $('#films').append(row(f, mm(f.s), () => jump(1, CH[1].items.findIndex(i => i.id === f.id)), f.by)));
  S.ads.forEach(a => $('#ads').append(row(a, mm(a.s), () => jump(2, CH[2].items.findIndex(i => i.id === a.id)), '')));
  $('#power').onclick = $('#off').onclick = power; $('#play').onclick = pause; $('#held').onclick = pause; $('#skip').onclick = skip; $('#mute').onclick = mute; $('#full').onclick = full; $('#live').onclick = goLive;
  $('#vol').oninput = e => loud(+e.target.value); document.querySelectorAll('[data-ch]').forEach(b => { b.onclick = () => tune(+b.dataset.ch); });
  $('#picture').onclick = () => on && pause(); $('#picture').ondblclick = full;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !on || e.target.closest('input,button,a,select,textarea,summary')) return; const k = e.key.toLowerCase();
    if (k === ' ') pause(); else if (k === 'm') mute(); else if (k === 'f') full(); else if ('123'.includes(k)) tune(+k); else return; e.preventDefault();
  });
  if ('mediaSession' in navigator) for (const [a, f] of [['play', pause], ['pause', pause], ['nexttrack', () => play(at + 1)]]) try { navigator.mediaSession.setActionHandler(a, f); } catch {}
  // the radio and the telly don't talk over each other
  if (self.BroadcastChannel) new BroadcastChannel('jims-radio').onmessage = () => { if (on && !v().paused && !v().muted) v().pause(); };
  tune(1); setInterval(() => { if (document.hidden) return; if (!on) paint(); else tick(); }, 1000); setInterval(() => document.hidden || lists(), 20000);
}
start();
