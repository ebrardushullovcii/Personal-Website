// The drive-in around ShowTracker's screen: neon letters on the roof of it, steel legs, and the cars that got there first.
// The cars are drawn from behind and in millimetres, y up from the ground: a Golf 2, a Zastava 750 and a Mercedes W123.
import { back, line, n, shape } from "./lines.js";

const K = 0.0745;
const mm = (run) => run.map(([x, y]) => [n(x * K, 2), n(-y * K, 2)]);
const flip = (run) => back(run.map(([x, y]) => [-x, y]));
/* half an outline, from the middle of the roof down to the middle of the floor, and the same again on the other side */
const whole = (...half) => shape(...half.map(mm), ...back(half).map((run) => mm(flip(run))));
const both = (draw) => [1, -1].map(draw).join("");
const box = (x1, y1, x2, y2, r, fill, more = "") => `<rect x="${n(Math.min(x1, x2) * K, 2)}" y="${n(-Math.max(y1, y2) * K, 2)}" width="${n(Math.abs(x2 - x1) * K, 2)}" height="${n(Math.abs(y2 - y1) * K, 2)}" rx="${n(r * K, 2)}" fill="${fill}"${more}/>`;
const tyre = (from, to, high) => box(-from, 70, from, high, 60, "#05060a") + both((s) => box(s * from, 0, s * to, high, 62, "#0c0d12") + box(s * (from + 34), 16, s * (from + 48), high, 6, "#23262f") + box(s * (to - 48), 16, s * (to - 34), high, 6, "#23262f"));
/* people, against the light of the screen */
const head = (x, y, r = 100, wide = 215) => `<path d="${shape(mm([[x - wide, 860], [x - wide * 0.94, y - 190], [x - wide * 0.6, y - 138], [x - r * 0.5, y - 104]]), mm([[x - r * 0.5, y - 104], [x - r * 0.46, y - 60]]), mm([[x - r * 0.46, y - 60], [x + r * 0.46, y - 60]]), mm([[x + r * 0.46, y - 60], [x + r * 0.5, y - 104]]), mm([[x + r * 0.5, y - 104], [x + wide * 0.6, y - 138], [x + wide * 0.94, y - 190], [x + wide, 860]]))}" fill="#0b0c12"/><ellipse cx="${n(x * K, 2)}" cy="${n(-(y + 6) * K, 2)}" rx="${n(r * 0.86 * K, 2)}" ry="${n(r * 1.08 * K, 2)}" fill="#0b0c12"/>`;
const plate = (y, wide = 240) => box(-wide, y - 55, wide, y + 55, 14, "#c9ccd6") + box(-wide, y - 55, -wide + 62, y + 55, 14, "#2c4a9a") + `<path d="M${n((-wide + 110) * K, 2)} ${n(-y * K, 2)}H${n((wide - 50) * K, 2)}" stroke="#262a36" stroke-width="3.200" stroke-dasharray="3.400 1.700"/>`;

const car = ({ id, paint, roof, pillar, side, window: glass, people, art, on }) => {
  const outline = whole(roof, pillar, ...side);
  const pane = whole(...glass);
  const rim = line(...[mm(flip(pillar)), mm(flip(roof)), mm(roof), mm(pillar)]);
  return `<svg class="d-car d-${id}${on ? " is-braking" : ""}" viewBox="-70 -114 140 118" aria-hidden="true"><defs><linearGradient id="d-${id}" x2="0" y2="1"><stop stop-color="${paint[0]}"/><stop offset=".42" stop-color="${paint[1]}"/><stop offset="1" stop-color="${paint[2]}"/></linearGradient><clipPath id="d-${id}-pane"><path d="${pane}"/></clipPath></defs>
    <ellipse rx="66" ry="3.400" cy="-.500" fill="#04050a" opacity=".62"/>${art.under}<path d="${outline}" fill="url(#d-${id})"/><path d="${pane}" fill="url(#d-lit)"/><g clip-path="url(#d-${id}-pane)">${people}<path d="M-60-104-22-104-46-60-70-60Z" fill="#fff" opacity=".07"/></g><path d="${pane}" fill="none" stroke="#07080c" stroke-width="1.700"/>${art.over}<path d="${rim}" fill="none" stroke="#ffd9d2" stroke-opacity=".62" stroke-width="1.100"/><path d="${line(mm(flip(roof)), mm(roof))}" fill="none" stroke="#e4e9ff" stroke-width="2.600" stroke-linecap="round" opacity=".82" transform="translate(0 -.900)"/></svg>`;
};
const lamp = (paths) => `<g class="d-lamps">${paths}</g>`;
const red = (s, x1, y1, x2, y2, r = 20) => box(s * x1, y1, s * x2, y2, r, "var(--lamp, #7b1d20)");

const golf = () => car({
  id: "golf", paint: ["#5a2a31", "#38191f", "#1c0e13"],
  roof: [[0, 1415], [280, 1411], [480, 1394], [585, 1350]], pillar: [[585, 1350], [700, 1130], [796, 920]],
  side: [[[796, 920], [824, 860], [832, 760]], [[832, 760], [832, 600], [816, 380], [790, 215]], [[790, 215], [0, 215]]],
  window: [[[0, 1318], [430, 1314], [520, 1290]], [[520, 1290], [622, 1100], [700, 938]], [[700, 938], [660, 912], [0, 912]]],
  people: head(-330, 1150) + head(330, 1120, 94, 200), on: true,
  art: {
    under: tyre(560, 750, 420),
    over: both((s) => `<path d="${line(mm([[s * 800, 900], [s * 560, 890]]))}" stroke="#0c0a0e" stroke-width="1"/>`) + lamp(both((s) => red(s, 560, 700, 812, 858) + box(s * 700, 780, s * 806, 852, 10, "#b9702c") + box(s * 566, 706, s * 660, 764, 8, "#a9adb8"))) + box(-540, 690, 540, 870, 22, "#1a0c10") + plate(780) + box(-838, 370, 838, 560, 40, "#0d0e13") + `<path d="${line(mm([[-826, 554], [826, 554]]))}" stroke="#4a4f5d" stroke-width=".900"/>` + box(-590, 190, -500, 245, 20, "#8a909e") + `<path d="${line(mm([[-30, 926], [200, 938], [440, 966]]))}" fill="none" stroke="#07080c" stroke-width="1.300" stroke-linecap="round"/>`,
  },
});
const zastava = () => car({
  id: "zastava", paint: ["#c9c2a9", "#857d6c", "#3a352f"],
  roof: [[0, 1405], [220, 1396], [390, 1352], [476, 1270]], pillar: [[476, 1270], [560, 1090], [612, 900]],
  side: [[[612, 900], [664, 800], [694, 640], [692, 460], [668, 300]], [[668, 300], [600, 236], [0, 226]]],
  window: [[[0, 1262], [250, 1254], [330, 1216]], [[330, 1216], [380, 1090], [412, 980]], [[412, 980], [360, 944], [0, 940]]],
  people: head(-186, 1108, 88, 176) + head(196, 1072, 80, 160),
  art: {
    under: tyre(490, 612, 380),
    over: `<path d="${whole([[0, 884], [300, 878], [386, 846]], [[386, 846], [420, 660], [424, 500]], [[424, 500], [380, 470], [0, 466]])}" fill="none" stroke="#2a2620" stroke-width="1"/>` + both((s) => Array.from({ length: 6 }, (_, i) => `<path d="${line(mm([[s * 90, 830 - i * 26], [s * (330 + i * 4), 826 - i * 26]]))}" stroke="#211d18" stroke-width="1.100"/>`).join("")) + lamp(both((s) => `<ellipse cx="${n(s * 562 * K, 2)}" cy="${n(-690 * K, 2)}" rx="3.700" ry="6" fill="var(--lamp, #7b1d20)" stroke="#b9bcc4" stroke-width=".900"/><path d="M${n(s * 562 * K - 3, 2)} ${n(-735 * K, 2)}h6" stroke="#c98a3f" stroke-width="2.400"/>`)) + plate(560, 200) + box(-664, 340, 664, 398, 26, "#b8bdc9") + both((s) => box(s * 330, 320, s * 380, 440, 20, "#d6dae3")),
  },
});
const mercedes = () => car({
  id: "benz", paint: ["#3d5a63", "#23373f", "#121c22"],
  roof: [[0, 1438], [260, 1432], [450, 1408], [548, 1362]], pillar: [[548, 1362], [660, 1130], [742, 945]],
  side: [[[742, 945], [820, 916], [850, 840]], [[850, 840], [862, 640], [850, 400], [824, 235]], [[824, 235], [0, 235]]],
  window: [[[0, 1346], [390, 1340], [486, 1314]], [[486, 1314], [580, 1120], [640, 968]], [[640, 968], [600, 944], [0, 944]]],
  people: head(-330, 1160, 96, 200) + head(20, 1078, 74, 140) + head(350, 1140, 92, 195),
  art: {
    under: tyre(600, 790, 430),
    over: `<path d="${line(mm([[-742, 930], [0, 938], [742, 930]]))}" fill="none" stroke="#8fa9b2" stroke-opacity=".5" stroke-width="1"/>` + lamp(both((s) => red(s, 470, 640, 842, 812, 26) + box(s * 742, 646, s * 838, 806, 18, "#b9702c") + box(s * 478, 646, s * 556, 806, 12, "#9a9eaa") + Array.from({ length: 4 }, (_, i) => `<path d="${line(mm([[s * 474, 672 + i * 36], [s * 840, 672 + i * 36]]))}" stroke="#16090b" stroke-width=".800"/>`).join(""))) + plate(726) + box(-874, 385, 874, 545, 60, "#b4bac6") + box(-860, 440, 860, 490, 20, "#15171d") + box(410, 205, 500, 262, 20, "#8a909e"),
  },
});

const speaker = () => `<svg class="d-speaker" viewBox="0 0 26 84" aria-hidden="true"><path d="M13 84V8" stroke="#07080c" stroke-width="5.400"/><path d="M12.200 84V8" stroke="#565d6c" stroke-width="2.600"/><ellipse cx="13" cy="83" rx="9" ry="1.800" fill="#05060a"/>${[-1, 1].map((s) => `<g transform="translate(${13 + s * 6.600} 21)"><path d="M0-7V-12H${-s * 6}" fill="none" stroke="#6c7382" stroke-width="1.200"/><rect x="-5.600" y="-7" width="11.200" height="15" rx="2.600" fill="#7e8798"/><rect x="-5.600" y="-7" width="11.200" height="15" rx="2.600" fill="none" stroke="#1a1d25" stroke-width=".900"/><path d="M-3.400-3.600h6.800M-3.400-.900h6.800M-3.400 1.800h6.800" stroke="#1d2029" stroke-width="1.200"/><circle cy="5.200" r="1.100" fill="#ffb04a"/></g>`).join("")}<circle cx="13" cy="7" r="2.600" fill="#ffd28a"/></svg>`;

/* neon tubes in front of painted letters, and the board with the loose letters underneath */
const LETTERS = [["M0 0V64H17C35 64 43 50 43 32 43 14 35 0 17 0Z", 43], ["M0 64V0H21C35 0 41 7 41 17.500 41 28 35 35 21 35H0M21 35 42 64", 42], ["M0 0V64", 0], ["M0 0 23 64 46 0", 46], ["M37 0H0V64H37M0 32H31", 37], ["M0 32H19", 19], ["M0 0V64", 0], ["M0 0V64M41 0V64M3.500 6 37.500 58", 41]];
const GAP = 31.5;
const long = LETTERS.reduce((sum, [, w]) => sum + w, 0) + GAP * (LETTERS.length - 1);
let at = 360 - long / 2;
const WORD = LETTERS.map(([d, w]) => { const g = `<path transform="translate(${n(at)} 9)" d="${d}"/>`; at += w + GAP; return g; }).join("");
const word = (attrs) => `<use href="#d-word" ${attrs}/>`;
const bulbs = Array.from({ length: 27 }, (_, i) => `<circle style="--n:${i % 3}" cx="${n(148 + i * 16.31)}" cy="121.500" r="2.500"/>`).join("");
const sign = () => `<svg class="d-sign" viewBox="0 0 720 134" aria-hidden="true"><defs><g id="d-word" fill="none" stroke-miterlimit="1.500">${WORD}</g><linearGradient id="d-letter" gradientUnits="userSpaceOnUse" x1="0" y1="-6" x2="0" y2="70"><stop stop-color="#e4493e"/><stop offset="1" stop-color="#8d2022"/></linearGradient><linearGradient id="d-lit" x2="0" y2="1"><stop stop-color="#8d6f86"/><stop offset=".55" stop-color="#4f4660"/><stop offset="1" stop-color="#292a3b"/></linearGradient><filter id="d-soft" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="9"/></filter></defs>
    <g fill="none" stroke="#434a59" stroke-width="2.600"><path d="M112 134V30M608 134V30M200 134V20M520 134V20M360 134V14"/><path d="M112 134 200 34M200 134 112 34M520 134 608 34M608 134 520 34" stroke-width="1.500"/><path d="M104 30H616M104 79H616" stroke="#5b6374"/></g>
    <g class="d-glow" filter="url(#d-soft)">${word('stroke="#ff4a3c" stroke-width="19"')}</g>
    ${word('stroke="#240a0d" stroke-width="17" stroke-linecap="square" transform="translate(3 3.500)"')}${word('stroke="#f0d8c6" stroke-width="17" stroke-linecap="square"')}${word('stroke="url(#d-letter)" stroke-width="14" stroke-linecap="square"')}<g class="d-neon" stroke-linecap="round" stroke-linejoin="round">${word('stroke="#ff9a86" stroke-width="6.500" stroke-opacity=".6"')}${word('stroke="#fff4ee" stroke-width="2.600"')}</g>
    <rect x="136" y="84" width="448" height="44" rx="3" fill="#8f2226"/><rect x="142" y="88" width="436" height="28" fill="#f5edd9"/><path d="M142 97.500H578M142 107H578" stroke="#d8ccb2" stroke-width="1"/><text class="d-now" x="154" y="107.500">NOW SHOWING</text><text class="d-title" x="566" y="110" text-anchor="end">SHOWTRACKER</text><g class="d-bulbs">${bulbs}</g></svg>`;
const legs = () => `<svg class="d-legs" viewBox="0 0 720 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#3a404e" vector-effect="non-scaling-stroke">${[60, 210, 360, 510, 660].map((x) => `<path d="M${x} 0V100" stroke="#0a0b10" stroke-width="11"/><path d="M${x} 0V100" stroke="#474e5d" stroke-width="6"/><path d="M${x - 2} 0V100" stroke="#8189a0" stroke-opacity=".5" stroke-width="1.200"/>`).join("")}<path d="M60 0 210 100M210 0 60 100M510 0 660 100M660 0 510 100" stroke-width="3"/><path d="M0 6H720" stroke="#2c313d" stroke-width="9"/></g></svg>`;

export const drivein = () => `<div class="drivein" aria-hidden="true"><i class="d-ray"></i>${legs()}<i class="d-pool"></i><i class="d-bank"></i>${sign()}</div>`;
export const lot = () => `<div class="d-lot" aria-hidden="true">${golf()}${speaker()}${zastava()}${speaker()}${mercedes()}</div>`;
