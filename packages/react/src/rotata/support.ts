/** Runtime checks for canvas-based 360° viewing (safe in SSR — returns false without `document`). */
export function supportsRotata(): boolean {
    if (typeof document === 'undefined') {
        return false;
    }

    const canvas = document.createElement('canvas');
    if (typeof canvas.getContext !== 'function') {
        return false;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return false;
    }

    if (typeof createImageBitmap !== 'function') {
        return false;
    }

    return typeof WeakMap === 'function' && typeof AbortController === 'function';
}
