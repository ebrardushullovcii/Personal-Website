// The last stop: a clearing in the woods with the cabin, the grill and the two of us. Everything is placed in units that
// --u scales, counted from where the car stops and from the snow. The cabin and the firs are pictures of their own.
import { companionPicture } from "../../lib/html.js";
import { FLUE, TALL, TIP, WIDE, verge } from "./cabin.js";
import { bag, grill } from "./grill.js";
import { n } from "./lines.js";

const HOUSE = { left: 330, base: 8, scale: 0.84 };
const u = (value) => `calc(${n(value)}px * var(--u))`;
const picture = (file, name, wide, tall, alt = "") => `<img class="${name}" src="${companionPicture(file)}" alt="${alt}" width="${wide}" height="${tall}" loading="lazy" decoding="async" />`;

/* bulbs over the grill, from a pole to the tip of the roof */
const FROM = [14, 224];
const TO = [HOUSE.left + TIP[0] * HOUSE.scale, HOUSE.base + TIP[1] * HOUSE.scale];
const high = 300;
const hang = (t) => [FROM[0] + (TO[0] - FROM[0]) * t, high - (FROM[1] + (TO[1] - FROM[1]) * t - 104 * t * (1 - t))];
const wide = Math.ceil(TO[0]) + 30;
const art = (body, name) => `<svg class="${name}" viewBox="0 0 ${wide} ${high}" style="width:${u(wide)};height:${u(high)}" aria-hidden="true">${body}</svg>`;
const bulbs = () => {
  const spots = Array.from({ length: 9 }, (_, i) => hang((i + 0.7) / 9.3));
  const bulb = ([x, y], i) => `<g transform="translate(${n(x)} ${n(y)})"><circle cy="12" r="21" fill="url(#c-halo)"/><path d="M0 0v5" stroke="#1a1520" stroke-width="3.600"/><circle cy="10.500" r="5" fill="#fff0c9"/><circle cy="10.500" r="5" fill="none" stroke="#ffc36b" stroke-width="1.300"/></g>`;
  return [0, 1].map((half) => art(spots.filter((_, i) => i % 2 === half).map(bulb).join(""), "bulbs")).join("");
};
const wire = () => {
  const line = Array.from({ length: 25 }, (_, i) => hang(i / 24));
  return art(`<defs><radialGradient id="c-halo"><stop stop-color="#ffd38a" stop-opacity=".85"/><stop offset=".35" stop-color="#ffb85c" stop-opacity=".34"/><stop offset="1" stop-color="#ffb454" stop-opacity="0"/></radialGradient><linearGradient id="c-pole"><stop stop-color="#8a6547"/><stop offset="1" stop-color="#33231c"/></linearGradient><linearGradient id="c-snow" x2="0" y2="1"><stop stop-color="#fdf6f1"/><stop offset="1" stop-color="#8f80aa"/></linearGradient></defs>
    <rect x="${FROM[0] - 4}" y="${high - FROM[1] - 8}" width="8" height="${FROM[1] + 8}" rx="3" fill="url(#c-pole)"/><path d="M${FROM[0] - 8} ${high - FROM[1] - 5}c-1-7 4-10 8-10s9 3 8 10c-2 3-3 1-5 2s-3 2-5 0-5 1-6-2ZM${FROM[0] - 27} ${high}c10-3 14-12 28-12s18 9 27 12Z" fill="url(#c-snow)"/>
    <path d="M${line.map((p) => p.map((v) => n(v)).join(" ")).join("L")}" fill="none" stroke="#1a1520" stroke-width="1.700"/>`, "wire");
};

/* he walked over from the car, she did not walk in a straight line */
const prints = () => {
  const foot = (i) => { const x = 16 + i * 31; const y = 9 + (i % 2) * 6; return `<g style="--n:${i}"><ellipse cx="${x}" cy="${y}" rx="7" ry="2.400" fill="#5c4f7d" opacity=".62"/><path d="M${x - 7} ${y + 1.2}q7 3 14 0" fill="none" stroke="#fff" stroke-opacity=".5"/></g>`; };
  const paw = (i) => { const x = 30 + i * 17.5; const y = 17 + 3.4 * Math.sin(i * 0.9) + (i % 2) * 2.4; return `<ellipse style="--n:${n(i * 0.62)}" cx="${n(x)}" cy="${n(y)}" rx="2.600" ry="1.200" fill="#5c4f7d" opacity=".6"/>`; };
  return `<svg class="prints" viewBox="0 0 400 28" style="width:${u(400)};height:${u(28)}" aria-hidden="true">${Array.from({ length: 11 }, (_, i) => foot(i)).join("")}${Array.from({ length: 18 }, (_, i) => paw(i)).join("")}</svg>`;
};

// What stands still comes first and what moves comes after it: the browser can then keep the first part as one picture.
const place = `left:${u(HOUSE.left)};bottom:${u(HOUSE.base)};width:${u(WIDE * HOUSE.scale)};height:${u(TALL * HOUSE.scale)}`;
export const bench = () => `<div class="exhibit ex-bench" data-exhibit="grill">
      ${picture("ride-fir-1.svg", "fir fir-edge", 383, 679)}${picture("ride-fir-1.svg", "fir fir-left", 383, 679)}${picture("ride-fir-2.svg", "fir fir-back", 348, 742)}${picture("ride-fir-1.svg", "fir fir-far", 383, 679)}
      <div class="cabin" style="${place}">${picture("ride-cabin.svg", "cabin-art", WIDE, TALL, "A small log cabin in the snow, lights along its roof and firewood stacked beside it")}</div>
      ${picture("ride-fir-3.svg", "fir fir-right", 302, 499)}
      <span class="yard" aria-hidden="true"></span>${prints()}${wire()}
      <div class="today"><p>Off the clock</p><ul><li>Building my own apps</li><li>Cooking over charcoal</li><li>Games</li><li>Walks with Yuna</li></ul></div>
      ${bag()}
      <div class="cabin" style="${place}" aria-hidden="true">${verge(0)}${verge(1)}<span class="flue" style="left:${FLUE[0]}%;top:${FLUE[1]}%">${"<i></i>".repeat(9)}</span></div>${bulbs()}
      <button type="button" class="grill" data-run><span class="smoke" aria-hidden="true">${"<i></i>".repeat(6)}</span><span class="heat" aria-hidden="true"></span>${grill()}<span class="sparks" aria-hidden="true">${"<i></i>".repeat(9)}</span><span class="tip" data-tip>Turn the skewers</span></button>
      <div class="us"><img src="${companionPicture("ride-yuna")}" alt="Me next to the grill with Yuna, my Pomeranian" width="224" height="192" loading="lazy" decoding="async" /></div></div>`;
