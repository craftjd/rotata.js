import { createRotata } from 'rotata';

/** Mirrors vanilla demo capability check — safe to call in SSR (returns false without `document`). */
export function supportsRotata(): boolean {
    if (typeof document === 'undefined') {
        return false;
    }
    return (
        typeof createRotata === 'function' &&
        typeof document.querySelector === 'function' &&
        typeof JSON !== 'undefined' &&
        typeof document.addEventListener === 'function' &&
        'classList' in document.documentElement &&
        typeof WeakMap === 'function'
    );
}