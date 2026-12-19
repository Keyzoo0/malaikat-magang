// Boneka kertas bongkar-pasang: Suci, Zainul, kucing, Si Apes. Satuan = piksel atlas (140 px = 1 meter panggung).
// Author : Zainul - Engineer PT. Elmecon Multikencana
import { INK, P, dots, g, pin, S } from './kit.mjs';

const HAIR = '#2B1B52', HAIR2 = '#5B3FA0', SKIN = '#FFCB9A', SKIN_D = '#F0935A';

// ---------- mata gaya mainan BP 90-an ----------
const eye = (x, y, { look = 2, iris = '#8A3F1E', h = 13 } = {}) => `
 <ellipse cx="${x}" cy="${y}" rx="9.6" ry="${h}" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
 <ellipse cx="${x + look}" cy="${y + 1.5}" rx="7" ry="${h - 2.6}" fill="${iris}"/>
 <ellipse cx="${x + look}" cy="${y + 2}" rx="3.6" ry="${h - 6}" fill="${INK}"/>
 <circle cx="${x + look + 2.6}" cy="${y - 4.5}" r="3.2" fill="#fff"/><circle cx="${x + look - 2.6}" cy="${y + 6}" r="1.7" fill="#fff"/>
 <path d="M${x - 12} ${y - h + 5} Q${x - 3} ${y - h - 6} ${x + 11} ${y - h + 3}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>`;
const lash = (x, y) => `<path d="M${x - 11} ${y - 7} l-6 -4 M${x - 10} ${y - 1} l-6.5 -1" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
const closed = (x, y, up = 1) => `<path d="M${x - 9} ${y + 2} Q${x} ${y - 9 * up} ${x + 9} ${y + 2}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>`;
const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="${P.pink}" opacity=".75"/><path d="M${x - 5} ${y + 2} l3 -5 M${x} ${y + 2} l3 -5" stroke="${P.magenta}" stroke-width="1.6" stroke-linecap="round"/>`;

// ---------- SUCI ----------
const suciFace = {
  normal: `${lash(71, 92)}${eye(72, 92)}${eye(107, 92)}<path d="M61 72 Q70 66 79 70 M99 70 Q107 65 116 70" stroke="${HAIR}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M84 113 Q91 119 98 112" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
  happy: `${closed(72, 94, 1.3)}${closed(107, 94, 1.3)}<path d="M60 70 Q70 63 79 68 M99 68 Q107 62 117 68" stroke="${HAIR}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M78 107 Q91 110 103 106 Q102 125 91 125 Q80 125 78 107Z" fill="#A31545" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M83 119 Q91 113 99 118 Q96 124 91 124 Q86 124 83 119Z" fill="#FF7FA5"/>`,
  shock: `<circle cx="72" cy="92" r="13" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="107" cy="92" r="13" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="73" cy="93" r="4" fill="${INK}"/><circle cx="106" cy="93" r="4" fill="${INK}"/><path d="M58 70 Q66 60 77 66 M102 66 Q112 59 120 70" stroke="${HAIR}" stroke-width="3.8" fill="none" stroke-linecap="round"/><ellipse cx="90" cy="118" rx="8" ry="10" fill="#A31545" stroke="${INK}" stroke-width="3"/>`,
  love: `${[72, 107].map((x) => `<path d="M${x} 104 C${x - 22} 90 ${x - 12} 76 ${x} 85 C${x + 12} 76 ${x + 22} 90 ${x} 104Z" fill="${P.magenta}" stroke="${INK}" stroke-width="2.6"/><circle cx="${x - 5}" cy="87" r="2.6" fill="#fff"/>`).join('')}<path d="M80 110 Q91 124 102 109" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  hurt: `<path d="M62 84 l18 8 -18 8 M117 84 l-18 8 18 8" stroke="${INK}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M78 118 q4 -7 8 0 t8 0 t8 0" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M124 78 q9 13 0 18 q-9 -5 0 -18Z" fill="${P.cyan}" stroke="${INK}" stroke-width="2"/>`,
};
const suciHead = (f) => `
 <path d="M76 120 h28 v28 h-28z" fill="${SKIN_D}"/>
 <path d="M40 84 C38 50 60 34 90 34 C122 34 141 54 139 86 C138 112 117 133 91 133 C64 133 42 112 40 84Z" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
 <path d="M44 96 C48 120 70 132 91 132 C104 132 118 126 127 115 C112 122 84 124 66 112 C54 104 48 98 44 96Z" ${dots('skin')}/>
 ${blush(58, 110)}${blush(121, 110)}
 ${suciFace[f]}
 <path d="M34 106 C18 44 52 10 92 12 C136 12 158 48 143 104 C141 84 133 68 119 58 C122 66 121 72 118 77 C110 72 103 64 99 56 C92 68 76 74 60 72 C50 80 44 92 43 108 C40 110 36 110 34 106Z" fill="${HAIR}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
 <path d="M46 52 C58 28 88 20 114 28 C96 28 70 34 56 56 C50 62 42 60 46 52Z" fill="${HAIR2}"/><path d="M122 34 C130 40 136 50 138 60" stroke="${HAIR2}" stroke-width="6" fill="none" stroke-linecap="round"/>
 <g transform="translate(132 44) rotate(16)"><path d="M0 0 C-22 -18 -28 6 -20 14 C-12 18 -4 8 0 4 C4 8 14 18 21 12 C28 2 20 -18 0 0Z" fill="${P.magenta}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><circle cx="0" cy="3" r="6" fill="${P.yellow}" stroke="${INK}" stroke-width="3"/></g>`;

// ---------- baju Suci: [badan, lengan, kaki] ----------
const suciShoe = (c) => `<path d="M8 96 q12 -7 22 0 q14 2 14 12 q0 4 -6 4 h-28 q-6 -6 -2 -16Z" fill="${c}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
const leg = (skinTop, cloth, shoe, extra = '') => `<path d="M9 6 q11 -5 22 0 l-2 92 h-18Z" fill="${skinTop}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>${cloth}${extra}${suciShoe(shoe)}`;
const arm = (cloth, len, extra = '') => `<path d="M10 50 l4 42 q8 5 15 0 l2 -42Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.8"/><path d="M12 88 q-5 14 4 20 q10 5 16 -4 q3 -9 -3 -16Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/><path d="M7 14 q13 -14 27 0 l1 ${len} q-15 6 -29 0Z" fill="${cloth}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>${extra}${pin(20, 16)}`;

export const OUTFITS = {
  kemeja: { name: 'Kemeja lamaran', note: 'Disetrika tiga kali. Tetap ada lipatan.' },
  daster: { name: 'Daster batik', note: 'Seragam resmi hari Minggu. Anginnya masuk semua.' },
  hujan: { name: 'Jas hujan kuning', note: 'Beli di lampu merah, dua puluh ribu.' },
  kebaya: { name: 'Kebaya wisuda', note: 'Muat lagi. Suci terharu.' },
  astronot: { name: 'Baju astronot', note: 'Posisi yang dilamar: staf admin. Siapa tahu.' },
  blazer: { name: 'Blazer MT', note: 'Hadiah tamat. Saku dalamnya isi permen.' },
};
const T = {
  kemeja: () => [`<path d="M28 12 Q52 2 78 12 L92 70 L94 150 H14 L16 70Z" fill="#fff" stroke="none"/>
    <path d="M26 14 Q54 0 80 14 L88 74 H18Z" fill="${P.pink}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M18 74 q4 -18 8 -34 l10 34Z M60 74 l24 -30 4 30Z" ${dots('mag')}/>
    <path d="M36 8 L54 30 L70 8 L62 2 H46Z" fill="#fff" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M54 30 V72" stroke="${INK}" stroke-width="2.6"/><circle cx="54" cy="44" r="2.6" fill="${INK}"/><circle cx="54" cy="58" r="2.6" fill="${INK}"/>
    <path d="M17 72 H89 L97 146 Q54 158 8 146Z" fill="#2C56C9" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M70 74 H88 L96 145 Q84 150 74 150Z" ${dots('ink')}/><path d="M38 78 L32 150 M66 78 L72 150" stroke="${INK}" stroke-width="2.4"/><rect x="16" y="70" width="74" height="9" fill="${P.yellow}" stroke="${INK}" stroke-width="3"/>`,
    arm(P.pink, 42), leg(SKIN, '', '#2C56C9')],
  daster: () => [`<path d="M26 14 Q54 0 80 14 Q84 60 104 148 Q54 164 2 148 Q22 60 26 14Z" fill="#8E3FC0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${[[34, 40], [70, 48], [48, 76], [24, 100], [78, 96], [52, 122], [20, 136], [88, 134]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="3.6" ry="7" cy="-7" transform="rotate(${a})" fill="${P.yellow}"/>`).join('')}<circle r="3.4" fill="${P.red}"/></g>`).join('')}<path d="M36 10 Q54 30 72 10" fill="${SKIN}" stroke="${INK}" stroke-width="3.4"/><path d="M6 141 Q54 156 101 141" stroke="${P.yellow}" stroke-width="5" fill="none"/>`,
    arm('#8E3FC0', 30, `<circle cx="20" cy="32" r="5" fill="${P.yellow}"/>`), leg(SKIN, '', P.red)],
  hujan: () => [`<path d="M24 12 Q54 -2 82 12 Q90 70 108 146 Q54 160 -0 146 Q18 70 24 12Z" fill="${P.yellow}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M76 20 Q86 90 104 144 Q90 151 78 152Z" ${dots('org')}/><path d="M54 14 V154" stroke="${INK}" stroke-width="2.8"/>${[36, 66, 96, 126].map((y) => `<circle cx="61" cy="${y}" r="4.4" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`).join('')}<path d="M20 98 h22 v20 h-24Z M70 98 h20 l5 20 h-25Z" fill="${P.orange}" stroke="${INK}" stroke-width="3"/><path d="M30 10 Q54 26 78 10 L72 0 H36Z" fill="${P.orange}" stroke="${INK}" stroke-width="3.4"/>`,
    arm(P.yellow, 62), leg(SKIN, `<path d="M7 58 q13 5 26 0 l-1 44 h-24Z" fill="${P.red}" stroke="${INK}" stroke-width="3.6"/>`, P.red)],
  kebaya: () => [`<path d="M28 14 Q54 0 78 14 L82 60 L94 94 Q54 106 12 94 L24 60Z" fill="#17A58F" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M34 10 L54 62 L72 10Z" fill="#FFE9F2" stroke="${INK}" stroke-width="3.2"/><path d="M34 10 L54 64 L72 10" stroke="${P.yellow}" stroke-width="5" fill="none"/>${[[34, 40], [72, 42], [30, 66], [76, 68], [26, 86], [80, 86], [52, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#BFF5E6" stroke-width="2.4"/>`).join('')}
    <path d="M20 94 Q54 104 88 94 L84 152 Q54 160 24 152Z" fill="#7A3B17" stroke="${INK}" stroke-width="4"/>${[[34, 112], [54, 116], [74, 112], [32, 134], [52, 138], [74, 134]].map(([x, y]) => `<path d="M${x} ${y - 8} l7 8 -7 8 -7 -8Z" fill="#E9B44C"/><circle cx="${x}" cy="${y}" r="2.4" fill="#7A3B17"/>`).join('')}`,
    arm('#17A58F', 60, `<circle cx="20" cy="36" r="4" fill="none" stroke="#BFF5E6" stroke-width="2.4"/><circle cx="20" cy="56" r="4" fill="none" stroke="#BFF5E6" stroke-width="2.4"/>`), leg('#7A3B17', '', '#E9B44C')],
  astronot: () => [`<path d="M20 14 Q54 -4 86 14 L94 74 L92 150 Q54 160 16 150 L12 74Z" fill="#F4F3FA" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M72 12 Q88 20 94 74 L92 150 L76 154Z" ${dots('ink')} opacity=".35"/><rect x="30" y="44" width="46" height="32" rx="5" fill="${P.cyan}" stroke="${INK}" stroke-width="3.4"/><circle cx="41" cy="55" r="4.5" fill="${P.red}"/><circle cx="54" cy="55" r="4.5" fill="${P.yellow}"/><path d="M36 67 h34" stroke="#fff" stroke-width="4"/><path d="M14 92 H92" stroke="${P.orange}" stroke-width="9"/><path d="M14 87 H92 M14 97 H92" stroke="${INK}" stroke-width="2.4"/><ellipse cx="54" cy="10" rx="28" ry="9" fill="#C9CBE0" stroke="${INK}" stroke-width="3.6"/>`,
    arm('#F4F3FA', 66, `<path d="M7 46 q14 5 28 0" stroke="${P.orange}" stroke-width="7" fill="none"/>`), leg('#F4F3FA', `<path d="M9 60 h22" stroke="${P.orange}" stroke-width="7"/>`, '#C9CBE0')],
  blazer: () => [`<path d="M24 12 Q54 -2 82 12 L92 72 L98 104 Q54 114 8 104 L16 72Z" fill="#1E2A78" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M36 8 L54 66 L70 8Z" fill="#fff" stroke="${INK}" stroke-width="3.2"/><path d="M36 8 L24 34 L38 40 L54 68 L68 40 L82 34 L70 8" fill="#2F3FA8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><circle cx="54" cy="84" r="4" fill="${P.yellow}" stroke="${INK}" stroke-width="2"/><rect x="66" y="50" width="18" height="12" rx="2" fill="#fff" stroke="${INK}" stroke-width="2.4"/><path d="M69 54 h12 M69 58 h8" stroke="${P.red}" stroke-width="2"/>
    <path d="M14 104 Q54 114 92 104 L88 150 Q54 158 18 150Z" fill="#2B2350" stroke="${INK}" stroke-width="4"/>`,
    arm('#1E2A78', 66), leg('#2B2350', '', P.magenta)],
};

// ---------- ZAINUL ----------
const ZSKIN = '#E9A876', ZHAIR = '#241640';
const zFace = {
  normal: `${eye(64, 78, { look: 1, iris: '#3B2213', h: 11 })}${eye(98, 78, { look: 1, iris: '#3B2213', h: 11 })}<path d="M50 58 Q62 50 76 57 M88 57 Q100 49 112 58" stroke="${ZHAIR}" stroke-width="6.4" fill="none" stroke-linecap="round"/><path d="M68 100 Q82 112 97 99" stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`,
  tiup: `${closed(64, 78, -0.7)}${closed(98, 78, -0.7)}<path d="M50 64 L75 68 M89 68 L112 62" stroke="${ZHAIR}" stroke-width="6.4" stroke-linecap="round"/><circle cx="82" cy="104" r="8" fill="#8C1D3A" stroke="${INK}" stroke-width="3.4"/><ellipse cx="52" cy="98" rx="12" ry="10" fill="#FF9A86"/><ellipse cx="112" cy="98" rx="12" ry="10" fill="#FF9A86"/>`,
  pusing: `<path d="M64 78 m-9 0 a9 9 0 1 1 9 9 a6 6 0 1 1 5 -9 a3 3 0 1 1 -5 0 M98 78 m-9 0 a9 9 0 1 1 9 9 a6 6 0 1 1 5 -9 a3 3 0 1 1 -5 0" stroke="${INK}" stroke-width="3" fill="none"/><path d="M50 56 Q62 62 75 54 M89 54 Q100 62 112 56" stroke="${ZHAIR}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M66 104 q5 -8 10 0 t10 0 t10 0" stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`,
  senang: `${closed(64, 80, 1.3)}${closed(98, 80, 1.3)}<path d="M48 58 Q62 46 76 55 M88 55 Q100 45 114 58" stroke="${ZHAIR}" stroke-width="6.4" fill="none" stroke-linecap="round"/><path d="M62 94 Q82 99 102 93 Q100 116 82 116 Q65 116 62 94Z" fill="#8C1D3A" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M65 96 Q82 101 100 95 L98 102 Q82 106 67 102Z" fill="#fff"/>`,
};
const zHead = (f) => `
 <path d="M68 112 h28 v30 h-28z" fill="#C97F4B"/>
 <ellipse cx="30" cy="84" rx="10" ry="13" fill="${ZSKIN}" stroke="${INK}" stroke-width="4"/><ellipse cx="133" cy="84" rx="10" ry="13" fill="${ZSKIN}" stroke="${INK}" stroke-width="4"/>
 <path d="M33 70 C32 36 54 24 82 24 C112 24 132 38 130 72 C130 104 112 126 82 126 C52 126 34 104 33 70Z" fill="${ZSKIN}" stroke="${INK}" stroke-width="4"/>
 <path d="M37 88 C44 112 62 125 82 125 C96 125 110 118 118 106 C100 118 70 116 54 104 C46 98 40 92 37 88Z" ${dots('skin')}/>
 ${zFace[f]}<path d="M80 84 q-5 8 3 9" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
 <path d="M28 74 C20 30 50 6 86 8 C122 8 144 32 135 74 C131 64 128 56 122 50 C108 52 92 46 84 38 C74 48 56 54 42 50 C36 56 32 64 28 74Z" fill="${ZHAIR}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
 <path d="M50 32 C62 18 84 14 102 20 C86 22 70 28 60 38Z" fill="#54399B"/><path d="M84 10 C88 0 98 -2 104 4 C98 4 94 8 94 12Z" fill="${ZHAIR}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`;

const feather = (cx, cy, len, w, a) => `<path d="M0 0 C${w} ${-w * 0.9} ${len * 0.8} ${-w} ${len} 0 C${len * 0.8} ${w * 0.8} ${w} ${w * 0.8} 0 0Z" transform="translate(${cx} ${cy}) rotate(${a})"/>`;
const wing = () => { // sayap dari kertas buku tulis bergaris
  const fs = [feather(14, 96, 190, 24, -50), feather(14, 100, 200, 25, -32), feather(14, 104, 192, 25, -14), feather(16, 108, 168, 24, 4), feather(16, 112, 134, 22, 22), feather(16, 116, 98, 19, 42)].join('');
  return `<defs><clipPath id="wg">${fs}</clipPath></defs><g fill="#FDFBF2">${fs}</g>
  <g clip-path="url(#wg)">${Array.from({ length: 17 }, (_, i) => `<path d="M0 ${-60 + i * 17} L240 ${-84 + i * 17}" stroke="#7DB9EA" stroke-width="2"/>`).join('')}<path d="M62 -60 L74 250" stroke="#F2607E" stroke-width="2.6"/>
  <g font-family="Mali" font-weight="600" font-size="15" fill="#2A43B8" transform="rotate(-6 90 80)"><text x="62" y="60">7 x 8 = 56</text><text x="72" y="100">tidak boleh tidur</text><text x="64" y="132">7 x 9 = ...</text></g></g>
  <g fill="none" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round">${fs}</g>${pin(18, 106)}`;
};
const badge = (x, y) => `<g transform="translate(${x} ${y}) rotate(-5)"><rect width="40" height="50" rx="4" fill="#fff" stroke="${INK}" stroke-width="3.2"/><rect width="40" height="13" rx="3" fill="${P.red}" stroke="${INK}" stroke-width="3"/><circle cx="20" cy="26" r="7" fill="${ZSKIN}" stroke="${INK}" stroke-width="2.2"/><text x="20" y="45" font-family="Chango" font-size="5.6" text-anchor="middle" fill="${INK}">MAGANG</text></g>`;

const plaid = `<pattern id="sarung" width="36" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><rect width="36" height="36" fill="#7B1F3F"/><rect width="12" height="36" fill="#0F6F66" opacity=".75"/><rect y="6" width="36" height="12" fill="#1F2E86" opacity=".6"/><path d="M24 0 V36 M0 28 H36" stroke="#FFD21E" stroke-width="2.4"/><path d="M30 0 V36" stroke="#fff" stroke-width="1.2"/></pattern>`;

// ---------- Kucing & Si Apes ----------
const cat = (walk) => `
 <path d="M${walk ? '22 74 C-6 60 2 26 20 34' : '28 92 C-4 96 2 56 20 62'}" stroke="${INK}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M${walk ? '22 74 C-6 60 2 26 20 34' : '28 92 C-4 96 2 56 20 62'}" stroke="${P.orange}" stroke-width="10" fill="none" stroke-linecap="round"/>
 <path d="${walk ? 'M18 66 Q50 44 92 60 Q104 78 92 92 H26 Q12 84 18 66Z' : 'M26 104 Q18 60 62 48 Q100 52 98 104Z'}" fill="${P.orange}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
 ${walk ? [26, 42, 72, 88].map((x, i) => `<path d="M${x} 86 l${i % 2 ? 8 : -8} 20" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M${x} 86 l${i % 2 ? 8 : -8} 20" stroke="${P.orange}" stroke-width="7" stroke-linecap="round"/>`).join('') : `<path d="M48 104 v-22 M78 104 v-22" stroke="${INK}" stroke-width="3"/><path d="M52 60 q10 18 24 2 l-2 26 q-10 10 -20 0Z" fill="#FFF1D6"/>`}
 <path d="M38 56 q4 12 2 20 M56 52 q4 10 2 16" stroke="#C4520A" stroke-width="5" stroke-linecap="round" fill="none" opacity="${walk ? 1 : 0}"/>
 <g transform="translate(${walk ? 24 : 2} 0)"><path d="M44 32 L48 6 L64 20 Q72 18 82 20 L98 6 L102 32 Q108 62 73 64 Q38 62 44 32Z" fill="${P.orange}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M66 20 v9 M74 19 v12 M82 20 v9" stroke="#C4520A" stroke-width="4" stroke-linecap="round"/>
 <path d="M54 38 q5 -7 10 0 M82 38 q5 -7 10 0" stroke="${INK}" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M68 45 h10 l-5 6Z" fill="${P.magenta}" stroke="${INK}" stroke-width="2"/><path d="M73 51 q-6 8 -11 2 M73 51 q6 8 11 2 M50 48 l-13 -3 M50 53 l-12 3 M96 48 l13 -3 M96 53 l12 3" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;

const apesBody = `<path d="M34 178 L10 150 L26 120 L8 92 L40 76 L38 40 L78 46 L96 12 L132 34 L166 6 L190 38 L232 24 L242 62 L286 74 L270 108 L296 140 L262 160 L256 196 L214 188 L186 216 L152 194 L112 218 L92 188 L52 204Z" fill="#8A86A8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
 <path d="M40 76 L96 100 L78 46 M96 100 L132 34 M96 100 L92 188 M190 38 L206 92 L242 62 M206 92 L270 108 M206 92 L256 196 M26 120 L96 100 M152 194 L170 160 L214 188" stroke="${INK}" stroke-width="2.6" fill="none" opacity=".55"/>
 <path d="M40 76 L96 100 L26 120 L8 92Z M190 38 L206 92 L242 62 L232 24Z" fill="#B7B3CF" opacity=".9"/><path d="M96 100 L92 188 L52 204 L34 178Z M206 92 L270 108 L296 140 L262 160Z M112 218 L152 194 L92 188Z" ${dots('ink')} opacity=".6"/>`;
const apes = (hit) => `${apesBody}${hit
  ? `<path d="M100 96 l30 14 -30 14 M204 96 l-30 14 30 14" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 154 q8 -12 16 0 t16 0 t16 0" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>`
  : `<ellipse cx="118" cy="112" rx="19" ry="21" fill="#FFF6C9" stroke="${INK}" stroke-width="4.5"/><ellipse cx="184" cy="112" rx="19" ry="21" fill="#FFF6C9" stroke="${INK}" stroke-width="4.5"/><circle cx="112" cy="118" r="6.5" fill="${INK}"/><circle cx="178" cy="118" r="6.5" fill="${INK}"/><path d="M92 82 L138 98 M212 82 L166 98" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M112 162 Q150 140 190 162 Q150 156 112 162Z" fill="#5B1434" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`}`;

export const people = {};
for (const f of Object.keys(suciFace)) people['suci_' + f] = S(180, 152, 91, 138, suciHead(f));
people.suci_hair = S(150, 170, 74, 34, `<path d="M16 40 C20 6 128 6 134 40 C142 84 134 112 144 150 C130 144 124 152 114 162 C104 150 96 152 86 164 C74 152 64 152 54 162 C46 150 32 152 18 158 C26 118 8 84 16 40Z" fill="${HAIR}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M40 70 C36 100 42 120 36 144 M74 78 C70 108 78 124 72 150 M110 70 C112 100 106 122 112 148" stroke="${HAIR2}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
for (const k of Object.keys(OUTFITS)) {
  const [t, a, l] = T[k]();
  people[`suci_badan_${k}`] = S(108, 164, 54, 78, t, { ox: 2 });
  people[`suci_lengan_${k}`] = S(44, 116, 20, 16, a);
  people[`suci_kaki_${k}`] = S(48, 116, 20, 8, l);
}
people.suci_tas = S(84, 92, 36, 8, `<path d="M16 44 Q12 2 38 4 Q62 4 58 44" fill="none" stroke="${INK}" stroke-width="8"/><path d="M16 44 Q12 2 38 4 Q62 4 58 44" fill="none" stroke="#B98B52" stroke-width="3.4"/><path d="M4 38 H72 L76 86 H0Z" fill="#E8C88F" stroke="${INK}" stroke-width="4" stroke-linejoin="round" transform="translate(4 0)"/><path d="M30 26 h34 v22 h-34Z" fill="#fff" stroke="${INK}" stroke-width="3" transform="rotate(8 46 30)"/><text x="42" y="70" font-family="Chango" font-size="17" text-anchor="middle" fill="${P.red}">CV</text>`);

for (const f of Object.keys(zFace)) people['z_' + f] = S(166, 148, 82, 132, zHead(f), { oy: 6 });
people.z_badan = S(116, 128, 58, 60, `<path d="M18 16 Q58 -4 98 16 L108 110 Q58 126 8 110Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M86 14 Q98 16 99 20 L107 109 Q92 116 80 116Z" ${dots('cyan')} opacity=".7"/><path d="M36 8 L58 30 L80 8 L70 0 H46Z" fill="#fff" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M52 26 h13 l-3 10 9 48 -13 14 -13 -14 9 -48Z" fill="${P.red}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/><path d="M30 10 L76 66 M86 10 L82 60" stroke="${P.cyan}" stroke-width="5"/>${badge(64, 60)}`);
people.z_sarung = S(140, 176, 62, 12, `<defs>${plaid}</defs><path d="M44 118 l-8 36 M86 118 l6 34" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M44 118 l-8 34 M86 118 l6 32" stroke="${ZSKIN}" stroke-width="12" stroke-linecap="round"/><path d="M14 152 q18 -10 38 0 q4 12 -6 12 h-28 q-10 -2 -4 -12Z M74 150 q18 -10 38 0 q4 12 -6 12 h-28 q-10 -2 -4 -12Z" fill="#fff" stroke="${INK}" stroke-width="3.6"/><path d="M24 152 l10 -9 10 9 M84 150 l10 -9 10 9" stroke="${P.cyan}" stroke-width="5" fill="none" stroke-linecap="round"/>
 <path d="M14 8 Q62 -2 112 8 Q116 60 130 122 Q70 144 6 122 Q12 60 14 8Z" fill="url(#sarung)" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/><path d="M60 10 Q56 70 72 134" stroke="${INK}" stroke-width="3" fill="none"/><path d="M12 6 Q62 -6 114 6 L114 20 Q62 8 12 20Z" fill="#0F6F66" stroke="${INK}" stroke-width="3.8"/>`);
people.z_lengan = S(48, 124, 22, 16, `<path d="M12 52 l3 42 q9 5 18 0 l2 -42Z" fill="${ZSKIN}" stroke="${INK}" stroke-width="3.8"/><path d="M13 90 q-6 16 5 22 q12 6 18 -5 q3 -9 -3 -17Z" fill="${ZSKIN}" stroke="${INK}" stroke-width="3.8"/><path d="M7 14 q15 -15 31 0 l2 42 q-17 7 -34 0Z" fill="#fff" stroke="${INK}" stroke-width="3.8"/><path d="M6 46 q17 7 34 0 l0 11 q-17 7 -34 0Z" fill="#DDE9F7" stroke="${INK}" stroke-width="3.2"/>${pin(22, 17)}`);
people.z_sayap = S(214, 290, 24, 176, g(6, 70, wing()), { border: 6 });
people.z_halo = S(124, 84, 62, 78, `<path d="M62 80 V34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M62 80 V34" stroke="#C9CBE0" stroke-width="2.4"/><ellipse cx="62" cy="26" rx="52" ry="16" fill="none" stroke="${INK}" stroke-width="15"/><ellipse cx="62" cy="26" rx="52" ry="16" fill="none" stroke="${P.yellow}" stroke-width="8.5"/><path d="M20 18 Q44 8 74 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`, { border: 4 });
people.kucing = S(120, 110, 62, 104, cat(false));
people.kucing_lari = S(144, 112, 62, 108, cat(true));
people.apes = S(304, 224, 152, 112, apes(false));
people.apes_kena = S(304, 224, 152, 112, apes(true));
