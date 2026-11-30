import { RotataMarkup } from './RotataMarkup.js';
import type { RotataProps } from './types.js';
import { useRotata } from './useRotata.js';

/** Batteries-included viewer — headless control via {@link useRotata}. */
export function Rotata({ className, id, posterSrc, posterAlt, imagePaths, ...options }: RotataProps) {
    const { rootRef } = useRotata({ imagePaths, ...options });

    return (
        <RotataMarkup
            rootRef={rootRef}
            className={className}
            id={id}
            posterSrc={posterSrc}
            posterAlt={posterAlt}
        />
    );
}
