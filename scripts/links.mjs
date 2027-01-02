// Opens every link that the website shows, and lists the ones that are gone. GitHub runs this every Monday (.github/workflows/links.yml).
// Run it yourself: node scripts/links.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadCalls, loadTricks } from './check.mjs';

const site = JSON.parse(readFileSync(new URL('../src/site.json', import.meta.url), 'utf8'));
export function allLinks() {
  const links = new Map(), add = (link, where) => link && links.set(link, [...(links.get(link) ?? []), where]);
  for (const call of loadCalls().calls) { add(call.basedOn.link, `calls/${call.id}.json`); for (const news of call.news ?? []) { if (!news.gone) add(news.link, `calls/${call.id}.json, news of ${news.date}`); add(news.saved, `calls/${call.id}.json, saved copy`); } }
  for (const trick of loadTricks().tricks) for (const { link } of trick.sources) add(link, `tricks/${trick.id}.json`);
  for (const [key, value] of Object.entries(site)) JSON.stringify(value, (name, v) => { if (name === 'link') add(v, `src/site.json, ${key}`); return v; });
  return links;
}

// gone: the website says that the page does not exist, or sends everyone to its front page. unsure: it did not answer, or it blocks robots, so a person must look.
export function verdict({ status, from, to }) {
  if (status === 404 || status === 410) return 'gone';
  if (status < 200 || status >= 400) return 'unsure';
  return new URL(from).pathname.length > 1 && /^(\/[a-z]{2}(-[a-z]{2})?)?(\/(index\.html?)?)?$/i.test(new URL(to).pathname) ? 'gone' : 'ok';
}
async function look(link) {
  for (let turn = 1; ; turn++) {
    try {
      const answer = await fetch(link, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; scam-drill-link-check)', accept: 'text/html,*/*', 'accept-language': 'zh-HK,zh;q=0.9,en;q=0.8' } });
      await answer.body?.cancel(); const result = verdict({ status: answer.status, from: link, to: answer.url });
      if (result === 'ok' || turn === 2) return [result, `answer ${answer.status}`];
    } catch (error) { if (turn === 2) return [/ENOTFOUND/.test(error.cause?.code) ? 'gone' : 'unsure', error.cause?.code ?? error.name]; }
    await new Promise(wait => setTimeout(wait, 3000));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const found = { ok: [], gone: [], unsure: [] };
  for (const [link, where] of allLinks()) { const [result, why] = await look(link); found[result].push(`- ${link}\n  ${where.join('; ')} (${why})`); }
  console.log(`${found.ok.length} links work.`);
  if (found.gone.length) console.log(`\n## These pages are gone\n\nFind a new link, or write \`"gone": true\` in the news story. The story stays on the website, and only the button goes.\n\n${found.gone.join('\n')}`);
  if (found.unsure.length) console.log(`\n## The robot could not check these\n\nSome websites block robots, so open them yourself once in a while.\n\n${found.unsure.join('\n')}`);
  process.exitCode = found.gone.length ? 2 : 0;   // 2: a person has something to do
}
