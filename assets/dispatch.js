// The dispatch log on the home page. Written by hand, in no particular order, and only some of it happened.
(() => {
  const ul = document.querySelector('#dlog ol'); if (!ul) return;
  const L = [['medical', 'Client found face down on Daymar. Says it was on purpose.'], ['transport', 'Client collected from Klescher. We didn’t ask.'], ['engineering', 'Ship restarted. It was the off switch.'], ['security', 'Bunker cleared. Kettle recovered intact.'], ['command', 'Two crews sent to the same rock. Both enjoyed it.'], ['medical', 'Revived the same client three times. Loyalty card issued.'], ['engineering', 'Fuel delivered. Client was parked next to a fuel station.'], ['transport', 'Penguin found in cargo. Penguin declines to leave cargo.'], ['security', 'Hostiles asked us to come back later. We didn’t.'], ['command', 'Trousers reported missing. Search called off for lunch.'], ['medical', 'Client says they tripped. Eleven times, over bullets.'], ['engineering', 'Door fixed. It was a wall.'], ['transport', 'Dropped client home. Client doesn’t live there.'], ['command', 'Lawn duty rota posted. Nobody has seen it, officially.'], ['security', 'Escort complete. Client waved. We waved back.'], ['engineering', 'Kevin has moved four centimetres. Nobody panic.'], ['medical', 'Client wanted to pay. Client was treated for shock.'], ['transport', 'Lost on the way to a lost client. Now found, both.'], ['command', 'Council meeting ended early. Snacks ran out.'], ['security', 'Perimeter secure. Perimeter is mostly grass.']];
  const N = { medical: 'Medical', security: 'Security', transport: 'Transport', engineering: 'Engineering', command: 'Command' }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const deck = L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); let i = 0, seen = false;
  const time = ago => new Date(Date.now() - ago * 6e4).toTimeString().slice(0, 5);
  const add = (ago, type) => {
    const [k, t] = deck[i++ % deck.length], li = document.createElement('li'); li.style.setProperty('--c', `var(--${k})`);
    li.innerHTML = `<time>${time(ago)}</time><b>${N[k]}</b><span></span>`; const s = li.lastChild; ul.prepend(li); while (ul.children.length > 6) ul.lastChild.remove();
    if (!type) { s.textContent = t; return; }
    li.className = 'new'; let n = 0; const go = () => { s.textContent = t.slice(0, n += 2); if (n < t.length) setTimeout(go, 26); else li.className = ''; }; go();
  };
  [47, 38, 26, 19, 11, 4].forEach(m => add(m)); if (calm) return;
  new IntersectionObserver(e => seen = e.at(-1).isIntersecting).observe(ul); setInterval(() => { if (seen && !document.hidden) add(0, true); }, 5200);
})();
