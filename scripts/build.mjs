// Puts everything into one web page that also works offline: dist/index.html
// Two teaching pages are next to it: dist/social-engineering.html and dist/fake-websites.html
// Also writes the calls as data for teachers and researchers (dist/calls.json and dist/calls.csv),
// and copies the recorded voices, if there are any, to dist/voices.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadCalls, loadTricks } from './check.mjs';

const at = path => fileURLToPath(new URL('../' + path, import.meta.url));
const read = path => readFileSync(at(path), 'utf8').replaceAll('\r\n', '\n');

const { calls, problems } = loadCalls(), { tricks, problems: more } = loadTricks();
if (problems.length + more.length) { console.error([...problems, ...more].join('\n')); process.exit(1); }
const site = JSON.parse(read('src/site.json'));

// ---------- Recorded voices: voices/<call>/<turn>.wav (or .mp3), and <turn>-doubted.wav ----------
const voices = {};
for (const call of calls) {
  const folder = at(`voices/${call.id}`);
  if (!existsSync(folder)) continue;
  const wanted = call.turns.flatMap((t, i) => [`${i + 1}`, ...(t.callerIfDoubted ? [`${i + 1}-doubted`] : []), ...(t.answer ? [`${i + 1}-answer`] : [])]);
  const found = readdirSync(folder).filter(f => /\.(wav|mp3)$/.test(f) && wanted.includes(f.slice(0, -4)));
  if (found.length) voices[call.id] = found.sort();
}
// The same voice as a real caller and as a copy, for the lesson about AI voices: voices/ai-voice/1.mp3 and 2.mp3
if (existsSync(at('voices/ai-voice'))) voices['ai-voice'] = readdirSync(at('voices/ai-voice')).filter(f => /\.(wav|mp3)$/.test(f)).sort();
// voices/<call>/times.json says when each sentence starts in a recording, in seconds, so the right words light up
const times = Object.fromEntries(Object.keys(voices).filter(id => existsSync(at(`voices/${id}/times.json`))).map(id => [id, JSON.parse(read(`voices/${id}/times.json`))]));
// The voice that explains things: voices/guide/lines.json says which file holds which sentence
if (existsSync(at('voices/guide/lines.json'))) voices.guide = JSON.parse(read('voices/guide/lines.json'));

// ---------- The page ----------
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const two = t => `<span lang="zh-HK">${esc(t.yue)}</span> <span lang="en">${esc(t.en)}</span>`;
const items = list => list.map(({ name, how }) => `<li><span><b>${two(name)}</b><small>${two(how)}</small></span></li>`).join('\n      ');
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.700 4.700L19 7.500"/></svg>';
const link = (href, yue, en) => `<a class="b" href="${esc(href)}" target="_blank" rel="noopener"><span class="t">${two({ yue, en })}</span></a>`;

const font = readFileSync(at('src/fonts/atkinson-hyperlegible-next.woff2')).toString('base64');
const css = `@font-face { font-family: "Atkinson Hyperlegible Next"; font-weight: 200 800; font-display: swap; src: url(data:font/woff2;base64,${font}) format("woff2") }\n` + read('src/style.css') + read('src/art.css');
const script = names => `{\n${names.map(name => read(`src/${name}.js`)).join('\n')}}`;
const js = script(['art', 'tricks', 'taps', 'settings', 'voice', 'count', 'app']);
// Only the parts that the page needs, with < escaped so that text can never close the data block
const shown = calls.map(({ $schema, basedOn, madeFor, places, order, ...rest }) => rest);
const lessons = tricks.map(({ $schema, order, sources, ...rest }) => rest);
const safe = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const { url, counter } = site;
const data = safe({ calls: shown, tricks: lessons, voices, times, site: { url, counter, feedback: site.feedback } });
// The browser may run this exact script and nothing else, and may not contact any other site, except the counter
const csp = (code, media, counts) => `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${createHash('sha256').update(code).digest('base64')}'; style-src 'unsafe-inline'; img-src data:; font-src data:; media-src ${media};${counts && counter ? ` connect-src ${counter};` : ''} base-uri 'none'; form-action 'none'">`;
// Where there is a counter, the page says so
const counted = counter ? `<p class="fine">${two({ yue: '呢個網站會數吓有幾多人嚟過同練過，但唔會知道你係邊個，亦唔會記低你嘅答案。', en: 'This website counts how many people visit and practise. It never knows who you are, and it never saves your answers.' })}</p>` : '';
// For search engines: the one address of each page, and what the page is, in the words of schema.org
const SITE_ID = site.url + '#site', AUTHOR = { '@type': 'Person', name: 'John', url: site.linkedin };
const FREE = { inLanguage: 'yue-Hant-HK', isAccessibleForFree: true, author: AUTHOR, audience: { '@type': 'PeopleAudience', audienceType: '長者、家人、長者中心 Older people, families, elderly centres', geographicArea: { '@type': 'Place', name: 'Hong Kong' } } };
const ABOUT = {
  '': { '@graph': [{ '@type': 'WebSite', '@id': SITE_ID, url: site.url, name: '防騙練習電話', alternateName: 'Cantonese scam drill', inLanguage: ['yue-Hant-HK', 'en'], author: AUTHOR },
    { '@type': ['WebApplication', 'LearningResource'], url: site.url, name: '防騙練習電話', description: '免費試接騙徒電話，學識停、查、問。', applicationCategory: 'EducationalApplication', operatingSystem: 'Any', learningResourceType: 'Simulation', teaches: '點樣認出電話騙案同收線查證', offers: { '@type': 'Offer', price: 0, priceCurrency: 'HKD' }, isPartOf: { '@id': SITE_ID }, sameAs: site.repo, ...FREE }] },
  'social-engineering.html': { '@type': 'LearningResource', url: site.url + 'social-engineering.html', name: '咩係社交工程？', learningResourceType: 'Lesson', teaches: '騙徒六招，同 AI 點樣扮聲', isPartOf: { '@id': SITE_ID }, ...FREE },
  'fake-websites.html': { '@type': 'LearningResource', url: site.url + 'fake-websites.html', name: '睇穿假網站', learningResourceType: 'Lesson', teaches: '點樣睇網址，分真假網站', isPartOf: { '@id': SITE_ID }, ...FREE }
};
const found = file => `<link rel="canonical" href="${esc(site.url + file)}">\n<script type="application/ld+json">${safe({ '@context': 'https://schema.org', ...ABOUT[file] })}</script>\n`;
const card = (file, title, description) => found(file) + [['og:type', 'website'], ['og:url', site.url + file], ['og:title', title], ['og:description', description], ['og:image', site.url + 'card.png'], ['og:image:width', '1200'], ['og:image:height', '630'], ['og:image:alt', '騙徒衣櫃：一排制服，個個都戴住笑面面具'], ['og:locale', 'zh_HK']]
  .map(([name, value]) => `<meta property="${name}" content="${esc(value)}">`).join('\n') + '\n<meta name="twitter:card" content="summary_large_image">';
const from = groups => `<details class="from"><summary>${two({ yue: '資料來源', en: 'Where the facts come from' })}</summary><ul>\n      ${groups.map(([title, list]) => `<li><b>${two(title)}</b> ${list.map(s => `<a href="${esc(s.link)}" target="_blank" rel="noopener">${two(s.name)}</a>`).join('<br>')}</li>`).join('\n      ')}\n    </ul></details>`;
const me = link(site.linkedin, '喺 LinkedIn 搵我', 'Find me on LinkedIn') + link(site.repo, '睇原始碼', 'See the code on GitHub');
const fill = {
  '<!-- build:csp -->': csp(js, "'self'", true), '<!-- build:counted -->': counted,
  '<!-- build:card -->': card('', '防騙練習電話｜趁未遇到真騙徒，先練習一次', '聽騙徒點講，揀你會點答，再記住停、查、問。免費，手機、電腦都用得，唔使裝 App。'),
  '/* build:css */': css, '/* build:data */': data, '/* build:js */': js,
  '<!-- build:help -->': `<ol class="todo">\n      ${items(site.help)}\n    </ol>`,
  '<!-- build:sources -->': from([...calls.filter(c => c.news).map(c => [c.title, c.news.filter(n => !n.gone || n.saved).map(n => ({ name: { yue: `${n.source.yue}：${n.headline.yue}，${n.date.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1年$2月$3日')}`, en: `${n.source.en}: ${n.headline.en}, ${n.date}` }, link: n.gone ? n.saved : n.link }))]), ...tricks.map(t => [t.title, t.sources]), [{ yue: '已經中咗招', en: 'If it already happened' }, [...site.helpSources, tricks.find(t => t.id === 'remote').sources[0]]]]),
  '<!-- build:safe -->': `<ul>\n      ${items(site.safe).replaceAll('<li>', `<li>${TICK}`)}\n    </ul>`,
  '<!-- build:links -->': (site.feedback ? link(site.feedback, '畀意見（Google 問卷）', 'Give feedback (Google Form)') : '') + me
};
// Ties each comma and full stop to the word before it, so that no line starts with one (like `tied` in settings.js)
const tie = html => html.replace(/<body[^]*?(?=<script)/, body => body.replace(/>[^<]+/g, text => text.replace(/([^\s|;>])([，。！？、：」]+)/g, '<span class="nb">$1$2</span>')));
const put = (file, parts) => tie(read(file).replace(/<!-- build:(csp|card|sources|help|safe|links|counted) -->|\/\* build:(css|data|js) \*\//g, mark => parts[mark]));
const page = put('src/index.html', fill);
const teachingCss = css + read('src/teaching.css').trim();
// The page that explains social engineering
const socialJs = script(['art', 'taps', 'settings', 'voice', 'count', 'teaching', 'social-engineering']);
const social = put('src/social-engineering.html', {
  '<!-- build:csp -->': csp(socialJs, "'self'", true), '<!-- build:counted -->': counted,
  '<!-- build:card -->': card('social-engineering.html', '咩係社交工程？｜防騙練習電話', '騙徒嘅目標唔係電腦，係你。佢點解知你個名？AI 點樣扮到把聲、個樣、張相？'),
  '/* build:css */': teachingCss, '/* build:data */': safe({ voices: { guide: voices.guide }, site: { url, counter } }), '/* build:js */': socialJs, '<!-- build:links -->': me, '<!-- build:sources -->': from(site.socialSources.map(g => [g.title, g.sources]))
});
// The page about fake websites
const fakeJs = script(['art', 'taps', 'settings', 'voice', 'count', 'teaching', 'fake-websites']);
const fakeSites = put('src/fake-websites.html', {
  '<!-- build:csp -->': csp(fakeJs, "'self'", true), '<!-- build:counted -->': counted,
  '<!-- build:card -->': card('fake-websites.html', '睇穿假網站｜防騙練習電話', '假網站可以同真嘅一模一樣。試吓五個：真定假？'),
  '/* build:css */': teachingCss, '/* build:data */': safe({ voices: { guide: voices.guide }, site: { url, counter } }), '/* build:js */': fakeJs, '<!-- build:links -->': me, '<!-- build:sources -->': from(site.fakeSiteSources.map(g => [g.title, g.sources]))
});
// The page where people record a voice for the caller
const recordJs = script(['art', 'taps', 'record']);
const record = put('src/record.html', { '<!-- build:csp -->': csp(recordJs, 'blob:'), '/* build:css */': css, '/* build:data */': safe({ calls: shown }), '/* build:js */': recordJs });

// ---------- The data ----------
const rows = calls.flatMap(c => c.turns.map((t, i) => ({
  call: c.id, title_yue: c.title.yue, title_en: c.title.en, turn: i + 1, step: t.step, tactic: t.tactic,
  caller_yue: t.caller.yue, caller_en: t.caller.en, caller_if_doubted_yue: t.callerIfDoubted?.yue, caller_if_doubted_en: t.callerIfDoubted?.en, answer_yue: t.answer?.caller.yue, answer_en: t.answer?.caller.en,
  gets_yue: t.gets.yue, gets_en: t.gets.en, loss: t.loss, gave_it_away_yue: t.how?.yue, gave_it_away_en: t.how?.en,
  reply1_type: t.replies[0].type, reply1_yue: t.replies[0].yue, reply1_en: t.replies[0].en,
  reply2_type: t.replies[1].type, reply2_yue: t.replies[1].yue, reply2_en: t.replies[1].en,
  quote_yue: t.lesson.quote.yue, quote_en: t.lesson.quote.en, sign_yue: t.lesson.sign.yue, sign_en: t.lesson.sign.en,
  why_yue: t.lesson.why.yue, why_en: t.lesson.why.en, do_yue: t.lesson.do.yue, do_en: t.lesson.do.en,
  made_for: c.madeFor.join('; '), places: c.places.join('; '), based_on: c.basedOn.type, source_note: c.basedOn.note, source_link: c.basedOn.link })));
const cell = value => `"${String(value ?? '').replaceAll('|', '').replaceAll('"', '""')}"`;
const csv = '\ufeff' + [Object.keys(rows[0]), ...rows.map(Object.values)].map(row => row.map(cell).join(',')).join('\r\n') + '\r\n';
const clean = JSON.stringify(calls.map(({ $schema, ...rest }) => rest), (key, value) => typeof value === 'string' && key === 'yue' ? value.replaceAll('|', '') : value, 2);

rmSync(at('dist'), { recursive: true, force: true });
mkdirSync(at('dist'), { recursive: true });
writeFileSync(at('dist/index.html'), page);
writeFileSync(at('dist/social-engineering.html'), social);
writeFileSync(at('dist/fake-websites.html'), fakeSites);
writeFileSync(at('dist/record.html'), record);
writeFileSync(at('dist/calls.json'), clean + '\n');
writeFileSync(at('dist/calls.csv'), csv);
// The list of pages for search engines. robots.txt only counts at the top of a web address, so it starts to work with an own domain name.
writeFileSync(at('dist/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(ABOUT).map(file => `  <url><loc>${esc(site.url + file)}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(at('dist/robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}sitemap.xml\n`);
if (site.searchKey) writeFileSync(at(`dist/${site.searchKey}.txt`), site.searchKey);
if (existsSync(at('src/card.png'))) cpSync(at('src/card.png'), at('dist/card.png'));
for (const [id, files] of Object.entries(voices)) for (const file of Object.values(files)) cpSync(at(`voices/${id}/${file}`), at(`dist/voices/${id}/${file}`));
const clips = Object.values(voices).flatMap(Object.values).length;
console.log(`Built dist/index.html (${Math.round(Buffer.byteLength(page) / 1024)} KB) with ${calls.length} calls, ${tricks.length} tricks, ${clips} recorded voices and ${rows.length} lines of data.`);
