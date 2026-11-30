import '@rotata/react/chrome.css';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RotataMarkup } from './RotataMarkup.js';

describe('RotataMarkup', () => {
    it('renders stage, overlay, and default idle shell', () => {
        render(<RotataMarkup rootRef={{ current: null }} posterSrc="/poster.jpg" posterAlt="Preview" />);

        const root = screen.getByRole('img', { name: 'Preview' }).closest('[data-rotata]');
        expect(root).toHaveClass('rotata');
        expect(root?.querySelector('.rotata__stage')).toBeTruthy();
        expect(root?.querySelector('.rotata__overlay')).toBeTruthy();
        expect(screen.getByRole('button', { name: /load and enable/i })).toBeInTheDocument();
        expect(screen.getByText('Click to enable')).toBeInTheDocument();
    });

    it('renders load panel for core to toggle via rotata--loading', () => {
        const { container } = render(<RotataMarkup rootRef={{ current: null }} />);
        const root = container.querySelector<HTMLElement>('[data-rotata]')!;

        expect(root.querySelector('.rotata__load')).toBeTruthy();
        expect(root.querySelector('.rotata__progress-bar')).toBeTruthy();
        root.classList.add('rotata--loading');
        expect(root.classList.contains('rotata--loading')).toBe(true);
    });
});
