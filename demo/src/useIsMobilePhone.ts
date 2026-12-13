import { useEffect, useState } from 'react';

/** Phones only (not tablets): narrow viewport + touch-first input. */
const QUERY = '(max-width: 47.99rem) and (hover: none), (max-width: 47.99rem) and (pointer: coarse)';

export function useIsMobilePhone(): boolean {
    const [phone, setPhone] = useState(() => {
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
        const onChange = () => setPhone(media.matches);
        onChange();
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    return phone;
}
