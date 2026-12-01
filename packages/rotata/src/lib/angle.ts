export function normalizeAngle(angle: number, frameCount: number): number {
    if (frameCount <= 0) {
        return angle;
    }
    let wrapped = angle;
    while (wrapped < 0) {
        wrapped += frameCount;
    }
    while (wrapped >= frameCount) {
        wrapped -= frameCount;
    }
    return wrapped;
}

/** Discrete frame index — rounds to nearest integer frame (crisp spin, no crossfade). */
export function frameIndexFromAngle(angle: number, frameCount: number): number {
    if (frameCount <= 0) {
        return 0;
    }
    const wrapped = normalizeAngle(angle, frameCount);
    return Math.floor(wrapped + 0.5) % frameCount;
}
