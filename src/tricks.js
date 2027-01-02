// The scammer's toolbox: six short scenes that show how a trick works, for people who are not technical.
// The words live in tricks/*.json. The drawings live here. Each scene has three beats, and moves only when someone taps:
//   0  what you see      1  what is really happening      2  what you can do

const T = (x, y, size, text, cls = '') => `<text x="${x}" y="${y}" font-size="${size}" class="tx ${cls}">${text}</text>`;
const PHONE = (x, y, w, h, inside = '') => `<g class="o"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="var(--ink2)"/><rect x="${x + 7}" y="${y + 13}" width="${w - 14}" height="${h - 26}" rx="6" fill="var(--paper)"/></g>${inside}`;
const THIEF = (x, y, w, cls = 'who') => `<g class="${cls}"><use href="#thief" x="${x}" y="${y}" width="${w}" height="${Math.round(w * 1.11)}"/></g>`;
const FACE = (costume, x, y, w, cls) => `<g class="${cls}"><svg x="${x}" y="${y}" width="${w}" height="${Math.round(w * 1.11)}" viewBox="0 0 200 222">${figure(costume).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`;
const WAVE = (x, y, cls, heights = [16, 34, 22, 44, 28, 38, 18]) => `<g class="${cls}">${heights.map((h, i) => `<rect x="${x + i * 12}" y="${y - h / 2}" width="7" height="${h}" rx="3.500" fill="var(--blue2)" style="--i:${i}"/>`).join('')}</g>`;
const TICK = (x, y) => `<g class="ticked"><circle cx="${x}" cy="${y}" r="23" fill="var(--blue2)" stroke="var(--paper)" stroke-width="5"/><path d="M${x - 10} ${y + 1}l7 8 14-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;

const PHONE_PATH = 'M5 3h4l2 5-2.5 1.7a11.5 11.5 0 0 0 5.8 5.8L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z';
const HANG = (x, y) => `<g class="ticked"><circle cx="${x}" cy="${y}" r="25" fill="var(--hang)" stroke="var(--paper)" stroke-width="5"/><path d="${PHONE_PATH}" fill="#fff" transform="translate(${x} ${y + 3}) rotate(135) scale(1.3) translate(-12 -12)"/></g>`;

const SCENES = {
  // The name on the screen is only a sticker
  'caller-id': () => THIEF(212, 74, 112) +
    PHONE(98, 6, 124, 188, T(160, 52, 17, '來電') + T(160, 96, 30, '？？？') +
      `<g class="stk"><rect x="112" y="64" width="96" height="46" rx="8" fill="var(--orange)" class="o"/><text x="160" y="97" font-size="28" class="tx lab">銀行</text></g>
       <g class="o"><circle cx="134" cy="152" r="17" fill="var(--hang)"/><circle cx="186" cy="152" r="17" fill="var(--blue2)"/></g>`) +
    `<g class="card2"><rect x="6" y="104" width="104" height="66" rx="9" fill="var(--navy)" class="o"/><rect x="6" y="116" width="104" height="13" fill="var(--ink2)"/>${T(58, 156, 18, '☎ 卡背', 'w')}</g>` + TICK(29, 100),

  // The code is a key
  code: () => `<g class="o"><rect x="206" y="12" width="104" height="180" rx="8" fill="var(--ink2)"/></g>${T(258, 74, 40, '$', 'w')}${THIEF(214, 92, 88, 'who in')}
    <g class="door"><rect x="206" y="12" width="104" height="180" rx="8" fill="var(--blue2)" class="o"/>${T(258, 50, 18, '你個戶口', 'w')}<g class="o"><circle cx="226" cy="112" r="13" fill="var(--orange)"/></g><path d="M226 108v9" class="l"/></g>` +
    PHONE(14, 6, 128, 188, `<rect x="28" y="42" width="100" height="62" rx="10" fill="var(--sky2)" class="o"/>${T(78, 65, 17, '驗證碼')}${T(78, 93, 23, '482 716')}`) +
    `<g class="key"><g class="o"><circle cx="66" cy="136" r="14" fill="var(--orange)"/><path d="M80 136h36v12M104 136v10" fill="none"/></g></g>` + TICK(258, 150),

  // One box breaks, and your name card falls out
  leak: () => ['學校', '網店', '診所'].map((name, i) => { const x = 12 + i * 102;
      return `<g class="${i === 1 ? 'broken' : ''}"><g class="o"><rect x="${x}" y="30" width="92" height="64" rx="8" fill="var(--sky2)"/><rect class="lid" x="${x - 4}" y="18" width="100" height="18" rx="6" fill="var(--blue2)"/></g>${T(x + 46, 64, 20, name)}${i === 1 ? `<path class="crack l" d="M${x + 14} 94l7-11 7 6 6-12 7 8"/>` : ''}</g>`; }).join('') +
    THIEF(8, 92, 98) + [0, 1, 2].map(i => `<g class="slip" style="--i:${i}"><rect x="136" y="60" width="50" height="30" rx="5" fill="var(--paper)" class="o"/><circle cx="148" cy="71" r="5" fill="var(--ink2)"/><path d="M160 70h18M144 82h34" class="l thin"/></g>`).join('') +
    `<g class="say2"><path d="M124 112h104a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10H128l-18 8 6-16v-38a10 10 0 0 1 8-10z" fill="var(--paper)" class="o"/>${T(177, 147, 19, '係咪陳太呀？')}</g><g class="list"><rect x="114" y="104" width="92" height="90" rx="6" fill="var(--paper)" class="o"/>${T(160, 128, 18, '陳太')}${T(160, 152, 18, '黃生')}${T(160, 176, 18, '你')}</g>` + HANG(262, 146),

  // A short recording goes in, the same voice comes out
  voice: () => `<g class="clip"><rect x="10" y="12" width="112" height="112" rx="10" fill="var(--sky2)" class="o"/></g>${FACE('family', 24, 16, 86, 'kid')}${WAVE(24, 154, 'w1')}
    <g class="copier"><g class="o"><rect x="136" y="98" width="56" height="60" rx="8" fill="var(--orange)"/><path d="M148 98V82h32v16" fill="var(--paper)" class="sheet"/><path d="M146 128h36" fill="none"/></g>${T(164, 151, 17, '影印')}</g>
    ${THIEF(206, 46, 108)}${FACE('family', 206, 46, 108, 'fake')}${WAVE(220, 30, 'w2')}${T(262, 36, 30, '？？？', 'lost')}
    <g class="tag"><rect x="42" y="2" width="48" height="28" rx="14" fill="var(--paper)" class="o"/>${T(66, 23, 18, '真')}<rect x="222" y="166" width="80" height="30" rx="15" fill="var(--orange)" class="o"/>${T(262, 188, 18, 'AI 扮')}</g>
    <g class="hi"><path d="M22 60h150a10 10 0 0 1 10 10v10l18 8-18 10v14a10 10 0 0 1-10 10H22a10 10 0 0 1-10-10V70a10 10 0 0 1 10-10z" fill="var(--paper)" class="o"/>${T(97, 98, 20, '嫲嫲，係我呀！')}</g>
    <g class="ask"><path d="M12 14h150a10 10 0 0 1 10 10v40a10 10 0 0 1-10 10H96l-16 16-4-16H12A10 10 0 0 1 2 64V24a10 10 0 0 1 10-10z" fill="var(--paper)" class="o" transform="translate(8 6)"/>${T(95, 47, 17, '我哋隻貓')}${T(95, 70, 17, '叫咩名？')}</g>` + TICK(180, 82),

  // The page is a shop with a false sign
  link: () => `<g class="o"><rect x="52" y="8" width="216" height="184" rx="12" fill="var(--ink2)"/></g>${THIEF(92, 86, 96, 'who in')}
    <g class="door"><rect x="52" y="72" width="216" height="120" rx="8" fill="var(--paper)" class="o"/><g class="o"><rect x="80" y="90" width="160" height="26" rx="6" fill="var(--sky)"/><rect x="80" y="124" width="160" height="26" rx="6" fill="var(--sky)"/><rect x="116" y="158" width="88" height="26" rx="8" fill="var(--blue2)"/></g>${T(108, 109, 16, '戶口')}${T(108, 143, 16, '密碼')}${T(160, 177, 17, '登入', 'w')}</g>
    ${T(160, 50, 26, '假網站', 'w')}
    <g class="sign"><rect x="70" y="18" width="180" height="46" rx="6" fill="var(--orange)" class="o"/>${T(160, 51, 27, '你間銀行')}<g fill="var(--ink2)"><circle cx="82" cy="28" r="4"/><circle cx="238" cy="28" r="4"/></g></g>
    <g class="app"><rect x="6" y="116" width="76" height="76" rx="18" fill="var(--navy)" class="o"/>${T(44, 162, 24, '銀行', 'w')}</g>` + TICK(27, 110),

  // Whatever you tap shows up on the scammer's screen
  remote: () => PHONE(8, 6, 118, 188, `<g class="ins"><rect x="42" y="42" width="50" height="50" rx="12" fill="var(--orange)" class="o"/>${T(67, 77, 28, '？')}${T(67, 124, 17, '裝呢個')}${T(67, 146, 17, 'App？')}</g>
      <g class="pin">${T(67, 58, 17, '密碼')}<rect x="24" y="72" width="86" height="42" rx="8" fill="var(--sky)" class="o"/>${T(67, 101, 24, '', 'dig')}</g><rect x="15" y="19" width="104" height="162" rx="6" fill="var(--ink2)" class="dark"/>`) +
    THIEF(184, 4, 116) + `<path d="M130 112h42" class="l cable" stroke-dasharray="1 11"/>
    <g><g class="o"><rect x="172" y="96" width="140" height="82" rx="8" fill="var(--ink2)"/><path d="M226 178h32v14h-32z" fill="var(--ink2)"/></g><rect x="180" y="104" width="124" height="66" rx="4" class="mon"/>${T(242, 125, 16, '佢睇到', 'm1')}${T(242, 157, 27, '', 'dig m1')}${T(242, 144, 18, '冇訊號', 'm0 w')}</g>` + TICK(67, 100)
};

const TRICK_ICONS = {
  'caller-id': '<path d="M4 5h9l7 7-8 8-8-8zM8.500 9v.1"/>',
  code: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9v3M17.500 12v2.500"/>',
  leak: '<path d="M4 8h16v11H4zM3 5h18v3H3zM10 19l2-4-1.500-2 2-3"/>',
  voice: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.500v3"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1.200 1.200M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1.200-1.200"/>',
  remote: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>'
};
