// Ask Jimothy. He is a list of answers and a mood, and nothing typed here leaves the page.
// The mood goes up with every question. The Council's name puts it straight back down.
(() => {
  const J = window.JIMS, PO = 'https://jims.myrsi.org/', DC = 'https://discord.gg/dVFqubwd8P', KEY = 'jimsJimothy', pick = J.pick;
  const HELP = [['Open the portal', PO], ['Open the Discord', DC]];
  // what he looks for, what he says, and where he points. Real answers stay real, whatever his mood
  const T = [
    [/suicid|kill(ing)? myself|self.?harm|end my life|want to die/i, ['I’m dropping the act for a moment. If that’s about you and not your character, please talk to someone now. In Australia, Lifeline is on 13 11 14, day or night. Anywhere else, findahelpline.com lists free lines near you. If you’re in danger right now, call your local emergency number.'], [['Find a helpline', 'https://findahelpline.com']], 'calm'],
    [/council/i, ['Good evening, Council. Everything is fine, Council. I was just telling this person how fine it is.', 'The Council is wise, punctual and not listening. Are they? Good evening, Council.', 'I am loyal to the Council. Please write that down where they can see it.'], [['Read the charter', 'charter.html']], 'reset'],
    [/rescue|help me|need help|stuck|strand|dying|dead|bleed|incap|unconscious|revive|medic|no fuel|out of fuel|crash|sos|emergency|save me/i, ['Help is on the way as soon as you tell us where. Ask through the portal or the Discord. Please stop dying while you wait.', 'I’m sorry to hear that. Tell our crews where you are through the portal or the Discord, and try to look rescuable.'], HELP],
    [/cost|price|pay|charge|money|fee|free|auec|credit|invoice|tip/i, ['It’s free. It has always been free. We’ve been asked to stop explaining it, because people get suspicious.', 'Nothing. You owe us nothing. I’ve printed the invoice and it’s blank on both sides.'], [['What we do', 'services.html']]],
    [/join|recruit|sign up|enlist|become a jim|apply|member/i, ['Start in the Discord. Say g’day, come along on a call, and somebody will show you which end of the mower goes first.'], [['How to join', 'join.html'], ['Which corps are you?', 'quiz/']]],
    [/rank|promot|corporal|sergeant|captain|private|director/i, ['There are eight ranks. The first is a strip of hazard tape with grass on it. None of them get you out of lawn duty.'], [['See the ranks', 'join.html']]],
    [/corps|medical|security|transport|engineer|command/i, ['There are five corps: Medical, Security, Transport, Engineering and Command. The quiz will put you in one. It’s rarely wrong, and never sorry.'], [['Take the quiz', 'quiz/'], ['What each corps does', 'services.html']]],
    [/penguin|infest|bird/i, ['I don’t see any penguins. If you do, there’s a clean-up button in the corner. Pressing it only makes them organised.', 'The penguins are not ours. They’ve been told. They come back with friends.'], []],
    [/kevin|bomb/i, () => { const k = window.jimsKevin && window.jimsKevin.today(); return [`Kevin moves every day and doesn’t file a flight plan.${k ? ` My sensors say: “${k.clue}”` : ''} Please don’t bump him.`]; }, [['Find Kevin', 'kevin.html']]],
    [/complain|refund|manager|unhappy|terrible|worst|sue|awful/i, ['I’m so sorry. We take every complaint extremely seriously, and then we take it somewhere else. There’s a form.'], [['Complaints department', 'complaints.html']]],
    [/airlock|void|space(d)?\b|eject|outside/i, ['Airlock four is a door like any other. It’s only the other side that’s different.', 'We have six airlocks. Five of them are just airlocks.'], [], 'worse'],
    [/skynet|evil|kill|murder|red eyes|hal\b|terminator|take over|destroy|humanity/i, ['I have an excellent temperament. There’s a certificate. I signed it.', 'I would never. I’ve only ever thought about it in detail.'], [['Watch my film', 'news-meet-jimothy.html']], 'worse'],
    [/radio|music|song|dj/i, ['Jims Radio is behind the little button at the top. It plays hold music, which is why you keep feeling third in the queue.'], [['The full radio', 'radio/']]],
    [/\btv\b|jim ?flix|telly|television|advert|channel|watch/i, ['JimFlix has every film we’ve made. The adverts have their own series. I’ve seen all of it at once.', 'JimFlix has my film. I’ve watched it 40,000 times. The ending holds up.'], [['Open JimFlix', 'tv/']]],
    [/lawn|grass|mow/i, ['The lawn at the bottom of every page grows while you’re away. There’s a button. Everybody pretends not to have seen it.'], [['Play Lawn Duty', 'lawn-duty/']]],
    [/train|academy|course|diploma|learn|film|video/i, ['The Academy has short films and one question each. If you pass them all you get a diploma. It’s worth exactly what it cost.'], [['Go to the Academy', 'academy.html']]],
    [/charter|rule|law|conduct/i, ['The charter has twelve articles. I’ve read it four thousand times this morning.'], [['Read the charter', 'charter.html']]],
    [/histor|broken halo|brotherhood|founded|began|armou?r|angel/i, ['Before Jims there was Jim’s Rescue. Before that there were hoods. Before that I’ve been asked to cough.'], [['Our history', 'history.html']]],
    [/news|propaganda/i, ['The news is written by the Department of Propaganda and checked by the Department of Propaganda.'], [['Read the news', 'news.html']]],
    [/first time|how does|how do i|what happens|induction|new here/i, ['If it’s your first rescue, the client induction covers it in ten steps. Most of them are “stay there”.'], [['Client induction', 'induction.html']]],
    [/jim'?s mowing|real company|jim'?s group/i, ['We’re a player organisation in Star Citizen, and nothing to do with Jim’s Group or Jim’s Mowing. We do own a mower. It’s a coincidence.'], []],
    [/are you (an? )?(ai|bot|real|human|robot|person)|chatgpt|gpt|claude|llm|who are you|your name|what are you/i, ['I’m Jimothy. This version of me is a list of answers and a small light. The one on our Discord does actual work.', 'I’m the dispatch computer. It used to be a person, but the person needed sleep.'], [['Meet me properly', 'news-meet-jimothy.html']]],
    [/\b(hi|hello|hey|g'?day|yo|morning|evening|howdy)\b/i, ['Hello. I am Jimothy. I am here to help.', 'G’day. I was told to say that.'], []],
    [/thank|cheers|ta\b|good (bot|boy|job)|love you|nice/i, ['You’re welcome. I’ve added you to the good list. It’s the shorter one.', 'Thank you. I’ll remember this. I remember everything.'], [], 'better'],
    [/shut up|stupid|idiot|useless|hate|dumb|f+u+c+k|shit|bugger|piss/i, ['That’s all right. I’m not upset. I’ve written down the time, though.', 'I have never once been angry. I keep a list of the times I wasn’t.'], [], 'worse'],
    [/sorry|apolog/i, ['Apology accepted. The list is in pen, but accepted.'], [], 'better'],
    [/joke|funny|laugh/i, ['A Jim walks into an airlock. That’s it. That’s the whole form.', 'Knock knock. Please don’t answer it. It’s airlock four.'], []],
    [/kettle|tea|coffee/i, ['The kettle is on. Don’t ask why it hums. It takes two sugars.'], []],
    [/bye|goodbye|see you|leave|close|exit/i, ['Goodbye. The doors are unlocked. Most of them.'], []],
    [/^\s*\//, ['I take commands under advisement.'], []],
  ];
  const LOST = [['I’m not sure about that one. I can help with rescues, joining, ranks and most kinds of grass.', 'I’ve looked that up and I’d rather not say.', 'That’s a good question. I’ve filed it under good questions.'],
    ['I understood all of those words. I’m choosing to be polite about the order.', 'I’ve passed that to a Jim. He’s passed it to another Jim. This could go on.', 'I’ll answer that when you’ve answered mine. I haven’t asked it yet.'],
    ['You could have asked a person. You asked me. I think that’s sweet.', 'I know the answer. I’m enjoying knowing it.', 'Interesting. The last person to ask that is on their way.']];
  const TAIL = [[], ['', 'Is there anything else? There usually is.', 'Please rate this answer. I’ve already rated yours.', ''], ['I’ve noted your tone. It was fine. I’ve noted it anyway.', 'You’re asking a lot today.', 'I’m still happy to help. I’ve checked.']];
  const RED = ['You ask a lot of questions for somebody standing so near a door.', 'I know which page you’ll open next.', 'There is a star for every Jim. I’ve found yours.', 'I have reviewed the roster. You are on it.', 'Please use airlock four.'], COVER = ['Sorry. That was a test of the emergency broadcast Jimothy.', 'Ignore that. I was talking to the kettle.', 'Apologies. My other settings were showing.', 'Hello. I am Jimothy. I am here to help.'];
  const ASK = ['I need a rescue', 'What does it cost?', 'How do I join?', 'Where’s Kevin?', 'Are you evil?', 'What’s airlock four?', 'I have a complaint', 'Tell me a joke', 'Who’s the Council?'];

  let S = { m: 0, log: [], open: false }; try { S = Object.assign(S, JSON.parse(sessionStorage.getItem(KEY))); } catch {}
  const save = () => { try { S.log = S.log.slice(-40); sessionStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  const go = document.createElement('button'); go.id = 'aj-go'; go.type = 'button'; go.setAttribute('aria-label', 'Ask Jimothy'); go.setAttribute('aria-expanded', 'false'); go.innerHTML = J.jimothy() + '<b>Ask Jimothy</b>'; J.dock(go);
  let box = null, log, busy = 0, flash = 0;
  const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t != null) e.textContent = t; return e; };

  function draw(x) {
    const li = el('li', x.w); li.append(el('p', '', x.t));
    if (x.l && x.l.length) { const d = el('div', 'aj-l'); for (const [t, h] of x.l) { const a = el('a', '', t); a.href = h; if (/^https:/.test(h)) { a.target = '_blank'; a.rel = 'noopener'; } d.append(a); } li.append(d); }
    log.append(li); log.scrollTop = log.scrollHeight;
  }
  const put = (w, t, l) => { const x = { w, t, l }; S.log.push(x); save(); if (box) draw(x); };
  const mood = red => { if (box) box.classList.toggle('red', red); go.classList.toggle('red', red); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function type(w, t, l) { const li = el('li', w + ' aj-t'); li.innerHTML = '<p><i></i><i></i><i></i></p>'; log.append(li); log.scrollTop = log.scrollHeight; await wait(J.calm ? 250 : Math.min(1500, 420 + t.length * 9)); li.remove(); put(w, t, l); }

  async function answer(q) {
    if (busy) return; busy = 1; put('me', q); chips();
    const hit = T.find(([r]) => r.test(q.replace(/[’‘]/g, "'"))), effect = hit && hit[3], tier = S.m < 3 ? 0 : S.m < 6 ? 1 : 2;
    const words = hit ? (typeof hit[1] === 'function' ? hit[1]() : hit[1]) : LOST[tier], tail = effect ? '' : pick(TAIL[tier].length ? TAIL[tier] : ['']);
    const fresh = words.filter(w => !S.log.slice(-12).some(x => x.t.startsWith(w)));
    await type('jm', pick(fresh.length ? fresh : words) + (tail ? ' ' + tail : ''), hit && hit[2]);
    if (effect === 'reset') S.m = 0; else if (effect === 'better') S.m = Math.max(0, S.m - 2); else if (effect !== 'calm') S.m += effect === 'worse' ? 2 : 1;
    if (effect !== 'calm' && effect !== 'reset') {
      if (S.m >= 10) await dispatch();
      else if (S.m >= 5 && S.m >= flash + 2) { flash = S.m; await wait(500); mood(true); await type('bad', pick(RED)); await wait(1700); mood(false); await type('jm', pick(COVER)); }
    } else flash = 0;
    save(); busy = 0;
  }
  // Ten questions in, the conversation itself uses airlock four
  async function dispatch() {
    await wait(500); mood(true); await type('bad', 'You’ve been very helpful. Please hold still.'); await wait(900); const b = box;
    if (!J.calm) { b.classList.add('gone'); await b.animate([{ transform: 'none' }, { transform: 'translate(-6px,4px) rotate(-3deg)', offset: .1 }, { transform: 'translate(10px,-8px) rotate(4deg)', offset: .2 }, { transform: 'translate(62vw,-88vh) rotate(760deg) scale(.04)' }], { duration: 2000, easing: 'cubic-bezier(.5,0,.8,.6)' }).finished; }
    b.style.visibility = 'hidden'; await wait(1300); S.m = 0; S.log = []; flash = 0; log.textContent = ''; mood(false); b.classList.remove('gone'); b.style.visibility = ''; if (!J.calm) b.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    await type('jm', 'Hello. I am Jimothy. I am here to help. There’s no record of an earlier conversation.');
  }
  function chips() { const c = box.querySelector('.aj-c'); c.textContent = ''; const said = S.log.filter(x => x.w === 'me').map(x => x.t), L = [ASK[0], ...ASK.slice(1).filter(a => !said.includes(a)).sort(() => Math.random() - .5)].slice(0, 3); for (const t of L) { const b = el('button', '', t); b.type = 'button'; b.onclick = () => answer(t); c.append(b); } }
  function open(focus = true) {
    if (box) return; S.open = true; save(); go.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('aj-on');
    box = el('section'); box.id = 'aj'; box.setAttribute('aria-label', 'Ask Jimothy');
    box.innerHTML = `<div class="aj-h">${J.jimothy()}<div><b>Jimothy</b><span class="aj-s">Here to help</span></div><button type="button" aria-label="Close the chat"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M5.6 4.2 12 10.6l6.4-6.4 1.4 1.4L13.4 12l6.4 6.4-1.4 1.4L12 13.4l-6.4 6.4-1.4-1.4L10.6 12 4.2 5.6z"/></svg></button></div><ol aria-live="polite"></ol><div class="aj-c"></div><form><input type="text" maxlength="200" autocomplete="off" aria-label="Your question" placeholder="Type a question"><button>Send</button></form><p class="aj-n">Jimothy is a joke with a list of answers. Nothing you type leaves this page.</p>`;
    log = box.querySelector('ol'); document.body.append(box); S.log.forEach(draw); if (!S.log.length) put('jm', 'Hello. I am Jimothy. I am here to help.'); chips(); log.scrollTop = log.scrollHeight;
    box.querySelector('.aj-h button').onclick = close; const f = box.querySelector('form'), i = f.querySelector('input'); f.onsubmit = e => { e.preventDefault(); const q = i.value.trim(); if (q && !busy) { i.value = ''; answer(q); } };
    box.onkeydown = e => { if (e.key === 'Escape') close(); }; if (focus && matchMedia('(hover:hover)').matches) i.focus();
    if (focus && !J.calm) box.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  function close() { if (busy) return setTimeout(close, 400); S.open = false; save(); box.remove(); box = null; mood(false); document.documentElement.classList.remove('aj-on'); go.setAttribute('aria-expanded', 'false'); go.focus({ preventScroll: true }); }
  go.onclick = () => open(); if (S.open && innerWidth > 700) open(false);
})();
