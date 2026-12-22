// Packs the companion's PNG masters into one sheet, so changing pose is instant and never flickers.
// Usage: npm install --no-save sharp && node scripts/make-companion-sheet.mjs
// Reads assets/references/companion/*.png, writes assets/companion/sheet.webp and one .webp per pose.
// The order of POSES is the contract with companion.js.
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const POSES = [
  "rest", "crouch", "launch", "tuck", "land", "wave", "sit-dangle",
  "look-left", "look-right", "look-down", "grab", "compress", "push", "recover",
  "recoil", "dodge", "swat", "kick", "ouch", "surprise", "release",
  "typing-a", "typing-b", "inspect", "blaster-aim", "blaster-fire", "popcorn-watch", "popcorn-munch",
  "sleep", "yuna-pet", "wings", "balloon", "balloon-pull", "balloon-arrive",
];
export const SHEET = { cols: 7, rows: 5, cell: { w: 232, h: 200 }, pad: 4 };

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sharp = (await import(process.env.SHARP_PATH || "sharp")).default;
  const root = process.cwd();
  const { cols, rows, cell, pad } = SHEET;
  const webp = { quality: 90, alphaQuality: 100, effort: 6, smartSubsample: true };
  const layers = await Promise.all(
    POSES.map(async (pose, index) => {
      const source = join(root, "assets/references/companion", `${pose}.png`);
      await sharp(source).webp(webp).toFile(join(root, "assets/companion", `${pose}.webp`));
      const input = await sharp(source)
        .resize(cell.w - pad * 2, cell.h - pad * 2, { fit: "contain", position: "bottom", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
      return { input, left: (index % cols) * cell.w + pad, top: Math.floor(index / cols) * cell.h + pad };
    }),
  );
  const info = await sharp({ create: { width: cols * cell.w, height: rows * cell.h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(layers)
    .webp(webp)
    .toFile(join(root, "assets/companion/sheet.webp"));
  console.log(`Companion sheet written: ${POSES.length} poses, ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
}
