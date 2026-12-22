// Renders the social preview image (assets/og.png, 1200x630) from the front page's own first screen, with headless Chrome.
// Usage: node scripts/make-og.mjs
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { render } from "../designs/pass/render.js";

const root = process.cwd();
const htmlPath = join(root, "assets", "og.html");
const pngPath = join(root, "assets", "og.png");
const chrome =
  process.env.CHROME_PATH ||
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((path) => existsSync(path));
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH.");

const faces = readFileSync(join(root, "styles.css"), "utf8").match(/@font-face\s*\{[^}]+\}/g).join("\n");
const css = `${faces}\n${readFileSync(join(root, "designs/pass/pass.css"), "utf8")}
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  *, *::before, *::after { animation: none !important; transition: none !important; }
  .rail-in > :not(.brand), .skip-link, .hero .actions, .lead, .demo-note, .orders, .specials, .shifts-sec, .house, .off, .contact, .foot, .film { display: none !important; }
  .wrap { width: 1104px; }
  .brand { font-size: 25px; }
  .hero { padding-top: 46px; }
  .hero-in { grid-template-columns: 480px 1fr; gap: 30px; }
  .hero-copy { padding-bottom: 96px; }
  h1 { font-size: 78px; margin-top: 26px; }
  .kicker { font-size: 17px; color: #45423d; }
  .pass { height: 545px; zoom: 0.97; }
  .phone { width: 226px; }
  .kds { left: 214px; }
  .kds-list { grid-template-columns: 1fr 1fr; }
  .lag { left: 254px; }
  .me-counter { right: 62px; }`;
const second = '<li class="tk"><p class="tk-top"><b>#412</b><span>0:01</span></p><ul><li><b>2</b><span>Charcoal skewers<em>no onion</em></span></li><li><b>1</b><span>Mint lemonade</span></li></ul><button type="button" class="tk-done">Done</button></li></ol>';
const files = pathToFileURL(join(root, "assets")).href;
const html = render({ version: "og" })
  .replace(/<script[\s\S]*?<\/script>/g, "")
  .replace(/<link rel="(?:stylesheet|preload|icon|apple-touch-icon|preconnect)"[^>]*>/g, "")
  .replace("</head>", () => `<style>${css}</style></head>`)
  .replace("</ol>", () => second)
  .replace('<html lang="en">', '<html lang="en" class="js">')
  .replace('data-place disabled><span data-place-label>Place order', 'data-place><span data-place-label>Place order, 3 dishes')
  .replaceAll("url('/assets/", `url('${files}/`)
  .replaceAll('url("/assets/', `url("${files}/`)
  .replaceAll('src="/assets/', `src="${files}/`);

writeFileSync(htmlPath, html);
execFileSync(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--window-size=1200,630",
  "--force-device-scale-factor=1",
  "--allow-file-access-from-files",
  "--virtual-time-budget=4000",
  `--screenshot=${pngPath}`,
  pathToFileURL(htmlPath).href,
], { stdio: "ignore" });
unlinkSync(htmlPath);
console.log(`Social image written to ${pngPath}`);
