// Renders the social preview image (assets/og.png, 1200x630) with headless Chrome.
// Usage: node scripts/make-og.mjs
import { existsSync, writeFileSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { profile } from "../data.js";
import { accent, escapeHtml } from "../lib/html.js";

const root = process.cwd();
const htmlPath = join(root, "assets", "og.html");
const pngPath = join(root, "assets", "og.png");
const chrome =
  process.env.CHROME_PATH ||
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync);
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH.");

const asset = (path) => pathToFileURL(join(root, "assets", path)).href;
const face = (family, file, extra = "") => `@font-face{font-family:"${family}";src:url("${asset(`fonts/${file}`)}") format("woff2");font-weight:100 900;${extra}}`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  ${face("Inter", "Inter.woff2")}${face("Inter Tight", "InterTight.woff2")}${face("Instrument Serif", "InstrumentSerif-Italic.woff2", "font-style:italic;")}${face("JetBrains Mono", "JetBrainsMono.woff2")}
  *{box-sizing:border-box}
  html,body{margin:0;width:1200px;height:630px;overflow:hidden}
  body{position:relative;background:linear-gradient(#080c1e,#12193a 48%,#2c2850 70%,#0b0d18);color:#f2efe9;font-family:"Inter"}
  /* the opening of the ride, as it is */
  .still{position:absolute;left:0;bottom:-14px;width:1300px;height:auto;-webkit-mask-image:linear-gradient(transparent,#000 46%)}
  .copy{position:absolute;left:72px;top:58px;width:1010px}
  .eyebrow{font-family:"JetBrains Mono";font-size:18px;letter-spacing:.1em;text-transform:uppercase;color:#d0cbc2}
  h1{margin:20px 0 0;font-family:"Inter Tight";font-size:80px;line-height:1;letter-spacing:-.03em;font-weight:700;text-wrap:balance}
  h1 em{font-family:"Instrument Serif";font-weight:400;font-size:1.07em;letter-spacing:0;color:#ffcd85;white-space:nowrap}
  .name{margin-top:26px;font-family:"Inter Tight";font-size:30px;font-weight:700;letter-spacing:-.02em}
  .name span{font-weight:500;color:#d0cbc2}
  .meta{margin-top:7px;font-family:"JetBrains Mono";font-size:17px;color:#b9b3a9}
</style></head><body><img class="still" src="${asset("companion/ride-still-train.webp")}">
  <div class="copy"><div class="eyebrow">${escapeHtml(profile.role)}</div><h1>${accent(profile.tagline)}</h1>
  <div class="name">${escapeHtml(profile.firstName)} <span>${escapeHtml(profile.lastName)}</span></div><div class="meta">React · Next.js · Node.js · C# / .NET</div></div>
</body></html>`;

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
