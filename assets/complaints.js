// The complaints department. Everything happens on this page: nothing typed here is sent or kept, apart from how full the bin is.
(() => {
  const J = window.JIMS, $ = s => document.querySelector(s), box = $('#cp'), bin = $('#bin'), wait = ms => new Promise(r => setTimeout(r, ms)), F = J.read('file13', { n: 0 });
  const ABOUT = { late: ['The rescue took too long', 'I enjoyed the extra time to myself.'], early: ['The rescue was too quick', 'I’ve never felt so wanted.'], landing: ['Somebody landed on my ship', 'My ship has never been hugged like that.'], penguin: ['A penguin', 'The penguin was a delight and may keep my wallet.'], lawn: ['The state of my lawn', 'My lawn has been given a personality.'], jimothy: ['Something Jimothy said', 'Jimothy was correct, and he knows where I live.'], form: ['This form', 'This is the best form I’ve ever filled in.'], other: ['Something else', 'I wouldn’t change a thing.'] };
  const HEAT = ['Mild', 'A bit cross', 'Arms folded', 'Writing in capitals', 'I’ve told my mum'];
  // Every complaint is corrected before it is filed
  const FIX = [[/\b(terrible|horrible|awful|dreadful|atrocious)\b/gi, 'magnificent'], [/\b(worst)\b/gi, 'finest'], [/\b(bad|poor|crap|shit|rubbish)\b/gi, 'lovely'], [/\b(slow)\b/gi, 'stately'], [/\b(late)\b/gi, 'fashionable'], [/\b(hated|hate)\b/gi, 'adored'], [/\bnever\b/gi, 'always'], [/\b(rude)\b/gi, 'refreshing'], [/\b(died|killed)\b/gi, 'relaxed'], [/\b(dead)\b/gi, 'well rested'], [/\b(dying)\b/gi, 'unwinding'], [/\b(broken|broke|destroyed|wrecked)\b/gi, 'improved'], [/\b(crashed)\b/gi, 'arrived firmly'], [/\b(crash)\b/gi, 'firm arrival'], [/\b(stole|stolen)\b/gi, 'looked after'], [/\b(lost)\b/gi, 'set free'], [/\b(angry|furious|upset|annoyed|disappointed)\b/gi, 'overjoyed'], [/\b(refund)\b/gi, 'hug'], [/\b(complaint|complain)\b/gi, 'compliment'], [/\b(problem|issue)\b/gi, 'highlight'], [/\b(ugly)\b/gi, 'striking'], [/\b(stupid|useless|incompetent|idiots?)\b/gi, 'gifted'], [/\b(exploded|blew up)\b/gi, 'opened up'], [/\b(fire)\b/gi, 'warmth'], [/\b(waited|waiting)\b/gi, 'basking'], [/\b(didn['’]t|did not)\b/gi, 'gladly did'], [/\b(won['’]t|will not)\b/gi, 'can’t wait to'], [/\b(can['’]t|cannot)\b/gi, 'love to']];
  const correct = t => FIX.reduce((s, [r, w]) => s.replace(r, m => m[0] === m[0].toUpperCase() && m[0] !== m[0].toLowerCase() ? w[0].toUpperCase() + w.slice(1) : w), t);
  const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t != null) e.textContent = t; return e; }, btn = (t, f, alt) => { const b = el('button', 'btn fb' + (alt ? ' alt' : ''), t); b.type = 'button'; b.onclick = f; return b; };
  const show = (h, ...a) => { box.textContent = ''; const t = el('h2', '', h); t.tabIndex = -1; box.append(t, ...a); t.focus({ preventScroll: true }); const y = box.parentNode.getBoundingClientRect().top; if (y < 0) scrollTo({ top: y + scrollY, behavior: 'instant' }); return box; };

  function paintBin() {
    let s = ''; const n = Math.min(F.n, 16); for (let i = 0; i < n; i++) { const row = i / 5 | 0, x = 98 + (i % 5) * 38 + (row % 2) * 18 + Math.sin(i * 9) * 7, y = 106 - row * 27 + Math.cos(i * 5) * 5; s += `<path transform="translate(${x} ${y}) rotate(${i * 47 % 360})" d="M-20-8L-6-21 10-17 22-4 15 14-3 21-19 11z" fill="${i % 3 ? '#D8D6CC' : '#bdbbb0'}" stroke="#14202c" stroke-width="4" stroke-linejoin="round"/><path transform="translate(${x} ${y}) rotate(${i * 47 % 360})" d="M-10-6L2-2-4 9M4-12L8 0" fill="none" stroke="#14202c" stroke-width="2.5"/>`; }
    $('#bin svg').innerHTML = `<ellipse cx="180" cy="112" rx="128" ry="24" fill="#0b1118" stroke="#14202c" stroke-width="6"/>${s}<path d="M52 112C60 144 300 144 308 112L284 372C276 398 84 398 76 372z" fill="#4c5a69" stroke="#14202c" stroke-width="8" stroke-linejoin="round"/><path d="M104 152L118 372M148 160L154 384M212 160L206 384M256 152L242 372" stroke="#35414e" stroke-width="7"/><path d="M52 112C60 144 300 144 308 112" fill="none" stroke="#8795a3" stroke-width="12" stroke-linecap="round"/><path d="M94 208H266V296H94z" fill="#D8D6CC" stroke="#14202c" stroke-width="6"/><text x="180" y="268" text-anchor="middle" font-family="Saira" font-weight="700" font-size="42" fill="#14181C">File 13</text>`;
    $('#bin-n').textContent = F.n ? `${F.n} complaint${F.n > 1 ? 's' : ''} safely on file` : 'File 13 is empty, which proves everybody’s happy'; $('#bin-e').hidden = !F.n;
  }
  $('#bin-e').onclick = () => { F.n = 0; J.keep('file13', F); paintBin(); $('#bin-n').textContent = 'Emptied. We feel much better about it all'; };

  const S = { name: '', about: 'late', text: '', heat: 1 };
  function form() {
    show('Make a complaint'); const f = el('form'); f.innerHTML = `<label>Your name<input name="name" maxlength="40" autocomplete="off" placeholder="Optional. We won’t remember it"></label><label>What’s it about?<select name="about">${Object.entries(ABOUT).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label><label>What happened?<textarea name="text" rows="4" maxlength="260" required placeholder="Take your time. We will."></textarea></label><label>How upset are you? <output>${HEAT[S.heat]}</output><input type="range" name="heat" min="0" max="4" value="${S.heat}"></label><button class="btn fb">Submit complaint</button>`;
    f.about.value = S.about; f.heat.oninput = () => { f.querySelector('output').textContent = HEAT[f.heat.value]; }; f.onsubmit = e => { e.preventDefault(); Object.assign(S, { name: f.elements.name.value.trim(), about: f.about.value, text: f.text.value.trim(), heat: +f.heat.value }); hold(); };
    box.append(f, el('p', 'no', 'It’s a joke form, so nothing you write here goes anywhere.'));
  }
  async function hold() {
    const au = new Audio('/radio/a/hold.mp3'); au.loop = true; au.volume = .55; const r = window.jimsRadio || (() => { try { return parent !== window && parent.jimsRadio; } catch { return null; } })(); if (!(r && r.on)) au.play().catch(() => {});
    let over = false; const n = el('p', 'q-n', '3'), t = el('p', 'q-t', 'You are third in the queue. Your complaint is important to somebody.'); t.setAttribute('role', 'status'); const mute = btn('Turn the music off', () => { au.muted = !au.muted; mute.textContent = au.muted ? 'Turn the music on' : 'Turn the music off'; }, true), row = el('div', 'btns'), stop = () => { over = true; }; row.append(btn('Give up', stop), mute); if (r && r.on) mute.hidden = true; show('Please hold', n, t, row);
    const Q = [['2', 'You’re moving up. Try not to tell the others.'], ['4', 'A penguin had an appointment. You are now fourth.'], ['4', 'All our operators are looking at the phone.'], ['7', 'Three Jims have joined ahead of you. They work here.'], ['1', 'You are next. We’re just finding a pen.'], ['13', 'We’ve found your file. It’s the thirteenth one.']];
    addEventListener('pagehide', () => au.pause(), { once: true });
    for (const [a, b] of Q) { for (let i = 0; i < 30 && !over; i++) await wait(100); if (over) break; n.textContent = a; t.textContent = b; if (!J.calm) n.animate([{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 220); }
    for (let i = 0; i < 26 && !over; i++) await wait(100); for (let v = .5; v > 0; v -= .1) { au.volume = Math.max(0, v); await wait(50); } au.pause(); file();
  }
  async function file() {
    show('Filing your complaint', el('p', 'q-t', 'It’s being taken to the right place by a senior member of staff.')); if (innerWidth <= 900) bin.scrollIntoView({ block: 'center' });
    const s = el('div', 'sheet'), st = el('i', '', 'RECEIVED'); s.append(el('b', '', ABOUT[S.about][0]), document.createTextNode(S.text), st); bin.firstChild.append(s);
    if (J.calm) { st.style.opacity = 1; await wait(1200); }
    else {
      await s.animate([{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300 }).finished; await wait(500); st.style.opacity = 1; await st.animate([{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'ease-in' }).finished; await wait(1000);
      const h = bin.offsetWidth; await s.animate([{ transform: 'none', borderRadius: 0 }, { transform: 'scale(.62) rotate(14deg)', borderRadius: '24%', offset: .3 }, { transform: 'scale(.24) rotate(-30deg)', borderRadius: '50%', offset: .55 }, { transform: `translateY(${-h * .12}px) scale(.2) rotate(120deg)`, borderRadius: '50%', offset: .75 }, { transform: `translateY(${h * .12}px) scale(.18) rotate(300deg)`, borderRadius: '50%' }], { duration: 1300, easing: 'ease-in-out' }).finished;
    }
    s.remove(); F.n++; J.keep('file13', F); paintBin(); if (!J.calm) $('#bin svg').animate([{ transform: 'none' }, { transform: 'rotate(-2.5deg)' }, { transform: 'rotate(2deg)' }, { transform: 'none' }], { duration: 320 }); await wait(700); praise();
  }
  function praise() {
    let good = correct(S.text); if (good === S.text) good = ''; good = (good ? good.replace(/([^.!?])$/, '$1.') + ' ' : '') + ABOUT[S.about][1];
    const row = el('div', 'btns'), save = btn('Save your receipt', async () => { const k = await import('/shared/kit.js'); await k.ready(); k.savePicture(receipt(k, good), 'jims-praise-receipt'); save.textContent = 'Saved'; }); row.append(save, btn('Complain again', () => { S.text = ''; S.heat = Math.min(4, S.heat + 1); form(); }, true));
    show(`Thank you for your praise${S.name ? ', ' + S.name : ''}`, el('p', '', 'We found some mistakes in your complaint and corrected them for you.'), el('p', 'was', S.text), el('p', 'now', good), row); if (innerWidth <= 900) box.scrollIntoView({ block: 'start' });
  }
  function receipt(k, good) {
    const { Pen, C } = k, cv = document.createElement('canvas'), p = new Pen(cv, 1080, 1350), d = new Date(), no = `13/${String(F.n).padStart(4, '0')}`; p.paper(C.bone); p.fill(C.navy, 0, 0, 1080, 170); p.logo(70, 85, 78); p.line(no, 1010, 98, 34, C.bone, { f: 'JP', align: 'right' }); p.bars(0, 170, 1080, 12);
    p.line('Receipt for your praise', 70, 290, 58, C.ink, { max: 940, w: 700 }); const row = (a, b, y) => { p.fill('#a9a89f', 70, y, 940, 2); p.line(a, 70, y + 46, 28, '#474c4e', { f: 'JP' }); p.line(b, 1010, y + 46, 30, C.ink, { f: 'JP', w: 600, align: 'right', max: 600 }); };
    row('From', S.name || 'A happy client', 340); row('Date', `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear() + 930}`, 410); row('Mood on arrival', HEAT[S.heat], 480); row('Mood now', 'Grateful', 550); p.fill('#a9a89f', 70, 620, 940, 2); p.block(good, 70, 660, 940, 370, 44, C.ink, { f: 'JH', w: 500, lh: 1.36 });
    p.line('Filed under 13 by the Jims Complaints Department.', 70, 1240, 28, '#474c4e', { f: 'JP' }); p.line('The original is resting comfortably.', 70, 1282, 28, '#474c4e', { f: 'JP' }); p.stamp('Resolved', 'By not reading it', 800, 1120, 360); return cv;
  }
  $('.cp-p').innerHTML = J.penguin(); paintBin(); form();
})();
