// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRotata } from './rotata.js';
import { createRotataMarkupRoot, installRotataDomMocks } from './testing/index.js';

describe('createRotata', () => {
    beforeEach(() => {
        installRotataDomMocks();
        document.body.innerHTML = '';
    });

    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('returns null when element or paths are missing', () => {
        const root = createRotataMarkupRoot();
        expect(createRotata(null, { imagePaths: ['/a.jpg'] })).toBeNull();
        expect(createRotata(root, null)).toBeNull();
        expect(createRotata(root, { imagePaths: [] })).toBeNull();
    });

    it('reuses one instance per root element', () => {
        const root = createRotataMarkupRoot();
        const a = createRotata(root, {
            imagePaths: ['/1.jpg', '/2.jpg'],
            images: 2,
            loadConcurrency: 2
        });
        const b = createRotata(root, {
            imagePaths: ['/1.jpg', '/2.jpg'],
            images: 2,
            loadConcurrency: 2
        });
        expect(a!.root).toBe(b!.root);
        expect(a!.destroy).not.toBe(b!.destroy);
    });

    it('auto-loads when requireClickToLoad is false', async () => {
        const root = createRotataMarkupRoot();
        const onReady = vi.fn();
        const onLoadProgress = vi.fn();

        createRotata(root, {
            imagePaths: ['/1.jpg', '/2.jpg'],
            images: 2,
            loadConcurrency: 2,
            requireClickToLoad: false,
            onLoadProgress,
            onReady
        });

        await vi.waitFor(() => expect(onLoadProgress).toHaveBeenCalled());
        await vi.waitFor(() => expect(onReady).toHaveBeenCalled());
        expect(root.getAttribute('data-rotata-status')).toBe('ready');
        expect(root.classList.contains('rotata--ready')).toBe(true);
    });

    it('loads after toggler click when requireClickToLoad is true', async () => {
        const root = createRotataMarkupRoot();
        const onReady = vi.fn();
        const onLoadProgress = vi.fn();

        createRotata(root, {
            imagePaths: ['/1.jpg', '/2.jpg'],
            images: 2,
            loadConcurrency: 2,
            requireClickToLoad: true,
            onLoadProgress,
            onReady
        });

        expect(root.classList.contains('rotata--idle')).toBe(true);
        root.querySelector<HTMLButtonElement>('.rotata__toggler')!.click();

        await vi.waitFor(() => expect(onLoadProgress).toHaveBeenCalled());
        await vi.waitFor(() => expect(onReady).toHaveBeenCalled());
        expect(root.classList.contains('rotata--loading')).toBe(false);
        expect(root.classList.contains('rotata--ready')).toBe(true);
    });

    it('destroy removes the instance so createRotata can run again', async () => {
        const root = createRotataMarkupRoot();
        const instance = createRotata(root, {
            imagePaths: ['/1.jpg'],
            images: 1,
            loadConcurrency: 1,
            requireClickToLoad: false
        });

        await vi.waitFor(() => expect(root.classList.contains('rotata--ready')).toBe(true));
        instance!.destroy();

        const onReady = vi.fn();
        createRotata(root, {
            imagePaths: ['/2.jpg'],
            images: 1,
            loadConcurrency: 1,
            requireClickToLoad: false,
            onReady
        });

        await vi.waitFor(() => expect(onReady).toHaveBeenCalled());
    });
});
