// The lawn at the bottom of the site. It grows while you're away, and somebody has to deal with it.
(() => {
  const box = document.getElementById('lawn'); if (!box) return;
  const cv = box.querySelector('canvas'), c = cv.getContext('2d'), say = box.querySelector('p'), btn = box.querySelector('button'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const MOWER = new Image; MOWER.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 118" width="256" height="236"><g stroke="#0F1C31" fill="#0F1C31" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"><path fill="#C8973A" d="M2 62L26 54V78L2 72L12 67z"/><path fill="#D8D6CC" d="M24 52H46V80H24z"/><path fill="#C0453B" d="M40 56H70V68H82L88 50H112L122 62V86H40z"/><path fill="#D8D6CC" d="M34 26H44L48 50H64V58H40z"/><path fill="none" stroke="#D8D6CC" stroke-width="6" d="M78 62L70 38M61 41L79 34"/></g><path fill="#C8973A" d="M2 62L26 54V78L2 72L12 67z"/><path fill="#D8D6CC" d="M24 52H46V80H24z"/><path fill="#C0453B" d="M40 56H70V68H82L88 50H112L122 62V86H40z"/><path fill="#D8D6CC" d="M34 26H44L48 50H64V58H40z"/><path fill="none" stroke="#D8D6CC" stroke-width="6" d="M78 62L70 38M61 41L79 34"/><circle cx="46" cy="94" r="25" fill="#0F1C31"/><circle cx="46" cy="94" r="21" fill="#14181C"/><circle cx="46" cy="94" r="9.450000000000001" fill="#D8D6CC"/><circle cx="106" cy="100" r="19" fill="#0F1C31"/><circle cx="106" cy="100" r="15" fill="#14181C"/><circle cx="106" cy="100" r="6.75" fill="#D8D6CC"/><path fill="#D8D6CC" d="M96 60H112V66H96z"/></svg>`);
  const DAY = 864e5, H = 84; let store = {}; try { store = JSON.parse(localStorage.jimsLawn || '{}'); } catch (e) {}
  const born = Date.now(); let W = 0, blades = [], cut = null, seen = false, raf = 0, shown = 0;
  // Knee high in four days, and a little more while you watch
  const height = () => { const t = Date.now(), away = store.at ? Math.min(1, (t - store.at) / (4 * DAY)) : .55, here = .16 * (1 - Math.exp(-(t - Math.max(born, store.at || 0)) / 9e4)); return Math.min(1, .1 + away * .74 + here); };
  const ago = () => { const d = Date.now() - store.at; return d < 6e4 ? 'just now' : d < 36e5 ? 'in the last hour' : d < DAY ? 'today' : d < 2 * DAY ? 'yesterday' : Math.floor(d / DAY) + ' days ago'; };
  const words = () => { say.textContent = !store.at ? 'Nobody has mowed this lawn.' : `You last mowed this lawn ${ago()}. ${store.n === 1 ? 'That’s one lawn' : 'That’s ' + store.n + ' lawns'} for Jims.`; };
  const size = () => { const r = Math.min(2, devicePixelRatio || 1); W = box.clientWidth; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; blades = []; for (let x = -4; x < W + 4; x += 3.4) blades.push([x + R() * 3, .55 + R() * .6, (R() - .5) * 11, R() * 6.3, R()]); draw(performance.now()); };
  const draw = t => {
    c.clearRect(0, 0, W, H); const h = height() * 58, wind = calm ? 0 : t / 900;
    for (const [x, k, lean, ph, tone] of blades) {
      const done = cut !== null && x < cut + 74, y = done ? 4 + k * 3 : Math.max(5, h * k), b = lean * y / 40 + Math.sin(wind + ph + x / 90) * y * .07;
      c.fillStyle = tone < .33 ? '#3F8A54' : tone < .66 ? '#4F9A7C' : '#5DB36B'; c.beginPath(); c.moveTo(x - 1.9, H); c.quadraticCurveTo(x + b * .3, H - y * .6, x + b, H - y); c.quadraticCurveTo(x + b * .3 + 2, H - y * .5, x + 1.9, H); c.fill();
    }
    if (cut !== null) { const u = Math.sin(t / 26) * 1.2; c.drawImage(MOWER, cut, H - 71 + u, 78, 72); c.fillStyle = '#5DB36B'; for (let i = 0; i < 9; i++) c.fillRect(cut - (t / 3 + i * 23) % 60, H - 14 - (t / 5 + i * 31) % 34, 3, 3); }
  };
  const loop = t => { if (!seen) { raf = 0; return; } if (cut !== null || t - shown > 40) { shown = t; draw(t); } raf = requestAnimationFrame(loop); };
  const finish = () => { cut = null; store = { at: Date.now(), n: (store.n || 0) + 1 }; try { localStorage.jimsLawn = JSON.stringify(store); } catch (e) {} words(); btn.disabled = false; draw(performance.now()); };
  btn.onclick = () => {
    btn.disabled = true; if (calm) return finish(); say.textContent = 'Mowing. Mind the penguins.';
    const t0 = performance.now(), ms = Math.min(6500, 2200 + W * 2.4); (function go(t) { const k = Math.max(0, (t - t0) / ms); cut = -90 + (W + 100) * k; if (!seen) draw(t); k < 1 ? requestAnimationFrame(go) : finish(); })(t0);
  };
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; if (seen && !raf && !calm) raf = requestAnimationFrame(loop); }).observe(box);
  new ResizeObserver(() => { if (box.clientWidth !== W) size(); }).observe(box); words(); size();
})();
