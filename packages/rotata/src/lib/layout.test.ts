import { describe, expect, it } from 'vitest';
import { getFrameLayout } from './layout.js';

describe('getFrameLayout', () => {
    it('letterboxes wide images', () => {
        const layout = getFrameLayout({ naturalWidth: 2000, naturalHeight: 1000 }, 1000, 1000)!;
        expect(layout.dw).toBe(1000);
        expect(layout.dh).toBe(500);
        expect(layout.dy).toBe(250);
    });

    it('returns null for invalid dimensions', () => {
        expect(getFrameLayout({ naturalWidth: 0, naturalHeight: 10 }, 100, 100)).toBeNull();
    });
});
