// The page 「睇穿假網站」 (Spot a fake website). The words are in fake-websites.html; the drawings, the taps and the game are here.
// The bank is invented, the link goes nowhere, and nothing can be typed in. Names with "--" as the third and fourth character cannot be registered,
// so nobody can buy the fake address and wait for our visitors. The first address in the game is real news: the police named it on 2 January 2027.

// ---------- 1. The scammer copies a real website. Only the address cannot be copied. ----------
const CLOVER = '<g fill="#2e7d4f" stroke="#14181f" stroke-width="2.5" stroke-linejoin="round"><path d="M20 22c-1 7-2 11-6 15" fill="none"/><circle cx="14" cy="13" r="7"/><circle cx="26" cy="13" r="7"/><circle cx="14" cy="25" r="7"/><circle cx="26" cy="25" r="7"/></g>';
const site = (x, cls) => `<g transform="translate(${x} 10)"><path d="M8 0H168a8 8 0 0 1 8 8v150a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8z" fill="#fff" class="o"/><path d="M0 30V8a8 8 0 0 1 8-8H168a8 8 0 0 1 8 8v22z" fill="var(--sky2)" class="o"/><circle cx="14" cy="15" r="4" fill="var(--paper)"/><circle cx="27" cy="15" r="4" fill="var(--paper)"/>
  <g class="${cls}"><g transform="translate(22 40)">${CLOVER}</g><text x="106" y="69" font-size="22" class="tx" style="fill:#14181f">好運銀行</text><path d="M24 92h128v16H24zM24 116h128v16H24z" fill="var(--sky2)"/><path d="M52 141h72v17H52z" fill="var(--blue2)"/></g></g>`;
$('copyscene').innerHTML = `<path d="M0 240H400" class="l"/>${site(10, '')}${site(214, 'copied')}<g class="scan"><path d="M8 44H188" stroke="var(--orange)" stroke-width="7" stroke-linecap="round"/><path d="M212 44H392" stroke="var(--orange)" stroke-width="7" stroke-linecap="round"/></g>
  ${place(THIEF, 146, 142, 108)}<g class="mark"><rect x="318" y="150" width="72" height="44" rx="10" fill="var(--warn)" class="o"/>${words(354, 181, 27, '假！')}</g>`;
let copying;
function copy(on) {
  const box = $('copy'); clearTimeout(copying); box.classList.remove('copying');
  if (on) { delete box.dataset.copied; void box.offsetWidth; box.dataset.copied = ''; box.classList.add('copying'); copying = setTimeout(() => box.classList.remove('copying'), 1400); } else delete box.dataset.copied;
  $('copybtn').innerHTML = `<span class="t">${on ? two('由頭再睇', 'Watch again') : two('睇吓騙徒點抄', 'Watch the scammer copy it')}</span>`;
}
$('copybtn').addEventListener('click', () => { const on = !('copied' in $('copy').dataset); copy(on); tell([COPY_STEPS[Number(on)]]); });

// ---------- 2. How to read an address, in five steps ----------
// A phone, a pair of scissors, a shop with a sign and a door plate, and two addresses side by side
const BAR = (y, text) => `<rect x="144" y="${y}" width="112" height="24" rx="8" fill="var(--warn)" class="o"/>${words(200, y + 18, 16, text)}`;
const NAME = (y, cls, label, text) => `<g class="o"><rect x="28" y="${y}" width="344" height="70" rx="14" fill="var(--paper)"/></g>${words(74, y + 44, 22, label)}<rect x="122" y="${y + 13}" width="238" height="44" rx="9" fill="${cls}" class="o"/>${words(241, y + 42, 21, text)}`;
$('lessonscene').innerHTML = `
  <g class="pic pic1"><g class="o"><rect x="128" y="8" width="144" height="214" rx="20" fill="var(--ink2)"/><rect x="136" y="18" width="128" height="194" rx="11" fill="var(--paper)"/></g>${BAR(24, '網址')}${BAR(182, '網址')}<path d="M152 74h96M152 96h96M152 118h66M152 150h96" stroke="var(--sky)" stroke-width="10" stroke-linecap="round"/>
    ${words(66, 43, 24, '最頂')}${words(334, 201, 24, '最底')}<path d="M96 36h28m-9-8l9 8-9 8M304 194h-28m9-8l-9 8 9 8" class="l"/></g>
  <g class="pic pic2"><path d="M22 50H246V98H22z" fill="var(--paper)" class="o"/>${words(134, 82, 25, 'hk--login88.com')}<path d="M276 38L254 110" stroke="var(--hang)" stroke-width="9" stroke-linecap="round"/><g class="fallen"><path d="M288 50H378V98H288z" fill="var(--sky2)" class="o"/>${words(333, 82, 25, 'login')}</g>
    <g class="l" transform="translate(232 128) rotate(-18)"><circle cx="0" cy="62" r="15" fill="var(--orange)"/><circle cx="42" cy="62" r="15" fill="var(--orange)"/><path d="M8 50L32 2M34 50L10 2" stroke-width="7"/></g></g>
  <g class="pic pic3"><path d="M0 222H400" class="l"/><g class="o"><path d="M70 62H330V222H70z" fill="#ffe7bd"/><path d="M88 112h66v56H88zM246 112h66v56H246z" fill="var(--sky)"/><path d="M168 106h64v116H168z" fill="var(--ink2)"/></g><g class="l ropes"><path d="M84 6v22M316 6v22"/></g>
    <clipPath id="doorway"><path d="M170 108h60v114H170z"/></clipPath><g clip-path="url(#doorway)"><g class="boss">${place(THIEF, 154, 122, 92)}</g></g>
    <g class="board"><rect x="58" y="22" width="284" height="56" rx="10" fill="var(--paper)" class="o"/><g transform="translate(92 29)">${CLOVER}</g><text x="216" y="61" font-size="32" class="tx" style="fill:#14181f">好運銀行</text></g>
    <g class="plate"><rect x="236" y="172" width="156" height="46" rx="8" fill="var(--warn)" class="o"/>${words(314, 190, 15, '門牌')}${words(314, 210, 17, 'hk--login88.com')}</g></g>
  <g class="pic pic5">${NAME(20, 'var(--paper)', '你識嘅', 'goodluckbank.com.hk')}${NAME(140, 'var(--warn)', '呢個', 'hk--login88.com')}<circle cx="200" cy="115" r="23" fill="var(--hang)" class="o"/><path d="M190 105l20 20M210 105l-20 20" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`;
const panes = [...document.querySelectorAll('.panes > div')];
let at = 1;
function lesson(n) {
  at = n; $('lesson').dataset.at = n; panes.forEach((p, i) => p.classList.toggle('on', i === n - 1));
  $('lessoncount').innerHTML = two(`第 ${n} 步，共 ${panes.length} 步`, `Step ${n} of ${panes.length}`);
  $('lessonback').innerHTML = `<span class="t">${two('上一步', 'Back')}</span>`; $('lessonback').disabled = n === 1;
  $('lessonnext').innerHTML = `<span class="t">${n < panes.length ? two('下一步', 'Next') : two('由頭再睇', 'Start again')}</span>`;
}
$('lessonback').addEventListener('click', () => { lesson(Math.max(1, at - 1)); tell(LESSON[at - 1]); });
$('lessonnext').addEventListener('click', () => { lesson(at % panes.length + 1); tell(LESSON[at - 1]); });

// ---------- 3. A text message, and the website behind its link ----------
const phone = $('phone'), clues = [...phone.querySelectorAll('.clue')], rows = [...$('found').children];
$('logo').innerHTML = `<svg viewBox="2 2 36 38" aria-hidden="true">${CLOVER}</svg>${two('好運銀行', 'Good Luck Bank')}`;
const spotted = () => clues.filter(c => c.classList.contains('found')).length;
function trap(at, found = 0) {
  phone.dataset.at = at; clues.forEach((c, i) => mark(i, i < found)); helper();
}
function mark(i, on) { clues[i].classList.toggle('found', on); clues[i].setAttribute('aria-pressed', on); rows[i].classList.toggle('got', on); $('truth').classList.toggle('on', spotted() === clues.length); }
function helper() {
  $('help').innerHTML = `<span class="t">${phone.dataset.at === 'sms' ? two('撳條連結', 'Tap the link') : spotted() === clues.length ? two('由頭再試', 'Try again') : two('畀貼士我', 'Give me a hint')}</span>`;
  $('help').classList.toggle('go', phone.dataset.at === 'sms');
}
function find(i) { const was = spotted(); mark(i, true); helper(); const all = spotted() === clues.length; if (was !== spotted()) tell([CLUE_STEPS[i], ...(all ? [TRUTH] : [])]); }
const openLink = () => { trap('web'); tell([WEB_STEP]); };
$('link').addEventListener('click', openLink);
clues.forEach((c, i) => c.addEventListener('click', () => find(i)));
$('help').addEventListener('click', () => { if (phone.dataset.at === 'sms') return openLink(); const next = clues.findIndex(c => !c.classList.contains('found')); if (next < 0) { trap('sms'); hush(); } else find(next); });

// ---------- 4. The game: real or fake? ----------
const LOCK = icon('<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>'), TICK = icon('<path d="M5 12.500l4.700 4.700L19 7.500"/>'), ALERT = icon('<path d="M12 5v9M12 18.500v.1"/>');

const BANK = ['好運銀行（作出嚟嘅）', 'Good Luck Bank (invented)'];
// The address in three parts. The middle one is the domain name. A | marks where it may break on a narrow phone.
const ROUNDS = [
  { page: ['防騙中心', 'Anti-scam centre'], address: ['', 'adcc18222|.com', ''], why: ['真人真事：警方話呢個係假嘅。真嘅係 www.adcc.gov.hk。唔好入去假嗰個！', 'True story: the police say this one is fake. The real one is www.adcc.gov.hk. Don’t visit the fake one!'] },
  { page: ['香港政府', 'Hong Kong Government'], address: ['www.', 'gov.hk', ''], real: true, why: ['尾係 .gov.hk，即係香港政府。', 'It ends with .gov.hk, so it is the Hong Kong Government.'] },
  { page: BANK, hint: true, address: ['goodluckbank.com.hk.', 'my--bank88.com', '/login'], why: ['頭嗰截扮到十足。但係貼住斜線前面嗰個名，唔係銀行嘅。', 'The start looks perfect. But the name right before the slash is not the bank’s.'] },
  { page: BANK, hint: true, address: ['www.', 'goodluckbank|.com.hk', '/login'], real: true, why: ['貼住斜線前面嗰個名，係銀行自己嘅。', 'The name right before the slash is the bank’s own.'] },
  { page: BANK, hint: true, address: ['www.', 'g00dluckbank|.com.hk', ''], why: ['兩個英文字 o，變咗兩個數字 0。', 'The two letters “o” are two zeros.'] }
];
let round = 0, right = 0;
const button = (action, yue, en, cls = '') => `<button class="b ${cls}" data-do="${action}"><span class="t">${two(yue, en)}</span></button>`;
function draw(picked) {
  const game = $('game');
  if (round === ROUNDS.length) {
    game.innerHTML = `<p class="verdict-end" tabindex="-1"><b>${two(`${ROUNDS.length} 個入面，你答啱 ${right} 個`, `You got ${right} of ${ROUNDS.length}`)}</b></p>
      <p class="why">${two(right === ROUNDS.length ? '好眼力！不過唔肯定嘅時候，都係停、查、問。' : '唔緊要，真係好難分。唔肯定，就停、查、問。', right === ROUNDS.length ? 'Sharp eyes! Still, when you are not sure: stop, check, ask.' : 'That’s fine. It really is hard. Not sure? Stop, check, ask.')}</p>${button('restart', '再玩一次', 'Play again', 'go')}`;
    game.firstElementChild.focus({ preventScroll: true }); return;
  }
  const { page, hint, address: [before, owner, after], real = false, why } = ROUNDS[round], done = picked !== undefined, good = picked === real;
  game.innerHTML = `<p class="count">${two(`第 ${round + 1} 個，共 ${ROUNDS.length} 個`, `${round + 1} of ${ROUNDS.length}`)}</p>${hint ? `<p class="hint">${two('好運銀行嘅真網址係 goodluckbank.com.hk', 'The bank’s real address is goodluckbank.com.hk')}</p>` : ''}
    <div class="site ${done ? `done is-${real ? 'real' : 'fake'}` : ''}"><div class="tabbar" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="addr">${LOCK}<code>${before}<wbr><span class="own">${owner.replace('|', '<wbr>')}</span><wbr>${after}</code></div>
      <div class="page" aria-hidden="true"><b>${two(...page)}</b><i></i><i></i><span class="fakebtn">${two('登入', 'Log in')}</span></div><p class="only" aria-hidden="true"><span lang="zh-HK">練習</span></p></div>
    ${done ? `<div class="tell"><p class="verdict ${good ? 'good' : 'hard'}" tabindex="-1">${good ? TICK : ALERT}<span>${two(`${good ? '答啱咗！' : '呢個好難分。'}係${real ? '真' : '假'}嘅。`, `${good ? 'Right!' : 'This one is hard.'} It is ${real ? 'real' : 'fake'}.`)}</span></p><p class="why">${two(...why)}</p></div>${button('next', round < ROUNDS.length - 1 ? '下一個' : '睇結果', round < ROUNDS.length - 1 ? 'Next' : 'See how I did', 'go')}`
      : `<div class="row">${button('real', '真', 'Real')}${button('fake', '假', 'Fake')}</div>`}`;
  if (done) game.querySelector('.verdict').focus({ preventScroll: true });
}
$('game').addEventListener('click', event => {
  const action = event.target.closest('[data-do]')?.dataset.do; if (!action) return;
  if (action === 'real' || action === 'fake') { const picked = action === 'real'; right += picked === Boolean(ROUNDS[round].real); return draw(picked); }
  if (action === 'restart') round = right = 0; else round++;
  draw();
});

// ---------- The voice ----------
// On a phone, the message and the list of signs do not fit in one window. So the voice points at the fake website, and the list fills up below it.
const COPY_STEPS = [step('.copy .before', undefined, () => copy(false)), step('.copy .after', undefined, () => copy(true))];
const WEB_STEP = step('.on-web h3', '有三個破綻，搵到就撳佢。', () => trap('web'));
const CLUE_STEPS = clues.map((clue, i) => step(clue, '', () => { mark(i, true); helper(); }));
CLUE_STEPS.forEach((s, i) => { s.words = `第${'一二三'[i]}，${[...rows[i].querySelectorAll('[lang=zh-HK]')].map(e => e.textContent.replace(/。$/, '')).join('，')}。`; });
const TRUTH = step('#truth', '記住，銀行唔會用短訊連結叫你登入。');
// What is said in each step of the lesson. Signs such as / and https:// are not read out.
const SAID = [['網址，即係網站嘅地址。', '喺手機畫面最頂，或者最底。'], ['搵第一條斜線。', '斜線後面嗰啲，唔使理。', '開頭嗰兩條斜線唔計。冇斜線，就睇最尾。'], ['貼住斜線前面嗰個名，先係你會去到嘅網站。', '呢個名，好似門牌咁，個個唔同。', '點 com 只係個尾，要連前面個名一齊睇。'], ['再前面嗰啲，好似舖頭招牌，寫咩都得。', '前面寫住銀行個名，其實係另一個網站。'], ['最後，同你平時用開嘅網址比吓。', '呢個名差一個字，都唔好信。']];
const LESSON = panes.map((pane, n) => [...pane.children].map((el, i) => step(el, SAID[n][i], i ? undefined : () => lesson(n + 1))));
const WAYS = [...document.querySelectorAll('.ways li')].map((li, i) => step(li, ['一，前面放真名，扮銀行。', '二，改一兩個字，好難發現。', '三，用短網址，唔知會去邊個網站。'][i]));
const ODD = [...document.querySelectorAll('.nope li')].map(li => step(li, `${written(li.querySelector('b')).replace('。', '，')}${written(li.querySelector('small'))}`));
const STEPS = [...document.querySelectorAll('.todo2 .three li')].map((li, i) => step(li, ['第一步，停，唔好撳。', '第二步，查，即係 fact check。', '第三步，問，即係搵人幫。'][i] + written(li.querySelector('small'))));
startReading({
  what: [step('h1'), step('.what .lead'), ...COPY_STEPS],
  where: [step('.where h2'), step('.where .lead'), ...LESSON.flat(), step('.ways-h'), ...WAYS, step('.where .cant', '睇唔明都唔緊要。唔好撳，自己開 App，或者打一八二二二問。')],
  trap: [step('.trap h2', '試吓，收到咁嘅短訊，你會點？', () => trap('sms')), step('#smstext', '你個戶口有問題。今晚十二點前要登入更新，唔係就停用。'), step('#logo', '撳咗條連結，就會去到呢個網站。', () => trap('web')), ...CLUE_STEPS, TRUTH],
  play: [step('.play .cant')],
  case: [step('.case h2', '真人真事，連警察嘅防騙網站都有人扮。'), step('.case .lead'), step('.twice h3', '話幫你追返錢？小心畀人呃第二次。'), step('.twice p'), step('.bait h3', '騙徒鍾意用呢啲嚟引你撳。'), step('.bait ul', '訂單有問題，積分換禮物，大減價，安全驗證。')],
  proof: [step('.proof h2'), ...ODD],
  todo: [step('.todo2 h2'), ...STEPS],
  end: [step('.about h2')]
});
copy(false); lesson(1); trap('sms'); draw();
