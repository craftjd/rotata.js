import { describe, expect, it } from 'vitest';
import { createConcurrencyPool, getDecodeMaxDimension, getLoadConcurrency } from './concurrency.js';

describe('createConcurrencyPool', () => {
    it('never exceeds the concurrency limit', () => {
        const pool = createConcurrencyPool(2);
        let active = 0;
        let maxActive = 0;
        const releases: Array<() => void> = [];

        for (let i = 0; i < 4; i++) {
            pool((release) => {
                active++;
                maxActive = Math.max(maxActive, active);
                releases.push(() => {
                    active--;
                    release();
                });
            });
        }

        expect(maxActive).toBe(2);
        for (const done of releases) {
            done();
        }
        expect(maxActive).toBeLessThanOrEqual(2);
    });
});

describe('getLoadConcurrency', () => {
    it('throttles on low memory devices', () => {
        expect(getLoadConcurrency({ deviceMemory: 2, hardwareConcurrency: 8 })).toBe(2);
    });

    it('throttles on low core count', () => {
        expect(getLoadConcurrency({ deviceMemory: 8, hardwareConcurrency: 2 })).toBe(3);
    });

    it('defaults to 6 on capable hardware', () => {
        expect(getLoadConcurrency({ deviceMemory: 8, hardwareConcurrency: 8 })).toBe(6);
    });
});

describe('getDecodeMaxDimension', () => {
    it('caps decode size on phones and low-memory devices', () => {
        expect(getDecodeMaxDimension({ deviceMemory: 4 })).toBe(1024);
        expect(getDecodeMaxDimension({ deviceMemory: 8 })).toBeUndefined();
    });
});
