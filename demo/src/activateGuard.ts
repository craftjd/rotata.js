import { useCallback, useRef, type MouseEvent, type PointerEvent } from 'react';

const DEFAULT_MS = 500;

/** Ignore double tap / ghost click bursts on mobile enter actions. */
export function useActivateGuard<T extends HTMLElement>(onActivate: () => void, guardMs = DEFAULT_MS) {
    const lastRef = useRef(0);

    return useCallback(
        (event: MouseEvent<T> | PointerEvent<T>) => {
            event.preventDefault();
            event.stopPropagation();
            const now = Date.now();
            if (now - lastRef.current < guardMs) {
                return;
            }
            lastRef.current = now;
            onActivate();
        },
        [onActivate, guardMs]
    );
}
