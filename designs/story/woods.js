// Firs with snow on them. Boughs leave the trunk in every direction, sag under their own weight and get longer towards
// the ground; on each lies what has fallen on it. Five boughs are drawn once and used many times. One metre is a hundred
// units. scripts/draw-ending.mjs saves the finished trees as pictures.
import { n, shape } from "./lines.js";

const dice = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/* needles hang from a bough in uneven tufts, longest halfway along */
const fringe = (from, to, count, deep, r) => Array.from({ length: count * 2 - 1 }, (_, i) => {
  const t = (i + 0.5 + 0.7 * (r() - 0.5)) / (count * 2 - 1);
  const x = from[0] + (to[0] - from[0]) * t;
  const y = from[1] + (to[1] - from[1]) * t;
  return `L${n(x)} ${n(y + (i % 2 ? 0.12 : 0.55 + 0.65 * r()) * deep * Math.sin(Math.PI * (0.12 + 0.76 * t)))}`;
}).join("");
/* seen from the side: a long arm with its tip turned up a little */
const arm = (seed, sag) => {
  const r = dice(seed);
  const spine = [[-3, -3], [30, sag * 0.2 - 4], [64, sag * 0.66 - 3], [90, sag * 0.98 - 1], [102, sag * 0.96]];
  return `${shape(spine).slice(0, -1)}${fringe([99, sag * 0.98 + 2], [-3, 7], 8, 17, r)}Z`;
};
const armSnow = (seed, sag) => {
  const r = dice(seed);
  const top = [[6, -4.5], [30, sag * 0.2 - 7.5], [64, sag * 0.66 - 6.5], [88, sag * 0.97 - 4], [99, sag * 0.95]];
  const under = [90, 79, 68, 56, 44, 33, 21, 11].map((x, i) => [x, sag * (x / 100) ** 1.5 + (i % 2 ? -1.5 : 3.2) + 1.6 * r()]);
  return shape(top, [[99, sag * 0.95], ...under, [6, -4.5]]);
};
/* the same arm coming towards us: short, broad, needles all round */
const paw = (seed) => { const r = dice(seed); return `M-7-4C-20 0-31 9-36 20${fringe([-36, 19], [37, 21], 9, 20, r)}L37 21C32 9 20 0 7-4Z`; };
const pawSnow = (seed) => { const r = dice(seed); return shape([[-33, 15], [-21, 3], [-7, -4], [8, -4], [22, 4], [33, 15]], [[33, 15], [26, 11 + 3 * r()], [19, 13], [11, 7 + 4 * r()], [2, 12], [-7, 8 + 3 * r()], [-15, 13], [-24, 10 + 2 * r()], [-33, 15]]); };

const part = (id, dark, white) => `<g id="${id}"><path d="${dark}"/><path d="${white}" fill="currentColor"/></g>`;
const BOUGHS = part("a", arm(7, 30), armSnow(17, 30)) + part("b", arm(31, 40), armSnow(23, 40)) + part("c", arm(43, 22), armSnow(41, 22)) + part("d", paw(13), pawSnow(5)) + part("e", paw(57), pawSnow(61));
/* against a rising sun: dark needles, snow in the shade, a little warmer on the left */
const TONES = ".l{color:#b7a2be}.m{color:#8f7fa8}.r{color:#685c8c}.x{fill:#0d0f1c}.y{fill:#141828}.z{fill:#1a2032}";

/* one tree, its foot in the middle of the bottom edge. The sun is on its left */
export const fir = (seed, tall, wide) => {
  const r = dice(seed);
  const half = wide / 2;
  const tone = (x, near) => `${x < -0.2 ? "l" : x > 0.25 ? "r" : "m"} ${near > 0.35 ? "z" : near > -0.2 ? "y" : "x"}`;
  const rows = [];
  for (let y = tall * 0.035; y < tall * 0.9; y += (tall * 0.013 + half * 0.115 * (y / tall)) * (0.8 + 0.4 * r())) rows.push(y);
  // From the ground up, so that every row hangs over the one below it.
  const boughs = rows.reverse().map((y) => {
    const long = half * (y / tall) ** 0.8 * (0.8 + 0.34 * r());
    const count = long > 60 ? 8 : long > 26 ? 6 : 4;
    const from = r() * 6.283;
    return Array.from({ length: count }, (_, i) => {
      const angle = from + (i * 6.283) / count + 0.5 * (r() - 0.5);
      return { x: Math.cos(angle), near: Math.sin(angle), long: long * (0.78 + 0.3 * r()), y: y - tall + tall * 0.012 * (r() - 0.5), kind: Math.floor(r() * 3), lean: 10 * (r() - 0.5) };
    }).sort((a, b) => a.near - b.near).map(({ x, near, long: l, y: at, kind, lean }) => {
      const k = l / 100;
      const front = Math.abs(x) < 0.5 && near > 0;
      const id = front ? "de"[kind % 2] : "abc"[kind];
      const place = front ? `translate(${n(x * l * 0.9)} ${n(at + l * (0.1 + 0.12 * near))})rotate(${n(lean - x * 20)})scale(${n(k * 0.66, 3)} ${n(k * 0.8, 3)})` : `translate(0 ${n(at + near * l * 0.1)})rotate(${n(lean * 0.6 + near * 13 * Math.sign(x))})scale(${n(x * k * (Math.abs(x) < 0.45 ? 1.5 : 1.04), 3)} ${n(k * 0.98, 3)})`;
      return `<use href="#${id}" transform="${place}" class="${tone(x, near)}"/>`;
    }).join("");
  }).join("");
  const w = Math.ceil(wide * 1.16);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-w / 2} ${-Math.ceil(tall * 1.02)} ${w} ${Math.ceil(tall * 1.06)}" width="${w}" height="${Math.ceil(tall * 1.06)}"><style>${TONES}</style><defs>${BOUGHS}</defs><path class="x" d="M${n(-half * 0.05)} 0L${n(-half * 0.035)} ${n(-tall * 0.3)}H${n(half * 0.035)}L${n(half * 0.05)} 0ZM0 ${n(-tall * 0.97)}L${n(half * 0.42)} ${n(-tall * 0.13)}H${n(-half * 0.42)}Z"/>${boughs}<path class="y" d="M-2.200 ${n(-tall * 0.94)}L0 ${n(-tall * 1.015)}L2.200 ${n(-tall * 0.94)}Z"/></svg>`;
};
