// Counts visits and practice calls, so that we know whether people use this. It never sends an answer.
// The count goes to GoatCounter, the only other website that the page may contact. The address is in site.json.
// Only the real website counts: a copy of this project, a file on a computer and a test send nothing.
// To leave out your own visits, open the website once with #toggle-goatcounter at the end. Open it again to be counted again.
const count = (() => {
  const { url, counter } = JSON.parse(document.getElementById('data').textContent).site, KEY = 'skipgc';   // GoatCounter's own name for this
  let skip = false;
  try {
    skip = localStorage.getItem(KEY) === 't';
    if (location.hash === '#toggle-goatcounter') {
      skip = !skip;
      if (skip) localStorage.setItem(KEY, 't'); else localStorage.removeItem(KEY);
      alert(skip ? '呢個瀏覽器唔會再計入人數。\nThis browser is not counted any more.' : '呢個瀏覽器會計返入人數。\nThis browser is counted again.');
    }
  } catch { /* private window */ }
  if (skip || !counter || navigator.webdriver || !location.href.startsWith(url)) return () => {};
  // No cookies, and no error if the counter is blocked or the internet is off
  return (path, more) => { fetch(`${counter}?${new URLSearchParams({ p: path, ...more })}`, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', keepalive: true }).catch(() => {}); };
})();
// Works too if the page is already open
addEventListener('hashchange', () => { if (location.hash === '#toggle-goatcounter') location.reload(); });
// A visit: which page, and which website the person came from. A tab in the background waits until someone looks at it.
// A link in a post can end with a label, such as ?ref=threads-police, to show which post it was in. Nothing else in the address is sent.
(function visit() {
  if (document.hidden) return document.addEventListener('visibilitychange', visit, { once: true });
  const from = document.referrer, [, label] = location.search.match(/[?&]ref=([\w-]{1,40})(?:&|$)/) || [];
  count(location.pathname.replace(/index\.html$/, ''), { t: document.title, ...(from && !from.startsWith(location.origin) ? { r: from } : {}), ...(label ? { q: `ref=${label}` } : {}) });
})();
