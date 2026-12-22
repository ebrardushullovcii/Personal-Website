// Small helpers for drawing from measured points.
export const n = (value, digits = 1) => Number(value.toFixed(digits));

/* a smooth line through a run of points; corners are where one run ends and the next begins */
export const curve = (points) => points.slice(1).map((to, i) => {
  const from = points[i];
  const before = points[i - 1] || from;
  const after = points[i + 2] || to;
  return `C${n(from[0] + (to[0] - before[0]) / 6)} ${n(from[1] + (to[1] - before[1]) / 6)} ${n(to[0] - (after[0] - from[0]) / 6)} ${n(to[1] - (after[1] - from[1]) / 6)} ${n(to[0])} ${n(to[1])}`;
}).join("");
export const line = (...runs) => runs.map((run, i) => `${i ? "L" : "M"}${run[0].join(" ")}${curve(run)}`).join("");
export const shape = (...runs) => `${line(...runs)}Z`;
export const back = (points) => [...points].reverse();
