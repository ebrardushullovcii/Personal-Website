// Mechanical checks for the built site: link integrity, privacy boundaries,
// noindex/sitemap rules, reduced-motion & no-JS accessibility, and resume PDF protection.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { spawnSync } from "node:child_process";
import { outdated } from "./draw-ending.mjs";

const root = process.cwd();
const dist = join(root, "dist");
const APPROVED_EMAIL = "ebrar.dushullovci@gmail.com";
const PUBLIC_RESUME = "assets/resume/Ebrar-Dushullovci-Resume.pdf";
const failures = [];
const pages = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if ([".html", ".css"].includes(extname(full))) pages.push(full);
  }
};
walk(dist);
let total = 0;
for (const page of pages) {
  const rel = page.replace(dist, "");
  const contents = readFileSync(page, "utf8");
  const pattern = extname(page) === ".css" ? /url\(\s*["']?([^"')]+)["']?\s*\)/g : /\b(?:href|src|poster|data-src|data-webm|data-poster)="([^"]+)"/g;
  for (const match of contents.matchAll(pattern)) {
    const ref = match[1];
    if (/^(#|%23|https?:|mailto:|data:|\/\/)/.test(ref)) {
      if (ref.startsWith("mailto:") && ref !== `mailto:${APPROVED_EMAIL}`) {
        failures.push(`Unapproved mailto link in ${rel}: ${ref}`);
      }
      continue;
    }
    if (/^tel:/i.test(ref)) {
      failures.push(`Private tel: link forbidden in ${rel}: ${ref}`);
      continue;
    }
    total += 1;
    const file = decodeURIComponent(ref.split("?")[0].split("#")[0]);
    const target = file.endsWith("/") ? `${file}index.html` : file;
    if (!existsSync(join(dist, target))) failures.push(`Missing in dist/: ${file} (from ${rel})`);
  }
  if (/hello@ebrar\.dev/i.test(contents)) failures.push(`Stale contact email in ${rel}`);
  if (extname(page) === ".html" && /\+\d{2,3}[\s-]?\d{2,3}[\s-]?\d{3}[\s-]?\d{3}/.test(contents)) {
    failures.push(`Potential phone number leaked in ${rel}`);
  }
  if (extname(page) === ".html") {
    const seenIds = new Set();
    for (const idMatch of contents.matchAll(/\bid="([^"]+)"/g)) {
      const id = idMatch[1];
      if (id === "undefined" || id === "null") failures.push(`Invalid id="${id}" in ${rel}`);
      if (seenIds.has(id)) failures.push(`Duplicate id="${id}" in ${rel}`);
      seenIds.add(id);
    }
  }
}

// Privacy & source leak guard
for (const forbidden of ["assets/references", "data.js", "site.js", "lib", "docs"]) {
  if (existsSync(join(dist, forbidden))) failures.push(`Private or source file leaked into dist/: ${forbidden}`);
}
const gitignore = existsSync(join(root, ".gitignore")) ? readFileSync(join(root, ".gitignore"), "utf8") : "";
if (!/assets\/references/.test(gitignore)) {
  failures.push(".gitignore must exclude assets/references");
}

// Canvas noindex, static node integrity & sitemap boundary
const canvasHtml = join(dist, "canvas", "index.html");
if (!existsSync(canvasHtml)) {
  failures.push("Missing dist/canvas/index.html");
} else {
  const canvasContents = readFileSync(canvasHtml, "utf8");
  if (!/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(canvasContents)) {
    failures.push("dist/canvas/index.html must include a noindex robots meta tag");
  }
  if (!canvasContents.includes("data-node=")) {
    failures.push("dist/canvas/index.html must contain rendered Canvas nodes");
  }
}
const sitemapPath = join(dist, "sitemap.xml");
if (!existsSync(sitemapPath)) {
  failures.push("Missing dist/sitemap.xml");
} else if (/\/canvas\b/.test(readFileSync(sitemapPath, "utf8"))) {
  failures.push("dist/sitemap.xml must not list /canvas/");
}

// Accessibility: prefers-reduced-motion & no-JS static content
for (const cssRel of ["styles.css", join("canvas", "styles.css")]) {
  const cssPath = join(dist, cssRel);
  if (!existsSync(cssPath) || !/prefers-reduced-motion\s*:\s*reduce/.test(readFileSync(cssPath, "utf8"))) {
    failures.push(`Missing @media (prefers-reduced-motion: reduce) in dist/${cssRel}`);
  }
}
const indexHtmlPath = join(dist, "facts", "index.html");
if (!existsSync(indexHtmlPath)) {
  failures.push("Missing dist/index.html");
} else {
  const indexHtml = readFileSync(indexHtmlPath, "utf8");
  for (const marker of ["<h1", 'id="work"', 'id="products"', 'id="experience"', `mailto:${APPROVED_EMAIL}`, PUBLIC_RESUME]) {
    if (!indexHtml.includes(marker)) failures.push(`No-JS static content missing "${marker}" in dist/index.html`);
  }
}

// Companion: every card he can stand on must exist, and the sprite sheet must match its order.
const companionSource = readFileSync(join(root, "companion.js"), "utf8");
if (existsSync(indexHtmlPath)) {
  const indexHtml = readFileSync(indexHtmlPath, "utf8");
  for (const [, selector] of companionSource.matchAll(/has\((?:"|')(.+?)(?:"|')\)/g)) {
    const parts = [...selector.matchAll(/\.([\w-]+)|\[([\w-]+)(?:="([^"]+)")?\]/g)];
    const missing = parts.find(([, cls, attr, value]) => (cls ? !new RegExp(`class="[^"]*\\b${cls}\\b`).test(indexHtml) : !indexHtml.includes(value ? `${attr}="${value}"` : attr)));
    if (missing) failures.push(`companion.js perches on "${selector}", but ${missing[0]} is not on the page`);
  }
  if (/fonts\.(googleapis|gstatic)\.com/.test(indexHtml)) failures.push("dist/index.html must not load fonts from a third party");
}
const poseList = (text, start) => [...text.slice(text.indexOf(start)).split("];")[0].matchAll(/"([a-z-]+)"/g)].map((match) => match[1]).join();
if (poseList(companionSource, "const POSES = [") !== poseList(readFileSync(join(root, "scripts/make-companion-sheet.mjs"), "utf8"), "export const POSES = [")) {
  failures.push("POSES in companion.js and scripts/make-companion-sheet.mjs are out of step");
}

// Resume PDF integrity & retired generator guard
const srcResume = join(root, PUBLIC_RESUME);
const distResume = join(dist, PUBLIC_RESUME);
if (!existsSync(srcResume) || !existsSync(distResume)) {
  failures.push(`Missing public resume PDF at ${PUBLIC_RESUME} or dist/${PUBLIC_RESUME}`);
} else {
  const srcBuf = readFileSync(srcResume);
  const distBuf = readFileSync(distResume);
  if (!srcBuf.subarray(0, 5).equals(Buffer.from("%PDF-"))) failures.push(`${PUBLIC_RESUME} is not a valid PDF`);
  if (!srcBuf.equals(distBuf)) failures.push(`dist/${PUBLIC_RESUME} does not match source ${PUBLIC_RESUME}`);
}
// The cabin and the firs are drawn from measurements and saved as pictures.
for (const name of outdated()) failures.push(`assets/companion/${name} is older than its drawing: run node scripts/draw-ending.mjs`);

const resumeScript = join(root, "scripts", "make-resume.mjs");
if (existsSync(resumeScript)) {
  const res = spawnSync(process.execPath, [resumeScript], { encoding: "utf8" });
  if (res.status === 0) failures.push("scripts/make-resume.mjs must stay retired and exit non-zero");
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`check-site: ${pages.length} pages, ${total} references, privacy/a11y/noindex/resume guards verified.`);
