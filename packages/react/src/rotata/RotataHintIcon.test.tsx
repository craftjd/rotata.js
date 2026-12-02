import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RotataHintIcon } from './RotataHintIcon.js';

describe('RotataHintIcon', () => {
    it('renders decorative svg', () => {
        const { container } = render(<RotataHintIcon />);
        const svg = container.querySelector('svg.rotata__hint-icon');
        expect(svg).toBeInTheDocument();
        expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });
});
