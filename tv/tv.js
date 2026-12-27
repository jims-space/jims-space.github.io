// JimFlix. The films, the adverts, the rows and who's watching all come from schedule.json.
const $ = s => document.querySelector(s), BASE = '/training/';
const mm = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const poster = (id, big) => `posters/${id.replace('ads/', 'ad-')}${big ? '-big' : ''}.webp`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(hover:none)').matches;
const player = $('#player'), stage = $('#stage'), v = $('#stage video'), ALL = {};
const store = (() => { try { return JSON.parse(localStorage.jimsTV) || {}; } catch { return {}; } })();
const keep = () => { try { localStorage.jimsTV = JSON.stringify({ vol: store.vol, mute: store.mute, who: store.who, spot: store.spot }); } catch {} };
let S, list = [], at = 0, from = 0, nags = 0, inARow = 0, asking = false, broken = 0, ident = 0, pushed = false, sound;
const it = () => ALL[list[at]], isAd = () => it().id.startsWith('ads/');
const lock = () => { document.documentElement.style.overflow = player.open || $('#series').open ? 'hidden' : ''; };

/* ---- playing ---- */
// Big copies on big screens, small ones on phones and slow lines
function url(f) {
  const whole = f.src || `${BASE}${f.id}.mp4`, net = navigator.connection || {}, wide = stage.clientWidth * Math.min(devicePixelRatio || 1, 2);
  const little = wide < 1100 || net.saveData || /2g|3g/.test(net.effectiveType || '');
  return f.small && little !== !!f.swap ? whole.replace(/\.mp4$/, '-discord.mp4') : whole;
}
const backdrop = f => stage.style.setProperty('--pic', `url("${new URL(poster(f.id), location.href)}")`); // blurred, either side of the film
function play(i, t = 0) {
  at = (i + list.length) % list.length; from = t; nags = 0; asking = false; hold();
  const f = it(); if (f.yt && !tube.off && !f.own) return tubePlay();
  tubeOff(); if (f.backup === false) return fail();
  backdrop(f); v.poster = poster(f.id, Object.values(S.hero).flat().includes(f.id)); v.src = url(f); v.volume = store.vol / 100; v.muted = store.mute; stage.classList.add('waiting');
  history.replaceState(history.state, '', '#' + it().id); paint(); start();
}
const start = () => tube.on ? tubeStart() : v.play().catch(e => { if (e.name === 'NotAllowedError' && player.open) hold('', 'Play'); });
function hold(words, button) { const h = $('#held'); h.hidden = button == null; h.replaceChildren(...words ? [words] : [], ...button ? [el('span', '', button)] : []); if (button) { $('#go').hidden = true; h.focus(); } show(); }
function watch(ids, i, t = 0, linked) {
  list = ids; inARow = 0; broken = 0; const id = ids[i];
  if (!player.open) { if (!linked) { history.pushState({ film: 1 }, '', '#' + id); pushed = true; } player.showModal(); lock(); $('#play').focus(); }
  if (!calm && !linked) roll(); play(i, t); wake();
}
const shut = () => { if (pushed) history.back(); else { history.replaceState(null, '', location.pathname); player.close(); } };
player.addEventListener('close', () => {
  endIdent(); pushed = false; tubeOff(); if (document.fullscreenElement) document.exitFullscreen(); v.pause(); v.removeAttribute('src'); v.load(); lock(); carry();
  if (ALL[location.hash.slice(1)]) history.replaceState(null, '', location.pathname);
});
player.addEventListener('cancel', e => { e.preventDefault(); shut(); });
const linked = () => { const id = decodeURIComponent(location.hash.slice(1)); if (saga(id)) { if (player.open) player.close(); return open(saga(id)); } if (sheet.open) sheet.close(); if (!ALL[id]) return player.open && player.close(); const row = home(id) ? episodes(home(id), id) : S.rows.map(r => r[1]).find(r => r.includes(id)) || [id]; watch(row, row.indexOf(id), 0, true); };
addEventListener('popstate', linked);

// Off unless schedule.json says "youtube": true. Films then play from YouTube's no-cookie player, with our buttons instead of its own. Its rules say nothing of ours may
// cover the picture, so the buttons sit under it. If YouTube won't play, our own copy does.
// Its rules also say nothing plays before the player is on show, so a film is only cued behind its poster. Then, in view,
// it starts silent, stops on its first frame until a few seconds are in, and goes. Without that, the sound starts before
// the picture. (Pausing any sooner, while it says it's buffering, makes YouTube give up.)
const tube = { on: false, off: false, ready: false, p: null, state: -1, slow: 0, tick: 0, prep: 0, seen: 0, cued: false, warm: false, wait: 0 };
const now = () => tube.on ? (tube.ready && tube.id === it().yt && tube.p.getCurrentTime?.()) || 0 : v.currentTime, running = () => tube.on ? tube.state === 1 : !v.paused;
// always laid out at full size: YouTube starts badly in a box that isn't there yet
const show = () => { const box = $('#tube'); box.hidden = !tube.on; box.style.visibility = $('#held').hidden ? '' : 'hidden'; };
const curtain = el('div', 'curtain'); curtain.append(el('img'), el('i')); curtain.firstChild.alt = ''; $('#tube').append(curtain);
function cover() {
  const f = it(), img = curtain.firstChild, big = Object.values(S.hero).flat().includes(f.id);
  img.classList.toggle('soft', !big); img.src = poster(f.id, big); backdrop(f); $('#tube').classList.add('prep');
}
function uncover() { clearInterval(tube.wait); tube.prep = 0; $('#tube').classList.remove('prep'); }
function tubePlay() {
  if (!tube.on) { v.pause(); v.removeAttribute('src'); v.load(); tube.on = true; stage.classList.add('yt'); stage.classList.remove('waiting', 'idle'); tube.tick = setInterval(() => { tick(); spot(); }, 500); }
  clearInterval(tube.wait); tube.id = null; tube.prep = 0; tube.state = -1; show(); cover(); history.replaceState(history.state, '', '#' + it().id); paint(); tubeLoad(); tubeStart();
}
function tubeLoad() {
  if (tube.p || tube.asked) return; tube.asked = true;
  const s = el('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = noTube; document.head.append(s); tube.slow = setTimeout(noTube, 9000);
  window.onYouTubeIframeAPIReady = () => {
    if (tube.off) return; tube.p = new YT.Player($('#tube').appendChild(el('div')), {
      host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', playerVars: { controls: 0, disablekb: 1, playsinline: 1, rel: 0, iv_load_policy: 3, origin: location.origin },
      events: { onReady: () => { if (tube.off) return; clearTimeout(tube.slow); tube.ready = true; if (tube.on) tubeStart(); }, onStateChange: tubeState, onAutoplayBlocked: () => { if (tube.on) { uncover(); level(); } }, onError: () => { if (tube.on) swap(); } },
    });
  };
}
function tubeStart() {
  if (!tube.ready || !player.open || !$('#held').hidden) return; const f = it(); show();
  if (tube.id === f.yt) { if (!tube.prep) tube.p.playVideo(); else if (tube.cued) warm(); return; }
  tube.id = f.yt; tube.prep = Date.now(); tube.seen = 0; tube.cued = tube.warm = false; clearInterval(tube.wait); tube.wait = setInterval(tubeGo, 100); tube.p.cueVideoById({ videoId: f.yt, startSeconds: from || 0 });
}
const level = () => { if (!tube.ready) return; tube.p.setVolume(store.vol); store.mute ? tube.p.mute() : tube.p.unMute(); try { tube.p.unloadModule('captions'); } catch {} }; // the films have their own subtitles
function warm() { if (ident || tube.warm) return; tube.warm = true; tube.prep = Date.now(); tube.p.mute(); tube.p.playVideo(); }
// off it goes, once there's enough of it (or it has had long enough)
function tubeGo() {
  if (!tube.seen) { if (Date.now() - tube.prep > (tube.warm ? 20000 : 10000)) swap(); return; }
  if (ident || !$('#held').hidden) return; const long = tube.p.getDuration() || 0, got = long * (tube.p.getVideoLoadedFraction() || 0);
  if (got < Math.min(long - .5, from + 4) && Date.now() - tube.seen < 3000) return;
  uncover(); level(); tube.p.playVideo();
}
function tubeState({ data }) {
  if (!tube.on || tube.id !== it().yt) return; const was = tube.state; tube.state = data; clearTimeout(tube.slow);
  if (tube.prep) {
    if (data === 5) { tube.cued = true; $('#tube').classList.remove('prep'); warm(); }
    if (data === 1) { tube.p.pauseVideo(); if (!tube.seen) { tube.seen = Date.now(); tube.p.seekTo(from || 0, true); } }
    return;
  }
  if (data === 3) tube.slow = setTimeout(() => { if (tube.on && tube.state === 3) swap(); }, 10000); // stuck
  if (data === 1) { if (ident || !$('#held').hidden) return tube.p.pauseVideo(); broken = 0; if (was !== 1) $('#tube').dispatchEvent(new Event('play')); } // the radio listens for that and hushes
  if (data === 0 && was !== 0) return ended(); paint();
}
function tubeOff() { if (!tube.on) return; clearInterval(tube.tick); if (tube.ready) clearTimeout(tube.slow); uncover(); tube.on = false; tube.id = null; stage.classList.remove('yt'); show(); if (tube.ready) tube.p.stopVideo(); }
function swap() { const t = now() || from; it().own = true; play(at, t); }
function noTube() { if (tube.ready || tube.off) return; clearTimeout(tube.slow); tube.off = true; if (tube.on && player.open) play(at, from); }

// the name of the place, over the top while the film loads underneath
function roll() { $('#ident').hidden = false; clearTimeout(ident); thud(); ident = setTimeout(() => { endIdent(); if (player.open) start(); }, 1250); }
function endIdent() { clearTimeout(ident); ident = 0; $('#ident').hidden = true; show(); }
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

// where you'd got to
const spots = () => store.spot ??= {};
function forget(id) { if (spots()[id]) { delete store.spot[id]; keep(); } }
function spot() { const f = it(), t = now(); if (isAd() || !running() || Math.abs(t - (spots()[f.id] || 0)) < 5) return; if (t > f.s - 6) return forget(f.id); delete store.spot[f.id]; store.spot[f.id] = t | 0; keep(); }

v.addEventListener('loadedmetadata', () => { if (from) v.currentTime = Math.min(from, v.duration - 1); });
v.addEventListener('playing', () => { if (ident) return v.pause(); broken = 0; stage.classList.remove('waiting'); hold(); });
v.addEventListener('waiting', () => stage.classList.add('waiting'));
v.addEventListener('timeupdate', () => { tick(); spot(); });
v.addEventListener('ended', ended);
function ended() { forget(it().id); if (++inARow >= 5) { asking = true; hold('Are you still watching, Jim?', 'Apparently'); wake(); } else play(at + 1); }
function fail() { stage.classList.remove('waiting'); hold('The penguin is standing on the cable', 'Try again'); broken = 2; wake(); }
v.addEventListener('error', () => {
  if (!player.open || tube.on || !v.getAttribute('src')) return; const f = it();
  if (f.small && !broken) {
    broken = 1; f.swap = !f.swap; // try the other copy
    return play(at, v.currentTime || from);
  }
  fail();
});
for (const e of ['play', 'pause']) v.addEventListener(e, () => { if (player.open) { paint(); wake(); } });

function paint() {
  const f = it(), run = running(); $('#name').textContent = f.t; v.setAttribute('aria-label', f.t);
  $('#play').classList.toggle('on', run); $('#play').setAttribute('aria-label', run ? 'Pause' : 'Play');
  $('#mute').classList.toggle('on', store.mute); $('#mute').setAttribute('aria-label', store.mute ? 'Sound on' : 'Mute'); $('#vol').value = store.mute ? 0 : store.vol; tick();
  if ('mediaSession' in navigator && !tube.on) navigator.mediaSession.metadata = new MediaMetadata({ title: f.t, artist: f.by || 'A word from our sponsors', album: 'JimFlix', artwork: [{ src: poster(f.id), sizes: '480x270', type: 'image/webp' }] });
}
const NAG = ['Skip ad', 'No', 'Ask nicely', 'Nearly', 'Fine. Skip'];
function tick() {
  const d = (!tube.on && v.duration) || it().s, t = now(); if (document.activeElement !== $('#seek') || !dragging) $('#seek').value = t / d * 1000; lawn.style.setProperty('--cut', $('#seek').value / 1000); $('#seek').setAttribute('aria-valuetext', `${mm(t)} of ${mm(d)}`); $('#time').textContent = `${mm(t)} / ${mm(d)}`;
  // adverts can be skipped, eventually. Films say what's next
  const go = $('#go'), next = !isAd() && d - t < 9 && t > 5, words = isAd() ? NAG[nags] : `Next: ${ALL[list[(at + 1) % list.length]].t}`; go.hidden = !(isAd() || next) || !$('#held').hidden; if (go.textContent !== words) go.textContent = words;
}

/* ---- buttons ---- */
let dragging = false, dozing = 0;
function wake() { stage.classList.remove('idle'); clearTimeout(dozing); dozing = setTimeout(() => { if (!v.paused && !dragging && !tube.on) stage.classList.add('idle'); }, 2800); }
function toggle() { inARow = 0; if (ident) return; if (asking) return play(at + 1); if (broken === 2) { broken = 0; it().own = false; return play(at, from); } if (tube.on) return running() ? tube.p.pauseVideo() : tubeStart(); v.paused ? start() : v.pause(); }
const hop = n => { inARow = 0; if (tube.on) { if (tube.ready && !tube.prep) tube.p.seekTo(Math.max(0, now() + n), true); return; } if (v.duration) v.currentTime = Math.max(0, Math.min(v.duration - .1, v.currentTime + n)); wake(); };
const next = () => { inARow = 0; endIdent(); forget(it().id); play(at + 1); };
const loud = n => { store.vol = n; store.mute = !n; if (tube.on) level(); v.volume = n / 100; v.muted = store.mute; keep(); paint(); };
const mute = () => { store.mute = !store.mute; if (!store.mute && !store.vol) store.vol = 60; if (tube.on) level(); v.volume = store.vol / 100; v.muted = store.mute; keep(); paint(); };
const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {}); else if (!tube.on && v.webkitEnterFullscreen) v.webkitEnterFullscreen(); };
async function link() { const b = $('#link'); try { await navigator.clipboard.writeText(location.href); b.textContent = 'Copied'; } catch { b.textContent = 'It’s in the address bar'; } setTimeout(() => { b.textContent = 'Copy link'; }, 2500); }
// the bar along the bottom is a lawn, and the film mows it
const lawn = el('div', 'lawn'); { const seek = $('#seek'); seek.replaceWith(lawn); lawn.append(el('i'), el('i'), seek); }
function controls() {
  $('#play').onclick = $('#held').onclick = toggle; $('#back').onclick = () => hop(-10); $('#fwd').onclick = () => hop(10); $('#next').onclick = next; $('#mute').onclick = mute; $('#full').onclick = full; $('#link').onclick = link; $('#shut').onclick = shut;
  $('#go').onclick = () => { if (isAd() && nags < NAG.length - 1) { nags++; tick(); } else next(); };
  $('#vol').oninput = e => loud(+e.target.value);
  const seek = $('#seek'); seek.oninput = () => { dragging = true; inARow = 0; if (tube.on) { if (tube.ready && !tube.prep) tube.p.seekTo(seek.value / 1000 * it().s, false); } else if (v.duration) v.currentTime = seek.value / 1000 * v.duration; wake(); }; seek.onchange = () => { dragging = false; if (tube.on && tube.ready && !tube.prep) tube.p.seekTo(seek.value / 1000 * it().s, true); };
  v.onclick = () => { if (!touch) toggle(); }; v.ondblclick = full;
  stage.addEventListener('pointerdown', e => { if (touch && e.target === v && !stage.classList.contains('idle') && !v.paused) { clearTimeout(dozing); stage.classList.add('idle'); } else wake(); });
  stage.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') wake(); }); stage.addEventListener('focusin', wake);
  document.addEventListener('keydown', e => {
    if (!player.open) return; wake(); if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), on = e.target.tagName;
    if (k === ' ' && on !== 'BUTTON') toggle(); else if (k === 'k') toggle(); else if (k === 'm') mute(); else if (k === 'f') full(); else if (k === 'n') next(); else if (on !== 'INPUT' && k === 'arrowleft') hop(-10); else if (on !== 'INPUT' && k === 'arrowright') hop(10); else return; e.preventDefault();
  });
  if ('mediaSession' in navigator) for (const [a, f] of [['play', toggle], ['pause', toggle], ['nexttrack', next], ['seekbackward', () => hop(-10)], ['seekforward', () => hop(10)]]) try { navigator.mediaSession.setActionHandler(a, f); } catch {}
  // the radio and a film don't talk over each other
  if (self.BroadcastChannel) new BroadcastChannel('jims-radio').onmessage = () => { if (!player.open) return; if (tube.on) { if (running()) tube.p.pauseVideo(); } else if (!v.paused && !v.muted) v.pause(); };
}

/* ---- the shelves ---- */
const logo = e => { [...'JIMFLIX'].forEach((c, i) => { const l = el('i', '', c); l.style.transform = `scaleY(${1 + Math.abs(i - 3) ** 1.6 * .036})`; e.append(l); }); };
function card(id, title, side, about, act) {
  const b = el('button', 'tile'), s = el('span'), img = el('img'); img.src = poster(id); img.alt = ''; img.loading = 'lazy'; img.width = 480; img.height = 270;
  s.append(el('b', '', title), el('em', '', side)); b.append(img, s); b.title = about; b.onclick = act; return b;
}
function tile(ids, i, t) {
  const f = ALL[ids[i]], b = card(f.id, f.t, mm(t ? f.s - t : f.s), f.d, () => watch(ids, i, t));
  if (t) { const u = el('u'); u.style.width = `${t / f.s * 100}%`; b.append(u); } return b;
}
function shelf(title, ids, kind) {
  const box = el('section', 'shelf' + (kind === 'top' ? ' top5' : '')), strip = el('div', 'strip'); box.setAttribute('aria-label', title); box.append(el('h3', '', title), strip);
  ids.forEach((id, i) => { const t = tile(ids, i, kind === 'on' ? spots()[id] : 0); if (kind === 'top') { const r = el('div', 'rank'); r.append(el('b', '', i + 1), t); strip.append(r); } else strip.append(t); });
  const edge = () => { box.classList.toggle('back', strip.scrollLeft > 8); box.classList.toggle('more', strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 8); };
  for (const [c, d, name] of [['l', -1, 'Back'], ['r', 1, 'More']]) { const n = el('button', 'nudge ' + c, d < 0 ? '‹' : '›'); n.setAttribute('aria-label', `${name}: ${title}`); n.onclick = () => strip.scrollBy({ left: d * strip.clientWidth * .8, behavior: calm ? 'auto' : 'smooth' }); box.append(n); }
  strip.addEventListener('scroll', edge, { passive: true }); new ResizeObserver(edge).observe(strip); return box;
}
const carry = () => { const ids = Object.keys(spots()).filter(id => ALL[id]).reverse().slice(0, 6); $('#carry').replaceChildren(...ids.length ? [shelf('Carry on watching', ids, 'on')] : []); };
const shelves = () => $('#rows').replaceChildren(serials(), shelf(...S.who[store.who].slice(1)), ...S.rows.map(r => shelf(...r)));

/* ---- series ---- */
const saga = id => S.series.find(s => s.id === id), home = id => S.series.find(s => (s.eps || []).some(e => e[0] === id) || s.trailer === id);
const films = s => [...(s.eps || []).map(e => e[0]), ...s.trailer ? [s.trailer] : []].filter(id => ALL[id]);
const face = s => s.pic || (s.eps?.length ? s.eps.at(-1)[0] : s.trailer);
const count = s => { const n = (s.eps || []).length; return n ? `${n} episode${n > 1 ? 's' : ''}` : 'Trailer'; };
function serials() {
  const box = shelf('Series', []), strip = box.querySelector('.strip');
  for (const s of S.series.filter(s => films(s).length)) strip.append(card(face(s), s.t, count(s), s.d, () => open(s)));
  return box;
}
// after the last episode it carries on with whatever's at the top of the page
const episodes = (s, id) => { const own = id === s.trailer ? [id] : films(s).filter(x => x !== s.trailer); return [...own, ...S.hero.jim.filter(x => !films(s).includes(x))]; };
const sheet = $('#series');
function open(s) {
  const ids = films(s), started = (s.eps || []).length, list = $('#eps'); $('#sname').textContent = s.t; $('#sline').textContent = s.d; $('#scount').textContent = started ? count(s) : 'Hasn’t started yet'; $('#soon').textContent = s.soon || (started ? 'More to come.' : 'Episodes to come.');
  const img = sheet.querySelector('img'), f = face(s); img.onerror = () => { img.onerror = null; img.src = poster(f); }; img.src = poster(f, true); sheet.style.setProperty('--at', ALL[f].at || '50% 30%');
  const go = id => { sheet.close(); const l = episodes(s, id); watch(l, l.indexOf(id)); };
  $('#splay span').textContent = started ? 'Play' : 'Play the trailer'; $('#splay').onclick = () => go(ids[0]);
  list.replaceChildren(...ids.map((id, i) => {
    const li = el('li'), b = el('button'), pic = el('img'), words = el('span'), trailer = id === s.trailer; pic.src = poster(id); pic.alt = ''; pic.width = 480; pic.height = 270; pic.loading = 'lazy';
    words.append(el('b', '', trailer ? 'Trailer' : s.eps[i][1]), el('span', '', ALL[id].d)); b.append(el('i', '', trailer ? '' : i + 1), pic, words, el('em', '', mm(ALL[id].s))); b.onclick = () => go(id); li.append(b); return li;
  }));
  if (!sheet.open) { sheet.showModal(); lock(); } sheet.scrollTop = 0; history.replaceState(null, '', '#' + s.id);
}
sheet.addEventListener('close', () => { lock(); if (saga(location.hash.slice(1))) history.replaceState(null, '', location.pathname); });
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); }); $('#sshut').onclick = () => sheet.close();

let bill = 0;
function hero() {
  const order = [...new Set([...S.hero[store.who], ...S.hero.jim])], f = ALL[order[bill % order.length]], h = $('#hero');
  h.querySelector('img').src = poster(f.id, true); h.style.setProperty('--at', f.at || '50% 30%'); h.querySelector('h2').textContent = f.t; h.querySelector('.blurb').textContent = f.d;
  h.querySelector('.meta').replaceChildren(el('b', '', { kevin: '100% tick', penguin: '1 fish out of 1' }[store.who] || '100% Jim'), el('span', '', mm(f.s)), el('span', '', 'PG, penguin guidance'));
  $('#hplay').onclick = () => watch(order, order.indexOf(f.id));
  const s = home(f.id); $('#heps').hidden = !s; $('#heps').textContent = s?.eps ? 'Episodes' : 'About the series'; $('#heps').onclick = () => open(s);
}
const FACE = { jim: ['landing', '0% 3%', 400], kevin: ['kevin', '80% 32%', 330], penguin: ['history', '33% 42%', 420], client: ['ad-holdmusic', '93% 22%', 500] };
function profiles() {
  for (const id in S.who) {
    const b = el('button'), [f, p, z] = FACE[id]; b.style.cssText = `background-image:url(posters/${f}.webp);background-size:${z}%;background-position:${p}`; b.setAttribute('aria-label', S.who[id][0]); b.title = S.who[id][0];
    b.onclick = () => { store.who = id; keep(); bill = 0; $('#who').childNodes.forEach(x => x.setAttribute('aria-pressed', x === b)); hero(); shelves(); }; b.setAttribute('aria-pressed', store.who === id); $('#who').append(b);
  }
}

document.querySelectorAll('.flix').forEach(logo);
try {
  const r = await fetch('schedule.json'); if (!r.ok) throw 0; S = await r.json(); tube.off = S.youtube !== true;
  store.vol ??= 80; store.mute ??= false; if (!S.who[store.who]) store.who = 'jim';
  for (const f of [...S.films, ...S.ads]) ALL[f.id] = { ...f };
  controls(); profiles(); hero(); carry(); shelves(); $('#other').onclick = () => { bill++; hero(); };
  const id = decodeURIComponent(location.hash.slice(1)); if (ALL[id] || saga(id)) linked();
} catch { $('.bill h2').textContent = 'Nothing’s on'; $('.blurb').textContent = 'The films wouldn’t load. Try the page again.'; $('.acts').hidden = true; }
