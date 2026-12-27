// Vibe Coder course video theme (1920x1080). One place for colour, type, layout, motion and the diagram kit. LOCKED: light (2026-12-27). Dark is kept only as an alternate.
const light = `--ink:hsl(214 45% 7%);--text:hsl(0 0% 10%);--muted:hsl(0 0% 40%);--bg:hsl(0 0% 98%);--surface:#fff;--line:hsl(214 45% 7%);--soft:hsl(143 35% 94%);--border:hsl(0 0% 84%);--green:hsl(143 64% 24%);--green-text:hsl(143 64% 24%);--on-green:#fff;--orange:hsl(23 98% 46%);--blue:hsl(214 45% 30%);--amber:hsl(38 84% 68%);--mint:hsl(135 45% 68%);--glow:10%`;
const dark = `--ink:hsl(214 45% 7%);--text:hsl(0 0% 96%);--muted:hsl(0 0% 62%);--bg:hsl(0 0% 6%);--surface:hsl(0 0% 14%);--line:hsl(0 0% 88%);--soft:hsl(143 25% 16%);--border:hsl(0 0% 30%);--green:hsl(143 64% 24%);--green-text:hsl(143 57% 44%);--on-green:#fff;--orange:hsl(23 98% 46%);--blue:hsl(214 45% 40%);--amber:hsl(38 84% 68%);--mint:hsl(135 45% 68%);--glow:22%`;
export const tokens = (t) => `#root{${t === 'dark' ? dark : light}}`;
const ff = (fam, file, w, r = '') => `@font-face{font-family:"${fam}";src:url("assets/fonts/${file}-${w}-normal.woff2") format("woff2");font-weight:${w};font-display:block${r}}`;
export const fonts = [600, 700].map((w) => ff('IBM Plex Sans', 'ibm-plex-sans-latin', w) + ff('IBM Plex Sans Arabic', 'ibm-plex-sans-arabic-arabic', w, ';unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF')).join('') + ff('IBM Plex Mono', 'ibm-plex-mono-latin', 700);
export const FONT = `"IBM Plex Sans","IBM Plex Sans Arabic",sans-serif`;

// Frame Break, 16:9. Source rect l,t,w,h goes to scale s at x,y; his head and chair stay outside the top edge.
export const FB = { l: 400, t: 610, w: 960, h: 470, s: 0.78, x: 1091, y: 634, in: 0.6, out: 0.5 };
// Page: words sit above his head on the right, the picture owns the left (x 80-1030, y 90-1000).
export const PAGE = { capRight: 80, capTop: 84, capW: 760 };

// ---- diagram kit: every part is 5px line, flat token fill ----
export const kitCss = `
  svg text{font-family:${FONT};font-weight:700;fill:var(--text)}
  .o{stroke:var(--line);stroke-width:5;stroke-linejoin:round;stroke-linecap:round}
  .dot{stroke:var(--line);stroke-width:4;stroke-linecap:round;stroke-dasharray:1 13;fill:none}
  .ar{direction:rtl;unicode-bidi:plaintext}.mono{font-family:"IBM Plex Mono",monospace!important}`;
export const pill = (id, x, y, w, txt, { fill = 'var(--surface)', color = 'var(--text)', size = 30, h = 58, ltr = false } = {}) =>
  `<g id="${id}"><rect class="o" x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}"/><text x="${x}" y="${y + h / 2 + size * 0.35}" text-anchor="middle" font-size="${size}" style="fill:${color};direction:${ltr ? 'ltr' : 'rtl'}">${txt}</text></g>`;
export const person = (id, x, y, s, fill) => `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><path class="o" d="M-46 62C-46 20-26 4 0 4S46 20 46 62Z" fill="${fill}"/><circle class="o" cx="0" cy="-26" r="27" fill="var(--surface)"/></g></g>`;
export const thief = (id, x, y, s) => `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><path class="o" d="M-50 62C-50 22-36 8-34-22C-34-54-14-62 0-62S34-54 34-22C36 8 50 22 50 62Z" fill="var(--blue)"/><path d="M-21-18C-21-38-12-44 0-44S21-38 21-18C21-4 12 4 0 4S-21-4-21-18Z" fill="hsl(214 45% 7%)"/><rect x="-13" y="-24" width="9" height="9" fill="var(--orange)"/><rect x="4" y="-24" width="9" height="9" fill="var(--orange)"/></g></g>`;
export const cursor = (id) => `<g id="${id}"><path class="o" d="M0 0L0 58L15 44L26 68L38 62L27 39L48 38Z" fill="var(--surface)"/></g>`;
// The learner's app: one window that keeps its shape in every lesson. 520x392, origin top-left.
export const app = (p) => `
  <rect class="o" width="520" height="392" rx="22" fill="var(--surface)"/><path class="o" d="M0 56H520" fill="none"/>
  <circle cx="34" cy="28" r="9" fill="var(--mint)"/><circle cx="62" cy="28" r="9" fill="var(--amber)"/><circle cx="90" cy="28" r="9" fill="var(--orange)"/>
  <text class="ar" x="480" y="96" font-size="25" style="fill:var(--muted)">الاسم</text>
  <rect class="o" x="40" y="108" width="440" height="58" rx="12" fill="var(--bg)"/>
  <text class="ar" x="460" y="147" font-size="29" clip-path="url(#${p}-c1)">أحمد محمود</text>
  <text class="ar" x="480" y="204" font-size="25" style="fill:var(--muted)">التليفون</text>
  <rect class="o" id="${p}-f2" x="40" y="216" width="440" height="58" rx="12" fill="var(--bg)"/>
  <g id="${p}-num"><text x="460" y="255" font-size="29" text-anchor="end" class="mono" clip-path="url(#${p}-c2)">010 0000 0000</text></g>
  <g id="${p}-btn"><rect class="o" x="40" y="304" width="440" height="60" rx="12" fill="var(--green)"/><text x="260" y="345" text-anchor="middle" font-size="30" style="fill:var(--on-green);direction:rtl">إرسال</text></g>
  <clipPath id="${p}-c1"><rect id="${p}-r1" x="180" y="100" width="290" height="74"/></clipPath>
  <clipPath id="${p}-c2"><rect id="${p}-r2" x="180" y="208" width="290" height="74"/></clipPath>`;
const px = (r) => `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}"/>`;
// Nino = the AI, always. Geometry copied from 9k-motion brand.js (happy face).
export const nino = `<svg viewBox="0 0 64 56" shape-rendering="crispEdges" width="192" height="168"><g fill="#2FB161">${[[20,48,4,2],[40,48,4,2],[16,50,12,6],[36,50,12,6],[2,24,6,14],[56,24,6,14],[30,4,4,4]].map(px).join('')}<path d="M10 8H54V10H56V46H54V48H10V46H8V10H10Z"/></g><g fill="#E85A02">${px([28,0,8,4])}</g><path fill="#0A111A" d="M14 12H50V14H52V42H50V44H14V42H12V14H14Z"/><path fill="rgba(255,255,255,.22)" d="M14 14H18V16H16V18H14V14Z"/><g fill="#E85A02"><path d="M20 20H28V22H30V28H26V24H22V28H18V22H20Z"/><path d="M36 20H44V22H46V28H42V24H38V28H34V22H36Z"/></g><g fill="rgba(232,90,2,.45)">${px([14,32,4,2])}${px([46,32,4,2])}</g><path fill="#2FB161" d="M18 32H46V34H44V38H40V40H24V38H20V34H18Z"/></svg>`;

// ---- added for the full intro ----
export const ninoAt = (id, x, y, w) => `<g id="${id}">${nino.replace('width="192" height="168"', `x="${x}" y="${y}" width="${w}" height="${w * 0.875}"`)}</g>`;
export const tick = (x, y, s, c = '#fff') => `<path d="M${x - 14 * s} ${y}L${x - 3 * s} ${y + 11 * s}L${x + 16 * s} ${y - 12 * s}" stroke="${c}" stroke-width="${7 * s}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
export const padlock = (id, x, y, s, fill) => `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><path class="o" d="M-22 0V-20A22 22 0 0 1 22-20V0" fill="none"/><rect class="o" x="-36" y="0" width="72" height="56" rx="12" fill="${fill}"/><circle cx="0" cy="24" r="8" fill="var(--ink)"/><path d="M0 24V38" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/></g></g>`;
export const clock = (id, x, y, r) => `<g id="${id}"><circle class="o" cx="${x}" cy="${y}" r="${r}" fill="var(--surface)"/>${[0, 90, 180, 270].map((a) => `<path class="o" d="M${x} ${y - r + 10}V${y - r + 22}" transform="rotate(${a} ${x} ${y})"/>`).join('')}<path id="${id}-h" d="M${x} ${y}V${y - r * 0.48}" stroke="var(--line)" stroke-width="9" stroke-linecap="round"/><path id="${id}-m" d="M${x} ${y}V${y - r * 0.7}" stroke="var(--orange)" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="8" fill="var(--line)"/></g>`;
export const moon = (id, x, y, s) => `<g id="${id}"><path class="o" transform="translate(${x} ${y}) scale(${s})" d="M18-42A44 44 0 1 0 42 20A36 36 0 0 1 18-42Z" fill="var(--amber)"/></g>`;
// The three opening questions. They come back with a tick when the course answers them.
const icons = { clock: `<circle class="o" r="24" fill="none"/><path class="o" d="M0-13V0H11"/>`, lock: `<path class="o" d="M-13-2V-12A13 13 0 0 1 13-12V-2" fill="none"/><rect class="o" x="-22" y="-2" width="44" height="28" rx="7" fill="none"/>`, bill: `<path class="o" d="M-19-26H19V26L9 19L0 26L-9 19L-19 26Z" fill="none"/><path class="o" d="M-8-10H8M-8 3H8"/>` };
export const qTile = (id, x, icon) => `<g id="${id}"><rect class="o" x="${x - 130}" y="864" width="260" height="104" rx="18" fill="var(--surface)"/><g transform="translate(${x - 60} 916)">${icons[icon]}</g><g id="${id}-q"><text x="${x + 58}" y="942" text-anchor="middle" font-size="72" style="fill:var(--orange)">؟</text></g><g id="${id}-ok" opacity="0"><circle cx="${x + 58}" cy="916" r="34" fill="var(--green)"/>${tick(x + 58, 916, 1.05)}</g></g>`;
export const TILES = [885, 555, 225];
// The bill rises out of a slot; clip keeps it hidden below.
export const bill = (p, x, slotY) => `<clipPath id="${p}-clip"><rect x="${x - 200}" y="-20" width="400" height="${slotY + 20}"/></clipPath><g clip-path="url(#${p}-clip)"><g id="${p}-paper"><path class="o" d="M${x - 150} ${slotY + 24}L${x - 125} ${slotY}L${x - 100} ${slotY + 24}L${x - 75} ${slotY}L${x - 50} ${slotY + 24}L${x - 25} ${slotY}L${x} ${slotY + 24}L${x + 25} ${slotY}L${x + 50} ${slotY + 24}L${x + 75} ${slotY}L${x + 100} ${slotY + 24}L${x + 125} ${slotY}L${x + 150} ${slotY + 24}V${slotY + 1000}H${x - 150}Z" fill="var(--surface)"/><text x="${x}" y="${slotY + 92}" text-anchor="middle" font-size="40" style="direction:rtl">الفاتورة</text>${Array.from({ length: 13 }, (_, i) => `<rect x="${x - 10}" y="${slotY + 128 + i * 62}" width="${100 - (i % 3) * 18}" height="13" rx="6" fill="var(--border)"/><text class="mono" x="${x - 108}" y="${slotY + 145 + i * 62}" font-size="34" style="fill:${i > 6 ? 'var(--orange)' : 'var(--text)'}">$${[1, 2, 4, 7, 11, 18, 26, 39, 58, 84, 120, 170, 240][i]}</text>`).join('')}</g></g><rect class="o" x="${x - 190}" y="${slotY - 8}" width="380" height="46" rx="14" fill="var(--blue)"/>`;
export const miniApp = (ok) => `<svg width="300" height="226" viewBox="-4 -4 528 400"><g fill="none" stroke="var(--line)" stroke-width="8"><rect width="520" height="392" rx="26" fill="var(--surface)"/><path d="M0 66H520"/><rect x="40" y="108" width="440" height="58" rx="12"/><rect x="40" y="200" width="440" height="58" rx="12"/></g><circle cx="38" cy="33" r="11" fill="var(--mint)"/><circle cx="72" cy="33" r="11" fill="var(--amber)"/><circle cx="106" cy="33" r="11" fill="var(--orange)"/>${ok ? `<circle cx="260" cy="180" r="76" fill="var(--green)"/><path d="M222 182L250 210L300 150" stroke="#fff" stroke-width="19" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` : ''}</svg>`;
export const lessonFan = `<svg width="620" height="190" viewBox="0 0 620 190">${[-3, -2, -1, 0, 1, 2, 3].map((i) => `<g transform="translate(${310 + i * 78} ${120 + Math.abs(i) * 9}) rotate(${i * 7})"><rect x="-56" y="-88" width="112" height="170" rx="14" fill="${['var(--mint)', 'var(--surface)', 'var(--amber)'][(i + 3) % 3]}" stroke="var(--line)" stroke-width="5"/><path d="M-32-56H32M-32-34H10" stroke="var(--line)" stroke-width="7" stroke-linecap="round"/></g>`).join('')}</svg>`;
// The learner's own device, with the app window (or anything 520x392) on its screen.
export const laptop = (inner) => `<rect class="o" x="270" y="250" width="640" height="492" rx="30" fill="var(--blue)"/><g transform="translate(330 300)">${inner}</g><path class="o" d="M200 742H980L950 800H230Z" fill="var(--border)"/><path class="o" d="M520 742H660V758H520Z" fill="var(--surface)"/>`;

// ---- added for the lessons (first used in c1-l01) ----
// Section tab: rises from behind the first caption card of a lesson part. Same in every lesson. Pass as a caption's `peek.art`.
const tab = (label, fill, color, icon) => `<svg width="400" height="180" viewBox="0 0 400 180"><rect x="4" y="4" width="392" height="200" rx="24" fill="${fill}" stroke="var(--line)" stroke-width="5"/><text x="300" y="86" text-anchor="end" font-size="62" font-weight="700" fill="${color}" direction="rtl" style="text-anchor:start">${label}</text><g transform="translate(346 64)">${icon}</g></svg>`;
export const tabProblem = tab('المشكلة', 'var(--orange)', '#000', '<path d="M0-24V6" stroke="#fff" stroke-width="13" stroke-linecap="round"/><circle cy="25" r="8" fill="#fff"/>');
export const tabSolution = tab('الحل', 'var(--green)', '#fff', '<path d="M-20 2L-5 17L22-15" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>');
export const TAB = { left: 44, top: -112 };
// The course road: four stages, first on the right. Light stage i with pop('#<p>i-on').
export const STAGES = ['التجهيز', 'البناء', 'النشر', 'بعد النشر'], ROADX = [910, 667, 423, 180];
export const road = (p, y) => `<g id="${p}"><path class="dot" d="M180 ${y}H910" style="stroke-width:7"/>${ROADX.map((x, i) => `<circle cx="${x}" cy="${y}" r="58" fill="var(--bg)"/><g id="${p}${i + 1}"><circle class="o" cx="${x}" cy="${y}" r="46" fill="var(--surface)"/><text data-layout-allow-overlap x="${x}" y="${y + 18}" text-anchor="middle" font-size="50">${i + 1}</text><g id="${p}${i + 1}-on" opacity="0"><circle class="o" cx="${x}" cy="${y}" r="54" fill="var(--green)"/><text x="${x}" y="${y + 20}" text-anchor="middle" font-size="58" style="fill:#fff">${i + 1}</text></g><text x="${x}" y="${y + 112}" text-anchor="middle" font-size="42" style="direction:rtl">${STAGES[i]}</text></g>`).join('')}</g>`;
