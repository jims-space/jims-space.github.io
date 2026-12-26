// The penguins. One turns up on your first visit, and every time you come back there are more.
// They stand on whatever the page has: headings, buttons, pictures and the line under the menu.
(() => {
  const J = window.JIMS, pick = J.pick, R = Math.random, MAX = 22, HATS = ['#C0453B', '#4D86C6', '#4F9A7C', '#8576BC', '#E3B02C'];
  const P = J.read('penguins', { v: 0, extra: 0, until: 0 }); let seen = false; try { seen = sessionStorage.jimsPenguins; sessionStorage.jimsPenguins = 1; } catch {}
  const now = Date.now(); let views = 0; try { views = +(sessionStorage.jimsPenguinViews || 0) + 1; sessionStorage.jimsPenguinViews = views; } catch {}
  if (now >= P.until) { if (!seen || !P.v) P.v++; if (views % 4 === 0) P.extra++; } J.keep('penguins', P);
  let want = now < P.until ? 0 : Math.min(MAX, 1 + (P.v - 1) * 2 + P.extra);
  const pen = document.createElement('div'); pen.id = 'penguins'; pen.setAttribute('aria-hidden', 'true'); document.body.append(pen);
  const all = []; let ledges = [], H = innerWidth < 700 ? 40 : 48, clicks = 0, raf = 0, last = 0, sweeping = false;

  // Where there is something to stand on, in page coordinates
  function survey() {
    const L = [], w = document.documentElement.clientWidth, add = (el, x0, x1, y, k) => { x0 = Math.max(6, x0); x1 = Math.min(w - 6, x1); if (x1 - x0 > H * 1.6 && y > H * .8) L.push({ el, x0, x1, y, k }); };
    const top = document.querySelector('body>header'), sy = scrollY;
    if (top) { const a = top.querySelector('.logo').getBoundingClientRect(), n = [...top.querySelectorAll('nav,.rb,.portal,details')].map(e => e.getBoundingClientRect()).filter(r => r.width), r = top.getBoundingClientRect(); add(top, a.right + 14, Math.min(...n.map(q => q.left)) - 14, r.bottom + sy, 'top'); }
    const range = document.createRange();
    for (const e of document.querySelectorAll('main h1,main h2,main .btn,main .shot,main figure img,main .jv,main .pic,footer li:first-child')) {
      const r = e.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden') continue;
      if (/^H[12]$/.test(e.tagName)) { range.selectNodeContents(e); const q = [...range.getClientRects()].filter(z => z.width > 4), y0 = Math.min(...q.map(z => z.top)), first = q.filter(z => z.top < y0 + 8); if (!q.length) continue; const fs = parseFloat(getComputedStyle(e).fontSize); add(e, Math.min(...first.map(z => z.left)), Math.max(...first.map(z => z.right)), first[0].top + first[0].height / 2 - fs * .37 + sy, 'text'); }
      else add(e, r.left, r.right, r.top + sy, 'box');
    }
    ledges = L; for (const p of all) if (p.on) { const n = L.find(l => l.el === p.on.el); if (n) p.on = n; else if (p.s !== 'jump') leap(p, best(p)); }
  }
  const best = p => { const near = ledges.filter(l => l !== p.on && Math.abs(l.y - p.y) < 900); return pick(near.length ? near : ledges); };

  class Bird {
    constructor(hat) { const b = this.el = document.createElement('div'); b.className = 'pg'; b.innerHTML = `<div>${J.penguin(hat || pick(HATS))}</div>`; b.style.setProperty('--h', H + 'px'); b.style.setProperty('--d', -R() * 4 + 's'); this.x = this.y = 0; this.r = 0; this.dir = R() < .5 ? -1 : 1; this.s = 'idle'; this.t = 1; pen.append(b); b.firstChild.onclick = () => poke(this); }
    set(c) { if (this.c !== c) { this.el.className = 'pg ' + c; this.c = c; } }
    draw() { this.el.style.transform = `translate(${this.x.toFixed(1)}px,${this.y.toFixed(1)}px)`; this.el.firstChild.style.transform = `scaleX(${this.dir}) rotate(${this.r.toFixed(1)}deg)`; }
  }
  function leap(p, l, x) { if (!l) return; x = x ?? l.x0 + H * .5 + R() * Math.max(1, l.x1 - l.x0 - H); const d = Math.hypot(x - p.x, l.y - p.y); p.s = 'jump'; p.j = { x: p.x, y: p.y, tx: x, l, u: 0, d: Math.min(1.7, .55 + d / 900), h: 50 + Math.min(180, d * .18) }; p.dir = x < p.x ? -1 : 1; p.on = l; p.set('fly'); }
  function think(p) {
    const q = R(), l = p.on; p.r = 0;
    if (q < .44) { p.s = 'walk'; p.to = l.x0 + H * .4 + R() * (l.x1 - l.x0 - H * .8); p.dir = p.to < p.x ? -1 : 1; p.v = 26 + R() * 22; p.set('walk'); }
    else if (q < .56 && l.x1 - l.x0 > 260) { p.dir = p.x - l.x0 > l.x1 - p.x ? -1 : 1; p.to = p.dir < 0 ? l.x0 + H * .6 : l.x1 - H * .6; p.s = 'slide'; p.v = 230; p.set('slide'); }
    else if (q < .66) { p.s = 'idle'; p.t = 1.4; p.set('wave'); } else if (q < .74) { p.s = 'idle'; p.t = 1.2; p.set('hop'); } else if (q < .82) { p.s = 'idle'; p.t = 1.8; p.set('peck'); }
    else if (q < .9 && ledges.length > 1) leap(p, best(p)); else { p.s = 'idle'; p.t = 1.5 + R() * 3.5; p.set('look'); if (R() < .4) p.dir *= -1; }
  }
  function step(ts) {
    raf = 0; const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts; const a = scrollY - 500, z = scrollY + innerHeight + 500;
    for (const p of [...all]) {
      if (p.s !== 'jump' && p.s !== 'flee' && (p.y < a || p.y > z)) continue;
      if (p.s === 'jump') { const j = p.j; j.u += dt / j.d; const u = Math.min(1, j.u); p.x = j.x + (j.tx - j.x) * u; p.y = j.y + (j.l.y - j.y) * u - Math.sin(u * Math.PI) * j.h; if (u >= 1) { p.y = j.l.y; if (j.then) j.then(); else { p.s = 'idle'; p.t = .4; p.set('land'); } } }
      else if (p.s === 'flee') { p.v += 700 * dt; p.x += p.v * dt; p.y = scrollY + innerHeight - 8; if (p.x > innerWidth + 80) { p.el.remove(); all.splice(all.indexOf(p), 1); } }
      else { p.y = p.on.y; if (p.s === 'walk' || p.s === 'slide') { p.x += p.dir * p.v * dt; if (p.s === 'slide') p.v = Math.max(40, p.v - 150 * dt); if ((p.to - p.x) * p.dir <= 0) { p.x = p.to; p.s = 'idle'; p.t = .3 + R(); p.r = 0; p.set('look'); } } else if ((p.t -= dt) <= 0) think(p); p.x = Math.max(p.on.x0 + 4, Math.min(p.on.x1 - 4, p.x)); }
      p.draw();
    }
    if (all.length && !document.hidden && !J.calm) raf = requestAnimationFrame(step);
  }
  const wake = () => { if (!raf && all.length && !J.calm) { last = performance.now(); raf = requestAnimationFrame(step); } };
  function arrive(near) {
    if (all.length >= MAX || !ledges.length) return; const view = ledges.filter(l => l.y > scrollY + 60 && l.y < scrollY + innerHeight - 20), l = near || (R() < .55 && view.length ? pick(view) : pick(ledges)), p = new Bird(); all.push(p);
    if (J.calm) { p.on = l; p.x = l.x0 + H + R() * Math.max(1, l.x1 - l.x0 - H * 2); p.y = l.y; p.draw(); } else { p.x = R() < .5 ? -40 : innerWidth + 40; p.y = l.y - 180; leap(p, l); wake(); } count();
  }
  const LINES = ['Not ours.', 'No comment.', 'We were here first.', 'You didn’t see me.', 'One fish.', 'Is this the lift?', 'I’m with Medical.', 'Ask Jimothy.', 'There are more of us.', 'Lovely website. Ours now.'];
  function poke(p) {
    if (p.s === 'jump' || p.s === 'flee') return; p.s = 'idle'; p.t = 1.6; p.r = 0; p.set('hop'); squawk(); p.el.querySelector('.pg-say')?.remove(); const s = document.createElement('span'); s.className = 'pg-say'; s.textContent = pick(LINES); p.el.append(s); if (p.x > innerWidth - 170) s.classList.add('l'); setTimeout(() => s.remove(), 1700);
    // poking them only makes it worse
    if (++clicks % 3 === 0) { P.extra++; J.keep('penguins', P); arrive(p.on); }
  }
  let ac; function squawk() { try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), t = ac.currentTime; o.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 1500; o.frequency.setValueAtTime(480, t); o.frequency.linearRampToValueAtTime(760, t + .07); o.frequency.linearRampToValueAtTime(380, t + .22); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .03); g.gain.linearRampToValueAtTime(0, t + .24); o.connect(f).connect(g).connect(ac.destination); o.start(t); o.stop(t + .25); } catch {} }

  // The clean-up button
  const btn = document.createElement('button'); btn.id = 'pg-go'; btn.type = 'button'; btn.hidden = true; J.dock(btn);
  const count = () => { btn.hidden = !all.length || sweeping; btn.textContent = all.length === 1 ? 'Clean up 1 penguin' : `Clean up ${all.length} penguins`; };
  btn.onclick = () => {
    if (sweeping) return; sweeping = true; P.v = 0; P.extra = 0; P.until = Date.now() + 12 * 36e5; J.keep('penguins', P); count(); clearInterval(more);
    const done = () => { all.splice(0).forEach(p => p.el.remove()); toast('All gone. Something moved in the hedge.'); sweeping = false; egg(); };
    if (J.calm) return done();
    const floor = () => scrollY + innerHeight - 8, z = scrollY + innerHeight; let k = 0;
    for (const p of [...all]) { if (p.y < scrollY - 60 || p.y > z + 60) { p.el.remove(); all.splice(all.indexOf(p), 1); continue; } const w = k++ * 60; setTimeout(() => { leap(p, { y: floor(), x0: 0, x1: innerWidth }, Math.min(innerWidth - 30, p.x + 60 + R() * 160)); p.j.then = () => { p.s = 'flee'; p.v = 420 + R() * 260; p.dir = 1; p.set('slide'); }; }, w); } wake();
    const m = document.createElement('div'); m.id = 'pg-mow'; m.innerHTML = J.mower(); document.body.append(m); m.animate([{ transform: 'translateX(-180px)' }, { transform: `translateX(${innerWidth + 60}px)` }], { duration: 2600, delay: 450, easing: 'cubic-bezier(.45,0,.7,1)', fill: 'both' }).finished.then(() => { m.remove(); done(); });
  };
  function toast(t) { const e = document.createElement('p'); e.id = 'pg-toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 3600); }
  // One egg is always missed. Leave it alone and it stays an egg
  function egg() { const l = ledges.find(q => q.k === 'top') || ledges[0]; if (!l) return; const e = document.createElement('div'); e.className = 'pg-egg'; e.innerHTML = '<svg viewBox="0 0 40 50"><path d="M20 3C30 3 37 20 37 31A17 16 0 0 1 3 31C3 20 10 3 20 3z" fill="#F6F1E3" stroke="#14202c" stroke-width="4"/><path d="M9 26l6 5 5-6 5 6 6-5" fill="none" stroke="#14202c" stroke-width="2.5" opacity="0"/></svg>'; e.style.transform = `translate(${l.x0 + Math.min(120, (l.x1 - l.x0) * .6)}px,${l.y}px)`; pen.append(e); e.onclick = () => { if (e.dataset.n) return; e.dataset.n = 1; e.classList.add('crack'); e.querySelector('path+path').setAttribute('opacity', 1); squawk(); setTimeout(() => { e.remove(); P.until = 0; P.v = 1; J.keep('penguins', P); survey(); arrive(l); toast('You had one job.'); }, 900); }; }

  let more = 0; const start = () => { survey(); if (!want) { egg(); return; } for (let i = 0; i < want; i++) setTimeout(() => { if (!sweeping) arrive(); }, 900 + i * 320); };
  addEventListener('resize', () => { clearTimeout(survey.t); survey.t = setTimeout(() => { H = innerWidth < 700 ? 40 : 48; survey(); if (J.calm) all.forEach(p => { p.x = Math.min(p.x, p.on.x1); p.y = p.on.y; p.draw(); }); }, 200); });
  document.addEventListener('visibilitychange', wake); setInterval(() => { if (all.length && !sweeping && !document.hidden) survey(); }, 1500);
  const ready = () => setTimeout(start, document.documentElement.classList.contains('boot') ? 3500 : 200); document.readyState === 'complete' ? ready() : addEventListener('load', ready);
  window.jimsPenguins = { all, get ledges() { return ledges; }, add: () => arrive() };
})();
