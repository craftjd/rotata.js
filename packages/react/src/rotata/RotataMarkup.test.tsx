import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RotataMarkup } from './RotataMarkup.js';
import { initialRotataChrome } from './types.js';

describe('RotataMarkup', () => {
    it('renders stage, overlay, and status attributes', () => {
        render(
            <RotataMarkup
                rootRef={{ current: null }}
                chrome={initialRotataChrome}
                posterSrc="/poster.jpg"
                posterAlt="Preview"
            />
        );

        const root = screen.getByRole('img', { name: 'Preview' }).closest('[data-rotata]');
        expect(root).toHaveAttribute('data-rotata-status', 'idle');
        expect(root?.querySelector('.rotata__stage')).toBeTruthy();
        expect(root?.querySelector('.rotata__overlay')).toBeTruthy();
        expect(screen.getByRole('button', { name: /load and enable/i })).toBeInTheDocument();
        expect(screen.getByText('Click to enable')).toBeInTheDocument();
    });

    it('reflects loading chrome with percent', () => {
        render(
            <RotataMarkup
                rootRef={{ current: null }}
                chrome={{
                    ...initialRotataChrome,
                    status: 'loading',
                    enableVisible: false,
                    loadingLabelVisible: true,
                    progressPercent: 42
                }}
            />
        );

        expect(screen.getByText('42%')).toBeInTheDocument();
        expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
    });
});