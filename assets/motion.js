// Start-up screen: plays once per visit, and a click or a key skips it
(() => {
  const root = document.documentElement, boot = document.getElementById('boot');
  if (boot) {
    const end = () => { root.classList.remove('boot'); boot.remove(); removeEventListener('keydown', end); };
    if (!root.classList.contains('boot')) boot.remove();
    else {
      boot.onclick = end; addEventListener('keydown', end);
      boot.addEventListener('animationend', e => { if (e.animationName === 'b-out') end(); });
      setTimeout(end, 3400);
    }
  }

  // Moving backgrounds: the still shows first, and stays for anyone who has asked for less motion or less data
  const videos = [...document.querySelectorAll('video.bgv')], clip = document.querySelector('video.clip');
  const less = matchMedia('(prefers-reduced-motion:reduce)').matches || (navigator.connection || {}).saveData;
  const seen = new Set; let stop = !!less;
  try { const s = localStorage.jimsStill; if (s) stop = s === '1'; } catch (e) {}
  const go = v => {
    if (stop || !seen.has(v)) { v.pause(); return; }
    if (!v.src) { v.src = innerWidth <= 900 ? v.dataset.s : v.dataset.l; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); }
    v.play().catch(() => {});
  };
  const watch = new IntersectionObserver(es => {
    for (const e of es) {
      if (e.target === clip) { if (!e.isIntersecting) clip.pause(); continue; }
      e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); go(e.target);
    }
  }, { rootMargin: '80px' });
  const start = () => { videos.forEach(v => watch.observe(v)); if (clip) watch.observe(clip); };
  document.readyState === 'complete' ? start() : addEventListener('load', start);

  const hero = videos.length && document.querySelector('.hero');
  if (hero) {
    const b = document.createElement('button'); b.className = 'still'; b.type = 'button';
    const draw = () => {
      const t = stop ? 'Play moving backgrounds' : 'Pause moving backgrounds'; b.setAttribute('aria-label', t); b.title = t;
      b.innerHTML = `<svg viewBox="0 0 16 16"><path d="${stop ? 'M3 1l11 7-11 7z' : 'M2 1h4v14H2zM10 1h4v14h-4z'}"/></svg>`;
    };
    b.onclick = () => { stop = !stop; try { localStorage.jimsStill = stop ? '1' : '0'; } catch (e) {} draw(); videos.forEach(go); };
    draw(); hero.append(b);
  }
})();
