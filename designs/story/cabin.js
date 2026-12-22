// The cabin at the end of the road: a small log house with a porch and a woodpile, after photographs of real ones.
// Measured in metres (x right, y up, z towards us) and drawn at build time as somebody standing in the snow in front of
// it would see it, so that every line meets where it should. One metre is a hundred units.
// scripts/draw-ending.mjs saves it as a picture.
import { line, n, shape } from "./lines.js";

const TURN = 0.26; // its front looks a little to the left, towards the car
const EYE = 1.6;
const FAR = 15;
const COS = Math.cos(TURN);
const SIN = Math.sin(TURN);
export const WIDE = 880;
export const TALL = 590;
const at = (x, y, z = 0) => {
  const near = FAR / (FAR - (z * COS + x * SIN));
  return [n(380 + (x * COS - z * SIN) * near * 100), n(TALL - 26 - ((y - EYE) * near + EYE) * 100)];
};
const flat = (...points) => `M${points.map((p) => at(...p).join(" ")).join("L")}Z`;
const run = (points, z) => points.map(([x, y]) => at(x, y, z));
/* the snow, in the light of a sun that is about to come up behind the trees */
const LIT = "#f7e9e0";
const SHADE = "#8677a4";
const mixed = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("")}`;
const dice = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const range = (count, draw) => Array.from({ length: count }, (_, i) => draw(i));
const many = (count, draw) => range(count, draw).join("");
const fill = (d, color, more = "") => `<path d="${d}" fill="${color}"${more}/>`;
const stroke = (d, color, width, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"${more}/>`;
/* the end of a log, looking straight at the rings */
const butt = (x, y, z, r, i = 0) => {
  const [cx, cy] = at(x, y, z);
  const size = r * (FAR / (FAR - (z * COS + x * SIN))) * 100;
  return `<use href="#k-butt" transform="translate(${cx} ${cy}) rotate(${(i * 67) % 360}) scale(${n(size / 10, 2)})"/>`;
};

const WALL = -1.6; // the front wall stands this far behind the edge of the porch
const FLOOR = 0.42;
const LOG = 0.226;
const TOP = 2.45;
const EAVE = [-3.2, 4.25]; // on the right the roof runs on over the firewood
const roof = (x) => 4.62 - 0.69 * Math.abs(x);

/* ---------- logs ---------- */
const wall = () => {
  const r = dice(71);
  const courses = many(9, (i) => fill(flat([-2.74, FLOOR + LOG * i, WALL], [2.74, FLOOR + LOG * i, WALL], [2.74, FLOOR + LOG * (i + 1), WALL], [-2.74, FLOOR + LOG * (i + 1), WALL]), `url(#k-log${i % 3})`));
  const grain = many(9, (i) => many(4, () => { const y = FLOOR + LOG * (i + 0.24 + 0.55 * r()); const x = -2.6 + 4.6 * r(); return `M${at(x, y, WALL).join(" ")}L${at(x + 0.3 + 0.8 * r(), y + 0.012 * (r() - 0.5), WALL).join(" ")}`; }));
  const seams = many(8, (i) => `M${at(-2.74, FLOOR + LOG * (i + 1), WALL).join(" ")}L${at(2.74, FLOOR + LOG * (i + 1), WALL).join(" ")}`);
  const corner = (x) => many(9, (i) => butt(x, FLOOR + LOG * (i + 0.02), WALL + 0.24, 0.108, i + (x > 0 ? 3 : 0)));
  return courses + stroke(grain, "#24130b", 1, ' stroke-opacity=".4" stroke-linecap="round"') + stroke(seams, "#170c08", 2.4) + corner(-2.5) + corner(2.5);
};

/* ---------- windows and the door. Somebody left the light on, and an editor open ---------- */
const window = (x, y0, y1, wide, z, inside) => {
  const h = wide / 2;
  const b = 0.075;
  const box = (l, r2, lo, hi, dz = 0) => flat([l, lo, z + dz], [r2, lo, z + dz], [r2, hi, z + dz], [l, hi, z + dz]);
  const id = `k-pane${Math.round(x * 10 + 40)}${Math.round(y0 * 10)}`;
  const sill = y0 - b - 0.01;
  return `<clipPath id="${id}"><path d="${box(x - h, x + h, y0, y1)}"/></clipPath>${fill(box(x - h - b, x + h + b, y0 - b, y1 + b), "url(#k-frame)")}<g clip-path="url(#${id})">${fill(box(x - h, x + h, y0, y1), "url(#k-glow)")}${inside}</g>
    ${stroke(`M${at(x, y0, z).join(" ")}L${at(x, y1, z).join(" ")}M${at(x - h, (y0 + y1) / 2 + 0.05, z).join(" ")}L${at(x + h, (y0 + y1) / 2 + 0.05, z).join(" ")}`, "#c9b691", 4)}${stroke(box(x - h, x + h, y0, y1), "#4a3524", 1.4, ' stroke-opacity=".7"')}
    ${fill(shape(run([[x - h - 0.11, sill], [x - h - 0.1, sill + 0.055], [x - h * 0.3, sill + 0.09], [x + h * 0.4, sill + 0.075], [x + h + 0.09, sill + 0.06], [x + h + 0.11, sill]], z + 0.06), run([[x + h + 0.11, sill], [x + h * 0.3, sill - 0.012], [x - h * 0.4, sill + 0.006], [x - h - 0.11, sill]], z + 0.06)), "url(#k-snow)")}`;
};
const curtains = (x, y0, y1, wide, z) => [-1, 1].map((s) => fill(shape(run([[x + (s * wide) / 2, y1], [x + s * wide * 0.12, y1]], z), run([[x + s * wide * 0.12, y1], [x + s * wide * 0.2, (y0 + y1) / 2 + 0.1], [x + s * wide * 0.4, y0 + 0.16], [x + (s * wide) / 2, y0 + 0.12]], z)), "#fff3d6", ' opacity=".5"')).join("");
const desk = (x, y0, z) => {
  const p = (l, b, r2, t) => flat([x + l, y0 + b, z], [x + r2, y0 + b, z], [x + r2, y0 + t, z], [x + l, y0 + t, z]);
  const row = (l, r2, up, color) => stroke(`M${at(x + l, y0 + up, z).join(" ")}L${at(x + r2, y0 + up, z).join(" ")}`, color, 2.2);
  return fill(p(-0.5, 0, 0.5, 0.13), "#5b3115") + fill(p(-0.05, 0.12, 0.05, 0.22), "#1a1f2c") + fill(p(-0.31, 0.19, 0.31, 0.56), "#10192b") + fill(p(-0.285, 0.215, 0.285, 0.535), "#1d3357") + row(-0.24, -0.04, 0.48, "#ffb454") + row(-0.19, 0.12, 0.42, "#8fd6ff") + row(-0.19, 0.02, 0.36, "#d6e4ff") + row(-0.19, 0.18, 0.3, "#7fe0b0") + row(-0.24, -0.1, 0.25, "#ffb454") + fill(p(0.36, 0.12, 0.44, 0.24), "#f1ece0");
};
const shelf = (x, y0, z) => {
  const p = (l, b, r2, t) => flat([x + l, y0 + b, z], [x + r2, y0 + b, z], [x + r2, y0 + t, z], [x + l, y0 + t, z]);
  const books = [["#a8452c", 0.2], ["#3f6d6a", 0.23], ["#e6d3a8", 0.18], ["#5a3d6b", 0.22], ["#c98a3a", 0.19], ["#2f4a63", 0.21]];
  return books.map(([color, tall], i) => fill(p(-0.32 + i * 0.062, 0.14, -0.265 + i * 0.062, 0.14 + tall), color)).join("") + fill(p(-0.4, 0.1, 0.4, 0.145), "#5b3115") + fill(shape(run([[x + 0.18, y0 + 0.14], [x + 0.15, y0 + 0.28], [x + 0.27, y0 + 0.28], [x + 0.24, y0 + 0.14]], z)), "#8a4a2a") + stroke(range(5, (i) => `M${at(x + 0.21, y0 + 0.27, z).join(" ")}L${at(x + 0.1 + i * 0.055, y0 + 0.44 - Math.abs(i - 2) * 0.03, z).join(" ")}`).join(""), "#3c5a34", 3.4, ' stroke-linecap="round"');
};
const door = () => {
  const z = WALL + 0.04;
  const box = (l, r2, lo, hi) => flat([l, lo, z], [r2, lo, z], [r2, hi, z], [l, hi, z]);
  return fill(box(-0.58, 0.58, FLOOR, 2.34), "url(#k-frame)") + fill(box(-0.49, 0.49, FLOOR, 2.27), "url(#k-door)") + stroke([-0.3, -0.1, 0.1, 0.3].map((x) => `M${at(x, FLOOR, z).join(" ")}L${at(x, 2.27, z).join(" ")}`).join(""), "#0f2526", 1.6, ' stroke-opacity=".75"') + fill(box(-0.26, 0.26, 1.5, 2.06), "#23403f") + fill(box(-0.21, 0.21, 1.55, 2.01), "url(#k-glow)") + stroke(`M${at(0, 1.55, z).join(" ")}L${at(0, 2.01, z).join(" ")}M${at(-0.21, 1.78, z).join(" ")}L${at(0.21, 1.78, z).join(" ")}`, "#23403f", 3) + fill(box(-0.49, 0.49, 0.62, 0.72), "#1f3b3b") + fill(box(-0.49, 0.49, 1.24, 1.34), "#1f3b3b") + `<circle cx="${at(0.38, 1.16, z)[0]}" cy="${at(0.38, 1.16, z)[1]}" r="4" fill="#e0b56a"/>`;
};
const lantern = () => {
  const [x, y] = at(-0.8, 1.98, WALL + 0.2);
  return `<g transform="translate(${x} ${y})"><path d="M-9-17H0V-9" fill="none" stroke="#17120f" stroke-width="2"/><path d="M-6-6 0-11 6-6 5 9H-5Z" fill="#ffd98f"/><path d="M-7-6 0-12 7-6ZM-6 9H6V12H-6ZM-6-6-5 9M6-6 5 9M0-6V9" fill="#17120f" stroke="#17120f" stroke-width="1.400"/><circle cy="2" r="2.600" fill="#fffbe6"/></g>`;
};

/* ---------- the porch ---------- */
const upright = (x, z, y0, y1, r = 0.1) => fill(flat([x - r, y0, z], [x + r, y0, z], [x + r, y1, z], [x - r, y1, z]), "url(#k-post)");
const brace = (x, s) => stroke(`M${at(x + s * 0.09, 1.92, -0.1).join(" ")}L${at(x + s * 0.5, 2.44, -0.1).join(" ")}`, "#4d2f1c", 9) + stroke(`M${at(x + s * 0.09 - 0.02, 1.94, -0.1).join(" ")}L${at(x + s * 0.5 - 0.02, 2.46, -0.1).join(" ")}`, "#8a5c39", 3.4);
const railing = (from, to) => {
  const count = Math.round((to - from) / 0.17);
  const bar = (y, r) => fill(flat([from, y - r, -0.1], [to, y - r, -0.1], [to, y + r, -0.1], [from, y + r, -0.1]), "url(#k-log0)");
  return many(count - 1, (i) => { const x = from + ((i + 1) * (to - from)) / count; return fill(flat([x - 0.026, 0.56, -0.1], [x + 0.026, 0.56, -0.1], [x + 0.026, 1.18, -0.1], [x - 0.026, 1.18, -0.1]), "url(#k-post)"); }) + bar(0.58, 0.045) + bar(1.2, 0.058) + fill(shape(run([[from, 1.25], [from + 0.1, 1.33], [(from + to) / 2, 1.345], [to - 0.12, 1.32], [to, 1.25]], -0.08), run([[to, 1.25], [(from + to) / 2, 1.235], [from, 1.25]], -0.08)), "url(#k-snow)");
};
const porch = () => {
  const edge = 2.62;
  const planks = fill(flat([-edge, FLOOR, 0.04], [edge, FLOOR, 0.04], [edge, FLOOR, WALL], [-edge, FLOOR, WALL]), "url(#k-floor)") + stroke(many(17, (i) => { const x = -edge + ((i + 1) * edge * 2) / 18; return `M${at(x, FLOOR, 0.04).join(" ")}L${at(x, FLOOR, WALL).join(" ")}`; }), "#1d0f09", 1, ' stroke-opacity=".6"');
  const board = fill(flat([-edge, 0.24, 0.05], [edge, 0.24, 0.05], [edge, FLOOR, 0.05], [-edge, FLOOR, 0.05]), "url(#k-log1)") + fill(flat([-edge, 0, 0], [edge, 0, 0], [edge, 0.24, 0], [-edge, 0.24, 0]), "#0f0908");
  return planks + board;
};
const steps = () => [[0.3, 0.34], [0.15, 0.68]].map(([y, z]) => fill(flat([-0.8, y - 0.07, z], [0.8, y - 0.07, z], [0.8, y, z], [-0.8, y, z]), "url(#k-log2)") + fill(flat([-0.8, y, z], [0.8, y, z], [0.8, y, z - 0.34], [-0.8, y, z - 0.34]), "url(#k-floor)") + [-1, 1].map((s) => fill(shape(run([[s * 0.84, y - 0.02], [s * 0.78, y + 0.075], [s * 0.6, y + 0.06], [s * 0.44, y - 0.01]], z), run([[s * 0.44, y - 0.01], [s * 0.66, y - 0.05], [s * 0.84, y - 0.02]], z)), "url(#k-snow)")).join("")).join("");
const beam = () => fill(flat([-2.92, TOP, -0.1], [2.92, TOP, -0.1], [2.92, TOP + 0.24, -0.1], [-2.92, TOP + 0.24, -0.1]), "url(#k-log0)") + (() => { const [x, y] = at(2.92, TOP + 0.12, -0.1); return `<ellipse cx="${x}" cy="${y}" rx="4" ry="12.600" fill="#b98050" stroke="#3a2114" stroke-width="1.200"/>`; })();

/* ---------- the gable, boarded upright, with a small window under the ridge ---------- */
const gable = () => {
  const r = dice(19);
  const under = (x) => roof(x) - 0.08;
  const boards = many(27, (i) => { const x0 = -2.7 + i * 0.2; const x1 = x0 + 0.2; const y = TOP + 0.24; const peak = x0 < 0 && x1 > 0 ? [[x1, under(x1), -0.12], [0, under(0), -0.12], [x0, under(x0), -0.12]] : [[x1, under(x1), -0.12], [x0, under(x0), -0.12]]; return under(Math.max(Math.abs(x0), Math.abs(x1))) < y ? "" : fill(flat([x0, y, -0.12], [x1, y, -0.12], ...peak), ["#51342a", "#5a3b2c", "#4a2f26", "#553829"][Math.floor(r() * 4)]); });
  const gaps = many(26, (i) => { const x = -2.5 + i * 0.2; return under(x) > TOP + 0.24 ? `M${at(x, TOP + 0.24, -0.11).join(" ")}L${at(x, under(x), -0.11).join(" ")}` : ""; });
  return fill(flat([-2.9, TOP + 0.2, -0.13], [2.9, TOP + 0.2, -0.13], [2.9, roof(2.9), -0.13], [0, roof(0), -0.13], [-2.9, roof(2.9), -0.13]), "#1d110c") + boards + stroke(gaps, "#1f110a", 1.6) + fill(flat([-2.75, TOP + 0.24, -0.11], [2.75, TOP + 0.24, -0.11], [2.75, under(2.75), -0.11], [0, under(0), -0.11], [-2.75, under(2.75), -0.11]), "url(#k-under)") + window(0, 3.12, 3.66, 0.56, -0.1, "");
};

/* ---------- the roof and what has fallen on it ---------- */
const slopes = () => {
  const side = (edge) => fill(flat([0, roof(0), 0.35], [edge, roof(edge), 0.35], [edge, roof(edge) - 0.1, -0.12], [0, roof(0) - 0.1, -0.12]), "#1d110c") + fill(flat([0, roof(0), 0.36], [edge, roof(edge), 0.36], [edge, roof(edge) + 0.21, 0.36], [0, roof(0) + 0.21, 0.36]), "url(#k-verge)") + stroke(`M${at(0, roof(0) + 0.012, 0.36).join(" ")}L${at(edge, roof(edge) + 0.012, 0.36).join(" ")}`, "#b57c4c", 1.6, ' stroke-opacity=".8"');
  return side(EAVE[0]) + side(EAVE[1]) + butt(0, roof(0) - 0.13, 0.4, 0.115, 1) + butt(-1.6, roof(1.6) - 0.12, 0.4, 0.1, 4) + butt(1.6, roof(1.6) - 0.12, 0.4, 0.1, 2) + butt(-2.86, roof(2.86) - 0.1, 0.4, 0.1, 5) + butt(3.02, roof(3.02) - 0.12, 0.4, 0.1, 6);
};
const settled = () => {
  const r = dice(5);
  const z = 0.42;
  const [l, e] = EAVE;
  const deep = () => 0.31 + 0.1 * r();
  const up = (x, d) => [x, roof(x) + 0.2 + d];
  const left = [up(l + 0.02, -0.03), [l - 0.16, roof(l) + 0.14], [l - 0.24, roof(l) + 0.33], [l - 0.12, roof(l) + 0.56]];
  for (let x = l + 0.34; x < -0.7; x += 0.42) left.push(up(x, deep()));
  const crown = [up(-0.42, 0.37), up(-0.18, 0.33), up(0, 0.22), up(0.18, 0.33), up(0.42, 0.37)];
  const right = [];
  for (let x = 0.88; x < e - 0.3; x += 0.44) right.push(up(x, deep()));
  right.push([e + 0.12, roof(e) + 0.56], [e + 0.25, roof(e) + 0.33], [e + 0.16, roof(e) + 0.13], up(e - 0.02, -0.03));
  const below = [];
  for (let x = e - 0.12; x > l + 0.1; x -= 0.19 + 0.08 * r()) below.push(up(x, -0.02 - 0.075 * r()));
  const crest = run([...left, ...crown, ...right], z);
  const body = shape(crest, run([[e - 0.02, roof(e) + 0.17], ...below, [l + 0.02, roof(l) + 0.17]], z));
  return `<clipPath id="k-lies"><path d="${body}"/></clipPath>${fill(body, "url(#k-lying)")}<g clip-path="url(#k-lies)" fill="none" stroke-linejoin="round"><path id="k-crest" d="${line(crest)}" stroke="${LIT}" stroke-width="62" opacity=".13"/>${[54, 47, 40, 34, 28, 23, 18, 14].map((w) => `<use href="#k-crest" stroke-width="${w}"/>`).join("")}${[18, 13, 9, 6, 3.5].map((w) => stroke(line(crest), "#fff", w, ' opacity=".24"')).join("")}</g>${fill(body, "url(#k-sun)")}`;
};
const icicles = () => {
  const r = dice(33);
  const drop = (x, y, long, wide) => { const [a, b] = at(x, y, 0.38); return `M${n(a - wide)} ${b}Q${n(a - wide * 0.3)} ${n(b + long * 0.5)} ${a} ${n(b + long)}Q${n(a + wide * 0.3)} ${n(b + long * 0.5)} ${n(a + wide)} ${b}Z`; };
  const row = (from, step, count) => many(count, (i) => { const x = from + step * i; return drop(x, roof(x) + 0.02, 9 + 17 * r() * (1 - i / (count + 2)), 1.8 + r()); });
  return fill(row(EAVE[0] + 0.03, 0.1, 6) + row(EAVE[1] - 0.03, -0.11, 7), "url(#k-ice)");
};
const chimney = () => {
  const r = dice(47);
  const z = -3;
  const [l, w] = [1.06, 0.66];
  const stones = many(8, (k) => { let x = l; let out = ""; const y = 3.2 + k * 0.255; while (x < l + w - 0.04) { const wide = Math.min(0.16 + 0.16 * r(), l + w - x); out += fill(flat([x + 0.012, y + 0.014, z], [x + wide - 0.012, y + 0.014 + 0.02 * r(), z], [x + wide - 0.012 - 0.02 * r(), y + 0.24, z], [x + 0.012, y + 0.235, z]), ["#75707f", "#615c6d", "#857f8b", "#554f61"][Math.floor(r() * 4)]); x += wide; } return out; });
  const cap = 3.2 + 8 * 0.255;
  return fill(flat([l, 3, z], [l + w, 3, z], [l + w, cap, z], [l, cap, z]), "#2e2935") + stones + fill(flat([l + w * 0.55, 3, z], [l + w, 3, z], [l + w, cap, z], [l + w * 0.72, cap, z]), "#0d0a18", ' opacity=".3"') + fill(flat([l - 0.07, cap, z], [l + w + 0.07, cap, z], [l + w + 0.07, cap + 0.1, z], [l - 0.07, cap + 0.1, z]), "#4a4554") + fill(shape(run([[l - 0.09, cap + 0.09], [l - 0.06, cap + 0.21], [l + 0.18, cap + 0.25], [l + 0.42, cap + 0.23], [l + w + 0.05, cap + 0.2], [l + w + 0.09, cap + 0.09]], z), run([[l + w + 0.09, cap + 0.09], [l + 0.3, cap + 0.07], [l - 0.09, cap + 0.09]], z)), "url(#k-snow)");
};
/* where the smoke comes out, as shares of the picture */
export const FLUE = (() => { const [x, y] = at(1.39, 5.42, -3); return [n((x / WIDE) * 100, 2), n((y / TALL) * 100, 2)]; })();

/* ---------- the firewood ---------- */
const pile = () => {
  const r = dice(101);
  const z = -0.6;
  let out = fill(flat([2.62, 0, z - 0.4], [4.12, 0, z - 0.4], [4.12, roof(4.12) - 0.05, z - 0.4], [2.62, roof(2.62) - 0.05, z - 0.4]), "#0d0809");
  for (let row = 0; row < 8; row += 1) {
    const y = 0.13 + row * 0.146;
    for (let k = 0; k < 9 - (row > 6 ? 3 : 0); k += 1) {
      const x = 2.74 + k * 0.165 + (row % 2) * 0.083 + 0.02 * (r() - 0.5);
      if (x > 4.02) continue;
      const [cx, cy] = at(x, y + 0.018 * (r() - 0.5), z);
      const kind = r();
      const turn = Math.floor(r() * 360);
      out += kind > 0.52 ? `<use href="#k-split" transform="translate(${cx} ${cy}) rotate(${turn}) scale(${n(1 + 0.12 * r(), 2)})"/>` : `<use href="#k-butt" transform="translate(${cx} ${cy}) rotate(${turn}) scale(${n(0.84 + 0.12 * r(), 2)})"/>`;
    }
  }
  return out + upright(4.05, -0.1, 0, roof(4.05) - 0.02, 0.085) + stroke(`M${at(2.6, roof(2.6) - 0.1, -0.1).join(" ")}L${at(4.2, roof(4.2) - 0.1, -0.1).join(" ")}`, "#5d3a24", 12) + stroke(`M${at(2.6, roof(2.6) - 0.06, -0.1).join(" ")}L${at(4.2, roof(4.2) - 0.06, -0.1).join(" ")}`, "#8f6040", 3);
};

/* ---------- skis, put away the way people do ---------- */
const skis = () => [[2.42, 0.06, 1.78, "#b8402f", "#f3e7d3"], [2.58, -0.03, 1.74, "#b8402f", "#f3e7d3"]].map(([x, lean, tall, color, band]) => {
  const z = 0.5;
  const w = 0.045;
  return fill(shape(run([[x - w, 0.02], [x - w * 0.8 + lean * 0.5, tall * 0.5], [x - w + lean, tall]], z), run([[x - w + lean, tall], [x - 0.02 + lean, tall + 0.09], [x + 0.03 + lean, tall + 0.05], [x + w + lean, tall]], z), run([[x + w + lean, tall], [x + w * 0.8 + lean * 0.5, tall * 0.5], [x + w, 0.02]], z)), color) + stroke(`M${at(x + lean * 0.62 - 0.03, tall * 0.62, z).join(" ")}L${at(x + lean * 0.62 + 0.035, tall * 0.62, z).join(" ")}M${at(x + lean * 0.7 - 0.03, tall * 0.7, z).join(" ")}L${at(x + lean * 0.7 + 0.035, tall * 0.7, z).join(" ")}`, band, 4) + stroke(`M${at(x - w * 0.5, 0.1, z).join(" ")}L${at(x + lean - w * 0.55, tall, z).join(" ")}`, "#fff", 1.4, ' stroke-opacity=".4"');
}).join("");

/* ---------- the snow it stands in ---------- */
const footing = () => {
  const top = run([[-3.7, -0.1], [-3.3, 0.02], [-2.9, 0.16], [-2.3, 0.2], [-1.7, 0.13], [-1.1, 0.1], [-0.84, 0.05]], 0.62);
  const right = run([[0.84, 0.05], [1.1, 0.12], [1.7, 0.2], [2.3, 0.17], [2.9, 0.13], [3.5, 0.2], [4.1, 0.16], [4.5, 0.02], [4.9, -0.1]], 0.62);
  const base = TALL - 2;
  const front = run([[-1.1, 0.06], [-0.7, 0.03], [-0.2, 0.06], [0.3, 0.035], [0.8, 0.05], [1.1, 0.08]], 0.72);
  const lay = (edge) => fill(`${line(edge)}V${base}H${edge[0][0]}Z`, "url(#k-bank)");
  return lay(top) + lay(right) + lay(front);
};

const DEFS = `<linearGradient id="k-log0" x2="0" y2="1"><stop stop-color="#b98458"/><stop offset=".2" stop-color="#96653f"/><stop offset=".6" stop-color="#6e452a"/><stop offset="1" stop-color="#351d12"/></linearGradient>
  <linearGradient id="k-log1" x2="0" y2="1"><stop stop-color="#a67650"/><stop offset=".24" stop-color="#83563a"/><stop offset=".62" stop-color="#5f3b26"/><stop offset="1" stop-color="#2d1910"/></linearGradient>
  <linearGradient id="k-log2" x2="0" y2="1"><stop stop-color="#b17d55"/><stop offset=".18" stop-color="#8b5e3e"/><stop offset=".58" stop-color="#69422b"/><stop offset="1" stop-color="#301b11"/></linearGradient>
  <linearGradient id="k-post"><stop stop-color="#c08a5a"/><stop offset=".3" stop-color="#94633f"/><stop offset=".72" stop-color="#5c3823"/><stop offset="1" stop-color="#2f1a10"/></linearGradient>
  <linearGradient id="k-frame" x2="0" y2="1"><stop stop-color="#d8c6a2"/><stop offset="1" stop-color="#a58c67"/></linearGradient>
  <linearGradient id="k-door" x2="0" y2="1"><stop stop-color="#3f7672"/><stop offset="1" stop-color="#234a4a"/></linearGradient>
  <linearGradient id="k-floor" x2="0" y2="1"><stop stop-color="#7a4d2e"/><stop offset="1" stop-color="#c58a55"/></linearGradient>
  <linearGradient id="k-verge" x2="0" y2="1"><stop stop-color="#8d5f3d"/><stop offset="1" stop-color="#4e2f1d"/></linearGradient>
  <linearGradient id="k-under" gradientUnits="userSpaceOnUse" x1="0" y1="${at(0, 4.5, 0)[1]}" x2="0" y2="${at(0, 2.7, 0)[1]}"><stop stop-color="#0c0608" stop-opacity=".5"/><stop offset=".5" stop-color="#0c0608" stop-opacity=".12"/><stop offset="1" stop-color="#ffb060" stop-opacity=".14"/></linearGradient>
  <radialGradient id="k-glow" cx=".5" cy=".42" r=".75"><stop stop-color="#fff3c8"/><stop offset=".45" stop-color="#ffd07a"/><stop offset="1" stop-color="#f08a35"/></radialGradient>
  <radialGradient id="k-warm" gradientUnits="userSpaceOnUse" cx="${at(0.5, 1.7, WALL)[0]}" cy="${at(0.5, 1.7, WALL)[1]}" r="250"><stop stop-color="#ffb35c" stop-opacity=".52"/><stop offset=".45" stop-color="#ff9a45" stop-opacity=".24"/><stop offset="1" stop-color="#ff8a35" stop-opacity="0"/></radialGradient>
  <linearGradient id="k-shade" gradientUnits="userSpaceOnUse" x1="0" y1="${at(0, TOP, WALL)[1]}" x2="0" y2="${at(0, TOP - 0.7, WALL)[1]}"><stop stop-color="#0a0508" stop-opacity=".72"/><stop offset="1" stop-color="#0a0508" stop-opacity="0"/></linearGradient>
  <linearGradient id="k-snow" x2="0" y2="1"><stop stop-color="${mixed(LIT, "#ffffff", 0.4)}"/><stop offset="1" stop-color="${SHADE}"/></linearGradient>
  <linearGradient id="k-lying" x2="0" y2="1"><stop stop-color="${LIT}"/><stop offset="1" stop-color="${mixed(SHADE, "#2b2350", 0.16)}"/></linearGradient>
  <linearGradient id="k-sun"><stop stop-color="#ffb482" stop-opacity=".42"/><stop offset=".42" stop-color="#ffb482" stop-opacity=".08"/><stop offset=".5" stop-color="#4b3f7e" stop-opacity=".1"/><stop offset="1" stop-color="#4b3f7e" stop-opacity=".34"/></linearGradient>
  <linearGradient id="k-bank" gradientUnits="userSpaceOnUse" x1="0" y1="${TALL - 56}" x2="0" y2="${TALL - 4}"><stop stop-color="${mixed(LIT, "#ffffff", 0.2)}"/><stop offset=".5" stop-color="${mixed(LIT, SHADE, 0.28)}"/><stop offset="1" stop-color="${mixed(LIT, SHADE, 0.42)}" stop-opacity="0"/></linearGradient>
  <linearGradient id="k-ice" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#cfe0ff" stop-opacity=".55"/></linearGradient>
  <radialGradient id="k-rings"><stop stop-color="#e3b27a"/><stop offset=".55" stop-color="#c98f5b"/><stop offset=".86" stop-color="#a87145"/><stop offset="1" stop-color="#6b4229"/></radialGradient>
  <g id="k-butt"><circle r="10" fill="#2c1810"/><circle r="8.900" fill="url(#k-rings)"/><circle r="6" fill="none" stroke="#8d5b36" stroke-width=".7"/><circle r="3.200" fill="none" stroke="#8d5b36" stroke-width=".7"/><path d="M0 0 7.600-2.600" stroke="#5d3721" stroke-width=".9"/></g>
  <g id="k-split"><path d="M-8 7 0-10 9 6Q1 10-8 7Z" fill="#2c1810"/><path d="M-6.500 6 0-8 7.500 5Q1 8-6.500 6Z" fill="#d9a56c"/><path d="M-4 3.500Q1 5 5 3M-2.400 0Q.5 1.200 3 0" fill="none" stroke="#9c683f" stroke-width=".8"/></g>`;

export const cabin = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDE} ${TALL}" width="${WIDE}" height="${TALL}"><defs>${DEFS}</defs>
  ${chimney()}${fill(flat([-2.6, FLOOR, WALL], [2.6, FLOOR, WALL], [2.6, TOP + 0.1, WALL], [-2.6, TOP + 0.1, WALL]), "#1a0f0a")}${pile()}${wall()}
  ${window(-1.52, 1.1, 1.98, 0.92, WALL + 0.03, curtains(-1.52, 1.1, 1.98, 0.92, WALL + 0.03) + desk(-1.52, 1.1, WALL + 0.03))}${window(1.56, 1.1, 1.98, 0.92, WALL + 0.03, shelf(1.56, 1.1, WALL + 0.03) + curtains(1.56, 1.1, 1.98, 0.92, WALL + 0.03))}${door()}
  ${fill(flat([-2.74, FLOOR, WALL + 0.05], [2.74, FLOOR, WALL + 0.05], [2.74, TOP, WALL + 0.05], [-2.74, TOP, WALL + 0.05]), "url(#k-shade)")}${fill(flat([-2.74, FLOOR, WALL + 0.06], [2.74, FLOOR, WALL + 0.06], [2.74, TOP, WALL + 0.06], [-2.74, TOP, WALL + 0.06]), "url(#k-warm)")}${lantern()}
  ${porch()}${upright(-2.5, WALL + 0.3, FLOOR, 1.2, 0.05)}${stroke(`M${at(-2.5, 1.2, -0.1).join(" ")}L${at(-2.5, 1.2, WALL + 0.2).join(" ")}`, "#8a5c39", 7)}
  ${fill(flat([-2.75, TOP, -0.1], [2.75, TOP, -0.1], [2.75, TOP, WALL], [-2.75, TOP, WALL]), "#160c09")}
  ${railing(-2.42, -1.03)}${railing(1.03, 2.42)}${[-2.5, -0.94, 0.94, 2.5].map((x) => upright(x, -0.1, FLOOR, TOP)).join("")}${brace(-2.5, 1)}${brace(-0.94, -1)}${brace(0.94, 1)}${brace(2.5, -1)}
  ${gable()}${beam()}${slopes()}${settled()}${icicles()}${steps()}${footing()}${skis()}
</svg>`;

/* a line of bulbs under both edges of the roof, in two halves that take turns glowing */
export const verge = (half) => {
  const spots = [];
  for (let x = -3; x <= 4.1; x += 0.37) spots.push(at(x, roof(x) - 0.05 - 0.05 * (spots.length % 2), 0.44));
  return `<svg class="cabin-bulbs" viewBox="0 0 ${WIDE} ${TALL}" aria-hidden="true">${half ? "" : `<defs><radialGradient id="k-halo"><stop stop-color="#ffd38a" stop-opacity=".8"/><stop offset=".35" stop-color="#ffb85c" stop-opacity=".3"/><stop offset="1" stop-color="#ffb454" stop-opacity="0"/></radialGradient></defs>`}${spots.filter((_, i) => i % 2 === half).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="url(#k-halo)"/><circle cx="${x}" cy="${y}" r="3.700" fill="#fff0c9"/>`).join("")}</svg>`;
};
/* where the lights over the grill are tied to the roof: units from the left and from the bottom of the picture */
export const TIP = (() => { const [x, y] = at(-2.42, roof(2.42) + 0.04, 0.4); return [x, n(TALL - y)]; })();
