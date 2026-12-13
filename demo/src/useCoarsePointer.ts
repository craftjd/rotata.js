import { useEffect, useState } from 'react';

const QUERY = '(hover: none), (pointer: coarse)';

/** True on touch-first devices where hover hints are unreliable. */
export function useCoarsePointer(): boolean {
    const [coarse, setCoarse] = useState(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            return false;
        }
        return window.matchMedia(QUERY).matches;
    });

    useEffect(() => {
        if (typeof window.matchMedia !== 'function') {
            return;
        }
        const media = window.matchMedia(QUERY);
        const onChange = () => setCoarse(media.matches);
        onChange();
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    return coarse;
}
