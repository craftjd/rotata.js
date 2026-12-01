import { describe, expect, it } from 'vitest';
import {
    autoplayStepFromPlaySpeed,
    clampVelocity,
    deltaAngleFromDrag,
    loadProgressPercent,
    pixelsPerFrameFromSensitivity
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
});
