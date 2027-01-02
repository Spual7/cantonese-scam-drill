// What the two teaching pages share (「咩係社交工程？」 and 「睇穿假網站」): the people, the voice that reads the page aloud, and the settings.
// Each page makes its steps with step(), and then calls startReading() once.
const $ = id => document.getElementById(id), root = document.documentElement;
const two = (yue, en, cls = '') => `<span lang="zh-HK">${tied(yue)}</span> <span lang="en"${cls}>${en}</span>`;
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

// ---------- People who are real: same body as the scammer in art.js, their own hair and clothes ----------
const HAPPY = '<path d="M77 95q7-8 14 0M109 95q7-8 14 0M84 112q16 12 32 0" class="l"/>';
const PEOPLE = {
  granny: { top: `<path d="${TORSO}" fill="var(--orange)"/><path d="M82 147l18 34 18-34z" fill="var(--paper)"/><path d="M100 184v36" fill="none"/>`,
    hair: '<g fill="#d5dbe4"><circle cx="66" cy="70" r="14"/><circle cx="134" cy="70" r="14"/><circle cx="77" cy="52" r="15"/><circle cx="123" cy="52" r="15"/><circle cx="100" cy="45" r="17"/></g>',
    face: `${HAPPY}<g class="l thin"><circle cx="84" cy="93" r="14"/><circle cx="116" cy="93" r="14"/><path d="M98 92h4"/></g>` },
  dad: { top: `<path d="${TORSO}" fill="var(--blue2)"/><path d="M80 148l20 24 20-24" fill="var(--paper)"/>`,
    hair: '<path d="M62 86C52 32 148 32 138 86 134 70 124 63 100 63S66 70 62 86z" fill="#9aa4b4"/>',
    face: `${HAPPY}<g class="l thin"><rect x="71" y="83" width="26" height="20" rx="6"/><rect x="103" y="83" width="26" height="20" rx="6"/><path d="M97 92h6"/></g>` },
  boss: { top: `<path d="${TORSO}" fill="var(--navy)"/><path d="M82 147l18 46 18-46z" fill="var(--paper)"/><path d="M95 156h10l5 32-10 12-10-12z" fill="var(--orange)"/>`,
    hair: '<path d="M62 86C50 30 150 26 138 86 136 68 128 58 88 64 76 66 66 72 62 86z" fill="var(--ink2)"/>', face: HAPPY },
  // The grandson in the photo: a bandage and a plaster, so it looks urgent
  grandson: { top: `<path d="${TORSO}" fill="var(--sky2)"/><path d="M50 164l96 34-8 24H58z" fill="var(--paper)"/>`,
    hair: '<path d="M62 84C54 32 146 32 138 84 130 68 118 63 100 63S70 68 62 84z" fill="var(--brown)"/><path d="M61 74C82 60 118 60 139 74l-1 15C118 76 82 76 62 89z" fill="var(--paper)"/>',
    face: '<g fill="var(--ink2)"><circle cx="85" cy="98" r="4.500"/><circle cx="115" cy="98" r="4.500"/></g><path d="M86 122q14-10 28 0" class="l"/><path d="M112 108l16 8" stroke="var(--orange)" stroke-width="9" stroke-linecap="round"/>' }
};
const person = name => { const { top, hair, face } = PEOPLE[name]; return `${BODY}<g class="o">${top}<path d="${HEAD}" fill="var(--skin)"/>${hair}</g>${face}`; };
const place = (inside, x, y, w, cls = '') => `<svg x="${x}" y="${y}" width="${w}" height="${Math.round(w * 1.11)}" viewBox="0 0 200 222" class="${cls}"><g class="fig-in">${inside}</g></svg>`;
const THIEF = '<use href="#thief" width="200" height="222"/>';
const words = (x, y, size, text, cls = '') => `<text x="${x}" y="${y}" font-size="${size}" class="tx ${cls}">${text}</text>`;
const bubble = (x, y, w, h, tail, text, size = 22) => `<path d="M${x + 10} ${y}h${w - 20}a10 10 0 0 1 10 10v${h - 20}a10 10 0 0 1-10 10h${-(w - 20 - tail - 14)}l-8 14-6-14h${-tail}a10 10 0 0 1-10-10v${-(h - 20)}a10 10 0 0 1 10-10z" fill="var(--paper)" class="o"/>${words(x + w / 2, y + h / 2 + size * .36, size, text)}`;

// ---------- The voice reads the page aloud, because many older people hear better than they see ----------
const { voices: VOICES } = JSON.parse($('data').textContent);
// Every sentence gets its own box, so that the one being read can light up
for (const text of document.querySelectorAll(':is(h1, h2, h3, p, b, small, .read):not(.srcs *) > [lang=zh-HK]')) text.innerHTML = sentences(text.innerHTML.trim().replace(/<span class="nb">(.*?)<\/span>/g, '$1')).map(s => `<span class="s">${tied(s)}</span>`).join('');
// What is written there, ready to be said: numbers digit by digit, and a full stop at the end
const written = el => el.querySelector('[lang=zh-HK]').textContent.trim().replace(/^真事：/, '')
  .replace(/\s*(\d+)\s*/g, (_, number) => [...number].map(d => '零一二三四五六七八九'[d]).join('')).replace(/([^。！？])$/, '$1。');
// A step: what lights up, the words if they are not simply what is written there, and what moves when its sentence i starts
function step(place, words, act) {
  const el = typeof place === 'string' ? document.querySelector(place) : place;
  return { el, words: words ?? written(el), act };
}

function read(steps, button) {
  const all = steps.flatMap(({ el, words, act }) => {
    const said = sentences(words), written = [...el.querySelectorAll('.s')];
    return said.map((text, i) => ({ el, text, act, i, lit: el.matches('button') || !written.length ? [el] : written.length < said.length ? written : [written[i]] }));
  });
  let silent = false;
  hands = false; $('vmsg').hidden = true;
  speak(all.map(({ text }) => text).join(''), {
    each: n => { const { act, i } = all[n]; light(all[n], button); act?.(i); },
    rest: n => all[n].i ? 0 : all[n].el.matches('h2') ? 900 : 250,                    // time to look, and more time before a new part
    silent: () => { silent = true; light(); $('vmsg').hidden = false; }
  });
  if (!silent) light(all[0], button);                                            // at once, also if the internet is slow
}
// After a tap, the picture has already moved, so only the words are left
const tell = steps => opts.voice ? read(steps.map(({ el, words }) => ({ el, words }))) : hush();
function talking(on) { if (!on) light(); }
function voiceless() { /* read() shows the message */ }
function light(now, button) {
  document.querySelectorAll('.now').forEach(el => el.classList.remove('now')); now?.lit.forEach(el => el.classList.add('now'));
  $('stop').hidden = !(now && button); stayAwake(Boolean(now && button));
  for (const b of listen) if (Boolean(now && b === button) !== ('on' in b.dataset)) label(b, b === button);
  if (now) bring(now.el);
}
// Brings what is being read into the window, with its picture. If the person scrolls by hand, the page stays where they want it until the next part.
let hands = false;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
for (const type of ['wheel', 'touchmove']) addEventListener(type, () => { hands = true; }, { passive: true });
function bring(el) {
  const by = top => scrollBy({ top, behavior: calm.matches ? 'auto' : 'smooth' }), place = box => box.getBoundingClientRect(), room = innerHeight - 100;   // the stop button needs the rest
  if (el.matches('h2')) { hands = false; return by(place(el.closest('section, footer')).top); }
  const { top, bottom, height } = place([el.closest('.try, .facts2, .peek, .three, .word, .stay'), el].find(box => box && place(box).height <= room) ?? el);
  if (!hands && (top < 10 || bottom > room)) by(top - Math.max(10, (room - height) / 2));
}
// The screen of a phone must not go dark in the middle
let awake = Promise.resolve();
function stayAwake(on) { awake = awake.then(async lock => { if (on) return lock && !lock.released ? lock : await navigator.wakeLock?.request('screen'); await lock?.release(); }).catch(() => {}); }

const SPEAKER = '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>', STOP = icon('<rect x="6" y="6" width="12" height="12" rx="1.500" fill="currentColor"/>') + `<span class="t">${two('停', 'Stop')}</span>`;
const listen = document.querySelectorAll('.listen');
function label(b, on) {
  if (on) b.dataset.on = ''; else delete b.dataset.on;
  b.innerHTML = on ? STOP : icon(SPEAKER) + `<span class="t">${b.dataset.read === 'all' ? two('讀畀我聽', 'Read it to me') : two('聽呢段', 'Listen')}</span>`;
}

// ---------- Settings: the same three as on the practice page ----------
function show() {
  root.classList.toggle('no-en', !opts.english); root.classList.toggle('big', opts.big);
  $('big').innerHTML = icon('<path d="M2.500 18.500L7.500 6l5 12.500M4.300 14.500h6.400M14.500 18.500l3.300-8 3.200 8M15.700 16h4.200"/>') + `<span>${opts.big ? two('字細啲', 'Smaller') : two('字大啲', 'Bigger')}</span>`;
  $('english').innerHTML = icon('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M6.500 11h4M13.500 11h4M6.500 15h7M16.500 15h1"/>') + `<span>${opts.english ? two('收起英文', 'No English') : two('', 'English', ' class="stays"')}</span>`;
  $('voice').innerHTML = icon(opts.voice ? SPEAKER : SPEAKER.replace(/M15.*?"/, 'M16 9.500l5 5M21 9.500l-5 5"')) + `<span>${opts.voice ? two('聲音：開', 'Sound on') : two('聲音：關', 'Sound off')}</span>`;
}

// parts: for each button with data-read, the steps to read. 'all' is made here.
function startReading(parts) {
  parts.all = Object.values(parts).flat();
  for (const b of listen) {
    label(b, false);
    b.addEventListener('click', () => {
      if ('on' in b.dataset) return hush();
      if (!opts.voice) { opts.voice = true; saveOpts(); show(); }
      read(parts[b.dataset.read], b);
    });
  }
  $('stop').innerHTML = STOP;
  $('stop').addEventListener('click', () => { const started = document.querySelector('.listen[data-on]'); hush(); started?.focus({ preventScroll: true }); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hush(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

  for (const name of ['big', 'english', 'voice']) $(name).addEventListener('click', () => { opts[name] = !opts[name]; show(); saveOpts(); if (!opts.voice) hush(); });
  document.body.insertAdjacentHTML('afterbegin', DEFS);
  show();
}
