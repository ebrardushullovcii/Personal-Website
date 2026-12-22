// The train, drawn once at build time. One unit is one pixel on a 900px tall screen; the rails are at y = 176.
import { drift } from "./snow.js";

const lit = (x, w, y = 57, h = 50, extra = "") => `<g class="tw"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#t-in)"/><rect x="${x + 5}" y="${y + 3.5}" width="${w - 10}" height="2.6" rx="1.3" fill="#fff4dc" opacity=".95"/>${extra}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#t-glass)"/><rect x="${x + 0.6}" y="${y + 0.6}" width="${w - 1.2}" height="${h - 1.2}" rx="7.4" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.2"/></g>`;
// Seats seen from the side: a headrest, a back, and the edge of the next one.
const seat = (x, flip = false) => `<g transform="translate(${x} 107)${flip ? " scale(-1 1)" : ""}"><path d="M0 0V-23Q0-30 6-30H9Q14-30 14-24V0Z" fill="#2c313d"/><path d="M1.500-24Q2-28.500 6-28.500H9Q12.500-28.500 12.500-24V-20H1.500Z" fill="#c98a3e"/></g>`;
const bogie = (x) => `<g class="bogie"><path d="M${x - 58} 150h116l-7 13h-102z" fill="#0c0d12"/>${[-33, 33].map((dx) => `<circle cx="${x + dx}" cy="161" r="15" fill="#14161c" stroke="#59606d" stroke-width="2"/>`).join("")}<path d="M${x - 50} 147h100v7q-50 7-100 0z" fill="#181a21"/></g>`;
const door = (x) => `<g><rect x="${x}" y="42" width="54" height="111" rx="5" fill="#262a34" stroke="#0d0f14" stroke-width="1.400"/><path d="M${x + 27} 43v109" stroke="#0d0f14" stroke-width="1.600"/>${[x + 5, x + 30].map((dx) => `<rect x="${dx}" y="52" width="19" height="62" rx="6" fill="url(#t-in)"/><rect x="${dx}" y="52" width="19" height="62" rx="6" fill="url(#t-glass)"/>`).join("")}<rect x="${x + 14}" y="45" width="26" height="2.400" rx="1.200" fill="#7fe0b0" class="door-lamp"/><rect x="${x + 6}" y="149" width="42" height="2.200" rx="1.100" fill="#ffe2ae" opacity=".75"/></g>`;
const logo = (x, y) => `<g transform="translate(${x} ${y})"><rect width="17" height="3.400" rx="1.700" fill="#f2efe9"/><rect y="5.600" width="9.500" height="3.400" rx="1.700" fill="#ffb454"/><circle cx="14.300" cy="7.300" r="1.900" fill="#ffb454"/><rect y="11.200" width="17" height="3.400" rx="1.700" fill="#f2efe9"/></g>`;

const defs = `<defs>
  <linearGradient id="t-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#59606f"/><stop offset=".07" stop-color="#3d434f"/><stop offset=".5" stop-color="#282c36"/><stop offset=".84" stop-color="#1a1d25"/><stop offset="1" stop-color="#101218"/></linearGradient>
  <linearGradient id="t-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6b8"/><stop offset=".34" stop-color="#f3bd75"/><stop offset="1" stop-color="#9a6230"/></linearGradient>
  <linearGradient id="t-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".3" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#10131c" stop-opacity=".22"/></linearGradient>
  <linearGradient id="t-shield" x1="0" y1="0" x2="1" y2=".9"><stop offset="0" stop-color="#6d7890"/><stop offset=".28" stop-color="#252b39"/><stop offset="1" stop-color="#0a0c12"/></linearGradient>
  <linearGradient id="t-stripe" x1="0" x2="1"><stop offset="0" stop-color="#ffb454"/><stop offset=".8" stop-color="#ffb454"/><stop offset="1" stop-color="#ffe0ad"/></linearGradient>
</defs>`;

const NOSE = "M0 30H556C622 30 668 46 706 88C727 111 741 126 744 139C746 149 740 154 729 154H0Z";

// The first car. Its large window is left open: he sits there, drawn by the page.
export const frontCar = () => `<svg class="car car-front" viewBox="0 0 760 180" width="760" height="180" aria-hidden="true">${defs}
  <path d="M20 153h690l-10 10H30z" fill="#08090d"/>
  ${bogie(98)}${bogie(612)}
  <g fill="#1d2029"><path d="M40 30v-9q0-5 6-5h128q6 0 6 5v9z"/><path d="M300 30v-7q0-5 6-5h176q6 0 6 5v7z"/></g><path d="M44 21h132M304 22h180" stroke="#4b5261" stroke-width="1.200"/>
  <path d="M520 30v-13" stroke="#4b5261" stroke-width="2"/>
  <path d="${NOSE}" fill="url(#t-body)"/>
  <path d="M0 30.800H556C622 30.800 667.500 46.600 705.400 88.500" fill="none" stroke="var(--rim, #a9b4cc)" stroke-opacity=".75" stroke-width="1.600"/>
  <path d="M0 50H574Q592 50 602 58L640 94Q646 104 634 113H0Z" fill="#0b0d13"/>
  <path d="M598 38C642 45 672 66 701 98Q704 104 696 104H652Q644 104 639 98L600 58Q590 48 598 38Z" fill="url(#t-shield)" stroke="#07080c" stroke-width="2"/>
  <path d="M612 46C641 53 663 67 684 88" fill="none" stroke="#c9d4ea" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
  ${lit(14, 78, 57, 50, seat(24) + seat(62))}${lit(100, 78, 57, 50, seat(112) + seat(152))}
  ${door(190)}
  <g class="seat-window"><rect x="258" y="54" width="184" height="56" rx="10" fill="#1a1410"/></g>
  ${lit(454, 74, 57, 50, seat(470) + seat(506))}
  <rect x="540" y="57" width="46" height="50" rx="8" fill="#141823"/><rect x="540" y="57" width="46" height="50" rx="8" fill="url(#t-glass)"/>
  <path d="M0 125H640C678 125 706 118 716 103" fill="none" stroke="url(#t-stripe)" stroke-width="4"/>
  <path d="M0 131.500H652C690 131.500 716 126 728 113" fill="none" stroke="#ffb454" stroke-opacity=".35" stroke-width="1.500"/>
  ${logo(34, 134)}<text x="60" y="146" class="car-no">E3 · 001</text>
  <path d="M708 127q15-2 26 5l4 7q-14-1-26-4z" fill="#fff7e4" class="headlight"/><path d="M700 144h38" stroke="#2f3440" stroke-width="2"/>
  <path d="M0 154H729" stroke="#000" stroke-opacity=".6" stroke-width="2"/>
</svg>`;

// Every car behind it. The second one carries the pantograph.
export const midCar = (n, pantograph = false) => `<svg class="car" viewBox="0 0 640 180" width="640" height="180" aria-hidden="true">
  <path d="M16 153h608l-10 10H26z" fill="#08090d"/>
  ${bogie(96)}${bogie(544)}
  <g fill="#1d2029"><path d="M36 30v-9q0-5 6-5h118q6 0 6 5v9z"/><path d="M470 30v-9q0-5 6-5h118q6 0 6 5v9z"/></g><path d="M40 21h122M474 21h122" stroke="#4b5261" stroke-width="1.200"/>
  ${pantograph ? `<g fill="none" stroke="#6b7486" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M282 29h84"/><path d="M296 27l58-12-38-8"/></g><path d="M292 6.500h52" stroke="#8b94a6" stroke-width="3" stroke-linecap="round"/><circle class="spark" cx="318" cy="5" r="2.600" fill="#dff1ff"/>` : ""}
  <rect y="30" width="640" height="124" rx="7" fill="url(#t-body)"/><path d="M6 30.800H634" stroke="var(--rim, #a9b4cc)" stroke-opacity=".75" stroke-width="1.600"/>
  <rect y="50" width="640" height="63" fill="#0b0d13"/>
  ${[14, 100].map((x) => lit(x, 78, 57, 50, seat(x + 10) + seat(x + 48))).join("")}${door(190)}${[256, 342, 428, 514].map((x, i) => lit(x, 78, 57, 50, i === 1 ? seat(x + 10) : seat(x + 10) + seat(x + 48))).join("")}
  <rect x="600" y="57" width="26" height="50" rx="7" fill="url(#t-in)" opacity=".8"/>
  <path d="M0 125H640" stroke="#ffb454" stroke-width="4"/><path d="M0 131.500H640" stroke="#ffb454" stroke-opacity=".35" stroke-width="1.500"/>
  ${logo(34, 134)}<text x="60" y="146" class="car-no">E3 · ${String(n).padStart(3, "0")}</text>
</svg>`;
// The turning part of each wheel is its own small layer, so rolling never repaints the carriages.
// Their row starts below the skirt, which hides the top of every wheel.
const CARS = [[0, 96, 544], [658, 96, 544], [1316, 98, 612]];
export const wheels = () => `<span class="wheels">${CARS.flatMap(([from, ...bogies]) => bogies.flatMap((x) => [-33, 33].map((dx) => `<i style="left:${from + x + dx}px"></i>`))).join("")}</span>`;
// Snow on the roofs: thin at the start, gone in the desert, back in the Alps. The page sets how much, and its colour.
const mid = (from, seed) => [[4, 37, 30.8, 7], [37, 165, 16.5, 8], [165, 471, 30.8, 9], [471, 599, 16.5, 8], [599, 637, 30.8, 7]].map(([a, b, y, deep], i) => drift(from + a, from + b, y, deep, seed + i * 7));
export const rime = () => `<svg class="rime" viewBox="0 0 2076 48" width="2076" height="48" aria-hidden="true"><defs><linearGradient id="t-rime" gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="33"><stop stop-color="currentColor"/><stop offset="1" stop-color="var(--shade)"/></linearGradient></defs><path fill="url(#t-rime)" d="${[...mid(0, 3), ...mid(658, 41), ...[[3, 41, 30.8, 7], [41, 173, 16.5, 8], [173, 301, 30.8, 9], [301, 481, 18.5, 8], [481, 590, 31.4, 7]].map(([a, b, y, deep], i) => drift(1316 + a, 1316 + b, y, deep, 77 + i * 5))].join("")}"/></svg>`;
export const gangway =`<svg class="gangway" viewBox="0 0 18 180" width="18" height="180" aria-hidden="true"><rect y="36" width="18" height="116" fill="#0d0f14"/><path d="M3 38v112M7 38v112M11 38v112M15 38v112" stroke="#23262f" stroke-width="1.600"/></svg>`;
