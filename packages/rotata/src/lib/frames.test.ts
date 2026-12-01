import { describe, expect, it } from 'vitest';
import { findClosestDivisor, selectFrameSources } from './frames.js';

describe('findClosestDivisor', () => {
    it('returns target when it divides evenly', () => {
        expect(findClosestDivisor(72, 36)).toBe(36);
    });
});

describe('selectFrameSources', () => {
    const paths = Array.from({ length: 72 }, (_, i) => `/f/${i}.jpg`);

    it('returns all paths when images matches count', () => {
        expect(selectFrameSources(paths, 72)).toHaveLength(72);
    });

    it('subsamples when fewer images requested', () => {
        const subset = selectFrameSources(paths, 36);
        expect(subset.length).toBeGreaterThan(0);
        expect(subset.length).toBeLessThan(72);
        expect(subset[0]).toBe(paths[0]);
    });
});
