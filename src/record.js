// The recording page for people who lend their voice. Nothing is sent anywhere: the recordings leave
// only when the person downloads voices.zip. Every take becomes a small WAV file that every browser can play.
const { calls } = JSON.parse(document.getElementById('data').textContent);
const $ = id => document.getElementById(id);
const esc = s => s.replaceAll('|', '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const two = (yue, en) => `<span lang="zh-HK">${esc(yue)}</span> <span lang="en">${esc(en)}</span>`;
const RATE = 16000, takes = {};   // 'parcel/3-doubted' -> Uint8Array
let current = 0, recorder, stream, playing;
document.body.insertAdjacentHTML('afterbegin', DEFS);

const linesOf = c => { let costume = c.costume; return c.turns.flatMap((t, i) => { costume = t.costume ?? costume; return [[`${i + 1}`, t.caller, costume], ...(t.callerIfDoubted ? [[`${i + 1}-doubted`, t.callerIfDoubted, costume]] : []), ...(t.answer ? [[`${i + 1}-answer`, t.answer.caller, costume]] : [])]; }); };
const total = calls.reduce((n, c) => n + linesOf(c).length, 0);

function show() {
  $('pickers').innerHTML = calls.map((c, i) => `<button class="b" data-call="${i}" aria-pressed="${i === current}"><span class="t">${two(c.title.yue, c.title.en)}</span></button>`).join('');
  $('takes').innerHTML = linesOf(calls[current]).map(([key, text, costume]) => { const id = `${calls[current].id}/${key}`; return `<div class="take ${takes[id] ? 'done' : ''}" data-id="${id}">
      <span class="ava">${figure(costume)}</span><p>${/doubted|answer/.test(key) ? `<small>${two('如果對方懷疑你', 'If the person doubted you')}</small>` : ''}${two(text.yue, text.en)}</p>
      <div class="row2"><button class="b rec" data-do="record"><span class="t">${takes[id] ? two('再錄', 'Record again') : two('錄音', 'Record')}</span></button>
        <button class="b" data-do="play" ${takes[id] ? '' : 'disabled'}><span class="t">${two('聽吓', 'Listen')}</span></button></div></div>`; }).join('');
  const done = Object.keys(takes).length;
  $('save').disabled = !done;
  $('count').innerHTML = two(`錄咗 ${done} / ${total} 句`, `${done} of ${total} lines`);
}
const note = (yue, en) => { $('note').innerHTML = yue ? two(yue, en) : ''; };

// ---------- One take: record, trim the silence, make it a standard loudness, save as WAV ----------
async function record(button, id) {
  if (recorder?.state === 'recording') return recorder.stop();
  try { stream = stream ?? await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, noiseSuppression: true, echoCancellation: false } }); }
  catch { return note('用唔到咪高峰。請喺瀏覽器批准。', 'The microphone is blocked. Please allow it in the browser.'); }
  const parts = [];
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = e => parts.push(e.data);
  recorder.onstop = async () => {
    const wav = await toWav(await new Blob(parts, { type: recorder.mimeType }).arrayBuffer());
    if (wav) { takes[id] = wav; note(''); } else note('聽唔到你把聲，請再錄。', 'No voice was heard. Please try again.');
    show();
  };
  recorder.start();
  button.querySelector('.t').innerHTML = two('停', 'Stop');
}
async function toWav(bytes) {
  const Sound = window.AudioContext || window.webkitAudioContext, decoded = await new Sound().decodeAudioData(bytes);
  const flat = new OfflineAudioContext(1, Math.ceil(decoded.duration * RATE), RATE), source = flat.createBufferSource();
  source.buffer = decoded; source.connect(flat.destination); source.start();
  const all = (await flat.startRendering()).getChannelData(0), peak = all.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  if (peak < .01) return null;
  const loud = v => Math.abs(v) > peak * .06, pad = RATE * .15;
  let from = 0, to = all.length - 1;
  while (from < to && !loud(all[from])) from++;
  while (to > from && !loud(all[to])) to--;
  const sound = all.subarray(Math.max(0, from - pad), Math.min(all.length, to + pad)), out = new DataView(new ArrayBuffer(44 + sound.length * 2));
  const word = (at, text) => [...text].forEach((c, i) => out.setUint8(at + i, c.charCodeAt()));
  word(0, 'RIFF'); out.setUint32(4, 36 + sound.length * 2, true); word(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, RATE, true); out.setUint32(28, RATE * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); word(36, 'data'); out.setUint32(40, sound.length * 2, true);
  sound.forEach((v, i) => out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v / peak * .85)) * 32767, true));
  return new Uint8Array(out.buffer);
}

// ---------- A plain zip file, written by hand so that no library is needed ----------
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc = bytes => { let c = ~0; for (const b of bytes) c = TABLE[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; };
function zip(files) {
  const parts = [], index = []; let at = 0;
  for (const [name, bytes] of files) {
    const path = new TextEncoder().encode(name), sum = crc(bytes);
    const header = (size, sign) => { const v = new DataView(new ArrayBuffer(size)); v.setUint32(0, sign, true); return v; };
    const common = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 6, 0, true); v.setUint16(o + 8, 0x5C21, true); v.setUint32(o + 10, sum, true); v.setUint32(o + 14, bytes.length, true); v.setUint32(o + 18, bytes.length, true); v.setUint16(o + 22, path.length, true); };
    const local = header(30, 0x04034B50); common(local, 4);
    const entry = header(46, 0x02014B50); entry.setUint16(4, 20, true); common(entry, 6); entry.setUint32(42, at, true);
    parts.push(local, path, bytes); index.push(entry, path); at += 30 + path.length + bytes.length;
  }
  const size = index.reduce((n, p) => n + p.byteLength, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054B50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
  return new Blob([...parts, ...index, end], { type: 'application/zip' });
}

document.addEventListener('click', event => {
  const pick = event.target.closest('[data-call]'), act = event.target.closest('[data-do]');
  if (pick && recorder?.state !== 'recording') { current = +pick.dataset.call; note(''); show(); }
  if (!act) return;
  const id = act.closest('.take').dataset.id;
  if (act.dataset.do === 'record') return record(act, id);
  playing?.pause(); playing = new Audio(URL.createObjectURL(new Blob([takes[id]], { type: 'audio/wav' }))); playing.play();
});
$('save').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(zip(Object.entries(takes).map(([id, bytes]) => [`voices/${id}.wav`, bytes]))); a.download = 'voices.zip'; a.click();
});
window.addEventListener('beforeunload', event => { if (Object.keys(takes).length) event.preventDefault(); });
show();
