import { describe, expect, it } from 'vitest';
import { frameIndexFromAngle, normalizeAngle } from './angle.js';

describe('normalizeAngle', () => {
    it('wraps negative angles', () => {
        expect(normalizeAngle(-1, 72)).toBe(71);
    });

    it('wraps angles above frame count', () => {
        expect(normalizeAngle(72, 72)).toBe(0);
        expect(normalizeAngle(73.2, 72)).toBeCloseTo(1.2);
    });
});

describe('frameIndexFromAngle', () => {
    const count = 72;

    it('snaps to nearest integer frame', () => {
        expect(frameIndexFromAngle(0.4, count)).toBe(0);
        expect(frameIndexFromAngle(0.6, count)).toBe(1);
    });

    it('wraps across zero', () => {
        expect(frameIndexFromAngle(-0.6, count)).toBe(count - 1);
    });
});
