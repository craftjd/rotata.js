export function padFrame(n: number): string {
    return n < 10 ? `0${n}` : String(n);
}

const FRAME_BASENAME = 'Karie_360';

/** URL path under Vite `public/` (`demo/public/frames` → `/frames/…`). */
export const FRAME_PUBLIC_BASE = '/frames';

/** Prelude hero WebP (`npm run images:prelude` from repo root). */
export const PRELUDE_HERO_DESKTOP = `${FRAME_PUBLIC_BASE}/prelude-context-desktop.webp`;
export const PRELUDE_HERO_MOBILE = `${FRAME_PUBLIC_BASE}/prelude-context-mobile.webp`;

export function frameAssetPath(
    index1Based: number,
    basePath = FRAME_PUBLIC_BASE,
    ext = 'webp'
): string {
    return `${basePath}/${FRAME_BASENAME}_${padFrame(index1Based)}.${ext}`;
}

export function buildImagePaths(frameCount: number, basePath = FRAME_PUBLIC_BASE, ext = 'webp'): string[] {
    return Array.from({ length: frameCount }, (_, i) => frameAssetPath(i + 1, basePath, ext));
}
