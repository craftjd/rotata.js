import { describe, expect, it } from 'vitest';
import { rotataMountKey } from './mountKey.js';

describe('rotataMountKey', () => {
    it('changes when imagePaths change', () => {
        const a = rotataMountKey(['/a.jpg'], { images: 1 });
        const b = rotataMountKey(['/b.jpg'], { images: 1 });
        expect(a).not.toBe(b);
    });

    it('changes when serializable options change', () => {
        const base = { images: 2, sensitivity: 8 };
        const a = rotataMountKey(['/1.jpg', '/2.jpg'], base);
        const b = rotataMountKey(['/1.jpg', '/2.jpg'], { ...base, sensitivity: 12 });
        expect(a).not.toBe(b);
    });

    it('ignores callback keys', () => {
        const paths = ['/1.jpg'];
        const opts = { images: 1, onReady: () => {} };
        const a = rotataMountKey(paths, opts);
        const b = rotataMountKey(paths, { images: 1, onReady: () => 'other' });
        expect(a).toBe(b);
    });
});
