// The little radio. The header button opens it, and it keeps playing while you walk around the site.
// While it plays, the next page opens in a frame underneath it, so the music never stops. The address bar and the back button still work as normal.
(() => {
  const btn = document.querySelector('.rb'), root = document.documentElement, SITE = new URL('..', document.currentScript.src).pathname;
  const light = on => { for (const b of document.querySelectorAll('.rb')) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } };
  let boss = null; try { boss = parent !== window && parent.jimsRadio; } catch {}

  // Inside the frame: this page only borrows the radio that is already on
  if (boss) { if (btn) btn.onclick = e => { e.preventDefault(); boss.toggle(); }; window.jimsRadioLight = light; light(boss.on); boss.room(boss.up); return; }
  if (document.getElementById('dial')) { if (btn) btn.remove(); return; }

  const store = 'jims-radio', key = 'jimsRadio', svg = d => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  let box, au, S, st, cur = null, past = [], hush = () => {}, frame = null, away = null;
  const $ = s => box.querySelector(s), playing = () => !!au && !au.paused;
  const v = Object.assign({ vol: 80, ad: true, bulletin: true, link: true }, (() => { try { return JSON.parse(localStorage.getItem(store)); } catch {} })());

  function build() {
    box = document.createElement('section'); box.id = 'mr'; box.setAttribute('aria-label', 'Jims Radio');
    box.innerHTML = `<div class="mr-h"><b>Jims Radio</b><a href="${SITE}radio/">Full radio</a><button type="button" class="mr-x" aria-label="Turn the radio off">${svg('M5.6 4.2 12 10.6l6.4-6.4 1.4 1.4L13.4 12l6.4 6.4-1.4 1.4L12 13.4l-6.4 6.4-1.4-1.4L10.6 12 4.2 5.6z')}</button></div>
<div class="mr-d" aria-hidden="true"><i></i></div><div class="mr-n"><span class="mr-k">Off air</span><strong>Warming up</strong><span class="mr-b">Live from Hangar 3</span></div>
<input class="mr-s" type="range" min="0" max="1" step="0.1" value="0" aria-label="Position"><div class="mr-c"><button type="button" class="mr-r" aria-label="Back">${svg('M5 5h3v14H5zM20 5v14L9 12z')}</button><button type="button" class="mr-p" aria-label="Play"><span>${svg('M7 4l14 8-14 8z')}</span><span>${svg('M6 4h4v16H6zM14 4h4v16h-4z')}</span></button><button type="button" class="mr-f" aria-label="Skip">${svg('M16 5h3v14h-3zM4 5v14l11-7z')}</button><time></time><label class="mr-v">${svg('M4 9v6h4l5 5V4L8 9zM16 8.5v7a4 4 0 0 0 0-7z')}<input type="range" min="0" max="100" aria-label="Volume"></label></div>`;
    document.body.append(box); au = new Audio(); au.volume = v.vol / 100; $('.mr-v input').value = v.vol;
    $('.mr-p').onclick = () => { if (!cur) return start(); au.paused ? au.play().catch(() => {}) : au.pause(); };
    $('.mr-f').onclick = next; $('.mr-r').onclick = back; $('.mr-x').onclick = off;
    $('.mr-s').oninput = e => { if (cur) au.currentTime = +e.target.value; };
    $('.mr-v input').oninput = e => { v.vol = +e.target.value; au.volume = v.vol / 100; try { localStorage.setItem(store, JSON.stringify(Object.assign(JSON.parse(localStorage.getItem(store)) || {}, { vol: v.vol }))); } catch {} };
    let bad = 0;
    au.onplay = () => { if (au.paused) return; hush(); paint(); }; au.onpause = paint; au.onended = next; au.onplaying = () => { bad = 0; };
    au.onerror = () => { if (!cur) return; if (++bad < 4 && navigator.onLine) setTimeout(next, 900); else say('No signal', 'Check your connection'); };
    au.ontimeupdate = () => { if (!cur) return; $('.mr-s').value = au.currentTime; $('.mr-s').setAttribute('aria-valuetext', `${st.mm(au.currentTime)} of ${st.mm(cur.d)}`); $('time').textContent = st.mm(au.currentTime); };
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('up'))); room(true);
  }
  const say = (a, b) => { $('strong').textContent = a; $('.mr-b').textContent = b; };
  // Tells the page (and the one it's framing) to keep its bottom edge clear on a phone
  function room(on) { api.up = on; const h = on && box ? box.offsetHeight + 'px' : ''; for (const d of [document, frame && frame.contentDocument]) if (d) { d.documentElement.classList.toggle('mr-up', on); d.documentElement.style.setProperty('--mr', h); } }
  function paint() { const on = playing(); box.classList.toggle('on', on); $('.mr-p').setAttribute('aria-label', on ? 'Pause' : 'Play'); light(on); api.on = on; try { frame && frame.contentWindow.jimsRadioLight && frame.contentWindow.jimsRadioLight(on); } catch {} }
  function load(k, t = 0) {
    cur = S.I[k]; au.src = `/radio/a/${k}.mp3`; if (t) au.currentTime = t;
    $('.mr-k').textContent = st.KIND[cur.type]; say(cur.n, cur.by); $('.mr-s').max = cur.d; $('.mr-s').value = t; $('time').textContent = st.mm(t); $('.mr-d i').style.left = `${3 + 94 * (S.freq(k) - 87) / 22}%`;
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: cur.n, artist: cur.by, album: 'Jims Radio', artwork: [{ src: '/radio/cover.png', sizes: '512x512', type: 'image/png' }] });
    return au.play();
  }
  const next = () => { if (cur) past.push(cur.k); load(S.next()).catch(() => {}); };
  const back = () => { if (!cur) return; if (au.currentTime > 4 || !past.length) { au.currentTime = 0; return; } S.q.unshift(cur.k); load(past.pop()).catch(() => {}); };

  async function start(was) {
    if (!box) build();
    try { if (!S) { st = await import('/shared/station.js'); S = await st.station(v); hush = st.alone(() => au.pause()); } } catch { return say('No signal', 'Check your connection'); }
    if ('mediaSession' in navigator) for (const [a, f] of [['play', () => au.play()], ['pause', () => au.pause()], ['nexttrack', next], ['previoustrack', back]]) try { navigator.mediaSession.setActionHandler(a, f); } catch {}
    was = was && S.I[was.k] ? was : null; if (was) S.q = (was.q || []).filter(k => S.I[k]);
    const p = was ? load(was.k, was.t) : load(S.next());
    if (was && !was.on) { p.catch(() => {}); au.pause(); return; }
    // some browsers want a click on each new page before they allow sound
    p.catch(e => { if (e.name !== 'NotAllowedError') return; $('.mr-k').textContent = 'Click anywhere to carry on'; const go = ev => { removeEventListener('pointerdown', go, true); if (!ev.target.closest || !ev.target.closest('#mr')) au.play().catch(() => {}); }; addEventListener('pointerdown', go, true); au.addEventListener('playing', () => { removeEventListener('pointerdown', go, true); $('.mr-k').textContent = st.KIND[cur.type]; }, { once: true }); });
  }
  function off() { au.pause(); au.onerror = au.onpause = null; au.removeAttribute('src'); cur = null; past = []; const b = box; b.classList.remove('up'); room(false); light(false); api.on = false; try { frame && frame.contentWindow.jimsRadioLight(false); } catch {} box = au = null; if (S) S.q = ['l1']; try { sessionStorage.removeItem(key); } catch {} setTimeout(() => b.remove(), 350); if (btn && !frame) btn.focus({ preventScroll: true }); }
  const api = window.jimsRadio = { on: false, room, toggle: () => box ? off() : start() };
  if (btn) btn.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); api.toggle(); };

  // Carry on from the last page, and leave a note for the next one
  try { const was = JSON.parse(sessionStorage.getItem(key)); if (was && was.open && was.k) start(was); } catch {}
  addEventListener('pagehide', () => { if (!cur) return; try { sessionStorage.setItem(key, JSON.stringify({ k: cur.k, t: au.currentTime, q: S.q, on: playing(), open: true })); } catch {} });
  addEventListener('pageshow', e => { if (e.persisted && au) paint(); });

  // Walking around with the radio on
  const ours = u => u.origin === location.origin && u.pathname.startsWith(SITE) && !/^\/(radio|brand-kit|video-maker|refit|training|jims-site)\//.test(u.pathname);
  function click(e, win) {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target && a.target !== '_self' || a.hasAttribute('download')) return;
    const u = new URL(a.href, win.location.href); if (!/^https?:$/.test(u.protocol)) return;
    if (u.href.split('#')[0] === win.location.href.split('#')[0] && u.hash) return;
    if (win === window) { if (playing() && ours(u)) { e.preventDefault(); show(u.href, true); } }
    else if (!playing() || !ours(u)) { e.preventDefault(); location.href = u.href; }
  }
  // a film or a clip with sound gets the room to itself
  const film = e => { if (e.target !== au && !e.target.muted && playing()) au.pause(); };
  document.addEventListener('click', e => click(e, window)); document.addEventListener('play', film, true);
  function show(url, push) {
    if (!frame) {
      away = { y: scrollY, title: document.title, vids: [...document.querySelectorAll('video')].filter(m => !m.paused) }; away.vids.forEach(m => m.pause());
      frame = document.createElement('iframe'); frame.id = 'mr-page'; frame.title = 'Jims'; frame.allow = 'autoplay; fullscreen; clipboard-write'; frame.src = url; frame.onload = arrived; if (push) history.pushState({ jimsRadio: 1 }, '', url); document.body.append(frame); root.classList.add('mr-walk');
    } else frame.contentWindow.location.replace(url);
  }
  function arrived() {
    let w, u; try { w = frame.contentWindow; u = new URL(w.location.href); } catch { return; }
    if (u.protocol === 'about:') return; if (!ours(u)) { location.replace(u.href); return; }
    const sync = () => { if (frame && w.location.href !== location.href) history.replaceState({ jimsRadio: 1 }, '', w.location.href); };
    sync(); document.title = w.document.title; w.document.addEventListener('click', e => click(e, w)); w.document.addEventListener('play', film, true); w.addEventListener('hashchange', sync); w.focus();
  }
  addEventListener('popstate', e => {
    if (e.state && e.state.jimsRadio) { if (!frame) return show(location.href); const want = location.href; setTimeout(() => { try { if (frame && location.href === want && frame.contentWindow.location.href !== want) frame.contentWindow.location.replace(want); } catch {} }, 500); }
    else if (frame) { frame.remove(); frame = null; root.classList.remove('mr-walk'); document.title = away.title; scrollTo({ top: away.y, behavior: 'instant' }); away.vids.forEach(m => m.play().catch(() => {})); }
  });
})();
