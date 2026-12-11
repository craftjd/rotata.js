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

export function deltaAngleFromDrag(deltaX: number, pixelsPerFrame: number, maxStep = 3): number {
    const deltaAngle = -deltaX / pixelsPerFrame;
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

const REFERENCE_FRAME_MS = 1000 / 60;

/** Velocity below this (frames per 60fps tick) cuts spin and snaps to a frame. */
export const SPIN_STOP_VELOCITY = 0.14;

/** Applied to sampled pointer speed on pointer release. */
export const FLING_RELEASE_SCALE = 1.22;

export function flingReleaseVelocity(sampled: number): number {
    return sampled * FLING_RELEASE_SCALE;
}

/** Low-pass release speed from recent pointer deltas (velocity in frames per 60fps tick). */
export function createSpinVelocitySampler(smoothingMs = 72) {
    let smoothed = 0;

    return {
        reset() {
            smoothed = 0;
        },
        push(deltaAngle: number, deltaMs: number) {
            if (deltaMs <= 0 || deltaAngle === 0) {
                return;
            }
            const instant = (deltaAngle / deltaMs) * REFERENCE_FRAME_MS;
            const blend = Math.min(1, (deltaMs / smoothingMs) * 1.35);
            smoothed = smoothed * (1 - blend) + instant * blend;
        },
        /** Frame-rate friction step (per 60fps tick) applied across `dt` ticks. */
        decayVelocity(velocity: number, frictionPerTick: number, dt: number): number {
            const next = velocity * Math.pow(frictionPerTick, dt);
            return Math.abs(next) < SPIN_STOP_VELOCITY ? 0 : next;
        },
        get() {
            return smoothed;
        }
    };
}
