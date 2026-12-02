// @vitest-environment happy-dom
import { installRotataDomMocks } from 'rotata/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { supportsRotata } from './support.js';

describe('supportsRotata', () => {
    beforeEach(() => {
        installRotataDomMocks();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('returns false without document (SSR)', () => {
        const doc = globalThis.document;
        // @ts-expect-error simulate SSR
        delete globalThis.document;
        expect(supportsRotata()).toBe(false);
        globalThis.document = doc;
    });

    it('returns true when canvas 2d context is available', () => {
        expect(supportsRotata()).toBe(true);
    });

    it('returns false when createImageBitmap is missing', () => {
        const previous = globalThis.createImageBitmap;
        // @ts-expect-error test stub
        delete globalThis.createImageBitmap;
        expect(supportsRotata()).toBe(false);
        globalThis.createImageBitmap = previous;
    });
});
