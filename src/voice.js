// The voice on both pages: a recording if there is one, or else a real Hong Kong voice of the device. Never a Mandarin one.
// A page that uses it has opts.voice (is the sound on?), VOICES (the list of recordings), talking(on, sentence), which is called when the voice starts and stops,
// and voiceless(), which is called when there is no recording and the device has no Hong Kong voice.
const sentences = s => s.match(/(?:「[^」]*」|[^。！？「])+[。！？]?/g) ?? [s];                // a quote stays in one piece

const synth = window.speechSynthesis;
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

let said = 0;
const player = new Audio(), ahead = new Audio();                                   // one player only: an iPhone lets it play on after the first tap. The other one loads the next file.
function hush() { said++; synth?.cancel(); player.onplaying = player.onended = player.onerror = null; player.pause(); talking(false); }
// Plays recordings one after another. If number i can't play, orElse(i) takes over.
// each(i) is called when sentence i starts, so that a drawing can change at the right word. rest(i) is how long to wait before sentence i, in milliseconds.
// then() is called after the last one. playing(me) is called when the sound starts, so that the page can follow it for as long as me === said.
function playClips(files, orElse, { speed = 1, each, rest, then, playing } = {}) {
  hush();
  const me = said;
  const next = i => {
    if (me !== said) return;
    const fail = () => { if (me === said) orElse(i); };
    if (!files[i]) { talking(false); return then?.(); }
    player.src = `voices/${files[i]}`; player.playbackRate = speed;
    if (files[i + 1]) { ahead.preload = 'auto'; ahead.src = `voices/${files[i + 1]}`; }
    player.onplaying = () => { if (me !== said) return; each?.(i); playing?.(me); };
    player.onended = () => { const wait = files[i + 1] && rest?.(i + 1); wait ? setTimeout(next, wait, i + 1) : next(i + 1); }; player.onerror = fail;
    player.play().catch(fail);
  };
  next(0);
}
function speak(text, options = {}) {
  const { rate = .9, man = false, live = false, device = false, each, rest, silent } = options;
  let { pitch = 1 } = options;
  // One sentence at a time: some browser voices cut off long speech
  const parts = sentences(text.replaceAll('|', '').replace(/18222/g, '一八二二二').replace(/999/g, '九九九')).map(s => s.trim());
  const clips = live || device ? [] : parts.map(part => VOICES.guide?.[part]), gap = clips.findIndex(file => !file), ready = gap < 0 ? clips.length : gap;
  if (opts.voice && ready) {
    // From the first sentence that has no recording, or can't be played, the device's own voice goes on
    const goOn = from => speak(parts.slice(from).join(''), { ...options, device: true, each: i => each?.(i + from) }), then = ready < parts.length ? () => goOn(ready) : undefined;
    playClips(clips.slice(0, ready).map(file => `guide/${file}`), goOn, { each, rest, then });
    if (then && synth) synth.speak(Object.assign(new SpeechSynthesisUtterance(' '), { volume: 0 }));   // an iPhone lets its voice speak later only if it was used during a tap
    return;
  }
  hush();
  const me = said, voice = opts.voice && findVoice(man);
  if (!voice) { if (opts.voice) voiceless(); return silent?.(); }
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
const allRecorded = text => sentences(text).every(part => VOICES.guide?.[part]);
