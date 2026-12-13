/**
 * Batch-convert demo 360° JPEG masters to deployable WebP (quality 84, effort 3).
 * Input:  demo/frames/masters/Karie_360_*.jpg (excludes prelude-context — use images:prelude)
 * Output: demo/public/frames/*.webp
 *         demo/public/frames/mobile-1280/*.webp  (1280px max edge, phones)
 *
 * Run: npm run images:webp -w demo
 */
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

let sharp;
try {
    sharp = (await import('sharp')).default;
} catch (error) {
    const code = error && typeof error === 'object' && 'code' in error ? error.code : '';
    if (code === 'ERR_MODULE_NOT_FOUND') {
        console.error(
            'Cannot load sharp. From the repo root run:\n  npm install\n\nIf npm blocked install scripts, allow sharp in package.json allowScripts, then:\n  npm install sharp@0.34.5 -w demo'
        );
        process.exit(1);
    }
    throw error;
}

const QUALITY = 84;
const EFFORT = 3;
const MOBILE_MAX_EDGE = 1280;

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(scriptDir, '..');
const mastersDir = path.resolve(demoDir, 'frames/masters');
const outputDir = path.resolve(demoDir, 'public/frames');
const mobileOutputDir = path.resolve(outputDir, 'mobile-1280');

await mkdir(outputDir, { recursive: true });
await mkdir(mobileOutputDir, { recursive: true });

const entries = await readdir(mastersDir, { withFileTypes: true });
const jpegs = entries
    .filter((entry) => entry.isFile() && /\.jpe?g$/i.test(entry.name))
    .filter((entry) => entry.name !== 'prelude-context.jpg')
    .map((entry) => entry.name)
    .sort();

if (!jpegs.length) {
    console.error(`No JPEG masters found in ${mastersDir}`);
    process.exit(1);
}

let totalIn = 0;
let totalOut = 0;
let mobileOut = 0;

for (const name of jpegs) {
    const inputPath = path.join(mastersDir, name);
    const webpName = name.replace(/\.jpe?g$/i, '.webp');
    const outputPath = path.join(outputDir, webpName);
    const mobilePath = path.join(mobileOutputDir, webpName);
    const inStat = await stat(inputPath);
    const base = sharp(inputPath);
    await base.clone().webp({ quality: QUALITY, effort: EFFORT }).toFile(outputPath);
    await base
        .clone()
        .resize(MOBILE_MAX_EDGE, MOBILE_MAX_EDGE, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: QUALITY, effort: EFFORT })
        .toFile(mobilePath);
    const outStat = await stat(outputPath);
    const mobStat = await stat(mobilePath);
    totalIn += inStat.size;
    totalOut += outStat.size;
    mobileOut += mobStat.size;
    const ratio = Math.round((outStat.size / inStat.size) * 100);
    console.log(
        `${name} → public/frames/${webpName} (${ratio}% of JPEG); mobile-1280 ${(mobStat.size / 1024).toFixed(0)} KiB`
    );
}

console.log(
    `Done: ${jpegs.length} frames, ${(totalIn / 1e6).toFixed(2)} MB JPEG → ${(totalOut / 1e6).toFixed(2)} MB WebP + ${(mobileOut / 1e6).toFixed(2)} MB mobile-1280`
);
