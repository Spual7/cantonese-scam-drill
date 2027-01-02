// Every drawing on the page is made here, so there are no image files to download.
// One scammer, many costumes: figure() puts a costume and a smiling paper mask on the same person.

// ---------- Shapes used more than once ----------
const TORSO = 'M20 222 C22 174 50 154 82 147 L118 147 C150 154 178 174 180 222 Z';
const HEAD = 'M64 80 C64 40 136 40 136 80 L134 98 C131 124 115 135 100 135 C85 135 69 124 66 98 Z';
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <clipPath id="torso"><path d="${TORSO}"/></clipPath>
  <symbol id="thief" viewBox="0 0 200 222">${thief()}</symbol></defs></svg>`;

// The person under every costume: striped shirt, black eye mask
function thief() {
  return `<g class="o"><path d="${TORSO}" fill="var(--paper)"/>
      <g clip-path="url(#torso)" class="no"><path d="M0 164h200v13H0zM0 190h200v13H0zM0 216h200v13H0z" fill="var(--ink2)"/></g><path d="${TORSO}" fill="none"/>
      <path d="M85 122v24c0 12 30 12 30 0v-24z" fill="var(--skin2)"/>
      <circle cx="62" cy="92" r="9" fill="var(--skin)"/><circle cx="138" cy="92" r="9" fill="var(--skin)"/><path d="${HEAD}" fill="var(--skin)"/>
      <path d="M63 80C58 34 142 32 137 80 128 62 116 60 100 60S72 62 63 80z" fill="var(--ink2)"/></g>
    <path d="M62 83C82 75 118 75 138 83L136 101C122 107 109 105 100 97 91 105 78 107 64 101z" fill="var(--ink2)"/>
    <g fill="#fff"><ellipse cx="83" cy="91" rx="8" ry="5.5"/><ellipse cx="117" cy="91" rx="8" ry="5.5"/></g>
    <g fill="var(--ink2)"><circle cx="86" cy="91.500" r="3.200"/><circle cx="120" cy="91.500" r="3.200"/></g>
    <path d="M87 116q14 8 27-5" class="l"/>`;
}

// ---------- Costumes: top (clothes), hat (anything on the head) and prop (in front) ----------
// The hair goes with the voice: the family member, the officer, the shop assistant and the banker are men. The others are women.
// name: how the costume is labelled on the rail
const COSTUMES = {
  family: {
    name: { yue: '屋企人', en: 'Family' },
    top: `<path d="${TORSO}" fill="var(--sky2)"/><path d="M80 148q20 20 40 0" fill="none"/><text x="100" y="212" class="q">？</text>`,
    hat: `<path d="M61 78C60 28 140 28 139 78z" fill="var(--orange)"/><rect x="56" y="68" width="88" height="16" rx="8" fill="var(--paper)"/><circle cx="100" cy="34" r="10" fill="var(--paper)"/>`
  },
  service: {
    name: { yue: '客服', en: 'Support' },
    top: `<path d="${TORSO}" fill="var(--blue2)"/><path d="M82 147l18 24-27 2zM118 147l-18 24 27 2z" fill="var(--paper)"/><rect x="116" y="184" width="42" height="22" rx="4" fill="var(--paper)"/><path d="M124 195h26" class="l thin"/>`,
    hat: `<path d="M57 138C34 14 166 14 143 138l-15-3C140 92 132 64 100 64S60 92 72 135z" fill="var(--ink2)"/><path d="M59 90C54 26 146 26 141 90" fill="none" stroke-width="9"/><rect x="47" y="78" width="19" height="32" rx="8" fill="var(--orange)"/><rect x="134" y="78" width="19" height="32" rx="8" fill="var(--orange)"/><path d="M145 110c-2 16-14 20-26 18" fill="none"/><circle cx="117" cy="128" r="5" fill="var(--ink2)"/>`
  },
  courier: {
    name: { yue: '速遞', en: 'Courier' },
    top: `<path d="${TORSO}" fill="var(--orange)"/><path d="M100 150v72M82 147l18 14 18-14" fill="none"/>`,
    hat: `<path d="M139 84c26 2 30 34 15 54-1-16-7-27-18-34zM61 74c-3 14-3 26 1 36l7-3c-2-12-1-22 3-32zM139 74c3 14 3 26-1 36l-7-3c2-12 1-22-3-32z" fill="var(--brown)"/><path d="M62 76C60 28 140 28 138 76z" fill="var(--orange)"/><path d="M60 76c24-10 68-12 96 4-26 5-72 6-96 1z" fill="var(--ink2)"/>`,
    prop: `<path d="M108 168h76v54h-76z" fill="var(--box)"/><path d="M138 168v16h16v-16" fill="var(--paper)"/>`
  },
  officer: {
    name: { yue: '官員', en: 'Officer' },
    top: `<path d="${TORSO}" fill="var(--navy)"/><path d="M82 147l18 46 18-46z" fill="var(--paper)"/><path d="M95 156h10l5 32-10 12-10-12z" fill="var(--ink2)"/><path d="M34 176l24-13 5 9-26 14zM166 176l-24-13-5 9 26 14z" fill="var(--orange)"/>`,
    hat: `<path d="M48 50C54 18 146 18 152 50l-13 14H61z" fill="var(--navy)"/><path d="M61 62h78v11H61z" fill="var(--orange)"/><path d="M58 73c24-8 60-8 84 0-8 13-76 13-84 0z" fill="var(--ink2)"/><circle cx="100" cy="45" r="8" fill="var(--orange)"/>`
  },
  survey: {
    name: { yue: '訪問員', en: 'Survey' },
    top: `<path d="${TORSO}" fill="var(--paper)"/><path d="M20 222C22 174 50 154 80 148l14 74zM180 222c-2-48-30-68-60-74l-14 74z" fill="var(--sky2)"/>`,
    hat: `<path d="M56 116C40 24 160 24 144 116l-14 2C137 86 128 70 100 70S63 86 70 118z" fill="var(--brown)"/>`,
    prop: `<path d="M106 162h58v60h-58z" fill="var(--paper)"/><path d="M122 155h26v14h-26z" fill="var(--orange)"/><path d="M118 184h34M118 197h34M118 210h22" class="l thin"/>`
  },
  banker: {
    name: { yue: '銀行職員', en: 'Banker' },
    top: `<path d="${TORSO}" fill="var(--ink2)"/><path d="M82 147l18 50 18-50z" fill="var(--paper)"/><path d="M95 156h10l5 32-10 12-10-12z" fill="var(--orange)"/>`,
    hat: `<path d="M63 82C54 28 146 26 138 82 132 60 112 66 84 58 74 60 66 68 63 82z" fill="var(--brown)"/><g fill="none"><circle cx="83" cy="93" r="13"/><circle cx="117" cy="93" r="13"/></g>`
  },
  shop: {
    name: { yue: '店員', en: 'Shop staff' },
    top: `<path d="${TORSO}" fill="var(--sky)"/><path d="M82 147l18 22 18-22" fill="var(--paper)"/><path d="M66 166h68v56H66z" fill="var(--blue2)"/><path d="M72 166l8-18M128 166l-8-18" fill="none"/><rect x="78" y="184" width="44" height="26" rx="4" fill="var(--paper)"/><text x="100" y="203" font-size="17" class="tx">職員</text>`,
    hat: `<path d="M62 84C52 30 148 30 138 84 133 64 122 62 106 64 92 65 74 60 62 84z" fill="var(--ink2)"/>`
  },
  airline: {
    name: { yue: '航空公司', en: 'Airline' },
    top: `<path d="${TORSO}" fill="var(--navy)"/><path d="M78 148q22 22 44 0l-6 22H84z" fill="var(--orange)"/><path d="M104 168l22 20-20 8z" fill="var(--orange)"/><path d="M34 190h34M40 198h22" class="w3l" stroke="var(--orange)" stroke-width="5" stroke-linecap="round"/>`,
    hat: `<circle cx="146" cy="76" r="15" fill="var(--brown)"/><path d="M62 90C50 34 150 34 138 90 134 68 118 62 100 62S66 68 62 90z" fill="var(--brown)"/><path d="M70 54C72 22 128 22 130 54 112 46 88 46 70 54z" fill="var(--navy)"/><path d="M70 54c18-8 42-8 60 0" fill="none" stroke="var(--orange)" stroke-width="5"/>`
  }
};
// A real caller: these are their own clothes
const REAL = {
  clinic: {
    name: { yue: '診所', en: 'Clinic' },
    top: `<path d="${TORSO}" fill="var(--paper)"/><path d="M82 147l18 30 18-30z" fill="var(--sky2)"/><path d="M130 178h28v24h-28z" fill="var(--sky)"/><path d="M144 183v14M137 190h14" class="l thin"/>`,
    hat: `<path d="M62 92C50 30 150 30 138 92 134 66 118 60 100 60S66 66 62 92z" fill="var(--ink2)"/><circle cx="100" cy="32" r="15" fill="var(--ink2)"/>`
  }
};
// The smiling paper mask goes with every costume
const SMILE = `<g class="mask"><path d="${HEAD}" fill="var(--skin)"/><g class="l"><path d="M77 95q7-9 14 0M109 95q7-9 14 0"/></g>
  <path class="mouth" d="M82 109q18 6 36 0-4 17-18 17t-18-17z" fill="#fff"/></g>`;

const BODY = `<g class="o"><path d="M85 122v26h30v-26z" fill="var(--skin2)"/><circle cx="62" cy="92" r="9" fill="var(--skin)"/><circle cx="138" cy="92" r="9" fill="var(--skin)"/></g>`;

// worn: on the scammer. Otherwise: on a hanger.
function figure(costume, { worn = true, cls = '' } = {}) {
  const real = REAL[costume], c = real ?? COSTUMES[costume];
  const hanger = `<path d="M100 0v14M100 14c16 0 12 16 0 20v112M46 168l54-24 54 24" class="l" fill="none"/>`;
  return `<svg viewBox="0 0 200 222" class="fig ${cls}" aria-hidden="true">${real ? BODY : worn ? '<use href="#thief" width="200" height="222"/>' : hanger}
    <g class="o"><g class="top">${c.top}</g>${SMILE}<g class="hat">${c.hat}</g>${c.prop ? `<g class="prop">${c.prop}</g>` : ''}</g></svg>`;
}
