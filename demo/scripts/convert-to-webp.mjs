/**
 * Batch-convert demo 360° JPEG masters to deployable WebP (quality 84, effort 3).
 * Input:  demo/frames/masters/Karie_360_*.jpg (excludes prelude-context — use images:prelude)
 * Output: demo/public/frames/*.webp  (Vite static assets → /frames/…)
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

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const demoDir = path.resolve(scriptDir, '..');
const mastersDir = path.resolve(demoDir, 'frames/masters');
const outputDir = path.resolve(demoDir, 'public/frames');

await mkdir(outputDir, { recursive: true });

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

for (const name of jpegs) {
    const inputPath = path.join(mastersDir, name);
    const outputPath = path.join(outputDir, name.replace(/\.jpe?g$/i, '.webp'));
    const inStat = await stat(inputPath);
    await sharp(inputPath).webp({ quality: QUALITY, effort: EFFORT }).toFile(outputPath);
    const outStat = await stat(outputPath);
    totalIn += inStat.size;
    totalOut += outStat.size;
    const ratio = Math.round((outStat.size / inStat.size) * 100);
    console.log(`${name} → public/frames/${path.basename(outputPath)} (${ratio}% of JPEG size)`);
}

console.log(
    `Done: ${jpegs.length} frames, ${(totalIn / 1e6).toFixed(2)} MB JPEG → ${(totalOut / 1e6).toFixed(2)} MB WebP`
);
