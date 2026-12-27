// The page 「咩係社交工程？」 (What is social engineering?). The words are in social-engineering.html; the drawings and the taps are here.
// The voice says what is written there, with a few small words in between. If you change a sentence, record it again (see voices/README.md), or the phone's own voice reads it.
// Nothing is saved except the three settings (sound, English, big text) that the practice calls use too.
const $ = id => document.getElementById(id), root = document.documentElement;
const two = (yue, en, cls = '') => `<span lang="zh-HK">${yue}</span> <span lang="en"${cls}>${en}</span>`;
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

// ---------- 1. The door: strong bars stop him, until you slide them away yourself ----------
$('door').innerHTML = `<path d="M0 246H400" class="l"/>
  <g class="o"><path d="M178 14H392V246H178z" fill="var(--paper)"/><path d="M196 44H306V246H196z" fill="#ffe7bd"/></g>
  <clipPath id="room"><path d="M198 46H304V244H198z"/></clipPath><g clip-path="url(#room)">${place(person('granny'), 186, 112, 132)}</g>
  <g class="leafwrap"><g class="leaf"><path d="M196 44H306V246H196z" fill="var(--blue2)" class="o"/><g class="o"><circle cx="251" cy="66" r="6" fill="var(--paper)"/><circle cx="212" cy="222" r="7" fill="var(--orange)"/></g></g>
    ${['密碼', '防毒', '更新'].map((name, i) => `<g class="bar1" style="--i:${i}"><rect x="186" y="${84 + i * 42}" width="130" height="34" rx="8" fill="var(--orange)" class="o"/>${words(251, 109 + i * 42, 23, name)}</g>`).join('')}</g>
  <g class="thief off" id="visitor">${figure('courier').replace('<svg ', '<svg x="16" y="76" width="153" height="170" ')}</g>
  <path d="M146 214l38-46q8-9 17-3" class="l crow" style="stroke-width:7"/>
  <g class="l bang"><path d="M178 132l-14-10M176 152l-18 2M180 114l-6-16"/></g>
  <g class="bub">${bubble(20, 12, 132, 46, 52, '速遞呀！', 25)}</g>`;

let pushing, closed = 0;
function choose(way) {
  const box = $('try'), again = box.dataset.way === way;
  box.dataset.way = way;
  $('visitor').classList.toggle('off', way === 'computer');
  box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.way === way));
  box.classList.remove('push'); clearTimeout(pushing);
  // He pushes against the bars, but only when the door is closed and his costume is off. That takes 1.3 seconds.
  if (way !== 'computer') return;
  if (!again) closed = performance.now() + 1300;
  void box.offsetWidth; pushing = setTimeout(() => box.classList.add('push'), Math.max(0, closed - performance.now()));
}
$('try').addEventListener('click', e => { const way = e.target.closest('button')?.dataset.way; if (way) { choose(way); tell(DOOR[way]); } });

// ---------- 2. He already knows things about you ----------
$('caller').innerHTML = `${place(THIEF, 45, 46, 230)}${bubble(8, 8, 250, 50, 104, '陳太，你個孫好嗎？', 24)}`;
const more = two('邊度嚟㗎？', 'Where from?');
for (const card of $('facts').children) card.querySelector('.hintline').innerHTML = more;
const openCard = (card, open) => card.setAttribute('aria-expanded', open), cards = [...$('facts').children];
$('facts').addEventListener('click', e => {
  const card = e.target.closest('button'), open = card?.getAttribute('aria-expanded') !== 'true';
  if (card) { openCard(card, open); open ? tell([CARDS[cards.indexOf(card)]]) : hush(); }
});

// ---------- 3. Who is behind the voice, the face and the photo? ----------
const wave = (x, y) => `<g class="w3">${[10, 22, 14, 28, 18, 24, 12].map((h, i) => `<rect x="${x + i * 9}" y="${y - h / 2}" width="5" height="${h}" rx="2.500" fill="var(--blue2)"/>`).join('')}</g>`;
const COVERS = {
  voice: { x: '-74px', s: .55, stamp: 'AI 扮聲', cover: `<g class="o"><rect x="94" y="8" width="132" height="222" rx="18" fill="var(--ink2)"/><rect x="101" y="22" width="118" height="194" rx="8" fill="var(--paper)"/></g>
    <circle cx="160" cy="80" r="44" fill="var(--sky2)"/><clipPath id="round"><circle cx="160" cy="80" r="44"/></clipPath><g clip-path="url(#round)">${place(person('dad'), 110, 32, 100)}</g><circle cx="160" cy="80" r="44" class="l"/>
    ${words(160, 150, 24, '爸爸')}<rect x="108" y="164" width="104" height="38" rx="12" fill="var(--sky)" class="o"/><path d="M118 174l15 9-15 9z" fill="var(--ink2)"/>${wave(142, 183)}` },
  face: { x: '-6px', s: .44, stamp: 'AI 換臉', cover: `<g class="o"><rect x="50" y="22" width="220" height="172" rx="12" fill="var(--ink2)"/><rect x="60" y="32" width="200" height="152" rx="5" fill="var(--sky2)"/></g><clipPath id="screen2"><rect x="62" y="34" width="196" height="148" rx="4"/></clipPath>
    <g clip-path="url(#screen2)">${place(person('boss'), 84, 34, 152)}</g><g><rect x="70" y="42" width="62" height="30" rx="8" fill="var(--paper)" class="o"/>${words(101, 65, 21, '老細')}</g>
    <g class="o"><circle cx="160" cy="166" r="13" fill="var(--hang)"/><path d="M32 194H288l10 26a6 6 0 0 1-6 8H28a6 6 0 0 1-6-8z" fill="#c6ced9"/></g>` },
  photo: { x: '-56px', s: .55, stamp: 'AI 整相', cover: `<g class="o"><rect x="76" y="8" width="168" height="222" rx="6" fill="var(--paper)"/><rect x="88" y="20" width="144" height="162" rx="3" fill="var(--sky)"/></g><clipPath id="print"><rect x="90" y="22" width="140" height="158"/></clipPath>
    <g clip-path="url(#print)"><rect x="100" y="42" width="120" height="96" rx="24" fill="var(--paper)" class="o"/>${place(person('grandson'), 92, 30, 136)}</g>${words(160, 212, 21, '阿孫入咗醫院')}` }
};
const LABEL = { before: ['睇吓後面係邊個', 'See who’s behind it', ''], after: ['又係佢！', 'Him again!', icon('<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4 4.500v4.500h4.500"/>')] };
const openPeek = (box, open) => { box.classList.toggle('open', open); box.querySelector('button').setAttribute('aria-pressed', open); }, peeks = [...document.querySelectorAll('.peek')];
peeks.forEach((box, n) => {
  const { x, s, stamp, cover } = COVERS[box.dataset.peek], scene = box.querySelector('.scene');
  box.style.setProperty('--x', x); box.style.setProperty('--s', s);
  scene.innerHTML = `${place(THIEF, 70, 28, 180)}<path d="M0 206H320V240H0z" fill="var(--box)"/><path d="M0 206H320" class="l"/><g class="cover">${cover}</g>
    <g class="stamp"><rect x="196" y="10" width="116" height="44" rx="10" fill="var(--warn)" class="o"/>${words(254, 40, 25, stamp)}</g>`;
  scene.insertAdjacentHTML('afterend', `<button class="b go" aria-pressed="false">${Object.entries(LABEL).map(([when, [yue, en, sign]]) => `<span class="t ${when}">${sign}${two(yue, en)}</span>`).join('')}</button>`);
  const button = box.querySelector('button'), tap = () => { const open = !box.classList.contains('open'); openPeek(box, open); open ? tell([step(button, '又係佢！'), PEEKS[n][1]]) : hush(); };
  button.addEventListener('click', tap); scene.addEventListener('click', tap);
});

// ---------- 4. The secret word ----------
$('word').innerHTML = `${place(person('granny'), 8, 68, 130)}${place(THIEF, 182, 68, 130)}${bubble(12, 8, 142, 46, 44, '暗號係咩？', 24)}${bubble(208, 12, 92, 44, 30, '吓……', 24)}`;

// ---------- 5. The voice reads the page aloud, because many older people hear better than they see ----------
const { voices: VOICES } = JSON.parse($('data').textContent);
// Every sentence gets its own box, so that the one being read can light up
for (const text of document.querySelectorAll(':is(h1, h2, h3, p, b, small):not(.srcs *) > [lang=zh-HK]')) text.innerHTML = sentences(text.innerHTML.trim()).map(s => `<span class="s">${s}</span>`).join('');
// What is written there, ready to be said: numbers digit by digit, and a full stop at the end
const written = el => el.querySelector('[lang=zh-HK]').textContent.trim().replace(/^真事：/, '')
  .replace(/\s*(\d+)\s*/g, (_, number) => [...number].map(d => '零一二三四五六七八九'[d]).join('')).replace(/([^。！？])$/, '$1。');
// A step: what lights up, the words if they are not simply what is written there, and what moves when its sentence i starts
function step(place, words, act) {
  const el = typeof place === 'string' ? document.querySelector(place) : place;
  return { el, words: words ?? written(el), act };
}
const DOOR = {
  computer: [step('#try .b[data-way=computer]', '攻擊電腦，好似撬門。', () => choose('computer')), step('.on-computer', '有密碼、有防毒軟件，好難入。')],
  person: [step('#try .b[data-way=person]', '呃你開門，就易好多。'), step('.on-person', undefined, () => choose('person'))]
};
const CARDS = ['佢知道你個名同電話，因為有間網店漏咗出去。', '佢知道你身份證號碼，因為有間醫院嘅資料漏咗出去。', '佢知道你去咗邊度玩，因為你自己放咗啲相上網。', '佢知道你有個孫，因為上次電話，你自己講咗。']
  .map((words, i) => step(cards[i], words, () => openCard(cards[i], true)));
// The first sentence tells the story, and the second one says that it was AI. That is when the scammer comes out from behind it.
const PEEKS = ['先講把聲。', '再講個樣。', '最後講張相。'].map((title, n) => [step(peeks[n].querySelector('h3'), title), step(peeks[n].querySelector(':scope > p'), undefined, i => i && openPeek(peeks[n], true))]);
const STEPS = [...document.querySelectorAll('.three li')].map((li, i) => step(li, ['第一步，收線。', '第二步，查證，即係 fact check。', '第三步，搵人幫。'][i] + written(li.querySelector('small'))));
const PARTS = {
  what: [step('h1'), step('.what .lead'), step('#ask', '佢點入嚟？'), ...DOOR.computer, ...DOOR.person, step('.you-lock p')],
  knows: [step('.knows h2', undefined, () => cards.forEach(card => openCard(card, false))), step('.knows .lead', '佢點解知咁多？'), ...CARDS, step('.true', `呢件係真事。${written(document.querySelector('.true'))}`)],
  ai: [step('.ai h2', undefined, () => peeks.forEach(box => openPeek(box, false))), step('.ai .lead'), ...PEEKS.flat(), step('.cant')],
  todo: [step('.todo2 h2'), ...STEPS, step('.word h3'), step('.word p')],
  end: [step('.about h2')]
};
PARTS.all = Object.values(PARTS).flat();

function read(steps, button) {
  const all = steps.flatMap(({ el, words, act }) => {
    const said = sentences(words), written = [...el.querySelectorAll('.s')];
    return said.map((text, i) => ({ el, text, act, i, lit: el.matches('button') ? [el] : written.length < said.length ? written : [written[i]] }));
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
  const { top, bottom, height } = place([el.closest('.try, .facts2, .peek, .three, .word'), el].find(box => box && place(box).height <= room) ?? el);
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
for (const b of listen) {
  label(b, false);
  b.addEventListener('click', () => {
    if ('on' in b.dataset) return hush();
    if (!opts.voice) { opts.voice = true; save(); show(); }
    read(PARTS[b.dataset.read], b);
  });
}
$('stop').innerHTML = STOP;
$('stop').addEventListener('click', () => { const started = document.querySelector('.listen[data-on]'); hush(); started?.focus({ preventScroll: true }); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') hush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

// ---------- Settings: the same three as on the practice page ----------
const opts = { voice: true, english: true, big: false };
try { Object.assign(opts, JSON.parse(localStorage.getItem('scam-drill') || '{}')); } catch { /* private window */ }
const save = () => { try { localStorage.setItem('scam-drill', JSON.stringify(opts)); } catch { /* fine */ } };
function show() {
  root.classList.toggle('no-en', !opts.english); root.classList.toggle('big', opts.big);
  $('big').innerHTML = icon('<path d="M2.500 18.500L7.500 6l5 12.500M4.300 14.500h6.400M14.500 18.500l3.300-8 3.200 8M15.700 16h4.200"/>') + `<span>${opts.big ? two('字細啲', 'Smaller') : two('字大啲', 'Bigger')}</span>`;
  $('english').innerHTML = icon('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M6.500 11h4M13.500 11h4M6.500 15h7M16.500 15h1"/>') + `<span>${opts.english ? two('英文：開', 'English on') : two('英文：關', 'English off', ' class="stays"')}</span>`;
  $('voice').innerHTML = icon(opts.voice ? SPEAKER : SPEAKER.replace(/M15.*?"/, 'M16 9.500l5 5M21 9.500l-5 5"')) + `<span>${opts.voice ? two('聲音：開', 'Sound on') : two('聲音：關', 'Sound off')}</span>`;
}
for (const name of ['big', 'english', 'voice']) $(name).addEventListener('click', () => { opts[name] = !opts[name]; show(); save(); if (!opts.voice) hush(); });
document.body.insertAdjacentHTML('afterbegin', DEFS);
show();
