import { describe, expect, it } from 'vitest';
import {
    autoplayStepFromPlaySpeed,
    clampVelocity,
    createSpinVelocitySampler,
    deltaAngleFromDrag,
    loadProgressPercent,
    flingReleaseVelocity,
    pixelsPerFrameFromSensitivity,
    FLING_RELEASE_SCALE,
    SPIN_STOP_VELOCITY
} from './motion.js';

describe('motion helpers', () => {
    it('clamps spin velocity', () => {
        expect(clampVelocity(10, 6)).toBe(6);
        expect(clampVelocity(-10, 6)).toBe(-6);
    });

    it('converts drag pixels to angle with cap', () => {
        expect(deltaAngleFromDrag(24, 12)).toBe(-2);
        expect(deltaAngleFromDrag(1000, 12, 3)).toBe(-3);
    });

    it('derives sensitivity and autoplay from settings', () => {
        expect(pixelsPerFrameFromSensitivity(2)).toBe(4);
        expect(autoplayStepFromPlaySpeed(420)).toBeGreaterThan(0);
    });

    it('reports load progress', () => {
        expect(loadProgressPercent(9, 72)).toBe(13);
        expect(loadProgressPercent(0, 0)).toBe(0);
    });

    it('smooths spin velocity for fling release', () => {
        const sampler = createSpinVelocitySampler(80);
        sampler.push(1, 16);
        sampler.push(1.2, 16);
        sampler.push(0.9, 16);
        expect(sampler.get()).toBeGreaterThan(0.5);
        expect(sampler.get()).toBeLessThan(2.5);
    });

    it('decays velocity with frame-rate-independent friction', () => {
        const sampler = createSpinVelocitySampler();
        let v = 4;
        for (let i = 0; i < 80; i++) {
            v = sampler.decayVelocity(v, 0.9, 1);
        }
        expect(v).toBe(0);
    });

    it('boosts release velocity and stops spin abruptly', () => {
        expect(flingReleaseVelocity(2)).toBeCloseTo(2 * FLING_RELEASE_SCALE);
        const sampler = createSpinVelocitySampler();
        expect(sampler.decayVelocity(0.1, 0.76, 1)).toBe(0);
        expect(sampler.decayVelocity(0.5, 0.76, 1)).toBeGreaterThan(SPIN_STOP_VELOCITY);
    });
});
