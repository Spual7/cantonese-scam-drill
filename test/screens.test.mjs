// Opens the built page in Chrome and clicks through every possible path of every call, and every trick.
// Each screen must work and must fit on the phone without scrolling, with English on and off.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { loadCalls, loadTricks } from '../scripts/check.mjs';

const PAGE = new URL('../dist/index.html', import.meta.url).href, SOCIAL = new URL('../dist/social-engineering.html', import.meta.url).href, FAKE = new URL('../dist/fake-websites.html', import.meta.url).href;
const { calls } = loadCalls(), { tricks } = loadTricks();
let browser;
// The same page with another list of recordings, or none: some tests are about the device's own voice
const folder = mkdtempSync(join(tmpdir(), 'drill-'));
function withRecordings(voices, name) {
  const html = readFileSync(new URL(PAGE), 'utf8'), file = join(folder, name + '.html');
  assert.match(html, /"voices":.*,"site":/); writeFileSync(file, html.replace(/"voices":.*?,"site":/, `"voices":${JSON.stringify(voices)},"site":`));
  return pathToFileURL(file).href;
}
before(async () => { browser = await chromium.launch({ channel: 'chrome', args: process.env.CI || process.getuid?.() === 0 ? ['--no-sandbox'] : [] }); });
after(async () => { await browser?.close(); rmSync(folder, { recursive: true }); });

// A pretend Cantonese voice, so that the sound buttons show too
const VOICE = () => {
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ name: 'Test', lang: 'zh-HK' }], addEventListener() {}, cancel() {}, speak(u) { (window.spoken ??= []).push(u.text); u.onstart?.(); } } });
};
async function open(options = {}, { setup, url = PAGE } = {}) {
  const context = await browser.newContext({ viewport: { width: 1200, height: 820 }, ...options }), page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.addInitScript(VOICE); if (setup) await page.addInitScript(setup);
  await page.goto(url);
  return { page, errors, close: () => context.close() };
}

// Runs inside the page
function walk([callNo, genuine]) {
  const find = action => document.querySelector(`#screen [data-a="${action}"]`), view = () => document.querySelector('.view');
  const problems = [], tooTall = new Set(), data = JSON.parse(document.getElementById('data').textContent).calls[callNo]; let paths = 0;
  // How many lines of the scam were heard. An answer to a question, just before someone else takes over, is not a new line.
  const linesHeard = replies => { let n = 0, asked = false; for (const r of replies) { const turn = data.turns[n]; if (!asked && r === 'reply-1' && turn.answer) asked = true; else { asked = false; n++; } } return n; };
  const cut = v => [...v.querySelectorAll('ol, ul, p, blockquote, .stack')].find(e => e.scrollHeight > e.clientHeight + 1 && getComputedStyle(e).overflowY === 'hidden');
  const fits = () => { const v = view(), list = cut(v); if (list) tooTall.add(`"${list.className}" is cut off by ${list.scrollHeight - list.clientHeight}px: ${list.innerText.slice(0, 60).replace(/\s+/g, ' ')}`); if (v.scrollHeight > v.clientHeight + 1 || v.scrollWidth > v.clientWidth + 1) tooTall.add(`${v.className.split('-').pop()} (${v.scrollHeight - v.clientHeight}px): ${v.innerText.slice(0, 60).replace(/\s+/g, ' ')}`); };
  const tap = action => { const el = find(action); if (!el) return void problems.push(`no "${action}" button`); el.click(); fits(); };
  const go = replies => {
    if (find('stop')) tap('stop');
    if (find('home')) tap('home');
    ['pick-' + callNo, 'start', 'answer', ...replies].forEach(tap);
    if (view().classList.contains('v-call')) { for (const r of ['reply-0', 'reply-1', 'hangup']) go([...replies, r]); return; }
    paths++;
    // The call has ended, so the next screen must say at once that it was a scam practice
    if (view().classList.contains('v-reveal') === genuine) problems.push('only a scam call ends with the scam message');
    if (!genuine) tap('result');
    // What the scammer got must match the replies, and hanging up earlier must save all of it
    const got = () => document.querySelectorAll('.loot .got').length, expected = genuine ? 0 : replies.filter(r => r === 'reply-0').length;
    if (got() !== expected) problems.push(`path ${replies.join(' > ')} shows ${got()} things taken, not ${expected}`);
    for (let i = expected; i > 0; i--) { tap('rewind'); if (got() !== i - 1) problems.push('hanging up earlier did not save one thing'); }
    if (find('rewind')) problems.push('there is nothing left to save, but the button is still there');
    tap('signs');
    let cards = 1; while (view().classList.contains('v-sign') && cards < 20) { tap('next'); cards++; }
    if (!view().classList.contains('v-rule') || cards - 1 !== linesHeard(replies)) problems.push(`path ${replies.join(' > ')} did not end properly`);
  };
  go([]);
  // After a real call there is nothing to warn about: no words for hanging up, no scam story, and no second round
  if (genuine) {
    if (find('line') || find('news') || !find('share')) problems.push('a real call should end after “real callers don’t mind”');
    return { paths, problems, tooTall: [...tooTall] };
  }
  ['line', 'mine-0', 'mine-2'].forEach(tap);
  {
    tap('news'); const link = document.querySelector('.news a'), shown = [...document.querySelectorAll('.news h3, .news .why, .news .when')].every(e => e.innerText.trim());
    if (!shown || !link || link.target !== '_blank' || !link.innerText.includes(new URL(link.href).hostname)) problems.push('the true story needs its words, and a link that shows where it goes');
    if (!find('share')) problems.push('the end should offer to send it to the family');
    for (const a of ['home', 'pick-' + callNo, 'start', 'answer', 'hangup']) tap(a);
    for (const a of ['result', 'signs']) tap(a); while (find('next')) tap('next'); tap('line');
  }
  // The second round hides the words until someone asks for them
  ['again', 'answer'].forEach(tap);
  if (document.querySelector('.say .s') || !find('words')) problems.push('the second round should hide the words');
  tap('words'); if (!document.querySelector('.say .s')) problems.push('the words did not come back');
  return { paths, problems, tooTall: [...tooTall] };
}
// Taps through one trick. Works for the box in the phone and the box on the page.
function play(boxSelector) {
  const box = document.querySelector(boxSelector), problems = [], shown = () => [...box.querySelectorAll('.b')].filter(b => b.offsetParent);
  for (const beat of ['1', '2', '0', '1', '2']) {
    for (const extra of shown().filter(b => /stick|digit/.test(b.dataset.a))) extra.click();
    shown().find(b => b.dataset.a === 'beat').click();
    if (box.dataset.beat !== beat) problems.push(`expected step ${beat}, got ${box.dataset.beat}`);
    const words = [...box.querySelectorAll('.words > div')].filter(d => getComputedStyle(d).visibility === 'visible');
    if (words.length !== 1 || !words[0].innerText.trim()) problems.push(`step ${beat} should show one text`);
    const v = box.closest('.view'); if (v && v.scrollHeight > v.clientHeight + 1) problems.push(`step ${beat} is ${v.scrollHeight - v.clientHeight}px too tall`);
  }
  return problems;
}

// 860 and 780 wide: a narrow side panel, where the phone and the words sit close together
for (const [width, height] of [[1200, 640], [1200, 820], [1200, 1000], [860, 900], [780, 720]]) for (const english of [true, false])
  test(`every path and trick fits, window ${width} x ${height}, English ${english ? 'on' : 'off'}`, async () => {
    const { page, errors, close } = await open({ viewport: { width, height } });
    if (english) await page.click('#english');
    const found = [];
    for (const [i, call] of calls.entries()) {
      const { paths, problems, tooTall } = await page.evaluate(walk, [i, Boolean(call.genuine)]);
      found.push(...problems.map(text => `${call.id}: ${text}`), ...tooTall.map(text => `${call.id}: too big for the phone: ${text}`));
      if (paths < call.turns.length) found.push(`${call.id}: only ${paths} paths`);
    }
    for (const [i, trick] of tricks.entries()) {
      await page.evaluate(n => { document.querySelector('#screen [data-a=home]')?.click(); document.querySelector('#screen [data-a=stop]')?.click(); document.querySelector('#screen [data-a=home]')?.click(); document.querySelector('#screen [data-a=tools]').click(); document.querySelector(`#screen [data-a=tool-${n}]`).click(); }, i);
      for (const box of ['#screen .trick', `#box [data-trick="${trick.id}"]`]) found.push(...(await page.evaluate(play, box)).map(text => `${trick.id} (${box}): ${text}`));
    }
    assert.deepEqual(found, []);
    assert.deepEqual(errors, []);
    await close();
  });

for (const big of [false, true]) test(`nothing is wider than a small phone, ${big ? 'big' : 'normal'} text`, async () => {
  const { page, close } = await open({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  if (big) await page.click('#big');
  for (const step of ['pick-2', 'start', 'answer', 'reply-0', 'reply-0', 'reply-0', 'reply-0', 'result', 'signs']) {
    await page.evaluate(a => document.querySelector(`#screen [data-a="${a}"]`).click(), step);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), step);
  }
  await close();
});

test('the newest lesson is one tap away at the top of the home page', async () => {
  const { page, close } = await open();
  const link = await page.evaluate(() => { const a = document.querySelector('.sos .new'), r = a.getBoundingClientRect(); return { to: a.getAttribute('href'), low: r.bottom, tall: r.height }; });
  assert.equal(link.to, 'fake-websites.html'); assert.ok(link.tall >= 40 && link.low < 844, JSON.stringify(link));
  await close();
});

test('the risky reply is not always in the same place', async () => {
  const { page, close } = await open();
  const first = await page.evaluate(() => {
    const tap = a => document.querySelector(`#screen [data-a="${a}"]`).click(), seen = new Set();
    for (let i = 0; i < 60; i++) { tap('pick-0'); tap('start'); tap('answer'); seen.add(document.querySelector('.v-call .end .b').dataset.a); tap('stop'); tap('home'); }
    return [...seen].sort();
  });
  assert.deepEqual(first, ['reply-0', 'reply-1']);
  await close();
});

test('each device uses its newest woman’s voice, and keeps the man’s voice for the men', async () => {
  const hk = (name, localService = true, voiceURI = name) => ({ name, voiceURI, localService, lang: 'zh-HK' });
  const tracy = hk('Microsoft Tracy - Chinese (Traditional, Hong Kong S.A.R.)'), danny = hk('Microsoft Danny - Chinese (Traditional, Hong Kong S.A.R.)'), google = hk('Google 粵語（香港）', false);
  const cases = {
    'Chrome on Windows': [[danny, tracy, google], { woman: google.name, man: danny.name }],
    'Chrome on Windows, no internet': [[danny, tracy, google], { woman: tracy.name, man: danny.name }, { offline: true }],
    'the online voice does not answer': [[danny, tracy, google], { woman: tracy.name, man: danny.name }, { broken: true }],
    'Edge': [[danny, tracy, hk('Microsoft HiuMaan Online (Natural) - Chinese (Hong Kong)', false)], { woman: 'Microsoft HiuMaan Online (Natural) - Chinese (Hong Kong)', man: danny.name }],
    'an iPhone in Chinese': [[hk('善怡', true, 'com.apple.voice.compact.zh-HK.Sinji'), hk('善怡 2', true, 'com.apple.voice.premium.zh-HK.Sinji')], { woman: '善怡 2', man: '善怡 2' }],
    'one old voice only': [[tracy], { woman: tracy.name, man: tracy.name }]
  };
  for (const [device, [voices, expected, { offline, broken } = {}]] of Object.entries(cases)) {
    const context = await browser.newContext({ viewport: { width: 1200, height: 820 } }), page = await context.newPage();
    await page.addInitScript(({ voices, offline, broken }) => {
      window.SpeechSynthesisUtterance = function (text) { this.text = text; }; window.heard = [];
      if (offline) Object.defineProperty(Navigator.prototype, 'onLine', { get: () => false });
      Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => voices, addEventListener() {}, cancel() {},
        speak(u) { if (broken && !u.voice.localService) setTimeout(() => u.onerror?.({ error: 'network' })); else window.heard.push(u.voice.name); } } });
    }, { voices, offline, broken });
    await page.goto(withRecordings({}, 'none'));
    const heard = async call => {
      await page.evaluate(n => { const tap = a => document.querySelector(`#screen [data-a="${a}"]`)?.click(); tap('home'); tap('pick-' + n); tap('start'); window.heard.length = 0; tap('answer'); }, call);
      await page.waitForTimeout(60);
      const names = await page.evaluate(() => [...new Set(window.heard)]); await page.evaluate(() => document.querySelector('#screen [data-a="stop"]').click()); return names;
    };
    const man = calls.findIndex(c => c.costume === 'family'), woman = calls.findIndex(c => c.costume === 'service');
    assert.deepEqual({ woman: await heard(woman), man: await heard(man) }, { woman: [expected.woman], man: [expected.man] }, device);
    await context.close();
  }
});

test('recorded voices play in order, and the device voice takes over if a file is missing', async () => {
  const service = calls.findIndex(c => c.costume === 'service');
  const consent = '你好，呢個係練習電話。我哋唔會收你錢，亦唔會記低你嘅答案。隨時可以停。你想唔想開始？'.match(/[^。？]+[。？]/g);
  const voices = { guide: Object.fromEntries(consent.map((s, i) => [s, `${i + 1}.mp3`])), 'customer-service': ['1.mp3'] };
  const recorded = withRecordings(voices, 'some');
  const listen = async broken => {
    const context = await browser.newContext(), page = await context.newPage(); await page.addInitScript(VOICE);
    await page.addInitScript(broken => {
      window.played = []; window.spoken = [];
      window.Audio = function () { return { pause() {}, async play() { window.played.push(this.src); setTimeout(() => this.src.endsWith(broken) ? this.onerror?.() : (this.onplaying?.(), this.onended?.())); } }; };
    }, broken);
    await page.goto(recorded);
    const tap = async a => { await page.evaluate(a => document.querySelector(`#screen [data-a="${a}"]`).click(), a); await page.waitForTimeout(80); };
    await tap('pick-' + service); const first = await page.evaluate(() => [window.played.splice(0), window.spoken.splice(0)]);
    await tap('start'); await tap('answer'); const second = await page.evaluate(() => [window.played.splice(0), window.spoken.splice(0)]);
    await context.close(); return { first, second };
  };
  const all = consent.map((_, i) => `voices/guide/${i + 1}.mp3`);
  assert.deepEqual(await listen('none'), { first: [all, []], second: [['voices/customer-service/1.mp3'], []] });
  const broken = await listen('/3.mp3');
  assert.deepEqual(broken.first, [all.slice(0, 3), consent.slice(2)], 'it goes on from the sentence that could not be played');
});

test('the start says it is a practice but gives nothing away, and the end says it was a scam practice', async () => {
  const { page, close } = await open({}, { url: withRecordings({}, 'none') }), tap = a => page.evaluate(a => document.querySelector(`#screen [data-a="${a}"]`).click(), a);
  const seen = () => page.evaluate(() => [document.querySelector('.view').innerText, window.spoken.splice(0).join('')].join(' '));
  const starts = new Set();
  for (const [i, call] of calls.entries()) {
    await tap('pick-' + i); const start = await seen(); starts.add(start);
    assert.match(start, /呢個係練習電話/); assert.doesNotMatch(start, /騙|扮|假|scam|pretend/i);
    await tap('start'); await tap('answer'); await seen(); await tap('hangup'); const end = await seen();
    if (!call.genuine) { assert.match(end, /防騙練習電話.*扮嘅/s); assert.ok(end.includes(`呢個係防騙練習電話。對方係扮嘅。${call.afterwards.yue}`), 'said out loud too'); assert.ok(end.includes(call.afterwards.yue), call.id); }
    await tap('home'); await tap('pick-' + i); await tap('start'); await tap('answer'); await seen(); await tap('stop');
    assert.equal((await seen()).includes(call.afterwards.yue), !call.genuine, `${call.id}: stopping halfway must also say what was not true`);
    await tap('home');
  }
  assert.equal(starts.size, 1, 'every call starts with the same words, so the start gives no clue');
  await close();
});

test('a surprise call gives no clue, and every call comes once before one comes again', async () => {
  const { page, close } = await open();
  const { screens, clues, order } = await page.evaluate(() => {
    const find = a => document.querySelector(`#screen [data-a="${a}"]`), tap = a => find(a).click(), screens = new Set(), clues = [], order = [];
    const look = () => { screens.add(document.querySelector('#screen').innerHTML); if (document.querySelector('#rail .worn')) clues.push('the wardrobe shows who is calling'); };
    for (let i = 0; i < 32; i++) {
      tap('surprise'); look(); tap('start'); look(); tap('answer'); order.push(document.querySelector('.say [lang=zh-HK]').textContent);
      // Every other time, go all the way to the end, where the button offers another surprise
      if (i % 2) { tap('hangup'); find('result')?.click(); tap('signs'); while (find('next')) tap('next'); find('line')?.click(); find('news')?.click(); if (!find('surprise')) clues.push('the end should offer another surprise call'); }
      else { tap('stop'); tap('home'); }
    }
    return { screens: screens.size, clues: [...new Set(clues)], order };
  });
  assert.equal(screens, 2, 'the start and the ringing must look the same for every call'); assert.deepEqual(clues, []);
  const names = order.map(line => calls.findIndex(c => c.turns[0].caller.yue.replaceAll('|', '') === line));
  for (let i = 0; i < 32; i += calls.length) assert.equal(new Set(names.slice(i, i + calls.length)).size, calls.length, `round ${i / calls.length + 1}: ${names}`);
  assert.ok(names.every((n, i) => n !== names[i - 1]), `the same call came twice in a row: ${names}`);
  await close();
});

// ---------- Everything on the same track: the phone, the wardrobe, the voice, the words and the mouth ----------
test('only the costume that he wears on the phone right now is missing from the wardrobe', async () => {
  const { page, errors, close } = await open();
  const wrong = await page.evaluate(calls => {
    const wrong = [], find = a => document.querySelector(`#screen [data-a="${a}"]`), tap = a => find(a).click();
    const look = (when, costume) => { const missing = [...document.querySelectorAll('#rail .worn')].map(b => b.dataset.costume).join(); if (missing !== (costume ?? '')) wrong.push(`${when}: "${missing}" is missing, not "${costume ?? ''}"`); };
    const hangs = name => document.querySelector(`#rail [data-costume="${name}"]`) ? name : undefined;   // a genuine caller has nothing on this rail
    for (const [n, call] of calls.entries()) {
      tap('pick-' + n); look(`${call.id}, start`); tap('start'); look(`${call.id}, ringing`); tap('answer');
      let costume = call.costume;
      call.turns.forEach((turn, i) => { costume = turn.costume ?? costume; look(`${call.id}, line ${i + 1}`, hangs(costume)); tap(i < call.turns.length - 1 ? 'reply-0' : 'hangup'); });
      look(`${call.id}, the call is over`, call.genuine ? undefined : costume);
      if (find('result')) { tap('result'); look(`${call.id}, result`); tap('unmask'); look(`${call.id}, dressed again`, costume); }
      tap('signs'); look(`${call.id}, signs`); tap('home');
    }
    return wrong;
  }, calls);
  assert.deepEqual(wrong, []); assert.deepEqual(errors, []);
  await close();
});

test('the words light up in time with a recording, and the costume comes off when the voice says that he was pretending', async () => {
  const parcel = calls.findIndex(c => c.id === 'parcel');
  const { page, close } = await open({}, { setup: () => {   // a pretend player whose clock we move by hand
    window.players = []; window.Audio = function () { const a = { paused: true, ended: false, currentTime: 0, pause() { a.paused = true; }, async play() { Object.assign(a, { paused: false, ended: false, currentTime: 0 }); window.playing = a; setTimeout(() => a.onplaying?.()); } }; window.players.push(a); return a; };
  } });
  const tap = a => page.evaluate(a => document.querySelector(`#screen [data-a="${a}"]`).click(), a), frame = () => page.waitForTimeout(60);
  const at = async second => { await page.evaluate(t => { window.playing.currentTime = t; }, second); await frame(); return page.evaluate(() => [document.querySelector('.view').classList.contains('talking'), [...document.querySelectorAll('.say .s')].map(s => s.classList.contains('now'))]); };
  const end = async () => { await page.evaluate(() => { Object.assign(window.playing, { paused: true, ended: true }); window.playing.onended(); }); await frame(); };
  const [, second] = JSON.parse(readFileSync(new URL('../voices/parcel/times.json', import.meta.url), 'utf8'))['1'];
  await tap('pick-' + parcel); await tap('start'); await tap('answer'); await frame();
  assert.deepEqual(await at(0.1), [true, [true, false]]); assert.deepEqual(await at(second - .1), [true, [true, false]]); assert.deepEqual(await at(second + .1), [true, [false, true]]);
  await page.evaluate(() => { window.playing.paused = true; }); await frame();
  assert.equal(await page.evaluate(() => document.querySelector('.view').classList.contains('talking')), false, 'if the sound stops, the mouth stops');
  await tap('hear'); await frame(); assert.deepEqual(await at(0.1), [true, [true, false]]);
  await end(); assert.deepEqual(await page.evaluate(() => [document.querySelector('.view').classList.contains('talking'), document.querySelectorAll('.say .now').length]), [false, 0]);
  await tap('hangup'); await frame();
  const dressed = () => page.evaluate(() => !document.querySelector('.view .ava').classList.contains('off'));
  await page.waitForTimeout(1300); assert.equal(await dressed(), true, 'he is still dressed while the voice says what this was');
  await end(); assert.equal(await dressed(), false, 'the second sentence says that he was pretending');
  await close();
});

test('without sound, the costume comes off by itself', async () => {
  const { page, close } = await open(); await page.click('#voice');
  await page.evaluate(() => { for (const a of ['pick-0', 'start', 'answer', 'hangup']) document.querySelector(`#screen [data-a="${a}"]`).click(); });
  await page.waitForSelector('.v-reveal .ava.off', { timeout: 2500 });
  await close();
});

test('the bell and the drawing ring together, also after coming back to the page', async () => {
  const { page, close } = await open({}, { setup: () => { window.bells = []; const real = window.setInterval; window.setInterval = (f, ms, ...rest) => { if (ms > 1000) window.bells.push([ms, performance.now()]); return real(f, ms, ...rest); }; } });
  const together = () => page.evaluate(async () => {
    await new Promise(requestAnimationFrame); const [moving] = document.querySelector('.face').getAnimations(), { duration, iterations } = moving.effect.getTiming(), [every, since] = window.bells.at(-1);
    return { duration, iterations, every, apart: Math.abs(performance.now() - moving.currentTime - since) < 120 };
  });
  await page.evaluate(() => { for (const a of ['pick-0', 'start']) document.querySelector(`#screen [data-a="${a}"]`).click(); });
  const right = { duration: 3000, iterations: 12, every: 3000, apart: true };
  assert.deepEqual(await together(), right); await page.waitForTimeout(400);
  await page.evaluate(() => { for (const hidden of [true, false]) { Object.defineProperty(document, 'hidden', { value: hidden, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); } });
  assert.deepEqual(await together(), right, 'after coming back'); await page.waitForTimeout(400);
  await page.click('#voice'); await page.click('#voice'); assert.deepEqual(await together(), right, 'after switching the sound on again');
  // Someone opens the toolbox on the page while it rings: the ringing stops
  await page.evaluate(() => document.querySelector('#box [data-a=beat]').click()); assert.equal(await page.locator('.v-ring').count(), 0);
  await close();
});

test('the toolbox: the key and the cards can be seen moving, and “Again” starts from the first picture', async () => {
  const { page, close } = await open();
  const seen = async (trick, part, step) => {   // how visible something becomes on its way
    await page.evaluate(([t, s]) => document.querySelector(`#box [data-trick="${t}"] ${s}`).click(), [trick, step]);
    return page.evaluate(([t, part]) => { const el = document.querySelector(`#box [data-trick="${t}"] ${part}`), a = el.getAnimations().find(a => a.animationName), { delay, duration } = a.effect.getTiming(); a.pause(); a.currentTime = delay + duration / 2; return +getComputedStyle(el).opacity; }, [trick, part]);
  };
  assert.equal(await seen('code', '.key', '.b0 [data-v=read]'), 1, 'the key flies to the lock'); assert.equal(await seen('leak', '.slip', '.b0 [data-a=beat]'), 1, 'the name cards fall out');
  const label = await page.evaluate(() => { const box = document.querySelector('#box [data-trick=caller-id]'), tap = s => box.querySelector(s).click(), first = box.querySelector('.lab').textContent; tap('.b0 [data-a=beat]'); tap('[data-v=阿仔]'); const picked = box.querySelector('.lab').textContent; tap('.b1 [data-a=beat]'); tap('.b2 [data-a=beat]'); return [first, picked, box.querySelector('.lab').textContent]; });
  assert.deepEqual(label, ['銀行', '阿仔', '銀行']);
  await close();
});

test('the lesson about AI voices: the grandson speaks, then the scammer with the same voice, and the words on the screen follow', async () => {
  const PLAYER = () => { window.played = []; window.Audio = function () { const a = { pause() {}, async play() { window.played.push(a.src); setTimeout(() => { a.onplaying?.(); setTimeout(() => a.onended?.(), 2000); }); } }; return a; }; };
  const { page, close } = await open({}, { setup: PLAYER }), box = '#box [data-trick=voice]', tap = s => page.evaluate(s => document.querySelector(s).click(), `${box} ${s}`), part = () => page.getAttribute(box, 'data-hear');
  const shown = () => page.evaluate(box => [...document.querySelectorAll(`${box} .words p`)].filter(e => getComputedStyle(e).visibility === 'visible').map(e => e.querySelector('[lang=zh-HK]').textContent), box);
  await tap('.b0 button'); await page.click('#voice'); assert.match(await page.textContent('#voice'), /聲音：關/); await page.waitForTimeout(2300); await page.evaluate(() => { window.played = []; });
  await tap('[data-a=example]'); assert.match(await page.textContent('#voice'), /聲音：開/, 'asking for an example turns the sound on');
  await page.waitForSelector(`${box}[data-hear=real]`); assert.deepEqual(await shown(), ['真孫仔：「喂，係我呀！」']);
  await page.waitForSelector(`${box}[data-hear=copy]`); assert.match((await shown()).join(), /^騙徒：「我唔小心整傷咗人/);
  await page.waitForSelector(`${box}[data-hear=end]`); assert.deepEqual(await shown(), ['AI 扮得好似，唔好淨係信對眼同對耳。']); await page.waitForTimeout(50);
  assert.deepEqual((await page.evaluate(() => window.played)).slice(-3), ['voices/ai-voice/1.mp3', 'voices/ai-voice/2.mp3', 'voices/guide/187.mp3']);
  await tap('.b1 .go'); assert.equal(await part(), null, 'the next step takes the example away'); assert.equal((await shown()).length, 1);
  await close();
});

test('a double tap goes one step, not two', async () => {
  const service = calls.findIndex(c => c.id === 'customer-service'), line = page => page.locator('.say [lang=zh-HK]').textContent(), said = t => t.yue.replaceAll('|', '');
  for (const options of [{}, { viewport: { width: 390, height: 844 } }]) {
    const { page, close } = await open(options), press = async (a, twice = true) => { await page.waitForTimeout(400); await page[twice ? 'dblclick' : 'click'](`#screen [data-a=${a}]`); };
    await press('pick-' + service); await press('start'); await press('answer'); assert.equal(await line(page), said(calls[service].turns[0].caller));
    await press('reply-0'); assert.equal(await line(page), said(calls[service].turns[1].caller), 'the second tap must not answer the next question');
    await press('hangup'); await press('result'); await press('signs'); await press('next'); await press('next'); assert.equal(await page.locator('.v-rule').count(), 1, 'the three steps must not be skipped');
    await page.waitForTimeout(400); await page.dblclick('#big'); assert.equal(await page.evaluate(() => document.documentElement.classList.contains('big')), true); await page.waitForTimeout(400); await page.click('#big');
    // Typing the same number twice still works
    await press('home', false); await press('tools', false); await press('tool-' + tricks.findIndex(t => t.id === 'remote'), false); await press('beat', false); await page.waitForTimeout(400);
    await page.dblclick('#screen .b1 [data-a=digit]'); assert.equal(await page.locator('#screen .dig').first().textContent(), '3 3');
    await close();
  }
  const { page, close } = await open({}, { url: SOCIAL });
  await page.dblclick('#facts button'); assert.equal(await page.locator('#facts button').first().getAttribute('aria-expanded'), 'true', 'a card stays open');
  await close();
});

test('the review reads every row aloud, and lights up the row that is being read', async () => {
  const { page, close } = await open({}, { url: withRecordings({}, 'none'), setup: () => {   // a voice that stops after every sentence until we go on
    window.queue = []; window.goOn = () => { const u = window.queue.shift(); u?.onstart?.(); window.last = u; return u?.text; }; window.finish = () => window.last?.onend?.();
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [{ name: 'Test', lang: 'zh-HK', localService: true }], addEventListener() {}, cancel() { window.queue = []; }, speak(u) { window.queue.push(u); } } });
  } });
  const tap = a => page.evaluate(a => document.querySelector(`#screen [data-a="${a}"]`).click(), a);
  const listen = () => page.evaluate(() => {   // [sentence, the row that is lit]
    const heard = []; while (window.queue.length) { const text = window.goOn(); heard.push([text, [...document.querySelectorAll('.loot li')].findIndex(li => li.classList.contains('now'))]); if (document.querySelectorAll('.loot .now').length > 1) heard.push('two rows are lit'); }
    window.finish(); return { heard, after: document.querySelectorAll('.loot .now').length };
  });
  const parcel = calls.findIndex(c => c.id === 'parcel');
  for (const a of ['pick-' + parcel, 'start', 'answer', 'reply-0', 'reply-0', 'hangup', 'result']) await tap(a);
  const expected = [['好嘢，停得切！', -1], ['換件衫，又係佢。', -1], ['佢攞到你兩樣嘢。', -1], ['佢知咗你屋企有咩人。', 0], ['你講咗「我個女」。', 0], ['你信咗佢。', 1], ['佢唔知你個名同身份證號碼。', 2], ['你啲錢，保住咗。', 3]];
  assert.deepEqual(await listen(), { heard: expected, after: 0 });
  await tap('hear'); assert.deepEqual((await listen()).heard, expected, 'the button reads it all again');
  await tap('rewind'); assert.deepEqual((await listen()).heard, [['你冇信佢。', 1]]);
  await tap('rewind'); assert.deepEqual((await listen()).heard, [['佢唔知你屋企有咩人。', 0], ['越早收線，佢攞到嘅越少。', -1]]);
  // Every row of every call has words that sound right, and they match the row on the screen
  for (const [i, call] of calls.entries()) for (const reply of ['reply-0', 'hangup']) {
    await tap('home'); for (const a of ['pick-' + i, 'start', 'answer']) await tap(a);
    if (reply === 'reply-0') for (const _ of call.turns) await tap(reply); else await tap(reply);
    if (!call.genuine) await tap('result');
    const { heard } = await listen(), rows = await page.evaluate(() => [...document.querySelectorAll('.loot li')].map(li => li.className)), read = new Set(heard.map(([, row]) => row).filter(row => row >= 0));
    assert.equal(read.size, rows.length, `${call.id}: every row is read`);
    if (!call.genuine) for (const [text, row] of heard) if (row >= 0 && !text.startsWith('你講咗')) assert.equal(/佢知咗|你信咗|，冇咗/.test(text), rows[row].includes('got'), `${call.id}: “${text}” does not match its row`);
    else if (row < 0) continue;
  }
  await close();
});

test('every screen that explains something can be heard again, and a sentence without a recording is said by the device', async () => {
  const url = withRecordings({ guide: { '做得好！': '1.mp3' } }, 'one');
  const { page, close } = await open({}, { url, setup: () => {
    window.said = []; window.Audio = function () { const a = { pause() {}, async play() { window.said.push('recording'); setTimeout(() => { a.onplaying?.(); a.onended?.(); }); } }; return a; };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [{ name: 'Test', lang: 'zh-HK', localService: true }], addEventListener() {}, cancel() {}, speak(u) { if (u.volume !== 0) { window.said.push(u.text); u.onstart?.(); } } } });
  } });
  const tap = async a => { await page.evaluate(a => { window.said = []; document.querySelector(`#screen [data-a="${a}"]`).click(); }, a); await page.waitForTimeout(40); return page.evaluate(() => window.said); };
  const again = {};
  for (const a of ['pick-1', 'start', 'answer', 'hangup', 'result', 'signs', 'next', 'line', 'how', 'beat']) {
    const said = await tap(a), view = await page.evaluate(() => document.querySelector('.view').className.split('v-')[1].split(' ')[0]);
    if (['ring', 'call'].includes(view)) continue;
    assert.ok(said.length, `${view} says nothing`); assert.deepEqual(await tap('hear'), said, `${view}: “Again” must say the same`); again[view] = said;
  }
  assert.deepEqual(Object.keys(again), ['consent', 'reveal', 'result', 'sign', 'rule', 'line', 'trick']);
  assert.equal(again.result[0], 'recording'); assert.equal(again.result[1], '換件衫，又係佢。', 'the device goes on where the recordings stop');
  await page.click('#voice'); assert.equal(await page.locator('.top .hear').isVisible(), false, 'no such button when the sound is off');
  await close();
});

test('the feedback form is offered after the practice, never during a call', async () => {
  const { feedback } = JSON.parse(readFileSync(new URL('../src/site.json', import.meta.url), 'utf8')); if (!feedback) return;
  const { page, close } = await open(), ask = () => page.locator('#screen .survey-link').count();
  for (const a of ['pick-0', 'start', 'answer', 'hangup', 'result', 'signs', 'next', 'line', 'news']) {
    assert.equal(await ask(), 0, `not before ${a}`); await page.evaluate(a => document.querySelector(`#screen [data-a="${a}"]`).click(), a);
  }
  for (const link of [page.locator('#screen .survey-link'), page.locator('.links a').first()]) {
    assert.equal(await link.getAttribute('href'), feedback); assert.equal(await link.getAttribute('target'), '_blank'); assert.match(await link.textContent(), /Google/, 'the words say where the link goes');
  }
  await close();
});

test('nothing moves for people who switch animation off', async () => {
  const { page, close } = await open({ reducedMotion: 'reduce' });
  const moving = await page.evaluate(() => {
    const tap = a => document.querySelector(`#screen [data-a="${a}"]`).click(); tap('pick-0'); tap('start');
    return document.getAnimations().length;
  });
  assert.equal(moving, 0);
  await close();
});

for (const url of [PAGE, SOCIAL, FAKE]) test(`no script can be added to ${url.split('/').pop()}`, async () => {
  const { page, close } = await open({}, { url });
  assert.equal(await page.evaluate(() => {   // the page's own rules must block a script that is added later
    const s = document.createElement('script'); s.textContent = 'window.hacked = true'; document.body.append(s); return window.hacked ?? false;
  }), false);
  await close();
});

for (const url of [PAGE, SOCIAL, FAKE]) test(`a copy of ${url.split('/').pop()} contacts no other website`, async () => {
  const context = await browser.newContext(), page = await context.newPage(), asked = []; page.on('request', r => asked.push(r.url()));
  await page.goto(url); await page.waitForTimeout(300);
  assert.deepEqual(asked.filter(u => !u.startsWith('file:') && !u.startsWith('data:')), []);
  await context.close();
});

test('“Fact check” still shows when English is off, because people say it in Cantonese too', async () => {
  const { page, close } = await open();
  assert.deepEqual((await page.locator('#mine b').allInnerTexts()).map(s => s.trim()), ['停：收線', '查：查證 Fact check', '問：搵人幫']);
  await close();
});

// ---------- Counting ----------
// Opens the built page at a web address. A pretend counter writes down what it is told, so these tests are never counted.
const { url: HOME, counter: COUNTER } = JSON.parse(readFileSync(new URL('../src/site.json', import.meta.url), 'utf8'));
const counting = COUNTER ? test : test.skip;
async function visit(address = HOME, { from, robot = false, blocked = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 1200, height: 820 } }), page = await context.newPage(), told = [], headers = [], other = [], errors = [], popups = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => { popups.push(d.message()); d.accept(); });
  await page.addInitScript(VOICE); if (!robot) await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
  const base = new URL('./', address);
  await context.route('**/*', async route => {
    const to = new URL(route.request().url());
    if (to.href.startsWith(base.href)) return route.fulfill({ path: fileURLToPath(new URL(`../dist/${to.pathname.slice(base.pathname.length) || 'index.html'}`, import.meta.url)) });
    if (to.origin + to.pathname !== COUNTER) { other.push(to.href); return route.abort(); }
    told.push(Object.fromEntries(to.searchParams)); headers.push(await route.request().allHeaders());
    return blocked ? route.abort() : route.fulfill({ contentType: 'image/gif', body: '' });
  });
  const go = async to => { await page.goto('about:blank'); await page.goto(to, { referer: from }); await page.waitForTimeout(150); };
  // Taps like a person, because the page ignores a second tap that comes too fast
  const tap = async (...actions) => { for (const a of actions) { await page.click(`#screen [data-a="${a}"]`); await page.waitForTimeout(400); } };
  // Waits until the counter has heard this many things. A busy computer can be slow, so a fixed wait is not enough.
  const heard = async n => { for (let i = 0; i < 100 && told.length < n; i++) await page.waitForTimeout(50); return told; };
  await go(address);
  return { page, told, heard, headers, other, errors, popups, go, tap, close: () => context.close() };
}
const parcel = calls.findIndex(c => c.id === 'parcel'), started = { p: 'started-parcel', t: 'Started: The held parcel', e: 'true', ns: 'true' }, finished = { p: 'finished-parcel', t: 'Finished: The held parcel', e: 'true', ns: 'true' };

counting('the counter hears about a visit, a started call and a finished call, and about nothing else', async () => {
  const { told, heard, headers, other, errors, tap, close } = await visit(HOME, { from: 'https://www.threads.com/' }), home = new URL(HOME).pathname;
  assert.deepEqual(await heard(1), [{ p: home, t: '防騙練習電話｜免費試接騙徒電話，廣東話長者防騙練習', r: 'https://www.threads.com/' }]);
  await tap(`pick-${parcel}`); assert.equal(told.length, 1, 'choosing a call is not counted');
  await tap('start'); assert.deepEqual((await heard(2)).slice(1), [started]);
  await tap('answer', 'reply-1', 'reply-0', 'reply-0'); assert.equal(told.length, 2, 'the replies are not counted');
  await tap('reply-0'); assert.deepEqual((await heard(3)).slice(2), [finished]);
  await tap('result', 'rewind', 'signs'); assert.equal(told.length, 3, 'what the scammer got is not counted');
  for (const h of headers) { assert.equal(h.cookie, undefined); assert.equal(h.referer, undefined); }
  assert.deepEqual([other, errors], [[], []]);
  await close();
});

counting('hanging up and not answering both finish a call, and stopping does not', async () => {
  const { page, told, heard, tap, close } = await visit(); await heard(1); told.length = 0;
  const events = async n => { await heard(n); return told.splice(0).map(t => t.p); };
  await tap(`pick-${parcel}`, 'start', 'answer', 'hangup'); assert.deepEqual(await events(2), [started.p, finished.p]);
  await tap('home', `pick-${parcel}`, 'start', 'ignore'); assert.deepEqual(await events(2), [started.p, finished.p]);
  await tap('home', `pick-${parcel}`, 'start', 'answer', 'reply-0', 'stop'); assert.deepEqual(await events(1), [started.p]);
  await close();
});

counting('the page about social engineering is counted under its own name, and coming from our own page is not a source', async () => {
  const { page, told, heard, close } = await visit(); await heard(1); told.length = 0;
  await page.click('a[href="social-engineering.html"]');
  assert.deepEqual(await heard(1), [{ p: new URL('social-engineering.html', HOME).pathname, t: '咩係社交工程？騙徒六招同 AI 扮聲｜防騙練習電話' }]);
  await page.click('a[href="index.html"]');
  assert.equal((await heard(2))[1].p, new URL(HOME).pathname, 'index.html is the same page as the front page');
  await close();
});

counting('a label on a shared link shows which post it was in, and nothing else in the address is sent', async () => {
  const { told, heard, go, close } = await visit(HOME + '?ref=threads-police&fbclid=abc123', { from: 'https://l.threads.com/' });
  assert.deepEqual(await heard(1), [{ p: new URL(HOME).pathname, t: '防騙練習電話｜免費試接騙徒電話，廣東話長者防騙練習', r: 'https://l.threads.com/', q: 'ref=threads-police' }]);
  for (const other of ['?ref=', '?ref=two%20words', '?ref=%3Cb%3E', `?ref=${'a'.repeat(41)}`, '?xref=threads', '?fbclid=abc123']) {
    told.length = 0; await go(HOME + other); assert.equal((await heard(1))[0].q, undefined, other);
  }
  told.length = 0; await go(HOME + 'social-engineering.html?fbclid=abc123&ref=LinkedIn_1'); assert.equal((await heard(1))[0].q, 'ref=LinkedIn_1');
  await close();
});

counting('people can leave themselves out, and come back', async () => {
  const { page, told, heard, popups, go, close } = await visit(HOME + '#toggle-goatcounter');
  assert.equal(popups.length, 1); assert.match(popups[0], /not counted any more/);
  await go(HOME); await go(HOME + 'social-engineering.html'); assert.deepEqual(told, []);
  await go(HOME + '#toggle-goatcounter'); assert.match(popups[1], /counted again/); assert.equal((await heard(1)).length, 1);
  await go(HOME); await heard(2); await page.evaluate(() => { location.hash = '#toggle-goatcounter'; });   // the page is already open
  for (let i = 0; i < 100 && popups.length < 3; i++) await page.waitForTimeout(50);
  assert.match(popups[2], /not counted any more/); assert.equal(told.length, 2);
  await close();
});

for (const [who, address, options] of [['a copy on another website', 'https://someone.github.io/cantonese-scam-drill/', {}], ['a test robot', HOME, { robot: true }]]) counting(`${who} is not counted`, async () => {
  const { told, other, tap, close } = await visit(address, options); await tap(`pick-${parcel}`, 'start', 'ignore');
  assert.deepEqual([told, other], [[], []]);
  await close();
});

counting('everything works when the counter is blocked, and the page can contact nobody but the counter', async () => {
  const { page, other, errors, tap, close } = await visit(HOME, { blocked: true });
  await tap(`pick-${parcel}`, 'start', 'answer', 'hangup'); assert.ok(await page.isVisible('.v-reveal'));
  assert.equal(await page.evaluate(() => fetch('https://example.com/', { mode: 'no-cors' }).then(() => 'sent', () => 'blocked')), 'blocked');
  assert.deepEqual([other, errors], [[], []]);
  await close();
});

for (const url of [PAGE, SOCIAL, FAKE]) counting(`${url.split('/').pop()} tells people that visits are counted`, async () => {
  const { page, close } = await open({}, { url }); assert.match(await page.locator('footer').innerText(), /呢個網站會數吓有幾多人嚟過/); await close();
});

// ---------- The page about social engineering ----------
for (const [width, height] of [[360, 740], [780, 720], [1360, 860]]) for (const big of [false, true]) test(`social engineering page: everything fits and every tap works, ${width} wide, ${big ? 'big' : 'normal'} text`, async () => {
  const { page, errors, close } = await open({ viewport: { width, height } }, { url: SOCIAL });
  if (big) await page.click('#big');
  for (const english of [true, false]) {
    await page.click('#english');                                               // it starts without English
    assert.deepEqual(await page.evaluate(calls => {
      const problems = [], shown = e => e.offsetParent && getComputedStyle(e).visibility === 'visible', all = s => [...document.querySelectorAll(s)];
      const fits = when => { if (document.documentElement.scrollWidth > innerWidth + 1) problems.push(`wider than the window ${when}`);
        for (const e of all('h1, h2, h3, p, small, button, .b')) if (shown(e) && e.scrollWidth > e.clientWidth + 1) problems.push(`cut off ${when}: ${e.innerText.slice(0, 30)}`); };
      fits('at the start');
      // The door: the words must match the button
      for (const way of ['person', 'computer', 'computer', 'person']) {
        document.querySelector(`#try button[data-way=${way}]`).click();
        const words = all('.says p').filter(shown); if (words.length !== 1 || !words[0].classList.contains('on-' + way)) problems.push(`"${way}" shows the wrong words`);
        if (document.querySelector('#try [aria-pressed=true]').dataset.way !== way) problems.push(`"${way}" is not marked as chosen`);
      }
      // Each card says where the detail came from, and closes again
      for (const card of all('#facts button')) { const from = card.querySelector('.from-where'); for (const open of [true, false, true]) { card.click(); if (Boolean(shown(from)) !== open) problems.push(`card "${card.innerText.slice(0, 8)}" does not ${open ? 'open' : 'close'}`); } }
      // Six moves: each one shows its own words, then what you can say, and a link to a practice call that exists
      for (const pick of all('.picks button')) {
        pick.click(); const sheet = all('.sheets > div').filter(shown); if (sheet.length !== 1 || !sheet[0].classList.contains('move')) problems.push(`"${pick.innerText}" does not show the move`);
        const his = document.querySelector('#sixscene .them').textContent;
        document.getElementById('flip').click(); const [answer, more] = all('.sheets > div').filter(shown), yours = document.querySelector('#sixscene .you').textContent.trim();
        if (more || !answer.classList.contains('answer') || !answer.innerText.replace(/\s/g, '').includes(yours) || his === yours) problems.push(`"${pick.innerText}": the picture and the words do not say the same`);
        if (!calls.includes(answer.querySelector('a').getAttribute('href').split('#call-')[1])) problems.push(`"${pick.innerText}" links to a call that does not exist`);
        fits(`at "${pick.innerText}"`);
      }
      // The same scammer is behind the voice, the face and the photo
      for (const box of all('.peek')) { box.querySelector('button').click(); if (!/又係佢/.test(box.querySelector('button').innerText)) problems.push(`${box.dataset.peek} does not open`); }
      document.querySelector('details').open = true; fits('with everything open');
      if (!shown(document.querySelector('.stays'))) problems.push('“Fact check” must always show');
      // Next round starts from the beginning again
      all('#facts button, .peek button').forEach(b => b.click()); document.querySelector('#try button').click(); document.querySelector('details').open = false;
      return problems;
    }, calls.map(c => c.id)), [], `English ${english ? 'on' : 'off'}`);
  }
  assert.deepEqual(errors, []);
  await close();
});

test('a link from a teaching page goes straight to its practice call, and still asks first', async () => {
  const { page, errors, close } = await open({}, { url: PAGE + '#call-parcel' });
  assert.match(await page.innerText('#screen'), /呢個係練習電話/);
  await page.click('[data-a=start]'); await page.click('[data-a=answer]');
  assert.match(await page.innerText('#screen'), /包裹/);
  assert.deepEqual(errors, []);
  await close();
});

// A voice that stops after every sentence until we go on, and nothing is recorded
const SLOW_VOICE = () => {
  window.queue = []; window.goOn = () => { const u = window.queue.shift(); u?.onstart?.(); window.last = u; return u?.text; }; window.finish = () => window.last?.onend?.();
  window.Audio = function () { return { pause() {}, async play() { throw new Error('no recording'); } }; };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [{ name: 'Test', lang: 'zh-HK', localService: true }], addEventListener() {}, cancel() { window.queue = []; }, speak(u) { if (u.volume !== 0) window.queue.push(u); } } });
};
const reading = page => page.evaluate(() => ({ lit: document.querySelectorAll('.now').length, stop: !document.getElementById('stop').hidden, left: window.queue.length, on: document.querySelectorAll('.listen[data-on]').length }));
const QUIET = { lit: 0, stop: false, left: 0, on: 0 };
for (const [width, height, big] of [[1360, 860], [390, 844], [390, 844, true], [360, 640]]) test(`social engineering page: it reads itself aloud, and what is read is lit and in view, ${width} x ${height}${big ? ', big text' : ''}`, async () => {
  const { page, errors, close } = await open({ viewport: { width, height }, reducedMotion: 'reduce' }, { url: SOCIAL, setup: SLOW_VOICE });
  if (big) await page.click('#big');
  // Someone has already opened things: the reading starts with everything closed again
  await page.evaluate(() => document.querySelectorAll('#facts button, .peek button').forEach(b => b.click()));
  await page.click('.listen[data-read=all]'); await page.waitForTimeout(50);
  const heard = [];
  while ((await reading(page)).left) heard.push(await page.evaluate(() => {
    const text = window.goOn(), lit = [...document.querySelectorAll('.now')], words = lit.map(e => e.innerText.replace(/\s+/g, ' ')).join(''), last = lit.at(-1).getBoundingClientRect();
    return { text, words, inView: lit[0].getBoundingClientRect().top >= 0 && last.bottom <= document.getElementById('stop').getBoundingClientRect().top, door: document.getElementById('try').dataset.way, cards: document.querySelectorAll('#facts [aria-expanded=true]').length, behind: [...document.querySelectorAll('.peek.open')].map(b => b.dataset.peek).join() };
  }));
  await page.evaluate(() => window.finish()); assert.deepEqual(await reading(page), QUIET, 'at the end nothing is lit');
  assert.deepEqual(heard.filter(h => !h.inView).map(h => h.text), [], 'these were out of view, or under the stop button');
  const when = start => { const h = heard.find(h => h.text.startsWith(start)); assert.ok(h, `“${start}” is not read`); return h; };
  assert.equal(heard[0].text, '咩係社交工程？'); assert.equal(heard.at(-1).text, '而家試吓接個電話。'); assert.equal(new Set(heard.map(h => h.text)).size, heard.length, 'nothing is said twice');
  // The pictures move at the right words
  assert.deepEqual(['攻擊電腦', '呃你開門', '佢扮速遞'].map(s => when(s).door), ['computer', 'computer', 'person']);
  assert.deepEqual(['佢講得出', '佢知道你個名', '佢知道你身份證', '佢知道你去咗', '佢知道你有個孫'].map(s => when(s).cards), [0, 1, 2, 3, 4]);
  assert.deepEqual(['換把聲', '二零二六年，有人', '警方懷疑', '二零二四年', '條片係用', '以前話', '而家 AI 畫'].map(s => when(s).behind), ['', '', 'voice', 'voice', 'voice,face', 'voice,face', 'voice,face,photo']);
  // It says what is written: the lit words and the spoken words are the same, apart from the numbers and the small words in between
  for (const start of ['即係呃人', '騙徒嘅目標', '所以，最緊要', '警方懷疑', 'AI 扮得好似', '把聲啱', '真係屋企人', '打返佢平時', '今晚就同', '下次「屋企人」']) assert.equal(when(start).words.replace(/([^。！？])$/, '$1。'), when(start).text);
  // Every sentence that is shown is read, except the ones that only tell people to tap
  assert.deepEqual(await page.evaluate(heard => [...document.querySelectorAll('main .s:not(.picks *)')].map(s => s.textContent).filter(s => !heard.some(h => h.words.includes(s.replace(/\s+/g, ' ')))), heard), ['大約四分鐘，圖會跟住郁。', '呢個瀏覽器讀唔到廣東話，請睇字。', '撳吓睇吓。', '逐張撳開睇吓。', '逐招撳嚟睇吓。']);
  assert.deepEqual(errors, []);
  await close();
});

test('social engineering page: the reading can be stopped, one part can be heard alone, and a tap reads what appears', async () => {
  const { page, close } = await open({}, { url: SOCIAL, setup: SLOW_VOICE }), start = async part => { await page.waitForTimeout(400); await page.click(`.listen[data-read=${part}]`); await page.waitForTimeout(50); return page.evaluate(() => window.goOn()); };
  const all = async () => { await page.waitForTimeout(50); const said = []; for (let text; (text = await page.evaluate(() => window.goOn()));) said.push(text); return said; };
  const stops = { 'the stop button': () => page.click('#stop'), 'the same button': () => page.click('.listen[data-on]'), Escape: () => page.keyboard.press('Escape'), 'another tab': () => page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }) };
  for (const [way, stop] of Object.entries(stops)) {
    assert.equal(await start('all'), '咩係社交工程？'); assert.deepEqual(await reading(page), { lit: 1, stop: true, left: 68, on: 1 }); await page.waitForTimeout(400);
    await stop(); assert.deepEqual(await reading(page), QUIET, `${way} stops it`);
  }
  // Someone scrolls by hand: the page stays there until the next part starts
  assert.equal(await start('all'), '咩係社交工程？'); const where = () => page.evaluate(() => Math.round(scrollY)), next = async () => { const text = await page.evaluate(() => window.goOn()); await page.waitForTimeout(700); return text; };
  await page.evaluate(() => { scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }); dispatchEvent(new WheelEvent('wheel')); }); const bottom = await where();
  for (let text = ''; !text.startsWith('佢講得出');) { assert.equal(await where(), bottom, `the page moved at “${text}”`); text = await next(); }
  assert.ok(await where() < bottom, 'the next part comes into view again'); await page.keyboard.press('Escape');
  // One part
  assert.equal(await start('todo'), '唔使識分真假，記住停、查、問。'); const todo = await all(); assert.equal(todo[0], '第一步，停，即係收線。'); assert.equal(todo.at(-1), '下次「屋企人」急住要錢，問佢暗號先。'); await page.keyboard.press('Escape');
  // A tap
  const tap = async (selector, n = 0) => { await page.evaluate(([s, n]) => document.querySelectorAll(s)[n].click(), [selector, n]); return all(); };
  assert.deepEqual(await tap('#facts button', 2), ['佢知道你去咗邊度玩，因為你自己放咗啲相上網。']); assert.equal((await reading(page)).stop, false, 'one sentence needs no stop button');
  assert.deepEqual(await tap('#facts button', 2), [], 'closing a card says nothing'); assert.deepEqual(await reading(page), QUIET);
  assert.deepEqual(await tap('#try .b[data-way=person]'), ['呃你開門，就易好多。', '佢扮速遞，笑住拍門，你就自己開門畀佢。']);
  assert.deepEqual(await tap('[data-peek=face] button'), ['又係佢！', '二零二四年，有職員同「老細」開視像會議，過咗大約兩億。', '條片係用 AI 整嘅，叫做 deepfake。']);
  // Sound off: taps are silent, but someone who asks to hear the page hears it
  await page.keyboard.press('Escape'); await page.click('#voice'); assert.deepEqual(await tap('#facts button', 0), []); assert.match(await page.textContent('#voice'), /聲音：關/);
  assert.equal(await start('all'), '咩係社交工程？'); assert.match(await page.textContent('#voice'), /聲音：開/);
  await page.click('#voice'); assert.deepEqual(await reading(page), QUIET, 'switching the sound off stops it');
  await close();
});

test('social engineering page: a recording plays with a pause before each step, and a browser without any voice says so', async () => {
  const PLAYER = () => { window.played = []; window.Audio = function () { const a = { pause() {}, async play() { window.played.push([a.src, performance.now()]); setTimeout(() => { a.onplaying?.(); setTimeout(() => a.onended?.(), 5); }); } }; return a; }; };
  const { page, close } = await open({}, { url: SOCIAL, setup: PLAYER });
  const files = Object.entries(JSON.parse(readFileSync(new URL('../voices/guide/lines.json', import.meta.url), 'utf8'))), name = file => files.find(([, f]) => 'voices/guide/' + f === file)?.[0];
  if (files.some(([sentence]) => sentence === '第一步，停，即係收線。')) {
    await page.click('.listen[data-read=todo]'); await page.waitForFunction(() => window.played.length === 10, null, { timeout: 8000 });
    const played = await page.evaluate(() => window.played), waits = Object.fromEntries(played.map(([file, at], i) => [name(file), i ? at - played[i - 1][1] : 0]));
    assert.ok(waits['第一步，停，即係收線。'] >= 240, 'a pause before a step'); assert.ok(waits['把聲啱、個樣啱，都可以收線。'] < 200, 'no pause inside a step');
  }
  await close();
  const silent = await open({}, { url: SOCIAL, setup: () => { window.Audio = function () { return { pause() {}, async play() { throw new Error('no file'); } }; }; Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [], addEventListener() {}, cancel() {}, speak() {} } }); } });
  assert.equal(await silent.page.locator('#vmsg').isVisible(), false); await silent.page.click('.listen[data-read=all]'); await silent.page.waitForSelector('#vmsg:visible');
  assert.deepEqual(await silent.page.evaluate(() => [document.querySelectorAll('.now').length, document.getElementById('stop').hidden]), [0, true]);
  await silent.close();
});

test('social engineering page: the door closes before he pushes against it, and the AI label comes after the reveal', async () => {
  const { page, close } = await open({}, { url: SOCIAL }), way = w => page.click(`#try button[data-way=${w}]`), pushes = () => page.evaluate(() => document.querySelector('#try').classList.contains('push'));
  await way('person'); await page.waitForTimeout(300); await way('computer'); await way('computer'); await page.waitForTimeout(100); assert.equal(await pushes(), false, 'also after a double tap');
  await page.waitForSelector('#try.push', { timeout: 3000 }); await way('person'); assert.equal(await pushes(), false);
  assert.ok(await page.evaluate(() => { const box = document.querySelector('.peek'), stamp = box.querySelector('.stamp'); box.querySelector('button').click(); const [a] = stamp.getAnimations(); return a && a.effect.getTiming().delay >= 400; }));
  await close();
});

test('search engines: each page has one official address, its own title and description, and is in the list of pages', () => {
  const dist = file => readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8'), { url, searchKey } = JSON.parse(readFileSync(new URL('../src/site.json', import.meta.url), 'utf8')), seen = new Set();
  for (const file of ['', 'social-engineering.html', 'fake-websites.html']) {
    const page = dist(file || 'index.html'), one = pattern => { const all = [...page.matchAll(pattern)]; assert.equal(all.length, 1, `${file}: ${pattern}`); return all[0][1]; };
    assert.equal(one(/<link rel="canonical" href="([^"]+)">/g), url + file); assert.ok(dist('sitemap.xml').includes(`<loc>${url + file}</loc>`));
    const title = one(/<title>([^<]+)<\/title>/g), description = one(/<meta name="description" content="([^"]+)">/g); assert.ok(title.length <= 32 && description.length >= 40 && description.length <= 90, `${title} (${title.length}), ${description.length}`);
    for (const text of [title, description]) { assert.ok(!seen.has(text)); seen.add(text); }
    const about = JSON.parse(one(/<script type="application\/ld\+json">([^<]+)<\/script>/g)); assert.equal(about['@context'], 'https://schema.org'); assert.doesNotMatch(JSON.stringify(about), /Lam|@gmail|@e\.ntu/, 'only “John” in public');
  }
  assert.equal(dist(searchKey + '.txt'), searchKey); assert.match(dist('robots.txt'), /Sitemap: .+sitemap\.xml/); assert.match(dist('record.html'), /name="robots" content="noindex"/);
});

test('both pages say who made them, with a link to LinkedIn and to the code', async () => {
  const { linkedin, repo } = JSON.parse(readFileSync(new URL('../src/site.json', import.meta.url), 'utf8'));
  for (const url of [PAGE, SOCIAL, FAKE]) {
    const { page, close } = await open({}, { url });
    for (const [href, name] of [[linkedin, 'LinkedIn'], [repo, 'GitHub']]) { const link = page.locator(`.about .links a[href="${href}"]`); assert.equal(await link.isVisible(), true, `${name} on ${url.split('/').pop()}`); assert.match(await link.textContent(), new RegExp(name)); }
    await close();
  }
});

test('both pages lead to each other, and to official sources', async () => {
  const { page, close } = await open(); await page.click('.named a.go'); assert.equal(page.url(), SOCIAL);
  const links = await page.locator('a').evaluateAll(all => all.map(a => ({ href: a.getAttribute('href'), blank: a.target === '_blank' })));
  for (const { href, blank } of links) assert.ok(blank ? href.startsWith('https://') : /^(index\.html(#[\w-]+)?|fake-websites\.html)$/.test(href), href);
  assert.ok(links.filter(l => l.blank).length >= 7);
  await page.click('.end-links .go'); assert.equal(page.url(), PAGE);
  await close();
});

// ---------- The page about fake websites ----------
for (const [width, height] of [[320, 640], [390, 844], [780, 720], [1366, 768]]) for (const big of [false, true]) test(`fake website page: everything fits and every tap works, ${width} wide, ${big ? 'big' : 'normal'} text`, async () => {
  const { page, errors, close } = await open({ viewport: { width, height } }, { url: FAKE });
  if (big) await page.click('#big');
  for (const english of [true, false]) {
    await page.click('#english');
    assert.deepEqual(await page.evaluate(() => {
      const problems = [], $ = id => document.getElementById(id), shown = e => e.offsetParent && getComputedStyle(e).visibility === 'visible', all = s => [...document.querySelectorAll(s)];
      const fits = when => { if (document.documentElement.scrollWidth > innerWidth + 1) problems.push(`wider than the window ${when}`);
        for (const e of all('h1, h2, h3, p:not(.only), small, button, .b, code')) if (shown(e) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') problems.push(`cut off ${when}: ${e.innerText.slice(0, 30)}`); };
      fits('at the start');
      for (const on of [true, false, true, false]) { $('copybtn').click(); if (('copied' in $('copy').dataset) !== on || all('#copy .says p').filter(shown).length !== 1) problems.push('the copy does not follow the button'); }
      // The lesson about the address: five steps forwards, one back, and round again
      for (const n of [2, 3, 4, 5, 1]) { $('lessonnext').click(); if (all('.panes > div').filter(shown).length !== 1 || $('lesson').dataset.at !== String(n) || !$('lessoncount').innerText.includes(n)) problems.push(`the lesson does not go to step ${n}`); fits(`in step ${n}`); }
      if (!$('lessonback').disabled) problems.push('there is nothing before step 1'); $('lessonnext').click(); $('lessonback').click(); if ($('lesson').dataset.at !== '1') problems.push('the lesson does not go back');
      // The message, and then three signs: two found by hand, one with a hint
      $('link').click(); if ($('phone').dataset.at !== 'web') problems.push('the link does nothing'); fits('on the fake website');
      const got = () => all('#found .got').length;
      for (const [i, press] of [() => all('.clue')[2].click(), () => all('.clue')[2].click(), () => all('.clue')[0].click(), () => $('help').click()].entries()) { press(); if (got() !== [1, 1, 2, 3][i]) problems.push(`after tap ${i + 1}, ${got()} signs are found`); }
      if (!shown($('truth'))) problems.push('what banks never do must show at the end'); fits('with the three signs');
      $('help').click(); if ($('phone').dataset.at !== 'sms' || got()) problems.push('it does not start again');
      // The game
      for (let round = 0; round < 5; round++) { const was = document.querySelector('.game code').innerText; document.querySelector(`[data-do=${round % 2 ? 'real' : 'fake'}]`).click(); if (!document.querySelector('.game .why') || document.querySelector('.game code').innerText !== was) problems.push(`round ${round + 1} does not say why`); fits(`in round ${round + 1}`); document.querySelector('[data-do=next]').click(); }
      if (!/5/.test(document.querySelector('.verdict-end').innerText)) problems.push('the game does not end with a score'); fits('at the end of the game');
      document.querySelector('[data-do=restart]').click();
      return problems;
    }), [], `English ${english ? 'on' : 'off'}`);
  }
  assert.deepEqual(errors, []);
  await close();
});

test('fake website page: nobody can type a password there, and no fake address is a link', async () => {
  const { page, close } = await open({}, { url: FAKE });
  assert.equal(await page.locator('input, textarea, select, form, [contenteditable], iframe').count(), 0);
  const links = await page.locator('a').evaluateAll(all => all.map(a => a.getAttribute('href')));
  for (const href of links) assert.doesNotMatch(href, /adcc18222|goodluck|g00dluck|hk--|my--/);
  const invented = [...new Set((await page.content()).match(/\b[a-z0-9-]+--[a-z0-9-]+\.com/g))]; assert.ok(invented.length >= 2);
  for (const name of invented) assert.match(name, /^[a-z0-9]{2}--/, `${name} could be bought by someone. Put the two hyphens in the third and fourth place.`);
  await close();
});

for (const [width, height, big] of [[1366, 768], [390, 844], [390, 844, true], [360, 640]]) test(`fake website page: it reads itself aloud, and what is read is lit and in view, ${width} x ${height}${big ? ', big text' : ''}`, async () => {
  const { page, errors, close } = await open({ viewport: { width, height }, reducedMotion: 'reduce' }, { url: FAKE, setup: SLOW_VOICE });
  if (big) await page.click('#big');
  await page.evaluate(() => { document.getElementById('copybtn').click(); document.getElementById('link').click(); document.querySelectorAll('.clue').forEach(c => c.click()); }); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  await page.click('.listen[data-read=all]'); await page.waitForTimeout(50);
  const heard = [];
  while ((await reading(page)).left) heard.push(await page.evaluate(() => {
    const text = window.goOn(), lit = [...document.querySelectorAll('.now')], last = lit.at(-1).getBoundingClientRect(), shown = lit.every(e => getComputedStyle(e).visibility === 'visible');
    return { text, words: lit.map(e => e.innerText.replace(/\s+/g, ' ')).join(''), inView: shown && lit[0].getBoundingClientRect().top >= 0 && last.bottom <= document.getElementById('stop').getBoundingClientRect().top, copied: 'copied' in document.getElementById('copy').dataset, lesson: document.getElementById('lesson').dataset.at, at: document.getElementById('phone').dataset.at, found: document.querySelectorAll('#found .got').length };
  }));
  await page.evaluate(() => window.finish()); assert.deepEqual(await reading(page), QUIET, 'at the end nothing is lit');
  assert.deepEqual(heard.filter(h => !h.inView).map(h => h.text), [], 'these were out of view, or under the stop button');
  assert.equal(new Set(heard.map(h => h.text)).size, heard.length, 'nothing is said twice');
  const when = start => { const h = heard.find(h => h.text.startsWith(start)); assert.ok(h, `“${start}” is not read`); return h; };
  assert.deepEqual(['左邊係', '騙徒整到'].map(s => when(s).copied), [false, true]);
  assert.deepEqual(['網址，即係', '搵第一條', '貼住斜線前面嗰個名，先', '再前面', '最後，同你', '睇唔明'].map(s => when(s).lesson), ['1', '2', '3', '4', '5', '5']);
  assert.deepEqual(['你個戶口有問題', '撳咗條連結', '第一，', '第二，', '第三，', '記住，銀行'].map(s => [when(s).at, when(s).found]), [['sms', 0], ['web', 0], ['web', 1], ['web', 2], ['web', 3], ['web', 3]]);
  assert.deepEqual(errors, []);
  await close();
});

// ---------- Cantonese first ----------
test('both pages start in Cantonese, whatever an old visit saved, and English comes with one tap or with ?english', async () => {
  for (const url of [PAGE, SOCIAL, FAKE]) {
    const shown = page => page.evaluate(() => [...document.querySelectorAll('[lang=en]:not(.stays)')].filter(e => e.offsetParent).length);
    const { page, errors, close } = await open({}, { url });
    await page.evaluate(() => localStorage.setItem('scam-drill', '{"voice":false,"english":true,"big":false}')); await page.reload();   // what a visit in 2026 left behind
    assert.equal(await shown(page), 0, 'no English at the start'); assert.match(await page.textContent('#voice'), /聲音：關/, 'the other settings stay');
    await page.click('#english'); assert.ok(await shown(page) > 20); await page.reload(); assert.ok(await shown(page) > 20, 'the choice is remembered');
    await page.click('#english'); await page.reload(); assert.equal(await shown(page), 0);
    await page.goto(url + '?english'); assert.ok(await shown(page) > 20); assert.deepEqual(errors, []); await close();
  }
});

// ---------- Words stay where they belong ----------
// No line starts with a comma or a full stop, and no words come out of their button. Runs inside the page.
function untidy() {
  const problems = new Set(), all = selector => document.querySelectorAll(selector), box = node => { const r = document.createRange(); r.selectNodeContents(node); return r.getBoundingClientRect(); };
  const text = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let before = null;
  for (let node; (node = text.nextNode());) {
    if (!node.parentElement.offsetParent || node.parentElement.closest('svg')) continue;
    const block = node.parentElement.closest('p, li, h1, h2, h3, button, blockquote, .stack') ?? node.parentElement;
    [...node.data].forEach((letter, i) => {
      if (!letter.trim()) return;
      const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); const { top, width } = r.getBoundingClientRect(); if (!width) return;
      if ('，。！？、：」'.includes(letter) && before?.block === block && top > before.top + 8) problems.add(`a line starts with ${letter}: ${block.innerText.slice(0, 40)}`);
      before = { block, top };
    });
  }
  for (const button of all('button')) {
    if (!button.offsetParent) continue;
    const edge = button.getBoundingClientRect(), words = [...button.querySelectorAll('[lang]')].map(box).filter(b => b.width);
    if (words.some(b => b.bottom > edge.bottom || b.top < edge.top || b.right > edge.right || b.left < edge.left)) problems.add(`words come out of "${button.innerText.replace(/\s+/g, ' ')}"`);
  }
  return [...problems];
}
test('lines never start with a comma or a full stop, and words stay inside their buttons', async () => {
  for (const [width, height] of [[320, 568], [360, 740], [390, 844], [768, 1024], [1200, 1000]]) for (const big of [false, true]) {
    const { page, close } = await open({ viewport: { width, height } }), where = `${width}x${height}${big ? ', big text' : ''}`;
    const tidy = async what => assert.deepEqual(await page.evaluate(untidy), [], `${what}, ${where}`), tap = action => page.evaluate(a => document.querySelector(`#screen [data-a="${a}"]`).click(), action);
    if (big) await page.click('#big'); await tidy('the list of calls');
    const calls = await page.locator('#screen [data-a^="pick-"]').evaluateAll(all => all.map(b => b.dataset.a));
    for (const call of calls) {
      await tap(call); await tap('start'); await tap('answer'); await tidy(`${call}, first line`);
      for (let turn = 2; await page.locator('#screen [data-a="reply-1"]').count(); turn++) { await tap('reply-1'); await tidy(`${call}, line ${turn}`); }
      await page.reload(); await page.waitForSelector('#screen [data-a^="pick-"]');
    }
    await page.goto(SOCIAL); await tidy('the page about social engineering');
    await page.goto(FAKE); await tidy('the page about fake websites'); await page.evaluate(() => { document.getElementById('copybtn').click(); document.getElementById('link').click(); document.querySelectorAll('.clue').forEach(c => c.click()); document.querySelector('[data-do=fake]').click(); }); await tidy('the page about fake websites, with everything found'); await close();
  }
});

// ---------- What a review with fresh eyes found ----------
test('“Hang up” and “Answer” are in the window on small phones, also with big text', async () => {
  for (const [width, height] of [[360, 640], [390, 664], [375, 553], [320, 568]]) for (const big of ['', '?big']) {
    const { page, close } = await open({ viewport: { width, height }, reducedMotion: 'reduce' }, { url: PAGE + big });
    const tap = action => page.evaluate(a => document.querySelector(`#screen [data-a="${a}"]`).click(), action), inWindow = action => page.evaluate(a => { const { top, bottom } = document.querySelector(`#screen [data-a="${a}"]`).getBoundingClientRect(); return top >= 0 && bottom <= innerHeight; }, action);
    for (const [call] of calls.entries()) {
      await tap('pick-' + call); await tap('start'); await page.waitForTimeout(30); assert.ok(await inWindow('answer'), `${calls[call].id}: answer, ${width}x${height}${big}`); await tap('answer');
      do { await page.waitForTimeout(30); assert.ok(await inWindow('hangup'), `${calls[call].id}: hang up, ${width}x${height}${big}`); if (!await page.locator('#screen [data-a="reply-1"]').count()) break; await tap('reply-1'); } while (await page.locator('#screen [data-a="hangup"]').count());
      await tap('home');
    }
    await close();
  }
});
test('the Back button goes back to the list of calls, and not away from the website', async () => {
  const { page, close } = await open(), view = () => page.evaluate(() => document.querySelector('.view').className), tap = action => page.evaluate(a => document.querySelector(`#screen [data-a="${a}"]`).click(), action);
  await tap('pick-0'); await tap('start'); await tap('answer'); await page.goBack(); assert.match(await view(), /v-home/); assert.equal(page.url(), PAGE);
  await tap('pick-1'); await tap('start'); await tap('stop'); await tap('home'); await tap('pick-2'); await page.goBack(); assert.match(await view(), /v-home/, 'also the second time'); await close();
});
test('the message about a missing voice shows only when something could not be said', async () => {
  const setup = () => { Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [], addEventListener() {}, cancel() {}, speak() {} } }); window.Audio = function () { const a = { pause() {}, async play() { if (window.broken) throw 1; a.onplaying?.(); } }; return a; }; };
  const { page, close } = await open({}, { setup }), message = () => page.textContent('#vmsg'), tap = action => page.evaluate(a => document.querySelector(`#screen [data-a="${a}"]`).click(), action);
  await page.waitForTimeout(2700); for (const a of ['pick-1', 'start', 'answer']) await tap(a); assert.equal(await message(), '', 'every line has a recording');
  await page.evaluate(() => { window.broken = true; }); await tap('reply-0'); await page.waitForTimeout(50); assert.match(await message(), /請睇字/, 'the recording can’t be played'); await close();
});
test('sending it to the family: a message from a person, a link with big text, and words to copy when nothing else works', async () => {
  const { page, close } = await open({}, { setup: () => { window.sent = []; navigator.share = async what => { window.sent.push(what); }; } });
  const end = async id => { for (const a of ['pick-' + calls.findIndex(c => c.id === id), 'start', 'answer', 'hangup', ...(id === 'clinic' ? [] : ['result']), 'signs']) await page.evaluate(a => document.querySelector(`#screen [data-a="${a}"]`).click(), a); await page.evaluate(() => { let b; while ((b = document.querySelector('#screen [data-a="next"]'))) b.click(); for (const a of ['line', 'news']) document.querySelector(`#screen [data-a="${a}"]`)?.click(); }); };
  await end('parcel'); await page.click('#screen [data-a="share"]'); const [{ text, url }] = await page.evaluate(() => window.sent); assert.match(text, /^我試過/); assert.match(url, /\?big&ref=family$/);
  await page.evaluate(() => { navigator.share = undefined; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('blocked'); } } }); });
  await page.waitForTimeout(900);   // a quick second tap is ignored, because it is often a mistake
  await page.click('#screen [data-a="share"]'); assert.match(await page.textContent('#screen .copy-me'), /我試過.*https:/);
  await page.waitForTimeout(900); await page.click('#screen [data-a="home"]'); await end('clinic'); const words = await page.textContent('#screen .view'); assert.match(words, /真嘅/); assert.doesNotMatch(words, /幾有禮貌|唔妥/, 'the real call does not end with the lesson about scammers');
  await close();
});
