// @vitest-environment happy-dom
import { render, screen } from '@testing-library/react';
import { installRotataDomMocks } from 'rotata/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Rotata } from './Rotata.js';

describe('Rotata', () => {
    beforeEach(() => {
        installRotataDomMocks();
        document.body.innerHTML = '';
    });

    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('renders markup wired to useRotata', () => {
        render(
            <Rotata
                imagePaths={['/1.jpg']}
                images={1}
                loadConcurrency={1}
                requireClickToLoad={true}
                posterSrc="/poster.jpg"
                posterAlt="Product"
            />
        );

        expect(screen.getByRole('img', { name: 'Product' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /load and enable/i })).toBeInTheDocument();
    });
});
