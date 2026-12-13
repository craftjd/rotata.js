export function padFrame(n: number): string {
    return n < 10 ? `0${n}` : String(n);
}

const FRAME_BASENAME = 'Karie_360';

/** URL path under Vite `public/` (`demo/public/frames` → `/frames/…`). */
export const FRAME_PUBLIC_BASE = '/frames';

/** Phone 360° WebP (`npm run images:webp` → `public/frames/mobile-1280/`). */
export const FRAME_MOBILE_1280_BASE = `${FRAME_PUBLIC_BASE}/mobile-1280`;

export const FRAME_COUNT_FULL = 72;
export const FRAME_COUNT_PHONE = 48;

/** Longest edge for phone frame WebP (`convert-to-webp.mjs`). */
export const FRAME_MOBILE_MAX_EDGE = 1280;

/** Prelude hero WebP (`npm run images:prelude` from repo root). */
export const PRELUDE_HERO_DESKTOP = `${FRAME_PUBLIC_BASE}/prelude-context-desktop.webp`;
export const PRELUDE_HERO_MOBILE = `${FRAME_PUBLIC_BASE}/prelude-context-mobile.webp`;

export function frameAssetPath(index1Based: number, basePath = FRAME_PUBLIC_BASE, ext = 'webp'): string {
    return `${basePath}/${FRAME_BASENAME}_${padFrame(index1Based)}.${ext}`;
}

export function buildImagePaths(frameCount: number, basePath = FRAME_PUBLIC_BASE, ext = 'webp'): string[] {
    return Array.from({ length: frameCount }, (_, i) => frameAssetPath(i + 1, basePath, ext));
}

/**
 * Evenly subsample `outputCount` frames from a `totalMasters`-frame sequence (1-based indices).
 */
export function buildSpreadFramePaths(
    totalMasters: number,
    outputCount: number,
    basePath = FRAME_PUBLIC_BASE,
    ext = 'webp'
): string[] {
    if (outputCount >= totalMasters) {
        return buildImagePaths(totalMasters, basePath, ext);
    }
    return Array.from({ length: outputCount }, (_, i) => {
        const index1Based = Math.round(1 + (i * (totalMasters - 1)) / Math.max(1, outputCount - 1));
        return frameAssetPath(index1Based, basePath, ext);
    });
}

export const DESKTOP_FRAME_PATHS = buildImagePaths(FRAME_COUNT_FULL);
export const PHONE_FRAME_PATHS = buildSpreadFramePaths(
    FRAME_COUNT_FULL,
    FRAME_COUNT_PHONE,
    FRAME_MOBILE_1280_BASE
);
