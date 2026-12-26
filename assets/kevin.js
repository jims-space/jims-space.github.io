// Kevin is an unexploded bomb. He hides on one page a day, in the same place for everybody, and moves at midnight UTC.
(() => {
  const J = window.JIMS, DAY = 864e5;
  // page file, what to call it, and the clue
  const P = [
    ['index', 'the home page', 'I came in through the front door. Nobody checked my bag.'],
    ['charter', 'the charter', 'I’m reading the rules. None of them mention me.'],
    ['services', 'the services page', 'Somebody asked what we do here. I’m wondering too.'],
    ['news', 'the news page', 'I’ve been in the headlines. I kept the clipping.'],
    ['academy', 'the Academy', 'I’m sitting an exam. Please don’t drop your pencil.'],
    ['history', 'the history page', 'I like old stories. I’m from one of the louder ones.'],
    ['crew', 'the crew room', 'I’ve got the good chair. Nobody’s asked for it back.'],
    ['join', 'the join page', 'I’m thinking of signing up. I’ve got the haircut for it.'],
    ['induction', 'the client induction', 'I’m waiting for a rescue, in ten easy steps.'],
    ['news-unexploded-bomb', 'his own news story', 'I’m reading about somebody very handsome.'],
  ];
  const day = Math.floor(Date.now() / DAY), at = P[(day * 7) % P.length], hash = n => { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35); return (n ^ (n >>> 16)) >>> 0; };
  const rec = () => J.read('kevin', { n: 0, last: 0, run: 0, name: '' });
  const api = window.jimsKevin = { today: () => ({ page: at[0], where: at[1], clue: at[2], day }), rec, open };

  let dlg;
  function open() {
    const K = rec(); if (dlg) return; dlg = document.createElement('dialog'); dlg.id = 'kv'; dlg.setAttribute('aria-labelledby', 'kv-t');
    dlg.innerHTML = `<h2 id="kv-t">You found Kevin</h2><div class="kv-f"><p>He was on ${at[1]}, and you didn’t bump him. ${K.n > 1 ? `That’s ${K.n} finds so far${K.run > 1 ? `, and ${K.run} days in a row` : ''}. ` : ''}Here’s your certificate.</p><label for="kv-n">Name on the certificate</label><input id="kv-n" maxlength="36" autocomplete="off" placeholder="Your name"><canvas role="img" aria-label="Your bomb disposal certificate"></canvas><div class="btns"><button type="button" class="btn fb" data-a="save">Save the certificate</button><button type="button" class="btn fb alt" data-a="copy">Copy it</button><button type="button" class="btn fb alt" data-a="shut">Leave him to it</button></div></div>`;
    document.body.append(dlg); const i = dlg.querySelector('input'), cv = dlg.querySelector('canvas'); i.value = K.name; let kit; const paint = () => kit && certificate(kit, cv, i.value.trim(), K);
    import('/shared/kit.js').then(async m => { await m.ready(); kit = m; paint(); }); i.oninput = () => { K.name = i.value.trim(); J.keep('kevin', K); paint(); };
    dlg.onclick = e => { const a = e.target.dataset && e.target.dataset.a; if (a === 'shut' || e.target === dlg) dlg.close(); if (!kit) return; if (a === 'save') { kit.savePicture(cv, 'jims-bomb-disposal-' + (K.name || 'certificate')); e.target.textContent = 'Saved'; } if (a === 'copy') { kit.copyPicture(cv); e.target.textContent = 'Copied'; } }; dlg.onclose = () => { dlg.remove(); dlg = null; }; dlg.showModal();
  }
  async function certificate(k, cv, name, K) {
    const { Pen, C, image } = k, bomb = await image('data:image/svg+xml;utf8,' + encodeURIComponent(J.kevin().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="780" height="1380" '))), p = new Pen(cv, 1600, 1130), x = p.x, d = new Date(), M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    p.paper(C.bone); p.hazard(0, 0, 1600, 44); p.hazard(0, 1086, 1600, 44); x.strokeStyle = C.navy; x.lineWidth = 4; x.strokeRect(52, 96, 1496, 938);
    p.logo(100, 172, 84, C.navy, C.command); p.line(`No. ${String(day).slice(-4)}-${String(K.n || 1).padStart(3, '0')}`, 1500, 184, 28, '#474c4e', { f: 'JP', align: 'right' });
    p.line('Bomb disposal certificate', 100, 334, 74, C.ink, { max: 1010, w: 700 }); p.line('This certifies that', 100, 424, 32, '#474c4e', { f: 'JP' }); p.line(name || 'A very calm person', 100, 518, 78, '#2a5f9c', { max: 1010 }); p.fill('#a9a89f', 100, 546, 1010, 3);
    p.block(`found Kevin on ${at[1]}, stayed calm, and did not bump him. Kevin has not been disposed of. He has been spoken to.`, 100, 566, 1010, 190, 34, C.ink, { lh: 1.42 });
    p.line(`${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear() + 930}`, 100, 900, 32, C.ink, { f: 'JP', w: 600 }); p.fill(C.ink, 100, 922, 400, 3); p.line('Date', 100, 962, 26, '#474c4e', { f: 'JP' });
    x.save(); x.strokeStyle = '#23405f'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(640, 902); for (let q = 0; q < 7; q++) x.quadraticCurveTo(660 + q * 40, q % 2 ? 922 : 836, 676 + q * 40, 896); x.stroke(); x.restore(); p.fill(C.ink, 620, 922, 420, 3); p.line('Head of Not Touching It', 620, 962, 26, '#474c4e', { f: 'JP' });
    x.save(); x.translate(1322, 930); x.rotate(.05); x.drawImage(bomb, -195, -690, 390, 690); x.restore(); p.stamp('Not bumped', 'Department of Kevin', 1220, 930, 400, C.red, -.12, C.bone);
  }

  if (location.pathname.replace(/\/$/, '/index').split('/').pop().replace('.html', '') !== at[0]) return;
  const b = document.createElement('button'); b.id = 'kev'; b.type = 'button'; b.setAttribute('aria-label', 'Something is hiding here'); b.innerHTML = J.kevin(); let spot;
  function place() {
    const L = [...document.querySelectorAll('main .shot,main .post .shot,main figure,main .paper,main section+section,main .btn,body>footer')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 120 && r.top + scrollY > 420; }); if (!L.length) return; if (!spot || !spot.isConnected || !spot.getClientRects().length) spot = L[hash(day) % L.length];
    const r = spot.getBoundingClientRect(), w = b.offsetWidth || 58, h = b.offsetHeight || 102, f = .6 + (hash(day + 7) % 34) / 100; b.style.transform = `translate(${Math.round(Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, r.left + (r.width - w) * f)))}px,${Math.round(r.top + scrollY - h)}px)`;
  }
  const found = () => { const K = rec(); if (K.last !== day) { K.run = K.last === day - 1 ? K.run + 1 : 1; K.last = day; K.n++; J.keep('kevin', K); } b.classList.add('got'); b.setAttribute('aria-label', 'Kevin'); open(); };
  const go = () => { document.body.append(b); if (rec().last === day) b.classList.add('got'); place(); setInterval(() => document.hidden || place(), 1500); }; b.onclick = found; addEventListener('resize', place); document.readyState === 'complete' ? go() : addEventListener('load', go);
})();
