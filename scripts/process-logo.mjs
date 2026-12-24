import sharp from "sharp";
import fs from "fs";

const SRC = "upload/NeutroFam_corporate_logo_design_f6aa0e9a_2K.jpg";
const OUT = "public/images/brand";

const trimmed = await sharp(SRC).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true });
const tW = trimmed.info.width;
const tH = trimmed.info.height;
console.log("Trimmed:", tW, "x", tH);

// Mark occupies left ~27.5% and is roughly square; crop then trim again
const markW = Math.round(tW * 0.275);
let markBuf = await sharp(trimmed.data)
  .extract({ left: 0, top: 0, width: markW, height: tH })
  .png()
  .toBuffer();

// Re-trim to remove stray pixels
markBuf = await sharp(markBuf).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true }).then(r => r.data);
const m = await sharp(markBuf).metadata();
console.log("Mark:", m.width, "x", m.height);

fs.writeFileSync(`${OUT}/logo-mark-raw.png`, markBuf);

// White -> transparent with edge softening
async function makeTransparent(inputBuf, outputPath, resize = null, softEdges = false) {
  const { data, info } = await sharp(inputBuf)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    const a = data[i * 4 + 3];
    const brightness = (r + g + b) / 3;
    const isWhite = brightness > 228 && Math.abs(r - g) < 14 && Math.abs(g - b) < 14 && Math.abs(r - b) < 14;
    if (isWhite) {
      out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = b; out[i * 4 + 3] = 0;
    } else if (softEdges && brightness > 200 && a > 0) {
      const alpha = Math.round(255 * Math.min(1, (240 - brightness) / 40));
      out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = b; out[i * 4 + 3] = alpha;
    } else {
      out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = b; out[i * 4 + 3] = a;
    }
  }

  let pipeline = sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } });
  if (resize) pipeline = pipeline.resize(resize.w, resize.h, { fit: "inside" });
  await pipeline.png().toFile(outputPath);
  console.log("Saved:", outputPath);
}

await makeTransparent(markBuf, `${OUT}/logo-mark.png`, null, true);
await makeTransparent(markBuf, `${OUT}/logo-mark-512.png`, { w: 512, h: 512 }, true);

// Favicon: mark on transparent, square
await sharp(markBuf)
  .resize(256, 256, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
  .png()
  .toFile("public/favicon.png");
console.log("Favicon saved");
console.log("DONE");
