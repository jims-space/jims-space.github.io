// The Find Kevin page: today's clue and your tally
(() => {
  const J = window.JIMS, K = window.jimsKevin, t = K.today(), r = K.rec(), done = r.last === t.day, $ = s => document.querySelector(s);
  $('#k-big').innerHTML = J.kevin(); $('#k-clue').textContent = `“${t.clue}”`;
  const left = 864e5 - Date.now() % 864e5, h = Math.floor(left / 36e5), m = Math.ceil(left % 36e5 / 6e4); $('#k-next').textContent = `He moves again in ${h ? `${h} hour${h > 1 ? 's' : ''}` : `${m} minute${m > 1 ? 's' : ''}`}.`;
  $('#k-tally').textContent = r.n ? `You’ve found him ${r.n === 1 ? 'once' : r.n + ' times'}${done ? ', including today' : ''}.${r.run > 1 && (done || r.last === t.day - 1) ? ` That’s ${r.run} days in a row.` : ''}` : 'You haven’t found him yet. He’s noticed.'; if (done) { const b = $('#k-cert'); b.hidden = false; b.onclick = K.open; }
  if (!J.calm) addEventListener('pointermove', e => { const p = $('#k-big .k-p'), b = $('#k-big').getBoundingClientRect(), a = Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); p.style.animation = 'none'; p.style.transform = `translate(${Math.cos(a) * 11}px,${Math.sin(a) * 13}px)`; });
})();
