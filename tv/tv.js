// Jims TV. Channels 1 to 3 work out what's on from the clock, so everybody who turns it on sees the same thing at the same time.
// Channel 4 is JimFlix, which plays whatever you picked and then the rest of that row.
const $ = s => document.querySelector(s), BASE = '/training/';
const mm = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
const clock = ms => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const BREAK_EVERY = 70; // seconds of film between ad breaks
const FLIX = 4, tv = $('#tv'), pair = [...document.querySelectorAll('#glass video')], snow = $('#snow'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = (() => { try { return JSON.parse(localStorage.jimsTV) || {}; } catch { return {}; } })();
const keep = () => { try { localStorage.jimsTV = JSON.stringify({ vol: store.vol, mute: store.mute, who: store.who, spot: store.spot }); } catch {} };
let S, CH, ch = 1, on = false, at = 0, chain = [], front = 0, begun = 0, wanted = 0, bad = 0, nags = 0, ticket = 0, held = false, idle = 0, asking = false, ident = 0;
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
  if (it.src) return it.src;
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
  held = asking = false; if (!ready && !quiet && !ident) snowOn();
  v().pause(); front = 1 - front; const el = v(); cue(el, it, t);
  el.volume = store.vol / 100; el.muted = store.mute; begun = Date.now() - t * 1000; paint();
  const show = () => { if (me !== ticket) return; if (ident) { el.pause(); return; } pair.forEach(p => p.classList.toggle('front', p === el)); snowOff(); bad = 0; begun = Date.now() - el.currentTime * 1000; tick(); };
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
  el.addEventListener('ended', () => {
    if (el !== v() || !on) return; if (ch === FLIX) { forget(chain[at].id); if (++idle >= 5) { held = asking = true; return paint(); } }
    play(at + 1, 0, true);
  });
  el.addEventListener('error', () => { if (el === v() && el.dataset.u) lost(); else delete el.dataset.u; });
  el.addEventListener('waiting', () => { if (el === v() && on && el.currentTime < .2) snowOn(); });
  el.addEventListener('timeupdate', () => { if (el === v()) { tick(); if (ch === FLIX) spot(); } });
  for (const e of ['play', 'pause']) el.addEventListener(e, () => el === v() && paint());
});

/* ---- live or behind ---- */
function behind() { // seconds between this and the live picture, the short way round the loop
  const c = CH[ch]; if (!on || ch === FLIX) return 0; const mine = chain[at].at + v().currentTime, live = Date.now() / 1000 % c.len; let d = live - mine; if (d > c.len / 2) d -= c.len; if (d < -c.len / 2) d += c.len; return d;
}
const goLive = () => { if (ch === FLIX) return tune(1); const n = nowOn(CH[ch]); play(n.i, n.t); };

function power() {
  if (on) { on = false; ticket++; endIdent(); pair.forEach(p => p.pause()); snowOff(); tv.classList.remove('on'); if (ch === FLIX) tune(1); shelves(); paint(); return; }
  on = true; tv.classList.add('on');
  // phones only let a video start by itself later if it was started once by a tap
  const b = pair[front]; if (!b.dataset.u) { b.muted = true; const n = nowOn(CH[ch]); b.dataset.u = url(chain[(n.i + 1) % chain.length]); b.src = b.dataset.u; const p = b.play(); p && p.then(() => { if (b !== v()) { b.pause(); b.currentTime = 0; } }).catch(() => {}); }
  goLive();
}
function tune(n, dontPlay) {
  if (n === FLIX && !dontPlay) { $('#jimflix').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); return; }
  endIdent(); idle = 0; if (on) osd(n);
  ch = n; chain = CH[n].items; at = 0; document.querySelectorAll('[data-ch]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ch === n));
  if (on && !dontPlay) { snowOn(); goLive(); } if (n !== FLIX) lists(); paint();
}

/* ---- words ---- */
const KIND = { film: 'Now showing', ad: 'Advertisement', break: 'Jims TV', test: 'Jims TV' };
const label = it => it.k === 'break' ? 'Back in a moment' : it.t;
let said = '';
function paint() {
  if (!S) return; const it = on ? chain[at] : chain[nowOn(CH[ch]).i], run = on && !v().paused;
  const words = on ? KIND[it.k] : 'On right now', name = label(it), by = it.k === 'film' ? it.by : ch === FLIX ? 'You chose this' : it.k === 'ad' ? 'A word from our sponsors' : it.k === 'test' ? 'Please stand by' : 'The Department is changing the tape';
  if (said !== words + name) { said = words + name; $('#kind').textContent = words; $('#name').textContent = name; $('#by').textContent = by; }
  $('#play').classList.toggle('on', run); $('#play').setAttribute('aria-label', run ? 'Pause' : 'Play');
  $('#power').setAttribute('aria-pressed', on); $('#power span').textContent = on ? 'Turn it off' : 'Turn it on'; $('#off').hidden = on;
  for (const b of ['#play', '#skip', '#mute', '#full']) $(b).disabled = !on;
  $('#held').hidden = !held; $('#held').textContent = asking ? 'Are you still watching, Jim?' : 'Press to carry on';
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
  const b = behind(), flix = on && ch === FLIX, live = on && !flix && Math.abs(b) < 12; $('#live').hidden = !on || live; $('#onair').textContent = !on ? 'Off' : flix ? 'On demand' : live ? 'Live' : b > 0 ? `${mm(b)} behind` : `${mm(-b)} early`; tv.classList.toggle('live', live);
}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const poster = (id, big) => `posters/${id.replace('ads/', 'ad-')}${big ? '-big' : ''}.webp`;

/* ---- the guide ---- */
const press = ms => clock(ms).replace(/\s?[ap]\.?m\.?$/i, '').replace(':', '.'); // 8.15, as the papers had it
const BIRO = 'M5 22C-2 60 4 92 46 95 90 98 101 72 99 44 97 12 70 3 38 5 14 7 -1 22 1 50';
function slot(when, title, about, act, now) {
  const b = el('button', 'slot' + (about ? '' : ' thin')), s = el('span'); s.append(el('b', '', title)); if (about) s.append(el('em', '', about)); b.append(el('i', '', now ? 'Now' : when), s); b.onclick = act;
  if (now && about) b.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${BIRO}"/></svg>`); return b;
}
function* ahead(c) { const n = nowOn(c); let ms = Date.now() - n.t * 1000, i = n.i; for (let first = true; ; first = false, i++) { const k = i % c.items.length, it = c.items[k]; yield { it, k, ms, now: first }; ms += it.s * 1000; } }
const BREAKS = ['Adverts', 'Adverts. Put the kettle on, politely', 'More adverts', 'Adverts. Sorry', 'The same adverts', 'Adverts. Barry insists'], brk = k => CH[1].items.slice(0, k + 1).filter((it, i, a) => it.k !== 'film' && a[i - 1]?.k === 'film').length % BREAKS.length;
let pick = null;
function lists() {
  const d = new Date(), day = d.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }); $('#date').textContent = `${day} ${d.getFullYear() + 930}`;
  // channel 1 only bothers with films, and says when it's ads
  const box = $('#next'), seen = []; box.textContent = ''; let ads = false, films = 0;
  for (const { it, k, ms, now } of ahead(CH[1])) {
    if (it.k === 'film') { if (films === 7) break; films++; ads = false; seen.push({ it, k, ms, now }); box.append(slot(press(ms), it.t, it.d, () => jump(1, k), now)); }
    else if (!ads) { ads = true; box.append(slot(press(ms), BREAKS[brk(k)], '', () => jump(1, k), now)); }
  }
  // the pick is the longest film still to come tonight
  pick = seen.slice(1).reduce((a, b) => b.it.s > a.it.s ? b : a); const p = $('#pick'), img = p.querySelector('img'), src = poster(pick.it.id);
  if (img.getAttribute('src') !== src) img.src = src; p.querySelector('b').textContent = pick.it.t; p.querySelector('.when').textContent = `${press(pick.ms)}, channel 1`; p.querySelector('em').textContent = `${pick.it.d} ${mm(pick.it.s)}, or longer if the penguin sits on something.`;
  let n = 0; $('#next2').textContent = ''; for (const { it, k, ms, now } of ahead(CH[2])) { if (n++ === 5) break; $('#next2').append(slot(press(ms), it.t, '', () => jump(2, k), now)); }
  n = 0; $('#next3').textContent = ''; for (const { it, ms, now } of ahead(CH[3])) { if (n === 5) break; $('#next3').append(slot(press(ms), it.t + ['', ' (repeat)', ' (repeat of the repeat)', ' (director’s cut)', ' (repeat)'][n++], '', () => jump(3, 0), now)); }
}
function wake() { if (on) return; on = true; tv.classList.add('on'); const b = pair[front]; b.muted = true; b.play().catch(() => {}); }
const look = () => $('#tv').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
function jump(n, i) { wake(); if (ch !== n) tune(n, true); play(i); look(); }

/* ---- JimFlix ---- */
const ALL = {}, spots = () => store.spot ??= {};
function spot() { const it = chain[at], t = v().currentTime; if (it.k !== 'film' || v().paused || Math.abs(t - (spots()[it.id] || 0)) < 5) return; if (t > it.s - 6) return forget(it.id); delete store.spot[it.id]; store.spot[it.id] = t | 0; keep(); }
function forget(id) { if (spots()[id]) { delete store.spot[id]; keep(); } }
function watch(ids, i, t = 0) {
  const items = ids.map(id => ({ ...ALL[id], at: 0 })); CH[FLIX] = { items, len: 1 }; wake(); tune(FLIX, true);
  if (!calm) startIdent(); play(i, t); look();
}
// the ident plays over the top while the film loads underneath
function startIdent() {
  $('#ident').hidden = false; clearTimeout(ident); thud();
  ident = setTimeout(() => { endIdent(); if (!on) return; const me = v(); me.play().catch(() => { held = true; paint(); }); if (me.readyState < 3) snowOn(); }, 1250);
}
function endIdent() { clearTimeout(ident); ident = 0; $('#ident').hidden = true; }
let sound;
function thud() { // two knocks on a hangar door
  if (store.mute || !store.vol) return;
  try {
    sound ??= new AudioContext(); sound.resume(); const now = sound.currentTime + .05;
    for (const [d, f, g] of [[0, 92, .5], [.2, 69, .9]]) for (const [m, k, len] of [[1, 1, .9], [2.76, .22, .5], [5.4, .1, .25]]) {
      const o = sound.createOscillator(), a = sound.createGain(), t = now + d; o.frequency.setValueAtTime(f * m * 1.6, t); o.frequency.exponentialRampToValueAtTime(f * m, t + .06);
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * k * store.vol / 160, t + .006); a.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(a).connect(sound.destination); o.start(t); o.stop(t + len);
    }
  } catch {}
}
const logo = e => { e.textContent = ''; [...'JIMFLIX'].forEach((c, i) => { const l = el('i', '', c); l.style.transform = `scaleY(${1 + Math.abs(i - 3) ** 1.6 * .036})`; e.append(l); }); };
function tile(ids, i, t) {
  const it = ALL[ids[i]], b = el('button', 'tile'), s = el('span'), img = el('img'); img.src = poster(it.id); img.alt = ''; img.loading = 'lazy'; img.width = 480; img.height = 270;
  s.append(el('b', '', it.t), el('em', '', mm(t ? it.s - t : it.s))); b.append(img, s); b.title = it.d; b.dataset.id = it.id; b.onclick = () => watch(ids, i, t);
  if (t) { const u = el('u'); u.style.width = `${t / it.s * 100}%`; b.append(u); } return b;
}
function shelf(title, ids, kind) {
  const box = el('div', 'shelf' + (kind === 'top' ? ' top5' : '')), strip = el('div', 'strip'); box.append(el('h3', '', title), strip);
  ids.forEach((id, i) => { const t = tile(ids, i, kind === 'on' ? spots()[id] : 0); if (kind === 'top') { const r = el('div', 'rank'); r.append(el('b', '', i + 1), t); strip.append(r); } else strip.append(t); });
  const edge = () => { box.classList.toggle('back', strip.scrollLeft > 8); box.classList.toggle('more', strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 8); };
  for (const [c, d, name] of [['l', -1, 'Back'], ['r', 1, 'More']]) { const n = el('button', 'nudge ' + c, d < 0 ? '‹' : '›'); n.setAttribute('aria-label', `${name}: ${title}`); n.onclick = () => strip.scrollBy({ left: d * strip.clientWidth * .8, behavior: calm ? 'auto' : 'smooth' }); box.append(n); }
  strip.addEventListener('scroll', edge, { passive: true }); new ResizeObserver(edge).observe(strip); return box;
}
function shelves() {
  const w = S.who[store.who], begun = Object.keys(spots()).filter(id => ALL[id]).reverse().slice(0, 6), old = [...document.querySelectorAll('.strip')].map(s => [s.previousSibling.textContent, s.scrollLeft]);
  $('#rows').replaceChildren(...begun.length ? [shelf('Carry on watching', begun, 'on')] : [], shelf(w[1], w[2]), ...S.rows.map(r => shelf(...r)));
  for (const s of document.querySelectorAll('.strip')) { const o = old.find(o => o[0] === s.previousSibling.textContent); if (o) s.scrollLeft = o[1]; }
  mark();
}
let bill = 0;
function hero() {
  const order = [...new Set([...S.hero[store.who], ...S.hero.jim])], it = ALL[order[bill % order.length]], h = $('#hero');
  h.querySelector('img').src = poster(it.id, true); h.querySelector('.bill h3').textContent = it.t; h.querySelector('.blurb').textContent = it.d;
  const m = h.querySelector('.meta'); m.textContent = ''; m.append(el('b', '', store.who === 'kevin' ? '100% tick' : store.who === 'penguin' ? '1 fish out of 1' : '100% Jim'), el('span', '', mm(it.s)), el('span', '', 'PG, penguin guidance'));
  $('#hplay').onclick = () => watch(order, order.indexOf(it.id));
}
const FACE = { jim: ['landing', '0% 3%', 400], kevin: ['kevin', '80% 32%', 330], penguin: ['history', '33% 42%', 420], client: ['ad-holdmusic', '93% 22%', 500] };
function profiles() {
  for (const id in S.who) {
    const b = el('button'), [f, p, z] = FACE[id]; b.style.cssText = `background-image:url(posters/${f}.webp);background-size:${z}%;background-position:${p}`; b.setAttribute('aria-label', S.who[id][0]); b.title = S.who[id][0];
    b.onclick = () => { store.who = id; keep(); bill = 0; b.parentNode.childNodes.forEach(x => x.setAttribute('aria-pressed', x === b)); hero(); shelves(); }; b.setAttribute('aria-pressed', store.who === id); $('#who').append(b);
  }
}
const mark = () => { const id = on ? chain[at].id : ''; document.querySelectorAll('.tile').forEach(b => b.setAttribute('aria-current', b.dataset.id === id)); };

/* ---- the set itself ---- */
let osdOff; const osd = n => { const o = $('#osd'); o.textContent = `${n}  ${['', 'Jims', 'Only ads', 'Penguin', 'JimFlix'][n]}`; o.hidden = false; clearTimeout(osdOff); osdOff = setTimeout(() => { o.hidden = true; }, 2600); };
// the light on the wall behind it comes from the picture
const wall = $('#glow').getContext('2d'); setInterval(() => { if (document.hidden || !on || scrollY > innerHeight * 1.5) return; try { wall.globalAlpha = .35; wall.drawImage(snow.hidden ? v() : snow, 0, 0, 32, 18); } catch {} }, 120);
// it's watching you back
if (!calm) addEventListener('pointermove', e => { const r = $('#eye').getBoundingClientRect(), x = e.clientX - r.x - 10, y = e.clientY - r.y - 10, d = Math.hypot(x, y) || 1, k = Math.min(4, d / 30); $('#eye b').style.translate = `${x / d * k}px ${y / d * k}px`; }, { passive: true });

/* ---- buttons ---- */
const NAG = ['No', 'Ask nicely', 'Nearly', 'Fine. Skip'];
function skip() { if (chain[at].k === 'ad' && nags < NAG.length) { $('#skip').textContent = NAG[nags++]; return; } nags = 0; idle = 0; endIdent(); play(at + 1); }
const pause = () => { if (!on) return power(); if (asking) { idle = 0; return play(at + 1); } if (ident) return; idle = 0; const el = v(); if (el.paused) { held = false; el.play().catch(() => {}); } else el.pause(); };
const loud = n => { store.vol = Math.max(0, Math.min(100, n)); store.mute = store.vol === 0; pair.forEach(p => { p.volume = store.vol / 100; }); v().muted = store.mute; keep(); paint(); };
const mute = () => { store.mute = !store.mute; if (!store.mute && !store.vol) store.vol = 60; v().volume = store.vol / 100; v().muted = store.mute; keep(); paint(); };
const full = () => { const g = $('#glass'); if (document.fullscreenElement) document.exitFullscreen(); else if (g.requestFullscreen) g.requestFullscreen().catch(() => {}); else if (v().webkitEnterFullscreen) v().webkitEnterFullscreen(); };

async function start() {
  try { const r = await fetch('schedule.json'); if (!r.ok) throw 0; S = await r.json(); } catch { $('#name').textContent = 'No signal'; $('#by').textContent = 'The schedule wouldn’t load. Try the page again.'; return; }
  store.vol ??= 80; store.mute ??= false; if (!S.who[store.who]) store.who = 'jim';
  S.films.forEach(f => { ALL[f.id] = { ...f, k: 'film' }; }); S.ads.forEach(a => { ALL[a.id] = { ...a, k: 'ad' }; });
  CH = { 1: schedule(), 2: loop(S.ads.map(a => ({ ...a, k: 'ad' }))), 3: loop(S.penguin.map(a => ({ ...a, k: 'test' }))) };
  document.querySelectorAll('.flix').forEach(logo); profiles(); hero(); shelves();
  $('#other').onclick = () => { bill++; hero(); }; $('#pick').onclick = () => jump(1, pick.k);
  $('#power').onclick = $('#off').onclick = power; $('#play').onclick = pause; $('#held').onclick = pause; $('#skip').onclick = skip; $('#mute').onclick = mute; $('#full').onclick = full; $('#live').onclick = goLive;
  $('#vol').oninput = e => loud(+e.target.value); document.querySelectorAll('[data-ch]').forEach(b => { b.onclick = () => tune(+b.dataset.ch); });
  $('#picture').onclick = () => on && pause(); $('#picture').ondblclick = full;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !on || e.target.closest('input,button,a,select,textarea,summary')) return; const k = e.key.toLowerCase();
    if (k === ' ') pause(); else if (k === 'm') mute(); else if (k === 'f') full(); else if ('1234'.includes(k)) tune(+k); else return; e.preventDefault();
  });
  if ('mediaSession' in navigator) for (const [a, f] of [['play', pause], ['pause', pause], ['nexttrack', () => play(at + 1)]]) try { navigator.mediaSession.setActionHandler(a, f); } catch {}
  // the radio and the telly don't talk over each other
  if (self.BroadcastChannel) new BroadcastChannel('jims-radio').onmessage = () => { if (on && !v().paused && !v().muted) v().pause(); };
  tune(1); setInterval(() => { if (document.hidden) return; if (!on) paint(); else tick(); }, 1000); setInterval(() => document.hidden || lists(), 20000);
}
start();
