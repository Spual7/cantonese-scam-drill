// The practice calls. No framework, and it contacts no other website.
// It remembers three settings in this browser (sound, English, big text). Answers are never saved.
const { calls: CALLS, tricks: TRICKS, voices: VOICES, times: TIMES = {}, site: SITE } = JSON.parse(document.getElementById('data').textContent);
const $ = id => document.getElementById(id), root = document.documentElement, screen = $('screen');

// ---------- Text ----------
// Every text is a pair: { yue: Cantonese, en: English }.
const p = (yue, en) => ({ yue, en });
// Contributors write the calls, so treat their text as untrusted: escape it before it becomes HTML.
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const breaks = s => esc(s).replaceAll('|', '<wbr>');
// `stays` marks English that Hong Kong people say in Cantonese too, so it still shows when English is off.
const two = t => `<span lang="zh-HK">${breaks(t.yue)}</span> <span lang="en"${t.stays ? ' class="stays"' : ''}>${esc(t.en)}</span>`;
const sentences = s => s.match(/(?:「[^」]*」|[^。！？「])+[。！？]?/g) ?? [s];                // a quote stays in one piece
// The caller's line, cut into sentences, so the one being spoken can light up
const spoken = t => `<span lang="zh-HK">${sentences(t.yue).map(s => `<span class="s">${breaks(s)}</span>`).join('')}</span> <span lang="en">${esc(t.en)}</span>`;

const STEPS = { trust: p('信任', 'Trust'), details: p('資料', 'Details'), money: p('錢', 'Money') };
const THEM = [[STEPS.trust, p('扮熟人、扮官員，或者送禮物', 'Poses as family or an officer, or offers a gift')],
  [STEPS.details, p('問身份證、銀行同驗證碼', 'Asks for your ID, bank and codes')],
  [STEPS.money, p('催你即刻畀錢', 'Rushes you to pay')]];
const YOU = [[p('收線', 'Hang up'), p('唔使客氣，即刻收', 'No need to be polite')],
  [{ yue: '查證', en: 'Fact check', stays: true }, p('自己打你識嘅號碼問清楚', 'Ring a number you already know')],
  [p('搵人幫', 'Get help'), p('問屋企人，或者打\u00a018222', 'Ask family, or ring 18222')]];

// ---------- Icons ----------
const svg = (shape, cls = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${cls}" ${shape}</svg>`;
const line = d => `fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}`;
const HANDSET = `fill="currentColor"><path d="${PHONE_PATH}"/>`;
const PERSON = 'fill="currentColor"><circle cx="12" cy="8" r="4.6"/><path d="M3 21.5c.6-5.5 4-8 9-8s8.4 2.5 9 8z"/>';
const ICON = {
  tick: svg(line('<path d="M5 12.5l4.7 4.7L19 7.5"/>')),
  alert: svg(line('<path d="M12 3.5L22 20.5H2zM12 10v4.5M12 17.5v.1"/>')),
  back: svg(line('<path d="M15 5l-7 7 7 7"/>')),
  again: svg(line('<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4 4.500v4.500h4.500"/>')),
  unknown: svg(`fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(-1.500 3) scale(.88)"><path fill="currentColor" stroke="none" d="M5 3h4l2 5-2.5 1.7a11.5 11.5 0 0 0 5.8 5.8L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></g><path d="M15 5.200a3 3 0 1 1 4.200 2.700c-.900.400-1.200.900-1.200 1.900M18 12.600v.1"/>`),
  box: svg(line('<path d="M3 9h18v10.500H3zM8.500 9V5.500h7V9M3 13.500h18M12 12v3"/>')),
  on: svg(line('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>')),
  off: svg(line('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>')),
  text: svg(line('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M6.5 11h4M13.5 11h4M6.5 15h7M16.5 15h1"/>')),
  size: svg(line('<path d="M2.500 18.500L7.500 6l5 12.500M4.300 14.500h6.400M14.500 18.500l3.300-8 3.200 8M15.700 16h4.200"/>'))
};

// ---------- State ----------
// view: which screen. call: which call. turn: where we are in it. card: which warning sign. trick: which tool.
// picks: the replies so far ('goes-along', 'doubts' or 'leaves'). cut: rows from here on were kept safe.
// listen: the words stay hidden, because a real call has none. surprise: nobody chose this call, so nothing may give it away before it is answered.
let S = { view: 'home', call: 0, turn: 0, card: 0, trick: 0, picks: [], cut: 0, flip: false, listen: false, surprise: false, line: -1, started: 0 };
const opts = { voice: true, english: true, big: false };
try { Object.assign(opts, JSON.parse(localStorage.getItem('scam-drill') || '{}')); } catch { /* private window */ }
const saveOpts = () => { try { localStorage.setItem('scam-drill', JSON.stringify(opts)); } catch { /* fine */ } };

const call = () => CALLS[S.call], turns = () => call().turns;
const heard = () => S.picks.length ? turns().slice(0, S.picks.length) : turns();   // what the caller got to say
const doubted = i => S.picks[i - 1] === 'doubts' && Boolean(turns()[i].callerIfDoubted);
const lineAt = i => doubted(i) ? turns()[i].callerIfDoubted : turns()[i].caller;   // a doubt gets its own answer
const costumeAt = i => turns().slice(0, i + 1).reduce((now, t) => t.costume ?? now, call().costume);
const taken = i => !call().genuine && S.picks[i] === 'goes-along' && i < S.cut;       // did the scammer get this?
const canHear = () => opts.voice && Boolean(findVoice() || VOICES[call().id]);

// ---------- Voice: a recording if there is one, or else a real Hong Kong voice. Never a Mandarin one. ----------
const synth = window.speechSynthesis;
const isMan = i => ['family', 'officer'].includes(costumeAt(i));                    // these two callers are men
const has = names => v => names.test(`${v.name} ${v.voiceURI}`);                    // a Chinese iPhone shows the name in Chinese, but not the URI
const manly = has(/wanlung|danny|aasing/i);                                         // men's voices on Edge, Windows and Apple devices
// A computer's old built-in voice sounds like a robot, so look for a newer woman's voice first
const NEWER = [has(/natural|premium/i), has(/enhanced|google/i)];
const age = v => { const i = NEWER.findIndex(newer => newer(v)); return i < 0 ? NEWER.length : i; };
let onlineFails = false;                                                            // some newer voices need the internet
function findVoice(man = false) {
  const all = synth?.getVoices().filter(v => /^(zh[-_]HK|yue)/i.test(v.lang)) ?? [];
  const ready = all.filter(v => v.localService || navigator.onLine && !onlineFails);
  const women = ready.filter(v => !manly(v)).sort((a, b) => age(a) - age(b));
  return (man && ready.find(manly)) || women[0] || ready[0];
}
let voicesLoaded = false, said = 0;
const player = new Audio(), ahead = new Audio();                                   // one player only: an iPhone lets it play on after the first tap. The other one loads the next file.
setTimeout(() => { voicesLoaded = true; showOptions(); }, 2500);                    // some browsers load voices late
synth?.addEventListener?.('voiceschanged', () => showOptions());

// The row of the list that is being read aloud. With big text it may be below the window, so bring it in, unless the person has moved on to another part of the page.
function light(row) {
  const { top, bottom } = screen.getBoundingClientRect(), here = top < innerHeight / 2 && bottom > innerHeight / 2;
  screen.querySelectorAll('.loot li').forEach((li, i) => { li.classList.toggle('now', i === row); if (i === row && here) li.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); });
}
function talking(on, sentence) {
  if (!on) light();
  screen.querySelector('.v-call')?.classList.toggle('talking', on);
  screen.querySelectorAll('.say .s').forEach((s, i) => s.classList.toggle('now', on && i === sentence));
}
// While a recording plays, light up the sentence that is being said. starts: when each sentence begins, in seconds.
// If the sound pauses for any reason, the mouth stops too.
let following;
function follow(starts, me) {
  cancelAnimationFrame(following);
  if (me !== said) return;
  const on = !player.paused && !player.ended;
  talking(on, starts.filter(at => player.currentTime >= at).length - 1);
  if (on) following = requestAnimationFrame(() => follow(starts, me));
}
// If nobody wrote the times down, a long sentence takes longer than a short one
function guessTimes(line, length) {
  const parts = sentences(line).map(s => s.length), total = parts.reduce((a, b) => a + b);
  return parts.map((_, i) => length * parts.slice(0, i).reduce((a, b) => a + b, 0) / total);
}
function hush() { said++; synth?.cancel(); player.onplaying = player.onended = player.onerror = null; player.pause(); talking(false); }
// Plays recordings one after another. If one of them can't play, orElse takes over.
// each(i) is called when sentence i starts, so that a drawing can change at the right word. then() is called after the last one. live: the caller's line, with its words and mouth.
function playClips(files, orElse, { speed = 1, live, each, then } = {}) {
  hush();
  const me = said, fail = () => { if (me === said) orElse(); };
  const next = i => {
    if (me !== said) return;
    if (!files[i]) { talking(false); return then?.(); }
    player.src = `voices/${files[i]}`; player.playbackRate = speed;
    if (files[i + 1]) { ahead.preload = 'auto'; ahead.src = `voices/${files[i + 1]}`; }
    player.onplaying = () => { if (me !== said) return; each?.(i); if (live) follow(live.starts ?? guessTimes(live.line, player.duration), me); };
    player.onended = () => next(i + 1); player.onerror = fail;
    player.play().catch(fail);
  };
  next(0);
}
function speak(text, options = {}) {
  const { rate = .9, man = false, live = false, device = false, each } = options;
  let { pitch = 1 } = options;
  // One sentence at a time: some browser voices cut off long speech
  const parts = sentences(text.replaceAll('|', '').replace(/18222/g, '一八二二二').replace(/999/g, '九九九')).map(s => s.trim());
  const clips = live || device ? [] : parts.map(part => VOICES.guide?.[part]), gap = clips.findIndex(file => !file), ready = gap < 0 ? clips.length : gap;
  if (opts.voice && ready) {
    // From the first sentence without a recording, the device's own voice goes on
    const rest = ready < parts.length ? () => speak(parts.slice(ready).join(''), { ...options, each: i => each?.(i + ready) }) : undefined;
    playClips(clips.slice(0, ready).map(file => `guide/${file}`), () => speak(text, { ...options, device: true }), { each, then: rest });
    if (rest && synth) synth.speak(Object.assign(new SpeechSynthesisUtterance(' '), { volume: 0 }));   // an iPhone lets its voice speak later only if it was used during a tap
    return;
  }
  hush();
  const me = said, voice = opts.voice && findVoice(man);
  if (!voice) return;
  if (manly(voice)) pitch = Math.max(pitch, .9);                                    // already a low voice
  parts.forEach((part, i) => {
    const u = new SpeechSynthesisUtterance(part);
    Object.assign(u, { voice, lang: voice.lang, pitch, rate });
    u.onstart = () => { if (me !== said) return; each?.(i); if (live) talking(true, i); };
    u.onend = () => me === said && i === parts.length - 1 && talking(false);
    // An online voice that can't be reached: say it again with the device's own voice
    if (!voice.localService) u.onerror = e => { if (me === said && /network|voice|synthesis/.test(e.error)) { onlineFails = true; speak(text, options); } };
    synth.speak(u);
  });
}
function speakLine(slower) {
  const t = turns()[S.turn], key = `${S.turn + 1}${doubted(S.turn) ? '-doubted' : ''}.`;
  const recording = VOICES[call().id]?.find(file => file.startsWith(key));
  const computer = () => speak(lineAt(S.turn).yue, { ...t.voice, rate: (t.voice?.rate ?? .9) * (slower ? .78 : 1), man: isMan(S.turn), live: true });
  if (!opts.voice || !recording) return computer();
  playClips([`${call().id}/${recording}`], computer, { speed: slower ? .85 : 1, live: { line: lineAt(S.turn).yue.replaceAll('|', ''), starts: TIMES[call().id]?.[key.slice(0, -1)] } });
}

// ---------- Ringtone: made in the browser, so there is no sound file ----------
let audio, bell, ringTimer;
function ringOff() { clearInterval(ringTimer); bell?.disconnect(); bell = null; navigator.vibrate?.(0); }
function ringOn() {
  ringOff();
  const Sound = window.AudioContext || window.webkitAudioContext;
  if (!opts.voice || !Sound) return;
  audio = audio || new Sound(); audio.resume();
  bell = audio.createGain(); bell.gain.value = .22; bell.connect(audio.destination);
  let rings = 0;
  const ring = () => {
    if (++rings > 12) return ringOff();
    navigator.vibrate?.([800, 300, 800]);                                           // the bell, the drawing and the vibration share one rhythm
    [0, .2, .4, .6, 1.1, 1.3, 1.5, 1.7].forEach((delay, i) => {
      const at = audio.currentTime + .05 + delay;
      for (const pitch of i % 2 ? [1047, 1319] : [784, 988]) {
        const tone = audio.createOscillator(), fade = audio.createGain();
        tone.type = 'triangle'; tone.frequency.value = pitch;
        fade.gain.setValueAtTime(0, at); fade.gain.linearRampToValueAtTime(.5, at + .015); fade.gain.exponentialRampToValueAtTime(.001, at + .19);
        tone.connect(fade).connect(bell); tone.start(at); tone.stop(at + .2);
      }
    });
  };
  ring(); ringTimer = setInterval(ring, 3000);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); ringOff(); } else if (S.view === 'ring') { render(); ringOn(); } });

// ---------- Screens: one idea on each ----------
const button = (action, label, cls = '', icon = '') => `<button data-a="${action}" class="b ${cls}">${icon}<span class="t">${two(label)}</span></button>`;
const h2 = t => `<h2 tabindex="-1" data-focus>${two(t)}</h2>`;
const praise = () => call().genuine ? p('呢個|係真㗎！', 'This one was real!')
  : !S.picks.length ? p('唔接都得！', 'Not answering works too')
  : !S.picks.includes('goes-along') ? p('做得好！', 'Well done!')
  : S.picks[S.picks.length - 1] === 'goes-along' ? p('唔緊要，練習啫', 'That’s OK, it’s practice') : p('好嘢，停得切！', 'Good, you stopped in time');
const LINES = [p('我唔方便，拜拜。', 'It’s not a good time. Goodbye.'), p('我問咗屋企人先。拜拜。', 'I’ll ask my family first. Goodbye.'), p('我自己打返去問。拜拜。', 'I’ll ring back myself. Goodbye.')];
const SAY_IT = p('大聲講一次，下次自然識講。', 'Say it out loud now, and next time it will come naturally.');
const AGAIN_LATER = p('三個月後，再練一次。', 'Practise again in three months.');
const COSTUME_LINE = p('換件衫，又係佢。', 'New costume, same scammer.');
const REAL_LINE = p('真嘅|唔怕你查證。', 'Real callers don’t mind.');
const NOTHING_LEFT = p('越早收線，佢攞到嘅越少。', 'The sooner you hang up, the less he gets.');
// What happened to each thing: if the scammer got it, and if you hung up in time
const LOSS = {
  knows: [p('佢知咗', 'He knows'), p('佢唔知', 'He doesn’t')],
  trust: [p('信咗', 'Given'), p('冇信', 'Kept')],
  gone: [p('冇咗', 'Gone'), p('保住咗', 'Safe')]
};
const lootRow = i => {
  const t = turns()[i], got = taken(i);
  return `${got ? ICON.alert : ICON.tick}<span>${two(t.gets)}${got && t.how ? `<small>${two(t.how)}</small>` : ''}</span><b>${two(LOSS[t.loss][got ? 0 : 1])}</b>`;
};

// The same row, said out loud
const SAID = {
  knows: [thing => `佢知咗${thing}。`, thing => `佢唔知${thing}。`],
  trust: [() => '你信咗佢。', () => '你冇信佢。'],
  gone: [thing => `${thing}，冇咗。`, thing => `${thing}，保住咗。`]
};
const sayRow = i => { const t = turns()[i], got = taken(i); return SAID[t.loss][got ? 0 : 1](t.gets.yue) + (got && t.how ? `${t.how.yue}。` : ''); };
// The list after a genuine call: what the caller did and didn't do
const realRows = () => [p('冇問你攞資料，冇叫你畀錢', 'They asked for no details and no money'), p('冇催你', 'They didn’t rush you'),
  ...(S.picks.length > 1 ? [p('叫你打返覆診卡上面個電話', 'They told you to ring the number on your own card')] : [])];

// People who have finished can say what they think. The words say where the link goes, because this page teaches people to check links.
const ASK = SITE.feedback ? `<a class="survey-link" href="${SITE.feedback}" target="_blank" rel="noopener">${two(p('畀意見（Google 問卷）', 'Give feedback (Google Form)'))}</a>` : '';

const VIEWS = {
  home: () => h2(p('揀一個練習', 'Choose a call')) +
    `<button class="card surprise" data-a="surprise"><span class="ava">${ICON.unknown}</span><span class="stack">${two(p('隨機來電', 'Surprise call'))}</span></button>` +
    CALLS.map((c, i) => `<button class="card" data-a="pick-${i}"><span class="ava">${figure(c.costume)}</span><span class="stack">${two(c.title)}</span></button>`).join('') +
    `<button class="card tool-card" data-a="tools"><span class="ava">${ICON.box}</span><span class="stack">${two(p('騙徒工具箱', 'The scammer’s toolbox'))}</span></button>`,

  // It says "practice", so nobody is frightened. It doesn't say "scam", so nobody is on guard. The call says that when it ends.
  consent: () => h2(p('開始之前', 'Before you start')) + `<ul class="facts">
      <li>${ICON.tick}<span class="stack">${two(p('呢個係練習電話', 'This is a practice call'))}<small>${two(p('電話響，你平時點做，就點做。', 'When it rings, do what you would normally do.'))}</small></span></li>
      <li>${ICON.tick}<span class="stack">${two(p('唔收錢，唔會記低答案', 'No money, no answers saved'))}</span></li>
      <li>${ICON.tick}<span class="stack">${two(p('隨時可以停', 'Stop at any time'))}</span></li></ul>
    <div class="end">${button('start', p('好，開始', 'Yes, start'), 'go')}${button('home', p('唔練住', 'Not now'), 'c')}</div>`,

  ring: () => `<div class="who">${svg(PERSON, 'face')}${h2(p('不明來電', 'Unknown caller'))}<p class="hint">${two(p('來電中…', 'Calling…'))}</p></div>
    <div class="rounds"><button data-a="ignore">${svg(HANDSET, 'hang down')}<span class="t">${two(p('唔接', 'Decline'))}</span></button>
      <button data-a="answer">${svg(HANDSET, 'go')}<span class="t">${two(p('接聽', 'Answer'))}</span></button></div>`,

  // The risky reply is not always on top, so nobody can pass by always tapping the same place
  call: () => `<div class="cid"><span class="ava">${figure(costumeAt(S.turn))}</span><span class="stack">${two(p('不明來電', 'Unknown caller'))}<time id="clock" aria-hidden="true"></time></span>
      <button data-a="hear" class="pill hear">${ICON.again}<span class="stack">${two(p('再聽', 'Again'))}</span></button></div>
    ${S.listen ? `<div class="say hidden" tabindex="-1" data-focus>${ICON.on}<span class="stack">${two(p('今次淨係聽', 'Just listen this time'))}</span>${button('words', p('睇返字', 'Show the words'), 'c')}</div>`
      : `<p class="say ${lineAt(S.turn).yue.length > 30 ? 'long' : ''}" tabindex="-1" data-focus>${spoken(lineAt(S.turn))}</p>`}
    <p class="hint ask">${two(p('你會點答？', 'What would you say?'))}</p>
    <div class="end">${(S.flip ? [1, 0] : [0, 1]).map(i => button('reply-' + i, turns()[S.turn].replies[i])).join('')}${button('hangup', p('收線', 'Hang up'), 'hang', svg(HANDSET, 'down'))}</div>`,

  // The call is over, so say at once what it was. Nobody should stay worried.
  reveal: () => `<button data-a="unmask" class="ava" aria-label="再睇一次佢除衫 See the costume come off again">${figure(costumeAt(S.picks.length - 1))}</button>
    ${h2(p('呢個係|防騙練習電話', 'This was a practice scam call'))}
    <p class="why">${two(p('對方係扮嘅。', 'The caller was pretending.'))}</p>
    <p class="do">${two(call().afterwards)}</p>
    <div class="end">${button('result', p('睇吓佢攞到啲咩', 'See what the caller got'), 'go')}</div>`,

  result: () => {
    const { genuine } = call(), some = turns().some((t, i) => taken(i));
    return `<div class="unmask">${genuine ? `<span class="ava">${figure(costumeAt(0))}</span>`
        : `<button data-a="unmask" class="ava off" aria-label="再睇一次佢除衫 See the costume come off again">${figure(costumeAt(Math.max(0, S.picks.length - 1)))}</button>`}
      <div>${h2(praise())}<p>${two(genuine ? REAL_LINE : S.picks.length ? COSTUME_LINE : p('你唔接，佢咩都攞唔到。', 'You didn’t answer, so he got nothing.'))}</p></div></div>` + (genuine
      ? `<ol class="loot">${realRows().map(t => `<li class="wide">${ICON.tick}<span>${two(t)}</span></li>`).join('')}</ol>
        <p class="why">${two(call().afterwards)}</p>`
      : `<p class="lh">${two(p('佢想知、想攞嘅嘢：', 'What he was after:'))}</p>
        <ol class="loot">${turns().map((t, i) => `<li class="${taken(i) ? 'got' : ''}" style="--i:${i}">${lootRow(i)}</li>`).join('')}</ol>`) +
      `<div class="end"><div id="earlier">${some ? button('rewind', p('如果早啲收線呢？', 'If I’d hung up sooner?'), 'c', ICON.again) : ''}</div>
      ${button('signs', genuine ? p('點樣分得出？', 'How can you tell?') : S.picks.length ? p('睇吓有咩警號', 'See the warning signs') : p('睇吓佢會講咩', 'See what they would say'), 'go')}</div>`;
  },

  sign: () => {
    const all = heard(), { lesson } = all[S.card], pick = S.picks[S.card];
    const tag = !pick || call().genuine ? '' : pick === 'goes-along' ? `<span class="tag no">${ICON.alert}<span>${two(p('要小心', 'Careful'))}</span></span>`
      : `<span class="tag ok">${ICON.tick}<span>${two(p('做得好', 'Good'))}</span></span>`;
    return `<div class="sn"><span>${two(p(`${call().genuine ? '特徵' : '警號'} ${S.card + 1} / ${all.length}`, call().genuine ? 'Clue' : 'Sign'))}</span>${tag}</div>
      ${h2(lesson.sign)}
      <blockquote>${two(p(`「${lesson.quote.yue}」`, `“${lesson.quote.en}”`))}</blockquote>
      <p class="why"><b>${two(p('點解？', 'Why?'))}</b>${two(lesson.why)}</p>
      <p class="do"><b>${two(p('點做？', 'What to do'))}</b>${two(lesson.do)}</p>
      <div class="end row nav"><button data-a="back" class="b" aria-label="返去上一個 Back">${ICON.back}</button>${
        button('next', S.card < all.length - 1 ? p('下一個', 'Next') : p('記住三步', 'See the 3 steps'), 'go')}</div>`;
  },

  rule: () => h2(p('記住三步', 'Remember three steps')) +
    `<ol class="rule">${YOU.map(([name, how]) => `<li><span><b>${two(name)}</b><small>${two(how)}</small></span></li>`).join('')}</ol>
    <p class="talk">${two(p('同屋企人傾吓：你幾時開始覺得唔妥？', 'Talk it over: when did it first feel wrong?'))}</p>
    <div class="end">${button('line', p('揀句說話收線', 'Choose how you’ll hang up'), 'go')}</div>`,

  // People who plan their own words beforehand find it easier to use them
  line: () => h2(p('揀一句，大聲講一次', 'Pick one, and say it out loud')) +
    `<div class="lines">${LINES.map((t, i) => `<button class="b ${S.line === i ? 'mine' : ''}" data-a="mine-${i}" aria-pressed="${S.line === i}"><span class="t">${two(t)}</span></button>`).join('')}</div>
    <p class="why" id="said" aria-live="polite">${S.line < 0 ? '' : two(SAY_IT)}</p>
    <p class="hint later">${two(AGAIN_LATER)}</p>
    <div class="end"><div class="row">${button('again', canHear() ? p('再練，淨係聽', 'Again, just listen') : p('再練一次', 'Try again'))}${call().trick ? button('how', p('佢點做到？', 'How they did it')) : button('tools', p('騙徒工具箱', 'The toolbox'))}</div>
      ${S.surprise ? button('surprise', p('再嚟一個隨機來電', 'Another surprise call'), 'go') : button('home', p('揀另一個練習', 'Choose another call'), 'go')}${ASK}</div>`,

  tools: () => h2(p('騙徒工具箱', 'The scammer’s toolbox')) + `<p class="hint">${two(p('唔使識電腦都明。', 'No tech knowledge needed.'))}</p>
    <div class="tools">${TRICKS.map((t, i) => `<button data-a="tool-${i}">${svg(line(TRICK_ICONS[t.id]))}<span>${two(t.title)}</span></button>`).join('')}</div>`,

  trick: () => h2(TRICKS[S.trick].title) + trickBox(TRICKS[S.trick], true),

  stopped: () => h2(p('練習停咗', 'The call has stopped')) + (S.tell ? `<p class="why">${two(p('對方係扮嘅。', 'The caller was pretending.'))}</p><p class="do">${two(call().afterwards)}</p>` : '') + `<p class="why">${two(p('冇問題，隨時可以再試。', 'That’s fine. Try again any time.'))}</p>
    <div class="end">${button('home', p('返去開頭', 'Back to start'), 'go')}</div>`
};

// ---------- The toolbox: the same box works inside the phone and on the page ----------
const chip = (action, value, label) => `<button class="b" data-a="${action}" data-v="${value}"><span class="t">${two(label)}</span></button>`;
const PLAY = {   // something to try in the second beat
  'caller-id': `<div class="chips">${[p('銀行', 'Bank'), p('警察', 'Police'), p('阿仔', 'Son')].map(n => chip('stick', n.yue, n)).join('')}</div>`,
  remote: `<div class="chips digits">${[3, 8, 1, 5].map(n => `<button class="b" data-a="digit" data-v="${n}"><span class="t">${n}</span></button>`).join('')}</div>`
};
const trickBox = (t, inPhone) => `<div class="trick" data-trick="${t.id}" data-beat="0">
    <svg viewBox="0 0 320 200" class="scene" aria-hidden="true">${SCENES[t.id]()}</svg>
    <div class="words"><div class="w-0" tabindex="-1"><p>${two(t.see)}</p></div>
      <div class="w-1" tabindex="-1"><p>${two(t.truth)}</p><p class="like">${two(t.like)}</p></div>
      <div class="w-2" tabindex="-1"><p>${two(t.do)}</p></div></div>
    <div class="tctl"><div class="b0">${t.id === 'code'
        ? `<div class="chips">${chip('beat', 'read', p('讀畀佢聽', 'Read it out'))}${chip('beat', 'keep', p('唔讀', 'Keep it'))}</div>`
        : button('beat', p('睇真相', 'See the truth'), 'go')}</div>
      <div class="b1">${PLAY[t.id] ?? ''}${button('beat', p('咁點算好？', 'What should I do?'), 'go')}</div>
      <div class="b2 ${inPhone ? 'row' : ''}">${button('beat', p('再睇', 'Again'), 'c', ICON.again)}${inPhone ? button('tools', p('其他招數', 'More tricks'), 'go') : ''}</div></div></div>`;
const beatWords = (t, beat) => [t.see.yue, t.truth.yue + t.like.yue, t.do.yue][beat];
function nextBeat(el) {
  const box = el.closest('.trick'), t = TRICKS.find(x => x.id === box.dataset.trick), beat = (+box.dataset.beat + 1) % 3;
  if (S.view === 'ring') { ringOff(); S.view = 'home'; render(); }                    // the bell must not ring over the toolbox on the page
  delete box.dataset.stuck;
  if (!beat && box.querySelector('.lab')) box.querySelector('.lab').textContent = '銀行';   // the first step says that the bank is calling
  if (el.dataset.v) box.dataset.pick = el.dataset.v;
  box.querySelectorAll('.dig').forEach(d => { d.textContent = ''; });
  box.dataset.beat = beat;
  box.querySelector('.w-' + beat).focus({ preventScroll: true });
  speak(beatWords(t, beat));
}

let ticking, dropping;
// The wardrobe on the page: only the costume that he wears on the phone right now is missing from the rail
const wardrobe = (costume, wait = 0) => { $('rail').style.setProperty('--wait', wait + 's'); for (const b of $('rail').children) b.classList.toggle('worn', b.dataset.costume === costume); };
const lastCostume = () => costumeAt(Math.max(0, S.picks.length - 1));
// First everything falls off, and then it hangs on the rail again
function takeOff(wait = 0) { clearTimeout(dropping); dropping = setTimeout(() => { screen.querySelector('.ava')?.classList.add('off'); wardrobe(undefined, .75); }, wait); }
function clock() {
  const s = Math.floor((Date.now() - S.started) / 1000), el = $('clock');
  if (el) el.textContent = [Math.floor(s / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');
}
function render() {
  const live = ['consent', 'ring', 'call'].includes(S.view), away = ['reveal', 'result', 'sign', 'rule', 'line', 'tools', 'trick'].includes(S.view);
  const corner = live ? `<button data-a="stop">${two(p('停止', 'Stop'))}</button>` : away ? `<button data-a="home">${two(p('主頁', 'Home'))}</button>` : '';
  // Every screen that explains something can be heard again
  const again = ['consent', 'reveal', 'result', 'sign', 'rule', 'line', 'trick', 'stopped'].includes(S.view) ? `<button data-a="hear" class="hear">${ICON.again}<span class="stack">${two(p('再聽', 'Again'))}</span></button>` : '';
  screen.innerHTML = `<div class="top${again && ' trio'}"><span class="mark">${two(p('練習', 'Practice'))}</span>${again}${corner}</div><div class="view v-${S.view}">${VIEWS[S.view]()}</div>`;
  wardrobe(S.view === 'call' ? costumeAt(S.turn) : S.view === 'reveal' ? lastCostume() : undefined);
  clearInterval(ticking); clearTimeout(dropping);
  if (S.view === 'call') { clock(); ticking = setInterval(clock, 1000); }
  if (S.view === 'reveal') takeOff(opts.voice && (VOICES.guide || findVoice()) ? 5000 : 1100);
  fit();
}
// Nothing on the phone may be cut off. A short window starts one or two sizes smaller, and a screen that is still too tall shrinks until it fits.
const SHORT = matchMedia('(min-width: 760px) and (max-height: 863px), (max-width: 759px) and (max-height: 700px)'), SHORTER = matchMedia('(min-width: 760px) and (max-height: 759px)');
function fit() {
  const view = screen.querySelector('.view'), tooTall = () => !opts.big && view.scrollHeight > view.clientHeight + 1;
  if (!view) return;
  view.style.zoom = '';
  for (let size = SHORTER.matches ? 2 : SHORT.matches ? 1 : 0; size < 3; size++) {
    screen.classList.toggle('snug', size > 0); screen.classList.toggle('tight', size > 1);
    if (!tooTall()) return;
  }
  for (let zoom = .96; tooTall() && zoom > .7; zoom -= .04) view.style.zoom = zoom;
}
new ResizeObserver(fit).observe(screen);
document.fonts?.ready.then(fit);
function showOptions() {
  root.classList.toggle('no-en', !opts.english);
  root.classList.toggle('big', opts.big);
  root.classList.toggle('mute', !opts.voice || !findVoice() && !Object.keys(VOICES).length);
  $('big').innerHTML = ICON.size + `<span>${two(opts.big ? p('字細啲', 'Smaller') : p('字大啲', 'Bigger'))}</span>`;
  $('voice').innerHTML = (opts.voice ? ICON.on : ICON.off) + `<span>${two(opts.voice ? p('聲音：開', 'Sound on') : p('聲音：關', 'Sound off'))}</span>`;
  $('english').innerHTML = ICON.text + `<span>${opts.english ? '英文：開 <span lang="en">English on</span>' : '英文：關 <span lang="en" class="stays">English off</span>'}</span>`;
  $('vmsg').innerHTML = !opts.voice || findVoice() || !voicesLoaded ? '' :
    `<span class="stack">${two(p('呢個瀏覽器冇廣東話聲，請睇字。', 'This browser has no Cantonese voice, so the call shows as text. Try Chrome or Edge on a computer, or Safari on an iPhone.'))}</span>`;
}

// What is said out loud on each screen
function talk() {
  ringOff();
  if (S.view === 'ring') { hush(); return ringOn(); }
  if (S.view === 'call') return speakLine();
  if (S.view === 'result') return review();
  const lesson = S.view === 'sign' && heard()[S.card].lesson;
  // The most important words come in one voice: if this call's own ending has no recording, a general one that has a recording is said
  const own = call().afterwards.yue, truth = `呢個係防騙練習電話。對方係扮嘅。${VOICES.guide?.['全部係假。'] && !VOICES.guide[own] ? '全部係假。' : own}`;
  const words = {
    consent: () => '你好，呢個係練習電話。我哋唔會收你錢，亦唔會記低你嘅答案。隨時可以停。你想唔想開始？',
    reveal: () => truth,
    stopped: () => `${S.tell ? truth : '練習停咗。'}冇問題，隨時可以再試。`,
    sign: () => `${lesson.sign.yue}。${lesson.why.yue}${lesson.do.yue}`,
    rule: () => '記住三步。收線。查證，fact check，即係自己打去問清楚。搵人幫。',
    line: () => '揀一句，大聲講一次。',
    trick: () => { const t = TRICKS[S.trick], beat = +screen.querySelector('.trick').dataset.beat; return beat ? beatWords(t, beat) : `${t.title.yue}。${t.see.yue}`; }
  }[S.view]?.();
  // “He was pretending” is the second sentence, and that is when the costume comes off
  words ? speak(words, S.view === 'reveal' ? { each: i => i === 1 && takeOff() } : {}) : hush();
}

// Reads the whole list aloud, because many older people hear better than they see. Each row lights up while it is read.
function review() {
  const { genuine, afterwards } = call(), lost = turns().filter((t, i) => taken(i)).length;
  const start = genuine ? praise().yue + REAL_LINE.yue : praise().yue.replace(/([^。！？])$/, '$1。') + (S.picks.length ? COSTUME_LINE.yue : '') + (lost ? `佢攞到你${'零一兩三四五六'[lost]}樣嘢。` : '佢咩都攞唔到。');
  const rows = genuine ? realRows().map(row => `${row.yue}。`) : turns().map((t, i) => sayRow(i));
  const all = [[start], ...rows.map((text, i) => [text, i]), ...(genuine ? [[afterwards.yue]] : [])], rowOf = all.flatMap(([text, row]) => sentences(text).map(() => row));
  speak(all.map(([text]) => text).join(''), { each: i => light(rowOf[i]) });
}

// Keep the whole phone in view after a tap, on phones and on short laptop windows
const calm = matchMedia('(prefers-reduced-motion: reduce)'), stage = document.querySelector('.stage');
function keepInView() {
  const small = innerWidth < 760, box = (small ? screen : screen.parentNode).getBoundingClientRect();
  if (box.top >= 0 && box.bottom <= innerHeight) return;
  const by = small ? stage.getBoundingClientRect().top : box.top < 0 ? box.top - 10 : Math.min(box.bottom + 10 - innerHeight, box.top - 10);
  scrollBy({ top: by, behavior: calm.matches ? 'auto' : 'smooth' });
}

function go(change) {
  Object.assign(S, change, 'turn' in change ? { flip: Math.random() < .5 } : {});
  render();
  screen.querySelector('[data-focus]').focus({ preventScroll: true });
  talk(); keepInView();
}
function reply(type) {
  const picks = [...S.picks, type], over = type === 'leaves' || S.turn === turns().length - 1;
  go(over ? { view: call().genuine ? 'result' : 'reveal', card: 0, picks, cut: picks.length } : { turn: S.turn + 1, picks });
}
// A surprise call: each one comes once before any comes again, and never the same one twice in a row
let bag = [];
function draw() {
  if (!bag.length) {
    bag = CALLS.map((c, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
    if (S.started && bag.length > 1 && bag[bag.length - 1] === S.call) bag.unshift(bag.pop());
  }
  return bag.pop();
}
const prepare = (call, surprise) => go({ view: 'consent', call, surprise, turn: 0, card: 0, picks: [], listen: false, line: -1 });
const ACTIONS = {
  pick: i => prepare(i, false),
  surprise: () => prepare(draw(), true),
  start: () => go({ view: 'ring' }),
  answer: () => go({ view: 'call', turn: 0, picks: [], started: Date.now() }),
  ignore: () => go({ view: 'result', picks: [], cut: 0 }),
  hear: () => S.view === 'call' ? speakLine(true) : talk(),
  reply: i => reply(turns()[S.turn].replies[i].type),
  hangup: () => reply('leaves'),
  unmask: (i, el) => { el.classList.remove('off'); wardrobe(lastCostume()); takeOff(1200); },
  // Each tap hangs up one step earlier, and saves the last thing that was taken
  rewind: () => {
    const last = turns().map((t, i) => taken(i)).lastIndexOf(true), row = screen.querySelectorAll('.loot li')[last];
    S.cut = last;
    row.className = 'saved'; row.innerHTML = lootRow(last); fit();
    const more = turns().some((t, i) => taken(i));
    if (!more) { $('earlier').innerHTML = `<p class="why" tabindex="-1">${two(NOTHING_LEFT)}</p>`; fit(); $('earlier').firstChild.focus({ preventScroll: true }); }
    speak(sayRow(last) + (more ? '' : NOTHING_LEFT.yue), { each: i => light(i ? undefined : last) });
  },
  result: () => go({ view: 'result' }),
  signs: () => go({ view: 'sign', card: 0 }),
  next: () => go(S.card < heard().length - 1 ? { card: S.card + 1 } : { view: 'rule' }),
  back: () => go(S.card ? { card: S.card - 1 } : { view: 'result' }),
  // The second round has no words on the screen, like a real call
  again: () => go({ view: 'ring', turn: 0, card: 0, picks: [], listen: canHear() }),
  words: () => go({ listen: false }),
  line: () => go({ view: 'line' }),
  mine: i => { S.line = i; screen.querySelectorAll('.lines .b').forEach((b, n) => { b.classList.toggle('mine', n === i); b.setAttribute('aria-pressed', n === i); }); $('said').innerHTML = two(SAY_IT); fit(); speak(LINES[i].yue + SAY_IT.yue + AGAIN_LATER.yue); },
  how: () => go({ view: 'trick', trick: TRICKS.findIndex(t => t.id === call().trick) }),
  tools: () => go({ view: 'tools' }),
  tool: i => go({ view: 'trick', trick: i }),
  beat: (i, el) => nextBeat(el),
  stick: (i, el) => { const box = el.closest('.trick'); box.dataset.stuck = '1'; box.querySelector('.lab').textContent = el.dataset.v; },
  digit: (i, el) => el.closest('.trick').querySelectorAll('.dig').forEach(d => { d.textContent = d.textContent.length > 4 ? el.dataset.v : [d.textContent, el.dataset.v].filter(Boolean).join(' '); }),
  stop: () => go({ view: 'stopped', picks: [], tell: S.view === 'call' && !call().genuine }),
  home: () => go({ view: 'home', picks: [] }),
  share: async (i, el) => {
    const text = '防騙練習電話：趁未遇到真騙徒，先練習一次。';
    try {
      if (navigator.share) return await navigator.share({ title: '防騙練習電話', text, url: SITE.url });
      await navigator.clipboard.writeText(`${text} ${SITE.url}`);
      el.querySelector('.t').innerHTML = two(p('已經複製連結', 'Link copied'));
    } catch { /* the person changed their mind */ }
  }
};
document.addEventListener('click', event => {
  const el = event.target.closest('[data-a]'), [action, i] = el?.dataset.a.split('-') ?? [];
  ACTIONS[action]?.(+i, el);
});
for (const name of ['voice', 'english', 'big']) $(name).addEventListener('click', () => {
  opts[name] = !opts[name]; saveOpts(); showOptions(); fit();
  if (name === 'voice') { if (!opts.voice) { hush(); ringOff(); if (S.view === 'reveal') takeOff(600); } else if (S.view === 'ring') { render(); ringOn(); } }
});

// ---------- Start ----------
const steps = list => list.map(([name, how]) => `<li><span><b>${two(name)}</b><small>${two(how)}</small></span></li>`).join('');
document.body.insertAdjacentHTML('afterbegin', DEFS);
$('them').innerHTML = steps(THEM); $('mine').innerHTML = steps(YOU);
// One hanger for each costume that a call uses
const worn = new Map();
CALLS.forEach((c, i) => c.genuine || [c.costume, ...c.turns.map(t => t.costume)].filter(Boolean).forEach(name => worn.has(name) || worn.set(name, i)));
$('rail').innerHTML = [...worn].map(([name, i]) => `<button data-a="pick-${i}" data-costume="${name}">${figure(name, { worn: false })}<span>${two(COSTUMES[name].name)}</span></button>`).join('');
$('box').innerHTML = TRICKS.map(t => `<article><h3>${two(t.title)}</h3>${trickBox(t)}</article>`).join('');
showOptions();
render();
