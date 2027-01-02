// After each new version: tells Bing and the other search engines of indexnow.org which pages to look at again. Google does not take part: it reads sitemap.xml.
import { readFileSync } from 'node:fs';
const { url, searchKey: key } = JSON.parse(readFileSync(new URL('../src/site.json', import.meta.url), 'utf8'));
const pages = ['', 'social-engineering.html', 'fake-websites.html'].map(file => url + file), keyLocation = `${url}${key}.txt`;
const there = await fetch(keyLocation);                                             // the proof that the website is ours
if (!there.ok || (await there.text()).trim() !== key) { console.log(`The key is not online yet: ${there.status}`); process.exit(1); }
const answer = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(url).host, key, keyLocation, urlList: pages }) });
console.log(answer.status, answer.statusText, pages.join(' '));
process.exit(answer.ok ? 0 : 1);
