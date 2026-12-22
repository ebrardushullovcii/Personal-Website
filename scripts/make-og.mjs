// Renders the social preview image (assets/og.png, 1200x630) with headless Chrome.
// Usage: node scripts/make-og.mjs
import { existsSync, writeFileSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { heroShots, profile } from "../data.js";

// Full-size originals; the site itself ships smaller versions of these.
const original = (shot) => `projects/${shot.id}.jpg`;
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
const lead = heroShots[0];

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  ${face("Inter", "Inter.woff2")}${face("Inter Tight", "InterTight.woff2")}${face("Instrument Serif", "InstrumentSerif-Italic.woff2", "font-style:italic;")}${face("JetBrains Mono", "JetBrainsMono.woff2")}
  *{box-sizing:border-box}
  html,body{margin:0;width:1200px;height:630px;overflow:hidden}
  body{position:relative;background:#0b0b0d;color:#f2efe9;font-family:"Inter"}
  .grid{position:absolute;inset:0;background:linear-gradient(90deg,#ffffff0a 1px,transparent 1px),linear-gradient(#ffffff0a 1px,transparent 1px);background-size:84px 84px;-webkit-mask-image:radial-gradient(80% 90% at 76% 45%,#000 20%,transparent 80%)}
  .glow{position:absolute;right:-260px;top:-120px;width:1000px;height:860px;background:radial-gradient(closest-side,#ffb4541f,transparent)}
  .copy{position:absolute;left:72px;top:0;bottom:0;width:640px;display:flex;flex-direction:column;justify-content:center}
  .eyebrow{font-family:"JetBrains Mono";font-size:18px;letter-spacing:.1em;text-transform:uppercase;color:#c2bdb4}
  h1{margin:26px 0 0;font-family:"Inter Tight";font-size:82px;line-height:.99;letter-spacing:-.03em;font-weight:700}
  h1 em{font-family:"Instrument Serif";font-weight:400;font-size:1.07em;letter-spacing:0;color:#ffcd85}
  .name{margin-top:44px;font-family:"Inter Tight";font-size:30px;font-weight:700;letter-spacing:-.02em}
  .name span{font-weight:500;color:#c2bdb4}
  .meta{margin-top:8px;font-family:"JetBrains Mono";font-size:17px;color:#969088}
  .card{position:absolute;left:760px;top:196px;width:560px;border:1.5px solid #ffb45470;border-radius:16px;background:#141418;overflow:hidden;box-shadow:0 60px 90px -40px #000}
  .back{left:972px;top:92px;border-color:#ffffff26;filter:brightness(.42)}
  .bar{display:flex;align-items:center;gap:11px;height:46px;padding:0 17px;border-bottom:1px solid #ffffff17;background:linear-gradient(#1b1b20,#151519);font-family:"JetBrains Mono";font-size:16px;font-weight:600}
  .bar i{width:10px;height:10px;border-radius:50%;background:#ffb454}
  .card img{display:block;width:100%;height:372px;object-fit:cover;object-position:0 0}
  .me{position:absolute;left:806px;top:47px;width:196px;height:168px}
</style></head><body><div class="glow"></div><div class="grid"></div>
  <div class="card back"><div class="bar"><i style="background:#ff7b72"></i>${escapeHtml(heroShots[2].name)}</div><img src="${asset(original(heroShots[2]))}"></div>
  <div class="card"><div class="bar"><i></i>${escapeHtml(lead.name)}</div><img src="${asset(original(lead))}"></div>
  <img class="me" src="${asset("companion/sit-dangle.webp")}">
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
