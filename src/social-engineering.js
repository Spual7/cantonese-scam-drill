// The page 「咩係社交工程？」 (What is social engineering?). The words are in social-engineering.html; the drawings and the taps are here.
// The voice says what is written there, with a few small words in between. If you change a sentence, record it again (see voices/README.md), or the phone's own voice reads it.
// Nothing is saved except the three settings (sound, English, big text) that the practice calls use too.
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

// ---------- 3. Six moves: what each one does to your guard (戒心), and what you can say ----------
// Each move: the costume, what he says, what you say, and what is drawn between the two
const note = (i, x, y) => `<g style="--i:${i}"><g class="o"><rect x="${x}" y="${y}" width="54" height="30" rx="4" fill="var(--sky2)"/><circle cx="${x + 27}" cy="${y + 15}" r="9" fill="var(--paper)"/></g><text x="${x + 27}" y="${y + 21}" font-size="16" class="tx">$</text></g>`;
const heart = (i, x, y, s) => `<g style="--i:${i}"><path transform="translate(${x} ${y}) scale(${s})" d="M0 10C-22-6-12-24 0-12 12-24 22-6 0 10z" fill="var(--orange)" class="o"/></g>`;
const tag = (i, x, y, w, text) => `<g style="--i:${i}"><rect x="${x}" y="${y}" width="${w}" height="34" rx="9" fill="var(--paper)" class="o"/>${words(x + w / 2, y + 25, 21, text)}</g>`;
const bolt = (x, y) => `<path d="M${x} ${y}l-16 26h13l-9 24 27-32h-14l12-18z" fill="var(--warn)" class="o bolt"/>`;
const MOVES = [
  ['family', '阿媽，係我呀！', '我打返畀你。', `<g class="fly">${tag(0, 158, 72, 56, '仔？')}${tag(1, 184, 112, 76, '警察？')}</g>`],
  ['survey', '食咗飯未呀？', '借錢免問。', `<g class="fly">${heart(0, 176, 100, 1.1)}${heart(1, 214, 124, .9)}${heart(2, 238, 92, .7)}</g>`],
  ['shop', '今日賺咗三百蚊喎！', '我唔玩呀。', `<g class="fly">${note(0, 148, 76)}${note(1, 184, 106)}${note(2, 206, 72)}</g>`],
  ['officer', '你涉嫌洗黑錢！', '我自己打去警署。', bolt(178, 72) + bolt(226, 84)],
  ['airline', '半個鐘內要搞掂！', '我諗吓先。', '<g class="o"><circle cx="204" cy="102" r="31" fill="var(--paper)"/><path d="M182 74l-9-9M226 74l9-9" fill="none"/></g><path d="M204 102h14" class="l"/><path d="M204 102V80" class="l tick"/>'],
  ['family', '千祈唔好話畀人知。', '我同咗個仔講喇。', `<clipPath id="son"><circle cx="196" cy="100" r="30"/></clipPath><circle cx="196" cy="100" r="30" fill="var(--sky)"/><g clip-path="url(#son)">${place(person('dad'), 158, 66, 76)}</g><circle cx="196" cy="100" r="30" class="l"/><path d="M174 78l44 44M218 78l-44 44" stroke="var(--hang)" stroke-width="9" stroke-linecap="round" class="ban"/>`, 'keep']
];
const six = $('six'), picks = [...six.querySelectorAll('.picks button')], sheets = [...six.querySelectorAll('.sheets > div')];
let now = -1;
function move(n, answer) {
  const state = answer ? 'answer' : 'move';
  if (n !== now) {
    const [costume, his, yours, stuff, keep = ''] = MOVES[n], wide = text => text.length * 22 + 30;
    now = n; six.dataset.state = 'move';
    $('sixscene').innerHTML = `<path d="M0 248H400" class="l"/><g id="sixin"><g class="rogue">${figure(costume).replace('<svg ', '<svg x="262" y="100" width="134" height="149" ')}</g>${place(person('granny'), 4, 100, 134)}
      <g class="stuff ${keep}">${stuff}</g><g class="guard"><path d="M186 152l34 11v26c0 22-18 36-34 43-16-7-34-21-34-43v-26z" fill="var(--blue)" class="o"/><text x="186" y="199" font-size="24" class="tx" style="fill:var(--onblue)">戒心</text></g>
      <g class="them">${bubble(392 - wide(his), 8, wide(his), 48, wide(his) - 81, his)}</g><g class="you">${bubble(8, 8, wide(yours), 48, 49, yours)}</g></g>`;
    void $('sixscene').getBoundingClientRect(); $('sixin').setAttribute('class', 'hit');      // full guard first, and then the move lands
  }
  six.dataset.state = state;
  picks.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); sheets.forEach((d, i) => d.classList.toggle('on', i === n * 2 + Number(Boolean(answer))));
  $('flip').innerHTML = `<span class="t">${answer ? two('睇返佢點做', 'Back to the move') : two('點拆招？', 'What can I say?')}</span>`;
}
picks.forEach((b, n) => b.addEventListener('click', () => { move(n, false); tell(MOVE_STEPS[n].slice(0, 2)); }));
$('flip').addEventListener('click', () => { const answer = six.dataset.state !== 'answer'; move(now, answer); tell(MOVE_STEPS[now].slice(answer ? 2 : 0, answer ? 4 : 2)); });
move(0, false);

// ---------- 4. Who is behind the voice, the face and the photo? ----------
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

// ---------- 5. The secret word ----------
$('word').innerHTML = `${place(person('granny'), 8, 68, 130)}${place(THIEF, 182, 68, 130)}${bubble(12, 8, 142, 46, 44, '暗號係咩？', 24)}${bubble(208, 12, 92, 44, 30, '吓……', 24)}`;

const DOOR = {
  computer: [step('#try .b[data-way=computer]', '攻擊電腦，好似撬門。', () => choose('computer')), step('.on-computer', '有密碼、有防毒軟件，好難入。')],
  person: [step('#try .b[data-way=person]', '呃你開門，就易好多。'), step('.on-person', undefined, () => choose('person'))]
};
const CARDS = ['佢知道你個名同電話，因為有間網店漏咗出去。', '佢知道你身份證號碼，因為有間醫院嘅資料漏咗出去。', '佢知道你去咗邊度玩，因為你自己放咗啲相上網。', '佢知道你有個孫，因為上次電話，你自己講咗。']
  .map((words, i) => step(cards[i], words, () => openCard(cards[i], true)));
// The first sentence tells the story, and the second one says that it was AI. That is when the scammer comes out from behind it.
const MOVE_STEPS = picks.map((b, n) => { const [say, why, reply, todo] = sheets.slice(n * 2, n * 2 + 2).flatMap(d => [d.querySelector('h3'), d.querySelector('p')]);
  return [step(say, `第${'一二三四五六'[n]}招，${written(say).replace('、', '，')}`, () => move(n, false)), step(why), step(reply, `你可以話，${MOVES[n][2]}`, () => move(n, true)), step(todo)]; });
const PEEKS = ['先講把聲。', '再講個樣。', '最後講張相。'].map((title, n) => [step(peeks[n].querySelector('h3'), title), step(peeks[n].querySelector(':scope > p'), undefined, i => i && openPeek(peeks[n], true))]);
const STEPS = [...document.querySelectorAll('.three li')].map((li, i) => step(li, ['第一步，停，即係收線。', '第二步，查，即係 fact check。', '第三步，問，即係搵人幫。'][i] + written(li.querySelector('small'))));
const PARTS = {
  what: [step('h1'), step('.what .lead'), step('#ask', '佢點入嚟？'), ...DOOR.computer, ...DOOR.person, step('.you-lock p')],
  knows: [step('.knows h2', undefined, () => cards.forEach(card => openCard(card, false))), step('.knows .lead', '佢點解知咁多？'), ...CARDS, step('.true', `呢件係真事。${written(document.querySelector('.true'))}`)],
  moves: [step('.moves h2', '騙徒六招，扮、哄、送、嚇、催、瞞。', () => move(0, false)), step('.moves .lead', '佢先要你信，再要你急。'), ...MOVE_STEPS.flat(), step('.moves .cant')],
  ai: [step('.ai h2', undefined, () => peeks.forEach(box => openPeek(box, false))), step('.ai .lead'), ...PEEKS.flat(), step('.ai .cant')],
  todo: [step('.todo2 h2'), ...STEPS, step('.word h3'), step('.word p')],
  end: [step('.about h2')]
};
startReading(PARTS);
