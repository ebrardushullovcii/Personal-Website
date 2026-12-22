// The charcoal grill at the end of the line, drawn at build time from the measurements of a real 57 cm kettle: 305 wide, 530 high.
// The lid hangs behind the bowl in its wire cradle, the ash pan sits under the vents, a wire rack holds the legs apart.
import { line, n, shape } from "./lines.js";

/* ---------- the bowl, the lid behind it ---------- */
const SHELL = shape([[178, 3], [202, 9], [226, 22], [246, 40], [261, 61], [272, 86], [280, 110], [283, 135], [281, 160], [273, 186], [260, 206], [242, 222]], [[242, 222], [190, 200], [120, 150]], [[120, 150], [110, 132], [103, 112], [98, 92], [97, 70], [101, 46], [110, 24], [125, 9], [150, 1], [178, 3]]);
const INSIDE = shape([[150, 5], [182, 9], [208, 24], [230, 44], [247, 68], [260, 95], [268, 122], [271, 146], [267, 172]], [[267, 172], [190, 190], [122, 150]], [[122, 150], [112, 130], [106, 110], [102, 90], [101, 70], [105, 48], [114, 27], [128, 12], [150, 5]]);
const LEFT = 16;
const RIGHT = 250;
const RIM = 160;
const MID = (LEFT + RIGHT) / 2;
const RX = (RIGHT - LEFT) / 2;
const RY = 22; // a little more from above than the measurements, to see the coals
const BOWL = shape([[LEFT + 2, RIM + 4], [20, 186], [27, 210], [38, 231], [51, 249], [67, 262], [85, 272]], [[85, 272], [112, 278], [160, 278], [190, 273]], [[190, 273], [208, 262], [223, 248], [236, 231], [245, 211], [249, 190], [RIGHT - 1, RIM + 4]]);

/* ---------- what is cooking ---------- */
const shades = { meat: ["#dba068", "#a45c2f", "#592b16"], red: ["#f58a70", "#c9402f", "#7a1f19"], green: ["#a9d37a", "#679c4a", "#38602f"], onion: ["#fff6e2", "#e8cfa4", "#a98253"] };
const fills = Object.entries(shades).map(([id, [a, b, c]]) => `<linearGradient id="g-${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join("");
const FOOD = [["meat", 27], ["red", 13], ["meat", 26], ["onion", 10], ["green", 13], ["meat", 27], ["red", 13]];
const skewer = (from, y, size, shift, tilt) => {
  let x = from;
  const bites = [...FOOD.slice(shift), ...FOOD.slice(0, shift)].map(([kind, wide]) => {
    const w = wide * size;
    const h = (kind === "meat" ? 24 : 20) * size;
    const at = x;
    x += w + 1.6;
    const marks = kind === "meat" ? `<path class="char" d="M${n(at + w * 0.33)} ${n(y - h * 0.4)}l${n(-w * 0.12)} ${n(h * 0.8)}M${n(at + w * 0.71)} ${n(y - h * 0.4)}l${n(-w * 0.12)} ${n(h * 0.8)}" stroke="#2a110a" stroke-width="${n(3.6 * size)}" stroke-linecap="round"/>` : "";
    return `<rect x="${n(at)}" y="${n(y - h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n((kind === "meat" ? 8 : 4.6) * size)}" fill="url(#g-${kind})"/>${marks}<path d="M${n(at + w * 0.24)} ${n(y - h * 0.32)}h${n(w * 0.46)}" stroke="#fff" stroke-opacity=".42" stroke-width="${n(2.4 * size)}" stroke-linecap="round"/>`;
  }).join("");
  return `<g transform="rotate(${tilt} ${MID} ${y})"><path d="M${n(from - 16)} ${y}H${n(x + 34)}" stroke="#dfe4ec" stroke-width="${n(3 * size)}" stroke-linecap="round"/><rect x="${n(x + 24)}" y="${n(y - 5 * size)}" width="${n(44 * size)}" height="${n(10 * size)}" rx="${n(5 * size)}" fill="url(#g-plank)"/><path d="M${n(x + 32)} ${n(y - 2 * size)}h${n(26 * size)}" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/><g class="bites">${bites}</g></g>`;
};
const coals = Array.from({ length: 23 }, (_, i) => {
  const angle = i * 2.399;
  const far = Math.sqrt((i + 0.5) / 23);
  const x = MID + Math.cos(angle) * far * (RX - 20);
  const y = RIM + 4 + Math.sin(angle) * far * (RY - 7);
  const r = 10 + (i % 4) * 2;
  const lump = Array.from({ length: 6 }, (_, k) => `${n(x + Math.cos(k * 1.047 + i) * r * (0.8 + ((i * 7 + k * 5) % 5) * 0.08))} ${n(y + Math.sin(k * 1.047 + i) * r * 0.46)}`).join("L");
  return i % 3 === 1 ? `<path class="ember" style="--n:${i}" d="M${lump}Z" fill="#ffb648" stroke="#fff0bd" stroke-width="1.400"/>` : `<path d="M${lump}Z" fill="${i % 2 ? "#4a1a11" : "#2b1210"}" stroke="#ff7f2f" stroke-opacity=".85" stroke-width="1.800"/>`;
}).join("");
const flame = (x, y, size, i) => `<path class="flame" style="--n:${i}" transform="translate(${x} ${y}) scale(${size})" d="M0 0C-8-6-7-14-1-24-1-15 7-15 7-7 7-3 4 0 0 0Z" fill="url(#g-flame)"/>`;
const grate = Array.from({ length: 19 }, (_, i) => {
  const k = (i - 9) / 9.6;
  const deep = (RY - 4) * Math.sqrt(1 - k * k);
  return `M${n(MID + k * (RX - 12))} ${n(RIM - 1 - deep)}L${n(MID + k * (RX - 6))} ${n(RIM + 2 + deep)}`;
}).join("");

/* ---------- what it stands on ---------- */
const tube = (x1, y1, x2, y2, w = 9) => `<path d="M${x1} ${y1} ${x2} ${y2}" stroke="#4a515d" stroke-width="${w + 2}" stroke-linecap="round"/><path d="M${x1} ${y1} ${x2} ${y2}" stroke="#aeb7c4" stroke-width="${w - 1}" stroke-linecap="round"/><path d="M${x1 - 1.6} ${y1} ${x2 - 1.6} ${y2}" stroke="#f3f6fa" stroke-width="2.600" stroke-linecap="round"/><path d="M${x1 + 2.6} ${y1} ${x2 + 2.6} ${y2}" stroke="#565e6b" stroke-width="1.800" stroke-linecap="round" opacity=".8"/>`;
const wheel = (x, y, rx, ry, turn) => `<g transform="translate(${x} ${y}) rotate(${turn})"><ellipse cx="-5" rx="${rx}" ry="${ry}" fill="#0e1013"/><ellipse rx="${rx}" ry="${ry}" fill="#2a2e36"/><ellipse rx="${rx}" ry="${ry}" fill="none" stroke="#59616e" stroke-width="1.600" opacity=".8"/><ellipse rx="${rx - 7}" ry="${ry - 9}" fill="#171a1f"/>${[0, 72, 144, 216, 288].map((a) => { const c = Math.cos(a / 57.3), s = Math.sin(a / 57.3); return `<path d="M${n(c * 6)} ${n(s * 8)}L${n(c * (rx - 7))} ${n(s * (ry - 9))}" stroke="#3b414c" stroke-width="8" stroke-linecap="round"/><path d="M${n(c * 6)} ${n(s * 8)}L${n(c * (rx - 9))} ${n(s * (ry - 11))}" stroke="#59616e" stroke-width="1.800"/>`; }).join("")}<ellipse rx="7" ry="9" fill="#4a515d"/><ellipse rx="3" ry="4" fill="#aeb7c4"/></g>`;
const holes = Array.from({ length: 10 }, (_, i) => { const k = (i - 4.5) / 5.4; return `<ellipse cx="${n(145 + k * 42)}" cy="${n(288 - k * k * 4)}" rx="${n(3.4 * Math.sqrt(1 - k * k * 0.7))}" ry="3.600" fill="#171a1f"/>`; }).join("");

/* Turned round, so that the lid hangs away from him and the handle is on his side. */
export const grill = () => `<svg class="grill-art" viewBox="0 0 305 530" width="305" height="530" aria-hidden="true"><defs>${fills}
  <linearGradient id="g-bowl" gradientUnits="userSpaceOnUse" x1="${LEFT}" y1="0" x2="${RIGHT}" y2="0"><stop stop-color="#0f1116"/><stop offset=".05" stop-color="#5d6675"/><stop offset=".13" stop-color="#262b35"/><stop offset=".3" stop-color="#1a1d24"/><stop offset=".44" stop-color="#343a46"/><stop offset=".52" stop-color="#1a1d24"/><stop offset=".86" stop-color="#101217"/><stop offset=".95" stop-color="#4a5260"/><stop offset="1" stop-color="#14161b"/></linearGradient>
  <linearGradient id="g-under" gradientUnits="userSpaceOnUse" x1="0" y1="${RIM}" x2="0" y2="280"><stop stop-color="#07080a" stop-opacity="0"/><stop offset=".55" stop-color="#07080a" stop-opacity=".3"/><stop offset="1" stop-color="#050608" stop-opacity=".92"/></linearGradient>
  <linearGradient id="g-shell" gradientUnits="userSpaceOnUse" x1="180" y1="0" x2="285" y2="170"><stop stop-color="#59616f"/><stop offset=".4" stop-color="#2a2f39"/><stop offset="1" stop-color="#101217"/></linearGradient>
  <radialGradient id="g-inside" gradientUnits="userSpaceOnUse" cx="170" cy="176" r="150"><stop stop-color="#b4501d"/><stop offset=".3" stop-color="#63301b"/><stop offset=".62" stop-color="#251a1c"/><stop offset="1" stop-color="#121419"/></radialGradient>
  <linearGradient id="g-steel" gradientUnits="userSpaceOnUse" x1="100" y1="0" x2="190" y2="0"><stop stop-color="#7d8696"/><stop offset=".2" stop-color="#dfe5ec"/><stop offset=".42" stop-color="#a9b2bf"/><stop offset=".55" stop-color="#f3f6f9"/><stop offset=".75" stop-color="#98a1ae"/><stop offset="1" stop-color="#656d7a"/></linearGradient>
  <linearGradient id="g-pan" gradientUnits="userSpaceOnUse" x1="88" y1="0" x2="188" y2="0"><stop stop-color="#3a404b"/><stop offset=".2" stop-color="#1a1d23"/><stop offset=".8" stop-color="#121419"/><stop offset="1" stop-color="#3a404b"/></linearGradient>
  <linearGradient id="g-plank" x2="0" y2="1"><stop stop-color="#cf9c66"/><stop offset="1" stop-color="#7a5230"/></linearGradient>
  <linearGradient id="g-paper"><stop stop-color="#d9b88c"/><stop offset=".6" stop-color="#bd9867"/><stop offset="1" stop-color="#8f6d44"/></linearGradient>
  <linearGradient id="g-flame" x2="0" y2="1"><stop stop-color="#ff7a2a" stop-opacity=".2"/><stop offset=".5" stop-color="#ff9a34"/><stop offset="1" stop-color="#ffe9a6"/></linearGradient>
  <radialGradient id="g-fire"><stop stop-color="#fff2b9"/><stop offset=".3" stop-color="#ffbf55"/><stop offset=".68" stop-color="#f4691f"/><stop offset="1" stop-color="#8e260e"/></radialGradient>
  <clipPath id="g-open"><ellipse cx="${MID}" cy="${RIM}" rx="${RX - 4}" ry="${RY - 2}"/></clipPath>
</defs>
  <g transform="matrix(-1 0 0 1 305 0)" fill="none" stroke-linejoin="round">
    ${wheel(101, 409, 31, 37, 9)}${tube(116, 340, 112, 414)}
    <g stroke="#1b1e25" stroke-linecap="round"><path d="M113 417 245 457" stroke-width="7"/><path d="M42 474 113 417M42 474 245 458M42 474 146 444M97 457 137 421M97 457 230 450M146 444 160 429M146 444 206 442M146 444 182 435" stroke-width="2.800"/></g><path d="M113 415 245 455" stroke="#59616e" stroke-width="1.600"/>
    <path d="${SHELL}" fill="url(#g-shell)"/><path d="${shape([[180, 6], [202, 12], [222, 24], [240, 41]], [[240, 41], [239, 49], [232, 49]], [[232, 49], [222, 38], [204, 22], [180, 6]])}" fill="#f2f5fa" opacity=".85"/>
    <path d="${INSIDE}" fill="url(#g-inside)"/><path d="${line([[122, 150], [112, 130], [106, 110], [102, 90], [101, 70], [105, 48], [114, 27], [128, 12], [150, 5], [182, 9], [208, 24], [230, 44], [247, 68], [260, 95], [268, 122], [271, 146], [267, 172]])}" stroke="#8d97a6" stroke-width="2.600"/><path d="${line([[118, 130], [110, 104], [108, 76], [113, 48], [128, 26], [150, 16]])}" stroke="#fff" stroke-opacity=".13" stroke-width="8" stroke-linecap="round"/>
    <g fill="#0b0c0f"><ellipse cx="171" cy="82" rx="4.600" ry="5.600" transform="rotate(-14 171 82)"/><ellipse cx="188" cy="81" rx="4.600" ry="5.600" transform="rotate(-14 188 81)"/><ellipse cx="176" cy="100" rx="4.600" ry="5.600" transform="rotate(-14 176 100)"/><ellipse cx="193" cy="99" rx="4.600" ry="5.600" transform="rotate(-14 193 99)"/></g><g fill="#8d97a6"><circle cx="182" cy="90.500" r="2.400"/><circle cx="218" cy="67" r="3.400"/><circle cx="231" cy="119" r="3.400"/></g>
    <path d="M252 171 274 176" stroke="#14161b" stroke-width="10" stroke-linecap="round"/><path d="M254 169 272 173" stroke="#7d8696" stroke-width="2.600" stroke-linecap="round"/><circle cx="279" cy="173" r="5" stroke="#dfe5ec" stroke-width="3"/>
    <path d="${shape([[88, 308], [87, 334], [93, 346], [106, 353], [137, 357], [166, 353], [181, 346], [189, 333], [188, 306]])}" fill="url(#g-pan)"/><path d="M98 344Q136 356 176 344" stroke="#6b7382" stroke-width="2" opacity=".7"/>
    <path d="M100 262H190V290Q145 300 100 290Z" fill="#0b0d11"/><path d="${shape([[101, 276], [145, 284], [188, 275]], [[188, 275], [188, 314]], [[188, 314], [166, 321], [145, 323], [122, 321], [102, 315]])}" fill="url(#g-steel)"/>${holes}<path d="M104 298Q145 304 186 296" stroke="#20242b" stroke-width="3.600"/><path d="M103 316Q145 326 187 315" stroke="#fff" stroke-opacity=".7" stroke-width="1.600"/><path d="M142 319 154 317 164 328 151 330Z" stroke="#eef2f6" stroke-width="3.200"/><path d="M186 292 214 294Q222 297 213 301L190 299Z" fill="#c3cad4"/>
    <path d="${BOWL}" fill="url(#g-bowl)"/><path d="${BOWL}" fill="url(#g-under)"/><path d="${line([[24, 196], [32, 222], [47, 245], [66, 260]])}" stroke="#aab4c3" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/><path d="${line([[246, 190], [241, 213], [229, 236]])}" stroke="#ffab62" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>
    ${tube(98, 280, 23, 512)}<path d="M16 514 29 518 26 527 13 523Z" fill="#101217"/>${tube(188, 278, 251, 438)}
    <path d="M94 270 106 272 101 300 89 296ZM181 272 193 269 200 292 188 297Z" fill="#14161b" stroke="#3b414c" stroke-width="1.400"/><circle cx="97.500" cy="286" r="2" fill="#8d97a6"/><circle cx="191" cy="283" r="2" fill="#8d97a6"/>
    ${wheel(272, 464, 32, 41, 7)}
    <ellipse cx="${MID}" cy="${RIM}" rx="${RX}" ry="${RY}" fill="#0a0b0f"/>
    <g clip-path="url(#g-open)"><ellipse cx="${MID}" cy="${RIM + 4}" rx="${RX - 9}" ry="${RY - 3}" fill="url(#g-fire)" class="fire"/>${coals}</g>${flame(84, 158, 1.1, 1)}${flame(128, 152, 1.45, 2)}${flame(178, 157, 1.05, 3)}
    <g clip-path="url(#g-open)"><path d="${grate}" stroke="#15171d" stroke-width="2.800"/><path d="${grate}" stroke="#ffb978" stroke-opacity=".4" stroke-width="1"/></g>
    <ellipse cx="${MID}" cy="${RIM}" rx="${RX}" ry="${RY}" stroke="#98a2b0" stroke-width="4"/>
  </g>
  ${skewer(96, 145, 0.86, 0, 1)}${skewer(88, 170, 1.02, 3, -1.2)}
  <g transform="matrix(-1 0 0 1 305 0)" fill="none"><path d="M${LEFT} ${RIM}A${RX} ${RY} 0 0 0 ${RIGHT} ${RIM}" stroke="#d5dbe4" stroke-width="4.200"/><path d="M${LEFT} ${RIM + 1}A${RX} ${RY} 0 0 0 ${MID - 30} ${RIM + RY}" stroke="#ffc489" stroke-width="3" stroke-linecap="round"/>
    <path d="M36 184 58 186" stroke="#3b414c" stroke-width="9" stroke-linecap="round"/><path d="${shape([[1, 178], [6, 172], [16, 172], [32, 177], [48, 179]], [[48, 179], [52, 184], [48, 190]], [[48, 190], [30, 190], [12, 187], [3, 183], [1, 178]])}" fill="#1b1e24" stroke="#4a515d" stroke-width="1.600"/><path d="M9 177 42 182" stroke="#6b7382" stroke-width="2.400" stroke-linecap="round" opacity=".8"/>
    <path d="M58 184 64 180 67 196 100 199Q106 201 100 203L60 203 55 197Z" fill="#dfe5ec" stroke="#7d8696" stroke-width="1.200"/><path d="M78 199v52M90 200v46" stroke="#c3cad4" stroke-width="4" stroke-linecap="round"/><path d="M73 250h10l-1 22q-4 4-8 0zM86 244q4-4 8 0l-1 26q-3 3-6 0z" fill="#1b1e24" stroke="#4a515d" stroke-width="1.200"/></g>
</svg>`;

/* a paper bag of charcoal, open at the top */
export const bag = () => `<svg class="bag" viewBox="0 0 44 58" width="44" height="58" aria-hidden="true"><path d="M5 12 9 4l5 4 5-6 6 5 5-5 5 6 4 5z" fill="#1c1a1e"/><path d="M3 10q5 3 9 0t9 1 9-1 10 0l1 46H4z" fill="url(#g-paper)"/><path d="M3 10q5 3 9 0t9 1 9-1 10 0" fill="none" stroke="#f0d9b6" stroke-width="1.200"/><path d="M12 28h20v14H12z" fill="#2a221c"/><path d="M22 30c-3 3-4 5-4 7a4 4 0 0 0 8 0c0-1.500-1-2.500-1.500-3.500-.5 1-1 1.300-1.500 1.300.5-1.800 0-3.500-1-4.800z" fill="#ffb454"/><path d="M36 14l2 40" stroke="#000" stroke-opacity=".18" stroke-width="3"/></svg>`;

/* a line of bulbs between two posts */
const ACROSS = 560;
const TALL = 328;
const sag = (x) => 16 + 46 * (1 - ((x - ACROSS / 2) / (ACROSS / 2)) ** 2);
export const bulbs = () => {
  const at = Array.from({ length: 12 }, (_, i) => 28 + (i * (ACROSS - 56)) / 11);
  const post = (x, seed) => `<rect x="${x - 3.5}" y="7" width="7" height="${TALL - 7}" rx="3" fill="url(#b-post)"/><path d="M${x - 1.7} 14V${TALL - 4}" stroke="#fff" stroke-opacity=".13" stroke-width="1.200"/><g transform="translate(${x} 0)" fill="url(#b-snow)"><path d="M-7 8.500C-7.500 2.500-3.500 0 .5 0S7.500 3 7 8.500C5.500 11 4 9 2.500 10S-1 12-2.500 9.800-6 10.500-7 8.500Z"/><path d="M${-25 - seed} ${TALL}C${-16 - seed} ${TALL - 2}-11 ${TALL - 11} 1 ${TALL - 11}S${17 + seed} ${TALL - 3} ${26 + seed} ${TALL}Z"/></g>`;
  return `<svg class="bulbs" viewBox="0 0 ${ACROSS} ${TALL}" width="${ACROSS}" height="${TALL}" aria-hidden="true"><defs><linearGradient id="b-snow" x2="0" y2="1"><stop stop-color="#fff" style="stop-color:color-mix(in srgb, var(--lit, #e6e4ee) 75%, #fff)"/><stop offset="1" stop-color="#a9a3c4" style="stop-color:var(--shade, #a9a3c4)"/></linearGradient><linearGradient id="b-post"><stop stop-color="#7a5a40"/><stop offset="1" stop-color="#3a2a22"/></linearGradient><radialGradient id="b-halo"><stop stop-color="#ffd38a" stop-opacity=".85"/><stop offset=".35" stop-color="#ffb85c" stop-opacity=".34"/><stop offset="1" stop-color="#ffb454" stop-opacity="0"/></radialGradient></defs>
  ${post(8, 0)}${post(ACROSS - 8, 5)}
  <path d="M8 16${Array.from({ length: 28 }, (_, i) => { const x = 8 + ((i + 1) * (ACROSS - 16)) / 28; return `L${n(x)} ${n(sag(x))}`; }).join("")}" fill="none" stroke="#1a1520" stroke-width="1.800"/>
  ${at.map((x, i) => `<g transform="translate(${n(x)} ${n(sag(x))})"><circle cy="12" r="21" fill="url(#b-halo)" class="halo" style="--n:${i % 5}"/><path d="M0 0v5" stroke="#1a1520" stroke-width="3.600"/><circle cy="10.500" r="5.200" fill="#fff0c9"/><circle cy="10.500" r="5.200" fill="none" stroke="#ffc36b" stroke-width="1.400"/></g>`).join("")}
</svg>`;
};
