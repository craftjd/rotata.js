export function clampVelocity(value: number, maxSpinVelocity: number): number {
    const max = maxSpinVelocity;
    if (value > max) {
        return max;
    }
    if (value < -max) {
        return -max;
    }
    return value;
}

export function pixelsPerFrameFromSensitivity(sensitivity: number): number {
    return Math.max(4, Number(sensitivity) || 8);
}

export function autoplayStepFromPlaySpeed(playSpeed: number): number {
    return 1000 / Math.max(120, playSpeed) / 60;
}

export function deltaAngleFromDrag(
    deltaX: number,
    pixelsPerFrame: number,
    maxStep = 3
): number {
    let deltaAngle = -deltaX / pixelsPerFrame;
    if (deltaAngle > maxStep) {
        return maxStep;
    }
    if (deltaAngle < -maxStep) {
        return -maxStep;
    }
    return deltaAngle;
}

export function loadProgressPercent(loaded: number, total: number): number {
    return total ? Math.round((loaded / total) * 100) : 0;
}