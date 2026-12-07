// @vitest-environment happy-dom
import '@rotata/react/chrome.css';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as rotata from 'rotata';
import { installRotataDomMocks } from 'rotata/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RotataMarkup } from './RotataMarkup.js';
import { useRotata } from './useRotata.js';

function RotataHarness({
    paths,
    onLoadProgress
}: {
    paths: string[];
    onLoadProgress?: (percent: number) => void;
}) {
    const { rootRef } = useRotata({
        imagePaths: paths,
        images: paths.length,
        loadConcurrency: 2,
        requireClickToLoad: true,
        onLoadProgress: (percent) => onLoadProgress?.(percent)
    });

    return <RotataMarkup rootRef={rootRef} />;
}

describe('useRotata', () => {
    beforeEach(() => {
        installRotataDomMocks();
        document.body.innerHTML = '';
    });

    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('drives overlay chrome via core BEM classes through load and ready', async () => {
        const onLoadProgress = vi.fn();
        render(<RotataHarness paths={['/1.jpg', '/2.jpg']} onLoadProgress={onLoadProgress} />);

        const root = screen.getByRole('button', { name: /load and enable/i }).closest('[data-rotata]');
        expect(root).toHaveAttribute('data-rotata-status', 'idle');
        expect(root).toHaveClass('rotata--idle');

        await userEvent.click(screen.getByRole('button', { name: /load and enable/i }));

        await waitFor(() => expect(onLoadProgress).toHaveBeenCalled());
        await waitFor(() => expect(root).toHaveAttribute('data-rotata-status', 'ready'));
        expect(root).toHaveClass('rotata--ready');
        const loadPanel = root?.querySelector('.rotata__load');
        expect(loadPanel).toHaveAttribute('hidden');
    });

    it('provides a rotata instance after mount', async () => {
        let instance: { destroy: () => void } | null = null;

        function Harness() {
            const result = useRotata({
                imagePaths: ['/1.jpg'],
                images: 1,
                loadConcurrency: 1,
                requireClickToLoad: false
            });
            instance = result.instance;
            return <RotataMarkup rootRef={result.rootRef} />;
        }

        render(<Harness />);
        await waitFor(() => expect(instance).not.toBeNull());
    });

    it('sets instanceRef in the mount effect before instance state flushes', async () => {
        const holder = { instanceRef: null as ReturnType<typeof useRotata>['instanceRef'] | null };

        function Harness() {
            const result = useRotata({
                imagePaths: ['/1.jpg'],
                images: 1,
                loadConcurrency: 1,
                requireClickToLoad: false
            });
            holder.instanceRef = result.instanceRef;
            return <RotataMarkup rootRef={result.rootRef} />;
        }

        render(<Harness />);
        await waitFor(() => expect(holder.instanceRef?.current).not.toBeNull());
        expect(holder.instanceRef?.current).toBeTruthy();
    });

    it('calls destroy on unmount', async () => {
        const destroySpy = vi.fn();
        const original = rotata.createRotata;

        vi.spyOn(rotata, 'createRotata').mockImplementation((root, options) => {
            const inst = original(root, options);
            if (!inst) {
                return inst;
            }
            const base = inst.destroy.bind(inst);
            inst.destroy = () => {
                destroySpy();
                base();
            };
            return inst;
        });

        const { unmount } = render(<RotataHarness paths={['/1.jpg']} onLoadProgress={() => undefined} />);

        await waitFor(() => expect(rotata.createRotata).toHaveBeenCalled());
        unmount();
        expect(destroySpy).toHaveBeenCalledTimes(1);
    });
});
