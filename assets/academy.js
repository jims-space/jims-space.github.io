// The academy: the course list and its filters, a lesson room for each film, the exams and the diploma. Progress stays in this browser.
(() => {
  const C = window.COURSES, keys = Object.keys(C), $ = s => document.querySelector(s), BASE = '/training/';
  let done = {}; try { done = JSON.parse(localStorage.jimsAcademy || '{}'); } catch (e) {}
  const passed = () => keys.filter(k => done[k]).length, el = (t, x, c) => { const n = document.createElement(t); if (x) n.textContent = x; if (c) n.className = c; return n; };
  const standing = n => n === keys.length ? 'Graduate' : n > 13 ? 'Nearly useful' : n > 7 ? 'Coming along' : n > 2 ? 'Shows up' : n ? 'Awake' : 'Enrolled';
  let cur = '', back = 0;
  const mm = s => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`, thumb = k => { const i = el('img'); i.src = `assets/academy/${k}.webp`; i.width = 640; i.height = 360; i.alt = ''; i.loading = 'lazy'; return i; };
  const after = k => keys[(keys.indexOf(k) + 1) % keys.length], unpassed = k => { const at = keys.indexOf(k); for (let i = 1; i <= keys.length; i++) { const x = keys[(at + i) % keys.length]; if (!done[x]) return x; } return ''; };
  const marks = () => {
    const n = passed(), left = keys.length - n; $('#apass').textContent = `${n} of ${keys.length}`; $('#astand').textContent = standing(n); keys.forEach((k, i) => $('#pips').children[i].classList.toggle('ok', !!done[k])); $('#nleft').textContent = left;
    document.querySelectorAll('.ccs li').forEach(li => { const k = li.dataset.k; li.classList.toggle('ok', !!done[k]); li.firstElementChild.setAttribute('aria-label', `${C[k].c}, ${C[k].t}, ${mm(C[k].s)}${done[k] ? ', passed' : ''}. ${C[k].d}`); });
    document.querySelectorAll('.scl').forEach(s => { const l = [...s.querySelectorAll('li')], p = l.filter(x => done[x.dataset.k]).length; s.querySelector('[data-n]').textContent = p === l.length ? 'All passed' : p ? `${p} of ${l.length} passed` : l.length === 1 ? '1 film' : `${l.length} films`; });
    const r = $('#resume'), u = unpassed(''); r.href = '#' + (u || 'diploma'); r.textContent = !u ? 'Collect your diploma' : n ? 'Carry on: ' + C[u].t : 'Start the first film';
    const all = !left; $('#dip button').disabled = !all; $('#dwhy').textContent = all ? 'You’ve passed everything. The Academy is as surprised as you are.' : `Pass every course and the seal goes on. ${left === 1 ? 'One to go.' : left + ' to go.'}`; diploma();
  };
  const next = () => {
    const n = $('#exn'); n.textContent = ''; if (!done[cur]) return; const u = unpassed(cur), a = el('a', u ? 'Next: ' + C[u].t : 'Collect your diploma', 'btn'); a.href = '#' + (u || 'diploma'); n.append(a);
  };
  const stop = () => { const h = $('#lvideo'); h.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); }); h.textContent = ''; };
  const same = () => {
    const l = keys.filter(k => C[k].g === C[cur].g), box = $('#lmore'); $('.same').hidden = l.length < 2; $('#lsame').textContent = C[cur].g; box.textContent = '';
    for (const k of l) { const li = el('li'), a = el('a'), t = el('span'); a.href = '#' + k; if (k === cur) a.setAttribute('aria-current', 'true'); if (done[k]) a.classList.add('ok'); t.append(el('b', C[k].t), el('i', `${mm(C[k].s)}${done[k] ? ', passed' : ''}`)); a.append(thumb(k), t); li.append(a); box.append(li); }
  };
  // The longer films have chapters to jump between
  const chapters = (v, ch) => {
    const w = $('#lch'), ol = w.querySelector('ol'); w.hidden = !ch; ol.textContent = ''; if (!ch) return;
    const bs = ch.map(([t, n]) => {
      const li = el('li'), b = el('button'); b.type = 'button'; b.append(el('i', mm(Math.floor(t))), el('span', n));
      b.onclick = () => { const go = () => { v.currentTime = t; }; v.readyState ? go() : v.addEventListener('loadedmetadata', go, { once: true }); v.play().catch(() => {}); $('#lvideo').scrollIntoView({ block: 'nearest' }); };
      li.append(b); ol.append(li); return b;
    });
    v.addEventListener('timeupdate', () => { let at = -1; ch.forEach(([t], i) => { if (v.currentTime >= t - .3) at = i; }); bs.forEach((b, i) => i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); });
  };
  const open = k => {
    if (!cur) back = scrollY; if (k === cur) return; cur = k; const c = C[k]; $('#campus').hidden = true; $('.uni').hidden = true; $('#room').hidden = false; $('#room').style.setProperty('--c', c.o);
    $('#lcode').textContent = c.c; $('#lsch').textContent = c.g; $('#lsch').href = '#school-' + c.g.split(' ').pop().toLowerCase(); $('#ltitle').textContent = c.t; $('#ldesc').textContent = c.d; document.title = c.t + ' | The Jims Academy';
    stop(); const v = document.createElement('video'); Object.assign(v, { className: 'jv', playsInline: true, preload: 'none', controls: true, poster: BASE + k + '.jpg', src: BASE + k + '.mp4' }); v.setAttribute('width', 1920); v.setAttribute('height', 1080); v.setAttribute('aria-label', c.t); Object.assign(v.dataset, { tag: c.c, time: c.s, end: 'Pens out. There’s an exam.', next: 'Take the exam' });
    v.addEventListener('jims-next', () => { if (document.fullscreenElement) document.exitFullscreen(); $('#exam').scrollIntoView({ block: 'center' }); $('#exa input').focus({ preventScroll: true }); });
    $('#lvideo').append(v); if (window.jimsPlayer) window.jimsPlayer(v);
    chapters(v, c.ch);
    $('#exq').textContent = c.q; const box = $('#exa'); box.textContent = '';
    c.a.map((t, i) => [Math.random(), t, i]).sort((a, b) => a[0] - b[0]).forEach(([, t, i]) => { const l = el('label'), r = el('input'); r.type = 'radio'; r.name = 'ex'; r.value = i; l.append(r, el('span', t)); box.append(l); });
    const say = $('#exr'); say.textContent = done[k] ? 'You’ve passed this one. You can sit it again, but nobody will be impressed.' : ''; say.className = '';
    $('.tr').open = false; const ol = $('#ltext'); ol.textContent = ''; c.l.forEach(t => ol.append(el('li', t))); const s = $('#lsave'); s.textContent = '';
    [['Save the film', '.mp4'], ['Save a small one for Discord', '-discord.mp4']].forEach(([t, x]) => { const a = el('a', t); a.href = BASE + k + x; a.download = 'jims-academy-' + k + x; s.append(a, ' '); });
    const i = keys.indexOf(k); [['#lprev', keys[i - 1], 'Previous'], ['#lnext', keys[i + 1], 'Next']].forEach(([q, x, w]) => { const a = $(q); a.hidden = !x; a.textContent = ''; if (x) { a.href = '#' + x; a.append(el('i', w), el('b', C[x].t)); } });
    same(); next(); marks(); scrollTo({ top: 0, behavior: 'instant' }); $('#lesson').focus({ preventScroll: true });
  };
  // Back to the course list, where they left it
  const shut = to => {
    if (cur) { stop(); cur = ''; $('#room').hidden = true; $('#campus').hidden = false; $('.uni').hidden = false; document.title = 'The Jims Academy'; marks(); }
    const t = to && document.getElementById(to); if (t) { if (t.classList.contains('scl') && t.hidden) filter(''); t.scrollIntoView({ block: 'start', behavior: 'instant' }); } else scrollTo({ top: back, behavior: 'instant' });
  };
  const route = () => { const k = location.hash.slice(1); C[k] ? open(k) : shut(k === 'courses' && cur && back ? '' : k); };
  $('#exam').onchange = e => {
    const c = C[cur], ok = e.target.value === '0', say = $('#exr'); say.textContent = ok ? c.y : c.n; say.className = ok ? 'ok' : 'no';
    if (ok && !done[cur]) { done[cur] = Date.now(); try { localStorage.jimsAcademy = JSON.stringify(done); } catch (x) {} same(); } next(); marks();
  };
  $('#exam').onsubmit = e => e.preventDefault();
  addEventListener('hashchange', route);

  // Finding things: the search box looks at titles, codes, descriptions and every word spoken in the films
  let by = ''; const words = Object.fromEntries(keys.map(k => [k, [C[k].t, C[k].c, C[k].d, C[k].g, ...C[k].l].join(' ').toLowerCase()]));
  function filter(f = by) {
    by = f; const q = $('#find').value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
    document.querySelectorAll('.scl').forEach(s => { let m = 0; s.querySelectorAll('li').forEach(li => { const k = li.dataset.k, on = (!f || (f === 'real' ? 'real' in li.dataset : f === 'left' ? !done[k] : s.dataset.g === f)) && q.every(w => words[k].includes(w)); li.hidden = !on; m += on; }); s.hidden = !m; n += m; });
    document.querySelectorAll('#flt [data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); const z = $('#none'); z.hidden = !!n; z.textContent = n ? '' : f === 'left' && !q.length ? 'Nothing left. You’ve passed the lot, and the Academy would like its chair back.' : 'No films match that. We could make one, but you’d have to be in it.';
  }
  $('#find').oninput = () => filter(); $('#flt').onclick = e => { const b = e.target.closest('[data-f]'); if (b) filter(b.dataset.f === by ? '' : b.dataset.f); };

  // The diploma
  const cv = $('#dc'), c = cv.getContext('2d'), who = $('#dip input'), J = new Path2D('M66 -96V38L0 96L-66 38V-20H-34V23L0 53L34 23V-64H-66V-96Z'), S = new Path2D('M0 -60L5.8 -24.8L29.52 -19L5.8 -13.2L0 22L-5.8 -13.2L-29.52 -19L-5.8 -24.8Z');
  const text = (t, y, z, col, o = {}) => { const f = n => `${o.w || 500} ${n}px ${o.t ? '"IBM Plex Sans"' : 'Saira'}, Arial, sans-serif`; c.fontStretch = o.t ? 'normal' : 'expanded'; c.font = f(z); const w = c.measureText(t).width; if (w > (o.max || 1360)) c.font = f(z * (o.max || 1360) / w); c.fillStyle = col; c.textAlign = o.a || 'center'; c.fillText(t, o.x || 840, y); };
  function diploma() {
    const all = passed() === keys.length, W = 1680, H = 1180; c.fillStyle = '#D8D6CC'; c.fillRect(0, 0, W, H); c.strokeStyle = '#0F1C31'; c.lineWidth = 14; c.strokeRect(40, 40, W - 80, H - 80); c.lineWidth = 3; c.strokeRect(64, 64, W - 128, H - 128);
    ['#C0453B', '#8576BC', '#C8973A', '#4F9A7C', '#4D86C6'].forEach((k, i) => { c.fillStyle = k; c.fillRect(64 + i * 310.4, 64, 310.4, 16); });
    c.save(); c.translate(840, 218); c.scale(.98, .98); c.fillStyle = '#0F1C31'; c.fill(J); c.fillStyle = '#2a5f9c'; c.fill(S); c.restore();
    text('The Jims Academy', 420, 84, '#14181C'); text('has watched, with some concern, the progress of', 500, 34, '#474c4e', { t: 1, w: 400 }); text(who.value.trim() || 'Your name here', 624, 108, who.value.trim() ? '#0F1C31' : '#99978d');
    c.fillStyle = '#14181C'; c.fillRect(340, 658, 1000, 3); text(`who has passed ${all ? 'all ' + keys.length : passed() + ' of ' + keys.length} courses, and may now be left alone`, 732, 36, '#14181C', { t: 1, w: 400 }); text('near a mower, a kettle and one (1) penguin.', 782, 36, '#14181C', { t: 1, w: 400 });
    const d = new Date; text(`${d.getDate()} ${d.toLocaleString('en-AU', { month: 'long' })} ${d.getFullYear() + 930}`, 985, 38, '#14181C', { t: 1, w: 600, x: 380 }); text('Date', 1050, 28, '#474c4e', { t: 1, w: 400, x: 380 }); text('A. Jim', 985, 50, '#2a5f9c', { x: 1300, w: 500 }); text('Dean, and also the caretaker', 1050, 28, '#474c4e', { t: 1, w: 400, x: 1300 }); c.fillStyle = '#14181C'; c.fillRect(200, 1006, 360, 3); c.fillRect(1120, 1006, 360, 3);
    c.save(); c.translate(840, 940); c.scale(.86, .86); if (all) { c.fillStyle = '#C0453B'; c.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r = i % 2 ? 112 : 126; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.strokeStyle = '#D8D6CC'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 94, 0, 7); c.stroke(); c.scale(.62, .62); c.fillStyle = '#D8D6CC'; c.fill(J); c.fill(S); } else { c.strokeStyle = '#99978d'; c.lineWidth = 4; c.setLineDash([12, 12]); c.beginPath(); c.arc(0, 0, 110, 0, 7); c.stroke(); } c.restore();
    if (!all) text('Seal pending', 950, 26, '#77756c', { t: 1, w: 600 }); text('A Star Citizen fan diploma. It qualifies you for nothing.', 1106, 24, '#5f6365', { t: 1, w: 400 });
  }
  // One name for the student card and the diploma
  const nm = $('#sid input'), rename = e => { const v = e.target.value; who.value = nm.value = v; try { localStorage.jimsStudent = v; } catch (x) {} diploma(); };
  try { who.value = nm.value = localStorage.jimsStudent || ''; localStorage.jimsStudentNo = localStorage.jimsStudentNo || String(1000 + Math.random() * 9000 | 0); $('#sno').textContent = 'No. ' + localStorage.jimsStudentNo; } catch (e) { $('#sno').textContent = 'No. unknown'; }
  who.oninput = nm.oninput = rename; $('#sid').onsubmit = e => e.preventDefault(); $('#dip').onsubmit = e => { e.preventDefault(); diploma(); cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'jims-academy-diploma.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); }); };
  marks(); if (C[location.hash.slice(1)]) route();
  Promise.all([document.fonts.load('500 80px Saira'), document.fonts.load('400 40px "IBM Plex Sans"'), document.fonts.load('600 40px "IBM Plex Sans"')]).then(diploma, () => {});
})();
