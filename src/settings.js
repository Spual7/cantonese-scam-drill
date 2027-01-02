// The three settings that both pages share: sound, English and big text. They are remembered in this browser.
// The website is in Cantonese. English shows only after someone taps the button, or opens a link that ends with ?english. ?big opens the page with big text.
const opts = { voice: true, english: false, big: false };
try {
  const { yueFirst, english, ...saved } = JSON.parse(localStorage.getItem('scam-drill') || '{}');
  Object.assign(opts, saved, yueFirst ? { english } : {});                          // before 2027, English was always on, so an old setting was nobody's choice
} catch { /* private window */ }
const saveOpts = () => { try { localStorage.setItem('scam-drill', JSON.stringify({ ...opts, yueFirst: true })); } catch { /* fine */ } };
if (/[?&]big\b/.test(location.search)) { opts.big = true; saveOpts(); }
if (/[?&]english\b/.test(location.search)) { opts.english = true; saveOpts(); }

// Ties a comma or a full stop to the word before it, so that no line starts with one, however narrow the screen is. (build.mjs does this for the written pages.)
const tied = html => html.replace(/([^\s|;>])([，。！？、：」]+)/g, '<span class="nb">$1$2</span>');
