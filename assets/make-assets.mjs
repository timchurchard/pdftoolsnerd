// Builds the site's web assets from the mascot images in assets/brand/ (CC BY-NC, see LICENSE-ART.md):
//   - removes the plain background (flood fill from the edges) to get transparency
//   - public/favicon-32.png, favicon-192.png, apple-touch-icon.png from the mascot head
//   - public/mascot-{thinking,found-it,shrug}.webp for the page header
//   - public/og-image.png share card
// Usage: pnpm make-assets        (the output is committed, so a normal build does not need to run this)
// A fork should replace the four raccoon-*.png files (and the text below) with its own artwork.
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const site = {
  prefix: "raccoon",
  title: "PDF Tools Nerd",
  lines: ["Free PDF and image tools", "that never upload your files"],
  domain: "pdftoolsnerd.com",
  colors: { bg: "#eef1f6", title: "#1f2733", text: "#4c586b", accent: "#3d6fd1" },
  headCrop: 1, // fraction of the head image's height to keep (1 = all)
};

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const images = here("./brand");
const outDir = here("../public");
mkdirSync(outDir, { recursive: true });

const THRESHOLD = 215; // min(r,g,b) at or above this counts as background

/** Returns raw RGBA with the edge-connected near-white background made transparent. */
async function withTransparentBackground(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const isBg = (i) => Math.min(data[i], data[i + 1], data[i + 2]) >= THRESHOLD;
  const seen = new Uint8Array(width * height);
  const stack = [];
  const push = (x, y) => {
    const p = y * width + x;
    if (!seen[p] && isBg(p * 4)) {
      seen[p] = 1;
      stack.push(p);
    }
  };
  for (let x = 0; x < width; x++) { push(x, 0); push(x, height - 1); }
  for (let y = 0; y < height; y++) { push(0, y); push(width - 1, y); }
  while (stack.length) {
    const p = stack.pop();
    const x = p % width;
    const y = (p - x) / width;
    data[p * 4 + 3] = 0;
    if (x > 0) push(x - 1, y);
    if (x < width - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < height - 1) push(x, y + 1);
  }
  return sharp(data, { raw: info });
}

/** Trim transparent borders, then pad to a square with `margin` fraction of padding. */
async function squareIcon(img, size, margin, background = { r: 0, g: 0, b: 0, alpha: 0 }) {
  const trimmed = await img.png().toBuffer().then((b) => sharp(b).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true }));
  const inner = Math.round(size * (1 - margin * 2));
  const resized = await sharp(trimmed.data).resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: resized, gravity: "center" }])
    .png();
}

const head = await withTransparentBackground(join(images, `${site.prefix}-head.png`));
let headPng = await head.png().toBuffer();
if (site.headCrop < 1) {
  const { width, height } = await sharp(headPng).metadata();
  headPng = await sharp(headPng).extract({ left: 0, top: 0, width, height: Math.round(height * site.headCrop) }).png().toBuffer();
}
const headImg = () => sharp(headPng);

await (await squareIcon(headImg(), 32, 0.02)).toFile(join(outDir, "favicon-32.png"));
await (await squareIcon(headImg(), 192, 0.04)).toFile(join(outDir, "favicon-192.png"));
// iOS ignores transparency, so give the touch icon a solid background.
await (await squareIcon(headImg(), 180, 0.1, { r: 255, g: 255, b: 255, alpha: 1 })).toFile(join(outDir, "apple-touch-icon.png"));

// Page mascots: mascot-<name>.webp (thinking / found-it / shrug). The page shows them at 140px, so 280px covers 2x screens.
for (const name of ["thinking", "found-it", "shrug"]) {
  const img = await withTransparentBackground(join(images, `${site.prefix}-${name}.png`));
  await img.resize({ width: 280 }).webp({ quality: 90, alphaQuality: 100 }).toFile(join(outDir, `mascot-${name}.webp`));
}

// Social share card (Open Graph / Twitter): 1200x630, brand text + thinking mascot.
// Text is rendered from an SVG using a system font, so the result is committed rather than rebuilt in CI.
const OG_W = 1200;
const OG_H = 630;
const mascotBuf = await (await withTransparentBackground(join(images, `${site.prefix}-thinking.png`)))
  .resize({ height: 500 })
  .png()
  .toBuffer();
const { bg, title, text, accent } = site.colors;
const font = 'font-family="DejaVu Sans, sans-serif"';
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W}" height="${OG_H}">
  <rect width="100%" height="100%" fill="${bg}"/>
  <text x="70" y="270" ${font} font-weight="700" font-size="76" fill="${title}">${site.title}</text>
  <text x="74" y="350" ${font} font-size="38" fill="${text}">${site.lines[0]}</text>
  <text x="74" y="402" ${font} font-size="38" fill="${text}">${site.lines[1]}</text>
  <text x="74" y="560" ${font} font-size="30" fill="${accent}">${site.domain}</text>
</svg>`;
await sharp(Buffer.from(ogSvg))
  .composite([{ input: mascotBuf, left: 680, top: 65 }])
  .png()
  .toFile(join(outDir, "og-image.png"));

console.log("wrote favicons, mascot-{thinking,found-it,shrug}.webp and og-image.png to", outDir);
