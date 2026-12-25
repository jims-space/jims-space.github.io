// The Jims video player. Turns every <video class="jv"> into one of ours. Without this file the browser's own controls still work.
(() => {
  const SH = 'M66 -96V38L0 96L-66 38V-20H-34V23L0 53L34 23V-64H-66V-96Z', FULL = 'M66 -96V38L0 96L-66 38V-96Z';
  const I = { play: 'M5 3l14 9-14 9z', pause: 'M5 3h5v18H5zM14 3h5v18h-5z', again: 'M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v4l6-5.5-6-5.500z', loud: 'M3 9h4l6-5v16l-6-5H3zM16 8.500a5 5 0 0 1 0 7l1.5 1.500a7.2 7.2 0 0 0 0-10z', mute: 'M3 9h4l6-5v16l-6-5H3zM16 9.400l1.4-1.400L19.5 10.1 21.6 8 23 9.4 20.9 11.5 23 13.6 21.6 15 19.5 12.9 17.4 15 16 13.6 18.1 11.500z', big: 'M3 3h7v3H6v4H3zM14 3h7v7h-3V6h-4zM3 14h3v4h4v3H3zM18 14h3v7h-7v-3h4z', cc: 'M2 5h20v14H2zM6 10v4h5v-1.500H8v-1h3V10zM13 10v4h5v-1.500h-3v-1h3V10z' };
  const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${I[n]}"/></svg>`;
  const clock = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  let live = null;
  const dress = v => {
    if (v.closest('.jp')) return; v.controls = false; v.removeAttribute('controls');
    const box = document.createElement('div'); box.className = 'jp new'; box.tabIndex = -1; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Video: ' + (v.getAttribute('aria-label') || 'Jims film'));
    const w = +v.getAttribute('width'), h = +v.getAttribute('height'); if (w && h) box.style.setProperty('--ar', w + '/' + h);
    v.before(box); box.append(v);
    box.insertAdjacentHTML('beforeend', `<span class="jp-tag"><svg viewBox="-66 -96 132 192" aria-hidden="true"><path d="${SH}"/><path fill="#fff" d="M0 -60L5.8 -24.800L29.520 -19L5.8 -13.200L0 22L-5.8 -13.200L-29.520 -19L-5.8 -24.800Z"/></svg>${v.dataset.tag || 'Department of Propaganda'}</span>
<span class="jp-load"></span><button type="button" class="jp-big" aria-label="Play"><svg viewBox="-66 -96 132 192" aria-hidden="true"><path fill="#4D86C6" d="${FULL}"/><path fill="#fff" d="M-24 -56L40 -14L-24 28Z"/></svg></button>
<div class="jp-end" hidden><p>${v.dataset.end || 'Would you like to know more?'}</p><div><button type="button" data-a="again">Watch it again</button>${v.dataset.next ? `<button type="button" data-a="next">${v.dataset.next}</button>` : ''}</div></div>
<div class="jp-bar"><input class="jp-seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Where you are in the film"><div class="jp-row"><button type="button" data-a="play"></button><button type="button" data-a="mute"></button><input class="jp-vol" type="range" min="0" max="100" value="100" aria-label="Volume"><span class="jp-time">0:00</span><span class="jp-gap"></span>${v.querySelector('track') ? `<button type="button" data-a="cc" aria-label="Captions" aria-pressed="false">${ic('cc')}</button>` : ''}<select aria-label="Speed"><option value=".5">Half speed</option><option value="1" selected>Normal speed</option><option value="1.5">1.5 times</option><option value="2">Double</option></select><button type="button" data-a="big" aria-label="Full screen">${ic('big')}</button></div></div>`);
    const $ = s => box.querySelector(s), seek = $('.jp-seek'), vol = $('.jp-vol'), time = $('.jp-time'), bPlay = $('[data-a=play]'), bMute = $('[data-a=mute]'), end = $('.jp-end'), big = $('.jp-big');
    let hide = 0, drag = false; const guess = +v.dataset.time || 0, len = () => isFinite(v.duration) && v.duration || guess;
    try { const s = localStorage.jimsVolume; if (s) v.volume = +s; } catch (e) {}
    const show = () => {
      const t = v.currentTime, d = len(), done = v.ended; box.classList.toggle('on', !v.paused); box.classList.toggle('fin', done);
      bPlay.innerHTML = ic(done ? 'again' : v.paused ? 'play' : 'pause'); bPlay.setAttribute('aria-label', done ? 'Watch again' : v.paused ? 'Play' : 'Pause'); bMute.innerHTML = ic(v.muted || !v.volume ? 'mute' : 'loud'); bMute.setAttribute('aria-label', v.muted ? 'Sound on' : 'Mute');
      if (!drag) seek.value = d ? t / d * 1000 : 0; seek.style.setProperty('--p', (d ? t / d * 100 : 0) + '%'); seek.setAttribute('aria-valuetext', `${clock(t)} of ${clock(d)}`);
      const b = v.buffered; seek.style.setProperty('--b', (b.length && d ? b.end(b.length - 1) / d * 100 : 0) + '%');
      vol.value = v.muted ? 0 : v.volume * 100; vol.style.setProperty('--p', vol.value + '%'); time.textContent = `${clock(t)} / ${clock(d)}`;
    };
    const wake = () => { box.classList.remove('idle'); clearTimeout(hide); hide = setTimeout(() => { if (!v.paused && !drag && !box.querySelector('.jp-bar :focus-visible')) box.classList.add('idle'); }, 2600); };
    const toggle = () => { if (v.ended) v.currentTime = 0; v.paused || v.ended ? v.play().catch(() => {}) : v.pause(); wake(); };
    const full = () => { document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen ? box.requestFullscreen().catch(() => {}) : v.webkitEnterFullscreen && v.webkitEnterFullscreen(); };
    const act = { play: toggle, again: toggle, mute: () => { v.muted = !v.muted; }, big: full, next: () => v.dispatchEvent(new CustomEvent('jims-next', { bubbles: true })), cc: () => { const t = v.textTracks[0], on = t.mode !== 'showing'; t.mode = on ? 'showing' : 'hidden'; $('[data-a=cc]').setAttribute('aria-pressed', on); $('[data-a=cc]').style.color = on ? '#8fbbe9' : ''; } };
    box.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act[b.dataset.a](); else if (e.target === v || e.target.closest('.jp-big')) toggle(); });
    seek.oninput = () => { drag = true; const d = len(); if (d) v.currentTime = seek.value / 1000 * d; show(); }; seek.onchange = () => { drag = false; wake(); };
    vol.oninput = () => { v.muted = false; v.volume = vol.value / 100; try { localStorage.jimsVolume = v.volume; } catch (e) {} };
    $('select').onchange = e => { v.playbackRate = +e.target.value; };
    box.addEventListener('keydown', e => {
      if (e.target.matches('select') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), slide = e.target.matches('input');
      if (k === 'k' || (k === ' ' && !e.target.closest('button'))) toggle(); else if (k === 'm') act.mute(); else if (k === 'f') full(); else if (!slide && k === 'arrowright') v.currentTime += 5; else if (!slide && k === 'arrowleft') v.currentTime -= 5; else return; e.preventDefault(); wake();
    });
    ['pointermove', 'pointerdown', 'focusin'].forEach(n => box.addEventListener(n, wake));
    v.addEventListener('play', () => { if (live && live !== v) live.pause(); live = v; box.classList.remove('new'); end.hidden = true; if (document.activeElement === big) bPlay.focus({ preventScroll: true }); wake(); });
    v.addEventListener('ended', () => { box.classList.remove('idle'); if (!v.loop) end.hidden = false; }); v.addEventListener('pause', () => box.classList.remove('idle')); v.addEventListener('seeking', () => { if (!v.ended) end.hidden = true; });
    v.addEventListener('waiting', () => box.classList.add('wait')); ['playing', 'canplay', 'pause', 'error'].forEach(n => v.addEventListener(n, () => box.classList.remove('wait')));
    ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'progress', 'volumechange', 'seeked', 'emptied'].forEach(n => v.addEventListener(n, show)); show();
  };
  window.jimsPlayer = dress; document.querySelectorAll('video.jv').forEach(dress);
})();
