// Snow that has settled: soft, uneven edges, drawn at build time and the same on every build.
const dice = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const n = (value) => Number(value.toFixed(1));
const smooth = (points) => points.map(([x, y], i) => { const [nx, ny] = points[i + 1] || [x, y]; return `Q${n(x)} ${n(y)} ${n((x + nx) / 2)} ${n((y + ny) / 2)}`; }).join("");

/* On a ledge at height y, from x0 to x1: up to `deep` thick, hanging over the edge by up to `drip`. */
export const drift = (x0, x1, y, deep, seed, drip = 2) => {
  const r = dice(seed);
  const above = [];
  const below = [];
  for (let x = x0 + 4; x < x1 - 4; x += 13 + r() * 24) above.push([x, y - deep * (0.5 + 0.5 * r())]);
  for (let x = x1 - 3; x > x0 + 3; x -= 8 + r() * 21) below.push([x, y + drip * r()]);
  return `M${n(x0)} ${n(y)}${smooth(above)}L${n(x1)} ${n(y)}${smooth(below)}Z`;
};

/* The same, but its two ends meet, so it can be repeated along a whole platform. */
const endless = (width, y, deep, seed, drip) => {
  const r = dice(seed);
  const line = (step, height) => { const points = []; for (let x = step; x < width - step / 2; x += step * (0.7 + 0.6 * r())) points.push([x, height()]); return points; };
  const end = y - deep * 0.7;
  return `M0 ${n(end)}${smooth([...line(27, () => y - deep * (0.42 + 0.58 * r())), [width, end]])}V${y}${smooth([...line(17, () => y + drip * r()).reverse(), [0, y]])}Z`;
};

// As masks: the shape comes from here, the colour from the light at that stop.
const mask = (width, height, path) => `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none"><path d="${path}"/></svg>`)}')`;
export const masks = `--cap:${mask(520, 15, drift(1, 519, 11, 10, 11, 4))};--bank:${mask(620, 17, endless(620, 12, 11, 5, 5))}`;
