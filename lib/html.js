// Shared rendering helpers for every design variant.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const root = process.cwd();

export const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

// "some *accent* words" -> escaped HTML with <em> around the accent word(s).
export const accent = (text) => escapeHtml(text).replace(/\*([^*]+)\*/g, "<em>$1</em>");

// Plain text without the accent markers.
export const plain = (text) => String(text).replaceAll("*", "");

// "**key fact**" -> brighter ink, on top of the *accent* markup.
export const rich = (text) => accent(String(text).replace(/\*\*([^*]+)\*\*/g, "\u0001$1\u0002")).replaceAll("\u0001", '<strong class="key">').replaceAll("\u0002", "</strong>");

// Word-by-word masked reveal. An *accent* moves as one piece with its punctuation; `muted` words follow in the quieter heading ink.
export const words = (text, muted = "") => {
  let index = 0;
  const wrap = (value, className = "wi") =>
    accent(value)
      .match(/\s+|(?:<em>[^<]*<\/em>|[^\s<])+/g)
      .map((token) => (/^\s+$/.test(token) ? " " : `<span class="w"><span class="${className}" style="--w:${index++}">${token}</span></span>`))
      .join("");
  return `${wrap(text)}${muted ? ` ${wrap(muted, "wi heading-muted")}` : ""}`;
};

const iconCache = new Map();
export function icon(name, className = "icon") {
  if (!iconCache.has(name)) {
    let svg = readFileSync(join(root, "assets", "icons", `${name}.svg`), "utf8")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<\?xml[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^<svg([^>]*)>/, (match, attrs) => `<svg${attrs.replace(/\s+(width|height)="[^"]*"/g, "")}>`);
    if (!/<svg[^>]*\sfill=/.test(svg) && !/stroke="currentColor"/.test(svg)) {
      svg = svg.replace("<svg", '<svg fill="currentColor"');
    }
    iconCache.set(name, svg);
  }
  return iconCache.get(name).replace("<svg", `<svg class="${className}" aria-hidden="true" focusable="false"`);
}

export const arrow =
  '<svg class="icon icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
export const arrowUpRight =
  '<svg class="icon icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';

// An arrow drawn like the rest of the icons, for "83% → 98%". The text fonts have no arrow glyph of their own.
const inlineArrow = '<svg class="inline-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="to"><path pathLength="1" d="M4 12h15"/><path pathLength="1" d="m13 6 6 6-6 6"/></svg>';
// "83% → 98%": numbers are wrapped so they can count up, the arrow becomes an icon.
export const outcomeValue = (value) =>
  escapeHtml(value)
    .replace(/\d+/g, (n) => `<span data-n="${n}">${n}</span>`)
    .replaceAll("→", inlineArrow);

export const list = (items, className = "list", { brief = false } = {}) =>
  `<ul class="${className}">${items
    .map((item, index) => {
      const attrs = ` style="--n:${index}"`;
      if (typeof item === "string") return `<li${attrs}><span class="dash" aria-hidden="true"></span><span>${escapeHtml(item)}</span></li>`;
      const how = item.how && !brief ? `<span class="how">${escapeHtml(item.how)}</span>` : "";
      // Only a short headline followed by its explanation earns the bold treatment.
      const result = item.how ? `<span class="result">${escapeHtml(item.result)}</span>` : escapeHtml(item.result);
      return `<li${how ? ' class="has-how"' : ""}${attrs}><span class="dash" aria-hidden="true"></span><span>${result}${how}</span></li>`;
    })
    .join("")}</ul>`;

/* ---------- brand marks next to skill labels ---------- */
import { BRAND_SLUGS } from "./brands.js";
let brandHex = null;
export function brandIcon(label) {
  const slug = BRAND_SLUGS[label];
  if (!slug) return "";
  if (!brandHex) brandHex = JSON.parse(readFileSync(join(root, "assets", "icons", "brands", "brands.json"), "utf8"));
  const svg = readFileSync(join(root, "assets", "icons", "brands", `${slug}.svg`), "utf8").trim();
  const raw = (brandHex[slug] || "").toLowerCase();
  const darkHex = new Set(["#000000", "#0a0a0a", "#181717", "#1c2024", "#302e31", "#003b57"]);
  const color = darkHex.has(raw) ? "#f2efe9" : brandHex[slug];
  return svg.replace("<svg", `<svg class="brand" style="--brand:${color}" aria-hidden="true" focusable="false"`);
}
export const hasBrand = (label) => Boolean(BRAND_SLUGS[label]);
// Items with a mark first (stable), plain text after, so each row starts with the recognisable logos.
export const brandsFirst = (items) => [...items].sort((a, b) => Number(hasBrand(b)) - Number(hasBrand(a)));
export const skill = (label, className = "skill", { order, used } = {}) =>
  `<span class="${className}"${BRAND_SLUGS[label] ? "" : ' data-plain=""'}${order === undefined ? "" : ` style="--n:${order}"`}${used?.length ? ` data-used="${escapeHtml(used.join(", "))}" tabindex="0"` : ""}>${brandIcon(label)}<span>${escapeHtml(label)}</span></span>`;
export const stackLine = (text) => brandsFirst(text.split(" · ").map((item) => item.trim())).map((item) => skill(item, "stack-item")).join("");

/* ---------- head ---------- */
export function head({ profile, title, description, version, cssHref, themeColor, extraHead = "" }) {
  const ogVersion = createHash("sha1").update(readFileSync(join(root, "assets/og.png"))).digest("hex").slice(0, 8);
  const pageTitle = title || `${profile.name} | ${profile.role}`;
  return `<meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${escapeHtml(pageTitle)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="author" content="${escapeHtml(profile.name)}" />
    <meta name="theme-color" content="${themeColor}" />
    <link rel="canonical" href="${profile.siteUrl}/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escapeHtml(profile.name)}" />
    <meta property="og:url" content="${profile.siteUrl}/" />
    <meta property="og:title" content="${escapeHtml(pageTitle)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${profile.siteUrl}/assets/og.png?v=${ogVersion}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeHtml(`${profile.name}, ${profile.role}. ${plain(profile.tagline)}`)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" href="/assets/favicon.ico" sizes="16x16 32x32 48x48" />
    <link rel="icon" href="/assets/favicon-16.png" type="image/png" sizes="16x16" />
    <link rel="icon" href="/assets/favicon-32.png" type="image/png" sizes="32x32" />
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" sizes="any" />
    <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png" sizes="180x180" />
    <link rel="preload" href="/assets/fonts/InterTight.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/assets/fonts/Inter.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/assets/fonts/InstrumentSerif-Italic.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${cssHref}?v=${version}" />
    <script>document.documentElement.classList.add("js");</script>
    ${extraHead}
    <script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Person",
      name: profile.name,
      jobTitle: profile.role,
      email: `mailto:${profile.email}`,
      url: `${profile.siteUrl}/`,
      sameAs: [profile.github, profile.linkedin],
      address: { "@type": "PostalAddress", addressLocality: "Prishtina", addressCountry: "XK" },
    })}</script>`;
}

/* ---------- system diagram (inline SVG with animated flow + hover notes) ---------- */
export function diagram(spec, id, { light = false } = {}) {
  const NH = 54;
  // Widen a node when its label or subtitle would overflow the authored width.
  const fitWidth = (node) => Math.max(node.w, Math.ceil(24 + Math.max((node.label || "").length * 7.3, (node.sub || "").length * 6.2)));
  spec = { ...spec, nodes: spec.nodes.map((node) => ({ ...node, w: fitWidth(node) })) };
  const byId = Object.fromEntries(spec.nodes.map((node) => [node.id, node]));
  const center = (node) => ({ x: node.x + node.w / 2, y: node.y + NH / 2 });
  const maxX = Math.max(...spec.nodes.map((node) => node.x + node.w));
  let maxY = Math.max(...spec.nodes.map((node) => node.y + NH));
  const minY = Math.min(...spec.nodes.map((node) => node.y));
  const edgePath = ([from, to]) => {
    const a = byId[from];
    const b = byId[to];
    const ac = center(a);
    const bc = center(b);
    // Same-column vertical edge (e.g., TestingMill Batch runs -> Results): connect bottom-center to top-center.
    if (Math.abs(ac.x - bc.x) < Math.min(a.w, b.w) * 0.45) {
      const goingDown = bc.y >= ac.y;
      const y1 = goingDown ? a.y + NH : a.y;
      const y2 = goingDown ? b.y : b.y + NH;
      return `M ${ac.x} ${y1} L ${bc.x} ${y2}`;
    }
    if (bc.x < ac.x) {
      // Loop back: leave the bottom of "a", curve under, enter the bottom of "b".
      const y1 = a.y + NH;
      const y2 = b.y + NH;
      const dip = Math.max(y1, y2) + 30;
      maxY = Math.max(maxY, dip);
      return `M ${ac.x} ${y1} C ${ac.x} ${dip}, ${bc.x} ${dip}, ${bc.x} ${y2}`;
    }
    const x1 = a.x + a.w;
    const x2 = b.x;
    if (Math.abs(ac.y - bc.y) < 4) return `M ${x1} ${ac.y} L ${x2} ${bc.y}`;
    const mid = (x1 + x2) / 2;
    return `M ${x1} ${ac.y} C ${mid} ${ac.y}, ${mid} ${bc.y}, ${x2} ${bc.y}`;
  };
  // Reading order (left to right, then top to bottom) drives the draw-in when the diagram scrolls into view.
  const order = Object.fromEntries([...spec.nodes].sort((a, b) => a.x - b.x || a.y - b.y).map((node, index) => [node.id, index]));
  const edges = spec.edges
    .map(([from, to], index) => {
      const pathId = `${id}-e${index}`;
      const d = edgePath([from, to]);
      const attrs = `data-from="${from}" data-to="${to}" style="--n:${order[to]}"`;
      return `<path id="${pathId}" ${attrs} d="${d}" class="dg-edge" /><path ${attrs} d="${d}" pathLength="1" class="dg-trace" /><circle r="3" class="dg-dot" ${attrs}><animateMotion dur="${2.8 + index * 0.35}s" begin="${(-0.7 - index * 0.55).toFixed(2)}s" repeatCount="indefinite"><mpath href="#${pathId}"/></animateMotion></circle>`;
    })
    .join("");
  const nodes = spec.nodes
    .map(
      (node) =>
        `<g class="dg-node${node.core ? " dg-core" : ""}" data-node="${node.id}" style="--n:${order[node.id]}"${node.note ? ` data-note="${escapeHtml(node.note)}" tabindex="0" role="button" aria-label="${escapeHtml(`${node.label}: ${node.note}`)}"` : ""} transform="translate(${node.x} ${node.y})"><g class="dg-in"><rect class="dg-box" width="${node.w}" height="${NH}" rx="${light ? 3 : 9}" />${node.core ? `<rect class="dg-core-bar" x="0" y="11" width="3" height="${NH - 22}" rx="1.5" />` : ""}<text x="14" y="22" class="dg-label">${escapeHtml(node.label)}</text><text x="14" y="40" class="dg-sub">${escapeHtml(node.sub || "")}</text></g></g>`,
    )
    .join("");
  const W = Math.max(460, maxX + 16);
  const topPad = Math.max(0, 14 - minY);
  const H = Math.max(150, maxY + 18);
  // Group nodes into left-to-right columns so mobile renders a crisp full-visibility vertical flow with zero cut-off wires!
  const cols = [];
  for (const node of [...spec.nodes].sort((a, b) => a.x - b.x || a.y - b.y)) {
    const bucket = cols.find((c) => Math.abs(c.x - node.x) < 65);
    if (bucket) bucket.nodes.push(node);
    else cols.push({ x: node.x, nodes: [node] });
  }
  const mobileFlow = `<div class="diagram-mobile" data-diagram-mobile="${id}" aria-label="System diagram: ${escapeHtml(spec.nodes.map((node) => node.label).join(", "))}">${cols
    .map(
      (col, ci) =>
        `<div class="dg-mstage${col.nodes.length > 1 ? " is-pair" : ""}">${col.nodes
          .map(
            (node) =>
              `<button type="button" class="dg-mnode${node.core ? " dg-core" : ""}" data-node="${node.id}"${node.note ? ` data-note="${escapeHtml(node.note)}"` : ""}><span class="dg-mlabel">${escapeHtml(node.label)}</span>${node.sub ? `<span class="dg-msub mono">${escapeHtml(node.sub)}</span>` : ""}</button>`,
          )
          .join("")}</div>${ci < cols.length - 1 ? `<div class="dg-marrow" data-after="${col.nodes.map((node) => node.id).join(" ")}" aria-hidden="true"><span></span></div>` : ""}`,
    )
    .join("")}</div>`;
  return `<svg class="diagram diagram-desktop" data-diagram="${id}" viewBox="0 ${minY > 40 ? minY - 24 : 0} ${W} ${minY > 40 ? H - (minY - 24) + topPad : H}" role="group" aria-label="System diagram: ${escapeHtml(spec.nodes.map((node) => node.label).join(", "))}">${edges}${nodes}</svg>${mobileFlow}`;
}

/* ---------- screenshot collage (hero) ---------- */
// A product's looping clip, framed like its still. `zoom` crops away padding baked into the video, around `origin`.
export const framing = (loop) => `--zoom:${loop.zoom || 1};--pos:${loop.pos || (loop.zoom ? "50% 50%" : "0 0")}${loop.origin ? `;--origin:${loop.origin}` : ""}`;
const withSlot = (url, slot) => (!url || !slot ? url : `${url}${url.includes("?") ? "&" : "?"}slot=${slot}`);
export const loopVideo = (loop, className, { slot } = {}) =>
  `<video class="${className}" muted loop playsinline preload="none" data-src="${withSlot(loop.src, slot)}"${loop.webm ? ` data-webm="${withSlot(loop.webm, slot)}"` : ""}${loop.poster ? ` poster="${loop.poster}"` : ""} aria-hidden="true" tabindex="-1" style="${framing(loop)}"></video>`;

export function collage(shots, { id = "collage" } = {}) {
  const items = shots.slice(0, 4);
  // Slots are fixed positions in the scene (1 = front and largest); depth drives scroll parallax.
  const depth = [0.7, 0.45, 0.35, 0.2];
  return `<div class="collage" id="${id}" data-active-shot="0" role="group" aria-label="Project previews">
      <div class="collage-scene">
        ${items
          .map(
            (shot, index) => `
        <a class="shot shot-${index + 1}${shot.pan ? " shot-pan" : ""}${index === 0 ? " is-lead" : ""}" data-shot-index="${index}" data-proj="${escapeHtml(shot.id)}" href="${shot.url}" target="_blank" rel="noreferrer" data-depth="${depth[index]}" style="--n:${index}" aria-label="${escapeHtml(`${shot.name}, ${shot.status}. Opens ${shot.url.replace("https://", "")}`)}">
          <span class="shot-card">
            <span class="shot-bar"><i class="shot-dot" aria-hidden="true"></i><span class="shot-name">${escapeHtml(shot.name)}</span><span class="shot-status">${escapeHtml(shot.status)}</span>${arrowUpRight}</span>
            <span class="shot-view">
              <img src="${shot.image}" alt="${escapeHtml(shot.imageAlt)}" width="960" height="600" ${index === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy" fetchpriority="low"'} decoding="async" />
              ${shot.loop ? loopVideo({ ...shot.loop, poster: "" }, "shot-loop", { slot: "hero" }) : ""}
            </span>
          </span>
        </a>`,
          )
          .join("")}
      </div>
      <div class="collage-tabs" role="group" aria-label="Choose a project preview">
        ${items
          .map(
            (shot, index) => `<button class="collage-tab${index === 0 ? " active" : ""}" type="button" aria-pressed="${index === 0 ? "true" : "false"}" data-select-shot="${index}" data-proj="${escapeHtml(shot.id)}"><span class="tab-dot" aria-hidden="true"></span>${escapeHtml(shot.name)}</button>`,
          )
          .join("")}
      </div>
    </div>`;
}

/* ---------- horizontal chronology (roles as bars, products as cards, career marks on the axis) ---------- */
const CHRONO_START = 2016;
const CHRONO_YEAR_W = 330; // a year with something in it
const CHRONO_QUIET_W = 130; // a year where nothing starts, ends, or ships
const yearOf = (ym) => Number(ym.slice(0, 4));
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthYear = (ym) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;

// Piecewise scale: quiet years are compressed so the track is not mostly empty space.
function makeScale(activeYears, endYear) {
  const widths = [];
  const starts = [];
  let x = 0;
  for (let year = CHRONO_START; year <= endYear; year += 1) {
    starts[year - CHRONO_START] = x;
    widths[year - CHRONO_START] = activeYears.has(year) ? CHRONO_YEAR_W : CHRONO_QUIET_W;
    x += widths[year - CHRONO_START];
  }
  const px = (ym) => {
    const [y, m] = ym.split("-").map(Number);
    const i = Math.min(Math.max(0, y - CHRONO_START), widths.length - 1);
    return starts[i] + ((m - 1) / 12) * widths[i];
  };
  return { px, isQuiet: (year) => !activeYears.has(year) };
}

export function chrono({ experience, milestones, endMonth = new Date().toISOString().slice(0, 7), id = "chrono" }) {
  const lane = (job) => (job.company.includes("AutomatedPros") ? 0 : job.company.startsWith("Infotech") ? 1 : 2);
  const endYear = Number(endMonth.slice(0, 4));
  const activeYears = new Set([
    ...experience.flatMap((job) => [yearOf(job.start), job.end ? yearOf(job.end) : endYear]),
    ...milestones.map((mark) => yearOf(mark.date)),
  ]);
  const { px, isQuiet } = makeScale(activeYears, endYear);
  const years = [];
  for (let year = CHRONO_START; year <= endYear; year += 1) years.push(year);
  const compactPeriod = (period) => {
    const m = period.match(/^([A-Z][a-z]{2})\s+(\d{4})\s*[-–]\s*(Present|([A-Z][a-z]{2})\s+(\d{4}))$/);
    if (!m) return period;
    if (m[3] === "Present") return m[2] === String(endYear) ? `${m[1]} ${m[2]}–Now` : `${m[2]}–Now`;
    if (m[2] === m[5]) return `${m[1]}–${m[4]} ${m[2]}`;
    return `${m[2]}–${m[5].slice(2)}`;
  };
  const bars = experience
    .map((job, index) => {
      const left = px(job.start);
      const right = job.end ? px(job.end) : px(endMonth);
      const width = right - left;
      const isShort = width < 230;
      return `<div class="bar lane-${lane(job)}${job.current ? " current" : ""}${isShort ? " is-short" : ""}" role="button" tabindex="0" aria-pressed="false" style="left:${left.toFixed(1)}px;width:${width.toFixed(1)}px;--n:${experience.length - 1 - index}" data-detail="job-${index}" aria-controls="${id}-detail" aria-label="${escapeHtml(job.title)} at ${escapeHtml(job.company)}"><span class="bar-inner"><span class="bar-title">${escapeHtml(job.title)}</span><span class="bar-sub mono">${escapeHtml(job.company)} · <span class="bar-date-full">${escapeHtml(job.period)}</span><span class="bar-date-compact">${escapeHtml(compactPeriod(job.period))}</span></span></span></div>`;
    })
    .join("");
  // Greedy row packing so labels never overlap: first row whose last item ends before this one starts.
  const packRows = (items, widthOf, gap = 10) => {
    const rowEnds = [];
    return items.map((item) => {
      const left = px(item.mark.date);
      let row = rowEnds.findIndex((end) => end + gap <= left);
      if (row === -1) row = rowEnds.length;
      rowEnds[row] = left + widthOf(item.mark);
      return { ...item, row };
    });
  };
  // Product cards: anchored to their month by a leader line, but spread out so they never crowd.
  const CARD_ROWS = [30, 82];
  const cardWidth = (mark) => mark.label.length * 7 + (mark.image ? 112 : 66);
  const rowRight = [];
  const cards = milestones
    .map((mark, index) => ({ mark, index }))
    .filter(({ mark }) => mark.kind === "project")
    .map((item, order) => {
      const row = order % CARD_ROWS.length;
      const anchor = px(item.mark.date);
      const left = Math.max(anchor - 14, (rowRight[row] ?? -Infinity) + 18);
      rowRight[row] = left + cardWidth(item.mark);
      return { ...item, row, anchor, left, top: CARD_ROWS[row] };
    });
  const slug = (label) => label.split(" ")[0].toLowerCase();
  const leaders = cards
    .map(
      ({ mark, anchor, left, top }) =>
        `<circle class="proj-${slug(mark.label)}" cx="${anchor.toFixed(1)}" cy="0" r="3.5" /><path d="M ${anchor.toFixed(1)} 0 C ${anchor.toFixed(1)} ${(top / 2).toFixed(1)}, ${(left + 16).toFixed(1)} ${(top / 2).toFixed(1)}, ${(left + 16).toFixed(1)} ${top}" />`,
    )
    .join("");
  const pills = cards
    .map(({ mark, index, row, left, top }, order) => {
      const popRight = left > px(endMonth) - 200;
      const thumb = mark.image
        ? mark.mark
          ? `<img class="pill-icon" src="${mark.mark}" alt="" loading="lazy" decoding="async" width="24" height="24" />`
          : `<span class="pill-thumb"><img src="${mark.image}" alt="" loading="lazy" decoding="async" width="88" height="56" /></span>`
        : `<i aria-hidden="true"></i>`;
      const pop = `<span class="pill-pop${popRight ? " pop-right" : ""}" aria-hidden="true">${mark.image ? `<img src="${mark.image}" alt="" loading="lazy" decoding="async" width="600" height="375" />` : ""}<span class="pop-meta"><strong>${escapeHtml(mark.label)}</strong><span class="mono">${escapeHtml(mark.status || mark.date.slice(0, 4))}</span></span><span class="pop-detail">${escapeHtml(mark.detail)}</span></span>`;
      return `<button class="pill row-${row} proj-${slug(mark.label)}" type="button" style="left:${left.toFixed(1)}px;top:${top}px;--n:${order}" data-detail="mark-${index}" aria-controls="${id}-detail">${thumb}<span>${escapeHtml(mark.label)}</span><span class="mono pill-date">${escapeHtml(mark.date.slice(0, 4))}</span>${pop}</button>`;
    })
    .join("");
  const markItems = packRows(
    milestones.map((mark, index) => ({ mark, index })).filter(({ mark }) => mark.kind !== "project"),
    (mark) => (mark.short || mark.label).length * 6.6 + 20,
  );
  const marks = markItems
    .map(
      ({ mark, index, row }) =>
        `<button class="mark kind-${mark.kind} row-${row}" type="button" style="left:${px(mark.date).toFixed(1)}px" data-detail="mark-${index}" aria-controls="${id}-detail"><span class="mark-dot" aria-hidden="true"></span><span class="mark-label">${escapeHtml(mark.short || mark.label)}</span></button>`,
    )
    .join("");
  const details = [
    ...experience.map(
      (job, index) => `<article class="detail-card" data-id="job-${index}" data-name="${escapeHtml(job.title)} · ${escapeHtml(job.company)}"${index === 0 ? "" : " hidden"}><p class="mono">${escapeHtml(job.period)} · ${escapeHtml(job.mode)}</p><h3>${escapeHtml(job.title)} <span class="dim">· ${escapeHtml(job.company)}</span></h3><p class="summary">${escapeHtml(job.summary)}</p>${list(job.points)}</article>`,
    ),
    ...milestones.map(
      (mark, index) => `<article class="detail-card" data-id="mark-${index}" data-name="${escapeHtml(mark.label)}" hidden><p class="mono">${escapeHtml(monthYear(mark.date))}${mark.status ? ` · ${escapeHtml(mark.status)}` : ""}</p><h3>${escapeHtml(mark.label)}</h3><p class="summary">${escapeHtml(mark.detail)}</p>${mark.url ? `<a class="textlink" href="${mark.url}" target="_blank" rel="noreferrer">${mark.url.includes("github.com") ? "Open on GitHub" : "Visit the website"}${arrowUpRight}</a>` : ""}</article>`,
    ),
  ].join("");
  const trackWidth = Math.max(px(endMonth) + 120, Math.max(0, ...rowRight) + 40);
  // Chronological order for the detail stepper: roles by start date, products by their month.
  const order = [
    ...experience.map((job, index) => ({ id: `job-${index}`, date: job.start })),
    ...milestones.map((mark, index) => ({ id: `mark-${index}`, date: mark.date })).filter((_, index) => milestones[index].kind === "project"),
  ]
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((item) => item.id)
    .join(",");
  const detailNav = `<div class="detail-nav">
        <button class="dnav dnav-prev" type="button" data-step="-1" aria-label="Earlier entry"><span class="dnav-arrow" aria-hidden="true">${arrow}</span><span class="dnav-text"><span class="mono dnav-kicker">Earlier</span><span class="dnav-name" data-step-name="-1"></span></span></button>
        <span class="dnav-mid"><span class="mono dnav-count" data-step-count></span><span class="mono dnav-hint">Click any bar or card above</span></span>
        <button class="dnav dnav-next" type="button" data-step="1" aria-label="Later entry"><span class="dnav-text"><span class="mono dnav-kicker">Later</span><span class="dnav-name" data-step-name="1"></span></span><span class="dnav-arrow" aria-hidden="true">${arrow}</span></button>
      </div>`;
  return `<div class="chrono" id="${id}">
      <div class="chrono-tools">
        <div class="chrono-controls">
          <button class="ctl ctl-icon" type="button" data-scroll="-1" aria-label="Earlier">${arrow}</button>
          <button class="ctl ctl-icon" type="button" data-scroll="1" aria-label="Later">${arrow}</button>
          <button class="ctl ctl-now" type="button" data-jump="now">Today</button>
        </div>
        <p class="mono chrono-hint"><span class="drag-hint" aria-hidden="true"></span>Drag sideways<span class="hint-range"> · 2016 to now</span></p>
      </div>
      <div class="rail-wrap">
        <div class="rail" tabindex="0" aria-label="Timeline, scrolls horizontally">
          <div class="track" style="width:${trackWidth.toFixed(0)}px">
            <div class="years">${years.map((year) => `<span class="year${isQuiet(year) ? " quiet" : ""}" style="left:${px(`${year}-01`).toFixed(1)}px"><span class="year-label mono">${year}</span></span>`).join("")}</div>
            <div class="lanes">
              <span class="lane-name mono" style="top:8px">AutomatedPros</span>
              <span class="lane-name mono" style="top:96px">Infotech L.L.C.</span>
              <span class="lane-name mono" style="top:184px">Other roles</span>
              ${bars}
            </div>
            <div class="pills"><span class="lane-name mono">Products</span><svg class="pill-links" aria-hidden="true">${leaders}</svg>${pills}</div>
            <div class="marks">${marks}</div>
            <div class="now" style="left:${px(endMonth).toFixed(1)}px"><span class="mono">now</span></div>
          </div>
        </div>
        <span class="rail-edge rail-edge-l" aria-hidden="true"></span>
        <span class="rail-edge rail-edge-r" aria-hidden="true"></span>
      </div>
      <div class="scrub" aria-hidden="true"><span class="scrub-thumb"></span></div>
      ${detailNav}
      <div class="detail" id="${id}-detail" aria-live="polite" data-order="${order}">${details}</div>
    </div>`;
}

/* ---------- side dot navigation ---------- */
export function dotnav(items) {
  return `<nav class="dotnav" data-nav aria-label="Sections"><span class="dotnav-rail" aria-hidden="true"><i></i></span>${items
    .map(([href, label]) => `<a href="${href}"><span class="dot-label mono">${escapeHtml(label)}</span><span class="dot" aria-hidden="true"></span></a>`)
    .join("")}</nav>`;
}

/* ---------- the illustrated companion (companion.js brings him to life) ---------- */
// The sheet keeps its name; this tag changes only when the drawing does.
const sheetTag = () => createHash("sha1").update(readFileSync(join(root, "assets/companion/sheet.webp"))).digest("hex").slice(0, 8);
export const companionSheet = () => `/assets/companion/sheet.webp?v=${sheetTag()}`;
export const companionPicture = (name) => {
  const file = `assets/companion/${/\.\w+$/.test(name) ? name : `${name}.webp`}`;
  const bytes = readFileSync(join(root, file));
  return `/${file}?v=${createHash("sha1").update(file.endsWith(".svg") ? bytes.toString("utf8").replaceAll("\r\n", "\n") : bytes).digest("hex").slice(0, 8)}`;
};

export function companion({ version }) {
  const sheet = sheetTag();
  return `<div class="companion-layer is-off" data-companion data-v="${sheet}">
      <div class="companion">
        <span class="cp-shadow" aria-hidden="true"></span>
        <span class="cp-props cp-back" aria-hidden="true"></span>
        <span class="cp-clip" aria-hidden="true"><span class="cp-body"><i class="cp-sprite"></i><i class="cp-gaze"></i></span></span>
        <span class="cp-props cp-front" aria-hidden="true"></span>
        <span class="cp-fx" aria-hidden="true"></span>
        <button class="cp-hit" type="button" aria-label="Say hello to the companion" disabled></button>
        <span class="cp-status" aria-live="polite"></span>
      </div>
    </div>
    <script src="/companion.js?v=${version}" defer></script>`;
}
