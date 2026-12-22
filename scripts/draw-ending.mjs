// Draws the cabin and the firs around it as pictures: node scripts/draw-ending.mjs
// They are built from measurements in designs/story, and check-site.mjs makes sure the saved pictures match them.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cabin } from "../designs/story/cabin.js";
import { fir } from "../designs/story/woods.js";

const folder = join(dirname(fileURLToPath(import.meta.url)), "../assets/companion");
export const pictures = () => ({ "ride-cabin.svg": cabin(), "ride-fir-1.svg": fir(3, 640, 330), "ride-fir-2.svg": fir(83, 700, 300), "ride-fir-3.svg": fir(29, 470, 260) });
export const outdated = () => Object.entries(pictures()).filter(([name, art]) => !existsSync(join(folder, name)) || readFileSync(join(folder, name), "utf8").replaceAll("\r\n", "\n").trimEnd() !== art).map(([name]) => name);

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [name, art] of Object.entries(pictures())) {
    writeFileSync(join(folder, name), `${art}\n`);
    console.log(name, `${(art.length / 1024).toFixed(1)} KB`);
  }
}
