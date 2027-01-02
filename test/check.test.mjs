// Proves that a good call passes and that each kind of bad call is rejected.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { allLinks, verdict } from '../scripts/links.mjs';
import { checkCall, checkTrick, loadCalls, loadTricks } from '../scripts/check.mjs';

const { calls, problems } = loadCalls(), { tricks, problems: trickProblems } = loadTricks();
const good = () => structuredClone(calls.find(c => c.id === 'survey'));

test('every call in calls/ passes', () => assert.deepEqual(problems, []));
test('every trick in tricks/ passes', () => assert.deepEqual(trickProblems, []));
test('every fact on the social engineering page has a source, and the day we checked it', () => {
  for (const { title, sources } of JSON.parse(readFileSync(new URL('../src/site.json', import.meta.url), 'utf8')).socialSources) {
    assert.ok(title.yue && title.en && sources.length, title.en);
    for (const s of sources) { assert.match(s.link, /^https:\/\//); assert.match(s.checked, /^\d{4}-\d{2}-\d{2}$/); }
  }
});
test('the times of a recording match the sentences of the line, so the right words light up', () => {
  const sentences = s => s.replaceAll('|', '').match(/(?:「[^」]*」|[^。！？「])+[。！？]?/g);
  for (const call of calls) {
    const file = new URL(`../voices/${call.id}/times.json`, import.meta.url);
    if (!existsSync(file)) continue;
    for (const [line, starts] of Object.entries(JSON.parse(readFileSync(file, 'utf8')))) {
      const [turn, doubted] = line.split('-'), said = doubted === 'answer' ? call.turns[turn - 1].answer.caller : call.turns[turn - 1][doubted ? 'callerIfDoubted' : 'caller'];
      assert.equal(starts.length, sentences(said.yue).length, `${call.id}, line ${line}`);
      assert.ok(starts[0] === 0 && starts.every((at, i) => !i || at > starts[i - 1]), `${call.id}, line ${line}: the times must go up from 0`);
    }
  }
});
test('at least one call is genuine, so people do not learn to distrust everyone', () => assert.ok(calls.some(c => c.genuine)));
test('every trick that a call points to exists', () => {
  const ids = tricks.map(t => t.id);
  assert.deepEqual(calls.filter(c => c.trick && !ids.includes(c.trick)).map(c => c.id), []);
});
test('there is at least one call for each step', () => {
  const steps = new Set(calls.flatMap(c => c.turns.map(t => t.step)));
  assert.deepEqual([...steps].sort(), ['details', 'money', 'trust']);
});

test('the weekly link check knows a page that is gone from a website that only blocks robots', () => {
  const page = 'https://news.example.hk/2026/story.html';
  for (const [status, to, result] of [[200, page, 'ok'], [404, page, 'gone'], [410, page, 'gone'], [200, 'https://news.example.hk/', 'gone'], [200, 'https://news.example.hk/zh-hk/index.html', 'gone'], [403, page, 'unsure'], [503, page, 'unsure']])
    assert.equal(verdict({ status, from: page, to }), result, `${status} ${to}`);
  const links = allLinks(); for (const call of calls) for (const { link, gone } of call.news ?? []) assert.equal(links.has(link), !gone || links.has(link), link);
  assert.ok(links.size > 20);
});

const BAD = {
  'a web link': [c => { c.turns[0].caller.en = 'You get a gift voucher. See www.example.com'; }, /web address/],
  'a phone number': [c => { c.turns[0].replies[0].en = 'Ring me on 9123 4567'; }, /long number/],
  'an email address': [c => { c.turns[0].replies[0].en = 'Write to a@b.example'; }, /email|web address/],
  'code': [c => { c.turns[0].replies[0].en = '<img src=x onerror=alert(1)>'; }, /code/],
  'a real company': [c => { c.turns[0].replies[1].yue = '你係滙豐銀行？'; }, /real company/],
  'a spreadsheet formula': [c => { c.turns[0].replies[0].en = '=1+1'; }, /formula/],
  'a quote that nobody said': [c => { c.turns[0].lesson.quote.en = 'You win a car.'; }, /exact words/],
  'text that is too long for a phone': [c => { c.turns[0].lesson.sign.en = 'A very long warning sign that cannot fit on a phone'; }, /too long/],
  'a call that goes on after asking for money': [c => { c.turns[1].step = 'money'; }, /must end here/],
  'a doubt with no answer': [c => { delete c.turns[1].callerIfDoubted; }, /callerIfDoubted/],
  'a question that nobody answers before someone else takes over': [c => { c.turns[1].costume = 'officer'; }, /add "answer"/],
  'an answer where nobody asked': [c => { c.turns[1].answer = { caller: c.turns[1].caller, replies: c.turns.at(-1).replies }; }, /"answer" is only/],
  'a last turn with no way out': [c => { c.turns.at(-1).replies[1].type = 'doubts'; }, /must be "leaves"/],
  'a scam call with no real case': [c => { delete c.news; }, /add "news"/],
  'news from the future': [c => { c.news[0].date = '2099-01-01'; }, /not a day in the past/],
  'a day that does not exist': [c => { c.news[0].date = '2026-02-31'; }, /not a day in the past/],
  'a missing translation': [c => { delete c.turns[0].caller.en; }, /"en" is missing/],
  'a spelling mistake in a field': [c => { c.turns[0].tactics = 'gift'; }, /not a field we use/],
  'an unknown tactic': [c => { c.turns[0].tactic = 'magic'; }, /not one of/],
  'a genuine caller who asks for money': [c => { c.genuine = true; }, /genuine caller never asks/],
  'a scam turn that does not say what is lost': [c => { delete c.turns[0].loss; }, /add "loss"/],
  'nothing for "gets"': [c => { delete c.turns[0].gets; }, /"gets" is missing/],
  'a different file name': [c => { c.id = 'other'; }, /must match the file name/]
};
for (const [name, [spoil, expected]] of Object.entries(BAD)) test(`rejects ${name}`, () => {
  const call = good(); spoil(call);
  assert.match(checkCall(call, 'survey.json').join('\n'), expected);
});

test('rejects a trick without a source', () => {
  const trick = structuredClone(tricks[0]); trick.sources = [];
  assert.match(checkTrick(trick, tricks[0].id + '.json').join('\n'), /sources: needs 1 to 4/);
});
