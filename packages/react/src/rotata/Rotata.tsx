import { useEffect } from 'react';
import '../../styles/rotata-chrome.css';
import { RotataMarkup } from './RotataMarkup.js';
import type { RotataProps } from './types.js';
import { useRotata } from './useRotata.js';

/**
 * Batteries-included viewer — loads default overlay chrome CSS for this component only.
 * Headless apps using {@link useRotata} should `import '@rotata/react/chrome.css'` once.
 */
export function Rotata({
    className,
    id,
    posterSrc,
    posterAlt,
    imagePaths,
    instanceRef,
    ...options
}: RotataProps) {
    const { rootRef, instance, instanceRef: mountedRef } = useRotata({ imagePaths, ...options });

    useEffect(() => {
        if (!instanceRef) {
            return;
        }
        instanceRef.current = mountedRef.current;
        return () => {
            instanceRef.current = null;
        };
    }, [instanceRef, instance, mountedRef]);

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
