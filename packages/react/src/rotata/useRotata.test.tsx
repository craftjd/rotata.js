// @vitest-environment happy-dom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installRotataDomMocks } from '../../../rotata/src/test/dom.js';
import { RotataMarkup } from './RotataMarkup.js';
import { useRotata } from './useRotata.js';

function RotataHarness({
    paths,
    onLoadProgress
}: {
    paths: string[];
    onLoadProgress?: (percent: number) => void;
}) {
    const { rootRef, chrome } = useRotata({
        imagePaths: paths,
        images: paths.length,
        loadConcurrency: 2,
        requireClickToLoad: true,
        onLoadProgress: (percent) => onLoadProgress?.(percent)
    });

    return (
        <>
            <RotataMarkup rootRef={rootRef} chrome={chrome} />
            <output data-testid="status">{chrome.status}</output>
            <output data-testid="percent">{chrome.progressPercent}</output>
        </>
    );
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

    it('wires React chrome state through load and ready', async () => {
        const onLoadProgress = vi.fn();
        render(<RotataHarness paths={['/1.jpg', '/2.jpg']} onLoadProgress={onLoadProgress} />);

        expect(screen.getByTestId('status')).toHaveTextContent('idle');

        await userEvent.click(screen.getByRole('button', { name: /load and enable/i }));

        await waitFor(() => expect(onLoadProgress).toHaveBeenCalled());
        await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('ready'));
        expect(screen.getByTestId('percent')).toHaveTextContent('100');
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
            return <RotataMarkup rootRef={result.rootRef} chrome={result.chrome} />;
        }

        render(<Harness />);
        await waitFor(() => expect(instance).not.toBeNull());
    });
});