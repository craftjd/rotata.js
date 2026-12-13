/**
 * Crop + resize prelude hero only (not 360° frames).
 * Source: demo/frames/masters/prelude-context.jpg
 * Output: demo/public/frames/prelude-context-desktop.webp
 *         demo/public/frames/prelude-context-mobile.webp
 *
 * Run: npm run images:prelude -w demo
 */
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

let sharp;
try {
    sharp = (await import('sharp')).default;
} catch (error) {
    const code = error && typeof error === 'object' && 'code' in error ? error.code : '';
    if (code === 'ERR_MODULE_NOT_FOUND') {
        console.error(
            'Cannot load sharp. From the repo root run:\n  npm install sharp@0.34.5 -w demo'
        );
        process.exit(1);
    }
    throw error;
}

const QUALITY = 84;
const EFFORT = 3;

/** Landscape ~3:2 — matches original photo; max 2× for ~960 CSS px hero. */
const DESKTOP = { width: 1920, height: 1280, name: 'prelude-context-desktop.webp' };

/** Portrait 4:5 — mobile prelude column. */
const MOBILE = { width: 1080, height: 1350, name: 'prelude-context-mobile.webp' };

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(scriptDir, '..');
const inputPath = path.resolve(demoDir, 'frames/masters/prelude-context.jpg');
const outputDir = path.resolve(demoDir, 'public/frames');

/** Focal point on dispenser + counter (fraction of source). */
const CROP_POSITION = { left: 0.5, top: 0.42 };

await mkdir(outputDir, { recursive: true });

const meta = await sharp(inputPath).rotate().metadata();
const rotated = sharp(inputPath).rotate();
const sourceWidth = meta.width;
const sourceHeight = meta.height;

/**
 * Centered cover crop in source space, then scale to output pixels.
 * @param {number} targetWidth
 * @param {number} targetHeight
 */
function coverCropPipeline(targetWidth, targetHeight) {
    const targetAspect = targetWidth / targetHeight;
    const sourceAspect = sourceWidth / sourceHeight;
    let cropWidth;
    let cropHeight;
    if (sourceAspect > targetAspect) {
        cropHeight = sourceHeight;
        cropWidth = Math.round(sourceHeight * targetAspect);
    } else {
        cropWidth = sourceWidth;
        cropHeight = Math.round(sourceWidth / targetAspect);
    }
    const maxLeft = sourceWidth - cropWidth;
    const maxTop = sourceHeight - cropHeight;
    const left = Math.round(
        Math.min(Math.max(CROP_POSITION.left * sourceWidth - cropWidth / 2, 0), maxLeft)
    );
    const top = Math.round(
        Math.min(Math.max(CROP_POSITION.top * sourceHeight - cropHeight / 2, 0), maxTop)
    );

    return rotated
        .clone()
        .extract({ left, top, width: cropWidth, height: cropHeight })
        .resize(targetWidth, targetHeight, { fit: 'fill' });
}

async function writeVariant({ width, height, name }) {
    const outputPath = path.join(outputDir, name);
    await coverCropPipeline(width, height)
        .webp({ quality: QUALITY, effort: EFFORT })
        .toFile(outputPath);
    const outStat = await stat(outputPath);
    const inStat = await stat(inputPath);
    console.log(
        `${path.basename(inputPath)} → public/frames/${name} (${width}×${height}, ${(outStat.size / 1024).toFixed(0)} KiB, ${Math.round((outStat.size / inStat.size) * 100)}% of JPEG)`
    );
}

await writeVariant(DESKTOP);
await writeVariant(MOBILE);

console.log('Done. Rebuild or refresh dev server to pick up new prelude WebP files.');