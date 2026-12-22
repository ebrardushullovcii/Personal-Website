// The charcoal grill at the end of the line, drawn at build time like the train: one unit is one pixel on a 900px tall screen.

const n = (value) => Number(value.toFixed(1));
const MID = 95; // the middle of the bowl
const RIM = 76; // the height of its rim
const DEEP = 19; // how far we look down into it

const shades = {
  meat: ["#d99a62", "#a35a2d", "#5b2d17"],
  red: ["#f58a70", "#c9402f", "#7a1f19"],
  green: ["#a9d37a", "#679c4a", "#38602f"],
  onion: ["#fff6e2", "#e8cfa4", "#a98253"],
};
const fills = Object.entries(shades).map(([id, [a, b, c]]) => `<linearGradient id="g-${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join("");

// What is on a skewer, from left to right.
const FOOD = [["meat", 16], ["red", 8], ["meat", 15], ["onion", 6], ["green", 8], ["meat", 16], ["red", 8], ["meat", 15]];
const skewer = (from, y, size, shift, tilt) => {
  let x = from;
  const bites = [...FOOD.slice(shift), ...FOOD.slice(0, shift)].map(([kind, wide]) => {
    const w = wide * size;
    const h = (kind === "meat" ? 14.5 : 12.5) * size;
    const at = x;
    x += w + 1;
    const marks = kind === "meat" ? `<path class="char" d="M${n(at + w * 0.3)} ${n(y - h * 0.4)}l${n(-w * 0.12)} ${n(h * 0.8)}M${n(at + w * 0.68)} ${n(y - h * 0.4)}l${n(-w * 0.12)} ${n(h * 0.8)}" stroke="#2a110a" stroke-width="${n(2.1 * size)}" stroke-linecap="round"/>` : "";
    return `<rect x="${n(at)}" y="${n(y - h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n((kind === "meat" ? 4.6 : 2.6) * size)}" fill="url(#g-${kind})"/>${marks}<path d="M${n(at + w * 0.24)} ${n(y - h * 0.34)}h${n(w * 0.46)}" stroke="#fff" stroke-opacity=".42" stroke-width="${n(1.3 * size)}" stroke-linecap="round"/>`;
  }).join("");
  return `<g transform="rotate(${tilt} ${MID} ${y})"><path d="M${n(from - 24)} ${y}H${n(x + 30)}" stroke="#d5dbe6" stroke-width="${n(2 * size)}" stroke-linecap="round"/><circle cx="${n(x + 34)}" cy="${y}" r="${n(4 * size)}" fill="none" stroke="#d5dbe6" stroke-width="${n(2 * size)}"/><g class="bites">${bites}</g></g>`;
};

// Lumps of charcoal in the glow, some darker, some burning through.
const coals = Array.from({ length: 19 }, (_, i) => {
  const angle = i * 2.399;
  const far = Math.sqrt((i + 0.5) / 19);
  const x = MID + Math.cos(angle) * far * 57;
  const y = RIM + 2 + Math.sin(angle) * far * 12.5;
  const r = 6.4 + (i % 4) * 1.1;
  const shape = Array.from({ length: 6 }, (_, k) => `${n(x + Math.cos(k * 1.047 + i) * r * (0.8 + ((i * 7 + k * 5) % 5) * 0.08))} ${n(y + Math.sin(k * 1.047 + i) * r * 0.5)}`).join("L");
  return i % 3 === 1 ? `<path class="ember" style="--n:${i}" d="M${shape}Z" fill="#ffb648" stroke="#fff0bd" stroke-width=".8"/>` : `<path d="M${shape}Z" fill="${i % 2 ? "#4a1a11" : "#2b1210"}" stroke="#ff7f2f" stroke-opacity=".85" stroke-width="1.1"/>`;
}).join("");

const flame = (x, y, size, i) => `<path class="flame" style="--n:${i}" transform="translate(${x} ${y}) scale(${size})" d="M0 0C-8-6-7-14-1-24-1-15 7-15 7-7 7-3 4 0 0 0Z" fill="url(#g-flame)"/>`;

const grate = Array.from({ length: 15 }, (_, i) => {
  const k = (i - 7) / 7.5;
  const deep = 15.4 * Math.sqrt(1 - k * k);
  return `M${n(MID + k * 60)} ${n(RIM - 1 - deep)}L${n(MID + k * 64)} ${n(RIM + deep)}`;
}).join("");

const BOWL = `M${MID - 72} ${RIM}C${MID - 71} ${RIM + 38} ${MID - 38} ${RIM + 57} ${MID} ${RIM + 57}S${MID + 71} ${RIM + 38} ${MID + 72} ${RIM}Z`;

export const grill = () => `<svg class="grill-art" viewBox="0 0 190 214" width="190" height="214" aria-hidden="true">
  <defs>${fills}
    <linearGradient id="g-bowl" x2="0" y2="1"><stop stop-color="#59606f"/><stop offset=".2" stop-color="#2d313c"/><stop offset=".72" stop-color="#16181f"/><stop offset="1" stop-color="#0b0c11"/></linearGradient>
    <linearGradient id="g-sheen"><stop offset=".04" stop-color="#fff" stop-opacity="0"/><stop offset=".17" stop-color="#dfe7ff" stop-opacity=".3"/><stop offset=".33" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#ff9a4a" stop-opacity="0"/><stop offset="1" stop-color="#ffab62" stop-opacity=".45"/></linearGradient>
    <linearGradient id="g-tube" x2="0" y2="1"><stop stop-color="#7c8596"/><stop offset="1" stop-color="#2e333f"/></linearGradient>
    <linearGradient id="g-plank" x2="0" y2="1"><stop stop-color="#c08f5c"/><stop offset="1" stop-color="#6f4a2b"/></linearGradient>
    <linearGradient id="g-flame" x2="0" y2="1"><stop stop-color="#ff7a2a" stop-opacity=".2"/><stop offset=".5" stop-color="#ff9a34"/><stop offset="1" stop-color="#ffe9a6"/></linearGradient>
    <radialGradient id="g-fire"><stop stop-color="#fff2b9"/><stop offset=".3" stop-color="#ffbf55"/><stop offset=".68" stop-color="#f4691f"/><stop offset="1" stop-color="#8e260e"/></radialGradient>
    <clipPath id="g-open"><path d="M0 0H190V${RIM}H0Z"/><ellipse cx="${MID}" cy="${RIM}" rx="70" ry="${DEEP - 1.5}"/></clipPath>
  </defs>
  <path d="M${MID} 126V194" stroke="#1f232c" stroke-width="5" stroke-linecap="round"/>
  <path d="M55 176h80l-4 7H59z" fill="#23262f"/><path d="M55 176h80" stroke="#6b7486" stroke-width="1.600"/>
  <g stroke="#3b2413" stroke-width="1.200"><circle cx="78" cy="168.500" r="7.500" fill="#b98958"/><circle cx="93.500" cy="168.500" r="7.500" fill="#a97a4c"/><circle cx="109" cy="168.500" r="7.500" fill="#b98958"/><circle cx="86" cy="156" r="7" fill="#c39461"/></g><g fill="none" stroke="#7d5632" stroke-width="1"><circle cx="78" cy="168.500" r="3.500"/><circle cx="93.500" cy="168.500" r="3.500"/><circle cx="109" cy="168.500" r="3.500"/><circle cx="86" cy="156" r="3"/></g>
  <path d="M57 118 40 206" stroke="url(#g-tube)" stroke-width="5.500" stroke-linecap="round"/><path d="M133 118 149 198" stroke="url(#g-tube)" stroke-width="5.500" stroke-linecap="round"/>
  <circle cx="150" cy="199" r="11.500" fill="#12141a" stroke="#6b7486" stroke-width="2.400"/><circle cx="150" cy="199" r="3.200" fill="#aab3c2"/>
  <path d="M83 131h24l-4 9H87z" fill="#2a2e38"/><rect x="87" y="133.500" width="16" height="2.400" rx="1.200" fill="#ff8a3a" class="draught"/>
  <path d="${BOWL}" fill="url(#g-bowl)"/><path d="${BOWL}" fill="url(#g-sheen)"/>
  <path d="M27 101q13 27 48 33" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2" stroke-linecap="round"/>
  <path d="M24 88q-12 1-12 9t13 8" fill="none" stroke="#8b94a6" stroke-width="3.200" stroke-linecap="round"/>
  <path d="M12 98l-3 46M16 99l1 45" fill="none" stroke="#c4ccda" stroke-width="2.200" stroke-linecap="round"/><path d="M8 141v8M17 141v8" stroke="#1b1e26" stroke-width="4.500" stroke-linecap="round"/>
  <ellipse cx="${MID}" cy="${RIM}" rx="72" ry="${DEEP}" fill="#0a0b0f"/>
  <g clip-path="url(#g-open)"><ellipse cx="${MID}" cy="${RIM + 2}" rx="67" ry="${DEEP - 2.5}" fill="url(#g-fire)" class="fire"/>${coals}</g>
  ${flame(58, 74, 0.7, 1)}${flame(92, 70, 0.95, 2)}${flame(128, 74, 0.66, 3)}
  <g clip-path="url(#g-open)"><path d="${grate}" stroke="#15171d" stroke-width="1.700"/><path d="${grate}" stroke="#ffb978" stroke-opacity=".4" stroke-width=".6"/></g>
  <ellipse cx="${MID}" cy="${RIM}" rx="72" ry="${DEEP}" fill="none" stroke="#7f889a" stroke-width="2.600"/>
  ${skewer(46, 62.5, 0.9, 0, -1.6)}${skewer(38, 86.5, 1.08, 4, 0.9)}
  <path d="M${MID - 72} ${RIM}A72 ${DEEP} 0 0 0 ${MID + 72} ${RIM}" fill="none" stroke="#a7b0c0" stroke-width="2.600"/><path d="M${MID + 20} ${RIM + DEEP - 0.8}A72 ${DEEP} 0 0 0 ${MID + 71} ${RIM + 4}" fill="none" stroke="#ffc489" stroke-width="1.800" stroke-linecap="round"/>
</svg>`;

/* a line of bulbs between two posts */
const WIDE = 560;
const HIGH = 300;
const sag = (x) => 16 + 46 * (1 - ((x - WIDE / 2) / (WIDE / 2)) ** 2);
export const bulbs = () => {
  const at = Array.from({ length: 12 }, (_, i) => 28 + (i * (WIDE - 56)) / 11);
  const post = (x, seed) => `<rect x="${x - 3.5}" y="7" width="7" height="${HIGH - 7}" rx="3" fill="url(#b-post)"/><path d="M${x - 1.7} 14V${HIGH - 4}" stroke="#fff" stroke-opacity=".13" stroke-width="1.200"/><g transform="translate(${x} 0)" fill="url(#b-snow)"><path d="M-7 8.500C-7.500 2.500-3.500 0 .5 0S7.500 3 7 8.500C5.500 11 4 9 2.500 10S-1 12-2.500 9.800-6 10.500-7 8.500Z"/><path d="M${-25 - seed} ${HIGH}C${-16 - seed} ${HIGH - 2}-11 ${HIGH - 11} 1 ${HIGH - 11}S${17 + seed} ${HIGH - 3} ${26 + seed} ${HIGH}Z"/></g>`;
  return `<svg class="bulbs" viewBox="0 0 ${WIDE} ${HIGH}" width="${WIDE}" height="${HIGH}" aria-hidden="true"><defs><linearGradient id="b-snow" x2="0" y2="1"><stop stop-color="#fff" style="stop-color:color-mix(in srgb, var(--lit, #e6e4ee) 75%, #fff)"/><stop offset="1" stop-color="#a9a3c4" style="stop-color:var(--shade, #a9a3c4)"/></linearGradient><linearGradient id="b-post"><stop stop-color="#7a5a40"/><stop offset="1" stop-color="#3a2a22"/></linearGradient><radialGradient id="b-halo"><stop stop-color="#ffd38a" stop-opacity=".85"/><stop offset=".35" stop-color="#ffb85c" stop-opacity=".34"/><stop offset="1" stop-color="#ffb454" stop-opacity="0"/></radialGradient></defs>
  ${post(8, 0)}${post(WIDE - 8, 5)}
  <path d="M8 16${Array.from({ length: 28 }, (_, i) => { const x = 8 + ((i + 1) * (WIDE - 16)) / 28; return `L${n(x)} ${n(sag(x))}`; }).join("")}" fill="none" stroke="#1a1520" stroke-width="1.800"/>
  ${at.map((x, i) => `<g transform="translate(${n(x)} ${n(sag(x))})"><circle cy="12" r="21" fill="url(#b-halo)" class="halo" style="--n:${i % 5}"/><path d="M0 0v5" stroke="#1a1520" stroke-width="3.600"/><circle cy="10.500" r="5.200" fill="#fff0c9"/><circle cy="10.500" r="5.200" fill="none" stroke="#ffc36b" stroke-width="1.400"/></g>`).join("")}
</svg>`;
};
