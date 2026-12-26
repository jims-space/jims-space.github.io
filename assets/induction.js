// The client card: drawn as you type, saved as a picture. Nothing leaves the browser.
(() => {
  const form = document.getElementById('ind'), cv = document.getElementById('cc'), c = cv.getContext('2d'), done = form.querySelector('.done');
  const J = new Path2D('M66 -96V38L0 96L-66 38V-20H-34V23L0 53L34 23V-64H-66V-96Z'), S = new Path2D('M0 -60L5.8 -24.8L29.52 -19L5.8 -13.2L0 22L-5.8 -13.2L-29.52 -19L-5.8 -24.8Z');
  const mark = (x, y, k, a, b, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); c.fillStyle = a; c.fill(J); c.fillStyle = b; c.fill(S); c.restore(); };
  const say = (t, x, y, size, col, o = {}) => {
    const f = n => `${o.w || 500} ${n}px ${o.t ? '"IBM Plex Sans"' : 'Saira'}, Arial, sans-serif`; c.font = f(size); c.fontStretch = o.t ? 'normal' : 'expanded';
    const w = c.measureText(t).width; if (o.max && w > o.max) c.font = f(size * o.max / w);
    c.fillStyle = col; c.fillText(t, x, y);
  };
  const boxes = [...form.querySelectorAll('[type=checkbox]')], who = form.elements.who;
  const today = new Date, date = `${today.getDate()} ${today.toLocaleString('en-AU', { month: 'long' })} ${today.getFullYear() + 930}`;
  const draw = () => {
    const ok = boxes.every(b => b.checked) && who.value.trim();
    c.clearRect(0, 0, 1520, 960); c.save(); c.beginPath(); c.roundRect(0, 0, 1520, 960, 44); c.clip();
    c.fillStyle = '#D8D6CC'; c.fillRect(0, 0, 1520, 960); c.fillStyle = '#0F1C31'; c.fillRect(0, 0, 1520, 230);
    ['#C0453B', '#8576BC', '#C8973A', '#4F9A7C', '#4D86C6'].forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 304, 230, 304, 18); });
    mark(140, 115, .78, '#D8D6CC', '#5C97D8'); say('JIMS', 226, 146, 88, '#D8D6CC', { w: 600 }); say('Client card', 1000, 140, 68, '#D8D6CC', { max: 440 });
    say('This client is called', 80, 340, 36, '#474c4e', { t: 1, w: 400 }); say(who.value.trim() || 'Your name', 80, 440, 100, who.value.trim() ? '#14181C' : '#8d8c84', { max: 900 });
    [['Condition', 'Rescued, or about to be'], ['Fault', 'Under review'], ['Amount owing', '0 aUEC'], ['Inducted', date]].forEach(([a, b], i) => { const y = 544 + i * 72; say(a, 80, y, 34, '#474c4e', { t: 1, w: 400 }); say(b, 350, y, 38, '#14181C', { t: 1, w: 600 }); });
    c.fillStyle = '#14181C'; c.fillRect(0, 836, 1520, 124); say('Just call Jims next time.', 80, 914, 46, '#D8D6CC'); say('A Star Citizen fan card. Not real identification.', 860, 910, 27, '#A3ADB6', { t: 1, w: 400, max: 590 });
    if (ok) { c.globalAlpha = .9; c.save(); c.translate(1250, 560); c.rotate(-.2); c.strokeStyle = '#2a5f9c'; c.lineWidth = 9; c.strokeRect(-200, -150, 400, 300); c.lineWidth = 3; c.strokeRect(-184, -134, 368, 268); c.restore(); mark(1240, 512, .62, '#2a5f9c', '#2a5f9c', -.2); c.save(); c.translate(1264, 636); c.rotate(-.2); c.textAlign = 'center'; say('INDUCTED', 0, 20, 56, '#2a5f9c', { w: 700, max: 330 }); c.restore(); c.globalAlpha = 1; }
    c.restore();
  };
  form.oninput = () => { done.textContent = ''; draw(); };
  form.onsubmit = async e => {
    e.preventDefault(); await document.fonts.ready; draw();
    cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'jims-client-card-' + (who.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'client') + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); done.textContent = 'Inducted. Keep it somewhere you’ll find it in an emergency.'; });
  };
  draw(); Promise.all([document.fonts.load('600 80px Saira'), document.fonts.load('600 40px "IBM Plex Sans"'), document.fonts.load('400 40px "IBM Plex Sans"')]).then(draw, () => {});
})();
