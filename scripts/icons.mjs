// Renders the site's icons from the app icon of bitMessages/bitMessages: the pixel speech bubble of
// app/androidApp/src/main/res/drawable/ic_launcher_foreground.xml, on black as in the iOS AppIcon.
// Run it with `npm run icons` after the app icon changes; it writes public/*.png, *.ico and *.svg.
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

/** Bubble cells on the app's 108-unit icon grid: x, y, width, height. */
const BUBBLE = [
  [40.5, 30.375, 27, 6.75],
  [33.75, 37.125, 40.5, 6.75],
  [27, 43.875, 54, 13.5],
  [33.75, 57.375, 40.5, 6.75],
  [40.5, 64.125, 27, 6.75],
  [33.75, 70.875, 13.5, 6.75],
];
const SIGNAL = [0x00, 0xff, 0x44];
const BLACK = [0, 0, 0];
/** The visible square of the app icon on that grid, as in the iOS icon. */
const ICON = { origin: 18, size: 72 };
/** A wider square for maskable icons, so a round mask never clips the bubble: its corners stay inside 40%. */
const MASKABLE = { origin: 10.8, size: 86.4 };
/** Corner radius of the rounded plate for the browser tab, as a share of its side. */
const CORNER = 0.225;

/** Renders one square image with 4 x 4 samples per pixel, so edges that fall inside a pixel are shaded. */
function render(px, { origin, size }, rounded) {
  const data = Buffer.alloc(px * px * 4);
  const SS = 4;
  const r = CORNER * px;
  const insidePlate = (x, y) => {
    if (!rounded) return true;
    const cx = Math.min(Math.max(x, r), px - r);
    const cy = Math.min(Math.max(y, r), px - r);
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
  };
  const inBubble = (x, y) => {
    const gx = origin + (x / px) * size;
    const gy = origin + (y / px) * size;
    return BUBBLE.some(([bx, by, bw, bh]) => gx >= bx && gx < bx + bw && gy >= by && gy < by + bh);
  };
  for (let y = 0; y < px; y++) {
    for (let x = 0; x < px; x++) {
      let plate = 0;
      let bubble = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const fx = x + (sx + 0.5) / SS;
          const fy = y + (sy + 0.5) / SS;
          if (!insidePlate(fx, fy)) continue;
          plate++;
          if (inBubble(fx, fy)) bubble++;
        }
      }
      const i = (y * px + x) * 4;
      const t = plate ? bubble / plate : 0;
      for (let c = 0; c < 3; c++) data[i + c] = Math.round(BLACK[c] + (SIGNAL[c] - BLACK[c]) * t);
      data[i + 3] = Math.round((plate / (SS * SS)) * 255);
    }
  }
  return png(px, data);
}

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, body) => {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(type, 4, "ascii");
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])), 0);
  return Buffer.concat([head, body, tail]);
};
function png(px, rgba) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(px, 0);
  header.writeUInt32BE(px, 4);
  header.set([8, 6, 0, 0, 0], 8); // 8-bit RGBA
  const rows = Buffer.alloc(px * (px * 4 + 1));
  for (let y = 0; y < px; y++) rgba.copy(rows, y * (px * 4 + 1) + 1, y * px * 4, (y + 1) * px * 4);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
/** An .ico file that holds PNG images, which every current browser reads. */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(([px, data], n) => {
    const e = 6 + 16 * n;
    head[e] = px;
    head[e + 1] = px;
    head.writeUInt16LE(1, e + 4);
    head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(data.length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map(([, data]) => data)]);
}

const out = (name, data) => writeFileSync(new URL(`../public/${name}`, import.meta.url), data);
const path = BUBBLE.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h-${w}z`).join("");
const hex = (rgb) => `#${rgb.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
const R = CORNER * ICON.size;

out(
  "favicon.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ICON.origin} ${ICON.origin} ${ICON.size} ${ICON.size}">` +
    `<rect x="${ICON.origin}" y="${ICON.origin}" width="${ICON.size}" height="${ICON.size}" rx="${R}" fill="${hex(BLACK)}"/>` +
    `<path d="${path}" fill="${hex(SIGNAL)}"/></svg>\n`,
);
out("favicon.ico", ico([16, 32, 48].map((px) => [px, render(px, ICON, true)])));
// iOS rounds the corners itself and fills any transparency with black, so this one is a plain square.
out("apple-touch-icon.png", render(180, ICON, false));
out("icon-192.png", render(192, ICON, true));
out("icon-512.png", render(512, ICON, true));
out("icon-maskable-512.png", render(512, MASKABLE, false));
