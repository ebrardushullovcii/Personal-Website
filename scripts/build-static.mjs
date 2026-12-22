import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, extname, join, relative } from "node:path";
import { renderIndex, renderNotFound } from "../site.js";
import { render as renderPass } from "../designs/pass/render.js";
import { profile } from "../data.js";
import { designs } from "../designs/index.js";

const root = process.cwd();
const dist = join(root, "dist");
const version = new Date().toISOString().slice(0, 10).replaceAll("-", "") + "-" + Date.now().toString(36).slice(-4);
const publicResume = "assets/resume/Ebrar-Dushullovci-Resume.pdf";
const copiedDirectories = ["assets/icons", "assets/companion"];
const copiedFiles = ["app.js", "companion.js", "assets/og.png", "assets/icon-512.png", "assets/fonts/OFL.txt"];

if (existsSync(dist)) rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

// Git on Windows checks text files out with CRLF. Normalising here keeps every hash and every
// built file identical to the Netlify build.
const isText = (file) => [".css", ".html", ".js", ".mjs", ".svg", ".txt", ".xml", ".json", ".md"].includes(extname(file).toLowerCase()) || /LICENSE$/.test(file);
const readSource = (file) => (isText(file) ? Buffer.from(readFileSync(file, "utf8").replaceAll("\r\n", "\n")) : readFileSync(file));

const write = (path, contents) => {
  mkdirSync(dirname(join(dist, path)), { recursive: true });
  writeFileSync(join(dist, path), typeof contents === "string" ? contents.replaceAll("\r\n", "\n").replace(/^[ \t]+$/gm, "") : contents);
};

// Keeps "3–5" and "CREA-KO" on one line. Only running text: titles and SVG labels are left alone.
const keepTogether = (html) =>
  html.replace(/(<(?!\/?(?:title|text|tspan|style|script)\b)[a-z/][^>]*>)([^<]+)/gi, (_, tag, text) => tag + text.replace(/\d+–\d+|\b[A-Z]{2,}-[A-Z]{2,}\b/g, '<span class="nb">$&</span>'));

// Pages: the main site plus every design variant under /designs/<slug>/.
const pages = [];
// The pass is the front door; the complete, plain page lives at /facts/.
const indexHtml = keepTogether(renderPass({ version }));
write("facts/index.html", keepTogether(renderIndex({ version, cssHref: "/styles.css" })));
// It has its own stylesheet and shares only the font definitions.
const fontFaces = readFileSync(join(root, "styles.css"), "utf8").match(/@font-face\s*\{[^}]+\}/g).join("\n");
write("pass.css", `${fontFaces}\n${readFileSync(join(root, "designs/pass/pass.css"), "utf8")}`);
write("pass.js", readFileSync(join(root, "designs/pass/pass.js"), "utf8"));
writeFileSync(join(root, "index.html"), indexHtml.replaceAll("\r\n", "\n").replace(/^[ \t]+$/gm, ""));
write("index.html", indexHtml);
write("styles.css", readFileSync(join(root, "styles.css"), "utf8"));
write("404.html", renderNotFound({ version, cssHref: "/styles.css" }));
pages.push("index.html", "facts/index.html", "404.html", "styles.css", "pass.css");
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${profile.siteUrl}/sitemap.xml\n`);
const lastmod = new Date().toISOString().slice(0, 10);
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    ["/", "/facts/"].map((path) => `  <url><loc>${profile.siteUrl}${path}</loc><lastmod>${lastmod}</lastmod></url>`).join("\n") +
    `\n</urlset>\n`,
);

for (const design of designs) {
  const base = design.path || `designs/${design.slug}`;
  const cssHref = `/${base}/styles.css`;
  write(`${base}/index.html`, design.render({ version, cssHref, base: `/${base}` }));
  write(`${base}/styles.css`, readFileSync(join(root, "designs", design.slug, "styles.css"), "utf8"));
  pages.push(`${base}/index.html`, `${base}/styles.css`);
  const designScript = join(root, "designs", design.slug, "app.js");
  if (existsSync(designScript)) write(`${base}/app.js`, readFileSync(designScript, "utf8"));
}

for (const file of copiedFiles) {
  mkdirSync(dirname(join(dist, file)), { recursive: true });
  writeFileSync(join(dist, file), readSource(join(root, file)));
}
// Older browsers and bookmarks request the conventional root favicon directly.
copyFileSync(join(root, "assets/favicon.ico"), join(dist, "favicon.ico"));
for (const directory of copiedDirectories) {
  if (!existsSync(join(root, directory))) continue;
  for (const entry of readdirSync(join(root, directory), { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const file = relative(root, join(entry.parentPath, entry.name));
    mkdirSync(dirname(join(dist, file)), { recursive: true });
    writeFileSync(join(dist, file), readSource(join(root, file)));
  }
}

// Collect every root-absolute local asset referenced by the pages.
const referencedAssets = new Set();
for (const page of pages) {
  const contents = readFileSync(join(dist, page), "utf8");
  const pattern = extname(page) === ".css" ? /url\(\s*["']?([^"')]+)["']?\s*\)/g : /\b(?:href|src|poster|data-src|data-webm|data-poster)="([^"]+)"/g;
  for (const match of contents.matchAll(pattern)) {
    const ref = match[1].trim();
    if (/^(#|%23|https?:|mailto:|data:|\/\/)/.test(ref)) continue;
    if (!ref.startsWith("/")) throw new Error(`Use root-absolute paths for local references (${page}): ${ref}`);
    const file = decodeURIComponent(ref.split("?")[0].split("#")[0]).slice(1);
    if (!file || file.endsWith("/") || [".html", ".css", ".js"].includes(extname(file).toLowerCase()) || file.startsWith("designs/") || file.startsWith("canvas/") || file.startsWith("facts/")) continue;
    if (file.startsWith("assets/references/") || ["data.js", "site.js"].includes(file)) {
      throw new Error(`Refusing to publish source-only or reference asset: ${file}`);
    }
    referencedAssets.add(file);
  }
}
if (!referencedAssets.has(publicResume)) throw new Error(`The public resume is not linked by the site: ${publicResume}`);

// Copy referenced assets under content-hashed names so long cache lifetimes never serve a stale image.
const hashedNames = new Map();
for (const asset of referencedAssets) {
  const source = join(root, asset);
  if (!existsSync(source)) throw new Error(`Referenced local asset does not exist: ${asset}`);
  const keepName = asset === publicResume || copiedDirectories.some((directory) => asset.startsWith(`${directory}/`)) || asset === "assets/og.png";
  const bytes = readSource(source);
  const hash = createHash("sha1").update(bytes).digest("hex").slice(0, 8);
  const target = keepName ? asset : asset.replace(/(\.[a-z0-9]+)$/i, `.${hash}$1`);
  // Keep the shareable PDF filename, but refresh download links when its contents change.
  hashedNames.set(asset, asset === publicResume ? `${target}?v=${hash}` : target);
  mkdirSync(dirname(join(dist, target)), { recursive: true });
  writeFileSync(join(dist, target), bytes);
}
for (const page of pages) {
  let contents = readFileSync(join(dist, page), "utf8");
  for (const [original, hashed] of hashedNames) {
    if (original !== hashed) contents = contents.replaceAll(`/${original}`, `/${hashed}`);
  }
  writeFileSync(join(dist, page), contents);
}

console.log(`Static site built to dist/ (version ${version}, ${designs.length + 1} designs, ${referencedAssets.size} referenced assets).`);
