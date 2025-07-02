export function padFrame(n: number): string {
    return n < 10 ? `0${n}` : String(n);
}

export function buildImagePaths(frameCount: number, basePath = '/images'): string[] {
    return Array.from({ length: frameCount }, (_, i) =>
        `${basePath}/Karie_360_${padFrame(i + 1)}.jpg`
    );
}